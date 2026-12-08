import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  Timer,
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
import { formatCentis, parseDecimalInputToCentis } from '../../../utils/decimalMath';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import {
  evaluateStage5Ballast,
  generateUnit07Stage5DynamicRound,
  type BallastEvaluation,
  type Unit07Stage5DynamicQuestion,
  type Unit07Stage5DynamicRound,
} from '../utils/unit07QuestionGenerator';

function getU7TaskShortName(task: Unit07Stage5DynamicQuestion): string {
  switch (task.kind) {
    case 'question_asker':
      return '3 問猜真相';
    case 'contradiction_court':
      return '矛盾法庭';
    case 'rookie_detective':
      return '計時員抓錯偵探';
    case 'reverse_timing':
      return '排位賽秒差倒推';
    case 'ballast_director':
      return '空力零件配重總監';
  }
}

/**
 * 第 7 單元 關卡 5【賽事總監邏輯挑戰室】（動態 5 選 3 題型輪替池）：
 * 1. 新思維機制（3 問猜真相 ↔ 矛盾法庭，相鄰輪次優先切換）
 * 2. 既有邏輯題（菜鳥計時員抓錯偵探 或 排位賽秒差逆向倒推 隨機抽）
 * 3. 既有壓軸：空力零件配重總監（開放式非唯一解；按「上磅秤檢驗」前絕不自動幫算總重量！）
 */
export const Stage5DirectorLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = unit.stages[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const useSessionMemory = rngProp === undefined;
  const rng = rngProp ?? Math.random;

  const [round, setRound] = useState<Unit07Stage5DynamicRound>(() => {
    const lastNewKind = useSessionMemory ? readLastNewThinkingKind(unit.id) : undefined;
    const next = generateUnit07Stage5DynamicRound(rng, { lastNewKind });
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

  // 既有題型狀態：抓錯偵探
  const [pickedWrongStep, setPickedWrongStep] = useState<number | null>(null);
  const [pickedReasonId, setPickedReasonId] = useState<string | null>(null);

  // 既有題型狀態：排位賽秒差逆向倒推
  const [reverseInput, setReverseInput] = useState('');

  // 既有題型狀態：空力零件配重總監（送出前絕不自動算總重！）
  const [quantities, setQuantities] = useState<number[]>([0, 0, 0, 0]);
  const [scaleResult, setScaleResult] = useState<BallastEvaluation | null>(null);

  const currentTask: Unit07Stage5DynamicQuestion = round[stepIdx];
  const ballastQ = round[2];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetAllStepStates = () => {
    thinking.resetThinkingState();
    setPickedWrongStep(null);
    setPickedReasonId(null);
    setReverseInput('');
    setQuantities([0, 0, 0, 0]);
    setScaleResult(null);
    setFeedback(null);
    setStepSolved(false);
  };

  const handleSubmitDetective = () => {
    if (currentTask.kind !== 'rookie_detective' || stepSolved) return;
    if (pickedWrongStep === null || pickedReasonId === null) {
      setFeedback({
        text: '請先在左邊點出「哪一步算錯」，再於右邊選出「講得通的原因」喔！',
        tone: 'hint',
      });
      return;
    }

    const chosenReason = currentTask.reasons.find((r) => r.id === pickedReasonId);
    const stepRight = pickedWrongStep === currentTask.wrongStepIndex;
    const reasonRight = Boolean(chosenReason?.isCorrect);

    if (stepRight && reasonRight) {
      setStepSolved(true);
      setFeedback({
        text: '計時神探破案成功！準確揪出出錯步驟，而且抓錯理由講得完全無懈可擊！',
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, currentTask.errorType);
      if (!stepRight) {
        setFeedback({
          text: '你選的這一步其實沒錯喔！仔細重讀菜鳥計時員的三個步驟，找出真正違反小數位值規則的那一步！',
          tone: 'hint',
        });
      } else {
        setFeedback({
          text: '抓到出錯步驟了！不過右邊的理由再細讀一次，哪一句才真正講到小數位值與對齊的核心原理？',
          tone: 'hint',
        });
      }
    }
  };

  const handleSubmitReverse = () => {
    if (currentTask.kind !== 'reverse_timing' || stepSolved) return;
    const parsed = parseDecimalInputToCentis(reverseInput);
    if (!parsed.valid) {
      markMistake(unit.id, stageMeta.id, 'reverse_timing_format');
      setFeedback({
        text:
          parsed.reason === 'too_many_decimals'
            ? '賽道計時讀數最多到百分位（小數點後兩位）喔！'
            : '請先輸入推算出的二位小數秒數再確認喔！',
        tone: 'hint',
      });
      return;
    }

    if (parsed.centis === currentTask.answerCentis) {
      setStepSolved(true);
      setFeedback({
        text: `完美倒推！${currentTask.targetCar} 的單段時間正是 ${formatCentis(currentTask.answerCentis, { fixedTwo: true })} 秒，秒差因果邏輯滿分！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, 'reverse_timing');
      if (parsed.centis === currentTask.flippedTrapCentis) {
        setFeedback({
          text: '小心把快慢加減搞反囉！賽車比賽「快」代表花的時間越「少」（減法），「慢」代表花的時間越「多」（加法），再一步步推一次！',
          tone: 'hint',
        });
      } else {
        setFeedback({
          text: `再核對一次兩條線索！先從已知的 ${currentTask.knownCar} 出發算出中間那台車，記得「快＝秒數少、慢＝秒數多」並對齊小數點加減！`,
          tone: 'hint',
        });
      }
    }
  };

  const handleSubmitBallast = () => {
    if (stepSolved) return;
    const ev = evaluateStage5Ballast(ballastQ, quantities);
    setScaleResult(ev);

    if (ev.passed) {
      setStepSolved(true);
      setFeedback({
        text: `空力配重檢驗過關！磅秤實測 ${formatCentis(ev.totalCentis, { fixedTwo: true })} 公斤（選用 ${ev.distinctTypes} 種零件），完美符合賽事總監規範！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, ev.reasonKey);
      setFeedback({
        text: ev.hint ?? '再調整看看空力配重零件組合吧！',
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
      markMistake(unit.id, stageMeta.id, `u7_qa_${ev.reasonKey}`);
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
      markMistake(unit.id, stageMeta.id, `u7_cc_${ev.reasonKey}`);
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
      case 'rookie_detective':
        handleSubmitDetective();
        break;
      case 'reverse_timing':
        handleSubmitReverse();
        break;
      case 'ballast_director':
        handleSubmitBallast();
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
    const nextRound = generateUnit07Stage5DynamicRound(rng, {
      prevSignatures: prevSigs,
      lastNewKind: round[0].kind,
    });
    if (useSessionMemory) writeLastNewThinkingKind(unit.id, nextRound[0].kind);
    setRound(nextRound);
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetAllStepStates();
    markStageEnter(unit.id, stageMeta.id);
  };

  const adjustPartQty = (idx: number, delta: number) => {
    if (stepSolved) return;
    setScaleResult(null);
    setFeedback(null);
    setQuantities((prev) =>
      prev.map((q, i) =>
        i === idx ? Math.max(0, Math.min(ballastQ.maxQtyPerPart, q + delta)) : q
      )
    );
  };

  const nextTask = stepIdx < 2 ? round[stepIdx + 1] : null;
  const resetLabel =
    currentTask.kind === 'question_asker'
      ? '清除排除標記'
      : currentTask.kind === 'contradiction_court'
        ? '重選線索與理由'
        : currentTask.kind === 'ballast_director'
          ? '清空磅秤'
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
            任務 {stepIdx + 1}（3 問猜真相）：最多問電腦 <strong>3 個問題</strong>，自己點擊晶片卡標記排除，隨時可「鎖定真相」！
          </span>
        ) : currentTask.kind === 'contradiction_court' ? (
          <span>
            任務 {stepIdx + 1}（矛盾法庭）：4 張計時線索裡恰好有 <strong>2 張互相打架</strong>！先點出那 2 張，再選出矛盾理由！
          </span>
        ) : currentTask.kind === 'rookie_detective' ? (
          <span>
            任務 {stepIdx + 1}（抓錯偵探）：菜鳥計時員把小數題算錯了！先點出出錯的那一步，再選出真正講得通的原因！
          </span>
        ) : currentTask.kind === 'reverse_timing' ? (
          <span>
            任務 {stepIdx + 1}（秒差倒推）：仔細閱讀 3 台車的快慢線索（快＝秒數少、慢＝秒數多），推算出目標賽車的單段秒數！
          </span>
        ) : (
          <span>
            任務 3（配重總監）：自由搭配零件達成目標重量區間與種類限制！按「上磅秤檢驗」前不會偷幫你算總重喔！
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
            title="賽事總監邏輯挑戰：動態 5 選 3"
            onStart={() => setShowMission(false)}
          >
            <p>
              歡迎來到 F1 計時塔終極輪替考驗！本輪抽出 <strong>{getU7TaskShortName(round[0])}</strong>、
              <strong>{getU7TaskShortName(round[1])}</strong> 與壓軸 <strong>{getU7TaskShortName(round[2])}</strong>。
            </p>
            <p>
              全程不自動代算、不自動幫排除，三關全勝就能捧回「<strong>賽事總監金盃</strong>」（重玩會切換不同思維題型喔）！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 5：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="賽事總監的終極思維"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        <>
          <button
            id="btn-u7-s5-reset"
            type="button"
            disabled={stepSolved}
            onClick={() => {
              if (currentTask.kind === 'question_asker') {
                thinking.clearQaMarks();
              } else if (currentTask.kind === 'contradiction_court') {
                thinking.resetCcSelection();
              } else if (currentTask.kind === 'rookie_detective') {
                setPickedWrongStep(null);
                setPickedReasonId(null);
              } else if (currentTask.kind === 'reverse_timing') {
                setReverseInput('');
              } else {
                setQuantities([0, 0, 0, 0]);
                setScaleResult(null);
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
              id="btn-submit-u7-stage5"
              type="button"
              onClick={handleSubmitCurrent}
              className={`pit-btn px-7 py-3 rounded-2xl font-black text-base lg:text-lg flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                currentTask.kind === 'ballast_director'
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-[0_4px_0_#b45309]'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_4px_0_#065f46]'
              }`}
            >
              {currentTask.kind === 'ballast_director' ? (
                <>
                  <Scale className="w-5 h-5" />
                  <span>上磅秤檢驗</span>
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
                    {currentTask.kind === 'rookie_detective' ? '送出抓錯報告' : '確認倒推秒數'}
                  </span>
                </>
              )}
            </button>
          ) : (
            <button
              id="btn-next-u7-stage5"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#0369a1] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>
                {nextTask ? `下一題：${getU7TaskShortName(nextTask)}` : '領取賽事總監金盃！'}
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
        data-testid="u7-stage5-board"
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
            accentTheme="sky"
            idPrefix="u7-qa"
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
              <div className="flex flex-col items-center justify-center gap-1 py-1">
                <span
                  className={`inline-flex items-baseline gap-1 px-2.5 py-1.5 rounded-xl border-2 tabular-nums-mono ${
                    st.eliminated
                      ? 'bg-slate-200 border-slate-300 text-slate-500'
                      : 'bg-sky-950 border-sky-700 text-amber-300'
                  }`}
                >
                  <span className="text-xl xl:text-2xl font-black leading-none">
                    {cand.payload.display}
                  </span>
                  <span
                    className={`text-[11px] font-bold ${
                      st.eliminated ? 'text-slate-500' : 'text-sky-200'
                    }`}
                  >
                    秒
                  </span>
                </span>
                <span className="text-[10px] font-bold text-slate-500">F1 單段計時</span>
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
            accentTheme="sky"
            idPrefix="u7-cc"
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

        {/* ================= 既有題型 1：菜鳥計時員抓錯偵探 ================= */}
        {currentTask.kind === 'rookie_detective' && (
          <div
            data-testid="u7-s5-detective"
            data-wrong-step={String(currentTask.wrongStepIndex)}
            className="w-full space-y-3"
          >
            <div className="bg-sky-950 text-white rounded-2xl px-5 py-2.5 border-2 border-sky-800 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-3 py-1 rounded-full shrink-0">
                <Search className="w-3.5 h-3.5" />
                <span>菜鳥計時員出包案件</span>
              </span>
              <h2 className="text-base lg:text-lg font-black">{currentTask.problemTitle}</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
              {/* 左側：點選出錯步驟 */}
              <div className="lg:col-span-6 bg-white rounded-2xl border-2 border-slate-300 p-3.5 space-y-2">
                <h3 className="text-sm font-black text-slate-900">
                  第一步｜點出菜鳥計時員「哪一步」開始出錯：
                </h3>
                <div className="space-y-2">
                  {currentTask.steps.map((stepText, idx) => {
                    const active = pickedWrongStep === idx;
                    return (
                      <button
                        key={idx}
                        id={`btn-u7-s5-step-${idx}`}
                        data-testid={`u7-s5-step-${idx}`}
                        type="button"
                        disabled={stepSolved}
                        onClick={() => {
                          setPickedWrongStep(idx);
                          setFeedback(null);
                        }}
                        className={`touch-target w-full text-left px-3.5 py-2.5 rounded-2xl border-2 flex items-center gap-2.5 cursor-pointer transition-all ${
                          active
                            ? 'bg-sky-50 border-sky-600 text-sky-950 shadow-[0_3px_0_#0284c7]'
                            : 'bg-slate-50 hover:bg-sky-50/60 border-slate-300 text-slate-800'
                        }`}
                      >
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-black shrink-0 ${
                            active ? 'bg-sky-600 text-white' : 'bg-slate-800 text-white'
                          }`}
                        >
                          步驟 {idx + 1}
                        </span>
                        <span className="text-sm font-bold leading-snug">{stepText}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 右側：選出真正講得通的原因 */}
              <div className="lg:col-span-6 bg-white rounded-2xl border-2 border-slate-300 p-3.5 space-y-2">
                <h3 className="text-sm font-black text-slate-900">
                  第二步｜選出真正講得通的糾正理由（三選一）：
                </h3>
                <div className="space-y-2">
                  {currentTask.reasons.map((reason, idx) => {
                    const active = pickedReasonId === reason.id;
                    const badgeLetter = ['A', 'B', 'C'][idx];
                    return (
                      <button
                        key={reason.id}
                        id={`btn-u7-s5-reason-${idx}`}
                        data-testid={`u7-s5-reason-${idx}`}
                        data-correct={reason.isCorrect ? 'true' : 'false'}
                        type="button"
                        disabled={stepSolved}
                        onClick={() => {
                          setPickedReasonId(reason.id);
                          setFeedback(null);
                        }}
                        className={`touch-target w-full text-left px-3.5 py-2.5 rounded-2xl border-2 flex items-start gap-2.5 cursor-pointer transition-all ${
                          active
                            ? 'bg-emerald-50 border-emerald-600 text-emerald-950 shadow-[0_3px_0_#059669]'
                            : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-800'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                            active ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-white'
                          }`}
                        >
                          {badgeLetter}
                        </span>
                        <span className="text-sm font-bold leading-snug">{reason.text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= 既有題型 2：排位賽秒差逆向倒推 ================= */}
        {currentTask.kind === 'reverse_timing' && (
          <div
            data-testid="u7-s5-reverse"
            data-answer-centis={String(currentTask.answerCentis)}
            className="w-full bg-white rounded-3xl border-2 border-slate-300 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
          >
            {/* 左側：三車秒差線索板 */}
            <div className="lg:col-span-6 bg-sky-950 text-white rounded-2xl border-2 border-sky-800 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-3 py-0.5 rounded-full">
                  <Timer className="w-3.5 h-3.5" />
                  <span>排位賽第一計時段紀錄</span>
                </span>
                <span className="text-xs font-black text-sky-200">
                  ★ 跑越快＝秒數越少 ｜ 跑越慢＝秒數越多
                </span>
              </div>

              <div className="bg-slate-900 rounded-xl border border-sky-500/60 px-4 py-2.5 flex items-center justify-between">
                <span className="text-sm font-bold text-sky-200">
                  已知「{currentTask.knownCar}」的單段時間：
                </span>
                <span className="text-2xl font-black text-amber-300 tabular-nums-mono">
                  {formatCentis(currentTask.knownCentis, { fixedTwo: true })} 秒
                </span>
              </div>

              <div className="space-y-1.5">
                {currentTask.clueLines.map((line, idx) => (
                  <div
                    key={idx}
                    className="bg-sky-900/70 border border-sky-700 rounded-xl px-3.5 py-2 text-sm font-black text-white flex items-center gap-2"
                  >
                    <span className="text-xs font-black bg-sky-500 text-slate-950 px-2 py-0.5 rounded-md shrink-0">
                      線索 {idx + 1}
                    </span>
                    <span>{line}</span>
                  </div>
                ))}
              </div>

              <div className="bg-emerald-950/80 border border-emerald-500/70 rounded-xl px-3.5 py-2 text-base font-black text-emerald-200">
                請問：「{currentTask.targetCar}」的單段時間是幾秒？
              </div>
            </div>

            {/* 右側：輸入顯示框 ＋ 雙棲小數鍵盤 */}
            <div className="lg:col-span-6 bg-slate-50 rounded-2xl border-2 border-slate-200 p-4 flex flex-col items-center gap-3">
              <div className="w-full flex items-center justify-between bg-white rounded-2xl border-2 border-sky-400 px-4 py-2.5">
                <span className="text-sm font-black text-slate-700">
                  {currentTask.targetCar} 推算秒數：
                </span>
                <span
                  data-testid="u7-s5-reverse-display"
                  className="text-3xl font-black tabular-nums-mono text-slate-950"
                >
                  {reverseInput.length > 0 ? `${reverseInput} 秒` : '? 秒'}
                </span>
              </div>

              <NumberPad
                value={reverseInput}
                onChange={(next) => {
                  setReverseInput(next);
                  setFeedback(null);
                }}
                allowDecimal
                maxDigits={5}
                disabled={stepSolved}
                onEnter={handleSubmitReverse}
                idPrefix="u7-s5-numpad"
                compact
              />
            </div>
          </div>
        )}

        {/* ================= 壓軸題型 3：空力零件配重總監（開放式非唯一解） ================= */}
        {currentTask.kind === 'ballast_director' && (
          <div
            data-testid="u7-s5-ballast"
            data-min-centis={String(ballastQ.minWeightCentis)}
            data-max-centis={String(ballastQ.maxWeightCentis)}
            data-sample-solution={JSON.stringify(ballastQ.sampleSolutions[0])}
            className="w-full bg-white rounded-3xl border-2 border-slate-300 p-4 space-y-3"
          >
            {/* 雙重任務條件橫幅（絕不提前顯示目前總重！） */}
            <div className="bg-sky-950 text-white rounded-2xl px-4 py-2.5 border-2 border-sky-800 flex items-center justify-between gap-3 flex-wrap">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-3 py-0.5 rounded-full">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>空力零件配重總監（多種合法解）</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap text-sm font-black">
                  <span className="bg-sky-900 border border-sky-500 px-3 py-0.5 rounded-lg">
                    條件 1：總重須落在{' '}
                    <strong className="text-amber-300 tabular-nums-mono">
                      {formatCentis(ballastQ.minWeightCentis, { fixedTwo: true })} ～{' '}
                      {formatCentis(ballastQ.maxWeightCentis, { fixedTwo: true })} 公斤
                    </strong>
                  </span>
                  <span className="bg-amber-950/70 border border-amber-500/80 px-3 py-0.5 rounded-lg">
                    條件 2：至少選用{' '}
                    <strong className="text-amber-300">{ballastQ.minDistinctTypes} 種不同零件</strong>
                  </span>
                </div>
              </div>

              {/* 磅秤狀態：按「上磅秤檢驗」前絕不顯示總重量！ */}
              <div
                data-testid="u7-s5-scale-readout"
                className={`rounded-xl px-3.5 py-2 border-2 text-right shrink-0 ${
                  scaleResult === null
                    ? 'bg-slate-900 border-slate-700 text-slate-300'
                    : scaleResult.passed
                      ? 'bg-emerald-950 border-emerald-400 text-emerald-200'
                      : 'bg-amber-950 border-amber-400 text-amber-200'
                }`}
              >
                {scaleResult === null ? (
                  <>
                    <div className="text-[11px] font-bold">電子磅秤待機中</div>
                    <div className="text-xs font-black text-sky-300">送出前不代算總重</div>
                  </>
                ) : (
                  <>
                    <div className="text-[11px] font-bold">磅秤實測讀數（{scaleResult.distinctTypes} 種零件）</div>
                    <div className="text-xl font-black tabular-nums-mono text-amber-300">
                      {formatCentis(scaleResult.totalCentis, { fixedTwo: true })} 公斤
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 4 種空力配重零件卡片 */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {ballastQ.parts.map((part, idx) => {
                const qty = quantities[idx] ?? 0;
                return (
                  <div
                    key={part.id}
                    data-testid={`u7-s5-part-card-${idx}`}
                    className={`rounded-2xl border-2 p-3 flex flex-col justify-between gap-2.5 ${part.colorClass}`}
                  >
                    <div className="space-y-0.5">
                      <div className="text-sm font-black">{part.name}</div>
                      <div className="text-xl font-black tabular-nums-mono">
                        {part.weightDisplay} <span className="text-xs font-bold">公斤／片</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-1.5 bg-white/90 rounded-xl p-1.5 border border-slate-200">
                      <button
                        id={`btn-u7-s5-part-dec-${idx}`}
                        data-testid={`u7-s5-part-dec-${idx}`}
                        type="button"
                        disabled={stepSolved || qty <= 0}
                        aria-label={`減少 ${part.name}`}
                        onClick={() => adjustPartQty(idx, -1)}
                        className="touch-target w-12 h-12 rounded-xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-900 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-5 h-5 stroke-[2.75]" />
                      </button>

                      <span
                        data-testid={`u7-s5-part-qty-${idx}`}
                        className="text-xl font-black text-slate-950 tabular-nums-mono min-w-[28px] text-center"
                      >
                        {qty}
                      </span>

                      <button
                        id={`btn-u7-s5-part-inc-${idx}`}
                        data-testid={`u7-s5-part-inc-${idx}`}
                        type="button"
                        disabled={stepSolved || qty >= ballastQ.maxQtyPerPart}
                        aria-label={`增加 ${part.name}`}
                        onClick={() => adjustPartQty(idx, 1)}
                        className="touch-target w-12 h-12 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-35 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-5 h-5 stroke-[2.75]" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
