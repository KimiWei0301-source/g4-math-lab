import React from 'react';
import { Minus, Plus } from 'lucide-react';

/**
 * 第 10 單元《統計圖》高對比自繪 SVG 圖表庫：
 * - 嚴格零 Tooltip 洩題守則：所有圖表皆不含 <title>、title 屬性、hover 浮窗或預先標在柱頂／點旁的數值
 * - 確保孩子必須透過眼睛對齊縱／橫軸刻度線與波浪省略符號真正讀懂統計圖
 */

const BAR_COLORS = ['#EA580C', '#0284C7', '#0D9488', '#7C3AED'] as const;

/* ============================================================================
 * 1. 直式長條圖（支援 1 格多單位、縱軸波浪省略符號、墨水汙損遮罩）
 * ========================================================================== */

export interface VerticalBarChartSvgProps {
  title: string;
  unitLabel: string;
  categories: [string, string, string, string];
  values: [number, number, number, number];
  step: number;
  omitStart: number | null;
  maxTick: number;
  /** 答錯時高亮縱軸刻度與省略符號 */
  highlightAxis?: boolean;
  /** 關卡 5 墨水汙損遮罩之柱體索引（null 表示不遮罩） */
  inkBlotIndex?: number | null;
  /** 寬高控制（支援關卡 5 精簡版嵌入） */
  compact?: boolean;
}

export const VerticalBarChartSvg: React.FC<VerticalBarChartSvgProps> = ({
  title,
  unitLabel,
  categories,
  values,
  step,
  omitStart,
  maxTick,
  highlightAxis = false,
  inkBlotIndex = null,
  compact = false,
}) => {
  const width = compact ? 420 : 460;
  const height = compact ? 236 : 272;
  const padL = 56;
  const padR = 20;
  const padT = 34;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const plotBottom = padT + plotH;

  const hasOmit = omitStart !== null;
  const breakBandH = hasOmit ? 28 : 0;
  const baseValue = omitStart ?? 0;
  const upperPlotH = plotH - breakBandH;
  const omitLineY = plotBottom - breakBandH;

  const ticks: number[] = [];
  for (let v = baseValue; v <= maxTick; v += step) {
    ticks.push(v);
  }

  const valueToY = (val: number): number => {
    if (val <= 0) return plotBottom;
    if (hasOmit && val <= baseValue) return omitLineY;
    const ratio = (val - baseValue) / Math.max(1, maxTick - baseValue);
    return omitLineY - ratio * upperPlotH;
  };

  const colW = plotW / categories.length;
  const barW = Math.min(48, colW * 0.56);

  return (
    <div
      data-testid="u10-vertical-bar-chart"
      data-has-omission={hasOmit ? 'true' : 'false'}
      className="w-full bg-white rounded-2xl border-2 border-slate-200 p-2 flex flex-col items-center"
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto max-h-[268px] select-none"
        role="img"
        aria-label={title}
      >
        {/* 圖表標題 */}
        <text
          x={width / 2}
          y={19}
          textAnchor="middle"
          fill="#0F172A"
          fontSize="14"
          fontWeight="900"
        >
          {title}
        </text>
        <text x={padL - 8} y={padT - 8} textAnchor="end" fill="#475569" fontSize="11" fontWeight="800">
          （{unitLabel}）
        </text>

        {/* 答錯高亮縱軸刻度區背景 */}
        {highlightAxis && (
          <rect
            x={6}
            y={padT - 6}
            width={padL - 4}
            height={plotH + 14}
            rx={8}
            fill="#FEF3C7"
            stroke="#F59E0B"
            strokeWidth="2"
          />
        )}

        {/* 水平格線與縱軸刻度文字 */}
        {ticks.map((tickVal) => {
          const y = valueToY(tickVal);
          return (
            <g key={tickVal}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke={tickVal === baseValue && !hasOmit ? '#0F172A' : '#CBD5E1'}
                strokeWidth={tickVal === baseValue && !hasOmit ? 2 : 1.25}
              />
              <text
                x={padL - 9}
                y={y + 4}
                textAnchor="end"
                fill={highlightAxis ? '#B45309' : '#334155'}
                fontSize="12"
                fontWeight="800"
              >
                {tickVal}
              </text>
            </g>
          );
        })}

        {/* 縱軸與橫軸主軸線 */}
        <line x1={padL} y1={padT} x2={padL} y2={plotBottom} stroke="#0F172A" strokeWidth="2.5" />
        <line
          x1={padL}
          y1={plotBottom}
          x2={width - padR}
          y2={plotBottom}
          stroke="#0F172A"
          strokeWidth="2.5"
        />

        {/* 波浪省略符號（0 與 omitStart 之間） */}
        {hasOmit && (
          <g data-testid="u10-omission-symbol">
            <text
              x={padL - 9}
              y={plotBottom + 4}
              textAnchor="end"
              fill={highlightAxis ? '#B45309' : '#334155'}
              fontSize="12"
              fontWeight="800"
            >
              0
            </text>
            {/* 遮住斷裂處直線並畫出高對比雙層波浪鋸齒 */}
            <rect x={padL - 9} y={plotBottom - 19} width="18" height="12" fill={highlightAxis ? '#FEF3C7' : '#FFFFFF'} />
            <path
              d={`M ${padL - 8} ${plotBottom - 15} Q ${padL - 4} ${plotBottom - 20} ${padL} ${plotBottom - 15} T ${padL + 8} ${plotBottom - 15}`}
              fill="none"
              stroke={highlightAxis ? '#DC2626' : '#EA580C'}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d={`M ${padL - 8} ${plotBottom - 9} Q ${padL - 4} ${plotBottom - 14} ${padL} ${plotBottom - 9} T ${padL + 8} ${plotBottom - 9}`}
              fill="none"
              stroke={highlightAxis ? '#DC2626' : '#EA580C'}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* 4 支長條（嚴格不放 <title> 或數值標籤！） */}
        {categories.map((cat, idx) => {
          const val = values[idx];
          const cx = padL + colW * idx + colW / 2;
          const x = cx - barW / 2;
          const isInkBlotted = inkBlotIndex === idx;
          const topY = valueToY(val);
          const barH = Math.max(0, plotBottom - topY);

          return (
            <g key={cat}>
              {isInkBlotted ? (
                <g data-testid="u10-ink-blot-mask">
                  {/* 刻意畫成統一問號墨水區，絕不露出真實高度 */}
                  <rect
                    x={x - 4}
                    y={padT + 14}
                    width={barW + 8}
                    height={plotBottom - (padT + 14)}
                    rx="10"
                    fill="#1E293B"
                    stroke="#F59E0B"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                  />
                  <circle cx={cx} cy={padT + plotH * 0.48} r="18" fill="#0F172A" stroke="#FBBF24" strokeWidth="2.5" />
                  <text
                    x={cx}
                    y={padT + plotH * 0.48 + 7}
                    textAnchor="middle"
                    fill="#FDE047"
                    fontSize="22"
                    fontWeight="900"
                  >
                    ？
                  </text>
                </g>
              ) : (
                <rect
                  x={x}
                  y={topY}
                  width={barW}
                  height={barH}
                  rx="4"
                  fill={BAR_COLORS[idx % BAR_COLORS.length]}
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
              )}

              <text
                x={cx}
                y={plotBottom + 20}
                textAnchor="middle"
                fill="#0F172A"
                fontSize="13"
                fontWeight="900"
              >
                {cat}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ============================================================================
 * 2. 橫式長條圖（關卡 1 必考題型，零 Tooltip）
 * ========================================================================== */

export interface HorizontalBarChartSvgProps {
  title: string;
  unitLabel: string;
  categories: [string, string, string, string];
  values: [number, number, number, number];
  step: number;
  maxTick: number;
  highlightAxis?: boolean;
}

export const HorizontalBarChartSvg: React.FC<HorizontalBarChartSvgProps> = ({
  title,
  unitLabel,
  categories,
  values,
  step,
  maxTick,
  highlightAxis = false,
}) => {
  const width = 460;
  const height = 272;
  const padL = 66;
  const padR = 54;
  const padT = 36;
  const padB = 42;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const plotBottom = padT + plotH;

  const ticks: number[] = [];
  for (let v = 0; v <= maxTick; v += step) {
    ticks.push(v);
  }

  const valueToX = (val: number) => padL + (val / Math.max(1, maxTick)) * plotW;
  const rowH = plotH / categories.length;
  const barH = Math.min(28, rowH * 0.56);

  return (
    <div
      data-testid="u10-horizontal-bar-chart"
      className="w-full bg-white rounded-2xl border-2 border-slate-200 p-2 flex flex-col items-center"
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto max-h-[268px] select-none"
        role="img"
        aria-label={title}
      >
        <text x={width / 2} y={20} textAnchor="middle" fill="#0F172A" fontSize="14" fontWeight="900">
          {title}
        </text>

        {highlightAxis && (
          <rect
            x={padL - 8}
            y={plotBottom + 2}
            width={plotW + 24}
            height={34}
            rx={8}
            fill="#FEF3C7"
            stroke="#F59E0B"
            strokeWidth="2"
          />
        )}

        {/* 垂直格線與橫軸刻度 */}
        {ticks.map((tickVal) => {
          const x = valueToX(tickVal);
          return (
            <g key={tickVal}>
              <line
                x1={x}
                y1={padT}
                x2={x}
                y2={plotBottom}
                stroke={tickVal === 0 ? '#0F172A' : '#CBD5E1'}
                strokeWidth={tickVal === 0 ? 2 : 1.25}
              />
              <text
                x={x}
                y={plotBottom + 20}
                textAnchor="middle"
                fill={highlightAxis ? '#B45309' : '#334155'}
                fontSize="12"
                fontWeight="800"
              >
                {tickVal}
              </text>
            </g>
          );
        })}

        <text
          x={width - 6}
          y={plotBottom + 20}
          textAnchor="end"
          fill="#475569"
          fontSize="11.5"
          fontWeight="800"
        >
          （{unitLabel}）
        </text>

        <line x1={padL} y1={padT} x2={padL} y2={plotBottom} stroke="#0F172A" strokeWidth="2.5" />
        <line
          x1={padL}
          y1={plotBottom}
          x2={width - padR}
          y2={plotBottom}
          stroke="#0F172A"
          strokeWidth="2.5"
        />

        {categories.map((cat, idx) => {
          const cy = padT + rowH * idx + rowH / 2;
          const y = cy - barH / 2;
          const barW = Math.max(0, valueToX(values[idx]) - padL);
          return (
            <g key={cat}>
              <text
                x={padL - 10}
                y={cy + 5}
                textAnchor="end"
                fill="#0F172A"
                fontSize="13"
                fontWeight="900"
              >
                {cat}
              </text>
              <rect
                x={padL}
                y={y}
                width={barW}
                height={barH}
                rx="4"
                fill={BAR_COLORS[idx % BAR_COLORS.length]}
                stroke="#0F172A"
                strokeWidth="1.5"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ============================================================================
 * 3. 互動長條繪圖座標板（關卡 2 與關卡 5 題型 3 共用，零預先代算／零對錯劇透）
 * ========================================================================== */

export interface InteractiveBarBuilderSvgProps {
  title: string;
  unitLabel: string;
  categories: [string, string, string, string];
  values: number[];
  step: number;
  increment: number;
  maxTick: number;
  disabled?: boolean;
  /** 答錯時高亮畫錯的柱體索引（送出前傳空陣列） */
  highlightErrorIndices?: number[];
  onSetBarValue: (index: number, nextValue: number) => void;
  idPrefix: string;
}

export const InteractiveBarBuilderSvg: React.FC<InteractiveBarBuilderSvgProps> = ({
  title,
  unitLabel,
  categories,
  values,
  step,
  increment,
  maxTick,
  disabled = false,
  highlightErrorIndices = [],
  onSetBarValue,
  idPrefix,
}) => {
  const width = 500;
  const height = 216;
  const padL = 54;
  const padR = 18;
  const padT = 36;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const plotBottom = padT + plotH;

  const majorTicks: number[] = [];
  for (let v = 0; v <= maxTick; v += step) {
    majorTicks.push(v);
  }

  const showHalfGuides = increment < step;
  const clickableLevels: number[] = [];
  for (let v = increment; v <= maxTick; v += increment) {
    clickableLevels.push(v);
  }

  const valueToY = (val: number) => plotBottom - (val / Math.max(1, maxTick)) * plotH;
  const colW = plotW / categories.length;
  const barW = Math.min(54, colW * 0.56);

  return (
    <div data-testid={`${idPrefix}-builder`} className="w-full space-y-2">
      <div className="bg-white rounded-2xl border-2 border-slate-200 px-2 pt-1.5 pb-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-[212px] select-none"
          role="img"
          aria-label={title}
        >
          <text
            x={width / 2}
            y={18}
            textAnchor="middle"
            fill="#0F172A"
            fontSize="13.5"
            fontWeight="900"
          >
            {title}
          </text>
          <text x={padL - 8} y={padT - 10} textAnchor="end" fill="#475569" fontSize="11" fontWeight="800">
            （{unitLabel}）
          </text>

          {/* 半格虛線輔助線（僅半格繪圖模式） */}
          {showHalfGuides &&
            clickableLevels
              .filter((v) => v % step !== 0)
              .map((halfVal) => {
                const y = valueToY(halfVal);
                return (
                  <line
                    key={`half-${halfVal}`}
                    x1={padL}
                    y1={y}
                    x2={width - padR}
                    y2={y}
                    stroke="#CBD5E1"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                );
              })}

          {/* 主刻度實線與數字 */}
          {majorTicks.map((tickVal) => {
            const y = valueToY(tickVal);
            return (
              <g key={tickVal}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke={tickVal === 0 ? '#0F172A' : '#94A3B8'}
                  strokeWidth={tickVal === 0 ? 2.5 : 1.25}
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#334155"
                  fontSize="12"
                  fontWeight="800"
                >
                  {tickVal}
                </text>
              </g>
            );
          })}

          <line x1={padL} y1={padT} x2={padL} y2={plotBottom} stroke="#0F172A" strokeWidth="2.5" />

          {/* 4 支可點選長條（零 Tooltip、零數值標籤） */}
          {categories.map((cat, idx) => {
            const curVal = values[idx] ?? 0;
            const cx = padL + colW * idx + colW / 2;
            const x = cx - barW / 2;
            const topY = valueToY(curVal);
            const barH = Math.max(0, plotBottom - topY);
            const isError = highlightErrorIndices.includes(idx);

            return (
              <g key={cat}>
                {/* 淡底直欄區 */}
                <rect
                  x={x - 4}
                  y={padT}
                  width={barW + 8}
                  height={plotH}
                  rx="6"
                  fill={isError ? '#FEF3C7' : '#F8FAFC'}
                  stroke={isError ? '#DC2626' : 'none'}
                  strokeWidth={isError ? 2.5 : 0}
                  strokeDasharray={isError ? '5 3' : undefined}
                />

                {/* 實際長條 */}
                {barH > 0 && (
                  <rect
                    data-testid={`${idPrefix}-bar-${idx}`}
                    data-value={String(curVal)}
                    x={x}
                    y={topY}
                    width={barW}
                    height={barH}
                    rx="4"
                    fill={isError ? '#F97316' : BAR_COLORS[idx % BAR_COLORS.length]}
                    stroke="#0F172A"
                    strokeWidth="1.5"
                  />
                )}

                {/* 可直接點擊設定高度的刻度熱帶（SVG rect，不含 Tooltip） */}
                {!disabled &&
                  clickableLevels.map((lvl) => {
                    const levelY = valueToY(lvl);
                    const sliceH = plotH / clickableLevels.length;
                    return (
                      <rect
                        key={lvl}
                        x={x - 6}
                        y={Math.max(padT, levelY - sliceH / 2)}
                        width={barW + 12}
                        height={sliceH}
                        fill="transparent"
                        className="cursor-pointer"
                        onClick={() => onSetBarValue(idx, lvl)}
                      />
                    );
                  })}

                <text
                  x={cx}
                  y={plotBottom + 19}
                  textAnchor="middle"
                  fill={isError ? '#B91C1C' : '#0F172A'}
                  fontSize="13"
                  fontWeight="900"
                >
                  {cat}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* 下方 4 組觸控友善 ＋／－ 微調按鈕（球員姓名完整置頂，每鍵 >= 48×48px，絕不印數字！） */}
      <div className="grid grid-cols-4 gap-2">
        {categories.map((cat, idx) => {
          const curVal = values[idx] ?? 0;
          const isError = highlightErrorIndices.includes(idx);
          return (
            <div
              key={cat}
              className={`rounded-xl border-2 px-2 py-1.5 flex flex-col items-center gap-1 ${
                isError ? 'bg-amber-50 border-rose-400' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <span className="text-xs font-black text-slate-900 whitespace-nowrap">{cat}</span>

              <div className="flex items-center justify-center gap-2">
                <button
                  id={`btn-${idPrefix}-dec-${idx}`}
                  data-testid={`${idPrefix}-dec-${idx}`}
                  type="button"
                  disabled={disabled || curVal <= 0}
                  aria-label={`降低 ${cat} 長條高度`}
                  onClick={() => onSetBarValue(idx, Math.max(0, curVal - increment))}
                  className="touch-target w-12 h-12 rounded-xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-900 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Minus className="w-5 h-5 stroke-[2.75]" />
                </button>

                <button
                  id={`btn-${idPrefix}-inc-${idx}`}
                  data-testid={`${idPrefix}-inc-${idx}`}
                  type="button"
                  disabled={disabled || curVal >= maxTick}
                  aria-label={`提高 ${cat} 長條高度`}
                  onClick={() => onSetBarValue(idx, Math.min(maxTick, curVal + increment))}
                  className="touch-target w-12 h-12 rounded-xl bg-orange-600 hover:bg-orange-500 disabled:opacity-35 text-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Plus className="w-5 h-5 stroke-[2.75]" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. 王牌投手球速折線圖（關卡 3 與關卡 5 抓錯題共用，零 Tooltip）
 * ========================================================================== */

export interface LineChartSvgProps {
  title: string;
  innings: [string, string, string, string, string];
  speeds: [number, number, number, number, number];
  omitStart: number;
  step: number;
  maxTick: number;
  /** 答錯時顯示各段垂直落差引導線（不劇透答案） */
  highlightDrops?: boolean;
  compact?: boolean;
}

export const LineChartSvg: React.FC<LineChartSvgProps> = ({
  title,
  innings,
  speeds,
  omitStart,
  step,
  maxTick,
  highlightDrops = false,
  compact = false,
}) => {
  const width = compact ? 420 : 470;
  const height = compact ? 236 : 272;
  const padL = 56;
  const padR = 24;
  const padT = 34;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const plotBottom = padT + plotH;

  const breakBandH = 26;
  const upperPlotH = plotH - breakBandH;
  const omitLineY = plotBottom - breakBandH;

  const ticks: number[] = [];
  for (let v = omitStart; v <= maxTick; v += step) {
    ticks.push(v);
  }

  const valueToY = (val: number) =>
    omitLineY - ((val - omitStart) / Math.max(1, maxTick - omitStart)) * upperPlotH;

  const colW = plotW / innings.length;
  const pts = speeds.map((sp, idx) => ({
    x: padL + colW * idx + colW / 2,
    y: valueToY(sp),
  }));

  return (
    <div
      data-testid="u10-line-chart"
      className="w-full bg-white rounded-2xl border-2 border-slate-200 p-2 flex flex-col items-center"
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto max-h-[268px] select-none"
        role="img"
        aria-label={title}
      >
        <text x={width / 2} y={19} textAnchor="middle" fill="#0F172A" fontSize="13.5" fontWeight="900">
          {title}
        </text>

        {/* 水平與垂直參考網格 */}
        {ticks.map((tickVal) => {
          const y = valueToY(tickVal);
          return (
            <g key={tickVal}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#CBD5E1" strokeWidth="1.2" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fill="#334155" fontSize="11.5" fontWeight="800">
                {tickVal}
              </text>
            </g>
          );
        })}

        {pts.map((p, idx) => (
          <line
            key={`vgrid-${idx}`}
            x1={p.x}
            y1={padT}
            x2={p.x}
            y2={plotBottom}
            stroke="#E2E8F0"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        ))}

        {/* 主軸線與波浪省略符號 */}
        <line x1={padL} y1={padT} x2={padL} y2={plotBottom} stroke="#0F172A" strokeWidth="2.5" />
        <line x1={padL} y1={plotBottom} x2={width - padR} y2={plotBottom} stroke="#0F172A" strokeWidth="2.5" />
        <text x={padL - 8} y={plotBottom + 4} textAnchor="end" fill="#334155" fontSize="11.5" fontWeight="800">
          0
        </text>
        <rect x={padL - 8} y={plotBottom - 18} width="16" height="11" fill="#FFFFFF" />
        <path
          d={`M ${padL - 7} ${plotBottom - 14} Q ${padL - 3.5} ${plotBottom - 18} ${padL} ${plotBottom - 14} T ${padL + 7} ${plotBottom - 14}`}
          fill="none"
          stroke="#7C3AED"
          strokeWidth="2.2"
        />
        <path
          d={`M ${padL - 7} ${plotBottom - 9} Q ${padL - 3.5} ${plotBottom - 13} ${padL} ${plotBottom - 9} T ${padL + 7} ${plotBottom - 9}`}
          fill="none"
          stroke="#7C3AED"
          strokeWidth="2.2"
        />

        {/* 答錯時高亮各段垂直落差階梯線 */}
        {highlightDrops &&
          pts.slice(0, -1).map((p, idx) => {
            const next = pts[idx + 1];
            const isFlat = Math.abs(p.y - next.y) < 1;
            return (
              <g key={`drop-${idx}`} data-testid={`u10-line-drop-${idx}`}>
                {!isFlat ? (
                  <>
                    <line
                      x1={p.x}
                      y1={p.y}
                      x2={next.x}
                      y2={p.y}
                      stroke="#F59E0B"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                    <line
                      x1={next.x}
                      y1={p.y}
                      x2={next.x}
                      y2={next.y}
                      stroke="#DC2626"
                      strokeWidth="3.5"
                    />
                  </>
                ) : (
                  <line
                    x1={p.x}
                    y1={p.y}
                    x2={next.x}
                    y2={next.y}
                    stroke="#10B981"
                    strokeWidth="6"
                    strokeOpacity="0.45"
                  />
                )}
              </g>
            );
          })}

        {/* 主折線 */}
        <polyline
          points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
          fill="none"
          stroke="#7C3AED"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* 折點（嚴格不放 <title> 或數值標籤！） */}
        {pts.map((p, idx) => (
          <g key={innings[idx]}>
            <circle cx={p.x} cy={p.y} r="6.5" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="3" />
            <circle cx={p.x} cy={p.y} r="2.5" fill="#EA580C" />
            <text
              x={p.x}
              y={plotBottom + 20}
              textAnchor="middle"
              fill="#0F172A"
              fontSize="12"
              fontWeight="900"
            >
              {innings[idx]}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

/* ============================================================================
 * 5. 主客場紅藍並列長條圖（關卡 4 與關卡 5 抓錯題共用，零 Tooltip）
 * ========================================================================== */

export interface GroupedBarChartSvgProps {
  title: string;
  unitLabel: string;
  games: [string, string, string, string];
  redValues: [number, number, number, number];
  blueValues: [number, number, number, number];
  step: number;
  maxTick: number;
  /** 答錯時高亮圖例與同場紅藍高度落差 */
  highlightComparison?: boolean;
  compact?: boolean;
}

export const GroupedBarChartSvg: React.FC<GroupedBarChartSvgProps> = ({
  title,
  unitLabel,
  games,
  redValues,
  blueValues,
  step,
  maxTick,
  highlightComparison = false,
  compact = false,
}) => {
  const width = compact ? 420 : 470;
  const height = compact ? 238 : 274;
  const padL = 52;
  const padR = 20;
  const padT = 50;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const plotBottom = padT + plotH;

  const ticks: number[] = [];
  for (let v = 0; v <= maxTick; v += step) {
    ticks.push(v);
  }

  const valueToY = (val: number) => plotBottom - (val / Math.max(1, maxTick)) * plotH;
  const groupW = plotW / games.length;
  const singleBarW = Math.min(28, groupW * 0.29);

  return (
    <div
      data-testid="u10-grouped-bar-chart"
      className="w-full bg-white rounded-2xl border-2 border-slate-200 p-2 flex flex-col items-center"
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto max-h-[270px] select-none"
        role="img"
        aria-label={title}
      >
        <text x={width / 2} y={18} textAnchor="middle" fill="#0F172A" fontSize="13.5" fontWeight="900">
          {title}
        </text>

        {/* 清晰紅藍圖例區 */}
        <g data-testid="u10-grouped-legend">
          <rect
            x={width / 2 - 92}
            y={25}
            width="184"
            height="20"
            rx="6"
            fill={highlightComparison ? '#FEF3C7' : '#F1F5F9'}
            stroke={highlightComparison ? '#F59E0B' : '#CBD5E1'}
            strokeWidth={highlightComparison ? 2 : 1}
          />
          <rect x={width / 2 - 76} y={30} width="12" height="10" rx="2" fill="#EF4444" />
          <text x={width / 2 - 60} y={39} fill="#991B1B" fontSize="11.5" fontWeight="900">
            紅隊
          </text>
          <rect x={width / 2 + 12} y={30} width="12" height="10" rx="2" fill="#2563EB" />
          <text x={width / 2 + 28} y={39} fill="#1E3A8A" fontSize="11.5" fontWeight="900">
            藍隊
          </text>
        </g>

        <text x={padL - 8} y={padT - 6} textAnchor="end" fill="#475569" fontSize="11" fontWeight="800">
          （{unitLabel}）
        </text>

        {ticks.map((tickVal) => {
          const y = valueToY(tickVal);
          return (
            <g key={tickVal}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke={tickVal === 0 ? '#0F172A' : '#CBD5E1'}
                strokeWidth={tickVal === 0 ? 2.2 : 1.2}
              />
              <text x={padL - 8} y={y + 4} textAnchor="end" fill="#334155" fontSize="12" fontWeight="800">
                {tickVal}
              </text>
            </g>
          );
        })}

        <line x1={padL} y1={padT} x2={padL} y2={plotBottom} stroke="#0F172A" strokeWidth="2.5" />

        {games.map((gName, idx) => {
          const cx = padL + groupW * idx + groupW / 2;
          const redX = cx - singleBarW - 2;
          const blueX = cx + 2;
          const redY = valueToY(redValues[idx]);
          const blueY = valueToY(blueValues[idx]);
          const highY = Math.min(redY, blueY);
          const lowY = Math.max(redY, blueY);

          return (
            <g key={gName}>
              <rect
                x={redX}
                y={redY}
                width={singleBarW}
                height={Math.max(0, plotBottom - redY)}
                rx="3"
                fill="#EF4444"
                stroke="#7F1D1D"
                strokeWidth="1.2"
              />
              <rect
                x={blueX}
                y={blueY}
                width={singleBarW}
                height={Math.max(0, plotBottom - blueY)}
                rx="3"
                fill="#2563EB"
                stroke="#1E3A8A"
                strokeWidth="1.2"
              />

              {/* 答錯時高亮兩柱之間高度落差 */}
              {highlightComparison && lowY - highY > 2 && (
                <g data-testid={`u10-grouped-gap-${idx}`}>
                  <line
                    x1={cx}
                    y1={highY}
                    x2={cx}
                    y2={lowY}
                    stroke="#F59E0B"
                    strokeWidth="3.5"
                  />
                  <line x1={cx - 6} y1={highY} x2={cx + 6} y2={highY} stroke="#B45309" strokeWidth="2" />
                  <line x1={cx - 6} y1={lowY} x2={cx + 6} y2={lowY} stroke="#B45309" strokeWidth="2" />
                </g>
              )}

              <text
                x={cx}
                y={plotBottom + 20}
                textAnchor="middle"
                fill="#0F172A"
                fontSize="12.5"
                fontWeight="900"
              >
                {gName}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
