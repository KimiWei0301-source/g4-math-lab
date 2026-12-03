import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Lock, RefreshCw } from 'lucide-react';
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
import { FuelBankDisplay } from '../components/FuelTank';
import { UNIT09_STAGES } from '../data/stages';
import type { StageProps } from './Stage1TankFiller';

interface CompareTask {
  kind: 'compare';
  id: string;
  title: string;
  exploreAllowed: boolean;
  redInitial: FractionValue;
  blueInitial: FractionValue;
  compactPrompt: React.ReactNode;
  missionBody: React.ReactNode;
}

interface ConvertTask {
  kind: 'convert_to_improper';
  id: string;
  title: string;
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
    title: '排位賽油量對決（自由拆包探索 1）',
    exploreAllowed: true,
    redInitial: { whole: 0, numerator: 9, denominator: 4 },
    blueInitial: { whole: 2, numerator: 3, denominator: 4 },
    compactPrompt: (
      <span>
        可按「拆開整桶 ⇄ 打包散格」對齊兩車油量，選出誰的油比較多！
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
        <p>點點看「拆開整桶／打包散格」換成同一種記法，比比看誰的油比較多？</p>
      </>
    ),
  },
  {
    kind: 'compare',
    id: 's2-q2',
    title: '排位賽油量對決（自由拆包探索 2）',
    exploreAllowed: true,
    redInitial: { whole: 0, numerator: 11, denominator: 5 },
    blueInitial: { whole: 2, numerator: 1, denominator: 5 },
    compactPrompt: (
      <span>
        紅隊
        <Fraction numerator={11} denominator={5} size="sm" tone="light" />
        桶 vs 藍隊
        <Fraction whole={2} numerator={1} denominator={5} size="sm" tone="light" />
        桶，誰的油比較多？
      </span>
    ),
    missionBody: (
      <>
        <p>
          這次每 1 整桶分成 <strong>5 格</strong>！紅隊有
          <Fraction numerator={11} denominator={5} size="sm" tone="crimson" />
          桶，藍隊有
          <Fraction whole={2} numerator={1} denominator={5} size="sm" tone="blue" />
          桶。
        </p>
        <p>動手切換打包或拆散，看看哪一隊油比較多，還是一樣多？</p>
      </>
    ),
  },
  {
    kind: 'compare',
    id: 's2-q3',
    title: '車隊總監心算挑戰（比大小預測）',
    exploreAllowed: false,
    redInitial: { whole: 3, numerator: 1, denominator: 6 },
    blueInitial: { whole: 0, numerator: 17, denominator: 6 },
    compactPrompt: (
      <span>
        心算挑戰：先想想 1 整桶有 6 格！紅隊
        <Fraction whole={3} numerator={1} denominator={6} size="sm" tone="light" />
        桶 vs 藍隊
        <Fraction numerator={17} denominator={6} size="sm" tone="light" />
        桶？
      </span>
    ),
    missionBody: (
      <>
        <p>
          總監心算挑戰！這次先鎖住拆包鈕，紅隊有
          <Fraction whole={3} numerator={1} denominator={6} size="sm" tone="crimson" />
          桶，藍隊有
          <Fraction numerator={17} denominator={6} size="sm" tone="blue" />
          桶。
        </p>
        <p>在腦中想想「1 整桶有 6 格」，直接預測誰的油比較多！</p>
      </>
    ),
  },
  {
    kind: 'convert_to_improper',
    id: 's2-q4',
    title: '車隊總監心算挑戰（帶分數換假分數）',
    sourceMixed: { whole: 2, numerator: 3, denominator: 8 },
    expectedImproper: { whole: 0, numerator: 19, denominator: 8 },
    compactPrompt: (
      <span>
        看著 2 個「8 格整桶」和 3 格散油，把
        <Fraction whole={2} numerator={3} denominator={8} size="sm" tone="light" />
        換成假分數！
      </span>
    ),
    missionBody: (
      <>
        <p>
          賽車電腦需要統一輸入「假分數」！場上有
          <Fraction whole={2} numerator={3} denominator={8} size="sm" />
          桶油（每整桶有 8 格）。
        </p>
        <p>算算看全部合起來是幾格，在下方調出對應的假分數吧！</p>
      </>
    ),
  },
];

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

  // 兩隊目前顯示模式：true = 封箱整桶+散格，false = 全部拆散成散格
  const [redPacked, setRedPacked] = useState(false);
  const [bluePacked, setBluePacked] = useState(true);
  const [convertUnpackedReveal, setConvertUnpackedReveal] = useState(false);
  const [convertInput, setConvertInput] = useState<FractionValue>({
    whole: 0,
    numerator: 8,
    denominator: 8,
  });

  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = TASKS[stepIdx];

  const initStep = (idx: number) => {
    const t = TASKS[idx];
    setStepIdx(idx);
    setStepSolved(false);
    setFeedback(null);
    setConvertUnpackedReveal(false);
    if (t.kind === 'compare') {
      setRedPacked(t.redInitial.whole > 0);
      setBluePacked(t.blueInitial.whole > 0);
    } else {
      setConvertInput({
        whole: 0,
        numerator: 0,
        denominator: t.sourceMixed.denominator,
      });
    }
    setShowMission(true);
  };

  const handleChooseComparison = (choice: ComparisonResult) => {
    if (currentTask.kind !== 'compare' || stepSolved) return;
    const expected = compareSameDenominator(currentTask.redInitial, currentTask.blueInitial);
    const redTotal = toTotalCells(currentTask.redInitial);
    const blueTotal = toTotalCells(currentTask.blueInitial);
    const den = currentTask.redInitial.denominator;

    // 無論對錯，在心算題或答錯時都自動播放「全部拆成散格對齊」驗證視覺！
    setRedPacked(false);
    setBluePacked(false);

    if (choice === expected) {
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            判斷完全正確！全部拆成散格對齊：紅隊共 <strong>{redTotal} 格</strong>（
            <Fraction numerator={redTotal} denominator={den} size="sm" tone="crimson" />
            ），藍隊共 <strong>{blueTotal} 格</strong>（
            <Fraction numerator={blueTotal} denominator={den} size="sm" tone="blue" />
            ）！
          </span>
        ),
      });
    } else {
      markMistake(unit.id, stageMeta.id, 'compare_mismatch');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            幫你把兩台車的整桶都拆開對齊囉！仔細看格數：紅隊有 <strong>{redTotal} 格</strong>，藍隊有{' '}
            <strong>{blueTotal} 格</strong>，再點選一次正確答案吧！
          </span>
        ),
      });
    }
  };

  const handleCheckConvert = () => {
    if (currentTask.kind !== 'convert_to_improper' || stepSolved) return;
    if (isExactNotationMatch(convertInput, currentTask.expectedImproper)) {
      setConvertUnpackedReveal(true);
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            太棒了！2 個 8 格整桶是 16 格，加上 3 格就是{' '}
            <Fraction numerator={19} denominator={8} size="sm" tone="emerald" /> 桶！
          </span>
        ),
      });
    } else {
      markMistake(unit.id, stageMeta.id, 'convert_formula_mixup');
      setConvertUnpackedReveal(true);
      setFeedback({
        tone: 'hint',
        text:
          convertInput.denominator !== 8 ? (
            <span>
              注意油桶規格喔！每 1 整桶都是分成 <strong>8 格</strong>，所以分母維持是 8！
            </span>
          ) : (
            <span>
              已幫你把 2 個整桶拆開數格囉：<strong>8 格 ＋ 8 格 ＋ 3 格</strong>，數數看分子總共是幾格？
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

  const renderCarPanel = (
    teamName: string,
    color: 'crimson' | 'blue',
    initialVal: FractionValue,
    isPacked: boolean,
    onTogglePack: () => void,
    exploreAllowed: boolean,
    toggleId: string
  ) => {
    const total = toTotalCells(initialVal);
    const den = initialVal.denominator;
    const displayWhole = isPacked ? Math.floor(total / den) : 0;
    const displayScatter = isPacked ? total % den : total;

    return (
      <div
        className={`flex-1 rounded-3xl border-2 p-4 flex flex-col items-center justify-between gap-2 ${
          color === 'crimson'
            ? 'bg-red-50/50 border-red-200'
            : 'bg-blue-50/50 border-blue-200'
        }`}
      >
        <div className="w-full flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <F1CarGraphic
              bodyColor={color === 'crimson' ? '#dc2626' : '#2563eb'}
              numberLabel={color === 'crimson' ? '07' : '16'}
              className="w-20 h-9"
            />
            <span className="text-lg font-black text-slate-900">{teamName}</span>
          </div>

          <div className="bg-white rounded-xl border border-slate-300 px-3 py-1 flex items-center gap-1">
            <Fraction
              whole={displayWhole}
              numerator={displayScatter}
              denominator={den}
              size="md"
              tone={color}
            />
            <span className="text-sm font-extrabold text-slate-700">桶</span>
          </div>
        </div>

        {/* 油桶視覺對齊區 */}
        <div className="py-1 flex items-end justify-center">
          <FuelBankDisplay
            wholeBarrels={displayWhole}
            scatterCells={displayScatter}
            denominator={den}
            color={color}
            compact={true}
            alwaysShowOneScatterTank={displayWhole === 0 || displayScatter > 0}
          />
        </div>

        {/* 探索切換鈕或心算鎖定標示 */}
        {exploreAllowed ? (
          <button
            id={toggleId}
            type="button"
            onClick={onTogglePack}
            className="touch-target px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-300 text-sm font-extrabold text-slate-800 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{isPacked ? '拆開整桶算總格數' : '滿桶打包成整桶'}</span>
          </button>
        ) : (
          <div className="h-12 px-3 rounded-xl bg-slate-200/70 text-slate-700 text-xs font-extrabold flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            <span>總監心算預測中（1 整桶 ＝ {den} 格）</span>
          </div>
        )}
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
            <div className="flex items-center gap-3 flex-wrap justify-center w-full">
              {!stepSolved ? (
                <>
                  <button
                    id="btn-compare-gt"
                    type="button"
                    onClick={() => handleChooseComparison('gt')}
                    className="pit-btn px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-lg shadow-[0_4px_0_#991b1b] cursor-pointer"
                  >
                    閃電紅隊比較多
                  </button>
                  <button
                    id="btn-compare-eq"
                    type="button"
                    onClick={() => handleChooseComparison('eq')}
                    className="pit-btn px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-lg shadow-[0_4px_0_#b45309] cursor-pointer"
                  >
                    兩隊油量一樣多
                  </button>
                  <button
                    id="btn-compare-lt"
                    type="button"
                    onClick={() => handleChooseComparison('lt')}
                    className="pit-btn px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-lg shadow-[0_4px_0_#1e3a8a] cursor-pointer"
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
            <div className="flex items-center gap-3">
              <span className="text-base font-black text-slate-800">
                <Fraction whole={2} numerator={3} denominator={8} size="md" />
                桶 ＝ 假分數：
              </span>
              <FractionStepper
                idPrefix="s2-convert"
                value={convertInput}
                onChange={setConvertInput}
                showWhole={false}
                maxNumerator={30}
              />
            </div>

            {!stepSolved ? (
              <button
                id="btn-submit-stage2-convert"
                type="button"
                onClick={handleCheckConvert}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>送出假分數</span>
              </button>
            ) : (
              <button
                id="btn-finish-stage2"
                type="button"
                onClick={handleAdvance}
                className="pit-btn px-7 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-2 cursor-pointer animate-pack-pop"
              >
                <span>領取過關祕訣</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </>
        )
      }
    >
      {currentTask.kind === 'compare' ? (
        <div className="w-full flex flex-col md:flex-row items-stretch justify-center gap-4">
          {renderCarPanel(
            '閃電紅隊',
            'crimson',
            currentTask.redInitial,
            redPacked,
            () => setRedPacked((p) => !p),
            currentTask.exploreAllowed,
            'btn-toggle-red-pack'
          )}
          {renderCarPanel(
            '極速藍隊',
            'blue',
            currentTask.blueInitial,
            bluePacked,
            () => setBluePacked((p) => !p),
            currentTask.exploreAllowed,
            'btn-toggle-blue-pack'
          )}
        </div>
      ) : (
        <div className="w-full bg-white rounded-3xl border-2 border-slate-300 p-6 flex flex-col lg:flex-row items-center justify-around gap-6">
          <div className="space-y-3 text-center max-w-sm">
            <div className="inline-block bg-amber-100 text-amber-950 text-sm font-black px-3.5 py-1 rounded-full">
              1 整桶 ＝ 8 格
            </div>
            <div className="text-2xl font-black text-slate-900 flex items-center justify-center gap-2">
              <span>原本記法：</span>
              <Fraction whole={2} numerator={3} denominator={8} size="xl" tone="amber" />
              <span>桶</span>
            </div>
            <p className="text-base text-slate-600 font-bold">
              想想看：2 個 8 格整桶合起來是幾格？再加上旁邊的 3 格散油總共是幾格？
            </p>
          </div>

          <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 px-8 py-4">
            <FuelBankDisplay
              wholeBarrels={convertUnpackedReveal ? 0 : 2}
              scatterCells={convertUnpackedReveal ? 19 : 3}
              denominator={8}
              color="amber"
              compact={true}
            />
          </div>
        </div>
      )}
    </StageLayout>
  );
};
