import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Minus, Package, Plus } from 'lucide-react';
import { Fraction } from '../../../components/Fraction';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { UnitManifest } from '../../../types/unit';
import { FuelBankDisplay } from '../components/FuelTank';
import { F1CarGraphic } from '../components/F1CarTrack';
import { UNIT09_STAGES } from '../data/stages';

export interface StageProps {
  unit: UnitManifest;
  onBackToHub: () => void;
  onNextStage?: () => void;
}

interface Stage1Task {
  id: string;
  title: string;
  targetCells: number;
  requirePacked: boolean;
  compactPrompt: React.ReactNode;
  missionBody: React.ReactNode;
  successNote: React.ReactNode;
}

const DENOMINATOR = 4;

const TASKS: Stage1Task[] = [
  {
    id: 's1-q1',
    title: '排位賽輕量加油（認識真分數）',
    targetCells: 3,
    requirePacked: false,
    compactPrompt: (
      <span>
        請幫賽車倒入 <strong>3 格</strong>
        <Fraction numerator={1} denominator={4} size="sm" tone="light" />
        桶油，完成後按「確認油量」！
      </span>
    ),
    missionBody: (
      <>
        <p>排位賽車身越輕跑越快！</p>
        <p>
          這次只需要加 <strong>3 格</strong>
          <Fraction numerator={1} denominator={4} size="sm" />
          桶油，請幫賽車加好油吧！
        </p>
      </>
    ),
    successNote: (
      <span>
        太準了！油量還沒裝滿 1 整桶，這就叫做<strong>「真分數」</strong>
        <Fraction numerator={3} denominator={4} size="sm" tone="emerald" />！
      </span>
    ),
  },
  {
    id: 's1-q2',
    title: '暖胎練習滿桶測試（認識等於 1 的假分數）',
    targetCells: 4,
    requirePacked: true,
    compactPrompt: (
      <span>
        倒入 <strong>4 格</strong>
        <Fraction numerator={1} denominator={4} size="sm" tone="light" />
        桶油，再按「整桶封箱打包」看看變成幾桶！
      </span>
    ),
    missionBody: (
      <>
        <p>
          這段暖胎練習需要 <strong>4 格</strong>
          <Fraction numerator={1} denominator={4} size="sm" />
          桶油。
        </p>
        <p>倒滿 4 格後，按下「整桶封箱打包」，看看剛好裝滿幾桶？</p>
      </>
    ),
    successNote: (
      <span>
        沒錯！4 格剛好封成 1 整桶，
        <Fraction numerator={4} denominator={4} size="sm" tone="emerald" />
        <strong>＝ 1</strong>，滿 1 整桶也屬於<strong>「假分數」</strong>喔！
      </span>
    ),
  },
  {
    id: 's1-q3',
    title: '長距離耐久賽（假分數變帶分數）',
    targetCells: 7,
    requirePacked: true,
    compactPrompt: (
      <span>
        倒入 <strong>7 格</strong>
        <Fraction numerator={1} denominator={4} size="sm" tone="light" />
        桶油，再按「整桶封箱打包」觀察變化！
      </span>
    ),
    missionBody: (
      <>
        <p>
          長距離測試總共需要 <strong>7 格</strong>
          <Fraction numerator={1} denominator={4} size="sm" />
          桶油！
        </p>
        <p>倒完 7 格後按「整桶封箱打包」，看看會變成幾整桶又幾格？</p>
      </>
    ),
    successNote: (
      <span>
        喀嚓封箱成功！7 格散油就是
        <Fraction numerator={7} denominator={4} size="sm" tone="emerald" />
        ，打包後變成<strong>「帶分數」</strong>
        <Fraction whole={1} numerator={3} denominator={4} size="sm" tone="emerald" />！
      </span>
    ),
  },
];

export const Stage1TankFiller: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
}) => {
  const stageMeta = UNIT09_STAGES[0];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  const [wholeBarrels, setWholeBarrels] = useState(0);
  const [scatterCells, setScatterCells] = useState(0);
  const [stepSolved, setStepSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = TASKS[stepIdx];
  const totalCells = wholeBarrels * DENOMINATOR + scatterCells;

  const resetForStep = (nextIdx: number) => {
    setStepIdx(nextIdx);
    setWholeBarrels(0);
    setScatterCells(0);
    setStepSolved(false);
    setFeedback(null);
    setShowMission(true);
  };

  const handlePour = () => {
    if (stepSolved || totalCells >= 10) return;
    setScatterCells((c) => c + 1);
    setFeedback(null);
  };

  const handleDraw = () => {
    if (stepSolved || totalCells <= 0) return;
    if (scatterCells > 0) {
      setScatterCells((c) => c - 1);
    } else if (wholeBarrels > 0) {
      setWholeBarrels((w) => w - 1);
      setScatterCells(DENOMINATOR - 1);
    }
    setFeedback(null);
  };

  const handlePack = () => {
    if (stepSolved || scatterCells < DENOMINATOR) return;
    const addWhole = Math.floor(scatterCells / DENOMINATOR);
    const rem = scatterCells % DENOMINATOR;
    setWholeBarrels((w) => w + addWhole);
    setScatterCells(rem);
    setFeedback({
      tone: 'info',
      text: (
        <span>
          喀嚓！已把滿 {DENOMINATOR} 格的油封箱成金屬整桶，油量總數沒有改變喔！
        </span>
      ),
    });
  };

  const handleCheck = () => {
    if (totalCells !== currentTask.targetCells) {
      const diff = currentTask.targetCells - totalCells;
      markMistake(unit.id, stageMeta.id, diff > 0 ? 'underfill' : 'overfill');
      setFeedback({
        tone: 'hint',
        text:
          diff > 0 ? (
            <span>
              車隊工程師微笑提示：目前油表只有 <strong>{totalCells} 格</strong>，還差{' '}
              <strong>{diff} 格</strong>，再微調一下喔！
            </span>
          ) : (
            <span>
              車隊工程師微笑提示：目前油表有 <strong>{totalCells} 格</strong>，多出{' '}
              <strong>{Math.abs(diff)} 格</strong>囉，再微調一下喔！
            </span>
          ),
      });
      return;
    }

    if (currentTask.requirePacked && wholeBarrels === 0) {
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            格數已經倒對囉！現在請按一下底部的<strong>「整桶封箱打包」</strong>看看會變成幾桶！
          </span>
        ),
      });
      return;
    }

    setStepSolved(true);
    setFeedback({
      tone: 'success',
      text: currentTask.successNote,
    });
  };

  const handleAdvance = () => {
    if (stepIdx < TASKS.length - 1) {
      resetForStep(stepIdx + 1);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  // 即時分數狀態牌內容
  const renderLiveTag = () => {
    if (totalCells === 0) {
      return (
        <div className="text-slate-500 font-bold text-lg">
          油槽目前是空的，點擊下方「＋倒入 1 格」開始加油！
        </div>
      );
    }

    if (totalCells < DENOMINATOR) {
      return (
        <div
          data-testid="live-fraction-badge"
          className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl px-5 py-3 flex items-center gap-3"
        >
          <span className="bg-emerald-600 text-white text-sm font-black px-3 py-1 rounded-full">
            未滿 1 桶：真分數
          </span>
          <Fraction numerator={totalCells} denominator={DENOMINATOR} size="lg" tone="emerald" />
          <span className="text-base font-extrabold text-emerald-950">桶</span>
        </div>
      );
    }

    if (totalCells === DENOMINATOR) {
      return (
        <div
          data-testid="live-fraction-badge"
          className="bg-amber-50 border-2 border-amber-400 rounded-2xl px-5 py-3 flex items-center gap-3 flex-wrap justify-center"
        >
          <span className="bg-amber-600 text-white text-sm font-black px-3 py-1 rounded-full">
            剛好滿 1 桶：假分數
          </span>
          <Fraction numerator={4} denominator={4} size="lg" tone="amber" />
          {wholeBarrels === 1 && (
            <>
              <span className="text-2xl font-black text-slate-800">＝</span>
              <span className="text-3xl font-black tabular-nums-mono text-amber-900">1</span>
              <span className="text-base font-extrabold text-amber-950">整桶</span>
            </>
          )}
        </div>
      );
    }

    return (
      <div
        data-testid="live-fraction-badge"
        className="bg-sky-50 border-2 border-sky-400 rounded-2xl px-5 py-3 flex items-center gap-3 flex-wrap justify-center"
      >
        <span className="bg-sky-700 text-white text-sm font-black px-3 py-1 rounded-full">
          {wholeBarrels > 0 ? '假分數 ＝ 帶分數' : '滿 1 桶以上：假分數'}
        </span>
        <Fraction numerator={totalCells} denominator={DENOMINATOR} size="lg" tone="blue" />
        {wholeBarrels > 0 && (
          <>
            <span className="text-2xl font-black text-slate-800">＝</span>
            <Fraction
              whole={wholeBarrels}
              numerator={scatterCells}
              denominator={DENOMINATOR}
              size="lg"
              tone="crimson"
            />
          </>
        )}
        <span className="text-base font-extrabold text-slate-800">桶</span>
      </div>
    );
  };

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={TASKS.length}
      compactPrompt={currentTask.compactPrompt}
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 1｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={TASKS.length}
            title={currentTask.title}
            onStart={() => setShowMission(false)}
          >
            {currentTask.missionBody}
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 1：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            onBackToHub={onBackToHub}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        <>
          <div className="flex items-center gap-3 flex-wrap">
            <button
              id="btn-pour-cell"
              type="button"
              disabled={stepSolved || totalCells >= 10}
              onClick={handlePour}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-black text-base shadow-[0_4px_0_#b45309] flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-5 h-5 stroke-[3]" />
              <span>
                倒入 1 格（
                <Fraction numerator={1} denominator={4} size="sm" />
                桶）
              </span>
            </button>

            <button
              id="btn-draw-cell"
              type="button"
              disabled={stepSolved || totalCells <= 0}
              onClick={handleDraw}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-40 text-slate-900 font-extrabold text-base border-2 border-slate-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Minus className="w-5 h-5 stroke-[3]" />
              <span>抽回 1 格</span>
            </button>

            <button
              id="btn-pack-barrel"
              type="button"
              disabled={stepSolved || scatterCells < DENOMINATOR}
              onClick={handlePack}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:opacity-35 text-white font-black text-base shadow-[0_4px_0_#1e3a8a] flex items-center gap-2 cursor-pointer"
            >
              <Package className="w-5 h-5" />
              <span>整桶封箱打包</span>
            </button>
          </div>

          {!stepSolved ? (
            <button
              id="btn-submit-stage1"
              type="button"
              onClick={handleCheck}
              className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>確認油量</span>
            </button>
          ) : (
            <button
              id="btn-next-step-stage1"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-2 cursor-pointer animate-pack-pop"
            >
              <span>{stepIdx < TASKS.length - 1 ? '下一項任務' : '領取過關祕訣'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </>
      }
    >
      <div className="w-full bg-white rounded-3xl border-2 border-slate-300 p-6 shadow-xs flex flex-col lg:flex-row items-center justify-around gap-6">
        {/* 左側賽車與即時分數種類儀表 */}
        <div className="flex flex-col items-center gap-3 max-w-md text-center">
          <div className="bg-slate-100 rounded-2xl px-6 py-3 border border-slate-200 flex flex-col items-center">
            <F1CarGraphic bodyColor="#dc2626" numberLabel="01" className="w-44 h-16" />
            <span className="text-xs font-extrabold text-slate-600 mt-1">
              油箱規格：每 1 整桶平分成 <strong>4 格</strong>（每格
              <Fraction numerator={1} denominator={4} size="sm" />
              桶）
            </span>
          </div>

          {renderLiveTag()}
        </div>

        {/* 右側透明刻度油槽與封箱整桶區 */}
        <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 px-8 py-5 flex flex-col items-center gap-2">
          <div className="text-xs font-extrabold text-slate-500 tracking-wide">
            維修站透明刻度油槽（共已倒入 {totalCells} 格）
          </div>
          <FuelBankDisplay
            wholeBarrels={wholeBarrels}
            scatterCells={scatterCells}
            denominator={DENOMINATOR}
            color="amber"
            alwaysShowOneScatterTank={wholeBarrels === 0 || scatterCells > 0}
          />
        </div>
      </div>
    </StageLayout>
  );
};
