// DESIGN-V2.md 2-4, FS 7장 Tooltip: 팝오버를 body에 포털로 띄워
// 배당 표처럼 overflow 상자 안에서도 잘리지 않게 화면 좌표를 정한다.
// 스크롤·리사이즈에는 자리를 다시 재므로, 판정만 순수 함수로 빼서 테스트한다.

export const TOOLTIP_MAX_WIDTH = 280;
export const TOOLTIP_EDGE_MARGIN = 16;
export const TOOLTIP_GAP = 4;

export type TooltipTriggerBox = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

export type TooltipViewport = {
  width: number;
  height: number;
};

export type TooltipPlacement = {
  left: number;
  /** 아래 배치일 때 화면 위쪽 기준 px. 위 배치면 null. 단위: px. */
  top: number | null;
  /** 위 배치일 때 화면 아래쪽 기준 px. 아래 배치면 null. 단위: px. */
  bottom: number | null;
  width: number;
  vertical: 'bottom' | 'top';
};

/** 트리거 위치·화면 크기·팝오버 높이로 화면 좌표와 열리는 방향을 정한다. */
export function getTooltipPlacement(
  trigger: TooltipTriggerBox,
  viewport: TooltipViewport,
  popupHeight: number,
): TooltipPlacement {
  const width = Math.min(TOOLTIP_MAX_WIDTH, viewport.width - TOOLTIP_EDGE_MARGIN * 2);
  // 트리거 왼쪽에 맞추되, 팝오버가 화면 밖으로 나가지 않게 양 끝을 자른다.
  const maxLeft = Math.max(TOOLTIP_EDGE_MARGIN, viewport.width - TOOLTIP_EDGE_MARGIN - width);
  const left = Math.min(Math.max(trigger.left, TOOLTIP_EDGE_MARGIN), maxLeft);

  const hasRoomBelow = viewport.height - trigger.bottom >= popupHeight + TOOLTIP_GAP;
  const vertical: TooltipPlacement['vertical'] = hasRoomBelow ? 'bottom' : 'top';

  return {
    left,
    top: vertical === 'bottom' ? trigger.bottom + TOOLTIP_GAP : null,
    bottom: vertical === 'top' ? viewport.height - trigger.top + TOOLTIP_GAP : null,
    width,
    vertical,
  };
}

/** 스크롤로 트리거가 화면 밖으로 완전히 사라졌는지 확인한다. */
export function isTriggerOutsideViewport(
  trigger: TooltipTriggerBox,
  viewport: TooltipViewport,
): boolean {
  return (
    trigger.right <= 0 ||
    trigger.left >= viewport.width ||
    trigger.bottom <= 0 ||
    trigger.top >= viewport.height
  );
}
