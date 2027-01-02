import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  GitBranch,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  Undo2,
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
  CORE_ROOMS,
  CORE_ROOM_MAP,
  evaluateEnglish4bU1Choice,
  evaluateEnglish4bU1Stage1Pick,
  evaluateEnglish4bU1Stage4Sentence,
  G4S2_ENGLISH_U1_STAGES,
  generateEnglish4bU1Stage1Round,
  generateEnglish4bU1Stage2Round,
  generateEnglish4bU1Stage3Round,
  generateEnglish4bU1Stage4Round,
  generateEnglish4bU1Stage5Round,
  type CoreRoomId,
  type English4bU1Stage1Question,
  type English4bU1Stage2Question,
  type English4bU1Stage3Question,
  type English4bU1Stage4Question,
  type English4bU1Stage5Round,
} from './english4bU1Engine';
import {
  CharacterRoomRadarSvg,
  ClueStripVisualSvg,
  DetectiveHouseSvg,
  English4bU1Badges,
  ThSoundWaveSvg,
} from './English4bU1Visuals';

/* ============================================================================
 * 1. 單元選關大廳：English4bU1Hub（單屏鎖高，5 關卡 ＋ 語速切換 ＋ 5 枚原創徽章櫃）
 * ========================================================================== */

export interface English4bU1HubProps {
  unit: UnitManifest;
  onSelectStage: (stageId: string) => void;
}

export const English4bU1Hub: React.FC<English4bU1HubProps> = ({ unit, onSelectStage }) => {
  const { getStage } = useProgress();
  const heroArt = ENGLISH_G4S2_STORYBOOK_META.g4s2U1RoomsDetectiveHouse;

  const unlockedMap: Record<string, boolean> = {};
  for (const stage of unit.stages) {
    unlockedMap[stage.id] = getStage(unit.id, stage.id).badgeUnlocked;
  }

  return (
    <div
      data-testid="g4s2-eng-u1-hub-root"
      className="w-full max-w-[1440px] mx-auto flex flex-col justify-between gap-2.5 h-full"
    >
      {/* 靛藍小小偵探屋橫幅 */}
      <section className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-900 text-white rounded-3xl px-5 xl:px-6 py-3 border-2 border-indigo-400/90 flex items-center justify-between gap-4 shadow-xs">
        <div className="min-w-0 space-y-0.5 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-black bg-indigo-400 text-slate-950 px-2.5 py-0.5 rounded-md">
              {unit.gradeLabel}・Wonder World 4・{unit.unitCode}《{unit.title}》
            </span>
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span>手動英文小喇叭（不自動播放・中文自主閱讀）</span>
            </span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight text-indigo-50">
            {unit.themeTitle}
          </h2>
          <p className="text-sm xl:text-base text-indigo-100/95 font-medium leading-snug max-w-3xl">
            {unit.description}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <English4bSpeedControl variant="segmented" tone="indigo" />
          <div className="hidden md:flex items-center shrink-0">
            <BaseStorybookFrame
              testId="g4s2-eng-u1-hub-hero-art"
              dataAssetKey={heroArt.key}
              src={heroArt.src}
              alt={heroArt.alt}
              objectPositionClass={heroArt.objectPositionClass}
              className="w-[144px] xl:w-[176px] aspect-video rounded-2xl border-2 border-amber-300/90 shadow-[0_0_20px_rgba(129,140,248,0.34)]"
            />
          </div>
        </div>
      </section>

      {/* 五大互動關卡（前 4 關 2×2 ＋ 第 5 關滿版綜合破案室） */}
      <section aria-label="居家空間五大關卡" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {unit.stages.map((stage) => {
          const rec = getStage(unit.id, stage.id);
          const isDone = rec.status === 'completed';
          const isDoing = rec.status === 'in_progress';
          const isBossChallenge = stage.stageNumber === 5;

          return (
            <button
              key={stage.id}
              id={`btn-g4s2-eng-u1-enter-${stage.id}`}
              data-testid={`g4s2-eng-u1-enter-${stage.id}`}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`touch-target min-w-[48px] min-h-[48px] pit-btn text-left rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 cursor-pointer group ${
                isBossChallenge
                  ? 'md:col-span-2 bg-gradient-to-r from-indigo-50 via-violet-50 to-amber-50 hover:from-indigo-100 hover:to-amber-100 border-indigo-500 hover:border-indigo-800 shadow-[0_4px_0_#4338ca]'
                  : 'bg-white hover:bg-indigo-50/70 border-indigo-200 hover:border-indigo-700 shadow-[0_4px_0_#cbd5e1]'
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
                    <span className="text-xs font-extrabold text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded-full">
                      探案中
                    </span>
                  )}
                </div>

                <h3 className="text-lg lg:text-xl xl:text-2xl font-black text-slate-900 group-hover:text-indigo-900 transition-colors">
                  {stage.title}
                </h3>
                <p className="text-sm xl:text-base font-bold text-slate-600 leading-snug">
                  {stage.subtitle}
                </p>
              </div>

              <div
                className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 transition-colors ${
                  isBossChallenge
                    ? 'bg-indigo-600 group-hover:bg-slate-900'
                    : 'bg-slate-900 group-hover:bg-indigo-700'
                }`}
              >
                <ChevronRight className="w-6 h-6" />
              </div>
            </button>
          );
        })}
      </section>

      {/* 5 枚原創 SVG 榮譽徽章櫃 */}
      <English4bU1Badges stages={unit.stages} unlockedMap={unlockedMap} />
    </div>
  );
};

/* ============================================================================
 * 2. 關卡 1【剖面屋尋蹤】：互動剖面偵探屋 ＋ 6 空間卡片同步高亮（聽音尋房＋物品尋房）
 * ========================================================================== */

const CLUE_MODE_ROOM_ORDER: readonly CoreRoomId[] = [
  'bathroom',
  'bedroom',
  'dining_room',
  'kitchen',
  'living_room',
  'yard',
];

export const English4bU1Stage1: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng,
}) => {
  const stageMeta = G4S2_ENGLISH_U1_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<English4bU1Stage1Question[]>(() =>
    generateEnglish4bU1Stage1Round({ rng })
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<CoreRoomId | null>(null);
  const [wrongRoomId, setWrongRoomId] = useState<CoreRoomId | null>(null);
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
    return () => {
      stopEnglish4bAudio();
    };
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];
  const displayRooms =
    currentTask.mode === 'listen'
      ? CORE_ROOMS
      : CLUE_MODE_ROOM_ORDER.map((id) => CORE_ROOM_MAP[id]);

  const resetStepState = () => {
    stopEnglish4bAudio();
    setSelectedRoomId(null);
    setWrongRoomId(null);
    setStepSolved(false);
    setFeedback(null);
  };

  const handlePickRoom = (roomId: CoreRoomId) => {
    if (stepSolved) return;
    setSelectedRoomId(roomId);
    if (wrongRoomId !== roomId) {
      setWrongRoomId(null);
    }
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (stepSolved || !selectedRoomId) return;
    const res = evaluateEnglish4bU1Stage1Pick(currentTask, selectedRoomId);
    if (res.passed) {
      setStepSolved(true);
      setWrongRoomId(null);
      setFeedback({ tone: 'success', text: res.feedbackText });
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      markMistake(unit.id, stageMeta.id, res.misconceptionTag);
      setWrongRoomId(selectedRoomId);
      setFeedback({ tone: 'hint', text: res.feedbackText });
    }
  };

  const handleNext = () => {
    stopEnglish4bAudio();
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStepState();
    } else {
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    stopEnglish4bAudio();
    const freshTasks = generateEnglish4bU1Stage1Round({ rng });
    setTasks(freshTasks);
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetStepState();
    markStageEnter(unit.id, stageMeta.id);
  };

  const targetMeta = CORE_ROOM_MAP[currentTask.targetRoomId];

  return (
    <StageLayout
      unit={unit}
      headerActions={<English4bSpeedControl variant="compact" tone="indigo" />}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={<span>{currentTask.promptZh}</span>}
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
              <p>
                歡迎走進星狐的剖面偵探屋！屋裡有 6 大居家空間：
                <strong className="text-indigo-700">
                  bedroom、bathroom、living room、dining room、kitchen、yard
                </strong>
                。
              </p>
              <p>
                每輪 4 題包含「聽音尋房」與「物品尋房」：點手動小喇叭聽英文，或觀察放大鏡標記的擺設，選出正確房間！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="星狐偵探的一句話祕訣"
              successTag="尋蹤成功・解鎖居家空間圖資！"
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
            <span className="inline-block px-2.5 py-1 rounded-lg bg-indigo-100 border border-indigo-300 text-indigo-900 text-xs font-black shrink-0">
              {currentTask.badgeLabel}
            </span>
            <span className="truncate">
              {stepSolved
                ? '放大鏡星光亮起！聽完完整例句後往下一題出發。'
                : selectedRoomId
                  ? '選好空間卡片了，按下「確認送出」驗證你的判斷！'
                  : '點小喇叭或看左側剖面偵探屋線索，再選出對應空間。'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!stepSolved ? (
              <button
                id="btn-g4s2-eng-u1-stage-1-submit"
                data-testid="g4s2-eng-u1-s1-submit"
                type="button"
                disabled={!selectedRoomId}
                onClick={handleSubmit}
                className={`touch-target min-w-[48px] min-h-[48px] pit-btn px-6 py-3 rounded-2xl font-black text-base xl:text-lg flex items-center gap-2 ${
                  selectedRoomId
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_4px_0_#312e81] cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-5 h-5" />
                <span>確認送出</span>
              </button>
            ) : (
              <button
                id="btn-g4s2-eng-u1-stage-1-next"
                data-testid="g4s2-eng-u1-s1-next"
                type="button"
                onClick={handleNext}
                className="touch-target min-w-[48px] min-h-[48px] pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#065f46] cursor-pointer flex items-center gap-2"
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
        data-testid="g4s2-eng-u1-stage-1-root"
        data-question-id={currentTask.id}
        data-mode={currentTask.mode}
        data-target-room={currentTask.targetRoomId}
        className="w-full max-w-6xl h-full grid grid-cols-1 lg:grid-cols-12 gap-3 items-center py-0.5"
      >
        {/* 左側互動剖面偵探屋 SVG */}
        <div className="lg:col-span-6 h-full max-h-[340px] xl:max-h-[410px] flex items-center">
          <DetectiveHouseSvg
            mode={currentTask.mode}
            targetRoomId={currentTask.targetRoomId}
            selectedRoomId={selectedRoomId}
            wrongRoomId={wrongRoomId}
            stepSolved={stepSolved}
          />
        </div>

        {/* 右側線索播音卡 ＋ 六大房間按鈕（零巢狀 button） */}
        <div className="lg:col-span-6 flex flex-col justify-center gap-2.5 min-w-0">
          <div className="bg-white rounded-2xl border-2 border-indigo-200 px-4 py-2.5 space-y-2 shadow-xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-indigo-900 bg-indigo-100 px-2.5 py-0.5 rounded-full">
                <Search className="w-3.5 h-3.5" />
                <span>星狐偵探線索・{currentTask.badgeLabel}</span>
              </span>

              <div className="flex items-center gap-2">
                <English4bAudioButton
                  testId="g4s2-eng-u1-s1-audio"
                  text={currentTask.audioTextEn}
                  variant="pill"
                  tone="indigo"
                  label={currentTask.mode === 'listen' ? '聽房間發音' : '聽情境提問'}
                  ariaLabel={currentTask.audioAriaLabel}
                />
                {stepSolved && (
                  <English4bAudioButton
                    testId="g4s2-eng-u1-s1-solved-audio"
                    text={currentTask.solvedSentenceEn}
                    variant="pill"
                    tone="emerald"
                    label="聽完整例句"
                    ariaLabel={`聽完整例句：${currentTask.solvedSentenceEn}`}
                  />
                )}
              </div>
            </div>

            <p className="text-sm lg:text-base font-extrabold text-slate-900 leading-snug">
              {currentTask.clueZh}
            </p>

            {stepSolved && (
              <div
                data-testid="g4s2-eng-u1-s1-reveal"
                className="rounded-xl bg-emerald-50 border border-emerald-300 px-3 py-1.5 flex items-center justify-between gap-2"
              >
                <span className="text-sm font-black text-emerald-950">
                  ★ {targetMeta.en}（{targetMeta.zh}）
                </span>
                <span className="text-xs xl:text-sm font-extrabold text-emerald-800 font-mono">
                  {currentTask.solvedSentenceEn}
                </span>
              </div>
            )}
          </div>

          <div
            role="group"
            aria-label="六大居家空間按鈕"
            className="grid grid-cols-2 gap-2"
          >
            {displayRooms.map((room) => {
              const isSelected = selectedRoomId === room.id;
              const isWrongMarked = !stepSolved && wrongRoomId === room.id;
              const isCorrectRoom = room.id === currentTask.targetRoomId;
              const isSolvedCorrect = stepSolved && isCorrectRoom;

              const primaryText =
                stepSolved
                  ? room.en
                  : currentTask.mode === 'listen'
                    ? room.zh
                    : room.en;

              const secondaryText =
                stepSolved
                  ? room.zh
                  : currentTask.mode === 'listen'
                    ? room.floorLabel
                    : '點擊選擇英文房名';

              return (
                <button
                  key={room.id}
                  id={`btn-g4s2-eng-u1-s1-room-${room.id}`}
                  data-testid={`g4s2-eng-u1-s1-room-${room.id}`}
                  data-room-id={room.id}
                  data-correct={isCorrectRoom ? 'true' : 'false'}
                  data-wrong-marked={isWrongMarked ? 'true' : 'false'}
                  type="button"
                  disabled={stepSolved}
                  aria-pressed={isSelected}
                  onClick={() => handlePickRoom(room.id)}
                  className={`touch-target min-w-[48px] min-h-[56px] xl:min-h-[64px] pit-btn rounded-2xl border-2 px-3.5 py-2 text-left flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default transition-all ${
                    isSolvedCorrect
                      ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-200 text-emerald-950 shadow-[0_3px_0_#059669]'
                      : isWrongMarked
                        ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950 shadow-[0_3px_0_#d97706]'
                        : isSelected
                          ? 'bg-indigo-50 border-indigo-700 ring-2 ring-indigo-200 text-slate-950 shadow-[0_3px_0_#4338ca]'
                          : 'bg-white hover:bg-indigo-50/50 border-slate-300 hover:border-indigo-500 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-base lg:text-lg font-black leading-tight text-slate-950">
                      {primaryText}
                    </div>
                    <div className="text-xs font-bold text-slate-500 leading-tight mt-0.5">
                      {secondaryText}
                    </div>
                  </div>

                  {isWrongMarked && (
                    <span className="text-[11px] font-black bg-amber-200 text-amber-950 px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">
                      再想想
                    </span>
                  )}
                  {isSolvedCorrect && (
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">
                      <Sparkles className="w-3 h-3" />
                      鎖定
                    </span>
                  )}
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
 * 3. 關卡 2【問答定位儀】：角色頭像＋房間雷達 ＋ 四選一完整回報句（零作答前 sublabel 破梗）
 * ========================================================================== */

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const English4bU1Stage2: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng,
}) => {
  const stageMeta = G4S2_ENGLISH_U1_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<English4bU1Stage2Question[]>(() =>
    generateEnglish4bU1Stage2Round({ rng })
  );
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
    return () => {
      stopEnglish4bAudio();
    };
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];
  const correctOption = currentTask.options.find((o) => o.isCorrect);

  const resetStepState = () => {
    stopEnglish4bAudio();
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
    const res = evaluateEnglish4bU1Choice(
      currentTask.options,
      selectedOptionId,
      currentTask.successFeedback,
      'eng4b_u1_pronoun_agreement'
    );
    if (res.passed) {
      setStepSolved(true);
      setWrongOptionId(null);
      setFeedback({ tone: 'success', text: res.feedbackText });
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      markMistake(unit.id, stageMeta.id, res.misconceptionTag);
      setWrongOptionId(selectedOptionId);
      setFeedback({ tone: 'hint', text: res.feedbackText });
    }
  };

  const handleNext = () => {
    stopEnglish4bAudio();
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStepState();
    } else {
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    stopEnglish4bAudio();
    const freshTasks = generateEnglish4bU1Stage2Round({ rng });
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
      headerActions={<English4bSpeedControl variant="compact" tone="indigo" />}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={<span>{currentTask.promptZh}</span>}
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
              <p>
                星狐啟動「問答定位儀」！看到英文問句（例如{' '}
                <strong className="text-indigo-700">Where&apos;s Mom?</strong> 或{' '}
                <strong className="text-indigo-700">Where are you?</strong>
                ），先確認搜尋主角是誰，再看定位雷達上的房間家具。
              </p>
              <p>
                小心誘答陷阱：主詞（I&apos;m／He&apos;s／She&apos;s／It&apos;s）、in the 與房間單字都正確才能過關！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="星狐偵探的一句話祕訣"
              successTag="方位通關・掌握位置問答句型！"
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
            <span className="inline-block px-2.5 py-1 rounded-lg bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black shrink-0">
              {currentTask.badgeLabel}
            </span>
            <span className="truncate">
              {stepSolved
                ? '定位精準！可以點綠色小喇叭跟唸正確答句喔。'
                : selectedOptionId
                  ? '選好答句了，按下「確認送出」驗證主詞與房間！'
                  : '先點小喇叭聽問句，核對左側定位雷達再選答句。'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!stepSolved ? (
              <button
                id="btn-g4s2-eng-u1-stage-2-submit"
                data-testid="g4s2-eng-u1-s2-submit"
                type="button"
                disabled={!selectedOptionId}
                onClick={handleSubmit}
                className={`touch-target min-w-[48px] min-h-[48px] pit-btn px-6 py-3 rounded-2xl font-black text-base xl:text-lg flex items-center gap-2 ${
                  selectedOptionId
                    ? 'bg-sky-700 hover:bg-sky-600 text-white shadow-[0_4px_0_#0c4a6e] cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-5 h-5" />
                <span>確認送出</span>
              </button>
            ) : (
              <button
                id="btn-g4s2-eng-u1-stage-2-next"
                data-testid="g4s2-eng-u1-s2-next"
                type="button"
                onClick={handleNext}
                className="touch-target min-w-[48px] min-h-[48px] pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#065f46] cursor-pointer flex items-center gap-2"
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
        data-testid="g4s2-eng-u1-stage-2-root"
        data-question-id={currentTask.id}
        className="w-full max-w-6xl h-full grid grid-cols-1 lg:grid-cols-12 gap-3 items-center py-0.5"
      >
        {/* 左側定位雷達 SVG */}
        <div className="lg:col-span-5 h-full max-h-[340px] xl:max-h-[400px] flex items-center">
          <CharacterRoomRadarSvg
            characterNameEn={currentTask.characterNameEn}
            characterRoleZh={currentTask.characterRoleZh}
            avatarKind={currentTask.avatarKind}
            roomId={currentTask.roomId}
            stepSolved={stepSolved}
          />
        </div>

        {/* 右側問句區 ＋ 2×2 四選一答句 */}
        <div className="lg:col-span-7 flex flex-col justify-center gap-2.5 min-w-0">
          <div className="bg-white rounded-2xl border-2 border-sky-200 px-4 py-3 flex items-center justify-between gap-3 flex-wrap shadow-xs">
            <div className="space-y-0.5 min-w-0">
              <span className="inline-block text-xs font-black text-sky-900 bg-sky-100 px-2.5 py-0.5 rounded-full">
                偵探無線電提問
              </span>
              <div
                data-testid="g4s2-eng-u1-s2-question-text"
                className="text-xl lg:text-2xl xl:text-3xl font-black text-slate-950 font-mono"
              >
                {currentTask.questionEn}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <English4bAudioButton
                testId="g4s2-eng-u1-s2-question-audio"
                text={currentTask.questionEn}
                variant="pill"
                tone="indigo"
                label="聽英文問句"
                ariaLabel={`聽英文問句：${currentTask.questionEn}`}
              />
              {stepSolved && correctOption && (
                <English4bAudioButton
                  testId="g4s2-eng-u1-s2-solved-audio"
                  text={correctOption.label}
                  variant="pill"
                  tone="emerald"
                  label="聽正確答句"
                  ariaLabel={`聽正確答句：${correctOption.label}`}
                />
              )}
            </div>
          </div>

          <div
            role="group"
            aria-label="四個英文回報答句"
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
          >
            {currentTask.options.map((opt, idx) => {
              const isSelected = selectedOptionId === opt.id;
              const isWrongMarked = !stepSolved && wrongOptionId === opt.id;
              const isSolvedCorrect = stepSolved && opt.isCorrect;

              return (
                <button
                  key={opt.id}
                  id={`btn-g4s2-eng-u1-s2-opt-${idx}`}
                  data-testid={`g4s2-eng-u1-s2-choice-${idx}`}
                  data-option-id={opt.id}
                  data-correct={opt.isCorrect ? 'true' : 'false'}
                  data-wrong-marked={isWrongMarked ? 'true' : 'false'}
                  type="button"
                  disabled={stepSolved}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectOption(opt.id)}
                  className={`touch-target min-w-[48px] min-h-[64px] xl:min-h-[76px] pit-btn rounded-2xl border-2 px-3.5 py-2.5 text-left flex items-start gap-2.5 cursor-pointer disabled:cursor-default transition-all ${
                    isSolvedCorrect
                      ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-200 text-emerald-950 shadow-[0_3px_0_#059669]'
                      : isWrongMarked
                        ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950 shadow-[0_3px_0_#d97706]'
                        : isSelected
                          ? 'bg-sky-50 border-sky-700 ring-2 ring-sky-200 text-slate-950 shadow-[0_3px_0_#0369a1]'
                          : 'bg-white hover:bg-sky-50/50 border-slate-300 hover:border-sky-500 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl text-sm font-black flex items-center justify-center shrink-0 mt-0.5 ${
                      isSolvedCorrect
                        ? 'bg-emerald-600 text-white'
                        : isWrongMarked
                          ? 'bg-amber-500 text-slate-950'
                          : isSelected
                            ? 'bg-sky-700 text-white'
                            : 'bg-slate-900 text-white'
                    }`}
                  >
                    {CHOICE_LETTERS[idx]}
                  </span>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-start justify-between gap-1.5">
                      <span className="text-base lg:text-lg font-black leading-snug text-slate-950">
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
};

/* ============================================================================
 * 4. 關卡 3【th 聲紋辨識台】：無聲吐氣 th vs 有聲震動 th（嚴禁作答前破梗目標字）
 * ========================================================================== */

export const English4bU1Stage3: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng,
}) => {
  const stageMeta = G4S2_ENGLISH_U1_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<English4bU1Stage3Question[]>(() =>
    generateEnglish4bU1Stage3Round({ rng })
  );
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
    return () => {
      stopEnglish4bAudio();
    };
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];

  const resetStepState = () => {
    stopEnglish4bAudio();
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
    const res = evaluateEnglish4bU1Choice(
      currentTask.options,
      selectedOptionId,
      currentTask.successFeedback,
      'eng4b_u1_th_voicing_confusion'
    );
    if (res.passed) {
      setStepSolved(true);
      setWrongOptionId(null);
      setFeedback({ tone: 'success', text: res.feedbackText });
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      markMistake(unit.id, stageMeta.id, res.misconceptionTag);
      setWrongOptionId(selectedOptionId);
      setFeedback({ tone: 'hint', text: res.feedbackText });
    }
  };

  const handleNext = () => {
    stopEnglish4bAudio();
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStepState();
    } else {
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    stopEnglish4bAudio();
    const freshTasks = generateEnglish4bU1Stage3Round({ rng });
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
      headerActions={<English4bSpeedControl variant="compact" tone="indigo" />}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={<span>{currentTask.promptZh}</span>}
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
              <p>
                歡迎來到「th 聲紋辨識台」！唸 th 時舌尖輕碰上下門牙：
                <strong className="text-sky-700">無聲吐氣 th</strong>（如 bath、math、three）喉嚨不震動；
                <strong className="text-violet-700">有聲震動 th</strong>（如 this、that、mother）喉嚨會嗡嗡震動。
              </p>
              <p>
                點小喇叭手動聽發音（右上角可切慢速），解碼 4 道聲紋題就能獲得「th 聲紋解碼師」徽章！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="星狐偵探的一句話祕訣"
              successTag="聲紋解碼完成・分辨 th 清濁音！"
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
            <span className="inline-block px-2.5 py-1 rounded-lg bg-violet-100 border border-violet-300 text-violet-900 text-xs font-black shrink-0">
              {currentTask.badgeLabel}
            </span>
            <span className="truncate">
              {stepSolved
                ? `解密完成！目標字是 ${currentTask.targetWord}（${currentTask.targetZh}）。`
                : selectedOptionId
                  ? '選好答案卡了，按下「確認送出」驗證聲紋！'
                  : '先點左側「聽目標 th 單字」小喇叭，也可點選項右側小喇叭對照發音！'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!stepSolved ? (
              <button
                id="btn-g4s2-eng-u1-stage-3-submit"
                data-testid="g4s2-eng-u1-s3-submit"
                type="button"
                disabled={!selectedOptionId}
                onClick={handleSubmit}
                className={`touch-target min-w-[48px] min-h-[48px] pit-btn px-6 py-3 rounded-2xl font-black text-base xl:text-lg flex items-center gap-2 ${
                  selectedOptionId
                    ? 'bg-violet-700 hover:bg-violet-600 text-white shadow-[0_4px_0_#4c1d95] cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-5 h-5" />
                <span>確認送出</span>
              </button>
            ) : (
              <button
                id="btn-g4s2-eng-u1-stage-3-next"
                data-testid="g4s2-eng-u1-s3-next"
                type="button"
                onClick={handleNext}
                className="touch-target min-w-[48px] min-h-[48px] pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#065f46] cursor-pointer flex items-center gap-2"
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
        data-testid="g4s2-eng-u1-stage-3-root"
        data-question-id={currentTask.id}
        data-kind={currentTask.kind}
        className="w-full max-w-6xl h-full grid grid-cols-1 lg:grid-cols-12 gap-3 items-center py-0.5"
      >
        {/* 左側聲紋波形分析台 ＋ 手動目標字播音鈕（中性 ariaLabel 嚴禁破梗） */}
        <div className="lg:col-span-5 flex flex-col gap-2.5">
          <ThSoundWaveSvg
            voicing={currentTask.voicing}
            targetWord={currentTask.targetWord}
            targetZh={currentTask.targetZh}
            stepSolved={stepSolved}
          />
          <div className="bg-white rounded-2xl border-2 border-violet-200 px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-black text-violet-900">
                {stepSolved ? '已解碼單字' : '待解碼聲紋'}
              </div>
              <div
                data-testid="g4s2-eng-u1-s3-word-display"
                className="text-xl font-black text-slate-950 font-mono"
              >
                {stepSolved ? `${currentTask.targetWord}（${currentTask.targetZh}）` : '???'}
              </div>
            </div>
            <English4bAudioButton
              testId="g4s2-eng-u1-s3-target-audio"
              text={currentTask.targetWord}
              variant="pill"
              tone={stepSolved ? 'emerald' : 'indigo'}
              label="聽目標 th 單字"
              ariaLabel="聽 th 單字發音"
            />
          </div>
        </div>

        {/* 右側任務說明與選項列（每張選項與獨立小喇叭並排 sibling，零巢狀 button） */}
        <div className="lg:col-span-7 flex flex-col justify-center gap-2.5 min-w-0">
          <div className="bg-white rounded-2xl border-2 border-violet-200 px-4 py-2.5 shadow-xs space-y-1">
            <span className="inline-block text-xs font-black text-violet-900 bg-violet-100 px-2.5 py-0.5 rounded-full">
              {currentTask.badgeLabel}
            </span>
            <p className="text-sm lg:text-base font-extrabold text-slate-900 leading-snug">
              {currentTask.kind === 'classify'
                ? '仔細聽左側加密聲紋的 th 聲音，判斷它屬於哪一組？（可點右側小喇叭聽例字對照）'
                : '仔細聽左側加密聲紋，再點選下方「th 清濁音同組」的夥伴字！（每張皆可點小喇叭試聽）'}
            </p>
          </div>

          <div
            role="group"
            aria-label="th 聲紋選項"
            className={
              currentTask.kind === 'classify'
                ? 'flex flex-col gap-2.5'
                : 'grid grid-cols-1 sm:grid-cols-2 gap-2.5'
            }
          >
            {currentTask.options.map((opt, idx) => {
              const isSelected = selectedOptionId === opt.id;
              const isWrongMarked = !stepSolved && wrongOptionId === opt.id;
              const isSolvedCorrect = stepSolved && opt.isCorrect;

              return (
                <div key={opt.id} className="flex items-stretch gap-2 min-w-0">
                  <button
                    id={`btn-g4s2-eng-u1-s3-opt-${idx}`}
                    data-testid={`g4s2-eng-u1-s3-choice-${idx}`}
                    data-option-id={opt.id}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-wrong-marked={isWrongMarked ? 'true' : 'false'}
                    type="button"
                    disabled={stepSolved}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`touch-target min-w-[48px] min-h-[60px] flex-1 pit-btn rounded-2xl border-2 px-3.5 py-2.5 text-left flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default transition-all ${
                      isSolvedCorrect
                        ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-200 text-emerald-950 shadow-[0_3px_0_#059669]'
                        : isWrongMarked
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950 shadow-[0_3px_0_#d97706]'
                          : isSelected
                            ? 'bg-violet-50 border-violet-700 ring-2 ring-violet-200 text-slate-950 shadow-[0_3px_0_#6d28d9]'
                            : 'bg-white hover:bg-violet-50/50 border-slate-300 hover:border-violet-500 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-base lg:text-lg font-black text-slate-950 leading-snug">
                        {opt.label}
                      </div>
                      {stepSolved && opt.sublabel && (
                        <div className="text-xs font-bold text-slate-600 leading-snug mt-0.5">
                          {opt.sublabel}
                        </div>
                      )}
                    </div>

                    {isWrongMarked && (
                      <span className="text-[11px] font-black bg-amber-200 text-amber-950 px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">
                        再聽聽
                      </span>
                    )}
                    {isSolvedCorrect && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">
                        <Sparkles className="w-3 h-3" />
                        同組
                      </span>
                    )}
                  </button>

                  {opt.audioExampleEn && (
                    <div className="flex items-center shrink-0">
                      <English4bAudioButton
                        testId={`g4s2-eng-u1-s3-opt-audio-${idx}`}
                        text={opt.audioExampleEn}
                        variant="icon"
                        tone="light"
                        ariaLabel={`聽參考字發音：${opt.audioExampleEn}`}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </StageLayout>
  );
};

/* ============================================================================
 * 5. 關卡 4【線索紙條組句】：零打字 Tap-to-place 積木組句（防漏 the、練熟語序）
 * ========================================================================== */

export const English4bU1Stage4: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng,
}) => {
  const stageMeta = G4S2_ENGLISH_U1_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<English4bU1Stage4Question[]>(() =>
    generateEnglish4bU1Stage4Round({ rng })
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [slots, setSlots] = useState<(string | null)[]>([null, null, null, null]);
  const [hasWrongSubmit, setHasWrongSubmit] = useState(false);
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
    return () => {
      stopEnglish4bAudio();
    };
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];
  const tileById = new Map(currentTask.tileBank.map((t) => [t.id, t]));
  const filledCount = slots.filter((id) => id !== null).length;

  const resetStepState = () => {
    stopEnglish4bAudio();
    setSlots([null, null, null, null]);
    setHasWrongSubmit(false);
    setStepSolved(false);
    setFeedback(null);
  };

  const handlePlaceTile = (tileId: string) => {
    if (stepSolved || slots.includes(tileId)) return;
    const emptyIdx = slots.indexOf(null);
    if (emptyIdx < 0) return;
    const next = [...slots];
    next[emptyIdx] = tileId;
    setSlots(next);
    setHasWrongSubmit(false);
    setFeedback(null);
  };

  const handleRemoveSlot = (slotIdx: number) => {
    if (stepSolved || slots[slotIdx] === null) return;
    const next = [...slots];
    next[slotIdx] = null;
    setSlots(next);
    setHasWrongSubmit(false);
    setFeedback(null);
  };

  const handleResetSlots = () => {
    if (stepSolved) return;
    setSlots([null, null, null, null]);
    setHasWrongSubmit(false);
    setFeedback({ tone: 'info', text: '已清空紙條槽位，可以重新排一次語序！' });
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    const res = evaluateEnglish4bU1Stage4Sentence(currentTask, slots);
    if (res.passed) {
      setStepSolved(true);
      setHasWrongSubmit(false);
      setFeedback({ tone: 'success', text: res.feedbackText });
      if (stepIdx === tasks.length - 1) {
        markComplete(unit.id, stageMeta.id);
      }
    } else {
      if (res.reasonKey !== 'incomplete') {
        markMistake(unit.id, stageMeta.id, res.misconceptionTag);
        setHasWrongSubmit(true);
      }
      setFeedback({ tone: 'hint', text: res.feedbackText });
    }
  };

  const handleNext = () => {
    stopEnglish4bAudio();
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStepState();
    } else {
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    stopEnglish4bAudio();
    const freshTasks = generateEnglish4bU1Stage4Round({ rng });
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
      headerActions={<English4bSpeedControl variant="compact" tone="indigo" />}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={<span>{currentTask.promptZh}</span>}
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
              <p>
                偵探室收到剪碎的英文線索字條！完全免打字，只要點選下方字卡，依序排進 4 個線索槽位即可組出完整回報句。
              </p>
              <p>
                小心藏在字卡堆裡的誘答字（像是性別不符的主詞或錯誤介系詞），別漏掉小字{' '}
                <strong className="text-teal-700">the</strong> 喔！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="星狐偵探的一句話祕訣"
              successTag="組句破案・精準掌握 in the 語序！"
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
            <span className="inline-block px-2.5 py-1 rounded-lg bg-teal-100 border border-teal-300 text-teal-900 text-xs font-black shrink-0 tabular-nums-mono">
              已放 {filledCount} ∕ 4 字條
            </span>
            <span className="truncate">
              {stepSolved
                ? '組句成功！快點上方綠色小喇叭朗讀完整英文句！'
                : '點下方字卡依序填入；點已放槽位就能單獨退回修改。'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!stepSolved && (
              <button
                id="btn-g4s2-eng-u1-s4-reset"
                data-testid="g4s2-eng-u1-s4-reset"
                type="button"
                disabled={filledCount === 0}
                onClick={handleResetSlots}
                className="touch-target min-w-[48px] min-h-[48px] px-4 py-3 rounded-2xl bg-white hover:bg-slate-100 disabled:opacity-40 text-slate-700 border-2 border-slate-300 text-sm xl:text-base font-black flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重排字條</span>
              </button>
            )}

            {!stepSolved ? (
              <button
                id="btn-g4s2-eng-u1-stage-4-submit"
                data-testid="g4s2-eng-u1-s4-submit"
                type="button"
                disabled={filledCount < 4}
                onClick={handleSubmit}
                className={`touch-target min-w-[48px] min-h-[48px] pit-btn px-6 py-3 rounded-2xl font-black text-base xl:text-lg flex items-center gap-2 ${
                  filledCount === 4
                    ? 'bg-teal-700 hover:bg-teal-600 text-white shadow-[0_4px_0_#115e59] cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-5 h-5" />
                <span>組句驗證</span>
              </button>
            ) : (
              <button
                id="btn-g4s2-eng-u1-stage-4-next"
                data-testid="g4s2-eng-u1-s4-next"
                type="button"
                onClick={handleNext}
                className="touch-target min-w-[48px] min-h-[48px] pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#065f46] cursor-pointer flex items-center gap-2"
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
        data-testid="g4s2-eng-u1-stage-4-root"
        data-question-id={currentTask.id}
        data-expected-tokens={JSON.stringify(currentTask.expectedTokens)}
        className="w-full max-w-6xl h-full grid grid-cols-1 lg:grid-cols-12 gap-3 items-center py-0.5"
      >
        {/* 左側線索畫面＋情境播音卡 */}
        <div className="lg:col-span-5 flex flex-col gap-2.5">
          <ClueStripVisualSvg
            characterNameEn={currentTask.characterNameEn}
            characterRoleZh={currentTask.characterRoleZh}
            avatarKind={currentTask.avatarKind}
            roomId={currentTask.roomId}
            stepSolved={stepSolved}
          />

          <div className="bg-white rounded-2xl border-2 border-teal-200 px-4 py-2.5 flex items-center justify-between gap-2.5">
            <div className="min-w-0 space-y-0.5">
              <span className="inline-block text-xs font-black text-teal-900 bg-teal-100 px-2.5 py-0.5 rounded-full">
                {currentTask.badgeLabel}
              </span>
              <p className="text-sm font-extrabold text-slate-900 leading-snug">
                {currentTask.promptBubbleZh}
              </p>
            </div>
            <English4bAudioButton
              testId="g4s2-eng-u1-s4-prompt-audio"
              text={currentTask.promptAudioEn}
              variant="pill"
              tone="indigo"
              label="聽問句"
              ariaLabel={`聽情境提示發音：${currentTask.promptAudioEn}`}
            />
          </div>
        </div>

        {/* 右側線索紙條槽位 ＋ 字卡點選池 */}
        <div className="lg:col-span-7 flex flex-col justify-center gap-3 min-w-0">
          {/* 4 格組句紙條軌道 */}
          <section
            aria-label="英文線索紙條組句槽"
            data-wrong-marked={hasWrongSubmit ? 'true' : 'false'}
            className={`rounded-3xl border-2 p-3.5 space-y-2.5 transition-colors ${
              stepSolved
                ? 'bg-emerald-50 border-emerald-500'
                : hasWrongSubmit
                  ? 'bg-amber-50 border-amber-500'
                  : 'bg-slate-900 border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span
                className={`text-xs xl:text-sm font-black ${
                  stepSolved
                    ? 'text-emerald-900'
                    : hasWrongSubmit
                      ? 'text-amber-950'
                      : 'text-amber-300'
                }`}
              >
                {stepSolved
                  ? `完整破案句：${currentTask.expectedSentence}（${currentTask.expectedZh}）`
                  : hasWrongSubmit
                    ? '語序或字條還有小地方可調整・點上方任一格退回重排'
                    : '偵探組句槽（點已放入的字條即可退回修改）'}
              </span>

              {stepSolved && (
                <English4bAudioButton
                  testId="g4s2-eng-u1-s4-solved-audio"
                  text={currentTask.expectedSentence}
                  variant="pill"
                  tone="emerald"
                  label="聽完整英文句"
                  ariaLabel={`聽完整英文句：${currentTask.expectedSentence}`}
                />
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((slotIdx) => {
                const tileId = slots[slotIdx];
                const tile = tileId ? tileById.get(tileId) : undefined;
                return (
                  <button
                    key={slotIdx}
                    id={`btn-g4s2-eng-u1-s4-slot-${slotIdx}`}
                    data-testid={`g4s2-eng-u1-s4-slot-${slotIdx}`}
                    data-token={tile?.text ?? ''}
                    type="button"
                    disabled={stepSolved || !tile}
                    onClick={() => handleRemoveSlot(slotIdx)}
                    aria-label={
                      tile
                        ? `第 ${slotIdx + 1} 格已放入 ${tile.text}，點此退回`
                        : `第 ${slotIdx + 1} 格空槽位`
                    }
                    className={`touch-target min-w-[48px] min-h-[58px] rounded-2xl border-2 px-2.5 py-2 flex flex-col items-center justify-center gap-0.5 font-black transition-all ${
                      stepSolved && tile
                        ? 'bg-emerald-600 text-white border-emerald-800 cursor-default'
                        : tile
                          ? hasWrongSubmit
                            ? 'bg-amber-300 text-slate-950 border-amber-700 cursor-pointer'
                            : 'bg-amber-400 text-slate-950 border-white cursor-pointer hover:brightness-95'
                          : 'bg-slate-800 text-slate-400 border-slate-600 border-dashed cursor-default'
                    }`}
                  >
                    <span className="text-base lg:text-lg leading-tight">
                      {tile ? tile.text : `第 ${slotIdx + 1} 格`}
                    </span>
                    {tile && !stepSolved && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold opacity-80">
                        <Undo2 className="w-3 h-3" />
                        點退回
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 6 張待選字卡（4 必要 ＋ 2 智慧誘答） */}
          <section
            aria-label="線索字卡庫"
            className="bg-white rounded-3xl border-2 border-slate-300 p-3.5 space-y-2 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs xl:text-sm font-black text-slate-800">
                線索字卡庫（共有 6 張字卡，挑出正確的 4 張依序點選）
              </span>
              <span className="text-xs font-bold text-slate-500">免打字・點一下就放入</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {currentTask.tileBank.map((tile) => {
                const isUsed = slots.includes(tile.id);
                return (
                  <button
                    key={tile.id}
                    id={`btn-g4s2-eng-u1-s4-tile-${tile.id}`}
                    data-testid={`g4s2-eng-u1-s4-tile-${tile.id}`}
                    data-token={tile.text}
                    type="button"
                    disabled={stepSolved || isUsed || filledCount >= 4}
                    aria-pressed={isUsed}
                    onClick={() => handlePlaceTile(tile.id)}
                    className={`touch-target min-w-[48px] min-h-[54px] pit-btn rounded-2xl border-2 px-3 py-2 text-base lg:text-lg font-black transition-all ${
                      isUsed
                        ? 'bg-slate-100 text-slate-300 border-dashed border-slate-200 cursor-default'
                        : 'bg-teal-50 hover:bg-teal-100 text-teal-950 border-teal-400 shadow-[0_3px_0_#0f766e] cursor-pointer disabled:opacity-50'
                    }`}
                  >
                    {tile.text}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </StageLayout>
  );
};

/* ============================================================================
 * 6. 關卡 5【偵探屋綜合破案】：每輪 3 題（2 題因果骨牌 ＋ 1 題矛盾法庭）
 *    - accentTheme="indigo"
 *    - 矛盾法庭作答前不為含錯英文線索掛小喇叭；破案後透過 renderSolvedAction 朗讀修正正確英文句
 * ========================================================================== */

const STAGE5_STEP_LABELS = ['1. 因果骨牌', '2. 矛盾法庭', '3. 因果骨牌'] as const;

export const English4bU1Stage5: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng,
}) => {
  const stageMeta = G4S2_ENGLISH_U1_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<English4bU1Stage5Round>(() =>
    generateEnglish4bU1Stage5Round({ rng })
  );
  const [stepIdx, setStepIdx] = useState<0 | 1 | 2>(0);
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

  const currentTask = round.tasks[stepIdx];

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
        if (stepIdx === 2) {
          markComplete(unit.id, stageMeta.id);
        }
      } else if (res.reasonKey === 'wrong_order') {
        thinking.setDominoFlaggedSlotIndex(res.firstWrongIndex);
        markMistake(unit.id, stageMeta.id, 'eng4b_u1_domino_order');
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
      if (stepIdx === 2) {
        markComplete(unit.id, stageMeta.id);
      }
    } else if (res.reasonKey !== 'incomplete_clues' && res.reasonKey !== 'missing_reason') {
      markMistake(unit.id, stageMeta.id, 'eng4b_u1_court_conflict');
    }
    setFeedback(fb.text);
    setFeedbackTone(fb.tone);
  };

  const handleNext = () => {
    stopEnglish4bAudio();
    if (stepIdx < 2) {
      setStepIdx((prev) => (prev + 1) as 0 | 1 | 2);
      resetStepState();
    } else {
      setShowRule(true);
    }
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

  const handleReplayNewRound = () => {
    stopEnglish4bAudio();
    const nextRound = generateEnglish4bU1Stage5Round({ rng });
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
      : '交叉比對 A、B、C、D 四張偵探線索卡，點出互相打架的 2 張並選出白話理由！';

  return (
    <StageLayout
      unit={unit}
      headerActions={<English4bSpeedControl variant="compact" tone="indigo" />}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={3}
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
              stepTotal={3}
              title={stageMeta.title}
              onStart={() => setShowMission(false)}
            >
              <p>
                歡迎進入壓軸綜合破案室！本輪共有 3 項神探邏輯挑戰：
                <strong className="text-indigo-700">2 題偵探推理因果骨牌</strong> ＋{' '}
                <strong className="text-amber-700">1 題偵探矛盾法庭</strong>。
              </p>
              <p className="text-sm text-slate-600">
                排通「提問 ➔ 物品線索 ➔ 空間鎖定 ➔ 英文回報」骨牌鏈、在矛盾法庭抓出說法衝突的兩張線索卡，即可獲得「星狐神探總徽章」！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="星狐神探的一句話祕訣"
              successTag="大滿貫破案・居家空間全制霸！"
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
                    ? 'bg-indigo-700 text-white border-indigo-700'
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
            {solved && currentTask.kind === 'causal_domino' && (
              <English4bAudioButton
                testId="g4s2-eng-u1-s5-domino-solved-audio"
                text={currentTask.solvedSentenceEn}
                variant="pill"
                tone="emerald"
                label="聽破案英文句"
                ariaLabel={`聽破案英文句：${currentTask.solvedSentenceEn}`}
              />
            )}

            {!solved && (
              <button
                id="btn-g4s2-eng-u1-s5-reset"
                data-testid="g4s2-eng-u1-s5-reset"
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
                id="btn-g4s2-eng-u1-s5-submit"
                data-testid="g4s2-eng-u1-s5-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target min-w-[48px] min-h-[48px] pit-btn px-6 py-3 rounded-2xl bg-indigo-700 hover:bg-indigo-600 text-white text-base xl:text-lg font-black shadow-[0_4px_0_#312e81] flex items-center gap-2 cursor-pointer"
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
                id="btn-g4s2-eng-u1-s5-next"
                data-testid="g4s2-eng-u1-s5-next"
                type="button"
                onClick={handleNext}
                className="touch-target min-w-[48px] min-h-[48px] pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx === 2 ? `領取「${stageMeta.badge.name}」` : '前往下一題破案任務'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="g4s2-eng-u1-stage-5-root"
        data-step-idx={stepIdx}
        data-task-kind={currentTask.kind}
        className="w-full max-w-6xl h-full flex flex-col justify-center"
      >
        {currentTask.kind === 'causal_domino' ? (
          <CausalDominoGame
            question={currentTask}
            accentTheme="indigo"
            idPrefix="g4s2-eng-u1"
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
            accentTheme="indigo"
            idPrefix="g4s2-eng-u1"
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
            renderSolvedAction={() => (
              <English4bAudioButton
                testId="g4s2-eng-u1-s5-court-solved-audio"
                text={currentTask.correctedSentenceEn}
                variant="pill"
                tone="emerald"
                label="聽正確英文句"
                ariaLabel={`聽正確英文句：${currentTask.correctedSentenceEn}`}
              />
            )}
          />
        )}
      </div>
    </StageLayout>
  );
};

export const ENGLISH_4B_U1_STAGE_COMPONENTS: Record<string, React.FC<StageProps>> = {
  'stage-1': English4bU1Stage1,
  'stage-2': English4bU1Stage2,
  'stage-3': English4bU1Stage3,
  'stage-4': English4bU1Stage4,
  'stage-5': English4bU1Stage5,
};
