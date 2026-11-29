import { EmptyState } from '@/components/EmptyState';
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
// DESIGN-V3 6-6: 카드 없이 바탕 위 제목 + 지표마다 흰 타일.
export function ValuationSection({
  valuation,
  industry,
}: {
  valuation: StockValuation | null;
  industry: StockIndustry | null;
}) {
  const rows = valuation ? buildValuationRows(valuation, industry ? industry.medians : null) : [];

  return (
    <section data-tour="valuation" aria-labelledby="valuation-title" className="min-w-0">
      <h2 id="valuation-title" className="text-section font-extrabold text-ink">
        {copy.valuation.title}
      </h2>
      {valuation === null ? (
        <EmptyState message={copy.valuation.noPrice} className="mt-4" />
      ) : (
        <div className="mt-4 space-y-3">
          {/* 업종 정보가 없으면 지표마다 반복하지 않고 한 번만 알린다 (PRD 4장 F-08) */}
          {industry === null && <p className="text-sm text-ink-sub">{copy.industry.noIndustry}</p>}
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
    <div className="rounded-md bg-surface p-4 sm:p-5">
      {/* 좁은 오른쪽 단이라 제목 아래에 값을 둔다. 제목이 줄바꿈되어도 ⓘ는 첫 줄 오른쪽에 남는다 (DESIGN-V2 2-4) */}
      <h3 className="flex min-w-0 items-start gap-1 text-base font-bold text-ink">
        <span className="min-w-0 flex-1">{row.title}</span>
        <span className="shrink-0">
          <Tooltip text={row.tip} label={copy.reportCard.tipButtonLabel} />
        </span>
      </h3>
      <p className="mt-1">
        <span className="sr-only">{row.name}</span>
        <span className="whitespace-nowrap text-[1.75rem] font-extrabold tabular-nums tracking-[-0.02em] text-ink">
          {row.valueText}
        </span>
      </p>
      {row.value === null || row.valueText === null ? (
        <p className="mt-2 text-sm text-ink-sub">{row.notice}</p>
      ) : (
        <MetricMiniBars
          bars={[...companyBars, ...medianBars]}
          gauge={row.key}
          ariaLabel={ariaLabel}
          lineTip={row.lineTip}
        />
      )}
      <p className="mt-2 text-meta text-ink-sub">{note}</p>
      {row.compare.kind === 'too_few' && row.value !== null && (
        <p className="mt-2 text-sm text-ink-sub">{copy.industry.tooFew}</p>
      )}
    </div>
  );
}
