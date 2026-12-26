import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { unit08Manifest } from '../../src/units/math-4a-unit08';
import { Stage1BallBag } from '../../src/units/math-4a-unit08/stages/Stage1BallBag';
import { Stage2SnackCashier } from '../../src/units/math-4a-unit08/stages/Stage2SnackCashier';
import { Stage3ComboParens } from '../../src/units/math-4a-unit08/stages/Stage3ComboParens';
import { Stage4StepByStepBoard } from '../../src/units/math-4a-unit08/stages/Stage4StepByStepBoard';
import { Stage5CoachLogicLab } from '../../src/units/math-4a-unit08/stages/Stage5CoachLogicLab';
import {
  generateUnit08Stage1Round,
  generateUnit08Stage2Round,
  generateUnit08Stage3Round,
  generateUnit08Stage4Round,
  generateUnit08Stage5DynamicRound,
  type Unit08RngFn,
} from '../../src/units/math-4a-unit08/utils/unit08QuestionGenerator';
import { resetRecentDecks } from '../../src/utils/antiRepeatDeck';
import { playNewThinkingStep } from './thinkingTestHelper';

function createSeededRng(seed: number): Unit08RngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function peekSeededRound<T>(build: () => T): T {
  resetRecentDecks();
  const result = build();
  resetRecentDecks();
  return result;
}

function typeOnPad(padPrefix: string, num: number) {
  fireEvent.click(screen.getByTestId(`${padPrefix}-clear`));
  for (const ch of String(num)) {
    fireEvent.click(screen.getByTestId(`${padPrefix}-key-${ch}`));
  }
}

describe('第 8 單元《整數四則計算》五大關卡整合測試（受控隨機、答錯因果回饋、絕不代算與重玩新題）', () => {
  it('關卡 1【球袋管理員】：驗證點錯順序演出球數矛盾、分步自填、破關與重玩新題', () => {
    const seed = 80101;
    const round1 = peekSeededRound(() => generateUnit08Stage1Round(createSeededRng(seed)));

    render(
      <ProgressProvider>
        <Stage1BallBag unit={unit08Manifest} onBackToHub={() => {}} rng={createSeededRng(seed)} />
      </ProgressProvider>
    );

    round1.forEach((q, idx) => {
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

      if (idx === 0) {
        // 先點錯右邊區塊 -> 觸發球袋矛盾警報並計入本機試錯
        fireEvent.click(screen.getByTestId('u8-s1-pick-right'));
        fireEvent.click(document.getElementById('btn-submit-u8-stage1')!);
        expect(screen.getByTestId('u8-s1-contradiction-alert')).toBeInTheDocument();
      }

      fireEvent.click(screen.getByTestId(`u8-s1-pick-${q.firstSide}`));
      fireEvent.click(screen.getByTestId('u8-s1-mid-box'));
      typeOnPad('u8-s1-pad', q.intermediate);
      fireEvent.click(screen.getByTestId('u8-s1-final-box'));
      typeOnPad('u8-s1-pad', q.finalResult);
      fireEvent.click(document.getElementById('btn-submit-u8-stage1')!);
      fireEvent.click(document.getElementById('btn-next-u8-stage1')!);
    });

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('由左而右');
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    expect(screen.getByTestId('mission-card-overlay')).toBeInTheDocument();

    const saved = JSON.parse(window.localStorage.getItem('g4_math_lab_progress_v1')!);
    expect(saved.units['math-4a-unit08'].stages['stage-1'].status).toBe('completed');
    expect(saved.units['math-4a-unit08'].stages['stage-1'].totalMistakes).toBe(1);
    expect(saved.units['math-4a-unit08'].stages['stage-1'].playCount).toBe(2);
  });

  it('關卡 2【球場販賣部收銀機】：驗證誤先算加減印出天價帳單抗議與過關重玩', () => {
    const seed = 80202;
    const round1 = peekSeededRound(() => generateUnit08Stage2Round(createSeededRng(seed)));

    render(
      <ProgressProvider>
        <Stage2SnackCashier
          unit={unit08Manifest}
          onBackToHub={() => {}}
          rng={createSeededRng(seed)}
        />
      </ProgressProvider>
    );

    round1.forEach((q, idx) => {
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

      if (idx === 0) {
        // 故意先選左邊加減區 -> 收銀機印出天價異常帳單
        fireEvent.click(screen.getByTestId('u8-s2-pick-left'));
        fireEvent.click(document.getElementById('btn-submit-u8-stage2')!);
        expect(screen.getByTestId('u8-s2-overpriced-receipt')).toBeInTheDocument();
      }

      fireEvent.click(screen.getByTestId('u8-s2-pick-right'));
      fireEvent.click(screen.getByTestId('u8-s2-mid-box'));
      typeOnPad('u8-s2-pad', q.intermediate);
      fireEvent.click(screen.getByTestId('u8-s2-final-box'));
      typeOnPad('u8-s2-pad', q.finalResult);
      fireEvent.click(document.getElementById('btn-submit-u8-stage2')!);
      fireEvent.click(document.getElementById('btn-next-u8-stage2')!);
    });

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('先算乘除');
    expect(screen.getByRole('button', { name: '再挑戰一輪新題目' })).toBeInTheDocument();
  });

  it('關卡 3【套餐括號包裝機】：驗證漏加括號觸發空盤子警報、不需加括號防盲目亂加與過關', () => {
    const seed = 80303;
    const round1 = peekSeededRound(() => generateUnit08Stage3Round(createSeededRng(seed)));

    render(
      <ProgressProvider>
        <Stage3ComboParens
          unit={unit08Manifest}
          onBackToHub={() => {}}
          rng={createSeededRng(seed)}
        />
      </ProgressProvider>
    );

    round1.forEach((q) => {
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

      if (q.subType === 'combo_mult') {
        // 刻意選「不加括號」-> 觸發空盤子警報
        fireEvent.click(screen.getByTestId('u8-s3-parens-none'));
        fireEvent.click(document.getElementById('btn-submit-u8-stage3')!);
        expect(screen.getByTestId('u8-s3-empty-plate-alert')).toBeInTheDocument();
      }

      fireEvent.click(screen.getByTestId(`u8-s3-parens-${q.expectedParens}`));
      typeOnPad('u8-s3-pad', q.expectedResult);
      fireEvent.click(document.getElementById('btn-submit-u8-stage3')!);
      fireEvent.click(document.getElementById('btn-next-u8-stage3')!);
    });

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('先打包成一組');
  });

  it('關卡 4【逐次減項計分板】：驗證 4 題三行標準拆解與過關解鎖獎牌', () => {
    const seed = 80404;
    const round1 = peekSeededRound(() => generateUnit08Stage4Round(createSeededRng(seed)));

    render(
      <ProgressProvider>
        <Stage4StepByStepBoard
          unit={unit08Manifest}
          onBackToHub={() => {}}
          rng={createSeededRng(seed)}
        />
      </ProgressProvider>
    );

    round1.forEach((q) => {
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      fireEvent.click(screen.getByTestId(`u8-s4-pick-${q.firstSide}`));
      fireEvent.click(screen.getByTestId('u8-s4-row2'));
      typeOnPad('u8-s4-pad', q.intermediate);
      fireEvent.click(screen.getByTestId('u8-s4-row3'));
      typeOnPad('u8-s4-pad', q.finalResult);
      fireEvent.click(document.getElementById('btn-submit-u8-stage4')!);
      fireEvent.click(document.getElementById('btn-next-u8-stage4')!);
    });

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('逐次減項');
  });

  it('關卡 5【總教練邏輯挑戰室】：驗證動態 5 選 3 輪替（新思維交替、既有抓錯/倒推、預算策略絕不代算）與重玩', () => {
    const seed = 80505;
    const expected = peekSeededRound(() => generateUnit08Stage5DynamicRound(createSeededRng(seed)));

    render(
      <ProgressProvider>
        <Stage5CoachLogicLab
          unit={unit08Manifest}
          onBackToHub={() => {}}
          rng={createSeededRng(seed)}
        />
      </ProgressProvider>
    );

    // 題型 1：新思維機制（3 問猜真相 或 矛盾法庭）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const firstNewKind = playNewThinkingStep({
      submitBtnId: 'btn-submit-u8-stage5',
      nextBtnId: 'btn-next-u8-stage5',
      triggerOneMistake: true,
    });
    expect(firstNewKind).toBe(expected[0].kind);

    // 題型 2：既有邏輯題（抓錯偵探 或 遮字倒推）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const q2 = expected[1];
    if (q2.kind === 'debug_detective') {
      const rightReason = q2.reasons.find((r) => r.isCorrect)!;
      fireEvent.click(screen.getByTestId(`u8-s5-step-${q2.buggyStepIndex}`));
      fireEvent.click(screen.getByTestId(`u8-s5-${rightReason.id}`));
      fireEvent.click(document.getElementById('btn-submit-u8-stage5')!);
      fireEvent.click(document.getElementById('btn-next-u8-stage5')!);
    } else {
      expect(screen.getByTestId('u8-s5-blank-equation')).toBeInTheDocument();
      typeOnPad('u8-s5-blank-pad', q2.answer);
      fireEvent.click(document.getElementById('btn-submit-u8-stage5')!);
      fireEvent.click(document.getElementById('btn-next-u8-stage5')!);
    }

    // 題型 3（壓軸）：球隊預算採買總監（送出前不顯示結帳總額，選其中一組合法解即可過關）
    const q3 = expected[2];
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    expect(screen.queryByTestId('u8-budget-checkout-report')).not.toBeInTheDocument();

    // 空車直接送出 -> 提示並累計試錯
    fireEvent.click(document.getElementById('btn-submit-u8-stage5')!);
    expect(screen.getByTestId('u8-budget-checkout-report')).toHaveTextContent('0 元');

    // 依第二組合法解點擊各裝備數量（驗證多組可行解皆通過）
    const chosenSolution = q3.feasibleSolutions[1];
    chosenSolution.forEach((qty, idx) => {
      for (let k = 0; k < qty; k++) {
        fireEvent.click(screen.getByTestId(`u8-budget-inc-${idx}`));
      }
    });
    expect(screen.queryByTestId('u8-budget-checkout-report')).not.toBeInTheDocument();

    fireEvent.click(document.getElementById('btn-submit-u8-stage5')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('採買清單完美過關');
    fireEvent.click(document.getElementById('btn-finish-u8-stage5')!);

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('總教練冠軍金盃');
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    expect(screen.getByTestId('mission-card-overlay')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    const secondNewKind = screen.queryByTestId('qa-board')
      ? 'question_asker'
      : 'contradiction_court';
    expect(secondNewKind).not.toBe(firstNewKind);

    const saved = JSON.parse(window.localStorage.getItem('g4_math_lab_progress_v1')!);
    expect(saved.units['math-4a-unit08'].stages['stage-5'].status).toBe('completed');
    expect(saved.units['math-4a-unit08'].stages['stage-5'].badgeUnlocked).toBe(true);
    expect(saved.units['math-4a-unit08'].stages['stage-5'].totalMistakes).toBe(2);
    expect(saved.units['math-4a-unit08'].stages['stage-5'].playCount).toBe(2);
  });
});
