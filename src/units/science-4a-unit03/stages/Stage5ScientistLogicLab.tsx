import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Minus, Plus, Search, ShieldCheck, Zap } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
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
  MysteryBoxSvg,
  MythIllustrationSvg,
  ShadowBenchSvg,
} from '../components/OpticsVisuals';
import { SCIENCE_UNIT03_STAGES } from '../data/stages';
import {
  generateScienceStage5Round,
  type ScienceStage5Round,
} from '../utils/scienceUnit03Generator';

const INITIAL_COUNTS: TownPowerCounts = {
  solar: 0,
  wind: 0,
  hydro: 0,
  coal: 0,
};

/**
 * 關卡 5【首席科學家邏輯挑戰室】：
 * 每輪動態生成 3 種科學邏輯題各 1 題：
 * (a) 菜鳥助手抓錯偵探
 * (b) 暗房光影逆向推理（暗箱鏡面唯一解 或 影子反推光源）
 * (c) 低碳小鎮供電總監（開放式非唯一解；按下檢驗前絕不自動幫算總發電量與總碳排）
 */
export const Stage5ScientistLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SCIENCE_UNIT03_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<ScienceStage5Round>(() => generateScienceStage5Round(rng));
  const [stepIdx, setStepIdx] = useState<0 | 1 | 2>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // (a) 抓錯偵探狀態
  const [verdict, setVerdict] = useState<'correct' | 'wrong' | null>(null);
  const [reasonId, setReasonId] = useState<string | null>(null);

  // (b) 暗房逆推狀態
  const [boxMirror, setBoxMirror] = useState<MirrorAngle | null>(null);
  const [revealedBoxMirror, setRevealedBoxMirror] = useState<MirrorAngle | null>(null);
  const [actualBoxExit, setActualBoxExit] = useState<BoxPort | null>(null);
  const [shadowLightChoice, setShadowLightChoice] = useState<LightPosition | null>(null);
  const [revealedShadowLight, setRevealedShadowLight] = useState<LightPosition | null>(null);

  // (c) 低碳小鎮供電總監狀態（絕不於送出前代算）
  const [counts, setCounts] = useState<TownPowerCounts>({ ...INITIAL_COUNTS });
  const [powerEval, setPowerEval] = useState<TownPowerEvalResult | null>(null);

  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<'info' | 'hint' | 'success'>('info');

  const enteredRef = useRef(false);
  useEffect(() => {
    if (!enteredRef.current) {
      enteredRef.current = true;
      markStageEnter(unit.id, stageMeta.id);
    }
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetAllStepStates = () => {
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

    if (stepIdx === 0) {
      const myth = round.mythTask;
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

    if (stepIdx === 1) {
      const dr = round.darkroomTask;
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
    const fresh = generateScienceStage5Round(rng, round.signature);
    setRound(fresh);
    setStepIdx(0);
    resetAllStepStates();
    setShowRule(false);
    setShowMission(true);
    markStageEnter(unit.id, stageMeta.id);
  };

  const currentMissionTitle =
    stepIdx === 0
      ? round.mythTask.title
      : stepIdx === 1
        ? round.darkroomTask.title
        : round.powerTask.title;

  const currentStory =
    stepIdx === 0
      ? round.mythTask.assistantClaim
      : stepIdx === 1
        ? round.darkroomTask.story
        : round.powerTask.story;

  const submitLabel =
    stepIdx === 0
      ? '送出偵探報告'
      : stepIdx === 1
        ? '打開暗箱檢驗'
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
        <div className="w-full flex items-center justify-between gap-3 flex-wrap">
          <div className="text-sm font-bold text-slate-600">
            {stepIdx === 0
              ? '先點「對／錯」，再挑講得通的科學理由'
              : stepIdx === 1
                ? round.darkroomTask.subKind === 'mystery_box'
                  ? `已選鏡面：${boxMirror === '/' ? '「／」45° 鏡' : boxMirror === '\\' ? '「＼」135° 鏡' : '尚未選擇'}`
                  : `已選光源：${shadowLightChoice ? LIGHT_POSITION_META[shadowLightChoice].label : '尚未選擇'}`
                : '自己心算總發電、碳排與夜間電力，填好座數再啟動檢驗！'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-sci3-stage5"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-lg shadow-[0_4px_0_#b45309] flex items-center gap-2 cursor-pointer"
              >
                {stepIdx === 0 ? (
                  <Search className="w-5 h-5" />
                ) : stepIdx === 1 ? (
                  <ShieldCheck className="w-5 h-5" />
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
      {/* (a) 菜鳥助手抓錯偵探 */}
      {stepIdx === 0 && (
        <div
          data-testid="sci3-s5-myth"
          data-myth-kind={round.mythTask.mythKind}
          className="w-full max-w-4xl bg-white rounded-3xl border-2 border-slate-300 p-4 shadow-sm space-y-3"
        >
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-amber-50/80 border-2 border-amber-200 rounded-2xl p-3">
            <MythIllustrationSvg mythKind={round.mythTask.mythKind} />
            <div className="space-y-2.5 flex-1">
              <p className="text-base lg:text-lg font-black text-slate-900 leading-snug">
                {round.mythTask.assistantClaim}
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
              {round.mythTask.reasons.map((r, idx) => {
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

      {/* (b) 暗房光影逆向推理 */}
      {stepIdx === 1 && (
        <div
          data-testid="sci3-s5-darkroom"
          data-subkind={round.darkroomTask.subKind}
          data-expected={
            round.darkroomTask.subKind === 'mystery_box'
              ? round.darkroomTask.expectedMirror
              : round.darkroomTask.expectedLightPos
          }
          className="w-full max-w-4xl bg-white rounded-3xl border-2 border-slate-300 p-4 shadow-sm flex flex-col items-center gap-3"
        >
          {round.darkroomTask.subKind === 'mystery_box' ? (
            <div className="w-full flex flex-col md:flex-row items-center justify-center gap-6 py-2">
              <MysteryBoxSvg
                entryPort={round.darkroomTask.entryPort}
                exitPort={round.darkroomTask.exitPort}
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
                shownShadow={round.darkroomTask.shownShadow}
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

      {/* (c) 低碳小鎮供電總監（開放式非唯一解；送出前絕不代算總和） */}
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
    </StageLayout>
  );
};
