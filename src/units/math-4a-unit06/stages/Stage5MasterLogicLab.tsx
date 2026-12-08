import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Ban,
  Check,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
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
import { samePoint, type GridPoint } from '../../../utils/triangleGeometry';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import {
  InteractivePegboard,
  ReferenceMiniPegboard,
} from '../components/InteractivePegboard';
import { MiniShieldPreview } from '../components/VectorShieldCanvas';
import { UNIT06_STAGES } from '../data/stages';
import {
  evaluateUnit06MasterPegboard,
  generateUnit06Stage5DynamicRound,
  type ClueShieldCard,
  type Unit06Stage5DynamicQuestion,
  type Unit06Stage5DynamicRound,
} from '../utils/unit06QuestionGenerator';

function describeCardRawEvidence(card: ClueShieldCard): { sidesLine: string; angleLine: string } {
  const displaySides = card.sides.map((s) => (Number.isInteger(s) ? `${s}` : '9.9')).join('・');
  const angleLine =
    card.angleType === 'right'
      ? '含 90° 直角'
      : card.angleType === 'obtuse'
        ? '最大角 ＞ 90°'
        : '三角皆 ＜ 90°';
  return {
    sidesLine: `三邊：${displaySides}`,
    angleLine,
  };
}

function getU6TaskShortName(task: Unit06Stage5DynamicQuestion): string {
  switch (task.kind) {
    case 'question_asker':
      return '3 問猜真相';
    case 'contradiction_court':
      return '矛盾法庭';
    case 'myth_detective':
      return '菜鳥訓練家抓錯偵探';
    case 'clue_elimination':
      return '神秘護盾線索推理';
    case 'pegboard_director':
      return '釘板多條件鍛造';
  }
}

export const Stage5MasterLogicLab: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng: rngProp,
}) => {
  const stageMeta = UNIT06_STAGES[4];
  const { markStageEnter, markMistake, markComplete } = useProgress();
  const prevSignaturesRef = useRef<Set<string>>(new Set());
  const useSessionMemory = rngProp === undefined;
  const rng = rngProp ?? Math.random;

  const [tasks, setTasks] = useState<Unit06Stage5DynamicRound>(() => {
    const lastNewKind = useSessionMemory ? readLastNewThinkingKind(unit.id) : undefined;
    const next = generateUnit06Stage5DynamicRound(rng, { lastNewKind });
    if (useSessionMemory) writeLastNewThinkingKind(unit.id, next[0].kind);
    return next;
  });
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);

  const thinking = useThinkingGameState(stepSolved);

  // 題型 1：菜鳥訓練家抓錯偵探
  const [selectedVerdict, setSelectedVerdict] = useState<boolean | null>(null);
  const [selectedReasonId, setSelectedReasonId] = useState<string | null>(null);

  // 題型 2：神秘護盾線索推理（排除法）
  const [eliminatedIds, setEliminatedIds] = useState<Set<string>>(() => new Set());
  const [pickedCardId, setPickedCardId] = useState<string | null>(null);

  // 題型 3：釘板多條件鍛造總監（開放式非唯一解）
  const [pegPoints, setPegPoints] = useState<GridPoint[]>([]);
  const [wigglePeg, setWigglePeg] = useState(false);

  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: React.ReactNode;
  } | null>(null);

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
  }, [markStageEnter, stageMeta.id, unit.id]);

  const currentTask: Unit06Stage5DynamicQuestion = tasks[stepIdx];
  const nextTask = stepIdx < tasks.length - 1 ? tasks[stepIdx + 1] : null;

  const setupStep = (idx: number) => {
    setStepIdx(idx);
    setStepSolved(false);
    thinking.resetThinkingState();
    setSelectedVerdict(null);
    setSelectedReasonId(null);
    setEliminatedIds(new Set());
    setPickedCardId(null);
    setPegPoints([]);
    setWigglePeg(false);
    setFeedback(null);
    setShowMission(true);
  };

  const handleReplayNewRound = () => {
    prevSignaturesRef.current = new Set(tasks.map((t) => t.signature));
    const nextRound = generateUnit06Stage5DynamicRound(rng, {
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
      markMistake(unit.id, stageMeta.id, `u6_qa_${ev.reasonKey}`);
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
      markMistake(unit.id, stageMeta.id, `u6_cc_${ev.reasonKey}`);
    }
    setFeedback(buildContradictionCourtFeedback(currentTask, ev));
  };

  /* -------------------- 題型 1：菜鳥訓練家抓錯偵探 -------------------- */
  const handleCheckMyth = () => {
    if (currentTask.kind !== 'myth_detective' || stepSolved) return;

    if (selectedVerdict === null || selectedReasonId === null) {
      markMistake(unit.id, stageMeta.id, 'u6_myth_incomplete');
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            請先在左邊判斷菜鳥的說法是「說得對」還是「有漏洞」，再到右邊選出「真正講得通的理由」喔！
          </span>
        ),
      });
      return;
    }

    const chosenReason = currentTask.reasons.find((r) => r.id === selectedReasonId);
    const verdictOk = selectedVerdict === currentTask.claimIsTrue;
    const reasonOk = Boolean(chosenReason?.isCorrect);

    if (verdictOk && reasonOk) {
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: <span>道館神探破案成功！一眼看穿菜鳥訓練家的幾何迷思，理由講得完全無懈可擊！</span>,
      });
      return;
    }

    if (!verdictOk) {
      markMistake(unit.id, stageMeta.id, `u6_myth_wrong_verdict_${currentTask.mythType}`);
      setFeedback({
        tone: 'hint',
        text: (
          <span>
            再仔細想一想這句話有沒有反例喔！試著在腦海畫一個反例三角形，看看菜鳥說的話是不是藏著大漏洞！
          </span>
        ),
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, `u6_myth_wrong_reason_${currentTask.mythType}`);
    setFeedback({
      tone: 'hint',
      text: (
        <span>
          判斷「有漏洞」完全正確！不過右邊的理由再細讀一次，選出能直接推翻這句話、真正符合三角形性質的那一句！
        </span>
      ),
    });
  };

  /* -------------------- 題型 2：神秘護盾線索推理（排除法） -------------------- */
  const handleToggleEliminate = (cardId: string) => {
    if (stepSolved) return;
    setEliminatedIds((prev) => {
      const next = new Set(prev);
      if (next.has(cardId)) {
        next.delete(cardId);
      } else {
        next.add(cardId);
        if (pickedCardId === cardId) setPickedCardId(null);
      }
      return next;
    });
  };

  const handlePickClueCard = (cardId: string) => {
    if (stepSolved) return;
    setEliminatedIds((prev) => {
      if (!prev.has(cardId)) return prev;
      const next = new Set(prev);
      next.delete(cardId);
      return next;
    });
    setPickedCardId(cardId);
  };

  const handleCheckClue = () => {
    if (currentTask.kind !== 'clue_elimination' || stepSolved) return;

    if (!pickedCardId) {
      markMistake(unit.id, stageMeta.id, 'u6_clue_none_picked');
      setFeedback({
        tone: 'hint',
        text: <span>可以用「排除」把不合線索的護盾先變暗，再點「鎖定真身」選出唯一符合全部線索的護盾喔！</span>,
      });
      return;
    }

    if (pickedCardId === currentTask.targetCardId) {
      setStepSolved(true);
      const winner = currentTask.cards.find((c) => c.id === pickedCardId);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            推理大成功！神秘護盾真身就是「<strong>{winner?.code} 號護盾</strong>」，所有線索 100% 吻合！
          </span>
        ),
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, 'u6_clue_wrong_card');
    const chosen = currentTask.cards.find((c) => c.id === pickedCardId);
    setFeedback({
      tone: 'hint',
      text: (
        <span>
          <strong>{chosen?.code} 號護盾</strong> 沒有同時符合上面的每一條線索喔！試著逐條檢查並按下「排除」縮小範圍！
        </span>
      ),
    });
  };

  /* -------------------- 題型 3：釘板多條件鍛造總監 -------------------- */
  const handleTogglePegPoint = (pt: GridPoint) => {
    if (stepSolved) return;
    setPegPoints((prev) => {
      if (prev.some((p) => samePoint(p, pt))) {
        return prev.filter((p) => !samePoint(p, pt));
      }
      if (prev.length >= 3) return prev;
      return [...prev, pt];
    });
  };

  const handleCheckMasterPegboard = () => {
    if (currentTask.kind !== 'pegboard_director' || stepSolved) return;

    const evalRes = evaluateUnit06MasterPegboard(currentTask, pegPoints);
    if (evalRes.passed) {
      setStepSolved(true);
      setFeedback({
        tone: 'success',
        text: (
          <span>
            館主級多條件鍛造大成功！你設計的專屬護盾同時滿足所有幾何條件，完美過關！
          </span>
        ),
      });
      return;
    }

    markMistake(unit.id, stageMeta.id, `u6_master_peg_${evalRes.reasonKey}`);
    setWigglePeg(false);
    window.setTimeout(() => setWigglePeg(true), 10);
    window.setTimeout(() => setWigglePeg(false), 500);
    setFeedback({
      tone: 'hint',
      text: <span>{evalRes.hintText}</span>,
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

  const taskTitle =
    currentTask.kind === 'question_asker'
      ? `題型 ${stepIdx + 1}｜換你當發問者：3 問猜真相`
      : currentTask.kind === 'contradiction_court'
        ? `題型 ${stepIdx + 1}｜誰跟誰打架了？矛盾法庭`
        : currentTask.kind === 'myth_detective'
          ? `題型 ${stepIdx + 1}｜菜鳥訓練家抓錯偵探`
          : currentTask.kind === 'clue_elimination'
            ? `題型 ${stepIdx + 1}｜神秘護盾線索推理（排除法）`
            : `題型 3｜${currentTask.title}`;

  const compactPrompt =
    currentTask.kind === 'question_asker' ? (
      <span>
        最多問電腦 <strong>3 個問題</strong>！電腦只答「是／不是」不自動幫刪，自己點護盾卡標記排除，隨時可「鎖定真相」！
      </span>
    ) : currentTask.kind === 'contradiction_court' ? (
      <span>
        4 張線索裡恰好有 <strong>2 張互相打架</strong>！先點出那 2 張，再選出「為什麼不能同時存在」的理由！
      </span>
    ) : currentTask.kind === 'myth_detective' ? (
      <span>
        先判斷菜鳥訓練家的幾何說法是「說得對」還是「有漏洞」，再選出<strong>真正講得通的理由</strong>！
      </span>
    ) : currentTask.kind === 'clue_elimination' ? (
      <span>
        讀懂上方所有線索，可先點擊「排除」淘汰不合條件的護盾，再「鎖定真身」找出唯一正確的神秘護盾！
      </span>
    ) : (
      <span>
        同時達成「<strong>{currentTask.condition1Text}</strong>」與「<strong>{currentTask.condition2Text}</strong>」，不限單一畫法！
      </span>
    );

  const missionBody =
    currentTask.kind === 'question_asker' ? (
      <>
        <p>
          館主從 6 面三角形精靈護盾中秘密挑了 1 面！你有 <strong>3 次發問額度</strong>，可以從問題卡挑選問題問電腦。
        </p>
        <p>
          電腦只回答「是／不是」，<strong>不會自動幫你刪除卡片</strong>；請自己點擊卡片做灰化排除，隨時可按「鎖定真相」！
        </p>
      </>
    ) : currentTask.kind === 'contradiction_court' ? (
      <>
        <p>
          道館法庭收到 4 張關於護盾的線索卡（A、B、C、D），其中<strong>恰好有 2 張互相矛盾</strong>、不可能同時成立！
        </p>
        <p>請先點選出互相打架的那 2 張卡片，再從 3 句白話理由中選出真正原因！</p>
      </>
    ) : currentTask.kind === 'myth_detective' ? (
      <>
        <p>菜鳥訓練家剛發表了一句關於三角形的說法，道館館主請你幫忙鑑定！</p>
        <p>請先判斷這句話「說得對」還是「有漏洞」，再從 3 個選項裡選出真正講得通的反駁理由！</p>
      </>
    ) : currentTask.kind === 'clue_elimination' ? (
      <>
        <p>鍛造所裡有 4 面神秘精靈護盾，其中只有唯一 1 面同時符合館主給出的全部線索！</p>
        <p>你可以點擊卡片上的「排除」把不合線索的先變暗淘汰，最後點「鎖定真身」送出推理結果！</p>
      </>
    ) : (
      <>
        <p>
          終極多條件釘板挑戰！請在發光釘板畫出同時滿足「{currentTask.condition1Text}」以及「
          {currentTask.condition2Text}」的三角形護盾。
        </p>
        <p>這題有<strong>多種不同合法畫法</strong>，送出前不會代檢，畫好後按下「啟動鍛造檢驗」吧！</p>
      </>
    );

  const nextStepBtnLabel = nextTask
    ? `下一題：${getU6TaskShortName(nextTask)}`
    : '領取道館館主金盃與祕訣';

  const bottomControls =
    currentTask.kind === 'question_asker' ? (
      <>
        <button
          id="btn-u6-s5-qa-reset"
          type="button"
          disabled={stepSolved}
          onClick={() => {
            thinking.clearQaMarks();
            setFeedback(null);
          }}
          className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>清除排除標記</span>
        </button>

        {!stepSolved ? (
          <button
            id="btn-submit-u6-stage5"
            type="button"
            onClick={handleCheckQuestionAsker}
            className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>鎖定真相</span>
          </button>
        ) : (
          <button
            id="btn-next-u6-stage5"
            type="button"
            onClick={handleAdvance}
            className="pit-btn px-6 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#4c1d95] flex items-center gap-1.5 cursor-pointer animate-pack-pop whitespace-nowrap"
          >
            <span>{nextStepBtnLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </>
    ) : currentTask.kind === 'contradiction_court' ? (
      <>
        <button
          id="btn-u6-s5-cc-reset"
          type="button"
          disabled={stepSolved}
          onClick={() => {
            thinking.resetCcSelection();
            setFeedback(null);
          }}
          className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>重選線索與理由</span>
        </button>

        {!stepSolved ? (
          <button
            id="btn-submit-u6-stage5"
            type="button"
            onClick={handleCheckContradiction}
            className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Scale className="w-5 h-5" />
            <span>宣判矛盾真相</span>
          </button>
        ) : (
          <button
            id="btn-next-u6-stage5"
            type="button"
            onClick={handleAdvance}
            className="pit-btn px-6 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#4c1d95] flex items-center gap-1.5 cursor-pointer animate-pack-pop whitespace-nowrap"
          >
            <span>{nextStepBtnLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </>
    ) : currentTask.kind === 'myth_detective' ? (
      <>
        <button
          id="btn-u6-s5-myth-reset"
          type="button"
          disabled={stepSolved}
          onClick={() => {
            setSelectedVerdict(null);
            setSelectedReasonId(null);
            setFeedback(null);
          }}
          className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>重選答案</span>
        </button>

        {!stepSolved ? (
          <button
            id="btn-submit-u6-stage5"
            type="button"
            onClick={handleCheckMyth}
            className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Search className="w-5 h-5 stroke-[2.75]" />
            <span>確認鑑定報告</span>
          </button>
        ) : (
          <button
            id="btn-next-u6-stage5"
            type="button"
            onClick={handleAdvance}
            className="pit-btn px-6 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#4c1d95] flex items-center gap-1.5 cursor-pointer animate-pack-pop whitespace-nowrap"
          >
            <span>{nextStepBtnLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </>
    ) : currentTask.kind === 'clue_elimination' ? (
      <>
        <button
          id="btn-u6-s5-clue-reset"
          type="button"
          disabled={stepSolved}
          onClick={() => {
            setEliminatedIds(new Set());
            setPickedCardId(null);
            setFeedback(null);
          }}
          className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>清除排除標記</span>
        </button>

        {!stepSolved ? (
          <button
            id="btn-submit-u6-stage5"
            type="button"
            onClick={handleCheckClue}
            className="pit-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>確認神秘真身</span>
          </button>
        ) : (
          <button
            id="btn-next-u6-stage5"
            type="button"
            onClick={handleAdvance}
            className="pit-btn px-6 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#4c1d95] flex items-center gap-1.5 cursor-pointer animate-pack-pop whitespace-nowrap"
          >
            <span>{nextStepBtnLabel}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </>
    ) : (
      <>
        <button
          id="btn-u6-s5-peg-clear"
          type="button"
          disabled={stepSolved}
          onClick={() => {
            setPegPoints([]);
            setFeedback(null);
          }}
          className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 disabled:opacity-35 text-slate-800 border-2 border-slate-300 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Trash2 className="w-4 h-4" />
          <span>清空重畫</span>
        </button>

        {!stepSolved ? (
          <button
            id="btn-submit-u6-stage5"
            type="button"
            onClick={handleCheckMasterPegboard}
            className="pit-btn px-7 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-base lg:text-lg shadow-[0_4px_0_#92400e] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-5 h-5" />
            <span>啟動鍛造檢驗</span>
          </button>
        ) : (
          <button
            id="btn-finish-u6-stage5"
            type="button"
            onClick={handleAdvance}
            className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base lg:text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer animate-pack-pop whitespace-nowrap"
          >
            <span>領取道館館主金盃與祕訣</span>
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
            ruleHeading="道館館主的一句話祕訣"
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
          accentTheme="violet"
          idPrefix="u6-qa"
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
          renderCandidate={(cand, st) => {
            const angleLabel =
              cand.payload.angleType === 'right'
                ? '含 90° 直角'
                : cand.payload.angleType === 'obtuse'
                  ? '最大角 ＞ 90°'
                  : '三角皆 ＜ 90°';
            return (
              <div className="flex flex-col items-center justify-center gap-0.5">
                <MiniShieldPreview
                  sides={cand.payload.sides}
                  rotationDeg={cand.payload.rotationDeg}
                  dimmed={st.eliminated}
                  size={56}
                />
                <div className="text-[11px] font-black text-slate-800 tabular-nums-mono leading-tight">
                  {cand.payload.displaySides}
                </div>
                <div className="text-[10px] font-extrabold text-indigo-800 leading-tight">
                  {angleLabel}
                </div>
              </div>
            );
          }}
        />
      )}

      {/* ==================== 新題型 B：誰跟誰打架了？（矛盾法庭） ==================== */}
      {currentTask.kind === 'contradiction_court' && (
        <ContradictionCourtGame
          question={currentTask}
          selectedClueIds={thinking.ccSelectedClues}
          selectedReasonId={thinking.ccSelectedReasonId}
          solved={stepSolved}
          accentTheme="violet"
          idPrefix="u6-cc"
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

      {/* ==================== 題型 1：菜鳥訓練家抓錯偵探 ==================== */}
      {currentTask.kind === 'myth_detective' && (
        <div
          data-question-signature={currentTask.signature}
          data-testid="u6-stage5-myth-board"
          className="w-full flex flex-col gap-3"
        >
          <div className="bg-indigo-950 text-white rounded-2xl px-5 py-3.5 border-2 border-indigo-900 flex items-center gap-3.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-3 py-1.5 rounded-xl shrink-0">
              <ShieldAlert className="w-4 h-4" />
              菜鳥訓練家斷言
            </span>
            <p className="text-base lg:text-xl font-black text-white leading-snug">
              {currentTask.rookieClaim}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* 左：對錯判定 */}
            <div className="lg:col-span-4 bg-white rounded-2xl border-2 border-slate-300 p-3.5 flex flex-col gap-2.5">
              <h2 className="text-sm font-black text-slate-900">
                第一步｜這句話對嗎？
              </h2>
              <button
                id="btn-u6-s5-verdict-true"
                data-testid="u6-s5-verdict-true"
                type="button"
                disabled={stepSolved}
                onClick={() => setSelectedVerdict(true)}
                className={`pit-btn w-full rounded-2xl border-2 px-4 py-3.5 font-black text-base text-left cursor-pointer disabled:cursor-default ${
                  selectedVerdict === true
                    ? 'bg-sky-100 border-sky-600 ring-2 ring-sky-300 text-sky-950'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-900'
                }`}
              >
                說得對，完全沒問題
              </button>

              <button
                id="btn-u6-s5-verdict-false"
                data-testid="u6-s5-verdict-false"
                type="button"
                disabled={stepSolved}
                onClick={() => setSelectedVerdict(false)}
                className={`pit-btn w-full rounded-2xl border-2 px-4 py-3.5 font-black text-base text-left cursor-pointer disabled:cursor-default ${
                  stepSolved
                    ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950'
                    : selectedVerdict === false
                      ? 'bg-amber-100 border-amber-500 ring-2 ring-amber-300 text-amber-950'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-900'
                }`}
              >
                有漏洞，這句話說錯了！
              </button>
            </div>

            {/* 右：3 句白話理由 */}
            <div className="lg:col-span-8 bg-white rounded-2xl border-2 border-slate-300 p-3.5 flex flex-col gap-2">
              <h2 className="text-sm font-black text-slate-900">
                第二步｜選出真正講得通的理由（三選一）
              </h2>
              <div className="flex flex-col gap-2">
                {currentTask.reasons.map((reason, rIdx) => {
                  const selected = selectedReasonId === reason.id;
                  const solvedCorrect = stepSolved && reason.isCorrect;
                  const letter = ['A', 'B', 'C'][rIdx];
                  return (
                    <button
                      key={reason.id}
                      id={`btn-u6-s5-${reason.id}`}
                      data-testid={`u6-s5-${reason.id}`}
                      type="button"
                      disabled={stepSolved}
                      onClick={() => setSelectedReasonId(reason.id)}
                      className={`touch-target w-full text-left rounded-2xl border-2 px-3.5 py-2.5 transition-all cursor-pointer disabled:cursor-default ${
                        solvedCorrect
                          ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                          : selected
                            ? 'bg-violet-50 border-violet-500 ring-2 ring-violet-300'
                            : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`mt-0.5 text-xs font-black w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                            solvedCorrect
                              ? 'bg-emerald-600 text-white'
                              : selected
                                ? 'bg-violet-600 text-white'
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

      {/* ==================== 題型 2：神秘護盾線索推理（排除法） ==================== */}
      {currentTask.kind === 'clue_elimination' && (
        <div
          data-question-signature={currentTask.signature}
          data-testid="u6-stage5-clue-board"
          className="w-full flex flex-col gap-3"
        >
          {/* 頂部線索紙條看板 */}
          <div className="bg-indigo-950 text-white rounded-2xl px-5 py-3 border-2 border-indigo-900 space-y-1.5">
            <div className="text-xs font-black text-amber-300">
              神秘護盾線索清單（只有唯一 1 面護盾同時符合全部線索！）
            </div>
            <div className="flex flex-wrap gap-2">
              {currentTask.clues.map((clue, idx) => (
                <span
                  key={idx}
                  className="bg-indigo-900 border border-indigo-700 text-white text-xs lg:text-sm font-black px-3 py-1 rounded-xl"
                >
                  線索 {idx + 1}：{clue}
                </span>
              ))}
            </div>
          </div>

          {/* 4 張可標記排除與鎖定真身的精靈護盾卡 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {currentTask.cards.map((card, idx) => {
              const isEliminated = eliminatedIds.has(card.id);
              const isPicked = pickedCardId === card.id;
              const isWinner = stepSolved && card.id === currentTask.targetCardId;
              const evidence = describeCardRawEvidence(card);

              return (
                <div
                  key={card.id}
                  data-testid={`u6-clue-card-${idx}`}
                  data-eliminated={isEliminated ? 'true' : 'false'}
                  data-picked={isPicked ? 'true' : 'false'}
                  className={`rounded-2xl border-2 p-3 flex flex-col items-center justify-between gap-2 transition-all ${
                    isWinner
                      ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                      : isPicked
                        ? 'bg-violet-50 border-violet-600 ring-2 ring-violet-300'
                        : isEliminated
                          ? 'bg-slate-100 border-dashed border-slate-300 opacity-60'
                          : 'bg-white border-slate-300'
                  }`}
                >
                  <div className="w-full flex items-center justify-between">
                    <span className="text-xs font-black bg-slate-900 text-amber-300 px-2.5 py-0.5 rounded-md">
                      {card.code} 號護盾
                    </span>
                    {isEliminated && (
                      <span className="text-[11px] font-black bg-slate-300 text-slate-700 px-2 py-0.5 rounded-full">
                        已排除
                      </span>
                    )}
                    {isPicked && !isEliminated && (
                      <span className="text-[11px] font-black bg-violet-600 text-white px-2 py-0.5 rounded-full">
                        已鎖定
                      </span>
                    )}
                  </div>

                  <MiniShieldPreview
                    sides={card.sides}
                    rotationDeg={card.rotationDeg}
                    dimmed={isEliminated}
                    size={96}
                  />

                  <div className="text-center text-xs font-extrabold text-slate-700 leading-tight space-y-0.5">
                    <div>{evidence.sidesLine}</div>
                    <div className="text-indigo-800">{evidence.angleLine}</div>
                  </div>

                  <div className="w-full grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      id={`btn-u6-s5-elim-${idx}`}
                      data-testid={`u6-s5-elim-${idx}`}
                      type="button"
                      disabled={stepSolved}
                      onClick={() => handleToggleEliminate(card.id)}
                      className={`touch-target rounded-xl border-2 text-xs font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40 ${
                        isEliminated
                          ? 'bg-slate-700 text-white border-slate-800'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                      }`}
                    >
                      <Ban className="w-3.5 h-3.5 shrink-0" />
                      <span>{isEliminated ? '還原' : '排除'}</span>
                    </button>

                    <button
                      id={`btn-u6-s5-pick-${idx}`}
                      data-testid={`u6-s5-pick-${idx}`}
                      type="button"
                      disabled={stepSolved}
                      onClick={() => handlePickClueCard(card.id)}
                      className={`touch-target rounded-xl border-2 text-xs font-black flex items-center justify-center cursor-pointer disabled:opacity-40 ${
                        isPicked
                          ? 'bg-violet-600 text-white border-violet-700'
                          : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400'
                      }`}
                    >
                      <span>鎖定</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== 題型 3：釘板多條件鍛造總監（開放非唯一解） ==================== */}
      {currentTask.kind === 'pegboard_director' && (
        <div
          data-question-signature={currentTask.signature}
          data-testid="u6-stage5-pegboard-board"
          className="w-full bg-white rounded-3xl border-2 border-slate-300 px-5 py-3 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] gap-5 items-center"
        >
          {/* 左側：雙重限制條件卡（若為全等方向不同題，附參考迷你釘板） */}
          <div className="space-y-3 min-w-0">
            <div className="bg-indigo-950 text-white rounded-2xl p-4 space-y-2.5 border-2 border-indigo-900">
              <div className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-3 py-0.5 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{currentTask.title}</span>
              </div>

              <div className="space-y-2 text-sm font-black">
                <div className="bg-violet-900/80 border border-violet-500/60 rounded-xl px-3.5 py-2">
                  條件 1：{currentTask.condition1Text}
                </div>
                <div className="bg-amber-500/20 border border-amber-400/70 text-amber-200 rounded-xl px-3.5 py-2">
                  條件 2：{currentTask.condition2Text}
                </div>
              </div>
            </div>

            {currentTask.referenceTriangle ? (
              <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 p-3 flex items-center gap-4">
                <ReferenceMiniPegboard triangle={currentTask.referenceTriangle} sizePx={148} />
                <div className="text-xs lg:text-sm font-bold text-slate-700 leading-relaxed space-y-1">
                  <div className="font-black text-slate-900">左側參考護盾</div>
                  <p>先數數看參考護盾各邊跨了幾格，再把護盾旋轉或翻轉畫到右邊釘板上（有多種畫法）！</p>
                </div>
              </div>
            ) : (
              <p className="text-sm font-bold text-slate-600 leading-relaxed px-1">
                按「啟動鍛造檢驗」前不會代檢，請自己數清楚格點與位置，只要同時滿足兩個條件，任何合法畫法都算過關！
              </p>
            )}
          </div>

          {/* 右側：7×7 互動發光釘板 */}
          <div className="flex justify-center">
            <InteractivePegboard
              idPrefix="u6-s5"
              selectedPoints={pegPoints}
              onTogglePoint={handleTogglePegPoint}
              disabled={stepSolved}
              markBottomRow={
                currentTask.constraintType === 'isosceles_obtuse_no_bottom' ||
                currentTask.constraintType === 'isosceles_right_no_bottom'
              }
              wiggle={wigglePeg}
            />
          </div>
        </div>
      )}
    </StageLayout>
  );
};
