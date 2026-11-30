'use client';

import { ChevronDown } from 'lucide-react';

import { Tooltip } from '@/components/Tooltip';
import { copy } from '@/lib/copy';
import { blockedBy, FILTER_SECTIONS, FILTERS, findFilter, MAX_FILTERS, type FilterSection } from '@/lib/filters';
import { filterTooltip } from '@/lib/screener-view';

// FS 8-3 FilterPanel, DESIGN 5-3·6-3: 주제별 묶음은 <details>로 접는다 (기본 펼침).
// 흐린 버튼은 aria-disabled로 두어 포커스는 가고, 충돌이면 이유 문장을 보여 준다.
// 3개를 다 골랐으면 나머지 칩은 클릭을 무시하고, 이미 고른 칩은 눌러서 해제할 수 있게 둔다 (PRD 4장 F-07)
// PC(lg 이상) 4열 배치에서 열마다 담을 칸 제목 (2026-11-30 사용자 결정). 넓은 칸은 칩을 두 열로 나눈다
const WIDE_SECTION = '매출과 이익';
// 열 간격: 1024px에서는 4열(열마다 버튼 200 + ⓘ 24px)이 들어갈 여유가 40px뿐이라 12px, 1280px 이상은 32px
// 모든 필터 버튼은 같은 폭(w-50 = 200px). 가장 긴 문구 "매출 1년 새 20% 이상 증가"가 굵게 선택돼도 한 줄에 들어가는 폭 (2026-11-30)
const PC_COLUMNS: string[][] = [[WIDE_SECTION], ['이익률', '빚'], ['자산과 자본', '배당']];

export function FilterPanel({
  selected,
  refYear,
  notice,
  onToggle,
  onHover,
}: {
  selected: number[];
  refYear: number | null;
  notice: string | null;
  onToggle: (id: number) => void;
  onHover: (id: number | null) => void;
}) {
  // 모바일 요약의 '고른 조건'과 개수는 이미 화면에 있는 칸 목록 이름·선택 수를 그대로 재사용한다 (새 문구 금지)
  const selectedCount = selected.length;
  const isFull = selectedCount >= MAX_FILTERS;

  // 칸 하나 (제목 + 칩 목록). 접고 펼 수 있다
  const renderSection = (section: FilterSection) => (
    <details key={section.title} open className="group">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-sm py-3 text-base font-extrabold text-ink [&::-webkit-details-marker]:hidden">
        <span>{section.title}</span>
        <ChevronDown
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180"
        />
      </summary>
      {/* 2026-11-30 사용자 결정: 칩은 글자 폭만큼만(줄바꿈 없음) 차지하고 ⓘ와 한 묶음으로 세로로 쌓인다.
            넓은 칸(매출과 이익)은 PC에서 위→아래로 채우는 두 열이다 */}
      <div
        className={`flex flex-col items-start gap-2 pb-3 ${
          section.title === WIDE_SECTION ? 'lg:grid lg:grid-flow-col lg:grid-rows-5 lg:gap-x-3 xl:gap-x-8' : ''
        }`}
      >
        {FILTERS.filter((f) => section.groups.includes(f.group)).map((filter) => {
          const isSelected = selected.includes(filter.id);
          const partner = blockedBy(selected, filter.id);
          const isFullBlocked = isFull && !isSelected;
          const isBlocked = partner !== null || isFullBlocked;
          return (
            <div key={filter.id} className="inline-flex max-w-full items-center gap-1">
              <button
                type="button"
                aria-pressed={isSelected}
                aria-disabled={isBlocked || undefined}
                onClick={() => {
                  if (!isFullBlocked) onToggle(filter.id);
                }}
                onMouseEnter={() => onHover(partner !== null ? filter.id : null)}
                onMouseLeave={() => onHover(null)}
                onFocus={() => onHover(partner !== null ? filter.id : null)}
                onBlur={() => onHover(null)}
                className={`inline-flex min-h-9 w-50 max-w-full items-center whitespace-nowrap rounded-full border px-4 py-1 text-left text-sm transition-colors ${
                  isSelected
                    ? 'border-cover bg-cover font-bold text-on-cover'
                    : 'border-line bg-white text-ink hover:bg-subtle'
                } ${isBlocked ? 'opacity-40' : ''}`}
              >
                {filter.shortLabel}
              </button>
              <span className="flex h-9 w-5 shrink-0 items-center justify-center">
                <Tooltip text={filterTooltip(filter, refYear)} label={`${filter.label} 설명 보기`} />
              </span>
            </div>
          );
        })}
      </div>
    </details>
  );

  // PC에서는 고른 조건 칩·4열·안내 문장을 한 덩어리로 가운데에 두어 왼쪽 시작선을 맞춘다 (2026-11-30 사용자 결정)
  const body = (
    <div className="lg:mx-auto lg:w-fit">
      {selectedCount > 0 && (
        <ul className="mb-4 flex flex-wrap gap-2" aria-label="고른 조건">
          {selected.map((id) => {
            const filterDef = findFilter(id);
            const label = filterDef?.label ?? '';
            return (
              <li
                key={id}
                className="inline-flex items-center gap-1 rounded-full bg-cover px-3 py-1 text-sm font-bold text-on-cover"
              >
                <span>{filterDef?.shortLabel ?? label}</span>
                <button
                  type="button"
                  aria-label={copy.screener.removeChip(label)}
                  onClick={() => onToggle(id)}
                  className="px-1 text-on-cover-sub hover:text-on-cover"
                >
                  ✕
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* 2행 배치(2026-11-30 사용자 결정): PC는 4열 — 매출과 이익(칩 2열) | 이익률·빚 | 자산과 자본·배당. 모바일은 위에서 아래로 */}
      <div className="divide-y divide-line lg:grid lg:grid-cols-[auto_auto_auto] lg:gap-x-3 xl:gap-x-8 lg:divide-y-0">
        {PC_COLUMNS.map((titles) => (
          <div key={titles.join('|')} className="divide-y divide-line lg:divide-y-0">
            {titles.map((title) => {
              const section = FILTER_SECTIONS.find((item) => item.title === title);
              return section ? renderSection(section) : null;
            })}
          </div>
        ))}
      </div>

      <p
        role="status"
        aria-live="polite"
        className={`text-sm font-medium text-ink ${notice ? 'mt-3 rounded-md bg-subtle px-3 py-2' : ''}`}
      >
        {notice ?? ''}
      </p>
    </div>
  );

  return (
    <>
      {/* 모바일(lg 미만): 패널 전체를 접고, 요약에 고른 조건 수를 그대로 보여 준다 */}
      <details className="rounded-lg bg-surface p-4 sm:p-6 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-sm text-base font-extrabold text-ink [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            <span>고른 조건</span>
            {selectedCount > 0 && (
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-soft text-meta font-bold tabular-nums text-brand">
                {selectedCount}
              </span>
            )}
          </span>
          <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-muted" />
        </summary>
        <div className="pt-4">{body}</div>
      </details>

      {/* PC(lg 이상): 필터 묶음은 기본 펼침 상태로 항상 보인다 */}
      <section aria-labelledby="filter-panel-title" className="hidden rounded-lg bg-surface px-5 py-4 lg:block">
        <h2 id="filter-panel-title" className="sr-only">
          고를 조건
        </h2>
        {body}
      </section>
    </>
  );
}
