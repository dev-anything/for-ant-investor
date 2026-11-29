import { Info } from 'lucide-react';
import type { ReactNode } from 'react';

import { copy } from '@/lib/copy';
import type { CapitalImpairment } from '@/lib/data/stock';

// PRD 4장 F-05 자본잠식 안내, DESIGN-V3 6-10: 안내 박스 + ⓘ(muted). 옅은 지표 칸 안에서도 보이게 흰 바탕이다. 경고색은 쓰지 않는다.
// none·unknown은 아무것도 그리지 않는다 (PRD 4장 F-05 표). 문구는 copy 그대로다
export function CapitalNotice({ impairment }: { impairment: CapitalImpairment }) {
  if (impairment === 'full') return <CapitalBox>{copy.reportCard.capital.full}</CapitalBox>;
  if (impairment === 'partial') return <CapitalBox>{copy.reportCard.capital.partial}</CapitalBox>;
  return null;
}

function CapitalBox({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-md border border-line bg-surface px-4 py-3 text-sm text-ink">
      <Info size={16} strokeWidth={2} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
