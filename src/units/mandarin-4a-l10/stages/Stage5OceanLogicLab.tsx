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
import { MANDARIN_L10_STAGES } from '../data/stages';
import {
  evaluateL10Stage5Decision,
  evaluateL10Stage5Deduction,
  evaluateL10Stage5Myth,
  generateMandarinL10Stage5Round,
  type MandarinL10Stage5DynamicRound,
} from '../mandarinL10Engine';

/**
 * 第 5 關｜海洋保育邏輯挑戰室（動態 5 選 3）
 * - Step 0：直接復用共用思維元件（CausalDominoGame 因果骨牌 ↔ ContradictionCourtGame 海洋矛盾法庭，相鄰輪次優先切換）
 * - Step 1：海洋小報導抓錯偵探 ↔ 海底檔案線索排除（隨機抽 1 題）
 * - Step 2：壓軸「生生不息」護海決策思辨
 * - 嚴格零中文 TTS、零紅叉、零巢狀 <button>、零 SVG <title> tooltip
 */
export const Stage5OceanLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = MANDARIN_L10_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const hasCustomRng = Boolean(rngProp);
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<MandarinL10Stage5DynamicRound>(() => {
    const lastKind = hasCustomRng ? undefined : readLastCausalThinkingKind(unit.id);
    const created = generateMandarinL10Stage5Round(rng, { lastNewKind: lastKind });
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

  // Step 1a: 海洋小報導抓錯偵探
  const [verdict, setVerdict] = useState<'correct' | 'wrong' | null>(null);
  const [reasonId, setReasonId] = useState<string | null>(null);

  // Step 1b: 海底檔案線索排除
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  // Step 2: 壓軸護海決策思辨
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
          markMistake(unit.id, stageMeta.id, `md_l10_s5_domino_${cd.templateId}`);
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
        markMistake(unit.id, stageMeta.id, `md_l10_s5_court_${cc.templateId}_${res.reasonKey}`);
      }
      setFeedback(fb.text);
      setFeedbackTone(fb.tone);
      return;
    }

    if (stepIdx === 1) {
      if (round.classicTask.kind === 'ocean_myth') {
        const res = evaluateL10Stage5Myth(round.classicTask, verdict, reasonId);
        if (res.passed) {
          setSolved(true);
          setFeedback(res.feedback);
          setFeedbackTone('success');
        } else {
          markMistake(unit.id, stageMeta.id, `md_l10_s5_myth_${round.classicTask.id}`);
          setFeedback(res.feedback);
          setFeedbackTone('hint');
        }
        return;
      }

      const res = evaluateL10Stage5Deduction(round.classicTask, selectedCardId);
      if (res.passed) {
        setSolved(true);
        setFeedback(res.feedback);
        setFeedbackTone('success');
      } else {
        markMistake(unit.id, stageMeta.id, `md_l10_s5_ded_${round.classicTask.id}`);
        setFeedback(res.feedback);
        setFeedbackTone('hint');
      }
      return;
    }

    const res = evaluateL10Stage5Decision(round.decisionTask, selectedDecId);
    if (res.passed) {
      setWrongDecId(null);
      setSolved(true);
      setFeedback(res.feedback);
      setFeedbackTone('success');
    } else {
      if (selectedDecId) {
        setWrongDecId(selectedDecId);
        markMistake(unit.id, stageMeta.id, `md_l10_s5_dec_${round.decisionTask.id}`);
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
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateMandarinL10Stage5Round(rng, {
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

  const step0Label = round.newTask.kind === 'causal_domino' ? '1. 因果骨牌' : '1. 矛盾法庭';
  const step1Label =
    round.classicTask.kind === 'ocean_myth' ? '2. 抓錯偵探' : '2. 線索推理';
  const stepChips = [step0Label, step1Label, '3. 護海決策'] as const;

  const compactPrompt =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? '依故事與科學的「因為 ➔ 所以」先後順序排滿 4 張骨牌，再按「推倒骨牌驗證！」檢查因果鏈！'
        : '交叉比對 A、B、C、D 四張海洋觀察紀錄卡，點出互相矛盾的 2 張並選出白話理由！'
      : stepIdx === 1
        ? round.classicTask.kind === 'ocean_myth'
          ? '先判斷海洋小報導說得對還是錯，再選出符合《海中的熱帶雨林》事實的理由！'
          : round.classicTask.prompt
        : round.decisionTask.prompt;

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
      bottomControls={
        <div className="w-full flex items-center justify-between gap-2 flex-wrap">
          <div className="hidden md:flex items-center gap-1.5">
            {stepChips.map((label, idx) => (
              <span
                key={label}
                className={`text-xs font-black px-2.5 py-1 rounded-full border whitespace-nowrap ${
                  idx === stepIdx
                    ? 'bg-cyan-700 text-white border-cyan-950'
                    : idx < stepIdx
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}
              >
                {label}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            {!solved && stepIdx === 0 && (
              <button
                id="btn-md-l10-s5-reset"
                data-testid="md-l10-s5-reset"
                type="button"
                onClick={() => {
                  if (round.newTask.kind === 'causal_domino') {
                    thinking.resetDomino();
                  } else {
                    thinking.resetCcSelection();
                  }
                  setFeedback('已清空本題作答，可以重新排列或比對線索囉！');
                  setFeedbackTone('info');
                }}
                className="pit-btn px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-700 border-2 border-slate-300 font-black text-sm xl:text-base flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{round.newTask.kind === 'causal_domino' ? '全部重排' : '重設本題'}</span>
              </button>
            )}

            {!solved ? (
              <button
                id="btn-md-l10-s5-submit"
                data-testid="md-l10-s5-submit"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-cyan-700 hover:bg-cyan-600 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#155e75] flex items-center gap-2 cursor-pointer"
              >
                {stepIdx === 0 && round.newTask.kind === 'causal_domino' ? (
                  <GitBranch className="w-5 h-5" />
                ) : stepIdx === 0 ? (
                  <Scale className="w-5 h-5" />
                ) : (
                  <Check className="w-5 h-5" />
                )}
                <span>
                  {stepIdx === 0 && round.newTask.kind === 'causal_domino'
                    ? '推倒骨牌驗證！'
                    : stepIdx === 0
                      ? '送出矛盾判決'
                      : '送出邏輯推理'}
                </span>
              </button>
            ) : (
              <button
                id="btn-md-l10-s5-next"
                data-testid="md-l10-s5-next"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base xl:text-lg shadow-[0_4px_0_#047857] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx < 2 ? '進入下一道思辨' : '領取海洋熱帶雨林金盃！'}</span>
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
              title="海洋保育邏輯挑戰室（動態 5 選 3）"
              onStart={() => setShowMission(false)}
            >
              <p>
                壓軸終極挑戰！每一輪動態輪換「<strong>珊瑚白化／護海因果骨牌</strong>」或「
                <strong>海洋矛盾法庭</strong>」，接著進入「小報導抓錯／線索排除」，最後用「
                <strong>息息相關、生生不息</strong>」精神選出最佳護海決策！
              </p>
              <p>先看清楚證詞內容與因果先後再送出，答錯不洩答並立刻給你針對性思考線索！</p>
            </MissionCard>
          )}
          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="海洋熱帶雨林守護總結"
              successTag="全課通關・榮獲海洋熱帶雨林金盃！"
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
              onBackToHub={onBackToHub}
            />
          )}
        </>
      }
    >
      <div
        data-testid="md-l10-s5-root"
        data-step={stepIdx}
        data-new-kind={round.newKind}
        data-classic-kind={round.classicTask.kind}
        className="w-full max-w-[1120px] mx-auto"
      >
        {stepIdx === 0 ? (
          round.newTask.kind === 'causal_domino' ? (
            <CausalDominoGame
              question={round.newTask}
              slots={thinking.dominoSlots}
              flaggedSlotIndex={thinking.dominoFlaggedSlotIndex}
              solved={solved}
              accentTheme="teal"
              idPrefix="md-l10"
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
              question={round.newTask}
              selectedClueIds={thinking.ccSelectedClues}
              selectedReasonId={thinking.ccSelectedReasonId}
              solved={solved}
              accentTheme="teal"
              idPrefix="md-l10"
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
          )
        ) : stepIdx === 1 ? (
          round.classicTask.kind === 'ocean_myth' ? (
            <div data-testid="md-l10-s5-myth" className="flex flex-col gap-3">
              <section className="bg-white rounded-3xl border-2 border-cyan-300 shadow-sm px-5 py-4 space-y-3">
                <div className="flex items-center gap-2 text-cyan-950 font-black text-sm xl:text-base">
                  <Search className="w-4 h-4 text-cyan-700" />
                  <span>海洋小報導事實查核</span>
                </div>
                <p className="rounded-2xl bg-cyan-50/75 border border-cyan-200 px-4 py-3 text-base lg:text-lg xl:text-xl font-black text-slate-900 leading-relaxed">
                  {round.classicTask.statement}
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    id="btn-md-l10-s5-verdict-correct"
                    data-testid="md-l10-s5-verdict-correct"
                    type="button"
                    aria-pressed={verdict === 'correct'}
                    disabled={solved}
                    onClick={() => {
                      setVerdict('correct');
                      setFeedback(null);
                    }}
                    className={`pit-btn min-h-[54px] rounded-2xl border-2 px-4 py-2.5 font-black text-base cursor-pointer ${
                      verdict === 'correct'
                        ? 'bg-emerald-600 text-white border-emerald-800'
                        : 'bg-white text-slate-800 border-slate-300 hover:border-emerald-500'
                    }`}
                  >
                    說得完全正確
                  </button>
                  <button
                    id="btn-md-l10-s5-verdict-wrong"
                    data-testid="md-l10-s5-verdict-wrong"
                    type="button"
                    aria-pressed={verdict === 'wrong'}
                    disabled={solved}
                    onClick={() => {
                      setVerdict('wrong');
                      setFeedback(null);
                    }}
                    className={`pit-btn min-h-[54px] rounded-2xl border-2 px-4 py-2.5 font-black text-base cursor-pointer ${
                      verdict === 'wrong'
                        ? 'bg-amber-600 text-white border-amber-800'
                        : 'bg-white text-slate-800 border-slate-300 hover:border-amber-500'
                    }`}
                  >
                    有錯誤・需更正
                  </button>
                </div>
              </section>

              <section className="flex flex-col gap-2">
                {round.classicTask.reasons.map((r, idx) => {
                  const isSelected = reasonId === r.id;
                  const isSolvedCorrect = solved && r.isCorrect;
                  return (
                    <button
                      key={r.id}
                      id={`btn-md-l10-s5-reason-${idx}`}
                      data-testid={`md-l10-s5-reason-${idx}`}
                      data-correct={r.isCorrect ? 'true' : 'false'}
                      type="button"
                      aria-pressed={isSelected}
                      disabled={solved}
                      onClick={() => {
                        setReasonId(r.id);
                        setFeedback(null);
                      }}
                      className={`pit-btn min-h-[56px] rounded-2xl border-2 px-4 py-2.5 text-left flex items-center gap-3 cursor-pointer ${
                        isSolvedCorrect
                          ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                          : isSelected
                            ? 'bg-cyan-50 border-cyan-600 ring-2 ring-cyan-200'
                            : 'bg-white border-slate-300 hover:border-cyan-400'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 ${
                          isSolvedCorrect
                            ? 'bg-emerald-600 text-white'
                            : isSelected
                              ? 'bg-cyan-700 text-white'
                              : 'bg-slate-800 text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-sm lg:text-base font-black text-slate-900 leading-snug">
                        {r.text}
                      </span>
                    </button>
                  );
                })}
              </section>
            </div>
          ) : (
            <div
              data-testid="md-l10-s5-deduction"
              data-correct-card={round.classicTask.correctCardId}
              className="flex flex-col gap-3"
            >
              <section className="bg-white rounded-3xl border-2 border-cyan-300 shadow-sm px-5 py-3.5 space-y-2">
                <div className="flex items-center gap-2 text-cyan-950 font-black text-sm xl:text-base">
                  <Search className="w-4 h-4 text-cyan-700" />
                  <span>海底研究檔案線索（先排除不符的卡片，再鎖定主角）</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {round.classicTask.clues.map((clue, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-cyan-50/80 border border-cyan-200 px-3.5 py-2 text-sm xl:text-base font-black text-slate-900"
                    >
                      {clue}
                    </div>
                  ))}
                </div>
              </section>

              <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(() => {
                  const dedTask = round.classicTask;
                  return dedTask.cards.map((card) => {
                    const isElim = eliminatedIds.includes(card.id);
                    const isPicked = selectedCardId === card.id;
                    const isCorrect = card.id === dedTask.correctCardId;

                  return (
                    <div
                      key={card.id}
                      data-testid={`md-l10-s5-card-${card.id}`}
                      data-correct={isCorrect ? 'true' : 'false'}
                      className={`rounded-3xl border-2 p-4 flex flex-col justify-between gap-3 transition-all ${
                        solved && isCorrect
                          ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                          : isPicked
                            ? 'bg-cyan-50 border-cyan-600 ring-2 ring-cyan-200'
                            : isElim
                              ? 'bg-slate-100 border-dashed border-slate-300 opacity-65'
                              : 'bg-white border-slate-300'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div
                          className={`text-lg xl:text-xl font-black ${
                            isElim ? 'line-through text-slate-400' : 'text-slate-950'
                          }`}
                        >
                          {card.title}
                        </div>
                        <p className="text-xs xl:text-sm font-bold text-slate-600 leading-relaxed">
                          {card.traits}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          data-testid={`md-l10-s5-elim-${card.id}`}
                          disabled={solved}
                          onClick={() => handleToggleEliminate(card.id)}
                          className={`touch-target rounded-xl border-2 px-2 py-2 text-xs xl:text-sm font-black flex items-center justify-center gap-1 cursor-pointer ${
                            isElim
                              ? 'bg-slate-700 text-white border-slate-900'
                              : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
                          }`}
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>{isElim ? '已排除' : '排除'}</span>
                        </button>
                        <button
                          type="button"
                          data-testid={`md-l10-s5-pick-${card.id}`}
                          disabled={solved}
                          onClick={() => handlePickCard(card.id)}
                          className={`touch-target rounded-xl border-2 px-2 py-2 text-xs xl:text-sm font-black flex items-center justify-center gap-1 cursor-pointer ${
                            isPicked
                              ? 'bg-cyan-700 text-white border-cyan-900'
                              : 'bg-white text-cyan-900 border-cyan-300 hover:bg-cyan-50'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{isPicked ? '已鎖定' : '鎖定此卡'}</span>
                        </button>
                      </div>
                    </div>
                  );
                  });
                })()}
              </section>
            </div>
          )
        ) : (
          /* Step 2：壓軸「生生不息」護海決策思辨 */
          <div data-testid="md-l10-s5-decision" className="flex flex-col gap-3">
            <section className="bg-white rounded-3xl border-2 border-emerald-300 shadow-sm px-5 xl:px-6 py-4 space-y-2">
              <div className="flex items-center gap-2 text-emerald-900 font-black text-sm xl:text-base">
                <Lightbulb className="w-4 h-4 text-emerald-600" />
                <span>護海思辨：讓海中的熱帶雨林「生生不息」</span>
              </div>
              <p className="rounded-2xl bg-emerald-50/75 border border-emerald-200 px-4 py-3 text-base lg:text-lg xl:text-xl font-black text-slate-900 leading-relaxed">
                {round.decisionTask.scenario}
              </p>
            </section>

            <section className="flex flex-col gap-2.5">
              {round.decisionTask.options.map((opt, idx) => {
                const isSelected = selectedDecId === opt.id;
                const isWrong = wrongDecId === opt.id && !solved;
                const isSolvedCorrect = solved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    id={`btn-md-l10-s5-dec-${idx}`}
                    data-testid={`md-l10-s5-dec-${idx}`}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-flagged={isWrong ? 'true' : 'false'}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={solved}
                    onClick={() => {
                      setSelectedDecId(opt.id);
                      if (wrongDecId && wrongDecId !== opt.id) setWrongDecId(null);
                      setFeedback(null);
                      setFeedbackTone('info');
                    }}
                    className={`pit-btn min-h-[64px] xl:min-h-[76px] rounded-2xl border-2 px-4 xl:px-5 py-2.5 text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                      isSolvedCorrect
                        ? 'bg-emerald-50 border-emerald-500 shadow-[0_4px_0_#059669] ring-2 ring-emerald-300'
                        : isWrong
                          ? 'bg-amber-50 border-amber-500 shadow-[0_4px_0_#d97706] ring-2 ring-amber-300'
                          : isSelected
                            ? 'bg-cyan-50 border-cyan-600 shadow-[0_4px_0_#0e7490] ring-2 ring-cyan-300'
                            : 'bg-white border-slate-300 hover:border-cyan-500 hover:bg-cyan-50/40 shadow-[0_4px_0_#cbd5e1]'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-xl font-black text-base flex items-center justify-center shrink-0 ${
                        isSolvedCorrect
                          ? 'bg-emerald-600 text-white'
                          : isSelected
                            ? 'bg-cyan-700 text-white'
                            : 'bg-slate-800 text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm lg:text-base xl:text-lg font-black text-slate-900 leading-snug">
                        {opt.label}
                      </div>
                      <div className="text-xs xl:text-sm font-bold text-slate-600 mt-0.5">
                        {opt.detail}
                      </div>
                    </div>
                    {isSolvedCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full shrink-0">
                        <Sparkles className="w-3.5 h-3.5" />
                        最佳方案
                      </span>
                    )}
                    {isWrong && (
                      <span className="text-xs font-black text-amber-900 bg-amber-200/80 px-2.5 py-1 rounded-full shrink-0">
                        再想一想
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
