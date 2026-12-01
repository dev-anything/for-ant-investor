'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { copy } from '@/lib/copy';
import { pageBlock } from '@/lib/pagination';
import { listHref, type ListLink } from '@/lib/params';

// FS 7장 Pagination: 쪽 번호를 10개씩 묶어 보여 주고(1~10, 11~20…), 양쪽 화살표로 묶음을 넘긴다 (2026-11-30 사용자 결정).
// 쪽 수가 1이면 그리지 않는다.
// onChange(스크리너 버튼) 또는 link(업종 목록 링크 모드: URL 쿼리만 바꿔 서버가 다시 그린다) 가운데 하나를 쓴다.
// DESIGN 6-7, DESIGN-V3 6-3: 36px 원형, 현재 쪽만 보라 채움, 화살표는 lucide 아이콘.
export function Pagination({
  page,
  pageCount,
  onChange,
  link,
}: {
  page: number;
  pageCount: number;
  onChange?: (page: number) => void;
  link?: ListLink;
}) {
  if (pageCount <= 1) return null;
  const block = pageBlock(page, pageCount);

  // DESIGN 6-15: 포커스 링은 globals.css의 :focus-visible 규칙이 맡으므로 중복 클래스를 두지 않는다
  const baseButtonClass =
    'inline-flex h-9 w-full max-w-9 items-center justify-center rounded-full text-sm tabular-nums transition-colors disabled:opacity-40';
  // 640px 미만은 화살표 2개 + 번호 10개(12칸)가 한 줄에 들어가도록 칸이 폭을 나눠 가진다 (2026-11-30)
  const cellClass = 'flex min-w-0 flex-1 justify-center sm:w-9 sm:flex-none';
  const normalClass = `${baseButtonClass} text-ink-sub hover:bg-subtle`;
  const currentClass = `${baseButtonClass} bg-brand font-bold text-white`;

  // 한 칸. 링크 모드는 끝 쪽의 이전·다음을 링크 대신 흐린 글자로 둔다
  const control = (
    target: number,
    content: ReactNode,
    label: string | undefined,
    disabled: boolean,
    isCurrent: boolean
  ) => {
    const className = isCurrent ? currentClass : normalClass;
    if (link) {
      if (disabled) {
        return (
          <span aria-disabled="true" className={`${normalClass} opacity-40`}>
            {content}
          </span>
        );
      }
      return (
        <Link
          href={listHref(link.path, { ...link.state, page: target }, link.defaults)}
          aria-label={label}
          aria-current={isCurrent ? 'page' : undefined}
          className={className}
        >
          {content}
        </Link>
      );
    }
    return (
      <button
        type="button"
        className={className}
        disabled={disabled}
        aria-label={label}
        aria-current={isCurrent ? 'page' : undefined}
        onClick={() => onChange?.(target)}
      >
        {content}
      </button>
    );
  };

  return (
    <nav
      aria-label={copy.screener.pageLabel}
      className="mx-auto mt-6 flex max-w-md items-center justify-center gap-0.5 sm:max-w-none sm:gap-1"
    >
      <span className={cellClass}>
        {control(
          block.prev ?? page,
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />,
          copy.screener.prevBlock,
          block.prev === null,
          false
        )}
      </span>
      {block.pages.map((item) => (
        <span key={item} className={cellClass}>
          {control(item, item, `${item}${copy.screener.pageLabel}`, false, item === page)}
        </span>
      ))}
      <span className={cellClass}>
        {control(
          block.next ?? page,
          <ChevronRight aria-hidden="true" className="h-4 w-4" />,
          copy.screener.nextBlock,
          block.next === null,
          false
        )}
      </span>
    </nav>
  );
}
