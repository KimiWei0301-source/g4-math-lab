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
  isBorrowAsTenMistake,
  isExactNotationMatch,
  toTotalCells,
} from '../../../utils/fractionMath';
import {
  InteractiveFuelWorkbench,
  type InteractiveBarrelState,
} from '../components/FuelTank';
import { UNIT09_STAGES } from '../data/stages';
import type { StageProps } from './Stage1TankFiller';

interface AddTask {
  mode: 'add';
  id: string;
  title: string;
  initial: FractionValue;
  addend: FractionValue;
  expected: FractionValue;
  barrelCount: number;
  compactPrompt: React.ReactNode;
  missionBody: React.ReactNode;
}

interface SubtractTask {
  mode: 'subtract';
  id: string;
  title: string;
  initial: FractionValue;
  subtrahend: FractionValue;
  expected: FractionValue;
  barrelCount: number;
  compactPrompt: React.ReactNode;
  missionBody: React.ReactNode;
}

type Stage3Task = AddTask | SubtractTask;

const TASKS: Stage3Task[] = [
  {
    mode: 'add',
    id: 's3-q1',
    title: '進站補油（同分母分數加法）',
    initial: { whole: 1, numerator: 5, denominator: 6 },
    addend: { whole: 0, numerator: 4, denominator: 6 },
    expected: { whole: 2, numerator: 3, denominator: 6 },
    barrelCount: 3,
    compactPrompt: (
      <span>
        賽車剩 <Fraction whole={1} numerator={5} denominator={6} size="sm" tone="light" /> 桶油，再補進{' '}
        <Fraction numerator={4} denominator={6} size="sm" tone="light" /> 桶，請點油桶格子調好油量並填答！
      </span>
    ),
    missionBody: (
      <>
        <p>
          賽車進站時還剩
          <Fraction whole={1} numerator={5} denominator={6} size="sm" />
          桶油，這次要再補進
          <Fraction numerator={4} denominator={6} size="sm" />
          桶油。
        </p>
        <p>請直接點擊油桶格子調出正確油量，再填入最後共有幾桶油！</p>
      </>
    ),
  },
  {
    mode: 'subtract',
    id: 's3-q2',
    title: '衝刺耗油（同分母帶分數減法）',
    initial: { whole: 3, numerator: 1, denominator: 6 },
    subtrahend: { whole: 1, numerator: 4, denominator: 6 },
    expected: { whole: 1, numerator: 3, denominator: 6 },
    barrelCount: 4,
    compactPrompt: (
      <span>
        賽車原有 <Fraction whole={3} numerator={1} denominator={6} size="sm" tone="light" /> 桶油，耗掉{' '}
        <Fraction whole={1} numerator={4} denominator={6} size="sm" tone="light" /> 桶，請調整油桶並算出剩幾桶！
      </span>
    ),
    missionBody: (
      <>
        <p>
          賽車載有
          <Fraction whole={3} numerator={1} denominator={6} size="sm" />
          桶油，衝刺圈總共要耗掉
          <Fraction whole={1} numerator={4} denominator={6} size="sm" />
          桶油。
        </p>
        <p>請自己點擊調整油桶油量，算算看最後剩下幾桶油！</p>
      </>
    ),
  },
  {
    mode: 'subtract',
    id: 's3-q3',
    title: '滿桶出發（整數減分數）',
    initial: { whole: 2, numerator: 0, denominator: 5 },
    subtrahend: { whole: 0, numerator: 3, denominator: 5 },
    expected: { whole: 1, numerator: 2, denominator: 5 },
    barrelCount: 3,
    compactPrompt: (
      <span>
        賽車滿載 <strong>2 整桶</strong>油出發，測試賽耗掉{' '}
        <Fraction numerator={3} denominator={5} size="sm" tone="light" /> 桶，請調整油桶並算出剩幾桶！
      </span>
    ),
    missionBody: (
      <>
        <p>
          賽車滿載 <strong>2 整桶</strong>油出發，跑完測試賽耗掉
          <Fraction numerator={3} denominator={5} size="sm" />
          桶油。
        </p>
        <p>請自己點擊調整油桶油量，算算看最後剩下幾桶油！</p>
      </>
    ),
  },
];

function createInitialBarrels(task: Stage3Task): InteractiveBarrelState[] {
  const den = task.initial.denominator;
  const list: InteractiveBarrelState[] = [];

  for (let i = 0; i < task.barrelCount; i++) {
    if (i < task.initial.whole) {
      list.push({
        id: `${task.id}-b-${i}`,
        filledCells: den,
        sealed: true,
      });
    } else if (i === task.initial.whole) {
      list.push({
        id: `${task.id}-b-${i}`,
        filledCells: task.initial.numerator,
        sealed: false,
      });
    } else {
      list.push({
        id: `${task.id}-b-${i}`,
        filledCells: 0,
        sealed: false,
      });
    }
  }
  return list;
}

function buildNormalizedSolvedBarrels(task: Stage3Task): InteractiveBarrelState[] {
  const den = task.expected.denominator;
  return Array.from({ length: task.barrelCount }).map((_, idx) => {
    if (idx < task.expected.whole) {
      return { id: `${task.id}-b-${idx}`, filledCells: den, sealed: true };
    }
    if (idx === task.expected.whole) {
      return { id: `${task.id}-b-${idx}`, filledCells: task.expected.numerator, sealed: false };
    }
    return { id: `${task.id}-b-${idx}`, filledCells: 0, sealed: false };
  });
}

export const Stage3PitStopAddSub: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
}) => {
  const stageMeta = UNIT09_STAGES[2];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const [barrels, setBarrels] = useState<InteractiveBarrelState[]>(() =>
    createInitialBarrels(TASKS[0])
  );
  const [wiggleWorkbench, setWiggleWorkbench] = useState(false);

  // 學生直式分數填答器（初始不預設填好整數與分子，由孩子自行判斷輸入）
  const [answerInput, setAnswerInput] = useState<FractionValue>({
    whole: 0,
    numerator: 0,
    denominator: TASKS[0].initial.denominator,
  });

  // 預設為 null：題目一開始不顯示任何解題提示，只有按下確認答錯時才依原因提示
  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask = TASKS[stepIdx];
  const den = currentTask.initial.denominator;

  const initStep = (idx: number) => {
    const t = TASKS[idx];
    setStepIdx(idx);
    setStepSolved(false);
    setBarrels(createInitialBarrels(t));
    setWiggleWorkbench(false);
    setAnswerInput({
      whole: 0,
      numerator: 0,
      denominator: t.initial.denominator,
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
    setBarrels(createInitialBarrels(currentTask));
    setFeedback(null);
  };

  const handleCellAction = (barrelIdx: number, action: 'fill' | 'drain') => {
    if (stepSolved) return;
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

  const handleCheckAnswer = () => {
    if (stepSolved) return;

    const expectedTotalCells = toTotalCells(currentTask.expected);
    const currentTotalCells = barrels.reduce((sum, b) => sum + b.filledCells, 0);
    const sealedCount = barrels.filter((b) => b.sealed).length;
    const tankMatches = currentTotalCells === expectedTotalCells;
    const answerMatches = isExactNotationMatch(answerInput, currentTask.expected);

    // 油桶實際油量與填入的帶分數答案皆正確 -> 過關！
    if (tankMatches && answerMatches) {
      setBarrels(buildNormalizedSolvedBarrels(currentTask));
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            完全正確！油桶油量與算式答案都是{' '}
            <Fraction
              whole={currentTask.expected.whole}
              numerator={currentTask.expected.numerator}
              denominator={den}
              size="sm"
              tone="emerald"
            />{' '}
            桶！
          </span>
        ),
      });
      return;
    }

    // 以下皆為「按下確認且答案或油桶不正確」：依錯誤原因給溫和提示並計入家長小筆記試錯次數

    // 1. 經典迷思：借 1 當 10
    if (
      currentTask.mode === 'subtract' &&
      isBorrowAsTenMistake(currentTask.initial, currentTask.subtrahend, answerInput)
    ) {
      markMistake(unit.id, stageMeta.id, 'borrow_as_10');
      triggerWiggle();
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            記得看油桶規格喔！這台車 1 整桶只有 <strong>{den} 格</strong>，不是 10 格喔！點開「1 整桶」數數看裡面有幾格，再調整油量與答案！
          </span>
        ),
      });
      return;
    }

    // 2. 經典迷思：減法散格不夠減時，直接把分子倒過來大減小（如 3 又 1/6 - 1 又 4/6 算成 2 又 3/6）
    if (
      currentTask.mode === 'subtract' &&
      currentTask.initial.numerator < currentTask.subtrahend.numerator &&
      answerInput.denominator === den &&
      answerInput.whole === currentTask.initial.whole - currentTask.subtrahend.whole &&
      answerInput.numerator === currentTask.subtrahend.numerator - currentTask.initial.numerator
    ) {
      markMistake(unit.id, stageMeta.id, 'reverse_subtract');
      triggerWiggle();
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            散格不夠減時，不能倒過來拿減數減被減數喔！試著點一下旁邊的<strong>「1 整桶」開蓋</strong>，就能點擊裡面的油格抽掉油量囉！
          </span>
        ),
      });
      return;
    }

    // 3. 進位加法忘記滿桶打包進位（如填出 1 又 9/6 或 15/6）
    if (
      currentTask.mode === 'add' &&
      answerInput.denominator === den &&
      toTotalCells(answerInput) === expectedTotalCells &&
      answerInput.numerator >= den
    ) {
      markMistake(unit.id, stageMeta.id, 'unpacked_carry');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            散格合起來已經滿 1 整桶（<strong>{den} 格</strong>）囉！滿 {den} 格可以點油桶上方的「封箱整桶」打包，再算算共有幾整桶又幾格！
          </span>
        ),
      });
      return;
    }

    // 4. 分母填錯
    if (answerInput.denominator !== den) {
      markMistake(unit.id, stageMeta.id, 'wrong_denominator');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            看看透明油桶被平分成幾格？這台車每 1 整桶固定是 <strong>{den} 格</strong>，所以分母要維持 {den} 喔！
          </span>
        ),
      });
      return;
    }

    // 5. 減法時散格不夠減，且尚未點開足夠的整桶來抽油
    if (
      currentTask.mode === 'subtract' &&
      !tankMatches &&
      sealedCount > currentTask.expected.whole
    ) {
      markMistake(unit.id, stageMeta.id, 'need_open_barrel');
      triggerWiggle();
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            散格不夠減對不對？可以試著點一下<strong>「1 整桶」開蓋</strong>，露出裡面的油格後，再一格一格點擊把耗掉的油抽走喔！
          </span>
        ),
      });
      return;
    }

    // 6. 油桶上的油量還沒調整到正確格數
    if (!tankMatches) {
      markMistake(unit.id, stageMeta.id, 'tank_mismatch');
      triggerWiggle();
      setFeedback({
        tone: 'hint',
        text:
          currentTask.mode === 'add' ? (
            <span>
              油桶裡的油量還不太對喔！請直接點擊油桶裡的<strong>「空格」加滿油</strong>（點多了可點有油的格子抽回），調出正確油量再填答！
            </span>
          ) : (
            <span>
              油桶裡的油量還不太對喔！請直接點擊油桶裡<strong>「有油的格子」抽掉耗油</strong>（不夠減可點整桶開蓋），調好後再填答！
            </span>
          ),
      });
      return;
    }

    // 7. 油桶油量已經調對了，但填入的整數或分子還沒算對
    markMistake(unit.id, stageMeta.id, 'calculation_mismatch');
    setFeedback({
      tone: 'hint',
      text: (
        <span>
          油桶裡的油量已經調對囉！再仔細數數看：滿 <strong>{den} 格</strong>算 1 整桶（可按封箱整桶），共有幾整桶又幾格散油呢？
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
            stageLabel={`關卡 3｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={TASKS.length}
            title={currentTask.title}
            onStart={() => setShowMission(false)}
          >
            {currentTask.missionBody}
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 3：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            onBackToHub={onBackToHub}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={
        <>
          {/* 左側：僅提供中立的「重設油桶」按鈕，不提供一鍵自動加減動畫 */}
          <button
            id="btn-s3-reset-tank"
            type="button"
            disabled={stepSolved}
            onClick={handleResetBarrels}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm lg:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重設油桶</span>
          </button>

          {/* 右側：學生自行填入最終整數與分子／分母並確認送出 */}
          <div className="flex items-center gap-3">
            <FractionStepper
              idPrefix="s3-ans"
              value={answerInput}
              onChange={setAnswerInput}
              showWhole={true}
              maxWhole={6}
              maxNumerator={18}
            />

            {!stepSolved ? (
              <button
                id="btn-submit-stage3"
                type="button"
                onClick={handleCheckAnswer}
                className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>確認答案</span>
              </button>
            ) : (
              <button
                id="btn-next-step-stage3"
                type="button"
                onClick={handleAdvance}
                className="pit-btn px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-1.5 cursor-pointer animate-pack-pop whitespace-nowrap"
              >
                <span>{stepIdx < TASKS.length - 1 ? '下一題' : '領取過關祕訣'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div className="w-full bg-white rounded-3xl border-2 border-slate-300 px-5 py-3.5 flex flex-col lg:flex-row items-center justify-around gap-5">
        {/* 左側：純粹顯示題目算式與中立操作說明（不預先幫孩子算格數、不提前劇透解題步驟） */}
        <div className="flex flex-col items-center gap-3 text-center max-w-xs">
          <div
            data-testid="s3-equation-board"
            className="bg-slate-900 text-white rounded-2xl px-6 py-4 flex items-center gap-2 text-xl font-black shadow-sm"
          >
            {currentTask.initial.numerator === 0 ? (
              <span className="text-4xl tabular-nums-mono mx-1">{currentTask.initial.whole}</span>
            ) : (
              <Fraction
                whole={currentTask.initial.whole}
                numerator={currentTask.initial.numerator}
                denominator={den}
                size="xl"
                tone="light"
              />
            )}
            <span className="text-amber-300 text-3xl mx-1">
              {currentTask.mode === 'add' ? '＋' : '－'}
            </span>
            {currentTask.mode === 'add' ? (
              <Fraction
                whole={currentTask.addend.whole}
                numerator={currentTask.addend.numerator}
                denominator={den}
                size="xl"
                tone="light"
              />
            ) : (
              <Fraction
                whole={currentTask.subtrahend.whole}
                numerator={currentTask.subtrahend.numerator}
                denominator={den}
                size="xl"
                tone="light"
              />
            )}
            <span className="text-amber-300 text-3xl ml-1">＝ ？</span>
          </div>

          <p className="text-sm font-bold text-slate-600 leading-relaxed">
            點<strong>空格</strong>可加 1 格油，點<strong>有油的格子</strong>可抽掉 1 格油。
          </p>
        </div>

        {/* 右側：逐格可點擊增減油量的互動油桶工作台 */}
        <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 px-5 py-3">
          <InteractiveFuelWorkbench
            barrels={barrels}
            denominator={den}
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
