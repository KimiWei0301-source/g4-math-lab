import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { Fraction } from '../../../components/Fraction';
import { FractionStepper } from '../../../components/FractionStepper';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { ComparisonResult, FractionValue } from '../../../types/fraction';
import {
  compareSameDenominator,
  isExactNotationMatch,
  toTotalCells,
} from '../../../utils/fractionMath';
import { F1CarGraphic } from '../components/F1CarTrack';
import {
  InteractiveFuelWorkbench,
  type InteractiveBarrelState,
} from '../components/FuelTank';
import { UNIT09_STAGES } from '../data/stages';
import type { StageProps } from './Stage1TankFiller';

interface CompareTask {
  kind: 'compare';
  id: string;
  title: string;
  barrelCount: number;
  redInitial: FractionValue;
  blueInitial: FractionValue;
  compactPrompt: React.ReactNode;
  missionBody: React.ReactNode;
}

interface ConvertTask {
  kind: 'convert_to_improper';
  id: string;
  title: string;
  barrelCount: number;
  sourceMixed: FractionValue;
  expectedImproper: FractionValue;
  compactPrompt: React.ReactNode;
  missionBody: React.ReactNode;
}

type Stage2Task = CompareTask | ConvertTask;

const TASKS: Stage2Task[] = [
  {
    kind: 'compare',
    id: 's2-q1',
    title: '排位賽油量對決（回合 1）',
    barrelCount: 3,
    redInitial: { whole: 0, numerator: 9, denominator: 4 },
    blueInitial: { whole: 2, numerator: 3, denominator: 4 },
    compactPrompt: (
      <span>
        閃電紅隊 <Fraction numerator={9} denominator={4} size="sm" tone="light" /> 桶 vs 極速藍隊{' '}
        <Fraction whole={2} numerator={3} denominator={4} size="sm" tone="light" /> 桶，哪一隊油比較多？
      </span>
    ),
    missionBody: (
      <>
        <p>
          閃電紅隊有
          <Fraction numerator={9} denominator={4} size="sm" tone="crimson" />
          桶油，極速藍隊有
          <Fraction whole={2} numerator={3} denominator={4} size="sm" tone="blue" />
          桶油。
        </p>
        <p>觀察兩隊的油桶並自己數數看，選出哪一隊的油比較多（或一樣多）！</p>
      </>
    ),
  },
  {
    kind: 'compare',
    id: 's2-q2',
    title: '排位賽油量對決（回合 2）',
    barrelCount: 3,
    redInitial: { whole: 0, numerator: 11, denominator: 5 },
    blueInitial: { whole: 2, numerator: 1, denominator: 5 },
    compactPrompt: (
      <span>
        閃電紅隊 <Fraction numerator={11} denominator={5} size="sm" tone="light" /> 桶 vs 極速藍隊{' '}
        <Fraction whole={2} numerator={1} denominator={5} size="sm" tone="light" /> 桶，哪一隊油比較多？
      </span>
    ),
    missionBody: (
      <>
        <p>
          這回合紅隊有
          <Fraction numerator={11} denominator={5} size="sm" tone="crimson" />
          桶油，藍隊有
          <Fraction whole={2} numerator={1} denominator={5} size="sm" tone="blue" />
          桶油。
        </p>
        <p>自己比較看看，是紅隊多、藍隊多，還是兩隊一樣多？</p>
      </>
    ),
  },
  {
    kind: 'compare',
    id: 's2-q3',
    title: '排位賽油量對決（回合 3）',
    barrelCount: 4,
    redInitial: { whole: 3, numerator: 1, denominator: 6 },
    blueInitial: { whole: 0, numerator: 17, denominator: 6 },
    compactPrompt: (
      <span>
        閃電紅隊 <Fraction whole={3} numerator={1} denominator={6} size="sm" tone="light" /> 桶 vs 極速藍隊{' '}
        <Fraction numerator={17} denominator={6} size="sm" tone="light" /> 桶，哪一隊油比較多？
      </span>
    ),
    missionBody: (
      <>
        <p>
          最終排位對決！紅隊有
          <Fraction whole={3} numerator={1} denominator={6} size="sm" tone="crimson" />
          桶油，藍隊有
          <Fraction numerator={17} denominator={6} size="sm" tone="blue" />
          桶油。
        </p>
        <p>自己算算看、比比看，選出油量比較多的車隊！</p>
      </>
    ),
  },
  {
    kind: 'convert_to_improper',
    id: 's2-q4',
    title: '賽車電腦登錄（帶分數換假分數）',
    barrelCount: 3,
    sourceMixed: { whole: 2, numerator: 3, denominator: 8 },
    expectedImproper: { whole: 0, numerator: 19, denominator: 8 },
    compactPrompt: (
      <span>
        賽車電腦需要把 <Fraction whole={2} numerator={3} denominator={8} size="sm" tone="light" /> 桶換成「假分數」，請算出答案並送出！
      </span>
    ),
    missionBody: (
      <>
        <p>
          賽車電腦需要統一輸入「假分數」！場上有
          <Fraction whole={2} numerator={3} denominator={8} size="sm" />
          桶油。
        </p>
        <p>請自己數清楚總共有幾格，並在下方調出對應的假分數送出！</p>
      </>
    ),
  },
];

function buildBarrelsFromFraction(
  value: FractionValue,
  barrelCount: number,
  prefix: string
): InteractiveBarrelState[] {
  const den = value.denominator;
  const list: InteractiveBarrelState[] = [];

  if (value.whole > 0) {
    for (let i = 0; i < barrelCount; i++) {
      if (i < value.whole) {
        list.push({ id: `${prefix}-${i}`, filledCells: den, sealed: true });
      } else if (i === value.whole) {
        list.push({ id: `${prefix}-${i}`, filledCells: value.numerator, sealed: false });
      } else {
        list.push({ id: `${prefix}-${i}`, filledCells: 0, sealed: false });
      }
    }
    return list;
  }

  // 純假分數：全部以未封箱散格槽呈現，讓孩子自行數格或主動點擊封箱
  let remaining = value.numerator;
  for (let i = 0; i < barrelCount; i++) {
    const fill = Math.min(den, remaining);
    remaining = Math.max(0, remaining - fill);
    list.push({ id: `${prefix}-${i}`, filledCells: fill, sealed: false });
  }
  return list;
}

export const Stage2Qualifying: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
}) => {
  const stageMeta = UNIT09_STAGES[1];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [redBarrels, setRedBarrels] = useState<InteractiveBarrelState[]>(() => {
    const first = TASKS[0] as CompareTask;
    return buildBarrelsFromFraction(first.redInitial, first.barrelCount, 's2-q1-r');
  });
  const [blueBarrels, setBlueBarrels] = useState<InteractiveBarrelState[]>(() => {
    const first = TASKS[0] as CompareTask;
    return buildBarrelsFromFraction(first.blueInitial, first.barrelCount, 's2-q1-b');
  });
  const [convertBarrels, setConvertBarrels] = useState<InteractiveBarrelState[]>([]);

  const [convertInput, setConvertInput] = useState<FractionValue>({
    whole: 0,
    numerator: 0,
    denominator: 8,
  });

  // 預設 null：不預先給解題提示，答錯才依錯誤原因提示
  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = TASKS[stepIdx];

  const resetBarrelsForTask = (t: Stage2Task) => {
    if (t.kind === 'compare') {
      setRedBarrels(buildBarrelsFromFraction(t.redInitial, t.barrelCount, `${t.id}-r`));
      setBlueBarrels(buildBarrelsFromFraction(t.blueInitial, t.barrelCount, `${t.id}-b`));
    } else {
      setConvertBarrels(buildBarrelsFromFraction(t.sourceMixed, t.barrelCount, `${t.id}-c`));
    }
  };

  const initStep = (idx: number) => {
    const t = TASKS[idx];
    setStepIdx(idx);
    setStepSolved(false);
    setFeedback(null);
    resetBarrelsForTask(t);
    if (t.kind === 'convert_to_improper') {
      setConvertInput({
        whole: 0,
        numerator: 0,
        denominator: t.sourceMixed.denominator,
      });
    }
    setShowMission(true);
  };

  const makeBarrelHandlers = (
    setter: React.Dispatch<React.SetStateAction<InteractiveBarrelState[]>>,
    den: number
  ) => ({
    onCellAction: (barrelIdx: number, action: 'fill' | 'drain') => {
      if (stepSolved) return;
      setter((prev) =>
        prev.map((b, idx) => {
          if (idx !== barrelIdx || b.sealed) return b;
          const nextCells =
            action === 'fill'
              ? Math.min(den, b.filledCells + 1)
              : Math.max(0, b.filledCells - 1);
          return { ...b, filledCells: nextCells };
        })
      );
    },
    onOpenBarrel: (barrelIdx: number) => {
      if (stepSolved) return;
      setter((prev) =>
        prev.map((b, idx) => (idx === barrelIdx ? { ...b, sealed: false, filledCells: den } : b))
      );
    },
    onSealBarrel: (barrelIdx: number) => {
      if (stepSolved) return;
      setter((prev) =>
        prev.map((b, idx) =>
          idx === barrelIdx && b.filledCells === den ? { ...b, sealed: true } : b
        )
      );
    },
  });

  const handleChooseComparison = (choice: ComparisonResult) => {
    if (currentTask.kind !== 'compare' || stepSolved) return;
    const expected = compareSameDenominator(currentTask.redInitial, currentTask.blueInitial);
    const redTotal = toTotalCells(currentTask.redInitial);
    const blueTotal = toTotalCells(currentTask.blueInitial);
    const den = currentTask.redInitial.denominator;

    if (choice === expected) {
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            判斷完全正確！換算成同一種散格數來看：紅隊共 <strong>{redTotal} 格</strong>（
            <Fraction numerator={redTotal} denominator={den} size="sm" tone="crimson" />
            ），藍隊共 <strong>{blueTotal} 格</strong>（
            <Fraction numerator={blueTotal} denominator={den} size="sm" tone="blue" />
            ）！
          </span>
        ),
      });
    } else {
      markMistake(unit.id, stageMeta.id, 'compare_mismatch');
      // 答錯不直接報出答案數字，溫和引導孩子主動點整桶開蓋或封箱來自己數清楚
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            再仔細比一次喔！可以試著點開<strong>「1 整桶」</strong>數數看裡面有幾格，或把滿油的桶子按「封箱整桶」，讓兩隊變成一樣的記法再比較！
          </span>
        ),
      });
    }
  };

  const handleCheckConvert = () => {
    if (currentTask.kind !== 'convert_to_improper' || stepSolved) return;
    const den = currentTask.sourceMixed.denominator;

    if (isExactNotationMatch(convertInput, currentTask.expectedImproper)) {
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            太棒了！2 個 8 格整桶加上 3 格散油，合起來就是{' '}
            <Fraction numerator={19} denominator={8} size="sm" tone="emerald" /> 桶！
          </span>
        ),
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, 'convert_formula_mixup');
    if (convertInput.denominator !== den) {
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            看看油桶 1 整桶平分成幾格喔！換成假分數時，油桶規格沒變，分母應該維持 {den}！
          </span>
        ),
      });
    } else {
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            還差一點點喔！可以點點看旁邊的<strong>「1 整桶」開蓋</strong>，自己一格一格數清楚全部共有幾格，再填入分子！
          </span>
        ),
      });
    }
  };

  const handleAdvance = () => {
    if (stepIdx < TASKS.length - 1) {
      initStep(stepIdx + 1);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const renderTeamCard = (
    teamName: string,
    color: 'crimson' | 'blue',
    givenFraction: FractionValue,
    barrels: InteractiveBarrelState[],
    setter: React.Dispatch<React.SetStateAction<InteractiveBarrelState[]>>,
    idPrefix: string
  ) => {
    const den = givenFraction.denominator;
    const handlers = makeBarrelHandlers(setter, den);

    return (
      <div
        className={`flex-1 rounded-3xl border-2 px-3 py-3 flex flex-col items-center justify-between gap-2 ${
          color === 'crimson'
            ? 'bg-red-50/50 border-red-200'
            : 'bg-blue-50/50 border-blue-200'
        }`}
      >
        <div className="w-full flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <F1CarGraphic
              bodyColor={color === 'crimson' ? '#dc2626' : '#2563eb'}
              numberLabel={color === 'crimson' ? '07' : '16'}
              className="w-18 h-8"
            />
            <span className="text-lg font-black text-slate-900">{teamName}</span>
          </div>

          <div className="bg-white rounded-xl border border-slate-300 px-3 py-1 flex items-center gap-1">
            <Fraction
              whole={givenFraction.whole}
              numerator={givenFraction.numerator}
              denominator={den}
              size="md"
              tone={color}
            />
            <span className="text-sm font-extrabold text-slate-700">桶</span>
          </div>
        </div>

        <InteractiveFuelWorkbench
          idPrefix={idPrefix}
          barrels={barrels}
          denominator={den}
          color={color}
          compact={true}
          disabled={stepSolved}
          {...handlers}
        />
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
            stageLabel={`關卡 2｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={TASKS.length}
            title={currentTask.title}
            onStart={() => setShowMission(false)}
          >
            {currentTask.missionBody}
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 2：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            onBackToHub={onBackToHub}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        currentTask.kind === 'compare' ? (
          <>
            <button
              id="btn-s2-reset-tank"
              type="button"
              disabled={stepSolved}
              onClick={() => {
                resetBarrelsForTask(currentTask);
                setFeedback(null);
              }}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>還原油量</span>
            </button>

            <div className="flex items-center gap-3 flex-wrap justify-center">
              {!stepSolved ? (
                <>
                  <button
                    id="btn-compare-gt"
                    type="button"
                    onClick={() => handleChooseComparison('gt')}
                    className="pit-btn px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] cursor-pointer whitespace-nowrap"
                  >
                    閃電紅隊比較多
                  </button>
                  <button
                    id="btn-compare-eq"
                    type="button"
                    onClick={() => handleChooseComparison('eq')}
                    className="pit-btn px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-base lg:text-lg shadow-[0_4px_0_#b45309] cursor-pointer whitespace-nowrap"
                  >
                    兩隊一樣多
                  </button>
                  <button
                    id="btn-compare-lt"
                    type="button"
                    onClick={() => handleChooseComparison('lt')}
                    className="pit-btn px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#1e3a8a] cursor-pointer whitespace-nowrap"
                  >
                    極速藍隊比較多
                  </button>
                </>
              ) : (
                <button
                  id="btn-next-step-stage2"
                  type="button"
                  onClick={handleAdvance}
                  className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer animate-pack-pop"
                >
                  <span>下一項挑戰</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <button
              id="btn-s2-reset-tank"
              type="button"
              disabled={stepSolved}
              onClick={() => {
                resetBarrelsForTask(currentTask);
                setFeedback(null);
              }}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重設油桶</span>
            </button>

            <div className="flex items-center gap-3">
              <span className="text-base font-black text-slate-800 whitespace-nowrap">
                <Fraction whole={2} numerator={3} denominator={8} size="md" />
                桶 ＝
              </span>
              <FractionStepper
                idPrefix="s2-convert"
                value={convertInput}
                onChange={setConvertInput}
                showWhole={false}
                maxNumerator={30}
              />

              {!stepSolved ? (
                <button
                  id="btn-submit-stage2-convert"
                  type="button"
                  onClick={handleCheckConvert}
                  className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>確認答案</span>
                </button>
              ) : (
                <button
                  id="btn-finish-stage2"
                  type="button"
                  onClick={handleAdvance}
                  className="pit-btn px-7 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-1.5 cursor-pointer animate-pack-pop whitespace-nowrap"
                >
                  <span>領取過關祕訣</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </>
        )
      }
    >
      {currentTask.kind === 'compare' ? (
        <div className="w-full flex flex-col md:flex-row items-stretch justify-center gap-3">
          {renderTeamCard(
            '閃電紅隊',
            'crimson',
            currentTask.redInitial,
            redBarrels,
            setRedBarrels,
            's2-red'
          )}
          {renderTeamCard(
            '極速藍隊',
            'blue',
            currentTask.blueInitial,
            blueBarrels,
            setBlueBarrels,
            's2-blue'
          )}
        </div>
      ) : (
        <div className="w-full bg-white rounded-3xl border-2 border-slate-300 px-6 py-5 flex flex-col lg:flex-row items-center justify-around gap-6">
          <div className="space-y-3 text-center max-w-xs">
            <div className="bg-slate-900 text-white rounded-2xl px-6 py-4 inline-flex items-center gap-2 text-xl font-black">
              <Fraction whole={2} numerator={3} denominator={8} size="xl" tone="light" />
              <span className="text-amber-300 text-2xl">＝ ？</span>
            </div>
            <p className="text-sm text-slate-600 font-bold leading-relaxed">
              點<strong>空格</strong>可加 1 格油，點<strong>有油的格子</strong>可抽掉 1 格油。
            </p>
          </div>

          <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 px-5 py-4">
            <InteractiveFuelWorkbench
              idPrefix="s2-conv"
              barrels={convertBarrels}
              denominator={currentTask.sourceMixed.denominator}
              color="amber"
              orientation="horizontal"
              disabled={stepSolved}
              {...makeBarrelHandlers(setConvertBarrels, currentTask.sourceMixed.denominator)}
            />
          </div>
        </div>
      )}
    </StageLayout>
  );
};
