import { Skeleton } from '@/components/Skeleton';

// FS 8-3 로딩, DESIGN-V3 6-10: 표지·문장 입력칸·필터 패널·결과 자리를 실제 모양에 맞춰 깐다
export default function ScreenerLoading() {
  return (
    <>
      <div className="bg-cover">
        <div className="mx-auto max-w-content px-4 pb-6 pt-3 sm:px-6 sm:pb-10 sm:pt-6">
          <Skeleton tone="cover" className="h-8 w-44 sm:h-10" />
        </div>
      </div>
      <div className="mx-auto max-w-content px-4 pt-4 sm:px-6 sm:pt-6">
        <Skeleton className="h-28 w-full rounded-lg" />
        <div className="mt-4 grid gap-6 sm:mt-6 lg:grid-cols-[300px_1fr]">
          <Skeleton className="h-14 w-full rounded-lg lg:h-96" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      </div>
    </>
  );
}
