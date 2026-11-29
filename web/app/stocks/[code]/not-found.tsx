import { NotFoundState } from '@/components/NotFoundState';
import { copy } from '@/lib/copy';

// FS 8-2, FS 12장 2번: 없는 종목 주소 (404)
export default function StockNotFound() {
  return <NotFoundState message={copy.stock.notFound} />;
}
