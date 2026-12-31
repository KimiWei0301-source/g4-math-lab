import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  GitBranch,
  RotateCcw,
  Scale,
  Sparkles,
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
  evaluateSocial4bU1Choice,
  G4S2_SOCIAL_U1_STAGES,
  generateSocial4bU1Stage1Round,
  generateSocial4bU1Stage2Round,
  generateSocial4bU1Stage3Round,
  generateSocial4bU1Stage4Round,
  generateSocial4bU1Stage5Round,
  type Social4bU1ChoiceOption,
  type Social4bU1Stage1Question,
  type Social4bU1Stage2Question,
  type Social4bU1Stage3Question,
  type Social4bU1Stage4Question,
  type Social4bU1Stage5Round,
} from './social4bU1Engine';
import {
  AgriTerrainStationSvg,
  AlloyCityServiceMapSvg,
  FactoryEvolutionBenchSvg,
  Social4bU1Badges,
  SupplyChainMapSvg,
} from './Social4bU1Visuals';

/* ============================================================================
 * 1. 單元選關大廳：Social4bU1Hub（單屏鎖高，5 關卡 ＋ 5 枚原創 SVG 榮譽徽章櫃）
 * ========================================================================== */

export interface Social4bU1HubProps {
  unit: UnitManifest;
  onSelectStage: (stageId: string) => void;
}

export const Social4bU1Hub: React.FC<Social4bU1HubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();
  const heroArt = SOCIAL_G4S2_STORYBOOK_META.g4s2U1IndustriesBrickCity;

  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }

  return (
    <div
      data-testid="g4s2-soc-u1-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* 顆粒積木產業城市 × 迷你合金車物流城橫幅 */}
      <section className="bg-orange-950 text-white rounded-3xl px-6 py-3 border-2 border-orange-400/85 flex items-center justify-between gap-6">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black bg-orange-600 text-white px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・{unit.unitCode}《{unit.title}》
            </span>
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5" />
              <span>積木田園工廠・合金車城跨產業接力</span>
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight">{unit.themeTitle}</h2>
          <p className="text-sm xl:text-base text-orange-100/95 font-medium max-w-4xl">
            {unit.description}
          </p>
        </div>

        <div className="hidden md:flex items-center shrink-0">
          <BaseStorybookFrame
            testId="g4s2-soc-u1-hub-hero-art"
            dataAssetKey={heroArt.key}
            src={heroArt.src}
            alt={heroArt.alt}
            objectPositionClass={heroArt.objectPositionClass}
            className="w-[152px] xl:w-[180px] aspect-video rounded-2xl border-2 border-amber-300/90 shadow-[0_0_20px_rgba(251,146,60,0.34)]"
          />
        </div>
      </section>

      {/* 五大互動探究關卡（前 4 關 2×2 ＋ 第 5 關滿版邏輯挑戰室） */}
      <section aria-label="家鄉的產業五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBossChallenge = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-g4s2-soc-u1-enter-${stage.id}`}
              data-testid={`g4s2-soc-u1-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`touch-target pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBossChallenge
                  ? 'md:col-span-2 bg-amber-50/95 hover:bg-amber-100/85 border-amber-500 hover:border-orange-800 shadow-[0_4px_0_#d97706]'
                  : 'bg-white hover:bg-orange-50/60 border-slate-300 hover:border-orange-700 shadow-[0_4px_0_#cbd5e1]'
              }`}
            >
              <div className="space-y-0.5 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className="text-xs font-black text-white px-2.5 py-0.5 rounded-lg shrink-0"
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
                    <span className="text-xs font-extrabold text-orange-800 bg-orange-100 px-2 py-0.5 rounded-full">
                      探索中
                    </span>
                  )}
                </div>

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-orange-900 transition-colors">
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
                    : 'bg-slate-900 group-hover:bg-orange-700'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 5 枚原創 SVG 榮譽徽章展示櫃 */}
      <Social4bU1Badges stages={unit.stages} unlockedMap={unlockedMap} />
    </div>
  );
};

/* ============================================================================
 * 2. 關卡 1～4 共用單屏鎖高探究外框（首錯不洩答、保留選取、琥珀引導、零紅叉）
 * ========================================================================== */

interface BaseMcqQuestion {
  id: string;
  badgeLabel: string;
  prompt: string;
  options: Social4bU1ChoiceOption[];
  successFeedback: string;
}

interface Social4bU1McqStageShellProps<TQuestion extends BaseMcqQuestion> {
  unit: UnitManifest;
  stageMeta: StageMeta;
  missionLines: readonly string[];
  accentButtonClass: string;
  generateRound: () => TQuestion[];
  onBackToHub: () => void;
  onNextStage?: () => void;
  renderScenarioBox: (question: TQuestion) => React.ReactNode;
  renderVisual: (question: TQuestion, stepSolved: boolean) => React.ReactNode;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

function Social4bU1McqStageShell<TQuestion extends BaseMcqQuestion>({
  unit,
  stageMeta,
  missionLines,
  accentButtonClass,
  generateRound,
  onBackToHub,
  onNextStage,
  renderScenarioBox,
  renderVisual,
}: Social4bU1McqStageShellProps<TQuestion>) {
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const [tasks, setTasks] = useState<TQuestion[]>(() => generateRound());
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [wrongOptionId, setWrongOptionId] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState(false);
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
    setSelectedOptionId(null);
    setWrongOptionId(null);
    setStepSolved(false);
    setFeedback(null);
  };

  const handleSelectOption = (optionId: string) => {
    if (stepSolved) return;
    setSelectedOptionId(optionId);
    if (wrongOptionId !== optionId) {
      setWrongOptionId(null);
    }
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (stepSolved || !selectedOptionId) return;
    const res = evaluateSocial4bU1Choice(
      currentTask.options,
      selectedOptionId,
      currentTask.successFeedback
    );
    if (res.passed) {
      setStepSolved(true);
      setWrongOptionId(null);
      setFeedback({ tone: 'success', text: res.feedbackText });
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      // 首錯絕不洩漏正解：保留孩子選取、標記琥珀框、呈現針對性引導並紀錄 g4s2 迷思標籤
      markMistake(unit.id, stageMeta.id, res.misconceptionTag);
      setWrongOptionId(selectedOptionId);
      setFeedback({ tone: 'hint', text: res.feedbackText });
    }
  };

  const handleNext = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStepState();
    } else {
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const freshTasks = generateRound();
    setTasks(freshTasks);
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
        <>
          {showMission && (
            <MissionCard
              stageLabel={`關卡 ${stageMeta.stageNumber}・${stageMeta.sectionCode}`}
              stepCurrent={stepIdx + 1}
              stepTotal={tasks.length}
              title={stageMeta.title}
              onStart={() => setShowMission(false)}
            >
              {missionLines.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="積木產業城總規劃師的一句話祕訣"
              successTag="過關成功・解鎖家鄉產業好觀念！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
      bottomControls={
        <>
          <div className="flex items-center gap-2 text-sm lg:text-base font-bold text-slate-600 min-w-0">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-orange-100 border border-orange-300 text-orange-900 text-xs font-black shrink-0">
              {currentTask.badgeLabel}
            </span>
            <span className="truncate">
              {stepSolved
                ? '答對囉！按右側按鈕前進下一項任務。'
                : selectedOptionId
                  ? '選好答案卡了，按下「確認送出」驗證你的觀察！'
                  : '先切換左側互動圖板觀察線索，再點選右方最合理的答案卡。'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!stepSolved ? (
              <button
                id={`btn-g4s2-soc-u1-${stageMeta.id}-submit`}
                data-testid="g4s2-soc-u1-submit"
                type="button"
                disabled={!selectedOptionId}
                onClick={handleSubmit}
                className={`touch-target pit-btn px-6 py-3 rounded-2xl font-black text-base xl:text-lg flex items-center gap-2 ${
                  selectedOptionId
                    ? `${accentButtonClass} text-white cursor-pointer`
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-5 h-5" />
                <span>確認送出</span>
              </button>
            ) : (
              <button
                id={`btn-g4s2-soc-u1-${stageMeta.id}-next`}
                data-testid="g4s2-soc-u1-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#065f46] cursor-pointer flex items-center gap-2"
              >
                <span>
                  {stepIdx === tasks.length - 1 ? `領取「${stageMeta.badge.name}」` : '前往下一題'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid={`g4s2-soc-u1-${stageMeta.id}-root`}
        data-question-id={currentTask.id}
        className="w-full max-w-6xl h-full grid grid-cols-1 lg:grid-cols-12 gap-3 items-center py-0.5"
      >
        {/* 左側互動 SVG 觀察台 */}
        <div className="lg:col-span-5 h-full max-h-[380px] xl:max-h-[440px] flex items-center">
          {renderVisual(currentTask, stepSolved)}
        </div>

        {/* 右側情境說明與 2×2 四選一答案卡 */}
        <div className="lg:col-span-7 flex flex-col justify-center gap-2.5 min-w-0">
          {renderScenarioBox(currentTask)}

          <div
            role="group"
            aria-label="四個答案選項"
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
          >
            {currentTask.options.map((opt, idx) => {
              const isSelected = selectedOptionId === opt.id;
              const isWrongMarked = !stepSolved && wrongOptionId === opt.id;
              const isSolvedCorrect = stepSolved && opt.isCorrect;

              return (
                <button
                  key={opt.id}
                  id={`btn-g4s2-soc-u1-${stageMeta.id}-opt-${idx}`}
                  data-testid={`g4s2-soc-u1-choice-${idx}`}
                  data-option-id={opt.id}
                  data-correct={opt.isCorrect ? 'true' : 'false'}
                  data-wrong-marked={isWrongMarked ? 'true' : 'false'}
                  type="button"
                  disabled={stepSolved}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectOption(opt.id)}
                  className={`touch-target pit-btn rounded-2xl border-2 px-3.5 py-2.5 xl:py-3 text-left flex items-start gap-2.5 cursor-pointer disabled:cursor-default transition-all ${
                    isSolvedCorrect
                      ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-200 text-emerald-950 shadow-[0_3px_0_#059669]'
                      : isWrongMarked
                        ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950 shadow-[0_3px_0_#d97706]'
                        : isSelected
                          ? 'bg-orange-50 border-orange-700 ring-2 ring-orange-200 text-slate-950 shadow-[0_3px_0_#c2410c]'
                          : 'bg-white hover:bg-orange-50/50 border-slate-300 hover:border-orange-500 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 mt-0.5 ${
                      isSolvedCorrect
                        ? 'bg-emerald-600 text-white'
                        : isWrongMarked
                          ? 'bg-amber-500 text-slate-950'
                          : isSelected
                            ? 'bg-orange-700 text-white'
                            : 'bg-slate-900 text-white'
                    }`}
                  >
                    {CHOICE_LETTERS[idx]}
                  </span>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-start justify-between gap-1.5">
                      <span className="text-sm lg:text-base xl:text-lg font-black leading-snug text-slate-950">
                        {opt.label}
                      </span>
                      {isWrongMarked && (
                        <span className="text-[11px] font-black bg-amber-200 text-amber-950 px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">
                          再想想
                        </span>
                      )}
                      {isSolvedCorrect && (
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">
                          <Sparkles className="w-3 h-3" />
                          正確
                        </span>
                      )}
                    </div>
                    {stepSolved && opt.sublabel && (
                      <p className="text-xs xl:text-sm font-bold text-slate-600 leading-snug">
                        {opt.sublabel}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </StageLayout>
  );
}

/* ============================================================================
 * 3. 關卡 1～4 實作元件（React.FC<StageProps>）
 * ========================================================================== */

export const Social4bU1Stage1: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng,
}) => (
  <Social4bU1McqStageShell<Social4bU1Stage1Question>
    unit={unit}
    stageMeta={G4S2_SOCIAL_U1_STAGES[0]}
    missionLines={[
      '歡迎來到「積木田園與魚塭調度站」！家鄉的平原、丘陵、沿海和草地，各自藏著最適合發展的農、漁、牧業。',
      '先操作左側互動地形觀察台認識自然條件與現代轉型（溫室、魚塭防風保溫、產銷履歷、休閒農場），再完成 5 題調度任務！',
    ]}
    accentButtonClass="bg-emerald-700 hover:bg-emerald-600 shadow-[0_4px_0_#14532d]"
    generateRound={() => generateSocial4bU1Stage1Round({ rng })}
    onBackToHub={onBackToHub}
    onNextStage={onNextStage}
    renderVisual={(q) => <AgriTerrainStationSvg question={q} />}
    renderScenarioBox={(q) => (
      <div className="bg-white rounded-2xl border-2 border-emerald-200 px-4 py-2.5 space-y-1 shadow-xs">
        <span className="inline-block text-xs font-black text-emerald-900 bg-emerald-100 px-2.5 py-0.5 rounded-full">
          田園與魚塭現場・{q.badgeLabel}
        </span>
        <p className="text-sm lg:text-base xl:text-lg font-extrabold text-slate-900 leading-snug">
          {q.scenario}
        </p>
      </div>
    )}
  />
);

export const Social4bU1Stage2: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng,
}) => (
  <Social4bU1McqStageShell<Social4bU1Stage2Question>
    unit={unit}
    stageMeta={G4S2_SOCIAL_U1_STAGES[1]}
    missionLines={[
      '歡迎來到「積木工廠古今進化台」！點選左側對照板，一起比較「早期手工藝作坊」和「現代自動化機械工廠」有什麼不同。',
      '留意產量與品質穩定度、員工持續進修、跨業分工合作與節能環保，完成 5 題現代工廠進化考驗！',
    ]}
    accentButtonClass="bg-orange-700 hover:bg-orange-600 shadow-[0_4px_0_#9a3412]"
    generateRound={() => generateSocial4bU1Stage2Round({ rng })}
    onBackToHub={onBackToHub}
    onNextStage={onNextStage}
    renderVisual={(q) => <FactoryEvolutionBenchSvg question={q} />}
    renderScenarioBox={(q) => (
      <div className="bg-white rounded-2xl border-2 border-orange-200 px-4 py-2.5 space-y-1 shadow-xs">
        <span className="inline-block text-xs font-black text-orange-900 bg-orange-100 px-2.5 py-0.5 rounded-full">
          工廠進化觀測・{q.badgeLabel}
        </span>
        <p className="text-sm lg:text-base xl:text-lg font-extrabold text-slate-900 leading-snug">
          {q.scenario}
        </p>
      </div>
    )}
  />
);

export const Social4bU1Stage3: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng,
}) => (
  <Social4bU1McqStageShell<Social4bU1Stage3Question>
    unit={unit}
    stageMeta={G4S2_SOCIAL_U1_STAGES[2]}
    missionLines={[
      '歡迎來到「合金車城服務業大搜查」！街道上的便利商店、銀行、合金物流貨車、診所與新聞採訪車正忙碌運作中。',
      '依工作內容辨識多元服務業，並體會各行各業分工互助的辛勞與值得感謝之處，挑戰 5 題街區搜查任務！',
    ]}
    accentButtonClass="bg-amber-700 hover:bg-amber-600 shadow-[0_4px_0_#78350f]"
    generateRound={() => generateSocial4bU1Stage3Round({ rng })}
    onBackToHub={onBackToHub}
    onNextStage={onNextStage}
    renderVisual={(q) => <AlloyCityServiceMapSvg question={q} />}
    renderScenarioBox={(q) => (
      <div className="bg-white rounded-2xl border-2 border-amber-200 px-4 py-2.5 space-y-1 shadow-xs">
        <span className="inline-block text-xs font-black text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full">
          合金車城街區・{q.badgeLabel}
        </span>
        <p className="text-sm lg:text-base xl:text-lg font-extrabold text-slate-900 leading-snug">
          {q.scenario}
        </p>
      </div>
    )}
  />
);

export const Social4bU1Stage4: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng,
}) => (
  <Social4bU1McqStageShell<Social4bU1Stage4Question>
    unit={unit}
    stageMeta={G4S2_SOCIAL_U1_STAGES[3]}
    missionLines={[
      '歡迎來到「從產地到餐桌供應鏈拼圖」！一瓶鮮奶、一盒好茶或一片米餅，都要靠四站跨產業大接力才能抵達餐桌。',
      '可以點擊左側四站按鈕複習各站角色，再判斷題目中指定環節屬於哪種產業與如何互助，完成 5 題供應鏈拼圖！',
    ]}
    accentButtonClass="bg-teal-700 hover:bg-teal-600 shadow-[0_4px_0_#115e59]"
    generateRound={() => generateSocial4bU1Stage4Round({ rng })}
    onBackToHub={onBackToHub}
    onNextStage={onNextStage}
    renderVisual={(q, solved) => <SupplyChainMapSvg question={q} stepSolved={solved} />}
    renderScenarioBox={(q) => (
      <div className="bg-white rounded-2xl border-2 border-teal-200 px-4 py-2.5 space-y-1 shadow-xs">
        <span className="inline-block text-xs font-black text-teal-900 bg-teal-100 px-2.5 py-0.5 rounded-full">
          供應鏈追蹤任務・{q.badgeLabel}
        </span>
        <p className="text-sm lg:text-base xl:text-lg font-extrabold text-slate-900 leading-snug">
          {q.scenario}
        </p>
      </div>
    )}
  />
);

/* ============================================================================
 * 4. 關卡 5【積木產業城邏輯挑戰室】：每輪 4 題（2 題因果骨牌 ＋ 2 題矛盾法庭）
 * ========================================================================== */

const STAGE5_STEP_LABELS = [
  '1. 因果骨牌',
  '2. 矛盾法庭',
  '3. 因果骨牌',
  '4. 矛盾法庭',
] as const;

export const Social4bU1Stage5: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng,
}) => {
  const stageMeta = G4S2_SOCIAL_U1_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<Social4bU1Stage5Round>(() =>
    generateSocial4bU1Stage5Round({ rng })
  );
  const [stepIdx, setStepIdx] = useState<0 | 1 | 2 | 3>(0);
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

  const currentTask = round.tasks[stepIdx];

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
        if (stepIdx === 3) {
          markComplete(unit.id, stageMeta.id);
        }
      } else if (res.reasonKey === 'wrong_order') {
        thinking.setDominoFlaggedSlotIndex(res.firstWrongIndex);
        markMistake(unit.id, stageMeta.id, 'soc4b_u1_domino_order');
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
      if (stepIdx === 3) {
        markComplete(unit.id, stageMeta.id);
      }
    } else if (res.reasonKey !== 'incomplete_clues' && res.reasonKey !== 'missing_reason') {
      markMistake(unit.id, stageMeta.id, 'soc4b_u1_court_conflict');
    }
    setFeedback(fb.text);
    setFeedbackTone(fb.tone);
  };

  const handleNext = () => {
    if (stepIdx < 3) {
      setStepIdx((prev) => (prev + 1) as 0 | 1 | 2 | 3);
      resetStepState();
    } else {
      setShowRule(true);
    }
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

  const handleReplayNewRound = () => {
    const nextRound = generateSocial4bU1Stage5Round({ rng });
    setRound(nextRound);
    setStepIdx(0);
    resetStepState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const compactPrompt =
    currentTask.kind === 'causal_domino'
      ? currentTask.chainTitle
      : '交叉比對 A、B、C、D 四張鎮民紀錄卡，點出互相打架的 2 張並選出白話理由！';

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={4}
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
              stepTotal={4}
              title={stageMeta.title}
              onStart={() => setShowMission(false)}
            >
              <p>
                歡迎進入壓軸邏輯挑戰室！本輪共有 4 項聯合思維任務：
                <strong className="text-orange-700">2 題產業因果骨牌</strong> ＋{' '}
                <strong className="text-amber-700">2 題產業矛盾法庭</strong>。
              </p>
              <p className="text-sm text-slate-600">
                排通每條「先做什麼 ➔ 帶來什麼成果」產業接力鏈、揪出違背社會常識的鎮民紀錄，即可解鎖「產業城總規劃盃」！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="積木產業城總規劃師的一句話祕訣"
              successTag="大滿貫通關・產業邏輯全制霸！"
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
            {STAGE5_STEP_LABELS.map((lbl, idx) => (
              <span
                key={lbl}
                className={`text-xs font-black px-2.5 py-1 rounded-full border ${
                  idx === stepIdx
                    ? 'bg-orange-700 text-white border-orange-700'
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
                id="btn-g4s2-soc-u1-s5-reset"
                data-testid="g4s2-soc-u1-s5-reset"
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
                id="btn-g4s2-soc-u1-s5-submit"
                data-testid="g4s2-soc-u1-s5-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-orange-700 hover:bg-orange-600 text-white text-base xl:text-lg font-black shadow-[0_4px_0_#9a3412] flex items-center gap-2 cursor-pointer"
              >
                {currentTask.kind === 'causal_domino' ? (
                  <>
                    <GitBranch className="w-5 h-5" />
                    <span>推倒骨牌驗證！</span>
                  </>
                ) : (
                  <>
                    <Scale className="w-5 h-5" />
                    <span>送出矛盾判決</span>
                  </>
                )}
              </button>
            ) : (
              <button
                id="btn-g4s2-soc-u1-s5-next"
                data-testid="g4s2-soc-u1-s5-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx === 3 ? '領取產業城總規劃盃' : '前往下一題邏輯任務'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="g4s2-soc-u1-stage-5-root"
        data-step-idx={stepIdx}
        data-task-kind={currentTask.kind}
        className="w-full max-w-6xl h-full flex flex-col justify-center"
      >
        {currentTask.kind === 'causal_domino' ? (
          <CausalDominoGame
            question={currentTask}
            accentTheme="orange"
            idPrefix="g4s2-soc-u1"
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
            accentTheme="amber"
            idPrefix="g4s2-soc-u1"
            selectedClueIds={thinking.ccSelectedClues}
            selectedReasonId={thinking.ccSelectedReasonId}
            solved={solved}
            onToggleClue={(clueId) => {
              thinking.toggleCcClue(clueId);
              setFeedback(null);
              setFeedbackTone('info');
            }}
            onSelectReason={(rid) => {
              thinking.selectCcReason(rid);
              setFeedback(null);
              setFeedbackTone('info');
            }}
          />
        )}
      </div>
    </StageLayout>
  );
};

export const SOCIAL_4B_U1_STAGE_COMPONENTS: Record<string, React.FC<StageProps>> = {
  'stage-1': Social4bU1Stage1,
  'stage-2': Social4bU1Stage2,
  'stage-3': Social4bU1Stage3,
  'stage-4': Social4bU1Stage4,
  'stage-5': Social4bU1Stage5,
};
