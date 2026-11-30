import { BADGE_BASE_CLASS } from '@/components/badge-class';

// 업종 카드의 회사 이름 배지 (PRD 10장 36번, DESIGN-V2 3-1, FS 9-7). 서버 부품이라 'use client'가 없다.
// 이름은 자르지 않는다. 평소에는 한 줄이고, 카드보다 긴 이름만 배지 안에서 줄을 바꾼다.
export function NameBadge({ name }: { name: string }) {
  return (
    <span className={`${BADGE_BASE_CLASS} min-h-6 max-w-full bg-subtle py-px leading-5`}>
      {/* flex 안의 글자는 min-w-0이 있어야 띄어쓰기 없는 긴 이름도 카드 밖으로 넘치지 않는다 */}
      <span className="min-w-0 break-keep break-words">{name}</span>
    </span>
  );
}
