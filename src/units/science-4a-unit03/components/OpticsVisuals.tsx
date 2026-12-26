import React from 'react';
import {
  ALL_LIGHT_POSITIONS,
  computeDistanceShadow,
  computeShadowModel,
  LIGHT_POSITION_META,
  OBJECT_DISTANCE_META,
  SHADOW_GROUND_Y,
  SHADOW_OBJECT_HEIGHT,
  SHADOW_OBJECT_TOP_Y,
  SHADOW_OBJECT_X,
  SHADOW_STAGE_HEIGHT,
  SHADOW_STAGE_WIDTH,
  type BeamDir,
  type BeamTraceResult,
  type BoxPort,
  type LightPosition,
  type MirrorAngle,
  type ObjectDistance,
  type ShadowModelResult,
  type SolarPanelTilt,
  type SunDirection,
  type TempleMazeSpec,
} from '../../../utils/lightOpticsEngine';
import {
  Flashlight3D,
  ScienceCircuitDefs,
  SolarPanel3D,
  SunOrb3D,
  useSvgPrefix,
} from '../../science-shared/ScienceSvgPrimitives';
import type { MythKind } from '../utils/scienceUnit03Generator';

// ==================== 1. 影子方向實驗桌 SVG ====================

export interface ShadowBenchSvgProps {
  mode: 'move_light' | 'infer_light';
  selectedLight: LightPosition | null;
  targetShadow?: ShadowModelResult;
  shownShadow?: ShadowModelResult;
  /** 僅於按下「打開手電筒驗證」後才點亮光束與實際影子，防偷看預覽 */
  revealedLight: LightPosition | null;
  onSelectLight?: (pos: LightPosition) => void;
}

export const ShadowBenchSvg: React.FC<ShadowBenchSvgProps> = ({
  mode,
  selectedLight,
  targetShadow,
  shownShadow,
  revealedLight,
  onSelectLight,
}) => {
  const p = useSvgPrefix('sci3-shadow');
  const revealedModel = revealedLight ? computeShadowModel(revealedLight) : null;
  const litFromLeft = revealedModel ? revealedModel.lightCoord.x < SHADOW_OBJECT_X - 10 : false;
  const litFromRight = revealedModel ? revealedModel.lightCoord.x > SHADOW_OBJECT_X + 10 : false;

  return (
    <svg
      viewBox={`0 0 ${SHADOW_STAGE_WIDTH} ${SHADOW_STAGE_HEIGHT}`}
      className="block w-full max-w-[580px] xl:max-w-[650px] aspect-[560/240] mx-auto rounded-2xl bg-slate-950 border-2 border-teal-500/45 shadow-inner"
      role="img"
      aria-label="影子方向實驗桌示意圖"
    >
      <ScienceCircuitDefs prefix={p} />
      <defs>
        <linearGradient id={`${p}-puppet`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="55%" stopColor="#ea580c" />
          <stop offset="100%" stopColor="#9a3412" />
        </linearGradient>
        <radialGradient id={`${p}-head`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#ffedd5" />
          <stop offset="48%" stopColor="#fdba74" />
          <stop offset="100%" stopColor="#c2410c" />
        </radialGradient>
        <linearGradient id={`${p}-cone`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.44" />
          <stop offset="65%" stopColor="#fde047" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#fde047" stopOpacity="0.04" />
        </linearGradient>
        <filter id={`${p}-shadow-blur`} x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>

      {/* 深夜光學暗房背景 */}
      <rect x="0" y="0" width={SHADOW_STAGE_WIDTH} height={SHADOW_STAGE_HEIGHT} fill={`url(#${p}-darkroom)`} />
      {/* 微淡暗房水平參考紋 */}
      <line x1="20" y1="126" x2="540" y2="126" stroke="#334155" strokeOpacity="0.32" strokeDasharray="3 7" />

      {/* 背景金屬天幕弧線軌道 */}
      <path
        d="M 102 185 A 180 155 0 0 1 458 185"
        fill="none"
        stroke="#475569"
        strokeWidth="6"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
      <path
        d="M 102 185 A 180 155 0 0 1 458 185"
        fill="none"
        stroke="#64748b"
        strokeWidth="2.4"
        strokeDasharray="6 6"
      />
      {/* 軌道底座左右支腳 */}
      <rect x="94" y={SHADOW_GROUND_Y - 6} width="16" height="8" rx="2" fill="#64748b" />
      <rect x="450" y={SHADOW_GROUND_Y - 6} width="16" height="8" rx="2" fill="#64748b" />

      {/* 立體倒角實驗桌面 */}
      <rect x="14" y={SHADOW_GROUND_Y} width="532" height="32" rx="9" fill={`url(#${p}-bench-top)`} stroke="#64748b" strokeWidth="1.2" />
      <line x1="24" y1={SHADOW_GROUND_Y + 1.5} x2="536" y2={SHADOW_GROUND_Y + 1.5} stroke="#e2e8f0" strokeOpacity="0.65" strokeWidth="2.2" strokeLinecap="round" />

      {/* 左右方位標示 */}
      <text x="36" y="220" fill="#e2e8f0" fontSize="13" fontWeight="900">
        左邊
      </text>
      <text x="524" y="220" fill="#e2e8f0" fontSize="13" fontWeight="900" textAnchor="end">
        右邊
      </text>

      {/* 目標影子區（move_light 模式：以青綠虛線框標出目標方向與長短，不洩漏光源位置） */}
      {mode === 'move_light' && targetShadow && (
        <g data-testid="target-shadow-zone">
          <rect
            x={targetShadow.shadowStartX}
            y={SHADOW_GROUND_Y - 7}
            width={Math.max(36, targetShadow.shadowEndX - targetShadow.shadowStartX)}
            height="14"
            rx="7"
            fill="#14b8a6"
            fillOpacity="0.28"
            stroke="#5eead4"
            strokeWidth="2.4"
            strokeDasharray="6 4"
          />
          <text
            x={(targetShadow.shadowStartX + targetShadow.shadowEndX) * 0.5}
            y={SHADOW_GROUND_Y + 21}
            fill="#5eead4"
            fontSize="12"
            fontWeight="900"
            textAnchor="middle"
          >
            目標影子區
          </text>
        </g>
      )}

      {/* 已知影子（infer_light / 暗房逆推模式：只畫地上影子，光源隱藏待推理） */}
      {mode === 'infer_light' && shownShadow && (
        <g data-testid="given-shadow-bar">
          <rect
            x={shownShadow.shadowStartX}
            y={SHADOW_GROUND_Y - 5}
            width={Math.max(36, shownShadow.shadowEndX - shownShadow.shadowStartX)}
            height="12"
            rx="6"
            fill="#020617"
            fillOpacity="0.72"
            filter={`url(#${p}-shadow-blur)`}
          />
          <rect
            x={shownShadow.shadowStartX}
            y={SHADOW_GROUND_Y - 6}
            width={Math.max(36, shownShadow.shadowEndX - shownShadow.shadowStartX)}
            height="12"
            rx="6"
            fill="#020617"
            stroke="#cbd5e1"
            strokeWidth="1.8"
          />
          <text
            x={(shownShadow.shadowStartX + shownShadow.shadowEndX) * 0.5}
            y={SHADOW_GROUND_Y + 21}
            fill="#fde047"
            fontSize="12"
            fontWeight="900"
            textAnchor="middle"
          >
            地上影子
          </text>
        </g>
      )}

      {/* 驗證後點亮之三點一直線光錐與實際產生影子（按驗證前嚴格不渲染） */}
      {revealedModel && (
        <g data-testid="revealed-shadow-optics">
          {/* 柔和光錐扇區 */}
          <polygon
            points={`${revealedModel.lightCoord.x},${revealedModel.lightCoord.y} ${revealedModel.objectTop.x},${revealedModel.objectTop.y} ${revealedModel.rayPoints[2].x},${revealedModel.rayPoints[2].y}`}
            fill={`url(#${p}-cone)`}
          />
          {/* 照向木偶底座的柔光補錐 */}
          <polygon
            points={`${revealedModel.lightCoord.x},${revealedModel.lightCoord.y} ${SHADOW_OBJECT_X - 12},${SHADOW_GROUND_Y} ${SHADOW_OBJECT_X + 12},${SHADOW_GROUND_Y}`}
            fill="#fef08a"
            fillOpacity="0.1"
          />
          {/* 雙層發光三點一直線因果光線 */}
          <line
            x1={revealedModel.rayPoints[0].x}
            y1={revealedModel.rayPoints[0].y}
            x2={revealedModel.rayPoints[2].x}
            y2={revealedModel.rayPoints[2].y}
            stroke="#fef08a"
            strokeWidth="6.5"
            strokeOpacity="0.28"
            strokeLinecap="round"
          />
          <line
            x1={revealedModel.rayPoints[0].x}
            y1={revealedModel.rayPoints[0].y}
            x2={revealedModel.rayPoints[2].x}
            y2={revealedModel.rayPoints[2].y}
            stroke="#fde047"
            strokeWidth="2.8"
            strokeDasharray="7 5"
            strokeLinecap="round"
            className="atlas-beam-flow"
          />
          {/* 實際落於桌面的柔邊暗影 */}
          <rect
            x={revealedModel.shadowStartX - 2}
            y={SHADOW_GROUND_Y - 4}
            width={Math.max(40, revealedModel.shadowEndX - revealedModel.shadowStartX + 4)}
            height="11"
            rx="5.5"
            fill="#020617"
            fillOpacity="0.72"
            filter={`url(#${p}-shadow-blur)`}
          />
          <rect
            x={revealedModel.shadowStartX}
            y={SHADOW_GROUND_Y - 5}
            width={Math.max(36, revealedModel.shadowEndX - revealedModel.shadowStartX)}
            height="10"
            rx="5"
            fill="#020617"
            fillOpacity="0.94"
            stroke="#fbbf24"
            strokeWidth="2"
          />
        </g>
      )}

      {/* 中央立體不透光木偶立柱（迎光面於驗證後亮起微光高光條） */}
      <g filter={`url(#${p}-drop-shadow)`}>
        {/* 底座圓盤 */}
        <ellipse cx={SHADOW_OBJECT_X} cy={SHADOW_GROUND_Y} rx="18" ry="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
        <rect
          x={SHADOW_OBJECT_X - 11}
          y={SHADOW_OBJECT_TOP_Y + 12}
          width="22"
          height={SHADOW_OBJECT_HEIGHT - 12}
          rx="5"
          fill={`url(#${p}-puppet)`}
          stroke="#ffedd5"
          strokeWidth="1.8"
        />
        {litFromLeft && (
          <rect
            x={SHADOW_OBJECT_X - 9.5}
            y={SHADOW_OBJECT_TOP_Y + 14}
            width="4"
            height={SHADOW_OBJECT_HEIGHT - 16}
            rx="2"
            fill="#fef08a"
            opacity="0.78"
          />
        )}
        {litFromRight && (
          <rect
            x={SHADOW_OBJECT_X + 5.5}
            y={SHADOW_OBJECT_TOP_Y + 14}
            width="4"
            height={SHADOW_OBJECT_HEIGHT - 16}
            rx="2"
            fill="#fef08a"
            opacity="0.78"
          />
        )}
        <circle
          cx={SHADOW_OBJECT_X}
          cy={SHADOW_OBJECT_TOP_Y + 8}
          r="9.5"
          fill={`url(#${p}-head)`}
          stroke="#fff7ed"
          strokeWidth="1.8"
        />
        <circle cx={SHADOW_OBJECT_X - 3} cy={SHADOW_OBJECT_TOP_Y + 4.5} r="2.2" fill="#ffffff" opacity="0.55" />
      </g>

      {/* 5 個手電筒支架位置（選中或點亮時掛載旋轉對準木偶之立體金屬手電筒） */}
      {ALL_LIGHT_POSITIONS.map((pos) => {
        const meta = LIGHT_POSITION_META[pos];
        const isSelected = selectedLight === pos;
        const isLit = revealedLight === pos;
        const aimAngle =
          (Math.atan2(SHADOW_OBJECT_TOP_Y + 18 - meta.coord.y, SHADOW_OBJECT_X - meta.coord.x) *
            180) /
          Math.PI;
        const labelY = meta.coord.y < 52 ? meta.coord.y + 27 : meta.coord.y - 23;

        return (
          <g
            key={pos}
            onClick={() => onSelectLight?.(pos)}
            className={onSelectLight ? 'cursor-pointer' : undefined}
          >
            {isLit && (
              <circle
                cx={meta.coord.x}
                cy={meta.coord.y}
                r="29"
                fill={`url(#${p}-glow-normal)`}
                className="atlas-glow-pulse"
              />
            )}
            {isSelected || isLit ? (
              <>
                <Flashlight3D
                  prefix={p}
                  x={meta.coord.x}
                  y={meta.coord.y}
                  angleDeg={aimAngle}
                  scale={0.78}
                  isLit={isLit}
                />
                <rect
                  x={meta.coord.x - 19}
                  y={labelY - 10}
                  width="38"
                  height="16"
                  rx="8"
                  fill={isLit ? '#facc15' : '#f59e0b'}
                  stroke="#fef9c3"
                  strokeWidth="1.2"
                />
                <text
                  x={meta.coord.x}
                  y={labelY + 1.5}
                  fill="#0f172a"
                  fontSize="10.5"
                  fontWeight="900"
                  textAnchor="middle"
                >
                  {meta.shortLabel}
                </text>
              </>
            ) : (
              <>
                <circle
                  cx={meta.coord.x}
                  cy={meta.coord.y}
                  r="17"
                  fill="#1e293b"
                  stroke="#64748b"
                  strokeWidth="2"
                />
                <circle
                  cx={meta.coord.x}
                  cy={meta.coord.y}
                  r="13"
                  fill="#0f172a"
                  stroke="#475569"
                  strokeWidth="1"
                />
                <text
                  x={meta.coord.x}
                  y={meta.coord.y + 4}
                  fill="#cbd5e1"
                  fontSize="11"
                  fontWeight="900"
                  textAnchor="middle"
                >
                  {meta.shortLabel}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
};

// ==================== 2. 距離與影子大小實驗桌 SVG ====================

export interface DistanceShadowBenchSvgProps {
  selectedDistance: ObjectDistance;
  targetSize: 'large' | 'small';
  /** 僅於驗證後繪製發散光線與布幕影子 */
  revealedDistance: ObjectDistance | null;
  onSelectDistance?: (dist: ObjectDistance) => void;
}

export const DistanceShadowBenchSvg: React.FC<DistanceShadowBenchSvgProps> = ({
  selectedDistance,
  targetSize,
  revealedDistance,
  onSelectDistance,
}) => {
  const p = useSvgPrefix('sci3-dist');
  const activeObjX = OBJECT_DISTANCE_META[selectedDistance].objectX;
  const revealed = revealedDistance ? computeDistanceShadow(revealedDistance) : null;
  const targetHalfH = targetSize === 'large' ? 76 : 26;

  return (
    <svg
      viewBox="0 0 560 240"
      className="block w-full max-w-[580px] xl:max-w-[650px] aspect-[560/240] mx-auto rounded-2xl bg-slate-950 border-2 border-teal-500/45 shadow-inner"
      role="img"
      aria-label="物體遠近與影子大小實驗桌"
    >
      <ScienceCircuitDefs prefix={p} />
      <defs>
        <linearGradient id={`${p}-screen`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id={`${p}-standee`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fdba74" />
          <stop offset="50%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#9a3412" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="560" height="240" fill={`url(#${p}-darkroom)`} />

      {/* 刻度滑軌底座 */}
      <rect x="34" y="196" width="476" height="20" rx="7" fill={`url(#${p}-bench-top)`} stroke="#64748b" strokeWidth="1.2" />
      <line x1="90" y1="206" x2="462" y2="206" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
      {[120, 160, 200, 240, 280, 320, 360, 400, 440].map((tx) => (
        <line key={tx} x1={tx} y1="197" x2={tx} y2="201" stroke="#cbd5e1" strokeOpacity="0.55" strokeWidth="1.2" />
      ))}

      {/* 左側固定金屬手電筒與腳架 */}
      <g>
        <line x1="48" y1="140" x2="48" y2="196" stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" />
        <rect x="34" y="191" width="28" height="7" rx="3" fill="#475569" stroke="#cbd5e1" strokeWidth="1" />
        {revealed && (
          <circle cx="72" cy="126" r="26" fill={`url(#${p}-glow-normal)`} opacity="0.65" />
        )}
        <Flashlight3D prefix={p} x={52} y={126} angleDeg={0} scale={1.12} isLit={Boolean(revealed)} />
        <text x="52" y="170" fill="#fde047" fontSize="11.5" fontWeight="900" textAnchor="middle">
          固定手電筒
        </text>
      </g>

      {/* 右側立式白色投影布幕 */}
      <g filter={`url(#${p}-drop-shadow)`}>
        <rect x="472" y="18" width="28" height="8" rx="3" fill="#475569" stroke="#cbd5e1" strokeWidth="1.2" />
        <rect x="478" y="25" width="16" height="190" rx="3" fill={`url(#${p}-screen)`} stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="472" y="212" width="28" height="8" rx="3" fill="#475569" stroke="#cbd5e1" strokeWidth="1.2" />
      </g>
      <text x="528" y="130" fill="#e2e8f0" fontSize="12" fontWeight="900" textAnchor="middle">
        投影幕
      </text>

      {/* 目標大小虛線參考框 */}
      <rect
        x="472"
        y={126 - targetHalfH}
        width="28"
        height={targetHalfH * 2}
        rx="5"
        fill="#14b8a6"
        fillOpacity="0.22"
        stroke="#5eead4"
        strokeWidth="2.2"
        strokeDasharray="5 4"
      />
      <rect x="334" y="16" width="128" height="24" rx="12" fill="#0f172a" fillOpacity="0.82" stroke="#2dd4bf" strokeWidth="1.4" />
      <text x="398" y="32" fill="#5eead4" fontSize="12" fontWeight="900" textAnchor="middle">
        目標：{targetSize === 'large' ? '超大影子' : '迷你影子'}
      </text>

      {/* 驗證後才繪製點光源直線發散光錐與實際投影 */}
      {revealed && (
        <g data-testid="revealed-distance-rays">
          <polygon
            points={`${revealed.flashlightCoord.x},${revealed.flashlightCoord.y} ${revealed.topRay[2].x},${revealed.topRay[2].y} ${revealed.bottomRay[2].x},${revealed.bottomRay[2].y}`}
            fill={`url(#${p}-beam-cone)`}
          />
          <line
            x1={revealed.topRay[0].x}
            y1={revealed.topRay[0].y}
            x2={revealed.topRay[2].x}
            y2={revealed.topRay[2].y}
            stroke="#fef08a"
            strokeWidth="5.5"
            strokeOpacity="0.26"
          />
          <line
            x1={revealed.topRay[0].x}
            y1={revealed.topRay[0].y}
            x2={revealed.topRay[2].x}
            y2={revealed.topRay[2].y}
            stroke="#fde047"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            className="atlas-beam-flow"
          />
          <line
            x1={revealed.bottomRay[0].x}
            y1={revealed.bottomRay[0].y}
            x2={revealed.bottomRay[2].x}
            y2={revealed.bottomRay[2].y}
            stroke="#fef08a"
            strokeWidth="5.5"
            strokeOpacity="0.26"
          />
          <line
            x1={revealed.bottomRay[0].x}
            y1={revealed.bottomRay[0].y}
            x2={revealed.bottomRay[2].x}
            y2={revealed.bottomRay[2].y}
            stroke="#fde047"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            className="atlas-beam-flow"
          />
          <rect
            x="479"
            y={126 - revealed.shadowHalfHeightPx}
            width="14"
            height={revealed.shadowHeightPx}
            rx="4"
            fill="#020617"
            stroke="#fbbf24"
            strokeWidth="2"
          />
        </g>
      )}

      {/* 三個可點擊軌道站點 */}
      {(['near', 'medium', 'far'] as ObjectDistance[]).map((dist) => {
        const meta = OBJECT_DISTANCE_META[dist];
        const active = selectedDistance === dist;
        return (
          <g
            key={dist}
            onClick={() => onSelectDistance?.(dist)}
            className={onSelectDistance ? 'cursor-pointer' : undefined}
          >
            {active && <circle cx={meta.objectX} cy="206" r="15" fill="#2dd4bf" fillOpacity="0.28" />}
            <circle
              cx={meta.objectX}
              cy="206"
              r="10.5"
              fill={active ? '#14b8a6' : '#475569'}
              stroke={active ? '#ccfbf1' : '#cbd5e1'}
              strokeWidth="2"
            />
            <text
              x={meta.objectX}
              y="233"
              fill={active ? '#5eead4' : '#cbd5e1'}
              fontSize="12"
              fontWeight="900"
              textAnchor="middle"
            >
              {meta.label}
            </text>
          </g>
        );
      })}

      {/* 立體紙偶滑座立牌 */}
      <g filter={`url(#${p}-drop-shadow)`}>
        <rect x={activeObjX - 15} y="191" width="30" height="7" rx="3" fill="#0d9488" stroke="#ccfbf1" strokeWidth="1.2" />
        <line x1={activeObjX} y1="144" x2={activeObjX} y2="192" stroke="#e2e8f0" strokeWidth="4.2" strokeLinecap="round" />
        <rect
          x={activeObjX - 10}
          y="108"
          width="20"
          height="36"
          rx="5"
          fill={`url(#${p}-standee)`}
          stroke="#fff7ed"
          strokeWidth="1.8"
        />
        {revealed && (
          <rect x={activeObjX - 8.5} y="110" width="4" height="32" rx="2" fill="#fef08a" opacity="0.82" />
        )}
      </g>
    </svg>
  );
};

// ==================== 3. 5×5 精靈神殿鏡面迷宮盤 ====================

export interface TempleGridBoardProps {
  maze: TempleMazeSpec;
  mirrorAngles: Record<string, MirrorAngle>;
  beamResult: BeamTraceResult | null;
  locked?: boolean;
  onToggleMirror: (mirrorId: string) => void;
}

const EMITTER_ARROW_ROT: Record<BeamDir, number> = {
  R: 0,
  D: 90,
  L: 180,
  U: 270,
};

export const TempleGridBoard: React.FC<TempleGridBoardProps> = ({
  maze,
  mirrorAngles,
  beamResult,
  locked = false,
  onToggleMirror,
}) => {
  const p = useSvgPrefix('sci3-temple');
  const size = maze.gridSize;
  const cellPx = 62;
  const boardPx = size * cellPx;

  const wallSet = new Set(maze.walls.map((w) => `${w.row},${w.col}`));
  const mirrorMap = new Map(maze.mirrors.map((m) => [`${m.row},${m.col}`, m]));

  const beamPointsStr = beamResult
    ? beamResult.path
        .map((pt) => `${(pt.col + 0.5) * cellPx},${(pt.row + 0.5) * cellPx}`)
        .join(' ')
    : '';

  const lastPt = beamResult ? beamResult.path[beamResult.path.length - 1] : null;
  const hitCrystal = Boolean(beamResult?.hitCrystal);

  return (
    <div
      data-testid="temple-grid-board"
      className="relative rounded-2xl bg-gradient-to-br from-slate-900 via-[#0d1f36] to-teal-950 p-2.5 border-4 border-teal-400/80 shadow-[0_8px_24px_rgba(15,23,42,0.45)] select-none"
      style={{ width: boardPx + 28, height: boardPx + 28 }}
    >
      {/* 5×5 神殿浮雕石板格網 */}
      <div
        className="grid gap-1 relative z-10"
        style={{
          gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
          width: boardPx,
          height: boardPx,
        }}
      >
        {Array.from({ length: size * size }).map((_, idx) => {
          const row = Math.floor(idx / size);
          const col = idx % size;
          const key = `${row},${col}`;
          const isEmitter = row === maze.emitter.row && col === maze.emitter.col;
          const isCrystal = row === maze.crystal.row && col === maze.crystal.col;
          const isWall = wallSet.has(key);
          const mirror = mirrorMap.get(key);

          if (mirror) {
            const angle = mirrorAngles[mirror.id] ?? mirror.initialAngle;
            const rot = angle === '/' ? -45 : 45;
            return (
              <button
                key={key}
                id={`btn-mirror-${mirror.id}`}
                data-testid={`mirror-cell-${mirror.id}`}
                data-angle={angle}
                type="button"
                disabled={locked}
                onClick={() => onToggleMirror(mirror.id)}
                aria-label={`平面鏡 ${mirror.id}，目前角度 ${angle === '/' ? '45 度斜鏡' : '135 度斜鏡'}，點擊切換`}
                className="touch-target w-full h-full rounded-xl bg-gradient-to-br from-teal-900/90 to-slate-900 hover:from-teal-800 hover:to-teal-950 border-2 border-teal-300/90 shadow-inner flex items-center justify-center relative cursor-pointer transition-colors"
              >
                <svg viewBox="0 0 48 48" className="w-11 h-11" aria-hidden="true">
                  <defs>
                    <linearGradient id={`${p}-mg-${mirror.id}`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="40%" stopColor="#99f6e4" />
                      <stop offset="78%" stopColor="#2dd4bf" />
                      <stop offset="100%" stopColor="#0f766e" />
                    </linearGradient>
                  </defs>
                  <circle cx="24" cy="24" r="19" fill="none" stroke="#2dd4bf" strokeOpacity="0.22" strokeDasharray="3 3" />
                  <g transform={`translate(24, 24) rotate(${rot})`}>
                    {/* 黃銅金屬背板 */}
                    <rect x="-20" y="0" width="40" height="5.5" rx="2.7" fill="#92400e" stroke="#f59e0b" strokeWidth="0.9" />
                    {/* 拋光玻璃反光鏡面 */}
                    <rect x="-20" y="-4.5" width="40" height="5.2" rx="2.5" fill={`url(#${p}-mg-${mirror.id})`} stroke="#f0fdfa" strokeWidth="1" />
                    <line x1="-13" y1="-2.2" x2="-3" y2="-2.2" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
                    <line x1="4" y1="-2.2" x2="11" y2="-2.2" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
                  </g>
                </svg>
                <span className="absolute bottom-0.5 right-1 text-[10px] font-black text-teal-200 leading-none">
                  {angle === '/' ? '／' : '＼'}
                </span>
              </button>
            );
          }

          if (isEmitter) {
            return (
              <div
                key={key}
                data-testid="temple-emitter"
                className="w-full h-full rounded-xl bg-gradient-to-br from-amber-500/30 to-slate-900 border-2 border-amber-400 shadow-inner flex items-center justify-center"
              >
                <svg viewBox="0 0 56 56" className="w-11 h-11" aria-hidden="true">
                  <ScienceCircuitDefs prefix={`${p}-em`} />
                  <Flashlight3D
                    prefix={`${p}-em`}
                    x={27}
                    y={28}
                    angleDeg={EMITTER_ARROW_ROT[maze.emitter.dir]}
                    scale={0.96}
                    isLit={Boolean(beamResult)}
                  />
                </svg>
              </div>
            );
          }

          if (isCrystal) {
            return (
              <div
                key={key}
                data-testid="temple-crystal"
                data-lit={hitCrystal ? 'true' : 'false'}
                className={`w-full h-full rounded-xl border-2 flex items-center justify-center transition-all ${
                  hitCrystal
                    ? 'bg-amber-300/30 border-yellow-200 shadow-[0_0_20px_rgba(253,224,71,0.82)]'
                    : 'bg-gradient-to-br from-sky-900/90 to-slate-950 border-sky-400/80'
                }`}
              >
                <svg viewBox="0 0 52 52" className="w-11 h-11" aria-hidden="true">
                  <defs>
                    <linearGradient id={`${p}-crys-l`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={hitCrystal ? '#ffffff' : '#e0f2fe'} />
                      <stop offset="55%" stopColor={hitCrystal ? '#fde047' : '#38bdf8'} />
                      <stop offset="100%" stopColor={hitCrystal ? '#f59e0b' : '#0369a1'} />
                    </linearGradient>
                    <linearGradient id={`${p}-crys-r`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={hitCrystal ? '#fef9c3' : '#7dd3fc'} />
                      <stop offset="100%" stopColor={hitCrystal ? '#d97706' : '#075985'} />
                    </linearGradient>
                  </defs>
                  {hitCrystal && (
                    <g className="sci-crystal-halo">
                      <circle cx="26" cy="26" r="22" fill="#fde047" fillOpacity="0.34" />
                      <circle cx="26" cy="26" r="18" fill="none" stroke="#fef9c3" strokeWidth="1.6" strokeDasharray="4 4" />
                    </g>
                  )}
                  <polygon points="26,5 12,26 26,47" fill={`url(#${p}-crys-l)`} stroke="#f0f9ff" strokeWidth="1.5" strokeLinejoin="round" />
                  <polygon points="26,5 40,26 26,47" fill={`url(#${p}-crys-r)`} stroke="#f0f9ff" strokeWidth="1.5" strokeLinejoin="round" />
                  <polygon points="26,13 18,26 26,39 34,26" fill={hitCrystal ? '#ffffff' : '#bae6fd'} fillOpacity="0.72" />
                  <polygon points="26,14 21,23 26,22" fill="#ffffff" opacity="0.92" />
                </svg>
              </div>
            );
          }

          if (isWall) {
            return (
              <div
                key={key}
                data-testid={`temple-wall-${row}-${col}`}
                className="w-full h-full rounded-xl bg-gradient-to-br from-slate-600 to-slate-800 border-2 border-slate-500 shadow-inner flex items-center justify-center"
              >
                <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
                  <rect x="4" y="6" width="40" height="15" rx="2.5" fill="#64748b" stroke="#334155" strokeWidth="1.8" />
                  <line x1="7" y1="9" x2="41" y2="9" stroke="#cbd5e1" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
                  <rect x="4" y="25" width="18" height="16" rx="2.5" fill="#475569" stroke="#1e293b" strokeWidth="1.8" />
                  <line x1="7" y1="28" x2="19" y2="28" stroke="#94a3b8" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
                  <rect x="26" y="25" width="18" height="16" rx="2.5" fill="#64748b" stroke="#1e293b" strokeWidth="1.8" />
                  <line x1="29" y1="28" x2="41" y2="28" stroke="#cbd5e1" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
                  {/* 神殿青苔細飾 */}
                  <circle cx="11" cy="7" r="2.2" fill="#0d9488" opacity="0.7" />
                  <circle cx="15" cy="6.5" r="1.6" fill="#14b8a6" opacity="0.65" />
                </svg>
              </div>
            );
          }

          return (
            <div
              key={key}
              className="w-full h-full rounded-xl bg-gradient-to-br from-slate-800/90 to-slate-900/95 border border-slate-700/80 shadow-[inset_0_1px_0_rgba(148,163,184,0.14)]"
            />
          );
        })}
      </div>

      {/* 雙層發光光束疊層（僅按「發射光束！」後出現，絕不預先偷跑） */}
      {beamResult && (
        <svg
          data-testid="temple-beam-overlay"
          viewBox={`0 0 ${boardPx} ${boardPx}`}
          className="absolute top-2.5 left-2.5 pointer-events-none z-20"
          style={{ width: boardPx, height: boardPx }}
          aria-hidden="true"
        >
          <defs>
            <filter id={`${p}-bglow`} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <polyline
            points={beamPointsStr}
            fill="none"
            stroke={hitCrystal ? '#fef08a' : '#fb923c'}
            strokeWidth="11"
            strokeOpacity="0.34"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#${p}-bglow)`}
          />
          <polyline
            points={beamPointsStr}
            fill="none"
            stroke={hitCrystal ? '#fde047' : '#f97316'}
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={beamPointsStr}
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
            strokeOpacity="0.88"
            strokeDasharray="8 8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="atlas-beam-flow"
          />
          {lastPt && !hitCrystal && (
            <g>
              <circle
                cx={(lastPt.col + 0.5) * cellPx}
                cy={(lastPt.row + 0.5) * cellPx}
                r="13"
                fill="#fb923c"
                fillOpacity="0.32"
              />
              <circle
                cx={(lastPt.col + 0.5) * cellPx}
                cy={(lastPt.row + 0.5) * cellPx}
                r="7.5"
                fill="#fb923c"
                stroke="#fef08a"
                strokeWidth="2.2"
              />
            </g>
          )}
          {lastPt && hitCrystal && (
            <circle
              cx={(lastPt.col + 0.5) * cellPx}
              cy={(lastPt.row + 0.5) * cellPx}
              r="18"
              fill="none"
              stroke="#fef9c3"
              strokeWidth="2.6"
              className="sci-crystal-halo"
            />
          )}
        </svg>
      )}
    </div>
  );
};

// ==================== 4. 太陽能 F1 賽車與充電賽道 SVG ====================

export interface SolarRacerTrackSvgProps {
  sunDir: SunDirection;
  panelTilt: SolarPanelTilt;
  shadeRemoved: boolean;
  shadeLabel: string;
  raceStatus: 'idle' | 'stalled' | 'finished';
  onRemoveShade: () => void;
}

export const SolarRacerTrackSvg: React.FC<SolarRacerTrackSvgProps> = ({
  sunDir,
  panelTilt,
  shadeRemoved,
  shadeLabel,
  raceStatus,
  onRemoveShade,
}) => {
  const p = useSvgPrefix('sci3-solar');
  const sunX = sunDir === 'left' ? 105 : sunDir === 'top' ? 280 : 455;
  const sunY = sunDir === 'top' ? 42 : 54;
  const carTranslateX = raceStatus === 'finished' ? 210 : raceStatus === 'stalled' ? 75 : 0;
  const panelRot = panelTilt === 'left' ? -24 : panelTilt === 'right' ? 24 : 0;

  // 防劇透：待機態動能條保持 0 格，僅發車驗證後顯示 stalled (1 格) 或 finished (5 格)
  const energyBars = raceStatus === 'finished' ? 5 : raceStatus === 'stalled' ? 1 : 0;
  const hudX = sunDir === 'right' ? 14 : 416;

  return (
    <svg
      viewBox="0 0 560 220"
      className="block w-full max-w-[585px] xl:max-w-[680px] aspect-[560/220] mx-auto rounded-2xl border-2 border-teal-400/70 shadow-inner"
      role="img"
      aria-label="太陽能賽車充電賽道"
    >
      <ScienceCircuitDefs prefix={p} />
      <defs>
        <linearGradient id={`${p}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="56%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#d1fae5" />
        </linearGradient>
        <linearGradient id={`${p}-road`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id={`${p}-chassis`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="52%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#115e59" />
        </linearGradient>
        <linearGradient id={`${p}-sunbeam`} x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* 漸層晴空與遠景丘陵 */}
      <rect x="0" y="0" width="560" height="220" fill={`url(#${p}-sky)`} />
      <path d="M 0 156 Q 115 112 245 148 T 560 136 V 168 H 0 Z" fill="#6ee7b7" fillOpacity="0.48" />
      <path d="M 0 164 Q 160 134 320 158 T 560 150 V 168 H 0 Z" fill="#34d399" fillOpacity="0.52" />

      {/* 柔和太陽光束帶與立體太陽 */}
      <polygon
        points={`${sunX - 18},${sunY + 12} ${sunX + 18},${sunY + 12} ${238 + carTranslateX * 0.4},154 ${140 + carTranslateX * 0.4},154`}
        fill={`url(#${p}-sunbeam)`}
      />
      <SunOrb3D prefix={p} cx={sunX} cy={sunY} radius={20} />
      <line
        x1={sunX}
        y1={sunY + 24}
        x2={188 + carTranslateX * 0.2}
        y2={132}
        stroke="#f59e0b"
        strokeWidth="2.6"
        strokeDasharray="6 5"
        opacity="0.72"
        className="atlas-beam-flow"
      />

      {/* 左／右上角太陽能動能條 HUD（避開太陽位置，待機態不劇透） */}
      <g transform={`translate(${hudX}, 12)`} data-testid="solar-energy-bar" data-level={energyBars}>
        <rect x="0" y="0" width="130" height="36" rx="10" fill="#0f172a" fillOpacity="0.86" stroke="#38bdf8" strokeWidth="1.4" />
        <text x="10" y="14" fill="#e2e8f0" fontSize="9.5" fontWeight="900">
          動能條：
          {raceStatus === 'idle' ? '發車後顯示' : raceStatus === 'finished' ? '滿電衝刺！' : '電力不足'}
        </text>
        {[0, 1, 2, 3, 4].map((idx) => {
          const active = idx < energyBars;
          const fill = !active
            ? '#334155'
            : raceStatus === 'finished'
              ? idx >= 3
                ? '#34d399'
                : '#facc15'
              : '#fb923c';
          return (
            <rect
              key={idx}
              x={10 + idx * 22.5}
              y="19.5"
              width="19"
              height="10.5"
              rx="3"
              fill={fill}
              stroke="#0f172a"
              strokeWidth="0.8"
            />
          );
        })}
      </g>

      {/* 賽道紅白路緣石、柏油與終點方格線 */}
      <rect x="0" y="159" width="560" height="6" fill="#f8fafc" />
      {Array.from({ length: 18 }).map((_, i) => (
        <rect key={i} x={i * 32} y="159" width="16" height="6" fill="#0f766e" opacity="0.82" />
      ))}
      <rect x="0" y="165" width="560" height="55" fill={`url(#${p}-road)`} />
      <line x1="0" y1="192" x2="486" y2="192" stroke="#f8fafc" strokeWidth="2.4" strokeDasharray="14 10" opacity="0.58" />
      <rect x="492" y="165" width="14" height="55" fill="#f8fafc" />
      <rect x="492" y="165" width="7" height="14" fill="#0f172a" />
      <rect x="499" y="179" width="7" height="14" fill="#0f172a" />
      <rect x="492" y="193" width="7" height="14" fill="#0f172a" />
      <rect x="499" y="207" width="7" height="13" fill="#0f172a" />
      <rect x="501" y="139" width="50" height="18" rx="9" fill="#0f172a" fillOpacity="0.85" />
      <text x="526" y="152" fill="#fef08a" fontSize="11" fontWeight="900" textAnchor="middle">
        終點線
      </text>

      {/* 流線太陽能 F1 賽車 */}
      <g
        style={{ transform: `translateX(${carTranslateX}px)`, transition: 'transform 500ms ease-out' }}
        filter={`url(#${p}-drop-shadow)`}
      >
        {/* 車底貼地陰影 */}
        <ellipse cx="189" cy="187" rx="84" ry="7" fill="#020617" fillOpacity="0.48" />
        {/* 衝刺尾流光帶（僅衝線成功態顯示） */}
        {raceStatus === 'finished' && (
          <g stroke="#5eead4" strokeWidth="3" strokeLinecap="round" opacity="0.78">
            <line x1="68" y1="154" x2="104" y2="154" />
            <line x1="56" y1="165" x2="98" y2="165" />
            <line x1="74" y1="174" x2="102" y2="174" />
          </g>
        )}
        {/* 高尾翼 */}
        <path d="M 106 138 H 125 L 122 152 H 110 Z" fill="#0f172a" stroke="#5eead4" strokeWidth="1.2" />
        <rect x="114" y="152" width="6" height="14" fill="#334155" />
        {/* 流線車體 */}
        <path
          d="M 110 172 L 118 154 Q 134 146 158 147 L 208 147 Q 232 148 256 160 L 270 166 Q 273 172 266 174 H 112 Z"
          fill={`url(#${p}-chassis)`}
          stroke="#0f172a"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* 白色賽車飾條 */}
        <path d="M 122 162 H 246 L 258 167 H 118 Z" fill="#ccfbf1" opacity="0.58" />
        {/* 前鼻翼 */}
        <rect x="256" y="168" width="20" height="6" rx="2.5" fill="#0f172a" stroke="#2dd4bf" strokeWidth="1" />
        {/* 流線座艙罩 */}
        <path d="M 188 148 Q 204 137 222 148 Z" fill="#1e293b" stroke="#99f6e4" strokeWidth="1.2" />
        {/* 車側迷你電能燈條 */}
        <rect
          x="154"
          y="156"
          width="42"
          height="5"
          rx="2.5"
          fill={raceStatus === 'finished' ? '#fde047' : raceStatus === 'stalled' ? '#fb923c' : '#134e4a'}
        />
        {/* 樞軸支架與車頂藍紫晶格太陽能板 */}
        <rect x="180" y="138" width="6" height="10" rx="2" fill="#e2e8f0" stroke="#334155" strokeWidth="1" />
        <g transform={`translate(183, 134) rotate(${panelRot})`}>
          <SolarPanel3D prefix={p} width={72} height={15} energized={raceStatus === 'finished'} />
        </g>
        {/* 前後金屬輪框賽車胎 */}
        {[144, 234].map((wx) => (
          <g key={wx}>
            <circle cx={wx} cy="175" r="14.5" fill="#0f172a" stroke="#475569" strokeWidth="1.8" />
            <circle cx={wx} cy="175" r="8" fill="#cbd5e1" stroke="#334155" strokeWidth="1.6" />
            <circle cx={wx} cy="175" r="3.2" fill="#0d9488" />
          </g>
        ))}

        {/* 驗證回饋膠囊 */}
        {raceStatus === 'stalled' && (
          <g transform="translate(186, 108)">
            <rect x="-74" y="-14" width="148" height="24" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
            <text x="0" y="2.5" fill="#92400e" fontSize="12.5" fontWeight="900" textAnchor="middle">
              電力不足停在半路！
            </text>
          </g>
        )}
        {raceStatus === 'finished' && (
          <g transform="translate(186, 108)">
            <rect x="-66" y="-14" width="132" height="24" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
            <text x="0" y="2.5" fill="#065f46" fontSize="12.5" fontWeight="900" textAnchor="middle">
              滿電衝線成功！
            </text>
          </g>
        )}
      </g>

      {/* 遮蔽陰影障礙（點擊移開） */}
      {!shadeRemoved && (
        <g
          data-testid="solar-shade-obstacle"
          onClick={onRemoveShade}
          className="cursor-pointer"
        >
          <polygon points="118,125 260,125 270,168 110,168" fill="#0f172a" fillOpacity="0.34" />
          <g filter={`url(#${p}-drop-shadow)`}>
            <rect
              x="104"
              y="92"
              width="170"
              height="34"
              rx="14"
              fill="#334155"
              stroke="#fef08a"
              strokeWidth="2.4"
            />
            <rect x="114" y="96" width="150" height="6" rx="3" fill="#94a3b8" opacity="0.28" />
          </g>
          <text x="189" y="114" fill="#fef08a" fontSize="12.5" fontWeight="900" textAnchor="middle">
            {shadeLabel}（點我移開）
          </text>
        </g>
      )}
    </svg>
  );
};

// ==================== 4b. 統一畫風 7 種能源實物插畫（關卡 4 & 5c） ====================

export interface EnergySourceSvgProps {
  /** 支援 en-solar / en-wind / en-hydro / en-geo / en-coal / en-oil / en-gas 與 solar / wind / hydro / coal */
  energyId: string;
  className?: string;
}

/**
 * 統一對齊 ScienceLightEnergySvg 畫風的能源微景插畫；
 * 外框一律採中性淡藍灰底，避免在分類關卡作答前以顏色洩漏「再生／非再生」答案。
 */
export const EnergySourceSvg: React.FC<EnergySourceSvgProps> = ({
  energyId,
  className = 'w-12 h-10 shrink-0',
}) => {
  const p = useSvgPrefix('sci3-en');
  const key = energyId.replace(/^en-/, '');

  return (
    <svg
      viewBox="0 0 64 52"
      data-testid={`energy-icon-${energyId}`}
      className={`${className} rounded-xl border border-slate-300 bg-slate-100`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${p}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#f8fafc" />
        </linearGradient>
        <linearGradient id={`${p}-panel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#312e81" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id={`${p}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <radialGradient id={`${p}-tank`} cx="35%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="64" height="52" rx="9" fill={`url(#${p}-sky)`} />

      {key === 'solar' && (
        <g>
          <circle cx="15" cy="13" r="7" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.5" />
          <rect x="18" y="28" width="32" height="19" rx="2" fill="#ffffff" stroke="#0f766e" strokeWidth="1.6" />
          <rect x="23" y="34" width="9" height="8" rx="1.2" fill="#fef08a" stroke="#0f766e" strokeWidth="1" />
          <rect x="37" y="34" width="8" height="13" rx="1.2" fill="#b45309" />
          <polygon points="13,29 34,13 55,29" fill="#0f766e" />
          <polygon points="20,27 34,16 48,27" fill={`url(#${p}-panel)`} stroke="#bae6fd" strokeWidth="1.3" />
          <line x1="34" y1="16" x2="34" y2="27" stroke="#93c5fd" strokeWidth="1" />
          <line x1="25" y1="23" x2="43" y2="23" stroke="#93c5fd" strokeWidth="1" />
        </g>
      )}

      {key === 'wind' && (
        <g>
          <path d="M 4 46 Q 32 38 60 46 V 52 H 4 Z" fill="#10b981" fillOpacity="0.65" />
          <polygon points="29,46 31.2,21 32.8,21 35,46" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
          <g fill="#ffffff" stroke="#047857" strokeWidth="1.2" strokeLinejoin="round">
            <path d="M 32 21 L 20 8 Q 24 5 32 18 Z" />
            <path d="M 32 21 L 50 18 Q 50 23 35 23 Z" />
            <path d="M 32 21 L 25 38 Q 21 36 30 23 Z" />
          </g>
          <circle cx="32" cy="21" r="3" fill="#0f766e" />
        </g>
      )}

      {key === 'hydro' && (
        <g>
          <path d="M 4 19 Q 18 15 30 20 V 30 H 4 Z" fill="#0284c7" />
          <polygon points="10,18 54,18 58,44 6,44" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
          <polygon points="17,24 27,24 29,43 15,43" fill={`url(#${p}-water)`} />
          <polygon points="35,24 45,24 47,43 33,43" fill={`url(#${p}-water)`} />
          <path d="M 2 43 Q 18 38 32 43 Q 46 38 62 43 V 52 H 2 Z" fill="#38bdf8" />
        </g>
      )}

      {key === 'geo' && (
        <g>
          <rect x="0" y="34" width="64" height="18" fill="#78350f" />
          <path d="M 6 48 Q 32 39 58 48" stroke="#f97316" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <rect x="20" y="21" width="24" height="15" rx="2" fill="#e2e8f0" stroke="#475569" strokeWidth="1.4" />
          <polygon points="24,21 27,13 31,13 33,21" fill="#94a3b8" stroke="#475569" strokeWidth="1" />
          <g fill="#ffffff" stroke="#94a3b8" strokeWidth="0.9">
            <circle cx="29" cy="9" r="3.5" />
            <circle cx="35" cy="7.5" r="4" />
            <circle cx="41" cy="9.5" r="3" />
          </g>
          <path d="M 32 44 V 31" stroke="#fb923c" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {key === 'coal' && (
        <g>
          <line x1="6" y1="45" x2="58" y2="45" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="14,26 22,14 31,18 40,12 49,20 52,26" fill="#1e293b" stroke="#0f172a" strokeWidth="1.4" />
          <polygon points="11,25 53,25 47,40 17,40" fill="#475569" stroke="#1e293b" strokeWidth="1.6" />
          <line x1="17" y1="32" x2="47" y2="32" stroke="#94a3b8" strokeWidth="1.3" />
          <circle cx="23" cy="43" r="4.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.4" />
          <circle cx="41" cy="43" r="4.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.4" />
        </g>
      )}

      {key === 'oil' && (
        <g>
          <rect x="0" y="42" width="64" height="10" fill="#57534e" />
          <g stroke="#1e293b" strokeLinecap="round">
            <line x1="22" y1="42" x2="32" y2="19" strokeWidth="2.6" />
            <line x1="42" y1="42" x2="32" y2="19" strokeWidth="2.6" />
            <line x1="26" y1="32" x2="38" y2="32" strokeWidth="1.8" />
            <line x1="14" y1="14" x2="50" y2="24" stroke="#d97706" strokeWidth="4" />
            <line x1="15" y1="22" x2="15" y2="42" stroke="#334155" strokeWidth="2" />
          </g>
          <path d="M 14 7 Q 8 15 16 23 Z" fill="#1e293b" />
          <rect x="46" y="29" width="12" height="14" rx="2" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
          <line x1="46" y1="36" x2="58" y2="36" stroke="#f59e0b" strokeWidth="2" />
        </g>
      )}

      {key === 'gas' && (
        <g>
          <rect x="0" y="42" width="64" height="10" fill="#64748b" />
          <line x1="20" y1="32" x2="17" y2="43" stroke="#334155" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="32" y1="36" x2="32" y2="43" stroke="#334155" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="44" y1="32" x2="47" y2="43" stroke="#334155" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="32" cy="24" r="15.5" fill={`url(#${p}-tank)`} stroke="#475569" strokeWidth="1.6" />
          <line x1="17" y1="24" x2="47" y2="24" stroke="#ea580c" strokeWidth="3.2" />
          <path d="M 24 14 A 11 11 0 0 1 32 11" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
        </g>
      )}

      {key === 'diesel' && (
        <g>
          <rect x="0" y="42" width="64" height="10" fill="#57534e" />
          <rect x="16" y="13" width="24" height="29" rx="4" fill="#b45309" stroke="#78350f" strokeWidth="1.6" />
          <rect x="21" y="8" width="10" height="5" rx="1.5" fill="#475569" />
          <path d="M 40 19 H 47 V 34 A 3 3 0 0 0 53 34 V 15 L 48 11" fill="none" stroke="#334155" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="20" y="21" width="16" height="11" rx="2" fill="#fef3c7" stroke="#92400e" strokeWidth="1.1" />
          <path d="M 28 23 Q 31.5 27.5 28 30 Q 24.5 27.5 28 23 Z" fill="#d97706" />
        </g>
      )}
    </svg>
  );
};

// ==================== 5. 暗箱單鏡逆向推理 SVG（關卡 5b） ====================

export interface MysteryBoxSvgProps {
  entryPort: BoxPort;
  exitPort: BoxPort;
  revealedMirror: MirrorAngle | null;
  actualExitPort?: BoxPort | null;
}

const PORT_OUTER: Record<BoxPort, { x: number; y: number }> = {
  left: { x: 24, y: 110 },
  right: { x: 276, y: 110 },
  top: { x: 150, y: 18 },
  bottom: { x: 150, y: 202 },
};

const PORT_EDGE: Record<BoxPort, { x: number; y: number }> = {
  left: { x: 86, y: 110 },
  right: { x: 214, y: 110 },
  top: { x: 150, y: 54 },
  bottom: { x: 150, y: 166 },
};

export const MysteryBoxSvg: React.FC<MysteryBoxSvgProps> = ({
  entryPort,
  exitPort,
  revealedMirror,
  actualExitPort,
}) => {
  const p = useSvgPrefix('sci3-mbox');
  const inOuter = PORT_OUTER[entryPort];
  const inEdge = PORT_EDGE[entryPort];
  const outEdge = PORT_EDGE[exitPort];
  const outOuter = PORT_OUTER[exitPort];
  const center = { x: 150, y: 110 };

  const actualOutOuter = actualExitPort ? PORT_OUTER[actualExitPort] : outOuter;
  const matched = actualExitPort === exitPort;

  return (
    <svg
      viewBox="0 0 300 220"
      className="w-full max-w-[320px] h-[200px] rounded-2xl bg-slate-950 border-2 border-teal-500/50 shadow-inner"
      role="img"
      aria-label="神秘暗箱光束推理圖"
    >
      <ScienceCircuitDefs prefix={p} />
      <defs>
        <linearGradient id={`${p}-box-shut`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <linearGradient id={`${p}-box-open`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f2942" />
          <stop offset="100%" stopColor="#132a3e" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="300" height="220" fill={`url(#${p}-darkroom)`} />

      {/* 入射外部雙層發光光束 */}
      <line x1={inOuter.x} y1={inOuter.y} x2={inEdge.x} y2={inEdge.y} stroke="#fef08a" strokeWidth="9" strokeOpacity="0.28" strokeLinecap="round" />
      <line x1={inOuter.x} y1={inOuter.y} x2={inEdge.x} y2={inEdge.y} stroke="#fde047" strokeWidth="4.6" strokeLinecap="round" />
      <line x1={inOuter.x} y1={inOuter.y} x2={inEdge.x} y2={inEdge.y} stroke="#ffffff" strokeWidth="1.6" strokeDasharray="5 5" className="atlas-beam-flow" />
      <circle cx={inOuter.x} cy={inOuter.y} r="7.5" fill="#f59e0b" stroke="#fef9c3" strokeWidth="2" />
      <text
        x={entryPort === 'left' ? 40 : entryPort === 'right' ? 260 : 180}
        y={entryPort === 'top' ? 30 : entryPort === 'bottom' ? 204 : 95}
        fill="#fde047"
        fontSize="12"
        fontWeight="900"
        textAnchor="middle"
      >
        射入
      </text>

      {/* 目標出射外部雙層發光光束 */}
      <line x1={outEdge.x} y1={outEdge.y} x2={outOuter.x} y2={outOuter.y} stroke="#7dd3fc" strokeWidth="9" strokeOpacity="0.26" strokeLinecap="round" />
      <line x1={outEdge.x} y1={outEdge.y} x2={outOuter.x} y2={outOuter.y} stroke="#38bdf8" strokeWidth="4.6" strokeLinecap="round" />
      <circle cx={outOuter.x} cy={outOuter.y} r="7.5" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="2" />
      <text
        x={exitPort === 'left' ? 40 : exitPort === 'right' ? 260 : 180}
        y={exitPort === 'top' ? 30 : exitPort === 'bottom' ? 204 : 133}
        fill="#7dd3fc"
        fontSize="12"
        fontWeight="900"
        textAnchor="middle"
      >
        射出
      </text>

      {/* 鉚釘金屬暗箱本體 */}
      <rect
        x="86"
        y="54"
        width="128"
        height="112"
        rx="14"
        fill={revealedMirror ? `url(#${p}-box-open)` : `url(#${p}-box-shut)`}
        stroke={revealedMirror ? '#2dd4bf' : '#94a3b8'}
        strokeWidth="3"
        filter={`url(#${p}-drop-shadow)`}
      />
      {/* 四角鉚釘 */}
      {[
        [96, 64],
        [204, 64],
        [96, 156],
        [204, 156],
      ].map(([rx, ry]) => (
        <circle key={`${rx}-${ry}`} cx={rx} cy={ry} r="2.8" fill="#64748b" stroke="#cbd5e1" strokeWidth="0.8" />
      ))}
      {/* 光束入口金屬孔環 */}
      <circle cx={inEdge.x} cy={inEdge.y} r="5" fill="#0f172a" stroke="#fde047" strokeWidth="1.6" />
      <circle cx={outEdge.x} cy={outEdge.y} r="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />

      {!revealedMirror ? (
        <g data-testid="mystery-box-cover">
          <circle cx="150" cy="103" r="27" fill="#f59e0b" fillOpacity="0.14" stroke="#fbbf24" strokeOpacity="0.45" strokeDasharray="4 4" />
          <text x="150" y="118" fill="#fbbf24" fontSize="40" fontWeight="900" textAnchor="middle">
            ？
          </text>
          <text x="150" y="148" fill="#cbd5e1" fontSize="11.5" fontWeight="900" textAnchor="middle">
            隱藏平面鏡
          </text>
        </g>
      ) : (
        <g data-testid="mystery-box-revealed">
          <line x1="150" y1="62" x2="150" y2="158" stroke="#38bdf8" strokeOpacity="0.16" strokeDasharray="3 4" />
          <line x1="94" y1="110" x2="206" y2="110" stroke="#38bdf8" strokeOpacity="0.16" strokeDasharray="3 4" />
          <polyline
            points={`${inEdge.x},${inEdge.y} ${center.x},${center.y} ${actualOutOuter.x},${actualOutOuter.y}`}
            fill="none"
            stroke={matched ? '#fef08a' : '#fb923c'}
            strokeWidth="9"
            strokeOpacity="0.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={`${inEdge.x},${inEdge.y} ${center.x},${center.y} ${actualOutOuter.x},${actualOutOuter.y}`}
            fill="none"
            stroke={matched ? '#fde047' : '#f97316'}
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform={`translate(150, 110) rotate(${revealedMirror === '/' ? -45 : 45})`}>
            <rect x="-36" y="0" width="72" height="6" rx="3" fill="#92400e" />
            <rect x="-36" y="-5" width="72" height="5.5" rx="2.7" fill="#99f6e4" stroke="#ffffff" strokeWidth="1" />
          </g>
        </g>
      )}
    </svg>
  );
};

// ==================== 6. 低碳小鎮碳排儀表 SVG（關卡 4） ====================

export interface LowCarbonTownMeterSvgProps {
  /** null 表示尚未送出（待機狀態） */
  meterScore: number | null;
  statusLabel?: string;
}

export const LowCarbonTownMeterSvg: React.FC<LowCarbonTownMeterSvgProps> = ({
  meterScore,
  statusLabel,
}) => {
  const p = useSvgPrefix('sci3-meter');
  const isClean = meterScore !== null && meterScore <= 35;
  const isHigh = meterScore !== null && meterScore > 35;
  const needleAngle =
    meterScore === null ? -90 : -90 + Math.min(100, Math.max(0, meterScore)) * 1.8;

  return (
    <svg
      viewBox="0 0 260 200"
      className="w-full max-w-[260px] h-[190px] rounded-2xl border-2 border-slate-300 shadow-xs"
      role="img"
      aria-label="低碳小鎮碳排儀表"
    >
      <ScienceCircuitDefs prefix={p} />
      <defs>
        <linearGradient id={`${p}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isClean ? '#7dd3fc' : isHigh ? '#94a3b8' : '#cbd5e1'} />
          <stop offset="100%" stopColor={isClean ? '#e0f2fe' : isHigh ? '#e2e8f0' : '#f1f5f9'} />
        </linearGradient>
        <linearGradient id={`${p}-hill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isClean ? '#10b981' : isHigh ? '#64748b' : '#64748b'} />
          <stop offset="100%" stopColor={isClean ? '#047857' : isHigh ? '#334155' : '#475569'} />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="260" height="200" fill={`url(#${p}-sky)`} />

      {/* 天空狀態：發光太陽 或 灰霾雲層 */}
      {isClean && <SunOrb3D prefix={p} cx={38} cy={34} radius={13} />}
      {isHigh && (
        <g fill="#64748b" opacity="0.86">
          <circle cx="42" cy="36" r="14" />
          <circle cx="60" cy="31" r="18" />
          <circle cx="80" cy="37" r="13" />
          <circle cx="204" cy="34" r="12" opacity="0.65" />
          <circle cx="220" cy="32" r="15" opacity="0.65" />
        </g>
      )}

      {/* 立體半圓碳排儀表盤 */}
      <g transform="translate(130, 122)">
        <path d="M -82 2 A 82 82 0 0 1 82 2 Z" fill="#ffffff" fillOpacity="0.86" stroke="#94a3b8" strokeWidth="2.5" />
        <path d="M -68 0 A 68 68 0 0 1 -22 -64" fill="none" stroke="#10b981" strokeWidth="13" strokeLinecap="round" />
        <path d="M -22 -64 A 68 68 0 0 1 22 -64" fill="none" stroke="#f59e0b" strokeWidth="13" />
        <path d="M 22 -64 A 68 68 0 0 1 68 0" fill="none" stroke="#ea580c" strokeWidth="13" strokeLinecap="round" />
        <g transform={`rotate(${needleAngle})`} style={{ transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
          <polygon points="-3.5,4 0,-56 3.5,4" fill="#0f172a" />
        </g>
        <circle cx="0" cy="0" r="9" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2.2" />
      </g>

      {/* 小鎮丘陵剪影（含太陽能屋與迷你風機） */}
      <path d="M 0 144 Q 130 132 260 144 V 200 H 0 Z" fill={`url(#${p}-hill)`} />
      <g>
        <rect x="20" y="124" width="28" height="22" rx="2" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
        <rect x="26" y="132" width="8" height="8" rx="1" fill={isClean ? '#fef08a' : '#cbd5e1'} />
        <polygon points="15,125 34,110 53,125" fill="#0f766e" />
        <polygon points="22,123 34,113 46,123" fill={`url(#${p}-solar-cell)`} stroke="#bae6fd" strokeWidth="1" />
      </g>
      <g>
        <polygon points="224,144 226.5,108 228.5,108 231,144" fill="#f8fafc" stroke="#475569" strokeWidth="1" />
        <g stroke={isClean ? '#047857' : '#475569'} strokeWidth="2.4" strokeLinecap="round">
          <line x1="227.5" y1="108" x2="215" y2="96" />
          <line x1="227.5" y1="108" x2="243" y2="105" />
          <line x1="227.5" y1="108" x2="224" y2="124" />
        </g>
        <circle cx="227.5" cy="108" r="2.8" fill="#0f766e" />
      </g>

      <rect x="16" y="159" width="228" height="28" rx="14" fill="#0f172a" fillOpacity="0.62" />
      <text x="130" y="177.5" fill="#ffffff" fontSize="12.5" fontWeight="900" textAnchor="middle">
        {statusLabel ??
          (meterScore === null
            ? '碳排儀表：等待決策'
            : isClean
              ? '低碳達標・天空好清淨！'
              : '碳排升高・再想想看！')}
      </text>
    </svg>
  );
};

// ==================== 7. 關卡 5a 迷思插圖小卡 SVG ====================

export const MythIllustrationSvg: React.FC<{ mythKind: MythKind }> = ({ mythKind }) => {
  const p = useSvgPrefix('sci3-myth');
  return (
    <svg
      viewBox="0 0 220 130"
      className="w-full max-w-[220px] h-[125px] rounded-2xl bg-slate-950 border-2 border-slate-600 shrink-0 shadow-xs"
      role="img"
      aria-label="菜鳥助手迷思情境圖"
    >
      <ScienceCircuitDefs prefix={p} />
      <rect x="0" y="0" width="220" height="130" fill={`url(#${p}-darkroom)`} />

      {mythKind === 'dark_room' && (
        <g>
          <rect x="10" y="10" width="200" height="110" rx="10" fill="#020617" stroke="#475569" strokeWidth="1.8" />
          {[76, 144].map((ex) => (
            <g key={ex}>
              <ellipse cx={ex} cy="56" rx="19" ry="12.5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.4" />
              <circle cx={ex} cy="56" r="6.5" fill="#0f172a" />
              <circle cx={ex - 2} cy="53.5" r="2" fill="#ffffff" opacity="0.7" />
            </g>
          ))}
          <text x="110" y="102" fill="#cbd5e1" fontSize="12" fontWeight="900" textAnchor="middle">
            完全零光線的密室
          </text>
        </g>
      )}
      {mythKind === 'afternoon_shadow' && (
        <g>
          <rect x="0" y="96" width="220" height="34" fill={`url(#${p}-bench-top)`} />
          <SunOrb3D prefix={p} cx={44} cy={40} radius={14} pulse={false} />
          <text x="44" y="75" fill="#fde047" fontSize="11" fontWeight="900" textAnchor="middle">
            西邊太陽
          </text>
          <rect x="108" y="42" width="6" height="54" rx="2" fill="#e2e8f0" />
          <polygon points="114,44 139,53 114,62" fill="#f97316" stroke="#ffedd5" strokeWidth="1" />
          <text x="166" y="88" fill="#5eead4" fontSize="12" fontWeight="900" textAnchor="middle">
            影子在哪邊？
          </text>
        </g>
      )}
      {mythKind === 'fossil_regrow' && (
        <g>
          <rect x="0" y="74" width="220" height="56" fill="#44403c" />
          <rect x="0" y="96" width="220" height="34" fill="#292524" />
          <rect x="48" y="46" width="36" height="44" rx="5" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.8" />
          <line x1="48" y1="60" x2="84" y2="60" stroke="#f59e0b" strokeWidth="3" />
          <text x="66" y="78" fill="#fde047" fontSize="11" fontWeight="900" textAnchor="middle">
            石油
          </text>
          <polygon points="128,90 146,56 176,65 186,90" fill="#0f172a" stroke="#64748b" strokeWidth="1.8" />
          <text x="157" y="82" fill="#e2e8f0" fontSize="11" fontWeight="900" textAnchor="middle">
            煤炭
          </text>
          <text x="110" y="29" fill="#fed7aa" fontSize="12" fontWeight="900" textAnchor="middle">
            用完過幾天會長回來？
          </text>
        </g>
      )}
      {mythKind === 'mirror_wall' && (
        <g>
          <line x1="44" y1="88" x2="96" y2="88" stroke="#fef08a" strokeWidth="7" strokeOpacity="0.28" />
          <line x1="44" y1="88" x2="96" y2="88" stroke="#fde047" strokeWidth="3.2" />
          <Flashlight3D prefix={p} x={29} y={88} angleDeg={0} scale={0.72} isLit />
          <rect x="104" y="42" width="18" height="68" rx="3" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.8" />
          <line x1="87" y1="99" x2="105" y2="79" stroke="#99f6e4" strokeWidth="5" strokeLinecap="round" />
          <text x="168" y="74" fill="#7dd3fc" fontSize="12" fontWeight="900" textAnchor="middle">
            鏡子能幫忙
          </text>
          <text x="168" y="93" fill="#7dd3fc" fontSize="12" fontWeight="900" textAnchor="middle">
            繞過牆嗎？
          </text>
        </g>
      )}
    </svg>
  );
};
