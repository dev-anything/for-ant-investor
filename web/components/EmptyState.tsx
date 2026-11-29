import { Inbox, type LucideIcon } from 'lucide-react';

// FS 7장, DESIGN-V3 6-10: 데이터 없음 (흰 상자 + 동그란 바탕의 아이콘 + 한 문장).
// isHeading은 그 문장이 화면의 유일한 제목일 때(404) h1로 그린다
export function EmptyState({
  message,
  className = 'mt-6',
  icon: Icon = Inbox,
  isHeading = false,
}: {
  message: string;
  className?: string;
  icon?: LucideIcon;
  isHeading?: boolean;
}) {
  const Text = isHeading ? 'h1' : 'p';
  return (
    <div className={`flex flex-col items-center gap-3.5 rounded-lg bg-surface px-4 py-9 text-center ${className}`}>
      <span className="flex h-18 w-18 items-center justify-center rounded-full bg-subtle">
        <Icon size={36} strokeWidth={1.75} className="text-muted" aria-hidden="true" />
      </span>
      <Text className="text-base text-ink-sub">{message}</Text>
    </div>
  );
}
