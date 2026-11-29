import Link from 'next/link';

import { copy } from '@/lib/copy';

// "같은 업종 회사 보기" 링크. 리포트카드 아래와, 리포트카드가 숨는 금융회사의 실적 아래 한 줄에 같이 쓴다 (FS 9-2)
export function IndustryCompareLink({ divisionCode }: { divisionCode: string }) {
  return (
    <Link
      href={`/industries/${divisionCode}/compare`}
      className="text-[15px] font-bold text-brand underline-offset-4 hover:underline"
    >
      {copy.industry.compareLink}
    </Link>
  );
}
