import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Timer } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { NumberPad } from '../../../components/NumberPad';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import { formatCentis } from '../../../utils/decimalMath';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { VerticalDecimalBoard } from '../components/VerticalDecimalBoard';
import {
  evaluateStage4Answer,
  generateUnit07Stage4Round,
  type Stage4VerticalQuestion,
} from '../utils/unit07QuestionGenerator';

/**
 * 第 7 單元 關卡 4【進站秒差直式計時板】── 二位小數加減與小數點對齊（7-4）
 * - 每輪 3 題：強制含位數不同相加、整數減二位小數、跨位退位減法
 * - 步驟 A：下方數字初始故意錯位，孩子親手左右移動對齊小數點雷射線並鎖定（未對齊觸發錯位紅燈警報）
 * - 步驟 B：鎖定後自行計算並輸入結果（絕不代算）
 */
export const Stage4VerticalSplit: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
}) => {
  const stageMeta = unit.stages[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<Stage4VerticalQuestion[]>(() => generateUnit07Stage4Round());
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const currentTask = tasks[stepIdx];
  const [bottomShift, setBottomShift] = useState<number>(currentTask.initialBottomShift);
  const [alignedLocked, setAlignedLocked] = useState(false);
  const [misalignAlarm, setMisalignAlarm] = useState(false);
  const [showZeroHelper, setShowZeroHelper] = useState(false);
  const [answerInput, setAnswerInput] = useState('');
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const initForTask = (task: Stage4VerticalQuestion) => {
    setBottomShift(task.initialBottomShift);
    setAlignedLocked(false);
    setMisalignAlarm(false);
    setShowZeroHelper(false);
    setAnswerInput('');
    setFeedback(null);
    setStepSolved(false);
  };

  const handleShiftLeft = () => {
    if (alignedLocked || stepSolved) return;
    setMisalignAlarm(false);
    setFeedback(null);
    setBottomShift((prev) => Math.max(-1, prev - 1));
  };

  const handleShiftRight = () => {
    if (alignedLocked || stepSolved) return;
    setMisalignAlarm(false);
    setFeedback(null);
    setBottomShift((prev) => Math.min(2, prev + 1));
  };

  const handleLockAlignment = () => {
    if (alignedLocked || stepSolved) return;
    if (bottomShift !== 0) {
      setMisalignAlarm(true);
      markMistake(unit.id, stageMeta.id, 'decimal_misaligned');
      setFeedback({
        text: '錯位紅燈警報！上下兩個數的小數點（與個位）還沒對準青色雷射直線喔！再按「左移一格」或「右移一格」對齊！',
        tone: 'hint',
      });
      return;
    }

    setMisalignAlarm(false);
    setAlignedLocked(true);
    setFeedback({
      text: '小數點雷射對齊鎖定成功！現在請自己算出結果，用右邊鍵盤輸入答案！',
      tone: 'success',
    });
  };

  const handleSubmitAnswer = () => {
    if (stepSolved) return;
    if (!alignedLocked) {
      setMisalignAlarm(true);
      markMistake(unit.id, stageMeta.id, 'decimal_misaligned');
      setFeedback({
        text: '請先完成步驟 A：把下方數字移動到小數點對準雷射直線並按「鎖定小數點對齊」喔！',
        tone: 'hint',
      });
      return;
    }

    const ev = evaluateStage4Answer(currentTask, answerInput);
    if (ev.passed) {
      setStepSolved(true);
      const ansStr = formatCentis(currentTask.answerCentis, { fixedTwo: true });
      setFeedback({
        text: `計時精算通過！正確答案就是 ${ansStr} 秒，直式對齊與進退位完全掌握！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, currentTask.kind);
      if (ev.showZeroHelper) {
        setShowZeroHelper(true);
      }
      setFeedback({
        text: ev.hint ?? '再檢查一下百分位與十分位的進位或退位喔！',
        tone: 'hint',
      });
    }
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      const nextTask = tasks[stepIdx + 1];
      setStepIdx((prev) => prev + 1);
      initForTask(nextTask);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const prevSigs = new Set(tasks.map((t) => t.signature));
    const nextRound = generateUnit07Stage4Round(Math.random, prevSigs);
    setTasks(nextRound);
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    initForTask(nextRound[0]);
    markStageEnter(unit.id, stageMeta.id);
  };

  const opLabel = currentTask.operator === '+' ? '＋' : '－';

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={
        <span>
          {!alignedLocked
            ? '步驟 A：先按「左移／右移」把下方數字的小數點對準青色直線，再按「鎖定小數點對齊」！'
            : '步驟 B：直式已經對齊鎖定！請自己算出答案並用數字鍵盤輸入！'}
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
            title="直式計時板：先對齊小數點，再精算秒差"
            onStart={() => setShowMission(false)}
          >
            <p>
              維修站的直式計時板故意把下方數字排歪了！請先完成 <strong>步驟 A</strong>：點擊「左移／右移」把小數點對準中央青色雷射線並鎖定。
            </p>
            <p>
              鎖定後再進行 <strong>步驟 B</strong>：自己動腦從百分位開始算加減並輸入答案，畫面絕不偷幫你算喔！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 4：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="賽事總監的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        <>
          <button
            id="btn-u7-s4-reset"
            type="button"
            disabled={stepSolved}
            onClick={() => initForTask(currentTask)}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重置本題</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u7-stage4"
              type="button"
              onClick={handleSubmitAnswer}
              className={`pit-btn px-7 py-3 rounded-2xl text-white font-black text-base lg:text-lg flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                alignedLocked
                  ? 'bg-emerald-600 hover:bg-emerald-500 shadow-[0_4px_0_#065f46]'
                  : 'bg-slate-500 hover:bg-slate-600 shadow-[0_4px_0_#334155]'
              }`}
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>確認秒差計算</span>
            </button>
          ) : (
            <button
              id="btn-next-u7-stage4"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#3730a3] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一題直式秒差' : '領取直式對齊章與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentTask.signature}
        data-answer-centis={String(currentTask.answerCentis)}
        data-testid="u7-stage4-board"
        className="w-full bg-white rounded-3xl border-2 border-slate-300 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
      >
        {/* 左側：互動直式對齊計時板 */}
        <div className="lg:col-span-6">
          <VerticalDecimalBoard
            topText={currentTask.topText}
            bottomText={currentTask.bottomText}
            operator={currentTask.operator}
            bottomShift={bottomShift}
            alignedLocked={alignedLocked}
            misalignAlarm={misalignAlarm}
            showZeroHelper={showZeroHelper}
            answerInput={answerInput}
            onShiftLeft={handleShiftLeft}
            onShiftRight={handleShiftRight}
            onLockAlignment={handleLockAlignment}
          />
        </div>

        {/* 右側：題目算式卡 ＋ 步驟 B 小數鍵盤 */}
        <div className="lg:col-span-6 bg-slate-50 rounded-2xl border-2 border-slate-200 p-3.5 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black bg-indigo-100 text-indigo-900 border border-indigo-300 px-2.5 py-0.5 rounded-full">
                <Timer className="w-3.5 h-3.5" />
                <span>
                  進站算式：{currentTask.topText} {opLabel} {currentTask.bottomText}
                </span>
              </span>
              <span
                className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                  alignedLocked
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {alignedLocked ? '步驟 B：自行計算' : '步驟 A：先對齊小數點'}
              </span>
            </div>
            <p className="text-sm font-bold text-slate-700 leading-snug">
              {currentTask.storyText}
            </p>
          </div>

          <div className="flex justify-center">
            <NumberPad
              value={answerInput}
              onChange={(next) => {
                setAnswerInput(next);
                setFeedback(null);
              }}
              allowDecimal
              maxDigits={5}
              disabled={!alignedLocked || stepSolved}
              onEnter={handleSubmitAnswer}
              idPrefix="u7-s4-numpad"
              compact
            />
          </div>
        </div>
      </div>
    </StageLayout>
  );
};
