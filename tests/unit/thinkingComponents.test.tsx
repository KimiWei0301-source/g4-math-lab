import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Fraction } from '../../src/components/Fraction';
import {
  buildContradictionCourtFeedback,
  buildQuestionAskerFeedback,
  ContradictionCourtGame,
  evaluateContradictionCourt,
  evaluateQuestionAskerGuess,
  QuestionAskerGame,
  useThinkingGameState,
  type ContradictionCourtQuestion,
  type ThinkingRngFn,
} from '../../src/components/thinking';
import {
  generateUnit09ContradictionCourt,
  generateUnit09QuestionAsker,
  type Unit09QuestionAskerQuestion,
} from '../../src/units/math-4a-unit09/utils/unit09ThinkingGenerators';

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
});
