import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Sparkles, Trash2 } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import {
  ANGLE_TYPE_LABELS,
  samePoint,
  SIDE_TYPE_LABELS,
  type GridPoint,
} from '../../../utils/triangleGeometry';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { InteractivePegboard } from '../components/InteractivePegboard';
import { UNIT06_STAGES } from '../data/stages';
import {
  evaluateStage3Pegboard,
  generateUnit06Stage3Round,
  type Unit06Stage3Question,
} from '../utils/unit06QuestionGenerator';

export const Stage3EvolutionPegboard: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = UNIT06_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSignaturesRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<Unit06Stage3Question[]>(() =>
    generateUnit06Stage3Round(rng)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [selectedPoints, setSelectedPoints] = useState<GridPoint[]>([]);
  const [wiggleBoard, setWiggleBoard] = useState(false);

  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];

  const setupStep = (idx: number) => {
    setStepIdx(idx);
    setStepSolved(false);
    setSelectedPoints([]);
    setWiggleBoard(false);
    setFeedback(null);
    setShowMission(true);
  };

  const handleReplayNewRound = () => {
    prevSignaturesRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateUnit06Stage3Round(rng, prevSignaturesRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    setupStep(0);
  };

  const triggerWiggle = () => {
    setWiggleBoard(false);
    window.setTimeout(() => setWiggleBoard(true), 10);
    window.setTimeout(() => setWiggleBoard(false), 500);
  };

  const handleTogglePoint = (pt: GridPoint) => {
    if (stepSolved) return;
    setSelectedPoints((prev) => {
      if (prev.some((p) => samePoint(p, pt))) {
        return prev.filter((p) => !samePoint(p, pt));
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, pt];
    });
  };

  const handleSubmit = () => {
    if (stepSolved) return;

    const evalRes = evaluateStage3Pegboard(currentTask, selectedPoints);

    if (evalRes.passed) {
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            進化護盾鍛造成功！你親手畫出了完美符合「<strong>{currentTask.targetTitle}</strong>」的幾何護盾！
          </span>
        ),
      });
      return;
    }

    triggerWiggle();

    if (evalRes.reasonKey === 'need_3_points') {
      markMistake(unit.id, stageMeta.id, 'peg_need_3');
      setFeedback({
        tone: 'hint',
        text: <span>請在右邊釘板點選 <strong>3 個格點</strong> 圍成護盾，再按下「鍛造檢驗」喔！</span>,
      });
      return;
    }

    if (evalRes.reasonKey === 'collinear') {
      markMistake(unit.id, stageMeta.id, 'peg_collinear');
      setFeedback({
        tone: 'hint',
        text: <span>這三個點排成一直線了，沒辦法圍出三角形！點掉其中一個點再換別的位置試試看！</span>,
      });
      return;
    }

    if (evalRes.reasonKey === 'wrong_side_only') {
      markMistake(unit.id, stageMeta.id, `peg_wrong_side_${currentTask.targetSideType}`);
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            角的條件對囉（已經是<strong>{ANGLE_TYPE_LABELS[currentTask.targetAngleType]}</strong>）！不過目前是「
            {evalRes.actualSideType ? SIDE_TYPE_LABELS[evalRes.actualSideType] : ''}」，還需要調整邊長符合「
            <strong>{SIDE_TYPE_LABELS[currentTask.targetSideType]}</strong>」喔！
          </span>
        ),
      });
      return;
    }

    if (evalRes.reasonKey === 'wrong_angle_only') {
      markMistake(unit.id, stageMeta.id, `peg_wrong_angle_${currentTask.targetAngleType}`);
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            邊的條件對囉（已經是<strong>{SIDE_TYPE_LABELS[currentTask.targetSideType]}</strong>）！不過目前是「
            {evalRes.actualAngleType ? ANGLE_TYPE_LABELS[evalRes.actualAngleType] : ''}」，再調整一下頂點讓它變成「
            <strong>{ANGLE_TYPE_LABELS[currentTask.targetAngleType]}</strong>」吧！
          </span>
        ),
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, 'peg_wrong_both');
    setFeedback({
      tone: 'hint',
      text: (
        <span>
          目前畫出來的是「
          {evalRes.actualSideType ? SIDE_TYPE_LABELS[evalRes.actualSideType] : ''}」搭配「
          {evalRes.actualAngleType ? ANGLE_TYPE_LABELS[evalRes.actualAngleType] : ''}」，再試著微調格點湊出「
          <strong>{currentTask.targetTitle}</strong>」喔！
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

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={
        <span>
          請在發光釘板點選 <strong>3 個格點</strong>，畫出一個「
          <strong>{currentTask.targetTitle}</strong>」（大小、位置和方向都不限喔）！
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
            title={`釘板鍛造：${currentTask.targetTitle}`}
            onStart={() => setShowMission(false)}
          >
            <p>
              請在發光釘板上點擊 <strong>3 個格點</strong>，親手鍛造出一面「
              <strong>{currentTask.targetTitle}</strong>」護盾！
            </p>
            <p>大小、位置、正放或斜放全部不限，只要同時符合邊長和角度的雙重條件就過關！</p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 3：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            hubLabel={unit.hubLabel}
            ruleHeading="道館館主的一句話祕訣"
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        <>
          <button
            id="btn-u6-s3-clear"
            type="button"
            disabled={stepSolved}
            onClick={() => {
              setSelectedPoints([]);
              setFeedback(null);
            }}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm lg:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4" />
            <span>清空重畫</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u6-stage3"
              type="button"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>鍛造檢驗</span>
            </button>
          ) : (
            <button
              id="btn-next-u6-stage3"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#4c1d95] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一組雙重條件' : '領取菱光盾與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentTask.signature}
        data-testid="u6-stage3-board"
        className="w-full bg-white rounded-3xl border-2 border-slate-300 px-5 py-3 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] gap-5 items-center"
      >
        {/* 左側：雙重屬性任務藍圖 */}
        <div className="space-y-3 min-w-0">
          <div className="bg-indigo-950 text-white rounded-2xl p-4 space-y-2.5 border-2 border-indigo-900">
            <div className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-3 py-0.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              <span>雙重屬性鍛造藍圖</span>
            </div>

            <div className="text-2xl lg:text-3xl font-black text-white tracking-tight">
              {currentTask.targetTitle}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs lg:text-sm font-black">
              <div className="bg-violet-900/80 border border-violet-500/60 rounded-xl px-3 py-2">
                <div className="text-violet-200 text-xs">邊長條件</div>
                <div className="text-white mt-0.5">
                  {SIDE_TYPE_LABELS[currentTask.targetSideType]}
                </div>
              </div>
              <div className="bg-sky-900/80 border border-sky-500/60 rounded-xl px-3 py-2">
                <div className="text-sky-200 text-xs">角度條件</div>
                <div className="text-white mt-0.5">
                  {ANGLE_TYPE_LABELS[currentTask.targetAngleType]}
                </div>
              </div>
            </div>
          </div>

          <p className="text-sm font-bold text-slate-600 leading-relaxed px-1">
            點擊右邊釘板任意 <strong>3 顆格點</strong> 即可連成護盾（再點一次已選的點就能取消）。按「鍛造檢驗」前不會偷幫你檢查，自己先數數格數確認喔！
          </p>
        </div>

        {/* 右側：7×7 互動發光釘板 */}
        <div className="flex justify-center">
          <InteractivePegboard
            idPrefix="u6-s3"
            selectedPoints={selectedPoints}
            onTogglePoint={handleTogglePoint}
            disabled={stepSolved}
            wiggle={wiggleBoard}
          />
        </div>
      </div>
    </StageLayout>
  );
};
