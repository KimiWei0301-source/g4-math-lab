import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Compass, RotateCcw } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import { ANGLE_TYPE_LABELS, type AngleType } from '../../../utils/triangleGeometry';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { AngleRadarShieldCanvas } from '../components/VectorShieldCanvas';
import { UNIT06_STAGES } from '../data/stages';
import {
  generateUnit06Stage2Round,
  type Unit06Stage2Question,
} from '../utils/unit06QuestionGenerator';

export const Stage2AngleRadar: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = UNIT06_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSignaturesRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<Unit06Stage2Question[]>(() =>
    generateUnit06Stage2Round(rng)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [activeRulerVertex, setActiveRulerVertex] = useState<0 | 1 | 2 | null>(null);
  const [selectedAngleType, setSelectedAngleType] = useState<AngleType | null>(null);
  const [highlightLargest, setHighlightLargest] = useState<0 | 1 | 2 | null>(null);

  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];
  const vertexNames = ['A', 'B', 'C'] as const;

  const setupStep = (idx: number) => {
    setStepIdx(idx);
    setStepSolved(false);
    setActiveRulerVertex(null);
    setSelectedAngleType(null);
    setHighlightLargest(null);
    setFeedback(null);
    setShowMission(true);
  };

  const handleReplayNewRound = () => {
    prevSignaturesRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateUnit06Stage2Round(rng, prevSignaturesRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    setupStep(0);
  };

  const handleSubmit = () => {
    if (stepSolved) return;

    if (!selectedAngleType) {
      markMistake(unit.id, stageMeta.id, 'no_angle_type_selected');
      setFeedback({
        tone: 'hint',
        text: <span>請先用 90° 直角能量角尺量看看三個角，再從右邊選出正確的三角形分類喔！</span>,
      });
      return;
    }

    if (selectedAngleType === currentTask.expectedAngleType) {
      setHighlightLargest(null);
      setStepSolved(true);
      const largestName = vertexNames[currentTask.largestAngleVertexIndex];
      setFeedback({
        tone: 'success',
        text: (
          <span>
            雷達掃描完全精準！
            {currentTask.expectedAngleType === 'acute' ? (
              <>三個角通通小於 90°，這是一面「<strong>銳角三角形</strong>」護盾！</>
            ) : currentTask.expectedAngleType === 'right' ? (
              <>頂點 <strong>{largestName}</strong> 剛好是 90° 直角，這是一面「<strong>直角三角形</strong>」護盾！</>
            ) : (
              <>頂點 <strong>{largestName}</strong> 張開大於 90° 是鈍角，這是一面「<strong>鈍角三角形</strong>」護盾！</>
            )}
          </span>
        ),
      });
      return;
    }

    // 答錯才標紅最大角並點破「只看兩個銳角」等迷思！
    markMistake(unit.id, stageMeta.id, `wrong_angle_${currentTask.expectedAngleType}`);
    setHighlightLargest(currentTask.largestAngleVertexIndex);
    setActiveRulerVertex(currentTask.largestAngleVertexIndex);
    const largestName = vertexNames[currentTask.largestAngleVertexIndex];

    if (selectedAngleType === 'acute' && currentTask.expectedAngleType !== 'acute') {
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            別被另外兩個銳角騙囉！看被標出來的<strong>最大角（頂點 {largestName}）</strong>，用 90° 角尺比比看它是不是已經
            <strong>{currentTask.expectedAngleType === 'right' ? '剛好等於 90°' : '張開超過 90°'}</strong> 了！
          </span>
        ),
      });
      return;
    }

    setFeedback({
      tone: 'hint',
      text: (
        <span>
          看看已貼齊在<strong>頂點 {largestName}</strong> 的 90° 直角能量角尺！另一條邊是落在角尺的「內側（小於 90°）」、「剛好重疊（等於 90°）」還是「外側（大於 90°）」呢？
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
          點擊頂點 <strong>A、B、C</strong> 把「90° 直角能量角尺」貼上去比對三個角，自己判斷這面護盾屬於哪一種三角形！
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
            title="角度雷達：用 90° 角尺分類護盾"
            onStart={() => setShowMission(false)}
          >
            <p>道館送來一面角度不明的精靈護盾，畫面上沒有標出任何度數喔！</p>
            <p>
              請點擊頂點 <strong>A、B、C</strong> 把「90° 直角能量角尺」貼上去，三個角都比對清楚後再選出正確分類！
            </p>
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 2：${stageMeta.title}`}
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
            id="btn-u6-s2-clear-ruler"
            type="button"
            disabled={stepSolved}
            onClick={() => {
              setActiveRulerVertex(null);
              setHighlightLargest(null);
            }}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>收起角尺</span>
          </button>

          {!stepSolved ? (
            <button
              id="btn-submit-u6-stage2"
              type="button"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>確認角度分類</span>
            </button>
          ) : (
            <button
              id="btn-next-u6-stage2"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#4c1d95] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一面護盾' : '領取星辰盾與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentTask.signature}
        data-testid="u6-stage2-board"
        className="w-full bg-white rounded-3xl border-2 border-slate-300 px-5 py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
      >
        {/* 左側：護盾角度畫布 ＋ 90° 角尺貼齊頂點按鈕 */}
        <div className="lg:col-span-6 flex flex-col items-center gap-2.5">
          <AngleRadarShieldCanvas
            basePoints={currentTask.basePoints}
            rotationDeg={currentTask.rotationDeg}
            activeRulerVertex={activeRulerVertex}
            highlightLargestVertex={highlightLargest}
            onSelectVertex={(v) => setActiveRulerVertex(v)}
          />

          <div className="w-full flex items-center justify-center gap-2">
            {vertexNames.map((name, idx) => {
              const vIdx = idx as 0 | 1 | 2;
              const active = activeRulerVertex === vIdx;
              return (
                <button
                  key={name}
                  id={`btn-u6-s2-vertex-${vIdx}`}
                  data-testid={`u6-s2-vertex-${vIdx}`}
                  type="button"
                  disabled={stepSolved}
                  onClick={() => setActiveRulerVertex(vIdx)}
                  className={`touch-target px-3 py-2 rounded-xl border-2 text-sm font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-amber-400 border-amber-500 text-slate-950 shadow-[0_3px_0_#b45309]'
                      : 'bg-slate-100 hover:bg-sky-50 border-slate-300 text-slate-800'
                  }`}
                >
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>90° 測角 {name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 右側：三種角度分類大卡片 */}
        <div className="lg:col-span-6 bg-slate-50 rounded-2xl border-2 border-slate-200 p-4 space-y-2.5">
          <h2 className="text-sm font-black text-slate-900">
            用 90° 角尺比完三個角後，選出這面護盾的種類：
          </h2>
          <div className="flex flex-col gap-2.5">
            {(['acute', 'right', 'obtuse'] as const).map((angleType) => {
              const selected = selectedAngleType === angleType;
              return (
                <button
                  key={angleType}
                  id={`btn-u6-s2-type-${angleType}`}
                  data-testid={`u6-s2-type-${angleType}`}
                  type="button"
                  disabled={stepSolved}
                  onClick={() => setSelectedAngleType(angleType)}
                  className={`pit-btn w-full text-left rounded-2xl border-2 px-4 py-3 flex items-center justify-between cursor-pointer disabled:cursor-default ${
                    selected
                      ? 'bg-sky-100 border-sky-600 ring-2 ring-sky-300 text-sky-950 shadow-[0_3px_0_#0284c7]'
                      : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
                  }`}
                >
                  <span className="text-lg font-black">{ANGLE_TYPE_LABELS[angleType]}</span>
                  <span className="text-xs font-bold text-slate-600">
                    {angleType === 'acute'
                      ? '三個角都小於 90°'
                      : angleType === 'right'
                        ? '有一個 90° 直角'
                        : '有一個大於 90° 的鈍角'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </StageLayout>
  );
};
