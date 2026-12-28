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
import { MANDARIN_4B_L01_STAGES } from '../data/stages';
import {
  evaluateL01Stage5Decision,
  evaluateL01Stage5Deduction,
  evaluateL01Stage5Myth,
  generateMandarin4bL01Stage5Round,
  type Mandarin4bL01Stage5DynamicRound,
} from '../mandarin4bL01Engine';

/**
 * 第 5 關｜稻田生態邏輯挑戰室（動態 6 選 3）
 * - Step 0：直接復用共用思維元件（CausalDominoGame 稻田因果骨牌 ↔ ContradictionCourtGame 稻田矛盾法庭）
 * - Step 1：自然農法／語文迷思抓錯 ↔ 稻田檔案線索推理（隨機抽 1 題）
 * - Step 2：壓軸生態農法與友善土地思辨
 * - 嚴格零中文 TTS、零紅叉、零巢狀 <button>、零 SVG <title> tooltip；所有 markMistake 皆使用註冊迷思標籤
 */
export const Stage5PaddyLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_4B_L01_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const hasCustomRng = Boolean(rngProp);
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<Mandarin4bL01Stage5DynamicRound>(() => {
    const lastKind = hasCustomRng ? undefined : readLastCausalThinkingKind(unit.id);
    const created = generateMandarin4bL01Stage5Round(rng, { lastNewKind: lastKind });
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

  // Step 1a: 迷思抓錯
  const [verdict, setVerdict] = useState<'correct' | 'wrong' | null>(null);
  const [reasonId, setReasonId] = useState<string | null>(null);

  // Step 1b: 稻田檔案線索推理
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  // Step 2: 生態農法壓軸思辨
  const [selectedDecId, setSelectedDecId] = useState<string | null>(null);
  const [wrongDecId, setWrongDecId] = useState<string | null>(null);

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
    setSelectedDecId(null);
    setWrongDecId(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleToggleEliminate = (cardId: string) => {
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

  const handlePickCard = (cardId: string) => {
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
        const res = evaluateCausalDominoOrder(cd, thinking.dominoSlots);
        const fb = buildCausalDominoFeedback(cd, res);
        if (res.passed) {
          thinking.setDominoFlaggedSlotIndex(null);
          setSolved(true);
        } else if (res.reasonKey === 'wrong_order') {
          thinking.setDominoFlaggedSlotIndex(res.firstWrongIndex);
          markMistake(unit.id, stageMeta.id, 'l01_s5_domino_order');
        }
        setFeedback(fb.text);
        setFeedbackTone(fb.tone);
        return;
      }

      const cc = round.newTask;
      const res = evaluateContradictionCourt(
        cc,
        thinking.ccSelectedClues,
        thinking.ccSelectedReasonId
      );
      const fb = buildContradictionCourtFeedback(cc, res);
      if (res.passed) {
        setSolved(true);
      } else if (res.reasonKey !== 'incomplete_clues' && res.reasonKey !== 'missing_reason') {
        markMistake(unit.id, stageMeta.id, 'l01_s5_court_conflict');
      }
      setFeedback(fb.text);
      setFeedbackTone(fb.tone);
      return;
    }

    if (stepIdx === 1) {
      if (round.classicTask.kind === 'paddy_myth') {
        const res = evaluateL01Stage5Myth(round.classicTask, verdict, reasonId);
        if (res.passed) {
          setSolved(true);
          setFeedback(res.feedback);
          setFeedbackTone('success');
        } else {
          markMistake(unit.id, stageMeta.id, round.classicTask.misconceptionTag);
          setFeedback(res.feedback);
          setFeedbackTone('hint');
        }
        return;
      }

      const res = evaluateL01Stage5Deduction(round.classicTask, selectedCardId);
      if (res.passed) {
        setSolved(true);
        setFeedback(res.feedback);
        setFeedbackTone('success');
      } else {
        if (selectedCardId) {
          markMistake(unit.id, stageMeta.id, round.classicTask.misconceptionTag);
        }
        setFeedback(res.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const res = evaluateL01Stage5Decision(round.decisionTask, selectedDecId);
    if (res.passed) {
      setWrongDecId(null);
      setSolved(true);
      setFeedback(res.feedback);
      setFeedbackTone('success');
      markComplete(unit.id, stageMeta.id);
    } else {
      if (selectedDecId) {
        setWrongDecId(selectedDecId);
        markMistake(unit.id, stageMeta.id, round.decisionTask.misconceptionTag);
      }
      setFeedback(res.feedback);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < 2) {
      setStepIdx((prev) => (prev + 1) as 0 | 1 | 2);
      resetStepState();
    } else {
      setShowRule(true);
    }
  };

  const handleResetCurrent = () => {
    if (solved) return;
    if (stepIdx === 0) {
      if (round.newTask.kind === 'causal_domino') {
        thinking.resetDomino();
      } else {
        thinking.resetCcSelection();
      }
    } else {
      resetStepState();
    }
    setFeedback('已清空本題選擇，可以重新推敲一次！');
    setFeedbackTone('info');
  };

  const handleReplay = () => {
    const nextRound = generateMandarin4bL01Stage5Round(rng, {
      lastNewKind: lastNewKindRef.current,
      excludeSignatures: seenSignaturesRef.current,
    });
    lastNewKindRef.current = nextRound.newKind;
    seenSignaturesRef.current.add(nextRound.newTask.signature);
    seenSignaturesRef.current.add(nextRound.signature);
    if (!hasCustomRng) {
      writeLastCausalThinkingKind(unit.id, nextRound.newKind);
    }
    setRound(nextRound);
    setStepIdx(0);
    resetStepState();
    setShowRule(false);
  };

  const stepLabels: [string, string, string] = [
    round.newKind === 'causal_domino' ? '1. 稻田骨牌' : '1. 矛盾法庭',
    round.classicTask.kind === 'paddy_myth' ? '2. 迷思抓錯' : '2. 線索推理',
    '3. 生態思辨',
  ];

  const compactPrompt =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? round.newTask.chainTitle
        : '交叉比對 A、B、C、D 四張稻田紀錄卡，點出互相矛盾的 2 張並選出白話理由！'
      : stepIdx === 1
        ? round.classicTask.kind === 'paddy_myth'
          ? '讀一讀這段說法：先判斷對錯，再選出最合理的一句白話理由！'
          : round.classicTask.prompt
        : round.decisionTask.prompt;

  const submitLabel =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? '驗證骨牌因果'
        : '送出矛盾判決'
      : stepIdx === 1
        ? round.classicTask.kind === 'paddy_myth'
          ? '送出抓錯結果'
          : '鎖定檔案目標'
        : '確認農法方案';

  const dedTask = round.classicTask.kind === 'paddy_deduction' ? round.classicTask : null;

  return (
    <StageLayout
      unit={unit}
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
                歡迎進入壓軸挑戰室！每輪動態抽出 3 項高階思維任務：
                <strong className="text-emerald-700">稻田因果骨牌／稻田矛盾法庭</strong>、
                <strong className="text-lime-700">迷思抓錯／檔案線索推理</strong> 與{' '}
                <strong className="text-amber-700">友善土地生態農法思辨</strong>。
              </p>
              <p className="text-sm text-slate-600">
                運用清晰邏輯推理與自然農法精神，點亮壓軸大滿貫——金穗稻間鴨生態金盃！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplay}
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
                    ? 'bg-emerald-700 text-white border-emerald-700'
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
                id="btn-md-4b-l01-s5-reset"
                data-testid="md-4b-l01-s5-reset"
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
                id="btn-md-4b-l01-s5-submit"
                data-testid="md-4b-l01-s5-submit"
                type="button"
                onClick={handleSubmit}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                {stepIdx === 0 && round.newKind === 'causal_domino' ? (
                  <GitBranch className="w-5 h-5" />
                ) : stepIdx === 0 ? (
                  <Scale className="w-5 h-5" />
                ) : (
                  <Check className="w-5 h-5" />
                )}
                <span>{submitLabel}</span>
              </button>
            ) : (
              <button
                id="btn-md-4b-l01-s5-next"
                data-testid="md-4b-l01-s5-next"
                type="button"
                onClick={handleNext}
                className="touch-target pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base xl:text-lg font-black flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx === 2 ? '領取金穗稻間鴨生態金盃' : '前往下一關卡任務'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="md-4b-l01-s5-root"
        data-step-idx={stepIdx}
        data-new-kind={round.newKind}
        className="w-full max-w-6xl h-full flex flex-col justify-center"
      >
        {/* Step 0: 直接復用共用因果骨牌或矛盾法庭 */}
        {stepIdx === 0 && round.newTask.kind === 'causal_domino' && (
          <CausalDominoGame
            question={round.newTask}
            accentTheme="emerald"
            idPrefix="md-4b-l01"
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
        )}

        {stepIdx === 0 && round.newTask.kind === 'contradiction_court' && (
          <ContradictionCourtGame
            question={round.newTask}
            accentTheme="emerald"
            idPrefix="md-4b-l01"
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

        {/* Step 1a: 自然農法／語文迷思抓錯 */}
        {stepIdx === 1 && round.classicTask.kind === 'paddy_myth' && (
          <div
            data-testid="md-4b-l01-s5-myth"
            className="w-full max-w-5xl mx-auto flex flex-col gap-3"
          >
            <section className="bg-white rounded-3xl border-2 border-emerald-300 shadow-sm px-5 py-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-emerald-700 px-3 py-1 rounded-full">
                  <Search className="w-3.5 h-3.5" />
                  <span>{round.classicTask.badgeLabel}</span>
                </span>
                <span className="text-xs font-black text-slate-600">第一步：先判斷說法對錯</span>
              </div>

              <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 px-4 py-3 text-base xl:text-lg font-black text-slate-900">
                {round.classicTask.statementQuote}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    { id: 'correct', label: '這段說法完全正確' },
                    { id: 'wrong', label: '這段說法有問題！' },
                  ] as const
                ).map((item) => {
                  const active = verdict === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`btn-md-4b-l01-s5-verdict-${item.id}`}
                      data-testid={`md-4b-l01-s5-verdict-${item.id}`}
                      type="button"
                      disabled={solved}
                      onClick={() => {
                        setVerdict(item.id);
                        setFeedback(null);
                        setFeedbackTone('info');
                      }}
                      className={`touch-target pit-btn rounded-2xl border-2 px-4 py-2.5 text-sm xl:text-base font-black cursor-pointer transition-all ${
                        active
                          ? 'bg-emerald-700 text-white border-emerald-800 shadow-[0_3px_0_#14532d]'
                          : 'bg-white text-slate-800 border-slate-300 hover:border-emerald-500'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="bg-white rounded-3xl border-2 border-slate-200 px-5 py-3 space-y-2">
              <div className="text-xs xl:text-sm font-black text-slate-700">
                第二步：選出最合理的一句白話理由（三選一）
              </div>
              <div className="flex flex-col gap-2">
                {round.classicTask.reasons.map((r, idx) => {
                  const active = reasonId === r.id;
                  const isCorrectShown =
                    solved &&
                    round.classicTask.kind === 'paddy_myth' &&
                    r.id === round.classicTask.correctReasonId;
                  return (
                    <button
                      key={r.id}
                      id={`btn-md-4b-l01-s5-myth-reason-${idx}`}
                      data-testid={`md-4b-l01-s5-myth-reason-${idx}`}
                      data-reason-id={r.id}
                      type="button"
                      disabled={solved}
                      onClick={() => {
                        setReasonId(r.id);
                        setFeedback(null);
                        setFeedbackTone('info');
                      }}
                      className={`touch-target rounded-2xl border-2 px-4 py-2.5 text-left flex items-center gap-3 cursor-pointer transition-all ${
                        isCorrectShown
                          ? 'bg-emerald-50 border-emerald-600'
                          : active
                            ? 'bg-emerald-50 border-emerald-700'
                            : 'bg-slate-50 border-slate-200 hover:border-emerald-400'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${
                          isCorrectShown
                            ? 'bg-emerald-600 text-white'
                            : active
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-900 text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-sm xl:text-base font-bold text-slate-900">{r.text}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* Step 1b: 稻田檔案線索推理（零巢狀 button） */}
        {stepIdx === 1 && dedTask && (
          <div
            data-testid="md-4b-l01-s5-deduction"
            className="w-full max-w-5xl mx-auto flex flex-col gap-3"
          >
            <section className="bg-white rounded-3xl border-2 border-lime-300 shadow-sm px-5 py-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-lime-700 px-3 py-1 rounded-full">
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>{dedTask.badgeLabel}</span>
                </span>
                <span className="text-xs font-bold text-slate-500">
                  可先按右側「排除」刪除不合檔案，再點選唯一目標
                </span>
              </div>
              <ul className="space-y-1 text-sm xl:text-base font-black text-slate-900">
                {dedTask.clues.map((clue) => (
                  <li
                    key={clue}
                    className="rounded-xl bg-lime-50/80 border border-lime-200 px-3.5 py-1.5"
                  >
                    {clue}
                  </li>
                ))}
              </ul>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {dedTask.cards.map((card, idx) => {
                const isElim = eliminatedIds.includes(card.id);
                const isSelected = selectedCardId === card.id;
                const isCorrectShown = solved && card.id === dedTask.correctCardId;

                return (
                  <div
                    key={card.id}
                    data-testid={`md-4b-l01-s5-ded-card-${idx}`}
                    data-card-id={card.id}
                    className={`rounded-2xl border-2 p-3 flex items-center justify-between gap-3 transition-all ${
                      isCorrectShown
                        ? 'bg-emerald-50 border-emerald-600'
                        : isSelected
                          ? 'bg-emerald-50 border-emerald-700 shadow-xs'
                          : isElim
                            ? 'bg-slate-100 border-slate-200 opacity-60'
                            : 'bg-white border-slate-300'
                    }`}
                  >
                    <button
                      id={`btn-md-4b-l01-s5-ded-pick-${idx}`}
                      data-testid={`md-4b-l01-s5-ded-pick-${idx}`}
                      data-card-id={card.id}
                      type="button"
                      disabled={solved}
                      onClick={() => handlePickCard(card.id)}
                      className="touch-target flex-1 text-left cursor-pointer"
                    >
                      <div
                        className={`text-base xl:text-lg font-black ${
                          isElim ? 'line-through text-slate-500' : 'text-slate-950'
                        }`}
                      >
                        {card.title}
                      </div>
                      <div className="text-xs font-bold text-slate-600">{card.subtitle}</div>
                    </button>

                    <button
                      id={`btn-md-4b-l01-s5-ded-elim-${idx}`}
                      data-testid={`md-4b-l01-s5-ded-elim-${idx}`}
                      type="button"
                      disabled={solved}
                      onClick={() => handleToggleEliminate(card.id)}
                      className={`touch-target px-3 py-2 rounded-xl border text-xs font-black flex items-center gap-1 shrink-0 cursor-pointer ${
                        isElim
                          ? 'bg-slate-700 text-white border-slate-700'
                          : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
                      }`}
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>{isElim ? '已排除' : '排除'}</span>
                    </button>
                  </div>
                );
              })}
            </section>
          </div>
        )}

        {/* Step 2: 壓軸生態農法思辨 */}
        {stepIdx === 2 && (
          <div
            data-testid="md-4b-l01-s5-decision"
            className="w-full max-w-5xl mx-auto flex flex-col gap-3"
          >
            <section className="bg-white rounded-3xl border-2 border-emerald-300 shadow-sm px-6 py-4 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-white bg-emerald-700 px-3 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{round.decisionTask.badgeLabel}</span>
                </span>
                <span className="text-xs xl:text-sm font-black text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  友善土地・稻鴨共生
                </span>
              </div>
              <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 px-5 py-3 text-lg xl:text-xl font-black text-slate-900">
                情境：{round.decisionTask.scenario}
              </div>
            </section>

            <section className="flex flex-col gap-2.5">
              {round.decisionTask.options.map((opt, idx) => {
                const isSelected = selectedDecId === opt.id;
                const isWrongMarked = wrongDecId === opt.id;
                const isCorrectShown = solved && opt.id === round.decisionTask.correctOptionId;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-4b-l01-s5-dec-${idx}`}
                    data-testid={`md-4b-l01-s5-dec-${idx}`}
                    data-option-id={opt.id}
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setSelectedDecId(opt.id);
                      if (wrongDecId !== opt.id) setWrongDecId(null);
                      setFeedback(null);
                      setFeedbackTone('info');
                    }}
                    className={`touch-target pit-btn rounded-2xl border-2 px-5 py-3 xl:py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer transition-all ${
                      isCorrectShown
                        ? 'bg-emerald-50 border-emerald-600 shadow-[0_3px_0_#059669]'
                        : isWrongMarked
                          ? 'bg-amber-50 border-amber-500 shadow-[0_3px_0_#d97706]'
                          : isSelected
                            ? 'bg-emerald-50 border-emerald-700 shadow-[0_3px_0_#15803d]'
                            : 'bg-white border-slate-300 hover:border-emerald-500 shadow-[0_3px_0_#cbd5e1]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl text-sm font-black flex items-center justify-center shrink-0 ${
                          isCorrectShown
                            ? 'bg-emerald-600 text-white'
                            : isSelected
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-900 text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-base xl:text-lg font-black text-slate-950 leading-snug">
                          {opt.label}
                        </div>
                        <div className="text-xs xl:text-sm font-bold text-slate-600">
                          {opt.detail}
                        </div>
                      </div>
                    </div>
                    {isWrongMarked && (
                      <span className="text-xs font-black text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full shrink-0">
                        再想想
                      </span>
                    )}
                    {isCorrectShown && (
                      <span className="text-xs font-black text-emerald-900 bg-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                        農法滿分
                      </span>
                    )}
                  </button>
                );
              })}
            </section>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
