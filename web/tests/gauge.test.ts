import { describe, expect, it } from 'vitest';
import { GAUGES, formatGaugeValue, gaugeUnitSuffix, type AnyGaugeKey } from '@/lib/gauge';

describe('F-09 PER·PBR 눈금', () => {
  it('PER 눈금에는 기준선이 없다', () => {
    expect(GAUGES.per.line).toBeNull();
  });

  it('기준선은 부채비율 100%, 영업이익률·매출 증가율 0%, PBR 1배다', () => {
    expect(GAUGES.debt_ratio.line).toBe(100);
    expect(GAUGES.operating_margin.line).toBe(0);
    expect(GAUGES.revenue_growth.line).toBe(0);
    expect(GAUGES.pbr.line).toBe(1);
  });

  it('기준선은 항상 눈금 안에 있다', () => {
    for (const key of Object.keys(GAUGES) as AnyGaugeKey[]) {
      const { line, min, max } = GAUGES[key];
      if (line === null) continue;
      expect(line, key).toBeGreaterThanOrEqual(min);
      expect(line, key).toBeLessThanOrEqual(max);
    }
  });

  it('PER·PBR은 배 단위 글자, 나머지 지표는 %', () => {
    expect(gaugeUnitSuffix('per')).toBe('배');
    expect(gaugeUnitSuffix('pbr')).toBe('배');
    expect(gaugeUnitSuffix('debt_ratio')).toBe('%');
    expect(formatGaugeValue(25.5, 'per')).toBe('25.5배');
    expect(formatGaugeValue(2.64, 'pbr')).toBe('2.6배');
    expect(formatGaugeValue(12.34, 'debt_ratio')).toBe('12.3%');
  });
});
