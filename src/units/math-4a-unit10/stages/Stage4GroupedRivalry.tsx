import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Swords } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { NumberPad } from '../../../components/NumberPad';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { GroupedBarChartSvg } from '../components/SvgCharts';
import {
  generateUnit10Stage4Round,
  type Stage4GroupedQuestion,
} from '../utils/unit10QuestionGenerator';

/**
 * 第 10 單元 關卡 4【主客場雙強對決圖】── 報讀並列長條圖（10-4）
 * - 每輪 3 題：讀單隊數據、找紅藍差距最大場次（保證唯一解）、算單場兩隊合計
 * - 嚴禁 hover Tooltip 洩題；答錯時高亮圖例顏色與同場長條高度落差
 */
export const Stage4GroupedRivalry: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
}) => {
  const stageMeta = unit.stages[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<Stage4GroupedQuestion[]>(() => generateUnit10Stage4Round());
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [inputVal, setInputVal] = useState('');
  const [selectedGameIdx, setSelectedGameIdx] = useState<number | null>(null);
  const [highlightComparison, setHighlightComparison] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  const currentTask = tasks[stepIdx];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetStep = () => {
    setInputVal('');
    setSelectedGameIdx(null);
    setHighlightComparison(false);
    setFeedback(null);
    setStepSolved(false);
  };

  const handleSubmit = () => {
    if (stepSolved) return;

    if (currentTask.inputMode === 'number') {
      if (inputVal.trim().length === 0) {
        setFeedback({ text: '請先看清楚圖例顏色與刻度線，再用鍵盤輸入數字喔！', tone: 'hint' });
        return;
      }
      const parsed = Number.parseInt(inputVal, 10);
      if (parsed === currentTask.expectedNumber) {
        setStepSolved(true);
        setHighlightComparison(false);
        setFeedback({
          text: `雙隊情報核對成功！正確數據正是 ${currentTask.expectedNumber} ${currentTask.unitLabel}！`,
          tone: 'success',
        });
      } else {
        markMistake(unit.id, stageMeta.id, currentTask.kind);
        setHighlightComparison(true);
        if (currentTask.kind === 'read_single_team') {
          const teamName = currentTask.targetTeam === 'red' ? '紅隊（紅色長條）' : '藍隊（藍色長條）';
          setFeedback({
            text: `再核對一次上方亮起來的圖例顏色！題目問的是「${teamName}」在 ${currentTask.games[currentTask.targetGameIndex ?? 0]} 的分數，順著刻度再讀一次！`,
            tone: 'hint',
          });
        } else {
          setFeedback({
            text: `算合計要先分別讀出 ${currentTask.games[currentTask.targetGameIndex ?? 0]}「紅隊」和「藍隊」兩支長條的刻度（1 格＝${currentTask.step}），再把它們加起來！`,
            tone: 'hint',
          });
        }
      }
      return;
    }

    // inputMode === 'choice' (max_gap_game)
    if (selectedGameIdx === null) {
      setFeedback({ text: '請先點選一場比賽再確認喔！', tone: 'hint' });
      return;
    }

    if (selectedGameIdx === currentTask.expectedGameIndex) {
      setStepSolved(true);
      setHighlightComparison(false);
      setFeedback({
        text: `太犀利了！${currentTask.games[selectedGameIdx]} 的紅藍兩隊得分差距確實是系列賽最大的一場！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, currentTask.kind);
      setHighlightComparison(true);
      setFeedback({
        text: '別只看最高的那一支柱子喔！看看左圖標出來的「橘黃色高度落差線」，哪一場紅隊與藍隊頭頂相差最長？',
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
    setTasks(generateUnit10Stage4Round(Math.random, prevSigs));
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetStep();
    markStageEnter(unit.id, stageMeta.id);
  };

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
            stageLabel={`關卡 4｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="主客場雙強對決圖：解讀紅藍並列長條圖"
            onStart={() => setShowMission(false)}
          >
            <p>
              紅隊和藍隊打了 4 場精彩系列賽，情報室把兩隊每場的得分畫成「並列長條圖」！
            </p>
            <p>
              讀圖前記得先看清楚上方「圖例顏色」，再精準完成單隊讀數、找最大差距場次與單場兩隊合計任務！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 4：${stageMeta.title}`}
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
            id="btn-u10-s4-reset"
            type="button"
            disabled={stepSolved}
            onClick={() => {
              setInputVal('');
              setSelectedGameIdx(null);
              setFeedback(null);
            }}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重填答案</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u10-stage4"
              type="button"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>確認對決分析</span>
            </button>
          ) : (
            <button
              id="btn-next-u10-stage4"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一份系列賽情報' : '領取數據對決章與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentTask.signature}
        data-input-mode={currentTask.inputMode}
        data-expected-number={
          currentTask.expectedNumber !== undefined ? String(currentTask.expectedNumber) : ''
        }
        data-expected-game={
          currentTask.expectedGameIndex !== undefined ? String(currentTask.expectedGameIndex) : ''
        }
        data-testid="u10-stage4-board"
        className="w-full bg-white rounded-3xl border-2 border-slate-300 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
      >
        {/* 左側：紅藍並列長條圖（零 Tooltip） */}
        <div className="lg:col-span-7">
          <GroupedBarChartSvg
            title={currentTask.chartTitle}
            unitLabel={currentTask.unitLabel}
            games={currentTask.games}
            redValues={currentTask.redValues}
            blueValues={currentTask.blueValues}
            step={currentTask.step}
            maxTick={currentTask.maxTick}
            highlightComparison={highlightComparison}
          />
        </div>

        {/* 右側：數字填答 或 場次選擇 */}
        <div className="lg:col-span-5 bg-slate-50 rounded-2xl border-2 border-slate-200 p-4 space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-black bg-red-100 text-red-900 border border-red-300 px-3 py-0.5 rounded-full">
            <Swords className="w-3.5 h-3.5" />
            <span>紅隊 vs 藍隊 情報比對</span>
          </div>

          {currentTask.inputMode === 'number' ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-full bg-slate-900 text-white rounded-2xl px-4 py-2.5 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-300">
                  {currentTask.kind === 'game_total' ? '兩隊合計：' : '讀取分數：'}
                </span>
                <span
                  data-testid="u10-s4-input-display"
                  className="text-2xl font-black text-amber-300 tabular-nums-mono"
                >
                  {inputVal.length > 0 ? `${inputVal} ${currentTask.unitLabel}` : `? ${currentTask.unitLabel}`}
                </span>
              </div>
              <NumberPad
                value={inputVal}
                onChange={(next) => {
                  setInputVal(next);
                  setFeedback(null);
                }}
                maxDigits={3}
                disabled={stepSolved}
                onEnter={handleSubmit}
                idPrefix="u10-s4-numpad"
                compact
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {currentTask.games.map((gName, idx) => {
                const active = selectedGameIdx === idx;
                return (
                  <button
                    key={gName}
                    id={`btn-u10-s4-game-${idx}`}
                    data-testid={`u10-s4-game-${idx}`}
                    type="button"
                    disabled={stepSolved}
                    onClick={() => {
                      setSelectedGameIdx(idx);
                      setFeedback(null);
                    }}
                    className={`touch-target px-4 py-4 rounded-2xl border-2 font-black text-lg cursor-pointer transition-all ${
                      active
                        ? 'bg-red-100 border-red-600 text-red-950 shadow-[0_3px_0_#dc2626]'
                        : 'bg-white hover:bg-red-50 border-slate-300 text-slate-800'
                    }`}
                  >
                    {gName}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </StageLayout>
  );
};
