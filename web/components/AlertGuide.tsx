// 마이페이지 알림 설정 칸의 "받을 수 있는 알림" (PRD F-13). 메일을 켜지 않아도 웹 알림이 오므로 늘 펼쳐 둔다.
import { copy } from '@/lib/copy';

export function AlertGuide() {
  const { title, items, note } = copy.mypage.alertGuide;

  return (
    <div>
      <h3 className="text-base font-bold text-ink">{title}</h3>
      <dl className="mt-2 divide-y divide-line text-sm">
        {items.map((item) => (
          <div key={item.name} className="py-2.5">
            <dt className="font-bold text-ink">{item.name}</dt>
            <dd className="mt-0.5 text-ink-sub">{item.description}</dd>
          </div>
        ))}
      </dl>
      <p className="border-t border-line pt-3 text-meta text-ink-sub">{note}</p>
    </div>
  );
}
