import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';

import { SortHeaderLink } from '@/components/SortHeaderLink';

// FS 7장 DataTable, DESIGN-V3 6-12: PC는 가지색 머리 줄 + 흰 행(세로선 없이 행 사이 1px line), 모바일은 같은 열 정의의 카드 목록.
// 래퍼만 가로 스크롤을 허용하고 페이지 전체는 밀리지 않게 한다.

export type SortDir = 'asc' | 'desc';

export interface DataColumn<T> {
  id: string;
  header: string;
  sortKey?: string | null; // 정렬할 수 있는 열이면 키, 아니면 없음
  align?: 'left' | 'center' | 'right'; // 없으면 왼쪽
  cell: (row: T) => ReactNode;
}

export interface DataSort {
  key: string;
  dir: SortDir;
}

interface DataTableProps<T> {
  caption: string;
  columns: DataColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  sort: DataSort;
  mode?: 'button' | 'link';
  onSort?: (key: string) => void;
  sortHref?: (key: string) => string;
  dimmed?: boolean; // 조회 중에는 흐리게 (내용은 그대로 둔다)
}

function ariaSortOf(isSorted: boolean, dir: SortDir): 'ascending' | 'descending' | 'none' {
  if (!isSorted) return 'none';
  return dir === 'asc' ? 'ascending' : 'descending';
}

// 열 정렬 → Tailwind 글자 정렬 클래스 (머리칸·값 칸이 같이 쓴다)
const ALIGN_CLASS = { left: 'text-left', center: 'text-center', right: 'text-right' } as const;

// 정렬 방향은 글자(▲▼)가 아니라 lucide 화살표로 보여 준다
function SortIcon({ dir }: { dir: SortDir }) {
  const Icon = dir === 'asc' ? ArrowUp : ArrowDown;
  return <Icon aria-hidden="true" className="h-3 w-3 shrink-0" />;
}

export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  sort,
  mode = 'button',
  onSort,
  sortHref,
  dimmed = false,
}: DataTableProps<T>) {
  const isSorted = (key: string) => key === sort.key;

  // PC 머리칸과 모바일 정렬 줄이 같은 열 정의·같은 정렬 동작을 쓰도록 한 곳에서 만든다
  const headerNode = (column: DataColumn<T>) => {
    const key = column.sortKey ?? null;
    if (key === null) return column.header;
    const sorted = isSorted(key);
    if (mode === 'link' && sortHref) {
      return <SortHeaderLink href={sortHref(key)} label={column.header} sorted={sorted} dir={sort.dir} />;
    }
    if (onSort) {
      return (
        <button
          type="button"
          onClick={() => onSort(key)}
          className={`inline-flex items-center gap-1 underline-offset-4 hover:underline ${sorted ? 'font-extrabold' : ''}`}
        >
          {column.header}
          {sorted && <SortIcon dir={sort.dir} />}
        </button>
      );
    }
    return column.header;
  };

  // 모바일 카드에서 종목명(첫 열)과 시장·코드는 한 줄에, 나머지 숫자는 "이름 값" 짝으로 둔다 (DESIGN 6-6)
  const metaColumns = columns.filter((column) => column.id === 'code' || column.id === 'market');
  const valueColumns = columns.filter(
    (column) => column.id !== 'name' && column.id !== 'code' && column.id !== 'market'
  );

  return (
    <div className={`max-w-full transition-opacity ${dimmed ? 'opacity-50' : ''}`}>
      {/* PC(lg 이상): 표 */}
      <div className="hidden overflow-x-auto rounded-md bg-surface lg:block">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">{caption}</caption>
          {/* on-cover: 가지색 머리 줄 안의 포커스 링은 라일락 */}
          <thead className="on-cover bg-cover">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  aria-sort={
                    column.sortKey != null ? ariaSortOf(isSorted(column.sortKey), sort.dir) : undefined
                  }
                  className={`whitespace-nowrap px-2.5 py-3.5 text-meta font-semibold first:pl-5 last:pr-5 xl:px-3 ${
                    column.sortKey != null && isSorted(column.sortKey) ? 'text-on-cover' : 'text-on-cover-sub'
                  } ${ALIGN_CLASS[column.align ?? 'left']}`}
                >
                  {headerNode(column)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className="relative border-t border-line align-top text-ink first:border-t-0 hover:bg-subtle">
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={`whitespace-nowrap px-2.5 py-3.5 first:pl-5 last:pr-5 xl:px-3 ${
                      ALIGN_CLASS[column.align ?? 'left']
                    } ${column.align === 'right' ? 'tabular-nums' : ''}`}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 모바일(lg 미만): 같은 열 정의로 만든 카드 목록. 표를 옆으로 밀어 보지 않는다 */}
      <ul className="space-y-2 lg:hidden" aria-label={caption}>
        {columns.some((column) => column.sortKey != null) && (
          <li className="flex flex-wrap items-center gap-2 px-1 text-meta text-muted">
            {columns.map((column) => {
              if (column.sortKey == null) return null;
              return (
                <span
                  key={column.id}
                  className={`inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm [&>*]:min-h-8 ${
                    isSorted(column.sortKey)
                      ? 'on-cover border-cover bg-cover text-on-cover'
                      : 'border-line bg-surface text-ink'
                  }`}
                >
                  {headerNode(column)}
                </span>
              );
            })}
          </li>
        )}
        {rows.map((row) => (
          // relative: 종목명 링크의 after(카드 전체 누르기)가 카드 밖 화면까지 덮지 않게 한다
          <li key={rowKey(row)} className="relative rounded-md bg-surface p-4">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-base font-extrabold text-ink [&_a]:font-extrabold">{columns[0]?.cell(row)}</span>
              {metaColumns.map((column) => (
                <span key={column.id} className="text-meta text-muted tabular-nums">
                  {column.cell(row)}
                </span>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
              {valueColumns.map((column) => (
                <div key={column.id} className="text-sm">
                  <span className="block text-meta text-muted">{column.header}</span>
                  <span className="block tabular-nums text-ink">{column.cell(row)}</span>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
