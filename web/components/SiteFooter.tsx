import { copy } from '@/lib/copy';

// FS 7장, PRD 3-2, DESIGN-V3 6-2: 공통 푸터 (서버 컴포넌트, 존댓말, 가지색 바탕, 접지 않음)
export function SiteFooter() {
  return (
    <footer className="on-cover mt-8 bg-cover pb-10 pt-7 text-meta text-on-cover-sub sm:mt-16">
      <div className="mx-auto max-w-content space-y-1.5 px-4 sm:px-6">
        <p>{copy.footer.disclaimer}</p>
        <p>{copy.footer.source}</p>
        <p>{copy.footer.sourceNote}</p>
      </div>
    </footer>
  );
}
