import { NotFoundState } from '@/components/NotFoundState';
import { copy } from '@/lib/copy';

// 없는 업종 주소 (FS 12장 5번 기본안). 이 세그먼트의 notFound()가 여기로 온다
export default function IndustryNotFound() {
  return <NotFoundState message={copy.industry.notFoundDivision} />;
}
