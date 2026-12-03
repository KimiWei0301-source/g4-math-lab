import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Minus, Package, PackageOpen, Plus } from 'lucide-react';
import { Fraction } from '../../../components/Fraction';
import { FractionStepper } from '../../../components/FractionStepper';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import { useProgress } from '../../../storage/ProgressContext';
import type { FractionValue } from '../../../types/fraction';
import {
  borrowOneBarrel,
  isBorrowAsTenMistake,
  isExactNotationMatch,
} from '../../../utils/fractionMath';
import { FuelBankDisplay } from '../components/FuelTank';
import { UNIT09_STAGES } from '../data/stages';
import type { StageProps } from './Stage1TankFiller';

interface AddTask {
  mode: 'add';
  id: string;
  title: string;
  initial: FractionValue;
  addend: FractionValue;
  expected: FractionValue;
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
  compactPrompt: React.ReactNode;
  missionBody: React.ReactNode;
}

type Stage3Task = AddTask | SubtractTask;

const TASKS: Stage3Task[] = [
  {
    mode: 'add',
    id: 's3-q1',
    title: '進站補油（同分母滿 1 進位加法）',
    initial: { whole: 1, numerator: 5, denominator: 6 },
    addend: { whole: 0, numerator: 4, denominator: 6 },
    expected: { whole: 2, numerator: 3, denominator: 6 },
    compactPrompt: (
      <span>
        剩 <Fraction whole={1} numerator={5} denominator={6} size="sm" tone="light" /> 桶，補進{' '}
        <Fraction numerator={4} denominator={6} size="sm" tone="light" /> 桶，先補油打包再填答案！
      </span>
    ),
    missionBody: (
      <>
        <p>
          賽車進站時還剩
          <Fraction whole={1} numerator={5} denominator={6} size="sm" />
          桶油，工程師再補進
          <Fraction numerator={4} denominator={6} size="sm" />
          桶油。
        </p>
        <p>點擊「開始補油」並把滿 6 格打包成整桶，看看最後共有幾桶油！</p>
      </>
    ),
  },
  {
    mode: 'subtract',
    id: 's3-q2',
    title: '衝刺耗油（不夠減向整數開桶借位）',
    initial: { whole: 3, numerator: 1, denominator: 6 },
    subtrahend: { whole: 1, numerator: 4, denominator: 6 },
    expected: { whole: 1, numerator: 3, denominator: 6 },
    compactPrompt: (
      <span>
        原有 <Fraction whole={3} numerator={1} denominator={6} size="sm" tone="light" /> 桶，耗掉{' '}
        <Fraction whole={1} numerator={4} denominator={6} size="sm" tone="light" /> 桶，跟著步驟抽油！
      </span>
    ),
    missionBody: (
      <>
        <p>
          賽車載有
          <Fraction whole={3} numerator={1} denominator={6} size="sm" />
          桶油，衝刺圈需要耗掉
          <Fraction whole={1} numerator={4} denominator={6} size="sm" />
          桶油。
        </p>
        <p>先抽掉 1 整桶，如果散格不夠抽 4 格，試試把其中 1 個整桶「開蓋倒油」！</p>
      </>
    ),
  },
  {
    mode: 'subtract',
    id: 's3-q3',
    title: '滿桶出發（整數減分數借位）',
    initial: { whole: 2, numerator: 0, denominator: 5 },
    subtrahend: { whole: 0, numerator: 3, denominator: 5 },
    expected: { whole: 1, numerator: 2, denominator: 5 },
    compactPrompt: (
      <span>
        滿載 <strong>2 整桶</strong>（每桶 5 格），耗掉{' '}
        <Fraction numerator={3} denominator={5} size="sm" tone="light" /> 桶，剩下幾桶油？
      </span>
    ),
    missionBody: (
      <>
        <p>
          賽車滿載 <strong>2 整桶</strong>油出發（每 1 整桶分成 <strong>5 格</strong>）。
        </p>
        <p>
          跑完測試賽耗掉
          <Fraction numerator={3} denominator={5} size="sm" />
          桶油，開蓋倒開 1 整桶後抽走 3 格，看看剩下幾桶油？
        </p>
      </>
    ),
  },
];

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

  // 油箱即時狀態
  const [tankState, setTankState] = useState<FractionValue>(TASKS[0].initial);
  const [addedDone, setAddedDone] = useState(false);
  const [packedDone, setPackedDone] = useState(false);
  const [subWholeDone, setSubWholeDone] = useState(false);
  const [subScatterDone, setSubScatterDone] = useState(false);
  const [wiggleScatter, setWiggleScatter] = useState(false);

  // 學生直式分數填答器
  const [answerInput, setAnswerInput] = useState<FractionValue>({
    whole: 0,
    numerator: 0,
    denominator: TASKS[0].initial.denominator,
  });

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
    setTankState(t.initial);
    setAddedDone(false);
    setPackedDone(false);
    setSubWholeDone(t.mode === 'subtract' ? t.subtrahend.whole === 0 : false);
    setSubScatterDone(false);
    setWiggleScatter(false);
    setAnswerInput({
      whole: 0,
      numerator: 0,
      denominator: t.initial.denominator,
    });
    setFeedback(null);
    setShowMission(true);
  };

  const triggerWiggle = () => {
    setWiggleScatter(false);
    window.setTimeout(() => setWiggleScatter(true), 10);
    window.setTimeout(() => setWiggleScatter(false), 550);
  };

  // 加法步驟 1：補進散油
  const handlePourAddend = () => {
    if (currentTask.mode !== 'add' || addedDone) return;
    const nextScatter = tankState.numerator + currentTask.addend.numerator;
    setTankState({ ...tankState, numerator: nextScatter });
    setAddedDone(true);
    setFeedback({
      tone: 'info',
      text: (
        <span>
          散格合起來變成 <strong>{nextScatter} 格</strong>了！已經超過 6 格，快按「滿桶封箱打包」合成新的一整桶！
        </span>
      ),
    });
  };

  // 加法步驟 2：滿桶打包
  const handlePackOverflow = () => {
    if (currentTask.mode !== 'add' || !addedDone || packedDone) return;
    const extraWhole = Math.floor(tankState.numerator / den);
    const rem = tankState.numerator % den;
    setTankState({
      whole: tankState.whole + extraWhole,
      numerator: rem,
      denominator: den,
    });
    setPackedDone(true);
    setFeedback({
      tone: 'info',
      text: (
        <span>
          6 格散油已封箱成 1 個新整桶！看著畫面有幾整桶、幾格散油，在下方填入答案吧！
        </span>
      ),
    });
  };

  // 減法步驟 A：抽掉整數桶
  const handleRemoveWhole = () => {
    if (currentTask.mode !== 'subtract' || subWholeDone) return;
    const nextWhole = tankState.whole - currentTask.subtrahend.whole;
    setTankState({ ...tankState, whole: nextWhole });
    setSubWholeDone(true);
    setFeedback({
      tone: 'info',
      text: (
        <span>
          已先抽掉 {currentTask.subtrahend.whole} 整桶，目前剩{' '}
          <Fraction whole={nextWhole} numerator={tankState.numerator} denominator={den} size="sm" tone="light" />{' '}
          桶。接著試試抽掉 {currentTask.subtrahend.numerator} 格散油！
        </span>
      ),
    });
  };

  // 減法步驟 B / D：嘗試抽掉散格油
  const handleRemoveScatter = () => {
    if (currentTask.mode !== 'subtract' || !subWholeDone || subScatterDone) return;
    const needCells = currentTask.subtrahend.numerator;
    if (tankState.numerator < needCells) {
      triggerWiggle();
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            散格只有 <strong>{tankState.numerator} 格</strong>，不夠抽{' '}
            <strong>{needCells} 格</strong>！點一下畫面上的<strong>金屬整桶（或開蓋倒油鈕）</strong>把 1 整桶倒出來吧！
          </span>
        ),
      });
      return;
    }

    const leftCells = tankState.numerator - needCells;
    setTankState({ ...tankState, numerator: leftCells });
    setSubScatterDone(true);
    setFeedback({
      tone: 'info',
      text: (
        <span>
          順利抽走 {needCells} 格散油！數數看油箱剩下幾整桶又幾格，在下方填入答案！
        </span>
      ),
    });
  };

  // 減法步驟 C：親手點擊 1 個整桶「開蓋倒油」借位
  const handleBorrowOpenBarrel = () => {
    if (currentTask.mode !== 'subtract' || !subWholeDone || subScatterDone) return;
    if (tankState.whole < 1 || tankState.numerator >= currentTask.subtrahend.numerator) return;
    const borrowed = borrowOneBarrel(tankState);
    setTankState(borrowed);
    setFeedback({
      tone: 'info',
      text: (
        <span>
          嘩啦！打開 1 整桶倒出 <strong>{den} 格</strong>，散格變成{' '}
          <strong>{borrowed.numerator} 格</strong>（目前油箱是{' '}
          <Fraction
            whole={borrowed.whole}
            numerator={borrowed.numerator}
            denominator={den}
            size="sm"
            tone="light"
          />{' '}
          桶）！現在可以抽掉 {currentTask.subtrahend.numerator} 格散油囉！
        </span>
      ),
    });
  };

  const operationCompleted =
    currentTask.mode === 'add' ? addedDone && packedDone : subWholeDone && subScatterDone;

  const handleCheckAnswer = () => {
    if (!operationCompleted) {
      setFeedback({
        tone: 'hint',
        text: <span>先按左邊的操作按鈕親手完成補油或抽油，看著油箱變化填答案更清楚喔！</span>,
      });
      return;
    }

    if (isExactNotationMatch(answerInput, currentTask.expected)) {
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            完全正確！答案就是{' '}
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

    if (
      currentTask.mode === 'subtract' &&
      isBorrowAsTenMistake(currentTask.initial, currentTask.subtrahend, answerInput)
    ) {
      markMistake(unit.id, stageMeta.id, 'borrow_as_10');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            記得看油桶規格喔！這台車 1 整桶只有 <strong>{den} 格</strong>，不是 10 格喔！看看上面油箱剩幾格？
          </span>
        ),
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, 'calculation_mismatch');
    setFeedback({
      tone: 'hint',
      text:
        answerInput.denominator !== den ? (
          <span>
            油桶規格沒變，每 1 整桶一樣是 <strong>{den} 格</strong>（分母是 {den}）喔！
          </span>
        ) : (
          <span>
            對照上方油箱數數看：現在有 <strong>{tankState.whole} 個整桶</strong>、
            <strong>{tankState.numerator} 格散油</strong>，再微調一下數字！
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

  const canBorrowNow =
    currentTask.mode === 'subtract' &&
    subWholeDone &&
    !subScatterDone &&
    tankState.whole >= 1 &&
    tankState.numerator < currentTask.subtrahend.numerator;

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
          {/* 左側油箱步驟操作鈕 */}
          <div className="flex items-center gap-2 flex-wrap">
            {currentTask.mode === 'add' ? (
              <>
                <button
                  id="btn-s3-pour"
                  type="button"
                  disabled={addedDone}
                  onClick={handlePourAddend}
                  className="pit-btn px-3.5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-35 text-slate-950 font-black text-sm lg:text-base shadow-[0_4px_0_#b45309] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>開始補油（＋{currentTask.addend.numerator} 格）</span>
                </button>
                <button
                  id="btn-s3-pack"
                  type="button"
                  disabled={!addedDone || packedDone}
                  onClick={handlePackOverflow}
                  className="pit-btn px-3.5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:opacity-35 text-white font-black text-sm lg:text-base shadow-[0_4px_0_#1e3a8a] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Package className="w-4 h-4" />
                  <span>滿桶打包</span>
                </button>
              </>
            ) : (
              <>
                {currentTask.subtrahend.whole > 0 && (
                  <button
                    id="btn-s3-sub-whole"
                    type="button"
                    disabled={subWholeDone}
                    onClick={handleRemoveWhole}
                    className="pit-btn px-3 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-900 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Minus className="w-4 h-4 stroke-[3]" />
                    <span>抽 {currentTask.subtrahend.whole} 整桶</span>
                  </button>
                )}

                {canBorrowNow && (
                  <button
                    id="btn-s3-open-barrel"
                    type="button"
                    onClick={handleBorrowOpenBarrel}
                    className="pit-btn px-3 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-[0_4px_0_#b45309] flex items-center gap-1 cursor-pointer animate-pack-pop whitespace-nowrap"
                  >
                    <PackageOpen className="w-4 h-4" />
                    <span>開蓋（1桶→{den}格）</span>
                  </button>
                )}

                <button
                  id="btn-s3-sub-scatter"
                  type="button"
                  disabled={!subWholeDone || subScatterDone}
                  onClick={handleRemoveScatter}
                  className="pit-btn px-3 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:opacity-35 text-white font-black text-sm shadow-[0_4px_0_#1e3a8a] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Minus className="w-4 h-4 stroke-[3]" />
                  <span>抽 {currentTask.subtrahend.numerator} 格散油</span>
                </button>
              </>
            )}
          </div>

          {/* 右側直式分數作答與確認鈕 */}
          <div className="flex items-center gap-3">
            <FractionStepper
              idPrefix="s3-ans"
              value={answerInput}
              onChange={setAnswerInput}
              showWhole={true}
              maxWhole={6}
              maxNumerator={15}
            />

            {!stepSolved ? (
              <button
                id="btn-submit-stage3"
                type="button"
                onClick={handleCheckAnswer}
                className="pit-btn px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base shadow-[0_4px_0_#065f46] flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>確認答案</span>
              </button>
            ) : (
              <button
                id="btn-next-step-stage3"
                type="button"
                onClick={handleAdvance}
                className="pit-btn px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base shadow-[0_4px_0_#991b1b] flex items-center gap-1.5 cursor-pointer animate-pack-pop"
              >
                <span>{stepIdx < TASKS.length - 1 ? '下一題' : '領取過關祕訣'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div className="w-full bg-white rounded-3xl border-2 border-slate-300 p-5 flex flex-col lg:flex-row items-center justify-around gap-5">
        {/* 左側算式與即時油表讀數 */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="bg-slate-900 text-white rounded-2xl px-5 py-3 flex items-center gap-2 text-xl font-black">
            {currentTask.initial.numerator === 0 ? (
              <span className="text-3xl tabular-nums-mono">{currentTask.initial.whole}</span>
            ) : (
              <Fraction
                whole={currentTask.initial.whole}
                numerator={currentTask.initial.numerator}
                denominator={den}
                size="lg"
                tone="light"
              />
            )}
            <span className="text-amber-300 text-2xl mx-1">
              {currentTask.mode === 'add' ? '＋' : '－'}
            </span>
            {currentTask.mode === 'add' ? (
              <Fraction
                whole={currentTask.addend.whole}
                numerator={currentTask.addend.numerator}
                denominator={den}
                size="lg"
                tone="light"
              />
            ) : (
              <Fraction
                whole={currentTask.subtrahend.whole}
                numerator={currentTask.subtrahend.numerator}
                denominator={den}
                size="lg"
                tone="light"
              />
            )}
            <span className="text-amber-300 text-2xl ml-1">＝ ？</span>
          </div>

          <div
            data-testid="s3-live-tank-readout"
            className="bg-amber-50 border-2 border-amber-300 rounded-2xl px-4 py-2 flex items-center gap-2"
          >
            <span className="text-sm font-extrabold text-amber-950">目前油箱狀態：</span>
            {tankState.numerator === 0 && tankState.whole > 0 ? (
              <span className="text-2xl font-black tabular-nums-mono text-amber-900">
                {tankState.whole} 整桶
              </span>
            ) : (
              <>
                <Fraction
                  whole={tankState.whole}
                  numerator={tankState.numerator}
                  denominator={den}
                  size="md"
                  tone="amber"
                  highlightPart={tankState.numerator > den ? 'numerator' : 'none'}
                />
                <span className="text-sm font-extrabold text-amber-950">桶</span>
              </>
            )}
          </div>
        </div>

        {/* 右側互動油桶與散格透明槽 */}
        <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 px-6 py-3.5 flex flex-col items-center gap-1.5">
          <div className="text-xs font-extrabold text-slate-600">
            1 整桶固定 ＝ <strong>{den} 格</strong>
            {canBorrowNow && (
              <span className="ml-2 text-amber-800 bg-amber-200 px-2 py-0.5 rounded-full">
                點擊發亮整桶即可開蓋倒出 {den} 格！
              </span>
            )}
          </div>
          <FuelBankDisplay
            wholeBarrels={tankState.whole}
            scatterCells={tankState.numerator}
            denominator={den}
            color="amber"
            compact={true}
            canOpenBarrel={canBorrowNow}
            onOpenBarrel={handleBorrowOpenBarrel}
            wiggleScatter={wiggleScatter}
            alwaysShowOneScatterTank={true}
          />
        </div>
      </div>
    </StageLayout>
  );
};
