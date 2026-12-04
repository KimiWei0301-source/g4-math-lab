import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Eye, RotateCcw } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { NumberPad } from '../../../components/NumberPad';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { HorizontalBarChartSvg, VerticalBarChartSvg } from '../components/SvgCharts';
import {
  generateUnit10Stage1Round,
  type Stage1ChartQuestion,
} from '../utils/unit10QuestionGenerator';

/**
 * 第 10 單元 關卡 1【球探看圖入門】── 報讀長條圖與省略符號（10-1・10-4）
 * - 每輪 3 題：1 格多單位直式、含縱軸波浪省略符號、橫式長條圖各 1 題
 * - 嚴禁 hover/點擊 Tooltip 洩題；答錯時高亮軸線刻度與省略符號提醒
 */
export const Stage1ScoutReader: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
}) => {
  const stageMeta = unit.stages[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<Stage1ChartQuestion[]>(() => generateUnit10Stage1Round());
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [inputVal, setInputVal] = useState('');
  const [highlightAxis, setHighlightAxis] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  const currentTask = tasks[stepIdx];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetStep = () => {
    setInputVal('');
    setHighlightAxis(false);
    setFeedback(null);
    setStepSolved(false);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (inputVal.trim().length === 0) {
      setFeedback({ text: '請先看刻度再用右邊鍵盤輸入數字喔！', tone: 'hint' });
      return;
    }

    const parsed = Number.parseInt(inputVal, 10);
    if (parsed === currentTask.answer) {
      setStepSolved(true);
      setHighlightAxis(false);
      setFeedback({
        text: `球探讀圖精準！${currentTask.categories[currentTask.targetIndex]} 的數據正是 ${currentTask.answer} ${currentTask.unitLabel}！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, currentTask.kind);
      setHighlightAxis(true);
      if (currentTask.kind === 'omission_symbol_vertical') {
        setFeedback({
          text: `仔細看標亮起來的縱軸與「波浪省略符號」！下面跳過了 0 到 ${currentTask.omitStart}，且上面每一格代表 ${currentTask.step}，順著柱頂水平對齊刻度再讀一次！`,
          tone: 'hint',
        });
      } else if (currentTask.kind === 'horizontal_bar') {
        setFeedback({
          text: `這是橫式長條圖！順著「${currentTask.categories[currentTask.targetIndex]}」長條最右端往下對齊標亮的橫軸刻度（每 1 格代表 ${currentTask.step}）再數一次！`,
          tone: 'hint',
        });
      } else {
        setFeedback({
          text: `注意看標亮起來的縱軸數字！這張圖的「1 格代表 ${currentTask.step}」而不是 1，順著柱頂往左對齊刻度再確認一次！`,
          tone: 'hint',
        });
      }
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
    setTasks(generateUnit10Stage1Round(Math.random, prevSigs));
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetStep();
    markStageEnter(unit.id, stageMeta.id);
  };

  const targetName = currentTask.categories[currentTask.targetIndex];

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
            stageLabel={`關卡 1｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="球探看圖入門：看懂刻度與省略符號"
            onStart={() => setShowMission(false)}
          >
            <p>
              情報室送來三份不同樣式的球員長條圖，包含「一格多單位」、「波浪省略符號」與「橫式長條圖」！
            </p>
            <p>
              圖表上不會偷跳數字提示喔，請親眼順著刻度線對齊讀出正確數字再輸入！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 1：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="總經理的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        <>
          <button
            id="btn-u10-s1-clear"
            type="button"
            disabled={stepSolved}
            onClick={() => {
              setInputVal('');
              setFeedback(null);
            }}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>清空輸入</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u10-stage1"
              type="button"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>送出球探讀數</span>
            </button>
          ) : (
            <button
              id="btn-next-u10-stage1"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#9a3412] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '查看下一張長條圖' : '領取鷹眼讀圖章與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentTask.signature}
        data-answer={String(currentTask.answer)}
        data-kind={currentTask.kind}
        data-testid="u10-stage1-board"
        className="w-full bg-white rounded-3xl border-2 border-slate-300 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
      >
        {/* 左側：純自繪零 Tooltip SVG 長條圖 */}
        <div className="lg:col-span-7">
          {currentTask.kind === 'horizontal_bar' ? (
            <HorizontalBarChartSvg
              title={currentTask.chartTitle}
              unitLabel={currentTask.unitLabel}
              categories={currentTask.categories}
              values={currentTask.values}
              step={currentTask.step}
              maxTick={currentTask.maxTick}
              highlightAxis={highlightAxis}
            />
          ) : (
            <VerticalBarChartSvg
              title={currentTask.chartTitle}
              unitLabel={currentTask.unitLabel}
              categories={currentTask.categories}
              values={currentTask.values}
              step={currentTask.step}
              omitStart={currentTask.omitStart}
              maxTick={currentTask.maxTick}
              highlightAxis={highlightAxis}
            />
          )}
        </div>

        {/* 右側：目標球員作答框 ＋ 雙棲數字鍵盤 */}
        <div className="lg:col-span-5 bg-slate-50 rounded-2xl border-2 border-slate-200 p-4 flex flex-col items-center gap-3">
          <div className="w-full bg-slate-900 text-white rounded-2xl px-4 py-3 flex items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1 text-xs font-black text-amber-300">
                <Eye className="w-3.5 h-3.5" />
                <span>查詢目標球員</span>
              </div>
              <div className="text-xl font-black">{targetName}</div>
            </div>

            <div
              data-testid="u10-s1-input-display"
              className={`min-w-[100px] rounded-xl border-2 px-3 py-1.5 text-2xl font-black tabular-nums-mono text-center ${
                stepSolved
                  ? 'bg-emerald-950 border-emerald-400 text-emerald-200'
                  : 'bg-slate-800 border-orange-400 text-amber-300'
              }`}
            >
              {inputVal.length > 0 ? `${inputVal} ${currentTask.unitLabel}` : `? ${currentTask.unitLabel}`}
            </div>
          </div>

          <NumberPad
            value={inputVal}
            onChange={(next) => {
              setInputVal(next);
              setFeedback(null);
            }}
            maxDigits={4}
            disabled={stepSolved}
            onEnter={handleSubmit}
            idPrefix="u10-s1-numpad"
            compact
          />
        </div>
      </div>
    </StageLayout>
  );
};
