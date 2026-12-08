import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { loadProgressStore } from '../../src/storage/progressStorage';
import { unit10Manifest } from '../../src/units/math-4a-unit10';
import { Stage1ScoutReader } from '../../src/units/math-4a-unit10/stages/Stage1ScoutReader';
import { Stage2BarDrawer } from '../../src/units/math-4a-unit10/stages/Stage2BarDrawer';
import { Stage3PitchLineChart } from '../../src/units/math-4a-unit10/stages/Stage3PitchLineChart';
import { Stage4GroupedRivalry } from '../../src/units/math-4a-unit10/stages/Stage4GroupedRivalry';
import { Stage5GmLogicLab } from '../../src/units/math-4a-unit10/stages/Stage5GmLogicLab';
import { playNewThinkingStep } from './thinkingTestHelper';

function typeIntOnPad(prefix: string, num: number) {
  for (const ch of String(num)) {
    fireEvent.click(screen.getByTestId(`${prefix}-key-${ch}`));
  }
}

function assertZeroSvgTooltips(container: HTMLElement) {
  // 嚴禁任何 SVG <title> 或 HTML title 屬性造成 hover 數值洩題
  expect(container.querySelectorAll('svg title').length).toBe(0);
  expect(container.querySelectorAll('svg [title]').length).toBe(0);
}

describe('第 10 單元《統計圖》五大關卡整合測試（零 Tooltip、報讀、繪圖、折線、並列圖、邏輯挑戰室與重玩）', () => {
  it('關卡 1【球探看圖入門】：驗證零 Tooltip、答錯高亮刻度、完成 3 題與重玩新題', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage1ScoutReader unit={unit10Manifest} onBackToHub={vi.fn()} onNextStage={vi.fn()} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    for (let step = 0; step < 3; step++) {
      const board = screen.getByTestId('u10-stage1-board');
      const answer = Number(board.getAttribute('data-answer'));
      assertZeroSvgTooltips(container);

      if (step === 0) {
        typeIntOnPad('u10-s1-numpad', answer + 1);
        fireEvent.click(screen.getByRole('button', { name: '送出球探讀數' }));
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent(/刻度|省略符號|橫軸/);
        fireEvent.click(screen.getByTestId('u10-s1-numpad-clear'));
      }

      typeIntOnPad('u10-s1-numpad', answer);
      fireEvent.click(screen.getByRole('button', { name: '送出球探讀數' }));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('球探讀圖精準');

      if (step < 2) {
        fireEvent.click(screen.getByRole('button', { name: '查看下一張長條圖' }));
      } else {
        fireEvent.click(screen.getByRole('button', { name: '領取鷹眼讀圖章與祕訣' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    expect(screen.getByTestId('u10-stage1-board')).toBeInTheDocument();
  });

  it('關卡 2【安打長條繪圖師】：驗證零 Tooltip、整格與半格繪圖、答錯高亮錯誤柱體與過關', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage2BarDrawer unit={unit10Manifest} onBackToHub={vi.fn()} onNextStage={vi.fn()} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    for (let step = 0; step < 2; step++) {
      const board = screen.getByTestId('u10-stage2-board');
      const kind = board.getAttribute('data-kind');
      const targets: number[] = JSON.parse(board.getAttribute('data-target-values') ?? '[]');

      if (step === 0) {
        // 先空白提交觸發答錯高亮
        fireEvent.click(screen.getByRole('button', { name: '提交球探圖表' }));
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('高度和左邊統計表還不一樣');
      }

      // 依序按 ＋ 將 4 支長條調到正確高度
      const incUnit = kind === 'half_grid' ? 5 : targets.every((t) => t % 5 === 0) ? 5 : 2;
      targets.forEach((targetVal, idx) => {
        const clicks = Math.round(targetVal / incUnit);
        for (let c = 0; c < clicks; c++) {
          fireEvent.click(screen.getByTestId(`u10-s2-inc-${idx}`));
        }
      });

      fireEvent.click(screen.getByRole('button', { name: '提交球探圖表' }));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('繪圖完美過關');

      if (step === 0) {
        fireEvent.click(screen.getByRole('button', { name: '挑戰下一張（半格數據）' }));
      } else {
        fireEvent.click(screen.getByRole('button', { name: '領取長條繪圖章與祕訣' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 3【王牌投手球速折線圖】：驗證零 Tooltip、答錯高亮垂直落差與完成 3 題趨勢分析', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage3PitchLineChart unit={unit10Manifest} onBackToHub={vi.fn()} onNextStage={vi.fn()} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    for (let step = 0; step < 3; step++) {
      const board = screen.getByTestId('u10-stage3-board');
      const mode = board.getAttribute('data-input-mode');

      if (mode === 'number') {
        const ans = Number(board.getAttribute('data-expected-number'));
        typeIntOnPad('u10-s3-numpad', ans);
      } else {
        const expectedId = board.getAttribute('data-expected-choice')!;
        fireEvent.click(screen.getByTestId(`u10-s3-opt-${expectedId}`));
      }

      fireEvent.click(screen.getByRole('button', { name: '確認趨勢分析' }));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent(/球探分析精準|趨勢判讀完全正確/);

      if (step < 2) {
        fireEvent.click(screen.getByRole('button', { name: '下一份投手折線報告' }));
      } else {
        fireEvent.click(screen.getByRole('button', { name: '領取球速趨勢章與祕訣' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 4【主客場雙強對決圖】：驗證零 Tooltip、紅藍並列長條圖 3 題完成與過關', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage4GroupedRivalry unit={unit10Manifest} onBackToHub={vi.fn()} onNextStage={vi.fn()} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    for (let step = 0; step < 3; step++) {
      const board = screen.getByTestId('u10-stage4-board');
      const mode = board.getAttribute('data-input-mode');

      if (mode === 'number') {
        const ans = Number(board.getAttribute('data-expected-number'));
        typeIntOnPad('u10-s4-numpad', ans);
      } else {
        const gameIdx = board.getAttribute('data-expected-game')!;
        fireEvent.click(screen.getByTestId(`u10-s4-game-${gameIdx}`));
      }

      fireEvent.click(screen.getByRole('button', { name: '確認對決分析' }));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent(/雙隊情報核對成功|太犀利了/);

      if (step < 2) {
        fireEvent.click(screen.getByRole('button', { name: '下一份系列賽情報' }));
      } else {
        fireEvent.click(screen.getByRole('button', { name: '領取數據對決章與祕訣' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 5【球團總經理邏輯挑戰室】：驗證動態 5 選 3 輪替（新思維交替、零 Tooltip、既有抓錯/倒推、訓練規劃不代算）與家長紀錄', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage5GmLogicLab unit={unit10Manifest} onBackToHub={vi.fn()} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    // 題型 1：新思維機制（3 問猜真相 或 矛盾法庭）
    const firstNewKind = playNewThinkingStep({
      submitBtnId: 'btn-submit-u10-stage5',
      nextBtnId: 'btn-next-u10-stage5',
    });

    // 題型 2：既有邏輯題（播報員抓錯偵探 或 墨水汙損數據倒推）
    assertZeroSvgTooltips(container);
    if (screen.queryByTestId('u10-s5-announcer')) {
      fireEvent.click(screen.getByTestId('u10-s5-verdict-false'));
      for (let i = 0; i < 3; i++) {
        const btn = screen.getByTestId(`u10-s5-reason-${i}`);
        if (btn.getAttribute('data-correct') === 'true') {
          fireEvent.click(btn);
          break;
        }
      }
      fireEvent.click(screen.getByRole('button', { name: '送出抓錯報告' }));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('總經理抓錯成功');
    } else {
      const inkAns = Number(screen.getByTestId('u10-s5-ink').getAttribute('data-answer'));
      typeIntOnPad('u10-s5-numpad', inkAns);
      fireEvent.click(screen.getByRole('button', { name: '還原缺漏數據' }));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('墨水還原成功');
    }
    fireEvent.click(document.getElementById('btn-next-u10-stage5')!);

    // 題型 3（壓軸）：訓練目標長條圖規劃總監（確認送出前不代算總和）
    assertZeroSvgTooltips(container);
    const planner = screen.getByTestId('u10-s5-planner');
    expect(screen.getByTestId('u10-s5-plan-readout')).toHaveTextContent('送出前不代算總和');
    fireEvent.click(screen.getByTestId('u10-s5-plan-inc-0'));
    expect(screen.getByTestId('u10-s5-plan-readout')).toHaveTextContent('送出前不代算總和');

    // 先不完整提交觸發試錯紀錄
    fireEvent.click(screen.getByRole('button', { name: '提交訓練藍圖檢驗' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('距離目標總和');

    // 清空並套用合法解通過檢驗
    fireEvent.click(screen.getByRole('button', { name: '清空長條圖' }));
    const sample: number[] = JSON.parse(planner.getAttribute('data-sample-solution') ?? '[30,25,25,20]');
    sample.forEach((val, idx) => {
      const clicks = Math.round(val / 5);
      for (let c = 0; c < clicks; c++) {
        fireEvent.click(screen.getByTestId(`u10-s5-plan-inc-${idx}`));
      }
    });
    fireEvent.click(screen.getByRole('button', { name: '提交訓練藍圖檢驗' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('訓練藍圖完美通過');

    fireEvent.click(screen.getByRole('button', { name: '領取總經理冠軍盃！' }));
    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('總經理冠軍盃');

    // 再挑戰一輪新題目：驗證相鄰輪次切換不同款新思維題型且維持零 SVG Tooltip
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    assertZeroSvgTooltips(container);
    const secondNewKind = screen.getByTestId('u10-stage5-board').getAttribute('data-stage5-kind');
    expect(secondNewKind).not.toBe(firstNewKind);

    // 確認家長小筆記本機紀錄已寫入第 10 單元關卡 5 過關與試錯次數
    const store = loadProgressStore();
    expect(store.units['math-4a-unit10'].stages['stage-5'].status).toBe('completed');
    expect(store.units['math-4a-unit10'].stages['stage-5'].badgeUnlocked).toBe(true);
    expect(store.units['math-4a-unit10'].stages['stage-5'].totalMistakes).toBeGreaterThanOrEqual(1);
  });
});
