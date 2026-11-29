import { SearchX } from 'lucide-react';
import { EmptyState } from '@/components/EmptyState';

// DESIGN-V3 6-10: 없는 주소(404) 화면. 빈 상태 상자와 같은 모양이고 문장이 페이지 제목(h1)이다
export function NotFoundState({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-content px-4 pt-6 sm:px-6 sm:pt-16">
      <EmptyState message={message} icon={SearchX} isHeading className="mx-auto max-w-2xl" />
    </div>
  );
}
