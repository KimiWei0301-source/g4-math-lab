import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Fraction } from '../../src/components/Fraction';
import {
  buildCausalDominoFeedback,
  buildContradictionCourtFeedback,
  buildQuestionAskerFeedback,
  CausalDominoGame,
  ContradictionCourtGame,
  evaluateCausalDominoOrder,
  evaluateContradictionCourt,
  evaluateQuestionAskerGuess,
  QuestionAskerGame,
  useThinkingGameState,
  type CausalDominoQuestion,
  type ContradictionCourtQuestion,
  type ThinkingRngFn,
} from '../../src/components/thinking';
import {
  generateUnit09ContradictionCourt,
  generateUnit09QuestionAsker,
  type Unit09QuestionAskerQuestion,
} from '../../src/units/math-4a-unit09/utils/unit09ThinkingGenerators';
import { generateSoc4CausalDomino } from '../../src/units/social-4a-unit04/utils/socialUnit04ThinkingGenerators';

function createSeededRng(seed: number): ThinkingRngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

const QaHarness: React.FC<{ q: Unit09QuestionAskerQuestion }> = ({ q }) => {
  const [solved, setSolved] = useState(false);
  const [fb, setFb] = useState<React.ReactNode>(null);
  const st = useThinkingGameState(solved);

  return (
    <div>
      <div data-testid="harness-fb">{fb}</div>
      <QuestionAskerGame
        question={q}
        askedLog={st.qaAskedLog}
        eliminatedIds={st.qaEliminatedIds}
        pickedCandidateId={st.qaPickedId}
        solved={solved}
        accentTheme="crimson"
        onAskQuestion={(pid) => st.askQuestion(q, pid)}
        onToggleEliminate={st.toggleQaEliminate}
        onPickCandidate={st.pickQaCandidate}
        renderCandidate={(cand) => (
          <Fraction
            whole={cand.payload.value.whole}
            numerator={cand.payload.value.numerator}
            denominator={cand.payload.value.denominator}
            size="md"
          />
        )}
      />
      <button type="button" data-testid="btn-clear" onClick={st.clearQaMarks}>
        清除排除標記
      </button>
      <button
        type="button"
        data-testid="btn-submit"
        onClick={() => {
          const ev = evaluateQuestionAskerGuess(q, st.qaPickedId, st.qaAskedLog);
          if (ev.passed) setSolved(true);
          setFb(buildQuestionAskerFeedback(q, st.qaPickedId, ev).text);
        }}
      >
        鎖定真相
      </button>
    </div>
  );
};

const CcHarness: React.FC<{ q: ContradictionCourtQuestion }> = ({ q }) => {
  const [solved, setSolved] = useState(false);
  const [fb, setFb] = useState<React.ReactNode>(null);
  const st = useThinkingGameState(solved);

  return (
    <div>
      <div data-testid="cc-fb">{fb}</div>
      <ContradictionCourtGame
        question={q}
        selectedClueIds={st.ccSelectedClues}
        selectedReasonId={st.ccSelectedReasonId}
        solved={solved}
        accentTheme="crimson"
        onToggleClue={st.toggleCcClue}
        onSelectReason={st.selectCcReason}
      />
      <button
        type="button"
        data-testid="btn-cc-submit"
        onClick={() => {
          const ev = evaluateContradictionCourt(q, st.ccSelectedClues, st.ccSelectedReasonId);
          if (ev.passed) setSolved(true);
          setFb(buildContradictionCourtFeedback(q, ev).text);
        }}
      >
        宣判矛盾真相
      </button>
    </div>
  );
};

describe('跨科共用思維元件互動測試（QuestionAskerGame & ContradictionCourtGame）', () => {
  it('QuestionAskerGame：發問後絕不自動排除卡片、手動灰化零紅叉、清除不重設額度、直式分數與溫和診斷', () => {
    const q = generateUnit09QuestionAsker(createSeededRng(90123));
    const { container } = render(<QaHarness q={q} />);

    // 1. 驗證標準直式分數渲染且零斜線、零紅叉、零 SVG title
    expect(screen.getAllByTestId('vertical-fraction').length).toBeGreaterThanOrEqual(6);
    expect(container.textContent).not.toMatch(/[❌✖✗]/);
    expect(container.querySelectorAll('svg title, svg [title]').length).toBe(0);
    expect(screen.getByTestId('qa-remaining')).toHaveTextContent('剩餘 3 問');

    // 2. 未選卡就按鎖定真相 -> 溫和提醒
    fireEvent.click(screen.getByTestId('btn-submit'));
    expect(screen.getByTestId('harness-fb')).toHaveTextContent('選為真相');

    // 3. 問 1 題後，電腦只答「是／不是」，所有 6 張候選卡 data-eliminated 仍全為 false（絕不自動排除！）
    fireEvent.click(screen.getByTestId('qa-prompt-0'));
    expect(screen.getByTestId('qa-remaining')).toHaveTextContent('剩餘 2 問');
    expect(screen.getByTestId('qa-answer-badge-0')).toHaveTextContent(/答：(是|不是)/);
    for (let i = 0; i < 6; i++) {
      expect(screen.getByTestId(`qa-cand-card-${i}`)).toHaveAttribute('data-eliminated', 'false');
    }
    expect(screen.getByTestId('qa-eliminated-count')).toHaveTextContent('已排除 0 ∕ 6');

    // 4. 故意鎖定一張與第 1 問答案矛盾的卡 -> 指出與第 1 問紀錄不合且仍不自動排除
    const p0 = q.questions[0];
    const targetAns0 = p0.truthByCandidateId[q.targetId];
    const badIdx = q.candidates.findIndex((c) => p0.truthByCandidateId[c.id] !== targetAns0);
    expect(badIdx).toBeGreaterThanOrEqual(0);
    fireEvent.click(screen.getByTestId(`qa-cand-pick-${badIdx}`));
    fireEvent.click(screen.getByTestId('btn-submit'));
    expect(screen.getByTestId('harness-fb')).toHaveTextContent('第 1 問紀錄');
    expect(screen.getByTestId(`qa-cand-card-${badIdx}`)).toHaveAttribute('data-eliminated', 'false');

    // 5. 孩子手動點擊卡片做無紅叉灰化標記排除
    fireEvent.click(screen.getByTestId(`qa-cand-elim-${badIdx}`));
    expect(screen.getByTestId(`qa-cand-card-${badIdx}`)).toHaveAttribute('data-eliminated', 'true');
    expect(screen.getByTestId('qa-eliminated-count')).toHaveTextContent('已排除 1 ∕ 6');
    expect(container.textContent).not.toMatch(/[❌✖✗]/);

    // 6. 清除排除標記僅清灰化，不重設已發問額度（仍為剩餘 2 問）
    fireEvent.click(screen.getByTestId('btn-clear'));
    expect(screen.getByTestId('qa-eliminated-count')).toHaveTextContent('已排除 0 ∕ 6');
    expect(screen.getByTestId('qa-remaining')).toHaveTextContent('剩餘 2 問');

    // 7. 問滿 3 問後，其餘未問問題卡自動停用
    fireEvent.click(screen.getByTestId('qa-prompt-1'));
    fireEvent.click(screen.getByTestId('qa-prompt-2'));
    expect(screen.getByTestId('qa-remaining')).toHaveTextContent('剩餘 0 問');
    expect(screen.getByTestId('qa-prompt-3')).toBeDisabled();

    // 8. 鎖定秘密目標 -> 過關
    const targetIdx = q.candidates.findIndex((c) => c.id === q.targetId);
    fireEvent.click(screen.getByTestId(`qa-cand-pick-${targetIdx}`));
    fireEvent.click(screen.getByTestId('btn-submit'));
    expect(screen.getByTestId('harness-fb')).toHaveTextContent('3 問');
    expect(screen.getByTestId('harness-fb')).toHaveTextContent('成功鎖定真相');
  });

  it('ContradictionCourtGame：FIFO 雙卡替換、5 種診斷回饋、零紅叉與完整破案', () => {
    const q = generateUnit09ContradictionCourt(createSeededRng(90456));
    const { container } = render(<CcHarness q={q} />);

    expect(container.textContent).not.toMatch(/[❌✖✗]/);
    expect(screen.getByTestId('cc-selected-count')).toHaveTextContent('已選 0 ∕ 2');

    // 找出兩張衝突卡與兩張中性卡的 A-D 編號
    const [cA, cB] = q.conflictPair;
    const conflictCodes = q.clues
      .filter((c) => c.id === cA || c.id === cB)
      .map((c) => c.code);
    const neutralCodes = q.clues
      .filter((c) => c.id !== cA && c.id !== cB)
      .map((c) => c.code);
    const wrongReasonIdx = q.reasons.findIndex((r) => !r.isCorrect);
    const rightReasonIdx = q.reasons.findIndex((r) => r.isCorrect);

    // 1. 選 1 張就送出 -> 提醒選滿 2 張
    fireEvent.click(screen.getByTestId(`cc-clue-${neutralCodes[0]}`));
    fireEvent.click(screen.getByTestId('btn-cc-submit'));
    expect(screen.getByTestId('cc-fb')).toHaveTextContent('2 張');

    // 2. 選 2 張但未選理由 -> 提醒選理由
    fireEvent.click(screen.getByTestId(`cc-clue-${neutralCodes[1]}`));
    fireEvent.click(screen.getByTestId('btn-cc-submit'));
    expect(screen.getByTestId('cc-fb')).toHaveTextContent('理由');

    // 3. 2 張中性卡（0 張命中）+ 理由 -> 溫和提示沒有打架
    fireEvent.click(screen.getByTestId(`cc-reason-${wrongReasonIdx}`));
    fireEvent.click(screen.getByTestId('btn-cc-submit'));
    expect(screen.getByTestId('cc-fb')).toHaveTextContent('同時成立');

    // 4. 點第 3 張（1 張衝突卡）-> FIFO 自動換掉最早那張，此時剛好命中 1 張
    fireEvent.click(screen.getByTestId(`cc-clue-${conflictCodes[0]}`));
    expect(screen.getByTestId(`cc-clue-${neutralCodes[0]}`)).toHaveAttribute('data-selected', 'false');
    expect(screen.getByTestId(`cc-clue-${neutralCodes[1]}`)).toHaveAttribute('data-selected', 'true');
    expect(screen.getByTestId(`cc-clue-${conflictCodes[0]}`)).toHaveAttribute('data-selected', 'true');
    fireEvent.click(screen.getByTestId('btn-cc-submit'));
    expect(screen.getByTestId('cc-fb')).toHaveTextContent('其中 1 張');

    // 5. 再點另一張衝突卡 -> 2 張全中但理由錯
    fireEvent.click(screen.getByTestId(`cc-clue-${conflictCodes[1]}`));
    fireEvent.click(screen.getByTestId('btn-cc-submit'));
    expect(screen.getByTestId('cc-fb')).toHaveTextContent('好眼力');

    // 6. 改選正確理由 -> 矛盾法庭破案成功
    fireEvent.click(screen.getByTestId(`cc-reason-${rightReasonIdx}`));
    fireEvent.click(screen.getByTestId('btn-cc-submit'));
    expect(screen.getByTestId('cc-fb')).toHaveTextContent('矛盾法庭破案成功');
  });

  it('renderPromptAction / renderCandidateAction / renderClueAction 皆以 sibling 渲染，嚴格零巢狀按鈕', () => {
    const qa = generateUnit09QuestionAsker(createSeededRng(90777));
    const cc = generateUnit09ContradictionCourt(createSeededRng(90888));

    const onAction = vi.fn();
    const { container: qaContainer } = render(
      <QuestionAskerGame
        question={qa}
        askedLog={[]}
        eliminatedIds={new Set()}
        pickedCandidateId={null}
        solved={false}
        accentTheme="cyan"
        onAskQuestion={vi.fn()}
        onToggleEliminate={vi.fn()}
        onPickCandidate={vi.fn()}
        renderCandidate={(c) => <span>{c.label}</span>}
        renderCandidateAction={(c, _st, idx) => (
          <button
            type="button"
            data-testid={`slot-cand-${idx}`}
            onClick={() => onAction(c.id)}
          >
            讀
          </button>
        )}
        renderPromptAction={(p, idx) => (
          <button
            type="button"
            data-testid={`slot-prompt-${idx}`}
            onClick={() => onAction(p.id)}
          >
            讀
          </button>
        )}
      />
    );
    expect(qaContainer.querySelectorAll('button button')).toHaveLength(0);
    fireEvent.click(screen.getByTestId('slot-prompt-0'));
    fireEvent.click(screen.getByTestId('slot-cand-0'));
    expect(onAction).toHaveBeenCalledTimes(2);

    const { container: ccContainer } = render(
      <ContradictionCourtGame
        question={cc}
        selectedClueIds={cc.conflictPair}
        selectedReasonId={cc.reasons.find((r) => r.isCorrect)!.id}
        solved
        accentTheme="cyan"
        onToggleClue={vi.fn()}
        onSelectReason={vi.fn()}
        renderClueAction={(clue) => (
          <button type="button" data-testid={`slot-clue-${clue.code}`}>
            讀
          </button>
        )}
        renderSolvedAction={() => (
          <button type="button" data-testid="slot-solved">
            正解
          </button>
        )}
      />
    );
    expect(ccContainer.querySelectorAll('button button')).toHaveLength(0);
    expect(screen.getByTestId('slot-solved')).toBeInTheDocument();
  });

  it('CausalDominoGame：點擊依序放入、中間槽退回不左移、全部重排、送出前零對錯提示、錯位亮琥珀框與全對亮起因果連線（含 rose 主題與零巢狀按鈕）', () => {
    const q = generateSoc4CausalDomino(createSeededRng(40999));

    const CdHarness: React.FC<{ question: CausalDominoQuestion }> = ({ question }) => {
      const [solved, setSolved] = useState(false);
      const [fb, setFb] = useState<React.ReactNode>(null);
      const st = useThinkingGameState(solved);

      return (
        <div>
          <div data-testid="cd-fb">{fb}</div>
          <CausalDominoGame
            question={question}
            slots={st.dominoSlots}
            flaggedSlotIndex={st.dominoFlaggedSlotIndex}
            solved={solved}
            accentTheme="rose"
            idPrefix="soc4test"
            onPlaceStep={st.placeDominoStep}
            onRemoveSlot={st.removeDominoSlot}
            onResetAll={st.resetDomino}
          />
          <button
            type="button"
            data-testid="btn-cd-submit"
            onClick={() => {
              const ev = evaluateCausalDominoOrder(question, st.dominoSlots);
              if (ev.passed) {
                st.setDominoFlaggedSlotIndex(null);
                setSolved(true);
              } else if (ev.reasonKey === 'wrong_order') {
                st.setDominoFlaggedSlotIndex(ev.firstWrongIndex);
              }
              setFb(buildCausalDominoFeedback(question, ev).text);
            }}
          >
            推倒骨牌驗證！
          </button>
        </div>
      );
    };

    const { container } = render(<CdHarness question={q} />);
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.textContent).not.toMatch(/[❌✖✗]/);
    expect(container.querySelectorAll('svg title, svg [title]').length).toBe(0);
    expect(screen.getByTestId('cd-placed-count')).toHaveTextContent('已排 0 ∕ 4 步');
    expect(screen.getByTestId('cd-inline-reset')).toBeDisabled();

    // 1. 依打亂順序（必定 !== 正解）點 A、B、C
    const cardA = screen.getByTestId('cd-card-A');
    const cardB = screen.getByTestId('cd-card-B');
    const cardC = screen.getByTestId('cd-card-C');
    const idA = cardA.getAttribute('data-step-id')!;
    const idB = cardB.getAttribute('data-step-id')!;
    const idC = cardC.getAttribute('data-step-id')!;

    fireEvent.click(cardA);
    fireEvent.click(cardB);
    fireEvent.click(cardC);
    expect(screen.getByTestId('cd-placed-count')).toHaveTextContent('已排 3 ∕ 4 步');
    expect(screen.getByTestId('cd-slot-0')).toHaveAttribute('data-step-id', idA);
    expect(screen.getByTestId('cd-slot-1')).toHaveAttribute('data-step-id', idB);
    expect(screen.getByTestId('cd-slot-2')).toHaveAttribute('data-step-id', idC);

    // 未排滿按驗證 -> 提醒缺少 1 張，不得提前亮琥珀框
    fireEvent.click(screen.getByTestId('btn-cd-submit'));
    expect(screen.getByTestId('cd-fb')).toHaveTextContent('1 張');
    for (let i = 0; i < 4; i++) {
      expect(screen.getByTestId(`cd-slot-${i}`)).toHaveAttribute('data-flagged', 'false');
    }

    // 2. 點中間槽位（index 1）退回，確認第 3 格（index 2）不左移！
    fireEvent.click(screen.getByTestId('cd-slot-1'));
    expect(screen.getByTestId('cd-slot-0')).toHaveAttribute('data-step-id', idA);
    expect(screen.getByTestId('cd-slot-1')).toHaveAttribute('data-step-id', '');
    expect(screen.getByTestId('cd-slot-2')).toHaveAttribute('data-step-id', idC);
    expect(cardB).not.toBeDisabled();

    // 3. 按「全部重排」清空 4 格
    fireEvent.click(screen.getByTestId('cd-inline-reset'));
    expect(screen.getByTestId('cd-placed-count')).toHaveTextContent('已排 0 ∕ 4 步');
    for (let i = 0; i < 4; i++) {
      expect(screen.getByTestId(`cd-slot-${i}`)).toHaveAttribute('data-step-id', '');
    }

    // 4. 排入保證錯誤順序（正解第 1 步對、第 2 步與第 3 步對調）
    const findCard = (stepId: string) => {
      for (const code of ['A', 'B', 'C', 'D'] as const) {
        const el = screen.getByTestId(`cd-card-${code}`);
        if (el.getAttribute('data-step-id') === stepId) return el;
      }
      throw new Error(`Missing step ${stepId}`);
    };
    const [s0, s1, s2, s3] = q.correctOrder;
    fireEvent.click(findCard(s0));
    fireEvent.click(findCard(s2));
    fireEvent.click(findCard(s1));
    fireEvent.click(findCard(s3));

    // 送出前絕不顯示任何 flagged 或 solved 狀態
    for (let i = 0; i < 4; i++) {
      expect(screen.getByTestId(`cd-slot-${i}`)).toHaveAttribute('data-flagged', 'false');
      expect(screen.getByTestId(`cd-slot-${i}`)).toHaveAttribute('data-solved', 'false');
    }

    // 按驗證 -> 僅最早出錯的第 2 步（index 1）亮起琥珀框
    fireEvent.click(screen.getByTestId('btn-cd-submit'));
    expect(screen.getByTestId('cd-fb')).toHaveTextContent('第 2 步');
    expect(screen.getByTestId('cd-slot-0')).toHaveAttribute('data-flagged', 'false');
    expect(screen.getByTestId('cd-slot-1')).toHaveAttribute('data-flagged', 'true');
    expect(screen.getByTestId('cd-slot-2')).toHaveAttribute('data-flagged', 'false');

    // 退回第 2、3 格時，琥珀框立即清除，再正確放回 s1、s2
    fireEvent.click(screen.getByTestId('cd-slot-1'));
    expect(screen.getByTestId('cd-slot-1')).toHaveAttribute('data-flagged', 'false');
    fireEvent.click(screen.getByTestId('cd-slot-2'));
    fireEvent.click(findCard(s1));
    fireEvent.click(findCard(s2));

    // 5. 送出正解 -> 骨牌全數推倒、3 個因果連線全亮、顯示總結句
    fireEvent.click(screen.getByTestId('btn-cd-submit'));
    expect(screen.getByTestId('cd-fb')).toHaveTextContent('骨牌全數漂亮推倒');
    expect(screen.getByTestId('cd-board')).toHaveAttribute('data-solved', 'true');
    for (let i = 0; i < 3; i++) {
      expect(screen.getByTestId(`cd-link-${i}`)).toHaveAttribute('data-lit', 'true');
    }
    expect(screen.getByTestId('cd-summary-bar')).toHaveTextContent(q.summaryText);
  });
});
