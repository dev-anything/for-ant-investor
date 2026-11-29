'use client';

import { ResultsChart } from '@/components/ResultsChart';
import type { YearRow } from '@/lib/data/stock';
import { buildMetricBars, chartMetricsFor, getDisplayYears } from '@/lib/chart-data';
import { copy } from '@/lib/copy';
import { formatFsDiv, formatYearRange } from '@/lib/format';

// FS 8-2 ResultsCharts, DESIGN-V2 2-1 전체 폭, DESIGN-V3 5-2: 표지에 걸친 실적 종이 (그림자는 화면에서 이것 하나)
export function ResultsCharts({
  years,
  fsDiv,
  isFinancial,
}: {
  years: YearRow[];
  fsDiv: string;
  isFinancial: boolean;
}) {
  const displayYears = getDisplayYears(years);
  // 화면 연도가 하나도 없으면 그래프를 그리지 않고 재무 없음 문구를 쓴다 (PRD 3-7)
  if (displayYears.length === 0) {
    return <p className="sheet text-ink-sub shadow-sheet">{copy.stock.noFinancials}</p>;
  }

  const yearRange = formatYearRange(displayYears.map((row) => row.fiscalYear)) ?? '';
  const fsLabel = formatFsDiv(fsDiv) ?? fsDiv;
  const metrics = chartMetricsFor(isFinancial);

  const otherMetrics = metrics.filter((metric) => metric !== 'revenue');

  return (
    <section aria-labelledby="results-title" className="sheet shadow-sheet">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="results-title" className="text-section font-extrabold text-ink">
          {copy.results.title}
        </h2>
        <p className="text-meta text-muted">{copy.results.basis(fsLabel, yearRange)}</p>
      </div>
      {isFinancial && (
        <p className="mt-3 rounded-md border border-line bg-subtle px-4 py-3 text-sm text-ink-sub">
          {copy.results.financialNotice}
        </p>
      )}
      {/* V2 2-1·4장: 640px 이상은 세 그래프를 같은 폭으로 가로로 놓고, 그 미만은 세로로 쌓는다.
          data-tour는 읽는 순서 안내가 짚는 자리다 (FS 9-1)
          sales = 매출액 그래프 하나, profit = 영업이익·순이익 묶음 (두 칸 차지, 금융회사는 세 칸 전부)
          격자와 각 칸에 min-w-0을 줘서 부모 폭을 넘지 않게 한다 (640px 가로 넘침 방지) */}
      <div className="mt-4 grid min-w-0 sm:grid-cols-3">
        {metrics.includes('revenue') && (
          <div data-tour="sales" className="min-w-0 sm:pr-3 lg:pr-6">
            <ResultsChart metric="revenue" bars={buildMetricBars(years, 'revenue')} />
          </div>
        )}
        <div
          data-tour="profit"
          className={`grid min-w-0 sm:grid-cols-2 ${
            isFinancial
              ? 'sm:col-span-3'
              : 'mt-5 border-t border-line pt-5 sm:col-span-2 sm:mt-0 sm:border-l sm:border-t-0 sm:pt-0'
          }`}
        >
          {otherMetrics.map((metric, index) => (
            // 그래프 사이 구분선: 640px 미만은 위, 이상은 왼쪽
            <div
              key={metric}
              className={`min-w-0 ${
                index === 0
                  ? `sm:pr-3 lg:pr-6 ${isFinancial ? '' : 'sm:pl-3 lg:pl-6'}`
                  : 'mt-5 border-t border-line pt-5 sm:mt-0 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0 lg:pl-6'
              }`}
            >
              <ResultsChart metric={metric} bars={buildMetricBars(years, metric)} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
