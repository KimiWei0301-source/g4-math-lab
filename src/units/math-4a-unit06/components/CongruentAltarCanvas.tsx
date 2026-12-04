import React from 'react';
import {
  transformGridTriangle,
  type GridTriangle,
} from '../../../utils/triangleGeometry';
import { CONGRUENT_GRID_MAX } from '../utils/unit06QuestionGenerator';

export interface CongruentAltarCanvasProps {
  sourceTriangle: GridTriangle;
  cloneTriangle: GridTriangle;
  /** 目前使用者（或自動動畫）對分身套用的順時針 90° 次數 */
  cloneRotQuarters: 0 | 1 | 2 | 3;
  /** 目前使用者（或自動動畫）對分身套用的左右翻轉狀態 */
  cloneFlipX: boolean;
  /** 是否將分身疊合至左側本體上方比對 */
  overlayActive: boolean;
  /** 強調題目詢問中的來源頂點與邊（純視覺標註題幹，不劇透右側答案） */
  highlightSrcVertex: 'A' | 'B' | 'C';
}

const GRID_CELLS = CONGRUENT_GRID_MAX + 1; // 6×6 (0..5)
const BOX_SIZE = 204;
const PAD = 22;
const STEP = (BOX_SIZE - PAD * 2) / CONGRUENT_GRID_MAX;

const cx = (x: number) => PAD + x * STEP;
const cy = (y: number) => PAD + y * STEP;

function clampCoord(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function offsetLabel(
  pt: { x: number; y: number },
  centroid: { x: number; y: number },
  dist: number
) {
  const dx = pt.x - centroid.x;
  const dy = pt.y - centroid.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  return {
    x: clampCoord(pt.x + (dx / len) * dist, 12, BOX_SIZE - 12),
    y: clampCoord(pt.y + (dy / len) * dist, 14, BOX_SIZE - 10),
  };
}

/**
 * 關卡 4 全等護盾疊合祭壇畫布：
 * - 左側呈現本體護盾（A / B / C），右側呈現分身護盾（D / E / F）
 * - 支援手動或答錯自動旋轉 90°、左右鏡像翻轉，以及平移疊合至左側本體親眼驗證對應頂點與對應邊！
 */
export const CongruentAltarCanvas: React.FC<CongruentAltarCanvasProps> = ({
  sourceTriangle,
  cloneTriangle,
  cloneRotQuarters,
  cloneFlipX,
  overlayActive,
  highlightSrcVertex,
}) => {
  const srcLabels = ['A', 'B', 'C'] as const;
  const dstLabels = ['D', 'E', 'F'] as const;

  const displayedClone = transformGridTriangle(
    cloneTriangle,
    CONGRUENT_GRID_MAX,
    cloneRotQuarters,
    cloneFlipX
  );

  const srcPts = sourceTriangle.map((p) => ({ x: cx(p.x), y: cy(p.y) }));
  const srcCentroid = {
    x: (srcPts[0].x + srcPts[1].x + srcPts[2].x) / 3,
    y: (srcPts[0].y + srcPts[1].y + srcPts[2].y) / 3,
  };

  const dstPts = displayedClone.map((p) => ({ x: cx(p.x), y: cy(p.y) }));
  const dstCentroid = {
    x: (dstPts[0].x + dstPts[1].x + dstPts[2].x) / 3,
    y: (dstPts[0].y + dstPts[1].y + dstPts[2].y) / 3,
  };

  return (
    <div
      data-testid="u6-congruent-altar"
      data-overlay={overlayActive ? 'true' : 'false'}
      className="flex items-center justify-center gap-3 flex-nowrap"
    >
      {/* 左側祭壇：本體護盾（疊合模式時，分身重疊顯示於此） */}
      <div className="flex flex-col items-center gap-1 shrink-0">
        <span className="text-xs font-black text-violet-900 bg-violet-100 border border-violet-300 px-3 py-0.5 rounded-full whitespace-nowrap">
          {overlayActive ? '疊合比對中（A・B・C ＋ D・E・F）' : '護盾本體（A・B・C）'}
        </span>
        <svg
          width={BOX_SIZE}
          height={BOX_SIZE}
          viewBox={`0 0 ${BOX_SIZE} ${BOX_SIZE}`}
          className="rounded-2xl bg-slate-900 border-2 border-violet-400 shadow-inner"
        >
          {/* 背景參考格點 */}
          {Array.from({ length: GRID_CELLS }).map((_, y) =>
            Array.from({ length: GRID_CELLS }).map((__, x) => (
              <circle key={`${x}-${y}`} cx={cx(x)} cy={cy(y)} r="2" fill="#475569" />
            ))
          )}

          {/* 本體護盾 */}
          <polygon
            points={srcPts.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="#8B5CF6"
            fillOpacity="0.4"
            stroke="#C4B5FD"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* 疊合中的分身護盾（半透明青金光盾） */}
          {overlayActive && (
            <g data-testid="u6-s4-overlay-clone">
              <polygon
                points={dstPts.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="#38BDF8"
                fillOpacity="0.35"
                stroke="#FDE047"
                strokeWidth="3"
                strokeDasharray="6 3"
                strokeLinejoin="round"
              />
              {dstPts.map((p, idx) => {
                const lp = offsetLabel(p, dstCentroid, 15);
                const labelX = clampCoord(lp.x + (p.x > BOX_SIZE - 40 ? -12 : 11), 12, BOX_SIZE - 12);
                const labelY = clampCoord(lp.y + (p.y > BOX_SIZE - 30 ? -6 : 4), 14, BOX_SIZE - 8);
                return (
                  <g key={dstLabels[idx]}>
                    <circle cx={p.x} cy={p.y} r="4.5" fill="#FDE047" />
                    <text
                      x={labelX}
                      y={labelY}
                      textAnchor="middle"
                      fill="#FDE047"
                      fontSize="13"
                      fontWeight="900"
                    >
                      {dstLabels[idx]}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* 本體頂點標籤 */}
          {srcPts.map((p, idx) => {
            const label = srcLabels[idx];
            const isAsked = label === highlightSrcVertex;
            const lp = offsetLabel(p, srcCentroid, 16);
            return (
              <g key={label}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isAsked ? 7 : 5}
                  fill={isAsked ? '#F472B6' : '#FFFFFF'}
                  stroke="#0F172A"
                  strokeWidth="2"
                />
                <text
                  x={lp.x}
                  y={lp.y + 5}
                  textAnchor="middle"
                  fill={isAsked ? '#F9A8D4' : '#FFFFFF'}
                  fontSize="14"
                  fontWeight="900"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* 右側祭壇：分身護盾（D / E / F） */}
      <div className="flex flex-col items-center gap-1">
        <span className="text-xs font-black text-sky-900 bg-sky-100 border border-sky-300 px-3 py-0.5 rounded-full">
          護盾分身（頂點 D・E・F）
        </span>
        <svg
          width={BOX_SIZE}
          height={BOX_SIZE}
          viewBox={`0 0 ${BOX_SIZE} ${BOX_SIZE}`}
          className={`rounded-2xl bg-slate-900 border-2 border-sky-400 shadow-inner transition-opacity ${
            overlayActive ? 'opacity-45' : 'opacity-100'
          }`}
        >
          {Array.from({ length: GRID_CELLS }).map((_, y) =>
            Array.from({ length: GRID_CELLS }).map((__, x) => (
              <circle key={`${x}-${y}`} cx={cx(x)} cy={cy(y)} r="2" fill="#475569" />
            ))
          )}

          <polygon
            points={dstPts.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="#0EA5E9"
            fillOpacity="0.38"
            stroke="#FDE047"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {dstPts.map((p, idx) => {
            const label = dstLabels[idx];
            const lp = offsetLabel(p, dstCentroid, 16);
            return (
              <g key={label}>
                <circle cx={p.x} cy={p.y} r="5.5" fill="#FDE047" stroke="#0F172A" strokeWidth="2" />
                <text
                  x={lp.x}
                  y={lp.y + 5}
                  textAnchor="middle"
                  fill="#FDE047"
                  fontSize="14"
                  fontWeight="900"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
