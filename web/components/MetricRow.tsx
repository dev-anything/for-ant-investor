import type { ReactNode } from 'react';
import { MetricMiniBars, type MiniBarItem } from '@/components/MetricMiniBars';
import { Tooltip } from '@/components/Tooltip';
import { TrendArrow } from '@/components/TrendArrow';
import { copy } from '@/lib/copy';
import { formatGaugeValue, type GaugeKey } from '@/lib/gauge';
import { formatPercent } from '@/lib/format';
import type { IndustryCompare } from '@/lib/industry';
import { barAriaLabel } from '@/lib/mini-bars';
import { latestValue } from '@/lib/report-card';
import { getTrend } from '@/lib/trend';

// FS 8-2 MetricRow, 2026-11-28 사용자 결정(미니 막대), DESIGN-V3 6-5:
// 지표 칸 = 왼쪽 질문·큰 숫자·문장 | 오른쪽 미니 막대. 640px 미만은 위아래.
// 막대 = 3개년(과거 회색·최신 보라) + 업종 가운데 값(빈 막대, 값 있을 때만).
// 업종 ⓘ 툴팁은 막대 아래 '업종' 라벨 옆으로 옮겼고, 옛 3번째 값 줄은 없다.
// (2차) compare: 업종 가운데 값 비교 결과 (FS 6-8). no_industry는 ReportCard가 한 번만 보여 주므로 여기서 그리지 않는다.
// 금융회사에는 쓰지 않는다 (ReportCard가 거른다, PRD 3-6).
// gaugeSlot: 막대 자리를 대신하는 것 (완전 자본잠식 상자). belowGauge: 막대 아래 한 줄 (부분 자본잠식).

// 이 글자 수를 넘는 값(예: `1,234.5%`)은 왼쪽 칸을 넘지 않게 작은 크기를 쓴다
const LONG_VALUE_LENGTH = 6;

export function MetricRow({
  gauge,
  values,
  years,
  compare,
  gaugeSlot,
  belowGauge,
}: {
  gauge: GaugeKey;
  values: (number | null)[];
  years: number[];
  compare: IndustryCompare;
  gaugeSlot?: ReactNode;
  belowGauge?: ReactNode;
}) {
  const { question, name } = copy.reportCard.metric[gauge];
  const latest = latestValue(values);
  const latestText = formatPercent(latest) ?? copy.reportCard.noCalc;
  const trend = getTrend(values, gauge);
  const points = years.map((year, index) => ({ year, value: values[index] ?? null }));

  // 가운데 값은 이 회사 값이 있을 때만 그린다 (Y3 null이면 사유 문장이 막대를 대신한다)
  const median = compare.kind === 'ok' ? { value: compare.median, n: compare.n } : null;
  const medianText = median ? formatGaugeValue(median.value, gauge) : null;
  const relationText = compare.kind === 'ok' && compare.relation ? copy.industry.relation[compare.relation] : null;

  const yearBars: MiniBarItem[] = points.map((point, index) => ({
    label: `${point.year}`,
    value: point.value,
    kind: index === points.length - 1 ? 'latest' : 'past',
  }));
  const medianBars: MiniBarItem[] = median
    ? [
        {
          label: '업종',
          value: median.value,
          kind: 'industry',
          tip: <Tooltip text={copy.industry.medianTip(median.n)} label={copy.reportCard.tipButtonLabel} />,
        },
      ]
    : [];
  const ariaLabel = barAriaLabel(
    name,
    points.map((point) => ({ label: `${point.year}년`, value: point.value })),
    gauge,
    medianText,
  );

  const valueSizeClass =
    latest === null
      ? 'text-xl'
      : latestText.length > LONG_VALUE_LENGTH
        ? 'text-[2.25rem]'
        : 'text-[2.5rem] sm:text-metric';

  return (
    <div className="grid gap-x-6 gap-y-1 rounded-md bg-subtle px-3 py-4 [--tile-bg:var(--color-subtle)] sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] sm:p-6">
      <div className="min-w-0">
        <h3 className="text-lg font-bold text-ink">{question}</h3>
        {/* 좁은 화면은 큰 숫자 옆, 넓으면 아래에 방향 알약 */}
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2 sm:mt-2 sm:flex-col sm:items-start">
          <p>
            <span className="sr-only">{name}</span>
            <span
              className={`whitespace-nowrap font-extrabold leading-tight tracking-[-0.02em] tabular-nums text-ink ${valueSizeClass}`}
            >
              {latestText}
            </span>
          </p>
          {trend && <TrendArrow trend={trend} />}
        </div>
        {compare.kind === 'too_few' && latest !== null && (
          <p className="mt-3 text-sm text-ink-sub">{copy.industry.tooFew}</p>
        )}
        {relationText && <p className="mt-2 text-[15px] text-ink-sub sm:mt-4">{relationText}</p>}
      </div>
      {/* 오른쪽 칸: 미니 막대 또는 그 자리를 대신하는 안내 */}
      <div className="flex min-w-0 flex-col justify-center">
        {gaugeSlot ? (
          <div className="mt-3 sm:mt-0">{gaugeSlot}</div>
        ) : latest === null ? (
          <p className="mt-3 text-sm text-ink-sub sm:mt-0">{copy.reportCard.unavailable[gauge]}</p>
        ) : (
          <MetricMiniBars
            bars={[...yearBars, ...medianBars]}
            gauge={gauge}
            ariaLabel={ariaLabel}
            lineTip={copy.reportCard.lineTip[gauge]}
          />
        )}
        {/* 부분 자본잠식 안내는 막대 아래 (DESIGN-V2 2-2-2) */}
        {belowGauge && <div className="mt-3">{belowGauge}</div>}
      </div>
    </div>
  );
}
