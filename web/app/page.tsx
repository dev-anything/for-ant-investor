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
      {/* DESIGN-V3 5-3: 표지형 히어로. 큰 제목은 서비스가 답하는 질문, 검색창 라벨 "종목 검색"은 SearchBox가 작게 보인다 (2026-12-01) */}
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
          <div className="mt-6 sm:mt-9">
            <SearchBox />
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
        {/* 바로가기 카드 2개. 문구·링크 대상은 copy의 기존 값 그대로 */}
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
          {SHORTCUTS.map(({ href, icon: Icon, title, hint }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-start gap-4 rounded-lg border border-transparent bg-surface p-4 transition-colors hover:border-brand sm:items-center sm:p-6"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-subtle text-brand">
                <Icon size={26} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <h2 className="text-lg font-extrabold text-ink group-hover:text-brand">{title}</h2>
                <p className="mt-1 text-sm text-ink-sub">{hint}</p>
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-4 sm:mt-6">
          <Suspense fallback={<Skeleton className="h-96 w-full rounded-lg" />}>
            <HomeNews />
          </Suspense>
        </div>
      </div>
    </>
  );
}
