// 눈금 범위·단위 계산 (PRD 4장 F-05·F-09, FS 6-3). 화면 없이 계산만 한다.
// F-05 지표 3개 범위는 batch/rules.py의 GAUGES와 같아야 한다 (tests/rules-sync.test.ts가 확인). PER·PBR은 배치에 없는 웹앱 전용 범위다.
// 미니 막대는 이 고정 범위를 쓰지 않고 그 줄의 값으로 범위를 정한다 (2026-11-28 결정). GAUGES는 방향 화살표 판정에 쓴다.
import { formatMultiple, formatPercent } from '@/lib/format';

// F-05 리포트카드 지표 3개
export type GaugeKey = 'debt_ratio' | 'operating_margin' | 'revenue_growth';
// F-09 주가 수준 2개 (PRD 4장 F-09 "눈금 범위")
export type ValuationGaugeKey = 'per' | 'pbr';
export type AnyGaugeKey = GaugeKey | ValuationGaugeKey;

// 눈금 값의 단위. percent는 "%", multiple은 "배"
export type GaugeUnit = 'percent' | 'multiple';

export interface GaugeRange {
  // 눈금 끝 값 (단위는 GAUGE_UNIT). 범위 밖 값은 끝에 붙이고 실제 수치는 글자로 보여준다
  min: number;
  max: number;
  // 기준선 값. 기준선이 없는 지표(PER)는 null. 부채비율은 100%(빚과 자본이 같아지는 지점), 영업이익률·매출 증가율은 0%, PBR은 1배
  line: number | null;
}

// PRD 4장 F-05 "눈금 범위" 표 + PRD 4장 F-09 "눈금 범위" (PER 0~50배, PBR 0~5배)
export const GAUGES: Record<AnyGaugeKey, GaugeRange> = {
  debt_ratio: { min: 0, max: 300, line: 100 },
  operating_margin: { min: -50, max: 40, line: 0 },
  revenue_growth: { min: -40, max: 70, line: 0 },
  per: { min: 0, max: 50, line: null },
  pbr: { min: 0, max: 5, line: 1 },
};

export const GAUGE_UNIT: Record<AnyGaugeKey, GaugeUnit> = {
  debt_ratio: 'percent',
  operating_margin: 'percent',
  revenue_growth: 'percent',
  per: 'multiple',
  pbr: 'multiple',
};

/** 눈금 끝·기준선 옆에 붙이는 단위 글자 ("%" 또는 "배"). */
export function gaugeUnitSuffix(key: AnyGaugeKey): string {
  return GAUGE_UNIT[key] === 'multiple' ? '배' : '%';
}

/** 값을 지표 단위에 맞춰 화면 서식으로 바꾼다 (FS 6-1 formatPercent·formatMultiple). */
export function formatGaugeValue(value: number, key: AnyGaugeKey): string | null {
  return GAUGE_UNIT[key] === 'multiple' ? formatMultiple(value) : formatPercent(value);
}
