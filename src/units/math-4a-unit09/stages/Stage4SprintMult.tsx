import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { Fraction } from '../../../components/Fraction';
import { FractionStepper } from '../../../components/FractionStepper';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { FractionValue } from '../../../types/fraction';
import {
  isEquivalentSameDenominator,
  multiplyFractionByInt,
  toTotalCells,
} from '../../../utils/fractionMath';
import { F1CarTrack } from '../components/F1CarTrack';
import {
  FineSliceComparison,
  InteractiveFuelWorkbench,
  type InteractiveBarrelState,
} from '../components/FuelTank';
import { UNIT09_STAGES } from '../data/stages';
import type { StageProps } from './Stage1TankFiller';

interface AccumulateTask {
  kind: 'accumulate';
  id: string;
  title: string;
  perLap: FractionValue;
  totalLaps: number;
  barrelCount: number;
  compactPrompt: React.ReactNode;
  missionBody: React.ReactNode;
}

interface TrapChoiceTask {
  kind: 'trap_choice';
  id: string;
  title: string;
  perLap: FractionValue;
  totalLaps: number;
  barrelCount: number;
  options: { id: string; value: FractionValue; reasonKey?: string }[];
  compactPrompt: React.ReactNode;
  missionBody: React.ReactNode;
}

type Stage4Task = AccumulateTask | TrapChoiceTask;

const TASKS: Stage4Task[] = [
  {
    kind: 'accumulate',
    id: 's4-q1',
    title: '衝刺賽油量精算（真分數的整數倍）',
    perLap: { whole: 0, numerator: 3, denominator: 5 },
    totalLaps: 4,
    barrelCount: 3,
    compactPrompt: (
      <span>
        每跑 1 圈需要 <Fraction numerator={3} denominator={5} size="sm" tone="light" /> 桶油，衝刺賽共跑{' '}
        <strong>4 圈</strong>，請點油桶格子裝好油並填入總油量！
      </span>
    ),
    missionBody: (
      <>
        <p>
          這條賽道每跑 1 圈需要
          <Fraction numerator={3} denominator={5} size="sm" />
          桶油，衝刺賽共要跑 <strong>4 圈</strong>。
        </p>
        <p>請自己點油桶格子加進 4 圈的油量，再數清楚並填入總共需要幾桶油！</p>
      </>
    ),
  },
  {
    kind: 'accumulate',
    id: 's4-q2',
    title: '長距離耐久精算（帶分數的整數倍）',
    perLap: { whole: 1, numerator: 1, denominator: 4 },
    totalLaps: 3,
    barrelCount: 4,
    compactPrompt: (
      <span>
        每跑 1 圈需要 <Fraction whole={1} numerator={1} denominator={4} size="sm" tone="light" /> 桶油，共跑{' '}
        <strong>3 圈</strong>，請點油桶格子裝好油並填入總油量！
      </span>
    ),
    missionBody: (
      <>
        <p>
          長賽道每跑 1 圈需要
          <Fraction whole={1} numerator={1} denominator={4} size="sm" />
          桶油，總共要跑 <strong>3 圈</strong>。
        </p>
        <p>請自己點油桶格子加進 3 圈的油量，再數清楚並填入總共需要幾桶油！</p>
      </>
    ),
  },
  {
    kind: 'trap_choice',
    id: 's4-q3',
    title: '總決賽油單確認（分數的整數倍）',
    perLap: { whole: 0, numerator: 2, denominator: 7 },
    totalLaps: 3,
    barrelCount: 1,
    options: [
      {
        id: 'opt-trap-21',
        value: { whole: 0, numerator: 6, denominator: 21 },
        reasonKey: 'multiply_denominator',
      },
      {
        id: 'opt-correct-7',
        value: { whole: 0, numerator: 6, denominator: 7 },
      },
      {
        id: 'opt-trap-mixed',
        value: { whole: 3, numerator: 2, denominator: 7 },
        reasonKey: 'add_whole_mistake',
      },
    ],
    compactPrompt: (
      <span>
        決賽每圈需要 <Fraction numerator={2} denominator={7} size="sm" tone="light" /> 桶油，跑{' '}
        <strong>3 圈</strong>，請點油桶裝好油並選出正確油單出發！
      </span>
    ),
    missionBody: (
      <>
        <p>
          決賽每跑 1 圈需要
          <Fraction numerator={2} denominator={7} size="sm" />
          桶油，總共要跑 <strong>3 圈</strong>。
        </p>
        <p>請先自己點擊油桶格子加進 3 圈油量，再選出正確的總油單讓賽車出發！</p>
      </>
    ),
  },
];

function createEmptyBarrels(task: Stage4Task): InteractiveBarrelState[] {
  return Array.from({ length: task.barrelCount }).map((_, idx) => ({
    id: `${task.id}-b-${idx}`,
    filledCells: 0,
    sealed: false,
  }));
}

export const Stage4SprintMult: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
}) => {
  const stageMeta = UNIT09_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [barrels, setBarrels] = useState<InteractiveBarrelState[]>(() =>
    createEmptyBarrels(TASKS[0])
  );
  const [wiggleWorkbench, setWiggleWorkbench] = useState(false);
  const [trackStatus, setTrackStatus] = useState<'idle' | 'sputter_lap1' | 'finish'>('idle');

  // 僅當答錯「分母跟著乘」時才顯示切超細油桶對照圖
  const [fineSliceMistake, setFineSliceMistake] = useState<{
    baseNum: number;
    baseDen: number;
    wrongNum: number;
    wrongDen: number;
  } | null>(null);

  const [answerInput, setAnswerInput] = useState<FractionValue>({
    whole: 0,
    numerator: 0,
    denominator: TASKS[0].perLap.denominator,
  });

  const [selectedTrapId, setSelectedTrapId] = useState<string | null>(null);

  // 預設 null：不預先顯示「分母不變！」提示，答錯才依原因出現溫和引導
  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = TASKS[stepIdx];
  const den = currentTask.perLap.denominator;
  const expectedTotalCells = toTotalCells(currentTask.perLap) * currentTask.totalLaps;

  const initStep = (idx: number) => {
    const t = TASKS[idx];
    setStepIdx(idx);
    setStepSolved(false);
    setBarrels(createEmptyBarrels(t));
    setWiggleWorkbench(false);
    setTrackStatus('idle');
    setFineSliceMistake(null);
    setSelectedTrapId(null);
    setAnswerInput({
      whole: 0,
      numerator: 0,
      denominator: t.perLap.denominator,
    });
    setFeedback(null);
    setShowMission(true);
  };

  const triggerWiggle = () => {
    setWiggleWorkbench(false);
    window.setTimeout(() => setWiggleWorkbench(true), 10);
    window.setTimeout(() => setWiggleWorkbench(false), 520);
  };

  const handleResetBarrels = () => {
    if (stepSolved) return;
    setBarrels(createEmptyBarrels(currentTask));
    setFineSliceMistake(null);
    setTrackStatus('idle');
    setFeedback(null);
  };

  const handleCellAction = (barrelIdx: number, action: 'fill' | 'drain') => {
    if (stepSolved) return;
    setFineSliceMistake(null);
    setBarrels((prev) =>
      prev.map((b, idx) => {
        if (idx !== barrelIdx || b.sealed) return b;
        const nextCells =
          action === 'fill'
            ? Math.min(den, b.filledCells + 1)
            : Math.max(0, b.filledCells - 1);
        return { ...b, filledCells: nextCells };
      })
    );
  };

  const handleOpenBarrel = (barrelIdx: number) => {
    if (stepSolved) return;
    setBarrels((prev) =>
      prev.map((b, idx) => (idx === barrelIdx ? { ...b, sealed: false, filledCells: den } : b))
    );
  };

  const handleSealBarrel = (barrelIdx: number) => {
    if (stepSolved) return;
    setBarrels((prev) =>
      prev.map((b, idx) =>
        idx === barrelIdx && b.filledCells === den ? { ...b, sealed: true } : b
      )
    );
  };

  const handleCheckAccumulate = () => {
    if (currentTask.kind !== 'accumulate' || stepSolved) return;

    const currentTotalCells = barrels.reduce((sum, b) => sum + b.filledCells, 0);
    const tankMatches = currentTotalCells === expectedTotalCells;
    const { improper, mixed } = multiplyFractionByInt(currentTask.perLap, currentTask.totalLaps);
    const answerMatches = isEquivalentSameDenominator(answerInput, mixed);

    if (tankMatches && answerMatches) {
      setFineSliceMistake(null);
      setTrackStatus('finish');
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            精算完全正確！{currentTask.totalLaps} 圈共需{' '}
            <Fraction numerator={improper.numerator} denominator={den} size="sm" tone="emerald" />
            {mixed.whole > 0 && (
              <>
                {' '}＝{' '}
                <Fraction
                  whole={mixed.whole}
                  numerator={mixed.numerator}
                  denominator={den}
                  size="sm"
                  tone="emerald"
                />
              </>
            )}{' '}
            桶油！
          </span>
        ),
      });
      return;
    }

    // 1. 經典迷思：把分母也跟著乘上圈數（如 5×4=20 或 4×3=12）
    if (answerInput.denominator === den * currentTask.totalLaps) {
      markMistake(unit.id, stageMeta.id, 'multiply_denominator');
      setTrackStatus('sputter_lap1');
      const baseNum = currentTask.perLap.numerator > 0 ? currentTask.perLap.numerator : 1;
      setFineSliceMistake({
        baseNum,
        baseDen: den,
        wrongNum: Math.min(answerInput.denominator, baseNum * currentTask.totalLaps),
        wrongDen: answerInput.denominator,
      });
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            看賽道和油桶！分母代表 1 整桶分成幾格（這台車每桶 <strong>{den} 格</strong>），如果分母也跟著乘以 {currentTask.totalLaps}，桶子會被切得超細，油量只夠跑第 1 圈就沒油停下喔！
          </span>
        ),
      });
      return;
    }

    // 2. 其他分母填錯
    if (answerInput.denominator !== den) {
      markMistake(unit.id, stageMeta.id, 'wrong_denominator');
      setFineSliceMistake(null);
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            注意看看透明油桶 1 整桶平分成幾格喔！跑很多圈時，油桶規格（分母 {den}）是不會改變的！
          </span>
        ),
      });
      return;
    }

    // 3. 油桶上的油量還沒點對
    if (!tankMatches) {
      markMistake(unit.id, stageMeta.id, 'tank_mismatch');
      setFineSliceMistake(null);
      triggerWiggle();
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            油桶裡的油量還不太對喔！點<strong>空格</strong>加滿油（點多了可點有油的格子抽掉），把{' '}
            <strong>{currentTask.totalLaps} 圈</strong>的油量一格一格點出來再數清楚！
          </span>
        ),
      });
      return;
    }

    // 4. 油桶油量對了，但填入的數字還不太對
    markMistake(unit.id, stageMeta.id, 'accumulate_calc_error');
    setFineSliceMistake(null);
    setFeedback({
      tone: 'hint',
      text: (
        <span>
          油桶裡的油量已經調對囉！可以把滿油的桶子按「封箱整桶」，再自己數數看共有幾整桶又幾格（或總共幾格）！
        </span>
      ),
    });
  };

  const handleConfirmTrapChoice = () => {
    if (currentTask.kind !== 'trap_choice' || stepSolved) return;

    if (!selectedTrapId) {
      markMistake(unit.id, stageMeta.id, 'no_option_selected');
      setFeedback({
        tone: 'hint',
        text: <span>請先從下方選一張你算出的總油單，再按下「確認出發」喔！</span>,
      });
      return;
    }

    const opt = currentTask.options.find((o) => o.id === selectedTrapId);
    if (!opt) return;

    const expected = multiplyFractionByInt(currentTask.perLap, currentTask.totalLaps).improper;
    const currentTotalCells = barrels.reduce((sum, b) => sum + b.filledCells, 0);
    const tankMatches = currentTotalCells === expectedTotalCells;

    // 迷思陷阱：選了 6/21（不論油桶是否已調好，立刻演出切 21 格第 1 圈沒油停下動畫！）
    if (opt.value.denominator === 21) {
      markMistake(unit.id, stageMeta.id, 'multiply_denominator');
      setFineSliceMistake({
        baseNum: 2,
        baseDen: 7,
        wrongNum: 6,
        wrongDen: 21,
      });
      setTrackStatus('sputter_lap1');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            看對照動畫！把桶子切得超細變 <strong>21 小格</strong>只裝 <strong>6 小格</strong>，油量其實跟 1 圈的{' '}
            <Fraction numerator={2} denominator={7} size="sm" /> 一樣少，賽車跑完第 1 圈就沒油停下啦！桶子規格（分母 7）不能乘喔！
          </span>
        ),
      });
      return;
    }

    // 迷思錯項：選了 3 又 2/7
    if (!isEquivalentSameDenominator(opt.value, expected)) {
      markMistake(unit.id, stageMeta.id, opt.reasonKey ?? 'trap_wrong_choice');
      setFineSliceMistake(null);
      setTrackStatus('idle');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            1 圈只需要 <Fraction numerator={2} denominator={7} size="sm" /> 桶（不到 1 整桶），跑 3 圈是加 3 次 2 格，不會變出 3 個整桶喔！點點看油桶格子數一數！
          </span>
        ),
      });
      return;
    }

    // 選對 6/7 了，檢查油桶格子有沒有一起裝好 6 格
    if (!tankMatches) {
      markMistake(unit.id, stageMeta.id, 'tank_mismatch');
      setFineSliceMistake(null);
      triggerWiggle();
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            油單選對囉！別忘了也點選上方油桶的<strong>空格</strong>，幫賽車實際裝滿 3 圈的油量再出發！
          </span>
        ),
      });
      return;
    }

    // 油桶與油單皆正確 -> 賽車衝線過關！
    setFineSliceMistake(null);
    setTrackStatus('finish');
    setStepSolved(true);
    setFeedback({
      tone: 'success',
      text: (
        <span>
          賽車順利衝過 3 圈終點線！桶子規格維持 <strong>7 格</strong>不變，2 格 × 3 圈 ＝{' '}
          <Fraction numerator={6} denominator={7} size="sm" tone="emerald" /> 桶！
        </span>
      ),
    });
  };

  const handleAdvance = () => {
    if (stepIdx < TASKS.length - 1) {
      initStep(stepIdx + 1);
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
      totalSteps={TASKS.length}
      compactPrompt={currentTask.compactPrompt}
      feedbackMessage={feedback?.text ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={
        showMission ? (
          <MissionCard
            stageLabel={`關卡 4｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={TASKS.length}
            title={currentTask.title}
            onStart={() => setShowMission(false)}
          >
            {currentTask.missionBody}
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 4：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            onBackToHub={onBackToHub}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        currentTask.kind === 'accumulate' ? (
          <>
            <button
              id="btn-s4-reset-tank"
              type="button"
              disabled={stepSolved}
              onClick={handleResetBarrels}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm lg:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重設油桶</span>
            </button>

            <div className="flex items-center gap-3">
              <FractionStepper
                idPrefix="s4-ans"
                value={answerInput}
                onChange={(next) => {
                  setAnswerInput(next);
                  if (fineSliceMistake) setFineSliceMistake(null);
                }}
                showWhole={true}
                maxWhole={6}
                maxNumerator={25}
                maxDenominator={24}
              />

              {!stepSolved ? (
                <button
                  id="btn-submit-stage4"
                  type="button"
                  onClick={handleCheckAccumulate}
                  className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>確認答案</span>
                </button>
              ) : (
                <button
                  id="btn-next-step-stage4"
                  type="button"
                  onClick={handleAdvance}
                  className="pit-btn px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-1.5 cursor-pointer animate-pack-pop whitespace-nowrap"
                >
                  <span>下一題</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <button
              id="btn-s4-reset-tank"
              type="button"
              disabled={stepSolved}
              onClick={handleResetBarrels}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重設油桶</span>
            </button>

            {!stepSolved ? (
              <div className="flex items-center gap-3 flex-wrap justify-end">
                {currentTask.options.map((opt) => {
                  const selected = selectedTrapId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      id={`btn-${opt.id}`}
                      type="button"
                      onClick={() => {
                        setSelectedTrapId(opt.id);
                        if (fineSliceMistake) setFineSliceMistake(null);
                      }}
                      className={`pit-btn min-w-[128px] px-4 py-1.5 rounded-2xl border-2 font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                        selected
                          ? 'bg-amber-100 border-amber-500 ring-2 ring-amber-300 text-slate-950'
                          : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-900'
                      }`}
                    >
                      <Fraction
                        whole={opt.value.whole}
                        numerator={opt.value.numerator}
                        denominator={opt.value.denominator}
                        size="md"
                      />
                      <span className="text-sm font-extrabold">桶</span>
                    </button>
                  );
                })}

                <button
                  id="btn-submit-stage4-trap"
                  type="button"
                  onClick={handleConfirmTrapChoice}
                  className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>確認出發</span>
                </button>
              </div>
            ) : (
              <button
                id="btn-finish-stage4"
                type="button"
                onClick={handleAdvance}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer animate-pack-pop"
              >
                <span>領取世界冠軍塗裝與祕訣</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </>
        )
      }
    >
      <div className="w-full flex flex-col gap-1.5">
        {/* 上半：迷你衝刺賽道驗證條 */}
        <F1CarTrack
          totalLaps={currentTask.totalLaps}
          currentLaps={stepSolved ? currentTask.totalLaps : 0}
          status={trackStatus}
          bodyColor="#059669"
        />

        {/* 下半：逐格可點擊互動油桶（不自動累加、不提前提示分母不變）或答錯 21 細格對照 */}
        <div className="w-full bg-white rounded-3xl border-2 border-slate-300 px-5 py-2 flex flex-col lg:flex-row items-center justify-around gap-4">
          <div className="space-y-2 text-center max-w-xs">
            <div className="bg-slate-900 text-white rounded-2xl px-5 py-3 inline-flex items-center gap-2 text-xl font-black">
              <Fraction
                whole={currentTask.perLap.whole}
                numerator={currentTask.perLap.numerator}
                denominator={den}
                size="lg"
                tone="light"
              />
              <span className="text-amber-300">× {currentTask.totalLaps} 圈 ＝ ？</span>
            </div>

            <p className="text-sm font-bold text-slate-600 leading-relaxed">
              點<strong>空格</strong>可加 1 格油，點<strong>有油的格子</strong>可抽掉 1 格油。
            </p>
          </div>

          {fineSliceMistake ? (
            <FineSliceComparison
              baseNumerator={fineSliceMistake.baseNum}
              baseDenominator={fineSliceMistake.baseDen}
              wrongNumerator={fineSliceMistake.wrongNum}
              wrongDenominator={fineSliceMistake.wrongDen}
            />
          ) : (
            <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 px-5 py-1.5">
              <InteractiveFuelWorkbench
                idPrefix="s4-barrel"
                barrels={barrels}
                denominator={den}
                color="emerald"
                compact={true}
                disabled={stepSolved}
                wiggle={wiggleWorkbench}
                onCellAction={handleCellAction}
                onOpenBarrel={handleOpenBarrel}
                onSealBarrel={handleSealBarrel}
              />
            </div>
          )}
        </div>
      </div>
    </StageLayout>
  );
};
