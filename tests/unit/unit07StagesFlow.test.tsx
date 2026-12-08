import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { loadProgressStore } from '../../src/storage/progressStorage';
import { unit07Manifest } from '../../src/units/math-4a-unit07';
import { Stage1ChipAssembler } from '../../src/units/math-4a-unit07/stages/Stage1ChipAssembler';
import { Stage2TapeMeasurePit } from '../../src/units/math-4a-unit07/stages/Stage2TapeMeasurePit';
import { Stage3TimingCompare } from '../../src/units/math-4a-unit07/stages/Stage3TimingCompare';
import { Stage4VerticalSplit } from '../../src/units/math-4a-unit07/stages/Stage4VerticalSplit';
import { Stage5DirectorLogicLab } from '../../src/units/math-4a-unit07/stages/Stage5DirectorLogicLab';
import { formatCentis, splitCentis } from '../../src/utils/decimalMath';
import { playNewThinkingStep } from './thinkingTestHelper';

function typeDecimalOnPad(prefix: string, text: string) {
  for (const ch of text) {
    if (ch === '.') {
      fireEvent.click(screen.getByTestId(`${prefix}-key-dot`));
    } else {
      fireEvent.click(screen.getByTestId(`${prefix}-key-${ch}`));
    }
  }
}

describe('第 7 單元《小數》五大關卡整合測試（位值進位、捲尺對比、比大小、小數點對齊、邏輯挑戰室與重玩）', () => {
  it('關卡 1【計時晶片組裝台】：驗證滿 10 自動進位回饋、不顯示總和代算、過關與重玩新題', () => {
    render(
      <ProgressProvider>
        <Stage1ChipAssembler unit={unit07Manifest} onBackToHub={vi.fn()} onNextStage={vi.fn()} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // 測試 0.01 點滿 10 顆自動進位成 1 條 0.1
    for (let i = 0; i < 10; i++) {
      fireEvent.click(screen.getByTestId(`u7-s1-hundredth-${i}`));
    }
    expect(screen.getByTestId('u7-s1-carry-notice')).toHaveTextContent('滿 10 顆 0.01 自動進位合成 1 條 0.1');
    expect(screen.getByTestId('u7-s1-tenth-0')).toHaveAttribute('data-lit', 'true');
    expect(screen.getByTestId('u7-s1-hundredth-0')).toHaveAttribute('data-lit', 'false');

    // 清空並完成 3 題
    fireEvent.click(screen.getByRole('button', { name: '清空晶片盤' }));

    for (let step = 0; step < 3; step++) {
      const board = screen.getByTestId('u7-stage1-board');
      const targetCentis = Number(board.getAttribute('data-target-centis'));
      const { whole, tenths, hundredths } = splitCentis(targetCentis);

      // 第 1 題先空白送出觸發答錯提示
      if (step === 0) {
        fireEvent.click(screen.getByRole('button', { name: '啟動晶片檢驗' }));
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('還沒點亮');
      }

      for (let i = 0; i < whole; i++) fireEvent.click(screen.getByTestId(`u7-s1-one-${i}`));
      for (let i = 0; i < tenths; i++) fireEvent.click(screen.getByTestId(`u7-s1-tenth-${i}`));
      for (let i = 0; i < hundredths; i++) fireEvent.click(screen.getByTestId(`u7-s1-hundredth-${i}`));

      fireEvent.click(screen.getByRole('button', { name: '啟動晶片檢驗' }));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('啟動成功');

      if (step < 2) {
        fireEvent.click(screen.getByRole('button', { name: '組裝下一顆晶片' }));
      } else {
        fireEvent.click(screen.getByRole('button', { name: '領取計時晶片章與祕訣' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    expect(screen.getByTestId('u7-stage1-board')).toBeInTheDocument();
  });

  it('關卡 2【賽車整備捲尺站】：驗證靜態捲尺、答錯演出尾翼裝不上並列對比與 3 題過關', () => {
    render(
      <ProgressProvider>
        <Stage2TapeMeasurePit unit={unit07Manifest} onBackToHub={vi.fn()} onNextStage={vi.fn()} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    expect(screen.queryByTestId('u7-s2-wing-mismatch')).not.toBeInTheDocument();

    for (let step = 0; step < 3; step++) {
      const board = screen.getByTestId('u7-stage2-board');
      const targetCentis = Number(board.getAttribute('data-target-centis'));
      const answerUnit = board.getAttribute('data-answer-unit') as 'm' | 'cm';

      if (step === 0) {
        // 先填一個明顯錯誤的數觸發尾翼不合對比動畫
        typeDecimalOnPad('u7-s2-numpad', answerUnit === 'cm' ? '9' : '0.01');
        fireEvent.click(screen.getByRole('button', { name: '裁切安裝檢驗' }));
        expect(screen.getByTestId('u7-s2-wing-mismatch')).toBeInTheDocument();
        fireEvent.click(screen.getByTestId('u7-s2-numpad-clear'));
      }

      const correctText =
        answerUnit === 'cm'
          ? String(targetCentis)
          : formatCentis(targetCentis, { fixedTwo: true });
      typeDecimalOnPad('u7-s2-numpad', correctText);
      fireEvent.click(screen.getByRole('button', { name: '裁切安裝檢驗' }));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('尺寸完美吻合');

      if (step < 2) {
        fireEvent.click(screen.getByRole('button', { name: '整備下一項零件' }));
      } else {
        fireEvent.click(screen.getByRole('button', { name: '領取空力捲尺章與祕訣' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 3【排位賽計時塔對決】：驗證預設隱藏輔助條、答錯才展開百格對齊比較與 4 題過關', () => {
    render(
      <ProgressProvider>
        <Stage3TimingCompare unit={unit07Manifest} onBackToHub={vi.fn()} onNextStage={vi.fn()} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    // 初始絕不展開百格對齊輔助條
    expect(screen.queryByTestId('u7-s3-compare-bars')).not.toBeInTheDocument();

    for (let step = 0; step < 4; step++) {
      const board = screen.getByTestId('u7-stage3-board');
      const expected = board.getAttribute('data-expected') as '>' | '=' | '<';

      if (step === 0) {
        const wrongKey = expected === '>' ? 'lt' : 'gt';
        fireEvent.click(screen.getByTestId(`u7-s3-sym-${wrongKey}`));
        fireEvent.click(screen.getByRole('button', { name: '確認大小關係' }));
        // 答錯後才展開十分位條＋百分位格對齊視覺
        expect(screen.getByTestId('u7-s3-compare-bars')).toBeInTheDocument();
      }

      const rightKey = expected === '>' ? 'gt' : expected === '<' ? 'lt' : 'eq';
      fireEvent.click(screen.getByTestId(`u7-s3-sym-${rightKey}`));
      fireEvent.click(screen.getByRole('button', { name: '確認大小關係' }));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('判讀精準');

      if (step < 3) {
        fireEvent.click(screen.getByRole('button', { name: '下一組計時對決' }));
      } else {
        fireEvent.click(screen.getByRole('button', { name: '領取桿位測速章與祕訣' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 4【進站秒差直式計時板】：驗證初始錯位觸發紅燈警報、手動對齊鎖定與自行計算 3 題過關', () => {
    render(
      <ProgressProvider>
        <Stage4VerticalSplit unit={unit07Manifest} onBackToHub={vi.fn()} onNextStage={vi.fn()} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    for (let step = 0; step < 3; step++) {
      const board = screen.getByTestId('u7-stage4-board');
      const vBoard = screen.getByTestId('u7-s4-vertical-board');
      const answerCentis = Number(board.getAttribute('data-answer-centis'));
      const initialShift = Number(vBoard.getAttribute('data-shift'));
      expect(initialShift).not.toBe(0);

      // 第 1 題先沒對齊就按鎖定 -> 觸發錯位紅燈警報
      if (step === 0) {
        fireEvent.click(screen.getByTestId('u7-s4-lock-align'));
        expect(screen.getByTestId('u7-s4-vertical-board')).toHaveAttribute('data-alarm', 'true');
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('錯位紅燈警報');
      }

      // 步驟 A：手動移動對齊至 shift = 0 並鎖定
      let curShift = Number(screen.getByTestId('u7-s4-vertical-board').getAttribute('data-shift'));
      while (curShift > 0) {
        fireEvent.click(screen.getByTestId('u7-s4-shift-left'));
        curShift -= 1;
      }
      while (curShift < 0) {
        fireEvent.click(screen.getByTestId('u7-s4-shift-right'));
        curShift += 1;
      }
      fireEvent.click(screen.getByTestId('u7-s4-lock-align'));
      expect(screen.getByTestId('u7-s4-vertical-board')).toHaveAttribute('data-aligned', 'true');

      // 步驟 B：用小數鍵盤自行輸入正確答案
      typeDecimalOnPad('u7-s4-numpad', formatCentis(answerCentis, { fixedTwo: true }));
      fireEvent.click(screen.getByRole('button', { name: '確認秒差計算' }));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('計時精算通過');

      if (step < 2) {
        fireEvent.click(screen.getByRole('button', { name: '下一題直式秒差' }));
      } else {
        fireEvent.click(screen.getByRole('button', { name: '領取直式對齊章與祕訣' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 5【賽事總監邏輯挑戰室】：驗證動態 5 選 3 輪替（新思維交替、既有抓錯/倒推、空力配重不代算）與家長紀錄', () => {
    render(
      <ProgressProvider>
        <Stage5DirectorLogicLab unit={unit07Manifest} onBackToHub={vi.fn()} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // 題型 1：新思維機制（3 問猜真相 或 矛盾法庭）
    const firstNewKind = playNewThinkingStep({
      submitBtnId: 'btn-submit-u7-stage5',
      nextBtnId: 'btn-next-u7-stage5',
    });

    // 題型 2：既有邏輯題（抓錯偵探 或 秒差倒推）
    const detBox = screen.queryByTestId('u7-s5-detective');
    if (detBox) {
      const wrongStep = Number(detBox.getAttribute('data-wrong-step'));
      fireEvent.click(screen.getByTestId(`u7-s5-step-${wrongStep}`));
      for (let i = 0; i < 3; i++) {
        const btn = screen.getByTestId(`u7-s5-reason-${i}`);
        if (btn.getAttribute('data-correct') === 'true') {
          fireEvent.click(btn);
          break;
        }
      }
      fireEvent.click(screen.getByRole('button', { name: '送出抓錯報告' }));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('計時神探破案成功');
    } else {
      const revBox = screen.getByTestId('u7-s5-reverse');
      const revAns = Number(revBox.getAttribute('data-answer-centis'));
      typeDecimalOnPad('u7-s5-numpad', formatCentis(revAns, { fixedTwo: true }));
      fireEvent.click(screen.getByRole('button', { name: '確認倒推秒數' }));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('完美倒推');
    }
    fireEvent.click(document.getElementById('btn-next-u7-stage5')!);

    // 題型 3（壓軸）：空力零件配重總監（先點選 1 種零件確認「送出前不代算總重」，且單一零件無法過關）
    const balBox = screen.getByTestId('u7-s5-ballast');
    expect(screen.getByTestId('u7-s5-scale-readout')).toHaveTextContent('送出前不代算總重');
    fireEvent.click(screen.getByTestId('u7-s5-part-inc-0'));
    expect(screen.getByTestId('u7-s5-scale-readout')).toHaveTextContent('送出前不代算總重');

    fireEvent.click(screen.getByRole('button', { name: '上磅秤檢驗' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('至少要選用 3 種不同零件');

    // 清空並套用合法解通過檢驗
    fireEvent.click(screen.getByRole('button', { name: '清空磅秤' }));
    const sample: number[] = JSON.parse(balBox.getAttribute('data-sample-solution') ?? '[1,1,1,0]');
    sample.forEach((qty, idx) => {
      for (let c = 0; c < qty; c++) {
        fireEvent.click(screen.getByTestId(`u7-s5-part-inc-${idx}`));
      }
    });
    fireEvent.click(screen.getByRole('button', { name: '上磅秤檢驗' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('空力配重檢驗過關');

    fireEvent.click(screen.getByRole('button', { name: '領取賽事總監金盃！' }));
    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('賽事總監金盃');

    // 再挑戰一輪新題目：確認相鄰輪次切換不同款新思維機制
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    const secondNewKind = screen.getByTestId('u7-stage5-board').getAttribute('data-stage5-kind');
    expect(secondNewKind).not.toBe(firstNewKind);

    // 確認家長小筆記本機紀錄已寫入第 7 單元關卡 5 過關與試錯次數
    const store = loadProgressStore();
    expect(store.units['math-4a-unit07'].stages['stage-5'].status).toBe('completed');
    expect(store.units['math-4a-unit07'].stages['stage-5'].badgeUnlocked).toBe(true);
    expect(store.units['math-4a-unit07'].stages['stage-5'].totalMistakes).toBeGreaterThanOrEqual(1);
  });
});
