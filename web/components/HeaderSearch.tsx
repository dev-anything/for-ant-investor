'use client';

import { Search } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { SearchBox } from '@/components/SearchBox';
import { copy } from '@/lib/copy';

// FS 7장 AppHeader, DESIGN-V3 6-1: 헤더의 작은 알약 검색창.
// 홈에서는 숨기고, 640px 미만은 돋보기 버튼으로 헤더 아래에 펼친다. 검색 로직은 기존 SearchBox 그대로.
export function HeaderSearch() {
  const pathname = usePathname();
  const [isExpanded, setIsExpanded] = useState(false);

  if (pathname === '/') return null;

  return (
    // 검색창은 남은 폭을 채우고, 좁아지면 줄어든다 (640~1023px 헤더 넘침 방지)
    <div className="flex min-w-0 flex-1 items-center">
      <button
        type="button"
        aria-label={copy.search.label}
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded((prev) => !prev)}
        className="ml-auto flex h-10 w-10 items-center justify-center rounded-full bg-cover-2 text-on-cover sm:hidden"
      >
        <Search size={20} strokeWidth={2} aria-hidden="true" />
      </button>
      <div
        className={`${
          isExpanded ? 'block' : 'hidden'
        } fixed inset-x-0 top-16 z-40 min-w-0 border-t border-cover-line bg-cover px-4 py-3 sm:static sm:block sm:w-full sm:max-w-[340px] sm:border-0 sm:bg-transparent sm:p-0`}
      >
        <SearchBox compact />
      </div>
    </div>
  );
}
