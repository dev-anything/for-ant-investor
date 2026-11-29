import { copy } from '@/lib/copy';

// FS 8-2 InsightList, DESIGN-V3 5-2: "눈여겨볼 변화" 문장(테두리 칸). 문장이 없으면 영역(제목 포함)을 그리지 않는다 (PRD 4장 F-05)
// items는 topInsights가 만든 문장 목록 (배치가 저장한 우선순위 순서 그대로)
export function InsightList({ items }: { items: { text: string }[] }) {
  if (items.length === 0) return null;
  return (
    <div className="rounded-md border border-line p-4 sm:px-6">
      <h3 className="text-base font-semibold text-ink">{copy.reportCard.insightTitle}</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink">
        {items.map((item, index) => (
          <li key={index}>{item.text}</li>
        ))}
      </ul>
    </div>
  );
}
