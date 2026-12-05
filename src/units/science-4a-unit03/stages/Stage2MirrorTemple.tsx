import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, Zap } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import {
  flipMirrorAngle,
  traceTempleBeam,
  type BeamTraceResult,
  type MirrorAngle,
  type TempleMazeSpec,
} from '../../../utils/lightOpticsEngine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { TempleGridBoard } from '../components/OpticsVisuals';
import { SCIENCE_UNIT03_STAGES } from '../data/stages';
import {
  generateScienceStage2Round,
  type ScienceStage2Round,
} from '../utils/scienceUnit03Generator';

function buildInitialAngles(maze: TempleMazeSpec): Record<string, MirrorAngle> {
  const map: Record<string, MirrorAngle> = {};
  for (const m of maze.mirrors) {
    map[m.id] = m.initialAngle;
  }
  return map;
}

/**
 * 關卡 2【精靈神殿鏡面迷宮】（3-2 光的反射與轉向）：
 * 每輪 3 題（1 面鏡＋2 面鏡，動態旋轉／鏡像產生，初始鏡角刻意錯開）。
 * 發射前絕不開即時雷射偷吃步；若打偏撞牆才保留實際反射光束路徑協助修正。
 */
export const Stage2MirrorTemple: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = SCIENCE_UNIT03_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<ScienceStage2Round>(() => generateScienceStage2Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const puzzle = round.puzzles[stepIdx];
  const [mirrorAngles, setMirrorAngles] = useState<Record<string, MirrorAngle>>(() =>
    buildInitialAngles(puzzle.maze)
  );
  const [beamResult, setBeamResult] = useState<BeamTraceResult | null>(null);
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

  const handleToggleMirror = (mirrorId: string) => {
    if (solved) return;
    setMirrorAngles((prev) => ({
      ...prev,
      [mirrorId]: flipMirrorAngle(prev[mirrorId] ?? '/'),
    }));
    // 旋轉鏡面時先清除舊光束，避免提前預覽雷射路徑偷吃步
    setBeamResult(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleResetMirrors = () => {
    if (solved) return;
    setMirrorAngles(buildInitialAngles(puzzle.maze));
    setBeamResult(null);
    setFeedback(null);
    setFeedbackTone('info');
  };

  const handleFireBeam = () => {
    if (solved) return;
    const result = traceTempleBeam(puzzle.maze, mirrorAngles);
    setBeamResult(result);

    if (result.hitCrystal) {
      setSolved(true);
      setFeedback('精準命中能量水晶！平面鏡成功把光束反彈轉彎，照亮神殿！');
      setFeedbackTone('success');
    } else {
      markMistake(unit.id, stageMeta.id, `mirror_beam_${result.outcome}`);
      setFeedback(
        result.outcome === 'hit_wall'
          ? '光束撞上神殿石牆了！觀察剛剛這道橘色光線在哪一面鏡子轉錯方向，點那面鏡子換個斜度再試一次！'
          : '光束射出神殿外囉！看看光線碰到鏡子後被彈去哪裡，點擊鏡子切換「／」與「＼」斜度再發射！'
      );
      setFeedbackTone('hint');
    }
  };

  const handleNext = () => {
    if (stepIdx < round.puzzles.length - 1) {
      const nextIdx = stepIdx + 1;
      const nextPuzzle = round.puzzles[nextIdx];
      setStepIdx(nextIdx);
      setMirrorAngles(buildInitialAngles(nextPuzzle.maze));
      setBeamResult(null);
      setSolved(false);
      setFeedback(null);
      setFeedbackTone('info');
      setShowMission(true);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const fresh = generateScienceStage2Round(rng, round.signature);
    setRound(fresh);
    setStepIdx(0);
    setMirrorAngles(buildInitialAngles(fresh.puzzles[0].maze));
    setBeamResult(null);
    setSolved(false);
    setFeedback(null);
    setFeedbackTone('info');
    setShowRule(false);
    setShowMission(true);
    markStageEnter(unit.id, stageMeta.id);
  };

  const solutionMap = Object.fromEntries(
    puzzle.maze.mirrors.map((m) => [m.id, m.solutionAngle])
  );

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.puzzles.length}
      compactPrompt={puzzle.story}
      feedbackMessage={feedback}
      feedbackTone={feedbackTone}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      bottomControls={
        <div className="w-full flex items-center justify-between gap-3 flex-wrap">
          <button
            id="btn-reset-mirrors"
            type="button"
            disabled={solved}
            onClick={handleResetMirrors}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-extrabold text-base flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重設鏡面</span>
          </button>

          <div className="flex items-center gap-3">
            {!solved ? (
              <button
                id="btn-fire-beam"
                type="button"
                onClick={handleFireBeam}
                className="pit-btn px-7 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-lg shadow-[0_4px_0_#b45309] flex items-center gap-2 cursor-pointer"
              >
                <Zap className="w-5 h-5" />
                <span>發射光束！</span>
              </button>
            ) : (
              <button
                id="btn-next-sci3-stage2"
                type="button"
                onClick={handleNext}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {stepIdx < round.puzzles.length - 1 ? '進入下一座神殿密室' : '領取鏡面引光章與規律'}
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
              stepTotal={round.puzzles.length}
              title={puzzle.title}
              onStart={() => setShowMission(false)}
            >
              <p>{puzzle.story}</p>
              <p className="text-base text-slate-600 font-bold">
                點擊神殿裡的青綠色鏡子可切換「／」與「＼」斜度，調好後再按「發射光束！」驗證！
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
        data-testid="sci3-stage2-board"
        data-mirror-count={puzzle.mirrorCount}
        data-solutions={JSON.stringify(solutionMap)}
        className="w-full max-w-4xl bg-white rounded-3xl border-2 border-slate-300 px-6 py-4 shadow-sm flex flex-col md:flex-row items-center justify-center gap-6"
      >
        <TempleGridBoard
          maze={puzzle.maze}
          mirrorAngles={mirrorAngles}
          beamResult={beamResult}
          locked={solved}
          onToggleMirror={handleToggleMirror}
        />

        {/* 右側圖例與操作提示卡（不洩題） */}
        <div className="w-full md:w-64 space-y-3">
          <div className="rounded-2xl bg-slate-900 text-white p-4 space-y-2.5 border-2 border-slate-800">
            <h3 className="text-sm font-black text-amber-300">神殿機關圖例</h3>
            <ul className="space-y-2 text-sm font-bold text-slate-200">
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-amber-400 inline-block shrink-0" />
                <span>黃色箭頭：光束發射口</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-teal-400 inline-block shrink-0" />
                <span>青綠斜線：點我切換 ／ 與 ＼</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-sky-400 inline-block shrink-0" />
                <span>藍色菱形：目標能量水晶</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-slate-600 inline-block shrink-0" />
                <span>灰色磚牆：會擋住光線</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl bg-teal-50 border-2 border-teal-200 p-3.5 text-sm font-bold text-teal-950">
            本關共有 <span className="text-lg font-black">{puzzle.mirrorCount}</span> 面平面鏡可以調整，想清楚轉彎方向再發射喔！
          </div>
        </div>
      </div>
    </StageLayout>
  );
};
