import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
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
  packToMixed,
  toTotalCells,
} from '../../../utils/fractionMath';
import { F1CarTrack } from '../components/F1CarTrack';
import { FuelBankDisplay, GraduatedTank } from '../components/FuelTank';
import { UNIT09_STAGES } from '../data/stages';
import type { StageProps } from './Stage1TankFiller';

interface AccumulateTask {
  kind: 'accumulate';
  id: string;
  title: string;
  perLap: FractionValue;
  totalLaps: number;
  compactPrompt: React.ReactNode;
  missionBody: React.ReactNode;
}

interface TrapChoiceTask {
  kind: 'trap_choice';
  id: string;
  title: string;
  perLap: FractionValue;
  totalLaps: number;
  options: { id: string; value: FractionValue; reasonKey?: string }[];
  compactPrompt: React.ReactNode;
  missionBody: React.ReactNode;
}

type Stage4Task = AccumulateTask | TrapChoiceTask;

const TASKS: Stage4Task[] = [
  {
    kind: 'accumulate',
    id: 's4-q1',
    title: '衝刺賽連加精算（真分數的整數倍）',
    perLap: { whole: 0, numerator: 3, denominator: 5 },
    totalLaps: 4,
    compactPrompt: (
      <span>
        1 圈需要 <Fraction numerator={3} denominator={5} size="sm" tone="light" /> 桶，點擊「＋累加 1 圈」跑滿{' '}
        <strong>4 圈</strong>，再填入總油量！
      </span>
    ),
    missionBody: (
      <>
        <p>
          這條賽道每跑 1 圈需要
          <Fraction numerator={3} denominator={5} size="sm" />
          桶油，衝刺賽共要跑 <strong>4 圈</strong>。
        </p>
        <p>點擊「＋累加 1 圈」4 次觀察油桶變化，算算總共要準備幾桶油？</p>
      </>
    ),
  },
  {
    kind: 'accumulate',
    id: 's4-q2',
    title: '長距離耐久精算（帶分數的整數倍）',
    perLap: { whole: 1, numerator: 1, denominator: 4 },
    totalLaps: 3,
    compactPrompt: (
      <span>
        1 圈需要 <Fraction whole={1} numerator={1} denominator={4} size="sm" tone="light" /> 桶，累加{' '}
        <strong>3 圈</strong>看看共需幾整桶又幾格！
      </span>
    ),
    missionBody: (
      <>
        <p>
          長賽道每跑 1 圈需要
          <Fraction whole={1} numerator={1} denominator={4} size="sm" />
          桶油，總共要跑 <strong>3 圈</strong>。
        </p>
        <p>累加 3 圈看看「整桶」有幾個、「散格」有幾格，合起來共幾桶油？</p>
      </>
    ),
  },
  {
    kind: 'trap_choice',
    id: 's4-q3',
    title: '總決賽迷思大對決（分母會變嗎？）',
    perLap: { whole: 0, numerator: 2, denominator: 7 },
    totalLaps: 3,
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
        每圈需要 <Fraction numerator={2} denominator={7} size="sm" tone="light" /> 桶，跑{' '}
        <strong>3 圈</strong>共需幾桶油？點選油量卡讓賽車出發驗證！
      </span>
    ),
    missionBody: (
      <>
        <p>
          決賽每跑 1 圈需要
          <Fraction numerator={2} denominator={7} size="sm" />
          桶油，跑 <strong>3 圈</strong>是幾桶油呢？
        </p>
        <p>從下方三張油單選出正確油量，看賽車能不能順利跑完 3 圈！</p>
      </>
    ),
  },
];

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

  const [lapsAdded, setLapsAdded] = useState(0);
  const [trackStatus, setTrackStatus] = useState<'idle' | 'sputter_lap1' | 'finish'>('idle');
  const [showFineSlice21, setShowFineSlice21] = useState(false);

  const [answerInput, setAnswerInput] = useState<FractionValue>({
    whole: 0,
    numerator: 0,
    denominator: TASKS[0].perLap.denominator,
  });

  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = TASKS[stepIdx];
  const den = currentTask.perLap.denominator;

  const initStep = (idx: number) => {
    const t = TASKS[idx];
    setStepIdx(idx);
    setStepSolved(false);
    setLapsAdded(0);
    setTrackStatus('idle');
    setShowFineSlice21(false);
    setAnswerInput({
      whole: 0,
      numerator: 0,
      denominator: t.perLap.denominator,
    });
    setFeedback(null);
    setShowMission(true);
  };

  const handleAddLap = () => {
    if (currentTask.kind !== 'accumulate' || lapsAdded >= currentTask.totalLaps) return;
    const nextLaps = lapsAdded + 1;
    setLapsAdded(nextLaps);
    setFeedback({
      tone: 'info',
      text:
        nextLaps < currentTask.totalLaps ? (
          <span>
            已累加 <strong>{nextLaps} 圈</strong>！注意看：油桶每桶還是固定分成{' '}
            <strong>{den} 格</strong>喔！
          </span>
        ) : (
          <span>
            已跑滿 <strong>{currentTask.totalLaps} 圈</strong>！看著油箱結果在下方填入總油量吧！
          </span>
        ),
    });
  };

  const handleCheckAccumulate = () => {
    if (currentTask.kind !== 'accumulate' || stepSolved) return;
    if (lapsAdded < currentTask.totalLaps) {
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            請先按左邊的「＋累加 1 圈」按鈕加滿 <strong>{currentTask.totalLaps} 圈</strong>，親眼確認油量變化喔！
          </span>
        ),
      });
      return;
    }

    const { improper, mixed } = multiplyFractionByInt(currentTask.perLap, currentTask.totalLaps);

    if (isEquivalentSameDenominator(answerInput, mixed)) {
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

    if (answerInput.denominator === den * currentTask.totalLaps) {
      markMistake(unit.id, stageMeta.id, 'multiply_denominator');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            小心迷思陷阱！跑 {currentTask.totalLaps} 圈時，油桶規格還是每桶{' '}
            <strong>{den} 格</strong>，分母不會跟著乘以 {currentTask.totalLaps} 喔！
          </span>
        ),
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, 'accumulate_calc_error');
    setFeedback({
      tone: 'hint',
      text: (
        <span>
          對照上方油箱數數看：共有 <strong>{mixed.whole} 個整桶</strong>、
          <strong>{mixed.numerator} 格散油</strong>（每桶 {den} 格），再調整看看！
        </span>
      ),
    });
  };

  const handleSelectTrapOption = (opt: {
    id: string;
    value: FractionValue;
    reasonKey?: string;
  }) => {
    if (currentTask.kind !== 'trap_choice' || stepSolved) return;
    const expected = multiplyFractionByInt(currentTask.perLap, currentTask.totalLaps).improper;

    if (isEquivalentSameDenominator(opt.value, expected)) {
      setShowFineSlice21(false);
      setLapsAdded(currentTask.totalLaps);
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
      return;
    }

    markMistake(unit.id, stageMeta.id, opt.reasonKey ?? 'trap_wrong_choice');

    if (opt.value.denominator === 21) {
      setShowFineSlice21(true);
      setTrackStatus('sputter_lap1');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            看油槽動畫！把桶子切得超細變 <strong>21 小格</strong>只裝 <strong>6 小格</strong>，油量其實跟 1 圈的{' '}
            <Fraction numerator={2} denominator={7} size="sm" /> 一樣少，賽車跑完第 1 圈就沒油停下啦！桶子規格（分母 7）不能乘喔！
          </span>
        ),
      });
    } else {
      setShowFineSlice21(false);
      setTrackStatus('idle');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            1 圈只需要 <Fraction numerator={2} denominator={7} size="sm" /> 桶（不到 1 整桶），跑 3 圈是倒 3 次 2 格，不會變出 3 個整桶喔！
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

  const accumulatedCells = toTotalCells(currentTask.perLap) * lapsAdded;
  const packedCurrent = packToMixed(accumulatedCells, den);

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
              id="btn-s4-add-lap"
              type="button"
              disabled={lapsAdded >= currentTask.totalLaps || stepSolved}
              onClick={handleAddLap}
              className="pit-btn px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-black text-base shadow-[0_4px_0_#b45309] flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-5 h-5 stroke-[3]" />
              <span>
                累加 1 圈（{lapsAdded} ∕ {currentTask.totalLaps} 圈）
              </span>
            </button>

            <div className="flex items-center gap-3">
              <FractionStepper
                idPrefix="s4-ans"
                value={answerInput}
                onChange={setAnswerInput}
                showWhole={true}
                maxWhole={6}
                maxNumerator={25}
              />

              {!stepSolved ? (
                <button
                  id="btn-submit-stage4"
                  type="button"
                  onClick={handleCheckAccumulate}
                  className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base shadow-[0_4px_0_#065f46] flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>確認總油量</span>
                </button>
              ) : (
                <button
                  id="btn-next-step-stage4"
                  type="button"
                  onClick={handleAdvance}
                  className="pit-btn px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base shadow-[0_4px_0_#991b1b] flex items-center gap-1.5 cursor-pointer animate-pack-pop"
                >
                  <span>下一題</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="w-full flex items-center justify-center gap-4 flex-wrap">
            {!stepSolved ? (
              currentTask.options.map((opt) => (
                <button
                  key={opt.id}
                  id={`btn-${opt.id}`}
                  type="button"
                  onClick={() => handleSelectTrapOption(opt)}
                  className="pit-btn min-w-[160px] px-6 py-2 rounded-2xl bg-slate-100 hover:bg-amber-100 border-2 border-slate-400 hover:border-amber-500 text-slate-900 font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Fraction
                    whole={opt.value.whole}
                    numerator={opt.value.numerator}
                    denominator={opt.value.denominator}
                    size="md"
                  />
                  <span className="text-base font-extrabold">桶</span>
                </button>
              ))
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
          </div>
        )
      }
    >
      <div className="w-full flex flex-col gap-3">
        {/* 上半：迷你衝刺賽道驗證條 */}
        <F1CarTrack
          totalLaps={currentTask.totalLaps}
          currentLaps={lapsAdded}
          status={trackStatus}
          bodyColor="#059669"
        />

        {/* 下半：固定規格累加槽或 21 細格拋錨對照舞台 */}
        <div className="w-full bg-white rounded-3xl border-2 border-slate-300 px-6 py-4 flex flex-col lg:flex-row items-center justify-around gap-5">
          <div className="space-y-2 text-center">
            <div className="bg-slate-900 text-white rounded-2xl px-5 py-2.5 inline-flex items-center gap-2 text-xl font-black">
              <Fraction
                whole={currentTask.perLap.whole}
                numerator={currentTask.perLap.numerator}
                denominator={den}
                size="lg"
                tone="light"
                highlightPart="denominator"
              />
              <span className="text-amber-300">× {currentTask.totalLaps} 圈</span>
            </div>

            {currentTask.kind === 'accumulate' && lapsAdded > 0 && (
              <div className="text-sm font-extrabold text-slate-700 flex items-center justify-center gap-1 flex-wrap">
                <span>已倒 {lapsAdded} 圈 ＝</span>
                <Fraction numerator={accumulatedCells} denominator={den} size="sm" tone="blue" />
                {packedCurrent.whole > 0 && (
                  <>
                    <span>＝</span>
                    <Fraction
                      whole={packedCurrent.whole}
                      numerator={packedCurrent.numerator}
                      denominator={den}
                      size="sm"
                      tone="emerald"
                    />
                  </>
                )}
                <span>桶</span>
              </div>
            )}
          </div>

          {showFineSlice21 ? (
            <div
              data-testid="fine-slice-21-comparison"
              className="flex items-end gap-6 bg-red-50 border-2 border-red-300 rounded-2xl px-6 py-3"
            >
              <div className="flex flex-col items-center gap-1">
                <span className="text-xs font-black text-slate-700">原本 1 圈油量</span>
                <GraduatedTank
                  denominator={7}
                  filledCells={2}
                  color="emerald"
                  compact={true}
                  label="7 格裝 2 格"
                />
              </div>
              <div className="text-2xl font-black text-red-700 self-center">＝一樣少！＝</div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-xs font-black text-red-800">切 21 格只裝 6 格</span>
                <GraduatedTank
                  denominator={21}
                  filledCells={6}
                  color="crimson"
                  compact={true}
                  fineSliceHighlight={true}
                  label="21 細格裝 6 格"
                />
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 px-6 py-3 flex flex-col items-center gap-1">
              <span className="text-xs font-extrabold text-slate-600">
                油桶規格固定：每 1 整桶 ＝ <strong>{den} 格</strong>（分母不變！）
              </span>
              <FuelBankDisplay
                wholeBarrels={stepSolved && currentTask.kind === 'trap_choice' ? 0 : packedCurrent.whole}
                scatterCells={
                  stepSolved && currentTask.kind === 'trap_choice' ? 6 : packedCurrent.numerator
                }
                denominator={den}
                color="emerald"
                compact={true}
                alwaysShowOneScatterTank={true}
              />
            </div>
          )}
        </div>
      </div>
    </StageLayout>
  );
};
