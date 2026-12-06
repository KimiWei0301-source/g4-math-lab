import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Sparkles } from 'lucide-react';
import { Fraction } from '../../../components/Fraction';
import { FractionStepper } from '../../../components/FractionStepper';
import { MissionCard } from '../../../components/MissionCard';
import { NumberPad } from '../../../components/NumberPad';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { FractionValue } from '../../../types/fraction';
import { formatCentis } from '../../../utils/decimalMath';
import {
  evaluateDecimalBorrowDesign,
  evaluateFractionBorrowDesign,
  evaluateOpsDirectorAttempt,
} from '../../../utils/deepThinkingEngine';
import { packToMixed } from '../../../utils/fractionMath';
import type { MathOperator, ParenPlacement } from '../../../utils/operationsMath';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { DEEP_THINKING_STAGES } from '../data/stages';
import {
  generateDeepStage4Round,
  type DeepStage4Round,
  type DeepStage4Task,
} from '../utils/deepThinkingGenerator';

const OP_SYMBOL: Record<MathOperator, string> = {
  '+': '＋',
  '-': '－',
  '*': '×',
  '/': '÷',
};

function makeInitialFrac(task: DeepStage4Task): FractionValue {
  if (task.kind === 'fraction_borrow') {
    return { whole: 1, numerator: 1, denominator: task.target.denominator };
  }
  return { whole: 1, numerator: 1, denominator: 4 };
}

/**
 * 數學深度思考館・關卡 4【換你當出題總監】
 * 逆向建構與開放多解：
 * 1. 四則排數字牌＋括號湊目標／最大答案
 * 2. 自訂二位小數「必百分位借位」減法題
 * 3. 自訂同分母帶分數「必向整數借 1 桶」減法題
 * 嚴格遵守零提前代算：送出前絕不顯示即時計算結果或差值！
 */
export const Stage4ProblemDirector: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = DEEP_THINKING_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<DeepStage4Round>(() => generateDeepStage4Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // ops_build state
  const [slots, setSlots] = useState<(number | null)[]>([null, null, null]);
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [parens, setParens] = useState<ParenPlacement>('none');

  // decimal_borrow state
  const [decA, setDecA] = useState('');
  const [decB, setDecB] = useState('');
  const [activeDecBox, setActiveDecBox] = useState<'a' | 'b'>('a');

  // fraction_borrow state
  const [fracA, setFracA] = useState<FractionValue>(() => makeInitialFrac(round.tasks[0]));
  const [fracB, setFracB] = useState<FractionValue>(() => makeInitialFrac(round.tasks[0]));

  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: React.ReactNode;
    tone: 'info' | 'hint' | 'success';
  } | null>(null);

  const task = round.tasks[stepIdx];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetForTask = (targetTask: DeepStage4Task) => {
    setSlots([null, null, null]);
    setActiveSlot(0);
    setParens('none');
    setDecA('');
    setDecB('');
    setActiveDecBox('a');
    const initF = makeInitialFrac(targetTask);
    setFracA(initF);
    setFracB(initF);
    setSolved(false);
    setFeedback(null);
  };

  const handlePickTile = (tileIdx: number) => {
    if (solved || slots.includes(tileIdx)) return;
    setSlots((prev) => {
      const next = [...prev];
      const targetPos = next[activeSlot] === null ? activeSlot : next.findIndex((s) => s === null);
      if (targetPos === -1) return prev;
      next[targetPos] = tileIdx;
      const nextEmpty = next.findIndex((s) => s === null);
      if (nextEmpty !== -1) setActiveSlot(nextEmpty);
      return next;
    });
  };

  const handleClickSlot = (slotIdx: number) => {
    if (solved) return;
    if (slots[slotIdx] !== null) {
      setSlots((prev) => {
        const next = [...prev];
        next[slotIdx] = null;
        return next;
      });
    }
    setActiveSlot(slotIdx);
  };

  const handleSubmit = () => {
    if (solved) return;

    if (task.kind === 'ops_build') {
      const res = evaluateOpsDirectorAttempt(
        task.tiles,
        slots,
        task.op1,
        task.op2,
        parens,
        task.goalValue
      );
      if (res.valid) {
        setSolved(true);
        setFeedback({
          message:
            task.mode === 'max'
              ? `太強了！你拼出了可能的最大答案 ${res.actualValue}，完全掌握數字位置與括號威力！`
              : `精準命中！你的兩步驟併式算出來剛好等於目標值 ${res.actualValue}！`,
          tone: 'success',
        });
      } else {
        markMistake(unit.id, stageMeta.id, `stage4_ops_${res.reason}`);
        if (res.reason === 'incomplete') {
          setFeedback({ message: '請先從下方挑 3 張數字牌放滿 3 個空格再送出喔！', tone: 'hint' });
        } else if (res.reason === 'invalid_arithmetic') {
          setFeedback({
            message: '這個排法在計算中途會不夠減（出現負數）喔！把較大的數放到前面試試看。',
            tone: 'hint',
          });
        } else {
          setFeedback({
            message:
              task.mode === 'max'
                ? `這個算式算出 ${res.actualValue}，但其實還能拼出「更大」的答案喔！試試調整括號或把大數字留給乘法！`
                : `這個算式算出 ${res.actualValue}，離目標 ${task.goalValue} 還差一點點！調整數字牌順序或括號位置試試！`,
            tone: 'hint',
          });
        }
      }
      return;
    }

    if (task.kind === 'decimal_borrow') {
      const targetStr = formatCentis(task.targetCentis, { fixedTwo: true });
      const res = evaluateDecimalBorrowDesign(decA, decB, task.targetCentis);
      if (res.valid) {
        setSolved(true);
        setFeedback({
          message: `出題大成功！${res.aText} － ${res.bText} ＝ ${res.diffText}，而且百分位真的不夠減、必須向十分位借 1！`,
          tone: 'success',
        });
      } else {
        markMistake(unit.id, stageMeta.id, `stage4_dec_${res.reason}`);
        if (res.reason === 'invalid_input') {
          setFeedback({
            message: '請在「被減數 A」與「減數 B」都輸入合法的整數或最多二位小數喔！',
            tone: 'hint',
          });
        } else if (res.reason === 'not_positive_diff') {
          setFeedback({
            message: '第一個數（被減數 A）要比第二個數（減數 B）大，相減才夠減喔！',
            tone: 'hint',
          });
        } else if (res.reason === 'wrong_diff') {
          setFeedback({
            message: `你設計的兩數相減是 ${res.actualDiffText}，還沒剛好等於 ${targetStr}！先挑一個減數 B，再把 B ＋ ${targetStr} 當作 A 試試！`,
            tone: 'hint',
          });
        } else {
          setFeedback({
            message: `差剛好是 ${res.actualDiffText} 很棒！但 A 的百分位（${res.aHundredths}）沒有比 B 的百分位（${res.bHundredths}）小，所以「不用借位」喔！把兩數同時微調讓 A 的百分位更小吧！`,
            tone: 'hint',
          });
        }
      }
      return;
    }

    // fraction_borrow
    const d = task.target.denominator;
    const res = evaluateFractionBorrowDesign(fracA, fracB, task.target);
    if (res.valid) {
      setSolved(true);
      setFeedback({
        message: '神級出題總監！兩個帶分數相減剛好等於目標分數，而且分子散格真的不夠減、必須向整數借 1 桶！',
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, `stage4_frac_${res.reason}`);
      if (res.reason === 'not_mixed_proper') {
        setFeedback({
          message: `請確認兩個數都是「帶分數」：整桶至少 1 桶，而且分子散格要在 1 到 ${d - 1} 之間喔！`,
          tone: 'hint',
        });
      } else if (res.reason === 'not_positive_diff') {
        setFeedback({
          message: '左邊的被減數 A 要比右邊的減數 B 大才夠減喔！',
          tone: 'hint',
        });
      } else if (res.reason === 'wrong_diff') {
        const packed = packToMixed(res.actualDiffCells ?? 0, d);
        setFeedback({
          message: (
            <span className="inline-flex items-center gap-1.5 flex-wrap">
              <span>目前算出來的差是</span>
              <Fraction
                whole={packed.whole}
                numerator={packed.numerator}
                denominator={packed.denominator}
                size="sm"
              />
              <span>，還不是目標分數喔！調整一下整桶或分子再試試！</span>
            </span>
          ),
          tone: 'hint',
        });
      } else {
        setFeedback({
          message: `差剛好等於目標很棒！但 A 的分子（${fracA.numerator}）沒有比 B 的分子（${fracB.numerator}）小，不需要向整數借 1 桶喔！讓 B 的分子大一點（例如 ${d - 1}）再反推 A 吧！`,
          tone: 'hint',
        });
      }
    }
  };

  const handleNext = () => {
    if (stepIdx + 1 < round.tasks.length) {
      const nextIdx = stepIdx + 1;
      setStepIdx(nextIdx);
      resetForTask(round.tasks[nextIdx]);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const nextRound = generateDeepStage4Round(rng, round.signature);
    setRound(nextRound);
    setStepIdx(0);
    resetForTask(nextRound.tasks[0]);
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const overlay = showMission ? (
    <MissionCard
      stageLabel={`關卡 4｜${stageMeta.title}`}
      stepCurrent={stepIdx + 1}
      stepTotal={round.tasks.length}
      title="今天你當老師！自己設計數學好題"
      onStart={() => setShowMission(false)}
    >
      <p>
        會算題目很厲害，會「<strong>自己出題</strong>」才是真正懂原理！本關共 <strong>3 題逆向任務</strong>：排數字牌拼併式、設計必借位的小數題、設計必借位的帶分數題。
      </p>
      <p>
        這兩道借位題都有<strong>無窮多種正解</strong>，而且送出前<strong>絕不偷幫你代算</strong>──放膽自己心算設計吧！
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '思考館'}
      ruleHeading="思考館館長的一句話祕訣"
      successTag="過關成功・出題總監認證！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  return (
    <StageLayout
      unit={unit}
      stageNumber={4}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.tasks.length}
      compactPrompt={task.story}
      feedbackMessage={feedback?.message ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={overlay}
      bottomControls={
        <>
          <div className="flex items-center gap-2">
            <button
              id="btn-reset-dt-stage4"
              type="button"
              disabled={solved}
              onClick={() => resetForTask(task)}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>清空重設計</span>
            </button>
            <span className="text-xs sm:text-sm font-bold text-slate-500 hidden sm:inline">
              無即時偷算・按下送出後檢驗
            </span>
          </div>

          <div>
            {!solved ? (
              <button
                id="btn-submit-dt-stage4"
                data-testid="btn-submit-dt-stage4"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-sky-700 hover:bg-sky-600 text-white font-black text-lg shadow-[0_4px_0_#075985] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>送出設計檢驗</span>
              </button>
            ) : (
              <button
                id="btn-next-dt-stage4"
                data-testid="btn-next-dt-stage4"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx + 1 < round.tasks.length ? '設計下一題' : '領取出題總監章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="dt-stage4-board"
        data-kind={task.kind}
        data-sample={task.kind === 'ops_build' ? JSON.stringify(task.sampleSolution) : undefined}
        data-goal={task.kind === 'ops_build' ? String(task.goalValue) : undefined}
        data-mode={task.kind === 'ops_build' ? task.mode : undefined}
        data-target-centis={task.kind === 'decimal_borrow' ? String(task.targetCentis) : undefined}
        data-target={task.kind === 'fraction_borrow' ? JSON.stringify(task.target) : undefined}
        className="w-full max-w-5xl flex flex-col items-center gap-3"
      >
        {task.kind === 'ops_build' && (
          <div className="w-full bg-white rounded-3xl border-2 border-sky-300 p-5 flex flex-col items-center gap-4 shadow-xs">
            {/* 目標橫標 */}
            <div className="flex items-center gap-2.5 flex-wrap justify-center">
              <span className="inline-flex items-center gap-1.5 text-sm font-black bg-sky-700 text-white px-4 py-1.5 rounded-full">
                <Sparkles className="w-4 h-4" />
                <span>
                  {task.mode === 'max'
                    ? '任務目標：拼出「可能的最大答案」'
                    : `任務目標：答案剛好等於 ${task.goalValue}`}
                </span>
              </span>
              <span className="text-xs font-extrabold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                可用數字牌 {task.tiles.length} 張・任選 3 張不重複
              </span>
            </div>

            {/* 算式組裝槽（絕無即時計算答案） */}
            <div className="flex items-center justify-center flex-wrap gap-2 bg-slate-900 text-white rounded-3xl px-6 py-4 border-2 border-sky-400">
              {parens === 'left' && (
                <span className="text-4xl font-black text-amber-300 select-none">(</span>
              )}
              <button
                id="dt-s4-slot-0"
                data-testid="dt-s4-slot-0"
                type="button"
                disabled={solved}
                onClick={() => handleClickSlot(0)}
                className={`touch-target w-[74px] h-[64px] rounded-2xl border-2 text-3xl font-black tabular-nums-mono cursor-pointer transition-all ${
                  slots[0] !== null
                    ? 'bg-amber-400 text-slate-950 border-white shadow-[0_3px_0_#b45309]'
                    : activeSlot === 0
                      ? 'bg-slate-800 text-amber-300 border-amber-400 border-dashed ring-2 ring-amber-300'
                      : 'bg-slate-800 text-slate-400 border-slate-500 border-dashed'
                }`}
              >
                {slots[0] !== null ? task.tiles[slots[0]] : '□'}
              </button>

              <span className="text-3xl font-black text-sky-300 px-1">{OP_SYMBOL[task.op1]}</span>

              {parens === 'right' && (
                <span className="text-4xl font-black text-amber-300 select-none">(</span>
              )}
              <button
                id="dt-s4-slot-1"
                data-testid="dt-s4-slot-1"
                type="button"
                disabled={solved}
                onClick={() => handleClickSlot(1)}
                className={`touch-target w-[74px] h-[64px] rounded-2xl border-2 text-3xl font-black tabular-nums-mono cursor-pointer transition-all ${
                  slots[1] !== null
                    ? 'bg-amber-400 text-slate-950 border-white shadow-[0_3px_0_#b45309]'
                    : activeSlot === 1
                      ? 'bg-slate-800 text-amber-300 border-amber-400 border-dashed ring-2 ring-amber-300'
                      : 'bg-slate-800 text-slate-400 border-slate-500 border-dashed'
                }`}
              >
                {slots[1] !== null ? task.tiles[slots[1]] : '□'}
              </button>
              {parens === 'left' && (
                <span className="text-4xl font-black text-amber-300 select-none">)</span>
              )}

              <span className="text-3xl font-black text-sky-300 px-1">{OP_SYMBOL[task.op2]}</span>

              <button
                id="dt-s4-slot-2"
                data-testid="dt-s4-slot-2"
                type="button"
                disabled={solved}
                onClick={() => handleClickSlot(2)}
                className={`touch-target w-[74px] h-[64px] rounded-2xl border-2 text-3xl font-black tabular-nums-mono cursor-pointer transition-all ${
                  slots[2] !== null
                    ? 'bg-amber-400 text-slate-950 border-white shadow-[0_3px_0_#b45309]'
                    : activeSlot === 2
                      ? 'bg-slate-800 text-amber-300 border-amber-400 border-dashed ring-2 ring-amber-300'
                      : 'bg-slate-800 text-slate-400 border-slate-500 border-dashed'
                }`}
              >
                {slots[2] !== null ? task.tiles[slots[2]] : '□'}
              </button>
              {parens === 'right' && (
                <span className="text-4xl font-black text-amber-300 select-none">)</span>
              )}

              <span className="text-3xl font-black text-slate-300 ml-2">＝ ？</span>
            </div>

            {/* 括號切換鈕 */}
            <div className="flex items-center justify-center gap-2.5 flex-wrap">
              {(
                [
                  { id: 'none', label: '不加括號' },
                  { id: 'left', label: `括左邊 (□ ${OP_SYMBOL[task.op1]} □)` },
                  { id: 'right', label: `括右邊 (□ ${OP_SYMBOL[task.op2]} □)` },
                ] as const
              ).map((opt) => {
                const isSel = parens === opt.id;
                return (
                  <button
                    key={opt.id}
                    id={`dt-s4-paren-${opt.id}`}
                    data-testid={`dt-s4-paren-${opt.id}`}
                    type="button"
                    disabled={solved}
                    onClick={() => setParens(opt.id)}
                    className={`pit-btn touch-target px-4 py-2.5 rounded-2xl border-2 text-sm font-black cursor-pointer transition-all ${
                      isSel
                        ? 'bg-amber-500 text-white border-amber-800 shadow-[0_3px_0_#92400e]'
                        : 'bg-slate-50 hover:bg-amber-50 border-slate-300 text-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* 數字牌庫 */}
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-xs font-bold text-slate-500">
                點下方數字牌放進空格（點已放進的空格可退回重排）：
              </span>
              <div className="flex items-center justify-center gap-3 flex-wrap">
                {task.tiles.map((val, idx) => {
                  const used = slots.includes(idx);
                  return (
                    <button
                      key={`${val}-${idx}`}
                      id={`dt-s4-tile-${idx}`}
                      data-testid={`dt-s4-tile-${idx}`}
                      data-val={val}
                      type="button"
                      disabled={used || solved}
                      onClick={() => handlePickTile(idx)}
                      className={`pit-btn touch-target w-[76px] h-[62px] rounded-2xl border-2 text-3xl font-black tabular-nums-mono transition-all ${
                        used
                          ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-default'
                          : 'bg-sky-50 hover:bg-sky-100 text-sky-950 border-sky-400 shadow-[0_4px_0_#0369a1] cursor-pointer'
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {task.kind === 'decimal_borrow' && (
          <div className="w-full max-w-3xl bg-white rounded-3xl border-2 border-sky-300 p-5 flex flex-col items-center gap-3.5 shadow-xs">
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <span className="text-xs font-black bg-sky-700 text-white px-3 py-1 rounded-full">
                條件 1：A － B ＝ {formatCentis(task.targetCentis, { fixedTwo: true })}
              </span>
              <span className="text-xs font-black bg-amber-100 text-amber-950 border border-amber-300 px-3 py-1 rounded-full">
                條件 2：百分位必須借位（A 的百分位 ＜ B 的百分位）
              </span>
            </div>

            {/* 雙輸入框 ＝ 目標差（零即時偷算） */}
            <div className="flex items-center justify-center gap-2.5 flex-wrap">
              <button
                id="dt-s4-dec-a"
                data-testid="dt-s4-dec-a"
                type="button"
                disabled={solved}
                onClick={() => setActiveDecBox('a')}
                className={`touch-target w-[168px] h-[72px] rounded-2xl border-2 px-3 flex flex-col items-center justify-center cursor-pointer transition-all ${
                  activeDecBox === 'a'
                    ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300'
                    : 'bg-slate-50 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <span className="text-[11px] font-black text-slate-500">被減數 A（點此輸入）</span>
                <span className="text-3xl font-black tabular-nums-mono text-slate-900">
                  {decA || '＿'}
                </span>
              </button>

              <span className="text-3xl font-black text-slate-700">－</span>

              <button
                id="dt-s4-dec-b"
                data-testid="dt-s4-dec-b"
                type="button"
                disabled={solved}
                onClick={() => setActiveDecBox('b')}
                className={`touch-target w-[168px] h-[72px] rounded-2xl border-2 px-3 flex flex-col items-center justify-center cursor-pointer transition-all ${
                  activeDecBox === 'b'
                    ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300'
                    : 'bg-slate-50 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <span className="text-[11px] font-black text-slate-500">減數 B（點此輸入）</span>
                <span className="text-3xl font-black tabular-nums-mono text-slate-900">
                  {decB || '＿'}
                </span>
              </button>

              <span className="text-3xl font-black text-slate-700">＝</span>

              <div className="h-[72px] px-4 rounded-2xl bg-slate-900 text-amber-300 border-2 border-amber-400 flex flex-col items-center justify-center">
                <span className="text-[10px] font-bold text-slate-300">目標差</span>
                <span className="text-3xl font-black tabular-nums-mono">
                  {formatCentis(task.targetCentis, { fixedTwo: true })}
                </span>
              </div>
            </div>

            <NumberPad
              idPrefix="dt-s4-pad"
              value={activeDecBox === 'a' ? decA : decB}
              onChange={(next) => {
                if (activeDecBox === 'a') setDecA(next);
                else setDecB(next);
              }}
              allowDecimal
              maxDecimalPlaces={2}
              maxDigits={5}
              compact
              disabled={solved}
              onEnter={handleSubmit}
            />
            <span className="text-xs font-bold text-slate-500">
              目前正在輸入：<strong>{activeDecBox === 'a' ? '被減數 A' : '減數 B'}</strong>（開放多解，自行心算後按「送出設計檢驗」！）
            </span>
          </div>
        )}

        {task.kind === 'fraction_borrow' && (
          <div className="w-full bg-white rounded-3xl border-2 border-sky-300 p-5 flex flex-col items-center gap-4 shadow-xs">
            {/* 目標帶分數與雙條件 */}
            <div className="flex items-center justify-center gap-4 flex-wrap bg-slate-900 text-white rounded-2xl px-6 py-2.5 border-2 border-amber-400">
              <span className="text-sm font-black text-amber-300">目標差 ＝</span>
              <Fraction
                whole={task.target.whole}
                numerator={task.target.numerator}
                denominator={task.target.denominator}
                size="md"
                tone="light"
              />
              <span className="text-xs font-bold text-slate-200 border-l border-slate-600 pl-3">
                兩數皆為帶分數（整桶 ≥ 1、分子 1～{task.target.denominator - 1}），且 <strong>A 的分子 ＜ B 的分子</strong>（必借 1 桶）
              </span>
            </div>

            {/* 雙帶分數步進器（絕不顯示即時差值） */}
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <div className="flex flex-col items-center gap-1.5">
                <span className="text-xs font-black bg-sky-100 text-sky-900 px-3 py-0.5 rounded-full">
                  被減數 A（較大）
                </span>
                <FractionStepper
                  idPrefix="dt-s4-fa"
                  value={fracA}
                  onChange={setFracA}
                  showWhole
                  lockDenominator
                  maxWhole={9}
                  maxNumerator={task.target.denominator - 1}
                />
              </div>

              <span className="text-4xl font-black text-slate-800 pt-5">－</span>

              <div className="flex flex-col items-center gap-1.5">
                <span className="text-xs font-black bg-amber-100 text-amber-900 px-3 py-0.5 rounded-full">
                  減數 B（分子要比 A 大）
                </span>
                <FractionStepper
                  idPrefix="dt-s4-fb"
                  value={fracB}
                  onChange={setFracB}
                  showWhole
                  lockDenominator
                  maxWhole={8}
                  maxNumerator={task.target.denominator - 1}
                />
              </div>
            </div>

            <div className="text-xs font-bold text-slate-500">
              小祕訣：開放無窮多解！調好兩個帶分數後，在心裡算一遍確認「夠借位、差剛好」，再按「送出設計檢驗」。
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
