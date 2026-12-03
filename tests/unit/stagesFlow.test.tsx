import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { unit09Manifest } from '../../src/units/math-4a-unit09';
import { Stage1TankFiller } from '../../src/units/math-4a-unit09/stages/Stage1TankFiller';
import { Stage2Qualifying } from '../../src/units/math-4a-unit09/stages/Stage2Qualifying';
import { Stage3PitStopAddSub } from '../../src/units/math-4a-unit09/stages/Stage3PitStopAddSub';
import { Stage4SprintMult } from '../../src/units/math-4a-unit09/stages/Stage4SprintMult';

describe('四大關卡互動循環、審題緩衝與迷思回饋測試', () => {
  it('關卡 1：完整走過審題緩衝、真分數、等於 1 假分數、帶分數封箱與過關一句話規律', () => {
    const onBack = vi.fn();
    render(
      <ProgressProvider>
        <Stage1TankFiller unit={unit09Manifest} onBackToHub={onBack} />
      </ProgressProvider>
    );

    // 任務 1：先讀任務卡
    expect(screen.getByTestId('mission-card-overlay')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    expect(screen.queryByTestId('mission-card-overlay')).not.toBeInTheDocument();

    // 少倒時按確認，工程師微笑提示還差幾格
    fireEvent.click(document.getElementById('btn-pour-cell')!);
    fireEvent.click(document.getElementById('btn-submit-stage1')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('還差 2 格');

    // 補滿 3 格過關
    fireEvent.click(document.getElementById('btn-pour-cell')!);
    fireEvent.click(document.getElementById('btn-pour-cell')!);
    expect(screen.getByTestId('live-fraction-badge')).toHaveTextContent('真分數');
    fireEvent.click(document.getElementById('btn-submit-stage1')!);
    fireEvent.click(document.getElementById('btn-next-step-stage1')!);

    // 任務 2：4 格封箱成 1 整桶
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    for (let i = 0; i < 4; i++) {
      fireEvent.click(document.getElementById('btn-pour-cell')!);
    }
    fireEvent.click(document.getElementById('btn-pack-barrel')!);
    fireEvent.click(document.getElementById('btn-submit-stage1')!);
    fireEvent.click(document.getElementById('btn-next-step-stage1')!);

    // 任務 3：7 格封箱成 1 又 3/4 並顯示過關一句話規律
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    for (let i = 0; i < 7; i++) {
      fireEvent.click(document.getElementById('btn-pour-cell')!);
    }
    fireEvent.click(document.getElementById('btn-pack-barrel')!);
    fireEvent.click(document.getElementById('btn-submit-stage1')!);
    fireEvent.click(document.getElementById('btn-next-step-stage1')!);

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent(
      '假分數和帶分數的油量其實一樣多'
    );
  });

  it('關卡 2：驗證拆包探索比大小、心算預測與 2 又 3/8 換假分數 19/8 完整過關', () => {
    render(
      <ProgressProvider>
        <Stage2Qualifying unit={unit09Manifest} onBackToHub={() => {}} />
      </ProgressProvider>
    );

    // 題 1：9/4 < 2 又 3/4（藍隊比較多）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    fireEvent.click(document.getElementById('btn-toggle-blue-pack')!);
    fireEvent.click(document.getElementById('btn-compare-lt')!);
    fireEvent.click(document.getElementById('btn-next-step-stage2')!);

    // 題 2：11/5 = 2 又 1/5（一樣多）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    fireEvent.click(document.getElementById('btn-compare-eq')!);
    fireEvent.click(document.getElementById('btn-next-step-stage2')!);

    // 題 3：心算挑戰 3 又 1/6 > 17/6（紅隊比較多）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    fireEvent.click(document.getElementById('btn-compare-gt')!);
    fireEvent.click(document.getElementById('btn-next-step-stage2')!);

    // 題 4：2 又 3/8 換成假分數 19/8
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    for (let i = 0; i < 19; i++) {
      fireEvent.click(document.getElementById('s2-convert-num-inc')!);
    }
    fireEvent.click(document.getElementById('btn-submit-stage2-convert')!);
    fireEvent.click(document.getElementById('btn-finish-stage2')!);

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent(
      '比大小前先變成同一種記法'
    );
  });

  it('關卡 3：驗證初始無解題提示、答錯才提示並計入家長小筆記、油桶逐格點擊增減油量與完整過關', () => {
    render(
      <ProgressProvider>
        <Stage3PitStopAddSub unit={unit09Manifest} onBackToHub={() => {}} />
      </ProgressProvider>
    );

    // 題目 1：1 又 5/6 + 4/6 = 2 又 3/6
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    // 初始畫面不提前顯示「打包」或「開蓋」解題提示
    expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(/打包|開蓋/);

    // 學生直接點擊空格補進 4 格油：油桶 2 補滿第 6 格，油桶 3 點擊 3 個空格（並測試多點 1 格再點有油格抽回）
    fireEvent.click(screen.getByTestId('barrel-1-cell-6'));
    expect(screen.getByTestId('barrel-1-cell-6')).toHaveAttribute('data-filled', 'true');
    fireEvent.click(screen.getByTestId('barrel-2-cell-1'));
    fireEvent.click(screen.getByTestId('barrel-2-cell-2'));
    fireEvent.click(screen.getByTestId('barrel-2-cell-3'));
    fireEvent.click(screen.getByTestId('barrel-2-cell-4')); // 多點 1 格變成 4 格
    expect(screen.getByTestId('barrel-2-cell-4')).toHaveAttribute('data-filled', 'true');
    fireEvent.click(screen.getByTestId('barrel-2-cell-4')); // 點已有油的格子抽掉 1 格回 3 格
    expect(screen.getByTestId('barrel-2-cell-4')).toHaveAttribute('data-filled', 'false');

    // 先刻意填入未進位答案 1 又 9/6 按確認 -> 答錯才出現滿桶打包提示
    fireEvent.click(document.getElementById('s3-ans-whole-inc')!);
    for (let i = 0; i < 9; i++) {
      fireEvent.click(document.getElementById('s3-ans-num-inc')!);
    }
    fireEvent.click(document.getElementById('btn-submit-stage3')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('滿 1 整桶');

    // 將油桶 2 封箱整桶，修正答案為 2 又 3/6（不強制約分）送出過關
    fireEvent.click(screen.getByTestId('btn-seal-barrel-1'));
    fireEvent.click(document.getElementById('s3-ans-whole-inc')!); // whole: 1 -> 2
    for (let i = 0; i < 6; i++) {
      fireEvent.click(document.getElementById('s3-ans-num-dec')!); // num: 9 -> 3
    }
    fireEvent.click(document.getElementById('btn-submit-stage3')!);
    fireEvent.click(document.getElementById('btn-next-step-stage3')!);

    // 題目 2：3 又 1/6 - 1 又 4/6 = 1 又 3/6
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    // 初始畫面絕不提前劇透「開蓋」
    expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(/開蓋/);

    // 尚未開桶直接送出錯誤答案 -> 答錯才提示「1 整桶開蓋」
    fireEvent.click(document.getElementById('btn-submit-stage3')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('開蓋');

    // 刻意測試「借 1 當 10」迷思答案 1 又 7/6 -> 答錯提示「不是 10 格」
    fireEvent.click(document.getElementById('s3-ans-whole-inc')!);
    for (let i = 0; i < 7; i++) {
      fireEvent.click(document.getElementById('s3-ans-num-inc')!);
    }
    fireEvent.click(document.getElementById('btn-submit-stage3')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('不是 10 格');

    // 孩子自行點開兩個整桶，逐格點擊抽掉 1 整桶（6 格）＋ 4 格 ＝ 共抽掉 10 格（剩 9 格）
    fireEvent.click(screen.getByTestId('interactive-sealed-barrel-2'));
    for (let level = 6; level >= 1; level--) {
      fireEvent.click(screen.getByTestId(`barrel-2-cell-${level}`));
    }
    fireEvent.click(screen.getByTestId('barrel-3-cell-1')); // 抽掉原本那 1 格散油
    fireEvent.click(screen.getByTestId('interactive-sealed-barrel-1'));
    fireEvent.click(screen.getByTestId('barrel-1-cell-6'));
    fireEvent.click(screen.getByTestId('barrel-1-cell-5'));
    fireEvent.click(screen.getByTestId('barrel-1-cell-4')); // 再抽 3 格，油桶 2 剩 3 格

    // 將分子由 7 調為 3（答案 1 又 3/6）確認過關
    for (let i = 0; i < 4; i++) {
      fireEvent.click(document.getElementById('s3-ans-num-dec')!);
    }
    fireEvent.click(document.getElementById('btn-submit-stage3')!);
    fireEvent.click(document.getElementById('btn-next-step-stage3')!);

    // 題目 3：2 - 3/5 = 1 又 2/5
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    fireEvent.click(screen.getByTestId('interactive-sealed-barrel-1'));
    fireEvent.click(screen.getByTestId('barrel-1-cell-5'));
    fireEvent.click(screen.getByTestId('barrel-1-cell-4'));
    fireEvent.click(screen.getByTestId('barrel-1-cell-3'));

    fireEvent.click(document.getElementById('s3-ans-whole-inc')!);
    fireEvent.click(document.getElementById('s3-ans-num-inc')!);
    fireEvent.click(document.getElementById('s3-ans-num-inc')!);
    fireEvent.click(document.getElementById('btn-submit-stage3')!);
    fireEvent.click(document.getElementById('btn-next-step-stage3')!);

    // 確認過關規律出現，且先前的試錯次數已寫入 localStorage 家長小筆記
    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent(
      '這台車 1 桶是幾格（分母），倒出來就是幾格'
    );
    const savedRaw = window.localStorage.getItem('g4_math_lab_progress_v1');
    expect(savedRaw).not.toBeNull();
    const saved = JSON.parse(savedRaw!);
    expect(saved.units['math-4a-unit09'].stages['stage-3'].totalMistakes).toBe(3);
  });

  it('關卡 4：驗證連加整數倍與第 3 題誤選 6/21 時觸發切 21 格賽車沒油停下動畫', () => {
    render(
      <ProgressProvider>
        <Stage4SprintMult unit={unit09Manifest} onBackToHub={() => {}} />
      </ProgressProvider>
    );

    // 題目 1：3/5 * 4 = 12/5 (或 2 又 2/5)
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    for (let i = 0; i < 4; i++) {
      fireEvent.click(document.getElementById('btn-s4-add-lap')!);
    }
    fireEvent.click(document.getElementById('s4-ans-whole-inc')!);
    fireEvent.click(document.getElementById('s4-ans-whole-inc')!);
    fireEvent.click(document.getElementById('s4-ans-num-inc')!);
    fireEvent.click(document.getElementById('s4-ans-num-inc')!);
    fireEvent.click(document.getElementById('btn-submit-stage4')!);
    fireEvent.click(document.getElementById('btn-next-step-stage4')!);

    // 題目 2：1 又 1/4 * 3 = 3 又 3/4
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    for (let i = 0; i < 3; i++) {
      fireEvent.click(document.getElementById('btn-s4-add-lap')!);
    }
    for (let i = 0; i < 3; i++) {
      fireEvent.click(document.getElementById('s4-ans-whole-inc')!);
      fireEvent.click(document.getElementById('s4-ans-num-inc')!);
    }
    fireEvent.click(document.getElementById('btn-submit-stage4')!);
    fireEvent.click(document.getElementById('btn-next-step-stage4')!);

    // 題目 3：點選經典迷思項 6/21 -> 觸發 21 細格對照與第 1 圈沒油拋錨
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    fireEvent.click(document.getElementById('btn-opt-trap-21')!);
    expect(screen.getByTestId('fine-slice-21-comparison')).toBeInTheDocument();
    expect(screen.getByTestId('car-sputter-badge')).toHaveTextContent('第 1 圈跑完就沒油停下啦');

    // 改選正解 6/7 過關
    fireEvent.click(document.getElementById('btn-opt-correct-7')!);
    fireEvent.click(document.getElementById('btn-finish-stage4')!);
    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent(
      '油桶 1 桶分幾格（分母）從頭到尾都沒變'
    );
  });
});
