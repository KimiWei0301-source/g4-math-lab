import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Lock,
  RotateCcw,
  Ruler,
  Scissors,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { MissionCard } from '../../components/MissionCard';
import { RuleBanner } from '../../components/RuleBanner';
import { StageLayout } from '../../components/StageLayout';
import { BaseStorybookFrame } from '../../components/StorybookFrame';
import { useProgress } from '../../storage/ProgressContext';
import type { StageMeta, UnitManifest } from '../../types/unit';
import type { RngFn } from '../../utils/g4s2MathHelpers';
import type { StageProps } from '../math-4a-unit09/stages/Stage1TankFiller';
import { MATH_STORYBOOK_META } from '../math-shared/mathStorybookAssets';
import type { UnitHubProps } from '../registry';
import {
  evaluateU2GridQuad,
  evaluateU2Stage1Answer,
  evaluateU2Stage2Answer,
  evaluateU2Stage3Selection,
  evaluateU2Stage4Answer,
  G4S2_MATH_U2_STAGES,
  generateU2Stage1Round,
  generateU2Stage2Round,
  generateU2Stage3Round,
  generateU2Stage4Round,
  generateU2Stage5Round,
  rotatePointDeg,
  sameGridPoint,
  U2_GRID_COLS,
  U2_GRID_ROWS,
  U2_QUAD_LABELS,
  U2_QUAD_ORDER,
  type GridPoint2D,
  type Point2D,
  type U2QuadKind,
  type U2Stage1Question,
  type U2Stage2Question,
  type U2Stage3Question,
  type U2Stage4Question,
  type U2Stage5Question,
  type U2VisualCue,
} from './mathU2Quadrilaterals';

/* ============================================================================
 * 1. 單元標章與 16∶9 封面原創 SVG（零 <title>、全面使用 useId()）
 * ============================================================================ */

export const MathU2EmblemSvg: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId();
  const bgId = `${uid}-bg`;
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14532d" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="14" fill={`url(#${bgId})`} stroke="#86efac" strokeWidth="3" />
      {/* 旋轉 45° 內野鑽石正方形 */}
      <polygon
        points="32,12 52,32 32,52 12,32"
        fill="#22c55e"
        fillOpacity="0.28"
        stroke="#ffffff"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* 直角校準小方框 */}
      <path d="M27,17 L32,22 L37,17" stroke="#fde047" strokeWidth="2.2" fill="none" />
      {/* 四個壘包 */}
      <circle cx="32" cy="12" r="3.2" fill="#fde047" />
      <circle cx="52" cy="32" r="3.2" fill="#ffffff" />
      <circle cx="32" cy="52" r="3.2" fill="#ffffff" />
      <circle cx="12" cy="32" r="3.2" fill="#ffffff" />
    </svg>
  );
};

export const MathU2CoverSvg: React.FC<{ className?: string }> = ({
  className = 'w-full h-full',
}) => {
  const uid = useId();
  const turfGrad = `${uid}-turf`;
  const skyGrad = `${uid}-sky`;

  return (
    <svg
      viewBox="0 0 320 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={skyGrad} x1="0" y1="0" x2="0" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#052e16" />
          <stop offset="100%" stopColor="#166534" />
        </linearGradient>
        <linearGradient id={turfGrad} x1="0" y1="0" x2="320" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#14532d" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#${skyGrad})`} />
      {/* 球場割草斜紋 */}
      <g opacity="0.22">
        <rect x="0" y="0" width="320" height="180" fill={`url(#${turfGrad})`} />
        <path d="M0 30 L320 30 M0 60 L320 60 M0 90 L320 90 M0 120 L320 120 M0 150 L320 150" stroke="#86efac" strokeWidth="10" />
      </g>
      {/* 格點參考陣列 */}
      <g opacity="0.32" fill="#dcfce7">
        {[40, 80, 120, 160, 200, 240, 280].map((gx) =>
          [32, 68, 104, 140].map((gy) => (
            <circle key={`${gx}-${gy}`} cx={gx} cy={gy} r="2" />
          ))
        )}
      </g>
      {/* 中央旋轉 45° 棒球場內野正方形 */}
      <g transform="translate(110 92) rotate(45)">
        <rect
          x="-42"
          y="-42"
          width="84"
          height="84"
          fill="#22c55e"
          fillOpacity="0.34"
          stroke="#ffffff"
          strokeWidth="3.5"
        />
        <rect x="-42" y="-42" width="12" height="12" fill="none" stroke="#fde047" strokeWidth="2.2" />
        <rect x="30" y="-42" width="12" height="12" fill="none" stroke="#fde047" strokeWidth="2.2" />
        <rect x="30" y="30" width="12" height="12" fill="none" stroke="#fde047" strokeWidth="2.2" />
        <rect x="-42" y="30" width="12" height="12" fill="none" stroke="#fde047" strokeWidth="2.2" />
      </g>
      {/* 右側平行四邊形與梯形設計草圖 */}
      <polygon
        points="204,42 276,42 292,86 220,86"
        fill="#38bdf8"
        fillOpacity="0.28"
        stroke="#bae6fd"
        strokeWidth="2.8"
      />
      <polygon
        points="208,108 264,108 286,148 196,148"
        fill="#f59e0b"
        fillOpacity="0.3"
        stroke="#fde68a"
        strokeWidth="2.8"
      />
      {/* 平行箭頭點綴 */}
      <path d="M236 37 L243 42 L236 47" stroke="#fde047" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M250 81 L257 86 L250 91" stroke="#fde047" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M232 103 L239 108 L232 113" stroke="#fbbf24" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M237 143 L244 148 L237 153" stroke="#fbbf24" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </svg>
  );
};

/* ============================================================================
 * 2. 單元大廳 Hub（單屏零捲動，5 關卡＋5 徽章槽）
 * ============================================================================ */

const U2BadgeCabinet: React.FC<{
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;
  return (
    <section
      aria-label="球場設計師榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-700" />
          <h3 className="text-sm font-black text-slate-900">球場設計室榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-emerald-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`g4s2-u2-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-emerald-50/75 border-emerald-300 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <div
                  className="w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 shadow-xs"
                  style={{ backgroundColor: stage.badge.accentColor }}
                >
                  {stage.stageNumber === 5 ? (
                    <Trophy className="w-5 h-5" />
                  ) : (
                    <Compass className="w-5 h-5" />
                  )}
                </div>
              ) : (
                <div className="w-9 h-9 rounded-xl bg-slate-200/80 text-slate-500 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
              )}

              <div className="min-w-0">
                <div className="text-xs font-black text-slate-900 truncate">
                  {unlocked ? stage.badge.name : `關卡 ${stage.stageNumber} 榮譽章`}
                </div>
                <div className="text-[11px] font-bold text-slate-500 truncate">
                  {unlocked ? stage.badge.subtitle : `通過關卡 ${stage.stageNumber} 解鎖`}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export const MathU2Hub: React.FC<UnitHubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();
  const heroArt = MATH_STORYBOOK_META.g4s2U2Quadrilaterals;
  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }

  return (
    <div
      data-testid="g4s2-u2-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* 棒球場幾何設計室橫幅 */}
      <section className="bg-emerald-950 text-white rounded-3xl px-6 py-3 border-2 border-emerald-800 flex items-center justify-between gap-6">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black bg-emerald-500 text-slate-950 px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・{unit.unitCode}《{unit.title}》
            </span>
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <Ruler className="w-3.5 h-3.5" />
              Stadium Geometry Lab
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight">{unit.themeTitle}</h2>
          <p className="text-sm xl:text-base text-emerald-100/90 font-medium max-w-4xl">
            {unit.description}
          </p>
        </div>

        <div className="hidden md:flex items-center shrink-0">
          <BaseStorybookFrame
            testId="g4s2-u2-hub-hero-art"
            dataAssetKey={heroArt.key}
            src={heroArt.src}
            alt={heroArt.alt}
            objectPositionClass={heroArt.objectPositionClass}
            className="w-[152px] xl:w-[178px] aspect-video rounded-2xl border-2 border-emerald-300/85 shadow-[0_0_20px_rgba(52,211,153,0.35)]"
          />
        </div>
      </section>

      {/* 五大關卡卡片（2×2 ＋ 第 5 關滿版格點球場畫線師） */}
      <section aria-label="四邊形五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBoss = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-g4s2-u2-enter-${stage.id}`}
              data-testid={`g4s2-u2-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBoss
                  ? 'md:col-span-2 bg-amber-50/90 hover:bg-amber-100/80 border-amber-400 hover:border-amber-700 shadow-[0_4px_0_#d97706]'
                  : 'bg-white hover:bg-emerald-50/60 border-slate-300 hover:border-emerald-800 shadow-[0_4px_0_#cbd5e1]'
              }`}
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="text-xs font-black text-white px-2.5 py-0.5 rounded-lg"
                    style={{ backgroundColor: stage.badge.accentColor }}
                  >
                    關卡 {stage.stageNumber}（{stage.sectionCode}）
                  </span>
                  {isDone && (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      已過關
                    </span>
                  )}
                  {isDoing && !isDone && (
                    <span className="text-xs font-extrabold text-sky-800 bg-sky-100 px-2 py-0.5 rounded-full">
                      練習中
                    </span>
                  )}
                </div>

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-emerald-800 transition-colors">
                  {stage.title}
                </h3>
                <p className="text-sm xl:text-base font-bold text-slate-600 truncate">
                  {stage.subtitle}
                </p>
              </div>

              <div
                className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 transition-colors ${
                  isBoss
                    ? 'bg-amber-700 group-hover:bg-slate-900'
                    : 'bg-emerald-950 group-hover:bg-emerald-600'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      <U2BadgeCabinet stages={unit.stages} unlockedMap={unlockedMap} />
    </div>
  );
};

/* ============================================================================
 * 3. 共用幾何 SVG 繪圖元件（精準旋轉、直角方框、平行箭頭、等長短線）
 * ============================================================================ */

function normalizeVec(dx: number, dy: number): Point2D {
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

function buildRightAnglePath(prev: Point2D, corner: Point2D, next: Point2D, size = 13): string {
  const u1 = normalizeVec(prev.x - corner.x, prev.y - corner.y);
  const u2 = normalizeVec(next.x - corner.x, next.y - corner.y);
  const p1 = { x: corner.x + u1.x * size, y: corner.y + u1.y * size };
  const p2 = {
    x: corner.x + (u1.x + u2.x) * size,
    y: corner.y + (u1.y + u2.y) * size,
  };
  const p3 = { x: corner.x + u2.x * size, y: corner.y + u2.y * size };
  return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} L ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} L ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`;
}

function buildTickPaths(a: Point2D, b: Point2D, count: number): string[] {
  if (count <= 0) return [];
  const t = normalizeVec(b.x - a.x, b.y - a.y);
  const n = { x: -t.y, y: t.x };
  const anchor = { x: a.x + (b.x - a.x) * 0.3, y: a.y + (b.y - a.y) * 0.3 };
  const halfTick = 6.5;
  const offsets = count === 1 ? [0] : [-4, 4];
  return offsets.map((off) => {
    const cx = anchor.x + t.x * off;
    const cy = anchor.y + t.y * off;
    return `M ${(cx - n.x * halfTick).toFixed(1)} ${(cy - n.y * halfTick).toFixed(1)} L ${(cx + n.x * halfTick).toFixed(1)} ${(cy + n.y * halfTick).toFixed(1)}`;
  });
}

function buildParallelArrowPaths(start: Point2D, end: Point2D, count: number): string[] {
  if (count <= 0) return [];
  const t = normalizeVec(end.x - start.x, end.y - start.y);
  const n = { x: -t.y, y: t.x };
  const anchor = { x: start.x + (end.x - start.x) * 0.62, y: start.y + (end.y - start.y) * 0.62 };
  const offsets = count === 1 ? [0] : [-5, 5];
  return offsets.map((off) => {
    const tipX = anchor.x + t.x * (off + 4.5);
    const tipY = anchor.y + t.y * (off + 4.5);
    const tailX = anchor.x + t.x * (off - 4.5);
    const tailY = anchor.y + t.y * (off - 4.5);
    const leftX = tailX + n.x * 5;
    const leftY = tailY + n.y * 5;
    const rightX = tailX - n.x * 5;
    const rightY = tailY - n.y * 5;
    return `M ${leftX.toFixed(1)} ${leftY.toFixed(1)} L ${tipX.toFixed(1)} ${tipY.toFixed(1)} L ${rightX.toFixed(1)} ${rightY.toFixed(1)}`;
  });
}

const QuadDiagramSvg: React.FC<{
  baseVertices: [Point2D, Point2D, Point2D, Point2D];
  rotationDeg: number;
  rightAngleVertexIndices: number[];
  edgeTickCounts: [number, number, number, number];
  edgeParallelArrows: [number, number, number, number];
  diagonalStartIdx?: 0 | 1;
  visualCue: U2VisualCue;
  solved: boolean;
  compact?: boolean;
}> = ({
  baseVertices,
  rotationDeg,
  rightAngleVertexIndices,
  edgeTickCounts,
  edgeParallelArrows,
  diagonalStartIdx,
  visualCue,
  solved,
  compact = false,
}) => {
  const uid = useId();
  const turfId = `${uid}-turf`;
  const center: Point2D = { x: 180, y: 125 };
  const pts = baseVertices.map((v) => rotatePointDeg(v, center, rotationDeg)) as [
    Point2D,
    Point2D,
    Point2D,
    Point2D,
  ];

  // 統一對邊箭頭方向：0->1 配 3->2；1->2 配 0->3
  const edgeDirPairs: [Point2D, Point2D][] = [
    [pts[0], pts[1]],
    [pts[1], pts[2]],
    [pts[3], pts[2]],
    [pts[0], pts[3]],
  ];

  const isCalibGlow = visualCue === 'turf_calibration_glow';
  const isParallelFlash = visualCue === 'parallel_pair_flash';
  const isFenceFlash = visualCue === 'fence_corner_flash';
  const isSplitPulse = visualCue === 'diagonal_split_pulse';

  // 若為 S4 對角線剪裁且已答對或觸發分裂提示，微幅拉開兩半三角形視覺
  let splitShift1: Point2D = { x: 0, y: 0 };
  let splitShift2: Point2D = { x: 0, y: 0 };
  if (diagonalStartIdx !== undefined && (solved || isSplitPulse)) {
    const a = pts[diagonalStartIdx];
    const c = pts[(diagonalStartIdx + 2) % 4];
    const b = pts[(diagonalStartIdx + 1) % 4];
    const t = normalizeVec(c.x - a.x, c.y - a.y);
    const n = { x: -t.y, y: t.x };
    const sideSign = (b.x - a.x) * n.x + (b.y - a.y) * n.y >= 0 ? 1 : -1;
    const dist = solved ? 9 : 4;
    splitShift1 = { x: n.x * sideSign * dist, y: n.y * sideSign * dist };
    splitShift2 = { x: -splitShift1.x, y: -splitShift1.y };
  }

  return (
    <svg
      viewBox="0 0 360 250"
      data-visual-cue={visualCue}
      className={compact ? 'w-full h-full' : 'w-full max-w-[380px] xl:max-w-[440px] h-auto'}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={turfId} x1="0" y1="0" x2="360" y2="250" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14532d" />
          <stop offset="100%" stopColor="#166534" />
        </linearGradient>
      </defs>

      {/* 棒球場草皮底板 */}
      <rect x="6" y="6" width="348" height="238" rx="22" fill={`url(#${turfId})`} stroke="#86efac" strokeWidth="2.5" />
      <g opacity="0.16" stroke="#dcfce7" strokeWidth="14">
        <line x1="20" y1="45" x2="340" y2="45" />
        <line x1="20" y1="100" x2="340" y2="100" />
        <line x1="20" y1="155" x2="340" y2="155" />
        <line x1="20" y1="210" x2="340" y2="210" />
      </g>

      {/* 旋轉校準框發亮動畫（針對 45° 正方形迷思） */}
      {isCalibGlow && (
        <g transform={`rotate(${rotationDeg} 180 125)`} className="atlas-glow-pulse">
          <rect
            x="92"
            y="42"
            width="176"
            height="166"
            rx="14"
            fill="none"
            stroke="#fde047"
            strokeWidth="3.5"
            strokeDasharray="8 6"
          />
        </g>
      )}

      {/* S4 對角線雙半區分顯 vs 一般四邊形 */}
      {diagonalStartIdx !== undefined ? (
        <>
          {(() => {
            const a = pts[diagonalStartIdx];
            const b = pts[(diagonalStartIdx + 1) % 4];
            const c = pts[(diagonalStartIdx + 2) % 4];
            const d = pts[(diagonalStartIdx + 3) % 4];
            const tri1 = [a, b, c]
              .map((p) => `${(p.x + splitShift1.x).toFixed(1)},${(p.y + splitShift1.y).toFixed(1)}`)
              .join(' ');
            const tri2 = [a, c, d]
              .map((p) => `${(p.x + splitShift2.x).toFixed(1)},${(p.y + splitShift2.y).toFixed(1)}`)
              .join(' ');
            return (
              <>
                <polygon
                  points={tri1}
                  fill="#22c55e"
                  fillOpacity="0.45"
                  stroke="#ffffff"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                  className="transition-all duration-300"
                />
                <polygon
                  points={tri2}
                  fill="#38bdf8"
                  fillOpacity="0.38"
                  stroke="#ffffff"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                  className="transition-all duration-300"
                />
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={c.x}
                  y2={c.y}
                  stroke="#f43f5e"
                  strokeWidth="3.8"
                  strokeDasharray="8 5"
                  strokeLinecap="round"
                />
              </>
            );
          })()}
        </>
      ) : (
        <polygon
          points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
          fill={solved ? '#22c55e' : '#4ade80'}
          fillOpacity={solved ? '0.42' : '0.28'}
          stroke={isFenceFlash ? '#fbbf24' : '#ffffff'}
          strokeWidth={isFenceFlash ? '4.5' : '3.5'}
          strokeLinejoin="round"
          className={isFenceFlash ? 'animate-pulse' : ''}
        />
      )}

      {/* 平行邊高亮閃爍配對提示 */}
      {isParallelFlash &&
        edgeParallelArrows.map((arrows, idx) => {
          if (arrows <= 0) return null;
          const p1 = pts[idx];
          const p2 = pts[(idx + 1) % 4];
          return (
            <line
              key={`pf-${idx}`}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={arrows === 1 ? '#fde047' : '#38bdf8'}
              strokeWidth="6"
              strokeLinecap="round"
              className="animate-pulse"
            />
          );
        })}

      {/* 直角方框記號 */}
      {rightAngleVertexIndices.map((vIdx) => {
        const prev = pts[(vIdx + 3) % 4];
        const curr = pts[vIdx];
        const next = pts[(vIdx + 1) % 4];
        return (
          <path
            key={`ra-${vIdx}`}
            d={buildRightAnglePath(prev, curr, next, compact ? 10 : 13)}
            fill="none"
            stroke={isCalibGlow || isFenceFlash ? '#fde047' : '#fef08a'}
            strokeWidth={isCalibGlow ? '3.4' : '2.4'}
            strokeLinejoin="miter"
            className={isCalibGlow ? 'animate-pulse' : ''}
          />
        );
      })}

      {/* 等長短線記號 */}
      {edgeTickCounts.map((cnt, idx) => {
        if (cnt <= 0) return null;
        const paths = buildTickPaths(pts[idx], pts[(idx + 1) % 4], cnt);
        return (
          <g key={`tk-${idx}`}>
            {paths.map((d, k) => (
              <path
                key={k}
                d={d}
                stroke="#f8fafc"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            ))}
          </g>
        );
      })}

      {/* 平行箭頭記號 */}
      {edgeParallelArrows.map((cnt, idx) => {
        if (cnt <= 0) return null;
        const [start, end] = edgeDirPairs[idx];
        const paths = buildParallelArrowPaths(start, end, cnt);
        return (
          <g key={`pa-${idx}`}>
            {paths.map((d, k) => (
              <path
                key={k}
                d={d}
                fill="none"
                stroke={cnt === 1 ? '#fde047' : '#38bdf8'}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </g>
        );
      })}

      {/* 頂點白點 */}
      {!compact &&
        pts.map((p, idx) => (
          <circle
            key={`v-${idx}`}
            cx={p.x}
            cy={p.y}
            r="4.2"
            fill={isFenceFlash ? '#fbbf24' : '#ffffff'}
            stroke="#14532d"
            strokeWidth="1.8"
          />
        ))}

      {/* 右下傾角標記（強化「旋轉不改性質」空間感） */}
      {!compact && (
        <g transform="translate(278 214)">
          <rect x="0" y="0" width="66" height="22" rx="11" fill="#052e16" fillOpacity="0.82" stroke="#86efac" strokeWidth="1.2" />
          <text x="33" y="15" textAnchor="middle" fill="#dcfce7" fontSize="11" fontWeight="800">
            傾角 {rotationDeg}°
          </text>
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 4. Stage 1：球場白線校準（垂直與平行 SVG＋互動）
 * ============================================================================ */

const Stage1LinesSvg: React.FC<{
  question: U2Stage1Question;
  selectedOptionId: string | null;
  visualCue: U2VisualCue;
  showSetSquare: boolean;
  solved: boolean;
}> = ({ question, selectedOptionId, visualCue, showSetSquare, solved }) => {
  const uid = useId();
  const turfId = `${uid}-s1turf`;
  const isBendRetract = visualCue === 'measure_line_bend_retract';
  const isParallelFlash = visualCue === 'parallel_pair_flash';

  return (
    <svg
      viewBox="0 0 380 250"
      data-visual-cue={visualCue}
      className="w-full max-w-[400px] xl:max-w-[460px] h-auto"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={turfId} x1="0" y1="0" x2="380" y2="250" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14532d" />
          <stop offset="100%" stopColor="#166534" />
        </linearGradient>
      </defs>

      <rect x="6" y="6" width="368" height="238" rx="22" fill={`url(#${turfId})`} stroke="#86efac" strokeWidth="2.5" />

      {question.kind === 'perpendicular_pair' && (
        <g>
          {question.lines.map((lineSpec, idx) => {
            const col = idx % 2;
            const row = Math.floor(idx / 2);
            const cx = col === 0 ? 105 : 275;
            const cy = row === 0 ? 72 : 178;
            const isPicked = selectedOptionId === lineSpec.id;
            const rot = question.rotationDeg;
            const rad = (lineSpec.angleDeg * Math.PI) / 180;
            const halfLen = 40;
            const dx = Math.cos(rad) * halfLen;
            const dy = -Math.sin(rad) * halfLen;
            return (
              <g key={lineSpec.id}>
                <rect
                  x={cx - 72}
                  y={cy - 44}
                  width="144"
                  height="88"
                  rx="14"
                  fill={isPicked ? '#065f46' : '#052e16'}
                  fillOpacity="0.62"
                  stroke={isPicked ? '#fbbf24' : '#4ade80'}
                  strokeWidth={isPicked ? '2.8' : '1.4'}
                />
                <g transform={`rotate(${rot} ${cx} ${cy})`}>
                  {/* 基準白線 */}
                  <line
                    x1={cx - 44}
                    y1={cy}
                    x2={cx + 44}
                    y2={cy}
                    stroke="#ffffff"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                  {/* 相交白線 */}
                  <line
                    x1={cx - dx}
                    y1={cy - dy}
                    x2={cx + dx}
                    y2={cy + dy}
                    stroke="#38bdf8"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                  {/* 可選輔助三角板（僅畫出 90° 基準直角參考虛影，絕不提前揭曉答案） */}
                  {showSetSquare && (
                    <polygon
                      points={`${cx},${cy} ${cx + 24},${cy} ${cx},${cy - 24}`}
                      fill="#fde047"
                      fillOpacity="0.3"
                      stroke="#fde047"
                      strokeWidth="1.6"
                      strokeDasharray="3 2"
                    />
                  )}
                  {/* 答對後補上標準直角方框 */}
                  {solved && lineSpec.isPerpendicular && (
                    <rect x={cx} y={cy - 12} width="12" height="12" fill="none" stroke="#fde047" strokeWidth="2.5" />
                  )}
                </g>
                <circle cx={cx - 54} cy={cy - 27} r="12" fill="#f8fafc" />
                <text x={cx - 54} y={cy - 22} textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="900">
                  {lineSpec.label}
                </text>
              </g>
            );
          })}
        </g>
      )}

      {question.kind === 'parallel_common_perp' && (
        <g transform={`rotate(${question.rotationDeg} 190 125)`}>
          {/* 紅色共同參考線 */}
          <line x1="36" y1="125" x2="344" y2="125" stroke="#f43f5e" strokeWidth="4.2" strokeLinecap="round" />
          {question.lines.map((lineSpec, idx) => {
            const x = 80 + idx * 72;
            const tiltRad = ((lineSpec.angleDeg - 90) * Math.PI) / 180;
            const halfLen = 70;
            const dx = Math.sin(tiltRad) * halfLen;
            const dy = Math.cos(tiltRad) * halfLen;
            const highlight = (solved || isParallelFlash) && lineSpec.isPerpendicular;
            return (
              <g key={lineSpec.id}>
                <line
                  x1={x - dx}
                  y1={125 - dy}
                  x2={x + dx}
                  y2={125 + dy}
                  stroke={highlight ? '#fde047' : '#ffffff'}
                  strokeWidth={highlight ? '4.4' : '3.2'}
                  strokeLinecap="round"
                  className={isParallelFlash && lineSpec.isPerpendicular ? 'animate-pulse' : ''}
                />
                {lineSpec.isPerpendicular && (
                  <rect
                    x={x}
                    y={113}
                    width="12"
                    height="12"
                    fill="none"
                    stroke="#fde047"
                    strokeWidth="2.4"
                  />
                )}
                <g transform={`rotate(${-question.rotationDeg} ${x - dx * 0.85} ${125 - dy - 12})`}>
                  <circle cx={x - dx * 0.85} cy={125 - dy - 12} r="12" fill="#ffffff" />
                  <text
                    x={x - dx * 0.85}
                    y={125 - dy - 7}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="13"
                    fontWeight="900"
                  >
                    {lineSpec.label}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      )}

      {question.kind === 'parallel_distance_pick' && (
        <g transform={`rotate(${question.rotationDeg} 190 125)`}>
          {/* 上下兩條平行白線＋平行箭頭 */}
          <line x1="36" y1="74" x2="344" y2="74" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
          <line x1="36" y1="176" x2="344" y2="176" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
          <path d="M52 68 L60 74 L52 80" stroke="#fde047" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M52 170 L60 176 L52 182" stroke="#fde047" strokeWidth="2.6" fill="none" strokeLinecap="round" />

          {question.lines.map((seg) => {
            const x1 = seg.xTop ?? 120;
            const x2 = seg.xBottom ?? 120;
            const isPicked = selectedOptionId === seg.id;
            const bendThis = isBendRetract && isPicked && !seg.isPerpendicular;
            const midX = (x1 + x2) * 0.5;
            const midY = 125;

            return (
              <g key={seg.id}>
                {bendThis ? (
                  /* 測量紅線微微彎曲後收回的視覺後果 */
                  <path
                    d={`M ${x1} 74 Q ${midX + 20} ${midY} ${x2} 176`}
                    fill="none"
                    stroke="#fb7185"
                    strokeWidth="4"
                    strokeDasharray="6 4"
                    className="animate-pulse"
                  />
                ) : (
                  <line
                    x1={x1}
                    y1="74"
                    x2={x2}
                    y2="176"
                    stroke={
                      solved && seg.isPerpendicular
                        ? '#4ade80'
                        : isPicked
                          ? '#fbbf24'
                          : '#f43f5e'
                    }
                    strokeWidth={isPicked || (solved && seg.isPerpendicular) ? '4.4' : '3'}
                    strokeLinecap="round"
                  />
                )}
                {/* 垂直測距線標示直角方框 */}
                {seg.isPerpendicular && (
                  <>
                    <rect x={x1} y={74} width="12" height="12" fill="none" stroke="#fde047" strokeWidth="2.3" />
                    <rect x={x2} y={164} width="12" height="12" fill="none" stroke="#fde047" strokeWidth="2.3" />
                  </>
                )}
                <g transform={`rotate(${-question.rotationDeg} ${midX} ${midY})`}>
                  <circle cx={midX} cy={midY} r="13" fill={isPicked ? '#fbbf24' : '#ffffff'} stroke="#0f172a" strokeWidth="1.5" />
                  <text x={midX} y={midY + 5} textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="900">
                    {seg.label}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      )}

      {question.kind === 'parallel_distance_value' && (
        <g transform={`rotate(${question.rotationDeg} 190 125)`}>
          <line x1="36" y1="74" x2="344" y2="74" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
          <line x1="36" y1="176" x2="344" y2="176" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
          <path d="M52 68 L60 74 L52 80" stroke="#fde047" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M52 170 L60 176 L52 182" stroke="#fde047" strokeWidth="2.6" fill="none" strokeLinecap="round" />

          {question.lines.map((seg, idx) => {
            const x1 = seg.xTop ?? 100;
            const x2 = seg.xBottom ?? 100;
            const midX = (x1 + x2) * 0.5;
            const midY = 125;
            const isSlant = !seg.isPerpendicular;
            const isUnknown = idx === 2;
            const bendThis = isBendRetract && isSlant;

            return (
              <g key={seg.id}>
                {bendThis ? (
                  <path
                    d={`M ${x1} 74 Q ${midX + 20} ${midY} ${x2} 176`}
                    fill="none"
                    stroke="#fb7185"
                    strokeWidth="4"
                    strokeDasharray="6 4"
                    className="animate-pulse"
                  />
                ) : (
                  <line
                    x1={x1}
                    y1="74"
                    x2={x2}
                    y2="176"
                    stroke={isUnknown ? '#38bdf8' : isSlant ? '#fb7185' : '#fde047'}
                    strokeWidth={isUnknown ? '4.2' : '3.4'}
                    strokeDasharray={isUnknown && !solved ? '6 4' : undefined}
                    className={isParallelFlash && seg.isPerpendicular ? 'animate-pulse' : ''}
                  />
                )}
                {seg.isPerpendicular && (
                  <>
                    <rect x={x1} y={74} width="11" height="11" fill="none" stroke="#fde047" strokeWidth="2.2" />
                    <rect x={x2} y={165} width="11" height="11" fill="none" stroke="#fde047" strokeWidth="2.2" />
                  </>
                )}
                <g transform={`rotate(${-question.rotationDeg} ${midX} ${midY})`}>
                  <rect
                    x={midX - 34}
                    y={midY - 13}
                    width="68"
                    height="26"
                    rx="10"
                    fill={isUnknown ? '#0284c7' : isSlant ? '#9f1239' : '#0f172a'}
                    stroke="#ffffff"
                    strokeWidth="1.6"
                  />
                  <text x={midX} y={midY + 5} textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">
                    {isUnknown && solved ? `${question.knownPerpMeters} 公尺` : seg.label}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      )}

      {/* 右下傾角標籤 */}
      <g transform="translate(298 216)">
        <rect x="0" y="0" width="66" height="22" rx="11" fill="#052e16" fillOpacity="0.82" stroke="#86efac" strokeWidth="1.2" />
        <text x="33" y="15" textAnchor="middle" fill="#dcfce7" fontSize="11" fontWeight="800">
          傾角 {question.rotationDeg}°
        </text>
      </g>
    </svg>
  );
};

export const MathU2Stage1: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = G4S2_MATH_U2_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<U2Stage1Question[]>(() => generateU2Stage1Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [showSetSquare, setShowSetSquare] = useState(false);
  const [visualCue, setVisualCue] = useState<U2VisualCue>('none');
  const [feedback, setFeedback] = useState<{ tone: 'info' | 'hint' | 'success'; text: React.ReactNode } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const current = tasks[stepIdx];

  const resetStep = (nextIdx: number, openMission = false) => {
    setStepIdx(nextIdx);
    setSelectedId(null);
    setStepSolved(false);
    setShowSetSquare(false);
    setVisualCue('none');
    setFeedback(null);
    setShowMission(openMission);
  };

  const handleReplayNewRound = () => {
    prevSigsRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateU2Stage1Round(rng, prevSigsRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    resetStep(0, true);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (!selectedId) {
      setFeedback({ tone: 'hint', text: '請先從右邊點選一個答案，再按下「送出檢驗」喔！' });
      return;
    }
    const res = evaluateU2Stage1Answer(current, selectedId);
    if (res.passed) {
      setStepSolved(true);
      setVisualCue('none');
      setFeedback({ tone: 'success', text: current.successDetail });
      return;
    }
    markMistake(unit.id, stageMeta.id, res.misconceptionTag ?? 's1_general');
    setVisualCue(res.visualCue);
    setFeedback({ tone: 'hint', text: res.hint ?? '再仔細觀察直角記號與平行線的方向喔！' });
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      resetStep(stepIdx + 1, false);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={1}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={current.prompt}
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <>
          <div className="text-sm xl:text-base font-bold text-slate-600 flex items-center gap-2">
            {current.kind === 'perpendicular_pair' && !stepSolved && (
              <button
                type="button"
                onClick={() => setShowSetSquare((v) => !v)}
                className={`touch-target px-4 py-2 rounded-xl border-2 text-sm font-black cursor-pointer flex items-center gap-1.5 ${
                  showSetSquare
                    ? 'bg-amber-200 border-amber-500 text-slate-900'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Ruler className="w-4 h-4" />
                <span>{showSetSquare ? '收起直角三角板' : '套用直角三角板比對'}</span>
              </button>
            )}
            <span>
              {stepSolved
                ? '白線校準通過！前往下一個測繪任務。'
                : selectedId
                  ? '已選取答案，按下「送出檢驗」確認！'
                  : '仔細觀察左側草皮圖形，點選右側答案。'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!stepSolved ? (
              <button
                id="btn-u2-s1-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white font-black text-lg shadow-[0_4px_0_#14532d] cursor-pointer flex items-center gap-2"
              >
                <Check className="w-5 h-5" />
                <span>送出檢驗</span>
              </button>
            ) : (
              <button
                id="btn-u2-s1-next"
                type="button"
                onClick={handleAdvance}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-lg shadow-[0_4px_0_#b45309] cursor-pointer flex items-center gap-2"
              >
                <span>{stepIdx < tasks.length - 1 ? '下一題' : '領取本關徽章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 1・${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="棒球場白線校準任務"
            onStart={() => setShowMission(false)}
          >
            <p>{current.scenario}</p>
            <p className="font-black text-emerald-900">{current.prompt}</p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={stageMeta.title}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="首席球場設計師的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 items-center max-h-full">
        <div className="lg:col-span-6 bg-white rounded-3xl border-2 border-emerald-200 p-3 shadow-xs flex flex-col items-center justify-center">
          <Stage1LinesSvg
            question={current}
            selectedOptionId={selectedId}
            visualCue={visualCue}
            showSetSquare={showSetSquare}
            solved={stepSolved}
          />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-2.5">
          <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl px-4 py-2.5 text-sm xl:text-base font-bold text-emerald-950">
            {current.scenario}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {current.options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isRightRevealed = stepSolved && opt.id === current.correctOptionId;
              return (
                <button
                  key={opt.id}
                  data-testid={`u2-s1-opt-${idx}`}
                  type="button"
                  disabled={stepSolved}
                  onClick={() => {
                    setSelectedId(opt.id);
                    setVisualCue('none');
                  }}
                  className={`pit-btn rounded-2xl border-2 px-4 py-3 text-left font-black text-base xl:text-lg cursor-pointer flex items-center gap-2.5 ${
                    isRightRevealed
                      ? 'bg-emerald-100 border-emerald-600 text-emerald-950 shadow-[0_3px_0_#15803d]'
                      : isSelected
                        ? 'bg-amber-100 border-amber-500 text-slate-950 shadow-[0_3px_0_#d97706]'
                        : 'bg-white hover:bg-emerald-50 border-slate-300 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <span className="w-8 h-8 rounded-xl bg-slate-900 text-white text-sm font-black flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </StageLayout>
  );
};

/* ============================================================================
 * 5. Stage 2：內野形狀分類站（五種四邊形辨識，含 45° 正方形與直角梯形）
 * ============================================================================ */

export const MathU2Stage2: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = G4S2_MATH_U2_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<U2Stage2Question[]>(() => generateU2Stage2Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedId, setSelectedId] = useState<U2QuadKind | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [visualCue, setVisualCue] = useState<U2VisualCue>('none');
  const [feedback, setFeedback] = useState<{ tone: 'info' | 'hint' | 'success'; text: React.ReactNode } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const current = tasks[stepIdx];

  const resetStep = (nextIdx: number, openMission = false) => {
    setStepIdx(nextIdx);
    setSelectedId(null);
    setStepSolved(false);
    setVisualCue('none');
    setFeedback(null);
    setShowMission(openMission);
  };

  const handleReplayNewRound = () => {
    prevSigsRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateU2Stage2Round(rng, prevSigsRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    resetStep(0, true);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (!selectedId) {
      setFeedback({ tone: 'hint', text: '請先從右邊點選四邊形名稱，再按下「送出分類」喔！' });
      return;
    }
    const res = evaluateU2Stage2Answer(current, selectedId);
    if (res.passed) {
      setStepSolved(true);
      setVisualCue('none');
      setFeedback({ tone: 'success', text: current.successDetail });
      return;
    }
    markMistake(unit.id, stageMeta.id, res.misconceptionTag ?? 's2_general');
    setVisualCue(res.visualCue);
    setFeedback({ tone: 'hint', text: res.hint ?? '再看一次直角方框、等長短線與平行箭頭喔！' });
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      resetStep(stepIdx + 1, false);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={2}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={current.prompt}
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <>
          <div className="flex items-center gap-3 text-xs xl:text-sm font-extrabold text-slate-600 flex-wrap">
            <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
              <span className="w-3 h-3 border-2 border-amber-500 inline-block" /> 直角記號
            </span>
            <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
              <span>｜</span> 等長短線
            </span>
            <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
              <span className="text-amber-600">▸</span> 平行箭頭
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!stepSolved ? (
              <button
                id="btn-u2-s2-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-sky-700 hover:bg-sky-600 text-white font-black text-lg shadow-[0_4px_0_#075985] cursor-pointer flex items-center gap-2"
              >
                <Check className="w-5 h-5" />
                <span>送出分類</span>
              </button>
            ) : (
              <button
                id="btn-u2-s2-next"
                type="button"
                onClick={handleAdvance}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-lg shadow-[0_4px_0_#b45309] cursor-pointer flex items-center gap-2"
              >
                <span>{stepIdx < tasks.length - 1 ? '下一題' : '領取本關徽章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 2・${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="內野五形分類站"
            onStart={() => setShowMission(false)}
          >
            <p>{current.scenario}</p>
            <p className="font-black text-sky-900">{current.prompt}</p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={stageMeta.title}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="首席球場設計師的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 items-center max-h-full">
        <div className="lg:col-span-6 bg-white rounded-3xl border-2 border-sky-200 p-3 shadow-xs flex items-center justify-center">
          <QuadDiagramSvg
            baseVertices={current.baseVertices}
            rotationDeg={current.rotationDeg}
            rightAngleVertexIndices={current.rightAngleVertexIndices}
            edgeTickCounts={current.edgeTickCounts}
            edgeParallelArrows={current.edgeParallelArrows}
            visualCue={visualCue}
            solved={stepSolved}
          />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-2.5">
          <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl px-4 py-2.5 text-sm xl:text-base font-bold text-sky-950">
            {current.scenario}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {current.options.map((opt, idx) => {
              const kind = opt.id as U2QuadKind;
              const isSelected = selectedId === kind;
              const isRightRevealed = stepSolved && kind === current.correctOptionId;
              return (
                <button
                  key={opt.id}
                  data-testid={`u2-s2-opt-${idx}`}
                  type="button"
                  disabled={stepSolved}
                  onClick={() => {
                    setSelectedId(kind);
                    setVisualCue('none');
                  }}
                  className={`pit-btn rounded-2xl border-2 px-4 py-4 text-left font-black text-lg xl:text-xl cursor-pointer flex items-center gap-2.5 ${
                    isRightRevealed
                      ? 'bg-emerald-100 border-emerald-600 text-emerald-950 shadow-[0_3px_0_#15803d]'
                      : isSelected
                        ? 'bg-amber-100 border-amber-500 text-slate-950 shadow-[0_3px_0_#d97706]'
                        : 'bg-white hover:bg-sky-50 border-slate-300 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <span className="w-8 h-8 rounded-xl bg-slate-900 text-white text-sm font-black flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </StageLayout>
  );
};

/* ============================================================================
 * 6. Stage 3：四邊形性質對決（包含關係 5 選多檢驗）
 * ============================================================================ */

const MINI_QUAD_SPECS: Readonly<
  Record<
    U2QuadKind,
    {
      verts: [Point2D, Point2D, Point2D, Point2D];
      rightIdx: number[];
      ticks: [number, number, number, number];
      arrows: [number, number, number, number];
    }
  >
> = {
  square: {
    verts: [{ x: 132, y: 77 }, { x: 228, y: 77 }, { x: 228, y: 173 }, { x: 132, y: 173 }],
    rightIdx: [0, 1, 2, 3],
    ticks: [1, 1, 1, 1],
    arrows: [1, 2, 1, 2],
  },
  rectangle: {
    verts: [{ x: 108, y: 84 }, { x: 252, y: 84 }, { x: 252, y: 166 }, { x: 108, y: 166 }],
    rightIdx: [0, 1, 2, 3],
    ticks: [2, 1, 2, 1],
    arrows: [1, 2, 1, 2],
  },
  parallelogram: {
    verts: [{ x: 132, y: 84 }, { x: 258, y: 84 }, { x: 228, y: 166 }, { x: 102, y: 166 }],
    rightIdx: [],
    ticks: [2, 1, 2, 1],
    arrows: [1, 2, 1, 2],
  },
  rhombus: {
    verts: [{ x: 180, y: 76 }, { x: 258, y: 125 }, { x: 180, y: 174 }, { x: 102, y: 125 }],
    rightIdx: [],
    ticks: [1, 1, 1, 1],
    arrows: [1, 2, 1, 2],
  },
  trapezoid: {
    verts: [{ x: 138, y: 80 }, { x: 222, y: 80 }, { x: 258, y: 170 }, { x: 102, y: 170 }],
    rightIdx: [],
    ticks: [0, 0, 0, 0],
    arrows: [1, 0, 1, 0],
  },
};

export const MathU2Stage3: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = G4S2_MATH_U2_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<U2Stage3Question[]>(() => generateU2Stage3Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedKinds, setSelectedKinds] = useState<U2QuadKind[]>([]);
  const [stepSolved, setStepSolved] = useState(false);
  const [visualCue, setVisualCue] = useState<U2VisualCue>('none');
  const [feedback, setFeedback] = useState<{ tone: 'info' | 'hint' | 'success'; text: React.ReactNode } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const current = tasks[stepIdx];

  const resetStep = (nextIdx: number, openMission = false) => {
    setStepIdx(nextIdx);
    setSelectedKinds([]);
    setStepSolved(false);
    setVisualCue('none');
    setFeedback(null);
    setShowMission(openMission);
  };

  const handleReplayNewRound = () => {
    prevSigsRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateU2Stage3Round(rng, prevSigsRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    resetStep(0, true);
  };

  const toggleKind = (kind: U2QuadKind) => {
    if (stepSolved) return;
    setVisualCue('none');
    setSelectedKinds((prev) =>
      prev.includes(kind) ? prev.filter((k) => k !== kind) : [...prev, kind]
    );
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    const res = evaluateU2Stage3Selection(current, selectedKinds);
    if (res.passed) {
      setStepSolved(true);
      setVisualCue('none');
      setFeedback({ tone: 'success', text: current.successDetail });
      return;
    }
    markMistake(unit.id, stageMeta.id, res.misconceptionTag ?? 's3_general');
    setVisualCue(res.visualCue);
    setFeedback({ tone: 'hint', text: res.hint ?? '再檢查一下每種四邊形的邊長、直角與平行對邊喔！' });
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      resetStep(stepIdx + 1, false);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={3}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={current.prompt}
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <>
          <div className="text-sm xl:text-base font-bold text-slate-700">
            已勾選 <strong className="text-violet-700">{selectedKinds.length}</strong> 種四邊形（可複選，點卡片切換選取）
          </div>

          <div className="flex items-center gap-3">
            {!stepSolved && selectedKinds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedKinds([]);
                  setVisualCue('none');
                }}
                className="pit-btn px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-extrabold text-base cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>清除勾選</span>
              </button>
            )}
            {!stepSolved ? (
              <button
                id="btn-u2-s3-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-violet-700 hover:bg-violet-600 text-white font-black text-lg shadow-[0_4px_0_#4c1d95] cursor-pointer flex items-center gap-2"
              >
                <Check className="w-5 h-5" />
                <span>送出性質檢驗</span>
              </button>
            ) : (
              <button
                id="btn-u2-s3-next"
                type="button"
                onClick={handleAdvance}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-lg shadow-[0_4px_0_#b45309] cursor-pointer flex items-center gap-2"
              >
                <span>{stepIdx < tasks.length - 1 ? '下一題' : '領取本關徽章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 3・${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="四邊形性質大對決"
            onStart={() => setShowMission(false)}
          >
            <p>{current.scenario}</p>
            <p className="font-black text-violet-900">{current.prompt}</p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={stageMeta.title}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="首席球場設計師的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
    >
      <div className="w-full flex flex-col gap-3 max-h-full">
        <div className="bg-violet-50 border-2 border-violet-200 rounded-2xl px-5 py-2.5 flex items-center justify-between gap-4">
          <p className="text-base xl:text-lg font-extrabold text-violet-950">{current.scenario}</p>
          <span className="shrink-0 text-xs xl:text-sm font-black bg-violet-700 text-white px-3 py-1 rounded-full">
            可多選所有符合形狀
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2.5 xl:gap-3.5">
          {U2_QUAD_ORDER.map((kind) => {
            const spec = MINI_QUAD_SPECS[kind];
            const isPicked = selectedKinds.includes(kind);
            const isExpected = current.expectedKinds.includes(kind);
            const cardCue: U2VisualCue =
              visualCue === 'fence_corner_flash' && kind === 'square'
                ? 'fence_corner_flash'
                : visualCue === 'parallel_pair_flash' &&
                    (kind === 'trapezoid' || kind === 'parallelogram')
                  ? 'parallel_pair_flash'
                  : 'none';

            return (
              <button
                key={kind}
                data-testid={`u2-s3-card-${kind}`}
                data-selected={isPicked ? 'true' : 'false'}
                type="button"
                disabled={stepSolved}
                onClick={() => toggleKind(kind)}
                className={`pit-btn rounded-2xl border-2 p-2.5 flex flex-col items-center gap-2 cursor-pointer transition-all ${
                  stepSolved && isExpected
                    ? 'bg-emerald-100 border-emerald-600 shadow-[0_4px_0_#15803d]'
                    : isPicked
                      ? 'bg-amber-100 border-amber-500 shadow-[0_4px_0_#d97706] -translate-y-0.5'
                      : cardCue !== 'none'
                        ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-400'
                        : 'bg-white hover:bg-violet-50 border-slate-300 shadow-[0_4px_0_#cbd5e1]'
                }`}
              >
                <div className="w-full aspect-[36/25] rounded-xl overflow-hidden">
                  <QuadDiagramSvg
                    baseVertices={spec.verts}
                    rotationDeg={kind === 'square' ? current.rotationDeg : 0}
                    rightAngleVertexIndices={spec.rightIdx}
                    edgeTickCounts={spec.ticks}
                    edgeParallelArrows={spec.arrows}
                    visualCue={cardCue}
                    solved={stepSolved && isExpected}
                    compact
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-5 h-5 rounded-md border-2 flex items-center justify-center text-xs font-black ${
                      isPicked
                        ? 'bg-violet-700 border-violet-700 text-white'
                        : 'bg-white border-slate-400 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-base xl:text-lg font-black text-slate-900">
                    {U2_QUAD_LABELS[kind]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </StageLayout>
  );
};

/* ============================================================================
 * 7. Stage 4：對角線草皮剪裁（分割與全等三角形，S-4-6）
 * ============================================================================ */

export const MathU2Stage4: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = G4S2_MATH_U2_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<U2Stage4Question[]>(() => generateU2Stage4Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [visualCue, setVisualCue] = useState<U2VisualCue>('none');
  const [feedback, setFeedback] = useState<{ tone: 'info' | 'hint' | 'success'; text: React.ReactNode } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const current = tasks[stepIdx];

  const resetStep = (nextIdx: number, openMission = false) => {
    setStepIdx(nextIdx);
    setSelectedId(null);
    setStepSolved(false);
    setVisualCue('none');
    setFeedback(null);
    setShowMission(openMission);
  };

  const handleReplayNewRound = () => {
    prevSigsRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateU2Stage4Round(rng, prevSigsRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    resetStep(0, true);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (!selectedId) {
      setFeedback({ tone: 'hint', text: '請先從右邊點選剪開後的三角形結果，再按下「模擬剪裁」喔！' });
      return;
    }
    const res = evaluateU2Stage4Answer(current, selectedId);
    if (res.passed) {
      setStepSolved(true);
      setVisualCue(res.visualCue);
      setFeedback({ tone: 'success', text: current.successDetail });
      return;
    }
    markMistake(unit.id, stageMeta.id, res.misconceptionTag ?? 's4_general');
    setVisualCue(res.visualCue);
    setFeedback({ tone: 'hint', text: res.hint ?? '再比比看兩半三角形的邊長和角度是不是能完全疊合喔！' });
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      resetStep(stepIdx + 1, false);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={4}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={current.prompt}
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <>
          <div className="flex items-center gap-2 text-sm xl:text-base font-bold text-slate-600">
            <Scissors className="w-4 h-4 text-rose-600" />
            <span>
              目前草皮：<strong>{current.quadLabel}</strong>（紅色虛線為剪裁對角線）
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!stepSolved ? (
              <button
                id="btn-u2-s4-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-teal-700 hover:bg-teal-600 text-white font-black text-lg shadow-[0_4px_0_#115e59] cursor-pointer flex items-center gap-2"
              >
                <Scissors className="w-5 h-5" />
                <span>模擬剪裁檢驗</span>
              </button>
            ) : (
              <button
                id="btn-u2-s4-next"
                type="button"
                onClick={handleAdvance}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-lg shadow-[0_4px_0_#b45309] cursor-pointer flex items-center gap-2"
              >
                <span>{stepIdx < tasks.length - 1 ? '下一題' : '領取本關徽章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 4・${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="對角線草皮全等剪裁"
            onStart={() => setShowMission(false)}
          >
            <p>{current.scenario}</p>
            <p className="font-black text-teal-900">{current.prompt}</p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={stageMeta.title}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="首席球場設計師的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 items-center max-h-full">
        <div className="lg:col-span-6 bg-white rounded-3xl border-2 border-teal-200 p-3 shadow-xs flex items-center justify-center">
          <QuadDiagramSvg
            baseVertices={current.svgVertices}
            rotationDeg={current.rotationDeg}
            rightAngleVertexIndices={current.rightAngleVertexIndices}
            edgeTickCounts={current.edgeTickCounts}
            edgeParallelArrows={current.edgeParallelArrows}
            diagonalStartIdx={current.diagStartIdx}
            visualCue={visualCue}
            solved={stepSolved}
          />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-2.5">
          <div className="bg-teal-50 border-2 border-teal-200 rounded-2xl px-4 py-2.5 text-sm xl:text-base font-bold text-teal-950">
            {current.scenario}
          </div>

          <div className="grid grid-cols-1 gap-2">
            {current.options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isRightRevealed = stepSolved && opt.id === current.correctOptionId;
              return (
                <button
                  key={opt.id}
                  data-testid={`u2-s4-opt-${idx}`}
                  type="button"
                  disabled={stepSolved}
                  onClick={() => {
                    setSelectedId(opt.id);
                    setVisualCue('none');
                  }}
                  className={`pit-btn rounded-2xl border-2 px-4 py-3 text-left font-black text-base xl:text-lg cursor-pointer flex items-center gap-3 ${
                    isRightRevealed
                      ? 'bg-emerald-100 border-emerald-600 text-emerald-950 shadow-[0_3px_0_#15803d]'
                      : isSelected
                        ? 'bg-amber-100 border-amber-500 text-slate-950 shadow-[0_3px_0_#d97706]'
                        : 'bg-white hover:bg-teal-50 border-slate-300 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <span className="w-8 h-8 rounded-xl bg-slate-900 text-white text-sm font-black flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </StageLayout>
  );
};

/* ============================================================================
 * 8. Stage 5：格點球場畫線師（8×6 整數 SVG 點陣互動選第 4 頂點）
 * ============================================================================ */

const GRID_CELL_PX = 54;
const GRID_PAD_PX = 30;
const GRID_SVG_W = (U2_GRID_COLS - 1) * GRID_CELL_PX + GRID_PAD_PX * 2;
const GRID_SVG_H = (U2_GRID_ROWS - 1) * GRID_CELL_PX + GRID_PAD_PX * 2;

const Stage5StadiumGridSvg: React.FC<{
  fixedPoints: [GridPoint2D, GridPoint2D, GridPoint2D];
  selectedD: GridPoint2D | null;
  onSelectD: (pt: GridPoint2D) => void;
  disabled: boolean;
  visualCue: U2VisualCue;
  solved: boolean;
}> = ({ fixedPoints, selectedD, onSelectD, disabled, visualCue, solved }) => {
  const uid = useId();
  const turfId = `${uid}-gridturf`;
  const [a, b, c] = fixedPoints;
  const toX = (gx: number) => GRID_PAD_PX + gx * GRID_CELL_PX;
  const toY = (gy: number) => GRID_PAD_PX + gy * GRID_CELL_PX;

  const isParallelFlash = visualCue === 'parallel_pair_flash';
  const isFenceFlash = visualCue === 'fence_corner_flash';

  return (
    <svg
      viewBox={`0 0 ${GRID_SVG_W} ${GRID_SVG_H}`}
      data-testid="u2-s5-grid-svg"
      data-visual-cue={visualCue}
      className="w-full max-w-[448px] xl:max-w-[500px] h-auto select-none"
    >
      <defs>
        <linearGradient id={turfId} x1="0" y1="0" x2={GRID_SVG_W} y2={GRID_SVG_H} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14532d" />
          <stop offset="100%" stopColor="#166534" />
        </linearGradient>
      </defs>

      <rect
        x="4"
        y="4"
        width={GRID_SVG_W - 8}
        height={GRID_SVG_H - 8}
        rx="20"
        fill={`url(#${turfId})`}
        stroke="#86efac"
        strokeWidth="2.5"
      />

      {/* 8×6 球場輔助格線 */}
      {Array.from({ length: U2_GRID_COLS }).map((_, x) => (
        <line
          key={`vx-${x}`}
          x1={toX(x)}
          y1={toY(0)}
          x2={toX(x)}
          y2={toY(U2_GRID_ROWS - 1)}
          stroke="#4ade80"
          strokeOpacity="0.22"
          strokeWidth="1.4"
        />
      ))}
      {Array.from({ length: U2_GRID_ROWS }).map((_, y) => (
        <line
          key={`hy-${y}`}
          x1={toX(0)}
          y1={toY(y)}
          x2={toX(U2_GRID_COLS - 1)}
          y2={toY(y)}
          stroke="#4ade80"
          strokeOpacity="0.22"
          strokeWidth="1.4"
        />
      ))}

      {/* 若已點選第 4 頂點 D，顯示圍出的四邊形草皮預覽 */}
      {selectedD && (
        <polygon
          data-testid="u2-s5-preview-quad"
          points={[a, b, c, selectedD].map((p) => `${toX(p.x)},${toY(p.y)}`).join(' ')}
          fill={solved ? '#22c55e' : isFenceFlash ? '#f59e0b' : '#38bdf8'}
          fillOpacity={solved ? '0.45' : '0.32'}
          stroke={solved ? '#fde047' : isParallelFlash || isFenceFlash ? '#fbbf24' : '#7dd3fc'}
          strokeWidth={isParallelFlash || isFenceFlash ? '4.5' : '3.5'}
          strokeLinejoin="round"
          className={isParallelFlash || isFenceFlash ? 'animate-pulse' : ''}
        />
      )}

      {/* 既有的兩條白線 A—B 與 B—C */}
      <polyline
        points={`${toX(a.x)},${toY(a.y)} ${toX(b.x)},${toY(b.y)} ${toX(c.x)},${toY(c.y)}`}
        fill="none"
        stroke="#ffffff"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* 8×6 互動格點（使用大點擊半徑 SVG <g role="button">，避免產生小尺寸 DOM <button>） */}
      {Array.from({ length: U2_GRID_ROWS }).map((_, y) =>
        Array.from({ length: U2_GRID_COLS }).map((__, x) => {
          const pt = { x, y };
          const fixedIdx = fixedPoints.findIndex((fp) => sameGridPoint(fp, pt));
          const isFixed = fixedIdx !== -1;
          const isPickedD = selectedD !== null && sameGridPoint(selectedD, pt);
          const cx = toX(x);
          const cy = toY(y);
          const labels = ['A', 'B', 'C'];

          if (isFixed) {
            return (
              <g key={`pt-${x}-${y}`} data-testid={`u2-s5-fixed-${labels[fixedIdx]}`}>
                <polygon
                  points={`${cx},${cy - 14} ${cx + 14},${cy} ${cx},${cy + 14} ${cx - 14},${cy}`}
                  fill="#fde047"
                  stroke="#052e16"
                  strokeWidth="2.4"
                />
                <text x={cx} y={cy + 5} textAnchor="middle" fill="#052e16" fontSize="13" fontWeight="900">
                  {labels[fixedIdx]}
                </text>
              </g>
            );
          }

          return (
            <g
              key={`pt-${x}-${y}`}
              role="button"
              tabIndex={disabled ? -1 : 0}
              data-testid={`u2-s5-grid-${x}-${y}`}
              data-selected={isPickedD ? 'true' : 'false'}
              aria-label={`球場格點第 ${x + 1} 欄第 ${y + 1} 列${isPickedD ? '（已選為頂點 D）' : ''}`}
              onClick={() => {
                if (!disabled) onSelectD(pt);
              }}
              onKeyDown={(e) => {
                if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSelectD(pt);
                }
              }}
              className={disabled ? 'cursor-default' : 'cursor-pointer focus:outline-none'}
            >
              {/* 48px 以上等價大觸控熱區 */}
              <circle cx={cx} cy={cy} r="24" fill="transparent" />
              {isPickedD ? (
                <>
                  <circle cx={cx} cy={cy} r="14" fill={solved ? '#22c55e' : '#38bdf8'} stroke="#ffffff" strokeWidth="2.8" />
                  <text x={cx} y={cy + 5} textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="900">
                    D
                  </text>
                </>
              ) : (
                <circle
                  cx={cx}
                  cy={cy}
                  r="5.5"
                  fill="#dcfce7"
                  fillOpacity="0.82"
                  stroke="#052e16"
                  strokeWidth="1.6"
                />
              )}
            </g>
          );
        })
      )}
    </svg>
  );
};

export const MathU2Stage5: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = G4S2_MATH_U2_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<U2Stage5Question[]>(() => generateU2Stage5Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedD, setSelectedD] = useState<GridPoint2D | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [visualCue, setVisualCue] = useState<U2VisualCue>('none');
  const [feedback, setFeedback] = useState<{ tone: 'info' | 'hint' | 'success'; text: React.ReactNode } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const current = tasks[stepIdx];

  const resetStep = (nextIdx: number, openMission = false) => {
    setStepIdx(nextIdx);
    setSelectedD(null);
    setStepSolved(false);
    setVisualCue('none');
    setFeedback(null);
    setShowMission(openMission);
  };

  const handleReplayNewRound = () => {
    prevSigsRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateU2Stage5Round(rng, prevSigsRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    resetStep(0, true);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (!selectedD) {
      setFeedback({
        tone: 'hint',
        text: '請先在左側 8×6 球場格點中點選第 4 個頂點 D，再按下「球場驗收」喔！',
      });
      return;
    }
    const [a, b, c] = current.fixedPoints;
    const res = evaluateU2GridQuad(a, b, c, selectedD, current.targetKind);
    if (res.passed) {
      setStepSolved(true);
      setVisualCue('none');
      setFeedback({ tone: 'success', text: current.successDetail });
      return;
    }
    markMistake(unit.id, stageMeta.id, res.misconceptionTag ?? 's5_general');
    setVisualCue(res.visualCue);
    setFeedback({ tone: 'hint', text: res.hint ?? '換一個格點試試看，記得檢查對邊有沒有平行喔！' });
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      resetStep(stepIdx + 1, false);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={5}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={current.prompt}
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <>
          <div className="text-sm xl:text-base font-bold text-slate-700">
            目標形狀：<strong className="text-emerald-800">{current.targetLabel}</strong>
            {selectedD ? `（已點選第 ${selectedD.x + 1} 欄、第 ${selectedD.y + 1} 列）` : '（尚未點選頂點 D）'}
          </div>

          <div className="flex items-center gap-3">
            {!stepSolved && selectedD && (
              <button
                id="btn-u2-s5-clear"
                type="button"
                onClick={() => {
                  setSelectedD(null);
                  setVisualCue('none');
                }}
                className="pit-btn px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-extrabold text-base cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重選頂點</span>
              </button>
            )}
            {!stepSolved ? (
              <button
                id="btn-u2-s5-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-black text-lg shadow-[0_4px_0_#92400e] cursor-pointer flex items-center gap-2"
              >
                <Check className="w-5 h-5" />
                <span>球場畫線驗收</span>
              </button>
            ) : (
              <button
                id="btn-u2-s5-next"
                type="button"
                onClick={handleAdvance}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] cursor-pointer flex items-center gap-2"
              >
                <span>{stepIdx < tasks.length - 1 ? '下一題' : '領取金盃徽章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 5・${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="8×6 格點球場畫線師"
            onStart={() => setShowMission(false)}
          >
            <p>{current.scenario}</p>
            <p className="font-black text-amber-900">{current.prompt}</p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={stageMeta.title}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="首席球場設計師的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 items-center max-h-full">
        <div className="lg:col-span-7 bg-white rounded-3xl border-2 border-emerald-300 p-3 shadow-xs flex items-center justify-center">
          <Stage5StadiumGridSvg
            fixedPoints={current.fixedPoints}
            selectedD={selectedD}
            onSelectD={(pt) => {
              setSelectedD(pt);
              setVisualCue('none');
            }}
            disabled={stepSolved}
            visualCue={visualCue}
            solved={stepSolved}
          />
        </div>

        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-amber-900 font-black text-base">
              <Sparkles className="w-5 h-5 text-amber-600" />
              <span>設計任務單</span>
            </div>
            <p className="text-sm xl:text-base font-bold text-slate-800 leading-relaxed">
              {current.scenario}
            </p>
            <div className="bg-white rounded-xl border border-amber-200 px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-600">指定完成形狀</span>
              <span className="text-lg xl:text-xl font-black text-emerald-800">
                {current.targetLabel}
              </span>
            </div>
          </div>

          <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 space-y-1.5 text-sm font-bold text-slate-700">
            <div className="font-black text-slate-900">畫線操作說明</div>
            <div>1. 黃色鑽石 A、B、C 是球場已定好的三個頂點。</div>
            <div>2. 直接點選草皮上的白色圓點，設定第 4 個頂點 D。</div>
            <div>3. 確認圍出的形狀符合條件後，按下「球場畫線驗收」！</div>
          </div>
        </div>
      </div>
    </StageLayout>
  );
};

export const MATH_U2_STAGE_COMPONENTS: Record<string, React.ComponentType<StageProps>> = {
  'stage-1': MathU2Stage1,
  'stage-2': MathU2Stage2,
  'stage-3': MathU2Stage3,
  'stage-4': MathU2Stage4,
  'stage-5': MathU2Stage5,
};

export type { UnitManifest, RngFn };
