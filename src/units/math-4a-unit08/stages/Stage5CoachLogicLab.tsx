import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { NumberPad } from '../../../components/NumberPad';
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
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { UNIT08_STAGES } from '../data/stages';
import {
  evaluateUnit08BudgetStrategy,
  generateUnit08Stage5DynamicRound,
  type BudgetEquipmentItem,
  type Unit08BudgetEvaluation,
  type Unit08Stage5DynamicQuestion,
  type Unit08Stage5DynamicRound,
} from '../utils/unit08QuestionGenerator';

const EquipmentIcon: React.FC<{ iconKey: BudgetEquipmentItem['iconKey'] }> = ({ iconKey }) => {
  const palette: Record<BudgetEquipmentItem['iconKey'], { bg: string; label: string }> = {
    ball: { bg: '#dc2626', label: '球' },
    glove: { bg: '#b45309', label: '套' },
    bottle: { bg: '#0284c7', label: '壺' },
    cap: { bg: '#15803d', label: '帽' },
    grip: { bg: '#7c3aed', label: '布' },
    wristband: { bg: '#0f766e', label: '腕' },
  };
  const info = palette[iconKey];
  return (
    <div
      aria-hidden="true"
      className="w-10 h-10 rounded-xl text-white font-black text-base flex items-center justify-center shrink-0 shadow-xs"
      style={{ backgroundColor: info.bg }}
    >
      {info.label}
    </div>
  );
};

function getU8TaskShortName(task: Unit08Stage5DynamicQuestion): string {
  switch (task.kind) {
    case 'question_asker':
      return '3 問猜真相';
    case 'contradiction_court':
      return '矛盾法庭';
    case 'debug_detective':
      return '紀錄員抓錯偵探';
    case 'reverse_blank':
      return '算式遮字倒推';
    case 'budget_strategy':
      return '球隊預算採買總監';
  }
}

export const Stage5CoachLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = UNIT08_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSignaturesRef = useRef<Set<string>>(new Set());
  const useSessionMemory = rngProp === undefined;
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<Unit08Stage5DynamicRound>(() => {
    const lastNewKind = useSessionMemory ? readLastNewThinkingKind(unit.id) : undefined;
    const next = generateUnit08Stage5DynamicRound(rng, { lastNewKind });
    if (useSessionMemory) writeLastNewThinkingKind(unit.id, next[0].kind);
    return next;
  });
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const thinking = useThinkingGameState(stepSolved);

  // 題型 1：菜鳥紀錄員抓錯偵探
  const [selectedStepIdx, setSelectedStepIdx] = useState<number | null>(null);
  const [selectedReasonId, setSelectedReasonId] = useState<string | null>(null);

  // 題型 2：算式遮字倒推解密
  const [blankInput, setBlankInput] = useState('');

  // 題型 3：球隊預算採買總監（送出前絕不自動加總金額）
  const [quantities, setQuantities] = useState<[number, number, number]>([0, 0, 0]);
  const [lastBudgetEval, setLastBudgetEval] = useState<Unit08BudgetEvaluation | null>(null);

  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask: Unit08Stage5DynamicQuestion = tasks[stepIdx];
  const nextTask = stepIdx < tasks.length - 1 ? tasks[stepIdx + 1] : null;

  const setupStep = (idx: number) => {
    setStepIdx(idx);
    setStepSolved(false);
    thinking.resetThinkingState();
    setSelectedStepIdx(null);
    setSelectedReasonId(null);
    setBlankInput('');
    setQuantities([0, 0, 0]);
    setLastBudgetEval(null);
    setFeedback(null);
    setShowMission(true);
  };

  const handleReplayNewRound = () => {
    prevSignaturesRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateUnit08Stage5DynamicRound(rng, {
      prevSignatures: prevSignaturesRef.current,
      lastNewKind: tasks[0].kind,
    });
    if (useSessionMemory) writeLastNewThinkingKind(unit.id, nextRound[0].kind);
    setTasks(nextRound);
    setShowRule(false);
    markStageEnter(unit.id, stageMeta.id);
    setupStep(0);
  };

  /* -------------------- 新題型 A：3 問猜真相 -------------------- */
  const handleCheckQuestionAsker = () => {
    if (currentTask.kind !== 'question_asker' || stepSolved) return;
    const ev = evaluateQuestionAskerGuess(currentTask, thinking.qaPickedId, thinking.qaAskedLog);
    if (ev.passed) {
      setStepSolved(true);
    } else {
      markMistake(unit.id, stageMeta.id, `u8_qa_${ev.reasonKey}`);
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
      markMistake(unit.id, stageMeta.id, `u8_cc_${ev.reasonKey}`);
    }
    setFeedback(buildContradictionCourtFeedback(currentTask, ev));
  };

  /* -------------------- 題型 1：菜鳥紀錄員抓錯偵探驗證 -------------------- */
  const handleCheckDebug = () => {
    if (currentTask.kind !== 'debug_detective' || stepSolved) return;

    if (selectedStepIdx === null || selectedReasonId === null) {
      markMistake(unit.id, stageMeta.id, 'u8_debug_incomplete');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            請先在左邊點選<strong>最先出錯的步驟</strong>，再到右邊選出<strong>真正講得通的原因</strong>，兩項都選好再送出喔！
          </span>
        ),
      });
      return;
    }

    const chosenReason = currentTask.reasons.find((r) => r.id === selectedReasonId);
    const stepOk = selectedStepIdx === currentTask.buggyStepIndex;
    const reasonOk = Boolean(chosenReason?.isCorrect);

    if (stepOk && reasonOk) {
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            總教練破案成功！抓出<strong>步驟 {currentTask.buggyStepIndex + 1}</strong> 的運算漏洞，正確算式是{' '}
            <strong>{currentTask.correctExprText}</strong>！
          </span>
        ),
      });
      return;
    }

    if (!stepOk) {
      markMistake(unit.id, stageMeta.id, `u8_debug_wrong_step_${currentTask.bugType}`);
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            再仔細檢查紀錄員的每一步！步驟 {selectedStepIdx + 1} 還不是最先出錯的地方，找找看哪一步開始違反四則運算順序！
          </span>
        ),
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, `u8_debug_wrong_reason_${currentTask.bugType}`);
    setFeedback({
      tone: 'hint',
      text: (
        <span>
          你抓對步驟囉！出錯的就是<strong>步驟 {currentTask.buggyStepIndex + 1}</strong>，再重看一次右邊 3 句理由，選出真正符合四則規則的那一句！
        </span>
      ),
    });
  };

  /* -------------------- 題型 2：算式遮字倒推解密驗證 -------------------- */
  const handleCheckBlank = () => {
    if (currentTask.kind !== 'reverse_blank' || stepSolved) return;

    if (blankInput.trim() === '') {
      markMistake(unit.id, stageMeta.id, 'u8_blank_empty');
      setFeedback({
        tone: 'hint',
        text: <span>請先用右邊數字鍵盤填入你倒推出的神秘數字 □，再按確認喔！</span>,
      });
      return;
    }

    const val = Number(blankInput);
    if (val === currentTask.answer) {
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            解密成功！把 <strong>□ ＝ {currentTask.answer}</strong> 帶回原式驗算完全吻合！
          </span>
        ),
      });
      return;
    }

    if (val === currentTask.commonWrongHintNumber) {
      markMistake(unit.id, stageMeta.id, `u8_blank_wrong_dir_${currentTask.pattern}`);
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            很接近囉，但最後一步倒推的方向反了！試著把你算出的 <strong>{val}</strong> 帶回「{currentTask.equationText}」驗算看看對不對！
          </span>
        ),
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, `u8_blank_error_${currentTask.pattern}`);
    setFeedback({
      tone: 'hint',
      text: <span>{currentTask.step1HintText}</span>,
    });
  };

  /* -------------------- 題型 3：球隊預算採買總監檢驗 -------------------- */
  const handleAdjustQty = (itemIdx: 0 | 1 | 2, delta: number) => {
    if (stepSolved) return;
    setLastBudgetEval(null);
    setQuantities((prev) => {
      const next: [number, number, number] = [...prev] as [number, number, number];
      next[itemIdx] = Math.max(0, Math.min(6, next[itemIdx] + delta));
      return next;
    });
  };

  const handleResetBudget = () => {
    if (stepSolved) return;
    setQuantities([0, 0, 0]);
    setLastBudgetEval(null);
    setFeedback(null);
  };

  const handleSubmitBudget = () => {
    if (currentTask.kind !== 'budget_strategy' || stepSolved) return;

    const evalRes = evaluateUnit08BudgetStrategy(currentTask, quantities);
    setLastBudgetEval(evalRes);

    if (evalRes.passed) {
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            採買清單完美過關！買了 <strong>{evalRes.distinctTypes} 種裝備</strong>，總花費{' '}
            <strong>{evalRes.totalCost} 元</strong>、找零 <strong>{evalRes.change} 元</strong>（預算內且不超過 {currentTask.maxChange} 元）！
          </span>
        ),
      });
      return;
    }

    if (evalRes.reasonKey === 'empty_cart') {
      markMistake(unit.id, stageMeta.id, 'u8_budget_empty');
      setFeedback({
        tone: 'hint',
        text: <span>採買車還是空的喔！先點擊各裝備的「＋」按鈕挑選至少 {currentTask.minDistinctItems} 種裝備再提交！</span>,
      });
      return;
    }

    if (evalRes.reasonKey === 'over_budget') {
      markMistake(unit.id, stageMeta.id, 'u8_budget_over');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            預算超支囉！這張清單總共 <strong>{evalRes.totalCost} 元</strong>，超過預算 {currentTask.budget} 元共{' '}
            <strong>{evalRes.totalCost - currentTask.budget} 元</strong>，試著減少幾件裝備再重算！
          </span>
        ),
      });
      return;
    }

    if (evalRes.reasonKey === 'too_few_types') {
      markMistake(unit.id, stageMeta.id, 'u8_budget_too_few_types');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            目前總花費 {evalRes.totalCost} 元在預算內，但只買了 <strong>{evalRes.distinctTypes} 種</strong>裝備！總教練要求至少買{' '}
            <strong>{currentTask.minDistinctItems} 種不同裝備</strong>喔！
          </span>
        ),
      });
      return;
    }

    // too_much_change
    markMistake(unit.id, stageMeta.id, 'u8_budget_too_much_change');
    setFeedback({
      tone: 'hint',
      text: (
        <span>
          這次花了 <strong>{evalRes.totalCost} 元</strong>，找零還有 <strong>{evalRes.change} 元</strong>（超過找零上限 {currentTask.maxChange} 元）！再多添購幾件裝備把預算善用起來吧！
        </span>
      ),
    });
  };

  const handleAdvance = () => {
    if (stepIdx < tasks.length - 1) {
      setupStep(stepIdx + 1);
    } else {
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  /* -------------------- 任務卡與精簡提示文案 -------------------- */
  const taskTitle =
    currentTask.kind === 'question_asker'
      ? `題型 ${stepIdx + 1}｜換你當發問者：3 問猜真相`
      : currentTask.kind === 'contradiction_court'
        ? `題型 ${stepIdx + 1}｜誰跟誰打架了？矛盾法庭`
        : currentTask.kind === 'debug_detective'
          ? `題型 ${stepIdx + 1}｜菜鳥紀錄員抓錯偵探`
          : currentTask.kind === 'reverse_blank'
            ? `題型 ${stepIdx + 1}｜算式遮字倒推解密`
            : '題型 3｜球隊預算採買總監（多重解法）';

  const compactPrompt =
    currentTask.kind === 'question_asker' ? (
      <span>
        最多問電腦 <strong>3 個問題</strong>！算式不代算、卡片不自動幫刪，自己點算式卡標記排除，隨時可「鎖定真相」！
      </span>
    ) : currentTask.kind === 'contradiction_court' ? (
      <span>
        4 張線索裡恰好有 <strong>2 張互相打架</strong>！先點出那 2 張，再選出「為什麼不能同時存在」的理由！
      </span>
    ) : currentTask.kind === 'debug_detective' ? (
      <span>
        菜鳥紀錄員算錯了！請先點出<strong>最先出錯的步驟</strong>，再選出<strong>真正講得通的原因</strong>！
      </span>
    ) : currentTask.kind === 'reverse_blank' ? (
      <span>{currentTask.story}</span>
    ) : (
      <span>
        總預算 <strong>{currentTask.budget} 元</strong>：至少買 <strong>{currentTask.minDistinctItems} 種不同裝備</strong>，不超支且找零不超過 <strong>{currentTask.maxChange} 元</strong>，自己算好再提交！
      </span>
    );

  const missionBody =
    currentTask.kind === 'question_asker' ? (
      <>
        <p>
          總教練從 6 張兩步驟併式卡中秘密挑了 1 張！你有 <strong>3 次發問額度</strong>，可以挑問題問電腦。
        </p>
        <p>
          電腦只答「是／不是」，<strong>不會自動代算或刪除卡片</strong>；請自己點擊卡片做灰化排除，隨時可按「鎖定真相」！
        </p>
      </>
    ) : currentTask.kind === 'contradiction_court' ? (
      <>
        <p>
          球場法庭收到 4 張關於四則算式的線索卡（A、B、C、D），其中<strong>恰好有 2 張互相矛盾</strong>、不可能同時成立！
        </p>
        <p>請先點選出互相打架的那 2 張卡片，再從 3 句白話理由中選出真正原因！</p>
      </>
    ) : currentTask.kind === 'debug_detective' ? (
      <>
        <p>菜鳥紀錄員交來一張四則計算單，但裡面藏了一個順序或括號大漏洞！</p>
        <p>
          請你當抓錯偵探：先點出<strong>最先出錯的步驟</strong>，再從 3 個選項選出<strong>真正講得通的原因</strong>！
        </p>
      </>
    ) : currentTask.kind === 'reverse_blank' ? (
      <>
        <p>{currentTask.story}</p>
        <p>
          遮字算式：<strong>{currentTask.equationText}</strong>。請用四則運算的順序逆向倒推出 □ 代表哪個正整數！
        </p>
      </>
    ) : (
      <>
        <p>
          球隊給你 <strong>{currentTask.budget} 元</strong>採買裝備！請同時滿足兩個條件：至少買{' '}
          <strong>{currentTask.minDistinctItems} 種不同裝備</strong>，且總價不超支、找零不超過{' '}
          <strong>{currentTask.maxChange} 元</strong>。
        </p>
        <p>
          這題有<strong>多種不同合法組合</strong>！按下提交前不會自動幫你算總價，請自己先乘再加算清楚再送出！
        </p>
      </>
    );

  const nextStepBtnLabel = nextTask
    ? `下一題：${getU8TaskShortName(nextTask)}`
    : '領取總教練冠軍金盃與祕訣';

  /* -------------------- 底部控制列 -------------------- */
  const bottomControls =
    currentTask.kind === 'question_asker' ? (
      <>
        <button
          id="btn-u8-s5-qa-reset"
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
            id="btn-submit-u8-stage5"
            type="button"
            onClick={handleCheckQuestionAsker}
            className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>鎖定真相</span>
          </button>
        ) : (
          <button
            id="btn-next-u8-stage5"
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
          id="btn-u8-s5-cc-reset"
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
            id="btn-submit-u8-stage5"
            type="button"
            onClick={handleCheckContradiction}
            className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Scale className="w-5 h-5" />
            <span>宣判矛盾真相</span>
          </button>
        ) : (
          <button
            id="btn-next-u8-stage5"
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
          id="btn-u8-s5-debug-reset"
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
            id="btn-submit-u8-stage5"
            type="button"
            onClick={handleCheckDebug}
            className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Search className="w-5 h-5 stroke-[2.75]" />
            <span>確認偵探報告</span>
          </button>
        ) : (
          <button
            id="btn-next-u8-stage5"
            type="button"
            onClick={handleAdvance}
            className="pit-btn px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-1.5 cursor-pointer animate-pack-pop whitespace-nowrap"
          >
            <span>{nextStepBtnLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </>
    ) : currentTask.kind === 'reverse_blank' ? (
      <>
        <button
          id="btn-u8-s5-blank-reset"
          type="button"
          disabled={stepSolved}
          onClick={() => {
            setBlankInput('');
            setFeedback(null);
          }}
          className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm lg:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>清空輸入</span>
        </button>

        {!stepSolved ? (
          <button
            id="btn-submit-u8-stage5"
            type="button"
            onClick={handleCheckBlank}
            className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>確認神秘數字</span>
          </button>
        ) : (
          <button
            id="btn-next-u8-stage5"
            type="button"
            onClick={handleAdvance}
            className="pit-btn px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#991b1b] flex items-center gap-1.5 cursor-pointer animate-pack-pop whitespace-nowrap"
          >
            <span>{nextStepBtnLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </>
    ) : (
      <>
        <button
          id="btn-u8-s5-budget-reset"
          type="button"
          disabled={stepSolved}
          onClick={handleResetBudget}
          className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm lg:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>清空採買車</span>
        </button>

        {!stepSolved ? (
          <button
            id="btn-submit-u8-stage5"
            type="button"
            onClick={handleSubmitBudget}
            className="pit-btn px-7 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-base lg:text-lg shadow-[0_4px_0_#92400e] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <ShoppingCart className="w-5 h-5 stroke-[2.5]" />
            <span>提交採買清單</span>
          </button>
        ) : (
          <button
            id="btn-finish-u8-stage5"
            type="button"
            onClick={handleAdvance}
            className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
          >
            <span>領取總教練冠軍金盃與祕訣</span>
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
            hubLabel={unit.hubLabel}
            ruleHeading="總教練的一句話祕訣"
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
          accentTheme="emerald"
          idPrefix="u8-qa"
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
            <div className="w-full flex flex-col items-center justify-center gap-1 py-1">
              <div
                className={`w-full rounded-xl border-2 px-1.5 py-2 text-xs xl:text-base font-black tabular-nums-mono leading-tight break-words ${
                  st.eliminated
                    ? 'bg-slate-200 border-slate-300 text-slate-500'
                    : 'bg-slate-900 border-emerald-600/80 text-white'
                }`}
              >
                {cand.payload.exprText}
              </div>
              <span className="text-[10px] font-bold text-slate-500">兩步驟併式（不代算）</span>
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
          accentTheme="emerald"
          idPrefix="u8-cc"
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

      {/* ==================== 題型 1：菜鳥紀錄員抓錯偵探 ==================== */}
      {currentTask.kind === 'debug_detective' && (
        <div
          data-question-signature={currentTask.signature}
          data-testid="u8-stage5-debug-board"
          className="w-full flex flex-col gap-2.5"
        >
          <div className="bg-slate-900 text-white rounded-2xl px-5 py-2.5 border-2 border-slate-800 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3 text-base lg:text-xl font-black">
              <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-2.5 py-1 rounded-lg shrink-0">
                <ShieldAlert className="w-4 h-4" />
                紀錄員算式單
              </span>
              <span className="tabular-nums-mono">{currentTask.problemTitle}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {/* 左：菜鳥紀錄員 3 步做法 */}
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
                      id={`btn-u8-s5-step-${sIdx}`}
                      data-testid={`u8-s5-step-${sIdx}`}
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
                      <p className="text-sm lg:text-base font-bold text-slate-900 leading-relaxed">
                        {step.body}
                      </p>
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
                      id={`btn-u8-s5-${reason.id}`}
                      data-testid={`u8-s5-${reason.id}`}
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
                        <p className="text-sm lg:text-base font-bold text-slate-900 leading-relaxed">
                          {reason.text}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 題型 2：算式遮字倒推解密 ==================== */}
      {currentTask.kind === 'reverse_blank' && (
        <div
          data-question-signature={currentTask.signature}
          data-testid="u8-stage5-blank-board"
          className="w-full bg-white rounded-3xl border-2 border-slate-300 px-5 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
        >
          <div className="lg:col-span-7 space-y-3">
            <div className="bg-slate-900 text-white rounded-2xl p-5 border-2 border-slate-800 space-y-3 text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                <span>球場密碼計分板（找出神秘數字 □）</span>
              </div>

              <div
                data-testid="u8-s5-blank-equation"
                className="text-2xl xl:text-4xl font-black tracking-wide tabular-nums-mono py-2 whitespace-nowrap"
              >
                {currentTask.equationText.split('□').map((part, idx, arr) => (
                  <React.Fragment key={idx}>
                    {part}
                    {idx < arr.length - 1 && (
                      <span className="inline-block px-2.5 py-0.5 mx-0.5 rounded-xl bg-amber-400 text-slate-950 border-2 border-amber-200">
                        {stepSolved ? currentTask.answer : '□'}
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="bg-emerald-50/70 border-2 border-emerald-200 rounded-2xl px-4 py-3 text-sm lg:text-base font-bold text-slate-800 leading-relaxed">
              {currentTask.story}
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-50 rounded-2xl border-2 border-slate-200 p-3.5 flex flex-col items-center gap-3">
            <div className="w-full rounded-xl border-2 border-amber-500 bg-white px-4 py-2.5 flex items-center justify-between">
              <span className="text-base font-black text-slate-700">神秘數字 □ ＝</span>
              <span
                data-testid="u8-s5-blank-display"
                className="text-2xl font-black tabular-nums-mono text-slate-950"
              >
                {blankInput === '' ? '？' : blankInput}
              </span>
            </div>

            <NumberPad
              idPrefix="u8-s5-blank-pad"
              value={blankInput}
              onChange={setBlankInput}
              disabled={stepSolved}
              enableKeyboard={!showMission && !showRule && !stepSolved}
              onEnter={handleCheckBlank}
              compact={true}
            />
          </div>
        </div>
      )}

      {/* ==================== 題型 3：球隊預算採買總監（非唯一解） ==================== */}
      {currentTask.kind === 'budget_strategy' && (
        <div
          data-question-signature={currentTask.signature}
          data-testid="u8-stage5-budget-board"
          className="w-full flex flex-col gap-3"
        >
          {/* 頂部預算與雙限制條件看板（送出前絕不自動加總花費） */}
          <div className="bg-slate-900 text-white rounded-2xl px-5 py-3 border-2 border-slate-800 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="bg-emerald-600 text-white text-sm lg:text-base font-black px-3 py-1 rounded-xl">
                球隊總預算：{currentTask.budget} 元
              </span>
              <span className="bg-amber-400/20 border border-amber-400 text-amber-200 text-xs lg:text-sm font-black px-3 py-1 rounded-xl">
                條件 1：至少買 {currentTask.minDistinctItems} 種不同裝備
              </span>
              <span className="bg-amber-400/20 border border-amber-400 text-amber-200 text-xs lg:text-sm font-black px-3 py-1 rounded-xl">
                條件 2：不超支，且找零不超過 {currentTask.maxChange} 元
              </span>
            </div>

            <span className="text-xs font-extrabold text-slate-300">
              提交前不自動加總金額，自己算好再送出！
            </span>
          </div>

          {/* 3 張棒球裝備採買卡片 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {currentTask.items.map((item, idx) => {
              const qty = quantities[idx];
              const itemIndex = idx as 0 | 1 | 2;
              return (
                <div
                  key={item.id}
                  data-testid={`u8-budget-card-${idx}`}
                  className={`bg-white rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 transition-colors ${
                    qty > 0 ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <EquipmentIcon iconKey={item.iconKey} />
                    <div>
                      <div className="text-base lg:text-lg font-black text-slate-900">
                        {item.name}
                      </div>
                      <div className="text-sm font-extrabold text-emerald-800 tabular-nums-mono">
                        每件 {item.price} 元
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-slate-100 rounded-xl p-1.5 border border-slate-200">
                    <button
                      id={`btn-u8-budget-dec-${idx}`}
                      data-testid={`u8-budget-dec-${idx}`}
                      type="button"
                      disabled={stepSolved || qty <= 0}
                      aria-label={`減少 1 件${item.name}`}
                      onClick={() => handleAdjustQty(itemIndex, -1)}
                      className="touch-target w-12 h-12 rounded-xl bg-white hover:bg-slate-200 disabled:opacity-35 border-2 border-slate-300 flex items-center justify-center text-slate-900 cursor-pointer"
                    >
                      <Minus className="w-5 h-5 stroke-[2.75]" />
                    </button>

                    <div className="text-center">
                      <div
                        data-testid={`u8-budget-qty-${idx}`}
                        className="text-2xl font-black tabular-nums-mono text-slate-950 leading-none"
                      >
                        {qty}
                      </div>
                      <div className="text-[11px] font-bold text-slate-500 mt-0.5">件</div>
                    </div>

                    <button
                      id={`btn-u8-budget-inc-${idx}`}
                      data-testid={`u8-budget-inc-${idx}`}
                      type="button"
                      disabled={stepSolved || qty >= 6}
                      aria-label={`增加 1 件${item.name}`}
                      onClick={() => handleAdjustQty(itemIndex, 1)}
                      className="touch-target w-12 h-12 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-35 text-white border-2 border-emerald-700 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-5 h-5 stroke-[2.75]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 僅於送出後顯示實際檢核帳單（送出前完全隱藏，絕不代算） */}
          {lastBudgetEval && (
            <div
              data-testid="u8-budget-checkout-report"
              className={`rounded-2xl border-2 px-5 py-2.5 flex items-center justify-between gap-4 flex-wrap text-sm lg:text-base font-black ${
                lastBudgetEval.passed
                  ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                  : 'bg-amber-50 border-amber-400 text-amber-950'
              }`}
            >
              <span>
                檢核結果：共選 <strong>{lastBudgetEval.distinctTypes} 種</strong>裝備，總花費{' '}
                <strong className="tabular-nums-mono">{lastBudgetEval.totalCost} 元</strong>
              </span>
              <span className="tabular-nums-mono">
                {lastBudgetEval.change >= 0
                  ? `剩餘找零：${lastBudgetEval.change} 元`
                  : `超出預算：${Math.abs(lastBudgetEval.change)} 元`}
              </span>
            </div>
          )}
        </div>
      )}
    </StageLayout>
  );
};
