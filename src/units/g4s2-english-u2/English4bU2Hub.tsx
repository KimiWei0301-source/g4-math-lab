import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  GitBranch,
  MessageCircle,
  RotateCcw,
  Scale,
  Sparkles,
  Video,
  Volume2,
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
import type { UnitManifest } from '../../types/unit';
import {
  English4bAudioButton,
  English4bSpeedControl,
  stopEnglish4bAudio,
} from '../english-shared/EnglishG4s2Audio';
import { ENGLISH_G4S2_STORYBOOK_META } from '../english-shared/englishStorybookAssets';
import type { StageProps } from '../math-4a-unit09/stages/Stage1TankFiller';
import {
  ACTION_ZH_LABELS,
  evaluateStage1Selection,
  evaluateStage2Choice,
  evaluateStage3Hoop,
  evaluateStage4Choice,
  G4S2_ENGLISH_U2_STAGES,
  generateEnglish4bU2Stage1Round,
  generateEnglish4bU2Stage2Round,
  generateEnglish4bU2Stage3Round,
  generateEnglish4bU2Stage4Round,
  generateEnglish4bU2Stage5Round,
  STAGE5_COURT_SOLVED_AUDIO,
  STAGE5_DOMINO_SOLVED_AUDIO,
  type English4bU2Stage1Question,
  type English4bU2Stage2Question,
  type English4bU2Stage3Question,
  type English4bU2Stage4Question,
  type English4bU2Stage5Task,
  type PhonicsEndingKind,
} from './english4bU2Engine';
import {
  ActionSceneSvg,
  English4bU2Badges,
  Stage2VingWorkbenchSvg,
  Stage3PhonicsCourtSvg,
} from './English4bU2Visuals';

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

/* ============================================================================
 * 1. 單元大廳（Hub）：熱血球社視訊特訓（Wonder World 4 Unit 2）
 * ========================================================================== */

export interface English4bU2HubProps {
  unit: UnitManifest;
  onSelectStage: (stageId: string) => void;
}

export const English4bU2Hub: React.FC<English4bU2HubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();
  const heroArt = ENGLISH_G4S2_STORYBOOK_META.g4s2U2ActionsSportsClub;

  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }

  return (
    <div
      data-testid="g4s2-eng-u2-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* 熱血球社視訊特訓橫幅 */}
      <section className="bg-gradient-to-r from-sky-950 via-slate-900 to-cyan-900 text-white rounded-3xl px-5 py-2.5 border-2 border-sky-400/90 flex items-center justify-between gap-4 shadow-sm">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black bg-sky-400 text-slate-950 px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・Wonder World 4・{unit.unitCode}《{unit.title}》
            </span>
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5" />
              <span>手動點英文小喇叭聽發音（零自動播放）</span>
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight text-sky-100">
            {unit.themeTitle}
          </h2>
          <p className="text-xs lg:text-sm xl:text-base text-sky-100/95 font-medium max-w-3xl leading-snug">
            {unit.description}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <English4bSpeedControl variant="segmented" tone="cyan" />
          <div className="hidden md:flex items-center shrink-0">
            <BaseStorybookFrame
              testId="g4s2-eng-u2-hub-hero-art"
              dataAssetKey={heroArt.key}
              src={heroArt.src}
              alt={heroArt.alt}
              objectPositionClass={heroArt.objectPositionClass}
              className="w-[144px] xl:w-[174px] aspect-video rounded-2xl border-2 border-sky-300/90 shadow-[0_0_20px_rgba(2,132,199,0.34)]"
            />
          </div>
        </div>
      </section>

      {/* 五大互動關卡（前 4 關 2×2 ＋ 第 5 關滿版壓軸） */}
      <section aria-label="熱血球社視訊特訓五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBoss = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-g4s2-eng-u2-enter-${stage.id}`}
              data-testid={`g4s2-eng-u2-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`touch-target pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBoss
                  ? 'md:col-span-2 bg-gradient-to-r from-sky-50 via-cyan-50 to-amber-50 hover:from-sky-100 hover:to-amber-100 border-amber-500 hover:border-sky-900 shadow-[0_4px_0_#d97706]'
                  : 'bg-white hover:bg-sky-50/65 border-slate-300 hover:border-sky-700 shadow-[0_4px_0_#cbd5e1]'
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
                      特訓中
                    </span>
                  )}
                </div>

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-sky-900 transition-colors">
                  {stage.title}
                </h3>
                <p className="text-sm xl:text-base font-bold text-slate-600 leading-snug">
                  {stage.subtitle}
                </p>
              </div>

              <div
                className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 transition-colors ${
                  isBoss
                    ? 'bg-amber-700 group-hover:bg-slate-900'
                    : 'bg-slate-900 group-hover:bg-sky-700'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 5 枚原創 SVG 榮譽徽章櫃 */}
      <English4bU2Badges stages={unit.stages} unlockedMap={unlockedMap} />
    </div>
  );
};

/* ============================================================================
 * 2. 關卡 1【球社視訊格】：聽動作與球衣背號（60–100），點選正確隊員視訊格
 * ========================================================================== */

export const English4bU2Stage1: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[0] ?? G4S2_ENGLISH_U2_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<English4bU2Stage1Question[]>(() =>
    generateEnglish4bU2Stage1Round({ rng })
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [selectedTileKey, setSelectedTileKey] = useState<string | null>(null);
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
    return () => {
      stopEnglish4bAudio();
    };
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];

  const resetStep = () => {
    stopEnglish4bAudio();
    setSelectedTileKey(null);
    setStepSolved(false);
    setHasMistakeOnSelection(false);
    setFeedback(null);
  };

  const handleSelectTile = (key: string) => {
    if (stepSolved) return;
    setSelectedTileKey(key);
    setHasMistakeOnSelection(false);
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (stepSolved || !selectedTileKey) return;
    const res = evaluateStage1Selection(currentTask, selectedTileKey);
    if (res.passed) {
      setStepSolved(true);
      setHasMistakeOnSelection(false);
      setFeedback({ tone: 'success', text: res.feedbackText });
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (res.misconceptionTag) {
        markMistake(unit.id, stageMeta.id, res.misconceptionTag);
      }
      setHasMistakeOnSelection(true);
      setFeedback({ tone: 'hint', text: res.feedbackText });
    }
  };

  const handleNext = () => {
    stopEnglish4bAudio();
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStep();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    stopEnglish4bAudio();
    setTasks(generateEnglish4bU2Stage1Round({ rng }));
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetStep();
    markStageEnter(unit.id, stageMeta.id);
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      headerActions={<English4bSpeedControl variant="compact" tone="cyan" />}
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
            title="球社視訊格：聽懂動作與背號六十到一百"
            onStart={() => setShowMission(false)}
          >
            <p>
              熱血球社視訊開播！每題畫面上有 4 位背號從 60 到 100 的球社隊員正在做不同動作。
            </p>
            <p>
              請先手動點擊「聽球社視訊指令」小喇叭，聽清楚英文動作與背號線索，再點選正確視訊格回報！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={stageMeta.title}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="視訊特派員的一句話祕訣"
            successTag="過關成功・解鎖視訊特派員章！"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : undefined
      }
      bottomControls={
        <>
          <div className="text-sm lg:text-base font-bold text-slate-600 flex items-center gap-2 min-w-0">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-sky-100 border border-sky-300 text-sky-950 text-xs font-black shrink-0">
              {currentTask.badgeLabel}
            </span>
            <span className="truncate">
              {stepSolved
                ? '回報成功！可以再聽一次英文句子，或按右側前進下一題。'
                : selectedTileKey
                  ? '已鎖定視訊格，按下「確認回報」驗收吧！'
                  : '先按右側小喇叭聽英文指令，再點選相符的視訊畫面！'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!stepSolved ? (
              <button
                id="btn-g4s2-eng-u2-s1-submit"
                data-testid="g4s2-eng-u2-s1-submit"
                type="button"
                disabled={!selectedTileKey}
                onClick={handleSubmit}
                className={`touch-target pit-btn min-w-[48px] min-h-[48px] px-6 py-3 rounded-2xl font-black text-base xl:text-lg flex items-center gap-2 ${
                  selectedTileKey
                    ? 'bg-sky-700 hover:bg-sky-600 text-white shadow-[0_4px_0_#075985] cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-5 h-5" />
                <span>確認回報</span>
              </button>
            ) : (
              <button
                id="btn-g4s2-eng-u2-s1-next"
                data-testid="g4s2-eng-u2-s1-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn min-w-[48px] min-h-[48px] px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#065f46] cursor-pointer flex items-center gap-2"
              >
                <span>{stepIdx < tasks.length - 1 ? '下一組視訊任務' : '完成關卡・領取徽章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="g4s2-eng-u2-stage-1-root"
        data-question-id={currentTask.id}
        className="w-full h-full min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2.5 xl:gap-3 items-stretch"
      >
        {/* 左欄 7 格：互動四格球社視訊螢幕（無英文動作標籤防破梗） */}
        <section
          aria-label="球社四格視訊螢幕"
          className="lg:col-span-7 bg-slate-900 rounded-2xl border-2 border-sky-500/80 p-2.5 xl:p-3 flex flex-col gap-2 min-h-0 overflow-hidden shadow-sm"
        >
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-black bg-rose-600 text-white px-2 py-0.5 rounded-full">
                <Video className="w-3 h-3" />
                LIVE
              </span>
              <span className="text-xs xl:text-sm font-black text-sky-100">
                熱血球社視訊四格畫面（點擊隊員畫面鎖定）
              </span>
            </div>
            <span className="text-xs font-bold text-amber-300">背號 60 至 100</span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-2 gap-2">
            {currentTask.tiles.map((tile, idx) => {
              const isSelected = selectedTileKey === tile.key;
              const isSolvedCorrect = stepSolved && tile.isCorrect;
              const isWrongPicked = !stepSolved && isSelected && hasMistakeOnSelection;

              return (
                <button
                  key={tile.key}
                  id={`btn-g4s2-eng-u2-s1-tile-${idx}`}
                  data-testid={`g4s2-eng-u2-s1-tile-${idx}`}
                  data-tile-key={tile.key}
                  data-jersey={tile.jerseyNumber}
                  type="button"
                  disabled={stepSolved}
                  aria-pressed={isSelected}
                  aria-label={`視訊格 ${CHOICE_LETTERS[idx]}，背號 ${tile.jerseyNumber} 號隊員`}
                  onClick={() => handleSelectTile(tile.key)}
                  className={`touch-target min-w-[48px] min-h-[48px] relative rounded-xl border-2 overflow-hidden flex flex-col justify-between p-1 transition-all cursor-pointer disabled:cursor-default ${
                    isSolvedCorrect
                      ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-300'
                      : isWrongPicked
                        ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-300'
                        : isSelected
                          ? 'bg-sky-50 border-sky-400 ring-2 ring-sky-300'
                          : 'bg-slate-800 border-slate-600 hover:border-sky-400'
                  }`}
                >
                  <div className="w-full flex items-center justify-between px-1.5 py-0.5">
                    <span
                      className={`text-xs font-black px-2 py-0.5 rounded-md ${
                        isSolvedCorrect
                          ? 'bg-emerald-600 text-white'
                          : isWrongPicked
                            ? 'bg-amber-500 text-slate-950'
                            : isSelected
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-700 text-sky-100'
                      }`}
                    >
                      畫面 {CHOICE_LETTERS[idx]}
                    </span>
                    <span
                      className={`text-xs font-black tabular-nums-mono ${
                        isSelected || isSolvedCorrect ? 'text-slate-900' : 'text-amber-300'
                      }`}
                    >
                      #{tile.jerseyNumber}
                    </span>
                  </div>

                  <div className="w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden rounded-lg">
                    <ActionSceneSvg
                      character={tile.character}
                      action={tile.action}
                      jerseyNumber={tile.jerseyNumber}
                      className="w-full h-full max-h-[145px] xl:max-h-[185px]"
                    />
                  </div>

                  {isSolvedCorrect && (
                    <div className="w-full bg-emerald-600 text-white text-xs xl:text-sm font-black px-2 py-0.5 rounded-md text-center">
                      {tile.action}（{ACTION_ZH_LABELS[tile.action]}）
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 右欄 5 格：手動語音指令台與作答解鎖卡 */}
        <section className="lg:col-span-5 bg-white rounded-2xl border-2 border-slate-200 p-3.5 xl:p-4 flex flex-col justify-between gap-3 min-h-0 overflow-hidden shadow-xs">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black px-2.5 py-1 rounded-full bg-sky-100 text-sky-950 border border-sky-300">
                {currentTask.badgeLabel}
              </span>
              <span className="text-xs font-extrabold text-slate-500">聽音選圖・零破梗</span>
            </div>

            <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3.5 space-y-3">
              <p className="text-sm xl:text-base font-black text-slate-900 leading-snug">
                第一步｜按下小喇叭聽英文指令（可隨時切換右上角 🐢 慢速）
              </p>

              <div className="flex items-center justify-center">
                <English4bAudioButton
                  id="btn-g4s2-eng-u2-s1-audio"
                  testId="g4s2-eng-u2-s1-audio"
                  text={currentTask.audioText}
                  variant="pill"
                  label="聽球社視訊指令"
                  ariaLabel="聽球社視訊指令"
                  tone="indigo"
                  className="w-full justify-center py-3 text-base"
                />
              </div>
            </div>
          </div>

          {/* 謎題解密面板（作答前顯示神秘波形，答對才公布英文原句與中文！） */}
          <div
            data-testid="g4s2-eng-u2-s1-reveal-box"
            className={`rounded-2xl border-2 p-3.5 flex-1 flex flex-col justify-center gap-1.5 ${
              stepSolved
                ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                : 'bg-slate-50 border-dashed border-slate-300 text-slate-700'
            }`}
          >
            {stepSolved ? (
              <>
                <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700">
                  <Sparkles className="w-4 h-4" />
                  視訊原句揭曉！
                </span>
                <p className="text-xl xl:text-2xl font-black text-emerald-950 leading-snug">
                  {currentTask.audioText}
                </p>
                <p className="text-sm xl:text-base font-bold text-emerald-800">
                  {currentTask.zhMeaning}
                </p>
              </>
            ) : (
              <>
                <p className="text-sm xl:text-base font-black text-slate-800">
                  第二步｜點選左側符合指令的隊員視訊格
                </p>
                <p className="text-xs xl:text-sm font-bold text-slate-500 leading-relaxed">
                  提示：注意聽主詞（He&apos;s、She&apos;s、They&apos;re）、球衣背號（sixty、seventy、eighty、ninety、one hundred）以及動作線索，答對後會揭曉完整英文句！
                </p>
              </>
            )}
          </div>
        </section>
      </div>
    </StageLayout>
  );
};

/* ============================================================================
 * 3. 關卡 2【V-ing 變身坊】：積木拆解三大 V-ing 變化規則 ＋ be 動詞搭配
 * ========================================================================== */

export const English4bU2Stage2: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[1] ?? G4S2_ENGLISH_U2_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<English4bU2Stage2Question[]>(() =>
    generateEnglish4bU2Stage2Round({ rng })
  );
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
    return () => {
      stopEnglish4bAudio();
    };
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];

  const resetStep = () => {
    stopEnglish4bAudio();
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
    const res = evaluateStage2Choice(currentTask, selectedKey);
    if (res.passed) {
      setStepSolved(true);
      setHasMistakeOnSelection(false);
      setFeedback({ tone: 'success', text: res.feedbackText });
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (res.misconceptionTag) {
        markMistake(unit.id, stageMeta.id, res.misconceptionTag);
      }
      setHasMistakeOnSelection(true);
      setFeedback({ tone: 'hint', text: res.feedbackText });
    }
  };

  const handleNext = () => {
    stopEnglish4bAudio();
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStep();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    stopEnglish4bAudio();
    setTasks(generateEnglish4bU2Stage2Round({ rng }));
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetStep();
    markStageEnter(unit.id, stageMeta.id);
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      headerActions={<English4bSpeedControl variant="compact" tone="cyan" />}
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
            title="V-ing 變身工坊：拆解三大拼字變化與 be 動詞"
            onStart={() => setShowMission(false)}
          >
            <p>
              歡迎來到球社動詞變身工坊！每輪必考全部三種變身規則：直接加 -ing、去不發音 e 加 -ing、短母音加單子音重複字尾加 -ing。
            </p>
            <p>
              看清楚左側的主詞牌與原形積木，小心避開漏掉 be 動詞或拼字陷阱，選出最正確的句子！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={stageMeta.title}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="進行式魔術師的一句話祕訣"
            successTag="過關成功・解鎖進行式魔術師章！"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : undefined
      }
      bottomControls={
        <>
          <div className="text-sm lg:text-base font-bold text-slate-600 flex items-center gap-2 min-w-0">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-sky-100 border border-sky-300 text-sky-950 text-xs font-black shrink-0">
              原形：{currentTask.baseVerb}
            </span>
            <span className="truncate">
              {stepSolved
                ? currentTask.ruleExplainText
                : selectedKey
                  ? '選好變身句子了，按下「確認變身」檢驗！'
                  : '觀察左側原形字母積木與主詞牌，從右方 4 選 1！'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {stepSolved && (
              <English4bAudioButton
                id="btn-g4s2-eng-u2-s2-solved-audio"
                testId="g4s2-eng-u2-s2-solved-audio"
                text={currentTask.solvedAudioText}
                variant="pill"
                label="聽正確句子"
                ariaLabel="聽正確現在進行式句子"
                tone="emerald"
              />
            )}

            {!stepSolved ? (
              <button
                id="btn-g4s2-eng-u2-s2-submit"
                data-testid="g4s2-eng-u2-s2-submit"
                type="button"
                disabled={!selectedKey}
                onClick={handleSubmit}
                className={`touch-target pit-btn min-w-[48px] min-h-[48px] px-6 py-3 rounded-2xl font-black text-base xl:text-lg flex items-center gap-2 ${
                  selectedKey
                    ? 'bg-sky-700 hover:bg-sky-600 text-white shadow-[0_4px_0_#075985] cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-5 h-5" />
                <span>確認變身</span>
              </button>
            ) : (
              <button
                id="btn-g4s2-eng-u2-s2-next"
                data-testid="g4s2-eng-u2-s2-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn min-w-[48px] min-h-[48px] px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#065f46] cursor-pointer flex items-center gap-2"
              >
                <span>{stepIdx < tasks.length - 1 ? '下一個變身任務' : '完成關卡・領取徽章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="g4s2-eng-u2-stage-2-root"
        data-question-id={currentTask.id}
        data-spelling-rule={currentTask.rule}
        className="w-full h-full min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2.5 xl:gap-3 items-stretch"
      >
        {/* 左欄：V-ing 積木變身工作台 SVG ＋ 三大口訣備忘條（全部並列零破梗） */}
        <section className="lg:col-span-6 bg-white rounded-2xl border-2 border-slate-200 p-3 xl:p-4 flex flex-col justify-between gap-2 min-h-0 overflow-hidden shadow-xs">
          <div className="flex-1 min-h-0 flex items-center justify-center">
            <Stage2VingWorkbenchSvg
              subjectLabel={currentTask.subjectLabel}
              character={currentTask.character}
              jerseyNumber={currentTask.jerseyNumber}
              baseVerb={currentTask.baseVerb}
              transformedVerb={currentTask.transformedVerb}
              rule={currentTask.rule}
              stepSolved={stepSolved}
            />
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded-xl bg-sky-50 border border-sky-200 px-2 py-1.5">
              <div className="text-[11px] font-black text-sky-900">規則 1｜直接加</div>
              <div className="text-[11px] font-bold text-slate-600">直接接上 -ing</div>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-2 py-1.5">
              <div className="text-[11px] font-black text-amber-900">規則 2｜去不發音 e</div>
              <div className="text-[11px] font-bold text-slate-600">先收起 e 再加 -ing</div>
            </div>
            <div className="rounded-xl bg-teal-50 border border-teal-200 px-2 py-1.5">
              <div className="text-[11px] font-black text-teal-900">規則 3｜重複字尾</div>
              <div className="text-[11px] font-bold text-slate-600">短母＋單子雙寫加 -ing</div>
            </div>
          </div>
        </section>

        {/* 右欄：題幹與 4 選 1 句子卡 */}
        <section className="lg:col-span-6 bg-white rounded-2xl border-2 border-slate-200 p-3 xl:p-4 flex flex-col justify-between gap-2 min-h-0 overflow-hidden shadow-xs">
          <div className="rounded-2xl bg-sky-50/80 border-2 border-sky-200 px-3.5 py-2 flex items-center justify-between gap-2.5">
            <div className="min-w-0 space-y-0.5 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-sky-800">
                  主詞 {currentTask.subjectLabel} ＋ 原形 {currentTask.baseVerb}
                </span>
                <span className="text-xs font-extrabold text-slate-500">四選一拼字挑戰</span>
              </div>
              <p className="text-sm lg:text-base xl:text-lg font-black text-slate-950 leading-snug">
                {currentTask.prompt}
              </p>
            </div>
            <English4bAudioButton
              id="btn-g4s2-eng-u2-s2-base-audio"
              testId="g4s2-eng-u2-s2-base-audio"
              text={currentTask.baseVerb}
              variant="icon"
              ariaLabel="聽原形動詞發音"
              tone="indigo"
            />
          </div>

          <div className="flex-1 min-h-0 flex flex-col justify-center gap-2">
            {currentTask.options.map((opt, idx) => {
              const isSelected = selectedKey === opt.key;
              const isSolvedCorrect = stepSolved && opt.isCorrect;
              const isWrongPicked = !stepSolved && isSelected && hasMistakeOnSelection;

              return (
                <button
                  key={opt.key}
                  id={`btn-g4s2-eng-u2-s2-choice-${idx}`}
                  data-testid={`g4s2-eng-u2-s2-choice-${idx}`}
                  data-option-key={opt.key}
                  type="button"
                  disabled={stepSolved}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectOption(opt.key)}
                  className={`touch-target pit-btn w-full min-h-[54px] xl:min-h-[62px] rounded-2xl border-2 px-3.5 py-2 text-left flex items-center gap-3 cursor-pointer disabled:cursor-default transition-all ${
                    isSolvedCorrect
                      ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950 shadow-[0_3px_0_#059669]'
                      : isWrongPicked
                        ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950 shadow-[0_3px_0_#d97706]'
                        : isSelected
                          ? 'bg-sky-50 border-sky-700 ring-2 ring-sky-200 text-slate-950 shadow-[0_3px_0_#0369a1]'
                          : 'bg-slate-50 hover:bg-sky-50/45 border-slate-300 hover:border-sky-500 text-slate-900 shadow-[0_2px_0_#cbd5e1]'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 ${
                      isSolvedCorrect
                        ? 'bg-emerald-600 text-white'
                        : isWrongPicked
                          ? 'bg-amber-500 text-slate-950'
                          : isSelected
                            ? 'bg-sky-700 text-white'
                            : 'bg-slate-900 text-white'
                    }`}
                  >
                    {CHOICE_LETTERS[idx]}
                  </span>
                  <span className="text-base lg:text-lg xl:text-xl font-black tracking-wide text-slate-900">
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
};

/* ============================================================================
 * 4. 關卡 3【ng／nk 灌籃】：純聽辨 -ng 雲朵鼻音 vs -nk 清脆尾音
 * ========================================================================== */

export const English4bU2Stage3: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[2] ?? G4S2_ENGLISH_U2_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<English4bU2Stage3Question[]>(() =>
    generateEnglish4bU2Stage3Round({ rng })
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [selectedHoop, setSelectedHoop] = useState<PhonicsEndingKind | null>(null);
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
    return () => {
      stopEnglish4bAudio();
    };
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];

  const resetStep = () => {
    stopEnglish4bAudio();
    setSelectedHoop(null);
    setStepSolved(false);
    setHasMistakeOnSelection(false);
    setFeedback(null);
  };

  const handleSelectHoop = (hoop: PhonicsEndingKind) => {
    if (stepSolved) return;
    setSelectedHoop(hoop);
    setHasMistakeOnSelection(false);
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (stepSolved || !selectedHoop) return;
    const res = evaluateStage3Hoop(currentTask, selectedHoop);
    if (res.passed) {
      setStepSolved(true);
      setHasMistakeOnSelection(false);
      setFeedback({ tone: 'success', text: res.feedbackText });
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (res.misconceptionTag) {
        markMistake(unit.id, stageMeta.id, res.misconceptionTag);
      }
      setHasMistakeOnSelection(true);
      setFeedback({ tone: 'hint', text: res.feedbackText });
    }
  };

  const handleNext = () => {
    stopEnglish4bAudio();
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStep();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    stopEnglish4bAudio();
    setTasks(generateEnglish4bU2Stage3Round({ rng }));
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetStep();
    markStageEnter(unit.id, stageMeta.id);
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      headerActions={<English4bSpeedControl variant="compact" tone="cyan" />}
      compactPrompt={<span>點擊小喇叭聽英文單字尾音，判斷要灌進 -ng 還是 -nk 籃框！</span>}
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
            title="ng／nk 灌籃聽辨：聽清尾音神準進框"
            onStart={() => setShowMission(false)}
          >
            <p>
              木質球場上立著兩座籃框：左框是柔和圓潤的「-ng 雲朵鼻音」，右框是結尾多一聲清脆輕音 k 的「-nk 尾音」。
            </p>
            <p>
              手動點「聽英文單字尾音」仔細聽（可隨時切換右上角 🐢 慢速 0.65），把單字籃球投進正確籃框！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={stageMeta.title}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="鼻音灌籃王的一句話祕訣"
            successTag="過關成功・解鎖鼻音灌籃王章！"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : undefined
      }
      bottomControls={
        <>
          <div className="text-sm lg:text-base font-bold text-slate-600 flex items-center gap-2 min-w-0">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-950 text-xs font-black shrink-0">
              Phonics 聽辨
            </span>
            <span className="truncate">
              {stepSolved
                ? `神準灌籃！答案是 ${currentTask.word}（${currentTask.zhMeaning}）！`
                : selectedHoop
                  ? `已瞄準 -${selectedHoop} 籃框，按下「起跳灌籃！」送出！`
                  : '先按小喇叭聽單字尾音，再點選左框或右框瞄準投籃！'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!stepSolved ? (
              <button
                id="btn-g4s2-eng-u2-s3-submit"
                data-testid="g4s2-eng-u2-s3-submit"
                type="button"
                disabled={!selectedHoop}
                onClick={handleSubmit}
                className={`touch-target pit-btn min-w-[48px] min-h-[48px] px-6 py-3 rounded-2xl font-black text-base xl:text-lg flex items-center gap-2 ${
                  selectedHoop
                    ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-[0_4px_0_#92400e] cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-5 h-5" />
                <span>起跳灌籃！</span>
              </button>
            ) : (
              <button
                id="btn-g4s2-eng-u2-s3-next"
                data-testid="g4s2-eng-u2-s3-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn min-w-[48px] min-h-[48px] px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#065f46] cursor-pointer flex items-center gap-2"
              >
                <span>{stepIdx < tasks.length - 1 ? '下一顆聽辨單字球' : '完成關卡・領取徽章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="g4s2-eng-u2-stage-3-root"
        data-question-id={currentTask.id}
        className="w-full h-full min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2.5 xl:gap-3 items-stretch"
      >
        {/* 左欄 7 格：雙籃框球場 SVG */}
        <section className="lg:col-span-7 bg-white rounded-2xl border-2 border-slate-200 p-3 xl:p-4 flex flex-col justify-between gap-2 min-h-0 overflow-hidden shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black bg-sky-100 text-sky-900 px-2.5 py-0.5 rounded-full border border-sky-300">
              雙籃框語音球場
            </span>
            <span className="text-xs font-bold text-slate-500">
              可切換頂部 🐢 慢速（0.65）聽清字尾輕音 k
            </span>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center">
            <Stage3PhonicsCourtSvg
              selectedHoop={selectedHoop}
              correctEnding={currentTask.ending}
              stepSolved={stepSolved}
              hasWrongAttempt={hasMistakeOnSelection}
              ngCueExample={currentTask.ngCueExample}
              nkCueExample={currentTask.nkCueExample}
              revealedWord={stepSolved ? currentTask.word : undefined}
              revealedZh={stepSolved ? currentTask.zhMeaning : undefined}
            />
          </div>
        </section>

        {/* 右欄 5 格：手動語音播放器 ＋ 雙籃框投籃選擇鍵 */}
        <section className="lg:col-span-5 bg-white rounded-2xl border-2 border-slate-200 p-3.5 xl:p-4 flex flex-col justify-between gap-2.5 min-h-0 overflow-hidden shadow-xs">
          <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-sky-900">第一步｜手動聽單字尾音</span>
              <span className="text-xs font-bold text-slate-500">作答前隱藏拼字</span>
            </div>

            <English4bAudioButton
              id="btn-g4s2-eng-u2-s3-audio"
              testId="g4s2-eng-u2-s3-audio"
              text={currentTask.word}
              variant="pill"
              label="聽英文單字尾音"
              ariaLabel="聽英文單字尾音"
              tone="indigo"
              className="w-full justify-center py-3 text-base"
            />
          </div>

          {/* 雙籃框選擇鍵（零巢狀按鈕） */}
          <div className="flex-1 min-h-0 flex flex-col justify-center gap-2.5">
            <button
              id="btn-g4s2-eng-u2-s3-hoop-ng"
              data-testid="g4s2-eng-u2-s3-hoop-ng"
              data-ending="ng"
              type="button"
              disabled={stepSolved}
              aria-pressed={selectedHoop === 'ng'}
              onClick={() => handleSelectHoop('ng')}
              className={`touch-target pit-btn w-full min-h-[66px] xl:min-h-[76px] rounded-2xl border-2 px-4 py-2.5 text-left flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default transition-all ${
                stepSolved && currentTask.ending === 'ng'
                  ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950 shadow-[0_3px_0_#059669]'
                  : !stepSolved && selectedHoop === 'ng' && hasMistakeOnSelection
                    ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950 shadow-[0_3px_0_#d97706]'
                    : selectedHoop === 'ng'
                      ? 'bg-sky-50 border-sky-700 ring-2 ring-sky-200 text-slate-950 shadow-[0_3px_0_#0369a1]'
                      : 'bg-slate-50 hover:bg-sky-50/55 border-slate-300 hover:border-sky-500 text-slate-900 shadow-[0_2px_0_#cbd5e1]'
              }`}
            >
              <div>
                <div className="text-lg xl:text-xl font-black text-sky-900">
                  投進 -ng 雲朵鼻音籃框
                </div>
                <div className="text-xs xl:text-sm font-bold text-slate-600">
                  尾音圓潤柔和不帶 k（參考：{currentTask.ngCueExample}）
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-sky-700 text-white font-black text-base shrink-0">
                -ng
              </span>
            </button>

            <button
              id="btn-g4s2-eng-u2-s3-hoop-nk"
              data-testid="g4s2-eng-u2-s3-hoop-nk"
              data-ending="nk"
              type="button"
              disabled={stepSolved}
              aria-pressed={selectedHoop === 'nk'}
              onClick={() => handleSelectHoop('nk')}
              className={`touch-target pit-btn w-full min-h-[66px] xl:min-h-[76px] rounded-2xl border-2 px-4 py-2.5 text-left flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default transition-all ${
                stepSolved && currentTask.ending === 'nk'
                  ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950 shadow-[0_3px_0_#059669]'
                  : !stepSolved && selectedHoop === 'nk' && hasMistakeOnSelection
                    ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950 shadow-[0_3px_0_#d97706]'
                    : selectedHoop === 'nk'
                      ? 'bg-amber-50 border-amber-600 ring-2 ring-amber-200 text-slate-950 shadow-[0_3px_0_#b45309]'
                      : 'bg-slate-50 hover:bg-amber-50/55 border-slate-300 hover:border-amber-500 text-slate-900 shadow-[0_2px_0_#cbd5e1]'
              }`}
            >
              <div>
                <div className="text-lg xl:text-xl font-black text-amber-900">
                  投進 -nk 清脆尾音籃框
                </div>
                <div className="text-xs xl:text-sm font-bold text-slate-600">
                  最後多一聲清脆輕音 k（參考：{currentTask.nkCueExample}）
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-amber-600 text-white font-black text-base shrink-0">
                -nk
              </span>
            </button>
          </div>

          {/* 解鎖揭曉區（作答前不顯示目標字與翻譯） */}
          {stepSolved && (
            <div
              data-testid="g4s2-eng-u2-s3-revealed-word"
              className="rounded-2xl bg-emerald-50 border-2 border-emerald-400 px-3.5 py-2 flex items-center justify-between"
            >
              <div className="text-xl xl:text-2xl font-black text-slate-900">
                <span>{currentTask.stem}</span>
                <span className="text-emerald-700 underline decoration-2">{currentTask.ending}</span>
              </div>
              <span className="text-sm xl:text-base font-black text-emerald-900">
                {currentTask.zhMeaning}
              </span>
            </div>
          )}
        </section>
      </div>
    </StageLayout>
  );
};

/* ============================================================================
 * 5. 關卡 4【賽前視訊連線】：雙人視訊對話泡泡（What are you / What's he/she / What are they）
 * ========================================================================== */

export const English4bU2Stage4: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[3] ?? G4S2_ENGLISH_U2_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<English4bU2Stage4Question[]>(() =>
    generateEnglish4bU2Stage4Round({ rng })
  );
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
    return () => {
      stopEnglish4bAudio();
    };
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];

  const resetStep = () => {
    stopEnglish4bAudio();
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
    const res = evaluateStage4Choice(currentTask, selectedKey);
    if (res.passed) {
      setStepSolved(true);
      setHasMistakeOnSelection(false);
      setFeedback({ tone: 'success', text: res.feedbackText });
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (res.misconceptionTag) {
        markMistake(unit.id, stageMeta.id, res.misconceptionTag);
      }
      setHasMistakeOnSelection(true);
      setFeedback({ tone: 'hint', text: res.feedbackText });
    }
  };

  const handleNext = () => {
    stopEnglish4bAudio();
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStep();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    stopEnglish4bAudio();
    setTasks(generateEnglish4bU2Stage4Round({ rng }));
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetStep();
    markStageEnter(unit.id, stageMeta.id);
  };

  const avatarKind =
    currentTask.subjectPerspective === 'self'
      ? 'boy'
      : currentTask.subjectPerspective;

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      headerActions={<English4bSpeedControl variant="compact" tone="cyan" />}
      compactPrompt={<span>{currentTask.scenarioNote}</span>}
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
            title="賽前視訊連線：主詞一致＋背號即時對話"
            onStart={() => setShowMission(false)}
          >
            <p>
              星狐隊長在賽前一一視訊點名！點擊隊長泡泡旁的小喇叭聽提問，再對照視訊畫面與球衣背號（60 至 100）。
            </p>
            <p>
              記住黃金口訣：問 you 答 I&apos;m、問 he 答 He&apos;s、問 she 答 She&apos;s、問 they 答 They&apos;re！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={stageMeta.title}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="球社連線隊長的一句話祕訣"
            successTag="過關成功・解鎖球社連線隊長章！"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : undefined
      }
      bottomControls={
        <>
          <div className="text-sm lg:text-base font-bold text-slate-600 flex items-center gap-2 min-w-0">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-teal-100 border border-teal-300 text-teal-950 text-xs font-black shrink-0">
              {currentTask.badgeLabel}
            </span>
            <span className="truncate">
              {stepSolved
                ? currentTask.dialogueZhSummary
                : selectedKey
                  ? '選好對話回應了，按「送出回應」連線隊長！'
                  : '聽懂隊長問句並觀察畫面背號與動作，再點選正確答句！'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!stepSolved ? (
              <button
                id="btn-g4s2-eng-u2-s4-submit"
                data-testid="g4s2-eng-u2-s4-submit"
                type="button"
                disabled={!selectedKey}
                onClick={handleSubmit}
                className={`touch-target pit-btn min-w-[48px] min-h-[48px] px-6 py-3 rounded-2xl font-black text-base xl:text-lg flex items-center gap-2 ${
                  selectedKey
                    ? 'bg-teal-700 hover:bg-teal-600 text-white shadow-[0_4px_0_#115e59] cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-5 h-5" />
                <span>送出回應</span>
              </button>
            ) : (
              <button
                id="btn-g4s2-eng-u2-s4-next"
                data-testid="g4s2-eng-u2-s4-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn min-w-[48px] min-h-[48px] px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#065f46] cursor-pointer flex items-center gap-2"
              >
                <span>{stepIdx < tasks.length - 1 ? '接起下一通視訊' : '完成關卡・領取徽章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="g4s2-eng-u2-stage-4-root"
        data-question-id={currentTask.id}
        className="w-full h-full min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2.5 xl:gap-3 items-stretch"
      >
        {/* 左欄 6 格：雙人視訊對話介面（隊長提問泡泡 ＋ 鏡頭畫面 ＋ 回應泡泡） */}
        <section className="lg:col-span-6 bg-slate-900 rounded-2xl border-2 border-teal-500/80 p-3 xl:p-3.5 flex flex-col justify-between gap-2 min-h-0 overflow-hidden shadow-sm">
          {/* 上方：星狐隊長提問泡泡 ＋ 獨立 sibling 小喇叭 */}
          <div className="rounded-2xl bg-sky-950/90 border border-sky-400/70 px-3 py-2 flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-black text-amber-300">
                <MessageCircle className="w-3.5 h-3.5" />
                <span>星狐隊長視訊提問</span>
              </div>
              <p className="text-lg lg:text-xl xl:text-2xl font-black text-white leading-tight">
                {currentTask.questionEn}
              </p>
            </div>
            <English4bAudioButton
              id="btn-g4s2-eng-u2-s4-question-audio"
              testId="g4s2-eng-u2-s4-question-audio"
              text={currentTask.questionEn}
              variant="icon"
              ariaLabel="聽隊長英文提問"
              tone="amber"
            />
          </div>

          {/* 中央：視訊鏡頭畫面（隊員動作與背號，零動作文字防破梗） */}
          <div className="flex-1 min-h-0 rounded-2xl border-2 border-slate-700 bg-sky-50 overflow-hidden flex items-center justify-center">
            <ActionSceneSvg
              character={avatarKind}
              action={currentTask.action}
              jerseyNumber={currentTask.jerseyNumber}
              selfBadge={currentTask.subjectPerspective === 'self'}
              className="w-full h-full max-h-[175px] xl:max-h-[225px]"
            />
          </div>

          {/* 下方：回應泡泡（答對後才顯示完整答句與獨立小喇叭） */}
          <div
            className={`rounded-2xl border px-3 py-2 flex items-center justify-between gap-2 ${
              stepSolved
                ? 'bg-emerald-900/90 border-emerald-400 text-emerald-50'
                : 'bg-slate-800 border-slate-600 text-slate-300'
            }`}
          >
            <div className="min-w-0">
              <div className="text-[11px] font-black text-teal-300">
                {stepSolved ? '連線回應成功！' : '你的英文視訊回應'}
              </div>
              <p className="text-sm lg:text-base xl:text-lg font-black truncate">
                {stepSolved ? currentTask.correctReplyEn : '請從右方點選正確的英文回應句...'}
              </p>
            </div>
            {stepSolved && (
              <English4bAudioButton
                id="btn-g4s2-eng-u2-s4-solved-audio"
                testId="g4s2-eng-u2-s4-solved-audio"
                text={currentTask.correctReplyEn}
                variant="icon"
                ariaLabel="聽正確英文回應"
                tone="emerald"
              />
            )}
          </div>
        </section>

        {/* 右欄 6 格：情境提示與 4 選 1 對話回應卡 */}
        <section className="lg:col-span-6 bg-white rounded-2xl border-2 border-slate-200 p-3 xl:p-4 flex flex-col justify-between gap-2 min-h-0 overflow-hidden shadow-xs">
          <div className="rounded-2xl bg-teal-50/80 border-2 border-teal-200 px-3.5 py-2 space-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-teal-900">{currentTask.badgeLabel}</span>
              <span className="text-xs font-extrabold text-slate-500">
                背號 #{currentTask.jerseyNumber}
              </span>
            </div>
            <p className="text-sm lg:text-base font-black text-slate-900 leading-snug">
              {currentTask.scenarioNote}
            </p>
          </div>

          <div className="flex-1 min-h-0 flex flex-col justify-center gap-2">
            {currentTask.options.map((opt, idx) => {
              const isSelected = selectedKey === opt.key;
              const isSolvedCorrect = stepSolved && opt.isCorrect;
              const isWrongPicked = !stepSolved && isSelected && hasMistakeOnSelection;

              return (
                <button
                  key={opt.key}
                  id={`btn-g4s2-eng-u2-s4-choice-${idx}`}
                  data-testid={`g4s2-eng-u2-s4-choice-${idx}`}
                  data-option-key={opt.key}
                  type="button"
                  disabled={stepSolved}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectOption(opt.key)}
                  className={`touch-target pit-btn w-full min-h-[54px] xl:min-h-[64px] rounded-2xl border-2 px-3.5 py-2 text-left flex items-center gap-3 cursor-pointer disabled:cursor-default transition-all ${
                    isSolvedCorrect
                      ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950 shadow-[0_3px_0_#059669]'
                      : isWrongPicked
                        ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950 shadow-[0_3px_0_#d97706]'
                        : isSelected
                          ? 'bg-teal-50 border-teal-700 ring-2 ring-teal-200 text-slate-950 shadow-[0_3px_0_#0f766e]'
                          : 'bg-slate-50 hover:bg-teal-50/45 border-slate-300 hover:border-teal-500 text-slate-900 shadow-[0_2px_0_#cbd5e1]'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 ${
                      isSolvedCorrect
                        ? 'bg-emerald-600 text-white'
                        : isWrongPicked
                          ? 'bg-amber-500 text-slate-950'
                          : isSelected
                            ? 'bg-teal-700 text-white'
                            : 'bg-slate-900 text-white'
                    }`}
                  >
                    {CHOICE_LETTERS[idx]}
                  </span>
                  <span className="text-sm lg:text-base xl:text-lg font-black text-slate-900 leading-snug">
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
};

/* ============================================================================
 * 6. 關卡 5【球社總動員破案】：2 題因果骨牌 ＋ 1 題雙見證矛盾法庭（共 3 題）
 * ========================================================================== */

export const English4bU2Stage5: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = unit.stages[4] ?? G4S2_ENGLISH_U2_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<English4bU2Stage5Task[]>(() =>
    generateEnglish4bU2Stage5Round({ rng })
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
    return () => {
      stopEnglish4bAudio();
    };
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];

  const resetStepState = () => {
    stopEnglish4bAudio();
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
        markMistake(unit.id, stageMeta.id, 'eng4b_u2_domino_causal_order');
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
      markMistake(unit.id, stageMeta.id, 'eng4b_u2_court_contradiction');
    }
    setFeedback(fb.text);
    setFeedbackTone(fb.tone);
  };

  const handleResetCurrent = () => {
    if (solved) return;
    stopEnglish4bAudio();
    if (currentTask.kind === 'causal_domino') {
      thinking.resetDomino();
    } else {
      thinking.resetCcSelection();
    }
    setFeedback('已清空本題選擇，可以重新推敲一次！');
    setFeedbackTone('info');
  };

  const handleNext = () => {
    stopEnglish4bAudio();
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStepState();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    stopEnglish4bAudio();
    setTasks(generateEnglish4bU2Stage5Round({ rng }));
    setStepIdx(0);
    resetStepState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const stepLabels = tasks.map((task, idx) =>
    task.kind === 'causal_domino' ? `${idx + 1}. 推理骨牌` : `${idx + 1}. 矛盾法庭`
  );

  const compactPrompt =
    currentTask.kind === 'causal_domino'
      ? `排排看「${currentTask.chainTitle}」的 4 步先後順序，再按「推倒骨牌驗證！」`
      : `案件「${currentTask.caseTitle}」：找出互相矛盾的 2 張線索卡，並選出白話理由！`;

  const submitLabel = currentTask.kind === 'causal_domino' ? '推倒骨牌驗證！' : '送出矛盾判決';
  const dominoAudioText =
    currentTask.kind === 'causal_domino'
      ? STAGE5_DOMINO_SOLVED_AUDIO[currentTask.templateId]
      : undefined;
  const courtAudioText =
    currentTask.kind === 'contradiction_court'
      ? STAGE5_COURT_SOLVED_AUDIO[currentTask.templateId]
      : undefined;

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      headerActions={<English4bSpeedControl variant="compact" tone="cyan" />}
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
                壓軸總動員破案！本關包含 <strong className="text-sky-700">2 題球社推理骨牌</strong> 與{' '}
                <strong className="text-amber-700">1 題球社矛盾法庭</strong>，共 3 道跨單元任務。
              </p>
              <p className="text-sm text-slate-600">
                結合居家空間、V-ing 拼字規則、背號 60 至 100 與 -ng、-nk 尾音線索，破案後還能點小喇叭聆聽正確英文回報！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="熱血球社總隊長的一句話祕訣"
              successTag="過關成功・解鎖熱血球社總徽章！"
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
                    ? 'bg-sky-700 text-white border-sky-700'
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
            {solved && dominoAudioText && (
              <English4bAudioButton
                id="btn-g4s2-eng-u2-s5-domino-audio"
                testId="g4s2-eng-u2-s5-domino-audio"
                text={dominoAudioText}
                variant="pill"
                label="聽完整英文回報"
                ariaLabel="聽完整英文回報句"
                tone="emerald"
              />
            )}

            {!solved && (
              <button
                id="btn-g4s2-eng-u2-s5-reset"
                data-testid="g4s2-eng-u2-s5-reset"
                type="button"
                onClick={handleResetCurrent}
                className="touch-target min-w-[48px] min-h-[48px] px-4 py-3 rounded-2xl bg-white hover:bg-slate-100 text-slate-700 border-2 border-slate-300 text-sm xl:text-base font-black flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重設本題</span>
              </button>
            )}

            {!solved ? (
              <button
                id="btn-g4s2-eng-u2-s5-submit"
                data-testid="g4s2-eng-u2-s5-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn min-w-[48px] min-h-[48px] px-6 py-3 rounded-2xl bg-sky-700 hover:bg-sky-600 text-white text-base xl:text-lg font-black shadow-[0_4px_0_#075985] flex items-center gap-2 cursor-pointer"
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
                id="btn-g4s2-eng-u2-s5-next"
                data-testid="g4s2-eng-u2-s5-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn min-w-[48px] min-h-[48px] px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx === tasks.length - 1 ? '領取熱血球社總徽章' : '前往下一破案任務'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="g4s2-eng-u2-stage-5-root"
        data-step-idx={stepIdx}
        data-task-kind={currentTask.kind}
        className="w-full max-w-6xl h-full flex flex-col justify-center"
      >
        {currentTask.kind === 'causal_domino' ? (
          <CausalDominoGame
            question={currentTask}
            accentTheme="cyan"
            idPrefix="g4s2-eng-u2"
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
            accentTheme="cyan"
            idPrefix="g4s2-eng-u2"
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
            renderSolvedAction={
              courtAudioText
                ? () => (
                    <English4bAudioButton
                      id="btn-g4s2-eng-u2-s5-solved-audio"
                      testId="g4s2-eng-u2-s5-solved-audio"
                      text={courtAudioText}
                      variant="pill"
                      label="聽正確英文"
                      ariaLabel="聽正確英文示範句"
                      tone="emerald"
                    />
                  )
                : undefined
            }
          />
        )}
      </div>
    </StageLayout>
  );
};

export const ENGLISH_4B_U2_STAGE_COMPONENTS: Record<string, React.ComponentType<StageProps>> = {
  'stage-1': English4bU2Stage1,
  'stage-2': English4bU2Stage2,
  'stage-3': English4bU2Stage3,
  'stage-4': English4bU2Stage4,
  'stage-5': English4bU2Stage5,
};
