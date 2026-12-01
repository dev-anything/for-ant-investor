import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { DataTable, type DataColumn } from '@/components/DataTable';
import { PageCover } from '@/components/PageCover';
import { PageSizeSelect } from '@/components/PageSizeSelect';
import { Pagination } from '@/components/Pagination';
import { getDivisionName, getIndustryCompanies, type IndustryCompanyRow } from '@/lib/data/industry';
import { copy } from '@/lib/copy';
import { formatAccMt, formatAmount, formatMarketCap, formatMultiple, formatWon } from '@/lib/format';
import { pageCountOf } from '@/lib/pagination';
import { modeYear } from '@/lib/reference-year';
import {
  DEFAULT_INDUSTRY_COMPANY_STATE,
  INDUSTRY_COMPANY_SORTS,
  isDivisionCode,
  listHref,
  nextListSort,
  parseListParams,
  type ListState,
  type RawParams,
} from '@/lib/params';

// FS 3-3: 업종 화면 1시간
export const revalidate = 3600;

// generateMetadata와 본문이 같은 요청에서 DB를 두 번 치지 않도록 묶는다
const loadDivisionName = cache(getDivisionName);

type CompaniesPageProps = {
  params: Promise<{ division: string }>;
  searchParams: Promise<RawParams>;
};

// FS 9-7: 제목 `{중분류 이름} 회사 목록 · 재무 레이더`. 없는 업종은 기본 제목
export async function generateMetadata({ params }: CompaniesPageProps): Promise<Metadata> {
  const { division } = await params;
  if (!isDivisionCode(division)) return {};
  const name = await loadDivisionName(division);
  if (name === null) return {};
  return { title: copy.industry.companyMeta(name) };
}

// 매출액·영업이익 칸: 값이 없으면 '-', 회사 연도가 열 기준 연도와 다르면 작게 적는다 (지표 비교 목록과 같은 방식)
function amountCell(row: IndustryCompanyRow, value: number | null, refYear: number | null) {
  if (value === null) return '-';
  const text = formatAmount(value) ?? '-';
  if (row.fiscalYear === null || refYear === null || row.fiscalYear === refYear) return text;
  return (
    <>
      {text}
      <span className="ml-1 text-meta text-ink-sub">{copy.industry.yearLabel(row.fiscalYear)}</span>
    </>
  );
}

// 열 정의 (FS 9-7 + 2026-11-28 사용자 지시). 종목명은 링크, 결산월은 12월이 아닐 때만 옆에 붙는다 (formatAccMt가 판정)
function companyColumns(refYear: number | null): DataColumn<IndustryCompanyRow>[] {
  const c = copy.industry.companyColumns;
  // 스크리너 근거 열처럼 매출액·영업이익 머리에 기준 연도를 붙인다 (없으면 연도 없이)
  const withYear = (label: string) => (refYear === null ? label : `${label} ${copy.industry.yearLabel(refYear)}`);
  return [
    {
      id: 'name',
      header: c.name,
      sortKey: 'name',
      cell: (row) => (
        <>
          <Link href={`/stocks/${row.shortCode}`} className="font-medium text-ink hover:text-brand">
            {row.name}
          </Link>
          {formatAccMt(row.accMt) && <span className="ml-2 text-meta text-ink-sub">{formatAccMt(row.accMt)}</span>}
        </>
      ),
    },
    { id: 'code', header: c.code, cell: (row) => row.shortCode },
    { id: 'market', header: c.market, cell: (row) => row.market ?? '-' },
    {
      id: 'market_cap',
      header: c.marketCap,
      sortKey: 'market_cap',
      align: 'right',
      cell: (row) => formatMarketCap(row.marketCap),
    },
    {
      id: 'price',
      header: c.price,
      align: 'right',
      cell: (row) => formatWon(row.price) ?? '-',
    },
    {
      id: 'per',
      header: c.per,
      sortKey: 'per',
      align: 'right',
      cell: (row) => formatMultiple(row.per) ?? '-',
    },
    {
      id: 'pbr',
      header: c.pbr,
      sortKey: 'pbr',
      align: 'right',
      cell: (row) => formatMultiple(row.pbr) ?? '-',
    },
    {
      id: 'revenue',
      header: withYear(c.revenue),
      sortKey: 'revenue',
      align: 'right',
      // 금융회사는 매출액 항목이 없다 (PRD 4장 F-02)
      cell: (row) => amountCell(row, row.isFinancial === true ? null : row.revenue, refYear),
    },
    {
      id: 'operating_income',
      header: withYear(c.operatingIncome),
      sortKey: 'operating_income',
      align: 'right',
      cell: (row) => amountCell(row, row.operatingIncome, refYear),
    },
  ];
}

// FS 9-7 `/industries/[division]` (서버): 주소를 읽어 회사 목록을 그린다
export default async function IndustryCompaniesPage({ params, searchParams }: CompaniesPageProps) {
  const { division } = await params;
  if (!isDivisionCode(division)) notFound();
  const path = `/industries/${division}`;
  const state: ListState = parseListParams(
    await searchParams,
    INDUSTRY_COMPANY_SORTS,
    DEFAULT_INDUSTRY_COMPANY_STATE,
  );

  const [name, page] = await Promise.all([loadDivisionName(division), getIndustryCompanies(division, state)]);
  if (name === null) notFound();

  if (page.rows.length === 0) {
    if (state.page <= 1) notFound();
    // 쪽을 넘었다: 1쪽으로 전체 수를 얻어 마지막 쪽으로 보낸다 (FS 9-7)
    const first = await getIndustryCompanies(division, { ...state, page: 1 });
    if (first.total === 0) notFound();
    redirect(
      listHref(
        path,
        { ...state, page: pageCountOf(first.total, state.size) },
        DEFAULT_INDUSTRY_COMPANY_STATE,
      ),
    );
  }

  // 기준일은 행의 bas_dt 중 처음 있는 값 (모두 null이면 줄을 생략한다)
  const basDt = page.rows.map((row) => row.basDt).find((d): d is string => d !== null) ?? null;
  // 매출액·영업이익 열 머리의 기준 연도 (지표 비교 목록과 같은 방식)
  const refYear = modeYear(
    page.rows.flatMap((row) => (row.fiscalYear === null ? [] : [row.fiscalYear]))
  );
  const linkState = { path, state, defaults: DEFAULT_INDUSTRY_COMPANY_STATE };

  return (
    <>
      <PageCover
        title={copy.industry.companyTitle(name, page.total)}
        action={
          <Link
            href={`/industries/${division}/compare`}
            className="inline-flex min-h-10 items-center rounded-full px-4 text-sm font-bold text-on-cover ring-[1.5px] ring-inset ring-cover-ring transition-colors hover:bg-cover-2"
          >
            {copy.industry.compareFromList}
          </Link>
        }
      >
        {basDt !== null && <p>{copy.industry.marketCapBasis(basDt)}</p>}
      </PageCover>
      <div className="mx-auto max-w-content px-4 pt-4 sm:px-6 sm:pt-6">
        <div className="flex justify-end">
          <PageSizeSelect size={state.size} link={linkState} />
        </div>
        <div className="mt-3">
          <DataTable
            caption={copy.industry.companyCaption}
            columns={companyColumns(refYear)}
            rows={page.rows}
            rowKey={(row) => row.shortCode}
            sort={{ key: state.sort, dir: state.dir }}
            mode="link"
            sortHref={(key) => listHref(path, nextListSort(state, key), DEFAULT_INDUSTRY_COMPANY_STATE)}
          />
        </div>
        <Pagination page={state.page} pageCount={pageCountOf(page.total, state.size)} link={linkState} />
      </div>
    </>
  );
}
