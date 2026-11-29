'use client';

import { useId } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ChartBar, ChartMetric } from '@/lib/chart-data';
import { getAxisDomain } from '@/lib/chart-data';
import { copy } from '@/lib/copy';
import { Tooltip } from '@/components/Tooltip';

// DESIGN-V3 6-7: 최신 연도는 보라, 과거 연도는 연보라. 적자는 빗금으로 구분한다 (색으로 좋고 나쁨을 말하지 않음)
// SVG 속성에 var()를 직접 넣지 않고 style로 넘긴다 (Tailwind @theme 토큰을 그대로 씀)
export const LATEST_FILL = 'var(--color-brand)';
export const PAST_FILL = 'var(--color-bar-past)';
const CHART_HEIGHT_PX = 240;
// 0 기준선은 본문 색, 빗금 선은 흰 종이 색 (DESIGN-V3 2)
export const BASELINE_STROKE = 'var(--color-ink)';
export const HATCH_STROKE = 'var(--color-surface)';
// 45° 빗금: 색 6px + 흰 띠 4px
export const HATCH_SIZE_PX = 10;
export const HATCH_STRIPE_PX = 4;
const PAST_LABEL_FILL = 'var(--color-ink-sub)';
const LATEST_LABEL_FILL = 'var(--color-ink)';
const TICK_FILL = 'var(--color-muted)';
// 막대의 값 쪽 끝(양수는 위, 음수는 아래) 모서리 (px)
const BAR_RADIUS_PX = 12;
const MAX_BAR_WIDTH_PX = 76;

// 막대 위(양수)·아래(음수) 값 라벨 자리 (px)
const LABEL_GAP_PX = 6;
// 음수 라벨의 글자 윗부분 높이: 글자 아래선(baseline)을 이만큼 더 내린다 (px)
const PAST_LABEL_ASCENT_PX = 11;
const LATEST_LABEL_ASCENT_PX = 15;
// 음수 막대 아래 라벨이 연도 글자와 겹치지 않게 축 아래쪽에 비우는 높이 (px)
const NEGATIVE_LABEL_ROOM_PX = 24;
// 그래프 칸이 좁으면(270px·230px 미만) 라벨을 줄여 옆 라벨과 겹치지 않게 한다
const PAST_LABEL_CLASS = 'text-[0.6875rem] font-medium @min-[230px]:text-xs @min-[270px]:text-meta';
const LATEST_LABEL_CLASS =
  'text-meta font-extrabold @min-[230px]:text-[0.9375rem] @min-[270px]:text-latest';
// 연도 글자도 좁은 칸에서는 서로 붙지 않게 줄인다
const TICK_CLASS = 'text-[0.6875rem] @min-[200px]:text-meta';

interface ResultsChartProps {
  metric: ChartMetric;
  bars: ChartBar[];
}

/** 항목 하나의 막대그래프 + 같은 값을 담은 시각적으로 숨긴 표 (PRD 4장 F-02 접근성). */
export function ResultsChart({ metric, bars }: ResultsChartProps) {
  const title = copy.results.metricTitle[metric];
  const domain = getAxisDomain(bars);
  const hasNegative = bars.some((bar) => bar.isNegative);

  // SVG 패턴 id가 화면 내 여러 차트 간에 충돌하지 않도록 고유 접두사 생성
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const hatchPastId = `hatch-past-${uid}`;
  const hatchLatestId = `hatch-latest-${uid}`;

  // sr-only 표가 position:absolute라 이 칸을 기준으로 놓이게 한다 (640px 가로 넘침 방지)
  return (
    <div className="@container relative min-w-0">
      {/* 좁은 칸에서 끝 막대의 값 글자가 몇 px 나가도 잘리지 않게 SVG 밖 그리기를 허용한다 */}
      <div className="w-full [&_.recharts-surface]:overflow-visible" style={{ height: CHART_HEIGHT_PX }}>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT_PX}>
          <BarChart
            data={bars}
            margin={{ top: 32, right: 0, bottom: 0, left: 0 }}
            barCategoryGap="16%"
          >
            {/* DESIGN-V3 6-7: 적자(음수) 막대용 45° 사선 빗금 패턴 */}
            <defs>
              <HatchPattern id={hatchPastId} fill={PAST_FILL} />
              <HatchPattern id={hatchLatestId} fill={LATEST_FILL} />
            </defs>

            {/* 세로축 숫자는 숨기고 막대 위 값 라벨만 쓴다. 0을 항상 포함한다 */}
            <YAxis hide domain={domain} padding={{ bottom: hasNegative ? NEGATIVE_LABEL_ROOM_PX : 0 }} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              interval={0}
              tick={<YearTick bars={bars} />}
              height={44}
            />
            {/* 0 기준선: 모든 값이 양수여도 그래프 바닥에 선이 보이게 한다 (FS 8-2) */}
            <ReferenceLine y={0} stroke={BASELINE_STROKE} strokeWidth={2} ifOverflow="extendDomain" />
            <ChartTooltip cursor={false} content={<BarTooltip />} />
            {/* 음수 막대는 Recharts가 높이를 음수로 넘겨, 앞의 두 모서리가 0선 반대(아래) 끝에 붙는다 */}
            <Bar
              dataKey="value"
              isAnimationActive={false}
              maxBarSize={MAX_BAR_WIDTH_PX}
              radius={[BAR_RADIUS_PX, BAR_RADIUS_PX, 0, 0]}
            >
              {bars.map((bar, index) => {
                const isLatest = index === bars.length - 1;
                let fill: string;
                if (bar.isNegative) {
                  // 적자 막대는 빗금 무늬 (url(#...))
                  fill = `url(#${isLatest ? hatchLatestId : hatchPastId})`;
                } else {
                  // 최신 연도는 보라, 과거 연도는 연보라
                  fill = isLatest ? LATEST_FILL : PAST_FILL;
                }
                return <Cell key={bar.fiscalYear} style={{ fill }} />;
              })}
              <LabelList content={<ValueLabel bars={bars} />} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <h3 className="mt-1 flex items-center justify-center gap-1 text-base font-bold text-ink">
        {title}
        {/* PRD 4장 F-02: 순이익 제목 옆 정식 이름 툴팁 */}
        {metric === 'netIncome' && (
          <Tooltip text={copy.results.netIncomeTip} label={copy.results.tipButtonLabel} />
        )}
      </h3>
      {/* 표는 1px로 줄지 않아 좁은 칸에서 오른쪽으로 넘친다. 감싼 상자를 숨겨 넘친 부분을 잘라낸다 */}
      <div className="sr-only">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">{copy.results.yearHeader}</th>
              <th scope="col">{title}</th>
            </tr>
          </thead>
          <tbody>
            {bars.map((bar) => (
              <tr key={bar.fiscalYear}>
                <th scope="row">{bar.label}</th>
                <td>{bar.exactText ?? copy.results.notProvided}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** 45° 빗금 무늬 하나. 막대 색 위에 흰 띠를 긋는다. 마이페이지 작은 막대도 같이 쓴다. */
export function HatchPattern({ id, fill }: { id: string; fill: string }) {
  return (
    <pattern
      id={id}
      width={HATCH_SIZE_PX}
      height={HATCH_SIZE_PX}
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(-45)"
    >
      <rect width={HATCH_SIZE_PX} height={HATCH_SIZE_PX} style={{ fill }} />
      <line
        x1={HATCH_SIZE_PX - HATCH_STRIPE_PX / 2}
        y1="0"
        x2={HATCH_SIZE_PX - HATCH_STRIPE_PX / 2}
        y2={HATCH_SIZE_PX}
        style={{ stroke: HATCH_STROKE }}
        strokeWidth={HATCH_STRIPE_PX}
      />
    </pattern>
  );
}

// X축 연도 라벨. 값이 null인 연도는 두 번째 줄에 "제공되지 않음"을 적는다 (PRD 4장 F-02 예외)
function YearTick({
  x,
  y,
  payload,
  bars,
}: {
  x?: number | string;
  y?: number | string;
  payload?: { value?: string };
  bars: ChartBar[];
}) {
  const label = payload?.value ?? '';
  const bar = bars.find((item) => item.label === label);
  const isMissing = bar !== undefined && bar.value === null;
  const baseX = Number(x ?? 0);
  const baseY = Number(y ?? 0);
  return (
    <g>
      <text x={baseX} y={baseY + 12} textAnchor="middle" className={TICK_CLASS} style={{ fill: TICK_FILL }}>
        {label}
      </text>
      {isMissing && (
        <text x={baseX} y={baseY + 28} textAnchor="middle" fontSize={11} style={{ fill: TICK_FILL }}>
          {copy.results.notProvided}
        </text>
      )}
    </g>
  );
}

// 막대 위·아래 값 라벨 (적자는 막대 아래에 둔다)
function ValueLabel({
  x,
  y,
  width,
  height,
  index,
  bars,
}: {
  x?: number | string;
  y?: number | string;
  width?: number | string;
  height?: number | string;
  index?: number;
  bars: ChartBar[];
}) {
  const bar = index === undefined ? undefined : bars[index];
  if (!bar || bar.valueText === null) return null;
  const baseX = Number(x ?? 0) + Number(width ?? 0) / 2;
  // 음수 막대는 Recharts가 y를 막대 끝, height를 음수로 넘기므로 위·아래 끝을 다시 구한다
  const start = Number(y ?? 0);
  const end = start + Number(height ?? 0);
  const top = Math.min(start, end);
  const bottom = Math.max(start, end);
  const isLatest = index === bars.length - 1;
  const ascent = isLatest ? LATEST_LABEL_ASCENT_PX : PAST_LABEL_ASCENT_PX;
  const labelY = bar.isNegative ? bottom + LABEL_GAP_PX + ascent : top - LABEL_GAP_PX;
  return (
    <text
      x={baseX}
      y={labelY}
      textAnchor="middle"
      className={`tabular-nums ${isLatest ? LATEST_LABEL_CLASS : PAST_LABEL_CLASS}`}
      style={{ fill: isLatest ? LATEST_LABEL_FILL : PAST_LABEL_FILL }}
    >
      {bar.valueText}
    </text>
  );
}

// 툴팁: 정확한 금액 + 전년 대비 증감률 (DESIGN-V3 6-8 가지색 말풍선)
function BarTooltip({ active, payload }: { active?: boolean; payload?: { payload?: unknown }[] }) {
  if (!active || !payload || payload.length === 0) return null;
  const bar = payload[0].payload as ChartBar | undefined;
  if (!bar) return null;
  return (
    <div className="rounded border border-cover-ring bg-cover px-3.5 py-2.5 text-sm text-on-cover">
      <p className="font-medium">{bar.label}</p>
      <p className="tabular-nums">{bar.exactText ?? copy.results.notProvided}</p>
      {bar.growthText && <p className="text-on-cover-sub tabular-nums">{copy.results.growth(bar.growthText)}</p>}
    </div>
  );
}
