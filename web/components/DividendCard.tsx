import { EmptyState } from '@/components/EmptyState';
import { Tooltip } from '@/components/Tooltip';
import { copy } from '@/lib/copy';
import { buildDividendTable, type DividendCell, type DividendRow } from '@/lib/dividend';

// FS 9-4 DividendCard (PRD 4장 F-14), DESIGN-V3 6-6: 바탕 위 제목 + 가지색 머리 줄 표.
// 최신 연도 열은 굵게 해서 먼저 읽히게 한다
export function DividendCard({
  dividends,
  displayYears,
}: {
  dividends: DividendRow[];
  displayYears: number[];
}) {
  const table = buildDividendTable(dividends, displayYears);

  return (
    <section data-tour="dividend" aria-labelledby="dividend-title" className="min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="dividend-title" className="text-section font-extrabold text-ink">
          {copy.dividend.title}
        </h2>
        {table.kind === 'table' && (
          <p className="text-meta text-muted">{copy.dividend.basis(table.sourceYear)}</p>
        )}
      </div>

      {table.kind === 'no_data' && <EmptyState message={copy.dividend.noData} className="mt-4" />}
      {table.kind === 'all_none' && <EmptyState message={copy.dividend.allNone} className="mt-4" />}

      {table.kind === 'table' && (
        <>
          <div className="mt-4 overflow-x-auto rounded-md bg-surface">
            {/* 오른쪽 단이 좁아도 숫자가 붙지 않게 칸마다 왼쪽 여백을 준다 */}
            <table className="w-full text-sm">
              <thead className="bg-cover text-on-cover">
                <tr>
                  <th scope="col" className="py-3 pl-3.5 text-left font-normal" />
                  {table.columns.map((col) => (
                    <th
                      key={col.year}
                      scope="col"
                      className="whitespace-nowrap py-3 pl-2 text-right font-bold tabular-nums last:pr-3.5"
                    >
                      {col.year}년
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <tr>
                  <th scope="row" className="py-3 pl-3.5 text-left font-medium text-ink">
                    <span className="inline-flex flex-wrap items-center gap-1">
                      {copy.dividend.rowDps}
                      <Tooltip text={copy.dividend.rowDpsTip} label={copy.reportCard.tipButtonLabel} />
                    </span>
                  </th>
                  {table.columns.map((col, index) => (
                    <DividendTd key={col.year} cell={col.dps} isLatest={index === table.columns.length - 1} />
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="py-3 pl-3.5 text-left font-medium text-ink">
                    <span className="inline-flex flex-wrap items-center gap-1">
                      {copy.dividend.rowYield}
                      <Tooltip text={copy.dividend.rowYieldTip} label={copy.reportCard.tipButtonLabel} />
                    </span>
                  </th>
                  {table.columns.map((col, index) => (
                    <DividendTd key={col.year} cell={col.yield} isLatest={index === table.columns.length - 1} />
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-3 space-y-1 text-meta text-ink-sub">
            <p>{copy.dividend.note}</p>
            <p>
              {copy.dividend.noteRecordDatePrefix}
              <span className="inline-flex items-center gap-1">
                {copy.dividend.noteRecordDate}
                <Tooltip text={copy.dividend.noteRecordDateTip} label={copy.reportCard.tipButtonLabel} />
              </span>
              {copy.dividend.noteRecordDateSuffix}
            </p>
          </div>
        </>
      )}
    </section>
  );
}

// 칸 하나. 툴팁이 있는 칸(예: "공시 없음")만 버튼을 붙인다
function DividendTd({ cell, isLatest }: { cell: DividendCell; isLatest: boolean }) {
  return (
    <td
      className={`py-3 pl-2 text-right tabular-nums text-ink last:pr-3.5 ${isLatest ? 'font-extrabold' : ''}`}
    >
      {cell.tooltip === null ? (
        cell.text
      ) : (
        <span className="inline-flex items-center justify-end gap-1">
          {cell.text}
          <Tooltip text={cell.tooltip} label={copy.reportCard.tipButtonLabel} />
        </span>
      )}
    </td>
  );
}
