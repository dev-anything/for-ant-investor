import type { Metadata } from 'next';
import Link from 'next/link';
import { NewsBlock } from '@/components/NewsBlock';
import { PageCover } from '@/components/PageCover';
import { Pagination } from '@/components/Pagination';
import { copy } from '@/lib/copy';
import { getNewsPage } from '@/lib/data/news';
import { DEFAULT_LIST_STATE, listHref } from '@/lib/params';
import {
  NEWS_MAX_PAGE,
  NEWS_PAGE_SIZE,
  parseNewsPage,
} from '@/lib/news-text';

// FS 9-6 /news (PRD 4장 F-18): 경제 기사 목록. 상단 메뉴에는 넣지 않는다 (첫 화면 "기사 더 보기"로만 들어간다)
export const revalidate = 1800;

const NEWS_PATH = '/news';
const PAGE_LINK_CLASS =
  'inline-flex h-10 items-center rounded-full border border-line bg-surface px-4 font-semibold text-ink transition-colors hover:border-brand hover:text-brand';

type NewsPageProps = {
  searchParams: Promise<{ page?: string | string[] }>;
};

export async function generateMetadata(): Promise<Metadata> {
  return { title: copy.news.pageMeta };
}

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const { page: rawPage } = await searchParams;
  const page = parseNewsPage(rawPage);
  const result = await getNewsPage(page);

  // 전체 개수를 알면 쪽 수를 정하고, 모르면 이전·다음 링크만 둔다
  const total = result.status === 'ok' ? result.total : null;
  const pageCount = total === null ? page : Math.min(NEWS_MAX_PAGE, Math.max(1, Math.ceil(total / NEWS_PAGE_SIZE)));
  const hasMore = result.status === 'ok' && result.items.length === NEWS_PAGE_SIZE && page < NEWS_MAX_PAGE;
  const pageState = (target: number) => ({ ...DEFAULT_LIST_STATE, page: target });

  return (
    <>
      <PageCover title={copy.news.homeTitle} titleId="news-page-title" />
      <div className="mx-auto max-w-content px-4 pt-4 sm:px-6 sm:pt-6">
        <NewsBlock headingId="news-page-title" result={result} />
        {total !== null ? (
          <Pagination
            page={page}
            pageCount={pageCount}
            link={{ path: NEWS_PATH, state: pageState(page) }}
          />
        ) : (
          <nav aria-label={copy.news.pageLabel} className="mt-6 flex justify-center gap-2 text-sm">
            {page > 1 && (
              <Link href={listHref(NEWS_PATH, pageState(page - 1))} className={PAGE_LINK_CLASS}>
                {copy.news.prevPage}
              </Link>
            )}
            {hasMore && (
              <Link href={listHref(NEWS_PATH, pageState(page + 1))} className={PAGE_LINK_CLASS}>
                {copy.news.nextPage}
              </Link>
            )}
          </nav>
        )}
      </div>
    </>
  );
}
