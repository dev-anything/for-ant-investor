'use client';

import { Info } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react';
import { createPortal } from 'react-dom';
import {
  getTooltipPlacement,
  isTriggerOutsideViewport,
  TOOLTIP_MAX_WIDTH,
  type TooltipPlacement,
} from '@/lib/tooltip-position';

// FS 7장, DESIGN-V3 6-8: ⓘ 트리거 + 가지색 말풍선(흰 글자, 꼬리).
// 마우스 올림·포커스·탭으로 열리고, Esc·바깥 클릭으로 닫힌다 (기존 동작 유지).
// DESIGN-V2 2-4: overflow 상자 안에서도 잘리지 않게 팝오버는 body에 포털로 띄운다.
// 조상에 container query·transform 등이 있으면 fixed의 기준이 바뀌므로 body가 기준이어야 한다.
// SSR에서는 document가 없으므로 마운트 뒤에만 포털을 그린다.
// 정식 이름을 따로 가진 copy 키가 없으므로 문구는 한 문단 그대로 14px로 둔다.
const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const subscribeEmpty = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

// 마우스가 트리거와 팝오버 사이를 오갈 때 깜빡이지 않게 닫기를 조금 늦춘다.
const CLOSE_DELAY_MS = 120;
// 말풍선 꼬리(10px 마름모)의 절반 폭과, 모서리 둥근 부분을 피하는 양 끝 최소 거리 (px)
const TAIL_HALF_PX = 5;
const TAIL_MIN_INSET_PX = 16;

export function Tooltip({
  text,
  label,
  tone = 'light',
}: {
  text: string;
  label: string;
  /** 가지색 표지 위에 놓는 ⓘ면 'cover' */
  tone?: 'light' | 'cover';
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [placement, setPlacement] = useState<TooltipPlacement | null>(null);
  const isMounted = useSyncExternalStore(subscribeEmpty, getClientMounted, getServerMounted);
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const tailRef = useRef<HTMLSpanElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 마우스 누름으로 생긴 focus 직후의 click이 바로 닫지 않게 한 번만 건너뛴다.
  const openedByFocusRef = useRef(false);
  const tipId = useId();

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const close = useCallback(() => {
    clearCloseTimer();
    setIsOpen(false);
  }, [clearCloseTimer]);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setIsOpen(false);
    }, CLOSE_DELAY_MS);
  }, [clearCloseTimer]);

  // 언마운트 뒤에 남은 타이머가 상태를 건드리지 않게 정리한다.
  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  // 스크롤·리사이즈에는 닫지 않고 트리거 rect로 자리를 다시 잰다.
  // 같은 값이면 상태를 바꾸지 않아 다시 그리기가 반복되지 않게 한다.
  const measurePlacement = useCallback(() => {
    const trigger = buttonRef.current?.getBoundingClientRect();
    const tip = tipRef.current;
    if (!trigger || !tip) return;
    const triggerBox = {
      left: trigger.left,
      right: trigger.right,
      top: trigger.top,
      bottom: trigger.bottom,
    };
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    // 스크롤 상자에 파묻혀 트리거가 화면 밖으로 나가면 띄울 자리가 없으므로 닫는다.
    if (isTriggerOutsideViewport(triggerBox, viewport)) {
      close();
      return;
    }
    const next = getTooltipPlacement(triggerBox, viewport, tip.offsetHeight);
    setPlacement((prev) =>
      prev &&
      prev.left === next.left &&
      prev.top === next.top &&
      prev.bottom === next.bottom &&
      prev.width === next.width &&
      prev.vertical === next.vertical
        ? prev
        : next,
    );
  }, [close]);

  // 열릴 때 높이를 재기 전에는 invisible로 그려 깜빡임을 막는다.
  // 닫힐 때 좌표를 지워야 다음에 열 때 낡은 자리로 뜨지 않는다.
  useClientLayoutEffect(() => {
    if (!isOpen || !isMounted) return;
    measurePlacement();
    return () => setPlacement(null);
  }, [isOpen, isMounted, measurePlacement]);

  // 꼬리는 정해진 자리 안에서 ⓘ 가운데를 가리킨다. 자리 계산 결과는 건드리지 않고 꼬리만 옮긴다.
  useClientLayoutEffect(() => {
    const trigger = buttonRef.current?.getBoundingClientRect();
    const tail = tailRef.current;
    if (!trigger || !tail || !placement) return;
    const center = (trigger.left + trigger.right) / 2 - placement.left;
    const clamped = Math.min(Math.max(center, TAIL_MIN_INSET_PX), placement.width - TAIL_MIN_INSET_PX);
    // 테두리 1px 안쪽이 left의 기준이라 1px 뺀다
    tail.style.left = `${clamped - TAIL_HALF_PX - 1}px`;
  }, [placement]);

  useEffect(() => {
    if (!isOpen) return;
    let frame: number | null = null;
    const remeasure = () => {
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        measurePlacement();
      });
    };
    // 스크롤 상자 안에서 올린 툴팁도 잡아야 하므로 capture 단계에서 받는다.
    window.addEventListener('scroll', remeasure, true);
    window.addEventListener('resize', remeasure);
    return () => {
      window.removeEventListener('scroll', remeasure, true);
      window.removeEventListener('resize', remeasure);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [isOpen, measurePlacement]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    const handlePointer = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      // 포털 팝오버는 wrapper 밖에 있으므로 둘 다 바깥일 때만 닫는다.
      if (wrapperRef.current?.contains(target) || tipRef.current?.contains(target)) return;
      close();
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handlePointer);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handlePointer);
    };
  }, [isOpen, close]);

  // 부모의 whitespace-nowrap·굵기·기울임·대문자·자간·숫자 고정폭이 팝오버에 물려와
  // 글이 상자 밖으로 넘치지 않도록 상속을 여기서 초기화한다 (span이라도 block 상자로).
  const tipClass = [
    'fixed z-50 block max-w-[calc(100vw-2rem)] whitespace-normal break-keep [overflow-wrap:anywhere] rounded border border-cover-ring bg-cover px-3.5 py-2.5 font-normal not-italic normal-case tracking-normal leading-relaxed text-left text-sm text-on-cover [font-variant-numeric:normal]',
    placement === null ? 'invisible' : '',
  ].join(' ');
  const tipStyle: CSSProperties = {
    width: placement?.width ?? TOOLTIP_MAX_WIDTH,
    ...(placement
      ? {
          left: placement.left,
          ...(placement.vertical === 'bottom'
            ? { top: placement.top ?? undefined }
            : { bottom: placement.bottom ?? undefined }),
        }
      : {}),
  };

  return (
    <>
      <span
        ref={wrapperRef}
        className="relative inline-flex align-middle"
        onMouseEnter={() => {
          clearCloseTimer();
          setIsOpen(true);
        }}
        onMouseLeave={scheduleClose}
      >
        <button
          ref={buttonRef}
          type="button"
          aria-label={label}
          aria-describedby={tipId}
          aria-expanded={isOpen}
          onFocus={() => {
            clearCloseTimer();
            openedByFocusRef.current = true;
            setIsOpen(true);
          }}
          onBlur={() => {
            openedByFocusRef.current = false;
            close();
          }}
          onClick={() => {
            clearCloseTimer();
            // 누름으로 생긴 focus 직후의 click은 열린 상태를 유지한다.
            if (openedByFocusRef.current) {
              openedByFocusRef.current = false;
              setIsOpen(true);
              return;
            }
            setIsOpen((prev) => !prev);
          }}
          className={`inline-flex h-5 w-5 items-center justify-center rounded-full ${
            tone === 'cover' ? 'text-on-cover-sub hover:text-on-cover' : 'text-muted hover:text-ink'
          }`}
        >
          <Info size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      </span>
      {isMounted && isOpen &&
        createPortal(
          <span
            ref={tipRef}
            id={tipId}
            role="tooltip"
            className={tipClass}
            style={tipStyle}
            onMouseEnter={clearCloseTimer}
            onMouseLeave={scheduleClose}
          >
            {text}
            {/* 방향에 따라 위·아래 변에 붙는 꼬리 (장식) */}
            <span
              ref={tailRef}
              aria-hidden="true"
              className={`pointer-events-none absolute h-2.5 w-2.5 rotate-45 border-cover-ring bg-cover ${
                placement?.vertical === 'top' ? '-bottom-1.5 border-b border-r' : '-top-1.5 border-l border-t'
              }`}
            />
          </span>,
          document.body,
        )}
    </>
  );
}
