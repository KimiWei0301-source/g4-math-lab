import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw, TrendingUp } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { NumberPad } from '../../../components/NumberPad';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { LineChartSvg } from '../components/SvgCharts';
import {
  generateUnit10Stage3Round,
  type Stage3LineQuestion,
} from '../utils/unit10QuestionGenerator';

/**
 * 第 10 單元 關卡 3【王牌投手球速折線圖】── 報讀折線圖與趨勢（10-3）
 * - 每輪 3 題：讀點／高低差、找變化最大（最陡、唯一解）、找持平或連續升降區間
 * - 嚴禁 hover Tooltip 洩題；答錯時於折線圖高亮各段相鄰垂直落差
 */
export const Stage3PitchLineChart: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
}) => {
  const stageMeta = unit.stages[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<Stage3LineQuestion[]>(() => generateUnit10Stage3Round());
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [inputVal, setInputVal] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [highlightDrops, setHighlightDrops] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  const currentTask = tasks[stepIdx];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetStep = () => {
    setInputVal('');
    setSelectedChoice(null);
    setHighlightDrops(false);
    setFeedback(null);
    setStepSolved(false);
  };

  const handleSubmit = () => {
    if (stepSolved) return;

    if (currentTask.inputMode === 'number') {
      if (inputVal.trim().length === 0) {
        setFeedback({ text: '請先讀懂折線圖上的球速刻度，再輸入答案喔！', tone: 'hint' });
        return;
      }
      const parsed = Number.parseInt(inputVal, 10);
      if (parsed === currentTask.expectedNumber) {
        setStepSolved(true);
        setHighlightDrops(false);
        setFeedback({
          text: `球探分析精準！答案正是 ${currentTask.expectedNumber} 公里／時！`,
          tone: 'success',
        });
      } else {
        markMistake(unit.id, stageMeta.id, currentTask.kind);
        setHighlightDrops(true);
        setFeedback({
          text: '差一點點！對齊左邊縱軸的每個圓點讀出準確球速（每格代表 5 公里／時），再核對題目問的是單局球速還是最高減最低！',
          tone: 'hint',
        });
      }
      return;
    }

    // inputMode === 'choice'
    if (!selectedChoice) {
      setFeedback({ text: '請先從右邊點選一個局數區間再送出喔！', tone: 'hint' });
      return;
    }

    if (selectedChoice === currentTask.expectedChoiceId) {
      setStepSolved(true);
      setHighlightDrops(false);
      setFeedback({
        text: '趨勢判讀完全正確！你一眼看穿折線的斜度與變化方向！',
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, currentTask.kind);
      setHighlightDrops(true);
      if (currentTask.kind === 'steepest_change') {
        setFeedback({
          text: '別只看最高點喔！看左圖幫你標出來的「紅色垂直落差線」，哪兩局之間的紅色落差線最長、折線最陡？',
          tone: 'hint',
        });
      } else {
        setFeedback({
          text: '再看看左圖標出的折線走向：完全水平（綠色亮條）代表持平沒變，一路往右上爬代表連續上升、一路往右下掉代表連續下降！',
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
    setTasks(generateUnit10Stage3Round(Math.random, prevSigs));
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
            stageLabel={`關卡 3｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="王牌投手球速折線圖：讀出變化與趨勢"
            onStart={() => setShowMission(false)}
          >
            <p>
              投手教練把王牌投手 1 到 5 局的平均球速畫成了折線圖！
            </p>
            <p>
              請觀察折點刻度、折線陡峭程度與水平段，回答「高低差」、「變化最大區間」與「持平／連續趨勢」三項分析任務！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 3：${stageMeta.title}`}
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
            id="btn-u10-s3-reset"
            type="button"
            disabled={stepSolved}
            onClick={() => {
              setInputVal('');
              setSelectedChoice(null);
              setFeedback(null);
            }}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重填答案</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u10-stage3"
              type="button"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>確認趨勢分析</span>
            </button>
          ) : (
            <button
              id="btn-next-u10-stage3"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#4c1d95] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一份投手折線報告' : '領取球速趨勢章與祕訣'}</span>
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
        data-expected-choice={currentTask.expectedChoiceId ?? ''}
        data-testid="u10-stage3-board"
        className="w-full bg-white rounded-3xl border-2 border-slate-300 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
      >
        {/* 左側：純自繪零 Tooltip 折線圖 */}
        <div className="lg:col-span-7">
          <LineChartSvg
            title={currentTask.chartTitle}
            innings={currentTask.innings}
            speeds={currentTask.speeds}
            omitStart={currentTask.omitStart}
            step={currentTask.step}
            maxTick={currentTask.maxTick}
            highlightDrops={highlightDrops}
          />
        </div>

        {/* 右側：數字輸入 或 區間選擇 */}
        <div className="lg:col-span-5 bg-slate-50 rounded-2xl border-2 border-slate-200 p-4 space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-black bg-violet-100 text-violet-900 border border-violet-300 px-3 py-0.5 rounded-full">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>投手球速趨勢判讀</span>
          </div>

          {currentTask.inputMode === 'number' ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-full bg-slate-900 text-white rounded-2xl px-4 py-2.5 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-300">分析數值：</span>
                <span
                  data-testid="u10-s3-input-display"
                  className="text-2xl font-black text-amber-300 tabular-nums-mono"
                >
                  {inputVal.length > 0 ? `${inputVal} 公里／時` : '? 公里／時'}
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
                idPrefix="u10-s3-numpad"
                compact
              />
            </div>
          ) : (
            <div className="space-y-2">
              {(currentTask.options ?? []).map((opt) => {
                const active = selectedChoice === opt.id;
                return (
                  <button
                    key={opt.id}
                    id={`btn-u10-s3-opt-${opt.id}`}
                    data-testid={`u10-s3-opt-${opt.id}`}
                    type="button"
                    disabled={stepSolved}
                    onClick={() => {
                      setSelectedChoice(opt.id);
                      setFeedback(null);
                    }}
                    className={`touch-target w-full text-left px-4 py-2.5 rounded-2xl border-2 font-black text-base cursor-pointer transition-all ${
                      active
                        ? 'bg-violet-100 border-violet-600 text-violet-950 shadow-[0_3px_0_#6d28d9]'
                        : 'bg-white hover:bg-violet-50 border-slate-300 text-slate-800'
                    }`}
                  >
                    {opt.label}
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
