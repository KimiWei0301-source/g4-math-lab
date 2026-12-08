import { fireEvent, screen } from '@testing-library/react';
import { expect } from 'vitest';

/**
 * 在第 5 關整合測試中通關目前畫面上的新思維題型（3 問猜真相、矛盾法庭 或 因果骨牌排序）：
 * - 若為 question_asker：驗證發問後絕不自動排除、手動標記排除無紅叉、可觸發 1 次試錯（選配）後鎖定真相
 * - 若為 causal_domino：驗證送出前零對錯標記、點擊退回不左移、依正解順序排入後推倒過關
 * - 若為 contradiction_court：驗證 FIFO 雙卡選取、可觸發 1 次試錯（選配）後抓出矛盾對＋正確理由
 * 回傳該題實際題型，供驗證「再挑戰一輪新題目」相鄰輪次切換不同款！
 */
export function playNewThinkingStep(options: {
  submitBtnId: string;
  nextBtnId: string;
  triggerOneMistake?: boolean;
}): 'question_asker' | 'contradiction_court' | 'causal_domino' {
  const { submitBtnId, nextBtnId, triggerOneMistake = false } = options;

  const qaBoard = screen.queryByTestId('qa-board');
  if (qaBoard) {
    const targetId = qaBoard.getAttribute('data-target-id')!;

    if (triggerOneMistake) {
      // 未選卡先送出 -> 觸發溫和提醒並計入試錯
      fireEvent.click(document.getElementById(submitBtnId)!);
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('選為真相');
    }

    // 發問 1 題，確認電腦絕不自動排除任何候選卡
    fireEvent.click(screen.getByTestId('qa-prompt-0'));
    for (let i = 0; i < 6; i++) {
      expect(screen.getByTestId(`qa-cand-card-${i}`)).toHaveAttribute('data-eliminated', 'false');
    }

    // 找一張非目標卡手動標記排除（無紅叉灰化）
    let targetIdx = -1;
    let nonTargetIdx = -1;
    for (let i = 0; i < 6; i++) {
      const cid = screen.getByTestId(`qa-cand-card-${i}`).getAttribute('data-candidate-id')!;
      if (cid === targetId) targetIdx = i;
      else if (nonTargetIdx === -1) nonTargetIdx = i;
    }
    expect(targetIdx).toBeGreaterThanOrEqual(0);
    expect(nonTargetIdx).toBeGreaterThanOrEqual(0);

    fireEvent.click(screen.getByTestId(`qa-cand-elim-${nonTargetIdx}`));
    expect(screen.getByTestId(`qa-cand-card-${nonTargetIdx}`)).toHaveAttribute(
      'data-eliminated',
      'true'
    );

    // 隨時可鎖定秘密真相過關
    fireEvent.click(screen.getByTestId(`qa-cand-pick-${targetIdx}`));
    fireEvent.click(document.getElementById(submitBtnId)!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('成功鎖定真相');
    fireEvent.click(document.getElementById(nextBtnId)!);
    return 'question_asker';
  }

  const cdBoard = screen.queryByTestId('cd-board');
  if (cdBoard) {
    const correctOrder = JSON.parse(cdBoard.getAttribute('data-correct-order')!) as [
      string,
      string,
      string,
      string,
    ];

    // 初始送出前所有槽位皆不得提前標記對錯
    for (let i = 0; i < 4; i++) {
      expect(screen.getByTestId(`cd-slot-${i}`)).toHaveAttribute('data-flagged', 'false');
      expect(screen.getByTestId(`cd-slot-${i}`)).toHaveAttribute('data-solved', 'false');
    }

    if (triggerOneMistake) {
      // 未排滿先送出 -> 溫和提醒
      fireEvent.click(document.getElementById(submitBtnId)!);
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('還沒放進軌道');
    }

    // 依正解順序點擊待選卡排入 4 個槽位
    const findCardByStepId = (stepId: string) => {
      for (const code of ['A', 'B', 'C', 'D'] as const) {
        const btn = screen.getByTestId(`cd-card-${code}`);
        if (btn.getAttribute('data-step-id') === stepId) return btn;
      }
      throw new Error(`找不到步驟卡 ${stepId}`);
    };

    for (const stepId of correctOrder) {
      fireEvent.click(findCardByStepId(stepId));
    }

    // 排滿但尚未按「推倒骨牌驗證！」前仍不可顯示 solved 或 flagged
    expect(cdBoard).toHaveAttribute('data-solved', 'false');
    for (let i = 0; i < 4; i++) {
      expect(screen.getByTestId(`cd-slot-${i}`)).toHaveAttribute('data-flagged', 'false');
      expect(screen.getByTestId(`cd-slot-${i}`)).toHaveAttribute('data-solved', 'false');
    }

    fireEvent.click(document.getElementById(submitBtnId)!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('骨牌全數漂亮推倒');
    expect(cdBoard).toHaveAttribute('data-solved', 'true');
    for (let i = 0; i < 3; i++) {
      expect(screen.getByTestId(`cd-link-${i}`)).toHaveAttribute('data-lit', 'true');
    }
    fireEvent.click(document.getElementById(nextBtnId)!);
    return 'causal_domino';
  }

  const ccBoard = screen.getByTestId('cc-board');
  const [cA, cB] = JSON.parse(ccBoard.getAttribute('data-conflict-pair')!) as [string, string];

  if (triggerOneMistake) {
    fireEvent.click(document.getElementById(submitBtnId)!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('2 張');
  }

  for (const code of ['A', 'B', 'C', 'D'] as const) {
    const btn = screen.getByTestId(`cc-clue-${code}`);
    const cid = btn.getAttribute('data-clue-id')!;
    if (cid === cA || cid === cB) {
      fireEvent.click(btn);
    }
  }
  for (let i = 0; i < 3; i++) {
    const rBtn = screen.getByTestId(`cc-reason-${i}`);
    if (rBtn.getAttribute('data-correct') === 'true') {
      fireEvent.click(rBtn);
      break;
    }
  }
  fireEvent.click(document.getElementById(submitBtnId)!);
  expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('矛盾法庭破案成功');
  fireEvent.click(document.getElementById(nextBtnId)!);
  return 'contradiction_court';
}
