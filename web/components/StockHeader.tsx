import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { ReadingTour } from '@/components/ReadingTour';
import { Tooltip } from '@/components/Tooltip';
import { WatchButton } from '@/components/WatchButton';
import { copy } from '@/lib/copy';
import { formatAccMt } from '@/lib/format';
import { buildPriceView } from '@/lib/stock-price';

import type { StockInfo } from '@/lib/data/stock';
import type { StockPrice } from '@/lib/stock-price';

// 누를 수 없는 알약은 테두리 없이 옅게 둬서 버튼처럼 보이지 않게 한다 (DESIGN-V3 6-4)
const FLAT_PILL_CLASS = 'rounded-full bg-cover-2/70 px-3 py-1 text-on-cover-sub';

// FS 8-2 StockHeader, PRD 3-5 머리, DESIGN-V3 5-2: 전체 폭 표지 (서버 컴포넌트)
// 정보 줄은 값이 있는 칸만 그린다. 12월 결산은 formatAccMt가 null을 줘서 생략된다 (PRD 3-5)
// 업종 이름은 F-15 업종 목록으로 가는 링크다 (PRD 4장 F-15, 2차)
// readingTour: status='ok'일 때만 넘긴다 (PRD 4장 F-16, FS 9-8). 없으면 안내·버튼도 없다
// watchable: 외국회사가 아닐 때만 true (PRD F-12, FS 9-12). 추적하기 버튼은 오른쪽에 둔다
// price: 종목명 오른쪽의 종가·시가총액. null이면 그 자리를 그리지 않는다 (PRD 3-5)
export function StockHeader({
  stock,
  price = null,
  readingTour,
  watchable = false,
}: {
  stock: StockInfo;
  price?: StockPrice | null;
  readingTour?: { isFinancial: boolean };
  watchable?: boolean;
}) {
  const accText = formatAccMt(stock.accMt);
  const priceView = price === null ? null : buildPriceView(price);
  // status='ok'면 실적 종이가 표지에 걸쳐 올라오므로 아래 여백을 남긴다 (page.tsx의 음수 여백과 짝)
  const hasOverlap = readingTour !== undefined;

  return (
    <header className="on-cover bg-cover text-on-cover">
      <div
        className={`mx-auto max-w-content px-4 pt-3 sm:px-6 sm:pt-8 ${
          hasOverlap ? 'pb-12 sm:pb-22' : 'pb-6 sm:pb-10'
        }`}
      >
        {/* 640px 미만은 추적 버튼을 이름 옆에 둬 표지를 낮춘다. 넓으면 이름·정보 줄 오른쪽 아래 */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 sm:gap-x-4">
          {/* 넓으면 이름과 시세가 한 줄(길면 줄바꿈). 640px 미만은 contents로 풀어 시세가 격자 전체 폭을 쓰게 한다 */}
          <div className="contents sm:flex sm:min-w-0 sm:flex-wrap sm:items-baseline sm:gap-x-5 sm:gap-y-1">
            <h1 className="min-w-0 max-w-full text-[2rem] font-extrabold leading-tight tracking-[-0.02em] [overflow-wrap:anywhere] sm:text-cover-title sm:leading-[1.15]">
              {stock.name}
            </h1>
            {priceView !== null && (
              <div
                role="group"
                aria-label={copy.stock.price.groupLabel}
                className="col-span-2 flex min-w-0 max-w-full flex-wrap items-baseline gap-x-2.5 gap-y-0.5 break-keep"
              >
                <p className="text-2xl font-extrabold tabular-nums [overflow-wrap:anywhere] sm:text-[2rem]">
                  {priceView.closeText}
                </p>
                <p className="min-w-0 text-meta tabular-nums text-on-cover-sub sm:text-[15px]">
                  {priceView.detailText}
                </p>
              </div>
            )}
          </div>
          {watchable && (
            <div className="col-start-2 row-start-1 sm:row-span-2 sm:self-end">
              <WatchButton code={stock.shortCode} />
            </div>
          )}
          <ul className="col-span-2 flex min-w-0 flex-wrap items-center gap-2 text-meta sm:col-span-1 sm:text-[15px]">
            <li className={`${FLAT_PILL_CLASS} tabular-nums`}>{stock.shortCode}</li>
            <li className={FLAT_PILL_CLASS}>{stock.market}</li>
            {stock.divisionCode !== null && stock.divisionName !== null && (
              <li className="flex min-w-0 max-w-full items-center gap-1.5">
                <Link
                  href={`/industries/${stock.divisionCode}`}
                  className="inline-flex min-w-0 items-center gap-1 rounded-2xl border border-cover-ring py-[3px] pl-3 pr-2 font-semibold text-on-cover transition-colors hover:bg-cover-2"
                >
                  <span className="min-w-0">{stock.divisionName}</span>
                  <ChevronRight size={14} strokeWidth={2.5} className="shrink-0" aria-hidden="true" />
                </Link>
                <Tooltip text={copy.industry.stockTip} label={copy.reportCard.tipButtonLabel} tone="cover" />
              </li>
            )}
            {accText !== null && accText !== '' && <li className={FLAT_PILL_CLASS}>{accText}</li>}
          </ul>
        </div>
        {readingTour && <ReadingTour isFinancial={readingTour.isFinancial} />}
      </div>
    </header>
  );
}
