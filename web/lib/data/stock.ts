// 종목 화면 조회 (FS 4-1, MVP 1·2·3번, 2차 F-08 업종·F-09 주가·F-14 배당 6번, PRD 3-5 머리 시세).
// DB 컬럼 snake_case는 이 파일에서 camelCase로 한 번만 바꾼다 (TypeScript 규칙 C1).
import 'server-only';
import { db } from '@/lib/supabase/server';
import type { DividendRow, DpsStatus, YieldStatus } from '@/lib/dividend';
import type { Insight } from '@/lib/insights';
import type { IndustryMedian } from '@/lib/industry';
import type { StockPrice } from '@/lib/stock-price';
import type { Database } from '@/lib/supabase/types';
import type { StockValuation } from '@/lib/valuation';

export type StockStatus = 'ok' | 'no_financials' | 'foreign';

// PRD 4장 F-05: 자본잠식 상태 (배치가 저장한 값 그대로)
export type CapitalImpairment = 'none' | 'partial' | 'full' | 'unknown';

export interface StockInfo {
  srtnCd: string;
  shortCode: string;
  name: string;
  market: string;
  isForeign: boolean;
  divisionCode: string | null;
  divisionName: string | null;
  // 결산월 원본 (예: '03'). 12월 결산 표시는 formatAccMt가 맡는다
  accMt: string | null;
}

export interface StockSummary {
  fsDiv: string;
  years: number[];
  latestYear: number;
  isFinancial: boolean;
  capitalImpairment: CapitalImpairment;
  insights: Insight[];
}

// 연도별 한 행 (v_company_years). 저장된 연도 전부, 화면은 isDisplayYear만 쓴다
export interface YearRow {
  fiscalYear: number;
  fsDiv: string;
  isDisplayYear: boolean;
  isLatest: boolean;
  revenue: number | null;
  operatingIncome: number | null;
  netIncome: number | null;
  totalAssets: number | null;
  totalLiabilities: number | null;
  totalEquity: number | null;
  capitalStock: number | null;
  debtRatio: number | null;
  operatingMargin: number | null;
  revenueGrowth: number | null;
}

// 같은 업종(중분류) 가운데 값 (FS 4-1 5번, v_industry_medians). 업종 정보가 없으면 StockPage.industry가 null
export type MedianKey = 'debt_ratio' | 'operating_margin' | 'revenue_growth' | 'per' | 'pbr';

export interface StockIndustry {
  divisionCode: string;
  divisionName: string;
  medians: Record<MedianKey, IndustryMedian>;
}

export interface StockPage {
  stock: StockInfo;
  // DART 회사 고유번호. 없으면 null (최근 공시 칸이 0건으로 본다, PRD 10장 26번). 화면 공시 조회용 (F-17)
  corpCode: string | null;
  // 머리 종가·시가총액 (PRD 3-5). status와 관계없이 조회한다. 시세 행이 없으면 null
  price: StockPrice | null;
  status: StockStatus;
  summary: StockSummary | null;
  years: YearRow[];
  // ok가 아니면 null. ok여도 업종 코드·이름이 없으면 null (PRD 4장 F-08 "업종 정보가 없어.")
  industry: StockIndustry | null;
  // ok가 아니면 null. ok여도 v_valuation 행이 없으면 null = 시세 없음 (PRD 10장 13번)
  valuation: StockValuation | null;
  // ok가 아니면 []. ok여도 행이 없으면 [] (카드가 "배당 정보가 없어"를 그린다). 화면 연도 행만 담는다 (FS 4-1 6번, PRD 4장 F-14)
  dividends: DividendRow[];
}

/**
 * 종목 화면에 필요한 값을 한 번에 가져온다. 없는 종목이면 null (호출한 쪽이 404 처리).
 * 외국회사는 재무를 조회하지 않는다. 조회 오류는 throw해서 error.tsx가 오류 화면을 보여준다.
 */
export async function getStockPage(shortCode: string): Promise<StockPage | null> {
  const code = shortCode.toUpperCase();
  const lookup = await findStock(code);
  if (!lookup) return null;

  // 머리 시세는 상태와 관계없이 필요해서 나머지 조회와 나란히 한 번만 읽는다
  const [price, body] = await Promise.all([findPrice(lookup.info.srtnCd), findStockBody(lookup)]);
  return { ...body, price };
}

// 머리 시세를 뺀 나머지. status에 따라 조회 범위가 달라진다 (FS 4-1)
async function findStockBody({ info: stock, corpCode }: StockLookup): Promise<Omit<StockPage, 'price'>> {
  if (stock.isForeign) {
    return { stock, corpCode, status: 'foreign', summary: null, years: [], industry: null, valuation: null, dividends: [] };
  }
  // corp_code가 없으면 재무 조회 자체를 건너뛴다 (FS 4-1 2번)
  if (corpCode === null) {
    return { stock, corpCode, status: 'no_financials', summary: null, years: [], industry: null, valuation: null, dividends: [] };
  }

  // 재무 요약·연도를 먼저 읽는다. 4~6번(업종·주가·배당)은 status가 ok일 때만 조회한다 (FS 4-1)
  const [summary, years] = await Promise.all([findSummary(corpCode), findYears(corpCode)]);
  if (!summary) {
    return { stock, corpCode, status: 'no_financials', summary: null, years: [], industry: null, valuation: null, dividends: [] };
  }
  const [industry, valuation, dividendRows] = await Promise.all([
    findIndustry(stock),
    findValuation(stock.srtnCd),
    findDividends(corpCode),
  ]);
  // FS 4-1 6번: 연도 조건 없이 받았으니 화면 연도(is_display_year) 행만 남긴다
  const displayYears = new Set(years.filter((row) => row.isDisplayYear).map((row) => row.fiscalYear));
  const dividends = dividendRows.filter((row) => displayYears.has(row.fiscalYear));
  return { stock, corpCode, status: 'ok', summary, years, industry, valuation, dividends };
}

// PRD 3-5 머리: 종가·시가총액(보통주, 원)·기준일. 행이 없거나 기준일·종가가 비면 null (머리에 그리지 않는다)
async function findPrice(srtnCd: string): Promise<StockPrice | null> {
  const { data, error } = await db()
    .from('v_valuation')
    .select('bas_dt,clpr,mrkt_tot_amt')
    .eq('srtn_cd', srtnCd)
    .maybeSingle();
  if (error) throw new Error(`DB 조회 오류(v_valuation): ${error.message}`);
  if (!data || data.bas_dt === null || data.clpr === null) return null;

  return { basDt: data.bas_dt, close: data.clpr, marketCap: data.mrkt_tot_amt };
}

// FS 4-1 6번 (PRD 4장 F-14): 회사당 몇 행뿐이라 연도 조건 없이 받는다
async function findDividends(corpCode: string): Promise<DividendRow[]> {
  const { data, error } = await db()
    .from('dividends')
    .select('fiscal_year,dps_status,dps,yield_status,dividend_yield,source_bsns_year')
    .eq('corp_code', corpCode)
    .order('fiscal_year', { ascending: true });
  if (error) throw new Error(`DB 조회 오류(dividends): ${error.message}`);

  return (data ?? []).map((row) => ({
    fiscalYear: required(row.fiscal_year, 'fiscal_year'),
    dpsStatus: toDpsStatus(row.dps_status),
    dps: row.dps,
    yieldStatus: toYieldStatus(row.yield_status),
    dividendYield: row.dividend_yield,
    sourceBsnsYear: required(row.source_bsns_year, 'source_bsns_year'),
  }));
}

// DB check 제약과 맞춤. 모르는 값은 "확인 필요"로 둔다 (화면에 추측 값을 내지 않게)
function toDpsStatus(value: string): DpsStatus {
  if (value === 'paid' || value === 'none') return value;
  return 'check';
}

function toYieldStatus(value: string): YieldStatus {
  if (value === 'value' || value === 'not_disclosed' || value === 'none') return value;
  return 'check';
}

// FS 4-1 5번: 업종 코드·이름이 없으면 조회하지 않는다. 뷰 행이 없으면 업종은 있고 회사 수 0으로 본다 (비교 안 함)
async function findIndustry(stock: StockInfo): Promise<StockIndustry | null> {
  if (stock.divisionCode === null || stock.divisionName === null) return null;

  const { data, error } = await db()
    .from('v_industry_medians')
    .select(
      'debt_ratio_median,debt_ratio_n,operating_margin_median,operating_margin_n,revenue_growth_median,revenue_growth_n,per_median,per_n,pbr_median,pbr_n'
    )
    .eq('division_code', stock.divisionCode)
    .maybeSingle();
  if (error) throw new Error(`DB 조회 오류(v_industry_medians): ${error.message}`);

  const empty: IndustryMedian = { value: null, n: 0 };
  return {
    divisionCode: stock.divisionCode,
    divisionName: stock.divisionName,
    medians: {
      debt_ratio: data ? { value: data.debt_ratio_median, n: data.debt_ratio_n ?? 0 } : empty,
      operating_margin: data
        ? { value: data.operating_margin_median, n: data.operating_margin_n ?? 0 }
        : empty,
      revenue_growth: data ? { value: data.revenue_growth_median, n: data.revenue_growth_n ?? 0 } : empty,
      per: data ? { value: data.per_median, n: data.per_n ?? 0 } : empty,
      pbr: data ? { value: data.pbr_median, n: data.pbr_n ?? 0 } : empty,
    },
  };
}

// FS 4-1 4번: 주가 수준 (PRD 4장 F-09). 시세 행이 없으면 null
async function findValuation(srtnCd: string): Promise<StockValuation | null> {
  const { data, error } = await db()
    .from('v_valuation')
    .select('bas_dt,latest_year,per,pbr')
    .eq('srtn_cd', srtnCd)
    .maybeSingle();
  if (error) throw new Error(`DB 조회 오류(v_valuation): ${error.message}`);
  // 기준일이나 순이익·자본 연도가 비면 주가 수준을 계산할 수 없어 "주가 정보가 없어"로 보낸다 (throw하지 않음, PRD 10장 13번)
  if (!data || data.bas_dt === null || data.latest_year === null) return null;

  return {
    basDt: data.bas_dt,
    latestYear: data.latest_year,
    per: data.per,
    pbr: data.pbr,
  };
}

// corp_code는 재무 조회용이라 화면으로 넘기는 StockInfo에는 넣지 않는다
type StockLookup = { info: StockInfo; corpCode: string | null };

async function findStock(code: string): Promise<StockLookup | null> {
  const { data, error } = await db()
    .from('v_search_targets')
    .select('srtn_cd,short_code,itms_nm,mrkt_ctg,is_foreign,corp_code,division_code,division_name,acc_mt')
    .eq('short_code', code)
    .maybeSingle();
  if (error) throw new Error(`DB 조회 오류(v_search_targets): ${error.message}`);
  if (!data) return null;

  return {
    info: {
      srtnCd: required(data.srtn_cd, 'srtn_cd'),
      shortCode: required(data.short_code, 'short_code'),
      name: required(data.itms_nm, 'itms_nm'),
      market: required(data.mrkt_ctg, 'mrkt_ctg'),
      // is_foreign은 generated 열이라 null이 올 수 없다. 혹시 null이면 국내 회사로 본다 (화면에서 "지원하지 않음" 아님)
      isForeign: data.is_foreign === true,
      divisionCode: data.division_code,
      divisionName: data.division_name,
      accMt: data.acc_mt,
    },
    corpCode: data.corp_code,
  };
}

// PRD 3-6, 3-7: company_summary 행이 없으면 재무 없음 (null)
async function findSummary(corpCode: string): Promise<StockSummary | null> {
  const { data, error } = await db()
    .from('company_summary')
    .select('fs_div,years,latest_year,is_financial,capital_impairment,insights')
    .eq('corp_code', corpCode)
    .maybeSingle();
  if (error) throw new Error(`DB 조회 오류(company_summary): ${error.message}`);
  if (!data) return null;

  return {
    fsDiv: data.fs_div,
    years: data.years,
    latestYear: data.latest_year,
    isFinancial: data.is_financial,
    capitalImpairment: toCapitalImpairment(data.capital_impairment),
    insights: toInsights(data.insights),
  };
}

// v_company_years에서 화면이 읽는 열 (FS 4-1). 마이페이지(FS 9-12)도 같은 열을 읽는다
export const YEAR_COLUMNS =
  'fiscal_year,fs_div,is_display_year,is_latest,revenue,operating_income,net_income,total_assets,total_liabilities,total_equity,capital_stock,debt_ratio,operating_margin,revenue_growth' as const;

// v_company_years 한 행 중 YEAR_COLUMNS 열 (타입은 생성 파일에서 가져온다)
export type YearDbRow = Pick<
  Database['public']['Views']['v_company_years']['Row'],
  | 'fiscal_year'
  | 'fs_div'
  | 'is_display_year'
  | 'is_latest'
  | 'revenue'
  | 'operating_income'
  | 'net_income'
  | 'total_assets'
  | 'total_liabilities'
  | 'total_equity'
  | 'capital_stock'
  | 'debt_ratio'
  | 'operating_margin'
  | 'revenue_growth'
>;

// DB 열 이름 → 화면용 camelCase 한 곳 (TypeScript 규칙 C1). 종목 화면과 마이페이지가 같이 쓴다
export function toYearRow(row: YearDbRow): YearRow {
  return {
    fiscalYear: required(row.fiscal_year, 'fiscal_year'),
    fsDiv: required(row.fs_div, 'fs_div'),
    isDisplayYear: row.is_display_year === true,
    isLatest: row.is_latest === true,
    revenue: row.revenue,
    operatingIncome: row.operating_income,
    netIncome: row.net_income,
    totalAssets: row.total_assets,
    totalLiabilities: row.total_liabilities,
    totalEquity: row.total_equity,
    capitalStock: row.capital_stock,
    debtRatio: row.debt_ratio,
    operatingMargin: row.operating_margin,
    revenueGrowth: row.revenue_growth,
  };
}

async function findYears(corpCode: string): Promise<YearRow[]> {
  const { data, error } = await db()
    .from('v_company_years')
    .select(YEAR_COLUMNS)
    .eq('corp_code', corpCode)
    .order('fiscal_year', { ascending: true });
  if (error) throw new Error(`DB 조회 오류(v_company_years): ${error.message}`);

  return (data ?? []).map(toYearRow);
}

// 필수 DB 값이 비어 있으면 throw. 값 자체는 메시지에 넣지 않는다 (컬럼 이름만)
function required<T>(value: T | null, column: string): T {
  if (value === null || value === undefined) {
    throw new Error(`DB 값 누락: ${column}`);
  }
  return value;
}

// DB check 제약(none·partial·full·unknown)과 맞춤. 모르는 값은 unknown으로 둔다
export function toCapitalImpairment(value: string): CapitalImpairment {
  if (value === 'none' || value === 'partial' || value === 'full') return value;
  return 'unknown';
}

// insights jsonb 배열을 모양 확인하며 읽는다. id가 숫자가 아니면 건너뛴다 (화면을 깨지 않게)
export function toInsights(value: unknown): Insight[] {
  if (!Array.isArray(value)) return [];
  const result: Insight[] = [];
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue;
    // JSON 객체라는 것을 위에서 확인했다. 필드는 아래에서 타입을 하나씩 검사한다
    const obj = item as Record<string, unknown>;
    if (typeof obj.id !== 'number') continue;
    result.push({
      id: obj.id,
      year: numberOrNull(obj.year),
      n: numberOrNull(obj.n),
      prev: numberOrNull(obj.prev),
      curr: numberOrNull(obj.curr),
    });
  }
  return result;
}

function numberOrNull(value: unknown): number | null {
  return typeof value === 'number' ? value : null;
}
