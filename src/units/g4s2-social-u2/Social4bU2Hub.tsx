import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  GitBranch,
  RotateCcw,
  Scale,
  TrainFront,
} from 'lucide-react';
import { MissionCard } from '../../components/MissionCard';
import { RuleBanner } from '../../components/RuleBanner';
import { StageLayout } from '../../components/StageLayout';
import { BaseStorybookFrame } from '../../components/StorybookFrame';
import {
  buildCausalDominoFeedback,
  buildContradictionCourtFeedback,
  CausalDominoGame,
  ContradictionCourtGame,
  evaluateCausalDominoOrder,
  evaluateContradictionCourt,
  useThinkingGameState,
} from '../../components/thinking';
import { useProgress } from '../../storage/ProgressContext';
import type { StageMeta, UnitManifest } from '../../types/unit';
import type { StageProps } from '../math-4a-unit09/stages/Stage1TankFiller';
import { SOCIAL_G4S2_STORYBOOK_META } from '../social-shared/socialStorybookAssets';
import {
  evaluateSocial4bU2Choice,
  G4S2_SOCIAL_U2_STAGES,
  generateSocial4bU2Stage1Round,
  generateSocial4bU2Stage2Round,
  generateSocial4bU2Stage3Round,
  generateSocial4bU2Stage4Round,
  generateSocial4bU2Stage5Round,
  type Social4bU2McqQuestion,
  type Social4bU2Stage5Task,
} from './social4bU2Engine';
import {
  Social4bU2Badges,
  Stage1TerrainRailMapSvg,
  Stage2PopulationFlowDashboardSvg,
  Stage3GenerationStationSvg,
  Stage4InclusiveTownBlueprintSvg,
} from './Social4bU2Visuals';

/* ============================================================================
 * 1. 單元大廳（Hub）：環島鐵道調度站 × 迷你城鄉交通網
 * ========================================================================== */

export interface Social4bU2HubProps {
  unit: UnitManifest;
  onSelectStage: (stageId: string) => void;
}

/**
 * 康軒四下社會第 2 單元《家鄉的人口》選關大廳（單屏鎖高，5 關卡＋5 枚原創 SVG 徽章）
 * - 橫幅右側直接復用全站共用 BaseStorybookFrame 嵌入 social-4b-u02-population-rail-dispatch.jpg
 * - 嚴格零語音、零紅叉、零巢狀 <button>、零 SVG <title>、副標完整顯示不截斷
 */
export const Social4bU2Hub: React.FC<Social4bU2HubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();
  const heroArt = SOCIAL_G4S2_STORYBOOK_META.g4s2U2PopulationRailDispatch;

  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }

  return (
    <div
      data-testid="g4s2-soc-u2-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* 環島鐵道調度站橫幅 */}
      <section className="bg-rose-950 text-white rounded-3xl px-6 py-3 border-2 border-rose-400/85 flex items-center justify-between gap-6">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black bg-rose-700 text-white px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・{unit.unitCode}《{unit.title}》
            </span>
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <TrainFront className="w-3.5 h-3.5" />
              <span>環島鐵道調度站・城鄉人口互動觀測網</span>
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight">{unit.themeTitle}</h2>
          <p className="text-sm xl:text-base text-rose-100/95 font-medium max-w-4xl">
            {unit.description}
          </p>
        </div>

        <div className="hidden md:flex items-center shrink-0">
          <BaseStorybookFrame
            testId="g4s2-soc-u2-hub-hero-art"
            dataAssetKey={heroArt.key}
            src={heroArt.src}
            alt={heroArt.alt}
            objectPositionClass={heroArt.objectPositionClass}
            className="w-[152px] xl:w-[180px] aspect-video rounded-2xl border-2 border-rose-300/90 shadow-[0_0_20px_rgba(225,29,72,0.34)]"
          />
        </div>
      </section>

      {/* 五大互動探究關卡（前 4 關 2×2 ＋ 第 5 關滿版邏輯挑戰室） */}
      <section aria-label="家鄉的人口五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBossChallenge = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-g4s2-soc-u2-enter-${stage.id}`}
              data-testid={`g4s2-soc-u2-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`touch-target pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBossChallenge
                  ? 'md:col-span-2 bg-amber-50/90 hover:bg-amber-100/80 border-amber-500 hover:border-rose-800 shadow-[0_4px_0_#d97706]'
                  : 'bg-white hover:bg-rose-50/55 border-slate-300 hover:border-rose-700 shadow-[0_4px_0_#cbd5e1]'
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
                    <span className="text-xs font-extrabold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                      調度中
                    </span>
                  )}
                </div>

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-rose-900 transition-colors">
                  {stage.title}
                </h3>
                <p className="text-sm xl:text-base font-bold text-slate-600 leading-snug">
                  {stage.subtitle}
                </p>
              </div>

              <div
                className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 transition-colors ${
                  isBossChallenge
                    ? 'bg-amber-700 group-hover:bg-slate-900'
                    : 'bg-slate-900 group-hover:bg-rose-700'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 5 枚原創 SVG 榮譽徽章展示櫃 */}
      <Social4bU2Badges stages={unit.stages} unlockedMap={unlockedMap} />
    </div>
  );
};

/* ============================================================================
 * 2. 關卡 1～4 共用單屏互動探究外框（首錯不洩答、保留選取、琥珀引導、零捲動）
 * ========================================================================== */

interface McqStageShellProps<TVisual> {
  unit: UnitManifest;
  stageMeta: StageMeta;
  stageTestId: string;
  missionTitle: string;
  missionLines: readonly string[];
  initialTasks: Social4bU2McqQuestion<TVisual>[];
  onGenerateNewRound: () => Social4bU2McqQuestion<TVisual>[];
  onBackToHub: () => void;
  onNextStage?: () => void;
  renderVisual: (
    question: Social4bU2McqQuestion<TVisual>,
    stepSolved: boolean
  ) => React.ReactNode;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

function Social4bU2McqStageShell<TVisual>({
  unit,
  stageMeta,
  stageTestId,
  missionTitle,
  missionLines,
  initialTasks,
  onGenerateNewRound,
  onBackToHub,
  onNextStage,
  renderVisual,
}: McqStageShellProps<TVisual>) {
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const [tasks, setTasks] = useState<Social4bU2McqQuestion<TVisual>[]>(initialTasks);
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
  const [hasMistakeOnSelection, setHasMistakeOnSelection] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: string;
  } | null>(null);

  const enteredRef = useRef(false);
  useEffect(() => {
    if (!enteredRef.current) {
      enteredRef.current = true;
      markStageEnter(unit.id, stageMeta.id);
    }
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];

  const resetStepState = () => {
    setSelectedKey(null);
    setStepSolved(false);
    setHasMistakeOnSelection(false);
    setFeedback(null);
  };

  const handleSelectOption = (key: string) => {
    if (stepSolved) return;
    setSelectedKey(key);
    setHasMistakeOnSelection(false);
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (stepSolved || !selectedKey) return;
    const res = evaluateSocial4bU2Choice(currentTask, selectedKey);
    if (res.passed) {
      setStepSolved(true);
      setHasMistakeOnSelection(false);
      setFeedback({ tone: 'success', text: res.feedbackText });
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      // 嚴守首錯不洩答：保留選取狀態、顯示琥珀引導、寫入註冊迷思標籤
      if (res.misconceptionTag) {
        markMistake(unit.id, stageMeta.id, res.misconceptionTag);
      }
      setHasMistakeOnSelection(true);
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
    const nextTasks = onGenerateNewRound();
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
            stageLabel={`關卡 ${stageMeta.stageNumber}（${stageMeta.sectionCode}）`}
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
            ruleHeading="鐵道調度長的一句話祕訣"
            successTag="過關成功・讀懂家鄉人口！"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : undefined
      }
      bottomControls={
        <>
          <div className="text-sm lg:text-base font-bold text-slate-600 flex items-center gap-2 min-w-0">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-rose-100 border border-rose-300 text-rose-950 text-xs font-black shrink-0">
              {currentTask.badgeLabel}
            </span>
            <span className="truncate">
              {stepSolved
                ? '調度研判成功！點擊右側按鈕前往下一任務。'
                : selectedKey
                  ? '選好答案了，按「確認送出」檢驗結果！'
                  : '先操作左側互動觀測板，再點選右方最正確的答案。'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!stepSolved ? (
              <button
                id="btn-g4s2-soc-u2-submit"
                data-testid="g4s2-soc-u2-submit"
                type="button"
                disabled={!selectedKey}
                onClick={handleSubmit}
                className={`touch-target pit-btn px-6 py-3 rounded-2xl font-black text-base xl:text-lg flex items-center gap-2 ${
                  selectedKey
                    ? 'bg-rose-700 hover:bg-rose-600 text-white shadow-[0_4px_0_#881337] cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-5 h-5" />
                <span>確認送出</span>
              </button>
            ) : (
              <button
                id="btn-g4s2-soc-u2-next"
                data-testid="g4s2-soc-u2-next"
                type="button"
                onClick={handleAdvance}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#065f46] cursor-pointer flex items-center gap-2"
              >
                <span>{stepIdx < tasks.length - 1 ? '下一個調度任務' : '完成關卡・領取徽章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid={stageTestId}
        data-question-id={currentTask.id}
        className="w-full h-full min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2.5 xl:gap-3 items-stretch"
      >
        {/* 左欄：互動社會觀測圖 SVG */}
        <section className="lg:col-span-6 bg-white rounded-2xl border-2 border-slate-200 p-3 xl:p-4 flex flex-col justify-between min-h-0 overflow-hidden shadow-xs">
          {renderVisual(currentTask, stepSolved)}
        </section>

        {/* 右欄：情境題幹與 4 選 1 作答卡片 */}
        <section className="lg:col-span-6 bg-white rounded-2xl border-2 border-slate-200 p-3 xl:p-4 flex flex-col justify-between gap-2 xl:gap-2.5 min-h-0 overflow-hidden shadow-xs">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-950 border border-rose-300">
                {currentTask.badgeLabel}
              </span>
              <span className="text-xs font-extrabold text-slate-500">
                四選一情境判讀
              </span>
            </div>

            <div className="rounded-2xl bg-rose-50/75 border-2 border-rose-200 px-3.5 py-2 xl:py-2.5 space-y-0.5">
              <p className="text-xs xl:text-sm font-bold text-rose-900 leading-snug">
                {currentTask.scenario}
              </p>
              <p className="text-sm lg:text-base xl:text-lg font-black text-slate-950 leading-snug">
                {currentTask.prompt}
              </p>
            </div>
          </div>

          <div className="flex-1 min-h-0 flex flex-col justify-center gap-1.5 xl:gap-2">
            {currentTask.options.map((opt, idx) => {
              const isSelected = selectedKey === opt.key;
              const isSolvedCorrect = stepSolved && opt.isCorrect;
              const isWrongPicked = !stepSolved && isSelected && hasMistakeOnSelection;

              return (
                <button
                  key={opt.key}
                  id={`btn-g4s2-soc-u2-choice-${idx}`}
                  data-testid={`g4s2-soc-u2-choice-${idx}`}
                  data-option-key={opt.key}
                  type="button"
                  disabled={stepSolved}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectOption(opt.key)}
                  className={`touch-target pit-btn w-full min-h-[52px] xl:min-h-[62px] rounded-2xl border-2 px-3 py-1.5 xl:py-2 text-left flex items-center gap-2.5 cursor-pointer disabled:cursor-default transition-all ${
                    isSolvedCorrect
                      ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950 shadow-[0_3px_0_#059669]'
                      : isWrongPicked
                        ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950 shadow-[0_3px_0_#d97706]'
                        : isSelected
                          ? 'bg-rose-50/90 border-rose-700 ring-2 ring-rose-200 text-slate-950 shadow-[0_3px_0_#9f1239]'
                          : 'bg-slate-50 hover:bg-rose-50/40 border-slate-300 hover:border-rose-500 text-slate-900 shadow-[0_2px_0_#cbd5e1]'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 ${
                      isSolvedCorrect
                        ? 'bg-emerald-600 text-white'
                        : isWrongPicked
                          ? 'bg-amber-500 text-slate-950'
                          : isSelected
                            ? 'bg-rose-700 text-white'
                            : 'bg-slate-900 text-white'
                    }`}
                  >
                    {CHOICE_LETTERS[idx]}
                  </span>
                  <span className="text-sm lg:text-base xl:text-lg font-extrabold leading-snug text-slate-900">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </StageLayout>
  );
}

/* ============================================================================
 * 3. 關卡 1～4 具體元件
 * ========================================================================== */

export const Social4bU2Stage1: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[0] ?? G4S2_SOCIAL_U2_STAGES[0];
  const [initialTasks] = useState(() => generateSocial4bU2Stage1Round({ rng }));

  return (
    <Social4bU2McqStageShell
      unit={unit}
      stageMeta={stageMeta}
      stageTestId="g4s2-soc-u2-stage-1-root"
      missionTitle="環島鐵道人口分布地圖：看懂地形與聚落疏密"
      missionLines={[
        '歡迎來到環島鐵道調度站！請切換左側地形剖面圖，對照「平原／盆地」、「山地／丘陵」與「早期礦區」的房屋與交通樣貌。',
        '認識地形平坦度、交通便利與自然資源（如早期新北瑞芳九份採礦），如何影響家鄉人口的密集與稀疏！',
      ]}
      initialTasks={initialTasks}
      onGenerateNewRound={() => generateSocial4bU2Stage1Round({ rng })}
      onBackToHub={onBackToHub}
      onNextStage={onNextStage}
      renderVisual={(q, stepSolved) => (
        <Stage1TerrainRailMapSvg visual={q.visual} stepSolved={stepSolved} resetKey={q.id} />
      )}
    />
  );
};

export const Social4bU2Stage2: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[1] ?? G4S2_SOCIAL_U2_STAGES[1];
  const [initialTasks] = useState(() => generateSocial4bU2Stage2Round({ rng }));

  return (
    <Social4bU2McqStageShell
      unit={unit}
      stageMeta={stageMeta}
      stageTestId="g4s2-soc-u2-stage-2-root"
      missionTitle="車站人口增減儀表板：分辨出生死亡與移入移出"
      missionLines={[
        '切換左側車站人口增減儀表板，觀察出生（＋）、死亡（－）、移入（＋）、移出（－）四股力量如何改變家鄉人數。',
        '分清楚「短期旅遊」和「長期遷移」的差別，並練習從出發家鄉與抵達都市兩個方向判讀移出與移入！',
      ]}
      initialTasks={initialTasks}
      onGenerateNewRound={() => generateSocial4bU2Stage2Round({ rng })}
      onBackToHub={onBackToHub}
      onNextStage={onNextStage}
      renderVisual={(q, stepSolved) => (
        <Stage2PopulationFlowDashboardSvg
          visual={q.visual}
          stepSolved={stepSolved}
          resetKey={q.id}
        />
      )}
    />
  );
};

export const Social4bU2Stage3: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[2] ?? G4S2_SOCIAL_U2_STAGES[2];
  const [initialTasks] = useState(() => generateSocial4bU2Stage3Round({ rng }));

  return (
    <Social4bU2McqStageShell
      unit={unit}
      stageMeta={stageMeta}
      stageTestId="g4s2-soc-u2-stage-3-root"
      missionTitle="少子化與高齡化觀察站：看見世代變化與影響"
      missionLines={[
        '點選左側社區世代觀察站，認識「幼年人口減少（少子化）」與「老年人口增加（高齡化）」兩大生活趨勢。',
        '一起思考這些趨勢對青壯年照顧負擔、偏鄉學校班級數與社區長照設施帶來哪些真實改變！',
      ]}
      initialTasks={initialTasks}
      onGenerateNewRound={() => generateSocial4bU2Stage3Round({ rng })}
      onBackToHub={onBackToHub}
      onNextStage={onNextStage}
      renderVisual={(q, stepSolved) => (
        <Stage3GenerationStationSvg visual={q.visual} stepSolved={stepSolved} resetKey={q.id} />
      )}
    />
  );
};

export const Social4bU2Stage4: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[3] ?? G4S2_SOCIAL_U2_STAGES[3];
  const [initialTasks] = useState(() => generateSocial4bU2Stage4Round({ rng }));

  return (
    <Social4bU2McqStageShell
      unit={unit}
      stageMeta={stageMeta}
      stageTestId="g4s2-soc-u2-stage-4-root"
      missionTitle="友善家鄉與多元共融行動：一起打造暖心家鄉"
      missionLines={[
        '檢視左側友善家鄉藍圖：從無障礙人行道與社區共餐長照、平價托育與地方創生，到尊重包容各地新住民夥伴。',
        '替每一個真實情境挑出最溫暖、最實用的正向解方，成為守護家鄉的小公民！',
      ]}
      initialTasks={initialTasks}
      onGenerateNewRound={() => generateSocial4bU2Stage4Round({ rng })}
      onBackToHub={onBackToHub}
      onNextStage={onNextStage}
      renderVisual={(q, stepSolved) => (
        <Stage4InclusiveTownBlueprintSvg
          visual={q.visual}
          stepSolved={stepSolved}
          resetKey={q.id}
        />
      )}
    />
  );
};

/* ============================================================================
 * 4. 關卡 5【鐵道調度站邏輯挑戰室】：2 題因果骨牌 ＋ 2 題矛盾法庭（共 4 題）
 * ========================================================================== */

export const Social4bU2Stage5: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[4] ?? G4S2_SOCIAL_U2_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<Social4bU2Stage5Task[]>(() =>
    generateSocial4bU2Stage5Round({ rng })
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<React.ReactNode | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<'info' | 'hint' | 'success'>('info');

  const thinking = useThinkingGameState(solved);

  const enteredRef = useRef(false);
  useEffect(() => {
    if (!enteredRef.current) {
      enteredRef.current = true;
      markStageEnter(unit.id, stageMeta.id);
    }
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];

  const resetStepState = () => {
    thinking.resetThinkingState();
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    if (currentTask.kind === 'causal_domino') {
      const res = evaluateCausalDominoOrder(currentTask, thinking.dominoSlots);
      const fb = buildCausalDominoFeedback(currentTask, res);
      if (res.passed) {
        thinking.setDominoFlaggedSlotIndex(null);
        setSolved(true);
        if (stepIdx === tasks.length - 1) {
          markComplete(unit.id, stageMeta.id);
        }
      } else if (res.reasonKey === 'wrong_order') {
        thinking.setDominoFlaggedSlotIndex(res.firstWrongIndex);
        markMistake(unit.id, stageMeta.id, 'soc4b_u2_domino_causal_order');
      }
      setFeedback(fb.text);
      setFeedbackTone(fb.tone);
      return;
    }

    const res = evaluateContradictionCourt(
      currentTask,
      thinking.ccSelectedClues,
      thinking.ccSelectedReasonId
    );
    const fb = buildContradictionCourtFeedback(currentTask, res);
    if (res.passed) {
      setSolved(true);
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else if (res.reasonKey !== 'incomplete_clues' && res.reasonKey !== 'missing_reason') {
      markMistake(unit.id, stageMeta.id, 'soc4b_u2_court_contradiction');
    }
    setFeedback(fb.text);
    setFeedbackTone(fb.tone);
  };

  const handleResetCurrent = () => {
    if (solved) return;
    if (currentTask.kind === 'causal_domino') {
      thinking.resetDomino();
    } else {
      thinking.resetCcSelection();
    }
    setFeedback('已清空本題選擇，可以重新推敲一次！');
    setFeedbackTone('info');
  };

  const handleNext = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStepState();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    setTasks(generateSocial4bU2Stage5Round({ rng }));
    setStepIdx(0);
    resetStepState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const stepLabels = tasks.map((task, idx) =>
    task.kind === 'causal_domino' ? `${idx + 1}. 因果骨牌` : `${idx + 1}. 矛盾法庭`
  );

  const compactPrompt =
    currentTask.kind === 'causal_domino'
      ? `排排看「${currentTask.chainTitle}」的 4 步先後順序，再按「推倒骨牌驗證！」`
      : `案件「${currentTask.caseTitle}」：找出互相矛盾的 2 位站務員紀錄，並選出白話理由！`;

  const submitLabel = currentTask.kind === 'causal_domino' ? '推倒骨牌驗證！' : '送出矛盾判決';

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={compactPrompt}
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        <>
          {showMission && (
            <MissionCard
              stageLabel={`關卡 ${stageMeta.stageNumber}・${stageMeta.sectionCode}`}
              stepCurrent={stepIdx + 1}
              stepTotal={tasks.length}
              title={stageMeta.title}
              onStart={() => setShowMission(false)}
            >
              <p>
                歡迎來到壓軸調度挑戰室！本關包含 <strong className="text-rose-700">2 題城鄉因果骨牌</strong> 與{' '}
                <strong className="text-amber-700">2 題調度矛盾法庭</strong>，共 4 道邏輯任務。
              </p>
              <p className="text-sm text-slate-600">
                運用地形分布、出生死亡與移入移出、少子高齡趨勢及友善家鄉對策，贏得鐵道調度邏輯金盃！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="鐵道調度長的一句話祕訣"
              successTag="過關成功・解鎖鐵道邏輯金盃！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
      bottomControls={
        <>
          <div className="flex items-center gap-1.5 flex-wrap">
            {stepLabels.map((lbl, idx) => (
              <span
                key={lbl}
                className={`text-xs font-black px-2.5 py-1 rounded-full border ${
                  idx === stepIdx
                    ? 'bg-rose-700 text-white border-rose-700'
                    : idx < stepIdx
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}
              >
                {lbl}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            {!solved && (
              <button
                id="btn-g4s2-soc-u2-s5-reset"
                data-testid="g4s2-soc-u2-s5-reset"
                type="button"
                onClick={handleResetCurrent}
                className="touch-target px-4 py-3 rounded-2xl bg-white hover:bg-slate-100 text-slate-700 border-2 border-slate-300 text-sm xl:text-base font-black flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重設本題</span>
              </button>
            )}

            {!solved ? (
              <button
                id="btn-g4s2-soc-u2-s5-submit"
                data-testid="g4s2-soc-u2-s5-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-rose-700 hover:bg-rose-600 text-white text-base xl:text-lg font-black shadow-[0_4px_0_#881337] flex items-center gap-2 cursor-pointer"
              >
                {currentTask.kind === 'causal_domino' ? (
                  <GitBranch className="w-5 h-5" />
                ) : (
                  <Scale className="w-5 h-5" />
                )}
                <span>{submitLabel}</span>
              </button>
            ) : (
              <button
                id="btn-g4s2-soc-u2-s5-next"
                data-testid="g4s2-soc-u2-s5-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx === tasks.length - 1 ? '領取鐵道調度邏輯金盃' : '前往下一邏輯任務'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="g4s2-soc-u2-stage-5-root"
        data-step-idx={stepIdx}
        data-task-kind={currentTask.kind}
        className="w-full max-w-6xl h-full flex flex-col justify-center"
      >
        {currentTask.kind === 'causal_domino' ? (
          <CausalDominoGame
            question={currentTask}
            accentTheme="rose"
            idPrefix="g4s2-soc-u2"
            slots={thinking.dominoSlots}
            flaggedSlotIndex={thinking.dominoFlaggedSlotIndex}
            solved={solved}
            onPlaceStep={(stepId) => {
              thinking.placeDominoStep(stepId);
              setFeedback(null);
              setFeedbackTone('info');
            }}
            onRemoveSlot={(slotIndex) => {
              thinking.removeDominoSlot(slotIndex);
              setFeedback(null);
              setFeedbackTone('info');
            }}
          />
        ) : (
          <ContradictionCourtGame
            question={currentTask}
            accentTheme="rose"
            idPrefix="g4s2-soc-u2"
            selectedClueIds={thinking.ccSelectedClues}
            selectedReasonId={thinking.ccSelectedReasonId}
            solved={solved}
            onToggleClue={(clueId) => {
              thinking.toggleCcClue(clueId);
              setFeedback(null);
              setFeedbackTone('info');
            }}
            onSelectReason={(reasonId) => {
              thinking.selectCcReason(reasonId);
              setFeedback(null);
              setFeedbackTone('info');
            }}
          />
        )}
      </div>
    </StageLayout>
  );
};

export const SOCIAL_4B_U2_STAGE_COMPONENTS: Record<string, React.ComponentType<StageProps>> = {
  'stage-1': Social4bU2Stage1,
  'stage-2': Social4bU2Stage2,
  'stage-3': Social4bU2Stage3,
  'stage-4': Social4bU2Stage4,
  'stage-5': Social4bU2Stage5,
};
