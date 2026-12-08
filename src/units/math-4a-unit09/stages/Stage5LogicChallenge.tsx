import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Flame,
  Flag,
  Leaf,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Fraction } from '../../../components/Fraction';
import { FractionStepper } from '../../../components/FractionStepper';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { StageLayout } from '../../../components/StageLayout';
import {
  buildContradictionCourtFeedback,
  buildQuestionAskerFeedback,
  ContradictionCourtGame,
  evaluateContradictionCourt,
  evaluateQuestionAskerGuess,
  QuestionAskerGame,
  readLastNewThinkingKind,
  useThinkingGameState,
  writeLastNewThinkingKind,
} from '../../../components/thinking';
import { useProgress } from '../../../storage/ProgressContext';
import type { FractionValue } from '../../../types/fraction';
import {
  isEquivalentSameDenominator,
  packToMixed,
  toTotalCells,
} from '../../../utils/fractionMath';
import { F1CarTrack } from '../components/F1CarTrack';
import {
  InteractiveFuelWorkbench,
  type InteractiveBarrelState,
} from '../components/FuelTank';
import { UNIT09_STAGES } from '../data/stages';
import {
  evaluateStage5Strategy,
  generateUnit09Stage5DynamicRound,
  type LapDriveMode,
  type RichMathSegment,
  type Unit09Stage5DynamicQuestion,
  type Unit09Stage5DynamicRound,
} from '../utils/questionGenerator';
import type { StageProps } from './Stage1TankFiller';

function createEmptyScratchBarrels(taskId: string, barrelCount: number): InteractiveBarrelState[] {
  return Array.from({ length: barrelCount }).map((_, idx) => ({
    id: `${taskId}-scratch-${idx}`,
    filledCells: 0,
    sealed: false,
  }));
}

interface RichMathTextProps {
  segments: RichMathSegment[];
  fractionSize?: 'sm' | 'md' | 'lg';
  tone?: 'default' | 'light' | 'emerald';
}

const RichMathText: React.FC<RichMathTextProps> = ({
  segments,
  fractionSize = 'sm',
  tone = 'default',
}) => {
  return (
    <span className="inline leading-relaxed">
      {segments.map((seg, idx) => {
        if (seg.kind === 'text') {
          return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
        }
        if (seg.kind === 'strong') {
          return (
            <strong key={idx} className="font-black">
              {seg.text}
            </strong>
          );
        }
        return (
          <span key={idx} className="inline-flex items-center align-middle mx-0.5">
            <Fraction
              whole={seg.value.whole}
              numerator={seg.value.numerator}
              denominator={seg.value.denominator}
              size={fractionSize}
              tone={tone}
            />
          </span>
        );
      })}
    </span>
  );
};

function getU9TaskShortName(task: Unit09Stage5DynamicQuestion): string {
  switch (task.kind) {
    case 'question_asker':
      return '3 問猜真相';
    case 'contradiction_court':
      return '矛盾法庭';
    case 'debug_detective':
      return '工程師抓錯偵探';
    case 'reverse_deduction':
      return '賽道逆向倒推';
    case 'pit_strategy':
      return '進站策略總監';
  }
}

export const Stage5LogicChallenge: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = UNIT09_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSignaturesRef = useRef<Set<string>>(new Set());
  const useSessionMemory = rngProp === undefined;
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<Unit09Stage5DynamicRound>(() => {
    const lastNewKind = useSessionMemory ? readLastNewThinkingKind(unit.id) : undefined;
    const next = generateUnit09Stage5DynamicRound(rng, { lastNewKind });
    if (useSessionMemory) writeLastNewThinkingKind(unit.id, next[0].kind);
    return next;
  });
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const thinking = useThinkingGameState(stepSolved);

  // 題型 1：菜鳥工程師抓錯偵探
  const [selectedStepIdx, setSelectedStepIdx] = useState<number | null>(null);
  const [selectedReasonId, setSelectedReasonId] = useState<string | null>(null);

  // 題型 2 & 3 共用：自由草稿油箱（不自動計算答案，純輔助思考）
  const [scratchBarrels, setScratchBarrels] = useState<InteractiveBarrelState[]>([]);

  // 題型 2：賽道逆向倒推填答
  const [reverseInput, setReverseInput] = useState<FractionValue>(() => ({
    whole: 0,
    numerator: 0,
    denominator: tasks[1].denominator,
  }));

  // 題型 3：進站策略總監每圈模式與賽道動畫狀態
  const [lapModes, setLapModes] = useState<LapDriveMode[]>([]);
  const [trackStatus, setTrackStatus] = useState<'idle' | 'sputter_lap1' | 'warning' | 'finish'>(
    'idle'
  );
  const [trackStopLap, setTrackStopLap] = useState<number | undefined>(undefined);
  const [trackBadgeText, setTrackBadgeText] = useState<string | undefined>(undefined);

  // 預設 null：完全不預先劇透提示，答錯才出現對應溫和引導
  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask: Unit09Stage5DynamicQuestion = tasks[stepIdx];
  const nextTask = stepIdx < tasks.length - 1 ? tasks[stepIdx + 1] : null;
  const den =
    currentTask.kind === 'debug_detective' ||
    currentTask.kind === 'reverse_deduction' ||
    currentTask.kind === 'pit_strategy'
      ? currentTask.denominator
      : 4;

  const setupStep = (t: Unit09Stage5DynamicQuestion, idx: number) => {
    setStepIdx(idx);
    setStepSolved(false);
    thinking.resetThinkingState();
    setSelectedStepIdx(null);
    setSelectedReasonId(null);
    setTrackStatus('idle');
    setTrackStopLap(undefined);
    setTrackBadgeText(undefined);
    setFeedback(null);
    setShowMission(true);

    if (t.kind === 'reverse_deduction') {
      setReverseInput({ whole: 0, numerator: 0, denominator: t.denominator });
      setScratchBarrels(createEmptyScratchBarrels(t.id, t.scratchBarrelCount));
      setLapModes([]);
    } else if (t.kind === 'pit_strategy') {
      setScratchBarrels(createEmptyScratchBarrels(t.id, t.barrelCount));
      setLapModes(Array.from({ length: t.totalLaps }, () => 'eco'));
    } else {
      setScratchBarrels([]);
      setLapModes([]);
    }
  };

  const handleReplayNewRound = () => {
    prevSignaturesRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateUnit09Stage5DynamicRound(rng, {
      prevSignatures: prevSignaturesRef.current,
      lastNewKind: tasks[0].kind,
    });
    if (useSessionMemory) writeLastNewThinkingKind(unit.id, nextRound[0].kind);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    setupStep(nextRound[0], 0);
  };

  /* -------------------- 新題型 A：3 問猜真相 -------------------- */
  const handleCheckQuestionAsker = () => {
    if (currentTask.kind !== 'question_asker' || stepSolved) return;
    const ev = evaluateQuestionAskerGuess(currentTask, thinking.qaPickedId, thinking.qaAskedLog);
    if (ev.passed) {
      setStepSolved(true);
    } else {
      markMistake(unit.id, stageMeta.id, `u9_qa_${ev.reasonKey}`);
    }
    setFeedback(buildQuestionAskerFeedback(currentTask, thinking.qaPickedId, ev));
  };

  /* -------------------- 新題型 B：矛盾法庭 -------------------- */
  const handleCheckContradiction = () => {
    if (currentTask.kind !== 'contradiction_court' || stepSolved) return;
    const ev = evaluateContradictionCourt(
      currentTask,
      thinking.ccSelectedClues,
      thinking.ccSelectedReasonId
    );
    if (ev.passed) {
      setStepSolved(true);
    } else {
      markMistake(unit.id, stageMeta.id, `u9_cc_${ev.reasonKey}`);
    }
    setFeedback(buildContradictionCourtFeedback(currentTask, ev));
  };

  /* -------------------- 自由草稿油箱逐格點擊處理 -------------------- */
  const handleScratchCellAction = (barrelIdx: number, action: 'fill' | 'drain') => {
    if (stepSolved) return;
    setScratchBarrels((prev) =>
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

  const handleScratchOpenBarrel = (barrelIdx: number) => {
    if (stepSolved) return;
    setScratchBarrels((prev) =>
      prev.map((b, idx) => (idx === barrelIdx ? { ...b, sealed: false, filledCells: den } : b))
    );
  };

  const handleScratchSealBarrel = (barrelIdx: number) => {
    if (stepSolved) return;
    setScratchBarrels((prev) =>
      prev.map((b, idx) =>
        idx === barrelIdx && b.filledCells === den ? { ...b, sealed: true } : b
      )
    );
  };

  const handleClearScratch = () => {
    if (stepSolved) return;
    const count =
      currentTask.kind === 'reverse_deduction'
        ? currentTask.scratchBarrelCount
        : currentTask.kind === 'pit_strategy'
          ? currentTask.barrelCount
          : 0;
    setScratchBarrels(createEmptyScratchBarrels(currentTask.id, count));
  };

  /* -------------------- 題型 1：菜鳥工程師抓錯偵探驗證 -------------------- */
  const handleCheckDebug = () => {
    if (currentTask.kind !== 'debug_detective' || stepSolved) return;

    if (selectedStepIdx === null || selectedReasonId === null) {
      markMistake(unit.id, stageMeta.id, 'debug_incomplete');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            請先在左邊點選<strong>最先出錯的步驟</strong>，再到右邊選出<strong>講得通的原因</strong>，兩項都選好再送出喔！
          </span>
        ),
      });
      return;
    }

    const chosenReason = currentTask.reasons.find((r) => r.id === selectedReasonId);
    const stepCorrect = selectedStepIdx === currentTask.buggyStepIndex;
    const reasonCorrect = Boolean(chosenReason?.isCorrect);

    if (stepCorrect && reasonCorrect) {
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            神探總監破案成功！抓出<strong>步驟 {currentTask.buggyStepIndex + 1}</strong> 的邏輯漏洞，正確答案應該是{' '}
            <Fraction
              whole={currentTask.correctAnswer.whole}
              numerator={currentTask.correctAnswer.numerator}
              denominator={currentTask.correctAnswer.denominator}
              size="sm"
              tone="emerald"
            />{' '}
            桶！
          </span>
        ),
      });
      return;
    }

    if (!stepCorrect) {
      markMistake(unit.id, stageMeta.id, `debug_wrong_step_${currentTask.bugType}`);
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            再仔細檢查菜鳥工程師的每一步喔！步驟 {selectedStepIdx + 1} 不是最先出錯的地方，找找看哪一步開始違反了分數的規則！
          </span>
        ),
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, `debug_wrong_reason_${currentTask.bugType}`);
    setFeedback({
      tone: 'hint',
      text: (
        <span>
          你抓對了！出錯的就是<strong>步驟 {currentTask.buggyStepIndex + 1}</strong>，不過右邊的原因再想一下：1 整桶有{' '}
          <strong>{den} 格</strong>，這一步到底是哪個觀念搞錯了呢？
        </span>
      ),
    });
  };

  /* -------------------- 題型 2：賽道逆向倒推驗證 -------------------- */
  const handleCheckReverse = () => {
    if (currentTask.kind !== 'reverse_deduction' || stepSolved) return;

    const { expected, initialFuel, remainingFuel, laps } = currentTask;
    const isExactWhole =
      expected.numerator === 0 &&
      reverseInput.whole === expected.whole &&
      reverseInput.numerator === 0;
    const matched = isExactWhole || isEquivalentSameDenominator(reverseInput, expected);

    if (matched) {
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            逆向推理完全精準！
            {currentTask.subType === 'find_per_lap' ? (
              <>
                平均每跑 1 圈消耗{' '}
                <Fraction
                  whole={expected.whole}
                  numerator={expected.numerator}
                  denominator={den}
                  size="sm"
                  tone="emerald"
                />{' '}
                桶油！
              </>
            ) : (
              <>
                出發前原本裝了{' '}
                <Fraction
                  whole={expected.whole}
                  numerator={expected.numerator}
                  denominator={den}
                  size="sm"
                  tone="emerald"
                />{' '}
                桶油！
              </>
            )}
          </span>
        ),
      });
      return;
    }

    // 1. 分母錯誤
    if (!isExactWhole && reverseInput.denominator !== den) {
      markMistake(unit.id, stageMeta.id, 'reverse_wrong_denominator');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            先看這台車的油桶規格喔！1 整桶平分成 <strong>{den} 格</strong>，倒推過程分母還是{' '}
            <strong>{den}</strong> 不會改變！
          </span>
        ),
      });
      return;
    }

    const studentCells = toTotalCells(reverseInput);
    const initialCells = toTotalCells(initialFuel);
    const remCells = toTotalCells(remainingFuel);
    const totalUsedCells = initialCells - remCells;

    if (currentTask.subType === 'find_per_lap') {
      if (studentCells === totalUsedCells) {
        markMistake(unit.id, stageMeta.id, 'reverse_forgot_divide_laps');
        setFeedback({
          tone: 'hint',
          text: (
            <span>
              很接近囉！你算出的是 <strong>{laps} 圈總共</strong>用掉的油量，題目問的是平均
              <strong>每 1 圈</strong>耗油多少，再平分成 {laps} 份算看看！
            </span>
          ),
        });
        return;
      }

      if (studentCells === initialCells + remCells) {
        markMistake(unit.id, stageMeta.id, 'reverse_wrong_direction');
        setFeedback({
          tone: 'hint',
          text: (
            <span>
              出發前的油比跑完後剩下的多，想知道「這 {laps} 圈一共用掉多少油」，要從出發油量裡
              <strong>減去</strong>剩下的油量喔！
            </span>
          ),
        });
        return;
      }

      markMistake(unit.id, stageMeta.id, 'reverse_per_lap_error');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            試試看兩步倒推：先用右邊草稿油箱點出出發油量、扣掉剩下的油，看看一共用掉幾格，再平分給{' '}
            <strong>{laps} 圈</strong>！
          </span>
        ),
      });
      return;
    }

    // find_initial 診斷
    if (studentCells === totalUsedCells) {
      markMistake(unit.id, stageMeta.id, 'reverse_forgot_add_remaining');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            你已經算出 <strong>{laps} 圈用掉的油量</strong>囉！別忘了油箱裡還剩下{' '}
            <Fraction
              whole={remainingFuel.whole}
              numerator={remainingFuel.numerator}
              denominator={den}
              size="sm"
            />{' '}
            桶，合起來才是出發前原本的油量！
          </span>
        ),
      });
      return;
    }

    if (studentCells === Math.abs(totalUsedCells - remCells)) {
      markMistake(unit.id, stageMeta.id, 'reverse_subtracted_instead_of_add');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            出發前原本的油量一定比剩下的更多！把跑完 {laps} 圈用掉的油，跟最後剩下的油
            <strong>加起來</strong>才對喔！
          </span>
        ),
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, 'reverse_initial_error');
    setFeedback({
      tone: 'hint',
      text: (
        <span>
          可以善用右邊的草稿油箱：先點出 <strong>{laps} 圈</strong>消耗的油量，再把剩下的油量也點進去，一起數數看原本有幾桶！
        </span>
      ),
    });
  };

  /* -------------------- 題型 3：進站策略總監賽事檢驗 -------------------- */
  const handleToggleLapMode = (lapIdx: number) => {
    if (stepSolved || currentTask.kind !== 'pit_strategy') return;
    setTrackStatus('idle');
    setTrackStopLap(undefined);
    setTrackBadgeText(undefined);
    setLapModes((prev) =>
      prev.map((mode, idx) => (idx === lapIdx ? (mode === 'sprint' ? 'eco' : 'sprint') : mode))
    );
  };

  const handleResetStrategy = () => {
    if (stepSolved || currentTask.kind !== 'pit_strategy') return;
    setLapModes(Array.from({ length: currentTask.totalLaps }, () => 'eco'));
    setTrackStatus('idle');
    setTrackStopLap(undefined);
    setTrackBadgeText(undefined);
    setFeedback(null);
  };

  const handleRunStrategyInspection = () => {
    if (currentTask.kind !== 'pit_strategy' || stepSolved) return;

    const result = evaluateStage5Strategy(currentTask, lapModes);
    const usedMixed = packToMixed(result.usedCells, den);
    const remainingMixed =
      result.remainingCells >= 0 ? packToMixed(result.remainingCells, den) : null;

    if (result.passed) {
      setTrackStatus('finish');
      setTrackStopLap(undefined);
      setTrackBadgeText(undefined);
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            策略檢驗大成功！這套 <strong>{result.sprintCount} 圈衝刺</strong> 方案共耗油{' '}
            <Fraction
              whole={usedMixed.whole}
              numerator={usedMixed.numerator}
              denominator={den}
              size="sm"
              tone="emerald"
            />{' '}
            桶，完賽後還剩{' '}
            {remainingMixed && result.remainingCells > 0 ? (
              <Fraction
                whole={remainingMixed.whole}
                numerator={remainingMixed.numerator}
                denominator={den}
                size="sm"
                tone="emerald"
              />
            ) : (
              <strong>0</strong>
            )}{' '}
            桶，完美達標！
          </span>
        ),
      });
      return;
    }

    if (result.reasonKey === 'out_of_fuel') {
      markMistake(unit.id, stageMeta.id, 'strategy_out_of_fuel');
      setTrackStatus('sputter_lap1');
      setTrackStopLap(result.stoppedAtLap);
      setTrackBadgeText(`噗噗…跑到第 ${result.stoppedAtLap} 圈沒油停下啦！`);
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            這套策略總共需要{' '}
            <Fraction
              whole={usedMixed.whole}
              numerator={usedMixed.numerator}
              denominator={den}
              size="sm"
            />{' '}
            桶油，超過油箱上限 <strong>{currentTask.capacityWhole} 整桶</strong>，第{' '}
            {result.stoppedAtLap} 圈就沒油了！試著把幾圈換成「省油模式」再檢驗看看！
          </span>
        ),
      });
      return;
    }

    if (result.reasonKey === 'reserve_too_low') {
      markMistake(unit.id, stageMeta.id, 'strategy_reserve_too_low');
      setTrackStatus('warning');
      setTrackStopLap(currentTask.totalLaps);
      setTrackBadgeText('雖然跑完全程，但備用油不夠喔！');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            這套策略耗油{' '}
            <Fraction
              whole={usedMixed.whole}
              numerator={usedMixed.numerator}
              denominator={den}
              size="sm"
            />{' '}
            桶，完賽只剩{' '}
            {remainingMixed && result.remainingCells > 0 ? (
              <Fraction
                whole={remainingMixed.whole}
                numerator={remainingMixed.numerator}
                denominator={den}
                size="sm"
              />
            ) : (
              <strong>0</strong>
            )}{' '}
            桶，未達至少保留{' '}
            <Fraction
              numerator={currentTask.minReserveFuel.numerator}
              denominator={den}
              size="sm"
            />{' '}
            桶備用油的條件！試著多安排幾圈「省油模式」喔！
          </span>
        ),
      });
      return;
    }

    // too_few_sprints
    markMistake(unit.id, stageMeta.id, 'strategy_too_few_sprints');
    setTrackStatus('warning');
    setTrackStopLap(currentTask.totalLaps);
    setTrackBadgeText(`衝刺只有 ${result.sprintCount} 圈，還不夠快喔！`);
    setFeedback({
      tone: 'hint',
      text: (
        <span>
          油量很省（只用{' '}
          <Fraction
            whole={usedMixed.whole}
            numerator={usedMixed.numerator}
            denominator={den}
            size="sm"
          />{' '}
          桶），但目前只選了 <strong>{result.sprintCount} 圈</strong>衝刺，總監要求至少要{' '}
          <strong>{currentTask.minSprintLaps} 圈</strong>衝刺模式！點擊幾圈切換成衝刺試試看！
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

  /* -------------------- 任務卡與頂部精簡提示文案 -------------------- */
  const taskTitle =
    currentTask.kind === 'question_asker'
      ? `題型 ${stepIdx + 1}｜換你當發問者：3 問猜真相`
      : currentTask.kind === 'contradiction_court'
        ? `題型 ${stepIdx + 1}｜誰跟誰打架了？矛盾法庭`
        : currentTask.kind === 'debug_detective'
          ? `題型 ${stepIdx + 1}｜菜鳥工程師抓錯偵探`
          : currentTask.kind === 'reverse_deduction'
            ? `題型 ${stepIdx + 1}｜賽道逆向倒推`
            : '題型 3｜進站策略總監（多重解法）';

  const compactPrompt =
    currentTask.kind === 'question_asker' ? (
      <span>
        最多問電腦 <strong>3 個問題</strong>！電腦只答「是／不是」不自動幫刪，自己點油箱分數卡標記排除，隨時可「鎖定真相」！
      </span>
    ) : currentTask.kind === 'contradiction_court' ? (
      <span>
        4 張油箱線索裡恰好有 <strong>2 張互相打架</strong>！先點出那 2 張，再選出「為什麼不能同時存在」的理由！
      </span>
    ) : currentTask.kind === 'debug_detective' ? (
      <span>
        菜鳥工程師這題算錯了！請先點出<strong>最先出錯的步驟</strong>，再選出<strong>真正講得通的原因</strong>！
      </span>
    ) : currentTask.kind === 'reverse_deduction' ? (
      currentTask.subType === 'find_per_lap' ? (
        <span>
          出發時有{' '}
          <Fraction
            whole={currentTask.initialFuel.whole}
            numerator={currentTask.initialFuel.numerator}
            denominator={den}
            size="sm"
            tone="light"
          />{' '}
          桶，跑完 <strong>{currentTask.laps} 圈</strong>剩{' '}
          <Fraction
            whole={currentTask.remainingFuel.whole}
            numerator={currentTask.remainingFuel.numerator}
            denominator={den}
            size="sm"
            tone="light"
          />{' '}
          桶，請倒推平均每圈耗油幾桶！
        </span>
      ) : (
        <span>
          每圈耗油{' '}
          <Fraction
            whole={currentTask.perLapFuel.whole}
            numerator={currentTask.perLapFuel.numerator}
            denominator={den}
            size="sm"
            tone="light"
          />{' '}
          桶，跑 <strong>{currentTask.laps} 圈</strong>後剩{' '}
          <Fraction
            whole={currentTask.remainingFuel.whole}
            numerator={currentTask.remainingFuel.numerator}
            denominator={den}
            size="sm"
            tone="light"
          />{' '}
          桶，請倒推出發前原本有幾桶油！
        </span>
      )
    ) : (
      <span>
        油箱上限 <strong>{currentTask.capacityWhole} 桶</strong>（{currentTask.totalLaps} 圈賽事），請點選每圈切換「衝刺／省油」，自己算清楚再按「啟動賽事檢驗」！
      </span>
    );

  const missionBody =
    currentTask.kind === 'question_asker' ? (
      <>
        <p>
          總監從 6 張同分母油箱分數卡中秘密挑了 1 張！你有 <strong>3 次發問額度</strong>，可以挑問題問電腦。
        </p>
        <p>
          電腦只答「是／不是」，<strong>不會自動幫你刪除卡片</strong>；請自己點擊卡片做灰化排除，隨時可按「鎖定真相」！
        </p>
      </>
    ) : currentTask.kind === 'contradiction_court' ? (
      <>
        <p>
          維修站法庭收到 4 張關於分數油箱的線索卡（A、B、C、D），其中<strong>恰好有 2 張互相矛盾</strong>、不可能同時成立！
        </p>
        <p>請先點選出互相打架的那 2 張卡片，再從 3 句白話理由中選出真正原因！</p>
      </>
    ) : currentTask.kind === 'debug_detective' ? (
      <>
        <p>菜鳥工程師剛交出一份油量計算單，但裡面藏著一個分數觀念漏洞！</p>
        <p>
          請你當抓錯偵探：先點出<strong>最先出錯的那一步</strong>，再從 3 個選項中選出<strong>真正講得通的原因</strong>！
        </p>
      </>
    ) : currentTask.kind === 'reverse_deduction' ? (
      currentTask.subType === 'find_per_lap' ? (
        <>
          <p>
            賽車出發前裝了{' '}
            <Fraction
              whole={currentTask.initialFuel.whole}
              numerator={currentTask.initialFuel.numerator}
              denominator={den}
              size="sm"
            />{' '}
            桶油，連續跑完 <strong>{currentTask.laps} 圈</strong>後，油箱還剩{' '}
            <Fraction
              whole={currentTask.remainingFuel.whole}
              numerator={currentTask.remainingFuel.numerator}
              denominator={den}
              size="sm"
            />{' '}
            桶。
          </p>
          <p>請倒推平均每跑 1 圈消耗多少桶油？畫面右邊提供可點擊的草稿油箱幫你思考，再自行填入答案！</p>
        </>
      ) : (
        <>
          <p>
            這台車每跑 1 圈消耗{' '}
            <Fraction
              whole={currentTask.perLapFuel.whole}
              numerator={currentTask.perLapFuel.numerator}
              denominator={den}
              size="sm"
            />{' '}
            桶油，跑完 <strong>{currentTask.laps} 圈</strong>後油箱裡還剩下{' '}
            <Fraction
              whole={currentTask.remainingFuel.whole}
              numerator={currentTask.remainingFuel.numerator}
              denominator={den}
              size="sm"
            />{' '}
            桶。
          </p>
          <p>請倒推出發前原本裝了幾桶油？可以用右邊的草稿油箱點格子幫忙思考，再自行填入答案！</p>
        </>
      )
    ) : (
      <>
        <p>
          本場賽事共 <strong>{currentTask.totalLaps} 圈</strong>，油箱最大容量{' '}
          <strong>{currentTask.capacityWhole} 整桶</strong>。衝刺模式每圈耗{' '}
          <Fraction numerator={currentTask.sprintFuel.numerator} denominator={den} size="sm" />{' '}
          桶、省油模式每圈耗{' '}
          <Fraction numerator={currentTask.ecoFuel.numerator} denominator={den} size="sm" /> 桶。
        </p>
        <p>
          請點擊每一圈安排你的專屬策略（不只一種解法！），自己算清楚不超標後按下「啟動賽事檢驗」！
        </p>
      </>
    );

  const nextStepBtnLabel = nextTask
    ? `下一題：${getU9TaskShortName(nextTask)}`
    : '領取總監金盃與祕訣';

  /* -------------------- 底部控制區 -------------------- */
  const bottomControls =
    currentTask.kind === 'question_asker' ? (
      <>
        <button
          id="btn-s5-qa-reset"
          type="button"
          disabled={stepSolved}
          onClick={() => {
            thinking.clearQaMarks();
            setFeedback(null);
          }}
          className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm lg:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>清除排除標記</span>
        </button>

        {!stepSolved ? (
          <button
            id="btn-submit-stage5"
            type="button"
            onClick={handleCheckQuestionAsker}
            className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>鎖定真相</span>
          </button>
        ) : (
          <button
            id="btn-next-step-stage5"
            type="button"
            onClick={handleAdvance}
            className="pit-btn px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-1.5 cursor-pointer animate-pack-pop whitespace-nowrap"
          >
            <span>{nextStepBtnLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </>
    ) : currentTask.kind === 'contradiction_court' ? (
      <>
        <button
          id="btn-s5-cc-reset"
          type="button"
          disabled={stepSolved}
          onClick={() => {
            thinking.resetCcSelection();
            setFeedback(null);
          }}
          className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm lg:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>重選線索與理由</span>
        </button>

        {!stepSolved ? (
          <button
            id="btn-submit-stage5"
            type="button"
            onClick={handleCheckContradiction}
            className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Scale className="w-5 h-5" />
            <span>宣判矛盾真相</span>
          </button>
        ) : (
          <button
            id="btn-next-step-stage5"
            type="button"
            onClick={handleAdvance}
            className="pit-btn px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-1.5 cursor-pointer animate-pack-pop whitespace-nowrap"
          >
            <span>{nextStepBtnLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </>
    ) : currentTask.kind === 'debug_detective' ? (
      <>
        <button
          id="btn-s5-debug-reset"
          type="button"
          disabled={stepSolved}
          onClick={() => {
            setSelectedStepIdx(null);
            setSelectedReasonId(null);
            setFeedback(null);
          }}
          className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm lg:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>重選答案</span>
        </button>

        {!stepSolved ? (
          <button
            id="btn-submit-stage5"
            type="button"
            onClick={handleCheckDebug}
            className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Search className="w-5 h-5 stroke-[2.75]" />
            <span>確認偵探報告</span>
          </button>
        ) : (
          <button
            id="btn-next-step-stage5"
            type="button"
            onClick={handleAdvance}
            className="pit-btn px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-1.5 cursor-pointer animate-pack-pop whitespace-nowrap"
          >
            <span>{nextStepBtnLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </>
    ) : currentTask.kind === 'reverse_deduction' ? (
      <>
        <button
          id="btn-s5-clear-scratch"
          type="button"
          disabled={stepSolved}
          onClick={handleClearScratch}
          className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm lg:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Trash2 className="w-4 h-4" />
          <span>清空草稿油箱</span>
        </button>

        <div className="flex items-center gap-3">
          <FractionStepper
            idPrefix="s5-rev-ans"
            value={reverseInput}
            onChange={setReverseInput}
            showWhole={true}
            maxWhole={5}
            maxNumerator={32}
            maxDenominator={12}
          />

          {!stepSolved ? (
            <button
              id="btn-submit-stage5"
              type="button"
              onClick={handleCheckReverse}
              className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-5 h-5 stroke-[3]" />
              <span>確認答案</span>
            </button>
          ) : (
            <button
              id="btn-next-step-stage5"
              type="button"
              onClick={handleAdvance}
              className="pit-btn px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-1.5 cursor-pointer animate-pack-pop whitespace-nowrap"
            >
              <span>{nextStepBtnLabel}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </>
    ) : (
      <>
        <div className="flex items-center gap-2">
          <button
            id="btn-s5-reset-strategy"
            type="button"
            disabled={stepSolved}
            onClick={handleResetStrategy}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重設策略</span>
          </button>

          <button
            id="btn-s5-clear-scratch"
            type="button"
            disabled={stepSolved}
            onClick={handleClearScratch}
            className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-35 text-slate-700 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4" />
            <span>清空草稿</span>
          </button>
        </div>

        {!stepSolved ? (
          <button
            id="btn-submit-stage5"
            type="button"
            onClick={handleRunStrategyInspection}
            className="pit-btn px-7 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-base lg:text-lg shadow-[0_4px_0_#92400e] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Flag className="w-5 h-5 stroke-[2.75]" />
            <span>啟動賽事檢驗</span>
          </button>
        ) : (
          <button
            id="btn-finish-stage5"
            type="button"
            onClick={handleAdvance}
            className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
          >
            <span>領取總監金盃與祕訣</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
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
            stageLabel={`關卡 5｜${stageMeta.title}`}
            stepCurrent={stepIdx + 1}
            stepTotal={tasks.length}
            title={taskTitle}
            onStart={() => setShowMission(false)}
          >
            {missionBody}
          </MissionCard>
        ) : showRule ? (
          <RuleBanner
            stageTitle={`關卡 5：${stageMeta.title}`}
            ruleSummary={stageMeta.ruleSummary}
            badge={stageMeta.badge}
            onBackToHub={onBackToHub}
            onReplayNewRound={handleReplayNewRound}
            onNextStage={onNextStage}
          />
        ) : null
      }
      bottomControls={bottomControls}
    >
      {/* ==================== 新題型 A：換你當發問者（3 問猜真相） ==================== */}
      {currentTask.kind === 'question_asker' && (
        <QuestionAskerGame
          question={currentTask}
          askedLog={thinking.qaAskedLog}
          eliminatedIds={thinking.qaEliminatedIds}
          pickedCandidateId={thinking.qaPickedId}
          solved={stepSolved}
          accentTheme="crimson"
          idPrefix="u9-qa"
          onAskQuestion={(pid) => {
            thinking.askQuestion(currentTask, pid);
            setFeedback(null);
          }}
          onToggleEliminate={(cid) => {
            thinking.toggleQaEliminate(cid);
            setFeedback(null);
          }}
          onPickCandidate={(cid) => {
            thinking.pickQaCandidate(cid);
            setFeedback(null);
          }}
          renderCandidate={(cand, st) => (
            <div className="flex items-center justify-center gap-1 py-1">
              <Fraction
                whole={cand.payload.value.whole}
                numerator={cand.payload.value.numerator}
                denominator={cand.payload.value.denominator}
                size="md"
                tone={st.revealedWinner ? 'emerald' : st.eliminated ? 'default' : 'crimson'}
              />
              <span className="text-xs font-black text-slate-600">桶</span>
            </div>
          )}
        />
      )}

      {/* ==================== 新題型 B：誰跟誰打架了？（矛盾法庭） ==================== */}
      {currentTask.kind === 'contradiction_court' && (
        <ContradictionCourtGame
          question={currentTask}
          selectedClueIds={thinking.ccSelectedClues}
          selectedReasonId={thinking.ccSelectedReasonId}
          solved={stepSolved}
          accentTheme="crimson"
          idPrefix="u9-cc"
          onToggleClue={(cid) => {
            thinking.toggleCcClue(cid);
            setFeedback(null);
          }}
          onSelectReason={(rid) => {
            thinking.selectCcReason(rid);
            setFeedback(null);
          }}
        />
      )}

      {/* ==================== 題型 1：菜鳥工程師抓錯偵探 ==================== */}
      {currentTask.kind === 'debug_detective' && (
        <div
          data-question-signature={currentTask.signature}
          data-testid="stage5-debug-board"
          className="w-full flex flex-col gap-2.5"
        >
          {/* 題目條 */}
          <div className="bg-slate-900 text-white rounded-2xl px-5 py-2.5 border-2 border-slate-800 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3 text-lg lg:text-xl font-black">
              <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-2.5 py-1 rounded-lg">
                <ShieldAlert className="w-4 h-4" />
                菜鳥計算題目
              </span>
              <RichMathText
                segments={currentTask.problemSegments}
                fractionSize="md"
                tone="light"
              />
            </div>
            <span className="text-xs font-extrabold bg-slate-800 border border-slate-700 text-amber-300 px-3 py-1 rounded-full whitespace-nowrap">
              這台車 1 整桶 ＝ {den} 格
            </span>
          </div>

          {/* 左右雙欄：步驟選擇 + 理由選擇 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {/* 左：菜鳥工程師的 3 步解法 */}
            <div className="bg-white rounded-2xl border-2 border-slate-300 p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-slate-900">
                  第一步｜點出最先出錯的步驟
                </h2>
                <span className="text-xs font-bold text-slate-500">共 3 步</span>
              </div>

              <div className="flex flex-col gap-2">
                {currentTask.steps.map((step, sIdx) => {
                  const isSelected = selectedStepIdx === sIdx;
                  const isSolvedBug = stepSolved && sIdx === currentTask.buggyStepIndex;
                  return (
                    <button
                      key={step.stepNumber}
                      id={`btn-s5-step-${sIdx}`}
                      data-testid={`s5-step-${sIdx}`}
                      type="button"
                      disabled={stepSolved}
                      onClick={() => setSelectedStepIdx(sIdx)}
                      className={`touch-target w-full text-left rounded-2xl border-2 px-3.5 py-2.5 transition-all cursor-pointer disabled:cursor-default ${
                        isSolvedBug
                          ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                          : isSelected
                            ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300'
                            : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-xs font-black px-2 py-0.5 rounded-md ${
                            isSolvedBug
                              ? 'bg-emerald-600 text-white'
                              : isSelected
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-slate-800 text-white'
                          }`}
                        >
                          步驟 {step.stepNumber}
                        </span>
                        <span className="text-xs font-extrabold text-slate-700">{step.title}</span>
                      </div>
                      <div className="text-sm lg:text-base font-bold text-slate-900">
                        <RichMathText segments={step.segments} fractionSize="sm" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 右：3 句白話理由 */}
            <div className="bg-white rounded-2xl border-2 border-slate-300 p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-slate-900">
                  第二步｜選出真正講得通的原因
                </h2>
                <span className="text-xs font-bold text-slate-500">三選一</span>
              </div>

              <div className="flex flex-col gap-2">
                {currentTask.reasons.map((reason, rIdx) => {
                  const isSelected = selectedReasonId === reason.id;
                  const isSolvedCorrect = stepSolved && reason.isCorrect;
                  const letter = ['A', 'B', 'C'][rIdx];
                  return (
                    <button
                      key={reason.id}
                      id={`btn-s5-${reason.id}`}
                      data-testid={`s5-${reason.id}`}
                      type="button"
                      disabled={stepSolved}
                      onClick={() => setSelectedReasonId(reason.id)}
                      className={`touch-target w-full text-left rounded-2xl border-2 px-3.5 py-2.5 transition-all cursor-pointer disabled:cursor-default ${
                        isSolvedCorrect
                          ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                          : isSelected
                            ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-300'
                            : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`mt-0.5 text-xs font-black w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                            isSolvedCorrect
                              ? 'bg-emerald-600 text-white'
                              : isSelected
                                ? 'bg-sky-600 text-white'
                                : 'bg-slate-700 text-white'
                          }`}
                        >
                          {letter}
                        </span>
                        <div className="text-sm lg:text-base font-bold text-slate-900">
                          <RichMathText segments={reason.segments} fractionSize="sm" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 題型 2：賽道逆向倒推 ==================== */}
      {currentTask.kind === 'reverse_deduction' && (
        <div
          data-question-signature={currentTask.signature}
          data-testid="stage5-reverse-board"
          className="w-full bg-white rounded-3xl border-2 border-slate-300 px-4 py-3 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] items-center gap-4"
        >
          {/* 左側：賽道已知線索卡 */}
          <div className="space-y-2.5 min-w-0">
            <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-2.5 border-2 border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-2.5 py-1 rounded-lg">
                  <Sparkles className="w-3.5 h-3.5" />
                  賽道儀表紀錄
                </span>
                <span className="text-xs font-extrabold text-amber-300">
                  1 整桶 ＝ {den} 格
                </span>
              </div>

              <div className="space-y-2 text-base lg:text-lg font-bold">
                {/* 線索 1：出發前油量 */}
                <div className="flex items-center justify-between bg-slate-800 rounded-xl px-3.5 py-2 border border-slate-700">
                  <span className="text-slate-300 text-sm font-extrabold">出發前原本油量</span>
                  {currentTask.subType === 'find_per_lap' ? (
                    <span className="inline-flex items-center gap-1.5 font-black text-white">
                      <Fraction
                        whole={currentTask.initialFuel.whole}
                        numerator={currentTask.initialFuel.numerator}
                        denominator={den}
                        size="md"
                        tone="light"
                      />
                      <span>桶</span>
                    </span>
                  ) : (
                    <span className="bg-amber-400 text-slate-950 font-black px-3 py-0.5 rounded-lg text-base">
                      ？ 桶（要找的答案）
                    </span>
                  )}
                </div>

                {/* 線索 2：行駛圈數與每圈耗油 */}
                <div className="flex items-center justify-between bg-slate-800 rounded-xl px-3.5 py-2 border border-slate-700">
                  <span className="text-slate-300 text-sm font-extrabold">
                    跑了 {currentTask.laps} 圈・每圈耗油
                  </span>
                  {currentTask.subType === 'find_initial' ? (
                    <span className="inline-flex items-center gap-1.5 font-black text-white">
                      <Fraction
                        whole={currentTask.perLapFuel.whole}
                        numerator={currentTask.perLapFuel.numerator}
                        denominator={den}
                        size="md"
                        tone="light"
                      />
                      <span>桶 × {currentTask.laps} 圈</span>
                    </span>
                  ) : (
                    <span className="bg-amber-400 text-slate-950 font-black px-3 py-0.5 rounded-lg text-base">
                      ？ 桶 × {currentTask.laps} 圈
                    </span>
                  )}
                </div>

                {/* 線索 3：完賽剩餘油量 */}
                <div className="flex items-center justify-between bg-slate-800 rounded-xl px-3.5 py-2 border border-slate-700">
                  <span className="text-slate-300 text-sm font-extrabold">完賽後剩餘油量</span>
                  <span className="inline-flex items-center gap-1.5 font-black text-emerald-300">
                    <Fraction
                      whole={currentTask.remainingFuel.whole}
                      numerator={currentTask.remainingFuel.numerator}
                      denominator={den}
                      size="md"
                      tone="light"
                    />
                    <span>桶</span>
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs lg:text-sm font-bold text-slate-600 px-1">
              右邊是自由草稿油箱：點<strong>空格</strong>加 1 格油、點<strong>有油的格子</strong>抽掉 1 格油，可自由畫圖輔助思考，再自行在下方填答！
            </p>
          </div>

          {/* 右側：自由草稿油箱 */}
          <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 px-3.5 py-2 flex flex-col items-center justify-center gap-1.5">
            <span className="text-xs font-extrabold text-slate-600">
              自由草稿油箱（輔助思考，不會自動算答案）
            </span>
            <InteractiveFuelWorkbench
              idPrefix="s5-scratch"
              barrels={scratchBarrels}
              denominator={den}
              color="blue"
              compact={true}
              orientation={den >= 6 ? 'horizontal' : 'vertical'}
              disabled={stepSolved}
              onCellAction={handleScratchCellAction}
              onOpenBarrel={handleScratchOpenBarrel}
              onSealBarrel={handleScratchSealBarrel}
            />
          </div>
        </div>
      )}

      {/* ==================== 題型 3：進站策略總監（多條件決策） ==================== */}
      {currentTask.kind === 'pit_strategy' && (
        <div
          data-question-signature={currentTask.signature}
          data-testid="stage5-strategy-board"
          className="w-full flex flex-col gap-1.5"
        >
          <F1CarTrack
            totalLaps={currentTask.totalLaps}
            currentLaps={stepSolved ? currentTask.totalLaps : 0}
            status={trackStatus}
            stopLap={trackStopLap}
            statusBadgeText={trackBadgeText}
            bodyColor="#b45309"
          />

          <div className="w-full bg-white rounded-3xl border-2 border-slate-300 px-4 py-2.5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            {/* 左側：條件卡片 ＋ 每圈模式切換按鈕 */}
            <div className="flex flex-col gap-2 min-w-0">
              <div className="bg-slate-900 text-white rounded-2xl px-3.5 py-2.5 space-y-2 border-2 border-slate-800">
                <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-md font-black">
                    油箱上限：{currentTask.capacityWhole} 整桶（每桶 {den} 格）
                  </span>
                  <span className="text-slate-300">共 {currentTask.totalLaps} 圈賽事</span>
                </div>

                {/* 兩種模式耗油規格 */}
                <div className="grid grid-cols-2 gap-2 text-xs lg:text-sm font-extrabold">
                  <div className="bg-red-950/70 border border-red-500/60 rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1 text-red-200 whitespace-nowrap">
                      <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                      衝刺模式
                    </span>
                    <span className="inline-flex items-center gap-1 text-white whitespace-nowrap">
                      <span>每圈</span>
                      <Fraction
                        numerator={currentTask.sprintFuel.numerator}
                        denominator={den}
                        size="sm"
                        tone="light"
                      />
                      <span>桶</span>
                    </span>
                  </div>

                  <div className="bg-emerald-950/70 border border-emerald-500/60 rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1 text-emerald-200 whitespace-nowrap">
                      <Leaf className="w-4 h-4 text-emerald-400 shrink-0" />
                      省油模式
                    </span>
                    <span className="inline-flex items-center gap-1 text-white whitespace-nowrap">
                      <span>每圈</span>
                      <Fraction
                        numerator={currentTask.ecoFuel.numerator}
                        denominator={den}
                        size="sm"
                        tone="light"
                      />
                      <span>桶</span>
                    </span>
                  </div>
                </div>

                {/* 動態總監限制條件 */}
                <div className="bg-amber-500/20 border border-amber-400/70 rounded-xl px-3 py-1.5 text-xs lg:text-sm font-black text-amber-200 flex items-center gap-1.5 flex-wrap">
                  <span>總監限制：</span>
                  {currentTask.constraintType === 'min_sprint' ? (
                    <span>
                      油量不超過 {currentTask.capacityWhole} 桶，且至少安排{' '}
                      <strong className="text-white">{currentTask.minSprintLaps} 圈</strong>衝刺模式！
                    </span>
                  ) : (
                    <span className="inline-flex items-center flex-wrap gap-1">
                      <span>完賽至少保留</span>
                      <Fraction
                        numerator={currentTask.minReserveFuel.numerator}
                        denominator={den}
                        size="sm"
                        tone="light"
                      />
                      <span>
                        桶備用油，且至少{' '}
                        <strong className="text-white">{currentTask.minSprintLaps} 圈</strong>衝刺模式！
                      </span>
                    </span>
                  )}
                </div>
              </div>

              {/* 4～5 圈點選切換區（按送出前絕不自動加總耗油量） */}
              <div className="space-y-1">
                <div className="text-xs font-extrabold text-slate-600 flex items-center justify-between px-0.5">
                  <span>點擊各圈切換「衝刺／省油」策略：</span>
                  <span className="text-slate-500">自己算好再按檢驗</span>
                </div>

                <div className="flex items-stretch gap-1.5">
                  {lapModes.map((mode, idx) => {
                    const isSprint = mode === 'sprint';
                    const lapFuel = isSprint ? currentTask.sprintFuel : currentTask.ecoFuel;
                    return (
                      <button
                        key={idx}
                        id={`btn-s5-lap-${idx}`}
                        data-testid={`s5-lap-${idx}`}
                        data-mode={mode}
                        type="button"
                        disabled={stepSolved}
                        onClick={() => handleToggleLapMode(idx)}
                        className={`touch-target flex-1 min-w-[64px] min-h-[82px] rounded-2xl border-2 px-1.5 py-1.5 flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer disabled:cursor-default ${
                          isSprint
                            ? 'bg-red-50 hover:bg-red-100 border-red-500 text-red-950 shadow-[0_3px_0_#b91c1c]'
                            : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-500 text-emerald-950 shadow-[0_3px_0_#047857]'
                        }`}
                      >
                        <span className="text-[11px] font-black text-slate-600">第 {idx + 1} 圈</span>
                        <span className="inline-flex items-center gap-0.5 text-xs font-black">
                          {isSprint ? (
                            <Flame className="w-3.5 h-3.5 text-red-600 shrink-0" />
                          ) : (
                            <Leaf className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          )}
                          <span>{isSprint ? '衝刺' : '省油'}</span>
                        </span>
                        <Fraction numerator={lapFuel.numerator} denominator={den} size="sm" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 右側：上限草稿油箱（自由點擊計算，不會幫孩子代算） */}
            <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 px-3 py-1.5 flex flex-col items-center justify-center gap-1">
              <span className="text-xs font-extrabold text-slate-600">
                草稿油箱（上限 {currentTask.capacityWhole} 桶・自行點格估算）
              </span>
              <InteractiveFuelWorkbench
                idPrefix="s5-strat-scratch"
                barrels={scratchBarrels}
                denominator={den}
                color="amber"
                compact={true}
                orientation={den >= 6 ? 'horizontal' : 'vertical'}
                disabled={stepSolved}
                onCellAction={handleScratchCellAction}
                onOpenBarrel={handleScratchOpenBarrel}
                onSealBarrel={handleScratchSealBarrel}
              />
            </div>
          </div>
        </div>
      )}
    </StageLayout>
  );
};
