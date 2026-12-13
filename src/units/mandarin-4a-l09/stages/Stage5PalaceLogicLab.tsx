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
import { MANDARIN_L09_STAGES } from '../data/stages';
import {
  evaluateL09Stage5Deduction,
  evaluateL09Stage5Myth,
  evaluateL09Stage5Teamwork,
  generateMandarinL09Stage5Round,
  type MandarinL09Stage5DynamicRound,
} from '../mandarinL09Engine';

/**
 * 第 5 關｜王宮議事廳邏輯挑戰室（動態 5 選 3）
 * - Step 0：直接復用共用思維元件（CausalDominoGame 因果骨牌 ↔ ContradictionCourtGame 矛盾法庭，相鄰輪次優先切換）
 * - Step 1：小劇場劇評抓錯偵探 ↔ 王宮王子特質線索排除（隨機抽 1 題）
 * - Step 2：壓軸「各有所長思辨」（真實校園團隊合作情境判斷）
 * - 嚴格零中文 TTS、零紅叉、零巢狀 <button>、零 SVG <title> tooltip
 */
export const Stage5PalaceLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L09_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const hasCustomRng = Boolean(rngProp);
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<MandarinL09Stage5DynamicRound>(() => {
    const lastKind = hasCustomRng ? undefined : readLastCausalThinkingKind(unit.id);
    const created = generateMandarinL09Stage5Round(rng, { lastNewKind: lastKind });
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

  // Step 1a: 抓錯偵探
  const [verdict, setVerdict] = useState<'correct' | 'wrong' | null>(null);
  const [reasonId, setReasonId] = useState<string | null>(null);

  // Step 1b: 王子線索排除
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  // Step 2: 各有所長思辨
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [wrongTeamId, setWrongTeamId] = useState<string | null>(null);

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
    setSelectedTeamId(null);
    setWrongTeamId(null);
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
          markMistake(unit.id, stageMeta.id, `md_l09_s5_cd_${cd.templateId}`);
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
        markMistake(unit.id, stageMeta.id, `md_l09_s5_cc_${cc.templateId}_${ev.reasonKey}`);
      }
      setFeedback(fb.text);
      setFeedbackTone(fb.tone);
      return;
    }

    if (stepIdx === 1) {
      if (round.classicTask.kind === 'myth') {
        const ev = evaluateL09Stage5Myth(round.classicTask.task, verdict, reasonId);
        if (ev.passed) {
          setSolved(true);
          setFeedback(ev.feedback);
          setFeedbackTone('success');
        } else {
          if (ev.reasonKey !== 'incomplete') {
            markMistake(
              unit.id,
              stageMeta.id,
              `md_l09_s5_myth_${round.classicTask.task.id}_${ev.reasonKey}`
            );
          }
          setFeedback(ev.feedback);
          setFeedbackTone('hint');
        }
        return;
      }

      const ev = evaluateL09Stage5Deduction(round.classicTask.task, selectedCardId);
      if (ev.passed) {
        setSolved(true);
        setFeedback(ev.feedback);
        setFeedbackTone('success');
      } else {
        if (ev.reasonKey === 'wrong_card') {
          markMistake(unit.id, stageMeta.id, `md_l09_s5_ded_${round.classicTask.task.id}`);
        }
        setFeedback(ev.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const ev = evaluateL09Stage5Teamwork(round.teamworkTask, selectedTeamId);
    if (ev.passed) {
      setWrongTeamId(null);
      setSolved(true);
      setFeedback(ev.feedback);
      setFeedbackTone('success');
    } else {
      if (ev.reasonKey === 'wrong_option' && selectedTeamId) {
        setWrongTeamId(selectedTeamId);
        markMistake(unit.id, stageMeta.id, `md_l09_s5_team_${round.teamworkTask.id}`);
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
    const fresh = generateMandarinL09Stage5Round(rng, {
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
  const stepChips = [newStepChip, classicStepChip, '3. 各有所長思辨'] as const;

  const currentMissionTitle =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? `故事因果骨牌：${round.newTask.chainTitle}`
        : `王宮矛盾法庭：${round.newTask.caseTitle}`
      : stepIdx === 1
        ? round.classicTask.task.title
        : round.teamworkTask.title;

  const currentStory =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? '依故事的「因為 ➔ 所以」先後順序排滿 4 張骨牌，再按「推倒骨牌驗證！」檢查因果鏈！'
        : '交叉比對 A、B、C、D 四張王宮證詞卡，點出互相打架的 2 張卡，並選出正確的白話理由！'
      : stepIdx === 1
        ? round.classicTask.kind === 'myth'
          ? round.classicTask.task.reporterClaim
          : round.classicTask.task.story
        : round.teamworkTask.scenario;

  const submitLabel =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? '推倒骨牌驗證！'
        : '送出矛盾判決'
      : stepIdx === 1
        ? round.classicTask.kind === 'myth'
          ? '送出劇評判決'
          : '鎖定推理真身'
        : '送出團結思辨';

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
                    ? 'bg-indigo-800 text-white border-indigo-950'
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
                id="btn-md-l09-s5-reset"
                data-testid="md-l09-s5-reset"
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
                id="btn-md-l09-s5-submit"
                data-testid="md-l09-s5-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-lg shadow-[0_4px_0_#312e81] flex items-center gap-2 cursor-pointer"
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
                id="btn-md-l09-s5-next"
                data-testid="md-l09-s5-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx < 2 ? '進入下一道議事思辨' : '領取十箭同心王冠金盃！'}</span>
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
                  本輪動態 5 選 3：{newStepChip} ➔ {classicStepChip} ➔ 3. 各有所長思辨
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
              ruleHeading="王宮議事廳・十箭同心金盃箴言"
              successTag="過關成功・榮獲十箭同心王冠金盃！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l09-s5-root"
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
                accentTheme="indigo"
                idPrefix="md-l09"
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
                accentTheme="indigo"
                idPrefix="md-l09"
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

        {/* Step 1a：劇評抓錯偵探 */}
        {stepIdx === 1 && round.classicTask.kind === 'myth' && (
          <div
            data-testid="md-l09-s5-myth"
            className="w-full max-w-4xl bg-white rounded-3xl border-2 border-indigo-300 p-4 xl:p-5 shadow-sm space-y-3"
          >
            <div className="bg-indigo-50/90 border-2 border-indigo-200 rounded-2xl p-4 space-y-3">
              <p className="text-base lg:text-lg font-black text-slate-900 leading-snug">
                {round.classicTask.task.reporterClaim}
              </p>
              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  id="btn-md-l09-s5-verdict-correct"
                  data-testid="md-l09-s5-verdict-correct"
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
                  劇評寫對了
                </button>
                <button
                  id="btn-md-l09-s5-verdict-wrong"
                  data-testid="md-l09-s5-verdict-wrong"
                  type="button"
                  disabled={solved}
                  aria-pressed={verdict === 'wrong'}
                  onClick={() => {
                    setVerdict('wrong');
                    setFeedback(null);
                  }}
                  className={`pit-btn px-5 py-2.5 rounded-xl border-2 font-black text-base cursor-pointer ${
                    verdict === 'wrong'
                      ? 'bg-indigo-800 text-white border-indigo-950'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-indigo-100'
                  }`}
                >
                  劇評寫錯了！我要糾正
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
                      id={`btn-md-l09-s5-reason-${idx}`}
                      data-testid={`md-l09-s5-reason-${idx}`}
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
                            ? 'bg-indigo-800 text-white border-indigo-950'
                            : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-indigo-50'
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

        {/* Step 1b：王宮人物線索排除 */}
        {stepIdx === 1 && round.classicTask.kind === 'deduction' && (
          <div
            data-testid="md-l09-s5-deduction"
            data-correct-card={round.classicTask.task.correctCardId}
            className="w-full max-w-5xl bg-white rounded-3xl border-2 border-indigo-300 p-3.5 xl:p-4 shadow-sm space-y-2.5"
          >
            <div className="bg-indigo-50 border-2 border-indigo-200 rounded-2xl px-3.5 py-2 flex items-center gap-2 flex-wrap">
              {round.classicTask.task.clues.map((clue, idx) => (
                <span
                  key={idx}
                  className="text-xs lg:text-sm font-black bg-white text-indigo-950 border border-indigo-300 px-3 py-1 rounded-xl"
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
                    data-testid={`md-l09-s5-card-${card.id}`}
                    data-eliminated={isEliminated ? 'true' : 'false'}
                    data-correct={isCorrect ? 'true' : 'false'}
                    className={`rounded-2xl border-2 p-3 flex flex-col justify-between gap-2 transition-all ${
                      solved && isCorrect
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                        : isEliminated
                          ? 'bg-slate-100 border-slate-300 grayscale opacity-65'
                          : isPicked
                            ? 'bg-indigo-50 border-indigo-800 shadow-[0_3px_0_#312e81]'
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
                        <span className="text-[11px] font-black bg-indigo-100 text-indigo-950 px-2.5 py-0.5 rounded-full">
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
                        data-testid={`md-l09-s5-elim-${card.id}`}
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
                        data-testid={`md-l09-s5-pick-${card.id}`}
                        type="button"
                        disabled={solved}
                        onClick={() => pickDeductionCard(card.id)}
                        className={`touch-target flex-1 px-3 py-2 rounded-xl border-2 text-xs lg:text-sm font-black flex items-center justify-center gap-1 cursor-pointer ${
                          isPicked
                            ? 'bg-indigo-800 text-white border-indigo-950'
                            : 'bg-indigo-50 text-indigo-950 border-indigo-400 hover:bg-indigo-100'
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

        {/* Step 2：壓軸各有所長思辨 */}
        {stepIdx === 2 && (
          <div
            data-testid="md-l09-s5-teamwork"
            className="w-full max-w-4xl bg-white rounded-3xl border-2 border-indigo-400 p-4 xl:p-6 shadow-sm space-y-3.5"
          >
            <div className="rounded-2xl bg-slate-900 text-amber-200 px-5 py-3 border border-indigo-500/60 flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
              <p className="text-base xl:text-xl font-black tracking-wide">
                {round.teamworkTask.quoteBanner}
              </p>
            </div>

            <p className="text-base xl:text-lg font-extrabold text-slate-900 leading-relaxed px-1">
              {round.teamworkTask.scenario}
            </p>

            <div className="flex flex-col gap-2.5">
              {round.teamworkTask.options.map((opt, idx) => {
                const isSelected = selectedTeamId === opt.id;
                const isWrongTry = !solved && wrongTeamId === opt.id;
                const isSolvedCorrect = solved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-l09-s5-team-${idx}`}
                    data-testid={`md-l09-s5-team-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedTeamId(opt.id);
                      if (wrongTeamId && wrongTeamId !== opt.id) {
                        setWrongTeamId(null);
                      }
                      setFeedback(null);
                    }}
                    className={`pit-btn w-full rounded-2xl border-2 px-4 py-3 text-left flex items-center gap-3 cursor-pointer disabled:cursor-default ${
                      isSolvedCorrect
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950'
                        : isWrongTry
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950'
                          : isSelected
                            ? 'bg-indigo-100/85 border-indigo-800 ring-2 ring-indigo-300 text-slate-950'
                            : 'bg-slate-50 hover:bg-indigo-50/50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 tabular-nums-mono ${
                        isSolvedCorrect
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-indigo-800 text-white'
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
