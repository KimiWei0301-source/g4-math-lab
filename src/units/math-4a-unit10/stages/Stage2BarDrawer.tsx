import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, ClipboardList, RotateCcw } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { InteractiveBarBuilderSvg } from '../components/SvgCharts';
import {
  evaluateStage2Bars,
  generateUnit10Stage2Round,
  type Stage2DrawQuestion,
} from '../utils/unit10QuestionGenerator';

/**
 * 第 10 單元 關卡 2【安打長條繪圖師】── 依統計表繪製長條圖（10-2）
 * - 每輪 2 題：第 1 題整格刻度、第 2 題含半格數據（如 1 格 10，數據含 15 / 25 / 35 / 45）
 * - 送出前絕不提示對錯；答錯時高亮畫錯的那一支柱子
 */
export const Stage2BarDrawer: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
}) => {
  const stageMeta = unit.stages[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<Stage2DrawQuestion[]>(() => generateUnit10Stage2Round());
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [userBars, setUserBars] = useState<number[]>([0, 0, 0, 0]);
  const [wrongIndices, setWrongIndices] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  const currentTask = tasks[stepIdx];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetStep = () => {
    setUserBars([0, 0, 0, 0]);
    setWrongIndices([]);
    setFeedback(null);
    setStepSolved(false);
  };

  const handleSetBar = (idx: number, nextVal: number) => {
    if (stepSolved) return;
    setWrongIndices((prev) => prev.filter((i) => i !== idx));
    setFeedback(null);
    setUserBars((prev) => prev.map((v, i) => (i === idx ? nextVal : v)));
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    const ev = evaluateStage2Bars(currentTask, userBars);
    if (ev.passed) {
      setStepSolved(true);
      setWrongIndices([]);
      setFeedback({
        text: '繪圖完美過關！4 位球員的長條高度都跟左邊統計表分毫不差！',
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, currentTask.kind);
      setWrongIndices(ev.wrongIndices);
      setFeedback({
        text: ev.hint ?? '再對照左邊統計表和縱軸刻度調整柱子高度喔！',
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
    setTasks(generateUnit10Stage2Round(Math.random, prevSigs));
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
      compactPrompt={
        <span>
          對照左邊統計表，點擊右邊座標格線或按下方「＋／－」畫出 4 位球員的長條圖（
          <strong>縱軸 1 大格 ＝ {currentTask.step} {currentTask.unitLabel}</strong>）！
        </span>
      }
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
            title="安打長條繪圖師：把統計表畫成長條圖"
            onStart={() => setShowMission(false)}
          >
            <p>
              左邊是球隊剛整理的 4 位球員安打統計表，請你在右邊空白座標上親手把長條圖畫出來！
            </p>
            <p>
              第 1 題是整格刻度，第 2 題會有「剛好畫在半格」的數據喔！按下提交前畫面不會劇透對錯，畫完自己檢查刻度再送出！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 2：${stageMeta.title}`}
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
            id="btn-u10-s2-clear"
            type="button"
            disabled={stepSolved}
            onClick={resetStep}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>清空重畫</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u10-stage2"
              type="button"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>提交球探圖表</span>
            </button>
          ) : (
            <button
              id="btn-next-u10-stage2"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#0369a1] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '挑戰下一張（半格數據）' : '領取長條繪圖章與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentTask.signature}
        data-target-values={JSON.stringify(currentTask.targetValues)}
        data-kind={currentTask.kind}
        data-testid="u10-stage2-board"
        className="w-full bg-white rounded-3xl border-2 border-slate-300 p-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center"
      >
        {/* 左側：4 位球員統計表 */}
        <div className="lg:col-span-4 bg-slate-900 text-white rounded-2xl border-2 border-slate-800 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black bg-sky-400 text-slate-950 px-2.5 py-0.5 rounded-lg">
              <ClipboardList className="w-3.5 h-3.5" />
              <span>球員安打統計表</span>
            </span>
            <span className="text-xs font-bold text-amber-300">
              1 格＝{currentTask.step} {currentTask.unitLabel}
            </span>
          </div>

          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-slate-700 text-slate-300 text-xs">
                <th className="py-1.5 text-left font-black">球員姓名</th>
                <th className="py-1.5 text-right font-black">安打數（{currentTask.unitLabel}）</th>
              </tr>
            </thead>
            <tbody>
              {currentTask.categories.map((name, idx) => {
                const isErr = wrongIndices.includes(idx);
                return (
                  <tr
                    key={name}
                    className={`border-b border-slate-800 last:border-b-0 ${
                      isErr ? 'bg-amber-500/20 text-amber-200' : ''
                    }`}
                  >
                    <td className="py-2 font-black text-base">{name}</td>
                    <td className="py-2 text-right font-black text-xl tabular-nums-mono text-amber-300">
                      {currentTask.targetValues[idx]}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <p className="text-xs font-bold text-slate-300 leading-snug">
            {currentTask.kind === 'half_grid'
              ? '提示：這份表格含有半格數據，每按一次「＋」或「－」會移動半格喔！'
              : '按右邊長條圖的刻度格線，或用下方「＋／－」把 4 支柱子調到正確高度！'}
          </p>
        </div>

        {/* 右側：互動長條圖繪製座標板 */}
        <div className="lg:col-span-8">
          <InteractiveBarBuilderSvg
            title={currentTask.chartTitle}
            unitLabel={currentTask.unitLabel}
            categories={currentTask.categories}
            values={userBars}
            step={currentTask.step}
            increment={currentTask.increment}
            maxTick={currentTask.maxTick}
            disabled={stepSolved}
            highlightErrorIndices={wrongIndices}
            onSetBarValue={handleSetBar}
            idPrefix="u10-s2"
          />
        </div>
      </div>
    </StageLayout>
  );
};
