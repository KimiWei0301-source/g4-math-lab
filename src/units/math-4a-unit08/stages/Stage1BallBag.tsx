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
import { BallBagVisual } from '../components/BaseballScene';
import { ExpressionBlockPicker } from '../components/ExpressionBlockPicker';
import { UNIT08_STAGES } from '../data/stages';
import {
  generateUnit08Stage1Round,
  type Unit08Stage1Question,
} from '../utils/unit08QuestionGenerator';

export const Stage1BallBag: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = UNIT08_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSignaturesRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<Unit08Stage1Question[]>(() =>
    generateUnit08Stage1Round(rng)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [selectedSide, setSelectedSide] = useState<StepSide | null>(null);
  const [midInput, setMidInput] = useState('');
  const [finalInput, setFinalInput] = useState('');
  const [activeField, setActiveField] = useState<'mid' | 'final'>('mid');
  const [contradictionActive, setContradictionActive] = useState(false);

  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];
  const { expr } = currentTask;

  const setupStep = (idx: number) => {
    setStepIdx(idx);
    setStepSolved(false);
    setSelectedSide(null);
    setMidInput('');
    setFinalInput('');
    setActiveField('mid');
    setContradictionActive(false);
    setFeedback(null);
    setShowMission(true);
  };

  const handleReplayNewRound = () => {
    prevSignaturesRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateUnit08Stage1Round(rng, prevSignaturesRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    setupStep(0);
  };

  const handleResetInputs = () => {
    if (stepSolved) return;
    setSelectedSide(null);
    setMidInput('');
    setFinalInput('');
    setActiveField('mid');
    setContradictionActive(false);
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (stepSolved) return;

    if (!selectedSide) {
      markMistake(unit.id, stageMeta.id, 'no_priority_selected');
      setFeedback({
        tone: 'hint',
        text: <span>請先在左邊點選「應最先計算的區塊」，再填寫中間結果和最終答案喔！</span>,
      });
      return;
    }

    if (selectedSide !== currentTask.firstSide) {
      markMistake(unit.id, stageMeta.id, `wrong_order_${currentTask.subType}`);
      setContradictionActive(true);
      setFeedback({
        tone: 'hint',
        text:
          expr.parens === 'right' ? (
            <span>
              注意看算式裡的<strong>括號</strong>！括號就像包成一組，不管在左還是右，都要先算括號裡面喔！
            </span>
          ) : (
            <span>
              這題沒有括號，而且兩個運算屬於<strong>同一層級</strong>，要像排隊一樣「由左而右」先算左邊區塊！
            </span>
          ),
      });
      return;
    }

    setContradictionActive(false);

    if (midInput.trim() === '' || finalInput.trim() === '') {
      markMistake(unit.id, stageMeta.id, 'incomplete_numbers');
      setFeedback({
        tone: 'hint',
        text: <span>順序選對囉！請用右邊數字鍵盤把「第 1 步中間結果」和「最終答案」都填好再確認！</span>,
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
            先算區塊選對囉！不過第 1 步算出來還不太對，再仔細算一次{' '}
            <strong>
              {currentTask.firstSide === 'left'
                ? `${expr.a} ${formatOperator(expr.op1)} ${expr.b}`
                : `${expr.b} ${formatOperator(expr.op2)} ${expr.c}`}
            </strong>{' '}
            是多少！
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
            第 1 步中間結果 <strong>{currentTask.intermediate}</strong> 完全正確！再檢查一下第 2 步最後算出的總球數喔！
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
          球袋清點完全正確！{formatTwoStepExpression(expr)} ＝{' '}
          <strong>
            {currentTask.finalResult} {currentTask.unitWord}
          </strong>
          ！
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

  const selectedChunkLabel =
    selectedSide === 'left'
      ? `${expr.a} ${formatOperator(expr.op1)} ${expr.b}`
      : selectedSide === 'right'
        ? `${expr.b} ${formatOperator(expr.op2)} ${expr.c}`
        : '請先點左邊先算區';

  const taskTitle =
    currentTask.subType === 'sub_add'
      ? '球袋出入登記（加減同級）'
      : currentTask.subType === 'div_mult'
        ? '分袋備球清點（乘除同級）'
        : '括號打包清點（括號改變順序）';

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={<span>{currentTask.story}</span>}
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 1｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title={taskTitle}
            onStart={() => setShowMission(false)}
          >
            <p>{currentTask.story}</p>
            <p>
              併式：<strong>{formatTwoStepExpression(expr)}</strong>。請先點選應該先算哪一塊，再自己算出中間結果與最終球數！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 1：${stageMeta.title}`}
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
            id="btn-u8-s1-reset"
            type="button"
            disabled={stepSolved}
            onClick={handleResetInputs}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm lg:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重設作答</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u8-stage1"
              type="button"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>確認答案</span>
            </button>
          ) : (
            <button
              id="btn-next-u8-stage1"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一題' : '領取金手套與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentTask.signature}
        data-testid="u8-stage1-board"
        className="w-full bg-white rounded-3xl border-2 border-slate-300 px-5 py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
      >
        {/* 左側：先算區塊點選 ＋ 球袋視覺情境 */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <ExpressionBlockPicker
            idPrefix="u8-s1"
            expr={expr}
            selectedSide={selectedSide}
            onSelectSide={(side) => {
              setSelectedSide(side);
              setContradictionActive(false);
            }}
            disabled={stepSolved}
            wiggle={contradictionActive}
          />

          <BallBagVisual
            expr={expr}
            contradictionActive={contradictionActive}
            wrongResult={currentTask.wrongOrderResult}
          />
        </div>

        {/* 右側：兩步驟自行輸入框 ＋ 雙棲數字鍵盤 */}
        <div className="lg:col-span-5 bg-slate-50 rounded-2xl border-2 border-slate-200 p-3 flex flex-col items-center gap-2.5">
          <div className="w-full space-y-2">
            <button
              id="btn-u8-s1-focus-mid"
              data-testid="u8-s1-mid-box"
              type="button"
              disabled={stepSolved}
              onClick={() => setActiveField('mid')}
              className={`touch-target w-full rounded-xl border-2 px-3.5 py-2 flex items-center justify-between cursor-pointer ${
                activeField === 'mid' && !stepSolved
                  ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200'
                  : 'bg-white border-slate-300'
              }`}
            >
              <span className="text-xs font-extrabold text-slate-600">
                第 1 步（{selectedChunkLabel}）
              </span>
              <span className="text-xl font-black tabular-nums-mono text-slate-900">
                {midInput === '' ? '？' : midInput}
              </span>
            </button>

            <button
              id="btn-u8-s1-focus-final"
              data-testid="u8-s1-final-box"
              type="button"
              disabled={stepSolved}
              onClick={() => setActiveField('final')}
              className={`touch-target w-full rounded-xl border-2 px-3.5 py-2 flex items-center justify-between cursor-pointer ${
                activeField === 'final' && !stepSolved
                  ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                  : 'bg-white border-slate-300'
              }`}
            >
              <span className="text-xs font-extrabold text-slate-600">第 2 步最終答案</span>
              <span className="text-xl font-black tabular-nums-mono text-slate-900">
                {finalInput === '' ? '？' : `${finalInput} ${currentTask.unitWord}`}
              </span>
            </button>
          </div>

          <NumberPad
            idPrefix="u8-s1-pad"
            value={activeField === 'mid' ? midInput : finalInput}
            onChange={(val) => {
              if (activeField === 'mid') setMidInput(val);
              else setFinalInput(val);
            }}
            disabled={stepSolved}
            enableKeyboard={!showMission && !showRule && !stepSolved}
            onEnter={handleSubmit}
            compact={true}
          />
        </div>
      </div>
    </StageLayout>
  );
};
