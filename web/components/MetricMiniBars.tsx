import type { ReactNode } from 'react';
import { Tooltip } from '@/components/Tooltip';
import { copy } from '@/lib/copy';
import { GAUGES, formatGaugeValue, type AnyGaugeKey } from '@/lib/gauge';
import { barBox, barLineText, barScale, barValuePct, barZeroPct } from '@/lib/mini-bars';

// 2026-11-28 사용자 결정: 가로 점 눈금을 미니 세로 막대로 바꾼다.
// 실적 그래프와 같은 색·빗금 토큰을 쓰고, 업종은 테두리만 있는 빈 막대다.
const HATCH_PAST = 'repeating-linear-gradient(45deg, var(--color-bar-past) 0 4px, var(--color-surface) 4px 6px)';
const HATCH_LATEST = 'repeating-linear-gradient(45deg, var(--color-brand) 0 4px, var(--color-surface) 4px 6px)';
// 막대 영역 높이. 값 글자 자리는 위아래로 따로 둔다 (아래 pb-5 pt-5).
const CHART_HEIGHT_PX = 96;
// 기준선 라벨 자리. 값 글자와 겹치지 않게 막대 영역 오른쪽에만 둔다.
const LINE_LABEL_PX = 64;
const VALUE_LABEL_OFFSET_PX = 4;
// 열은 그림 폭을 n등분한다. 막대 자체는 좁게 잡고 열 가운데에 둔다.
const COLUMN_CLASS = 'relative flex min-w-0 flex-1 justify-center';
// 값 글자에 흰 배경을 두고 기준선(0선·점선) 위에 올린다. 점선이 글자 중간을 가로지지 않게 (S15 검토 문제 2번).
const VALUE_CLASS =
  'absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap bg-surface px-0.5 text-meta tabular-nums';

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
  fullWidth = false,
}: {
  bars: MiniBarItem[];
  gauge: AnyGaugeKey;
  ariaLabel: string;
  lineTip: string | null;
  /** PER·PBR처럼 오른쪽 단 전체 폭을 쓰는지 (리포트카드는 max-w-sm) */
  fullWidth?: boolean;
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

  // 라벨은 role="img" 밖에 둬서 설명 버튼이 스크린 리더에 남는다.
  let lineLabelNode: ReactNode = null;
  if (line !== null && linePct !== null && lineTip !== null) {
    lineLabelNode = (
      <span
        className="absolute right-0 inline-flex -translate-y-1/2 items-center gap-1 whitespace-nowrap text-meta tabular-nums text-muted"
        style={{ bottom: `${linePct}%` }}
      >
        {barLineText(line, gauge)}
        <Tooltip text={lineTip} label={copy.reportCard.tipButtonLabel} />
      </span>
    );
  }
  const hasLineLabel = lineLabelNode !== null;

  return (
    <figure className={fullWidth ? 'mt-3 w-full' : 'mt-3 max-w-sm'}>
      {/* 값 글자가 막대 위아래로 나갈 자리. 오른쪽 여백은 기준선 라벨 전용 */}
      <div className="flex pb-5 pt-5">
        <div className="relative min-w-0 flex-1" style={{ height: CHART_HEIGHT_PX }}>
          <div role="img" aria-label={ariaLabel} className="absolute inset-0">
            {/* 0선은 항상 그린다. 실적 그래프 0선과 같은 축선 색 토큰 */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 h-px bg-line"
              style={{ bottom: `${zeroPct}%` }}
            />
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
                const background =
                  !isIndustry && box.negative
                    ? bar.kind === 'latest'
                      ? HATCH_LATEST
                      : HATCH_PAST
                    : undefined;
                return (
                  <div key={key} className={COLUMN_CLASS}>
                    <div
                      className={
                        isIndustry
                          ? `absolute left-1/2 w-6 -translate-x-1/2 border-2 border-muted bg-transparent sm:w-8`
                          : `absolute left-1/2 w-6 -translate-x-1/2 sm:w-8 ${
                              bar.kind === 'latest' ? 'bg-brand' : 'bg-bar-past'
                            }`
                      }
                      style={{ bottom: `${box.bottomPct}%`, height: `${box.heightPct}%`, background }}
                    />
                    <span
                      className={`${VALUE_CLASS} ${
                        bar.kind === 'latest' ? 'font-semibold text-ink' : 'text-ink-sub'
                      }`}
                      style={
                        box.negative
                          ? { top: `calc(${100 - box.bottomPct}% + ${VALUE_LABEL_OFFSET_PX}px)` }
                          : { bottom: `calc(${box.topPct}% + ${VALUE_LABEL_OFFSET_PX}px)` }
                      }
                    >
                      {formatGaugeValue(bar.value, gauge)}
                    </span>
                  </div>
                );
              })}
            </div>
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
