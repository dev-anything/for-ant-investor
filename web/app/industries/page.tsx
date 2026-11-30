import type { Metadata } from 'next';
import Link from 'next/link';
import { CountBadge } from '@/components/CountBadge';
import { NameBadge } from '@/components/NameBadge';
import { PageCover } from '@/components/PageCover';
import { copy } from '@/lib/copy';
import { getIndustryTopCompaniesForCards, getIndustryTree } from '@/lib/data/industry';
import { cleanSectionName } from '@/lib/format';
import { attachTopCompanies, groupIndustryTree } from '@/lib/industry';

// FS 3-3: 업종 화면 1시간
export const revalidate = 3600;

export const metadata: Metadata = { title: copy.industry.listMeta };

// FS 9-7 `/industries` (서버): DESIGN 5-4대로 대분류 제목 아래 중분류 카드를 격자로 펼친다 (접기 없음).
export default async function IndustriesPage() {
  // 업종 트리와 상위 회사를 병렬로 부르고 division_code로 합친다 (5-9 실패 시 회사 줄만 생략).
  const [tree, topCompanies] = await Promise.all([getIndustryTree(), getIndustryTopCompaniesForCards()]);
  const sections = attachTopCompanies(groupIndustryTree(tree), topCompanies);

  return (
    <>
      <PageCover title={copy.industry.listTitle}>
        <p>{copy.industry.listIntro}</p>
      </PageCover>
      <div className="mx-auto max-w-content space-y-10 px-4 pt-6 sm:px-6 sm:pt-8">
        {sections.map((section) => (
          <section key={section.sectionCode} aria-labelledby={`section-${section.sectionCode}`}>
            {/* 배지는 대분류 제목 바로 오른쪽에 붙인다 (DESIGN-V2 3-2) */}
            <h2
              id={`section-${section.sectionCode}`}
              className="flex items-center gap-2.5 text-section font-extrabold text-ink"
            >
              <span className="min-w-0 break-keep break-words">
                {cleanSectionName(section.sectionName) ?? section.sectionName}
              </span>
              <CountBadge count={section.companyCount} tone="page" />
            </h2>
            {/* 표준산업분류 이름은 줄이지 않고 카드 안에서 줄바꿈한다 (라이선스). */}
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {section.divisions.map((division) => (
                <li key={division.divisionCode}>
                  <Link
                    href={`/industries/${division.divisionCode}`}
                    className="group block h-full rounded-md border border-transparent bg-surface p-4 transition-colors hover:border-brand sm:p-5"
                  >
                    <div className="flex items-start gap-3">
                      <span className="min-w-0 flex-1 break-keep break-words text-base font-bold text-ink group-hover:text-brand">
                        {division.divisionName}
                      </span>
                      <CountBadge count={division.companyCount} />
                    </div>
                    {/* 카드 전체가 링크라 회사 이름 배지는 링크로 만들지 않는다 (PRD 10장 36번, DESIGN-V2 3-1). */}
                    {division.companyNames.length > 0 && (
                      <ul aria-label={copy.industry.companyBadgesAria} className="mt-3 flex flex-wrap gap-1.5">
                        {division.companyNames.map((name) => (
                          <li key={name} className="flex min-w-0 max-w-full">
                            <NameBadge name={name} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
