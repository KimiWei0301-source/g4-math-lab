import React from 'react';
import { samePoint, type GridPoint, type GridTriangle } from '../../../utils/triangleGeometry';
import { PEGBOARD_SIZE } from '../utils/unit06QuestionGenerator';

export interface InteractivePegboardProps {
  selectedPoints: GridPoint[];
  onTogglePoint: (pt: GridPoint) => void;
  disabled?: boolean;
  /** 若題目含「不可碰到最底邊」條件，可加上淡色虛線標記提醒最底排位置 */
  markBottomRow?: boolean;
  wiggle?: boolean;
  idPrefix?: string;
}

const CELL_PX = 50; // 7 × 50px = 350px，確保每顆格點按鈕嚴格 >= 50×50px（>= 48×48px）

/**
 * 7×7 整數格點互動發光釘板（座標 0..6 × 0..6）：
 * - 每顆格點皆為 50×50px 觸控按鈕，平板與電腦皆可直接點擊選取／取消 3 個頂點
 * - 絕不在送出前提前顯示「目前是等腰或直角」等代檢結果
 */
export const InteractivePegboard: React.FC<InteractivePegboardProps> = ({
  selectedPoints,
  onTogglePoint,
  disabled = false,
  markBottomRow = false,
  wiggle = false,
  idPrefix = 'pegboard',
}) => {
  const boardPx = PEGBOARD_SIZE * CELL_PX;
  const centerOf = (coord: number) => coord * CELL_PX + CELL_PX / 2;

  return (
    <div
      data-testid={`${idPrefix}-container`}
      className={`inline-flex flex-col items-center gap-1 ${wiggle ? 'animate-gentle-wiggle' : ''}`}
    >
      <div
        className="relative rounded-2xl bg-slate-900 border-2 border-indigo-400/70 shadow-inner overflow-hidden"
        style={{ width: boardPx, height: boardPx }}
      >
        {/* SVG 格線、最底排虛線提示與已選三角形護盾 */}
        <svg
          width={boardPx}
          height={boardPx}
          viewBox={`0 0 ${boardPx} ${boardPx}`}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
        >
          {/* 背景格線 */}
          {Array.from({ length: PEGBOARD_SIZE }).map((_, i) => {
            const c = centerOf(i);
            return (
              <React.Fragment key={i}>
                <line
                  x1={centerOf(0)}
                  y1={c}
                  x2={centerOf(PEGBOARD_SIZE - 1)}
                  y2={c}
                  stroke="#334155"
                  strokeWidth="1.5"
                />
                <line
                  x1={c}
                  y1={centerOf(0)}
                  x2={c}
                  y2={centerOf(PEGBOARD_SIZE - 1)}
                  stroke="#334155"
                  strokeWidth="1.5"
                />
              </React.Fragment>
            );
          })}

          {/* 最底排警戒線（僅於含不貼底邊限制時淡顯） */}
          {markBottomRow && (
            <rect
              x={6}
              y={(PEGBOARD_SIZE - 1) * CELL_PX + 4}
              width={boardPx - 12}
              height={CELL_PX - 8}
              rx={8}
              fill="#F59E0B"
              fillOpacity="0.14"
              stroke="#F59E0B"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
          )}

          {/* 已選 2 點連線 */}
          {selectedPoints.length === 2 && (
            <line
              x1={centerOf(selectedPoints[0].x)}
              y1={centerOf(selectedPoints[0].y)}
              x2={centerOf(selectedPoints[1].x)}
              y2={centerOf(selectedPoints[1].y)}
              stroke="#38BDF8"
              strokeWidth="4"
              strokeLinecap="round"
            />
          )}

          {/* 已選 3 點能量護盾面與邊 */}
          {selectedPoints.length === 3 && (
            <polygon
              data-testid={`${idPrefix}-polygon`}
              points={selectedPoints
                .map((p) => `${centerOf(p.x)},${centerOf(p.y)}`)
                .join(' ')}
              fill="#8B5CF6"
              fillOpacity="0.38"
              stroke="#38BDF8"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          )}
        </svg>

        {/* 7×7 格點按鈕矩陣（每顆嚴格 50×50px） */}
        <div
          className="relative z-10 grid"
          style={{
            gridTemplateColumns: `repeat(${PEGBOARD_SIZE}, ${CELL_PX}px)`,
            gridTemplateRows: `repeat(${PEGBOARD_SIZE}, ${CELL_PX}px)`,
          }}
        >
          {Array.from({ length: PEGBOARD_SIZE }).map((_, y) =>
            Array.from({ length: PEGBOARD_SIZE }).map((__, x) => {
              const pt: GridPoint = { x, y };
              const selIdx = selectedPoints.findIndex((p) => samePoint(p, pt));
              const isSelected = selIdx !== -1;

              return (
                <button
                  key={`${x}-${y}`}
                  id={`btn-${idPrefix}-peg-${x}-${y}`}
                  data-testid={`${idPrefix}-peg-${x}-${y}`}
                  data-selected={isSelected ? 'true' : 'false'}
                  type="button"
                  disabled={disabled}
                  aria-label={`釘板格點第 ${x + 1} 行第 ${y + 1} 列${isSelected ? '（已選取，再點取消）' : ''}`}
                  onClick={() => onTogglePoint(pt)}
                  className="touch-target w-[50px] h-[50px] flex items-center justify-center cursor-pointer disabled:cursor-default group"
                >
                  {isSelected ? (
                    <span className="w-7 h-7 rounded-full bg-amber-400 border-2 border-white text-slate-950 text-xs font-black flex items-center justify-center shadow-[0_0_10px_#fbbf24]">
                      {selIdx + 1}
                    </span>
                  ) : (
                    <span className="w-3.5 h-3.5 rounded-full bg-slate-400 group-hover:bg-sky-300 group-hover:scale-125 transition-all border border-slate-700" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="text-xs font-bold text-slate-600">
        已點選 <strong>{selectedPoints.length}</strong> ∕ 3 個頂點（點已選的點可取消重選）
      </div>
    </div>
  );
};

/**
 * 唯讀迷你參考釘板（供關卡 5「與左側護盾全等但方向不同」顯示參考圖形，無小按鈕）
 */
export const ReferenceMiniPegboard: React.FC<{
  triangle: GridTriangle;
  sizePx?: number;
}> = ({ triangle, sizePx = 182 }) => {
  const step = sizePx / PEGBOARD_SIZE;
  const c = (coord: number) => coord * step + step / 2;

  return (
    <svg
      data-testid="reference-mini-pegboard"
      width={sizePx}
      height={sizePx}
      viewBox={`0 0 ${sizePx} ${sizePx}`}
      className="rounded-xl bg-slate-900 border-2 border-violet-400/70 shrink-0"
    >
      {Array.from({ length: PEGBOARD_SIZE }).map((_, y) =>
        Array.from({ length: PEGBOARD_SIZE }).map((__, x) => (
          <circle key={`${x}-${y}`} cx={c(x)} cy={c(y)} r={2.2} fill="#475569" />
        ))
      )}
      <polygon
        points={triangle.map((p) => `${c(p.x)},${c(p.y)}`).join(' ')}
        fill="#A855F7"
        fillOpacity="0.4"
        stroke="#FDE047"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {triangle.map((p, idx) => (
        <circle
          key={idx}
          cx={c(p.x)}
          cy={c(p.y)}
          r={4.5}
          fill="#FDE047"
          stroke="#0F172A"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
};
