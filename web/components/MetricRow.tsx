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

// FS 8-2 MetricRow, 2026-11-28 사용자 결정: 제목 줄 + 미니 막대 + 예외 문장.
// 막대 = 3개년(과거 회색·최신 보라) + 업종 가운데 값(빈 막대, 값 있을 때만).
// 업종 ⓘ 툴팁은 막대 아래 '업종' 라벨 옆으로 옮겼고, 옛 3번째 값 줄은 없다.
// (2차) compare: 업종 가운데 값 비교 결과 (FS 6-8). no_industry는 ReportCard가 한 번만 보여 주므로 여기서 그리지 않는다.
// 금융회사에는 쓰지 않는다 (ReportCard가 거른다, PRD 3-6).
// gaugeSlot: 막대 자리를 대신하는 것 (완전 자본잠식 상자). belowGauge: 막대 아래 한 줄 (부분 자본잠식).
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

  return (
    <div className="border-t border-line py-4">
      {/* 줄 1: 좁은 화면에서는 큰 숫자가 제목 아래로 내려간다 (DESIGN-V2 2-2-2) */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-base font-semibold text-ink">{question}</h3>
        <p className="flex items-center gap-2">
          <span className="sr-only">{name}</span>
          <span className="shrink-0 whitespace-nowrap text-xl font-bold tabular-nums text-ink">
            {latestText}
          </span>
          {trend && <TrendArrow trend={trend} />}
        </p>
      </div>
      {/* 줄 2: 미니 막대 또는 그 자리를 대신하는 안내 */}
      {gaugeSlot ? (
        <div className="mt-3">{gaugeSlot}</div>
      ) : latest === null ? (
        <p className="mt-3 text-sm text-ink-sub">{copy.reportCard.unavailable[gauge]}</p>
      ) : (
        <MetricMiniBars
          bars={[...yearBars, ...medianBars]}
          gauge={gauge}
          ariaLabel={ariaLabel}
          lineTip={copy.reportCard.lineTip[gauge]}
        />
      )}
      {/* 예외 문장은 막대 아래: 부분 자본잠식 → too_few → 업종 비교 순 (DESIGN-V2 2-2-2) */}
      {belowGauge}
      {compare.kind === 'too_few' && latest !== null && (
        <p className="mt-2 text-sm text-ink-sub">{copy.industry.tooFew}</p>
      )}
      {relationText && <p className="mt-1 text-sm text-ink">{relationText}</p>}
    </div>
  );
}
