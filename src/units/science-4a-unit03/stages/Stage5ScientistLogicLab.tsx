import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  GitBranch,
  Minus,
  Plus,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  Zap,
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
  ALL_LIGHT_POSITIONS,
  evaluateTownPowerPlan,
  LIGHT_POSITION_META,
  traceMysteryBoxExit,
  type BoxPort,
  type LightPosition,
  type MirrorAngle,
  type PowerFacilityId,
  type TownPowerCounts,
  type TownPowerEvalResult,
} from '../../../utils/lightOpticsEngine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import {
  EnergySourceSvg,
  MysteryBoxSvg,
  MythIllustrationSvg,
  ShadowBenchSvg,
} from '../components/OpticsVisuals';
import { SCIENCE_UNIT03_STAGES } from '../data/stages';
import {
  generateScienceUnit03Stage5DynamicRound,
  type Sci3Stage5DynamicRound,
} from '../utils/scienceUnit03Generator';

const INITIAL_COUNTS: TownPowerCounts = {
  solar: 0,
  wind: 0,
  hydro: 0,
  coal: 0,
};

/**
 * 關卡 5【首席科學家邏輯挑戰室】（動態 5 選 3 題型輪替池）：
 * 100% 保留原有 3 種題型，每輪動態組成 3 大任務：
 * 1. 新思維機制（矛盾法庭 ↔ 因果骨牌排序，相鄰輪次優先切換）
 * 2. 既有經典邏輯題（菜鳥助手抓錯偵探 或 暗房光影逆向推理 隨機抽 1 題）
 * 3. 低碳小鎮供電總監（開放式非唯一解；按下檢驗前絕不自動幫算總發電量與總碳排）
 */
export const Stage5ScientistLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = SCIENCE_UNIT03_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const hasCustomRng = Boolean(rngProp);
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<Sci3Stage5DynamicRound>(() => {
    const lastKind = hasCustomRng ? undefined : readLastCausalThinkingKind(unit.id);
    const created = generateScienceUnit03Stage5DynamicRound(rng, { lastNewKind: lastKind });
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

  // 既有經典題：(a) 抓錯偵探狀態
  const [verdict, setVerdict] = useState<'correct' | 'wrong' | null>(null);
  const [reasonId, setReasonId] = useState<string | null>(null);

  // 既有經典題：(b) 暗房逆推狀態
  const [boxMirror, setBoxMirror] = useState<MirrorAngle | null>(null);
  const [revealedBoxMirror, setRevealedBoxMirror] = useState<MirrorAngle | null>(null);
  const [actualBoxExit, setActualBoxExit] = useState<BoxPort | null>(null);
  const [shadowLightChoice, setShadowLightChoice] = useState<LightPosition | null>(null);
  const [revealedShadowLight, setRevealedShadowLight] = useState<LightPosition | null>(null);

  // 壓軸：(c) 低碳小鎮供電總監狀態（絕不於送出前代算）
  const [counts, setCounts] = useState<TownPowerCounts>({ ...INITIAL_COUNTS });
  const [powerEval, setPowerEval] = useState<TownPowerEvalResult | null>(null);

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

  const resetAllStepStates = () => {
    thinking.resetThinkingState();
    setVerdict(null);
    setReasonId(null);
    setBoxMirror(null);
    setRevealedBoxMirror(null);
    setActualBoxExit(null);
    setShadowLightChoice(null);
    setRevealedShadowLight(null);
    setCounts({ ...INITIAL_COUNTS });
    setPowerEval(null);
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

  const adjustFacility = (facId: PowerFacilityId, delta: 1 | -1) => {
    if (solved) return;
    const fac = round.powerTask.spec.facilities.find((f) => f.id === facId);
    if (!fac) return;
    setCounts((prev) => {
      const next = Math.max(0, Math.min(fac.maxCount, prev[facId] + delta));
      return { ...prev, [facId]: next };
    });
    // 調整座數時立刻清除上次檢驗數字，確保按下「啟動小鎮供電檢驗」前絕不自動幫算總和
    setPowerEval(null);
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
          markMistake(unit.id, stageMeta.id, `sci3_s5_cd_${cd.templateId}`);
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
        markMistake(unit.id, stageMeta.id, `sci3_s5_cc_${cc.templateId}_${ev.reasonKey}`);
      }
      setFeedback(fb.text);
      setFeedbackTone(fb.tone);
      return;
    }

    // Phase 1：既有經典邏輯題（抓錯偵探 或 暗房光影逆向推理）
    if (stepIdx === 1) {
      if (round.classicTask.kind === 'myth') {
        const myth = round.classicTask.task;
        if (!verdict || !reasonId) {
          setFeedback('請先判斷菜鳥助手的話「對」還是「錯」，並選出 1 個科學理由再送出喔！');
          setFeedbackTone('hint');
          return;
        }

        if (verdict === myth.expectedVerdict && reasonId === myth.correctReasonId) {
          setSolved(true);
          setFeedback('抓錯偵探成功破案！你一眼識破迷思，還用正確的科學原理說明白了！');
          setFeedbackTone('success');
        } else {
          markMistake(unit.id, stageMeta.id, `stage5_myth_${myth.mythKind}`);
          setFeedback(
            verdict !== myth.expectedVerdict
              ? '再仔細讀讀菜鳥助手的話喔！照我們在實驗室發現的光與能源規律，他的說法其實有矛盾喔！'
              : '你抓到助手說錯了！再檢查一下 3 個科學理由，哪一句才真正符合光直線行進、反射或能源原理？'
          );
          setFeedbackTone('hint');
        }
        return;
      }

      const dr = round.classicTask.task;
      if (dr.subKind === 'mystery_box') {
        if (!boxMirror) {
          setFeedback('請先選擇暗箱裡藏的是「／」斜鏡還是「＼」斜鏡，再按「打開暗箱檢驗」！');
          setFeedbackTone('hint');
          return;
        }
        const actualExit = traceMysteryBoxExit(dr.entryPort, boxMirror);
        setRevealedBoxMirror(boxMirror);
        setActualBoxExit(actualExit);

        if (boxMirror === dr.expectedMirror) {
          setSolved(true);
          setFeedback('暗箱揭密成功！光束碰到這面平面鏡，完美反射到目標出口！');
          setFeedbackTone('success');
        } else {
          markMistake(unit.id, stageMeta.id, 'stage5_darkroom_box_wrong');
          setFeedback(
            '看看掀開暗箱後的橘色光束喔！選這面鏡子會讓光線彈去相反出口，換另一種斜度的平面鏡試試！'
          );
          setFeedbackTone('hint');
        }
      } else {
        if (!shadowLightChoice) {
          setFeedback('請先點選你推理出的光源位置，再按「打開暗箱檢驗」！');
          setFeedbackTone('hint');
          return;
        }
        setRevealedShadowLight(shadowLightChoice);
        if (shadowLightChoice === dr.expectedLightPos) {
          setSolved(true);
          setFeedback(
            `逆向推理成功！開在「${LIGHT_POSITION_META[shadowLightChoice].label}」的光源剛好產生這條影子！`
          );
          setFeedbackTone('success');
        } else {
          markMistake(unit.id, stageMeta.id, 'stage5_darkroom_shadow_wrong');
          setFeedback(
            '對照一下剛點亮的金色光束與地上影子！記得影子一定躲在光源反方向，而且光源越低影子越長喔！'
          );
          setFeedbackTone('hint');
        }
      }
      return;
    }

    // stepIdx === 2：低碳小鎮供電總監
    const spec = round.powerTask.spec;
    const result = evaluateTownPowerPlan(counts, spec);
    setPowerEval(result);

    if (result.isValid) {
      setSolved(true);
      setFeedback(
        `供電檢驗全數通過！總發電 ${result.totalPower} 格、碳排 ${result.totalCarbon}、夜間電力 ${result.nightPower} 格，小鎮日夜穩定又低碳！`
      );
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, 'stage5_power_plan_failed');
      const issues: string[] = [];
      if (!result.meetsPower) {
        issues.push(`總發電只有 ${result.totalPower} 格（需至少 ${spec.minTotalPower} 格）`);
      }
      if (!result.meetsCarbon) {
        issues.push(`總碳排 ${result.totalCarbon} 超標了（上限 ${spec.maxTotalCarbon}）`);
      }
      if (!result.meetsNight) {
        issues.push(
          `晚上沒太陽時非太陽能發電只有 ${result.nightPower} 格（需至少 ${spec.minNightPower} 格，不能只靠太陽能！）`
        );
      }
      if (!result.meetsDiversity) {
        issues.push(`只選了 ${result.renewableTypesUsed} 種再生能源（需至少 ${spec.minRenewableTypes} 種）`);
      }
      if (!result.meetsFacilityCap) {
        issues.push(`總共蓋了 ${result.totalFacilities} 座電廠（空地最多 ${spec.maxTotalFacilities} 座）`);
      }
      setFeedback(`小鎮檢驗還沒過關：${issues.join('；')}。調整一下座數再檢驗！`);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < 2) {
      setStepIdx((prev) => (prev + 1) as 0 | 1 | 2);
      resetAllStepStates();
      setShowMission(true);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateScienceUnit03Stage5DynamicRound(rng, {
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
    resetAllStepStates();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const newStepChip = round.newTask.kind === 'causal_domino' ? '1. 因果骨牌' : '1. 矛盾法庭';
  const classicStepChip = round.classicTask.kind === 'myth' ? '2. 抓錯偵探' : '2. 暗房逆推';
  const stepChips = [newStepChip, classicStepChip, '3. 供電總監'] as const;

  const currentMissionTitle =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? `因果骨牌排序：${round.newTask.chainTitle}`
        : `矛盾法庭：${round.newTask.caseTitle}`
      : stepIdx === 1
        ? round.classicTask.task.title
        : round.powerTask.title;

  const currentStory =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? '依序點擊下方 4 張科學步驟卡排入第 1～4 步骨牌軌道，想清楚先因後果後再按「推倒骨牌驗證！」'
        : '交叉比對 A、B、C、D 四張實驗紀錄卡，點出互相打架的 2 張卡，並選出正確的白話理由！'
      : stepIdx === 1
        ? round.classicTask.kind === 'myth'
          ? round.classicTask.task.assistantClaim
          : round.classicTask.task.story
        : round.powerTask.story;

  const submitLabel =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? '推倒骨牌驗證！'
        : '送出矛盾判決'
      : stepIdx === 1
        ? round.classicTask.kind === 'myth'
          ? '送出偵探報告'
          : '打開暗箱檢驗'
        : '啟動小鎮供電檢驗';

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
                    ? 'bg-teal-700 text-white border-teal-900'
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
                id="btn-reset-sci3-stage5"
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
                id="btn-submit-sci3-stage5"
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
                    <ShieldCheck className="w-5 h-5" />
                  )
                ) : (
                  <Zap className="w-5 h-5" />
                )}
                <span>{submitLabel}</span>
              </button>
            ) : (
              <button
                id="btn-next-sci3-stage5"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < 2 ? '進入下一道邏輯挑戰' : '領取首席科學家金盃！'}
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
                  本輪動態 5 選 3：{newStepChip} ➔ {classicStepChip} ➔ 3. 供電總監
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
              ruleHeading="首席科學家的最高榮譽規律"
              successTag="過關成功・發現科學規律！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="sci3-s5-root"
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
                accentTheme="teal"
                idPrefix="sci3"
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
                accentTheme="teal"
                idPrefix="sci3"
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

        {/* Phase 1：既有經典邏輯題（抓錯偵探 或 暗房光影逆向推理） */}
        {stepIdx === 1 && round.classicTask.kind === 'myth' && (
          <div
            data-testid="sci3-s5-myth"
            data-myth-kind={round.classicTask.task.mythKind}
            className="w-full max-w-4xl bg-white rounded-3xl border-2 border-slate-300 p-4 shadow-sm space-y-3"
          >
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-amber-50/80 border-2 border-amber-200 rounded-2xl p-3">
              <MythIllustrationSvg mythKind={round.classicTask.task.mythKind} />
              <div className="space-y-2.5 flex-1">
                <p className="text-base lg:text-lg font-black text-slate-900 leading-snug">
                  {round.classicTask.task.assistantClaim}
                </p>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <button
                    data-testid="sci3-s5-verdict-correct"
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
                    助手說得對
                  </button>
                  <button
                    data-testid="sci3-s5-verdict-wrong"
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setVerdict('wrong');
                      setFeedback(null);
                    }}
                    className={`pit-btn px-5 py-2 rounded-xl border-2 font-black text-base cursor-pointer ${
                      verdict === 'wrong'
                        ? 'bg-amber-500 text-slate-950 border-amber-700'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-amber-100'
                    }`}
                  >
                    助手說錯了！我要糾正
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-black text-slate-700">選出講得通的科學理由：</div>
              <div className="grid grid-cols-1 gap-2">
                {round.classicTask.task.reasons.map((r, idx) => {
                  const active = reasonId === r.id;
                  return (
                    <button
                      key={r.id}
                      data-testid={`sci3-s5-reason-${idx}`}
                      data-correct={r.isCorrect ? 'true' : 'false'}
                      type="button"
                      disabled={solved}
                      onClick={() => {
                        setReasonId(r.id);
                        setFeedback(null);
                      }}
                      className={`pit-btn text-left px-4 py-2.5 rounded-2xl border-2 font-bold text-sm lg:text-base cursor-pointer ${
                        active
                          ? 'bg-teal-600 text-white border-teal-800'
                          : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-teal-50'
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

        {stepIdx === 1 && round.classicTask.kind === 'darkroom' && (
          <div
            data-testid="sci3-s5-darkroom"
            data-subkind={round.classicTask.task.subKind}
            data-expected={
              round.classicTask.task.subKind === 'mystery_box'
                ? round.classicTask.task.expectedMirror
                : round.classicTask.task.expectedLightPos
            }
            className="w-full max-w-4xl bg-white rounded-3xl border-2 border-slate-300 p-4 shadow-sm flex flex-col items-center gap-3"
          >
            {round.classicTask.task.subKind === 'mystery_box' ? (
              <div className="w-full flex flex-col md:flex-row items-center justify-center gap-6 py-2">
                <MysteryBoxSvg
                  entryPort={round.classicTask.task.entryPort}
                  exitPort={round.classicTask.task.exitPort}
                  revealedMirror={revealedBoxMirror}
                  actualExitPort={actualBoxExit}
                />

                <div className="w-full md:w-72 space-y-3">
                  <div className="text-base font-black text-slate-900">
                    暗箱裡藏的是哪一面平面鏡？
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {(['/', '\\'] as MirrorAngle[]).map((angle) => {
                      const active = boxMirror === angle;
                      return (
                        <button
                          key={angle}
                          data-testid={`sci3-s5-box-mirror-${angle === '/' ? 'slash' : 'backslash'}`}
                          type="button"
                          disabled={solved}
                          onClick={() => {
                            setBoxMirror(angle);
                            setRevealedBoxMirror(null);
                            setActualBoxExit(null);
                            setFeedback(null);
                          }}
                          className={`pit-btn px-5 py-3.5 rounded-2xl border-2 font-black text-lg flex items-center justify-between cursor-pointer ${
                            active
                              ? 'bg-teal-600 text-white border-teal-800 shadow-[0_3px_0_#115e59]'
                              : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-teal-50'
                          }`}
                        >
                          <span>{angle === '/' ? '「／」斜鏡（左下往右上）' : '「＼」斜鏡（左上往右下）'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <ShadowBenchSvg
                  mode="infer_light"
                  selectedLight={shadowLightChoice}
                  shownShadow={round.classicTask.task.shownShadow}
                  revealedLight={revealedShadowLight}
                  onSelectLight={(pos) => {
                    if (solved) return;
                    setShadowLightChoice(pos);
                    setRevealedShadowLight(null);
                    setFeedback(null);
                  }}
                />

                <div className="grid grid-cols-5 gap-2 w-full">
                  {ALL_LIGHT_POSITIONS.map((pos) => {
                    const active = shadowLightChoice === pos;
                    return (
                      <button
                        key={pos}
                        data-testid={`sci3-s5-shadow-${pos}`}
                        type="button"
                        disabled={solved}
                        onClick={() => {
                          setShadowLightChoice(pos);
                          setRevealedShadowLight(null);
                          setFeedback(null);
                        }}
                        className={`pit-btn px-2 py-2 rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer ${
                          active
                            ? 'bg-amber-400 text-slate-950 border-amber-700'
                            : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-amber-50'
                        }`}
                      >
                        {LIGHT_POSITION_META[pos].label}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* Phase 2：低碳小鎮供電總監（開放式非唯一解；送出前絕不代算總和） */}
        {stepIdx === 2 && (
          <div
            data-testid="sci3-s5-power-director"
            data-spec={JSON.stringify(round.powerTask.spec)}
            className="w-full max-w-5xl bg-white rounded-3xl border-2 border-slate-300 p-3.5 shadow-sm space-y-2.5"
          >
            {/* 任務限制門檻列（純規格目標，絕無即時加總數字） */}
            <div className="bg-slate-900 text-white rounded-2xl px-4 py-2 flex items-center justify-between gap-2 flex-wrap text-xs lg:text-sm font-black">
              <span className="text-amber-300">
                電力門檻：至少 {round.powerTask.spec.minTotalPower} 格
              </span>
              <span className="text-emerald-300">
                碳排上限：最多 {round.powerTask.spec.maxTotalCarbon}
              </span>
              <span className="text-sky-300">
                夜間（非太陽能）：至少 {round.powerTask.spec.minNightPower} 格
              </span>
              <span className="text-teal-200">
                至少 {round.powerTask.spec.minRenewableTypes} 種再生能源・最多蓋 {round.powerTask.spec.maxTotalFacilities} 座
              </span>
            </div>

            {/* 4 種能源設施加減操作格（2×2） */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {round.powerTask.spec.facilities.map((fac) => {
                const qty = counts[fac.id];
                return (
                  <div
                    key={fac.id}
                    data-testid={`sci3-s5-fac-${fac.id}`}
                    className={`rounded-2xl border-2 px-4 py-2.5 flex items-center justify-between gap-3 ${
                      fac.isRenewable
                        ? 'bg-emerald-50/55 border-emerald-200'
                        : 'bg-slate-100 border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <EnergySourceSvg energyId={fac.id} className="w-11 h-9 shrink-0" />
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-base font-black text-slate-900">{fac.name}</span>
                          <span
                            className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                              fac.isRenewable
                                ? 'bg-emerald-200 text-emerald-950'
                                : 'bg-slate-300 text-slate-900'
                            }`}
                          >
                            {fac.isRenewable ? '再生能源' : '非再生'}
                          </span>
                          <span
                            className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                              fac.nightCapable
                                ? 'bg-sky-100 text-sky-900'
                                : 'bg-amber-200 text-amber-950'
                            }`}
                          >
                            {fac.nightCapable ? '日夜皆可' : '僅白天發電'}
                          </span>
                        </div>
                        <div className="text-xs lg:text-sm font-bold text-slate-700">
                          每座發電 <strong className="text-slate-950">{fac.powerPerUnit}</strong> 格 ｜ 每座碳排{' '}
                          <strong className="text-slate-950">{fac.carbonPerUnit}</strong>（上限 {fac.maxCount} 座）
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        data-testid={`sci3-s5-dec-${fac.id}`}
                        type="button"
                        disabled={solved || qty <= 0}
                        aria-label={`減少 1 座${fac.name}`}
                        onClick={() => adjustFacility(fac.id, -1)}
                        className="touch-target w-12 h-12 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-300 text-slate-900 flex items-center justify-center cursor-pointer disabled:opacity-40"
                      >
                        <Minus className="w-5 h-5" />
                      </button>
                      <span
                        data-testid={`sci3-s5-count-${fac.id}`}
                        className="w-10 text-center text-xl font-black text-slate-950 tabular-nums-mono"
                      >
                        {qty}
                      </span>
                      <button
                        data-testid={`sci3-s5-inc-${fac.id}`}
                        type="button"
                        disabled={solved || qty >= fac.maxCount}
                        aria-label={`增加 1 座${fac.name}`}
                        onClick={() => adjustFacility(fac.id, 1)}
                        className="touch-target w-12 h-12 rounded-xl bg-teal-600 hover:bg-teal-500 border-2 border-teal-800 text-white flex items-center justify-center cursor-pointer disabled:opacity-40"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 僅於按下「啟動小鎮供電檢驗」後才揭曉實際計算檢核燈號 */}
            {powerEval && (
              <div
                data-testid="sci3-s5-power-eval-panel"
                className="rounded-2xl bg-slate-50 border-2 border-slate-200 px-3.5 py-2 flex items-center justify-between gap-2 flex-wrap text-xs lg:text-sm font-black"
              >
                <span className={powerEval.meetsPower ? 'text-emerald-700' : 'text-amber-800'}>
                  {powerEval.meetsPower ? <Check className="w-4 h-4 inline mr-0.5" /> : null}
                  總發電：{powerEval.totalPower} 格
                </span>
                <span className={powerEval.meetsCarbon ? 'text-emerald-700' : 'text-amber-800'}>
                  {powerEval.meetsCarbon ? <Check className="w-4 h-4 inline mr-0.5" /> : null}
                  總碳排：{powerEval.totalCarbon}
                </span>
                <span className={powerEval.meetsNight ? 'text-emerald-700' : 'text-amber-800'}>
                  {powerEval.meetsNight ? <Check className="w-4 h-4 inline mr-0.5" /> : null}
                  夜間電力：{powerEval.nightPower} 格
                </span>
                <span
                  className={
                    powerEval.meetsDiversity && powerEval.meetsFacilityCap
                      ? 'text-emerald-700'
                      : 'text-amber-800'
                  }
                >
                  再生 {powerEval.renewableTypesUsed} 種・共 {powerEval.totalFacilities} 座
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </StageLayout>
  );
};
