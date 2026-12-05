import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Flashlight } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import {
  ALL_LIGHT_POSITIONS,
  LIGHT_POSITION_META,
  OBJECT_DISTANCE_META,
  type LightPosition,
  type ObjectDistance,
} from '../../../utils/lightOpticsEngine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { DistanceShadowBenchSvg, ShadowBenchSvg } from '../components/OpticsVisuals';
import { SCIENCE_UNIT03_STAGES } from '../data/stages';
import {
  generateScienceStage1Round,
  type ScienceStage1Round,
} from '../utils/scienceUnit03Generator';

/**
 * 關卡 1【影子方向實驗桌】（3-1 光直線行進與影子規律）：
 * 每輪 3 題：移動光源造目標影子、調整物體遠近變大小、只看影子反推光源。
 * 嚴格遵守「按打開手電筒驗證前不預覽影子偷吃步」，答錯才保留三點一直線因果光束引導修正。
 */
export const Stage1ShadowLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SCIENCE_UNIT03_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<ScienceStage1Round>(() => generateScienceStage1Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [selectedLight, setSelectedLight] = useState<LightPosition | null>(null);
  const [revealedLight, setRevealedLight] = useState<LightPosition | null>(null);

  const [selectedDistance, setSelectedDistance] = useState<ObjectDistance>('medium');
  const [revealedDistance, setRevealedDistance] = useState<ObjectDistance | null>(null);

  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<'info' | 'hint' | 'success'>('info');

  const enteredRef = useRef(false);
  useEffect(() => {
    if (!enteredRef.current) {
      enteredRef.current = true;
      markStageEnter(unit.id, stageMeta.id);
    }
  }, [markStageEnter, stageMeta.id, unit.id]);

  const task = round.tasks[stepIdx];

  const resetForTask = (nextTask: ScienceStage1Round['tasks'][number]) => {
    setSelectedLight(null);
    setRevealedLight(null);
    setSelectedDistance(nextTask.kind === 'move_distance' ? nextTask.initialDistance : 'medium');
    setRevealedDistance(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSelectLight = (pos: LightPosition) => {
    if (solved) return;
    setSelectedLight(pos);
    // 更改選擇時關閉舊光束，維持按驗證前不偷跑預覽
    setRevealedLight(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleSelectDistance = (dist: ObjectDistance) => {
    if (solved) return;
    setSelectedDistance(dist);
    setRevealedDistance(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleVerify = () => {
    if (solved) return;

    if (task.kind === 'move_light' || task.kind === 'infer_light') {
      if (!selectedLight) {
        setFeedback('請先點選一個手電筒架位，再按「打開手電筒驗證」喔！');
        setFeedbackTone('hint');
        return;
      }

      setRevealedLight(selectedLight);
      if (selectedLight === task.expectedLightPos) {
        setSolved(true);
        setFeedback(
          `實驗成功！手電筒在「${LIGHT_POSITION_META[selectedLight].label}」時，光線沿直線穿過木偶頂端，影子剛好落在目標區！`
        );
        setFeedbackTone('success');
      } else {
        markMistake(unit.id, stageMeta.id, `shadow_${task.kind}_mismatch`);
        const isOppositeMistake =
          (task.expectedLightPos.startsWith('left') && selectedLight.startsWith('right')) ||
          (task.expectedLightPos.startsWith('right') && selectedLight.startsWith('left'));
        setFeedback(
          isOppositeMistake
            ? '看看點亮後的光束路線喔！光走直線會被木偶擋住，所以影子永遠躲在光源的「反方向」，換到另一側試試！'
            : '方向接近囉！再看看點亮後「光源 ➔ 木偶頂端 ➔ 影子末端」這條直線：光源越低影子越長、越高影子越短！'
        );
        setFeedbackTone('hint');
      }
      return;
    }

    // move_distance 題型
    setRevealedDistance(selectedDistance);
    if (selectedDistance === task.expectedDistance) {
      setSolved(true);
      setFeedback(
        task.targetSize === 'large'
          ? '太棒了！立牌越靠近手電筒，擋住的光線越寬，投影幕上的影子就越大！'
          : '太棒了！立牌離手電筒越遠、越靠近投影幕，影子就越小巧！'
      );
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, 'shadow_distance_wrong');
      setFeedback(
        '觀察畫面上這兩條從手電筒射出的直線光束！想想看：立牌靠近手電筒時擋住的光較寬，還是遠離手電筒時擋住的光較寬？'
      );
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < round.tasks.length - 1) {
      const nextIdx = stepIdx + 1;
      setStepIdx(nextIdx);
      resetForTask(round.tasks[nextIdx]);
      setShowMission(true);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateScienceStage1Round(rng, round.signature);
    setRound(fresh);
    setStepIdx(0);
    resetForTask(fresh.tasks[0]);
    setShowRule(false);
    setShowMission(true);
    markStageEnter(unit.id, stageMeta.id);
  };

  const dataExpected =
    task.kind === 'move_distance' ? task.expectedDistance : task.expectedLightPos;

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.tasks.length}
      compactPrompt={task.story}
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <div className="w-full flex items-center justify-between gap-3 flex-wrap">
          <div className="text-sm font-bold text-slate-600">
            {task.kind === 'move_distance'
              ? `目前立牌位置：${OBJECT_DISTANCE_META[selectedDistance].label}`
              : selectedLight
                ? `已選光源支架：${LIGHT_POSITION_META[selectedLight].label}`
                : '請先點選上方或下方的光源支架位置'}
          </div>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-submit-sci3-stage1"
                type="button"
                onClick={handleVerify}
                className="pit-btn px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-lg shadow-[0_4px_0_#b45309] flex items-center gap-2 cursor-pointer"
              >
                <Flashlight className="w-5 h-5" />
                <span>打開手電筒驗證</span>
              </button>
            ) : (
              <button
                id="btn-next-sci3-stage1"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.tasks.length - 1 ? '挑戰下一道光影實驗' : '領取光影實驗章與規律'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      }
      overlay={
        <>
          {showMission && (
            <MissionCard
              stageLabel={`關卡 ${stageMeta.stageNumber}｜${stageMeta.title}`}
              stepCurrent={stepIdx + 1}
              stepTotal={round.tasks.length}
              title={task.title}
              onStart={() => setShowMission(false)}
            >
              <p>{task.story}</p>
              <p className="text-base text-slate-600 font-bold">
                先動手點選擺放位置，再按「打開手電筒驗證」親眼觀察光線路徑！
              </p>
            </MissionCard>
          )}

          {showRule && (
            <RuleBanner
              stageTitle={stageMeta.title}
              ruleSummary={stageMeta.ruleSummary}
              badge={stageMeta.badge}
              hubLabel={unit.hubLabel}
              ruleHeading="首席科學家的一句話規律"
              successTag="過關成功・發現科學規律！"
              onBackToHub={onBackToHub}
              onReplayNewRound={handleReplayNewRound}
              onNextStage={onNextStage}
            />
          )}
        </>
      }
    >
      <div
        data-testid="sci3-stage1-board"
        data-kind={task.kind}
        data-expected={dataExpected}
        className="w-full max-w-4xl bg-white rounded-3xl border-2 border-slate-300 p-4 shadow-sm flex flex-col items-center gap-3"
      >
        {task.kind === 'move_distance' ? (
          <>
            <DistanceShadowBenchSvg
              selectedDistance={selectedDistance}
              targetSize={task.targetSize}
              revealedDistance={revealedDistance}
              onSelectDistance={handleSelectDistance}
            />

            <div className="grid grid-cols-3 gap-3 w-full max-w-2xl">
              {(['near', 'medium', 'far'] as ObjectDistance[]).map((dist) => {
                const active = selectedDistance === dist;
                return (
                  <button
                    key={dist}
                    data-testid={`sci3-s1-dist-${dist}`}
                    type="button"
                    disabled={solved}
                    onClick={() => handleSelectDistance(dist)}
                    className={`pit-btn px-4 py-2.5 rounded-2xl border-2 font-black text-base cursor-pointer ${
                      active
                        ? 'bg-teal-600 text-white border-teal-800 shadow-[0_3px_0_#115e59]'
                        : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-teal-50'
                    }`}
                  >
                    {OBJECT_DISTANCE_META[dist].label}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <ShadowBenchSvg
              mode={task.kind}
              selectedLight={selectedLight}
              targetShadow={task.kind === 'move_light' ? task.targetShadow : undefined}
              shownShadow={task.kind === 'infer_light' ? task.shownShadow : undefined}
              revealedLight={revealedLight}
              onSelectLight={handleSelectLight}
            />

            <div className="grid grid-cols-5 gap-2 w-full">
              {ALL_LIGHT_POSITIONS.map((pos) => {
                const active = selectedLight === pos;
                return (
                  <button
                    key={pos}
                    data-testid={`sci3-s1-light-${pos}`}
                    type="button"
                    disabled={solved}
                    onClick={() => handleSelectLight(pos)}
                    className={`pit-btn px-2 py-2 rounded-2xl border-2 font-black text-sm lg:text-base cursor-pointer ${
                      active
                        ? 'bg-amber-400 text-slate-950 border-amber-700 shadow-[0_3px_0_#b45309]'
                        : 'bg-slate-50 text-slate-800 border-slate-300 hover:bg-amber-50'
                    }`}
                  >
                    {LIGHT_POSITION_META[pos].label}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </StageLayout>
  );
};
