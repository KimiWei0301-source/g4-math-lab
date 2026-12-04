import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { NumberPad } from '../../../components/NumberPad';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import {
  formatOperator,
  formatTwoStepExpression,
  type StepSide,
} from '../../../utils/operationsMath';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { UNIT08_STAGES } from '../data/stages';
import {
  generateUnit08Stage4Round,
  type Unit08Stage4Question,
} from '../utils/unit08QuestionGenerator';

export const Stage4StepByStepBoard: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = UNIT08_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSignaturesRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<Unit08Stage4Question[]>(() =>
    generateUnit08Stage4Round(rng)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [selectedSide, setSelectedSide] = useState<StepSide | null>(null);
  const [midInput, setMidInput] = useState('');
  const [finalInput, setFinalInput] = useState('');
  const [activeField, setActiveField] = useState<'mid' | 'final'>('mid');
  const [wiggleBoard, setWiggleBoard] = useState(false);

  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];
  const { expr } = currentTask;
  const op1 = formatOperator(expr.op1);
  const op2 = formatOperator(expr.op2);

  const setupStep = (idx: number) => {
    setStepIdx(idx);
    setStepSolved(false);
    setSelectedSide(null);
    setMidInput('');
    setFinalInput('');
    setActiveField('mid');
    setWiggleBoard(false);
    setFeedback(null);
    setShowMission(true);
  };

  const handleReplayNewRound = () => {
    prevSignaturesRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateUnit08Stage4Round(rng, prevSignaturesRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    setupStep(0);
  };

  const triggerWiggle = () => {
    setWiggleBoard(false);
    window.setTimeout(() => setWiggleBoard(true), 10);
    window.setTimeout(() => setWiggleBoard(false), 500);
  };

  const handleReset = () => {
    if (stepSolved) return;
    setSelectedSide(null);
    setMidInput('');
    setFinalInput('');
    setActiveField('mid');
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (stepSolved) return;

    if (!selectedSide) {
      markMistake(unit.id, stageMeta.id, 'no_priority_selected');
      triggerWiggle();
      setFeedback({
        tone: 'hint',
        text: <span>請先在計分板第 1 行點選「先算左邊」或「先算右邊」，展開逐次減項再填答喔！</span>,
      });
      return;
    }

    if (selectedSide !== currentTask.firstSide) {
      markMistake(unit.id, stageMeta.id, `wrong_priority_${currentTask.subType}`);
      triggerWiggle();
      setFeedback({
        tone: 'hint',
        text:
          expr.parens !== 'none' ? (
            <span>
              注意看算式裡有<strong>括號</strong>喔！逐次減項第一步必須先算括號裡面的區塊！
            </span>
          ) : currentTask.firstSide === 'right' ? (
            <span>
              沒有括號時要「<strong>先乘除、後加減</strong>」，看看右邊是不是乘法或除法呢？
            </span>
          ) : (
            <span>
              沒有括號而且是<strong>同級運算</strong>，逐次減項第一步要從「由左而右」先算左邊喔！
            </span>
          ),
      });
      return;
    }

    if (midInput.trim() === '' || finalInput.trim() === '') {
      markMistake(unit.id, stageMeta.id, 'incomplete_board');
      setFeedback({
        tone: 'hint',
        text: <span>先算區塊選對囉！請把計分板第 2 行的中間結果和第 3 行的最終答案都填好！</span>,
      });
      return;
    }

    const midVal = Number(midInput);
    const finalVal = Number(finalInput);

    if (midVal !== currentTask.intermediate) {
      markMistake(unit.id, stageMeta.id, 'wrong_intermediate');
      setActiveField('mid');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            逐次減項第 2 行的順序正確囉！再仔細算一次第一步{' '}
            <strong>
              {currentTask.firstSide === 'left'
                ? `${expr.a} ${op1} ${expr.b}`
                : `${expr.b} ${op2} ${expr.c}`}
            </strong>{' '}
            等於多少！
          </span>
        ),
      });
      return;
    }

    if (finalVal !== currentTask.finalResult) {
      markMistake(unit.id, stageMeta.id, 'wrong_final');
      setActiveField('final');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            第 2 行保留與中間值都正確囉！請照著第 2 行留下的位置再算一次：
            <strong>
              {currentTask.line2Prefix}
              {currentTask.intermediate}
              {currentTask.line2Suffix}
            </strong>
            ！
          </span>
        ),
      });
      return;
    }

    setStepSolved(true);
    setFeedback({
      tone: 'success',
      text: (
        <span>
          標準逐次減項全壘打！{formatTwoStepExpression(expr)} ＝ {currentTask.line2Prefix}
          {currentTask.intermediate}
          {currentTask.line2Suffix} ＝ <strong>{currentTask.finalResult}</strong>！
        </span>
      ),
    });
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      setupStep(stepIdx + 1);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const leftChunk =
    expr.parens === 'left' ? `(${expr.a} ${op1} ${expr.b})` : `${expr.a} ${op1} ${expr.b}`;
  const rightChunk =
    expr.parens === 'right' ? `(${expr.b} ${op2} ${expr.c})` : `${expr.b} ${op2} ${expr.c}`;

  // 依據孩子所選方向動態展示第 2 行「原位保留未算數字」的標準逐次減項模板
  const selectedPrefix = selectedSide === 'right' ? `${expr.a} ${op1} ` : '';
  const selectedSuffix = selectedSide === 'left' ? ` ${op2} ${expr.c}` : '';

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={
        <span>
          請在逐次減項計分板完成 <strong>{formatTwoStepExpression(expr)}</strong>：先點優先區，再自行填入第 2 行中間值與第 3 行最終答案！
        </span>
      }
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 4｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title={`計分板拆解：${currentTask.label}`}
            onStart={() => setShowMission(false)}
          >
            <p>
              計分板出現混合算式 <strong>{formatTwoStepExpression(expr)}</strong>，請用標準「逐次減項」三行寫法把它解開！
            </p>
            <p>
              先點選要最先計算的區塊，接著看清楚「還沒算到的數字留在原位」，自己輸入第 2 行與第 3 行數字再確認送出！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 4：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="總教練的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        <>
          <button
            id="btn-u8-s4-reset"
            type="button"
            disabled={stepSolved}
            onClick={handleReset}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm lg:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重設分數板</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u8-stage4"
              type="button"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>確認計分板</span>
            </button>
          ) : (
            <button
              id="btn-next-u8-stage4"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一局計分' : '領取全壘打獎牌與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentTask.signature}
        data-testid="u8-stage4-board"
        className="w-full bg-white rounded-3xl border-2 border-slate-300 px-5 py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
      >
        {/* 左側：三行 LED 球場逐次減項計分板 */}
        <div
          className={`lg:col-span-7 bg-slate-900 text-white rounded-2xl p-4 border-2 border-slate-800 space-y-2.5 ${
            wiggleBoard ? 'animate-gentle-wiggle' : ''
          }`}
        >
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="bg-emerald-600 text-white px-2.5 py-0.5 rounded-md">
              逐次減項計分板
            </span>
            <span className="text-amber-300">{currentTask.label}</span>
          </div>

          {/* 第 1 行：原式 ＋ 點選優先區 */}
          <div className="bg-slate-800 rounded-xl px-4 py-2.5 border border-slate-700 space-y-2">
            <div className="text-center text-2xl lg:text-3xl font-black tracking-wide tabular-nums-mono">
              {formatTwoStepExpression(expr)}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                id="btn-u8-s4-pick-left"
                data-testid="u8-s4-pick-left"
                type="button"
                disabled={stepSolved}
                onClick={() => {
                  setSelectedSide('left');
                  setActiveField('mid');
                }}
                className={`pit-btn rounded-xl border-2 px-3 py-1.5 font-black text-sm lg:text-base cursor-pointer disabled:cursor-default ${
                  selectedSide === 'left'
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-700 hover:bg-slate-600 text-white border-slate-600'
                }`}
              >
                先算左邊：{leftChunk}
              </button>
              <button
                id="btn-u8-s4-pick-right"
                data-testid="u8-s4-pick-right"
                type="button"
                disabled={stepSolved}
                onClick={() => {
                  setSelectedSide('right');
                  setActiveField('mid');
                }}
                className={`pit-btn rounded-xl border-2 px-3 py-1.5 font-black text-sm lg:text-base cursor-pointer disabled:cursor-default ${
                  selectedSide === 'right'
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-700 hover:bg-slate-600 text-white border-slate-600'
                }`}
              >
                先算右邊：{rightChunk}
              </button>
            </div>
          </div>

          {/* 第 2 行：原位保留未算數字 ＋ 中間值輸入格 */}
          <button
            id="btn-u8-s4-row2"
            data-testid="u8-s4-row2"
            type="button"
            disabled={stepSolved || !selectedSide}
            onClick={() => setActiveField('mid')}
            className={`touch-target w-full rounded-xl border-2 px-4 py-2.5 flex items-center justify-between text-left transition-all cursor-pointer disabled:cursor-default ${
              !selectedSide
                ? 'bg-slate-800/50 border-dashed border-slate-700 text-slate-400'
                : activeField === 'mid' && !stepSolved
                  ? 'bg-slate-800 border-amber-400 ring-2 ring-amber-400/40 text-white'
                  : 'bg-slate-800 border-slate-700 text-white'
            }`}
          >
            <span className="text-xs font-extrabold text-amber-300 shrink-0">第 2 行</span>
            {selectedSide ? (
              <span className="text-xl lg:text-2xl font-black tabular-nums-mono tracking-wide">
                ＝ {selectedPrefix}
                <span className="inline-block min-w-[60px] text-center px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 mx-1">
                  {midInput === '' ? '？' : midInput}
                </span>
                {selectedSuffix}
              </span>
            ) : (
              <span className="text-sm font-bold">點上方先算區塊即可展開第 2 行</span>
            )}
          </button>

          {/* 第 3 行：最終答案 */}
          <button
            id="btn-u8-s4-row3"
            data-testid="u8-s4-row3"
            type="button"
            disabled={stepSolved || !selectedSide}
            onClick={() => setActiveField('final')}
            className={`touch-target w-full rounded-xl border-2 px-4 py-2.5 flex items-center justify-between text-left transition-all cursor-pointer disabled:cursor-default ${
              !selectedSide
                ? 'bg-slate-800/50 border-dashed border-slate-700 text-slate-400'
                : activeField === 'final' && !stepSolved
                  ? 'bg-slate-800 border-emerald-400 ring-2 ring-emerald-400/40 text-white'
                  : 'bg-slate-800 border-slate-700 text-white'
            }`}
          >
            <span className="text-xs font-extrabold text-emerald-300 shrink-0">第 3 行</span>
            {selectedSide ? (
              <span className="text-xl lg:text-2xl font-black tabular-nums-mono">
                ＝{' '}
                <span className="inline-block min-w-[72px] text-center px-2.5 py-0.5 rounded-lg bg-emerald-400 text-slate-950 mx-1">
                  {finalInput === '' ? '？' : finalInput}
                </span>
              </span>
            ) : (
              <span className="text-sm font-bold">算出最終得分</span>
            )}
          </button>
        </div>

        {/* 右側：欄位切換提示 ＋ 雙棲數字鍵盤 */}
        <div className="lg:col-span-5 bg-slate-50 rounded-2xl border-2 border-slate-200 p-3 flex flex-col items-center gap-2.5">
          <div className="w-full grid grid-cols-2 gap-2">
            <button
              id="btn-u8-s4-tab-mid"
              type="button"
              disabled={stepSolved || !selectedSide}
              onClick={() => setActiveField('mid')}
              className={`touch-target rounded-xl border-2 px-2.5 py-2 text-xs font-black cursor-pointer disabled:opacity-45 ${
                activeField === 'mid'
                  ? 'bg-amber-100 border-amber-500 text-amber-950'
                  : 'bg-white border-slate-300 text-slate-700'
              }`}
            >
              輸入第 2 行中間值
            </button>
            <button
              id="btn-u8-s4-tab-final"
              type="button"
              disabled={stepSolved || !selectedSide}
              onClick={() => setActiveField('final')}
              className={`touch-target rounded-xl border-2 px-2.5 py-2 text-xs font-black cursor-pointer disabled:opacity-45 ${
                activeField === 'final'
                  ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                  : 'bg-white border-slate-300 text-slate-700'
              }`}
            >
              輸入第 3 行答案
            </button>
          </div>

          <NumberPad
            idPrefix="u8-s4-pad"
            value={activeField === 'mid' ? midInput : finalInput}
            onChange={(val) => {
              if (activeField === 'mid') setMidInput(val);
              else setFinalInput(val);
            }}
            disabled={stepSolved || !selectedSide}
            enableKeyboard={!showMission && !showRule && !stepSolved && Boolean(selectedSide)}
            onEnter={handleSubmit}
            compact={true}
          />
        </div>
      </div>
    </StageLayout>
  );
};
