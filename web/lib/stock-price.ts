// 종목 화면 머리의 종가·시가총액 문구 조립 (PRD 3-5)
import { copy } from '@/lib/copy';
import { formatMarketCap, formatWon } from '@/lib/format';

// v_valuation의 시세 값. 시가총액은 보통주 기준, 금액 단위는 원
export interface StockPrice {
  basDt: string;
  close: number;
  marketCap: number | null;
}

// 1행: 종가 + 시가총액, 2행: 기준일 (2026-11-30 사용자 결정)
export interface PriceView {
  closeText: string;
  // 시가총액 금액 글자 (라벨은 copy.stock.price.marketCapLabel). 없으면 null (1행에 주가만)
  marketCapText: string | null;
  basisText: string;
}

/** 머리에 그릴 종가·시가총액(1행)과 기준일(2행) 글자. 종가가 숫자가 아니면 null */
export function buildPriceView(price: StockPrice): PriceView | null {
  const closeText = formatWon(price.close);
  if (closeText === null) return null;

  return {
    closeText,
    marketCapText: price.marketCap === null ? null : formatMarketCap(price.marketCap),
    basisText: copy.stock.price.basis(price.basDt),
  };
}
