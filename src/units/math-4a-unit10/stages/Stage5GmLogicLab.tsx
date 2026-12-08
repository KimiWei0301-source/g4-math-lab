import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ClipboardCheck,
  Droplets,
  Megaphone,
  RotateCcw,
  Scale,
  Sparkles,
} from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { NumberPad } from '../../../components/NumberPad';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import {
  buildContradictionCourtFeedback,
  buildQuestionAskerFeedback,
  ContradictionCourtGame,
  evaluateContradictionCourt,
  evaluateQuestionAskerGuess,
  QuestionAskerGame,
  readLastNewThinkingKind,
  useThinkingGameState,
  writeLastNewThinkingKind,
} from '../../../components/thinking';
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
  generateUnit10Stage5DynamicRound,
  type TrainingPlanEvaluation,
  type Unit10Stage5DynamicQuestion,
  type Unit10Stage5DynamicRound,
} from '../utils/unit10QuestionGenerator';

/** 嚴格零 Tooltip 迷你三場安打長條圖（供 3 問猜真相球隊特徵卡使用） */
const MiniTeamBarsSvg: React.FC<{
  games: [number, number, number];
  colorHex: string;
  dimmed: boolean;
}> = ({ games, colorHex, dimmed }) => {
  const maxVal = 45;
  const barW = 18;
  const baseY = 34;
  const maxH = 28;
  return (
    <svg width={90} height={38} viewBox="0 0 90 38" aria-hidden="true">
      <line x1={8} y1={baseY} x2={82} y2={baseY} stroke="#94a3b8" strokeWidth={1.5} />
      <line x1={8} y1={baseY - maxH * 0.5} x2={82} y2={baseY - maxH * 0.5} stroke="#e2e8f0" strokeWidth={1} strokeDasharray="2 2" />
      {games.map((val, i) => {
        const h = Math.max(4, Math.round((val / maxVal) * maxH));
        const x = 14 + i * 23;
        return (
          <rect
            key={i}
            x={x}
            y={baseY - h}
            width={barW}
            height={h}
            rx={3}
            fill={dimmed ? '#94a3b8' : colorHex}
            opacity={dimmed ? 0.5 : 0.92}
          />
        );
      })}
    </svg>
  );
};

function getU10TaskShortName(task: Unit10Stage5DynamicQuestion): string {
  switch (task.kind) {
    case 'question_asker':
      return '3 問猜真相';
    case 'contradiction_court':
      return '矛盾法庭';
    case 'announcer_detective':
      return '播報員抓錯偵探';
    case 'ink_blot_reverse':
      return '墨水汙損數據倒推';
    case 'training_planner':
      return '訓練目標長條圖規劃';
  }
}

/**
 * 第 10 單元 關卡 5【球團總經理邏輯挑戰室】（動態 5 選 3 題型輪替池）：
 * 1. 新思維機制（3 問猜真相 ↔ 矛盾法庭，相鄰輪次優先切換）
 * 2. 既有邏輯題（菜鳥播報員抓錯偵探 或 墨水汙損數據倒推 隨機抽）
 * 3. 既有壓軸：訓練目標長條圖規劃總監（開放式非唯一解；送出前絕不自動幫算總和！）
 */
export const Stage5GmLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = unit.stages[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const useSessionMemory = rngProp === undefined;
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<Unit10Stage5DynamicRound>(() => {
    const lastNewKind = useSessionMemory ? readLastNewThinkingKind(unit.id) : undefined;
    const next = generateUnit10Stage5DynamicRound(rng, { lastNewKind });
    if (useSessionMemory) writeLastNewThinkingKind(unit.id, next[0].kind);
    return next;
  });
  const [stepIdx, setStepIdx] = useState<0 | 1 | 2>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    text: React.ReactNode;
    tone: 'info' | 'hint' | 'success';
  } | null>(null);

  const thinking = useThinkingGameState(stepSolved);

  // 既有題型：播報員抓錯偵探
  const [verdict, setVerdict] = useState<'true' | 'false' | null>(null);
  const [pickedReasonId, setPickedReasonId] = useState<string | null>(null);
  const [highlightTrapChart, setHighlightTrapChart] = useState(false);

  // 既有題型：墨水汙損數據倒推
  const [inkInput, setInkInput] = useState('');
  const [highlightInkAxis, setHighlightInkAxis] = useState(false);

  // 既有題型：訓練目標長條圖規劃總監（送出前絕不代算總和！）
  const [planBars, setPlanBars] = useState<number[]>([0, 0, 0, 0]);
  const [planResult, setPlanResult] = useState<TrainingPlanEvaluation | null>(null);

  const currentTask: Unit10Stage5DynamicQuestion = round[stepIdx];
  const planQ = round[2];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetAll = () => {
    thinking.resetThinkingState();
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

  const handleSubmitAnnouncer = () => {
    if (currentTask.kind !== 'announcer_detective' || stepSolved) return;
    if (!verdict || !pickedReasonId) {
      setFeedback({
        text: '請先判斷播報員的說法對不對，再從下方選出真正講得通的反駁理由喔！',
        tone: 'hint',
      });
      return;
    }

    const chosenReason = currentTask.reasons.find((r) => r.id === pickedReasonId);
    if (verdict === 'false' && chosenReason?.isCorrect) {
      setStepSolved(true);
      setHighlightTrapChart(false);
      setFeedback({
        text: '總經理抓錯成功！一眼看穿圖表視覺陷阱，理由講得完全無懈可擊！',
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, currentTask.errorType);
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

  const handleSubmitInk = () => {
    if (currentTask.kind !== 'ink_blot_reverse' || stepSolved) return;
    if (inkInput.trim().length === 0) {
      setFeedback({ text: '請先讀出其餘 3 位球員的柱子刻度，再從全隊總和算出缺漏值喔！', tone: 'hint' });
      return;
    }

    const parsed = Number.parseInt(inkInput, 10);
    if (parsed === currentTask.answer) {
      setStepSolved(true);
      setHighlightInkAxis(false);
      setFeedback({
        text: `墨水還原成功！${currentTask.categories[currentTask.inkBlotIndex]} 被蓋住的真實數據正是 ${currentTask.answer} ${currentTask.unitLabel}！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, 'ink_blot_reverse');
      setHighlightInkAxis(true);
      setFeedback({
        text: `再核對一次左圖標亮的縱軸刻度（1 格＝${currentTask.step}）！先把沒被蓋住的 3 位球員數值加起來，再用全隊總和 ${currentTask.teamTotal} 減掉它！`,
        tone: 'hint',
      });
    }
  };

  const handleSubmitPlan = () => {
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

  const handleSubmitQuestionAsker = () => {
    if (currentTask.kind !== 'question_asker' || stepSolved) return;
    const ev = evaluateQuestionAskerGuess(currentTask, thinking.qaPickedId, thinking.qaAskedLog);
    if (ev.passed) {
      setStepSolved(true);
    } else {
      markMistake(unit.id, stageMeta.id, `u10_qa_${ev.reasonKey}`);
    }
    setFeedback(buildQuestionAskerFeedback(currentTask, thinking.qaPickedId, ev));
  };

  const handleSubmitContradiction = () => {
    if (currentTask.kind !== 'contradiction_court' || stepSolved) return;
    const ev = evaluateContradictionCourt(
      currentTask,
      thinking.ccSelectedClues,
      thinking.ccSelectedReasonId
    );
    if (ev.passed) {
      setStepSolved(true);
    } else {
      markMistake(unit.id, stageMeta.id, `u10_cc_${ev.reasonKey}`);
    }
    setFeedback(buildContradictionCourtFeedback(currentTask, ev));
  };

  const handleSubmitCurrent = () => {
    switch (currentTask.kind) {
      case 'question_asker':
        handleSubmitQuestionAsker();
        break;
      case 'contradiction_court':
        handleSubmitContradiction();
        break;
      case 'announcer_detective':
        handleSubmitAnnouncer();
        break;
      case 'ink_blot_reverse':
        handleSubmitInk();
        break;
      case 'training_planner':
        handleSubmitPlan();
        break;
    }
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
    const prevSigs = new Set(round.map((t) => t.signature));
    const nextRound = generateUnit10Stage5DynamicRound(rng, {
      prevSignatures: prevSigs,
      lastNewKind: round[0].kind,
    });
    if (useSessionMemory) writeLastNewThinkingKind(unit.id, nextRound[0].kind);
    setRound(nextRound);
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetAll();
    markStageEnter(unit.id, stageMeta.id);
  };

  const nextTask = stepIdx < 2 ? round[stepIdx + 1] : null;
  const resetLabel =
    currentTask.kind === 'question_asker'
      ? '清除排除標記'
      : currentTask.kind === 'contradiction_court'
        ? '重選線索與理由'
        : currentTask.kind === 'training_planner'
          ? '清空長條圖'
          : '重填本題';

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={3}
      compactPrompt={
        currentTask.kind === 'question_asker' ? (
          <span>
            任務 {stepIdx + 1}（3 問猜真相）：最多問電腦 <strong>3 個問題</strong>，自己點擊球隊情報卡標記排除，隨時可「鎖定真相」！
          </span>
        ) : currentTask.kind === 'contradiction_court' ? (
          <span>
            任務 {stepIdx + 1}（矛盾法庭）：4 張統計線索裡恰好有 <strong>2 張互相打架</strong>！先點出那 2 張，再選出矛盾理由！
          </span>
        ) : currentTask.kind === 'announcer_detective' ? (
          <span>
            任務 {stepIdx + 1}（抓錯偵探）：對照左邊圖表，判斷菜鳥播報員的話對不對，並選出真正講得通的反駁理由！
          </span>
        ) : currentTask.kind === 'ink_blot_reverse' ? (
          <span>
            任務 {stepIdx + 1}（墨水倒推）：有 1 支柱子被墨水蓋住了！先讀出其他 3 柱刻度，再用全隊總和反推出缺漏數字！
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
            title="球團總經理邏輯挑戰：動態 5 選 3"
            onStart={() => setShowMission(false)}
          >
            <p>
              歡迎來到情報室終極輪替考驗！本輪抽出 <strong>{getU10TaskShortName(round[0])}</strong>、
              <strong>{getU10TaskShortName(round[1])}</strong> 與壓軸 <strong>{getU10TaskShortName(round[2])}</strong>。
            </p>
            <p>
              全程無 Tooltip、不代算、不自動幫排除，三關全勝就能捧回「<strong>總經理冠軍盃</strong>」（重玩會切換不同思維題型喔）！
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
              if (currentTask.kind === 'question_asker') {
                thinking.clearQaMarks();
              } else if (currentTask.kind === 'contradiction_court') {
                thinking.resetCcSelection();
              } else if (currentTask.kind === 'announcer_detective') {
                setVerdict(null);
                setPickedReasonId(null);
              } else if (currentTask.kind === 'ink_blot_reverse') {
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
            <span>{resetLabel}</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u10-stage5"
              type="button"
              onClick={handleSubmitCurrent}
              className={`pit-btn px-7 py-3 rounded-2xl font-black text-base lg:text-lg flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                currentTask.kind === 'training_planner'
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-[0_4px_0_#b45309]'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_4px_0_#065f46]'
              }`}
            >
              {currentTask.kind === 'training_planner' ? (
                <>
                  <ClipboardCheck className="w-5 h-5" />
                  <span>提交訓練藍圖檢驗</span>
                </>
              ) : currentTask.kind === 'question_asker' ? (
                <>
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>鎖定真相</span>
                </>
              ) : currentTask.kind === 'contradiction_court' ? (
                <>
                  <Scale className="w-5 h-5" />
                  <span>宣判矛盾真相</span>
                </>
              ) : (
                <>
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>
                    {currentTask.kind === 'announcer_detective' ? '送出抓錯報告' : '還原缺漏數據'}
                  </span>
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
                {nextTask ? `下一題：${getU10TaskShortName(nextTask)}` : '領取總經理冠軍盃！'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentTask.signature}
        data-stage5-kind={currentTask.kind}
        data-testid="u10-stage5-board"
        className="w-full"
      >
        {/* ================= 新題型 A：換你當發問者（3 問猜真相） ================= */}
        {currentTask.kind === 'question_asker' && (
          <QuestionAskerGame
            question={currentTask}
            askedLog={thinking.qaAskedLog}
            eliminatedIds={thinking.qaEliminatedIds}
            pickedCandidateId={thinking.qaPickedId}
            solved={stepSolved}
            accentTheme="orange"
            idPrefix="u10-qa"
            onAskQuestion={(pid) => {
              thinking.askQuestion(currentTask, pid);
              setFeedback(null);
            }}
            onToggleEliminate={(cid) => {
              thinking.toggleQaEliminate(cid);
              setFeedback(null);
            }}
            onPickCandidate={(cid) => {
              thinking.pickQaCandidate(cid);
              setFeedback(null);
            }}
            renderCandidate={(cand, st) => (
              <div className="flex flex-col items-center justify-center gap-0.5">
                <span
                  className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                    cand.payload.venue === 'home'
                      ? 'bg-orange-100 text-orange-900 border border-orange-300'
                      : 'bg-sky-100 text-sky-900 border border-sky-300'
                  }`}
                >
                  {cand.payload.venue === 'home' ? '主場' : '客場'}
                </span>
                <MiniTeamBarsSvg
                  games={cand.payload.games}
                  colorHex={cand.payload.colorHex}
                  dimmed={st.eliminated}
                />
                <div className="text-[11px] xl:text-xs font-black text-slate-800 tabular-nums-mono leading-tight">
                  {cand.payload.games.join('・')} 支
                </div>
              </div>
            )}
          />
        )}

        {/* ================= 新題型 B：誰跟誰打架了？（矛盾法庭） ================= */}
        {currentTask.kind === 'contradiction_court' && (
          <ContradictionCourtGame
            question={currentTask}
            selectedClueIds={thinking.ccSelectedClues}
            selectedReasonId={thinking.ccSelectedReasonId}
            solved={stepSolved}
            accentTheme="orange"
            idPrefix="u10-cc"
            onToggleClue={(cid) => {
              thinking.toggleCcClue(cid);
              setFeedback(null);
            }}
            onSelectReason={(rid) => {
              thinking.selectCcReason(rid);
              setFeedback(null);
            }}
          />
        )}

        {/* ================= 既有題型 1：菜鳥播報員抓錯偵探 ================= */}
        {currentTask.kind === 'announcer_detective' && (
          <div data-testid="u10-s5-announcer" className="w-full space-y-2.5">
            <div className="bg-slate-900 text-white rounded-2xl px-4 py-2 border-2 border-orange-500/80 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-3 py-0.5 rounded-full shrink-0">
                <Megaphone className="w-3.5 h-3.5" />
                <span>菜鳥播報員發言</span>
              </span>
              <p className="text-sm lg:text-base font-black leading-snug">{currentTask.claimQuote}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
              {/* 左側：對應即時 SVG 圖表 */}
              <div className="lg:col-span-6">
                {currentTask.chart.chartType === 'vertical_bar' ? (
                  <VerticalBarChartSvg
                    title={currentTask.chart.title}
                    unitLabel={currentTask.chart.unitLabel}
                    categories={currentTask.chart.categories}
                    values={currentTask.chart.values}
                    step={currentTask.chart.step}
                    omitStart={currentTask.chart.omitStart}
                    maxTick={currentTask.chart.maxTick}
                    highlightAxis={highlightTrapChart}
                    compact
                  />
                ) : currentTask.chart.chartType === 'line' ? (
                  <LineChartSvg
                    title={currentTask.chart.title}
                    innings={currentTask.chart.innings}
                    speeds={currentTask.chart.speeds}
                    omitStart={currentTask.chart.omitStart}
                    step={currentTask.chart.step}
                    maxTick={currentTask.chart.maxTick}
                    highlightDrops={highlightTrapChart}
                    compact
                  />
                ) : (
                  <GroupedBarChartSvg
                    title={currentTask.chart.title}
                    unitLabel={currentTask.chart.unitLabel}
                    games={currentTask.chart.games}
                    redValues={currentTask.chart.redValues}
                    blueValues={currentTask.chart.blueValues}
                    step={currentTask.chart.step}
                    maxTick={currentTask.chart.maxTick}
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
                  {currentTask.reasons.map((r, idx) => {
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

        {/* ================= 既有題型 2：墨水汙損數據倒推 ================= */}
        {currentTask.kind === 'ink_blot_reverse' && (
          <div
            data-testid="u10-s5-ink"
            data-answer={String(currentTask.answer)}
            className="w-full bg-white rounded-3xl border-2 border-slate-300 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
          >
            <div className="lg:col-span-7">
              <VerticalBarChartSvg
                title={currentTask.chartTitle}
                unitLabel={currentTask.unitLabel}
                categories={currentTask.categories}
                values={currentTask.values}
                step={currentTask.step}
                omitStart={null}
                maxTick={currentTask.maxTick}
                inkBlotIndex={currentTask.inkBlotIndex}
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
                    {currentTask.teamTotal} {currentTask.unitLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-700">
                  <span className="text-sm font-black text-sky-300">
                    「{currentTask.categories[currentTask.inkBlotIndex]}」真實數據：
                  </span>
                  <span
                    data-testid="u10-s5-ink-display"
                    className="text-2xl font-black text-white tabular-nums-mono"
                  >
                    {inkInput.length > 0 ? `${inkInput} ${currentTask.unitLabel}` : `? ${currentTask.unitLabel}`}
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
                onEnter={handleSubmitInk}
                idPrefix="u10-s5-numpad"
                compact
              />
            </div>
          </div>
        )}

        {/* ================= 壓軸題型 3：訓練目標長條圖規劃總監（開放式非唯一解） ================= */}
        {currentTask.kind === 'training_planner' && (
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
