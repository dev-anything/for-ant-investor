import { describe, expect, it } from 'vitest';
import {
  getTooltipPlacement,
  isTriggerOutsideViewport,
  TOOLTIP_EDGE_MARGIN,
  TOOLTIP_GAP,
  TOOLTIP_MAX_WIDTH,
  type TooltipTriggerBox,
  type TooltipViewport,
} from '@/lib/tooltip-position';

const wide: TooltipViewport = { width: 1440, height: 900 };
const popupHeight = 120;

function triggerAt(left: number, top = 100, right = left + 20, bottom = top + 20): TooltipTriggerBox {
  return { left, right, top, bottom };
}

describe('getTooltipPlacement 가로 화면 좌표', () => {
  it('트리거 왼쪽 끝이 화면 안에 있으면 그 좌표를 쓴다', () => {
    const result = getTooltipPlacement(triggerAt(100), wide, popupHeight);
    expect(result.left).toBe(100);
    expect(result.width).toBe(TOOLTIP_MAX_WIDTH);
  });

  it('트리거가 왼쪽 화면 밖에 있으면 16px 안쪽으로 자른다', () => {
    const result = getTooltipPlacement(triggerAt(-30), wide, popupHeight);
    expect(result.left).toBe(TOOLTIP_EDGE_MARGIN);
  });

  it('트리거가 오른쪽 끝이면 팝오버 오른쪽에 16px 여유가 남도록 자른다', () => {
    const result = getTooltipPlacement(triggerAt(wide.width - 8), wide, popupHeight);
    expect(result.left).toBe(wide.width - TOOLTIP_EDGE_MARGIN - TOOLTIP_MAX_WIDTH);
  });

  it('화면이 280px면 폭은 100vw − 32px, 왼쪽은 16px가 된다', () => {
    const narrow: TooltipViewport = { width: 280, height: 640 };
    const result = getTooltipPlacement(triggerAt(130, 100, 150, 120), narrow, popupHeight);
    expect(result.width).toBe(248);
    expect(result.left).toBe(TOOLTIP_EDGE_MARGIN);
  });

  it('360px 화면에서 가운데쯤의 트리거는 오른쪽 여유만큼 왼쪽으로 옮긴다', () => {
    const narrow: TooltipViewport = { width: 360, height: 640 };
    const result = getTooltipPlacement(triggerAt(170, 100, 190, 120), narrow, popupHeight);
    expect(result.width).toBe(TOOLTIP_MAX_WIDTH);
    expect(result.left).toBe(narrow.width - TOOLTIP_EDGE_MARGIN - result.width);
  });
});

describe('getTooltipPlacement 세로 화면 좌표', () => {
  it('아래에 팝오버 높이 + 4px가 남으면 트리거 아래 4px를 top으로 준다', () => {
    const result = getTooltipPlacement(triggerAt(100, 100, 120, 120), wide, popupHeight);
    expect(result.vertical).toBe('bottom');
    expect(result.top).toBe(120 + TOOLTIP_GAP);
    expect(result.bottom).toBeNull();
  });

  it('아래 여유가 정확히 팝오버 높이 + 4px면 아래로 연다 (경계값)', () => {
    const viewport: TooltipViewport = { width: 1440, height: 300 };
    const result = getTooltipPlacement(triggerAt(100, 100, 120, 176), viewport, popupHeight);
    expect(result.vertical).toBe('bottom');
    expect(result.top).toBe(176 + TOOLTIP_GAP);
  });

  it('아래 여유가 1px 모자라면 위로 열고 화면 아래 기준 bottom을 준다', () => {
    const viewport: TooltipViewport = { width: 1440, height: 300 };
    const result = getTooltipPlacement(triggerAt(100, 100, 120, 177), viewport, popupHeight);
    expect(result.vertical).toBe('top');
    expect(result.top).toBeNull();
    expect(result.bottom).toBe(viewport.height - 100 + TOOLTIP_GAP);
  });
});

describe('isTriggerOutsideViewport', () => {
  it('화면 안에 조금이라도 보이면 밖으로 나간 게 아니다', () => {
    expect(isTriggerOutsideViewport(triggerAt(100, 100, 120, 120), wide)).toBe(false);
    expect(isTriggerOutsideViewport(triggerAt(-10, 100, 5, 120), wide)).toBe(false);
  });

  it('왼쪽·오른쪽·위·아래로 완전히 나가면 참이다', () => {
    expect(isTriggerOutsideViewport(triggerAt(-30, 100, -10, 120), wide)).toBe(true);
    expect(isTriggerOutsideViewport(triggerAt(1450, 100, 1470, 120), wide)).toBe(true);
    expect(isTriggerOutsideViewport(triggerAt(100, -30, 120, -10), wide)).toBe(true);
    expect(isTriggerOutsideViewport(triggerAt(100, 950, 120, 970), wide)).toBe(true);
  });
});
