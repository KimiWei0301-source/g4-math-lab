import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { unit09Manifest } from '../../src/units/math-4a-unit09';
import { Stage1TankFiller } from '../../src/units/math-4a-unit09/stages/Stage1TankFiller';
import { Stage2Qualifying } from '../../src/units/math-4a-unit09/stages/Stage2Qualifying';
import { Stage3PitStopAddSub } from '../../src/units/math-4a-unit09/stages/Stage3PitStopAddSub';
import { Stage4SprintMult } from '../../src/units/math-4a-unit09/stages/Stage4SprintMult';

describe('四大關卡自主數格、逐格點油、答錯才提示與完整過關整合測試', () => {
  it('關卡 1：驗證初始無自動計數與劇透提示、逐格點油填答、答錯才提示與過關規律', () => {
    const onBack = vi.fn();
    render(
      <ProgressProvider>
        <Stage1TankFiller unit={unit09Manifest} onBackToHub={onBack} />
      </ProgressProvider>
    );

    // 任務 1（3/4）：先讀任務卡
    expect(screen.getByTestId('mission-card-overlay')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    expect(screen.queryByTestId('mission-card-overlay')).not.toBeInTheDocument();
    // 初始畫面不預先顯示分數分類或封箱提示
    expect(screen.queryByTestId('solved-classification-badge')).not.toBeInTheDocument();
    expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(/封箱|開蓋/);

    // 只點 1 格就按確認 -> 答錯才出現溫和提示且不劇透差幾格
    fireEvent.click(screen.getByTestId('s1-barrel-0-cell-1'));
    expect(screen.getByTestId('s1-barrel-0-cell-1')).toHaveAttribute('data-filled', 'true');
    fireEvent.click(document.getElementById('btn-submit-stage1')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('油桶裡的油量還不太對');

    // 點滿 3 格並測試點已有油格可抽掉再補回
    fireEvent.click(screen.getByTestId('s1-barrel-0-cell-2'));
    fireEvent.click(screen.getByTestId('s1-barrel-0-cell-3'));
    fireEvent.click(screen.getByTestId('s1-barrel-0-cell-4'));
    expect(screen.getByTestId('s1-barrel-0-cell-4')).toHaveAttribute('data-filled', 'true');
    fireEvent.click(screen.getByTestId('s1-barrel-0-cell-4')); // 點有油格抽回 1 格
    expect(screen.getByTestId('s1-barrel-0-cell-4')).toHaveAttribute('data-filled', 'false');

    // 填入分子 3 送出過關 -> 過關後才亮出「真分數」徽章
    for (let i = 0; i < 3; i++) {
      fireEvent.click(document.getElementById('s1-ans-num-inc')!);
    }
    fireEvent.click(document.getElementById('btn-submit-stage1')!);
    expect(screen.getByTestId('solved-classification-badge')).toHaveTextContent('真分數');
    fireEvent.click(document.getElementById('btn-next-step-stage1')!);

    // 任務 2（4/4 = 1）：逐格點滿 4 格，主動封箱整桶，填入 1 整桶過關
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    for (let cell = 1; cell <= 4; cell++) {
      fireEvent.click(screen.getByTestId(`s1-barrel-0-cell-${cell}`));
    }
    fireEvent.click(screen.getByTestId('btn-seal-s1-barrel-0'));
    fireEvent.click(document.getElementById('s1-ans-whole-inc')!);
    fireEvent.click(document.getElementById('btn-submit-stage1')!);
    expect(screen.getByTestId('solved-classification-badge')).toHaveTextContent('假分數');
    fireEvent.click(document.getElementById('btn-next-step-stage1')!);

    // 任務 3（7 格帶分數 1 又 3/4）：點滿 7 格
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    for (let cell = 1; cell <= 4; cell++) {
      fireEvent.click(screen.getByTestId(`s1-barrel-0-cell-${cell}`));
    }
    for (let cell = 1; cell <= 3; cell++) {
      fireEvent.click(screen.getByTestId(`s1-barrel-1-cell-${cell}`));
    }

    // 若填入假分數 7/4 -> 答錯才出現引導改寫成帶分數之提示
    for (let i = 0; i < 7; i++) {
      fireEvent.click(document.getElementById('s1-ans-num-inc')!);
    }
    fireEvent.click(document.getElementById('btn-submit-stage1')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('帶分數');

    // 主動封箱第一桶並改填 1 又 3/4 過關
    fireEvent.click(screen.getByTestId('btn-seal-s1-barrel-0'));
    fireEvent.click(document.getElementById('s1-ans-whole-inc')!);
    for (let i = 0; i < 4; i++) {
      fireEvent.click(document.getElementById('s1-ans-num-dec')!);
    }
    fireEvent.click(document.getElementById('btn-submit-stage1')!);
    fireEvent.click(document.getElementById('btn-next-step-stage1')!);

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent(
      '假分數和帶分數的油量其實一樣多'
    );
    const saved = JSON.parse(window.localStorage.getItem('g4_math_lab_progress_v1')!);
    expect(saved.units['math-4a-unit09'].stages['stage-1'].totalMistakes).toBe(2);
  });

  it('關卡 2：驗證逐格可點油桶、主動開蓋與封箱比大小、答錯不代報答案與 2 又 3/8 換 19/8 過關', () => {
    render(
      <ProgressProvider>
        <Stage2Qualifying unit={unit09Manifest} onBackToHub={() => {}} />
      </ProgressProvider>
    );

    // 題 1：9/4 < 2 又 3/4（藍隊比較多）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    // 初始畫面不預先提醒「拆開整桶」
    expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(/拆開|開蓋|封箱/);

    // 刻意選錯 -> 答錯才出現溫和引導，且不直接報出「9 格 / 11 格」答案
    fireEvent.click(document.getElementById('btn-compare-gt')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('點開「1 整桶」');
    expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toContain('11 格');

    // 主動點開藍隊第 1 整桶並點擊油格測試增減、再按還原油量，最後選藍隊比較多過關
    fireEvent.click(screen.getByTestId('interactive-sealed-s2-blue-0'));
    fireEvent.click(screen.getByTestId('s2-blue-0-cell-4')); // 點有油格抽 1 格
    expect(screen.getByTestId('s2-blue-0-cell-4')).toHaveAttribute('data-filled', 'false');
    fireEvent.click(document.getElementById('btn-s2-reset-tank')!);
    fireEvent.click(document.getElementById('btn-compare-lt')!);
    fireEvent.click(document.getElementById('btn-next-step-stage2')!);

    // 題 2：11/5 = 2 又 1/5（一樣多）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    fireEvent.click(document.getElementById('btn-compare-eq')!);
    fireEvent.click(document.getElementById('btn-next-step-stage2')!);

    // 題 3：3 又 1/6 > 17/6（紅隊比較多）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    fireEvent.click(document.getElementById('btn-compare-gt')!);
    fireEvent.click(document.getElementById('btn-next-step-stage2')!);

    // 題 4：2 又 3/8 換假分數 19/8（橫向 8 格互動油桶）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    // 先答錯一次觸發提示
    fireEvent.click(document.getElementById('btn-submit-stage2-convert')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('開蓋');

    // 主動點開橫向整桶 1，數完填入 19/8 過關
    fireEvent.click(screen.getByTestId('interactive-sealed-s2-conv-0'));
    expect(screen.getByTestId('s2-conv-0-cell-8')).toHaveAttribute('data-filled', 'true');
    for (let i = 0; i < 19; i++) {
      fireEvent.click(document.getElementById('s2-convert-num-inc')!);
    }
    fireEvent.click(document.getElementById('btn-submit-stage2-convert')!);
    fireEvent.click(document.getElementById('btn-finish-stage2')!);

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent(
      '比大小前先變成同一種記法'
    );
    const saved = JSON.parse(window.localStorage.getItem('g4_math_lab_progress_v1')!);
    expect(saved.units['math-4a-unit09'].stages['stage-2'].totalMistakes).toBe(2);
  });

  it('關卡 3：驗證初始無解題提示、答錯才提示並計入家長小筆記、油桶逐格點擊增減油量與完整過關', () => {
    render(
      <ProgressProvider>
        <Stage3PitStopAddSub unit={unit09Manifest} onBackToHub={() => {}} />
      </ProgressProvider>
    );

    // 題目 1：1 又 5/6 + 4/6 = 2 又 3/6
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(/打包|開蓋/);

    // 學生直接點擊空格補進 4 格油，並測試多點 1 格再點有油格抽回
    fireEvent.click(screen.getByTestId('barrel-1-cell-6'));
    expect(screen.getByTestId('barrel-1-cell-6')).toHaveAttribute('data-filled', 'true');
    fireEvent.click(screen.getByTestId('barrel-2-cell-1'));
    fireEvent.click(screen.getByTestId('barrel-2-cell-2'));
    fireEvent.click(screen.getByTestId('barrel-2-cell-3'));
    fireEvent.click(screen.getByTestId('barrel-2-cell-4'));
    expect(screen.getByTestId('barrel-2-cell-4')).toHaveAttribute('data-filled', 'true');
    fireEvent.click(screen.getByTestId('barrel-2-cell-4'));
    expect(screen.getByTestId('barrel-2-cell-4')).toHaveAttribute('data-filled', 'false');

    // 先刻意填入未進位答案 1 又 9/6 -> 答錯才出現滿桶打包提示
    fireEvent.click(document.getElementById('s3-ans-whole-inc')!);
    for (let i = 0; i < 9; i++) {
      fireEvent.click(document.getElementById('s3-ans-num-inc')!);
    }
    fireEvent.click(document.getElementById('btn-submit-stage3')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('滿 1 整桶');

    // 封箱整桶並改填 2 又 3/6（不強制約分）過關
    fireEvent.click(screen.getByTestId('btn-seal-barrel-1'));
    fireEvent.click(document.getElementById('s3-ans-whole-inc')!);
    for (let i = 0; i < 6; i++) {
      fireEvent.click(document.getElementById('s3-ans-num-dec')!);
    }
    fireEvent.click(document.getElementById('btn-submit-stage3')!);
    fireEvent.click(document.getElementById('btn-next-step-stage3')!);

    // 題目 2：3 又 1/6 - 1 又 4/6 = 1 又 3/6
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(/開蓋/);

    // 尚未開桶直接送出 -> 答錯才提示開蓋
    fireEvent.click(document.getElementById('btn-submit-stage3')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('開蓋');

    // 借 1 當 10 迷思答案 1 又 7/6 -> 答錯提示「不是 10 格」
    fireEvent.click(document.getElementById('s3-ans-whole-inc')!);
    for (let i = 0; i < 7; i++) {
      fireEvent.click(document.getElementById('s3-ans-num-inc')!);
    }
    fireEvent.click(document.getElementById('btn-submit-stage3')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('不是 10 格');

    // 自行點開整桶並逐格抽油至剩 1 又 3/6
    fireEvent.click(screen.getByTestId('interactive-sealed-barrel-2'));
    for (let level = 6; level >= 1; level--) {
      fireEvent.click(screen.getByTestId(`barrel-2-cell-${level}`));
    }
    fireEvent.click(screen.getByTestId('barrel-3-cell-1'));
    fireEvent.click(screen.getByTestId('interactive-sealed-barrel-1'));
    fireEvent.click(screen.getByTestId('barrel-1-cell-6'));
    fireEvent.click(screen.getByTestId('barrel-1-cell-5'));
    fireEvent.click(screen.getByTestId('barrel-1-cell-4'));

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

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent(
      '這台車 1 桶是幾格（分母），倒出來就是幾格'
    );
    const saved = JSON.parse(window.localStorage.getItem('g4_math_lab_progress_v1')!);
    expect(saved.units['math-4a-unit09'].stages['stage-3'].totalMistakes).toBe(3);
  });

  it('關卡 4：驗證移除一鍵累加與預設提示、逐格點油填答，與誤選 6/21 觸發 21 細格拋錨動畫', () => {
    render(
      <ProgressProvider>
        <Stage4SprintMult unit={unit09Manifest} onBackToHub={() => {}} />
      </ProgressProvider>
    );

    // 題目 1：3/5 * 4 = 2 又 2/5（12 格）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    // 初始畫面不預先提示「分母不變」
    expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toContain('分母不變');

    // 直接逐格點擊加滿 12 格（5 + 5 + 2）
    for (let c = 1; c <= 5; c++) fireEvent.click(screen.getByTestId(`s4-barrel-0-cell-${c}`));
    for (let c = 1; c <= 5; c++) fireEvent.click(screen.getByTestId(`s4-barrel-1-cell-${c}`));
    fireEvent.click(screen.getByTestId('s4-barrel-2-cell-1'));
    fireEvent.click(screen.getByTestId('s4-barrel-2-cell-2'));

    // 填入 2 又 2/5 過關
    fireEvent.click(document.getElementById('s4-ans-whole-inc')!);
    fireEvent.click(document.getElementById('s4-ans-whole-inc')!);
    fireEvent.click(document.getElementById('s4-ans-num-inc')!);
    fireEvent.click(document.getElementById('s4-ans-num-inc')!);
    fireEvent.click(document.getElementById('btn-submit-stage4')!);
    fireEvent.click(document.getElementById('btn-next-step-stage4')!);

    // 題目 2：1 又 1/4 * 3 = 3 又 3/4（15 格）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    for (let b = 0; b < 3; b++) {
      for (let c = 1; c <= 4; c++) {
        fireEvent.click(screen.getByTestId(`s4-barrel-${b}-cell-${c}`));
      }
      fireEvent.click(screen.getByTestId(`btn-seal-s4-barrel-${b}`));
    }
    for (let c = 1; c <= 3; c++) {
      fireEvent.click(screen.getByTestId(`s4-barrel-3-cell-${c}`));
    }
    for (let i = 0; i < 3; i++) {
      fireEvent.click(document.getElementById('s4-ans-whole-inc')!);
      fireEvent.click(document.getElementById('s4-ans-num-inc')!);
    }
    fireEvent.click(document.getElementById('btn-submit-stage4')!);
    fireEvent.click(document.getElementById('btn-next-step-stage4')!);

    // 題目 3：2/7 * 3 = 6/7（迷思陷阱對決 + 橫向 7 格互動油桶）
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    // 先選 6/21 按確認出發 -> 觸發 21 細格等長對照與第 1 圈沒油拋錨
    fireEvent.click(document.getElementById('btn-opt-trap-21')!);
    fireEvent.click(document.getElementById('btn-submit-stage4-trap')!);
    expect(screen.getByTestId('fine-slice-comparison')).toBeInTheDocument();
    expect(screen.getByTestId('car-sputter-badge')).toHaveTextContent('第 1 圈跑完就沒油停下啦');

    // 改選正解 6/7，但還沒點滿油桶 -> 答錯溫和提醒先幫賽車裝滿 3 圈油量
    fireEvent.click(document.getElementById('btn-opt-correct-7')!);
    fireEvent.click(document.getElementById('btn-submit-stage4-trap')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('裝滿 3 圈');

    // 逐格點擊橫向 7 格油桶加滿 6 格後確認出發過關
    for (let c = 1; c <= 6; c++) {
      fireEvent.click(screen.getByTestId(`s4-barrel-0-cell-${c}`));
    }
    fireEvent.click(document.getElementById('btn-submit-stage4-trap')!);
    fireEvent.click(document.getElementById('btn-finish-stage4')!);

    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent(
      '油桶 1 桶分幾格（分母）從頭到尾都沒變'
    );
    const saved = JSON.parse(window.localStorage.getItem('g4_math_lab_progress_v1')!);
    expect(saved.units['math-4a-unit09'].stages['stage-4'].totalMistakes).toBe(2);
  });
});
