import { describe, expect, it } from 'vitest';
import { buildPriceView } from '@/lib/stock-price';

describe('buildPriceView', () => {
  it('종가와 시가총액이 있으면 원 단위 종가와 "시가총액 · 기준일" 한 줄이 나온다', () => {
    expect(buildPriceView({ basDt: '2026-11-26', close: 171300, marketCap: 1001467500000000 })).toEqual({
      closeText: '171,300원',
      detailText: '시가총액 1,001조 4,675억 · 2026-11-26 종가 기준',
    });
  });

  it('시가총액이 null이면 기준일 문구만 남는다', () => {
    expect(buildPriceView({ basDt: '2026-11-26', close: 1668, marketCap: null })).toEqual({
      closeText: '1,668원',
      detailText: '2026-11-26 종가 기준',
    });
  });

  it('종가와 시가총액이 0이면 데이터 없음과 달리 0으로 표시한다', () => {
    expect(buildPriceView({ basDt: '2026-11-26', close: 0, marketCap: 0 })).toEqual({
      closeText: '0원',
      detailText: '시가총액 0억 · 2026-11-26 종가 기준',
    });
  });

  it('종가가 숫자가 아니면 null이다', () => {
    expect(buildPriceView({ basDt: '2026-11-26', close: Number.NaN, marketCap: null })).toBeNull();
  });
});
