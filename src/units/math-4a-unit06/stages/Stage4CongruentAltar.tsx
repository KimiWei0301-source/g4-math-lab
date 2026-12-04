import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  FlipHorizontal2,
  Layers,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { CongruentAltarCanvas } from '../components/CongruentAltarCanvas';
import { UNIT06_STAGES } from '../data/stages';
import {
  generateUnit06Stage4Round,
  type Unit06Stage4Question,
  type VertexLabelDst,
} from '../utils/unit06QuestionGenerator';

export const Stage4CongruentAltar: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = UNIT06_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSignaturesRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<Unit06Stage4Question[]>(() =>
    generateUnit06Stage4Round(rng)
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  // 分身手動操作狀態（或後 2 題答錯觸發之自動對齊疊合狀態）
  const [cloneRot, setCloneRot] = useState<0 | 1 | 2 | 3>(0);
  const [cloneFlip, setCloneFlip] = useState(false);
  const [overlayActive, setOverlayActive] = useState(false);
  const [autoRevealed, setAutoRevealed] = useState(false);

  const [selectedVertex, setSelectedVertex] = useState<VertexLabelDst | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<'DE' | 'EF' | 'DF' | null>(null);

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
    setCloneRot(0);
    setCloneFlip(false);
    setOverlayActive(false);
    setAutoRevealed(false);
    setSelectedVertex(null);
    setSelectedEdge(null);
    setFeedback(null);
    setShowMission(true);
  };

  const handleReplayNewRound = () => {
    prevSignaturesRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateUnit06Stage4Round(rng, prevSignaturesRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    setupStep(0);
  };

  // 以二面體群 D4 正確合成「對目前畫面順時針轉 90°」與「對目前畫面左右翻轉」
  const handleRotateCW = () => {
    if (stepSolved) return;
    setCloneRot((r) => ((r + 1) % 4) as 0 | 1 | 2 | 3);
  };

  const handleFlipHorizontal = () => {
    if (stepSolved) return;
    setCloneRot((r) => ((4 - r) % 4) as 0 | 1 | 2 | 3);
    setCloneFlip((f) => !f);
  };

  const handleResetTransform = () => {
    if (stepSolved) return;
    setCloneRot(0);
    setCloneFlip(false);
    setOverlayActive(false);
  };

  const triggerAutoAlignOverlay = () => {
    // 精確 D4 逆變換，將分身無縫還原並疊合到左側本體
    const invRot = currentTask.transformFlipX
      ? currentTask.transformRotQuarters
      : (((4 - currentTask.transformRotQuarters) % 4) as 0 | 1 | 2 | 3);
    setCloneRot(invRot);
    setCloneFlip(currentTask.transformFlipX);
    setOverlayActive(true);
    setAutoRevealed(true);
  };

  const handleSubmit = () => {
    if (stepSolved) return;

    if (!selectedVertex || !selectedEdge) {
      markMistake(unit.id, stageMeta.id, 'congruent_incomplete');
      setFeedback({
        tone: 'hint',
        text: <span>請先在右邊把「對應頂點」和「對應邊」兩題都點選完成，再確認送出喔！</span>,
      });
      return;
    }

    const vertexOk = selectedVertex === currentTask.expectedVertex;
    const edgeOk = selectedEdge === currentTask.expectedEdge;

    if (vertexOk && edgeOk) {
      triggerAutoAlignOverlay();
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            疊合完全對準！頂點 <strong>{currentTask.askVertex}</strong> 對應{' '}
            <strong>{currentTask.expectedVertex}</strong>，邊{' '}
            <strong>{currentTask.askEdge}</strong> 對應 <strong>{currentTask.expectedEdge}</strong>！
          </span>
        ),
      });
      return;
    }

    markMistake(
      unit.id,
      stageMeta.id,
      !vertexOk ? 'congruent_wrong_vertex' : 'congruent_wrong_edge'
    );

    if (!currentTask.allowManualTools) {
      // 後 2 題純空間推理：答錯時才啟動自動翻轉並疊合的視覺動畫！
      triggerAutoAlignOverlay();
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            {vertexOk
              ? `對應頂點答對囉！看左邊自動翻轉疊合後的護盾，再確認一次邊 ${currentTask.askEdge} 和哪一條邊完全重合！`
              : `已為你啟動自動翻轉疊合！看左邊重疊在一起的兩個護盾，頂點 ${currentTask.askVertex} 跟哪一個黃色字母重疊呢？`}
          </span>
        ),
      });
      return;
    }

    setFeedback({
      tone: 'hint',
      text: (
        <span>
          {vertexOk
            ? `對應頂點答對囉！試著按左邊的「移動疊合比對」，看看邊 ${currentTask.askEdge} 疊上去了哪一條邊！`
            : `別憑左右位置硬猜喔！點選下方「順時針轉 90°」、「左右翻轉」再按「疊合比對」，親眼看看頂點 ${currentTask.askVertex} 重疊到哪個字母！`}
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

  const taskTitle = currentTask.allowManualTools
    ? '動手翻轉疊合：找出全等對應點與對應邊'
    : '空間推理挑戰：不用工具直接找出對應關係';

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={
        <span>
          左右兩面是<strong>全等護盾</strong>！請找出頂點 <strong>{currentTask.askVertex}</strong> 的對應頂點，以及邊{' '}
          <strong>{currentTask.askEdge}</strong> 的對應邊！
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
            title={taskTitle}
            onStart={() => setShowMission(false)}
          >
            {currentTask.allowManualTools ? (
              <>
                <p>右邊的分身護盾跟左邊本體完全全等，但被旋轉或翻面了！</p>
                <p>
                  你可以親手點擊「<strong>順時針轉 90°</strong>」、「<strong>左右翻轉</strong>」和「
                  <strong>疊合比對</strong>」，找出頂點 {currentTask.askVertex} 和邊 {currentTask.askEdge} 的真正對應夥伴！
                </p>
              </>
            ) : (
              <>
                <p>進階空間推理時間！這次不提供手動翻轉按鈕，試著先找出兩面護盾各自的「最長邊」與「最短邊」！</p>
                <p>
                  直接點選出頂點 <strong>{currentTask.askVertex}</strong> 的對應頂點，以及邊{' '}
                  <strong>{currentTask.askEdge}</strong> 的對應邊吧！
                </p>
              </>
            )}
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 4：${stageMeta.title}`}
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
          {currentTask.allowManualTools ? (
            <button
              id="btn-u6-s4-reset-tf"
              type="button"
              disabled={stepSolved}
              onClick={handleResetTransform}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>還原分身方向</span>
            </button>
          ) : (
            <span className="text-xs lg:text-sm font-extrabold text-slate-600">
              {autoRevealed ? '已啟動自動疊合驗證，看清楚再改選喔！' : '空間推理題：比對最長邊與最短邊找對應！'}
            </span>
          )}

          {!stepSolved ? (
            <button
              id="btn-submit-u6-stage4"
              type="button"
              onClick={handleSubmit}
              className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>確認對應關係</span>
            </button>
          ) : (
            <button
              id="btn-next-u6-stage4"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-7 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#4c1d95] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{stepIdx < tasks.length - 1 ? '下一組全等護盾' : '領取聖光盾與祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div
        data-question-signature={currentTask.signature}
        data-testid="u6-stage4-board"
        className="w-full bg-white rounded-3xl border-2 border-slate-300 px-5 py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
      >
        {/* 左側：雙護盾疊合祭壇 ＋ 前 2 題手動旋轉翻轉疊合工具列 */}
        <div className="lg:col-span-7 flex flex-col items-center gap-3">
          <CongruentAltarCanvas
            sourceTriangle={currentTask.sourceTriangle}
            cloneTriangle={currentTask.cloneTriangle}
            cloneRotQuarters={cloneRot}
            cloneFlipX={cloneFlip}
            overlayActive={overlayActive}
            highlightSrcVertex={currentTask.askVertex}
          />

          {currentTask.allowManualTools && (
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <button
                id="btn-u6-s4-rotate"
                data-testid="u6-s4-rotate"
                type="button"
                disabled={stepSolved}
                onClick={handleRotateCW}
                className="pit-btn px-3.5 py-2 rounded-xl bg-indigo-100 hover:bg-indigo-200 disabled:opacity-40 text-indigo-950 border-2 border-indigo-300 font-black text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCw className="w-4 h-4" />
                <span>順時針轉 90°</span>
              </button>

              <button
                id="btn-u6-s4-flip"
                data-testid="u6-s4-flip"
                type="button"
                disabled={stepSolved}
                onClick={handleFlipHorizontal}
                className="pit-btn px-3.5 py-2 rounded-xl bg-pink-100 hover:bg-pink-200 disabled:opacity-40 text-pink-950 border-2 border-pink-300 font-black text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <FlipHorizontal2 className="w-4 h-4" />
                <span>左右翻轉</span>
              </button>

              <button
                id="btn-u6-s4-overlay"
                data-testid="u6-s4-overlay-btn"
                type="button"
                disabled={stepSolved}
                onClick={() => setOverlayActive((v) => !v)}
                className={`pit-btn px-4 py-2 rounded-xl border-2 font-black text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  overlayActive
                    ? 'bg-amber-400 border-amber-500 text-slate-950 shadow-[0_3px_0_#b45309]'
                    : 'bg-slate-800 hover:bg-slate-700 border-slate-900 text-white'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>{overlayActive ? '移回分身祭壇' : '移動疊合比對'}</span>
              </button>
            </div>
          )}
        </div>

        {/* 右側：對應頂點與對應邊作答卡片 */}
        <div className="lg:col-span-5 bg-slate-50 rounded-2xl border-2 border-slate-200 p-4 space-y-3.5">
          {/* 子題 1：對應頂點 */}
          <div className="space-y-2">
            <div className="text-sm font-black text-slate-900">
              1. 頂點 <span className="text-pink-700 text-base">{currentTask.askVertex}</span> 的對應頂點是？
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['D', 'E', 'F'] as const).map((v) => {
                const selected = selectedVertex === v;
                return (
                  <button
                    key={v}
                    id={`btn-u6-s4-ans-v-${v}`}
                    data-testid={`u6-s4-ans-v-${v}`}
                    type="button"
                    disabled={stepSolved}
                    onClick={() => setSelectedVertex(v)}
                    className={`pit-btn rounded-xl border-2 py-2.5 text-lg font-black cursor-pointer disabled:cursor-default ${
                      selected
                        ? 'bg-violet-600 border-violet-700 text-white shadow-[0_3px_0_#4c1d95]'
                        : 'bg-white hover:bg-violet-50 border-slate-300 text-slate-900'
                    }`}
                  >
                    頂點 {v}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 子題 2：對應邊 */}
          <div className="space-y-2 pt-2 border-t border-slate-200">
            <div className="text-sm font-black text-slate-900">
              2. 邊 <span className="text-violet-700 text-base">{currentTask.askEdge}</span> 的對應邊是？
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['DE', 'EF', 'DF'] as const).map((edge) => {
                const selected = selectedEdge === edge;
                return (
                  <button
                    key={edge}
                    id={`btn-u6-s4-ans-e-${edge}`}
                    data-testid={`u6-s4-ans-e-${edge}`}
                    type="button"
                    disabled={stepSolved}
                    onClick={() => setSelectedEdge(edge)}
                    className={`pit-btn rounded-xl border-2 py-2.5 text-lg font-black cursor-pointer disabled:cursor-default ${
                      selected
                        ? 'bg-sky-600 border-sky-700 text-white shadow-[0_3px_0_#0369a1]'
                        : 'bg-white hover:bg-sky-50 border-slate-300 text-slate-900'
                    }`}
                  >
                    邊 {edge}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </StageLayout>
  );
};
