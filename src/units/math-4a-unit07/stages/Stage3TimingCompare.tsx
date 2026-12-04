import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Flag, RotateCcw } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { DecimalCompareBars } from '../components/DecimalCompareBars';
import {
  generateUnit07Stage3Round,
  getStage3MistakeHint,
  type CompareSymbol,
  type Stage3CompareQuestion,
} from '../utils/unit07QuestionGenerator';

const SYMBOL_OPTIONS: { symbol: CompareSymbol; label: string; desc: string }[] = [
  { symbol: '>', label: '＞', desc: '左邊數字比較大' },
  { symbol: '=', label: '＝', desc: '兩邊數字一樣大' },
  { symbol: '<', label: '＜', desc: '右邊數字比較大' },
];

/**
 * 第 7 單元 關卡 3【排位賽計時塔對決】── 二位小數比大小（7-3）
 * - 每輪 4 題：強制含位數不同一位大、位數不同二位大、末尾補 0 相等、百分位 0 佔位
 * - 預設隱藏百格輔助條；只有答錯時才展開十分位條＋百分位格並列對齊視覺
 */
export const Stage3TimingCompare: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
}) => {
  const stageMeta = unit.stages[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [tasks, setTasks] = useState<Stage3CompareQuestion[]>(() => generateUnit07Stage3Round());
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [selectedSymbol, setSelectedSymbol] = useState<CompareSymbol | null>(null);
  const [showVisualBars, setShowVisualBars] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'hint' | 'success' } | null>(
    null
  );

  const currentTask = tasks[stepIdx];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetStep = () => {
    setSelectedSymbol(null);
    setShowVisualBars(false);
    setFeedback(null);
    setStepSolved(false);
  };

  const handleSubmit = () => {
    if (stepSolved) return;
    if (!selectedSymbol) {
      setFeedback({
        text: '請先點選中間的「＞」、「＝」或「＜」，再按下確認比對喔！',
        tone: 'hint',
      });
      return;
    }

    if (selectedSymbol === currentTask.expected) {
      setStepSolved(true);
      const eqLabel =
        currentTask.expected === '>'
          ? '＞'
          : currentTask.expected === '<'
            ? '＜'
            : '＝';
      setFeedback({
        text: `判讀精準！${currentTask.leftText} ${eqLabel} ${currentTask.rightText}，完全沒有掉進字數陷阱！`,
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, currentTask.kind);
      setShowVisualBars(true);
      setFeedback({
        text: getStage3MistakeHint(currentTask),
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
    setTasks(generateUnit07Stage3Round(Math.random, prevSigs));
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
          比較計時塔上兩組小數數值的大小：從個位、十分位到百分位逐位比對，選出正確的{' '}
          <strong>＞、＝ 或 ＜</strong>！
        </span>
      }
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
            title="排位賽計時塔：比一比兩個小數的大小"
            onStart={() => setShowMission(false)}
          >
            <p>
              計時塔螢幕跳出兩台賽車的測試讀數，有些是一位小數、有些是二位小數，甚至末尾還有 0！
            </p>
            <p>
              一開始不會展開輔助圖，請先靠自己的位值概念選出 <strong>＞、＝ 或 ＜</strong>；要是看走眼了，計時塔會立刻展開百格條幫你看清楚！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 3：${stageMeta.title}`}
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
            id="btn-u7-s3-reset"
            type="button"
            disabled={stepSolved}
            onClick={() => {
              setSelectedSymbol(null);
              setFeedback(null);
            }}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重選符號</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u7-stage3"
              type="button"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>確認大小關係</span>
            </button>
          ) : (
            <button
              id="btn-next-u7-stage3"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#1d4ed8] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一組計時對決' : '領取桿位測速章與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentTask.signature}
        data-expected={currentTask.expected}
        data-testid="u7-stage3-board"
        className="w-full bg-white rounded-3xl border-2 border-slate-300 p-4 space-y-3"
      >
        {/* 計時塔左右大螢幕比對區 */}
        <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
          {/* 左側賽車計時卡 */}
          <div className="md:col-span-4 bg-slate-900 text-white rounded-2xl border-2 border-sky-500 p-4 text-center space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-black text-sky-300 bg-sky-950 px-3 py-0.5 rounded-full">
              <Flag className="w-3.5 h-3.5" />
              <span>{currentTask.leftCarName}</span>
            </div>
            <div
              data-testid="u7-s3-left-value"
              className="text-4xl lg:text-5xl font-black text-amber-300 tabular-nums-mono tracking-wider py-1"
            >
              {currentTask.leftText}
            </div>
            <div className="text-xs font-bold text-slate-400">左邊計時讀數</div>
          </div>

          {/* 中央大比較符號選擇區 */}
          <div className="md:col-span-3 flex flex-col gap-2">
            {SYMBOL_OPTIONS.map((opt) => {
              const active = selectedSymbol === opt.symbol;
              return (
                <button
                  key={opt.symbol}
                  id={`btn-u7-s3-sym-${opt.symbol === '>' ? 'gt' : opt.symbol === '=' ? 'eq' : 'lt'}`}
                  data-testid={`u7-s3-sym-${opt.symbol === '>' ? 'gt' : opt.symbol === '=' ? 'eq' : 'lt'}`}
                  type="button"
                  disabled={stepSolved}
                  onClick={() => {
                    setSelectedSymbol(opt.symbol);
                    setFeedback(null);
                  }}
                  className={`touch-target w-full px-3 py-2 rounded-2xl border-2 flex items-center justify-between gap-2 cursor-pointer transition-all ${
                    active
                      ? 'bg-sky-100 border-sky-600 text-sky-950 shadow-[0_3px_0_#0284c7]'
                      : 'bg-slate-50 hover:bg-sky-50 border-slate-300 text-slate-800'
                  }`}
                >
                  <span className="text-2xl font-black w-8 text-center">{opt.label}</span>
                  <span className="text-xs font-extrabold">{opt.desc}</span>
                </button>
              );
            })}
          </div>

          {/* 右側賽車計時卡 */}
          <div className="md:col-span-4 bg-slate-900 text-white rounded-2xl border-2 border-cyan-400 p-4 text-center space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-black text-cyan-300 bg-cyan-950 px-3 py-0.5 rounded-full">
              <Flag className="w-3.5 h-3.5" />
              <span>{currentTask.rightCarName}</span>
            </div>
            <div
              data-testid="u7-s3-right-value"
              className="text-4xl lg:text-5xl font-black text-amber-300 tabular-nums-mono tracking-wider py-1"
            >
              {currentTask.rightText}
            </div>
            <div className="text-xs font-bold text-slate-400">右邊計時讀數</div>
          </div>
        </div>

        {/* 預設隱藏；僅於答錯時展開十分位條＋百分位格並列對齊視覺 */}
        {showVisualBars && (
          <DecimalCompareBars
            leftLabel={currentTask.leftCarName}
            leftText={currentTask.leftText}
            leftCentis={currentTask.leftCentis}
            rightLabel={currentTask.rightCarName}
            rightText={currentTask.rightText}
            rightCentis={currentTask.rightCentis}
          />
        )}
      </div>
    </StageLayout>
  );
};
