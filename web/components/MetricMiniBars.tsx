import type { ReactNode } from 'react';
import { Tooltip } from '@/components/Tooltip';
import { copy } from '@/lib/copy';
import { GAUGES, formatGaugeValue, type AnyGaugeKey } from '@/lib/gauge';
import {
  barBox,
  barLineText,
  barScale,
  barValuePct,
  barZeroPct,
  valueLabelBottomPx,
} from '@/lib/mini-bars';

// 2026-11-28 사용자 결정: 가로 점 눈금을 미니 세로 막대로 바꾼다.
// 실적 그래프와 같은 색·빗금 토큰을 쓰고, 업종은 테두리만 있는 빈 막대다 (DESIGN-V3 6-7).
const HATCH_PAST = 'repeating-linear-gradient(45deg, var(--color-bar-past) 0 6px, var(--color-surface) 6px 10px)';
const HATCH_LATEST = 'repeating-linear-gradient(45deg, var(--color-brand) 0 6px, var(--color-surface) 6px 10px)';
// 막대 영역 높이. 값 글자 자리는 위아래로 따로 둔다.
const CHART_HEIGHT_PX = 128;
// 기준선 라벨 자리. 값 글자와 겹치지 않게 막대 영역 오른쪽에만 둔다.
const LINE_LABEL_PX = 64;
const VALUE_LABEL_OFFSET_PX = 4;
// 값 글자 높이(최신 값 기준)와 점선에서 띄우는 간격. 점선이 글자를 지나는지 판단할 때 쓴다
const VALUE_LABEL_SPACING = { gapPx: VALUE_LABEL_OFFSET_PX, lineGapPx: 3, labelHeightPx: 20 };
// 열은 그림 폭을 n등분한다. 막대 자체는 좁게 잡고 열 가운데에 둔다.
const COLUMN_CLASS = 'relative flex min-w-0 flex-1 justify-center';
// 값 글자에 칸 바탕색 배경을 두고 기준선(0선·점선) 위에 올린다. 점선이 글자 자리를 지나면 위치도 점선 위로 올린다.
// --tile-bg는 막대를 담는 칸이 정한다 (리포트카드는 옅은 면, PER·PBR은 흰 면)
const VALUE_CLASS =
  'absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap bg-[var(--tile-bg,var(--color-surface))] px-0.5 text-meta tabular-nums';
// 막대는 좁아서 8px만 둥글게 한다. 둥근 쪽은 0선 반대 끝이다
const BAR_CLASS = 'absolute left-1/2 w-7 -translate-x-1/2 sm:w-9';

export interface MiniBarItem {
  /** x축에 적을 짧은 라벨 */
  label: string;
  value: number | null;
  kind: 'past' | 'latest' | 'industry';
  /** 업종 라벨 옆에 붙는 ⓘ (aria 문장 밖에 둔다) */
  tip?: ReactNode;
}

/** 리포트카드·PER·PBR 지표 한 줄의 미니 막대. 서버 컴포넌트다. */
export function MetricMiniBars({
  bars,
  gauge,
  ariaLabel,
  lineTip,
}: {
  bars: MiniBarItem[];
  gauge: AnyGaugeKey;
  ariaLabel: string;
  lineTip: string | null;
}) {
  // GAUGES의 고정 범위는 막대에 쓰지 않는다. 기준선 값만 범위에 포함한다.
  const line = GAUGES[gauge].line;
  const scale = barScale(
    bars.map((bar) => bar.value),
    line,
  );
  const zeroPct = barZeroPct(scale);
  const linePct = line === null ? null : barValuePct(line, scale);
  // 기준선이 0이면 0선이 그 역할을 하므로 점선을 겹쳐 긋지 않는다
  const hasDashedLine = line !== null && line !== 0 && linePct !== null;
  const dashedLinePx = hasDashedLine && linePct !== null ? (linePct / 100) * CHART_HEIGHT_PX : null;

  // 라벨은 role="img" 밖에 둬서 설명 버튼이 스크린 리더에 남는다.
  // bottom으로 선 높이에 붙이므로 translate-y-1/2(아래로 반)로 라벨 가운데를 선에 맞춘다 (2026-11-30)
  // 0 기준선은 0선만 긋고 `0%` 라벨·툴팁은 붙이지 않는다 (2026-11-30 사용자 결정)
  let lineLabelNode: ReactNode = null;
  if (hasDashedLine && line !== null && linePct !== null && lineTip !== null) {
    lineLabelNode = (
      <span
        className="absolute right-0 inline-flex translate-y-1/2 items-center gap-1 whitespace-nowrap text-meta tabular-nums text-muted"
        style={{ bottom: `${linePct}%` }}
      >
        {barLineText(line, gauge)}
        <Tooltip text={lineTip} label={copy.reportCard.tipButtonLabel} />
      </span>
    );
  }
  const hasLineLabel = lineLabelNode !== null;
  // 음수 값 글자는 막대 아래로 나가므로 그때만 아래 자리를 넓게 비운다
  const hasNegative = bars.some((bar) => bar.value !== null && bar.value < 0);

  return (
    <figure className="w-full min-w-0 max-w-md">
      {/* 값 글자가 막대 위아래로 나갈 자리. 오른쪽 여백은 기준선 라벨 전용 */}
      <div className={`flex pt-6 ${hasNegative ? 'pb-6' : 'pb-1'}`}>
        <div className="relative min-w-0 flex-1" style={{ height: CHART_HEIGHT_PX }}>
          <div role="img" aria-label={ariaLabel} className="absolute inset-0">
            {hasDashedLine && linePct !== null && (
              <div
                aria-hidden="true"
                className="absolute inset-x-0 border-t border-dashed border-ink"
                style={{ bottom: `${linePct}%` }}
              />
            )}
            <div aria-hidden="true" className="absolute inset-0 flex">
              {bars.map((bar, index) => {
                const key = `${bar.label}-${index}`;
                if (bar.value === null) {
                  return (
                    <div key={key} className={COLUMN_CLASS}>
                      <span
                        className={`${VALUE_CLASS} text-muted`}
                        style={{ bottom: `calc(${zeroPct}% + ${VALUE_LABEL_OFFSET_PX}px)` }}
                      >
                        -
                      </span>
                    </div>
                  );
                }
                const box = barBox(bar.value, scale);
                const isIndustry = bar.kind === 'industry';
                // 음수는 실적 그래프처럼 흰 선이 섞인 빗금으로 그린다
                const rounded = box.negative ? 'rounded-b-sm' : 'rounded-t-sm';
                // 업종 빈 막대는 0선 쪽 테두리를 빼서 0선과 겹쳐 두꺼워지지 않게 한다
                const outline = `border-2 border-muted bg-transparent ${box.negative ? 'border-t-0' : 'border-b-0'}`;
                const fill = bar.kind === 'latest' ? 'bg-brand' : 'bg-bar-past';
                const background =
                  !isIndustry && box.negative
                    ? bar.kind === 'latest'
                      ? HATCH_LATEST
                      : HATCH_PAST
                    : undefined;
                return (
                  <div key={key} className={COLUMN_CLASS}>
                    <div
                      className={`${BAR_CLASS} ${rounded} ${isIndustry ? outline : fill}`}
                      style={{ bottom: `${box.bottomPct}%`, height: `${box.heightPct}%`, background }}
                    />
                    <span
                      className={`${VALUE_CLASS} ${
                        bar.kind === 'latest' ? 'text-[0.9375rem] font-extrabold text-ink' : 'font-medium text-ink-sub'
                      }`}
                      style={
                        box.negative
                          ? { top: `calc(${100 - box.bottomPct}% + ${VALUE_LABEL_OFFSET_PX}px)` }
                          : {
                              bottom: valueLabelBottomPx(
                                (box.topPct / 100) * CHART_HEIGHT_PX,
                                dashedLinePx,
                                VALUE_LABEL_SPACING,
                              ),
                            }
                      }
                    >
                      {formatGaugeValue(bar.value, gauge)}
                    </span>
                  </div>
                );
              })}
            </div>
            {/* 0선은 항상 막대 위에 그린다. 실적 그래프 0선과 같은 본문 색 */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 h-[1.5px] translate-y-1/2 bg-ink"
              style={{ bottom: `${zeroPct}%` }}
            />
          </div>
        </div>
        {hasLineLabel && (
          <div className="relative shrink-0" style={{ height: CHART_HEIGHT_PX, width: LINE_LABEL_PX }}>
            {lineLabelNode}
          </div>
        )}
      </div>
      {/* x축 라벨도 막대와 같은 폭으로 n등분해 가운데에 둔다. 업종 ⓘ는 라벨과 한 줄 */}
      <div className="mt-1 flex">
        <div className="flex min-w-0 flex-1">
          {bars.map((bar, index) => (
            <span
              key={`${bar.label}-${index}`}
              className="inline-flex min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap text-meta text-muted"
            >
              <span className="whitespace-nowrap">{bar.label}</span>
              {bar.tip}
            </span>
          ))}
        </div>
        {hasLineLabel && <div className="shrink-0" style={{ width: LINE_LABEL_PX }} aria-hidden="true" />}
      </div>
    </figure>
  );
}
