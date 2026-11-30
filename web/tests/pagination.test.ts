import { describe, expect, it } from 'vitest';
import { pageBlock, pageCountOf } from '@/lib/pagination';

describe('pageCountOf', () => {
  it('나누어 떨어지지 않으면 올림한다', () => {
    expect(pageCountOf(21, 10)).toBe(3);
    expect(pageCountOf(20, 10)).toBe(2);
  });

  it('결과가 0개여도 1쪽이다', () => {
    expect(pageCountOf(0, 10)).toBe(1);
  });
});

describe('pageBlock', () => {
  it('쪽 수가 10 이하면 전부 보여 주고 화살표는 둘 다 null이다', () => {
    expect(pageBlock(2, 3)).toEqual({ pages: [1, 2, 3], prev: null, next: null });
  });

  it('쪽 수가 정확히 10이면 다음 묶음이 없다', () => {
    expect(pageBlock(10, 10)).toEqual({ pages: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], prev: null, next: null });
  });

  it('첫 묶음에서 다음 화살표는 11쪽이다', () => {
    expect(pageBlock(1, 25)).toEqual({ pages: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], prev: null, next: 11 });
  });

  it('가운데 묶음은 이전 화살표가 앞 묶음 마지막 쪽, 다음 화살표가 뒤 묶음 첫 쪽이다', () => {
    expect(pageBlock(13, 25)).toEqual({
      pages: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
      prev: 10,
      next: 21,
    });
  });

  it('마지막 묶음은 마지막 쪽까지만 보여 주고 다음 화살표가 없다', () => {
    expect(pageBlock(21, 25)).toEqual({ pages: [21, 22, 23, 24, 25], prev: 20, next: null });
  });

  it('20쪽은 11~20 묶음에 든다', () => {
    expect(pageBlock(20, 25).pages[0]).toBe(11);
  });

  it('범위를 벗어난 쪽은 가장 가까운 쪽으로 본다', () => {
    expect(pageBlock(99, 12).pages).toEqual([11, 12]);
    expect(pageBlock(0, 12).pages[0]).toBe(1);
  });
});
