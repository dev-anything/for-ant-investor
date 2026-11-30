// 페이지 번호 계산 (FS 7장 Pagination). 순수 함수: 화면 코드가 쪽 수·번호 목록만 받아 그린다.

// 한 번에 보여 줄 쪽 번호 개수 (2026-11-30 사용자 결정: 1~10, 11~20처럼 10개씩 묶음)
export const PAGE_BLOCK_SIZE = 10;

/** 전체 개수와 쪽당 개수로 쪽 수를 구한다. 결과가 0개여도 1쪽으로 본다 (빈 목록 화면용). */
export function pageCountOf(total: number, size: number): number {
  return Math.max(1, Math.ceil(total / size));
}

// 현재 쪽이 든 묶음의 번호들과 양쪽 화살표가 갈 쪽
export interface PageBlock {
  pages: number[];
  // 이전 묶음의 마지막 쪽. 첫 묶음이면 null
  prev: number | null;
  // 다음 묶음의 첫 쪽. 마지막 묶음이면 null
  next: number | null;
}

/**
 * 현재 쪽이 든 10개 묶음 (예: 13쪽 → 11~20). 마지막 묶음은 마지막 쪽까지만.
 * 화살표는 한 쪽씩이 아니라 묶음을 넘긴다: ← 이전 묶음의 마지막 쪽, → 다음 묶음의 첫 쪽.
 */
export function pageBlock(page: number, pageCount: number): PageBlock {
  const current = Math.min(Math.max(1, page), Math.max(1, pageCount));
  const start = Math.floor((current - 1) / PAGE_BLOCK_SIZE) * PAGE_BLOCK_SIZE + 1;
  const end = Math.min(start + PAGE_BLOCK_SIZE - 1, pageCount);
  const pages: number[] = [];
  for (let p = start; p <= end; p += 1) pages.push(p);
  return {
    pages,
    prev: start > 1 ? start - 1 : null,
    next: end < pageCount ? end + 1 : null,
  };
}
