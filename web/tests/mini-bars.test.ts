import { describe, expect, it } from 'vitest';
import {
  barAriaLabel,
  barBox,
  barLineText,
  barScale,
  barValuePct,
  barZeroPct,
  valueLabelBottomPx,
} from '@/lib/mini-bars';

describe('barScale', () => {
  it('양수만 있으면 아래쪽 끝은 0이다', () => {
    expect(barScale([10, 20, 30], null)).toEqual({ top: 30, bottom: 0 });
  });

  it('음수가 섞이면 0을 포함해 위아래 끝을 정한다', () => {
    expect(barScale([-5, 10, null], null)).toEqual({ top: 10, bottom: -5 });
  });

  it('값이 전부 null이면 범위가 0이다', () => {
    expect(barScale([null, null, null], null)).toEqual({ top: 0, bottom: 0 });
  });

  it('값이 전부 0이면 범위가 0이다 (0과 데이터 없음 구분)', () => {
    expect(barScale([0, 0, 0], null)).toEqual({ top: 0, bottom: 0 });
  });

  it('기준선이 값보다 높으면 위쪽 끝을 넓힌다 (부채비율 100%)', () => {
    expect(barScale([80, 90, 95], 100)).toEqual({ top: 100, bottom: 0 });
  });

  it('기준선이 값보다 낮으면 아래쪽 끝을 넓힌다 (PBR 1배)', () => {
    expect(barScale([0.5, 0.8], 1)).toEqual({ top: 1, bottom: 0 });
    expect(barScale([-10, -5], 0)).toEqual({ top: 0, bottom: -10 });
  });

  it('기준선이 범위 안이면 끝을 바꾸지 않는다', () => {
    expect(barScale([-5, 5, 10], 0)).toEqual({ top: 10, bottom: -5 });
    expect(barScale([50, 120, 200], 100)).toEqual({ top: 200, bottom: 0 });
  });

  it('업종 값이 없어도 3개년 값으로 범위를 정한다', () => {
    expect(barScale([3.1, 7, 12.4], null)).toEqual({ top: 12.4, bottom: 0 });
  });
});

describe('barBox', () => {
  it('양수 막대는 0선 위로 그린다', () => {
    const scale = barScale([25, 50], null);
    expect(barZeroPct(scale)).toBe(0);
    expect(barBox(25, scale)).toEqual({
      heightPct: 50,
      bottomPct: 0,
      topPct: 50,
      negative: false,
    });
  });

  it('음수 막대는 0선 아래로 그린다', () => {
    const scale = barScale([-5, 10], null);
    const zero = barZeroPct(scale);
    expect(zero).toBeCloseTo((5 / 15) * 100, 10);
    const box = barBox(-5, scale);
    expect(box.heightPct).toBeCloseTo(zero, 10);
    expect(box.bottomPct).toBe(0);
    expect(box.topPct).toBeCloseTo(zero, 10);
    expect(box.negative).toBe(true);
  });

  it('값이 0이면 높이가 0이다', () => {
    const scale = barScale([0, 10], null);
    expect(barBox(0, scale)).toEqual({ heightPct: 0, bottomPct: 0, topPct: 0, negative: false });
  });

  it('범위가 0이면 나눗셈 없이 0선을 가운데에 둔다', () => {
    const scale = barScale([0, 0], null);
    expect(barZeroPct(scale)).toBe(50);
    expect(barValuePct(0, scale)).toBe(50);
    expect(barBox(0, scale)).toEqual({ heightPct: 0, bottomPct: 50, topPct: 50, negative: false });
  });

  it('기준선 위치는 값의 세로 위치로 구한다 (100%는 맨 위)', () => {
    const scale = barScale([80, 90, 95], 100);
    expect(barValuePct(100, scale)).toBe(100);
    expect(barValuePct(0, scale)).toBe(0);
  });
});

describe('barLineText', () => {
  it('기준선 글자는 소수 없이 단위만 붙인다', () => {
    expect(barLineText(0, 'revenue_growth')).toBe('0%');
    expect(barLineText(100, 'debt_ratio')).toBe('100%');
    expect(barLineText(1, 'pbr')).toBe('1배');
  });
});

describe('barAriaLabel', () => {
  it('지표 이름과 3개년 값, 업종 가운데 값을 순서대로 읽는다', () => {
    expect(
      barAriaLabel(
        '매출 증가율',
        [
          { label: '2023년', value: 3.1 },
          { label: '2024년', value: 7 },
          { label: '2025년', value: 12.4 },
        ],
        'revenue_growth',
        '5.0%',
      ),
    ).toBe('매출 증가율, 2023년 3.1%, 2024년 7.0%, 2025년 12.4%, 업종 가운데 값 5.0%');
  });

  it('값이 없는 연도는 계산할 수 없어로 읽는다', () => {
    expect(
      barAriaLabel(
        '부채비율',
        [
          { label: '2023년', value: 150 },
          { label: '2024년', value: null },
          { label: '2025년', value: 75 },
        ],
        'debt_ratio',
        null,
      ),
    ).toBe('부채비율, 2023년 150.0%, 2024년 계산할 수 없어, 2025년 75.0%');
  });

  it('업종 가운데 값이 없으면 뒤에 붙이지 않는다', () => {
    expect(
      barAriaLabel('영업이익률', [{ label: '2025년', value: 5 }], 'operating_margin', null),
    ).toBe('영업이익률, 2025년 5.0%');
  });

  it('PER은 이 회사 값과 업종 가운데 값을 배 단위로 읽는다', () => {
    expect(
      barAriaLabel('PER', [{ label: '이 회사', value: 25.5 }], 'per', '18.2배'),
    ).toBe('PER, 이 회사 25.5배, 업종 가운데 값 18.2배');
    expect(
      barAriaLabel('PBR', [{ label: '이 회사', value: 2.64 }], 'pbr', null),
    ).toBe('PBR, 이 회사 2.6배');
  });
});

describe('valueLabelBottomPx', () => {
  const spacing = { gapPx: 4, lineGapPx: 3, labelHeightPx: 20 };

  it('점선이 없으면 막대 바로 위다', () => {
    expect(valueLabelBottomPx(40, null, spacing)).toBe(44);
  });

  it('점선이 글자 자리를 지나면 점선 위로 올린다', () => {
    expect(valueLabelBottomPx(40, 56, spacing)).toBe(59);
  });

  it('점선이 글자보다 충분히 위면 그대로 둔다', () => {
    expect(valueLabelBottomPx(40, 100, spacing)).toBe(44);
  });

  it('막대가 점선을 넘으면 그대로 둔다', () => {
    expect(valueLabelBottomPx(100, 56, spacing)).toBe(104);
  });
});
