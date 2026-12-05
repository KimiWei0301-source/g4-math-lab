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
  const revealedModel = revealedLight ? computeShadowModel(revealedLight) : null;

  return (
    <svg
      viewBox={`0 0 ${SHADOW_STAGE_WIDTH} ${SHADOW_STAGE_HEIGHT}`}
      className="w-full h-full max-h-[250px] rounded-2xl bg-slate-900 border-2 border-slate-700"
      role="img"
      aria-label="影子方向實驗桌示意圖"
    >
      {/* 背景天幕弧線支架 */}
      <path
        d="M 102 185 A 180 155 0 0 1 458 185"
        fill="none"
        stroke="#334155"
        strokeWidth="3"
        strokeDasharray="6 6"
      />

      {/* 實驗桌面 */}
      <rect x="16" y={SHADOW_GROUND_Y} width="528" height="28" rx="8" fill="#475569" />
      <line x1="24" y1={SHADOW_GROUND_Y} x2="536" y2={SHADOW_GROUND_Y} stroke="#CBD5E1" strokeWidth="2.5" />

      {/* 左右方位標示 */}
      <text x="38" y="220" fill="#E2E8F0" fontSize="13" fontWeight="800">
        左邊
      </text>
      <text x="522" y="220" fill="#E2E8F0" fontSize="13" fontWeight="800" textAnchor="end">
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
            fill="#14B8A6"
            fillOpacity="0.28"
            stroke="#2DD4BF"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
          <text
            x={(targetShadow.shadowStartX + targetShadow.shadowEndX) * 0.5}
            y={SHADOW_GROUND_Y + 20}
            fill="#5EEAD4"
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
            y={SHADOW_GROUND_Y - 6}
            width={Math.max(36, shownShadow.shadowEndX - shownShadow.shadowStartX)}
            height="12"
            rx="6"
            fill="#020617"
            stroke="#94A3B8"
            strokeWidth="2"
          />
          <text
            x={(shownShadow.shadowStartX + shownShadow.shadowEndX) * 0.5}
            y={SHADOW_GROUND_Y + 20}
            fill="#FDE047"
            fontSize="12"
            fontWeight="900"
            textAnchor="middle"
          >
            地上影子
          </text>
        </g>
      )}

      {/* 驗證後點亮之三點一直線光束與實際產生影子 */}
      {revealedModel && (
        <g data-testid="revealed-shadow-optics">
          {/* 光束三角扇區 */}
          <polygon
            points={`${revealedModel.lightCoord.x},${revealedModel.lightCoord.y} ${revealedModel.objectTop.x},${revealedModel.objectTop.y} ${revealedModel.rayPoints[2].x},${revealedModel.rayPoints[2].y}`}
            fill="#FDE047"
            fillOpacity="0.16"
          />
          {/* 三點一直線因果虛線（光源 ➔ 物體頂端 ➔ 影子末端） */}
          <line
            x1={revealedModel.rayPoints[0].x}
            y1={revealedModel.rayPoints[0].y}
            x2={revealedModel.rayPoints[2].x}
            y2={revealedModel.rayPoints[2].y}
            stroke="#FDE047"
            strokeWidth="3"
            strokeDasharray="7 5"
          />
          {/* 實際落於桌面的暗影 */}
          <rect
            x={revealedModel.shadowStartX}
            y={SHADOW_GROUND_Y - 5}
            width={Math.max(36, revealedModel.shadowEndX - revealedModel.shadowStartX)}
            height="10"
            rx="5"
            fill="#020617"
            fillOpacity="0.92"
            stroke="#FBBF24"
            strokeWidth="2"
          />
        </g>
      )}

      {/* 中央不透光木偶立柱 */}
      <g>
        <rect
          x={SHADOW_OBJECT_X - 11}
          y={SHADOW_OBJECT_TOP_Y + 12}
          width="22"
          height={SHADOW_OBJECT_HEIGHT - 12}
          rx="4"
          fill="#F97316"
          stroke="#FFF7ED"
          strokeWidth="2"
        />
        <circle
          cx={SHADOW_OBJECT_X}
          cy={SHADOW_OBJECT_TOP_Y + 8}
          r="9"
          fill="#FDBA74"
          stroke="#FFF7ED"
          strokeWidth="2"
        />
      </g>

      {/* 5 個手電筒支架位置 */}
      {ALL_LIGHT_POSITIONS.map((pos) => {
        const meta = LIGHT_POSITION_META[pos];
        const isSelected = selectedLight === pos;
        const isLit = revealedLight === pos;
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
                r="24"
                fill="#FDE047"
                fillOpacity="0.28"
              />
            )}
            <circle
              cx={meta.coord.x}
              cy={meta.coord.y}
              r="18"
              fill={isLit ? '#FACC15' : isSelected ? '#F59E0B' : '#1E293B'}
              stroke={isSelected || isLit ? '#FEF08A' : '#64748B'}
              strokeWidth={isSelected || isLit ? '3' : '2'}
            />
            <text
              x={meta.coord.x}
              y={meta.coord.y + 4}
              fill={isSelected || isLit ? '#0F172A' : '#CBD5E1'}
              fontSize="11"
              fontWeight="900"
              textAnchor="middle"
            >
              {meta.shortLabel}
            </text>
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
  const activeObjX = OBJECT_DISTANCE_META[selectedDistance].objectX;
  const revealed = revealedDistance ? computeDistanceShadow(revealedDistance) : null;
  const targetHalfH = targetSize === 'large' ? 76 : 26;

  return (
    <svg
      viewBox="0 0 560 240"
      className="w-full h-full max-h-[250px] rounded-2xl bg-slate-900 border-2 border-slate-700"
      role="img"
      aria-label="物體遠近與影子大小實驗桌"
    >
      {/* 軌道底座 */}
      <rect x="40" y="198" width="470" height="16" rx="6" fill="#334155" />

      {/* 固定手電筒（左側） */}
      <g>
        <rect x="26" y="114" width="38" height="24" rx="5" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />
        <polygon points="64,114 78,108 78,144 64,138" fill="#FDE047" />
        <text x="46" y="160" fill="#FDE047" fontSize="12" fontWeight="900" textAnchor="middle">
          固定手電筒
        </text>
      </g>

      {/* 右側白色投影布幕 */}
      <rect x="478" y="24" width="16" height="196" rx="4" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
      <text x="524" y="128" fill="#E2E8F0" fontSize="12" fontWeight="800" textAnchor="middle">
        投影幕
      </text>

      {/* 目標大小虛線參考框 */}
      <rect
        x="472"
        y={126 - targetHalfH}
        width="26"
        height={targetHalfH * 2}
        rx="4"
        fill="#14B8A6"
        fillOpacity="0.22"
        stroke="#2DD4BF"
        strokeWidth="2.2"
        strokeDasharray="5 4"
      />
      <text x="456" y="34" fill="#5EEAD4" fontSize="12" fontWeight="900" textAnchor="end">
        目標：{targetSize === 'large' ? '超大影子' : '迷你影子'}
      </text>

      {/* 驗證後才繪製點光源直線發散光錐與實際投影 */}
      {revealed && (
        <g data-testid="revealed-distance-rays">
          <polygon
            points={`${revealed.flashlightCoord.x},${revealed.flashlightCoord.y} ${revealed.topRay[2].x},${revealed.topRay[2].y} ${revealed.bottomRay[2].x},${revealed.bottomRay[2].y}`}
            fill="#FDE047"
            fillOpacity="0.16"
          />
          <line
            x1={revealed.topRay[0].x}
            y1={revealed.topRay[0].y}
            x2={revealed.topRay[2].x}
            y2={revealed.topRay[2].y}
            stroke="#FDE047"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
          <line
            x1={revealed.bottomRay[0].x}
            y1={revealed.bottomRay[0].y}
            x2={revealed.bottomRay[2].x}
            y2={revealed.bottomRay[2].y}
            stroke="#FDE047"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
          <rect
            x="479"
            y={126 - revealed.shadowHalfHeightPx}
            width="14"
            height={revealed.shadowHeightPx}
            rx="4"
            fill="#020617"
            stroke="#FBBF24"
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
            <circle
              cx={meta.objectX}
              cy="206"
              r="11"
              fill={active ? '#14B8A6' : '#64748B'}
              stroke="#E2E8F0"
              strokeWidth="2"
            />
            <text
              x={meta.objectX}
              y="233"
              fill={active ? '#5EEAD4' : '#CBD5E1'}
              fontSize="12"
              fontWeight="800"
              textAnchor="middle"
            >
              {meta.label}
            </text>
          </g>
        );
      })}

      {/* 紙偶立牌 */}
      <g>
        <line x1={activeObjX} y1="144" x2={activeObjX} y2="198" stroke="#CBD5E1" strokeWidth="4" />
        <rect
          x={activeObjX - 9}
          y="108"
          width="18"
          height="36"
          rx="4"
          fill="#FB923C"
          stroke="#FFF7ED"
          strokeWidth="2"
        />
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

  return (
    <div
      data-testid="temple-grid-board"
      className="relative rounded-2xl bg-slate-900 p-2.5 border-4 border-teal-500/80 shadow-lg select-none"
      style={{ width: boardPx + 24, height: boardPx + 24 }}
    >
      {/* 5×5 石板格網 */}
      <div
        className="grid gap-1 relative z-10"
        style={{
          gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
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
                className="touch-target w-full h-full rounded-xl bg-teal-950/90 hover:bg-teal-900 border-2 border-teal-400 flex items-center justify-center relative cursor-pointer transition-colors"
              >
                <svg viewBox="0 0 48 48" className="w-11 h-11" aria-hidden="true">
                  {angle === '/' ? (
                    <>
                      <line x1="10" y1="38" x2="38" y2="10" stroke="#99F6E4" strokeWidth="6" strokeLinecap="round" />
                      <line x1="12" y1="40" x2="40" y2="12" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" />
                    </>
                  ) : (
                    <>
                      <line x1="10" y1="10" x2="38" y2="38" stroke="#99F6E4" strokeWidth="6" strokeLinecap="round" />
                      <line x1="8" y1="12" x2="36" y2="40" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" />
                    </>
                  )}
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
                className="w-full h-full rounded-xl bg-amber-500/25 border-2 border-amber-400 flex items-center justify-center"
              >
                <svg
                  viewBox="0 0 48 48"
                  className="w-10 h-10"
                  style={{ transform: `rotate(${EMITTER_ARROW_ROT[maze.emitter.dir]}deg)` }}
                  aria-hidden="true"
                >
                  <rect x="8" y="15" width="20" height="18" rx="4" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />
                  <polygon points="28,12 42,24 28,36" fill="#FDE047" />
                </svg>
              </div>
            );
          }

          if (isCrystal) {
            const lit = Boolean(beamResult?.hitCrystal);
            return (
              <div
                key={key}
                data-testid="temple-crystal"
                data-lit={lit ? 'true' : 'false'}
                className={`w-full h-full rounded-xl border-2 flex items-center justify-center transition-colors ${
                  lit
                    ? 'bg-sky-400/35 border-yellow-300 shadow-[0_0_16px_#fde047]'
                    : 'bg-sky-950/80 border-sky-400/70'
                }`}
              >
                <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
                  <polygon
                    points="24,6 37,24 24,42 11,24"
                    fill={lit ? '#FDE047' : '#38BDF8'}
                    stroke="#E0F2FE"
                    strokeWidth="2.5"
                  />
                  <polygon points="24,13 31,24 24,35 17,24" fill={lit ? '#FFFFFF' : '#7DD3FC'} />
                </svg>
              </div>
            );
          }

          if (isWall) {
            return (
              <div
                key={key}
                data-testid={`temple-wall-${row}-${col}`}
                className="w-full h-full rounded-xl bg-slate-700 border-2 border-slate-500 flex items-center justify-center"
              >
                <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
                  <rect x="6" y="8" width="36" height="14" rx="2" fill="#64748B" stroke="#475569" strokeWidth="2" />
                  <rect x="6" y="26" width="16" height="14" rx="2" fill="#475569" stroke="#334155" strokeWidth="2" />
                  <rect x="26" y="26" width="16" height="14" rx="2" fill="#64748B" stroke="#475569" strokeWidth="2" />
                </svg>
              </div>
            );
          }

          return (
            <div
              key={key}
              className="w-full h-full rounded-xl bg-slate-800/80 border border-slate-700/80"
            />
          );
        })}
      </div>

      {/* 光束繪製層（僅按「發射光束！」後出現，絕不預先偷跑） */}
      {beamResult && (
        <svg
          data-testid="temple-beam-overlay"
          viewBox={`0 0 ${boardPx} ${boardPx}`}
          className="absolute top-2.5 left-2.5 pointer-events-none z-20"
          style={{ width: boardPx, height: boardPx }}
          aria-hidden="true"
        >
          <polyline
            points={beamPointsStr}
            fill="none"
            stroke={beamResult.hitCrystal ? '#FEF08A' : '#FB923C'}
            strokeWidth="8"
            strokeOpacity="0.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={beamPointsStr}
            fill="none"
            stroke={beamResult.hitCrystal ? '#FDE047' : '#F97316'}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {lastPt && !beamResult.hitCrystal && (
            <circle
              cx={(lastPt.col + 0.5) * cellPx}
              cy={(lastPt.row + 0.5) * cellPx}
              r="8"
              fill="#FB923C"
              stroke="#FEF08A"
              strokeWidth="2"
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
  const sunX = sunDir === 'left' ? 105 : sunDir === 'top' ? 280 : 455;
  const sunY = sunDir === 'top' ? 42 : 56;
  const carTranslateX = raceStatus === 'finished' ? 210 : raceStatus === 'stalled' ? 75 : 0;
  const panelRot = panelTilt === 'left' ? -24 : panelTilt === 'right' ? 24 : 0;

  return (
    <svg
      viewBox="0 0 560 220"
      className="w-full h-full max-h-[230px] rounded-2xl bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100 border-2 border-slate-300"
      role="img"
      aria-label="太陽能賽車充電賽道"
    >
      {/* 太陽光芒 */}
      <g>
        <circle cx={sunX} cy={sunY} r="28" fill="#FDE047" fillOpacity="0.45" />
        <circle cx={sunX} cy={sunY} r="20" fill="#F59E0B" stroke="#FEF08A" strokeWidth="3" />
        <line x1={sunX} y1={sunY + 24} x2={195} y2={132} stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="6 5" opacity="0.65" />
      </g>

      {/* 賽道柏油與起終點線 */}
      <rect x="0" y="164" width="560" height="56" fill="#334155" />
      <line x1="0" y1="192" x2="560" y2="192" stroke="#F8FAFC" strokeWidth="2" strokeDasharray="14 10" opacity="0.6" />
      <rect x="492" y="164" width="14" height="56" fill="#F8FAFC" />
      <rect x="492" y="164" width="7" height="14" fill="#0F172A" />
      <rect x="499" y="178" width="7" height="14" fill="#0F172A" />
      <rect x="492" y="192" width="7" height="14" fill="#0F172A" />
      <rect x="499" y="206" width="7" height="14" fill="#0F172A" />
      <text x="526" y="156" fill="#0F172A" fontSize="12" fontWeight="900" textAnchor="middle">
        終點線
      </text>

      {/* F1 太陽能賽車 */}
      <g style={{ transform: `translateX(${carTranslateX}px)`, transition: 'transform 500ms ease-out' }}>
        {/* 車身 */}
        <path
          d="M 118 168 L 138 148 L 222 148 L 258 160 L 266 172 L 112 172 Z"
          fill="#0D9488"
          stroke="#0F172A"
          strokeWidth="2.5"
        />
        <rect x="110" y="138" width="14" height="22" rx="3" fill="#0F172A" />
        {/* 輪胎 */}
        <circle cx="146" cy="176" r="14" fill="#0F172A" stroke="#CBD5E1" strokeWidth="3" />
        <circle cx="232" cy="176" r="14" fill="#0F172A" stroke="#CBD5E1" strokeWidth="3" />

        {/* 車頂可調式太陽能板 */}
        <g transform={`translate(184, 138) rotate(${panelRot})`}>
          <rect x="-34" y="-8" width="68" height="12" rx="3" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="2" />
          <line x1="-12" y1="-8" x2="-12" y2="4" stroke="#93C5FD" strokeWidth="1.5" />
          <line x1="12" y1="-8" x2="12" y2="4" stroke="#93C5FD" strokeWidth="1.5" />
        </g>

        {/* 驗證回饋小標 */}
        {raceStatus === 'stalled' && (
          <text x="186" y="114" fill="#B91C1C" fontSize="13" fontWeight="900" textAnchor="middle">
            電力不足停在半路！
          </text>
        )}
        {raceStatus === 'finished' && (
          <text x="186" y="114" fill="#047857" fontSize="13" fontWeight="900" textAnchor="middle">
            滿電衝線成功！
          </text>
        )}
      </g>

      {/* 遮蔽陰影障礙（點擊移開） */}
      {!shadeRemoved && (
        <g
          data-testid="solar-shade-obstacle"
          onClick={onRemoveShade}
          className="cursor-pointer"
        >
          <rect x="107" y="96" width="164" height="32" rx="10" fill="#475569" stroke="#F8FAFC" strokeWidth="2.5" />
          <polygon points="122,128 256,128 264,166 116,166" fill="#0F172A" fillOpacity="0.3" />
          <text x="189" y="116" fill="#FEF08A" fontSize="12" fontWeight="900" textAnchor="middle">
            {shadeLabel}（點我移開）
          </text>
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
  const inOuter = PORT_OUTER[entryPort];
  const inEdge = PORT_EDGE[entryPort];
  const outEdge = PORT_EDGE[exitPort];
  const outOuter = PORT_OUTER[exitPort];
  const center = { x: 150, y: 110 };

  const actualOutOuter = actualExitPort ? PORT_OUTER[actualExitPort] : outOuter;

  return (
    <svg
      viewBox="0 0 300 220"
      className="w-full max-w-[320px] h-[200px] rounded-2xl bg-slate-900 border-2 border-slate-700"
      role="img"
      aria-label="神秘暗箱光束推理圖"
    >
      {/* 入射外部光束與標記 */}
      <line
        x1={inOuter.x}
        y1={inOuter.y}
        x2={inEdge.x}
        y2={inEdge.y}
        stroke="#FDE047"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx={inOuter.x} cy={inOuter.y} r="7" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />
      <text
        x={entryPort === 'left' ? 38 : entryPort === 'right' ? 262 : 178}
        y={entryPort === 'top' ? 30 : entryPort === 'bottom' ? 204 : 96}
        fill="#FDE047"
        fontSize="12"
        fontWeight="900"
        textAnchor="middle"
      >
        射入
      </text>

      {/* 目標出射外部光束與標記 */}
      <line
        x1={outEdge.x}
        y1={outEdge.y}
        x2={outOuter.x}
        y2={outOuter.y}
        stroke="#38BDF8"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx={outOuter.x} cy={outOuter.y} r="7" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="2" />
      <text
        x={exitPort === 'left' ? 38 : exitPort === 'right' ? 262 : 178}
        y={exitPort === 'top' ? 30 : exitPort === 'bottom' ? 204 : 132}
        fill="#7DD3FC"
        fontSize="12"
        fontWeight="900"
        textAnchor="middle"
      >
        射出
      </text>

      {/* 暗箱本體 */}
      <rect
        x="86"
        y="54"
        width="128"
        height="112"
        rx="14"
        fill={revealedMirror ? '#1E293B' : '#020617'}
        stroke={revealedMirror ? '#2DD4BF' : '#94A3B8'}
        strokeWidth="3"
      />

      {!revealedMirror ? (
        <g data-testid="mystery-box-cover">
          <text x="150" y="120" fill="#FBBF24" fontSize="42" fontWeight="900" textAnchor="middle">
            ？
          </text>
          <text x="150" y="148" fill="#CBD5E1" fontSize="11" fontWeight="800" textAnchor="middle">
            隱藏平面鏡
          </text>
        </g>
      ) : (
        <g data-testid="mystery-box-revealed">
          <polyline
            points={`${inEdge.x},${inEdge.y} ${center.x},${center.y} ${actualOutOuter.x},${actualOutOuter.y}`}
            fill="none"
            stroke={actualExitPort === exitPort ? '#FDE047' : '#FB923C'}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {revealedMirror === '/' ? (
            <line x1="124" y1="136" x2="176" y2="84" stroke="#5EEAD4" strokeWidth="7" strokeLinecap="round" />
          ) : (
            <line x1="124" y1="84" x2="176" y2="136" stroke="#5EEAD4" strokeWidth="7" strokeLinecap="round" />
          )}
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
  const isClean = meterScore !== null && meterScore <= 35;
  const isHigh = meterScore !== null && meterScore > 35;
  const skyBg = isClean ? '#BAE6FD' : isHigh ? '#CBD5E1' : '#E2E8F0';
  const needleAngle = meterScore === null ? -90 : -90 + (Math.min(100, Math.max(0, meterScore)) * 1.8);

  return (
    <svg
      viewBox="0 0 260 200"
      className="w-full max-w-[260px] h-[190px] rounded-2xl border-2 border-slate-300"
      role="img"
      aria-label="低碳小鎮碳排儀表"
    >
      <rect x="0" y="0" width="260" height="200" fill={skyBg} />

      {/* 天空狀態：清淨太陽 或 高碳排灰雲 */}
      {isClean && <circle cx="44" cy="36" r="18" fill="#FBBF24" stroke="#FEF08A" strokeWidth="3" />}
      {isHigh && (
        <g fill="#64748B">
          <circle cx="48" cy="38" r="16" />
          <circle cx="68" cy="34" r="20" />
          <circle cx="90" cy="40" r="15" />
        </g>
      )}

      {/* 半圓碳排儀表 */}
      <g transform="translate(130, 118)">
        <path d="M -72 0 A 72 72 0 0 1 -24 -68" fill="none" stroke="#10B981" strokeWidth="14" />
        <path d="M -24 -68 A 72 72 0 0 1 24 -68" fill="none" stroke="#F59E0B" strokeWidth="14" />
        <path d="M 24 -68 A 72 72 0 0 1 72 0" fill="none" stroke="#EF4444" strokeWidth="14" />
        <g transform={`rotate(${needleAngle})`}>
          <line x1="0" y1="0" x2="0" y2="-56" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        </g>
        <circle cx="0" cy="0" r="8" fill="#0F172A" />
      </g>

      {/* 小鎮剪影 */}
      <rect x="0" y="144" width="260" height="56" fill={isClean ? '#059669' : isHigh ? '#475569' : '#64748B'} />
      <rect x="26" y="128" width="26" height="24" fill="#F8FAFC" stroke="#334155" strokeWidth="2" />
      <polygon points="22,128 39,114 56,128" fill="#0D9488" />
      <rect x="206" y="124" width="28" height="28" fill="#F8FAFC" stroke="#334155" strokeWidth="2" />
      <polygon points="202,124 220,110 238,124" fill="#F59E0B" />

      <text x="130" y="174" fill="#FFFFFF" fontSize="13" fontWeight="900" textAnchor="middle">
        {statusLabel ?? (meterScore === null ? '碳排儀表：等待決策' : isClean ? '低碳達標・天空好清淨！' : '碳排升高・再想想看！')}
      </text>
    </svg>
  );
};

// ==================== 7. 關卡 5a 迷思插圖小卡 SVG ====================

export const MythIllustrationSvg: React.FC<{ mythKind: MythKind }> = ({ mythKind }) => (
  <svg
    viewBox="0 0 220 130"
    className="w-full max-w-[220px] h-[125px] rounded-2xl bg-slate-900 border-2 border-slate-700 shrink-0"
    role="img"
    aria-label="菜鳥助手迷思情境圖"
  >
    {mythKind === 'dark_room' && (
      <>
        <rect x="10" y="10" width="200" height="110" rx="10" fill="#020617" stroke="#334155" strokeWidth="2" />
        <ellipse cx="75" cy="58" rx="18" ry="12" fill="#F8FAFC" />
        <circle cx="75" cy="58" r="6" fill="#0F172A" />
        <ellipse cx="145" cy="58" rx="18" ry="12" fill="#F8FAFC" />
        <circle cx="145" cy="58" r="6" fill="#0F172A" />
        <text x="110" y="104" fill="#94A3B8" fontSize="12" fontWeight="800" textAnchor="middle">
          完全零光線的密室
        </text>
      </>
    )}
    {mythKind === 'afternoon_shadow' && (
      <>
        <rect x="10" y="96" width="200" height="24" fill="#334155" />
        <circle cx="42" cy="40" r="16" fill="#F59E0B" />
        <text x="42" y="72" fill="#FDE047" fontSize="11" fontWeight="800" textAnchor="middle">
          西邊太陽
        </text>
        <rect x="110" y="42" width="6" height="54" fill="#E2E8F0" />
        <polygon points="116,44 138,52 116,60" fill="#EF4444" />
        <text x="164" y="90" fill="#5EEAD4" fontSize="12" fontWeight="900" textAnchor="middle">
          影子在哪邊？
        </text>
      </>
    )}
    {mythKind === 'fossil_regrow' && (
      <>
        <rect x="10" y="74" width="200" height="46" fill="#44403C" />
        <rect x="52" y="46" width="34" height="44" rx="4" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
        <text x="69" y="72" fill="#FDE047" fontSize="11" fontWeight="900" textAnchor="middle">
          石油
        </text>
        <polygon points="130,90 148,58 176,66 184,90" fill="#0F172A" stroke="#64748B" strokeWidth="2" />
        <text x="156" y="82" fill="#CBD5E1" fontSize="11" fontWeight="900" textAnchor="middle">
          煤炭
        </text>
        <text x="110" y="30" fill="#FDBA74" fontSize="12" fontWeight="800" textAnchor="middle">
          用完過幾天會長回來？
        </text>
      </>
    )}
    {mythKind === 'mirror_wall' && (
      <>
        <circle cx="28" cy="90" r="10" fill="#F59E0B" />
        <line x1="38" y1="90" x2="96" y2="90" stroke="#FDE047" strokeWidth="4" />
        <rect x="104" y="48" width="18" height="62" rx="3" fill="#64748B" stroke="#CBD5E1" strokeWidth="2" />
        <line x1="88" y1="100" x2="104" y2="80" stroke="#2DD4BF" strokeWidth="4" strokeLinecap="round" />
        <text x="166" y="78" fill="#7DD3FC" fontSize="12" fontWeight="800" textAnchor="middle">
          鏡子能幫忙
        </text>
        <text x="166" y="96" fill="#7DD3FC" fontSize="12" fontWeight="800" textAnchor="middle">
          繞過牆嗎？
        </text>
      </>
    )}
  </svg>
);
