import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Wrench } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { NumberPad } from '../../../components/NumberPad';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { RaceTapeMeasure } from '../components/RaceTapeMeasure';
import {
  evaluateStage2Tape,
  generateUnit07Stage2Round,
  type Stage2TapeQuestion,
} from '../utils/unit07QuestionGenerator';

/**
 * 第 7 單元 關卡 2【賽車整備捲尺站】── 公尺與公分換算（7-2）
 * - 每輪 3 題：0 佔位 cm->m、一位小數 m->cm、複名數轉小數各 1 題
 * - 附靜態「1 公尺＝100 公分」視覺捲尺參考；答錯時展開並列尾翼裝不上的對比畫面
 */
export const Stage2TapeMeasurePit: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
}) => {
  const stageMeta = unit.stages[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<Stage2TapeQuestion[]>(() => generateUnit07Stage2Round());
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [inputVal, setInputVal] = useState('');
  const [mismatchCentis, setMismatchCentis] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  const currentTask = tasks[stepIdx];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetStep = () => {
    setInputVal('');
    setMismatchCentis(null);
    setFeedback(null);
    setStepSolved(false);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    const ev = evaluateStage2Tape(currentTask, inputVal);
    if (ev.passed) {
      setStepSolved(true);
      setMismatchCentis(null);
      setFeedback({
        text: `尺寸完美吻合！${currentTask.partName} 順利鎖上賽車支架，整備完成！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, currentTask.kind);
      setMismatchCentis(ev.userCentis);
      setFeedback({
        text: ev.hint ?? '再對照上方 1 公尺＝100 公分捲尺換算看看喔！',
        tone: 'hint',
      });
    }
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetStep();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const prevSigs = new Set(tasks.map((t) => t.signature));
    setTasks(generateUnit07Stage2Round(Math.random, prevSigs));
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetStep();
    markStageEnter(unit.id, stageMeta.id);
  };

  const unitLabel = currentTask.answerUnit === 'm' ? '公尺' : '公分';

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={<span>{currentTask.promptText}</span>}
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 2｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="整備捲尺站：精準換算公尺與公分"
            onStart={() => setShowMission(false)}
          >
            <p>
              賽車空力零件的規格單有時寫「公分」、有時寫「公尺」，請你對照捲尺的{' '}
              <strong>1 公尺 ＝ 100 公分</strong> 規則，自己換算並輸入正確數字！
            </p>
            <p>要是換算錯了，尾翼零件會因為太長或太短裝不上車架喔！</p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 2：${stageMeta.title}`}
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
            id="btn-u7-s2-clear"
            type="button"
            disabled={stepSolved}
            onClick={() => {
              setInputVal('');
              setMismatchCentis(null);
              setFeedback(null);
            }}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重新輸入</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u7-stage2"
              type="button"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>裁切安裝檢驗</span>
            </button>
          ) : (
            <button
              id="btn-next-u7-stage2"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#0f766e] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '整備下一項零件' : '領取空力捲尺章與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentTask.signature}
        data-target-centis={String(currentTask.targetCentis)}
        data-answer-unit={currentTask.answerUnit}
        data-testid="u7-stage2-board"
        className="w-full bg-white rounded-3xl border-2 border-slate-300 p-4 space-y-3"
      >
        {/* 上半部：靜態捲尺參考 ＋ 答錯才展開之尾翼對比畫面 */}
        <RaceTapeMeasure
          partName={currentTask.partName}
          targetCentis={currentTask.targetCentis}
          mismatchUserCentis={mismatchCentis}
        />

        {/* 下半部：換算任務卡 ＋ 雙棲數字小數鍵盤 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center bg-slate-50 rounded-2xl border-2 border-slate-200 p-3.5">
          <div className="lg:col-span-6 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-black bg-teal-100 text-teal-900 border border-teal-300 px-3 py-0.5 rounded-full">
              <Wrench className="w-3.5 h-3.5" />
              <span>整備零件：{currentTask.partName}</span>
            </div>

            <div className="flex items-center gap-2 flex-nowrap">
              <div className="bg-slate-900 text-white rounded-2xl px-3.5 py-2 text-xl xl:text-2xl font-black tabular-nums-mono whitespace-nowrap">
                {currentTask.givenText}
              </div>
              <span className="text-xl font-black text-slate-500 shrink-0">＝</span>
              <div
                data-testid="u7-s2-input-display"
                className={`min-w-[104px] rounded-2xl border-2 px-3 py-1.5 text-xl xl:text-2xl font-black tabular-nums-mono text-center whitespace-nowrap ${
                  stepSolved
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                    : 'bg-white border-sky-400 text-slate-950'
                }`}
              >
                {inputVal.length > 0 ? inputVal : '?'}
              </div>
              <span className="text-lg xl:text-xl font-black text-slate-800 whitespace-nowrap shrink-0">
                {unitLabel}
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <NumberPad
              value={inputVal}
              onChange={(next) => {
                setInputVal(next);
                setFeedback(null);
              }}
              allowDecimal={currentTask.answerUnit === 'm'}
              maxDigits={5}
              disabled={stepSolved}
              onEnter={handleSubmit}
              idPrefix="u7-s2-numpad"
              compact
            />
          </div>
        </div>
      </div>
    </StageLayout>
  );
};
