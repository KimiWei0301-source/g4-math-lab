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
  type ParenPlacement,
} from '../../../utils/operationsMath';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { ComboPackerVisual } from '../components/BaseballScene';
import { UNIT08_STAGES } from '../data/stages';
import {
  generateUnit08Stage3Round,
  type Unit08Stage3Question,
} from '../utils/unit08QuestionGenerator';

export const Stage3ComboParens: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = UNIT08_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSignaturesRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<Unit08Stage3Question[]>(() =>
    generateUnit08Stage3Round(rng)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [selectedParens, setSelectedParens] = useState<ParenPlacement | null>(null);
  const [answerInput, setAnswerInput] = useState('');
  const [packerError, setPackerError] = useState<'none' | 'missing_parens' | 'unnecessary_parens'>(
    'none'
  );

  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];
  const { baseExpr } = currentTask;
  const previewExpr = {
    ...baseExpr,
    parens: selectedParens ?? 'none',
  };

  const setupStep = (idx: number) => {
    setStepIdx(idx);
    setStepSolved(false);
    setSelectedParens(null);
    setAnswerInput('');
    setPackerError('none');
    setFeedback(null);
    setShowMission(true);
  };

  const handleReplayNewRound = () => {
    prevSignaturesRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateUnit08Stage3Round(rng, prevSignaturesRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    setupStep(0);
  };

  const handleReset = () => {
    if (stepSolved) return;
    setSelectedParens(null);
    setAnswerInput('');
    setPackerError('none');
    setFeedback(null);
  };

  const handleSubmit = () => {
    if (stepSolved) return;

    if (selectedParens === null) {
      markMistake(unit.id, stageMeta.id, 'no_parens_choice');
      setFeedback({
        tone: 'hint',
        text: <span>請先點選下方「左邊加括號」、「不加括號」或「右邊加括號」，再填寫答案送出喔！</span>,
      });
      return;
    }

    if (selectedParens !== currentTask.expectedParens) {
      if (currentTask.expectedParens === 'left') {
        markMistake(unit.id, stageMeta.id, `missing_left_parens_${currentTask.subType}`);
        setPackerError('missing_parens');
        setFeedback({
          tone: 'hint',
          text: (
            <span>
              仔細看題意！這題必須先把{' '}
              <strong>
                {baseExpr.a} {formatOperator(baseExpr.op1)} {baseExpr.b}
              </strong>{' '}
              包成一組先算，記得幫左邊套上括號喔！
            </span>
          ),
        });
      } else {
        markMistake(unit.id, stageMeta.id, 'unnecessary_parens');
        setPackerError('unnecessary_parens');
        setFeedback({
          tone: 'hint',
          text: (
            <span>
              別急著通通套括號喔！沒有括號時本來就會先算{' '}
              <strong>
                {baseExpr.b} {formatOperator(baseExpr.op2)} {baseExpr.c}
              </strong>
              ，這題其實不需要額外加括號！
            </span>
          ),
        });
      }
      return;
    }

    setPackerError('none');

    if (answerInput.trim() === '') {
      markMistake(unit.id, stageMeta.id, 'missing_answer');
      setFeedback({
        tone: 'hint',
        text: <span>括號判斷完全正確！請用右邊數字鍵盤輸入你算出的最終答案再確認！</span>,
      });
      return;
    }

    const numAns = Number(answerInput);
    if (numAns !== currentTask.expectedResult) {
      markMistake(unit.id, stageMeta.id, 'wrong_calc');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            括號放法完全正確！再一步步重算一次{' '}
            <strong>{formatTwoStepExpression(currentTask.correctExpr)}</strong> 看看！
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
          套餐包裝完美出單！{formatTwoStepExpression(currentTask.correctExpr)} ＝{' '}
          <strong>
            {currentTask.expectedResult} {currentTask.unitWord}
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

  const op1 = formatOperator(baseExpr.op1);
  const op2 = formatOperator(baseExpr.op2);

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
            stageLabel={`關卡 3｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="套餐括號包裝任務"
            onStart={() => setShowMission(false)}
          >
            <p>{currentTask.story}</p>
            <p>
              請決定算式 <strong>{formatTwoStepExpression(baseExpr)}</strong> 該不該加括號（要加在哪裡），再自己算出最終答案！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 3：${stageMeta.title}`}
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
            id="btn-u8-s3-reset"
            type="button"
            disabled={stepSolved}
            onClick={handleReset}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm lg:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重設包裝機</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u8-stage3"
              type="button"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>啟動包裝機檢驗</span>
            </button>
          ) : (
            <button
              id="btn-next-u8-stage3"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一份訂單' : '領取銀棒徽章與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentTask.signature}
        data-testid="u8-stage3-board"
        className="w-full bg-white rounded-3xl border-2 border-slate-300 px-5 py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
      >
        {/* 左側：算式即時預覽 ＋ 括號按鈕 ＋ 包裝機視覺回饋 */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="bg-slate-900 text-white rounded-2xl px-5 py-3 border-2 border-slate-800 text-center">
            <div className="text-xs font-extrabold text-sky-300 mb-0.5">
              目前包裝機併式（{selectedParens === null ? '尚未選擇括號狀態' : selectedParens === 'none' ? '不加括號' : selectedParens === 'left' ? '已加左括號' : '已加右括號'}）
            </div>
            <div
              data-testid="u8-s3-expr-preview"
              className="text-2xl lg:text-3xl font-black tracking-wide tabular-nums-mono"
            >
              {formatTwoStepExpression(previewExpr)}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                {
                  key: 'left' as const,
                  title: '幫左邊加括號',
                  preview: `(${baseExpr.a} ${op1} ${baseExpr.b})`,
                },
                {
                  key: 'none' as const,
                  title: '不加括號',
                  preview: '維持原算式',
                },
                {
                  key: 'right' as const,
                  title: '幫右邊加括號',
                  preview: `(${baseExpr.b} ${op2} ${baseExpr.c})`,
                },
              ] as const
            ).map((opt) => {
              const active = selectedParens === opt.key;
              return (
                <button
                  key={opt.key}
                  id={`btn-u8-s3-parens-${opt.key}`}
                  data-testid={`u8-s3-parens-${opt.key}`}
                  type="button"
                  disabled={stepSolved}
                  onClick={() => {
                    setSelectedParens(opt.key);
                    setPackerError('none');
                  }}
                  className={`pit-btn rounded-2xl border-2 px-2 py-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer disabled:cursor-default ${
                    active
                      ? 'bg-sky-100 border-sky-500 ring-2 ring-sky-300 text-slate-950 shadow-[0_3px_0_#0284c7]'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <span className="text-xs font-black">{opt.title}</span>
                  <span className="text-xs lg:text-sm font-extrabold text-slate-600 tabular-nums-mono">
                    {opt.preview}
                  </span>
                </button>
              );
            })}
          </div>

          <ComboPackerVisual
            subType={currentTask.subType}
            playerCount={baseExpr.c}
            errorMode={packerError}
            errorText={currentTask.missingParensEffect}
          />
        </div>

        {/* 右側：最終答案輸入 ＋ 數字鍵盤 */}
        <div className="lg:col-span-5 bg-slate-50 rounded-2xl border-2 border-slate-200 p-3.5 flex flex-col items-center gap-3">
          <div className="w-full rounded-xl border-2 border-emerald-500 bg-white px-4 py-2.5 flex items-center justify-between">
            <span className="text-sm font-extrabold text-slate-600">算出最終答案</span>
            <span
              data-testid="u8-s3-ans-display"
              className="text-2xl font-black tabular-nums-mono text-slate-900"
            >
              {answerInput === '' ? '？' : `${answerInput} ${currentTask.unitWord}`}
            </span>
          </div>

          <NumberPad
            idPrefix="u8-s3-pad"
            value={answerInput}
            onChange={setAnswerInput}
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
