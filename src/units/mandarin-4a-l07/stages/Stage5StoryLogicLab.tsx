import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Ban,
  Check,
  GitBranch,
  Lightbulb,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
} from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import {
  buildCausalDominoFeedback,
  buildContradictionCourtFeedback,
  CausalDominoGame,
  ContradictionCourtGame,
  evaluateCausalDominoOrder,
  evaluateContradictionCourt,
  readLastCausalThinkingKind,
  useThinkingGameState,
  writeLastCausalThinkingKind,
  type CausalThinkingGameKind,
} from '../../../components/thinking';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { MANDARIN_L07_STAGES } from '../data/stages';
import {
  evaluateStage5Deduction,
  evaluateStage5Inference,
  evaluateStage5Myth,
  generateMandarinL07Stage5Round,
  type MandarinL07Stage5DynamicRound,
} from '../mandarinL07Engine';

/**
 * 第 5 關｜烘焙室邏輯挑戰室（動態 5 選 3）
 * - Step 0：直接復用共用思維元件（CausalDominoGame 因果骨牌 ↔ ContradictionCourtGame 矛盾法庭，相鄰輪次優先切換）
 * - Step 1：故事抓錯偵探 ↔ 線索排除推理（隨機抽 1 題）
 * - Step 2：壓軸課文核心推論（「成功是美妙的滋味，失敗是必要的調味」品德與閱讀思辨）
 * - 嚴格零中文 TTS、零紅叉、零巢狀 <button>、零 SVG <title> tooltip
 */
export const Stage5StoryLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L07_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const hasCustomRng = Boolean(rngProp);
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<MandarinL07Stage5DynamicRound>(() => {
    const lastKind = hasCustomRng ? undefined : readLastCausalThinkingKind(unit.id);
    const created = generateMandarinL07Stage5Round(rng, { lastNewKind: lastKind });
    if (!hasCustomRng) {
      writeLastCausalThinkingKind(unit.id, created.newKind);
    }
    return created;
  });
  const lastNewKindRef = useRef<CausalThinkingGameKind>(round.newKind);
  const seenSignaturesRef = useRef<Set<string>>(
    new Set([round.newTask.signature, round.signature])
  );

  const [stepIdx, setStepIdx] = useState<0 | 1 | 2>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // Step 1a: 故事抓錯偵探
  const [verdict, setVerdict] = useState<'correct' | 'wrong' | null>(null);
  const [reasonId, setReasonId] = useState<string | null>(null);

  // Step 1b: 故事線索排除
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  // Step 2: 課文核心推論
  const [selectedInferenceId, setSelectedInferenceId] = useState<string | null>(null);
  const [wrongInferenceId, setWrongInferenceId] = useState<string | null>(null);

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

  const resetStepState = () => {
    thinking.resetThinkingState();
    setVerdict(null);
    setReasonId(null);
    setEliminatedIds([]);
    setSelectedCardId(null);
    setSelectedInferenceId(null);
    setWrongInferenceId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleResetPhase0 = () => {
    if (solved) return;
    if (round.newTask.kind === 'causal_domino') {
      thinking.resetDomino();
    } else {
      thinking.resetCcSelection();
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const toggleEliminateCard = (cardId: string) => {
    if (solved) return;
    setEliminatedIds((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
    if (selectedCardId === cardId) {
      setSelectedCardId(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const pickDeductionCard = (cardId: string) => {
    if (solved) return;
    setEliminatedIds((prev) => prev.filter((id) => id !== cardId));
    setSelectedCardId(cardId);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    // Step 0：因果骨牌 或 矛盾法庭
    if (stepIdx === 0) {
      if (round.newTask.kind === 'causal_domino') {
        const cd = round.newTask;
        const ev = evaluateCausalDominoOrder(cd, thinking.dominoSlots);
        const fb = buildCausalDominoFeedback(cd, ev);
        if (ev.passed) {
          thinking.setDominoFlaggedSlotIndex(null);
          setSolved(true);
        } else if (ev.reasonKey === 'wrong_order') {
          thinking.setDominoFlaggedSlotIndex(ev.firstWrongIndex);
          markMistake(unit.id, stageMeta.id, `md_l07_s5_cd_${cd.templateId}`);
        }
        setFeedback(fb.text);
        setFeedbackTone(fb.tone);
        return;
      }

      const cc = round.newTask;
      const ev = evaluateContradictionCourt(
        cc,
        thinking.ccSelectedClues,
        thinking.ccSelectedReasonId
      );
      const fb = buildContradictionCourtFeedback(cc, ev);
      if (ev.passed) {
        setSolved(true);
      } else if (ev.reasonKey !== 'incomplete_clues' && ev.reasonKey !== 'missing_reason') {
        markMistake(unit.id, stageMeta.id, `md_l07_s5_cc_${cc.templateId}_${ev.reasonKey}`);
      }
      setFeedback(fb.text);
      setFeedbackTone(fb.tone);
      return;
    }

    // Step 1：故事抓錯偵探 或 線索推理
    if (stepIdx === 1) {
      if (round.classicTask.kind === 'myth') {
        const ev = evaluateStage5Myth(round.classicTask.task, verdict, reasonId);
        if (ev.passed) {
          setSolved(true);
          setFeedback(ev.feedback);
          setFeedbackTone('success');
        } else {
          if (ev.reasonKey !== 'incomplete') {
            markMistake(
              unit.id,
              stageMeta.id,
              `md_l07_s5_myth_${round.classicTask.task.id}_${ev.reasonKey}`
            );
          }
          setFeedback(ev.feedback);
          setFeedbackTone('hint');
        }
        return;
      }

      const ev = evaluateStage5Deduction(round.classicTask.task, selectedCardId);
      if (ev.passed) {
        setSolved(true);
        setFeedback(ev.feedback);
        setFeedbackTone('success');
      } else {
        if (ev.reasonKey === 'wrong_card') {
          markMistake(unit.id, stageMeta.id, `md_l07_s5_ded_${round.classicTask.task.id}`);
        }
        setFeedback(ev.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    // Step 2：課文核心推論
    const ev = evaluateStage5Inference(round.inferenceTask, selectedInferenceId);
    if (ev.passed) {
      setWrongInferenceId(null);
      setSolved(true);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
    } else {
      if (ev.reasonKey === 'wrong_option' && selectedInferenceId) {
        setWrongInferenceId(selectedInferenceId);
        markMistake(unit.id, stageMeta.id, `md_l07_s5_inf_${round.inferenceTask.id}`);
      }
      setFeedback(ev.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < 2) {
      setStepIdx((prev) => (prev + 1) as 0 | 1 | 2);
      resetStepState();
      setShowMission(true);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateMandarinL07Stage5Round(rng, {
      lastNewKind: lastNewKindRef.current,
      prevSignatures: seenSignaturesRef.current,
    });
    lastNewKindRef.current = fresh.newKind;
    seenSignaturesRef.current.add(fresh.newTask.signature);
    seenSignaturesRef.current.add(fresh.signature);
    if (!hasCustomRng) {
      writeLastCausalThinkingKind(unit.id, fresh.newKind);
    }
    setRound(fresh);
    setStepIdx(0);
    resetStepState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const newStepChip = round.newTask.kind === 'causal_domino' ? '1. 因果骨牌' : '1. 矛盾法庭';
  const classicStepChip = round.classicTask.kind === 'myth' ? '2. 抓錯偵探' : '2. 線索推理';
  const stepChips = [newStepChip, classicStepChip, '3. 核心推論'] as const;

  const currentMissionTitle =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? `故事因果骨牌：${round.newTask.chainTitle}`
        : `烘焙坊矛盾法庭：${round.newTask.caseTitle}`
      : stepIdx === 1
        ? round.classicTask.task.title
        : round.inferenceTask.title;

  const currentStory =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? '依故事的「因為 ➔ 所以」先後順序排滿 4 張骨牌，再按「推倒骨牌驗證！」檢查因果鏈！'
        : '交叉比對 A、B、C、D 四張烘焙坊證詞卡，點出互相打架的 2 張卡，並選出正確的白話理由！'
      : stepIdx === 1
        ? round.classicTask.kind === 'myth'
          ? round.classicTask.task.reporterClaim
          : round.classicTask.task.story
        : round.inferenceTask.scenario;

  const submitLabel =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? '推倒骨牌驗證！'
        : '送出矛盾判決'
      : stepIdx === 1
        ? round.classicTask.kind === 'myth'
          ? '送出審稿判決'
          : '鎖定推理真身'
        : '送出核心思辨';

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={3}
      compactPrompt={currentStory}
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <div className="w-full flex items-center justify-between gap-2 flex-wrap">
          <div className="hidden md:flex items-center gap-1.5">
            {stepChips.map((label, idx) => (
              <span
                key={label}
                className={`text-xs font-black px-2.5 py-1 rounded-full border whitespace-nowrap ${
                  idx === stepIdx
                    ? 'bg-amber-800 text-white border-amber-950'
                    : idx < stepIdx
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : 'bg-slate-100 text-slate-600 border-slate-300'
                }`}
              >
                {label}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {stepIdx === 0 && !solved && (
              <button
                id="btn-md-s5-reset"
                data-testid="md-s5-reset"
                type="button"
                onClick={handleResetPhase0}
                className="pit-btn px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-black text-sm lg:text-base flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{round.newTask.kind === 'causal_domino' ? '全部重排' : '重設本題'}</span>
              </button>
            )}

            {!solved ? (
              <button
                id="btn-md-s5-submit"
                data-testid="md-s5-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-lg shadow-[0_4px_0_#b45309] flex items-center gap-2 cursor-pointer"
              >
                {stepIdx === 0 ? (
                  round.newTask.kind === 'causal_domino' ? (
                    <GitBranch className="w-5 h-5" />
                  ) : (
                    <Scale className="w-5 h-5" />
                  )
                ) : stepIdx === 1 ? (
                  round.classicTask.kind === 'myth' ? (
                    <Search className="w-5 h-5" />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )
                ) : (
                  <Lightbulb className="w-5 h-5" />
                )}
                <span>{submitLabel}</span>
              </button>
            ) : (
              <button
                id="btn-md-s5-next"
                data-testid="md-s5-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx < 2 ? '進入下一道烘焙思辨' : '領取金黃麵包師金盃！'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      }
      overlay={
        <>
          {showMission && (
            <MissionCard
              stageLabel={`關卡 ${stageMeta.stageNumber}｜${stageMeta.title}`}
              stepCurrent={stepIdx + 1}
              stepTotal={3}
              title={currentMissionTitle}
              onStart={() => setShowMission(false)}
            >
              <p>{currentStory}</p>
              {stepIdx === 0 && (
                <p className="text-xs font-bold text-slate-500 mt-1">
                  本輪動態 5 選 3：{newStepChip} ➔ {classicStepChip} ➔ 3. 核心推論
                </p>
              )}
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="烘焙屋金盃思辨箴言"
              successTag="過關成功・榮獲金黃麵包師金盃！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l07-s5-root"
        data-round-signature={round.signature}
        data-new-kind={round.newKind}
        data-classic-slot={round.classicSlot}
        className="w-full flex justify-center"
      >
        {/* Step 0：直接復用共用思維元件（CausalDominoGame ↔ ContradictionCourtGame） */}
        {stepIdx === 0 && (
          <div className="w-full max-w-5xl">
            {round.newTask.kind === 'causal_domino' ? (
              <CausalDominoGame
                question={round.newTask}
                slots={thinking.dominoSlots}
                flaggedSlotIndex={thinking.dominoFlaggedSlotIndex}
                solved={solved}
                accentTheme="amber"
                idPrefix="md-l07"
                onPlaceStep={(stepId) => {
                  thinking.placeDominoStep(stepId);
                  setFeedback(null);
                }}
                onRemoveSlot={(slotIdx) => {
                  thinking.removeDominoSlot(slotIdx);
                  setFeedback(null);
                }}
              />
            ) : (
              <ContradictionCourtGame
                question={round.newTask}
                selectedClueIds={thinking.ccSelectedClues}
                selectedReasonId={thinking.ccSelectedReasonId}
                solved={solved}
                accentTheme="amber"
                idPrefix="md-l07"
                onToggleClue={(clueId) => {
                  thinking.toggleCcClue(clueId);
                  setFeedback(null);
                }}
                onSelectReason={(rid) => {
                  thinking.selectCcReason(rid);
                  setFeedback(null);
                }}
              />
            )}
          </div>
        )}

        {/* Step 1a：故事抓錯偵探 */}
        {stepIdx === 1 && round.classicTask.kind === 'myth' && (
          <div
            data-testid="md-s5-myth"
            className="w-full max-w-4xl bg-white rounded-3xl border-2 border-amber-300 p-4 xl:p-5 shadow-sm space-y-3"
          >
            <div className="bg-amber-50/90 border-2 border-amber-200 rounded-2xl p-4 space-y-3">
              <p className="text-base lg:text-lg font-black text-slate-900 leading-snug">
                {round.classicTask.task.reporterClaim}
              </p>
              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  id="btn-md-s5-verdict-correct"
                  data-testid="md-s5-verdict-correct"
                  type="button"
                  disabled={solved}
                  aria-pressed={verdict === 'correct'}
                  onClick={() => {
                    setVerdict('correct');
                    setFeedback(null);
                  }}
                  className={`pit-btn px-5 py-2.5 rounded-xl border-2 font-black text-base cursor-pointer ${
                    verdict === 'correct'
                      ? 'bg-sky-600 text-white border-sky-800'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-sky-50'
                  }`}
                >
                  記者寫對了
                </button>
                <button
                  id="btn-md-s5-verdict-wrong"
                  data-testid="md-s5-verdict-wrong"
                  type="button"
                  disabled={solved}
                  aria-pressed={verdict === 'wrong'}
                  onClick={() => {
                    setVerdict('wrong');
                    setFeedback(null);
                  }}
                  className={`pit-btn px-5 py-2.5 rounded-xl border-2 font-black text-base cursor-pointer ${
                    verdict === 'wrong'
                      ? 'bg-amber-800 text-white border-amber-950'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-amber-100'
                  }`}
                >
                  記者寫錯了！我要糾正
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-black text-slate-700">選出最合理的理由：</div>
              <div className="grid grid-cols-1 gap-2">
                {round.classicTask.task.reasons.map((r, idx) => {
                  const active = reasonId === r.id;
                  const isSolvedCorrect = solved && r.isCorrect;
                  return (
                    <button
                      key={r.id}
                      id={`btn-md-s5-reason-${idx}`}
                      data-testid={`md-s5-reason-${idx}`}
                      data-correct={r.isCorrect ? 'true' : 'false'}
                      type="button"
                      disabled={solved}
                      aria-pressed={active}
                      onClick={() => {
                        setReasonId(r.id);
                        setFeedback(null);
                      }}
                      className={`pit-btn text-left px-4 py-2.5 rounded-2xl border-2 font-bold text-sm lg:text-base cursor-pointer ${
                        isSolvedCorrect
                          ? 'bg-emerald-50 text-emerald-950 border-emerald-500'
                          : active
                            ? 'bg-amber-800 text-white border-amber-950'
                            : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-amber-50'
                      }`}
                    >
                      {r.text}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 1b：故事線索排除推理 */}
        {stepIdx === 1 && round.classicTask.kind === 'deduction' && (
          <div
            data-testid="md-s5-deduction"
            data-correct-card={round.classicTask.task.correctCardId}
            className="w-full max-w-5xl bg-white rounded-3xl border-2 border-amber-300 p-3.5 xl:p-4 shadow-sm space-y-2.5"
          >
            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl px-3.5 py-2 flex items-center gap-2 flex-wrap">
              {round.classicTask.task.clues.map((clue, idx) => (
                <span
                  key={idx}
                  className="text-xs lg:text-sm font-black bg-white text-amber-950 border border-amber-300 px-3 py-1 rounded-xl"
                >
                  {clue}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {round.classicTask.task.cards.map((card) => {
                const isEliminated = eliminatedIds.includes(card.id);
                const isPicked = selectedCardId === card.id;
                const isCorrect =
                  round.classicTask.kind === 'deduction' &&
                  card.id === round.classicTask.task.correctCardId;

                return (
                  <div
                    key={card.id}
                    data-testid={`md-s5-card-${card.id}`}
                    data-eliminated={isEliminated ? 'true' : 'false'}
                    data-correct={isCorrect ? 'true' : 'false'}
                    className={`rounded-2xl border-2 p-3 flex flex-col justify-between gap-2 transition-all ${
                      solved && isCorrect
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                        : isEliminated
                          ? 'bg-slate-100 border-slate-300 grayscale opacity-65'
                          : isPicked
                            ? 'bg-amber-50 border-amber-800 shadow-[0_3px_0_#92400e]'
                            : 'bg-white border-slate-300'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3
                          className={`text-base font-black text-slate-900 ${
                            isEliminated ? 'line-through text-slate-500' : ''
                          }`}
                        >
                          {card.name}
                        </h3>
                        <span className="text-[11px] font-black bg-amber-100 text-amber-950 px-2.5 py-0.5 rounded-full">
                          {isEliminated ? '已排除' : card.roleTag}
                        </span>
                      </div>
                      <p className="text-xs xl:text-sm font-bold text-slate-700 leading-snug">
                        ・{card.clueA}
                      </p>
                      <p className="text-xs xl:text-sm font-bold text-slate-700 leading-snug">
                        ・{card.clueB}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        data-testid={`md-s5-elim-${card.id}`}
                        type="button"
                        disabled={solved}
                        onClick={() => toggleEliminateCard(card.id)}
                        className={`touch-target flex-1 px-3 py-2 rounded-xl border-2 text-xs lg:text-sm font-black flex items-center justify-center gap-1 cursor-pointer ${
                          isEliminated
                            ? 'bg-slate-700 text-white border-slate-900'
                            : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
                        }`}
                      >
                        <Ban className="w-4 h-4 shrink-0" />
                        <span>{isEliminated ? '取消排除' : '標記排除'}</span>
                      </button>

                      <button
                        data-testid={`md-s5-pick-${card.id}`}
                        type="button"
                        disabled={solved}
                        onClick={() => pickDeductionCard(card.id)}
                        className={`touch-target flex-1 px-3 py-2 rounded-xl border-2 text-xs lg:text-sm font-black flex items-center justify-center gap-1 cursor-pointer ${
                          isPicked
                            ? 'bg-amber-800 text-white border-amber-950'
                            : 'bg-amber-50 text-amber-950 border-amber-400 hover:bg-amber-100'
                        }`}
                      >
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{isPicked ? '已選定真身' : '選為真身'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2：壓軸課文核心推論 */}
        {stepIdx === 2 && (
          <div
            data-testid="md-s5-inference"
            className="w-full max-w-4xl bg-white rounded-3xl border-2 border-amber-400 p-4 xl:p-6 shadow-sm space-y-3.5"
          >
            <div className="rounded-2xl bg-slate-900 text-amber-200 px-5 py-3 border border-amber-500/60 flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
              <p className="text-base xl:text-xl font-black tracking-wide">
                {round.inferenceTask.quoteBanner}
              </p>
            </div>

            <p className="text-base xl:text-lg font-extrabold text-slate-900 leading-relaxed px-1">
              {round.inferenceTask.scenario}
            </p>

            <div className="flex flex-col gap-2.5">
              {round.inferenceTask.options.map((opt, idx) => {
                const isSelected = selectedInferenceId === opt.id;
                const isWrongTry = !solved && wrongInferenceId === opt.id;
                const isSolvedCorrect = solved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-s5-inf-${idx}`}
                    data-testid={`md-s5-inf-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedInferenceId(opt.id);
                      if (wrongInferenceId && wrongInferenceId !== opt.id) {
                        setWrongInferenceId(null);
                      }
                      setFeedback(null);
                    }}
                    className={`pit-btn w-full rounded-2xl border-2 px-4 py-3 text-left flex items-center gap-3 cursor-pointer disabled:cursor-default ${
                      isSolvedCorrect
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950'
                        : isWrongTry
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950'
                          : isSelected
                            ? 'bg-amber-100/85 border-amber-800 ring-2 ring-amber-300 text-slate-950'
                            : 'bg-slate-50 hover:bg-amber-50/50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 tabular-nums-mono ${
                        isSolvedCorrect
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-amber-800 text-white'
                            : 'bg-slate-800 text-amber-300'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-sm lg:text-base xl:text-lg font-bold leading-snug flex-1">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
