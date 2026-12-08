import React from 'react';
import { ThinkingRichText } from './ThinkingRichText';
import type {
  CausalDominoEvaluation,
  CausalDominoQuestion,
  ContradictionCourtEvaluation,
  ContradictionCourtQuestion,
  QuestionAskerGuessEvaluation,
  QuestionAskerQuestion,
} from './thinkingGamesEngine';

/** 產生「3 問猜真相」答題後的溫和情境回饋（答對前絕不洩密、絕不自動排除） */
export function buildQuestionAskerFeedback<TPayload>(
  question: QuestionAskerQuestion<TPayload>,
  pickedCandidateId: string | null,
  ev: QuestionAskerGuessEvaluation
): { tone: 'hint' | 'success'; text: React.ReactNode } {
  if (ev.passed) {
    return {
      tone: 'success',
      text: (
        <span>
          太神準了！你只用了 <strong>{ev.askedCount} 問</strong>就成功鎖定真相：
          <ThinkingRichText
            text={question.revealSummary}
            segments={question.revealSegments}
            fractionSize="sm"
            fractionTone="emerald"
          />
        </span>
      ),
    };
  }

  if (ev.reasonKey === 'none_picked') {
    return {
      tone: 'hint',
      text: (
        <span>
          先點選左邊任一張候選卡下方的「<strong>選為真相</strong>」，再按「鎖定真相」提交猜測喔！
        </span>
      ),
    };
  }

  const chosen = question.candidates.find((c) => c.id === pickedCandidateId);
  const chosenName = chosen ? chosen.code : '這張卡';

  if (ev.reasonKey === 'contradicts_asked') {
    return {
      tone: 'hint',
      text: (
        <span>
          「<strong>{chosenName}</strong>」跟你的第 <strong>{ev.contradictedPromptOrder}</strong>{' '}
          問紀錄（「
          <ThinkingRichText
            text={ev.contradictedPromptText ?? ''}
            segments={ev.contradictedPromptSegments}
            fractionSize="sm"
          />
          」➔ 電腦回答「<strong>{ev.contradictedExpectedAnswer ? '是' : '不是'}</strong>」）不合喔！試著自己把它標記排除再重挑！
        </span>
      ),
    };
  }

  if (ev.reasonKey === 'ambiguous_more_questions') {
    return {
      tone: 'hint',
      text: (
        <span>
          「<strong>{chosenName}</strong>」雖然符合目前問過的答案，但還不是秘密目標喔！你還有{' '}
          <strong>{ev.remainingQuestions} 次發問額度</strong>，再挑一個大範圍問題把剩下的卡片分成兩邊吧！
        </span>
      ),
    };
  }

  return {
    tone: 'hint',
    text: (
      <span>
        「<strong>{chosenName}</strong>」不是秘密目標喔！這 3 問剛好同時符合不只 1 張卡，先自己把這張標記排除，再檢查看看其他同樣符合紀錄的卡片！
      </span>
    ),
  };
}

/** 產生「矛盾法庭」答題後的溫和情境回饋（零紅叉、命中 1 張時不爆雷哪張對） */
export function buildContradictionCourtFeedback(
  question: ContradictionCourtQuestion,
  ev: ContradictionCourtEvaluation
): { tone: 'hint' | 'success'; text: React.ReactNode } {
  if (ev.passed) {
    return {
      tone: 'success',
      text: (
        <span>
          矛盾法庭破案成功！抓出 <strong>{ev.conflictCodes[0]}</strong> 和{' '}
          <strong>{ev.conflictCodes[1]}</strong> 互相打架：
          <ThinkingRichText
            text={question.resolutionSummary}
            segments={question.resolutionSegments}
            fractionSize="sm"
            fractionTone="emerald"
          />
        </span>
      ),
    };
  }

  if (ev.reasonKey === 'incomplete_clues') {
    return {
      tone: 'hint',
      text: <span>請先在上面點選出互相打架、不可能同時成立的「<strong>2 張</strong>」線索卡喔！</span>,
    };
  }

  if (ev.reasonKey === 'missing_reason') {
    return {
      tone: 'hint',
      text: <span>2 張線索都選好囉！別忘了在下面 3 句中選出「為什麼它們不能同時存在」的理由！</span>,
    };
  }

  if (ev.reasonKey === 'wrong_pair_zero_match') {
    return {
      tone: 'hint',
      text: <span>這兩張線索其實可以同時成立、沒有打架喔！試著把 A、B、C、D 兩兩交叉比對看看！</span>,
    };
  }

  if (ev.reasonKey === 'wrong_pair_one_match') {
    return {
      tone: 'hint',
      text: (
        <span>
          你已經抓到<strong>其中 1 張</strong>有問題的線索囉！不過另一張其實能和它和平共處，再比對看看誰跟它真正互相打架！
        </span>
      ),
    };
  }

  return {
    tone: 'hint',
    text: (
      <span>
        好眼力！你揪出互相打架的 <strong>{ev.conflictCodes[0]}</strong> 和{' '}
        <strong>{ev.conflictCodes[1]}</strong> 了！再細讀一次下面 3 句理由，選出真正講出矛盾原因的那一句！
      </span>
    ),
  };
}

/** 產生「因果骨牌排序」按下「推倒骨牌驗證！」後的溫和診斷回饋（送出前絕不提前提示） */
export function buildCausalDominoFeedback(
  question: CausalDominoQuestion,
  ev: CausalDominoEvaluation
): { tone: 'hint' | 'success'; text: React.ReactNode } {
  if (ev.passed) {
    return {
      tone: 'success',
      text: (
        <span>
          骨牌全數漂亮推倒！
          <ThinkingRichText
            text={question.summaryText}
            segments={question.summarySegments}
            fractionSize="sm"
            fractionTone="emerald"
          />
        </span>
      ),
    };
  }

  if (ev.reasonKey === 'incomplete') {
    return {
      tone: 'hint',
      text: (
        <span>
          還有 <strong>{ev.missingCount} 張</strong>步驟卡還沒放進軌道喔！請排滿第 1～4 步再按「推倒骨牌驗證！」
        </span>
      ),
    };
  }

  const stepNum = (ev.firstWrongIndex ?? 0) + 1;
  return {
    tone: 'hint',
    text: (
      <span>
        骨牌在「<strong>第 {stepNum} 步</strong>」卡住囉（已亮起琥珀框）！{ev.hintText} 點擊骨牌即可退回對調！
      </span>
    ),
  };
}
