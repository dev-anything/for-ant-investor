import { ArrowUpRight, ChartColumn, LayoutGrid, ListFilter, MessageSquareText } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import { HomeNews } from '@/components/HomeNews';
import { SearchBox } from '@/components/SearchBox';
import { Skeleton } from '@/components/Skeleton';
import { copy } from '@/lib/copy';

// FS 3-3: 첫 화면은 기사 칸 때문에 30분마다 다시 그린다 (FS 3-3, F-18)
export const revalidate = 1800;

const SHORTCUTS = [
  { href: '/screener', icon: ListFilter, title: copy.nav.screener, hint: copy.search.hint },
  { href: '/industries', icon: LayoutGrid, title: copy.industry.listTitle, hint: copy.search.industryHint },
];

// 첫 화면 검색창 아래 "보여 주는 것" 3개의 아이콘. 문구 순서(copy.search.heroFeatures)와 맞춘다
const HERO_FEATURE_ICONS = [ChartColumn, ArrowUpRight, MessageSquareText];

// FS 8-1 `/` 검색 (F-01). 검색은 SearchBox가 API Route를 부른다. 경제 기사 칸(F-18)은 Suspense 안에서 따로 기다린다
export default function HomePage() {
  return (
    <>
      {/* DESIGN-V3 5-3: 표지형 히어로. 큰 제목은 서비스가 답하는 질문, 검색창 라벨 "종목 검색"은 스크린 리더용 (2026-12-01) */}
      <div className="on-cover bg-cover text-on-cover">
        <div className="mx-auto max-w-content px-4 pb-10 pt-6 sm:px-6 sm:pb-22 sm:pt-14">
          <h1 className="text-[2rem] font-extrabold leading-tight tracking-[-0.02em] sm:text-cover-title sm:leading-[1.15]">
            {copy.search.heroTitle.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-3 text-base text-on-cover-sub sm:text-lg">{copy.search.heroLead}</p>
          {/* 2026-12-01: 바로가기 2개를 검색창 오른쪽에 둔다 (1024px 이상 한 줄, 그 아래는 검색창 밑 두 칸). 버튼은 글이 잘리지 않게 내용 폭대로 */}
          <div className="mt-6 flex flex-col gap-3 sm:mt-9 lg:flex-row lg:items-center lg:gap-4">
            <div className="min-w-0 lg:max-w-[520px] lg:flex-1">
              <SearchBox />
            </div>
            {/* 두 버튼 폭을 같게: 1fr 두 칸이라 긴 쪽 글 폭에 맞춰 둘 다 늘어난다 */}
            <div className="grid grid-cols-2 gap-3 lg:shrink-0 lg:gap-4">
              {SHORTCUTS.map(({ href, icon: Icon, title, hint }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex h-14 min-w-0 items-center justify-center gap-3 rounded-full border border-cover-line bg-cover-2 px-4 transition-colors hover:border-cover-ring sm:h-16 sm:justify-start sm:px-5"
                >
                  {/* 640px 미만은 두 칸이 좁아 아이콘을 빼야 이름이 잘리지 않는다 */}
                  <Icon size={20} strokeWidth={2} aria-hidden="true" className="hidden shrink-0 text-on-cover-sub sm:block" />
                  <span className="min-w-0">
                    <span className="block whitespace-nowrap text-sm font-bold text-on-cover sm:text-base">{title}</span>
                    <span className="hidden whitespace-nowrap text-xs text-on-cover-sub sm:block">{hint}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 pl-5 text-sm text-on-cover-sub sm:mt-6">
            {copy.search.heroFeatures.map((feature, index) => {
              const Icon = HERO_FEATURE_ICONS[index];
              return (
                <li key={feature} className="flex items-center gap-2">
                  <Icon size={16} strokeWidth={2} aria-hidden="true" />
                  {feature}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mx-auto max-w-content px-4 pt-4 sm:px-6 sm:pt-6">
        <Suspense fallback={<Skeleton className="h-96 w-full rounded-lg" />}>
          <HomeNews />
        </Suspense>
      </div>
    </>
  );
}
