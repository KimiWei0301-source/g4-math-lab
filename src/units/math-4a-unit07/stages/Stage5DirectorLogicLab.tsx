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
import { useProgress } from '../../../storage/ProgressContext';
import { formatCentis, parseDecimalInputToCentis } from '../../../utils/decimalMath';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import {
  evaluateStage5Ballast,
  generateUnit07Stage5Round,
  type BallastEvaluation,
  type Unit07Stage5Round,
} from '../utils/unit07QuestionGenerator';

/**
 * 第 7 單元 關卡 5【賽事總監邏輯挑戰室】：
 * 每輪動態生成 3 種邏輯題型各 1 題：
 * 1. 菜鳥計時員抓錯偵探（指出出錯步驟＋選出正確白話理由）
 * 2. 排位賽秒差逆向倒推（閱讀「快＝秒數少、慢＝秒數多」因果關係自填時間）
 * 3. 空力零件配重總監（開放式非唯一解；按「上磅秤檢驗」前絕不自動幫算總重量！）
 */
export const Stage5DirectorLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
}) => {
  const stageMeta = unit.stages[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<Unit07Stage5Round>(() => generateUnit07Stage5Round());
  const [stepIdx, setStepIdx] = useState<0 | 1 | 2>(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  // 題型 1 狀態：抓錯偵探
  const [pickedWrongStep, setPickedWrongStep] = useState<number | null>(null);
  const [pickedReasonId, setPickedReasonId] = useState<string | null>(null);

  // 題型 2 狀態：排位賽秒差逆向倒推
  const [reverseInput, setReverseInput] = useState('');

  // 題型 3 狀態：空力零件配重總監（送出前絕不自動算總重！）
  const [quantities, setQuantities] = useState<number[]>([0, 0, 0, 0]);
  const [scaleResult, setScaleResult] = useState<BallastEvaluation | null>(null);

  const [detectiveQ, reverseQ, ballastQ] = round;

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetAllStepStates = () => {
    setPickedWrongStep(null);
    setPickedReasonId(null);
    setReverseInput('');
    setQuantities([0, 0, 0, 0]);
    setScaleResult(null);
    setFeedback(null);
    setStepSolved(false);
  };

  const handleSubmitStep1 = () => {
    if (stepSolved) return;
    if (pickedWrongStep === null || pickedReasonId === null) {
      setFeedback({
        text: '請先在左邊點出「哪一步算錯」，再於右邊選出「講得通的原因」喔！',
        tone: 'hint',
      });
      return;
    }

    const chosenReason = detectiveQ.reasons.find((r) => r.id === pickedReasonId);
    const stepRight = pickedWrongStep === detectiveQ.wrongStepIndex;
    const reasonRight = Boolean(chosenReason?.isCorrect);

    if (stepRight && reasonRight) {
      setStepSolved(true);
      setFeedback({
        text: '計時神探破案成功！準確揪出出錯步驟，而且抓錯理由講得完全無懈可擊！',
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, detectiveQ.errorType);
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

  const handleSubmitStep2 = () => {
    if (stepSolved) return;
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

    if (parsed.centis === reverseQ.answerCentis) {
      setStepSolved(true);
      setFeedback({
        text: `完美倒推！${reverseQ.targetCar} 的單段時間正是 ${formatCentis(reverseQ.answerCentis, { fixedTwo: true })} 秒，秒差因果邏輯滿分！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, 'reverse_timing');
      if (parsed.centis === reverseQ.flippedTrapCentis) {
        setFeedback({
          text: '小心把快慢加減搞反囉！賽車比賽「快」代表花的時間越「少」（減法），「慢」代表花的時間越「多」（加法），再一步步推一次！',
          tone: 'hint',
        });
      } else {
        setFeedback({
          text: `再核對一次兩條線索！先從已知的 ${reverseQ.knownCar} 出發算出中間那台車，記得「快＝秒數少、慢＝秒數多」並對齊小數點加減！`,
          tone: 'hint',
        });
      }
    }
  };

  const handleSubmitStep3 = () => {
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
    const prevSigs = new Set([detectiveQ.signature, reverseQ.signature, ballastQ.signature]);
    setRound(generateUnit07Stage5Round(Math.random, prevSigs));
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

  const currentSig =
    stepIdx === 0
      ? detectiveQ.signature
      : stepIdx === 1
        ? reverseQ.signature
        : ballastQ.signature;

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
            任務 1（抓錯偵探）：菜鳥計時員把小數題算錯了！先點出出錯的那一步，再選出真正講得通的原因！
          </span>
        ) : stepIdx === 1 ? (
          <span>
            任務 2（秒差倒推）：仔細閱讀 3 台車的快慢線索（快＝秒數少、慢＝秒數多），推算出目標賽車的單段秒數！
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
            title="賽事總監邏輯挑戰：除錯・倒推・配重"
            onStart={() => setShowMission(false)}
          >
            <p>
              歡迎來到 F1 賽道計時塔終極考驗！你將連續挑戰 <strong>菜鳥計時員抓錯偵探</strong>、
              <strong>排位賽秒差逆向倒推</strong> 與 <strong>空力零件配重總監</strong>。
            </p>
            <p>
              全程不自動代算、無預先劇透，全部通過就能捧回計時塔最高榮譽「<strong>賽事總監金盃</strong>」！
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
              if (stepIdx === 0) {
                setPickedWrongStep(null);
                setPickedReasonId(null);
              } else if (stepIdx === 1) {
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
            <span>{stepIdx === 2 ? '清空磅秤' : '重填本題'}</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u7-stage5"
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
                  <Scale className="w-5 h-5" />
                  <span>上磅秤檢驗</span>
                </>
              ) : (
                <>
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>{stepIdx === 0 ? '送出抓錯報告' : '確認倒推秒數'}</span>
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
                {stepIdx === 0
                  ? '下一題：排位賽秒差倒推'
                  : stepIdx === 1
                    ? '下一題：空力零件配重總監'
                    : '領取賽事總監金盃！'}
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
          stepIdx === 0 ? 'rookie_detective' : stepIdx === 1 ? 'reverse_timing' : 'ballast_director'
        }
        data-testid="u7-stage5-board"
        className="w-full"
      >
        {/* ================= 題型 1：菜鳥計時員抓錯偵探 ================= */}
        {stepIdx === 0 && (
          <div
            data-testid="u7-s5-detective"
            data-wrong-step={String(detectiveQ.wrongStepIndex)}
            className="w-full space-y-3"
          >
            <div className="bg-sky-950 text-white rounded-2xl px-5 py-2.5 border-2 border-sky-800 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-3 py-1 rounded-full shrink-0">
                <Search className="w-3.5 h-3.5" />
                <span>菜鳥計時員出包案件</span>
              </span>
              <h2 className="text-base lg:text-lg font-black">{detectiveQ.problemTitle}</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
              {/* 左側：點選出錯步驟 */}
              <div className="lg:col-span-6 bg-white rounded-2xl border-2 border-slate-300 p-3.5 space-y-2">
                <h3 className="text-sm font-black text-slate-900">
                  第一步｜點出菜鳥計時員「哪一步」開始出錯：
                </h3>
                <div className="space-y-2">
                  {detectiveQ.steps.map((stepText, idx) => {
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
                  {detectiveQ.reasons.map((reason, idx) => {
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

        {/* ================= 題型 2：排位賽秒差逆向倒推 ================= */}
        {stepIdx === 1 && (
          <div
            data-testid="u7-s5-reverse"
            data-answer-centis={String(reverseQ.answerCentis)}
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
                  已知「{reverseQ.knownCar}」的單段時間：
                </span>
                <span className="text-2xl font-black text-amber-300 tabular-nums-mono">
                  {formatCentis(reverseQ.knownCentis, { fixedTwo: true })} 秒
                </span>
              </div>

              <div className="space-y-1.5">
                {reverseQ.clueLines.map((line, idx) => (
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
                請問：「{reverseQ.targetCar}」的單段時間是幾秒？
              </div>
            </div>

            {/* 右側：輸入顯示框 ＋ 雙棲小數鍵盤 */}
            <div className="lg:col-span-6 bg-slate-50 rounded-2xl border-2 border-slate-200 p-4 flex flex-col items-center gap-3">
              <div className="w-full flex items-center justify-between bg-white rounded-2xl border-2 border-sky-400 px-4 py-2.5">
                <span className="text-sm font-black text-slate-700">
                  {reverseQ.targetCar} 推算秒數：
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
                onEnter={handleSubmitStep2}
                idPrefix="u7-s5-numpad"
                compact
              />
            </div>
          </div>
        )}

        {/* ================= 題型 3：空力零件配重總監（開放式非唯一解） ================= */}
        {stepIdx === 2 && (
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
