import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpenText,
  Box,
  Check,
  CheckCircle2,
  ChevronRight,
  Coins,
  Lock,
  Radar,
  Scale,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { MissionCard } from '../../components/MissionCard';
import { RuleBanner } from '../../components/RuleBanner';
import { StageLayout } from '../../components/StageLayout';
import { BaseStorybookFrame } from '../../components/StorybookFrame';
import { useProgress } from '../../storage/ProgressContext';
import type { StageMeta, UnitManifest } from '../../types/unit';
import {
  PLACE_LABELS,
  RIGHT_NEIGHBOR_PLACE_LABELS,
  formatIntWithCommas,
  type RoundingPlace,
} from '../../utils/g4s2MathHelpers';
import type { StageProps } from '../math-4a-unit09/stages/Stage1TankFiller';
import { MATH_STORYBOOK_META } from '../math-shared/mathStorybookAssets';
import {
  G4S2_MATH_U3_STAGES,
  evaluateU3Choice,
  generateU3Stage1Round,
  generateU3Stage2Round,
  generateU3Stage3Round,
  generateU3Stage4Round,
  generateU3Stage5Round,
  type U3ChoiceOption,
  type U3Stage1Question,
  type U3Stage2Question,
  type U3Stage3Question,
  type U3Stage4Question,
  type U3Stage5Question,
  type U3VisualConsequence,
} from './mathU3Rounding';

// ============================================================================
// 原創星狐精靈市集 SVG 標章與封面（全數使用 useId()、零 <title>）
// ============================================================================

export const MathU3EmblemSvg: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId();
  const bgGradId = `${uid}-u3-emblem-bg`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgGradId} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#92400E" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      <rect x="5" y="5" width="54" height="54" rx="14" fill={`url(#${bgGradId})`} stroke="#FDE68A" strokeWidth="2.5" />
      {/* 星狐耳朵剪影 */}
      <path d="M18 26L23 13L30 22H34L41 13L46 26C47 36 40 44 32 45C24 44 17 36 18 26Z" fill="#FFFBEB" stroke="#78350F" strokeWidth="2" />
      <path d="M22 22L24 16L27.5 21Z" fill="#F59E0B" />
      <path d="M42 22L40 16L36.5 21Z" fill="#F59E0B" />
      {/* 近似符號 ≈ 金牌 */}
      <rect x="17" y="34" width="30" height="18" rx="9" fill="#0F172A" stroke="#FDE047" strokeWidth="2" />
      <text x="32" y="48" textAnchor="middle" fill="#FDE047" fontSize="16" fontWeight="900">
        ≈
      </text>
    </svg>
  );
};

export const MathU3CoverSvg: React.FC<{ className?: string }> = ({
  className = 'w-full h-full',
}) => {
  const uid = useId();
  const bgGradId = `${uid}-u3-cover-bg`;
  const roofGradId = `${uid}-u3-cover-roof`;

  return (
    <svg
      viewBox="0 0 320 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgGradId} x1="0" y1="0" x2="320" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#451A03" />
          <stop offset="55%" stopColor="#92400E" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={roofGradId} x1="20" y1="20" x2="300" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" rx="16" fill={`url(#${bgGradId})`} />
      {/* 星光點綴 */}
      <circle cx="38" cy="28" r="3" fill="#FEF08A" />
      <circle cx="284" cy="24" r="3.5" fill="#FEF08A" />
      <circle cx="262" cy="40" r="2" fill="#FDE68A" />
      {/* 市集棚架 */}
      <path d="M24 58L44 26H276L296 58H24Z" fill={`url(#${roofGradId})`} stroke="#78350F" strokeWidth="2.5" />
      <text x="160" y="48" textAnchor="middle" fill="#78350F" fontSize="15" fontWeight="900">
        星狐精靈市集・概數總管
      </text>
      {/* 左側能量果箱 */}
      <rect x="26" y="76" width="84" height="76" rx="12" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2.5" />
      <circle cx="52" cy="104" r="10" fill="#F59E0B" />
      <circle cx="74" cy="104" r="10" fill="#EA580C" />
      <circle cx="63" cy="122" r="10" fill="#FBBF24" />
      <text x="68" y="145" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="900">
        能量果裝箱
      </text>
      {/* 中央魔法平衡秤與 ≈ */}
      <rect x="122" y="76" width="76" height="76" rx="12" fill="#0F172A" stroke="#FDE047" strokeWidth="2.5" />
      <text x="160" y="114" textAnchor="middle" fill="#FDE047" fontSize="34" fontWeight="900">
        ≈
      </text>
      <text x="160" y="142" textAnchor="middle" fill="#FEF3C7" fontSize="11" fontWeight="900">
        四捨五入秤
      </text>
      {/* 右側金袋與帳本 */}
      <rect x="210" y="76" width="84" height="76" rx="12" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2.5" />
      <rect x="226" y="90" width="52" height="32" rx="6" fill="#D97706" />
      <text x="252" y="111" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">
        1,000
      </text>
      <text x="252" y="145" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="900">
        先估再算帳
      </text>
    </svg>
  );
};

// ============================================================================
// 單元大廳（Hub）＋ 5 枚星狐市集徽章櫃
// ============================================================================

const U3BadgeIconSvg: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => (
  <svg viewBox="0 0 48 48" className="w-9 h-9 shrink-0" aria-hidden="true">
    <rect
      x="4"
      y="4"
      width="40"
      height="40"
      rx="12"
      fill={stageNumber === 5 ? '#FEF3C7' : accentColor}
      fillOpacity={stageNumber === 5 ? '1' : '0.16'}
      stroke={accentColor}
      strokeWidth="2.5"
    />
    {stageNumber === 5 ? (
      <>
        <path d="M16 14H32V22C32 26.8 28.5 30 24 30C19.5 30 16 26.8 16 22V14Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
        <path d="M24 30V35M18 35H30" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx="24" cy="24" r="11" fill="#451A03" stroke={accentColor} strokeWidth="2.2" />
        <text x="24" y="28.5" textAnchor="middle" fill="#FDE047" fontSize="13" fontWeight="900">
          {stageNumber === 1 ? '≈' : stageNumber === 2 ? '進' : stageNumber === 3 ? '捨' : '45'}
        </text>
      </>
    )}
  </svg>
);

export interface MathU3HubProps {
  unit: UnitManifest;
  onSelectStage: (stageId: string) => void;
}

export const MathU3Hub: React.FC<MathU3HubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();
  const heroArt = MATH_STORYBOOK_META.g4s2U3Rounding;
  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }
  const unlockedCount = unit.stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <div
      data-testid="g4s2-u3-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* 星狐精靈市集橫幅 */}
      <section className="bg-amber-950 text-white rounded-3xl px-6 py-3 border-2 border-amber-600/80 flex items-center justify-between gap-6">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・{unit.unitCode}《{unit.title}》
            </span>
            <span className="text-xs font-bold text-amber-200 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Starfox Spirit Market
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight">{unit.themeTitle}</h2>
          <p className="text-sm xl:text-base text-amber-100/95 font-medium max-w-4xl">
            {unit.description}
          </p>
        </div>

        <div className="hidden md:flex items-center shrink-0">
          <BaseStorybookFrame
            testId="g4s2-u3-hub-hero-art"
            dataAssetKey={heroArt.key}
            src={heroArt.src}
            alt={heroArt.alt}
            objectPositionClass={heroArt.objectPositionClass}
            className="w-[152px] xl:w-[178px] aspect-video rounded-2xl border-2 border-amber-300/85 shadow-[0_0_20px_rgba(245,158,11,0.35)]"
          />
        </div>
      </section>

      {/* 五大關卡按鈕 */}
      <section aria-label="概數五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBoss = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-g4s2-u3-enter-${stage.id}`}
              data-testid={`g4s2-u3-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBoss
                  ? 'md:col-span-2 bg-amber-50/95 hover:bg-amber-100/85 border-amber-500 hover:border-amber-800 shadow-[0_4px_0_#b45309]'
                  : 'bg-white hover:bg-amber-50/60 border-slate-300 hover:border-amber-700 shadow-[0_4px_0_#cbd5e1]'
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
                    <span className="text-xs font-extrabold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full">
                      練習中
                    </span>
                  )}
                </div>

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-amber-800 transition-colors">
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
                    : 'bg-amber-900 group-hover:bg-amber-600'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 5 枚星狐市集徽章展示櫃 */}
      <section
        aria-label="星狐市集榮譽徽章櫃"
        className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-2.5 space-y-2"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-amber-600" />
            <h3 className="text-sm font-black text-slate-900">星狐市集榮譽徽章櫃</h3>
          </div>
          <span className="text-xs font-black bg-amber-950 text-amber-300 px-3 py-0.5 rounded-full tabular-nums-mono">
            已解鎖 {unlockedCount} ∕ {unit.stages.length}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {unit.stages.map((stage) => {
            const unlocked = Boolean(unlockedMap[stage.id]);
            return (
              <div
                key={stage.badge.id}
                data-testid={`g4s2-u3-badge-slot-${stage.id}`}
                data-unlocked={unlocked ? 'true' : 'false'}
                className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                  unlocked
                    ? 'bg-amber-50/75 border-amber-300 shadow-xs'
                    : 'bg-slate-50 border-slate-200 opacity-75'
                }`}
              >
                {unlocked ? (
                  <U3BadgeIconSvg
                    stageNumber={stage.stageNumber}
                    accentColor={stage.badge.accentColor}
                  />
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
    </div>
  );
};

// ============================================================================
// 數位位值看板元件（支援位數與右鄰底線高亮、連續進位骨牌翻轉動畫）
// ============================================================================

const PLACE_ORDER: readonly { power: number; label: string }[] = [
  { power: 100000, label: '十萬' },
  { power: 10000, label: '萬' },
  { power: 1000, label: '千' },
  { power: 100, label: '百' },
  { power: 10, label: '十' },
  { power: 1, label: '個' },
];

const PlaceValueDigitBoard: React.FC<{
  value: number;
  targetPlace: RoundingPlace;
  showGuideUnderline: boolean;
  dominoFlip: boolean;
}> = ({ value, targetPlace, showGuideUnderline, dominoFlip }) => {
  const rightPower =
    targetPlace === 10000 ? 1000 : targetPlace === 1000 ? 100 : targetPlace === 100 ? 10 : 1;

  // 只顯示實際有值的位數（至少 4 位以便觀察千／百／十／個）
  const visibleCols = PLACE_ORDER.filter((col) => value >= col.power || col.power <= 1000);

  return (
    <div className="bg-slate-900 rounded-2xl p-3 border-2 border-slate-700 space-y-2">
      <div className="flex items-center justify-between text-xs font-black">
        <span className="text-amber-300">數位位值看板（目標：{PLACE_LABELS[targetPlace]}）</span>
        <span className="text-slate-300">
          {showGuideUnderline
            ? `已亮起「${PLACE_LABELS[targetPlace]}」與右鄰「${RIGHT_NEIGHBOR_PLACE_LABELS[targetPlace]}」`
            : '觀察目標位數與右鄰數字'}
        </span>
      </div>

      <div className="flex items-stretch justify-center gap-1.5">
        {visibleCols.map((col) => {
          const digit = Math.floor(value / col.power) % 10;
          const isTarget = col.power === targetPlace;
          const isRightNeighbor = col.power === rightPower;
          const isTail = col.power < targetPlace;
          const isDominoNine = dominoFlip && col.power >= targetPlace && digit === 9;

          return (
            <div
              key={col.label}
              className={`flex-1 max-w-[64px] rounded-xl px-1.5 py-2 text-center border-2 transition-all ${
                isDominoNine
                  ? 'bg-amber-400 border-amber-200 text-slate-950 -rotate-6 shadow-md'
                  : isTarget && showGuideUnderline
                    ? 'bg-amber-500/25 border-amber-400 text-white'
                    : isRightNeighbor && showGuideUnderline
                      ? 'bg-sky-500/25 border-sky-400 text-white'
                      : 'bg-slate-800 border-slate-700 text-white'
              }`}
            >
              <div
                className={`text-[11px] font-black ${
                  isDominoNine
                    ? 'text-slate-900'
                    : isTarget
                      ? 'text-amber-300'
                      : isRightNeighbor
                        ? 'text-sky-300'
                        : 'text-slate-400'
                }`}
              >
                {col.label}
              </div>
              <div
                className={`text-2xl font-black tabular-nums-mono leading-tight ${
                  isDominoNine
                    ? 'text-slate-950'
                    : isTail && showGuideUnderline
                      ? 'text-sky-200'
                      : 'text-white'
                }`}
              >
                {digit}
              </div>
              {/* 目標位與右鄰底線高亮 */}
              <div
                className={`mt-1 h-1.5 rounded-full ${
                  isDominoNine
                    ? 'bg-slate-950'
                    : isTarget && showGuideUnderline
                      ? 'bg-amber-400'
                      : isRightNeighbor && showGuideUnderline
                        ? 'bg-sky-400'
                        : 'bg-transparent'
                }`}
              />
            </div>
          );
        })}
      </div>

      {dominoFlip && (
        <div className="text-center text-xs font-black text-amber-300 bg-amber-950/80 border border-amber-500/70 rounded-xl py-1 px-2">
          骨牌連續進位演示：9 ＋ 1 ＝ 10 ➔ 寫 0 並往前一位推 ＋1！
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 通用 U3 關卡外框（首錯不公布正解、保留選取狀態、琥珀色引導＋視覺後果動畫）
// ============================================================================

interface U3ChoiceGridProps<TValue> {
  options: readonly U3ChoiceOption<TValue>[];
  selectedKey: string | null;
  stepSolved: boolean;
  hasMistakeOnSelection: boolean;
  stackedCards?: boolean;
  onSelect: (key: string) => void;
}

function U3ChoiceGrid<TValue>({
  options,
  selectedKey,
  stepSolved,
  hasMistakeOnSelection,
  stackedCards = false,
  onSelect,
}: U3ChoiceGridProps<TValue>) {
  const letters = ['A', 'B', 'C', 'D'];
  return (
    <div className={stackedCards ? 'grid grid-cols-1 gap-2' : 'grid grid-cols-2 gap-2.5'}>
      {options.map((opt, idx) => {
        const isSelected = selectedKey === opt.key;
        const isSolvedCorrect = stepSolved && opt.isCorrect;
        const isWrongPicked = !stepSolved && isSelected && hasMistakeOnSelection;

        return (
          <button
            key={opt.key}
            type="button"
            disabled={stepSolved}
            data-testid={`u3-choice-${idx}`}
            aria-pressed={isSelected}
            onClick={() => onSelect(opt.key)}
            className={`pit-btn rounded-2xl border-2 px-3.5 py-2.5 text-left flex items-center gap-3 cursor-pointer transition-all ${
              isSolvedCorrect
                ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-300 text-emerald-950 shadow-[0_3px_0_#059669]'
                : isWrongPicked
                  ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-900 shadow-[0_3px_0_#d97706]'
                  : isSelected
                    ? 'bg-amber-50 border-amber-600 ring-2 ring-amber-200 text-slate-950 shadow-[0_3px_0_#d97706]'
                    : 'bg-white hover:bg-slate-50 border-slate-300 hover:border-slate-500 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
            }`}
          >
            <span
              className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 ${
                isSolvedCorrect
                  ? 'bg-emerald-600 text-white'
                  : isWrongPicked
                    ? 'bg-amber-500 text-slate-950'
                    : isSelected
                      ? 'bg-amber-700 text-white'
                      : 'bg-slate-900 text-white'
              }`}
            >
              {letters[idx]}
            </span>
            <div className="min-w-0">
              <div
                className={
                  stackedCards
                    ? 'text-sm lg:text-base font-black text-slate-900 leading-snug'
                    : 'text-base lg:text-lg xl:text-xl font-black tabular-nums-mono leading-tight truncate'
                }
              >
                {opt.label}
              </div>
              {opt.sublabel && (
                <div className="text-xs font-bold text-slate-500 mt-0.5">{opt.sublabel}</div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

interface U3StageShellProps<
  TQuestion extends { id: string; signature: string; prompt: string; options: U3ChoiceOption<TValue>[] },
  TValue,
> {
  unit: UnitManifest;
  stageMeta: StageMeta;
  missionTitle: string;
  missionLines: readonly string[];
  questions: TQuestion[];
  stackedChoices?: boolean;
  onReplayGenerate: (prevSigs: ReadonlySet<string>) => TQuestion[];
  onBackToHub: () => void;
  onNextStage?: () => void;
  questionBadge: (q: TQuestion) => string;
  renderVisual: (
    q: TQuestion,
    consequence: U3VisualConsequence,
    wiggleTick: number,
    stepSolved: boolean
  ) => React.ReactNode;
}

function U3StageShell<
  TQuestion extends { id: string; signature: string; prompt: string; options: U3ChoiceOption<TValue>[] },
  TValue,
>({
  unit,
  stageMeta,
  missionTitle,
  missionLines,
  questions: initialQuestions,
  stackedChoices = false,
  onReplayGenerate,
  onBackToHub,
  onNextStage,
  questionBadge,
  renderVisual,
}: U3StageShellProps<TQuestion, TValue>) {
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<TQuestion[]>(initialQuestions);
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [hasMistakeOnSelection, setHasMistakeOnSelection] = useState(false);
  const [consequence, setConsequence] = useState<U3VisualConsequence>('none');
  const [wiggleTick, setWiggleTick] = useState(0);
  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: string;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];

  const resetStepState = () => {
    setSelectedKey(null);
    setStepSolved(false);
    setHasMistakeOnSelection(false);
    setConsequence('none');
    setFeedback(null);
  };

  const handleSelectOption = (key: string) => {
    if (stepSolved) return;
    setSelectedKey(key);
    setHasMistakeOnSelection(false);
    setConsequence('none');
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (stepSolved || !selectedKey) return;
    const res = evaluateU3Choice(currentTask.options, selectedKey);
    if (res.passed) {
      setStepSolved(true);
      setHasMistakeOnSelection(false);
      setConsequence('none');
      setFeedback({ tone: 'success', text: res.feedbackText });
    } else {
      // 首錯絕不公布正解：保留選取狀態、紀錄迷思標籤、顯示琥珀色引導與視覺後果動畫
      markMistake(unit.id, stageMeta.id, res.misconceptionTag);
      setHasMistakeOnSelection(true);
      setConsequence(res.visualConsequence);
      setWiggleTick((t) => t + 1);
      setFeedback({ tone: 'hint', text: res.feedbackText });
    }
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStepState();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    prevSigsRef.current = new Set(tasks.map((t) => t.signature));
    const nextTasks = onReplayGenerate(prevSigsRef.current);
    setTasks(nextTasks);
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetStepState();
    markStageEnter(unit.id, stageMeta.id);
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={<span>{currentTask.prompt}</span>}
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 ${stageMeta.stageNumber}｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title={missionTitle}
            onStart={() => setShowMission(false)}
          >
            {missionLines.map((line, idx) => (
              <p key={idx}>{line}</p>
            ))}
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={stageMeta.title}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="星狐財務總管的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : undefined
      }
      bottomControls={
        <>
          <div className="text-sm lg:text-base font-bold text-slate-600 flex items-center gap-2">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-950 text-xs font-black">
              {questionBadge(currentTask)}
            </span>
            <span>
              {stepSolved
                ? '太棒了！點右側按鈕進入下一項任務。'
                : selectedKey
                  ? '選好了！按下「確認送出」檢查答案。'
                  : '先看清指定位數與概數規則，再選出最正確的選項。'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!stepSolved ? (
              <button
                id="btn-u3-submit"
                type="button"
                disabled={!selectedKey}
                onClick={handleSubmit}
                className={`pit-btn px-6 py-3 rounded-2xl font-black text-lg flex items-center gap-2 ${
                  selectedKey
                    ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-[0_4px_0_#92400e] cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-5 h-5" />
                <span>確認送出</span>
              </button>
            ) : (
              <button
                id="btn-u3-next"
                type="button"
                onClick={handleAdvance}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] cursor-pointer flex items-center gap-2"
              >
                <span>{stepIdx < tasks.length - 1 ? '下一項市集任務' : '完成關卡・領取徽章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div className="w-full h-full min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* 左側：星狐市集互動視覺模型 */}
        <div className="lg:col-span-6 bg-white rounded-2xl border-2 border-amber-200 p-3.5 xl:p-4 flex flex-col justify-between min-h-0 overflow-hidden shadow-xs">
          {renderVisual(currentTask, consequence, wiggleTick, stepSolved)}
        </div>

        {/* 右側：題目與作答選項 */}
        <div className="lg:col-span-6 bg-white rounded-2xl border-2 border-slate-200 p-3.5 xl:p-4 flex flex-col justify-between gap-2.5 min-h-0 overflow-hidden shadow-xs">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-300">
                {questionBadge(currentTask)}
              </span>
              <span className="text-xs font-extrabold text-slate-500">大整數概數判斷（≈）</span>
            </div>
            <div className="rounded-2xl bg-amber-50/70 border-2 border-amber-200 px-4 py-2.5 text-base lg:text-lg font-black text-slate-900 leading-relaxed">
              {currentTask.prompt}
            </div>
          </div>

          <U3ChoiceGrid
            options={currentTask.options}
            selectedKey={selectedKey}
            stepSolved={stepSolved}
            hasMistakeOnSelection={hasMistakeOnSelection}
            stackedCards={stackedChoices}
            onSelect={handleSelectOption}
          />
        </div>
      </div>
    </StageLayout>
  );
}

// ============================================================================
// S1：精確數 vs. 概數雷達
// ============================================================================

const Stage1RadarVisual: React.FC<{
  q: U3Stage1Question;
  consequence: U3VisualConsequence;
  wiggleTick: number;
  stepSolved: boolean;
}> = ({ q, consequence, wiggleTick, stepSolved }) => {
  const isMismatch = consequence === 'radar_mismatch';
  const isFindingApprox = q.targetCategory === 'approx';

  return (
    <div key={`${q.id}-${wiggleTick}`} className={`h-full flex flex-col justify-between gap-2 ${isMismatch ? 'animate-gentle-wiggle' : ''}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Radar className="w-5 h-5 text-amber-700" />
          <span className="text-sm font-black text-slate-900">星狐精確數 ∕ 概數雙頻雷達</span>
        </div>
        <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-slate-900 text-amber-300">
          {q.radarBadge}
        </span>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 420 215" className="w-full h-full max-h-[220px]" aria-hidden="true">
          <rect x="6" y="6" width="408" height="203" rx="16" fill="#0F172A" stroke="#F59E0B" strokeWidth="2.5" />
          {/* 左側：精確數鎖定區 */}
          <rect
            x="20"
            y="22"
            width="176"
            height="170"
            rx="12"
            fill={!isFindingApprox ? '#451A03' : '#1E293B'}
            stroke={!isFindingApprox ? '#F59E0B' : '#475569'}
            strokeWidth={!isFindingApprox ? '3' : '2'}
          />
          <text x="108" y="48" textAnchor="middle" fill="#FDE047" fontSize="15" fontWeight="900">
            精確數頻道
          </text>
          {isMismatch || stepSolved ? (
            <>
              <text x="108" y="70" textAnchor="middle" fill="#CBD5E1" fontSize="11.5" fontWeight="800">
                一碼都不能改的編號
              </text>
              {['學號・證件號', '電話・車牌號', '門牌・密碼鎖'].map((item, idx) => (
                <g key={item} transform={`translate(34, ${84 + idx * 32})`}>
                  <rect width="148" height="24" rx="6" fill="#334155" />
                  <text x="74" y="16" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="800">
                    {item}
                  </text>
                </g>
              ))}
            </>
          ) : (
            <>
              <circle cx="108" cy="112" r="34" fill="none" stroke="#F59E0B" strokeWidth="2" strokeDasharray="5 4" />
              <circle cx="108" cy="112" r="18" fill="none" stroke="#FDE047" strokeWidth="1.5" />
              <text x="108" y="117" textAnchor="middle" fill="#FDE047" fontSize="16" fontWeight="900">
                ＝
              </text>
              <text x="108" y="168" textAnchor="middle" fill="#CBD5E1" fontSize="11.5" fontWeight="800">
                等待自行判讀訊號
              </text>
            </>
          )}

          {/* 右側：概數波動區 */}
          <rect
            x="224"
            y="22"
            width="176"
            height="170"
            rx="12"
            fill={isFindingApprox ? '#451A03' : '#1E293B'}
            stroke={isFindingApprox ? '#F59E0B' : '#475569'}
            strokeWidth={isFindingApprox ? '3' : '2'}
          />
          <text x="312" y="48" textAnchor="middle" fill="#34D399" fontSize="15" fontWeight="900">
            概數（≈）頻道
          </text>
          {isMismatch || stepSolved ? (
            <>
              <text x="312" y="70" textAnchor="middle" fill="#CBD5E1" fontSize="11.5" fontWeight="800">
                方便溝通的統計與測量
              </text>
              {['觀眾人數・人口數', '山脈高度・海岸線', '藏書量・市集產量'].map((item, idx) => (
                <g key={item} transform={`translate(238, ${84 + idx * 32})`}>
                  <rect width="148" height="24" rx="6" fill="#065F46" />
                  <text x="74" y="16" textAnchor="middle" fill="#ECFDF5" fontSize="12" fontWeight="800">
                    {item}
                  </text>
                </g>
              ))}
            </>
          ) : (
            <>
              <circle cx="312" cy="112" r="34" fill="none" stroke="#34D399" strokeWidth="2" strokeDasharray="5 4" />
              <circle cx="312" cy="112" r="18" fill="none" stroke="#6EE7B7" strokeWidth="1.5" />
              <text x="312" y="117" textAnchor="middle" fill="#34D399" fontSize="16" fontWeight="900">
                ≈
              </text>
              <text x="312" y="168" textAnchor="middle" fill="#CBD5E1" fontSize="11.5" fontWeight="800">
                等待自行判讀訊號
              </text>
            </>
          )}

          {stepSolved && (
            <rect x="135" y="170" width="150" height="26" rx="13" fill="#10B981" />
          )}
          {stepSolved && (
            <text x="210" y="187" textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontWeight="900">
              雷達分類確認完成！
            </text>
          )}
        </svg>
      </div>

      <div
        className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border ${
          isMismatch
            ? 'bg-amber-100 border-amber-400 text-amber-950'
            : 'bg-amber-50 border-amber-200 text-amber-900'
        }`}
      >
        {isMismatch
          ? '雷達重校提示：想想看，如果把這個數字改成「大約多少」，原本的功能還行得通嗎？'
          : isFindingApprox
            ? '本題任務：請選出「適合用概數（≈）」來表示的統計量或測量值！'
            : '本題任務：請選出「絕對不能取概數」、必須一碼不差的精確編號！'}
      </div>
    </div>
  );
};

export const MathU3Stage1: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[0] ?? G4S2_MATH_U3_STAGES[0];
  const [initialTasks] = useState(() => generateU3Stage1Round({ rng }));

  return (
    <U3StageShell
      unit={unit}
      stageMeta={stageMeta}
      missionTitle="精確數 vs. 概數雷達：分辨編號與統計量"
      missionLines={[
        '星狐市集每天都會收到各式各樣的數字，但不是每個大數字都適合取概數喔！',
        '請用雷達分辨：哪些是「錯一位就失效的編號（精確數）」，哪些是「適合快速溝通的統計量（概數）」！',
      ]}
      questions={initialTasks}
      stackedChoices
      onReplayGenerate={(prevSigs) => generateU3Stage1Round({ rng, prevSignatures: prevSigs })}
      onBackToHub={onBackToHub}
      onNextStage={onNextStage}
      questionBadge={(q) => q.radarBadge}
      renderVisual={(q, consequence, wiggleTick, stepSolved) => (
        <Stage1RadarVisual
          q={q}
          consequence={consequence}
          wiggleTick={wiggleTick}
          stepSolved={stepSolved}
        />
      )}
    />
  );
};

// ============================================================================
// S2：星狐採購帶錢包（無條件進入法＋多餘紙鈔飄回星狐錢包動畫）
// ============================================================================

const Stage2WalletVisual: React.FC<{
  q: U3Stage2Question;
  consequence: U3VisualConsequence;
  wiggleTick: number;
  stepSolved: boolean;
}> = ({ q, consequence, wiggleTick, stepSolved }) => {
  const [showPlaceLens, setShowPlaceLens] = useState(false);
  const isBillReturn = consequence === 'extra_bill_return';
  const isUnderline = consequence === 'place_board_underline' || showPlaceLens;
  const isShort = consequence === 'wallet_short_wiggle';

  return (
    <div
      key={`${q.id}-${wiggleTick}`}
      className={`h-full flex flex-col justify-between gap-2 ${
        isBillReturn || isShort || consequence === 'place_board_underline'
          ? 'animate-gentle-wiggle'
          : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wallet className="w-5 h-5 text-amber-700" />
          <span className="text-sm font-black text-slate-900">星狐採購錢包與數位看板</span>
        </div>
        <button
          type="button"
          onClick={() => setShowPlaceLens((v) => !v)}
          className="touch-target px-3 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-xs font-black text-amber-950 cursor-pointer"
        >
          {showPlaceLens ? '隱藏位數底線' : '亮起目標位數底線'}
        </button>
      </div>

      <PlaceValueDigitBoard
        value={q.originalNumber}
        targetPlace={q.place}
        showGuideUnderline={isUnderline}
        dominoFlip={false}
      />

      {/* 星狐錢包視覺後果舞台（多餘紙鈔飄回錢包動畫） */}
      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 420 116" className="w-full h-full max-h-[120px]" aria-hidden="true">
          <rect x="6" y="6" width="408" height="104" rx="14" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="2" />
          {/* 星狐錢包 */}
          <rect x="20" y="22" width="118" height="72" rx="14" fill="#92400E" stroke="#FDE68A" strokeWidth="2.5" />
          <rect x="98" y="46" width="44" height="24" rx="8" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2" />
          <circle cx="114" cy="58" r="4" fill="#451A03" />
          <text x="64" y="54" textAnchor="middle" fill="#FEF3C7" fontSize="13" fontWeight="900">
            星狐錢包
          </text>
          <text x="64" y="73" textAnchor="middle" fill="#FDE047" fontSize="11" fontWeight="800">
            面額 {formatIntWithCommas(q.place)}
          </text>

          {/* 視覺後果狀態 */}
          {isBillReturn ? (
            <>
              {/* 多出來的紙鈔飄回星狐錢包 */}
              <g className="starfox-float">
                <rect x="174" y="20" width="94" height="40" rx="8" fill="#FEF08A" stroke="#D97706" strokeWidth="2.5" strokeDasharray="4 2" />
                <text x="221" y="45" textAnchor="middle" fill="#92400E" fontSize="13" fontWeight="900">
                  +{formatIntWithCommas(q.place)} 飄回
                </text>
              </g>
              <path d="M170 42H144M152 35L143 42L152 49" stroke="#D97706" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <text x="278" y="84" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="900">
                尾數全部是 0，多帶的鈔票飛回錢包囉！
              </text>
            </>
          ) : isShort ? (
            <>
              <rect x="164" y="24" width="234" height="68" rx="12" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
              <text x="281" y="52" textAnchor="middle" fill="#92400E" fontSize="14" fontWeight="900">
                錢袋還差一點點尾數不夠付！
              </text>
              <text x="281" y="74" textAnchor="middle" fill="#B45309" fontSize="12" fontWeight="800">
                無條件進入法：只要有非 0 尾數就要多進 1
              </text>
            </>
          ) : (
            <>
              <rect x="164" y="24" width="234" height="68" rx="12" fill={stepSolved ? '#DCFCE7' : '#FFFFFF'} stroke={stepSolved ? '#16A34A' : '#E2E8F0'} strokeWidth="2" />
              <text x="281" y="52" textAnchor="middle" fill={stepSolved ? '#14532D' : '#0F172A'} fontSize="14" fontWeight="900">
                {stepSolved
                  ? `付款成功：≈ ${formatIntWithCommas(q.answer)} ${q.unitLabel}`
                  : `原數：${formatIntWithCommas(q.originalNumber)} ${q.unitLabel}`}
              </text>
              <text x="281" y="74" textAnchor="middle" fill="#64748B" fontSize="12" fontWeight="800">
                無條件進入法取到「{q.placeLabel}」
              </text>
            </>
          )}
        </svg>
      </div>
    </div>
  );
};

export const MathU3Stage2: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[1] ?? G4S2_MATH_U3_STAGES[1];
  const [initialTasks] = useState(() => generateU3Stage2Round({ rng }));

  return (
    <U3StageShell
      unit={unit}
      stageMeta={stageMeta}
      missionTitle="星狐採購帶錢包：無條件進入法"
      missionLines={[
        '買東西帶大鈔或預約接駁座位時，只要多出一點點零頭就要用「無條件進入法」多進 1 才夠！',
        '但要睜大眼睛：如果指定位數後面「全部都是 0」，已經剛剛好湊滿，絕不能多進位喔！',
      ]}
      questions={initialTasks}
      onReplayGenerate={(prevSigs) => generateU3Stage2Round({ rng, prevSignatures: prevSigs })}
      onBackToHub={onBackToHub}
      onNextStage={onNextStage}
      questionBadge={(q) => `無條件進入法・取到${q.placeLabel}`}
      renderVisual={(q, consequence, wiggleTick, stepSolved) => (
        <Stage2WalletVisual
          q={q}
          consequence={consequence}
          wiggleTick={wiggleTick}
          stepSolved={stepSolved}
        />
      )}
    />
  );
};

// ============================================================================
// S3：能量果裝箱站（無條件捨去法＋未滿箱 999 邊界視覺後果）
// ============================================================================

const Stage3PackingVisual: React.FC<{
  q: U3Stage3Question;
  consequence: U3VisualConsequence;
  wiggleTick: number;
  stepSolved: boolean;
}> = ({ q, consequence, wiggleTick, stepSolved }) => {
  const [showPlaceLens, setShowPlaceLens] = useState(false);
  const isCrateIncomplete = consequence === 'crate_incomplete_wiggle';
  const isUnderline = consequence === 'place_board_underline' || showPlaceLens;

  return (
    <div
      key={`${q.id}-${wiggleTick}`}
      className={`h-full flex flex-col justify-between gap-2 ${
        isCrateIncomplete || consequence === 'place_board_underline' ? 'animate-gentle-wiggle' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Box className="w-5 h-5 text-orange-600" />
          <span className="text-sm font-black text-slate-900">能量果裝箱站數位看板</span>
        </div>
        <button
          type="button"
          onClick={() => setShowPlaceLens((v) => !v)}
          className="touch-target px-3 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-xs font-black text-amber-950 cursor-pointer"
        >
          {showPlaceLens ? '隱藏位數底線' : '亮起目標位數底線'}
        </button>
      </div>

      <PlaceValueDigitBoard
        value={q.originalNumber}
        targetPlace={q.place}
        showGuideUnderline={isUnderline}
        dominoFlip={false}
      />

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 420 116" className="w-full h-full max-h-[120px]" aria-hidden="true">
          <rect x="6" y="6" width="408" height="104" rx="14" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="2" />
          {/* 滿箱出貨區 */}
          <rect x="20" y="20" width="176" height="76" rx="12" fill={stepSolved ? '#DCFCE7' : '#FFFFFF'} stroke={stepSolved ? '#16A34A' : '#EA580C'} strokeWidth="2" />
          <text x="108" y="45" textAnchor="middle" fill="#9A3412" fontSize="12.5" fontWeight="900">
            每 {formatIntWithCommas(q.place)} 滿一整箱
          </text>
          <text x="108" y="74" textAnchor="middle" fill="#0F172A" fontSize="15" fontWeight="900">
            {stepSolved ? `≈ ${formatIntWithCommas(q.answer)} ${q.unitLabel}` : `原量 ${formatIntWithCommas(q.originalNumber)}`}
          </text>

          {/* 零頭捨去區（答錯進位時顯示未滿箱能量果提醒） */}
          <rect
            x="212"
            y="20"
            width="188"
            height="76"
            rx="12"
            fill={isCrateIncomplete ? '#FEF3C7' : '#F8FAFC'}
            stroke={isCrateIncomplete ? '#D97706' : '#CBD5E1'}
            strokeWidth="2.5"
            strokeDasharray="5 3"
          />
          <text x="306" y="45" textAnchor="middle" fill={isCrateIncomplete ? '#92400E' : '#475569'} fontSize="12.5" fontWeight="900">
            {isCrateIncomplete ? '未滿箱警示：不能進位！' : '未滿一整份的零頭'}
          </text>
          <text x="306" y="68" textAnchor="middle" fill={isCrateIncomplete ? '#B45309' : '#64748B'} fontSize="12" fontWeight="800">
            {isCrateIncomplete
              ? `就算只差一點點沒裝滿也要捨去`
              : `${q.placeLabel}右邊全數無條件捨去變 0`}
          </text>
          <text x="306" y="86" textAnchor="middle" fill="#64748B" fontSize="11" fontWeight="800">
            {q.scenarioTag}
          </text>
        </svg>
      </div>
    </div>
  );
};

export const MathU3Stage3: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[2] ?? G4S2_MATH_U3_STAGES[2];
  const [initialTasks] = useState(() => generateU3Stage3Round({ rng }));

  return (
    <U3StageShell
      unit={unit}
      stageMeta={stageMeta}
      missionTitle="能量果裝箱站：無條件捨去法"
      missionLines={[
        '裝箱出貨或滿千換贈品時，只要沒有湊滿一整份，零頭就不能算數，要使用「無條件捨去法」！',
        '就算尾數是 999、只差 1 就湊滿，一樣要堅定把尾數通通捨去變成 0 喔！',
      ]}
      questions={initialTasks}
      onReplayGenerate={(prevSigs) => generateU3Stage3Round({ rng, prevSignatures: prevSigs })}
      onBackToHub={onBackToHub}
      onNextStage={onNextStage}
      questionBadge={(q) => `無條件捨去法・取到${q.placeLabel}`}
      renderVisual={(q, consequence, wiggleTick, stepSolved) => (
        <Stage3PackingVisual
          q={q}
          consequence={consequence}
          wiggleTick={wiggleTick}
          stepSolved={stepSolved}
        />
      )}
    />
  );
};

// ============================================================================
// S4：四捨五入魔法秤（骨牌連續進位翻轉＋4 捨 5 入天秤視覺）
// ============================================================================

const Stage4ScaleVisual: React.FC<{
  q: U3Stage4Question;
  consequence: U3VisualConsequence;
  wiggleTick: number;
  stepSolved: boolean;
}> = ({ q, consequence, wiggleTick, stepSolved }) => {
  const [showPlaceLens, setShowPlaceLens] = useState(false);
  const isDomino = consequence === 'domino_carry_flip';
  const isUnderline = consequence === 'place_board_underline' || showPlaceLens;
  const isScaleTip = consequence === 'scale_tip_wiggle';

  return (
    <div
      key={`${q.id}-${wiggleTick}`}
      className={`h-full flex flex-col justify-between gap-2 ${
        isDomino || isScaleTip || consequence === 'place_board_underline'
          ? 'animate-gentle-wiggle'
          : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5 text-amber-700" />
          <span className="text-sm font-black text-slate-900">四捨五入魔法秤與骨牌板</span>
        </div>
        <button
          type="button"
          onClick={() => setShowPlaceLens((v) => !v)}
          className="touch-target px-3 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-xs font-black text-amber-950 cursor-pointer"
        >
          {showPlaceLens ? '隱藏右鄰位底線' : '亮起右鄰觀察位'}
        </button>
      </div>

      <PlaceValueDigitBoard
        value={q.originalNumber}
        targetPlace={q.place}
        showGuideUnderline={isUnderline}
        dominoFlip={isDomino}
      />

      {/* 四捨五入魔法秤 SVG */}
      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 420 116" className="w-full h-full max-h-[120px]" aria-hidden="true">
          <rect x="6" y="6" width="408" height="104" rx="14" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="2" />
          {/* 左秤盤：0~4 捨去 */}
          <rect
            x="22"
            y="22"
            width="154"
            height="68"
            rx="12"
            fill={isScaleTip && q.rightNeighborDigit <= 4 ? '#FEF3C7' : '#F1F5F9'}
            stroke={isScaleTip && q.rightNeighborDigit <= 4 ? '#D97706' : '#94A3B8'}
            strokeWidth="2.5"
          />
          <text x="99" y="48" textAnchor="middle" fill="#0F172A" fontSize="14" fontWeight="900">
            右鄰 0・1・2・3・4
          </text>
          <text x="99" y="72" textAnchor="middle" fill="#475569" fontSize="13" fontWeight="900">
            四捨（直接捨去變 0）
          </text>

          {/* 支點 */}
          <polygon points="210,36 196,86 224,86" fill="#92400E" />
          <circle cx="210" cy="36" r="8" fill="#FDE047" stroke="#92400E" strokeWidth="2.5" />

          {/* 右秤盤：5~9 進位 */}
          <rect
            x="244"
            y="22"
            width="154"
            height="68"
            rx="12"
            fill={isScaleTip && q.rightNeighborDigit >= 5 ? '#FEF3C7' : '#FEF9C3'}
            stroke={isScaleTip && q.rightNeighborDigit >= 5 ? '#D97706' : '#F59E0B'}
            strokeWidth="2.5"
          />
          <text x="321" y="48" textAnchor="middle" fill="#92400E" fontSize="14" fontWeight="900">
            右鄰 5・6・7・8・9
          </text>
          <text x="321" y="72" textAnchor="middle" fill="#B45309" fontSize="13" fontWeight="900">
            五入（目標位進 ＋1）
          </text>

          {stepSolved && (
            <text x="210" y="103" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="900">
              平衡完成：{formatIntWithCommas(q.originalNumber)} ≈ {formatIntWithCommas(q.answer)}
            </text>
          )}
        </svg>
      </div>
    </div>
  );
};

export const MathU3Stage4: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[3] ?? G4S2_MATH_U3_STAGES[3];
  const [initialTasks] = useState(() => generateU3Stage4Round({ rng }));

  return (
    <U3StageShell
      unit={unit}
      stageMeta={stageMeta}
      missionTitle="四捨五入魔法秤：臨界 4 與 5 及連續進位"
      missionLines={[
        '四捨五入法要盯緊目標位數「右邊緊鄰的那一位」：0 到 4 捨去，5 到 9 進 1！',
        '遇到像 19,960 連續出現 9 的題目，進位時要像骨牌一樣一格一格往前推喔。',
      ]}
      questions={initialTasks}
      onReplayGenerate={(prevSigs) => generateU3Stage4Round({ rng, prevSignatures: prevSigs })}
      onBackToHub={onBackToHub}
      onNextStage={onNextStage}
      questionBadge={(q) => `四捨五入法・取到${q.placeLabel}`}
      renderVisual={(q, consequence, wiggleTick, stepSolved) => (
        <Stage4ScaleVisual
          q={q}
          consequence={consequence}
          wiggleTick={wiggleTick}
          stepSolved={stepSolved}
        />
      )}
    />
  );
};

// ============================================================================
// S5：市集帳本先估再算（帳本拆成兩張概數卡片視覺後果）
// ============================================================================

const Stage5LedgerVisual: React.FC<{
  q: U3Stage5Question;
  consequence: U3VisualConsequence;
  wiggleTick: number;
  stepSolved: boolean;
}> = ({ q, consequence, wiggleTick, stepSolved }) => {
  const [splitCards, setSplitCards] = useState(true);
  const isSplitConsequence = consequence === 'ledger_split_cards';
  const showSplit = splitCards || isSplitConsequence;
  const opWord = q.operation === '+' ? '加' : '減';

  return (
    <div
      key={`${q.id}-${wiggleTick}`}
      className={`h-full flex flex-col justify-between gap-2 ${
        isSplitConsequence || consequence === 'place_board_underline' ? 'animate-gentle-wiggle' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpenText className="w-5 h-5 text-amber-700" />
          <span className="text-sm font-black text-slate-900">星狐市集先估再算帳本</span>
        </div>
        <button
          type="button"
          onClick={() => setSplitCards((v) => !v)}
          className="touch-target px-3 py-1 rounded-xl bg-amber-950 hover:bg-amber-900 text-amber-300 text-xs font-black cursor-pointer"
        >
          {showSplit ? '檢視原始兩筆帳' : '拆成兩張概數卡'}
        </button>
      </div>

      {/* 規則看板 */}
      <div className="rounded-xl bg-amber-950 text-white px-3.5 py-2 flex items-center justify-between gap-2">
        <span className="text-xs font-black text-amber-300">本題帳本規則</span>
        <span className="text-sm font-black">
          先用「{q.methodLabel}」取到「{q.placeLabel}」，再做{opWord}法！
        </span>
      </div>

      {/* 兩張概數卡片分離動畫舞台 */}
      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 420 186" className="w-full h-full max-h-[195px]" aria-hidden="true">
          <rect x="6" y="6" width="408" height="174" rx="16" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2" />

          {/* 左卡片：第一個數先變概數 */}
          <g transform={isSplitConsequence ? 'translate(-6, 0)' : 'translate(0, 0)'}>
            <rect
              x="22"
              y="22"
              width="160"
              height="96"
              rx="14"
              fill={isSplitConsequence ? '#FEF3C7' : '#FFFFFF'}
              stroke={isSplitConsequence ? '#D97706' : '#F59E0B'}
              strokeWidth="2.5"
            />
            <text x="102" y="44" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="900">
              概數卡片 1
            </text>
            <text x="102" y="72" textAnchor="middle" fill="#0F172A" fontSize="19" fontWeight="900">
              {formatIntWithCommas(q.a)}
            </text>
            <text x="102" y="100" textAnchor="middle" fill={stepSolved ? '#047857' : '#B45309'} fontSize="14" fontWeight="900">
              {stepSolved ? `≈ ${formatIntWithCommas(q.roundedA)}` : `先取到${q.placeLabel} ≈ ?`}
            </text>
          </g>

          {/* 中央運算符號 */}
          <circle cx="210" cy="70" r="20" fill="#0F172A" stroke="#FDE047" strokeWidth="2.5" />
          <text x="210" y="78" textAnchor="middle" fill="#FDE047" fontSize="24" fontWeight="900">
            {q.operation === '+' ? '＋' : '－'}
          </text>

          {/* 右卡片：第二個數先變概數 */}
          <g transform={isSplitConsequence ? 'translate(6, 0)' : 'translate(0, 0)'}>
            <rect
              x="238"
              y="22"
              width="160"
              height="96"
              rx="14"
              fill={isSplitConsequence ? '#FEF3C7' : '#FFFFFF'}
              stroke={isSplitConsequence ? '#D97706' : '#F59E0B'}
              strokeWidth="2.5"
            />
            <text x="318" y="44" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="900">
              概數卡片 2
            </text>
            <text x="318" y="72" textAnchor="middle" fill="#0F172A" fontSize="19" fontWeight="900">
              {formatIntWithCommas(q.b)}
            </text>
            <text x="318" y="100" textAnchor="middle" fill={stepSolved ? '#047857' : '#B45309'} fontSize="14" fontWeight="900">
              {stepSolved ? `≈ ${formatIntWithCommas(q.roundedB)}` : `先取到${q.placeLabel} ≈ ?`}
            </text>
          </g>

          {/* 下方算盤退回與估算總計列 */}
          <rect
            x="22"
            y="130"
            width="376"
            height="38"
            rx="10"
            fill={stepSolved ? '#DCFCE7' : isSplitConsequence ? '#78350F' : '#0F172A'}
          />
          <text
            x="210"
            y="154"
            textAnchor="middle"
            fill={stepSolved ? '#14532D' : '#FDE047'}
            fontSize="13.5"
            fontWeight="900"
          >
            {stepSolved
              ? `${formatIntWithCommas(q.roundedA)} ${q.operation === '+' ? '＋' : '－'} ${formatIntWithCommas(q.roundedB)} ＝ ${formatIntWithCommas(q.roundFirstAnswer)} ${q.unitLabel}`
              : isSplitConsequence
                ? '算盤已退回！請先分別算出上面兩張概數卡，再計算！'
                : '順序口訣：先變兩張概數卡片 ➔ 再加或減'}
          </text>
        </svg>
      </div>
    </div>
  );
};

export const MathU3Stage5: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[4] ?? G4S2_MATH_U3_STAGES[4];
  const [initialTasks] = useState(() => generateU3Stage5Round({ rng }));

  return (
    <U3StageShell
      unit={unit}
      stageMeta={stageMeta}
      missionTitle="市集帳本先估再算：先取概數再加減"
      missionLines={[
        '成為星狐財務總管的最後試煉！每筆帳都要嚴格遵守「先取概數，再計算」的規則。',
        '先把兩個大數分別依照指定方法變成概數卡片，再相加或相減，千萬別先精算再取概數喔！',
      ]}
      questions={initialTasks}
      onReplayGenerate={(prevSigs) => generateU3Stage5Round({ rng, prevSignatures: prevSigs })}
      onBackToHub={onBackToHub}
      onNextStage={onNextStage}
      questionBadge={(q) => `先${q.methodLabel}到${q.placeLabel}再算`}
      renderVisual={(q, consequence, wiggleTick, stepSolved) => (
        <Stage5LedgerVisual
          q={q}
          consequence={consequence}
          wiggleTick={wiggleTick}
          stepSolved={stepSolved}
        />
      )}
    />
  );
};

export const MATH_U3_STAGE_COMPONENTS: Record<string, React.ComponentType<StageProps>> = {
  'stage-1': MathU3Stage1,
  'stage-2': MathU3Stage2,
  'stage-3': MathU3Stage3,
  'stage-4': MathU3Stage4,
  'stage-5': MathU3Stage5,
};
