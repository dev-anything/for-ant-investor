import { MetricMiniBars, type MiniBarItem } from '@/components/MetricMiniBars';
import { Tooltip } from '@/components/Tooltip';
import { copy } from '@/lib/copy';
import type { StockIndustry } from '@/lib/data/stock';
import { formatGaugeValue } from '@/lib/gauge';
import { barAriaLabel } from '@/lib/mini-bars';
import {
  buildValuationRows,
  valuationRowNoteText,
  type StockValuation,
  type ValuationRow,
} from '@/lib/valuation';

// FS 9-3 ValuationSection (PRD 4장 F-09), 2026-11-28 사용자 결정: 미니 막대 2개(이 회사 | 업종 가운데).
export function ValuationSection({
  valuation,
  industry,
}: {
  valuation: StockValuation | null;
  industry: StockIndustry | null;
}) {
  const rows = valuation ? buildValuationRows(valuation, industry ? industry.medians : null) : [];

  return (
    <section data-tour="valuation" aria-labelledby="valuation-title" className="rounded-lg bg-surface p-4 sm:p-6">
      <h2 id="valuation-title" className="text-lg font-semibold text-ink">
        {copy.valuation.title}
      </h2>
      {valuation === null ? (
        <p className="mt-4 text-sm text-ink-sub">{copy.valuation.noPrice}</p>
      ) : (
        <div className="mt-4">
          {/* 업종 정보가 없으면 지표마다 반복하지 않고 한 번만 알린다 (PRD 4장 F-08) */}
          {industry === null && <p className="pb-4 text-sm text-ink-sub">{copy.industry.noIndustry}</p>}
          {rows.map((row) => (
            <ValuationItem key={row.key} row={row} note={valuationRowNoteText(valuation)} />
          ))}
        </div>
      )}
    </section>
  );
}

// 줄 1 = 제목(툴팁) | 값, 줄 2 = 미니 막대, 줄 3 = 기준일·보통주 안내.
// 값이 없으면 막대 자리에 사유 문장만 둔다 (FS 9-3). 업종 ⓘ는 '업종 가운데' 라벨 옆이다.
function ValuationItem({ row, note }: { row: ValuationRow; note: string }) {
  const median = row.compare.kind === 'ok' ? { value: row.compare.median, n: row.compare.n } : null;
  const medianText = median ? formatGaugeValue(median.value, row.key) : null;

  const companyBars: MiniBarItem[] = [{ label: '이 회사', value: row.value, kind: 'latest' }];
  const medianBars: MiniBarItem[] = median
    ? [
        {
          label: '업종 가운데',
          value: median.value,
          kind: 'industry',
          tip: <Tooltip text={copy.industry.medianTip(median.n)} label={copy.reportCard.tipButtonLabel} />,
        },
      ]
    : [];
  const ariaLabel = barAriaLabel(
    row.name,
    [{ label: '이 회사', value: row.value }],
    row.key,
    medianText,
  );

  return (
    <div className="border-t border-line py-4">
      {/* 좁은 오른쪽 단에서도 제목이 줄바꿈되어도 ⓘ는 첫 줄 오른쪽에 남는다 (DESIGN-V2 2-4) */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 sm:flex-nowrap">
        <h3 className="flex min-w-0 flex-1 items-start gap-1 text-base font-semibold text-ink">
          <span className="min-w-0 flex-1">{row.title}</span>
          <span className="shrink-0">
            <Tooltip text={row.tip} label={copy.reportCard.tipButtonLabel} />
          </span>
        </h3>
        <p className="flex shrink-0 items-center gap-2">
          <span className="sr-only">{row.name}</span>
          <span className="shrink-0 whitespace-nowrap text-xl font-bold tabular-nums text-ink">
            {row.valueText}
          </span>
        </p>
      </div>
      {row.value === null || row.valueText === null ? (
        <p className="mt-3 text-sm text-ink-sub">{row.notice}</p>
      ) : (
        <MetricMiniBars
          bars={[...companyBars, ...medianBars]}
          gauge={row.key}
          ariaLabel={ariaLabel}
          lineTip={row.lineTip}
          fullWidth
        />
      )}
      <p className="mt-2 text-meta text-ink-sub">{note}</p>
      {row.compare.kind === 'too_few' && row.value !== null && (
        <p className="mt-2 text-sm text-ink-sub">{copy.industry.tooFew}</p>
      )}
    </div>
  );
}
