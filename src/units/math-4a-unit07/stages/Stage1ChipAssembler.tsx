import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Cpu, RotateCcw } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { DecimalChipBoard } from '../components/DecimalChipBoard';
import {
  evaluateStage1Chips,
  generateUnit07Stage1Round,
  type Stage1ChipQuestion,
} from '../utils/unit07QuestionGenerator';

/**
 * 第 7 單元 關卡 1【計時晶片組裝台】── 二位小數與位值（7-1）
 * - 每輪 3 題：純二位小數 0.0X、帶個位 0 佔位 A.0B、一般二位小數各 1 題
 * - 1 整塊、0.1 能量條、0.01 微晶格皆可直接點擊；滿 10 格自動進位動畫，但絕不提前顯示總和代算
 */
export const Stage1ChipAssembler: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
}) => {
  const stageMeta = unit.stages[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<Stage1ChipQuestion[]>(() => generateUnit07Stage1Round());
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [ones, setOnes] = useState(0);
  const [tenths, setTenths] = useState(0);
  const [hundredths, setHundredths] = useState(0);
  const [carryNotice, setCarryNotice] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  const currentTask = tasks[stepIdx];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetBoard = () => {
    setOnes(0);
    setTenths(0);
    setHundredths(0);
    setCarryNotice(null);
    setFeedback(null);
    setStepSolved(false);
  };

  const handleToggleOne = (idx: number) => {
    if (stepSolved) return;
    setCarryNotice(null);
    setFeedback(null);
    if (idx < ones) {
      setOnes((prev) => Math.max(0, prev - 1));
    } else {
      setOnes((prev) => Math.min(4, prev + 1));
    }
  };

  const handleToggleTenth = (idx: number) => {
    if (stepSolved) return;
    setFeedback(null);
    if (idx < tenths) {
      setCarryNotice(null);
      setTenths((prev) => Math.max(0, prev - 1));
      return;
    }

    if (tenths + 1 >= 10) {
      if (ones >= 4) {
        setCarryNotice('已經達到 4 整塊上限囉！');
        return;
      }
      setTenths(0);
      setOnes((prev) => prev + 1);
      setCarryNotice('滿 10 條 0.1 自動進位合成 1 整塊！');
    } else {
      setCarryNotice(null);
      setTenths((prev) => prev + 1);
    }
  };

  const handleToggleHundredth = (idx: number) => {
    if (stepSolved) return;
    setFeedback(null);
    if (idx < hundredths) {
      setCarryNotice(null);
      setHundredths((prev) => Math.max(0, prev - 1));
      return;
    }

    if (hundredths + 1 >= 10) {
      if (tenths + 1 >= 10) {
        if (ones >= 4) {
          setCarryNotice('已經達到 4 整塊上限囉！');
          return;
        }
        setHundredths(0);
        setTenths(0);
        setOnes((prev) => prev + 1);
        setCarryNotice('滿 10 顆 0.01 連續進位合成 1 整塊！');
      } else {
        setHundredths(0);
        setTenths((prev) => prev + 1);
        setCarryNotice('滿 10 顆 0.01 自動進位合成 1 條 0.1！');
      }
    } else {
      setCarryNotice(null);
      setHundredths((prev) => prev + 1);
    }
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    const result = evaluateStage1Chips(currentTask, ones, tenths, hundredths);
    if (result.passed) {
      setStepSolved(true);
      setFeedback({
        text: `計時晶片啟動成功！剛好拼出 ${currentTask.targetDisplay} 秒，每個位值都精準無誤！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, currentTask.kind);
      setFeedback({
        text: result.hint ?? '再數清楚個位、十分位與百分位的格數喔！',
        tone: 'hint',
      });
    }
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      setStepIdx((prev) => prev + 1);
      resetBoard();
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const prevSigs = new Set(tasks.map((t) => t.signature));
    setTasks(generateUnit07Stage1Round(Math.random, prevSigs));
    setStepIdx(0);
    setShowRule(false);
    setShowMission(false);
    resetBoard();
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
            stageLabel={`關卡 1｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title="計時晶片組裝：點亮正確的二位小數"
            onStart={() => setShowMission(false)}
          >
            <p>
              計時塔需要你親手組裝計時晶片！畫面有 <strong>1 整塊</strong>、
              <strong>0.1 能量條</strong>與 <strong>0.01 微晶格</strong>。
            </p>
            <p>
              每層點滿 10 格會自動進位成上一層，畫面上不會幫你偷偷加總，請自己數清楚再按下「啟動晶片檢驗」！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 1：${stageMeta.title}`}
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
            id="btn-u7-s1-clear"
            type="button"
            disabled={stepSolved}
            onClick={resetBoard}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>清空晶片盤</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u7-stage1"
              type="button"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>啟動晶片檢驗</span>
            </button>
          ) : (
            <button
              id="btn-next-u7-stage1"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#0369a1] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '組裝下一顆晶片' : '領取計時晶片章與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentTask.signature}
        data-target-centis={String(currentTask.targetCentis)}
        data-testid="u7-stage1-board"
        className="w-full bg-white rounded-3xl border-2 border-slate-300 p-4 space-y-3"
      >
        {/* 目標計時晶片規格橫幅（僅顯示目標值，絕不顯示目前組裝總和！） */}
        <div className="bg-sky-950 text-white rounded-2xl px-5 py-2.5 flex items-center justify-between gap-4 border-2 border-sky-800">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-sky-500 text-slate-950 flex items-center justify-center shrink-0">
              <Cpu className="w-6 h-6" />
            </span>
            <div>
              <div className="text-xs font-bold text-sky-300">目標計時晶片數值</div>
              <div className="text-sm font-bold text-slate-200">
                點擊下方三個位值區，拼出指定的小數時間！
              </div>
            </div>
          </div>

          <div
            data-testid="u7-s1-target-value"
            className="bg-slate-900 border-2 border-sky-400 rounded-2xl px-5 py-1.5 text-3xl lg:text-4xl font-black text-amber-300 tabular-nums-mono tracking-wider"
          >
            {currentTask.targetDisplay} 秒
          </div>
        </div>

        {/* 三區互動晶片組裝台 */}
        <DecimalChipBoard
          ones={ones}
          tenths={tenths}
          hundredths={hundredths}
          disabled={stepSolved}
          carryNotice={carryNotice}
          onToggleOne={handleToggleOne}
          onToggleTenth={handleToggleTenth}
          onToggleHundredth={handleToggleHundredth}
        />
      </div>
    </StageLayout>
  );
};
