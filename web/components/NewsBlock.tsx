import type { ReactNode } from 'react';
import { NaverAttribution } from '@/components/NaverAttribution';
import { NewsList } from '@/components/NewsList';
import { copy } from '@/lib/copy';
import type { NewsResult } from '@/lib/news-text';

// FS 9-6 NewsBlock, DESIGN-V3 6-11: 칸 제목 줄(오른쪽 네이버 표시) + 결과를 흰 카드에 담는다.
// title이 없으면 제목은 화면 표지가 보여 준 것으로 보고(/news) headingId로 그 제목을 가리킨다.
// 네이버 표시는 어느 경우든 결과와 같은 카드에 둔다 (네이버 약관)
export function NewsBlock({
  title,
  headingId,
  result,
  footer,
}: {
  title?: string;
  headingId: string;
  result: NewsResult;
  footer?: ReactNode;
}) {
  return (
    <section aria-labelledby={headingId} className="sheet min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {title !== undefined && (
          <h2 id={headingId} className="text-section font-extrabold text-ink">
            {title}
          </h2>
        )}
        <span className="ml-auto">
          <NaverAttribution />
        </span>
      </div>

      {result.status === 'error' && <p className="mt-4 text-sm text-ink-sub">{copy.news.error}</p>}
      {result.status === 'ok' && result.items.length === 0 && (
        <p className="mt-4 text-sm text-ink-sub">{copy.news.empty}</p>
      )}
      {result.status === 'ok' && result.items.length > 0 && <NewsList items={result.items} />}

      {footer && <div className="mt-4 text-sm font-bold text-brand">{footer}</div>}
    </section>
  );
}
