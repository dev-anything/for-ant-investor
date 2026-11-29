import { NotFoundState } from '@/components/NotFoundState';
import { copy } from '@/lib/copy';

// 종목 밖의 없는 주소 (404). 문구는 lib/copy.ts의 임시 문구 (문구 미정)
export default function NotFound() {
  return <NotFoundState message={copy.notFoundPage} />;
}
