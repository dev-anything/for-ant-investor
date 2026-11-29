import Link from 'next/link';
import { Menu, Radar } from 'lucide-react';
import { Suspense } from 'react';
import { AuthMenu } from '@/components/AuthMenu';
import { HeaderSearch } from '@/components/HeaderSearch';
import { NavLink } from '@/components/NavLink';
import { copy } from '@/lib/copy';

// FS 7장, DESIGN-V3 6-1: 공통 머리 (서버 컴포넌트 유지). 표지와 이어지는 가지색, 위 고정.
export function AppHeader() {
  return (
    <header className="on-cover sticky top-0 z-40 bg-cover text-on-cover">
      <div className="mx-auto flex h-16 max-w-content items-center justify-between gap-2 px-4 sm:h-18 sm:gap-6 sm:px-6">
        {/* 라일락 원형 심볼(34px) + 로고 글자(20px/800) */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5 text-on-cover">
          <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-lilac text-cover">
            <Radar size={22} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap text-xl font-extrabold">{copy.brand}</span>
        </Link>

        {/* 가운데 작은 검색창. 홈에서는 HeaderSearch가 스스로 숨는다 */}
        <HeaderSearch />

        {/* 오른쪽 그룹: [넓은 화면 nav] [AuthMenu] [좁은 화면 ≡] */}
        <div className="ml-auto flex shrink-0 items-center gap-2 lg:gap-7">
          {/* 가로 메뉴는 1024px 이상에서만. 그 아래는 ≡ 접기 메뉴를 쓴다 (헤더 넘침 방지) */}
          <nav aria-label={copy.nav.label} className="hidden items-center gap-7 text-[15px] font-medium lg:flex">
            <NavLink href="/">{copy.nav.search}</NavLink>
            <NavLink href="/screener">{copy.nav.screener}</NavLink>
            {/* PRD 4장 F-15 (2차). /industries/… 전부에서 켜진다 (isActivePath 접두어 판정) */}
            <NavLink href="/industries">{copy.nav.industry}</NavLink>
          </nav>

          {/* 확장 (F-11): 로그인 메뉴. 쿼리(`?login=`)를 읽으니 Suspense로 감싼다. AuthMenu와 같은 폭을 미리 확보 */}
          <Suspense fallback={<div className="flex h-10 sm:min-w-40" aria-hidden="true" />}>
            <AuthMenu />
          </Suspense>

          {/* 1024px 미만 접기 메뉴: 원형 버튼 + 한 단 밝은 가지색 펼침 */}
          <details className="relative lg:hidden">
            <summary
              aria-label={copy.nav.label}
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full bg-cover-2 text-on-cover [&::-webkit-details-marker]:hidden"
            >
              <Menu size={20} strokeWidth={2} aria-hidden="true" />
            </summary>
            <nav
              aria-label={copy.nav.label}
              className="absolute right-0 top-full z-50 mt-2 flex w-48 flex-col gap-3 rounded-md border border-cover-ring bg-cover-2 p-4 text-[15px]"
            >
              <NavLink href="/">{copy.nav.search}</NavLink>
              <NavLink href="/screener">{copy.nav.screener}</NavLink>
              <NavLink href="/industries">{copy.nav.industry}</NavLink>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
