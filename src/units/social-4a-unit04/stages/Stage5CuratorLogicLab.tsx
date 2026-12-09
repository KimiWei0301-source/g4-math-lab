import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Ban,
  CalendarDays,
  Check,
  GitBranch,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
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
import {
  evaluateCalendarPlan,
  type CalendarEventId,
  type CalendarPlanEvalResult,
} from '../../../utils/socialUnit04Engine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { StorybookFrame, type StorybookTone } from '../../social-shared/StorybookFrame';
import { CommitteeReviewMeterSvg, EditorMythSvg } from '../components/CalendarVisuals';
import { SOCIAL_UNIT04_STAGES } from '../data/stages';
import {
  generateSocialUnit04Stage5DynamicRound,
  type Soc4Stage5DynamicRound,
} from '../utils/socialUnit04Generator';

/**
 * 關卡 5【家鄉策展總監邏輯挑戰室】（動態 5 選 3 題型輪替池）：
 * 100% 保留原有 3 種題型，每輪動態組成 3 大任務：
 * 1. 新思維機制（矛盾法庭 ↔ 因果骨牌排序，相鄰輪次優先切換）
 * 2. 既有經典邏輯題（菜鳥編輯抓錯偵探 或 神祕節日線索推理 隨機抽 1 題）
 * 3. 家鄉年度文化月曆總監（開放式非唯一解；按「提交文化委員會審查」前絕不自動幫算總預算與分數！）
 */
export const Stage5CuratorLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = SOCIAL_UNIT04_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const hasCustomRng = Boolean(rngProp);
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<Soc4Stage5DynamicRound>(() => {
    const lastKind = hasCustomRng ? undefined : readLastCausalThinkingKind(unit.id);
    const created = generateSocialUnit04Stage5DynamicRound(rng, { lastNewKind: lastKind });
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

  // 既有經典題：(a) 菜鳥編輯抓錯偵探
  const [verdict, setVerdict] = useState<'correct' | 'wrong' | null>(null);
  const [reasonId, setReasonId] = useState<string | null>(null);

  // 既有經典題：(b) 神祕節日排除法
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  // 壓軸：(c) 年度文化月曆總監（按「提交文化委員會審查」前絕不自動代算）
  const [selectedEventIds, setSelectedEventIds] = useState<CalendarEventId[]>([]);
  const [curatorEval, setCuratorEval] = useState<CalendarPlanEvalResult | null>(null);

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
    setSelectedEventIds([]);
    setCuratorEval(null);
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

  const pickMysteryCard = (cardId: string) => {
    if (solved) return;
    setEliminatedIds((prev) => prev.filter((id) => id !== cardId));
    setSelectedCardId(cardId);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const toggleEvent = (eventId: CalendarEventId) => {
    if (solved) return;
    setSelectedEventIds((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
    // 只要變更勾選立即清除舊審查結算，絕不提前代算總分或預算
    setCuratorEval(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSubmit = () => {
    if (solved) return;

    // Phase 0：新思維機制（矛盾法庭 或 因果骨牌排序）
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
          markMistake(unit.id, stageMeta.id, `soc4_s5_cd_${cd.templateId}`);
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
        markMistake(unit.id, stageMeta.id, `soc4_s5_cc_${cc.templateId}_${ev.reasonKey}`);
      }
      setFeedback(fb.text);
      setFeedbackTone(fb.tone);
      return;
    }

    // Phase 1：既有經典邏輯題（抓錯偵探 或 神祕節日線索推理）
    if (stepIdx === 1) {
      if (round.classicTask.kind === 'myth') {
        const myth = round.classicTask.task;
        if (!verdict || !reasonId) {
          setFeedback('請先判斷菜鳥編輯寫的稿子「對／錯」，並選出 1 個合理反駁理由再送出喔！');
          setFeedbackTone('hint');
          return;
        }
        if (verdict === myth.expectedVerdict && reasonId === myth.correctReasonId) {
          setSolved(true);
          setFeedback('審稿破案成功！你用精準的曆法與多元文化常識成功糾正了菜鳥編輯的誤解！');
          setFeedbackTone('success');
        } else {
          markMistake(unit.id, stageMeta.id, `soc4_s5_myth_${myth.mythKind}`);
          setFeedback(
            verdict !== myth.expectedVerdict
              ? '再仔細讀一次菜鳥編輯的草稿喔！回想農曆變動、各族祭儀、時鐘作息或觀禮規範，他的說法有錯誤喔！'
              : '你抓到編輯寫錯了！再對比 3 個理由，哪一句才符合正確的曆法與文化常識？'
          );
          setFeedbackTone('hint');
        }
        return;
      }

      const elim = round.classicTask.task;
      if (!selectedCardId) {
        setFeedback('請先對照所有線索（可點「標記排除」灰化淘汰），再點「選為真身」鎖定答案！');
        setFeedbackTone('hint');
        return;
      }
      if (selectedCardId === elim.correctCardId) {
        const winner = elim.cards.find((c) => c.id === selectedCardId);
        setSolved(true);
        setFeedback(`線索推理滿分！唯一符合所有線索的神祕節日就是「${winner?.name ?? ''}」！`);
        setFeedbackTone('success');
      } else {
        const picked = elim.cards.find((c) => c.id === selectedCardId);
        markMistake(unit.id, stageMeta.id, `soc4_s5_elim_${elim.id}`);
        setFeedback(
          `「${picked?.name ?? '這張卡片'}」沒有完全符合上面的每一條線索喔！試試先點「標記排除」逐一檢查文化來源、曆法與季節！`
        );
        setFeedbackTone('hint');
      }
      return;
    }

    // stepIdx === 2：家鄉年度文化月曆總監（按「提交文化委員會審查」後才檢核公布）
    if (selectedEventIds.length === 0) {
      setFeedback('請至少勾選 1 項年度文化活動，自己算好總經費與分數後再提交審查喔！');
      setFeedbackTone('hint');
      return;
    }

    const spec = round.curatorTask.spec;
    const evalRes = evaluateCalendarPlan(selectedEventIds, spec);
    setCuratorEval(evalRes);

    if (evalRes.isValid) {
      setSolved(true);
      setFeedback(
        `文化委員會一致通過！總經費 ${evalRes.totalCost} 萬元（上限 ${spec.budgetLimit} 萬）、文化教育 ${evalRes.totalEdu} 分、多元包容 ${evalRes.totalInclusion} 分，打造出最棒的家鄉年度月曆！`
      );
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, 'soc4_s5_curator_failed');
      const issues: string[] = [];
      if (evalRes.hitCultureTrap) {
        issues.push('勾選了「取消文化介紹改成純抽獎商業特賣會」，失去文化教育核心意義，委員會退回修正');
      }
      if (!evalRes.meetsBudget) {
        issues.push(`總經費 ${evalRes.totalCost} 萬元超過上限 ${spec.budgetLimit} 萬元`);
      }
      if (!evalRes.meetsEdu) {
        issues.push(`文化教育 ${evalRes.totalEdu} 分未達門檻 ${spec.minEduScore} 分`);
      }
      if (!evalRes.meetsInclusion) {
        issues.push(`多元包容 ${evalRes.totalInclusion} 分未達門檻 ${spec.minInclusionScore} 分`);
      }
      setFeedback(`審查尚未通過：${issues.join('；')}。調整活動組合再重新心算提交！`);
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
    const fresh = generateSocialUnit04Stage5DynamicRound(rng, {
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
  const classicStepChip = round.classicTask.kind === 'myth' ? '2. 抓錯偵探' : '2. 節日排除';
  const stepChips = [newStepChip, classicStepChip, '3. 年度月曆'] as const;

  const currentMissionTitle =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? `因果骨牌排序：${round.newTask.chainTitle}`
        : `矛盾法庭：${round.newTask.caseTitle}`
      : stepIdx === 1
        ? round.classicTask.task.title
        : round.curatorTask.title;

  const currentStory =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? '依序點擊下方 4 張文化作息步驟卡排入第 1～4 步骨牌軌道，想清楚先因後果再按「推倒骨牌驗證！」'
        : '交叉比對 A、B、C、D 四張節慶策展線索卡，點出互相打架的 2 張卡，並選出正確的白話理由！'
      : stepIdx === 1
        ? round.classicTask.kind === 'myth'
          ? round.classicTask.task.editorClaim
          : round.classicTask.task.story
        : round.curatorTask.story;

  const submitLabel =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? '推倒骨牌驗證！'
        : '送出矛盾判決'
      : stepIdx === 1
        ? round.classicTask.kind === 'myth'
          ? '送出審稿報告'
          : '揭曉神祕節日'
        : '提交文化委員會審查';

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
                    ? 'bg-rose-800 text-white border-rose-950'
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
                id="btn-reset-soc4-stage5"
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
                id="btn-submit-soc4-stage5"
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
                  <CalendarDays className="w-5 h-5" />
                )}
                <span>{submitLabel}</span>
              </button>
            ) : (
              <button
                id="btn-next-soc4-stage5"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < 2 ? '進入下一道策展挑戰' : '領取策展總監金盃！'}
                </span>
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
                  本輪動態 5 選 3：{newStepChip} ➔ {classicStepChip} ➔ 3. 年度月曆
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
              ruleHeading="家鄉策展總監最高規律"
              successTag="過關成功・成為家鄉策展總監！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="soc4-s5-root"
        data-new-kind={round.newKind}
        data-classic-slot={round.classicSlot}
        className="w-full flex justify-center"
      >
        {/* Phase 0：新思維題（因果骨牌排序 ↔ 矛盾法庭） */}
        {stepIdx === 0 && (
          <div className="w-full max-w-5xl">
            {round.newTask.kind === 'causal_domino' ? (
              <CausalDominoGame
                question={round.newTask}
                slots={thinking.dominoSlots}
                flaggedSlotIndex={thinking.dominoFlaggedSlotIndex}
                solved={solved}
                accentTheme="rose"
                idPrefix="soc4"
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
                accentTheme="rose"
                idPrefix="soc4"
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

        {/* Phase 1：既有經典邏輯題（抓錯偵探 或 神祕節日線索推理） */}
        {stepIdx === 1 && round.classicTask.kind === 'myth' && (
          <div
            data-testid="soc4-s5-myth"
            data-myth-kind={round.classicTask.task.mythKind}
            className="w-full max-w-4xl bg-white rounded-3xl border-2 border-rose-300 p-4 shadow-sm space-y-3"
          >
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-rose-50/90 border-2 border-rose-200 rounded-2xl p-3">
              <EditorMythSvg mythKind={round.classicTask.task.mythKind} />
              <div className="space-y-2.5 flex-1">
                <p className="text-base lg:text-lg font-black text-slate-900 leading-snug">
                  {round.classicTask.task.editorClaim}
                </p>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <button
                    data-testid="soc4-s5-verdict-correct"
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setVerdict('correct');
                      setFeedback(null);
                    }}
                    className={`pit-btn px-5 py-2 rounded-xl border-2 font-black text-base cursor-pointer ${
                      verdict === 'correct'
                        ? 'bg-sky-600 text-white border-sky-800'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-sky-50'
                    }`}
                  >
                    編輯寫得對
                  </button>
                  <button
                    data-testid="soc4-s5-verdict-wrong"
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setVerdict('wrong');
                      setFeedback(null);
                    }}
                    className={`pit-btn px-5 py-2 rounded-xl border-2 font-black text-base cursor-pointer ${
                      verdict === 'wrong'
                        ? 'bg-rose-700 text-white border-rose-900'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-rose-100'
                    }`}
                  >
                    編輯寫錯了！我要糾正
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-black text-slate-700">選出最合理的反駁理由：</div>
              <div className="grid grid-cols-1 gap-2">
                {round.classicTask.task.reasons.map((r, idx) => {
                  const active = reasonId === r.id;
                  return (
                    <button
                      key={r.id}
                      data-testid={`soc4-s5-reason-${idx}`}
                      data-correct={r.isCorrect ? 'true' : 'false'}
                      type="button"
                      disabled={solved}
                      onClick={() => {
                        setReasonId(r.id);
                        setFeedback(null);
                      }}
                      className={`pit-btn text-left px-4 py-2.5 rounded-2xl border-2 font-bold text-sm lg:text-base cursor-pointer ${
                        active
                          ? 'bg-rose-800 text-white border-rose-950'
                          : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-rose-50'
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

        {stepIdx === 1 && round.classicTask.kind === 'elimination' && (
          <div
            data-testid="soc4-s5-elimination"
            data-correct-card={round.classicTask.task.correctCardId}
            className="w-full max-w-5xl bg-white rounded-3xl border-2 border-rose-300 p-3.5 shadow-sm space-y-2.5"
          >
            <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl px-3.5 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                {round.classicTask.task.clues.map((clue) => (
                  <span
                    key={clue.predicateKey}
                    className="text-xs lg:text-sm font-black bg-white text-rose-950 border border-rose-300 px-3 py-1 rounded-xl"
                  >
                    {clue.text}
                  </span>
                ))}
              </div>
              <StorybookFrame
                assetKey="u4SeasonalWheel"
                alt="四季節慶時鐘輪小徽章"
                className="hidden md:block w-[68px] h-[38px] rounded-lg border border-rose-300 shrink-0"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {round.classicTask.task.cards.map((card) => {
                const isEliminated = eliminatedIds.includes(card.id);
                const isPicked = selectedCardId === card.id;
                const isCorrect =
                  round.classicTask.kind === 'elimination' &&
                  card.id === round.classicTask.task.correctCardId;
                return (
                  <div
                    key={card.id}
                    data-testid={`soc4-s5-card-${card.id}`}
                    data-eliminated={isEliminated ? 'true' : 'false'}
                    data-correct={isCorrect ? 'true' : 'false'}
                    className={`rounded-2xl border-2 p-3 flex flex-col justify-between gap-2 transition-all ${
                      isEliminated
                        ? 'bg-slate-100 border-slate-300 grayscale opacity-65'
                        : isPicked
                          ? 'bg-rose-50 border-rose-800 shadow-[0_3px_0_#881337]'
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
                        {isEliminated ? (
                          <span
                            data-testid={`soc4-s5-elim-badge-${card.id}`}
                            className="text-[11px] font-black bg-slate-600 text-white px-2.5 py-0.5 rounded-full"
                          >
                            已排除
                          </span>
                        ) : (
                          <span className="text-[11px] font-black bg-rose-100 text-rose-950 px-2.5 py-0.5 rounded-full">
                            {card.originLabel}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap text-xs font-extrabold">
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-200">
                          {card.calendarLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-amber-50 text-amber-950 border border-amber-200">
                          {card.seasonLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-teal-50 text-teal-900 border border-teal-200">
                          {card.featureLabel}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        data-testid={`soc4-s5-elim-${card.id}`}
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
                        data-testid={`soc4-s5-pick-${card.id}`}
                        type="button"
                        disabled={solved}
                        onClick={() => pickMysteryCard(card.id)}
                        className={`touch-target flex-1 px-3 py-2 rounded-xl border-2 text-xs lg:text-sm font-black flex items-center justify-center gap-1 cursor-pointer ${
                          isPicked
                            ? 'bg-rose-800 text-white border-rose-950'
                            : 'bg-rose-50 text-rose-950 border-rose-400 hover:bg-rose-100'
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

        {/* Phase 2：家鄉年度文化月曆總監（提交審查前絕不自動幫算總預算與分數！） */}
        {stepIdx === 2 && (
          <div
            data-testid="soc4-s5-curator"
            data-spec={JSON.stringify(round.curatorTask.spec)}
            className="w-full max-w-5xl bg-white rounded-3xl border-2 border-rose-300 p-3.5 shadow-sm space-y-2.5"
          >
            <div className="bg-slate-900 text-white rounded-2xl px-4 py-1.5 flex items-center justify-between gap-2 flex-wrap text-xs lg:text-sm font-black">
              <span className="text-amber-300">
                預算上限：{round.curatorTask.spec.budgetLimit} 萬元
              </span>
              <span className="text-teal-300">
                文化教育：至少 {round.curatorTask.spec.minEduScore} 分
              </span>
              <span className="text-sky-300">
                多元包容：至少 {round.curatorTask.spec.minInclusionScore} 分
              </span>
              <span className="text-rose-300">紅線守則：不可取消文化介紹</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_230px] gap-3 items-center">
              {/* 左側：5 張候選活動卡（僅列出單項數值，絕不自動加總） */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {round.curatorTask.spec.proposals.map((prop) => {
                  const picked = selectedEventIds.includes(prop.id);
                  return (
                    <button
                      key={prop.id}
                      data-testid={`soc4-s5-prop-${prop.id}`}
                      data-trap={prop.isCultureTrap ? 'true' : 'false'}
                      type="button"
                      disabled={solved}
                      onClick={() => toggleEvent(prop.id)}
                      className={`pit-btn text-left rounded-2xl border-2 px-3 py-2 flex flex-col justify-between gap-1 cursor-pointer ${
                        picked
                          ? 'bg-rose-800 text-white border-rose-950 shadow-[0_3px_0_#4c0519]'
                          : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-rose-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-black leading-tight">{prop.name}</span>
                        <span
                          className={`text-[11px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                            picked
                              ? 'bg-amber-300 text-slate-950'
                              : 'bg-white text-slate-600 border border-slate-300'
                          }`}
                        >
                          {picked ? '已勾選' : '點選納入'}
                        </span>
                      </div>
                      <p
                        className={`text-[11px] font-bold leading-snug ${
                          picked ? 'text-rose-100' : 'text-slate-600'
                        }`}
                      >
                        {prop.shortDesc}
                      </p>
                      <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-black tabular-nums-mono">
                        <span
                          className={`px-2 py-0.5 rounded-md ${
                            picked ? 'bg-rose-950/70 text-amber-200' : 'bg-amber-100 text-amber-950'
                          }`}
                        >
                          預算 {prop.cost} 萬
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md ${
                            picked ? 'bg-teal-950/70 text-teal-200' : 'bg-teal-100 text-teal-950'
                          }`}
                        >
                          教育 +{prop.eduScore}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md ${
                            picked ? 'bg-sky-950/70 text-sky-200' : 'bg-sky-100 text-sky-950'
                          }`}
                        >
                          包容 +{prop.inclusionScore}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 右側：多元節慶月曆願景繪本（送審前維持待機中性濾鏡）＋審查儀表 */}
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                {(() => {
                  const visionTone: StorybookTone = !curatorEval
                    ? 'neutral'
                    : curatorEval.isValid
                      ? 'bright'
                      : 'muted';
                  return (
                    <StorybookFrame
                      testId="soc4-s5-curator-vision"
                      assetKey="u4MulticulturalFestivals"
                      alt="多元文化族群共融慶典與感恩聚會願景水彩插畫"
                      tone={visionTone}
                      caption={
                        !curatorEval
                          ? '策展願景：等待送審'
                          : curatorEval.isValid
                            ? '繽紛共融・教育包容雙贏'
                            : '願景未達標・調整活動'
                      }
                      className="w-[220px] h-[108px] xl:h-[124px] rounded-2xl border-2 border-rose-300 shadow-xs"
                    />
                  );
                })()}

                <CommitteeReviewMeterSvg
                  isValid={curatorEval ? curatorEval.isValid : null}
                  hitTrap={curatorEval?.hitCultureTrap}
                  className="w-[220px] h-[78px] xl:h-[88px]"
                />

                {curatorEval ? (
                  <div
                    data-testid="soc4-s5-curator-eval"
                    className={`w-full rounded-2xl border-2 p-2 text-xs font-black space-y-0.5 ${
                      curatorEval.isValid
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                        : 'bg-amber-50 border-amber-400 text-amber-950'
                    }`}
                  >
                    <div className="flex items-center gap-1 text-xs xl:text-sm">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>本次審查結算：</span>
                    </div>
                    <div className="tabular-nums-mono">
                      總經費：{curatorEval.totalCost} 萬（上限 {round.curatorTask.spec.budgetLimit} 萬）
                    </div>
                    <div className="tabular-nums-mono">
                      文化教育：{curatorEval.totalEdu} 分（門檻 {round.curatorTask.spec.minEduScore}）
                    </div>
                    <div className="tabular-nums-mono">
                      多元包容：{curatorEval.totalInclusion} 分（門檻{' '}
                      {round.curatorTask.spec.minInclusionScore}）
                    </div>
                  </div>
                ) : (
                  <div
                    data-testid="soc4-s5-curator-standby"
                    className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 p-2 text-xs font-bold text-slate-600 leading-snug"
                  >
                    先自己加總所選活動的預算與分數，按下「提交文化委員會審查」才會公布檢核結果喔！（有多種成功搭配）
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
