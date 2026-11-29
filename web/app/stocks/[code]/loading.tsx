import { Skeleton } from '@/components/Skeleton';

// FS 8-2, DESIGN-V3 6-10: 실제 종목 화면(5-2)과 같은 모양의 스켈레톤.
// 회전·문구 없이 빈 칸만 깔아 화면 구조를 보여준다.
export default function StockLoading() {
  return (
    <>
      {/* 표지: 회사 이름, 정보 알약, 읽는 순서 줄 */}
      <div className="bg-cover">
        <div className="mx-auto max-w-content px-4 pb-12 pt-3 sm:px-6 sm:pb-22 sm:pt-8">
          <Skeleton tone="cover" className="h-10 w-48 sm:h-16 sm:w-72" />
          <Skeleton tone="cover" className="mt-3 h-7 w-80 max-w-full" />
          <Skeleton tone="cover" className="mt-4 h-9 w-full sm:mt-7" />
        </div>
      </div>
      <div className="mx-auto max-w-content px-4 sm:px-6">
        {/* DESIGN-V2 2-1: 실적은 전체 폭 맨 위, 그 아래 리포트카드 | 주가 수준·배당 두 단 */}
        <div className="sheet relative -mt-8 shadow-sheet sm:-mt-14">
          <Skeleton className="h-72 w-full" />
        </div>
        <div className="mt-4 grid gap-6 sm:mt-6 lg:grid-cols-3">
          {/* 리포트카드 자리 */}
          <Skeleton className="h-64 w-full lg:col-span-2" />
          <div className="space-y-4">
            {/* FS 9-1: 주가 수준·배당 자리 */}
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        </div>
        {/* PRD 3-5: 기사·공시는 재무 아래 전체 폭 */}
        <div className="mt-6 grid gap-4 sm:mt-8 sm:gap-6 lg:grid-cols-2">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    </>
  );
}
