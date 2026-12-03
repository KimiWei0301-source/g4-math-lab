import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { Fraction } from '../../../components/Fraction';
import { FractionStepper } from '../../../components/FractionStepper';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { FractionValue } from '../../../types/fraction';
import { isEquivalentSameDenominator, toTotalCells } from '../../../utils/fractionMath';
import { F1CarTrack } from '../components/F1CarTrack';
import {
  FineSliceComparison,
  InteractiveFuelWorkbench,
  type InteractiveBarrelState,
} from '../components/FuelTank';
import { UNIT09_STAGES } from '../data/stages';
import {
  generateStage4Round,
  type Stage4QuestionData,
} from '../utils/questionGenerator';
import type { StageProps } from './Stage1TankFiller';

function createEmptyBarrels(task: Stage4QuestionData): InteractiveBarrelState[] {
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
  rng = Math.random,
}) => {
  const stageMeta = UNIT09_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSignaturesRef = useRef<Set<string>>(new Set());

  const [tasks, setTasks] = useState<Stage4QuestionData[]>(() => generateStage4Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [barrels, setBarrels] = useState<InteractiveBarrelState[]>(() =>
    createEmptyBarrels(tasks[0])
  );
  const [wiggleWorkbench, setWiggleWorkbench] = useState(false);
  const [trackStatus, setTrackStatus] = useState<'idle' | 'sputter_lap1' | 'finish'>('idle');

  const [fineSliceMistake, setFineSliceMistake] = useState<{
    baseNum: number;
    baseDen: number;
    wrongNum: number;
    wrongDen: number;
  } | null>(null);

  const [answerInput, setAnswerInput] = useState<FractionValue>(() => ({
    whole: 0,
    numerator: 0,
    denominator: tasks[0].denominator,
  }));

  const [selectedTrapId, setSelectedTrapId] = useState<string | null>(null);

  // 預設 null：不預先顯示「分母不變！」提示，答錯才依原因出現溫和引導
  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = tasks[stepIdx];
  const den = currentTask.denominator;
  const expectedTotalCells = toTotalCells(currentTask.perLap) * currentTask.totalLaps;

  const setupStep = (t: Stage4QuestionData, idx: number) => {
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
      denominator: t.denominator,
    });
    setFeedback(null);
    setShowMission(true);
  };

  const handleReplayNewRound = () => {
    prevSignaturesRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateStage4Round(rng, prevSignaturesRef.current);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    setupStep(nextRound[0], 0);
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
    const { expectedImproper, expectedMixed } = currentTask;
    const answerMatches =
      (expectedMixed.numerator === 0 &&
        answerInput.whole === expectedMixed.whole &&
        answerInput.numerator === 0) ||
      isEquivalentSameDenominator(answerInput, expectedMixed);

    if (tankMatches && answerMatches) {
      setFineSliceMistake(null);
      setTrackStatus('finish');
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            精算完全正確！{currentTask.totalLaps} 圈共需{' '}
            <Fraction
              numerator={expectedImproper.numerator}
              denominator={den}
              size="sm"
              tone="emerald"
            />
            {expectedMixed.whole > 0 && (
              <>
                {' '}＝{' '}
                {expectedMixed.numerator === 0 ? (
                  <strong>{expectedMixed.whole} 整</strong>
                ) : (
                  <Fraction
                    whole={expectedMixed.whole}
                    numerator={expectedMixed.numerator}
                    denominator={den}
                    size="sm"
                    tone="emerald"
                  />
                )}
              </>
            )}{' '}
            桶油！
          </span>
        ),
      });
      return;
    }

    // 1. 經典迷思：把分母也跟著乘上圈數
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
    const isExactWholeAnswer =
      expectedMixed.numerator === 0 &&
      answerInput.whole === expectedMixed.whole &&
      answerInput.numerator === 0;
    if (!isExactWholeAnswer && answerInput.denominator !== den) {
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

    const currentTotalCells = barrels.reduce((sum, b) => sum + b.filledCells, 0);
    const tankMatches = currentTotalCells === expectedTotalCells;

    // 動態迷思陷阱：分子分母皆乘上倍數（演出油桶切超細＋第 1 圈沒油拋錨！）
    if (opt.reasonKey === 'multiply_denominator') {
      markMistake(unit.id, stageMeta.id, 'multiply_denominator');
      setFineSliceMistake({
        baseNum: currentTask.perLap.numerator,
        baseDen: den,
        wrongNum: opt.value.numerator,
        wrongDen: opt.value.denominator,
      });
      setTrackStatus('sputter_lap1');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            看對照動畫！把桶子切得超細變 <strong>{opt.value.denominator} 小格</strong>只裝{' '}
            <strong>{opt.value.numerator} 小格</strong>，油量其實跟 1 圈的{' '}
            <Fraction numerator={currentTask.perLap.numerator} denominator={den} size="sm" />{' '}
            一樣少，賽車跑完第 1 圈就沒油停下啦！桶子規格（分母 {den}）不能乘喔！
          </span>
        ),
      });
      return;
    }

    // 迷思錯項：誤把倍數當成整數桶
    if (!opt.isCorrect) {
      markMistake(unit.id, stageMeta.id, opt.reasonKey ?? 'trap_wrong_choice');
      setFineSliceMistake(null);
      setTrackStatus('idle');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            1 圈只需要{' '}
            <Fraction numerator={currentTask.perLap.numerator} denominator={den} size="sm" />{' '}
            桶（不到 1 整桶），跑 {currentTask.totalLaps} 圈是加 {currentTask.totalLaps} 次{' '}
            {currentTask.perLap.numerator} 格，不會變出 {currentTask.totalLaps} 個整桶喔！點點看油桶格子數一數！
          </span>
        ),
      });
      return;
    }

    // 選對油單了，檢查油桶格子有沒有一起裝好
    if (!tankMatches) {
      markMistake(unit.id, stageMeta.id, 'tank_mismatch');
      setFineSliceMistake(null);
      triggerWiggle();
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            油單選對囉！別忘了也點選上方油桶的<strong>空格</strong>，幫賽車實際裝滿{' '}
            {currentTask.totalLaps} 圈的油量再出發！
          </span>
        ),
      });
      return;
    }

    setFineSliceMistake(null);
    setTrackStatus('finish');
    setStepSolved(true);
    setFeedback({
      tone: 'success',
      text: (
        <span>
          賽車順利衝過 {currentTask.totalLaps} 圈終點線！桶子規格維持{' '}
          <strong>{den} 格</strong>不變，{currentTask.perLap.numerator} 格 × {currentTask.totalLaps}{' '}
          圈 ＝{' '}
          <Fraction
            numerator={currentTask.expected.numerator}
            denominator={den}
            size="sm"
            tone="emerald"
          />{' '}
          桶！
        </span>
      ),
    });
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      setupStep(tasks[stepIdx + 1], stepIdx + 1);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const taskTitle =
    currentTask.subType === 'proper_mult'
      ? '衝刺賽油量精算（真分數的整數倍）'
      : currentTask.subType === 'mixed_mult'
        ? '長距離耐久精算（帶分數的整數倍）'
        : '總決賽油單確認（分數的整數倍）';

  const compactPrompt =
    currentTask.kind === 'accumulate' ? (
      <span>
        每跑 1 圈需要{' '}
        <Fraction
          whole={currentTask.perLap.whole}
          numerator={currentTask.perLap.numerator}
          denominator={den}
          size="sm"
          tone="light"
        />{' '}
        桶油，共跑 <strong>{currentTask.totalLaps} 圈</strong>，請點油桶格子裝好油並填入總油量！
      </span>
    ) : (
      <span>
        決賽每圈需要{' '}
        <Fraction numerator={currentTask.perLap.numerator} denominator={den} size="sm" tone="light" />{' '}
        桶油，跑 <strong>{currentTask.totalLaps} 圈</strong>，請點油桶裝好油並選出正確油單出發！
      </span>
    );

  const missionBody =
    currentTask.kind === 'accumulate' ? (
      <>
        <p>
          這條賽道每跑 1 圈需要
          <Fraction
            whole={currentTask.perLap.whole}
            numerator={currentTask.perLap.numerator}
            denominator={den}
            size="sm"
          />
          桶油，總共要跑 <strong>{currentTask.totalLaps} 圈</strong>。
        </p>
        <p>請自己點油桶格子加進 {currentTask.totalLaps} 圈的油量，再數清楚並填入總共需要幾桶油！</p>
      </>
    ) : (
      <>
        <p>
          決賽每跑 1 圈需要
          <Fraction numerator={currentTask.perLap.numerator} denominator={den} size="sm" />
          桶油，總共要跑 <strong>{currentTask.totalLaps} 圈</strong>。
        </p>
        <p>請先自己點擊油桶格子加進 {currentTask.totalLaps} 圈油量，再選出正確的總油單讓賽車出發！</p>
      </>
    );

  return (
    <StageLayout
      unit={unit}
      stageNumber={stageMeta.stageNumber}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={tasks.length}
      compactPrompt={compactPrompt}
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
            {missionBody}
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 4：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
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
                maxNumerator={35}
                maxDenominator={40}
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
      <div data-question-signature={currentTask.signature} className="w-full flex flex-col gap-1.5">
        <F1CarTrack
          totalLaps={currentTask.totalLaps}
          currentLaps={stepSolved ? currentTask.totalLaps : 0}
          status={trackStatus}
          bodyColor="#059669"
        />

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
                orientation={den >= 6 ? 'horizontal' : 'vertical'}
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
