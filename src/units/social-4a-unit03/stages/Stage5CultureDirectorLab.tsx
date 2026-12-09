import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Ban,
  Check,
  GitBranch,
  Landmark,
  MapPin,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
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
  evaluateMayorPlan,
  type MayorPlanEvalResult,
  type MayorProposalId,
} from '../../../utils/socialUnit03Engine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { StorybookFrame, type StorybookTone } from '../../social-shared/StorybookFrame';
import { GuideMythSvg, TownHallMeterSvg } from '../components/HeritageVisuals';
import { SOCIAL_UNIT03_STAGES } from '../data/stages';
import {
  generateSocialUnit03Stage5DynamicRound,
  type Soc3Stage5DynamicRound,
} from '../utils/socialUnit03Generator';

/**
 * 關卡 5【家鄉文化總監邏輯挑戰室】（動態 5 選 3 題型輪替池）：
 * 100% 保留原有 3 種題型，每輪動態組成 3 大任務：
 * 1. 新思維機制（矛盾法庭 ↔ 因果骨牌排序，相鄰輪次優先切換）
 * 2. 既有經典邏輯題（菜鳥導覽員抓錯偵探 或 老街地圖線索推理 隨機抽 1 題）
 * 3. 老街復興小鎮長（開放式非唯一解；按下「提交鎮民大會表決」前絕不代算總預算與分數！）
 */
export const Stage5CultureDirectorLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = SOCIAL_UNIT03_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const hasCustomRng = Boolean(rngProp);
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<Soc3Stage5DynamicRound>(() => {
    const lastKind = hasCustomRng ? undefined : readLastCausalThinkingKind(unit.id);
    const created = generateSocialUnit03Stage5DynamicRound(rng, { lastNewKind: lastKind });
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

  // 既有經典題：(a) 菜鳥導覽員抓錯偵探
  const [verdict, setVerdict] = useState<'correct' | 'wrong' | null>(null);
  const [reasonId, setReasonId] = useState<string | null>(null);

  // 既有經典題：(b) 老街地圖線索推理（排除法）
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>(null);

  // 壓軸：(c) 老街復興小鎮長（按下提交表決前絕不提前代算總分／總預算）
  const [selectedProposalIds, setSelectedProposalIds] = useState<MayorProposalId[]>([]);
  const [mayorEval, setMayorEval] = useState<MayorPlanEvalResult | null>(null);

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
    setSelectedDistrictId(null);
    setSelectedProposalIds([]);
    setMayorEval(null);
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

  const toggleEliminateDistrict = (districtId: string) => {
    if (solved) return;
    setEliminatedIds((prev) =>
      prev.includes(districtId) ? prev.filter((id) => id !== districtId) : [...prev, districtId]
    );
    if (selectedDistrictId === districtId) {
      setSelectedDistrictId(null);
    }
    setFeedback(null);
    setFeedbackTone('info');
  };

  const pickDistrict = (districtId: string) => {
    if (solved) return;
    setEliminatedIds((prev) => prev.filter((id) => id !== districtId));
    setSelectedDistrictId(districtId);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const toggleProposal = (propId: MayorProposalId) => {
    if (solved) return;
    setSelectedProposalIds((prev) =>
      prev.includes(propId) ? prev.filter((id) => id !== propId) : [...prev, propId]
    );
    // 只要修改勾選就立即清除上次表決結果，絕不即時自動代算總分或預算
    setMayorEval(null);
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
          markMistake(unit.id, stageMeta.id, `soc3_s5_cd_${cd.templateId}`);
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
        markMistake(unit.id, stageMeta.id, `soc3_s5_cc_${cc.templateId}_${ev.reasonKey}`);
      }
      setFeedback(fb.text);
      setFeedbackTone(fb.tone);
      return;
    }

    // Phase 1：既有經典邏輯題（抓錯偵探 或 老街地圖線索推理）
    if (stepIdx === 1) {
      if (round.classicTask.kind === 'myth') {
        const myth = round.classicTask.task;
        if (!verdict || !reasonId) {
          setFeedback('請先判斷導覽員的話「對／錯」，並選出 1 個合理反駁理由再送出喔！');
          setFeedbackTone('hint');
          return;
        }
        if (verdict === myth.expectedVerdict && reasonId === myth.correctReasonId) {
          setSolved(true);
          setFeedback('抓錯偵探成功破案！你用正確的家鄉文化與生活常識成功糾正了菜鳥導覽員！');
          setFeedbackTone('success');
        } else {
          markMistake(unit.id, stageMeta.id, `soc3_s5_myth_${myth.mythKind}`);
          setFeedback(
            verdict !== myth.expectedVerdict
              ? '再仔細讀一次菜鳥導覽員的話喔！回想剛剛探索的騎樓、減香、沒落原因或多元尊重，他的說法有問題喔！'
              : '你抓到導覽員說錯了！再對比 3 個理由，哪一句才符合真實的家鄉歷史與價值？'
          );
          setFeedbackTone('hint');
        }
        return;
      }

      const elim = round.classicTask.task;
      if (!selectedDistrictId) {
        setFeedback('請先對照所有線索（可點「標記排除」淘汰不符區域），再點「選為目標區」鎖定答案！');
        setFeedbackTone('hint');
        return;
      }
      if (selectedDistrictId === elim.correctDistrictId) {
        const winner = elim.districts.find((d) => d.id === selectedDistrictId);
        setSolved(true);
        setFeedback(`線索推理滿分！唯一同時符合全部條件的老街就是「${winner?.name ?? ''}」！`);
        setFeedbackTone('success');
      } else {
        const picked = elim.districts.find((d) => d.id === selectedDistrictId);
        markMistake(unit.id, stageMeta.id, `soc3_s5_elim_${elim.id}`);
        setFeedback(
          `「${picked?.name ?? '這個區域'}」沒有完全符合上面的每一條線索喔！試試看先按「標記排除」逐一檢查騎樓、牌樓與形成地點！`
        );
        setFeedbackTone('hint');
      }
      return;
    }

    // stepIdx === 2：老街復興小鎮長（按下提交鎮民大會表決後才檢核公布）
    if (selectedProposalIds.length === 0) {
      setFeedback('請至少勾選 1 項老街復興建設提案，算好總經費與分數後再提交表決喔！');
      setFeedbackTone('hint');
      return;
    }

    const spec = round.mayorTask.spec;
    const evalRes = evaluateMayorPlan(selectedProposalIds, spec);
    setMayorEval(evalRes);

    if (evalRes.isValid) {
      setSolved(true);
      setFeedback(
        `鎮民大會高票通過！花費 ${evalRes.totalCost} 萬元（上限 ${spec.budgetLimit} 萬）、文化保存 ${evalRes.totalCulture} 分、觀光活力 ${evalRes.totalVitality} 分，成功兼顧歷史與活力！`
      );
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, 'soc3_s5_mayor_failed');
      const issues: string[] = [];
      if (evalRes.hitHeritageTrap) {
        issues.push('勾選了「拆除百年老屋改建停車場」，會永久破壞老街歷史靈魂，鎮民反對通過');
      }
      if (!evalRes.meetsBudget) {
        issues.push(`總經費 ${evalRes.totalCost} 萬元超過上限 ${spec.budgetLimit} 萬元`);
      }
      if (!evalRes.meetsCulture) {
        issues.push(`文化保存 ${evalRes.totalCulture} 分未達門檻 ${spec.minCultureScore} 分`);
      }
      if (!evalRes.meetsVitality) {
        issues.push(`觀光活力 ${evalRes.totalVitality} 分未達門檻 ${spec.minVitalityScore} 分`);
      }
      setFeedback(`鎮民大會表決未通過：${issues.join('；')}。調整提案組合再重新心算提交！`);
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
    const fresh = generateSocialUnit03Stage5DynamicRound(rng, {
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
  const classicStepChip = round.classicTask.kind === 'myth' ? '2. 抓錯偵探' : '2. 地圖排除';
  const stepChips = [newStepChip, classicStepChip, '3. 老街小鎮長'] as const;

  const currentMissionTitle =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? `因果骨牌排序：${round.newTask.chainTitle}`
        : `矛盾法庭：${round.newTask.caseTitle}`
      : stepIdx === 1
        ? round.classicTask.task.title
        : round.mayorTask.title;

  const currentStory =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? '依序點擊下方 4 張家鄉演變步驟卡排入第 1～4 步骨牌軌道，想清楚先因後果再按「推倒骨牌驗證！」'
        : '交叉比對 A、B、C、D 四張老街田野線索卡，點出互相打架的 2 張卡，並選出正確的白話理由！'
      : stepIdx === 1
        ? round.classicTask.kind === 'myth'
          ? round.classicTask.task.guideClaim
          : round.classicTask.task.story
        : round.mayorTask.story;

  const submitLabel =
    stepIdx === 0
      ? round.newTask.kind === 'causal_domino'
        ? '推倒骨牌驗證！'
        : '送出矛盾判決'
      : stepIdx === 1
        ? round.classicTask.kind === 'myth'
          ? '送出偵探報告'
          : '鎖定目標老街'
        : '提交鎮民大會表決';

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
                id="btn-reset-soc3-stage5"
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
                id="btn-submit-soc3-stage5"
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
                    <MapPin className="w-5 h-5" />
                  )
                ) : (
                  <Landmark className="w-5 h-5" />
                )}
                <span>{submitLabel}</span>
              </button>
            ) : (
              <button
                id="btn-next-soc3-stage5"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < 2 ? '進入下一道文化挑戰' : '領取文化總監金盃！'}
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
                  本輪動態 5 選 3：{newStepChip} ➔ {classicStepChip} ➔ 3. 老街小鎮長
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
              ruleHeading="家鄉文化總監最高規律"
              successTag="過關成功・成為家鄉文化總監！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="soc3-s5-root"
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
                accentTheme="amber"
                idPrefix="soc3"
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
                idPrefix="soc3"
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

        {/* Phase 1：既有經典邏輯題（抓錯偵探 或 老街地圖線索推理） */}
        {stepIdx === 1 && round.classicTask.kind === 'myth' && (
          <div
            data-testid="soc3-s5-myth"
            data-myth-kind={round.classicTask.task.mythKind}
            className="w-full max-w-4xl bg-white rounded-3xl border-2 border-amber-300 p-4 shadow-sm space-y-3"
          >
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-amber-50/90 border-2 border-amber-200 rounded-2xl p-3">
              <GuideMythSvg mythKind={round.classicTask.task.mythKind} />
              <div className="space-y-2.5 flex-1">
                <p className="text-base lg:text-lg font-black text-slate-900 leading-snug">
                  {round.classicTask.task.guideClaim}
                </p>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <button
                    data-testid="soc3-s5-verdict-correct"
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
                    導覽員說得對
                  </button>
                  <button
                    data-testid="soc3-s5-verdict-wrong"
                    type="button"
                    disabled={solved}
                    onClick={() => {
                      setVerdict('wrong');
                      setFeedback(null);
                    }}
                    className={`pit-btn px-5 py-2 rounded-xl border-2 font-black text-base cursor-pointer ${
                      verdict === 'wrong'
                        ? 'bg-amber-600 text-white border-amber-800'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-amber-100'
                    }`}
                  >
                    導覽員說錯了！我要糾正
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-black text-slate-700">選出最合理的文化與生活理由：</div>
              <div className="grid grid-cols-1 gap-2">
                {round.classicTask.task.reasons.map((r, idx) => {
                  const active = reasonId === r.id;
                  return (
                    <button
                      key={r.id}
                      data-testid={`soc3-s5-reason-${idx}`}
                      data-correct={r.isCorrect ? 'true' : 'false'}
                      type="button"
                      disabled={solved}
                      onClick={() => {
                        setReasonId(r.id);
                        setFeedback(null);
                      }}
                      className={`pit-btn text-left px-4 py-2.5 rounded-2xl border-2 font-bold text-sm lg:text-base cursor-pointer ${
                        active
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

        {stepIdx === 1 && round.classicTask.kind === 'elimination' && (
          <div
            data-testid="soc3-s5-elimination"
            data-correct-district={round.classicTask.task.correctDistrictId}
            className="w-full max-w-5xl bg-white rounded-3xl border-2 border-amber-300 p-3.5 shadow-sm space-y-2.5"
          >
            {/* 線索列 */}
            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl px-3.5 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                {round.classicTask.task.clues.map((clue) => (
                  <span
                    key={clue.predicateKey}
                    className="text-xs lg:text-sm font-black bg-white text-amber-950 border border-amber-300 px-3 py-1 rounded-xl"
                  >
                    {clue.text}
                  </span>
                ))}
              </div>
              <StorybookFrame
                assetKey="u3OldStreetCrossSection"
                alt="老街街屋與廟口小徽章"
                className="hidden md:block w-[68px] h-[38px] rounded-lg border border-amber-400 shrink-0"
              />
            </div>

            {/* 4 張家鄉區域卡（2x2 格網） */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {round.classicTask.task.districts.map((d) => {
                const isEliminated = eliminatedIds.includes(d.id);
                const isPicked = selectedDistrictId === d.id;
                const isCorrect =
                  round.classicTask.kind === 'elimination' &&
                  d.id === round.classicTask.task.correctDistrictId;
                return (
                  <div
                    key={d.id}
                    data-testid={`soc3-s5-district-${d.id}`}
                    data-eliminated={isEliminated ? 'true' : 'false'}
                    data-correct={isCorrect ? 'true' : 'false'}
                    className={`rounded-2xl border-2 p-3 flex flex-col justify-between gap-2 transition-all ${
                      isEliminated
                        ? 'bg-slate-100 border-slate-300 grayscale opacity-65'
                        : isPicked
                          ? 'bg-amber-50 border-amber-700 shadow-[0_3px_0_#92400e]'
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
                          {d.name}
                        </h3>
                        {isEliminated ? (
                          <span
                            data-testid={`soc3-s5-elim-badge-${d.id}`}
                            className="text-[11px] font-black bg-slate-600 text-white px-2.5 py-0.5 rounded-full"
                          >
                            已排除
                          </span>
                        ) : (
                          <span className="text-[11px] font-black bg-amber-100 text-amber-950 px-2.5 py-0.5 rounded-full">
                            {d.locationLabel}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap text-xs font-extrabold">
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-200">
                          {d.hasArcade ? '有遮雨騎樓' : '無連通騎樓'}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-200">
                          {d.hasArchway ? '有百年牌樓' : '無雕飾牌樓'}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-teal-50 text-teal-900 border border-teal-200">
                          {d.featureLabel}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        data-testid={`soc3-s5-elim-${d.id}`}
                        type="button"
                        disabled={solved}
                        onClick={() => toggleEliminateDistrict(d.id)}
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
                        data-testid={`soc3-s5-pick-${d.id}`}
                        type="button"
                        disabled={solved}
                        onClick={() => pickDistrict(d.id)}
                        className={`touch-target flex-1 px-3 py-2 rounded-xl border-2 text-xs lg:text-sm font-black flex items-center justify-center gap-1 cursor-pointer ${
                          isPicked
                            ? 'bg-amber-700 text-white border-amber-900'
                            : 'bg-amber-50 text-amber-950 border-amber-400 hover:bg-amber-100'
                        }`}
                      >
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{isPicked ? '已選定目標' : '選為目標區'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Phase 2：老街復興小鎮長（開放式非唯一解；提交表決前絕不提前代算總分與總預算！） */}
        {stepIdx === 2 && (
          <div
            data-testid="soc3-s5-mayor"
            data-spec={JSON.stringify(round.mayorTask.spec)}
            className="w-full max-w-5xl bg-white rounded-3xl border-2 border-amber-300 p-3.5 shadow-sm space-y-2.5"
          >
            {/* 門檻規則橫條 */}
            <div className="bg-slate-900 text-white rounded-2xl px-4 py-1.5 flex items-center justify-between gap-2 flex-wrap text-xs lg:text-sm font-black">
              <span className="text-amber-300">
                預算上限：{round.mayorTask.spec.budgetLimit} 萬元
              </span>
              <span className="text-teal-300">
                文化保存：至少 {round.mayorTask.spec.minCultureScore} 分
              </span>
              <span className="text-sky-300">
                觀光活力：至少 {round.mayorTask.spec.minVitalityScore} 分
              </span>
              <span className="text-orange-300">紅線守則：絕不可拆除歷史老屋</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_230px] gap-3 items-center">
              {/* 左側：5 張可複選提案卡（僅顯示各別數值，絕不自動加總） */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {round.mayorTask.spec.proposals.map((prop) => {
                  const picked = selectedProposalIds.includes(prop.id);
                  return (
                    <button
                      key={prop.id}
                      data-testid={`soc3-s5-prop-${prop.id}`}
                      data-trap={prop.isHeritageTrap ? 'true' : 'false'}
                      type="button"
                      disabled={solved}
                      onClick={() => toggleProposal(prop.id)}
                      className={`pit-btn text-left rounded-2xl border-2 px-3 py-2 flex flex-col justify-between gap-1 cursor-pointer ${
                        picked
                          ? 'bg-amber-700 text-white border-amber-950 shadow-[0_3px_0_#451a03]'
                          : 'bg-slate-50 text-slate-900 border-slate-300 hover:bg-amber-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-black leading-tight">{prop.name}</span>
                        <span
                          className={`text-[11px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                            picked ? 'bg-amber-300 text-slate-950' : 'bg-white text-slate-600 border border-slate-300'
                          }`}
                        >
                          {picked ? '已勾選' : '點選納入'}
                        </span>
                      </div>
                      <p
                        className={`text-[11px] font-bold leading-snug ${
                          picked ? 'text-amber-100' : 'text-slate-600'
                        }`}
                      >
                        {prop.shortDesc}
                      </p>
                      <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-black tabular-nums-mono">
                        <span
                          className={`px-2 py-0.5 rounded-md ${
                            picked ? 'bg-amber-900/70 text-amber-200' : 'bg-amber-100 text-amber-950'
                          }`}
                        >
                          預算 {prop.cost} 萬
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md ${
                            picked ? 'bg-teal-900/70 text-teal-200' : 'bg-teal-100 text-teal-950'
                          }`}
                        >
                          文化 +{prop.cultureScore}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md ${
                            picked ? 'bg-sky-900/70 text-sky-200' : 'bg-sky-100 text-sky-950'
                          }`}
                        >
                          活力 +{prop.vitalityScore}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 右側：老街活化願景繪本（提交表決前維持待機中性濾鏡）＋表決儀表 */}
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                {(() => {
                  const visionTone: StorybookTone = !mayorEval
                    ? 'neutral'
                    : mayorEval.isValid
                      ? 'bright'
                      : 'muted';
                  return (
                    <StorybookFrame
                      testId="soc3-s5-mayor-vision"
                      assetKey="u3OldStreetRevival"
                      alt="老街活化共生市集與紅磚牌樓願景水彩插畫"
                      tone={visionTone}
                      caption={
                        !mayorEval
                          ? '老街願景：等待表決'
                          : mayorEval.isValid
                            ? '暖陽再生・文化活力雙贏'
                            : '願景未達標・調整提案'
                      }
                      className="w-[220px] h-[108px] xl:h-[124px] rounded-2xl border-2 border-amber-300 shadow-xs"
                    />
                  );
                })()}

                <TownHallMeterSvg
                  isValid={mayorEval ? mayorEval.isValid : null}
                  hitTrap={mayorEval?.hitHeritageTrap}
                  className="w-[220px] h-[78px] xl:h-[88px]"
                />

                {mayorEval ? (
                  <div
                    data-testid="soc3-s5-mayor-eval"
                    className={`w-full rounded-2xl border-2 p-2 text-xs font-black space-y-0.5 ${
                      mayorEval.isValid
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                        : 'bg-amber-50 border-amber-400 text-amber-950'
                    }`}
                  >
                    <div className="flex items-center gap-1 text-xs xl:text-sm">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>本次表決結算：</span>
                    </div>
                    <div className="tabular-nums-mono">
                      總經費：{mayorEval.totalCost} 萬（上限 {round.mayorTask.spec.budgetLimit} 萬）
                    </div>
                    <div className="tabular-nums-mono">
                      文化保存：{mayorEval.totalCulture} 分（門檻 {round.mayorTask.spec.minCultureScore}）
                    </div>
                    <div className="tabular-nums-mono">
                      觀光活力：{mayorEval.totalVitality} 分（門檻 {round.mayorTask.spec.minVitalityScore}）
                    </div>
                  </div>
                ) : (
                  <div
                    data-testid="soc3-s5-mayor-standby"
                    className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 p-2 text-xs font-bold text-slate-600 leading-snug"
                  >
                    先自己加總所選提案的預算與分數，按下「提交鎮民大會表決」才會公布檢核結果喔！（有多種成功搭配）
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
