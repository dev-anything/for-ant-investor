// 종목 화면 머리의 종가·시가총액 문구 조립 (PRD 3-5)
import { copy } from '@/lib/copy';
import { formatMarketCap, formatWon } from '@/lib/format';

// v_valuation의 시세 값. 시가총액은 보통주 기준, 금액 단위는 원
export interface StockPrice {
  basDt: string;
  close: number;
  marketCap: number | null;
}

export interface PriceView {
  closeText: string;
  detailText: string;
}

/** 머리에 그릴 종가 글자와 아래 한 줄(시가총액·기준일). 시가총액이 없으면 기준일만 남긴다 */
export function buildPriceView(price: StockPrice): PriceView | null {
  const closeText = formatWon(price.close);
  if (closeText === null) return null;

  const basisText = copy.stock.price.basis(price.basDt);
  const detailText =
    price.marketCap === null
      ? basisText
      : `${copy.stock.price.marketCap(formatMarketCap(price.marketCap))} · ${basisText}`;
  return { closeText, detailText };
}
