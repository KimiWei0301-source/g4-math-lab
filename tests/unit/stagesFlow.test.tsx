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

  it('關卡 3：驗證進位加法不強制約分（2 又 3/6）與借位減法「借 1 當 10」迷思提示', () => {
    render(
      <ProgressProvider>
        <Stage3PitStopAddSub unit={unit09Manifest} onBackToHub={() => {}} />
      </ProgressProvider>
    );

    // 題目 1：1 又 5/6 + 4/6 = 2 又 3/6
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    fireEvent.click(document.getElementById('btn-s3-pour')!);
    fireEvent.click(document.getElementById('btn-s3-pack')!);

    // 填入整桶 2、分子 3（分母預設 6）
    fireEvent.click(document.getElementById('s3-ans-whole-inc')!);
    fireEvent.click(document.getElementById('s3-ans-whole-inc')!);
    fireEvent.click(document.getElementById('s3-ans-num-inc')!);
    fireEvent.click(document.getElementById('s3-ans-num-inc')!);
    fireEvent.click(document.getElementById('s3-ans-num-inc')!);
    fireEvent.click(document.getElementById('btn-submit-stage3')!);
    fireEvent.click(document.getElementById('btn-next-step-stage3')!);

    // 題目 2：3 又 1/6 - 1 又 4/6 借位減法
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    // 步驟 A：抽掉 1 整桶
    fireEvent.click(document.getElementById('btn-s3-sub-whole')!);
    // 步驟 B：散格只有 1 格不夠抽 4 格 -> 提示開蓋倒油
    fireEvent.click(document.getElementById('btn-s3-sub-scatter')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('不夠抽 4 格');

    // 步驟 C：點擊整桶開蓋倒出 6 格變成 1 又 7/6
    fireEvent.click(screen.getByTestId('sealed-barrel-open-btn'));
    expect(screen.getByTestId('s3-live-tank-readout')).toHaveTextContent('7');

    // 步驟 D：抽掉 4 格散油
    fireEvent.click(document.getElementById('btn-s3-sub-scatter')!);

    // 刻意測試輸入「借 1 當 10」錯誤答案 1 又 7/6
    fireEvent.click(document.getElementById('s3-ans-whole-inc')!);
    for (let i = 0; i < 7; i++) {
      fireEvent.click(document.getElementById('s3-ans-num-inc')!);
    }
    fireEvent.click(document.getElementById('btn-submit-stage3')!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('不是 10 格');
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
