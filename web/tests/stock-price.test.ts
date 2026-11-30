import { describe, expect, it } from 'vitest';
import { buildPriceView } from '@/lib/stock-price';

describe('buildPriceView', () => {
  it('종가와 시가총액이 있으면 원 단위 종가·시가총액 금액과 기준일 문구가 따로 나온다', () => {
    expect(buildPriceView({ basDt: '2026-11-26', close: 171300, marketCap: 1001467500000000 })).toEqual({
      closeText: '171,300원',
      marketCapText: '1,001조 4,675억',
      basisText: '2026-11-26 종가 기준',
    });
  });

  it('시가총액이 null이면 시가총액 글자는 null이고 기준일은 남는다', () => {
    expect(buildPriceView({ basDt: '2026-11-26', close: 1668, marketCap: null })).toEqual({
      closeText: '1,668원',
      marketCapText: null,
      basisText: '2026-11-26 종가 기준',
    });
  });

  it('종가와 시가총액이 0이면 데이터 없음과 달리 0으로 표시한다', () => {
    expect(buildPriceView({ basDt: '2026-11-26', close: 0, marketCap: 0 })).toEqual({
      closeText: '0원',
      marketCapText: '0억',
      basisText: '2026-11-26 종가 기준',
    });
  });

  it('종가가 숫자가 아니면 null이다', () => {
    expect(buildPriceView({ basDt: '2026-11-26', close: Number.NaN, marketCap: null })).toBeNull();
  });
});
