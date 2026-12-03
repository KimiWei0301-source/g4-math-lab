import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { unit09Manifest } from '../../src/units/math-4a-unit09';
import { Stage1TankFiller } from '../../src/units/math-4a-unit09/stages/Stage1TankFiller';
import { Stage2Qualifying } from '../../src/units/math-4a-unit09/stages/Stage2Qualifying';
import { Stage3PitStopAddSub } from '../../src/units/math-4a-unit09/stages/Stage3PitStopAddSub';
import { Stage4SprintMult } from '../../src/units/math-4a-unit09/stages/Stage4SprintMult';
import {
  generateStage1Round,
  generateStage2Round,
  generateStage3Round,
  generateStage4Round,
  type RngFn,
} from '../../src/units/math-4a-unit09/utils/questionGenerator';
import { toTotalCells } from '../../src/utils/fractionMath';

function createSeededRng(seed: number): RngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function fillCellsAcrossBarrels(
  idPrefix: string,
  barrelCount: number,
  den: number,
  targetCells: number
) {
  let remaining = targetCells;
  for (let b = 0; b < barrelCount && remaining > 0; b++) {
    const toFill = Math.min(den, remaining);
    for (let c = 1; c <= toFill; c++) {
      fireEvent.click(screen.getByTestId(`${idPrefix}-${b}-cell-${c}`));
    }
    remaining -= toFill;
  }
}

function setStepperValue(
  idPrefix: string,
  targetWhole: number | null,
  targetNum: number
) {
  if (targetWhole !== null) {
    const currentWhole = Number(screen.getByTestId(`${idPrefix}-whole-val`).textContent);
    const diffW = targetWhole - currentWhole;
    const btnId = diffW >= 0 ? `${idPrefix}-whole-inc` : `${idPrefix}-whole-dec`;
    for (let i = 0; i < Math.abs(diffW); i++) {
      fireEvent.click(document.getElementById(btnId)!);
    }
  }
  const currentNum = Number(screen.getByTestId(`${idPrefix}-num-val`).textContent);
  const diffN = targetNum - currentNum;
  const btnId = diffN >= 0 ? `${idPrefix}-num-inc` : `${idPrefix}-num-dec`;
  for (let i = 0; i < Math.abs(diffN); i++) {
    fireEvent.click(document.getElementById(btnId)!);
  }
}

describe('四大關卡受控隨機出題、逐格點油、答錯才提示與「再挑戰一輪新題目」整合測試', () => {
  it('關卡 1：驗證隨機出題、初始零劇透、逐格點油填答、過關後點擊「再挑戰一輪新題目」產生新題組', () => {
    const seed = 12345;
    const expectedRound1 = generateStage1Round(createSeededRng(seed));
    const onBack = vi.fn();

    render(
      <ProgressProvider>
        <Stage1TankFiller unit={unit09Manifest} onBackToHub={onBack} rng={createSeededRng(seed)} />
      </ProgressProvider>
    );

    // 依序通過 3 題隨機題
    expectedRound1.forEach((q, idx) => {
      expect(screen.getByTestId('mission-card-overlay')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

      if (idx === 0) {
        expect(screen.queryByTestId('solved-classification-badge')).not.toBeInTheDocument();
        expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(/封箱|開蓋/);
        // 先故意答錯一次觸發溫和提示並累計家長小筆記試錯
        fireEvent.click(document.getElementById('btn-submit-stage1')!);
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('油桶裡的油量還不太對');
      }

      fillCellsAcrossBarrels('s1-barrel', q.barrelCount, q.denominator, q.targetCells);
      setStepperValue('s1-ans', q.expected.whole, q.expected.numerator);
      fireEvent.click(document.getElementById('btn-submit-stage1')!);
      expect(screen.getByTestId('solved-classification-badge')).toBeInTheDocument();
      fireEvent.click(document.getElementById('btn-next-step-stage1')!);
    });

    // 過關畫面顯示規律與「再挑戰一輪新題目」按鈕
    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent(
      '假分數和帶分數的油量其實一樣多'
    );
    const replayBtn = screen.getByRole('button', { name: '再挑戰一輪新題目' });
    fireEvent.click(replayBtn);

    // 點擊重玩後回到第 1 題任務卡，且簽名與第一輪第 1 題不同
    expect(screen.getByTestId('mission-card-overlay')).toBeInTheDocument();
    const sigEl = document.querySelector('[data-question-signature]');
    expect(sigEl?.getAttribute('data-question-signature')).not.toBe(expectedRound1[0].signature);

    // 確認先前的試錯次數與新遊玩次數皆保留累積在 localStorage
    const saved = JSON.parse(window.localStorage.getItem('g4_math_lab_progress_v1')!);
    expect(saved.units['math-4a-unit09'].stages['stage-1'].totalMistakes).toBe(1);
    expect(saved.units['math-4a-unit09'].stages['stage-1'].playCount).toBe(2);
  });

  it('關卡 2：驗證隨機比大小與雙向互換、答錯不代報格數與「再挑戰一輪新題目」', () => {
    const seed = 24680;
    const expectedRound1 = generateStage2Round(createSeededRng(seed));

    render(
      <ProgressProvider>
        <Stage2Qualifying unit={unit09Manifest} onBackToHub={() => {}} rng={createSeededRng(seed)} />
      </ProgressProvider>
    );

    expectedRound1.forEach((q, idx) => {
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

      if (q.kind === 'compare') {
        if (idx === 0) {
          // 刻意先點一個錯誤選項，確認出現溫和開蓋引導且累計試錯
          const wrongChoice = q.expectedComparison === 'gt' ? 'lt' : 'gt';
          fireEvent.click(document.getElementById(`btn-compare-${wrongChoice}`)!);
          expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('點開「1 整桶」');
        }
        fireEvent.click(document.getElementById(`btn-compare-${q.expectedComparison}`)!);
        fireEvent.click(document.getElementById('btn-next-step-stage2')!);
      } else {
        setStepperValue(
          's2-convert',
          q.direction === 'improper_to_mixed' ? q.expected.whole : null,
          q.expected.numerator
        );
        fireEvent.click(document.getElementById('btn-submit-stage2-convert')!);
        fireEvent.click(document.getElementById('btn-finish-stage2')!);
      }
    });

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent(
      '比大小前先變成同一種記法'
    );
    expect(screen.getByRole('button', { name: '再挑戰一輪新題目' })).toBeInTheDocument();
  });

  it('關卡 3：驗證隨機進位加、借位帶分數減與整數減分數，含逐格點油、借 1 當 10 提示與「再挑戰一輪新題目」', () => {
    const seed = 35791;
    const expectedRound1 = generateStage3Round(createSeededRng(seed));

    render(
      <ProgressProvider>
        <Stage3PitStopAddSub
          unit={unit09Manifest}
          onBackToHub={() => {}}
          rng={createSeededRng(seed)}
        />
      </ProgressProvider>
    );

    expectedRound1.forEach((q) => {
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(/打包|開蓋/);

      const den = q.denominator;
      const initialCells = toTotalCells(q.initial);
      const targetCells = toTotalCells(q.expected);

      if (q.mode === 'add') {
        // 補進 addend 格數：從第 initial.whole 桶起往後點擊空格
        let toAdd = targetCells - initialCells;
        for (let b = q.initial.whole; b < q.barrelCount && toAdd > 0; b++) {
          const already = b === q.initial.whole ? q.initial.numerator : 0;
          for (let c = already + 1; c <= den && toAdd > 0; c++) {
            fireEvent.click(screen.getByTestId(`barrel-${b}-cell-${c}`));
            toAdd--;
          }
        }
      } else {
        // 借位減法測試一次「借 1 當 10」迷思提示（僅於 Q2）
        if (q.subType === 'borrow_sub') {
          const borrowTenNum = q.expected.numerator + (10 - den);
          setStepperValue('s3-ans', q.expected.whole, borrowTenNum);
          fireEvent.click(document.getElementById('btn-submit-stage3')!);
          expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('不是 10 格');
        }

        // 先開所有封箱整桶並由高往低逐格抽掉 subtrahend 格數
        let toDrain = initialCells - targetCells;
        for (let b = q.barrelCount - 1; b >= 0 && toDrain > 0; b--) {
          const sealedBtn = screen.queryByTestId(`interactive-sealed-barrel-${b}`);
          let filledInB = b < q.initial.whole ? den : b === q.initial.whole ? q.initial.numerator : 0;
          if (sealedBtn && filledInB > 0) {
            fireEvent.click(sealedBtn);
          }
          for (let c = filledInB; c >= 1 && toDrain > 0; c--) {
            fireEvent.click(screen.getByTestId(`barrel-${b}-cell-${c}`));
            toDrain--;
          }
        }
      }

      setStepperValue('s3-ans', q.expected.whole, q.expected.numerator);
      fireEvent.click(document.getElementById('btn-submit-stage3')!);
      fireEvent.click(document.getElementById('btn-next-step-stage3')!);
    });

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent(
      '這台車 1 桶是幾格（分母），倒出來就是幾格'
    );
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    expect(screen.getByTestId('mission-card-overlay')).toBeInTheDocument();

    const saved = JSON.parse(window.localStorage.getItem('g4_math_lab_progress_v1')!);
    expect(saved.units['math-4a-unit09'].stages['stage-3'].totalMistakes).toBe(1);
  });

  it('關卡 4：驗證隨機分數整數倍、動態陷阱選項觸發切細格拋錨動畫與「再挑戰一輪新題目」', () => {
    const seed = 46802;
    const expectedRound1 = generateStage4Round(createSeededRng(seed));

    render(
      <ProgressProvider>
        <Stage4SprintMult unit={unit09Manifest} onBackToHub={() => {}} rng={createSeededRng(seed)} />
      </ProgressProvider>
    );

    expectedRound1.forEach((q) => {
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

      if (q.kind === 'accumulate') {
        expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toContain('分母不變');
        fillCellsAcrossBarrels(
          's4-barrel',
          q.barrelCount,
          q.denominator,
          q.expectedImproper.numerator
        );
        setStepperValue('s4-ans', q.expectedMixed.whole, q.expectedMixed.numerator);
        fireEvent.click(document.getElementById('btn-submit-stage4')!);
        fireEvent.click(document.getElementById('btn-next-step-stage4')!);
      } else {
        // 先點動態生成的「分子分母都乘上倍數」陷阱選項 -> 觸發切細格對照與第 1 圈沒油拋錨
        fireEvent.click(document.getElementById('btn-opt-trap-denom')!);
        fireEvent.click(document.getElementById('btn-submit-stage4-trap')!);
        expect(screen.getByTestId('fine-slice-comparison')).toBeInTheDocument();
        expect(screen.getByTestId('car-sputter-badge')).toHaveTextContent(
          '第 1 圈跑完就沒油停下啦'
        );

        // 改選正解並逐格點滿油桶後出發過關
        fireEvent.click(document.getElementById('btn-opt-correct')!);
        fillCellsAcrossBarrels('s4-barrel', q.barrelCount, q.denominator, q.expected.numerator);
        fireEvent.click(document.getElementById('btn-submit-stage4-trap')!);
        fireEvent.click(document.getElementById('btn-finish-stage4')!);
      }
    });

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent(
      '油桶 1 桶分幾格（分母）從頭到尾都沒變'
    );
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    expect(screen.getByTestId('mission-card-overlay')).toBeInTheDocument();

    const saved = JSON.parse(window.localStorage.getItem('g4_math_lab_progress_v1')!);
    expect(saved.units['math-4a-unit09'].stages['stage-4'].totalMistakes).toBe(1);
  });
});
