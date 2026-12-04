import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ClipboardCheck,
  Droplets,
  Megaphone,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { NumberPad } from '../../../components/NumberPad';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import {
  GroupedBarChartSvg,
  InteractiveBarBuilderSvg,
  LineChartSvg,
  VerticalBarChartSvg,
} from '../components/SvgCharts';
import {
  evaluateStage5TrainingPlan,
  generateUnit10Stage5Round,
  type TrainingPlanEvaluation,
  type Unit10Stage5Round,
} from '../utils/unit10QuestionGenerator';

/**
 * 第 10 單元 關卡 5【球團總經理邏輯挑戰室】：
 * 每輪動態生成 3 種邏輯題型各 1 題：
 * 1. 菜鳥播報員抓錯偵探（搭配即時自繪 SVG 圖表破解 4 種視覺陷阱）
 * 2. 墨水汙損數據倒推（讀出其餘 3 柱刻度，由全隊總和反推被墨水蓋住的缺漏數據）
 * 3. 訓練目標長條圖規劃總監（開放式非唯一解；送出前絕不自動幫算總和！）
 */
export const Stage5GmLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
}) => {
  const stageMeta = unit.stages[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<Unit10Stage5Round>(() => generateUnit10Stage5Round());
  const [stepIdx, setStepIdx] = useState<0 | 1 | 2>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  // 題型 1：播報員抓錯偵探
  const [verdict, setVerdict] = useState<'true' | 'false' | null>(null);
  const [pickedReasonId, setPickedReasonId] = useState<string | null>(null);
  const [highlightTrapChart, setHighlightTrapChart] = useState(false);

  // 題型 2：墨水汙損數據倒推
  const [inkInput, setInkInput] = useState('');
  const [highlightInkAxis, setHighlightInkAxis] = useState(false);

  // 題型 3：訓練目標長條圖規劃總監（送出前絕不代算總和！）
  const [planBars, setPlanBars] = useState<number[]>([0, 0, 0, 0]);
  const [planResult, setPlanResult] = useState<TrainingPlanEvaluation | null>(null);

  const [announcerQ, inkQ, planQ] = round;

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetAll = () => {
    setVerdict(null);
    setPickedReasonId(null);
    setHighlightTrapChart(false);
    setInkInput('');
    setHighlightInkAxis(false);
    setPlanBars([0, 0, 0, 0]);
    setPlanResult(null);
    setFeedback(null);
    setStepSolved(false);
  };

  const handleSubmitStep1 = () => {
    if (stepSolved) return;
    if (!verdict || !pickedReasonId) {
      setFeedback({
        text: '請先判斷播報員的說法對不對，再從下方選出真正講得通的反駁理由喔！',
        tone: 'hint',
      });
      return;
    }

    const chosenReason = announcerQ.reasons.find((r) => r.id === pickedReasonId);
    if (verdict === 'false' && chosenReason?.isCorrect) {
      setStepSolved(true);
      setHighlightTrapChart(false);
      setFeedback({
        text: '總經理抓錯成功！一眼看穿圖表視覺陷阱，理由講得完全無懈可擊！',
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, announcerQ.errorType);
      setHighlightTrapChart(true);
      if (verdict !== 'false') {
        setFeedback({
          text: '別被菜鳥播報員的順口溜騙倒囉！仔細檢查左圖亮起來的刻度、省略符號或圖例，這句話其實暗藏視覺陷阱！',
          tone: 'hint',
        });
      } else {
        setFeedback({
          text: '抓到他說錯了！再細讀一次三個反駁理由，哪一句才真正對照左邊圖表講出關鍵原理？',
          tone: 'hint',
        });
      }
    }
  };

  const handleSubmitStep2 = () => {
    if (stepSolved) return;
    if (inkInput.trim().length === 0) {
      setFeedback({ text: '請先讀出其餘 3 位球員的柱子刻度，再從全隊總和算出缺漏值喔！', tone: 'hint' });
      return;
    }

    const parsed = Number.parseInt(inkInput, 10);
    if (parsed === inkQ.answer) {
      setStepSolved(true);
      setHighlightInkAxis(false);
      setFeedback({
        text: `墨水還原成功！${inkQ.categories[inkQ.inkBlotIndex]} 被蓋住的真實數據正是 ${inkQ.answer} ${inkQ.unitLabel}！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, 'ink_blot_reverse');
      setHighlightInkAxis(true);
      setFeedback({
        text: `再核對一次左圖標亮的縱軸刻度（1 格＝${inkQ.step}）！先把沒被蓋住的 3 位球員數值加起來，再用全隊總和 ${inkQ.teamTotal} 減掉它！`,
        tone: 'hint',
      });
    }
  };

  const handleSubmitStep3 = () => {
    if (stepSolved) return;
    const ev = evaluateStage5TrainingPlan(planQ, planBars);
    setPlanResult(ev);

    if (ev.passed) {
      setStepSolved(true);
      setFeedback({
        text: `訓練藍圖完美通過！4 人總和剛好 ${ev.sum} 顆（最低 ${ev.minVal}、最高 ${ev.maxVal}、差距 ${ev.spread}），全數滿足總經理標準！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, ev.reasonKey);
      setFeedback({
        text: ev.hint ?? '再調整一下 4 支長條高度，讓全部 4 項條件同時成立！',
        tone: 'hint',
      });
    }
  };

  const handleSubmitCurrent = () => {
    if (stepIdx === 0) handleSubmitStep1();
    else if (stepIdx === 1) handleSubmitStep2();
    else handleSubmitStep3();
  };

  const handleAdvance = () => {
    if (stepIdx === 0) {
      setStepIdx(1);
      setFeedback(null);
      setStepSolved(false);
    } else if (stepIdx === 1) {
      setStepIdx(2);
      setFeedback(null);
      setStepSolved(false);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const prevSigs = new Set([announcerQ.signature, inkQ.signature, planQ.signature]);
    setRound(generateUnit10Stage5Round(Math.random, prevSigs));
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetAll();
    markStageEnter(unit.id, stageMeta.id);
  };

  const currentSig =
    stepIdx === 0 ? announcerQ.signature : stepIdx === 1 ? inkQ.signature : planQ.signature;

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={3}
      compactPrompt={
        stepIdx === 0 ? (
          <span>
            任務 1（抓錯偵探）：對照左邊圖表，判斷菜鳥播報員的話對不對，並選出真正講得通的反駁理由！
          </span>
        ) : stepIdx === 1 ? (
          <span>
            任務 2（墨水倒推）：有 1 支柱子被墨水蓋住了！先讀出其他 3 柱刻度，再用全隊總和反推出缺漏數字！
          </span>
        ) : (
          <span>
            任務 3（規劃總監）：自由調整 4 支長條高度，同時滿足左邊 4 項條件！提交前絕不代算總和！
          </span>
        )
      }
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 5｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={3}
            title="球團總經理邏輯挑戰：抓錯・倒推・藍圖規劃"
            onStart={() => setShowMission(false)}
          >
            <p>
              歡迎來到情報室終極考驗！你將依序完成 <strong>菜鳥播報員抓錯偵探</strong>、
              <strong>墨水汙損數據倒推</strong> 與 <strong>訓練目標長條圖規劃總監</strong>。
            </p>
            <p>
              全程無自動 Tooltip、絕不代算總和，三關全勝就能捧回最高榮譽「<strong>總經理冠軍盃</strong>」！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 5：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="球團總經理的終極思維"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        <>
          <button
            id="btn-u10-s5-reset"
            type="button"
            disabled={stepSolved}
            onClick={() => {
              if (stepIdx === 0) {
                setVerdict(null);
                setPickedReasonId(null);
              } else if (stepIdx === 1) {
                setInkInput('');
              } else {
                setPlanBars([0, 0, 0, 0]);
                setPlanResult(null);
              }
              setFeedback(null);
            }}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{stepIdx === 2 ? '清空長條圖' : '重填本題'}</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u10-stage5"
              type="button"
              onClick={handleSubmitCurrent}
              className={`pit-btn px-7 py-3 rounded-2xl font-black text-base lg:text-lg flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                stepIdx === 2
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-[0_4px_0_#b45309]'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_4px_0_#065f46]'
              }`}
            >
              {stepIdx === 2 ? (
                <>
                  <ClipboardCheck className="w-5 h-5" />
                  <span>提交訓練藍圖檢驗</span>
                </>
              ) : (
                <>
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>{stepIdx === 0 ? '送出抓錯報告' : '還原缺漏數據'}</span>
                </>
              )}
            </button>
          ) : (
            <button
              id="btn-next-u10-stage5"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#9a3412] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>
                {stepIdx === 0
                  ? '下一題：墨水汙損數據倒推'
                  : stepIdx === 1
                    ? '下一題：訓練目標長條圖規劃'
                    : '領取總經理冠軍盃！'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentSig}
        data-stage5-kind={
          stepIdx === 0 ? 'announcer_detective' : stepIdx === 1 ? 'ink_blot_reverse' : 'training_planner'
        }
        data-testid="u10-stage5-board"
        className="w-full"
      >
        {/* ================= 題型 1：菜鳥播報員抓錯偵探 ================= */}
        {stepIdx === 0 && (
          <div data-testid="u10-s5-announcer" className="w-full space-y-2.5">
            <div className="bg-slate-900 text-white rounded-2xl px-4 py-2 border-2 border-orange-500/80 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-3 py-0.5 rounded-full shrink-0">
                <Megaphone className="w-3.5 h-3.5" />
                <span>菜鳥播報員發言</span>
              </span>
              <p className="text-sm lg:text-base font-black leading-snug">{announcerQ.claimQuote}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
              {/* 左側：對應即時 SVG 圖表 */}
              <div className="lg:col-span-6">
                {announcerQ.chart.chartType === 'vertical_bar' ? (
                  <VerticalBarChartSvg
                    title={announcerQ.chart.title}
                    unitLabel={announcerQ.chart.unitLabel}
                    categories={announcerQ.chart.categories}
                    values={announcerQ.chart.values}
                    step={announcerQ.chart.step}
                    omitStart={announcerQ.chart.omitStart}
                    maxTick={announcerQ.chart.maxTick}
                    highlightAxis={highlightTrapChart}
                    compact
                  />
                ) : announcerQ.chart.chartType === 'line' ? (
                  <LineChartSvg
                    title={announcerQ.chart.title}
                    innings={announcerQ.chart.innings}
                    speeds={announcerQ.chart.speeds}
                    omitStart={announcerQ.chart.omitStart}
                    step={announcerQ.chart.step}
                    maxTick={announcerQ.chart.maxTick}
                    highlightDrops={highlightTrapChart}
                    compact
                  />
                ) : (
                  <GroupedBarChartSvg
                    title={announcerQ.chart.title}
                    unitLabel={announcerQ.chart.unitLabel}
                    games={announcerQ.chart.games}
                    redValues={announcerQ.chart.redValues}
                    blueValues={announcerQ.chart.blueValues}
                    step={announcerQ.chart.step}
                    maxTick={announcerQ.chart.maxTick}
                    highlightComparison={highlightTrapChart}
                    compact
                  />
                )}
              </div>

              {/* 右側：判斷對錯 ＋ 三選一反駁理由 */}
              <div className="lg:col-span-6 bg-white rounded-2xl border-2 border-slate-300 p-3 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="btn-u10-s5-verdict-true"
                    data-testid="u10-s5-verdict-true"
                    type="button"
                    disabled={stepSolved}
                    onClick={() => {
                      setVerdict('true');
                      setFeedback(null);
                    }}
                    className={`touch-target px-3 py-2 rounded-xl border-2 text-sm font-black cursor-pointer ${
                      verdict === 'true'
                        ? 'bg-sky-100 border-sky-600 text-sky-950'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-800'
                    }`}
                  >
                    說得對，沒問題
                  </button>
                  <button
                    id="btn-u10-s5-verdict-false"
                    data-testid="u10-s5-verdict-false"
                    type="button"
                    disabled={stepSolved}
                    onClick={() => {
                      setVerdict('false');
                      setFeedback(null);
                    }}
                    className={`touch-target px-3 py-2 rounded-xl border-2 text-sm font-black cursor-pointer ${
                      verdict === 'false'
                        ? 'bg-emerald-100 border-emerald-600 text-emerald-950 shadow-[0_2px_0_#059669]'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-800'
                    }`}
                  >
                    說錯了！有視覺陷阱
                  </button>
                </div>

                <div className="space-y-1.5">
                  {announcerQ.reasons.map((r, idx) => {
                    const active = pickedReasonId === r.id;
                    const letter = ['A', 'B', 'C'][idx];
                    return (
                      <button
                        key={r.id}
                        id={`btn-u10-s5-reason-${idx}`}
                        data-testid={`u10-s5-reason-${idx}`}
                        data-correct={r.isCorrect ? 'true' : 'false'}
                        type="button"
                        disabled={stepSolved}
                        onClick={() => {
                          setPickedReasonId(r.id);
                          setFeedback(null);
                        }}
                        className={`touch-target w-full text-left px-3 py-2 rounded-xl border-2 flex items-start gap-2 cursor-pointer ${
                          active
                            ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                            : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-800'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                            active ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-white'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="text-xs lg:text-sm font-bold leading-snug">{r.text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= 題型 2：墨水汙損數據倒推 ================= */}
        {stepIdx === 1 && (
          <div
            data-testid="u10-s5-ink"
            data-answer={String(inkQ.answer)}
            className="w-full bg-white rounded-3xl border-2 border-slate-300 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
          >
            <div className="lg:col-span-7">
              <VerticalBarChartSvg
                title={inkQ.chartTitle}
                unitLabel={inkQ.unitLabel}
                categories={inkQ.categories}
                values={inkQ.values}
                step={inkQ.step}
                omitStart={null}
                maxTick={inkQ.maxTick}
                inkBlotIndex={inkQ.inkBlotIndex}
                highlightAxis={highlightInkAxis}
              />
            </div>

            <div className="lg:col-span-5 bg-slate-50 rounded-2xl border-2 border-slate-200 p-4 flex flex-col items-center gap-3">
              <div className="w-full bg-slate-900 text-white rounded-2xl p-3.5 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full">
                  <Droplets className="w-3.5 h-3.5" />
                  <span>墨水汙損檔案搶救</span>
                </div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-200">
                  <span>已知全隊 4 人總和：</span>
                  <span className="text-xl font-black text-amber-300 tabular-nums-mono">
                    {inkQ.teamTotal} {inkQ.unitLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-700">
                  <span className="text-sm font-black text-sky-300">
                    「{inkQ.categories[inkQ.inkBlotIndex]}」真實數據：
                  </span>
                  <span
                    data-testid="u10-s5-ink-display"
                    className="text-2xl font-black text-white tabular-nums-mono"
                  >
                    {inkInput.length > 0 ? `${inkInput} ${inkQ.unitLabel}` : `? ${inkQ.unitLabel}`}
                  </span>
                </div>
              </div>

              <NumberPad
                value={inkInput}
                onChange={(next) => {
                  setInkInput(next);
                  setFeedback(null);
                }}
                maxDigits={3}
                disabled={stepSolved}
                onEnter={handleSubmitStep2}
                idPrefix="u10-s5-numpad"
                compact
              />
            </div>
          </div>
        )}

        {/* ================= 題型 3：訓練目標長條圖規劃總監（開放式非唯一解） ================= */}
        {stepIdx === 2 && (
          <div
            data-testid="u10-s5-planner"
            data-sample-solution={JSON.stringify(planQ.sampleSolutions[0])}
            className="w-full bg-white rounded-3xl border-2 border-slate-300 p-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center"
          >
            {/* 左側：4 項總經理規劃條件 ＋ 送出前絕不代算總和 */}
            <div className="lg:col-span-4 bg-slate-900 text-white rounded-2xl border-2 border-orange-500/80 p-3.5 space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                <span>訓練目標藍圖（多種合法解）</span>
              </div>

              <ul className="space-y-1.5 text-xs lg:text-sm font-bold">
                <li className="bg-slate-800 rounded-xl px-3 py-1.5 border border-slate-700">
                  1. 4 人總和剛好等於{' '}
                  <strong className="text-amber-300 tabular-nums-mono">{planQ.totalTarget} 顆</strong>
                </li>
                <li className="bg-slate-800 rounded-xl px-3 py-1.5 border border-slate-700">
                  2. 每人至少達到{' '}
                  <strong className="text-sky-300 tabular-nums-mono">{planQ.minPerPlayer} 顆</strong>
                </li>
                <li className="bg-slate-800 rounded-xl px-3 py-1.5 border border-slate-700">
                  3. 最高與最低相差不超過{' '}
                  <strong className="text-emerald-300 tabular-nums-mono">{planQ.maxSpread} 顆</strong>
                </li>
                <li className="bg-slate-800 rounded-xl px-3 py-1.5 border border-slate-700">
                  4. 至少 1 位王牌達到{' '}
                  <strong className="text-orange-300 tabular-nums-mono">{planQ.aceMin} 顆以上</strong>
                </li>
              </ul>

              <div
                data-testid="u10-s5-plan-readout"
                className={`rounded-xl px-3 py-2 border text-xs font-black ${
                  planResult === null
                    ? 'bg-slate-950 border-slate-700 text-slate-300'
                    : planResult.passed
                      ? 'bg-emerald-950 border-emerald-400 text-emerald-200'
                      : 'bg-amber-950 border-amber-400 text-amber-200'
                }`}
              >
                {planResult === null
                  ? '情報檢核待機中：送出前不代算總和，請自己數刻度心算！'
                  : `檢核結果：總和 ${planResult.sum} 顆｜最低 ${planResult.minVal}｜最高 ${planResult.maxVal}｜差距 ${planResult.spread}`}
              </div>
            </div>

            {/* 右側：互動長條規劃座標板 */}
            <div className="lg:col-span-8">
              <InteractiveBarBuilderSvg
                title="球團打擊訓練目標長條圖"
                unitLabel="顆"
                categories={planQ.categories}
                values={planBars}
                step={planQ.step}
                increment={planQ.increment}
                maxTick={planQ.maxTick}
                disabled={stepSolved}
                onSetBarValue={(idx, nextVal) => {
                  setPlanResult(null);
                  setFeedback(null);
                  setPlanBars((prev) => prev.map((v, i) => (i === idx ? nextVal : v)));
                }}
                idPrefix="u10-s5-plan"
              />
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
