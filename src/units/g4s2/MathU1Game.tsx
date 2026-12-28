import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  Flame,
  Gauge,
  Layers,
  Lock,
  Package,
  Truck,
  Wrench,
} from 'lucide-react';
import { MissionCard } from '../../components/MissionCard';
import { RuleBanner } from '../../components/RuleBanner';
import { StageLayout } from '../../components/StageLayout';
import { BaseStorybookFrame } from '../../components/StorybookFrame';
import { useProgress } from '../../storage/ProgressContext';
import type { StageMeta, UnitManifest } from '../../types/unit';
import { formatIntWithCommas } from '../../utils/g4s2MathHelpers';
import type { StageProps } from '../math-4a-unit09/stages/Stage1TankFiller';
import { MATH_STORYBOOK_META } from '../math-shared/mathStorybookAssets';
import {
  G4S2_MATH_U1_STAGES,
  evaluateU1Choice,
  generateU1Stage1Round,
  generateU1Stage2Round,
  generateU1Stage3Round,
  generateU1Stage4Round,
  generateU1Stage5Round,
  type U1ChoiceOption,
  type U1Stage1Question,
  type U1Stage2Question,
  type U1Stage3Question,
  type U1Stage4Question,
  type U1Stage5Question,
  type U1VisualConsequence,
} from './mathU1MultiDigitMulDiv';

// ============================================================================
// 原創 F1 零件補給站 SVG 標章與封面（全數使用 useId()、零 <title>）
// ============================================================================

export const MathU1EmblemSvg: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId();
  const bgGradId = `${uid}-u1-emblem-bg`;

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
          <stop offset="0%" stopColor="#991B1B" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      <rect x="5" y="5" width="54" height="54" rx="14" fill={`url(#${bgGradId})`} stroke="#FCA5A5" strokeWidth="2.5" />
      <rect x="10" y="10" width="44" height="6" rx="2" fill="#0F172A" />
      <rect x="13" y="11" width="6" height="4" fill="#F8FAFC" />
      <rect x="25" y="11" width="6" height="4" fill="#F8FAFC" />
      <rect x="37" y="11" width="6" height="4" fill="#F8FAFC" />
      <rect x="14" y="22" width="16" height="14" rx="3" fill="#FDE047" stroke="#78350F" strokeWidth="2" />
      <rect x="34" y="22" width="16" height="14" rx="3" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
      <path d="M18 29H26M22 25V33" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M38 29H46" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="42" cy="25.5" r="1.5" fill="#DC2626" />
      <circle cx="42" cy="32.5" r="1.5" fill="#DC2626" />
      <path d="M14 44H50L46 51H18L14 44Z" fill="#0F172A" stroke="#F8FAFC" strokeWidth="1.8" />
      <circle cx="22" cy="49" r="3.5" fill="#FDE047" />
      <circle cx="42" cy="49" r="3.5" fill="#FDE047" />
    </svg>
  );
};

export const MathU1CoverSvg: React.FC<{ className?: string }> = ({
  className = 'w-full h-full',
}) => {
  const uid = useId();
  const skyGradId = `${uid}-u1-cover-sky`;
  const carGradId = `${uid}-u1-cover-car`;

  return (
    <svg
      viewBox="0 0 320 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={skyGradId} x1="0" y1="0" x2="320" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="60%" stopColor="#450A0A" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </linearGradient>
        <linearGradient id={carGradId} x1="80" y1="115" x2="255" y2="150" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" rx="16" fill={`url(#${skyGradId})`} />
      {/* 賽道格紋飾條 */}
      <rect x="0" y="148" width="320" height="32" fill="#1E293B" />
      <path d="M16 164H62M88 164H134M160 164H206M232 164H278" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" strokeDasharray="10 8" />
      {/* 零件補給貨櫃塔 */}
      <rect x="20" y="34" width="62" height="30" rx="6" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2" />
      <text x="51" y="54" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="900">
        × 100
      </text>
      <rect x="20" y="70" width="62" height="30" rx="6" fill="#DC2626" stroke="#FECACA" strokeWidth="2" />
      <text x="51" y="90" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">
        ÷ 100
      </text>
      <rect x="20" y="106" width="62" height="30" rx="6" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
      <text x="51" y="126" textAnchor="middle" fill="#FDE047" fontSize="12" fontWeight="900">
        00 加速
      </text>
      {/* 渦輪計數燈列 */}
      <rect x="116" y="24" width="182" height="44" rx="10" fill="#0F172A" stroke="#EF4444" strokeWidth="2" />
      <circle cx="138" cy="46" r="8" fill="#EF4444" />
      <circle cx="164" cy="46" r="8" fill="#F59E0B" />
      <circle cx="190" cy="46" r="8" fill="#FACC15" />
      <circle cx="216" cy="46" r="8" fill="#34D399" />
      <text x="262" y="51" textAnchor="middle" fill="#F8FAFC" fontSize="14" fontWeight="900">
        F1 補給
      </text>
      {/* F1 賽車剪影 */}
      <path
        d="M114 134L142 114H224L260 128H286L278 142H112L114 134Z"
        fill={`url(#${carGradId})`}
        stroke="#FECACA"
        strokeWidth="2"
      />
      <rect x="172" y="106" width="38" height="10" rx="4" fill="#F8FAFC" />
      <rect x="102" y="114" width="16" height="24" rx="3" fill="#0F172A" stroke="#F8FAFC" strokeWidth="1.5" />
      <circle cx="144" cy="144" r="14" fill="#0F172A" stroke="#CBD5E1" strokeWidth="3" />
      <circle cx="144" cy="144" r="5" fill="#FDE047" />
      <circle cx="246" cy="144" r="14" fill="#0F172A" stroke="#CBD5E1" strokeWidth="3" />
      <circle cx="246" cy="144" r="5" fill="#FDE047" />
    </svg>
  );
};

// ============================================================================
// 單元大廳（Hub）＋ 5 枚徽章展示櫃
// ============================================================================

const U1BadgeIconSvg: React.FC<{ stageNumber: number; accentColor: string }> = ({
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
        <circle cx="24" cy="24" r="11" fill="#0F172A" stroke={accentColor} strokeWidth="2.2" />
        <text x="24" y="28.5" textAnchor="middle" fill="#FDE047" fontSize="13" fontWeight="900">
          {stageNumber === 1 ? '×' : stageNumber === 2 ? '00' : stageNumber === 3 ? '÷' : '餘0'}
        </text>
      </>
    )}
  </svg>
);

export interface MathU1HubProps {
  unit: UnitManifest;
  onSelectStage: (stageId: string) => void;
}

export const MathU1Hub: React.FC<MathU1HubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();
  const heroArt = MATH_STORYBOOK_META.g4s2U1MultiDigit;
  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }
  const unlockedCount = unit.stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <div
      data-testid="g4s2-u1-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* F1 賽車零件補給站橫幅 */}
      <section className="bg-slate-950 text-white rounded-3xl px-6 py-3 border-2 border-red-700/80 flex items-center justify-between gap-6">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black bg-red-600 text-white px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・{unit.unitCode}《{unit.title}》
            </span>
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <Gauge className="w-3.5 h-3.5" />
              F1 Parts Supply Depot
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight">{unit.themeTitle}</h2>
          <p className="text-sm xl:text-base text-slate-200/95 font-medium max-w-4xl">
            {unit.description}
          </p>
        </div>

        <div className="hidden md:flex items-center shrink-0">
          <BaseStorybookFrame
            testId="g4s2-u1-hub-hero-art"
            dataAssetKey={heroArt.key}
            src={heroArt.src}
            alt={heroArt.alt}
            objectPositionClass={heroArt.objectPositionClass}
            className="w-[152px] xl:w-[178px] aspect-video rounded-2xl border-2 border-amber-300/85 shadow-[0_0_20px_rgba(245,158,11,0.35)]"
          />
        </div>
      </section>

      {/* 五大關卡按鈕（2×2 + 第 5 關總調度橫幅） */}
      <section aria-label="多位數乘除五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBoss = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-g4s2-u1-enter-${stage.id}`}
              data-testid={`g4s2-u1-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBoss
                  ? 'md:col-span-2 bg-amber-50/95 hover:bg-amber-100/85 border-amber-400 hover:border-amber-700 shadow-[0_4px_0_#d97706]'
                  : 'bg-white hover:bg-red-50/60 border-slate-300 hover:border-red-700 shadow-[0_4px_0_#cbd5e1]'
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
                    <span className="text-xs font-extrabold text-red-800 bg-red-100 px-2 py-0.5 rounded-full">
                      練習中
                    </span>
                  )}
                </div>

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-red-700 transition-colors">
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
                    : 'bg-slate-900 group-hover:bg-red-600'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 5 枚 F1 補給榮譽徽章櫃 */}
      <section
        aria-label="零件補給站榮譽徽章櫃"
        className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-2.5 space-y-2"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-red-600" />
            <h3 className="text-sm font-black text-slate-900">零件補給站榮譽徽章櫃</h3>
          </div>
          <span className="text-xs font-black bg-slate-900 text-amber-300 px-3 py-0.5 rounded-full tabular-nums-mono">
            已解鎖 {unlockedCount} ∕ {unit.stages.length}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {unit.stages.map((stage) => {
            const unlocked = Boolean(unlockedMap[stage.id]);
            return (
              <div
                key={stage.badge.id}
                data-testid={`g4s2-u1-badge-slot-${stage.id}`}
                data-unlocked={unlocked ? 'true' : 'false'}
                className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                  unlocked
                    ? 'bg-red-50/70 border-red-300 shadow-xs'
                    : 'bg-slate-50 border-slate-200 opacity-75'
                }`}
              >
                {unlocked ? (
                  <U1BadgeIconSvg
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
// 通用關卡作答外框（確保首錯不公布正解、保留選取狀態、觸發視覺後果動畫）
// ============================================================================

interface U1ChoiceGridProps<TValue> {
  options: readonly U1ChoiceOption<TValue>[];
  selectedKey: string | null;
  stepSolved: boolean;
  hasMistakeOnCurrentSelection: boolean;
  onSelect: (key: string) => void;
}

function U1ChoiceGrid<TValue>({
  options,
  selectedKey,
  stepSolved,
  hasMistakeOnCurrentSelection,
  onSelect,
}: U1ChoiceGridProps<TValue>) {
  const letters = ['A', 'B', 'C', 'D'];
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {options.map((opt, idx) => {
        const isSelected = selectedKey === opt.key;
        const isSolvedCorrect = stepSolved && opt.isCorrect;
        const isWrongPicked = !stepSolved && isSelected && hasMistakeOnCurrentSelection;

        return (
          <button
            key={opt.key}
            type="button"
            disabled={stepSolved}
            data-testid={`u1-choice-${idx}`}
            aria-pressed={isSelected}
            onClick={() => onSelect(opt.key)}
            className={`pit-btn rounded-2xl border-2 px-3.5 py-3 text-left flex items-center gap-3 cursor-pointer transition-all ${
              isSolvedCorrect
                ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-300 text-emerald-950 shadow-[0_3px_0_#059669]'
                : isWrongPicked
                  ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-900 shadow-[0_3px_0_#d97706]'
                  : isSelected
                    ? 'bg-red-50 border-red-600 ring-2 ring-red-200 text-slate-950 shadow-[0_3px_0_#dc2626]'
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
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-900 text-white'
              }`}
            >
              {letters[idx]}
            </span>
            <div className="min-w-0">
              <div className="text-base lg:text-lg xl:text-xl font-black tabular-nums-mono leading-tight truncate">
                {opt.label}
              </div>
              {opt.sublabel && (
                <div className="text-xs font-bold text-slate-600 truncate mt-0.5">
                  {opt.sublabel}
                </div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

interface U1StageShellProps<TQuestion extends { id: string; signature: string; prompt: string; options: U1ChoiceOption<TValue>[] }, TValue> {
  unit: UnitManifest;
  stageMeta: StageMeta;
  missionTitle: string;
  missionLines: readonly string[];
  questions: TQuestion[];
  onReplayGenerate: (prevSigs: ReadonlySet<string>) => TQuestion[];
  onBackToHub: () => void;
  onNextStage?: () => void;
  renderVisual: (
    q: TQuestion,
    consequence: U1VisualConsequence,
    wiggleTick: number,
    stepSolved: boolean
  ) => React.ReactNode;
  questionBadge: (q: TQuestion) => string;
}

function U1StageShell<
  TQuestion extends { id: string; signature: string; prompt: string; options: U1ChoiceOption<TValue>[] },
  TValue,
>({
  unit,
  stageMeta,
  missionTitle,
  missionLines,
  questions: initialQuestions,
  onReplayGenerate,
  onBackToHub,
  onNextStage,
  renderVisual,
  questionBadge,
}: U1StageShellProps<TQuestion, TValue>) {
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSigsRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<TQuestion[]>(initialQuestions);
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [hasMistakeOnSelection, setHasMistakeOnSelection] = useState(false);
  const [consequence, setConsequence] = useState<U1VisualConsequence>('none');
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
    const res = evaluateU1Choice(currentTask.options, selectedKey);
    if (res.passed) {
      setStepSolved(true);
      setHasMistakeOnSelection(false);
      setConsequence('none');
      setFeedback({ tone: 'success', text: res.feedbackText });
    } else {
      // 嚴守首錯不公布正解：保留選取狀態、紀錄迷思標籤、顯示琥珀色引導與視覺後果動畫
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
            ruleHeading="F1 車隊補給長的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : undefined
      }
      bottomControls={
        <>
          <div className="text-sm lg:text-base font-bold text-slate-600 flex items-center gap-2">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-300 text-slate-800 text-xs font-black">
              {questionBadge(currentTask)}
            </span>
            <span>
              {stepSolved
                ? '驗算成功！點右側按鈕前往下一任務。'
                : selectedKey
                  ? '選定好答案了，按「確認送出」檢驗結果！'
                  : '先利用左側工具觀察位值與結構，再點選右方選項。'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!stepSolved ? (
              <button
                id="btn-u1-submit"
                type="button"
                disabled={!selectedKey}
                onClick={handleSubmit}
                className={`pit-btn px-6 py-3 rounded-2xl font-black text-lg flex items-center gap-2 ${
                  selectedKey
                    ? 'bg-red-600 hover:bg-red-500 text-white shadow-[0_4px_0_#991b1b] cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-5 h-5" />
                <span>確認送出</span>
              </button>
            ) : (
              <button
                id="btn-u1-next"
                type="button"
                onClick={handleAdvance}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] cursor-pointer flex items-center gap-2"
              >
                <span>{stepIdx < tasks.length - 1 ? '下一個補給任務' : '完成關卡・領取徽章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div className="w-full h-full min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* 左側：互動視覺模型與視覺後果區 */}
        <div className="lg:col-span-6 bg-white rounded-2xl border-2 border-slate-200 p-3.5 xl:p-4 flex flex-col justify-between min-h-0 overflow-hidden shadow-xs">
          {renderVisual(currentTask, consequence, wiggleTick, stepSolved)}
        </div>

        {/* 右側：情境題幹與 4 選 1 作答卡片 */}
        <div className="lg:col-span-6 bg-white rounded-2xl border-2 border-slate-200 p-3.5 xl:p-4 flex flex-col justify-between gap-3 min-h-0 overflow-hidden shadow-xs">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black px-2.5 py-1 rounded-full bg-red-100 text-red-900 border border-red-200">
                {questionBadge(currentTask)}
              </span>
              <span className="text-xs font-extrabold text-slate-500">
                自主列式思考・選出正確結果
              </span>
            </div>
            <div className="rounded-2xl bg-slate-50 border-2 border-slate-200 px-4 py-3 text-base lg:text-lg xl:text-xl font-black text-slate-900 leading-relaxed">
              {currentTask.prompt}
            </div>
          </div>

          <U1ChoiceGrid
            options={currentTask.options}
            selectedKey={selectedKey}
            stepSolved={stepSolved}
            hasMistakeOnCurrentSelection={hasMistakeOnSelection}
            onSelect={handleSelectOption}
          />
        </div>
      </div>
    </StageLayout>
  );
}

// ============================================================================
// S1 視覺互動模型：直式分層對齊板＋吊臂貨櫃動畫
// ============================================================================

const Stage1AlignmentVisual: React.FC<{
  q: U1Stage1Question;
  consequence: U1VisualConsequence;
  wiggleTick: number;
  stepSolved: boolean;
}> = ({ q, consequence, wiggleTick, stepSolved }) => {
  const [activeLayer, setActiveLayer] = useState<'ones' | 'tens' | 'hundreds'>('hundreds');
  const isMisaligned = consequence === 'crane_misalign';
  const onesDigit = q.multiplier % 10;

  return (
    <div key={`${q.id}-${wiggleTick}`} className={`h-full flex flex-col justify-between gap-2 ${isMisaligned ? 'animate-gentle-wiggle' : ''}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-red-600 shrink-0" />
          <span className="text-sm font-black text-slate-900">直式分層對齊檢視板</span>
        </div>
        <span className="text-xs font-bold text-slate-500">
          點選下方分層觀察直式結構
        </span>
      </div>

      {/* 互動分層切換鈕（作答前不劇透左移格數，答錯或過關後再提示） */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { id: 'ones' as const, label: `個位層 ×${onesDigit}`, shift: isMisaligned || stepSolved ? '對齊個位' : '第 1 層' },
          {
            id: 'tens' as const,
            label: `十位層 ×${q.tensDigit}0`,
            shift: isMisaligned || stepSolved ? (q.tensDigit === 0 ? '十位是 0' : '左移 1 格') : '第 2 層',
          },
          {
            id: 'hundreds' as const,
            label: `百位層 ×${q.hundredsDigit}00`,
            shift: isMisaligned || stepSolved ? '左移 2 格' : '第 3 層',
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveLayer(tab.id)}
            className={`touch-target rounded-xl border-2 px-2 py-1.5 text-center cursor-pointer transition-colors ${
              activeLayer === tab.id
                ? 'bg-slate-900 text-amber-300 border-slate-900'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            <div className="text-xs font-black tabular-nums-mono">{tab.label}</div>
            <div className="text-[11px] font-bold opacity-90">{tab.shift}</div>
          </button>
        ))}
      </div>

      {/* SVG 貨櫃吊臂與直式分層位值格 */}
      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 420 210" className="w-full h-full max-h-[215px]" aria-hidden="true">
          <rect x="6" y="6" width="408" height="198" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          {/* 位值欄頭 */}
          {['十萬', '萬', '千', '百', '十', '個'].map((col, idx) => {
            const x = 96 + idx * 50;
            const isTargetCol =
              (activeLayer === 'ones' && idx === 5) ||
              (activeLayer === 'tens' && idx === 4) ||
              (activeLayer === 'hundreds' && idx === 3);
            return (
              <g key={col}>
                <rect
                  x={x}
                  y={16}
                  width={44}
                  height={24}
                  rx="6"
                  fill={isTargetCol ? '#DC2626' : '#E2E8F0'}
                />
                <text
                  x={x + 22}
                  y={32}
                  textAnchor="middle"
                  fill={isTargetCol ? '#FFFFFF' : '#334155'}
                  fontSize="12"
                  fontWeight="900"
                >
                  {col}
                </text>
              </g>
            );
          })}

          {/* 題目算式呈現 */}
          <text x="20" y="68" fill="#475569" fontSize="13" fontWeight="900">
            被乘數
          </text>
          <text x="382" y="68" textAnchor="end" fill="#0F172A" fontSize="22" fontWeight="900" letterSpacing="24">
            {String(q.multiplicand)}
          </text>
          <text x="20" y="96" fill="#475569" fontSize="13" fontWeight="900">
            乘數 ×
          </text>
          <text x="382" y="96" textAnchor="end" fill="#DC2626" fontSize="22" fontWeight="900" letterSpacing="24">
            {String(q.multiplier)}
          </text>
          <line x1="88" y1="106" x2="394" y2="106" stroke="#0F172A" strokeWidth="2.5" />

          {/* 三層貨櫃對齊示意條（未過關前顯示 ? 佔位塊，不提前爆雷） */}
          <rect
            x="210"
            y="114"
            width="180"
            height="22"
            rx="6"
            fill={activeLayer === 'ones' ? '#DBEAFE' : '#F1F5F9'}
            stroke={activeLayer === 'ones' ? '#2563EB' : '#CBD5E1'}
            strokeWidth="2"
          />
          <text x="300" y="129" textAnchor="middle" fill="#1E3A8A" fontSize="12" fontWeight="900">
            {stepSolved ? formatIntWithCommas(q.onesPart) : `第 1 層：個位部分積（？）`}
          </text>

          <rect
            x="160"
            y="142"
            width="180"
            height="22"
            rx="6"
            fill={activeLayer === 'tens' ? '#FEF3C7' : '#F1F5F9'}
            stroke={activeLayer === 'tens' ? '#D97706' : '#CBD5E1'}
            strokeWidth="2"
          />
          <text x="250" y="157" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="900">
            {stepSolved
              ? q.tensDigit === 0
                ? '十位為 0（此層為 0）'
                : formatIntWithCommas(q.tensPart)
              : '第 2 層：十位部分積（？）'}
          </text>

          {/* 百位貨櫃（答錯百位未左移兩格時顯示錯位黃框＋回正箭頭） */}
          <g transform={isMisaligned ? 'translate(22, 0)' : 'translate(0, 0)'}>
            <rect
              x="110"
              y="170"
              width="180"
              height="24"
              rx="6"
              fill={isMisaligned ? '#FEF3C7' : activeLayer === 'hundreds' ? '#FEE2E2' : '#F1F5F9'}
              stroke={isMisaligned ? '#D97706' : activeLayer === 'hundreds' ? '#DC2626' : '#CBD5E1'}
              strokeWidth="2.5"
              strokeDasharray={isMisaligned ? '5 3' : undefined}
            />
            <text x="200" y="186" textAnchor="middle" fill={isMisaligned ? '#B45309' : '#991B1B'} fontSize="12" fontWeight="900">
              {stepSolved
                ? formatIntWithCommas(q.hundredsPart)
                : isMisaligned
                  ? '← 貨櫃歪了！百位層要左移 2 格'
                  : '第 3 層：百位部分積（？）'}
            </text>
          </g>
        </svg>
      </div>

      <div
        className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border ${
          isMisaligned
            ? 'bg-amber-100 border-amber-400 text-amber-950'
            : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}
      >
        {isMisaligned
          ? '吊臂校正提示：百位層代表「幾個百」，最右邊必須往左移兩格對齊百位再相加！'
          : stepSolved
            ? '三層部分積對齊正確，完成總金額驗算！'
            : '請先自行在紙上列直式算算看，再從右側選出正確總金額。'}
      </div>
    </div>
  );
};

export const MathU1Stage1: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[0] ?? G4S2_MATH_U1_STAGES[0];
  const [initialTasks] = useState(() => generateU1Stage1Round({ rng }));

  return (
    <U1StageShell
      unit={unit}
      stageMeta={stageMeta}
      missionTitle="引擎零件大採購：三位數 × 三位數直式對齊"
      missionLines={[
        'F1 車隊正在採購大量賽車零件，請算出每張採購單的總金額！',
        '遇到乘數有百位或十位為 0 時，記得先確認百位層要往左移兩格對齊百位喔。',
      ]}
      questions={initialTasks}
      onReplayGenerate={(prevSigs) => generateU1Stage1Round({ rng, prevSignatures: prevSigs })}
      onBackToHub={onBackToHub}
      onNextStage={onNextStage}
      questionBadge={(q) => (q.hasTensZero ? '十位為 0 挑戰題' : '三位數進位乘法')}
      renderVisual={(q, consequence, wiggleTick, stepSolved) => (
        <Stage1AlignmentVisual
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
// S2 視覺互動模型：渦輪尾零計數燈列
// ============================================================================

const Stage2TurboVisual: React.FC<{
  q: U1Stage2Question;
  consequence: U1VisualConsequence;
  wiggleTick: number;
  stepSolved: boolean;
}> = ({ q, consequence, wiggleTick, stepSolved }) => {
  const [splitView, setSplitView] = useState(true);
  const isUnderlit = consequence === 'turbo_underlight';

  return (
    <div key={`${q.id}-${wiggleTick}`} className={`h-full flex flex-col justify-between gap-2 ${isUnderlit ? 'animate-gentle-wiggle' : ''}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-600 shrink-0" />
          <span className="text-sm font-black text-slate-900">渦輪尾零拆解儀表板</span>
        </div>
        <button
          type="button"
          onClick={() => setSplitView((v) => !v)}
          className="touch-target px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs font-black text-slate-800 cursor-pointer flex items-center gap-1"
        >
          {splitView ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{splitView ? '合併檢視' : '拆解尾零'}</span>
        </button>
      </div>

      {/* 渦輪拆解儀表板 SVG */}
      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 420 205" className="w-full h-full max-h-[210px]" aria-hidden="true">
          <rect x="6" y="6" width="408" height="193" rx="16" fill="#0F172A" stroke="#334155" strokeWidth="2.5" />
          {/* 上排：原始算式或拆解算式 */}
          <rect x="22" y="20" width="376" height="58" rx="12" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
          {splitView ? (
            <>
              <rect x="38" y="30" width="96" height="38" rx="8" fill="#DC2626" />
              <text x="86" y="55" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="900">
                {q.aBase}
              </text>
              <rect x="138" y="30" width="48" height="38" rx="8" fill="#F59E0B" />
              <text x="162" y="55" textAnchor="middle" fill="#0F172A" fontSize="18" fontWeight="900">
                {'0'.repeat(q.aZeros)}
              </text>
              <text x="206" y="56" textAnchor="middle" fill="#F8FAFC" fontSize="22" fontWeight="900">
                ×
              </text>
              <rect x="226" y="30" width="84" height="38" rx="8" fill="#DC2626" />
              <text x="268" y="55" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="900">
                {q.bBase}
              </text>
              <rect x="314" y="30" width="66" height="38" rx="8" fill="#F59E0B" />
              <text x="347" y="55" textAnchor="middle" fill="#0F172A" fontSize="18" fontWeight="900">
                {'0'.repeat(q.bZeros)}
              </text>
            </>
          ) : (
            <text x="210" y="57" textAnchor="middle" fill="#F8FAFC" fontSize="24" fontWeight="900">
              {formatIntWithCommas(q.multiplicand)} × {formatIntWithCommas(q.multiplier)} ＝ ?
            </text>
          )}

          {/* 下排：前段引擎＋渦輪尾零計數燈列 */}
          <rect x="22" y="92" width="152" height="90" rx="12" fill="#1E293B" stroke={isUnderlit ? '#F59E0B' : '#EF4444'} strokeWidth="2.5" />
          <text x="98" y="116" textAnchor="middle" fill="#FCA5A5" fontSize="12" fontWeight="900">
            前段非 0 引擎
          </text>
          <text x="98" y="148" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900">
            {q.aBase} × {q.bBase}
          </text>
          <text x="98" y="170" textAnchor="middle" fill="#FDE047" fontSize="12" fontWeight="900">
            {stepSolved ? `＝ ${q.baseProduct}` : '算算看會不會生出新 0？'}
          </text>

          <rect x="188" y="92" width="210" height="90" rx="12" fill="#1E293B" stroke={isUnderlit ? '#F59E0B' : '#38BDF8'} strokeWidth="2.5" />
          <text x="293" y="114" textAnchor="middle" fill="#7DD3FC" fontSize="12" fontWeight="900">
            渦輪尾零計數燈列
          </text>
          {/* 原有尾零燈泡 */}
          {Array.from({ length: q.initialZeros }).map((_, idx) => (
            <g key={`orig-${idx}`} transform={`translate(${206 + idx * 34}, 126)`}>
              <circle cx="14" cy="16" r="13" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2" />
              <text x="14" y="21" textAnchor="middle" fill="#0F172A" fontSize="14" fontWeight="900">
                0
              </text>
            </g>
          ))}
          {/* 神秘新 0 渦輪燈槽 */}
          <g transform={`translate(${206 + q.initialZeros * 34}, 126)`}>
            <circle
              cx="14"
              cy="16"
              r="13"
              fill={stepSolved && q.generatesExtraZero ? '#34D399' : isUnderlit ? '#78350F' : '#334155'}
              stroke={isUnderlit ? '#FBBF24' : '#94A3B8'}
              strokeWidth="2.5"
              strokeDasharray="4 2"
            />
            <text x="14" y="21" textAnchor="middle" fill={stepSolved && q.generatesExtraZero ? '#064E3B' : '#FDE047'} fontSize="13" fontWeight="900">
              {stepSolved ? (q.generatesExtraZero ? `+${q.extraZeros}` : '0') : '?'}
            </text>
          </g>
          <text x="293" y="172" textAnchor="middle" fill={isUnderlit ? '#FCD34D' : '#CBD5E1'} fontSize="11.5" fontWeight="800">
            {isUnderlit
              ? '渦輪燈少亮一格！檢查看看前段有沒有多生 0'
              : `原本末尾共有 ${q.initialZeros} 個 0，前段可能還會加碼！`}
          </text>
        </svg>
      </div>

      <div
        className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border ${
          isUnderlit
            ? 'bg-amber-100 border-amber-400 text-amber-950'
            : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}
      >
        {isUnderlit
          ? '引擎輕微喘氣提示：先把前面非 0 的數字相乘，把生出的新 0 和原本的 0 全部數一起！'
          : '先算紅色方塊的前段乘法，再數清楚總共要補幾個 0。'}
      </div>
    </div>
  );
};

export const MathU1Stage2: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[1] ?? G4S2_MATH_U1_STAGES[1];
  const [initialTasks] = useState(() => generateU1Stage2Round({ rng }));

  return (
    <U1StageShell
      unit={unit}
      stageMeta={stageMeta}
      missionTitle="渦輪尾零加速器：抓出多生出的新 0"
      missionLines={[
        '面對末幾位為 0 的大數乘法，可以先把前面非 0 的數字相乘，再補回尾零！',
        '小心「25×4、15×2、24×5」這類渦輪組合，前段自己相乘就會多生出新 0 喔。',
      ]}
      questions={initialTasks}
      onReplayGenerate={(prevSigs) => generateU1Stage2Round({ rng, prevSignatures: prevSigs })}
      onBackToHub={onBackToHub}
      onNextStage={onNextStage}
      questionBadge={() => '末位為 0 乘法'}
      renderVisual={(q, consequence, wiggleTick, stepSolved) => (
        <Stage2TurboVisual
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
// S3 視覺互動模型：輪胎貨櫃分裝箱 SVG
// ============================================================================

const Stage3CrateVisual: React.FC<{
  q: U1Stage3Question;
  consequence: U1VisualConsequence;
  wiggleTick: number;
  stepSolved: boolean;
}> = ({ q, consequence, wiggleTick, stepSolved }) => {
  const [showEstimateGuide, setShowEstimateGuide] = useState(false);
  const isOverflow = consequence === 'crate_overflow';
  const approxDivisor = Math.round(q.divisor * 0.01) * 100;

  return (
    <div key={`${q.id}-${wiggleTick}`} className={`h-full flex flex-col justify-between gap-2 ${isOverflow ? 'animate-gentle-wiggle' : ''}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-red-700 shrink-0" />
          <span className="text-sm font-black text-slate-900">輪胎貨櫃分裝檢驗場</span>
        </div>
        <button
          type="button"
          onClick={() => setShowEstimateGuide((v) => !v)}
          className="touch-target px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs font-black text-slate-800 cursor-pointer"
        >
          {showEstimateGuide ? '隱藏整百估商線索' : '開啟整百估商線索'}
        </button>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 420 205" className="w-full h-full max-h-[210px]" aria-hidden="true">
          <rect x="6" y="6" width="408" height="193" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          {/* 總數量看板 */}
          <rect x="20" y="18" width="178" height="58" rx="12" fill="#0F172A" />
          <text x="109" y="38" textAnchor="middle" fill="#94A3B8" fontSize="11.5" fontWeight="800">
            待分裝總數（被除數）
          </text>
          <text x="109" y="64" textAnchor="middle" fill="#FDE047" fontSize="22" fontWeight="900">
            {formatIntWithCommas(q.dividend)} 個
          </text>

          {/* 每箱容量看板 */}
          <rect x="214" y="18" width="186" height="58" rx="12" fill="#B91C1C" />
          <text x="307" y="38" textAnchor="middle" fill="#FECACA" fontSize="11.5" fontWeight="800">
            每箱上限（除數）
          </text>
          <text x="307" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900">
            {q.divisor} 個 ∕ 箱
          </text>

          {/* 貨櫃區 */}
          <rect x="20" y="90" width="230" height="94" rx="12" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
          <text x="135" y="110" textAnchor="middle" fill="#334155" fontSize="12" fontWeight="900">
            滿載貨櫃區（商 ＝ 裝滿幾箱？）
          </text>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${34 + i * 52}, 122)`}>
              <rect width="44" height="48" rx="7" fill={stepSolved ? '#DCFCE7' : '#FEE2E2'} stroke={stepSolved ? '#16A34A' : '#DC2626'} strokeWidth="2" />
              <text x="22" y="23" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="900">
                {q.divisor}
              </text>
              <text x="22" y="39" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="800">
                {i === 3 ? '…' : `#${i + 1}`}
              </text>
            </g>
          ))}

          {/* 餘數檢核托盤 */}
          <rect
            x="264"
            y="90"
            width="136"
            height="94"
            rx="12"
            fill={isOverflow ? '#FEF3C7' : '#F1F5F9'}
            stroke={isOverflow ? '#D97706' : '#64748B'}
            strokeWidth="2.5"
            strokeDasharray={isOverflow ? '5 3' : undefined}
          />
          <text x="332" y="112" textAnchor="middle" fill={isOverflow ? '#92400E' : '#334155'} fontSize="12" fontWeight="900">
            餘數安檢門
          </text>
          <text x="332" y="142" textAnchor="middle" fill={isOverflow ? '#B45309' : '#0F172A'} fontSize="15" fontWeight="900">
            {stepSolved ? `餘 ${q.remainder}` : isOverflow ? '滿溢警示！' : `必須 < ${q.divisor}`}
          </text>
          <text x="332" y="168" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="800">
            {isOverflow ? '剩下的還夠再裝一箱' : '餘數一定要比除數小'}
          </text>
        </svg>
      </div>

      <div
        className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border ${
          isOverflow
            ? 'bg-amber-100 border-amber-400 text-amber-950'
            : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}
      >
        {isOverflow
          ? `貨櫃彈跳提示：每箱只要 ${q.divisor} 個就能裝滿，檢查你選的餘數有沒有大於或等於 ${q.divisor}！`
          : showEstimateGuide
            ? `估商線索：可以把除數 ${q.divisor} 先看成大約 ${approxDivisor} 來估計大概可以裝幾箱，再用直式精算！`
            : `算式：${formatIntWithCommas(q.dividend)} ÷ ${q.divisor} ＝ 商 ? ⋯ 餘數 ?`}
      </div>
    </div>
  );
};

export const MathU1Stage3: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[2] ?? G4S2_MATH_U1_STAGES[2];
  const [initialTasks] = useState(() => generateU1Stage3Round({ rng }));

  return (
    <U1StageShell
      unit={unit}
      stageMeta={stageMeta}
      missionTitle="輪胎貨櫃分裝場：三、四位數 ÷ 三位數"
      missionLines={[
        '請把倉庫裡的大量零件分裝到貨櫃中，找出最多能裝滿幾箱與剩下幾個！',
        '記得每次算完都要通過「餘數安檢門」：剩下的數量一定要比每箱容量（除數）小喔。',
      ]}
      questions={initialTasks}
      onReplayGenerate={(prevSigs) => generateU1Stage3Round({ rng, prevSignatures: prevSigs })}
      onBackToHub={onBackToHub}
      onNextStage={onNextStage}
      questionBadge={(q) => (q.dividend < 1000 ? '三位數 ÷ 三位數' : '四位數 ÷ 三位數')}
      renderVisual={(q, consequence, wiggleTick, stepSolved) => (
        <Stage3CrateVisual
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
// S4 視覺互動模型：消零還原提示動畫（可切換遮罩同消 0 ＋ 未拆箱整疊發光）
// ============================================================================

const Stage4ZeroCancelVisual: React.FC<{
  q: U1Stage4Question;
  consequence: U1VisualConsequence;
  wiggleTick: number;
  stepSolved: boolean;
}> = ({ q, consequence, wiggleTick, stepSolved }) => {
  const [coverZeros, setCoverZeros] = useState(true);
  const isUnrestored = consequence === 'unpacked_crates_glow';
  const zeroStr = '0'.repeat(q.cancelZeros);

  return (
    <div key={`${q.id}-${wiggleTick}`} className={`h-full flex flex-col justify-between gap-2 ${isUnrestored ? 'animate-gentle-wiggle' : ''}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-red-700 shrink-0" />
          <span className="text-sm font-black text-slate-900">同消尾零與餘數還原台</span>
        </div>
        <button
          type="button"
          onClick={() => setCoverZeros((v) => !v)}
          className="touch-target px-3 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-black cursor-pointer"
        >
          {coverZeros ? '拉開遮罩看原數' : `蓋住同消 ${q.cancelZeros} 個 0`}
        </button>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 420 205" className="w-full h-full max-h-[210px]" aria-hidden="true">
          <rect x="6" y="6" width="408" height="193" rx="16" fill="#0F172A" stroke="#334155" strokeWidth="2.5" />
          {/* 消零算式區 */}
          <rect x="20" y="18" width="380" height="66" rx="12" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
          {/* 被除數拆為前段 + 同消尾零 */}
          <rect x="34" y="29" width="88" height="44" rx="8" fill="#334155" />
          <text x="78" y="58" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900">
            {q.baseDividend}
          </text>
          <rect
            x="126"
            y="29"
            width="50"
            height="44"
            rx="8"
            fill={coverZeros ? '#475569' : '#F59E0B'}
            stroke="#FDE047"
            strokeWidth="2"
            strokeDasharray={coverZeros ? '4 3' : undefined}
          />
          <text x="151" y="58" textAnchor="middle" fill={coverZeros ? '#CBD5E1' : '#0F172A'} fontSize="20" fontWeight="900">
            {zeroStr}
          </text>
          {coverZeros && <line x1="130" y1="68" x2="172" y2="34" stroke="#F87171" strokeWidth="3.5" strokeLinecap="round" />}

          <text x="198" y="59" textAnchor="middle" fill="#FDE047" fontSize="24" fontWeight="900">
            ÷
          </text>

          {/* 除數拆為前段 + 同消尾零 */}
          <rect x="220" y="29" width="84" height="44" rx="8" fill="#334155" />
          <text x="262" y="58" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900">
            {q.baseDivisor}
          </text>
          <rect
            x="308"
            y="29"
            width="50"
            height="44"
            rx="8"
            fill={coverZeros ? '#475569' : '#F59E0B'}
            stroke="#FDE047"
            strokeWidth="2"
            strokeDasharray={coverZeros ? '4 3' : undefined}
          />
          <text x="333" y="58" textAnchor="middle" fill={coverZeros ? '#CBD5E1' : '#0F172A'} fontSize="20" fontWeight="900">
            {zeroStr}
          </text>
          {coverZeros && <line x1="312" y1="68" x2="354" y2="34" stroke="#F87171" strokeWidth="3.5" strokeLinecap="round" />}

          {/* 下排：單位整疊視覺提示（答錯餘數忘補 0 時整疊貨箱發光提醒） */}
          <rect
            x="20"
            y="98"
            width="380"
            height="88"
            rx="12"
            fill={isUnrestored ? '#451A03' : '#1E293B'}
            stroke={isUnrestored ? '#F59E0B' : '#38BDF8'}
            strokeWidth="2.5"
          />
          <text x="210" y="120" textAnchor="middle" fill={isUnrestored ? '#FDE047' : '#7DD3FC'} fontSize="13" fontWeight="900">
            {isUnrestored
              ? `未拆箱零件發光提示：剩下的每一疊都是「${q.scale} 個」喔！`
              : `同消 ${q.cancelZeros} 個 0 代表「每 ${q.scale} 個綁成一整疊」來分組`}
          </text>

          {/* 顯示整疊未拆箱零件箱圖示 */}
          {Array.from({ length: Math.min(5, Math.max(1, q.hasNonZeroRemainder ? q.baseRemainder : 1)) }).map((_, idx) => (
            <g key={idx} transform={`translate(${42 + idx * 68}, 130)`}>
              <rect
                width="56"
                height="42"
                rx="8"
                fill={isUnrestored ? '#F59E0B' : '#334155'}
                stroke={isUnrestored ? '#FEF08A' : '#64748B'}
                strokeWidth="2"
              />
              <text
                x="28"
                y="26"
                textAnchor="middle"
                fill={isUnrestored ? '#0F172A' : '#F8FAFC'}
                fontSize="13"
                fontWeight="900"
              >
                {q.scale} 個
              </text>
            </g>
          ))}
          {stepSolved && (
            <text x="386" y="158" textAnchor="end" fill="#34D399" fontSize="13" fontWeight="900">
              商 {q.quotient} ⋯ 餘 {formatIntWithCommas(q.remainder)}
            </text>
          )}
        </svg>
      </div>

      <div
        className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border ${
          isUnrestored
            ? 'bg-amber-100 border-amber-400 text-amber-950'
            : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}
      >
        {isUnrestored
          ? `還原提醒：同消 ${q.cancelZeros} 個 0 時「商」不變，但剩下的每 1 份代表 ${q.scale} 個，別忘了幫餘數補回 ${q.cancelZeros} 個 0！`
          : `同消 ${q.cancelZeros} 個 0 簡化成「${q.baseDividend} ÷ ${q.baseDivisor}」，算完再把餘數還原成原單位喔！`}
      </div>
    </div>
  );
};

export const MathU1Stage4: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[3] ?? G4S2_MATH_U1_STAGES[3];
  const [initialTasks] = useState(() => generateU1Stage4Round({ rng }));

  return (
    <U1StageShell
      unit={unit}
      stageMeta={stageMeta}
      missionTitle="尾零消除大考驗：破解「餘數忘補 0」大魔王"
      missionLines={[
        '被除數和除數末尾都有 0 時，可以同時消掉一樣多個 0 再算！',
        '最關鍵的陷阱：算出來的商不會改變，但餘數一定要把剛剛消掉的 0 補回來喔。',
      ]}
      questions={initialTasks}
      onReplayGenerate={(prevSigs) => generateU1Stage4Round({ rng, prevSignatures: prevSigs })}
      onBackToHub={onBackToHub}
      onNextStage={onNextStage}
      questionBadge={(q) => `同消 ${q.cancelZeros} 個 0 除法`}
      renderVisual={(q, consequence, wiggleTick, stepSolved) => (
        <Stage4ZeroCancelVisual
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
// S5 視覺互動模型：車隊補給總調度兩站藍圖
// ============================================================================

const Stage5DispatchVisual: React.FC<{
  q: U1Stage5Question;
  consequence: U1VisualConsequence;
  wiggleTick: number;
  stepSolved: boolean;
}> = ({ q, consequence, wiggleTick, stepSolved }) => {
  const [focusStep, setFocusStep] = useState<1 | 2>(1);
  const isWarn = consequence !== 'none';

  return (
    <div key={`${q.id}-${wiggleTick}`} className={`h-full flex flex-col justify-between gap-2 ${isWarn ? 'animate-gentle-wiggle' : ''}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Truck className="w-5 h-5 text-amber-700 shrink-0" />
          <span className="text-sm font-black text-slate-900">車隊補給總調度藍圖</span>
        </div>
        <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
          {q.formulaHint}
        </span>
      </div>

      {/* 可切換聚焦步驟 1 / 步驟 2（僅呈現結構，不劇透結果） */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setFocusStep(1)}
          className={`touch-target rounded-xl border-2 px-3 py-1.5 text-left cursor-pointer ${
            focusStep === 1
              ? 'bg-slate-900 text-amber-300 border-slate-900'
              : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
          }`}
        >
          <div className="text-[11px] font-black opacity-80">檢視第一站</div>
          <div className="text-xs font-black truncate">{q.step1Label}</div>
        </button>
        <button
          type="button"
          onClick={() => setFocusStep(2)}
          className={`touch-target rounded-xl border-2 px-3 py-1.5 text-left cursor-pointer ${
            focusStep === 2
              ? 'bg-slate-900 text-amber-300 border-slate-900'
              : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
          }`}
        >
          <div className="text-[11px] font-black opacity-80">檢視第二站</div>
          <div className="text-xs font-black truncate">{q.step2Label}</div>
        </button>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 420 190" className="w-full h-full max-h-[195px]" aria-hidden="true">
          <rect x="6" y="6" width="408" height="178" rx="16" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="2" />
          {/* 第一站 */}
          <rect
            x="20"
            y="24"
            width="162"
            height="84"
            rx="12"
            fill={focusStep === 1 ? '#0F172A' : '#FFFFFF'}
            stroke={focusStep === 1 ? '#D97706' : '#CBD5E1'}
            strokeWidth="2.5"
          />
          <text x="101" y="48" textAnchor="middle" fill={focusStep === 1 ? '#FDE047' : '#64748B'} fontSize="12" fontWeight="900">
            調度站 1
          </text>
          <text x="101" y="76" textAnchor="middle" fill={focusStep === 1 ? '#FFFFFF' : '#0F172A'} fontSize="13" fontWeight="900">
            {q.mode === 'inverse_check' ? `${q.quotient} 箱 × ${q.divisor}` : '先完成第一段計算'}
          </text>
          <text x="101" y="96" textAnchor="middle" fill={focusStep === 1 ? '#CBD5E1' : '#64748B'} fontSize="11" fontWeight="800">
            算出中間數量
          </text>

          {/* 連接箭頭 */}
          <path d="M188 66H226M220 58L228 66L220 74" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* 第二站 */}
          <rect
            x="236"
            y="24"
            width="164"
            height="84"
            rx="12"
            fill={isWarn ? '#FEF3C7' : focusStep === 2 ? '#0F172A' : '#FFFFFF'}
            stroke={isWarn ? '#D97706' : focusStep === 2 ? '#D97706' : '#CBD5E1'}
            strokeWidth="2.5"
            strokeDasharray={isWarn ? '5 3' : undefined}
          />
          <text x="318" y="48" textAnchor="middle" fill={isWarn ? '#B45309' : focusStep === 2 ? '#FDE047' : '#64748B'} fontSize="12" fontWeight="900">
            調度站 2
          </text>
          <text x="318" y="76" textAnchor="middle" fill={isWarn ? '#92400E' : focusStep === 2 ? '#FFFFFF' : '#0F172A'} fontSize="13" fontWeight="900">
            {q.mode === 'inverse_check' ? `再加上餘數 ${q.remainder}` : '接著完成第二段'}
          </text>
          <text x="318" y="96" textAnchor="middle" fill={isWarn ? '#B45309' : focusStep === 2 ? '#CBD5E1' : '#64748B'} fontSize="11" fontWeight="800">
            {isWarn ? '別漏掉這一站喔！' : '得出最終結果'}
          </text>

          {/* 底部總目標列 */}
          <rect x="20" y="124" width="380" height="44" rx="10" fill={stepSolved ? '#DCFCE7' : '#0F172A'} stroke={stepSolved ? '#16A34A' : '#334155'} strokeWidth="2" />
          <text x="210" y="151" textAnchor="middle" fill={stepSolved ? '#14532D' : '#FDE047'} fontSize="15" fontWeight="900">
            {stepSolved
              ? `調度驗算完成：${formatIntWithCommas(q.answer)} ${q.unitLabel}`
              : '兩站都算清楚，就能得到精準的總調度數！'}
          </text>
        </svg>
      </div>

      <div
        className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border ${
          isWarn
            ? 'bg-amber-100 border-amber-400 text-amber-950'
            : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}
      >
        {isWarn
          ? '調度線索：再對照一次調度站 1 與調度站 2 的加減乘除順序，別漏掉餘數或第二步喔！'
          : '先確認第一步算什麼，再決定第二步要加、減、乘還是除。'}
      </div>
    </div>
  );
};

export const MathU1Stage5: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[4] ?? G4S2_MATH_U1_STAGES[4];
  const [initialTasks] = useState(() => generateU1Stage5Round({ rng }));

  return (
    <U1StageShell
      unit={unit}
      stageMeta={stageMeta}
      missionTitle="車隊補給總調度：乘除互逆驗算與兩步驟任務"
      missionLines={[
        '最後一關由你擔任車隊總調度官！除了用「商 × 除數 ＋ 餘數 ＝ 被除數」還原庫存，',
        '還要解決兩步驟的賽車零件補給與分裝任務，讀懂故事順序就穩操勝券！',
      ]}
      questions={initialTasks}
      onReplayGenerate={(prevSigs) => generateU1Stage5Round({ rng, prevSignatures: prevSigs })}
      onBackToHub={onBackToHub}
      onNextStage={onNextStage}
      questionBadge={(q) => q.badgeLabel}
      renderVisual={(q, consequence, wiggleTick, stepSolved) => (
        <Stage5DispatchVisual
          q={q}
          consequence={consequence}
          wiggleTick={wiggleTick}
          stepSolved={stepSolved}
        />
      )}
    />
  );
};

export const MATH_U1_STAGE_COMPONENTS: Record<string, React.ComponentType<StageProps>> = {
  'stage-1': MathU1Stage1,
  'stage-2': MathU1Stage2,
  'stage-3': MathU1Stage3,
  'stage-4': MathU1Stage4,
  'stage-5': MathU1Stage5,
};
