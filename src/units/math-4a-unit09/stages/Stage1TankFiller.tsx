import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { Fraction } from '../../../components/Fraction';
import { FractionStepper } from '../../../components/FractionStepper';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { FractionValue } from '../../../types/fraction';
import type { UnitManifest } from '../../../types/unit';
import { isExactNotationMatch } from '../../../utils/fractionMath';
import { F1CarGraphic } from '../components/F1CarTrack';
import {
  InteractiveFuelWorkbench,
  type InteractiveBarrelState,
} from '../components/FuelTank';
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
  barrelCount: number;
  requireMixedNotation: boolean;
  acceptWholeOne: boolean;
  expected: FractionValue;
  compactPrompt: React.ReactNode;
  missionBody: React.ReactNode;
  targetLabel: React.ReactNode;
  solvedBadge: React.ReactNode;
  successNote: React.ReactNode;
}

const DENOMINATOR = 4;

const TASKS: Stage1Task[] = [
  {
    id: 's1-q1',
    title: '排位賽輕量加油（認識真分數）',
    targetCells: 3,
    barrelCount: 1,
    requireMixedNotation: false,
    acceptWholeOne: false,
    expected: { whole: 0, numerator: 3, denominator: 4 },
    compactPrompt: (
      <span>
        排位賽需要加 <strong>3 格</strong>
        <Fraction numerator={1} denominator={4} size="sm" tone="light" />
        桶油，請點油桶格子加好油，再填入是幾桶油！
      </span>
    ),
    missionBody: (
      <>
        <p>排位賽車身越輕跑越快！</p>
        <p>
          這次需要加 <strong>3 格</strong>
          <Fraction numerator={1} denominator={4} size="sm" />
          桶油，請自己點油桶格子加好油，再填入這是幾桶油！
        </p>
      </>
    ),
    targetLabel: (
      <span>
        任務油量：<strong>3 格</strong>
        <Fraction numerator={1} denominator={4} size="md" tone="light" />桶
      </span>
    ),
    solvedBadge: (
      <div
        data-testid="solved-classification-badge"
        className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl px-5 py-2.5 flex items-center gap-3 animate-pack-pop"
      >
        <span className="bg-emerald-600 text-white text-sm font-black px-3 py-1 rounded-full">
          未滿 1 桶：真分數
        </span>
        <Fraction numerator={3} denominator={4} size="lg" tone="emerald" />
        <span className="text-base font-extrabold text-emerald-950">桶</span>
      </div>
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
    barrelCount: 1,
    requireMixedNotation: false,
    acceptWholeOne: true,
    expected: { whole: 0, numerator: 4, denominator: 4 },
    compactPrompt: (
      <span>
        暖胎練習需要 <strong>4 格</strong>
        <Fraction numerator={1} denominator={4} size="sm" tone="light" />
        桶油，請點油桶格子加好油，再填入剛好是幾桶油！
      </span>
    ),
    missionBody: (
      <>
        <p>
          這段暖胎練習需要 <strong>4 格</strong>
          <Fraction numerator={1} denominator={4} size="sm" />
          桶油。
        </p>
        <p>請自己點油桶格子加好油，再填入這剛好是幾桶油！</p>
      </>
    ),
    targetLabel: (
      <span>
        任務油量：<strong>4 格</strong>
        <Fraction numerator={1} denominator={4} size="md" tone="light" />桶
      </span>
    ),
    solvedBadge: (
      <div
        data-testid="solved-classification-badge"
        className="bg-amber-50 border-2 border-amber-400 rounded-2xl px-5 py-2.5 flex items-center gap-2.5 flex-wrap justify-center animate-pack-pop"
      >
        <span className="bg-amber-600 text-white text-sm font-black px-3 py-1 rounded-full">
          剛好滿 1 桶：假分數
        </span>
        <Fraction numerator={4} denominator={4} size="lg" tone="amber" />
        <span className="text-2xl font-black text-slate-800">＝</span>
        <span className="text-3xl font-black tabular-nums-mono text-amber-900">1</span>
        <span className="text-base font-extrabold text-amber-950">整桶</span>
      </div>
    ),
    successNote: (
      <span>
        沒錯！4 格剛好裝滿 1 整桶，
        <Fraction numerator={4} denominator={4} size="sm" tone="emerald" />
        <strong>＝ 1</strong>，剛好滿 1 整桶也屬於<strong>「假分數」</strong>喔！
      </span>
    ),
  },
  {
    id: 's1-q3',
    title: '長距離耐久賽（假分數與帶分數）',
    targetCells: 7,
    barrelCount: 2,
    requireMixedNotation: true,
    acceptWholeOne: false,
    expected: { whole: 1, numerator: 3, denominator: 4 },
    compactPrompt: (
      <span>
        長距離測試需要 <strong>7 格</strong>
        <Fraction numerator={1} denominator={4} size="sm" tone="light" />
        桶油，請點油桶格子加好油，並用「帶分數」填入是幾桶油！
      </span>
    ),
    missionBody: (
      <>
        <p>
          長距離測試總共需要 <strong>7 格</strong>
          <Fraction numerator={1} denominator={4} size="sm" />
          桶油！
        </p>
        <p>請自己點油桶格子加好油，再數清楚並用「帶分數」填入是幾桶油！</p>
      </>
    ),
    targetLabel: (
      <span>
        任務油量：<strong>7 格</strong>
        <Fraction numerator={1} denominator={4} size="md" tone="light" />桶（填帶分數）
      </span>
    ),
    solvedBadge: (
      <div
        data-testid="solved-classification-badge"
        className="bg-sky-50 border-2 border-sky-400 rounded-2xl px-5 py-2.5 flex items-center gap-2.5 flex-wrap justify-center animate-pack-pop"
      >
        <span className="bg-sky-700 text-white text-sm font-black px-3 py-1 rounded-full">
          假分數 ＝ 帶分數
        </span>
        <Fraction numerator={7} denominator={4} size="lg" tone="blue" />
        <span className="text-2xl font-black text-slate-800">＝</span>
        <Fraction whole={1} numerator={3} denominator={4} size="lg" tone="crimson" />
        <span className="text-base font-extrabold text-slate-800">桶</span>
      </div>
    ),
    successNote: (
      <span>
        完全正確！7 格散油是
        <Fraction numerator={7} denominator={4} size="sm" tone="emerald" />
        ，記成<strong>「帶分數」</strong>就是
        <Fraction whole={1} numerator={3} denominator={4} size="sm" tone="emerald" />！
      </span>
    ),
  },
];

function createEmptyBarrels(task: Stage1Task): InteractiveBarrelState[] {
  return Array.from({ length: task.barrelCount }).map((_, idx) => ({
    id: `${task.id}-b-${idx}`,
    filledCells: 0,
    sealed: false,
  }));
}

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
  const [stepSolved, setStepSolved] = useState(false);

  const [barrels, setBarrels] = useState<InteractiveBarrelState[]>(() =>
    createEmptyBarrels(TASKS[0])
  );
  const [wiggleWorkbench, setWiggleWorkbench] = useState(false);
  const [answerInput, setAnswerInput] = useState<FractionValue>({
    whole: 0,
    numerator: 0,
    denominator: DENOMINATOR,
  });

  // 預設 null：不預先劇透提示，僅於答錯送出時顯示對應溫和引導
  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = TASKS[stepIdx];

  const resetForStep = (nextIdx: number) => {
    const nextTask = TASKS[nextIdx];
    setStepIdx(nextIdx);
    setBarrels(createEmptyBarrels(nextTask));
    setWiggleWorkbench(false);
    setAnswerInput({ whole: 0, numerator: 0, denominator: DENOMINATOR });
    setStepSolved(false);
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
    setFeedback(null);
  };

  const handleCellAction = (barrelIdx: number, action: 'fill' | 'drain') => {
    if (stepSolved) return;
    setBarrels((prev) =>
      prev.map((b, idx) => {
        if (idx !== barrelIdx || b.sealed) return b;
        const nextCells =
          action === 'fill'
            ? Math.min(DENOMINATOR, b.filledCells + 1)
            : Math.max(0, b.filledCells - 1);
        return { ...b, filledCells: nextCells };
      })
    );
  };

  const handleOpenBarrel = (barrelIdx: number) => {
    if (stepSolved) return;
    setBarrels((prev) =>
      prev.map((b, idx) =>
        idx === barrelIdx ? { ...b, sealed: false, filledCells: DENOMINATOR } : b
      )
    );
  };

  const handleSealBarrel = (barrelIdx: number) => {
    if (stepSolved) return;
    setBarrels((prev) =>
      prev.map((b, idx) =>
        idx === barrelIdx && b.filledCells === DENOMINATOR ? { ...b, sealed: true } : b
      )
    );
  };

  const handleCheck = () => {
    if (stepSolved) return;

    const totalCells = barrels.reduce((sum, b) => sum + b.filledCells, 0);
    const tankMatches = totalCells === currentTask.targetCells;

    const answerMatches = currentTask.acceptWholeOne
      ? (answerInput.whole === 1 && answerInput.numerator === 0) ||
        isExactNotationMatch(answerInput, currentTask.expected)
      : isExactNotationMatch(answerInput, currentTask.expected);

    if (tankMatches && answerMatches) {
      // 過關後自動整齊排列滿桶視覺以強化真／假／帶分數概念
      setBarrels((prev) =>
        prev.map((b) =>
          b.filledCells === DENOMINATOR && currentTask.targetCells >= DENOMINATOR
            ? { ...b, sealed: true }
            : b
        )
      );
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: currentTask.successNote,
      });
      return;
    }

    // 以下皆為答錯送出 -> 記錄試錯並給予對應診斷提示

    // 1. 分母填錯（若 Q2 填純整數 1 則不視為分母錯）
    const isWholeOneInput =
      currentTask.acceptWholeOne && answerInput.whole === 1 && answerInput.numerator === 0;
    if (!isWholeOneInput && answerInput.denominator !== DENOMINATOR) {
      markMistake(unit.id, stageMeta.id, 'wrong_denominator');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            看看透明油桶被平分成幾格喔！每 1 整桶都是分成 <strong>{DENOMINATOR} 格</strong>，所以分母要維持 {DENOMINATOR}！
          </span>
        ),
      });
      return;
    }

    // 2. 油桶裡的格數還沒點對
    if (!tankMatches) {
      markMistake(
        unit.id,
        stageMeta.id,
        totalCells < currentTask.targetCells ? 'underfill' : 'overfill'
      );
      triggerWiggle();
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            油桶裡的油量還不太對喔！點<strong>空格</strong>可以加 1 格油，點<strong>有油的格子</strong>可以抽掉，再自己數清楚看看！
          </span>
        ),
      });
      return;
    }

    // 3. 題目 3 要求帶分數，但學生填了假分數 7/4
    if (
      currentTask.requireMixedNotation &&
      answerInput.whole === 0 &&
      answerInput.numerator === currentTask.targetCells &&
      answerInput.denominator === DENOMINATOR
    ) {
      markMistake(unit.id, stageMeta.id, 'improper_instead_of_mixed');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            格數完全對喔！這題想請你用「帶分數」表示：可以把滿 {DENOMINATOR} 格的油桶按上方<strong>「封箱整桶」</strong>看看，記成「幾整桶又幾格」！
          </span>
        ),
      });
      return;
    }

    // 4. 油桶已經裝對，但填入的整數或分子不對
    markMistake(unit.id, stageMeta.id, 'fraction_notation_mismatch');
    setFeedback({
      tone: 'hint',
      text: currentTask.requireMixedNotation ? (
        <span>
          油桶裡的油量已經調對囉！可以把滿油的桶子按「封箱整桶」，再自己數數看共有幾整桶又幾格散油！
        </span>
      ) : (
        <span>
          油桶裡的油量已經調對囉！自己再一格一格數清楚共有幾格，微調下方答案再試試看！
        </span>
      ),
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
          <button
            id="btn-s1-reset-tank"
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
              idPrefix="s1-ans"
              value={answerInput}
              onChange={setAnswerInput}
              showWhole={true}
              maxWhole={4}
              maxNumerator={12}
            />

            {!stepSolved ? (
              <button
                id="btn-submit-stage1"
                type="button"
                onClick={handleCheck}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>確認答案</span>
              </button>
            ) : (
              <button
                id="btn-next-step-stage1"
                type="button"
                onClick={handleAdvance}
                className="pit-btn px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-1.5 cursor-pointer animate-pack-pop whitespace-nowrap"
              >
                <span>{stepIdx < TASKS.length - 1 ? '下一項任務' : '領取過關祕訣'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div className="w-full bg-white rounded-3xl border-2 border-slate-300 px-6 py-4 shadow-xs flex flex-col lg:flex-row items-center justify-around gap-6">
        {/* 左側賽車與題目需求（過關前不預先亮出分數分類與總格數） */}
        <div className="flex flex-col items-center gap-3 max-w-md text-center">
          <div className="bg-slate-100 rounded-2xl px-6 py-3 border border-slate-200 flex flex-col items-center gap-2">
            <F1CarGraphic bodyColor="#dc2626" numberLabel="01" className="w-40 h-14" />
            <div className="bg-slate-900 text-white rounded-xl px-4 py-2 text-base font-black">
              {currentTask.targetLabel}
            </div>
          </div>

          {stepSolved ? (
            currentTask.solvedBadge
          ) : (
            <p className="text-sm font-bold text-slate-600 leading-relaxed">
              點<strong>空格</strong>可加 1 格油，點<strong>有油的格子</strong>可抽掉 1 格油。
            </p>
          )}
        </div>

        {/* 右側逐格可點擊互動透明刻度油槽 */}
        <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 px-8 py-4">
          <InteractiveFuelWorkbench
            idPrefix="s1-barrel"
            barrels={barrels}
            denominator={DENOMINATOR}
            color="amber"
            disabled={stepSolved}
            wiggle={wiggleWorkbench}
            onCellAction={handleCellAction}
            onOpenBarrel={handleOpenBarrel}
            onSealBarrel={handleSealBarrel}
          />
        </div>
      </div>
    </StageLayout>
  );
};
