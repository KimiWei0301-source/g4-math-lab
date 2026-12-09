import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  GitBranch,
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
  evaluateStadiumPowerPlan,
  getMaterialById,
  type MaterialId,
  type StadiumBatteryOption,
  type StadiumBulbOption,
  type StadiumPowerEval,
} from '../../../utils/circuitEngine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import {
  ElectricMythSvg,
  FaultCircuitDiagramSvg,
  MaterialItemSvg,
  StadiumLightingSvg,
} from '../components/CircuitVisuals';
import { SCIENCE_UNIT04_STAGES } from '../data/stages';
import {
  generateScienceUnit04Stage5DynamicRound,
  type Sci4Stage5DynamicRound,
} from '../utils/scienceUnit04Generator';

/**
 * 關卡 5【首席電機工程師邏輯挑戰室】（動態 5 選 3 題型輪替池）：
 * 100% 保留原有 3 種題型，每輪動態組成 3 大任務：
 * 1. 新思維機制（矛盾法庭 ↔ 因果骨牌排序，相鄰輪次優先切換）
 * 2. 既有經典邏輯題（菜鳥技師抓錯偵探 或 故障電路除錯逆推 隨機抽 1 題）
 * 3. 棒球場配電總監（開放式非唯一解；按「送電＋單燈故障驗收」前不提前亮燈破梗）
 */
export const Stage5ElectricalLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = SCIENCE_UNIT04_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const hasCustomRng = Boolean(rngProp);
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<Sci4Stage5DynamicRound>(() => {
    const lastKind = hasCustomRng ? undefined : readLastCausalThinkingKind(unit.id);
    const created = generateScienceUnit04Stage5DynamicRound(rng, { lastNewKind: lastKind });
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

  // 既有經典題：(b) 故障除錯狀態
  const [selectedProbeId, setSelectedProbeId] = useState<string | null>(null);
  const [highlightFault, setHighlightFault] = useState(false);

  // 壓軸：(c) 棒球場配電總監狀態（按驗收前絕不亮燈或劇透結果）
  const [batteryOpt, setBatteryOpt] = useState<StadiumBatteryOption>('single');
  const [bulbOpt, setBulbOpt] = useState<StadiumBulbOption>('two_series');
  const [switchMat, setSwitchMat] = useState<MaterialId>(round.directorTask.spec.materialChoices[0]);
  const [directorEval, setDirectorEval] = useState<StadiumPowerEval | null>(null);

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

  const resetStepState = (targetRound: Sci4Stage5DynamicRound = round) => {
    thinking.resetThinkingState();
    setVerdict(null);
    setReasonId(null);
    setSelectedProbeId(null);
    setHighlightFault(false);
    setBatteryOpt('single');
    setBulbOpt('two_series');
    setSwitchMat(targetRound.directorTask.spec.materialChoices[0]);
    setDirectorEval(null);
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
          markMistake(unit.id, stageMeta.id, `sci4_s5_cd_${cd.templateId}`);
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
        markMistake(unit.id, stageMeta.id, `sci4_s5_cc_${cc.templateId}_${ev.reasonKey}`);
      }
      setFeedback(fb.text);
      setFeedbackTone(fb.tone);
      return;
    }

    // Phase 1：既有經典邏輯題（抓錯偵探 或 故障電路除錯逆推）
    if (stepIdx === 1) {
      if (round.classicTask.kind === 'myth') {
        const myth = round.classicTask.task;
        if (!verdict || !reasonId) {
          setFeedback('請先判斷菜鳥技師的話「對／錯」，並選出 1 個科學理由再送出喔！');
          setFeedbackTone('hint');
          return;
        }
        if (verdict === myth.expectedVerdict && reasonId === myth.correctReasonId) {
          setSolved(true);
          setFeedback('抓錯偵探成功破案！你用清楚的電路原理成功糾正了菜鳥技師的迷思！');
          setFeedbackTone('success');
        } else {
          markMistake(unit.id, stageMeta.id, `sci4_s5_myth_${myth.mythKind}`);
          setFeedback(
            verdict !== myth.expectedVerdict
              ? '再仔細讀一次菜鳥技師的話喔！回想剛剛做過的串並聯、LED 或安全實驗，他的說法有破綻喔！'
              : '你抓到技師說錯了！再檢查 3 個科學理由，哪一句才符合實驗真相？'
          );
          setFeedbackTone('hint');
        }
        return;
      }

      const fault = round.classicTask.task;
      if (!selectedProbeId) {
        setFeedback('請先觀察故障電路圖並點選 ①、② 或 ③ 檢修點，再按「檢修驗證」！');
        setFeedbackTone('hint');
        return;
      }
      const chosen = fault.probes.find((p) => p.id === selectedProbeId);
      if (!chosen) return;
      if (chosen.isFault) {
        setHighlightFault(true);
        setSolved(true);
        setFeedback(chosen.explanation);
        setFeedbackTone('success');
      } else {
        markMistake(unit.id, stageMeta.id, `sci4_s5_fault_${fault.faultKind}`);
        setFeedback(chosen.explanation);
        setFeedbackTone('hint');
      }
      return;
    }

    // stepIdx === 2：棒球場配電總監（送電＋單燈故障雙階段驗收）
    const spec = round.directorTask.spec;
    const evalRes = evaluateStadiumPowerPlan(
      {
        batteryWiring: batteryOpt,
        bulbWiring: bulbOpt,
        switchMaterialId: switchMat,
      },
      spec
    );
    setDirectorEval(evalRes);

    if (evalRes.isValid) {
      setSolved(true);
      setFeedback(
        `雙階段驗收全數過關！開關「${getMaterialById(switchMat).name}」順利導通、亮度達標，模擬 1 號燈塔燒壞後 2 號燈塔依然照亮全場！`
      );
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, 'sci4_s5_director_failed');
      const issues: string[] = [];
      if (!evalRes.materialIsConductor) {
        issues.push(`開關夾的「${getMaterialById(switchMat).name}」是不良導體，根本沒通電`);
      } else {
        if (!evalRes.meetsBrightness) {
          issues.push(
            spec.requiredBrightness === 'bright'
              ? '雙燈塔亮度還沒達到「超強亮」（試試雙電池串聯！）'
              : '雙燈塔偏暗沒達「標準亮」'
          );
        }
        if (!evalRes.meetsFaultTolerance) {
          issues.push('模擬燒壞 1 號燈塔時，2 號燈塔也跟著全黑了（記得雙燈要並聯！）');
        }
      }
      setFeedback(`球場驗收還沒過關：${issues.join('；')}。調整配電後再送電驗收！`);
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < 2) {
      setStepIdx((prev) => (prev + 1) as 0 | 1 | 2);
      resetStepState(round);
      setShowMission(true);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateScienceUnit04Stage5DynamicRound(rng, {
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
    resetStepState(fresh);
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const newStepChip = round.newTask.kind === 'causal_domino' ? '1. 因果骨牌' : '1. 矛盾法庭';
  const classicStepChip = round.classicTask.kind === 'myth' ? '2. 抓錯偵探' : '2. 故障逆推';
  const stepChips = [newStepChip, classicStepChip, '3. 球場配電'] as const;

  const currentMissionTitle =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? `因果骨牌排序：${round.newTask.chainTitle}`
        : `矛盾法庭：${round.newTask.caseTitle}`
      : stepIdx === 1
        ? round.classicTask.task.title
        : round.directorTask.title;

  const currentStory =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? '依序點擊下方 4 張電路步驟卡排入第 1～4 步骨牌軌道，想清楚因果先後後再按「推倒骨牌驗證！」'
        : '交叉比對 A、B、C、D 四張檢修紀錄卡，點出互相打架的 2 張卡，並選出正確的白話理由！'
      : stepIdx === 1
        ? round.classicTask.kind === 'myth'
          ? round.classicTask.task.technicianClaim
          : round.classicTask.task.story
        : round.directorTask.story;

  const submitLabel =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? '推倒骨牌驗證！'
        : '送出矛盾判決'
      : stepIdx === 1
        ? round.classicTask.kind === 'myth'
          ? '送出偵探報告'
          : '檢修驗證故障點'
        : '送電＋單燈故障驗收';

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
                    ? 'bg-sky-700 text-white border-sky-900'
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
                id="btn-reset-sci4-stage5"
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
                id="btn-submit-sci4-stage5"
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
                id="btn-next-sci4-stage5"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < 2 ? '進入下一道電機挑戰' : '領取首席電機師金盃！'}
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
                  本輪動態 5 選 3：{newStepChip} ➔ {classicStepChip} ➔ 3. 球場配電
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
              ruleHeading="首席電機工程師最高規律"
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
        data-testid="sci4-s5-root"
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
                accentTheme="sky"
                idPrefix="sci4"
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
                accentTheme="sky"
                idPrefix="sci4"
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

        {/* Phase 1：既有經典邏輯題（抓錯偵探 或 故障電路除錯逆推） */}
        {stepIdx === 1 && round.classicTask.kind === 'myth' && (
          <div
            data-testid="sci4-s5-myth"
            data-myth-kind={round.classicTask.task.mythKind}
            className="w-full max-w-4xl bg-white rounded-3xl border-2 border-slate-300 p-4 shadow-sm space-y-3"
          >
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-blue-50/80 border-2 border-blue-200 rounded-2xl p-3">
              <ElectricMythSvg mythKind={round.classicTask.task.mythKind} />
              <div className="space-y-2.5 flex-1">
                <p className="text-base lg:text-lg font-black text-slate-900 leading-snug">
                  {round.classicTask.task.technicianClaim}
                </p>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <button
                    data-testid="sci4-s5-verdict-correct"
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
                    技師說得對
                  </button>
                  <button
                    data-testid="sci4-s5-verdict-wrong"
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
                    技師說錯了！我要糾正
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
                      data-testid={`sci4-s5-reason-${idx}`}
                      data-correct={r.isCorrect ? 'true' : 'false'}
                      type="button"
                      disabled={solved}
                      onClick={() => {
                        setReasonId(r.id);
                        setFeedback(null);
                      }}
                      className={`pit-btn text-left px-4 py-2.5 rounded-2xl border-2 font-bold text-sm lg:text-base cursor-pointer ${
                        active
                          ? 'bg-blue-600 text-white border-blue-800'
                          : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-blue-50'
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

        {stepIdx === 1 && round.classicTask.kind === 'fault' && (
          <div
            data-testid="sci4-s5-fault"
            data-fault-kind={round.classicTask.task.faultKind}
            data-correct-probe={round.classicTask.task.correctProbeId}
            className="w-full max-w-4xl bg-white rounded-3xl border-2 border-slate-300 p-4 shadow-sm flex flex-col md:flex-row items-center justify-center gap-5"
          >
            <div className="flex flex-col items-center gap-2 shrink-0">
              <FaultCircuitDiagramSvg
                faultKind={round.classicTask.task.faultKind}
                highlightFault={highlightFault}
              />
              <span className="text-xs font-black bg-amber-100 text-amber-950 border border-amber-300 px-3 py-1 rounded-full">
                {round.classicTask.task.symptom}
              </span>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              <div className="text-base font-black text-slate-900">
                對照左側編號，真正的故障點在哪裡？
              </div>
              {round.classicTask.task.probes.map((probe) => {
                const active = selectedProbeId === probe.id;
                return (
                  <button
                    key={probe.id}
                    data-testid={`sci4-s5-probe-${probe.id}`}
                    data-fault={probe.isFault ? 'true' : 'false'}
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setSelectedProbeId(probe.id);
                      setFeedback(null);
                    }}
                    className={`pit-btn w-full text-left px-4 py-3 rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white border-blue-800 shadow-[0_3px_0_#1e3a8a]'
                        : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-blue-50'
                    }`}
                  >
                    {probe.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Phase 2：棒球場配電總監（開放式非唯一解；送電前絕不提前亮燈破梗） */}
        {stepIdx === 2 && (
          <div
            data-testid="sci4-s5-director"
            data-spec={JSON.stringify(round.directorTask.spec)}
            className="w-full max-w-5xl bg-white rounded-3xl border-2 border-slate-300 p-3.5 shadow-sm space-y-2.5"
          >
            {/* 需求門檻橫條 */}
            <div className="bg-slate-900 text-white rounded-2xl px-4 py-1.5 flex items-center justify-between gap-2 flex-wrap text-xs lg:text-sm font-black">
              <span className="text-amber-300">
                亮度要求：
                {round.directorTask.spec.requiredBrightness === 'bright'
                  ? '超強亮（夜間冠軍戰）'
                  : '至少標準亮（夜間例行賽）'}
              </span>
              <span className="text-sky-300">安全要求：1 號燈塔燒壞時 2 號燈塔仍須發亮</span>
              <span className="text-emerald-300">開關材質：須為導體</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
              {/* 左側球場配電實景與雙階段驗收燈號 */}
              <div className="lg:col-span-6 flex flex-col items-center gap-2">
                <StadiumLightingSvg
                  batteryWiring={batteryOpt}
                  bulbWiring={bulbOpt}
                  bulbBrightness={directorEval ? directorEval.afterFaultEval.bulbBrightness : null}
                  removedBulbIndex={directorEval ? 0 : null}
                  switchLabel={getMaterialById(switchMat).name}
                />

                {directorEval && (
                  <div
                    data-testid="sci4-s5-director-eval"
                    className="w-full rounded-xl bg-slate-50 border-2 border-slate-200 px-3 py-1.5 flex items-center justify-between gap-2 text-xs font-black flex-wrap"
                  >
                    <span className={directorEval.materialIsConductor ? 'text-emerald-700' : 'text-amber-800'}>
                      {directorEval.materialIsConductor ? <Check className="w-3.5 h-3.5 inline mr-0.5" /> : null}
                      開關：{directorEval.materialIsConductor ? '導體通電' : '不良導體斷路'}
                    </span>
                    <span className={directorEval.meetsBrightness ? 'text-emerald-700' : 'text-amber-800'}>
                      {directorEval.meetsBrightness ? <Check className="w-3.5 h-3.5 inline mr-0.5" /> : null}
                      亮度：{directorEval.meetsBrightness ? '達標' : '不足'}
                    </span>
                    <span className={directorEval.meetsFaultTolerance ? 'text-emerald-700' : 'text-amber-800'}>
                      {directorEval.meetsFaultTolerance ? <Check className="w-3.5 h-3.5 inline mr-0.5" /> : null}
                      燒壞 1 燈：{directorEval.meetsFaultTolerance ? '2 號照亮' : '全場熄滅'}
                    </span>
                  </div>
                )}
              </div>

              {/* 右側三組自由配電選項（點選任意選項立即斷電回歸待機） */}
              <div className="lg:col-span-6 space-y-2">
                <div className="space-y-1">
                  <div className="text-xs font-black text-slate-600">1. 選擇電池接法：</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['single', 'two_series', 'two_parallel'] as const).map((b) => (
                      <button
                        key={b}
                        data-testid={`sci4-s5-bat-${b}`}
                        type="button"
                        disabled={solved}
                        onClick={() => {
                          setBatteryOpt(b);
                          setDirectorEval(null);
                          setFeedback(null);
                        }}
                        className={`pit-btn px-2 py-2 rounded-xl border-2 text-xs lg:text-sm font-black cursor-pointer ${
                          batteryOpt === b
                            ? 'bg-blue-600 text-white border-blue-800'
                            : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-blue-50'
                        }`}
                      >
                        {b === 'single' ? '單顆電池' : b === 'two_series' ? '雙電池串聯' : '雙電池並聯'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-black text-slate-600">2. 選擇雙燈塔接法：</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['two_series', 'two_parallel'] as const).map((m) => (
                      <button
                        key={m}
                        data-testid={`sci4-s5-bulb-${m}`}
                        type="button"
                        disabled={solved}
                        onClick={() => {
                          setBulbOpt(m);
                          setDirectorEval(null);
                          setFeedback(null);
                        }}
                        className={`pit-btn px-2 py-2 rounded-xl border-2 text-xs lg:text-sm font-black cursor-pointer ${
                          bulbOpt === m
                            ? 'bg-indigo-600 text-white border-indigo-800'
                            : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-indigo-50'
                        }`}
                      >
                        {m === 'two_series' ? '雙燈串聯' : '雙燈並聯'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-black text-slate-600">3. 挑選開關導電材質（4 選 1）：</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {round.directorTask.spec.materialChoices.map((matId) => {
                      const mat = getMaterialById(matId);
                      const active = switchMat === matId;
                      return (
                        <button
                          key={matId}
                          data-testid={`sci4-s5-mat-${matId}`}
                          data-conductor={mat.isConductor ? 'true' : 'false'}
                          type="button"
                          disabled={solved}
                          onClick={() => {
                            setSwitchMat(matId);
                            setDirectorEval(null);
                            setFeedback(null);
                          }}
                          className={`pit-btn px-2.5 py-2 rounded-xl border-2 text-xs lg:text-sm font-black cursor-pointer flex items-center justify-center gap-1.5 ${
                            active
                              ? 'bg-amber-400 text-slate-950 border-amber-700'
                              : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-amber-50'
                          }`}
                        >
                          <MaterialItemSvg materialId={matId} className="w-8 h-5 shrink-0" />
                          <span>{mat.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
