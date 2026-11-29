// 미니 세로 막대 계산·aria 문장 (2026-11-28 사용자 결정, PRD 4장 F-05·F-09). 화면 없이 계산만 한다.
// 고정 눈금 범위(GAUGES)는 막대에 쓰지 않는다. 그 줄에 그리는 값으로 0선을 포함한 범위를 정한다.
import { copy } from '@/lib/copy';
import { formatGaugeValue, gaugeUnitSuffix, type AnyGaugeKey } from '@/lib/gauge';

export interface BarScale {
  /** 위쪽 끝 값. 양수가 없으면 0 */
  top: number;
  /** 아래쪽 끝 값. 음수가 없으면 0 */
  bottom: number;
}

/** 그 줄의 값(과 기준선)으로 세로 범위를 정한다. 값이 없거나 전부 0이면 top=bottom=0. */
export function barScale(values: (number | null)[], line: number | null): BarScale {
  let top = 0;
  let bottom = 0;
  for (const value of values) {
    if (value === null || Number.isNaN(value)) continue;
    if (value > top) top = value;
    if (value < bottom) bottom = value;
  }
  if (line !== null && !Number.isNaN(line)) {
    if (line > top) top = line;
    if (line < bottom) bottom = line;
  }
  return { top, bottom };
}

/** 값의 세로 위치 (막대 영역 아래쪽 0 ~ 위쪽 100). 범위가 0이면 0선을 가운데에 둔다. */
export function barValuePct(value: number, scale: BarScale): number {
  const span = scale.top - scale.bottom;
  if (span === 0) return 50;
  return ((value - scale.bottom) / span) * 100;
}

/** 0선의 세로 위치 (%). */
export function barZeroPct(scale: BarScale): number {
  return barValuePct(0, scale);
}

export interface BarBox {
  /** 막대 높이 (%) */
  heightPct: number;
  /** 막대 아래쪽 위치 (%). 0선과 값 중 낮은 쪽 */
  bottomPct: number;
  /** 막대 위쪽 위치 (%) */
  topPct: number;
  /** 0선 아래로 내려가는 음수 막대인지 */
  negative: boolean;
}

/** 값 하나의 높이·위치를 구한다. null은 막대를 그리지 않으므로 호출하지 않는다. */
export function barBox(value: number, scale: BarScale): BarBox {
  const zero = barZeroPct(scale);
  const valuePct = barValuePct(value, scale);
  return {
    heightPct: Math.abs(valuePct - zero),
    bottomPct: Math.min(zero, valuePct),
    topPct: Math.max(zero, valuePct),
    negative: value < 0,
  };
}

/**
 * 양수 막대 값 글자의 아래쪽 위치 (px, 막대 영역 아래가 0).
 * 기준 점선이 글자 자리를 가로지르면 글자를 점선 바로 위로 올린다. 점선이 없으면 line에 null.
 */
export function valueLabelBottomPx(
  barTopPx: number,
  linePx: number | null,
  { gapPx, lineGapPx, labelHeightPx }: { gapPx: number; lineGapPx: number; labelHeightPx: number },
): number {
  const bottom = barTopPx + gapPx;
  if (linePx === null) return bottom;
  const isCrossed = linePx > bottom - lineGapPx && linePx < bottom + labelHeightPx + lineGapPx;
  return isCrossed ? linePx + lineGapPx : bottom;
}

/** 기준선 오른쪽 글자. 소수 없이 `0%`·`100%`·`1배`로 적는다. */
export function barLineText(line: number, gauge: AnyGaugeKey): string {
  return `${line}${gaugeUnitSuffix(gauge)}`;
}

export interface AriaValue {
  /** `2023년` 또는 `이 회사`처럼 값 앞에 읽을 말 */
  label: string;
  value: number | null;
}

/** 미니 막대 스크린 리더 문장을 만든다. 값이 없는 칸은 '계산할 수 없어'로 읽는다. */
export function barAriaLabel(
  name: string,
  values: AriaValue[],
  gauge: AnyGaugeKey,
  medianText: string | null,
): string {
  const text = values
    .map(({ label, value }) => {
      const valueText = value === null
        ? copy.reportCard.noCalc
        : (formatGaugeValue(value, gauge) ?? copy.reportCard.noCalc);
      return `${label} ${valueText}`;
    })
    .join(', ');
  return copy.reportCard.miniBars.ariaLabel({ name, values: text, medianText });
}
