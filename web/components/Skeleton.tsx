// FS 7장, DESIGN-V3 6-10: 로딩 자리 (서버 컴포넌트, 빈 칸). 화면 낭독에서는 숨긴다.
// tone="cover"는 가지색 표지 위에 놓는 칸이다.
export function Skeleton({ className, tone = 'light' }: { className: string; tone?: 'light' | 'cover' }) {
  const fill = tone === 'cover' ? 'bg-cover-2' : 'bg-skeleton';
  return <div aria-hidden="true" className={`animate-skeleton rounded-md ${fill} ${className}`} />;
}
