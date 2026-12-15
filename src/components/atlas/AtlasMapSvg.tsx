import React from 'react';
import { Check, Moon, Sun, Undo2 } from 'lucide-react';
import type {
  AtlasNodeSpec,
  AtlasSlotMap,
  VisualAtlasSpec,
  VisualAtlasTheme,
} from './visualAtlasEngine';
import { ScienceLightEnergySvg } from './illustrations/ScienceLightEnergySvg';
import { ScienceCircuitCompareSvg } from './illustrations/ScienceCircuitCompareSvg';
import { MathGeoNumberSvg } from './illustrations/MathGeoNumberSvg';
import { MathOpsChartsSvg } from './illustrations/MathOpsChartsSvg';
import { MandarinRadicalMicroscopeSvg } from './illustrations/MandarinRadicalMicroscopeSvg';

export interface AtlasMapSvgProps {
  atlas: VisualAtlasSpec;
  mode: 'study' | 'quiz';
  /** 看圖模式：目前選中檢視的熱點 ID */
  selectedNodeId: string;
  /** 看圖模式：已檢視過的熱點集合 */
  inspectedNodeIds: ReadonlySet<string>;
  /** 拼圖模式：各槽位目前放入的卡片 ID */
  slots: AtlasSlotMap;
  /** 拼圖模式：目前瞄準準備放入的空槽位 ID（可為 null） */
  activeSlotId: string | null;
  /** 拼圖模式：僅於按下「檢查拼圖！」答錯後標示之最早錯位槽位 ID */
  flaggedSlotId: string | null;
  /** 拼圖模式：是否已全對完成 */
  solved: boolean;
  onSelectStudyNode: (nodeId: string) => void;
  onClickQuizSlot: (slotId: string) => void;
}

const THEME_SLOT_STYLE: Record<
  VisualAtlasTheme,
  {
    pin: string;
    ring: string;
    studyActive: string;
    studyBadge: string;
    quizTarget: string;
    quizFilled: string;
    quizBadge: string;
    bg: string;
  }
> = {
  amber: {
    pin: '#b45309',
    ring: '#f59e0b',
    studyActive: 'bg-amber-600/95 text-white border-amber-950 ring-2 ring-amber-300 shadow-lg',
    studyBadge: 'bg-amber-700 text-white',
    quizTarget: 'bg-amber-50/95 border-amber-600 ring-2 ring-amber-300 text-amber-950 shadow-md',
    quizFilled: 'bg-amber-50/95 border-amber-700 text-slate-950 shadow-[0_2px_6px_rgba(146,64,14,0.32)]',
    quizBadge: 'bg-amber-800 text-white',
    bg: 'bg-[#faf6ec]',
  },
  rose: {
    pin: '#9f1239',
    ring: '#fb7185',
    studyActive: 'bg-rose-700/95 text-white border-rose-950 ring-2 ring-rose-300 shadow-lg',
    studyBadge: 'bg-rose-800 text-white',
    quizTarget: 'bg-rose-50/95 border-rose-600 ring-2 ring-rose-300 text-rose-950 shadow-md',
    quizFilled: 'bg-rose-50/95 border-rose-700 text-slate-950 shadow-[0_2px_6px_rgba(136,19,55,0.32)]',
    quizBadge: 'bg-rose-800 text-white',
    bg: 'bg-[#fbf7ee]',
  },
  teal: {
    pin: '#0f766e',
    ring: '#2dd4bf',
    studyActive: 'bg-teal-700/95 text-white border-teal-950 ring-2 ring-teal-300 shadow-lg',
    studyBadge: 'bg-teal-700 text-white',
    quizTarget: 'bg-teal-50/95 border-teal-600 ring-2 ring-teal-300 text-teal-950 shadow-md',
    quizFilled: 'bg-teal-50/95 border-teal-700 text-slate-950 shadow-[0_2px_0_#115e59]',
    quizBadge: 'bg-teal-700 text-white',
    bg: 'bg-teal-50/50',
  },
  sky: {
    pin: '#0369a1',
    ring: '#38bdf8',
    studyActive: 'bg-sky-700/95 text-white border-sky-950 ring-2 ring-sky-300 shadow-lg',
    studyBadge: 'bg-sky-700 text-white',
    quizTarget: 'bg-sky-50/95 border-sky-600 ring-2 ring-sky-300 text-sky-950 shadow-md',
    quizFilled: 'bg-sky-50/95 border-sky-700 text-slate-950 shadow-[0_2px_0_#075985]',
    quizBadge: 'bg-sky-700 text-white',
    bg: 'bg-sky-50/50',
  },
  indigo: {
    pin: '#4338ca',
    ring: '#818cf8',
    studyActive: 'bg-indigo-700/95 text-white border-indigo-950 ring-2 ring-indigo-300 shadow-lg',
    studyBadge: 'bg-indigo-700 text-white',
    quizTarget: 'bg-indigo-50/95 border-indigo-600 ring-2 ring-indigo-300 text-indigo-950 shadow-md',
    quizFilled: 'bg-indigo-50/95 border-indigo-700 text-slate-950 shadow-[0_2px_6px_rgba(55,48,163,0.32)]',
    quizBadge: 'bg-indigo-700 text-white',
    bg: 'bg-[#f8f5ec]',
  },
  cyan: {
    pin: '#0e7490',
    ring: '#22d3ee',
    studyActive: 'bg-cyan-700/95 text-white border-cyan-950 ring-2 ring-cyan-300 shadow-lg',
    studyBadge: 'bg-cyan-700 text-white',
    quizTarget: 'bg-cyan-50/95 border-cyan-600 ring-2 ring-cyan-300 text-cyan-950 shadow-md',
    quizFilled: 'bg-cyan-50/95 border-cyan-700 text-slate-950 shadow-[0_2px_6px_rgba(21,94,117,0.32)]',
    quizBadge: 'bg-cyan-700 text-white',
    bg: 'bg-[#f9f6ee]',
  },
  violet: {
    pin: '#6d28d9',
    ring: '#a78bfa',
    studyActive: 'bg-violet-700/95 text-white border-violet-950 ring-2 ring-violet-300 shadow-lg',
    studyBadge: 'bg-violet-700 text-white',
    quizTarget: 'bg-violet-50/95 border-violet-600 ring-2 ring-violet-300 text-violet-950 shadow-md',
    quizFilled: 'bg-violet-50/95 border-violet-700 text-slate-950 shadow-[0_2px_0_#5b21b6]',
    quizBadge: 'bg-violet-700 text-white',
    bg: 'bg-violet-50/50',
  },
  orange: {
    pin: '#c2410c',
    ring: '#fb923c',
    studyActive: 'bg-orange-700/95 text-white border-orange-950 ring-2 ring-orange-300 shadow-lg',
    studyBadge: 'bg-orange-700 text-white',
    quizTarget: 'bg-orange-50/95 border-orange-600 ring-2 ring-orange-300 text-orange-950 shadow-md',
    quizFilled: 'bg-orange-50/95 border-orange-700 text-slate-950 shadow-[0_2px_0_#9a3412]',
    quizBadge: 'bg-orange-700 text-white',
    bg: 'bg-orange-50/50',
  },
  emerald: {
    pin: '#047857',
    ring: '#34d399',
    studyActive: 'bg-emerald-700/95 text-white border-emerald-950 ring-2 ring-emerald-300 shadow-lg',
    studyBadge: 'bg-emerald-700 text-white',
    quizTarget: 'bg-emerald-50/95 border-emerald-600 ring-2 ring-emerald-300 text-emerald-950 shadow-md',
    quizFilled: 'bg-emerald-50/95 border-emerald-700 text-slate-950 shadow-[0_2px_0_#065f46]',
    quizBadge: 'bg-emerald-700 text-white',
    bg: 'bg-[#faf6eb]',
  },
  blue: {
    pin: '#1d4ed8',
    ring: '#60a5fa',
    studyActive: 'bg-blue-700/95 text-white border-blue-950 ring-2 ring-blue-300 shadow-lg',
    studyBadge: 'bg-blue-700 text-white',
    quizTarget: 'bg-blue-50/95 border-blue-600 ring-2 ring-blue-300 text-blue-950 shadow-md',
    quizFilled: 'bg-blue-50/95 border-blue-700 text-slate-950 shadow-[0_2px_6px_rgba(29,78,216,0.32)]',
    quizBadge: 'bg-blue-700 text-white',
    bg: 'bg-[#f4f8fc]',
  },
};

function getSlotWidthClass(atlas: VisualAtlasSpec): string {
  switch (atlas.slotWidth) {
    case 'compact':
      return 'w-[21%] min-w-[120px]';
    case 'wide':
      return 'w-[31%] min-w-[132px]';
    case 'standard':
    default:
      return 'w-[25%] min-w-[126px]';
  }
}

/**
 * 響應式空間記憶圖鑑底圖 ＋ 16 ∶ 9 百分比精準對齊互動槽位覆蓋層：
 * - 社會 3 張與英語 2 張載入 public/atlas/*.jpg（1280×720 無字繪本插畫），搭配 Vite BASE_URL 確保 GitHub Pages 子路徑零破圖
 * - 自然 2 張掛載獨立精繪動態發光 SVG 元件（ScienceLightEnergySvg / ScienceCircuitCompareSvg）
 * - 以固定 aspect-video 容器鎖定 viewBox (800×450) 引線與毛玻璃 HTML 熱點像素級對齊
 * - 所有互動槽位皆為獨立 <button>（>= 48×48px、零巢狀按鈕、零 SVG <title> Tooltip）
 */
export const AtlasMapSvg: React.FC<AtlasMapSvgProps> = ({
  atlas,
  mode,
  selectedNodeId,
  inspectedNodeIds,
  slots,
  activeSlotId,
  flaggedSlotId,
  solved,
  onSelectStudyNode,
  onClickQuizSlot,
}) => {
  const palette = THEME_SLOT_STYLE[atlas.theme];
  const nodeById = new Map<string, AtlasNodeSpec>(atlas.nodes.map((n) => [n.id, n]));
  const isStudy = mode === 'study';
  const hasIllustration = Boolean(atlas.illustrationFile);
  const illustrationUrl = atlas.illustrationFile
    ? `${import.meta.env.BASE_URL}atlas/${atlas.illustrationFile}`
    : undefined;
  const slotWidthClass = getSlotWidthClass(atlas);

  return (
    <div
      data-testid={`atlas-map-${atlas.id}`}
      className={`w-full h-full flex items-center justify-center p-1 rounded-2xl border-2 transition-colors duration-200 ${
        !isStudy && solved ? 'border-emerald-500 ring-2 ring-emerald-200' : 'border-slate-200'
      } ${palette.bg}`}
    >
      <div className="relative aspect-video w-full max-w-full max-h-full rounded-xl overflow-hidden">
        {/* 底層繪本插畫底圖（社會 3 張＋英語 2 張，嚴格維持 16 ∶ 9 原比例零裁切） */}
        {illustrationUrl && (
          <img
            src={illustrationUrl}
            alt={atlas.title}
            data-testid={`atlas-backdrop-img-${atlas.id}`}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          />
        )}

        {/* 精繪動態 SVG（自然 2 張＋數學 2 張＋國語顯微鏡 1 張）與全 11 張共用雙層描邊引線＋發光脈衝錨點（嚴禁任何 <title>） */}
        <svg
          viewBox="0 0 800 450"
          role={hasIllustration ? undefined : 'img'}
          aria-hidden={hasIllustration ? true : undefined}
          aria-label={hasIllustration ? undefined : atlas.title}
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {atlas.id === 'science-u3-light-energy' && (
            <ScienceLightEnergySvg isStudy={isStudy} isSolved={solved} />
          )}
          {atlas.id === 'science-u4-circuit-compare' && (
            <ScienceCircuitCompareSvg isStudy={isStudy} isSolved={solved} />
          )}
          {atlas.id === 'math-geo-number' && (
            <MathGeoNumberSvg isStudy={isStudy} isSolved={solved} />
          )}
          {atlas.id === 'math-ops-charts' && (
            <MathOpsChartsSvg isStudy={isStudy} isSolved={solved} />
          )}
          {atlas.id === 'mandarin-radical-microscope' && (
            <MandarinRadicalMicroscopeSvg isStudy={isStudy} isSolved={solved} />
          )}

          {/* 引線與空間錨點圖釘（加上柔和白底外描邊，確保在彩色繪本上清晰高對比） */}
          {atlas.nodes.map((node) => {
            const sx = (node.slotX / 100) * 800;
            const sy = (node.slotY / 100) * 450;
            const isHighlighted = isStudy
              ? node.id === selectedNodeId
              : node.id === flaggedSlotId || node.id === activeSlotId || solved;
            const isPulsing = isStudy
              ? node.id === selectedNodeId
              : node.id === activeSlotId || node.id === flaggedSlotId;
            const strokeColor =
              !isStudy && solved
                ? '#059669'
                : !isStudy && node.id === flaggedSlotId
                  ? '#d97706'
                  : isHighlighted
                    ? palette.pin
                    : '#334155';
            const pulseColor =
              !isStudy && node.id === flaggedSlotId ? '#f59e0b' : palette.ring;

            return (
              <g key={`pin-${node.id}`}>
                {/* 白色柔光底線，讓引線在深色與彩色插畫上皆不吃色 */}
                <line
                  x1={sx}
                  y1={sy}
                  x2={node.anchorX}
                  y2={node.anchorY}
                  stroke="#ffffff"
                  strokeOpacity={hasIllustration ? 0.92 : 0.7}
                  strokeWidth={isHighlighted ? 6.2 : 4.2}
                  strokeLinecap="round"
                />
                <line
                  x1={sx}
                  y1={sy}
                  x2={node.anchorX}
                  y2={node.anchorY}
                  stroke={strokeColor}
                  strokeWidth={isHighlighted ? 3.2 : 2}
                  strokeDasharray={isHighlighted ? undefined : '5 4'}
                  strokeLinecap="round"
                />
                {/* 選中／瞄準／錯位柔和發光脈衝外圈 */}
                {isPulsing && (
                  <circle
                    cx={node.anchorX}
                    cy={node.anchorY}
                    r="16"
                    fill="none"
                    stroke={pulseColor}
                    strokeWidth="3"
                    className="atlas-pin-pulse"
                  />
                )}
                {/* 全對拼完時的翠綠高亮光環 */}
                {!isStudy && solved && (
                  <circle
                    cx={node.anchorX}
                    cy={node.anchorY}
                    r="16"
                    fill="#10b981"
                    fillOpacity="0.28"
                    stroke="#34d399"
                    strokeWidth="2"
                  />
                )}
                <circle
                  cx={node.anchorX}
                  cy={node.anchorY}
                  r={isHighlighted ? 12 : 10}
                  fill={strokeColor}
                  stroke="#ffffff"
                  strokeWidth="2.6"
                />
                <text
                  x={node.anchorX}
                  y={node.anchorY + 3.8}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="900"
                  fill="#ffffff"
                >
                  {node.order}
                </text>
              </g>
            );
          })}
        </svg>

        {/* 上層毛玻璃可點擊槽位按鈕（嚴格 >= 48×48px、互不重疊、不裁邊、零巢狀 button） */}
        {atlas.nodes.map((node) => {
          const isSelectedStudy = isStudy && selectedNodeId === node.id;
          const isInspected = isStudy && inspectedNodeIds.has(node.id);
          const placedCardId = slots[node.id] ?? null;
          const placedNode = placedCardId ? nodeById.get(placedCardId) : undefined;
          const isFlagged = !isStudy && !solved && flaggedSlotId === node.id;
          const isTarget = !isStudy && !solved && !placedNode && activeSlotId === node.id;

          const frostedGlass = hasIllustration
            ? 'backdrop-blur-sm shadow-[0_3px_10px_rgba(15,23,42,0.22)]'
            : 'shadow-xs';

          const boxClass = isStudy
            ? isSelectedStudy
              ? `${palette.studyActive} scale-[1.02]`
              : isInspected
                ? `bg-white/92 border-emerald-600 text-slate-950 hover:bg-emerald-50/95 ${frostedGlass}`
                : `bg-white/92 border-slate-600/80 text-slate-950 hover:bg-white hover:border-slate-900 ${frostedGlass}`
            : solved
              ? 'bg-emerald-50/95 border-emerald-600 ring-2 ring-emerald-300/90 text-emerald-950 shadow-[0_0_12px_rgba(16,185,129,0.48)] cursor-default backdrop-blur-sm'
              : isFlagged
                ? 'bg-amber-100/95 border-amber-600 ring-2 ring-amber-300 text-amber-950 shadow-[0_2px_10px_rgba(180,83,9,0.38)] backdrop-blur-sm'
                : placedNode
                  ? `${palette.quizFilled} backdrop-blur-sm`
                  : isTarget
                    ? `${palette.quizTarget} border-dashed backdrop-blur-sm`
                    : `bg-white/92 border-dashed border-slate-600/80 text-slate-700 hover:bg-white hover:border-slate-900 ${frostedGlass}`;

          return (
            <button
              key={node.id}
              id={`btn-atlas-slot-${node.id}`}
              data-testid={`atlas-slot-${node.id}`}
              data-slot-order={node.order}
              data-placed-card={placedCardId ?? ''}
              data-flagged={isFlagged ? 'true' : 'false'}
              data-solved={!isStudy && solved ? 'true' : 'false'}
              data-selected={isSelectedStudy || isTarget ? 'true' : 'false'}
              type="button"
              disabled={!isStudy && solved}
              style={{
                left: `${node.slotX}%`,
                top: `${node.slotY}%`,
              }}
              aria-label={
                isStudy
                  ? `第 ${node.order} 個重點：${node.label}`
                  : placedNode
                    ? `槽位 ${node.order} 已放入「${placedNode.label}」，點一下退回重排`
                    : `槽位 ${node.order} 空位，點一下瞄準放入卡片`
              }
              onClick={() => (isStudy ? onSelectStudyNode(node.id) : onClickQuizSlot(node.id))}
              className={`touch-target absolute -translate-x-1/2 -translate-y-1/2 ${slotWidthClass} min-h-[48px] px-1.5 xl:px-2 py-1 rounded-xl border-2 text-left flex items-center gap-1 xl:gap-1.5 cursor-pointer transition duration-150 ${boxClass}`}
            >
              <span
                className={`w-5 h-5 xl:w-6 xl:h-6 rounded-md xl:rounded-lg text-[10.5px] xl:text-[11px] font-black flex items-center justify-center shrink-0 tabular-nums-mono ${
                  isStudy
                    ? isSelectedStudy
                      ? 'bg-white text-slate-950'
                      : palette.studyBadge
                    : solved
                      ? 'bg-emerald-600 text-white'
                      : isFlagged
                        ? 'bg-amber-500 text-slate-950'
                        : placedNode
                          ? palette.quizBadge
                          : 'bg-slate-200 text-slate-800'
                }`}
              >
                {!isStudy && solved ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : node.order}
              </span>

              <div className="min-w-0 flex-1 leading-tight">
                {isStudy ? (
                  <>
                    <div className="text-[10.5px] xl:text-[13px] font-black tracking-tight truncate">
                      {node.label}
                    </div>
                    {node.calendarKind ? (
                      <span
                        className={`inline-flex items-center gap-0.5 text-[9.5px] xl:text-[11px] font-black ${
                          isSelectedStudy
                            ? 'text-amber-200'
                            : node.calendarKind === 'solar_term'
                              ? 'text-amber-800'
                              : 'text-indigo-800'
                        }`}
                      >
                        {node.calendarKind === 'solar_term' ? (
                          <Sun className="w-2.5 h-2.5 xl:w-3 xl:h-3 shrink-0" aria-hidden="true" />
                        ) : (
                          <Moon className="w-2.5 h-2.5 xl:w-3 xl:h-3 shrink-0" aria-hidden="true" />
                        )}
                        <span className="truncate">
                          {node.calendarKind === 'solar_term' ? '國曆節氣' : '農曆'}
                        </span>
                      </span>
                    ) : node.sublabel ? (
                      <div
                        className={`text-[9.5px] xl:text-[11px] font-bold truncate ${
                          isSelectedStudy ? 'text-white/90' : 'text-slate-600'
                        }`}
                      >
                        {node.sublabel}
                      </div>
                    ) : null}
                  </>
                ) : placedNode ? (
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10.5px] xl:text-[13px] font-black tracking-tight truncate">
                      {placedNode.label}
                    </span>
                    {!solved && (
                      <Undo2
                        className="w-3 h-3 shrink-0 opacity-65"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                ) : (
                  <div className="text-[10.5px] xl:text-xs font-black truncate">
                    {isTarget ? `放入第 ${node.order} 格` : `第 ${node.order} 格`}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
