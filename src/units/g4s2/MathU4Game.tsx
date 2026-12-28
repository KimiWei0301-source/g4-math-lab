import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronRight,
  Flag,
  Grid3X3,
  Lock,
  Search,
  Shield,
  Sparkles,
  Trophy,
  Zap,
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
  evaluateU4Stage1Answer,
  evaluateU4Stage2Answer,
  evaluateU4Stage3Answer,
  evaluateU4Stage4Answer,
  evaluateU4Stage5Answer,
  G4S2_MATH_U4_STAGES,
  generateU4Stage1Round,
  generateU4Stage2Round,
  generateU4Stage3Round,
  generateU4Stage4Round,
  generateU4Stage5Round,
  U4_FLAG_SYMBOLS,
  type U4FlagSymbol,
  type U4GrowthPatternKind,
  type U4Stage1Question,
  type U4Stage2Question,
  type U4Stage3Question,
  type U4Stage4Question,
  type U4Stage5Question,
  type U4VisualCue,
} from './mathU4Patterns';

/* ============================================================================
 * 1. 單元標章與 16∶9 封面原創 SVG（零 <title>、全面使用 useId()）
 * ============================================================================ */

export const MathU4EmblemSvg: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId();
  const gradId = `${uid}-emblem`;
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#312e81" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="14" fill={`url(#${gradId})`} stroke="#a5b4fc" strokeWidth="3" />
      {/* 星狐能源六角護盾 */}
      <polygon
        points="32,11 49,21 49,43 32,53 15,43 15,21"
        fill="#6366f1"
        fillOpacity="0.32"
        stroke="#e0e7ff"
        strokeWidth="2.4"
      />
      {/* 彩旗三色循環節奏點 */}
      <circle cx="22" cy="32" r="4.5" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="4.5" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.5" />
      <circle cx="42" cy="32" r="4.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
      {/* 上下能源階梯條 */}
      <rect x="24" y="20" width="16" height="3.5" rx="1.8" fill="#fde047" />
      <rect x="20" y="41" width="24" height="3.5" rx="1.8" fill="#34d399" />
    </svg>
  );
};

export const MathU4CoverSvg: React.FC<{ className?: string }> = ({
  className = 'w-full h-full',
}) => {
  const uid = useId();
  const bgId = `${uid}-coverbg`;
  return (
    <svg
      viewBox="0 0 320 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="320" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#3730a3" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#${bgId})`} />
      {/* 頂部 F1 賽道彩旗循環繩 */}
      <path d="M12 24 Q160 44 308 24" stroke="#c7d2fe" strokeWidth="2.4" fill="none" />
      {[
        { x: 34, c: '#ef4444' },
        { x: 74, c: '#3b82f6' },
        { x: 114, c: '#f59e0b' },
        { x: 154, c: '#ef4444' },
        { x: 194, c: '#3b82f6' },
        { x: 234, c: '#f59e0b' },
        { x: 274, c: '#ef4444' },
      ].map((f, idx) => (
        <polygon
          key={idx}
          points={`${f.x},29 ${f.x + 24},29 ${f.x + 12},56`}
          fill={f.c}
          stroke="#ffffff"
          strokeWidth="1.6"
        />
      ))}

      {/* 左下能源階梯方塊陣列 */}
      <g transform="translate(26 84)">
        <rect x="0" y="56" width="18" height="18" rx="3" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />
        <rect x="26" y="56" width="18" height="18" rx="3" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />
        <rect x="26" y="34" width="18" height="18" rx="3" fill="#818cf8" stroke="#e0e7ff" strokeWidth="1.5" />
        <rect x="52" y="56" width="18" height="18" rx="3" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />
        <rect x="52" y="34" width="18" height="18" rx="3" fill="#818cf8" stroke="#e0e7ff" strokeWidth="1.5" />
        <rect x="52" y="12" width="18" height="18" rx="3" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.5" />
      </g>

      {/* 右下星狐奇偶配對能源球與護盾 */}
      <g transform="translate(170 76)">
        <rect x="0" y="0" width="128" height="82" rx="16" fill="#0f172a" fillOpacity="0.65" stroke="#818cf8" strokeWidth="2" />
        <circle cx="32" cy="30" r="11" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2" />
        <circle cx="56" cy="30" r="11" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2" />
        <path d="M74 30 L88 30" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
        <circle cx="104" cy="30" r="13" fill="#10b981" stroke="#d1fae5" strokeWidth="2" />
        <text x="64" y="66" textAnchor="middle" fill="#e0e7ff" fontSize="13" fontWeight="900">
          奇＋奇 ＝ 偶
        </text>
      </g>
    </svg>
  );
};

/* ============================================================================
 * 2. 單元大廳 Hub（單屏零捲動，5 關卡＋5 徽章槽）
 * ============================================================================ */

const U4BadgeCabinet: React.FC<{
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;
  return (
    <section
      aria-label="賽道密碼站榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-indigo-700" />
          <h3 className="text-sm font-black text-slate-900">賽道密碼站榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-indigo-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`g4s2-u4-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-indigo-50/75 border-indigo-300 shadow-xs'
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
                    <Shield className="w-5 h-5" />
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

export const MathU4Hub: React.FC<UnitHubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();
  const heroArt = MATH_STORYBOOK_META.g4s2U4Patterns;
  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }

  return (
    <div
      data-testid="g4s2-u4-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* F1 賽道密碼站橫幅 */}
      <section className="bg-indigo-950 text-white rounded-3xl px-6 py-3 border-2 border-indigo-800 flex items-center justify-between gap-6">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black bg-indigo-500 text-white px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・{unit.unitCode}《{unit.title}》
            </span>
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              Starfox Pattern Lab
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight">{unit.themeTitle}</h2>
          <p className="text-sm xl:text-base text-indigo-100/90 font-medium max-w-4xl">
            {unit.description}
          </p>
        </div>

        <div className="hidden md:flex items-center shrink-0">
          <BaseStorybookFrame
            testId="g4s2-u4-hub-hero-art"
            dataAssetKey={heroArt.key}
            src={heroArt.src}
            alt={heroArt.alt}
            objectPositionClass={heroArt.objectPositionClass}
            className="w-[152px] xl:w-[178px] aspect-video rounded-2xl border-2 border-indigo-300/85 shadow-[0_0_20px_rgba(129,140,248,0.35)]"
          />
        </div>
      </section>

      {/* 五大關卡卡片（2×2 ＋ 第 5 關滿版奇偶綜合破案室） */}
      <section aria-label="數量規律五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBoss = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-g4s2-u4-enter-${stage.id}`}
              data-testid={`g4s2-u4-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBoss
                  ? 'md:col-span-2 bg-amber-50/90 hover:bg-amber-100/80 border-amber-400 hover:border-amber-700 shadow-[0_4px_0_#d97706]'
                  : 'bg-white hover:bg-indigo-50/60 border-slate-300 hover:border-indigo-800 shadow-[0_4px_0_#cbd5e1]'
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

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-indigo-800 transition-colors">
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
                    : 'bg-indigo-950 group-hover:bg-indigo-600'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      <U4BadgeCabinet stages={unit.stages} unlockedMap={unlockedMap} />
    </div>
  );
};

/* ============================================================================
 * 3. Stage 1：賽道彩旗循環陣（週期重複圖形＋分組框高亮組尾動畫）
 * ============================================================================ */

const FlagIconSvg: React.FC<{ flag: U4FlagSymbol; size?: number }> = ({ flag, size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
    <path
      d="M6 4 L34 4 L34 26 L20 36 L6 26 Z"
      fill={flag.color}
      stroke="#0f172a"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {flag.shape === 'bolt' && (
      <path d="M22 9 L14 21 H20 L18 30 L26 18 H20 Z" fill="#fef08a" />
    )}
    {flag.shape === 'star' && (
      <polygon
        points="20,10 22.8,16.5 29.5,17 24.4,21.4 26,28 20,24.4 14,28 15.6,21.4 10.5,17 17.2,16.5"
        fill="#ffffff"
      />
    )}
    {flag.shape === 'check' && (
      <g fill="#0f172a">
        <rect x="13" y="11" width="7" height="7" />
        <rect x="20" y="18" width="7" height="7" />
        <rect x="20" y="11" width="7" height="7" fill="#ffffff" />
        <rect x="13" y="18" width="7" height="7" fill="#ffffff" />
      </g>
    )}
    {flag.shape === 'wing' && (
      <path d="M12 22 Q20 10 29 14 Q23 22 14 25 Z" fill="#d1fae5" />
    )}
    {flag.shape === 'comet' && (
      <>
        <circle cx="23" cy="18" r="5" fill="#fde047" />
        <path d="M12 25 L19 19" stroke="#e9d5ff" strokeWidth="3" strokeLinecap="round" />
      </>
    )}
    {flag.shape === 'turbo' && (
      <>
        <circle cx="20" cy="19" r="7" fill="none" stroke="#ffffff" strokeWidth="2.6" />
        <circle cx="20" cy="19" r="2.8" fill="#fef08a" />
      </>
    )}
  </svg>
);

const TrackFlagsBannerSvg: React.FC<{
  question: U4Stage1Question;
  visualCue: U4VisualCue;
  solved: boolean;
}> = ({ question, visualCue, solved }) => {
  const uid = useId();
  const bgId = `${uid}-s1bg`;
  const flags = question.previewFlags;
  const period = question.period;
  const totalSlots = flags.length + 2; // + 省略號 + 問號目標旗
  const slotW = 796 / totalSlots;
  const startX = 22;
  const showGrouping = visualCue === 'flag_group_tail_glow' || solved;

  return (
    <svg
      viewBox="0 0 840 165"
      data-visual-cue={visualCue}
      className="w-full max-w-[840px] h-auto"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="840" y2="165" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="832" height="157" rx="22" fill={`url(#${bgId})`} stroke="#818cf8" strokeWidth="2.5" />
      {/* 吊掛鋼索 */}
      <line x1="20" y1="36" x2="820" y2="36" stroke="#94a3b8" strokeWidth="3" />

      {/* 彩旗分組框亮起動畫（每 period 面框成一組，停在組尾旗幟） */}
      {showGrouping &&
        [0, 1].map((gIdx) => {
          const gx = startX + gIdx * period * slotW + 2;
          const gw = period * slotW - 4;
          return (
            <g key={`grp-${gIdx}`} className={visualCue === 'flag_group_tail_glow' ? 'animate-pulse' : ''}>
              <rect
                x={gx}
                y="18"
                width={gw}
                height="122"
                rx="14"
                fill="#fbbf24"
                fillOpacity="0.14"
                stroke="#fbbf24"
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              <text
                x={gx + gw * 0.5}
                y="153"
                textAnchor="middle"
                fill="#fde047"
                fontSize="12"
                fontWeight="900"
              >
                第 {gIdx + 1} 組（共 {period} 面）
              </text>
            </g>
          );
        })}

      {/* 彩旗序列 */}
      {flags.map((flag, idx) => {
        const cx = startX + (idx + 0.5) * slotW;
        const isGroupTail = (idx + 1) % period === 0;
        const tailGlow = showGrouping && question.isDivisible && isGroupTail;
        return (
          <g key={`fl-${idx}`}>
            {tailGlow && (
              <rect
                x={cx - 24}
                y="34"
                width="48"
                height="72"
                rx="10"
                fill="#fde047"
                fillOpacity="0.28"
                stroke="#fde047"
                strokeWidth="2.5"
                className="animate-pulse"
              />
            )}
            <g transform={`translate(${cx - 19} 40)`}>
              <path
                d="M4 2 L34 2 L34 28 L19 42 L4 28 Z"
                fill={flag.color}
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {flag.shape === 'bolt' && (
                <path d="M21 8 L13 21 H19 L17 32 L25 19 H19 Z" fill="#fef08a" />
              )}
              {flag.shape === 'star' && (
                <polygon
                  points="19,9 21.8,16 29,16.5 23.5,21 25,28 19,24.2 13,28 14.5,21 9,16.5 16.2,16"
                  fill="#ffffff"
                />
              )}
              {flag.shape === 'check' && (
                <g>
                  <rect x="12" y="10" width="7" height="7" fill="#0f172a" />
                  <rect x="19" y="17" width="7" height="7" fill="#0f172a" />
                  <rect x="19" y="10" width="7" height="7" fill="#ffffff" />
                  <rect x="12" y="17" width="7" height="7" fill="#ffffff" />
                </g>
              )}
              {flag.shape === 'wing' && (
                <path d="M11 23 Q19 10 28 14 Q22 23 13 26 Z" fill="#d1fae5" />
              )}
              {flag.shape === 'comet' && (
                <>
                  <circle cx="22" cy="18" r="5" fill="#fde047" />
                  <path d="M11 26 L18 19" stroke="#e9d5ff" strokeWidth="3" strokeLinecap="round" />
                </>
              )}
              {flag.shape === 'turbo' && (
                <>
                  <circle cx="19" cy="19" r="7" fill="none" stroke="#ffffff" strokeWidth="2.5" />
                  <circle cx="19" cy="19" r="2.8" fill="#fef08a" />
                </>
              )}
            </g>
            {/* 編號膠囊 */}
            <rect x={cx - 14} y="92" width="28" height="20" rx="10" fill={tailGlow ? '#fbbf24' : '#334155'} />
            <text
              x={cx}
              y="106"
              textAnchor="middle"
              fill={tailGlow ? '#0f172a' : '#f8fafc'}
              fontSize="12"
              fontWeight="900"
            >
              {idx + 1}
            </text>
          </g>
        );
      })}

      {/* 省略符號 */}
      <text
        x={startX + (flags.length + 0.45) * slotW}
        y="74"
        textAnchor="middle"
        fill="#a5b4fc"
        fontSize="24"
        fontWeight="900"
      >
        ……
      </text>

      {/* 目標問號旗 */}
      {(() => {
        const cx = startX + (flags.length + 1.45) * slotW;
        return (
          <g>
            <path
              d={`M ${cx - 22} 42 L ${cx + 22} 42 L ${cx + 22} 72 L ${cx} 88 L ${cx - 22} 72 Z`}
              fill={solved ? question.correctFlag.color : '#312e81'}
              stroke="#fde047"
              strokeWidth="3"
              strokeDasharray={solved ? undefined : '5 3'}
            />
            <text x={cx} y="70" textAnchor="middle" fill="#fde047" fontSize="22" fontWeight="900">
              {solved ? '★' : '？'}
            </text>
            <rect x={cx - 26} y="92" width="52" height="22" rx="11" fill="#fde047" />
            <text x={cx} y="107" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="900">
              第 {question.targetIndex} 面
            </text>
          </g>
        );
      })()}
    </svg>
  );
};

export const MathU4Stage1: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = G4S2_MATH_U4_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<U4Stage1Question[]>(() => generateU4Stage1Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [visualCue, setVisualCue] = useState<U4VisualCue>('none');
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
    const nextRound = generateU4Stage1Round(rng, prevSigsRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    resetStep(0, true);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (!selectedId) {
      setFeedback({ tone: 'hint', text: '請先點選一面彩旗選項，再按下「確認彩旗」喔！' });
      return;
    }
    const res = evaluateU4Stage1Answer(current, selectedId);
    if (res.passed) {
      setStepSolved(true);
      setVisualCue(res.visualCue);
      setFeedback({ tone: 'success', text: current.successDetail });
      return;
    }
    markMistake(unit.id, stageMeta.id, res.misconceptionTag ?? 'u4s1_general');
    setVisualCue(res.visualCue);
    setFeedback({ tone: 'hint', text: res.hint ?? '先看每幾面一組，再算算除法餘數喔！' });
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
          <div className="flex items-center gap-2 text-sm xl:text-base font-bold text-slate-600">
            <Flag className="w-4 h-4 text-indigo-600" />
            <span>
              本題每 <strong>{current.period}</strong> 面彩旗重複一組，推算第{' '}
              <strong>{current.targetIndex}</strong> 面！
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!stepSolved ? (
              <button
                id="btn-u4-s1-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-indigo-700 hover:bg-indigo-600 text-white font-black text-lg shadow-[0_4px_0_#312e81] cursor-pointer flex items-center gap-2"
              >
                <Check className="w-5 h-5" />
                <span>確認彩旗</span>
              </button>
            ) : (
              <button
                id="btn-u4-s1-next"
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
            title="賽道彩旗循環密碼"
            onStart={() => setShowMission(false)}
          >
            <p>{current.scenario}</p>
            <p className="font-black text-indigo-900">{current.prompt}</p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={stageMeta.title}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="星狐密碼長的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
    >
      <div className="w-full flex flex-col items-center gap-3 max-h-full">
        <div className="w-full max-w-[860px] bg-white rounded-3xl border-2 border-indigo-200 p-3 shadow-xs flex flex-col items-center gap-2">
          <TrackFlagsBannerSvg question={current} visualCue={visualCue} solved={stepSolved} />
          <p className="text-sm xl:text-base font-bold text-indigo-950 text-center">
            {current.scenario}
          </p>
        </div>

        <div className="w-full max-w-[860px] grid grid-cols-2 lg:grid-cols-4 gap-3">
          {current.options.map((opt, idx) => {
            const flagObj =
              U4_FLAG_SYMBOLS.find((f) => f.id === opt.id) ?? U4_FLAG_SYMBOLS[0];
            const isSelected = selectedId === opt.id;
            const isRightRevealed = stepSolved && opt.id === current.correctOptionId;
            return (
              <button
                key={opt.id}
                data-testid={`u4-s1-opt-${idx}`}
                type="button"
                disabled={stepSolved}
                onClick={() => {
                  setSelectedId(opt.id);
                  setVisualCue('none');
                }}
                className={`pit-btn rounded-2xl border-2 px-4 py-3 flex items-center gap-3 cursor-pointer text-left ${
                  isRightRevealed
                    ? 'bg-emerald-100 border-emerald-600 shadow-[0_3px_0_#15803d]'
                    : isSelected
                      ? 'bg-amber-100 border-amber-500 shadow-[0_3px_0_#d97706]'
                      : 'bg-white hover:bg-indigo-50 border-slate-300 shadow-[0_3px_0_#cbd5e1]'
                }`}
              >
                <FlagIconSvg flag={flagObj} size={38} />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-slate-500">選項 {idx + 1}</div>
                  <div className="text-base xl:text-lg font-black text-slate-900 truncate">
                    {opt.label}
                  </div>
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
 * 4. Stage 2：能源積木階梯塔（SVG 繪製前 4 組圖形，絕不預顯計數、零代數符號）
 * ============================================================================ */

const GrowthFigureSingle: React.FC<{
  kind: U4GrowthPatternKind;
  step: number;
  originX: number;
  highlightAdded: boolean;
}> = ({ kind, step, originX, highlightAdded }) => {
  const baseColor = '#38bdf8';
  const addColor = highlightAdded ? '#fbbf24' : '#38bdf8';

  if (kind === 'square_straws') {
    const cell = 30;
    const totalW = step * cell;
    const startX = originX - totalW * 0.5;
    const topY = 58;
    const botY = topY + cell;
    return (
      <g strokeLinecap="round">
        {/* 第 1 根最左側起始棒 */}
        <line x1={startX} y1={topY} x2={startX} y2={botY} stroke={baseColor} strokeWidth="4.5" />
        {Array.from({ length: step }).map((_, i) => {
          const xL = startX + i * cell;
          const xR = xL + cell;
          const col = i === step - 1 && step > 1 ? addColor : baseColor;
          return (
            <g key={i}>
              <line x1={xL} y1={topY} x2={xR} y2={topY} stroke={col} strokeWidth="4.5" />
              <line x1={xL} y1={botY} x2={xR} y2={botY} stroke={col} strokeWidth="4.5" />
              <line x1={xR} y1={topY} x2={xR} y2={botY} stroke={col} strokeWidth="4.5" />
            </g>
          );
        })}
      </g>
    );
  }

  if (kind === 'triangle_straws') {
    // 鋸齒並排三角形：第 1 個正立，第 2 個倒立接在右邊，每次多 2 根
    const side = 32;
    const h = 28;
    const topY = 58;
    const botY = topY + h;
    const totalSpan = (step + 1) * (side * 0.5);
    const startX = originX - totalSpan * 0.5;
    // 頂點交替在底、頂、底、頂...
    const pts: Array<{ x: number; y: number }> = Array.from({ length: step + 2 }, (_, idx) => ({
      x: startX + idx * (side * 0.5),
      y: idx % 2 === 0 ? botY : topY,
    }));
    return (
      <g strokeLinecap="round">
        {/* 第一條左斜邊 */}
        <line x1={pts[0].x} y1={pts[0].y} x2={pts[1].x} y2={pts[1].y} stroke={baseColor} strokeWidth="4.2" />
        {Array.from({ length: step }).map((_, i) => {
          const col = i === step - 1 && step > 1 ? addColor : baseColor;
          const pA = pts[i];
          const pB = pts[i + 1];
          const pC = pts[i + 2];
          return (
            <g key={i}>
              <line x1={pA.x} y1={pA.y} x2={pC.x} y2={pC.y} stroke={col} strokeWidth="4.2" />
              <line x1={pB.x} y1={pB.y} x2={pC.x} y2={pC.y} stroke={col} strokeWidth="4.2" />
            </g>
          );
        })}
      </g>
    );
  }

  if (kind === 'pentagon_straws') {
    // 並排五邊形（房子形五邊形，相鄰共用右側牆壁）
    const w = 26;
    const wallH = 22;
    const roofH = 14;
    const totalW = step * w;
    const startX = originX - totalW * 0.5;
    const roofY = 46;
    const eavesY = roofY + roofH;
    const botY = eavesY + wallH;
    return (
      <g strokeLinecap="round">
        <line x1={startX} y1={eavesY} x2={startX} y2={botY} stroke={baseColor} strokeWidth="4" />
        {Array.from({ length: step }).map((_, i) => {
          const xL = startX + i * w;
          const xM = xL + w * 0.5;
          const xR = xL + w;
          const col = i === step - 1 && step > 1 ? addColor : baseColor;
          return (
            <g key={i}>
              <line x1={xL} y1={eavesY} x2={xM} y2={roofY} stroke={col} strokeWidth="4" />
              <line x1={xM} y1={roofY} x2={xR} y2={eavesY} stroke={col} strokeWidth="4" />
              <line x1={xR} y1={eavesY} x2={xR} y2={botY} stroke={col} strokeWidth="4" />
              <line x1={xL} y1={botY} x2={xR} y2={botY} stroke={col} strokeWidth="4" />
            </g>
          );
        })}
      </g>
    );
  }

  if (kind === 'staircase_blocks') {
    const blk = 20;
    const totalW = step * (blk + 2);
    const startX = originX - totalW * 0.5;
    const baseY = 114;
    const rects: React.ReactNode[] = [];
    for (let col = 0; col < step; col++) {
      const heightBlocks = col + 1;
      for (let row = 0; row < heightBlocks; row++) {
        const isNewest = col === step - 1 && step > 1;
        rects.push(
          <rect
            key={`${col}-${row}`}
            x={startX + col * (blk + 2)}
            y={baseY - (row + 1) * (blk + 2)}
            width={blk}
            height={blk}
            rx="4"
            fill={isNewest ? addColor : baseColor}
            stroke="#0f172a"
            strokeWidth="1.8"
          />
        );
      }
    }
    return <g>{rects}</g>;
  }

  if (kind === 'cross_blocks') {
    const blk = 14;
    const gap = 16;
    const cy = 74;
    const coords: Array<{ dx: number; dy: number; isTip: boolean }> = [
      { dx: 0, dy: 0, isTip: false },
    ];
    for (let r = 1; r < step; r++) {
      const isTip = r === step - 1;
      coords.push(
        { dx: r, dy: 0, isTip },
        { dx: -r, dy: 0, isTip },
        { dx: 0, dy: r, isTip },
        { dx: 0, dy: -r, isTip }
      );
    }
    return (
      <g>
        {coords.map((c, idx) => (
          <rect
            key={idx}
            x={originX + c.dx * gap - blk * 0.5}
            y={cy + c.dy * gap - blk * 0.5}
            width={blk}
            height={blk}
            rx="3"
            fill={c.isTip ? addColor : baseColor}
            stroke="#0f172a"
            strokeWidth="1.5"
          />
        ))}
      </g>
    );
  }

  // square_grid_blocks
  const blk = 18;
  const gap = 20;
  const total = step * gap;
  const startX = originX - total * 0.5;
  const startY = 74 - total * 0.5;
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < step; r++) {
    for (let c = 0; c < step; c++) {
      const isAdded = step > 1 && (r === step - 1 || c === step - 1);
      cells.push(
        <rect
          key={`${r}-${c}`}
          x={startX + c * gap}
          y={startY + r * gap}
          width={blk}
          height={blk}
          rx="3"
          fill={isAdded ? addColor : baseColor}
          stroke="#0f172a"
          strokeWidth="1.6"
        />
      );
    }
  }
  return <g>{cells}</g>;
};

const EnergyGrowthSvg: React.FC<{
  question: U4Stage2Question;
  visualCue: U4VisualCue;
  solved: boolean;
}> = ({ question, visualCue, solved }) => {
  const uid = useId();
  const bgId = `${uid}-s2bg`;
  const highlightAdded = visualCue === 'stair_diff_highlight' || solved;
  const centers = [110, 300, 510, 725];

  return (
    <svg
      viewBox="0 0 840 178"
      data-visual-cue={visualCue}
      className="w-full max-w-[840px] h-auto"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="840" y2="178" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="832" height="170" rx="22" fill={`url(#${bgId})`} stroke="#38bdf8" strokeWidth="2.5" />

      {[1, 2, 3, 4].map((step, idx) => (
        <g key={step}>
          <GrowthFigureSingle
            kind={question.patternKind}
            step={step}
            originX={centers[idx]}
            highlightAdded={highlightAdded}
          />
          <rect
            x={centers[idx] - 32}
            y="134"
            width="64"
            height="24"
            rx="12"
            fill="#1e1b4b"
            stroke="#818cf8"
            strokeWidth="1.6"
          />
          <text
            x={centers[idx]}
            y="150"
            textAnchor="middle"
            fill="#e0e7ff"
            fontSize="13"
            fontWeight="900"
          >
            圖 {step}
          </text>

          {/* 僅在答錯引導或答對後，於箭頭上浮現相鄰差值提示（絕不預先顯示計數總和） */}
          {idx < 3 && (
            <g>
              <path
                d={`M ${centers[idx] + 72} 146 L ${centers[idx + 1] - 72} 146`}
                stroke={highlightAdded ? '#fbbf24' : '#475569'}
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
              {highlightAdded && (
                <g className={visualCue === 'stair_diff_highlight' ? 'animate-pulse' : ''}>
                  <rect
                    x={(centers[idx] + centers[idx + 1]) * 0.5 - 22}
                    y="132"
                    width="44"
                    height="24"
                    rx="10"
                    fill="#fbbf24"
                  />
                  <text
                    x={(centers[idx] + centers[idx + 1]) * 0.5}
                    y="148"
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="12"
                    fontWeight="900"
                  >
                    ＋{question.stepDiffs[idx]}
                  </text>
                </g>
              )}
            </g>
          )}
        </g>
      ))}
    </svg>
  );
};

export const MathU4Stage2: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = G4S2_MATH_U4_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<U4Stage2Question[]>(() => generateU4Stage2Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [visualCue, setVisualCue] = useState<U4VisualCue>('none');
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
    const nextRound = generateU4Stage2Round(rng, prevSigsRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    resetStep(0, true);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (!selectedId) {
      setFeedback({ tone: 'hint', text: '請先推算出數量並點選一個選項，再按下「送出推算」喔！' });
      return;
    }
    const res = evaluateU4Stage2Answer(current, selectedId);
    if (res.passed) {
      setStepSolved(true);
      setVisualCue(res.visualCue);
      setFeedback({ tone: 'success', text: current.successDetail });
      return;
    }
    markMistake(unit.id, stageMeta.id, res.misconceptionTag ?? 'u4s2_general');
    setVisualCue(res.visualCue);
    setFeedback({ tone: 'hint', text: res.hint ?? '數數看相鄰兩組每次多加了幾個，一步步推算下去喔！' });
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
          <div className="text-sm xl:text-base font-bold text-slate-600">
            圖形主題：<strong>{current.patternTitle}</strong>・目標推算：
            <strong className="text-sky-800">第 {current.targetStep} 組</strong>
          </div>

          <div className="flex items-center gap-3">
            {!stepSolved ? (
              <button
                id="btn-u4-s2-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-sky-700 hover:bg-sky-600 text-white font-black text-lg shadow-[0_4px_0_#075985] cursor-pointer flex items-center gap-2"
              >
                <Check className="w-5 h-5" />
                <span>送出推算</span>
              </button>
            ) : (
              <button
                id="btn-u4-s2-next"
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
            title="能源積木規律推演"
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
            ruleHeading="星狐密碼長的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
    >
      <div className="w-full flex flex-col items-center gap-3 max-h-full">
        <div className="w-full max-w-[860px] bg-white rounded-3xl border-2 border-sky-200 p-3 shadow-xs flex flex-col items-center gap-2">
          <EnergyGrowthSvg question={current} visualCue={visualCue} solved={stepSolved} />
          <p className="text-sm xl:text-base font-bold text-slate-800 text-center">
            {current.scenario}
          </p>
        </div>

        <div className="w-full max-w-[860px] grid grid-cols-2 lg:grid-cols-4 gap-3">
          {current.options.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const isRightRevealed = stepSolved && opt.id === current.correctOptionId;
            return (
              <button
                key={opt.id}
                data-testid={`u4-s2-opt-${idx}`}
                type="button"
                disabled={stepSolved}
                onClick={() => {
                  setSelectedId(opt.id);
                  setVisualCue('none');
                }}
                className={`pit-btn rounded-2xl border-2 px-4 py-3.5 text-center font-black text-lg xl:text-xl cursor-pointer flex items-center justify-center gap-2 ${
                  isRightRevealed
                    ? 'bg-emerald-100 border-emerald-600 text-emerald-950 shadow-[0_3px_0_#15803d]'
                    : isSelected
                      ? 'bg-amber-100 border-amber-500 text-slate-950 shadow-[0_3px_0_#d97706]'
                      : 'bg-white hover:bg-sky-50 border-slate-300 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
                }`}
              >
                <span className="w-7 h-7 rounded-lg bg-slate-900 text-white text-xs font-black flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </StageLayout>
  );
};

/* ============================================================================
 * 5. Stage 3：高鐵與月曆密碼表（座位表整除高亮＋7 欄月曆不劇透設計）
 * ============================================================================ */

const GridPasswordTableSvg: React.FC<{
  question: U4Stage3Question;
  visualCue: U4VisualCue;
  solved: boolean;
}> = ({ question, visualCue, solved }) => {
  const showFullRowsGlow = visualCue === 'seat_full_rows_glow' || solved;

  if (question.kind === 'seat_divisible_boundary' || question.kind === 'seat_non_divisible') {
    const cols = question.cols;
    const previewRows = 3;
    const cellW = Math.floor(310 / cols);
    const startX = 64;

    return (
      <svg
        viewBox="0 0 390 245"
        data-visual-cue={visualCue}
        className="w-full max-w-[400px] xl:max-w-[450px] h-auto"
        aria-hidden="true"
      >
        <rect x="4" y="4" width="382" height="237" rx="22" fill="#0f172a" stroke="#14b8a6" strokeWidth="2.5" />
        {/* 欄標題 */}
        {question.colHeaders.map((h, cIdx) => (
          <text
            key={cIdx}
            x={startX + cIdx * cellW + cellW * 0.5}
            y="30"
            textAnchor="middle"
            fill="#5eead4"
            fontSize="12"
            fontWeight="900"
          >
            {h}
          </text>
        ))}

        {/* 前 3 排示範座位（若目標就在前 3 排，第 3 排最後一格保留空白不劇透，除非已答對） */}
        {Array.from({ length: previewRows }).map((_, rIdx) => {
          const y = 42 + rIdx * 46;
          return (
            <g key={rIdx}>
              <text x="32" y={y + 24} textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="800">
                第 {rIdx + 1} 排
              </text>
              {showFullRowsGlow && (
                <rect
                  x={startX - 4}
                  y={y - 3}
                  width={cols * cellW + 8}
                  height="42"
                  rx="10"
                  fill="#fbbf24"
                  fillOpacity="0.14"
                  stroke="#fbbf24"
                  strokeWidth="2.2"
                  className={visualCue === 'seat_full_rows_glow' ? 'animate-pulse' : ''}
                />
              )}
              {Array.from({ length: cols }).map((__, cIdx) => {
                const seatNum = rIdx * cols + cIdx + 1;
                const isTargetHere = seatNum === question.targetNumber;
                const isLastCol = cIdx === cols - 1;
                return (
                  <g key={cIdx}>
                    <rect
                      x={startX + cIdx * cellW + 3}
                      y={y + 2}
                      width={cellW - 6}
                      height="32"
                      rx="8"
                      fill={
                        isTargetHere && solved
                          ? '#10b981'
                          : isLastCol && showFullRowsGlow
                            ? '#f59e0b'
                            : '#1e293b'
                      }
                      stroke={isLastCol ? '#fde047' : '#475569'}
                      strokeWidth="1.6"
                    />
                    <text
                      x={startX + cIdx * cellW + cellW * 0.5}
                      y={y + 23}
                      textAnchor="middle"
                      fill={isLastCol && showFullRowsGlow ? '#0f172a' : '#f8fafc'}
                      fontSize="14"
                      fontWeight="900"
                    >
                      {isTargetHere && !solved ? '？' : seatNum}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* 底部目標號碼牌 */}
        <rect x="24" y="186" width="342" height="40" rx="14" fill="#134e4a" stroke="#5eead4" strokeWidth="1.8" />
        <text x="195" y="211" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="900">
          {solved && question.expectedRow !== undefined && question.expectedCol !== undefined
            ? `第 ${question.targetNumber} 號 ➔ 第 ${question.expectedRow} 排・第 ${question.expectedCol} 欄`
            : `請問：第 ${question.targetNumber} 號在第幾排、第幾欄？`}
        </text>
      </svg>
    );
  }

  // 7 欄月曆密碼表（遮蔽目標格不劇透！）
  const baseDate = question.baseDate ?? 5;
  const expectedDate = question.expectedDate ?? 12;
  const cellW = 48;
  const cellH = 34;
  const startX = 27;
  const startY = 42;

  return (
    <svg
      viewBox="0 0 390 245"
      data-visual-cue={visualCue}
      className="w-full max-w-[400px] xl:max-w-[450px] h-auto"
      aria-hidden="true"
    >
      <rect x="4" y="4" width="382" height="237" rx="22" fill="#0f172a" stroke="#14b8a6" strokeWidth="2.5" />
      {/* 星期標頭 */}
      {question.colHeaders.map((day, cIdx) => (
        <text
          key={cIdx}
          x={startX + cIdx * cellW + cellW * 0.5}
          y="29"
          textAnchor="middle"
          fill={cIdx === 0 || cIdx === 6 ? '#fda4af' : '#5eead4'}
          fontSize="13"
          fontWeight="900"
        >
          {day}
        </text>
      ))}

      {/* 5 週 31 天月曆格（大於 baseDate 且為目標格處顯示「？」避免洩題） */}
      {Array.from({ length: 31 }).map((_, idx) => {
        const dateNum = idx + 1;
        const r = Math.floor(idx / 7);
        const c = idx % 7;
        const x = startX + c * cellW + 3;
        const y = startY + r * (cellH + 4);
        const isBase = dateNum === baseDate;
        const isTarget = dateNum === expectedDate;
        const showDigit = dateNum <= Math.max(7, baseDate) || (isTarget && solved);

        return (
          <g key={dateNum}>
            <rect
              x={x}
              y={y}
              width={cellW - 6}
              height={cellH}
              rx="8"
              fill={
                isBase
                  ? '#4f46e5'
                  : isTarget
                    ? solved
                      ? '#10b981'
                      : '#f59e0b'
                    : '#1e293b'
              }
              fillOpacity={isTarget && !solved ? '0.35' : '1'}
              stroke={
                isBase
                  ? '#a5b4fc'
                  : isTarget
                    ? '#fde047'
                    : '#334155'
              }
              strokeWidth={isBase || isTarget ? '2.4' : '1.2'}
              className={isTarget && showFullRowsGlow ? 'animate-pulse' : ''}
            />
            <text
              x={x + (cellW - 6) * 0.5}
              y={y + 22}
              textAnchor="middle"
              fill={isTarget && !solved ? '#fde047' : '#f8fafc'}
              fontSize="14"
              fontWeight="900"
            >
              {isTarget ? (solved ? dateNum : '？') : showDigit ? dateNum : '·'}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const MathU4Stage3: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = G4S2_MATH_U4_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<U4Stage3Question[]>(() => generateU4Stage3Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [visualCue, setVisualCue] = useState<U4VisualCue>('none');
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
    const nextRound = generateU4Stage3Round(rng, prevSigsRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    resetStep(0, true);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (!selectedId) {
      setFeedback({ tone: 'hint', text: '請先從右邊點選答案，再按下「驗證密碼表」喔！' });
      return;
    }
    const res = evaluateU4Stage3Answer(current, selectedId);
    if (res.passed) {
      setStepSolved(true);
      setVisualCue(res.visualCue);
      setFeedback({ tone: 'success', text: current.successDetail });
      return;
    }
    markMistake(unit.id, stageMeta.id, res.misconceptionTag ?? 'u4s3_general');
    setVisualCue(res.visualCue);
    setFeedback({ tone: 'hint', text: res.hint ?? '再檢查一下每排的格數與除法餘數喔！' });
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
          <div className="flex items-center gap-2 text-sm xl:text-base font-bold text-slate-600">
            <Grid3X3 className="w-4 h-4 text-teal-600" />
            <span>
              表格規格：每排固定 <strong>{current.cols} 欄</strong>
              {current.calendarDirectionLabel ? `（${current.calendarDirectionLabel}）` : ''}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!stepSolved ? (
              <button
                id="btn-u4-s3-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-teal-700 hover:bg-teal-600 text-white font-black text-lg shadow-[0_4px_0_#115e59] cursor-pointer flex items-center gap-2"
              >
                <Check className="w-5 h-5" />
                <span>驗證密碼表</span>
              </button>
            ) : (
              <button
                id="btn-u4-s3-next"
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
            title="二維數字表解碼任務"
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
            ruleHeading="星狐密碼長的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 items-center max-h-full">
        <div className="lg:col-span-6 bg-white rounded-3xl border-2 border-teal-200 p-3 shadow-xs flex items-center justify-center">
          <GridPasswordTableSvg question={current} visualCue={visualCue} solved={stepSolved} />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-2.5">
          <div className="bg-teal-50 border-2 border-teal-200 rounded-2xl px-4 py-2.5 text-sm xl:text-base font-bold text-teal-950">
            {current.scenario}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {current.options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isRightRevealed = stepSolved && opt.id === current.correctOptionId;
              return (
                <button
                  key={opt.id}
                  data-testid={`u4-s3-opt-${idx}`}
                  type="button"
                  disabled={stepSolved}
                  onClick={() => {
                    setSelectedId(opt.id);
                    setVisualCue('none');
                  }}
                  className={`pit-btn rounded-2xl border-2 px-4 py-3.5 text-left font-black text-base xl:text-lg cursor-pointer flex items-center gap-2.5 ${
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
 * 6. Stage 4：奇偶數加減偵測器（大數個位雷達＋落單能量球配對動畫）
 * ============================================================================ */

const ParityAddSubScannerSvg: React.FC<{
  question: U4Stage4Question;
  visualCue: U4VisualCue;
  solved: boolean;
}> = ({ question, visualCue, solved }) => {
  const uid = useId();
  const bgId = `${uid}-s4bg`;
  const opSym = question.op === '+' ? '＋' : '－';
  const showOrbs = visualCue === 'energy_orb_pair_merge' || solved;
  const leftStr = String(question.leftNum);
  const rightStr = String(question.rightNum);

  return (
    <svg
      viewBox="0 0 390 245"
      data-visual-cue={visualCue}
      className="w-full max-w-[400px] xl:max-w-[455px] h-auto"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="390" y2="245" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="382" height="237" rx="22" fill={`url(#${bgId})`} stroke="#a78bfa" strokeWidth="2.5" />

      <text x="195" y="34" textAnchor="middle" fill="#c4b5fd" fontSize="13" fontWeight="900">
        星狐奇偶能源偵測器（免直式秒判）
      </text>

      {/* 大數算式看板 */}
      <rect x="24" y="48" width="342" height="74" rx="16" fill="#0f172a" stroke="#6366f1" strokeWidth="2" />
      <text x="115" y="96" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="900" fontFamily="monospace">
        {leftStr.slice(0, -1)}
        <tspan fill={showOrbs ? '#fde047' : '#ffffff'}>{leftStr.slice(-1)}</tspan>
      </text>
      <text x="195" y="96" textAnchor="middle" fill="#fbbf24" fontSize="28" fontWeight="900">
        {opSym}
      </text>
      <text x="275" y="96" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="900" fontFamily="monospace">
        {rightStr.slice(0, -1)}
        <tspan fill={showOrbs ? '#fde047' : '#ffffff'}>{rightStr.slice(-1)}</tspan>
      </text>

      {/* 下方能量球兩兩配對視覺後果動畫 */}
      <rect x="24" y="136" width="342" height="88" rx="16" fill="#1e293b" stroke="#475569" strokeWidth="1.8" />
      {showOrbs ? (
        <g>
          {/* 展示已配對偶數能量組 */}
          {[56, 86, 260, 290].map((cx, i) => (
            <circle key={i} cx={cx} cy="176" r="10" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
          ))}
          <rect x="42" y="162" width="58" height="28" rx="14" fill="none" stroke="#38bdf8" strokeWidth="2" />
          <rect x="246" y="162" width="58" height="28" rx="14" fill="none" stroke="#38bdf8" strokeWidth="2" />

          {/* 落單能量球吸合配對 */}
          {question.leftParity === 'odd' && question.rightParity === 'odd' ? (
            <g className={visualCue === 'energy_orb_pair_merge' ? 'animate-pulse' : ''}>
              <rect x="132" y="156" width="84" height="40" rx="20" fill="#10b981" fillOpacity="0.28" stroke="#34d399" strokeWidth="2.8" />
              <circle cx="158" cy="176" r="11" fill="#fbbf24" stroke="#fef3c7" strokeWidth="2" />
              <circle cx="190" cy="176" r="11" fill="#fbbf24" stroke="#fef3c7" strokeWidth="2" />
              <text x="174" y="213" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="900">
                兩顆落單能量球吸合成一對 ➔ 偶數！
              </text>
            </g>
          ) : question.expectedParity === 'even' ? (
            <g>
              <text x="174" y="182" textAnchor="middle" fill="#6ee7b7" fontSize="14" fontWeight="900">
                全部成雙無落單
              </text>
              <text x="174" y="213" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="900">
                偶數與偶數 ➔ 結果仍是偶數！
              </text>
            </g>
          ) : (
            <g className={visualCue === 'energy_orb_pair_merge' ? 'animate-pulse' : ''}>
              <circle cx="174" cy="176" r="12" fill="#fbbf24" stroke="#fef3c7" strokeWidth="2.5" />
              <text x="174" y="213" textAnchor="middle" fill="#fde047" fontSize="12" fontWeight="900">
                多出 1 顆落單能量球 ➔ 奇數！
              </text>
            </g>
          )}
        </g>
      ) : (
        <g>
          <text x="195" y="176" textAnchor="middle" fill="#cbd5e1" fontSize="14" fontWeight="800">
            提示：看最右邊的「個位數字」就好，不用算整個直式！
          </text>
          <text x="195" y="202" textAnchor="middle" fill="#94a3b8" fontSize="12" fontWeight="700">
            先判斷兩數是奇數還是偶數，再選擇正確結果
          </text>
        </g>
      )}
    </svg>
  );
};

export const MathU4Stage4: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = G4S2_MATH_U4_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<U4Stage4Question[]>(() => generateU4Stage4Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [visualCue, setVisualCue] = useState<U4VisualCue>('none');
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
    const nextRound = generateU4Stage4Round(rng, prevSigsRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    resetStep(0, true);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (!selectedId) {
      setFeedback({ tone: 'hint', text: '請先從右邊點選判斷結果，再按下「啟動偵測」喔！' });
      return;
    }
    const res = evaluateU4Stage4Answer(current, selectedId);
    if (res.passed) {
      setStepSolved(true);
      setVisualCue(res.visualCue);
      setFeedback({ tone: 'success', text: current.successDetail });
      return;
    }
    markMistake(unit.id, stageMeta.id, res.misconceptionTag ?? 'u4s4_general');
    setVisualCue(res.visualCue);
    setFeedback({ tone: 'hint', text: res.hint ?? '看看兩個數的個位數字，想像把落單的能量球兩兩配對喔！' });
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
            <Zap className="w-4 h-4 text-violet-600" />
            <span>免算直式・觀察個位數字與奇偶加減規律</span>
          </div>

          <div className="flex items-center gap-3">
            {!stepSolved ? (
              <button
                id="btn-u4-s4-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-violet-700 hover:bg-violet-600 text-white font-black text-lg shadow-[0_4px_0_#4c1d95] cursor-pointer flex items-center gap-2"
              >
                <Check className="w-5 h-5" />
                <span>啟動偵測</span>
              </button>
            ) : (
              <button
                id="btn-u4-s4-next"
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
            title="奇偶數加減偵測器"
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
            ruleHeading="星狐密碼長的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 items-center max-h-full">
        <div className="lg:col-span-6 bg-white rounded-3xl border-2 border-violet-200 p-3 shadow-xs flex items-center justify-center">
          <ParityAddSubScannerSvg question={current} visualCue={visualCue} solved={stepSolved} />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-2.5">
          <div className="bg-violet-50 border-2 border-violet-200 rounded-2xl px-4 py-2.5 text-sm xl:text-base font-bold text-violet-950">
            {current.scenario}
          </div>

          <div className="grid grid-cols-1 gap-2">
            {current.options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isRightRevealed = stepSolved && opt.id === current.correctOptionId;
              return (
                <button
                  key={opt.id}
                  data-testid={`u4-s4-opt-${idx}`}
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
                        : 'bg-white hover:bg-violet-50 border-slate-300 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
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
 * 7. Stage 5：奇偶乘法與綜合破案（偶數護盾兩兩配對動畫＋雙條件推理看板）
 * ============================================================================ */

const ParityMulShieldSvg: React.FC<{
  question: U4Stage5Question;
  visualCue: U4VisualCue;
  solved: boolean;
}> = ({ question, visualCue, solved }) => {
  const uid = useId();
  const bgId = `${uid}-s5bg`;
  const showShield = visualCue === 'even_shield_pair_lock' || solved;

  if (question.kind === 'mul_parity') {
    const leftStr = String(question.leftNum ?? 0);
    const rightStr = String(question.rightNum ?? 0);
    const isEvenResult = question.expectedParity === 'even';

    return (
      <svg
        viewBox="0 0 390 245"
        data-visual-cue={visualCue}
        className="w-full max-w-[400px] xl:max-w-[455px] h-auto"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="390" y2="245" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#312e81" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="382" height="237" rx="22" fill={`url(#${bgId})`} stroke="#fbbf24" strokeWidth="2.5" />
        <text x="195" y="34" textAnchor="middle" fill="#fde68a" fontSize="13" fontWeight="900">
          星狐乘法奇偶護盾檢驗儀
        </text>

        <rect x="26" y="48" width="338" height="72" rx="16" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
        <text x="122" y="95" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="900" fontFamily="monospace">
          {leftStr.slice(0, -1)}
          <tspan fill={showShield ? '#fde047' : '#ffffff'}>{leftStr.slice(-1)}</tspan>
        </text>
        <text x="195" y="95" textAnchor="middle" fill="#fbbf24" fontSize="28" fontWeight="900">
          ×
        </text>
        <text x="268" y="95" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="900" fontFamily="monospace">
          {rightStr.slice(0, -1)}
          <tspan fill={showShield ? '#fde047' : '#ffffff'}>{rightStr.slice(-1)}</tspan>
        </text>

        {/* 偶數護盾將方塊兩兩配對動畫 */}
        <rect x="26" y="134" width="338" height="90" rx="16" fill="#0f172a" fillOpacity="0.72" stroke="#818cf8" strokeWidth="1.8" />
        {showShield ? (
          <g className={visualCue === 'even_shield_pair_lock' ? 'animate-pulse' : ''}>
            {isEvenResult ? (
              <>
                {[0, 1, 2].map((g) => (
                  <g key={g} transform={`translate(${64 + g * 92} 150)`}>
                    <rect x="0" y="0" width="76" height="36" rx="12" fill="#10b981" fillOpacity="0.22" stroke="#34d399" strokeWidth="2.4" />
                    <rect x="10" y="8" width="22" height="20" rx="4" fill="#38bdf8" />
                    <rect x="44" y="8" width="22" height="20" rx="4" fill="#38bdf8" />
                  </g>
                ))}
                <text x="195" y="210" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontWeight="900">
                  偶數護盾配對鎖定：每一份都能兩兩成雙 ➔ 偶數！
                </text>
              </>
            ) : (
              <>
                {[0, 1, 2].map((g) => (
                  <g key={g} transform={`translate(${76 + g * 80} 150)`}>
                    <rect x="0" y="0" width="60" height="34" rx="10" fill="#4f46e5" fillOpacity="0.25" stroke="#a5b4fc" strokeWidth="2" />
                    <rect x="8" y="9" width="12" height="16" rx="3" fill="#fbbf24" />
                    <rect x="24" y="9" width="12" height="16" rx="3" fill="#fbbf24" />
                    <rect x="40" y="9" width="12" height="16" rx="3" fill="#f43f5e" />
                  </g>
                ))}
                <text x="195" y="210" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="900">
                  奇數份奇數仍會剩下落單方塊 ➔ 奇 × 奇 ＝ 奇！
                </text>
              </>
            )}
          </g>
        ) : (
          <text x="195" y="185" textAnchor="middle" fill="#cbd5e1" fontSize="14" fontWeight="800">
            想想乘法裡有沒有偶數？有的話能全部兩兩成雙喔！
          </text>
        )}
      </svg>
    );
  }

  // 雙條件偵探線索板（門牌／座位表綜合破案）
  return (
    <div
      data-visual-cue={visualCue}
      className="w-full bg-indigo-950 text-white rounded-3xl border-2 border-amber-400 p-4 space-y-3"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-amber-300 font-black text-base">
          <Search className="w-5 h-5" />
          <span>星狐偵探雙線索檔案</span>
        </div>
        <span className="text-xs font-black bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full">
          同時滿足兩條線索
        </span>
      </div>

      <div className="space-y-2.5">
        {(question.clues ?? []).map((clue, idx) => (
          <div
            key={idx}
            className={`rounded-2xl border-2 px-4 py-3 flex items-start gap-3 ${
              visualCue !== 'none'
                ? 'bg-amber-500/20 border-amber-400 animate-pulse'
                : 'bg-slate-900/80 border-indigo-500/70'
            }`}
          >
            <span className="shrink-0 text-xs font-black bg-amber-400 text-slate-950 px-2.5 py-1 rounded-lg">
              線索 {idx + 1}
            </span>
            <p className="text-sm xl:text-base font-bold text-indigo-50 leading-snug">{clue}</p>
          </div>
        ))}
      </div>

      <div className="bg-slate-900/60 border border-indigo-700 rounded-xl px-3.5 py-2 text-xs xl:text-sm font-bold text-indigo-200 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
        <span>用線索 1 先刪掉不合的號碼，再用線索 2 鎖定唯一正解！</span>
      </div>
    </div>
  );
};

export const MathU4Stage5: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = G4S2_MATH_U4_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<U4Stage5Question[]>(() => generateU4Stage5Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [visualCue, setVisualCue] = useState<U4VisualCue>('none');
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
    const nextRound = generateU4Stage5Round(rng, prevSigsRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    resetStep(0, true);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (!selectedId) {
      setFeedback({ tone: 'hint', text: '請先點選右邊一個答案，再按下「確認破案」喔！' });
      return;
    }
    const res = evaluateU4Stage5Answer(current, selectedId);
    if (res.passed) {
      setStepSolved(true);
      setVisualCue(res.visualCue);
      setFeedback({ tone: 'success', text: current.successDetail });
      return;
    }
    markMistake(unit.id, stageMeta.id, res.misconceptionTag ?? 'u4s5_general');
    setVisualCue(res.visualCue);
    setFeedback({ tone: 'hint', text: res.hint ?? '再核對一次奇偶乘法規律與兩條偵探線索喔！' });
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
          <div className="flex items-center gap-2 text-sm xl:text-base font-bold text-slate-700">
            <Shield className="w-4 h-4 text-amber-600" />
            <span>
              {current.kind === 'mul_parity'
                ? '奇偶乘法鐵律：只要有偶數，積必為偶數！'
                : '雙條件偵探推理：逐條排除不符線索的候選！'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!stepSolved ? (
              <button
                id="btn-u4-s5-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-black text-lg shadow-[0_4px_0_#92400e] cursor-pointer flex items-center gap-2"
              >
                <Check className="w-5 h-5" />
                <span>確認破案</span>
              </button>
            ) : (
              <button
                id="btn-u4-s5-next"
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
            title="奇偶乘法與綜合破案室"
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
            ruleHeading="星狐密碼長的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 items-center max-h-full">
        <div className="lg:col-span-6 bg-white rounded-3xl border-2 border-amber-300 p-3 shadow-xs flex items-center justify-center">
          <ParityMulShieldSvg question={current} visualCue={visualCue} solved={stepSolved} />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-2.5">
          <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl px-4 py-2.5 text-sm xl:text-base font-bold text-amber-950">
            {current.scenario}
          </div>

          <div
            className={`grid gap-2.5 ${
              current.kind === 'mul_parity' ? 'grid-cols-1' : 'grid-cols-2'
            }`}
          >
            {current.options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isRightRevealed = stepSolved && opt.id === current.correctOptionId;
              return (
                <button
                  key={opt.id}
                  data-testid={`u4-s5-opt-${idx}`}
                  type="button"
                  disabled={stepSolved}
                  onClick={() => {
                    setSelectedId(opt.id);
                    setVisualCue('none');
                  }}
                  className={`pit-btn rounded-2xl border-2 px-4 py-3.5 text-left font-black text-base xl:text-lg cursor-pointer flex items-center gap-3 ${
                    isRightRevealed
                      ? 'bg-emerald-100 border-emerald-600 text-emerald-950 shadow-[0_3px_0_#15803d]'
                      : isSelected
                        ? 'bg-amber-100 border-amber-500 text-slate-950 shadow-[0_3px_0_#d97706]'
                        : 'bg-white hover:bg-amber-50 border-slate-300 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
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

export const MATH_U4_STAGE_COMPONENTS: Record<string, React.ComponentType<StageProps>> = {
  'stage-1': MathU4Stage1,
  'stage-2': MathU4Stage2,
  'stage-3': MathU4Stage3,
  'stage-4': MathU4Stage4,
  'stage-5': MathU4Stage5,
};

export type { UnitManifest, RngFn };
