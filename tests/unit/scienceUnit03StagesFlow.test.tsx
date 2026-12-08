import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { loadProgressStore } from '../../src/storage/progressStorage';
import {
  findValidTownPlans,
  type LightPosition,
  type MirrorAngle,
  type TownPowerChallengeSpec,
} from '../../src/utils/lightOpticsEngine';
import { scienceUnit03Manifest } from '../../src/units/science-4a-unit03';
import { Stage1ShadowLab } from '../../src/units/science-4a-unit03/stages/Stage1ShadowLab';
import { Stage2MirrorTemple } from '../../src/units/science-4a-unit03/stages/Stage2MirrorTemple';
import { Stage3SolarRacer } from '../../src/units/science-4a-unit03/stages/Stage3SolarRacer';
import { Stage4LowCarbonTown } from '../../src/units/science-4a-unit03/stages/Stage4LowCarbonTown';
import { Stage5ScientistLogicLab } from '../../src/units/science-4a-unit03/stages/Stage5ScientistLogicLab';
import { playNewThinkingStep } from './thinkingTestHelper';

function assertZeroSvgTooltips(container: HTMLElement) {
  expect(container.querySelectorAll('svg title').length).toBe(0);
  expect(container.querySelectorAll('svg [title]').length).toBe(0);
}

describe('南一四上自然第 3 單元《光和能源》五大關卡整合測試（不偷跑預覽、零代算、零 Tooltip、進度紀錄與重玩）', () => {
  it('關卡 1【影子方向實驗桌】：按驗證前不預覽影子、答錯顯示光束因果、完成 3 題與重玩新題', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage1ShadowLab unit={scienceUnit03Manifest} onBackToHub={vi.fn()} onNextStage={vi.fn()} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    for (let step = 0; step < 3; step++) {
      const board = screen.getByTestId('sci3-stage1-board');
      const kind = board.getAttribute('data-kind');
      const expected = board.getAttribute('data-expected')!;

      // 按下「打開手電筒驗證」前絕不預覽光束與影子
      expect(screen.queryByTestId('revealed-shadow-optics')).not.toBeInTheDocument();
      expect(screen.queryByTestId('revealed-distance-rays')).not.toBeInTheDocument();

      if (kind === 'move_distance') {
        fireEvent.click(screen.getByTestId(`sci3-s1-dist-${expected}`));
        fireEvent.click(screen.getByRole('button', { name: '打開手電筒驗證' }));
        expect(screen.getByTestId('revealed-distance-rays')).toBeInTheDocument();
      } else {
        if (step === 0) {
          // 刻意先選錯一次觸發三點一直線光束與溫和引導
          const wrongPos: LightPosition = expected === 'top' ? 'left_low' : 'top';
          fireEvent.click(screen.getByTestId(`sci3-s1-light-${wrongPos}`));
          fireEvent.click(screen.getByRole('button', { name: '打開手電筒驗證' }));
          expect(screen.getByTestId('revealed-shadow-optics')).toBeInTheDocument();
          expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent(/直線|反方向/);
        }
        fireEvent.click(screen.getByTestId(`sci3-s1-light-${expected}`));
        fireEvent.click(screen.getByRole('button', { name: '打開手電筒驗證' }));
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('實驗成功');
      }

      fireEvent.click(screen.getByRole('button', { name: /挑戰下一道光影實驗|領取光影實驗章/ }));
      if (step < 2) {
        fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('發現科學規律');
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    expect(screen.getByTestId('mission-card-overlay')).toBeInTheDocument();
  });

  it('關卡 2【精靈神殿鏡面迷宮】：發射前無即時雷射預覽、打偏顯示實際光束、旋轉鏡面破 3 關', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage2MirrorTemple
          unit={scienceUnit03Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    for (let step = 0; step < 3; step++) {
      const board = screen.getByTestId('sci3-stage2-board');
      const solutions: Record<string, MirrorAngle> = JSON.parse(
        board.getAttribute('data-solutions') ?? '{}'
      );

      // 發射前絕無即時雷射預覽
      expect(screen.queryByTestId('temple-beam-overlay')).not.toBeInTheDocument();

      if (step === 0) {
        // 初始角度刻意錯開，直接發射必打偏並保留光束
        fireEvent.click(screen.getByRole('button', { name: '發射光束！' }));
        expect(screen.getByTestId('temple-beam-overlay')).toBeInTheDocument();
        expect(screen.getByTestId('temple-crystal')).toHaveAttribute('data-lit', 'false');
      }

      // 將每面鏡子切換至正確角度
      for (const [mirrorId, targetAngle] of Object.entries(solutions)) {
        const cell = screen.getByTestId(`mirror-cell-${mirrorId}`);
        if (cell.getAttribute('data-angle') !== targetAngle) {
          fireEvent.click(cell);
        }
      }

      fireEvent.click(screen.getByRole('button', { name: '發射光束！' }));
      expect(screen.getByTestId('temple-crystal')).toHaveAttribute('data-lit', 'true');
      fireEvent.click(screen.getByRole('button', { name: /進入下一座神殿密室|領取鏡面引光章/ }));
      if (step < 2) {
        fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 3【太陽能賽車充電站】：驗證賽車調傾角與除陰影、辨識太陽能科技、遮光因果 3 題過關', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage3SolarRacer unit={scienceUnit03Manifest} onBackToHub={vi.fn()} onNextStage={vi.fn()} />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    // 題 1：F1 太陽能賽車（先沒除陰影直接出發觸發停在半路）
    const b1 = screen.getByTestId('sci3-stage3-board');
    const expectedTilt = b1.getAttribute('data-expected')!;
    fireEvent.click(screen.getByRole('button', { name: '啟動充能衝線！' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent(/半路|擋住|太陽/);

    fireEvent.click(screen.getByTestId(`sci3-s3-tilt-${expectedTilt}`));
    fireEvent.click(screen.getByTestId('sci3-s3-remove-shade'));
    fireEvent.click(screen.getByRole('button', { name: '啟動充能衝線！' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('衝過終點線');
    fireEvent.click(screen.getByRole('button', { name: '進入下一站太陽能考驗' }));
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // 題 2：生活太陽能科技辨識（選出 2 項）
    const b2 = screen.getByTestId('sci3-stage3-board');
    const expectedDevIds: string[] = JSON.parse(b2.getAttribute('data-expected') ?? '[]');
    for (const id of expectedDevIds) {
      fireEvent.click(screen.getByTestId(`sci3-s3-device-${id}`));
    }
    fireEvent.click(screen.getByRole('button', { name: '檢驗太陽能清單' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('辨識完全正確');
    fireEvent.click(screen.getByRole('button', { name: '進入下一站太陽能考驗' }));
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // 題 3：烏雲／隧道遮光因果
    const b3 = screen.getByTestId('sci3-stage3-board');
    const correctCauseId = b3.getAttribute('data-expected')!;
    fireEvent.click(screen.getByTestId(`sci3-s3-cause-${correctCauseId}`));
    fireEvent.click(screen.getByRole('button', { name: '確認科學推論' }));
    fireEvent.click(screen.getByRole('button', { name: '領取太陽能充能章與規律' }));

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 4【低碳小鎮能源調度】：驗證能源分類與 2 題生活減碳決策與碳排儀表回饋', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage4LowCarbonTown
          unit={scienceUnit03Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    // 題 1：分類 4 張能源卡
    const cards = container.querySelectorAll('[data-testid^="sci3-s4-card-"]');
    expect(cards.length).toBe(4);
    cards.forEach((card) => {
      const testId = card.getAttribute('data-testid')!;
      const itemId = testId.replace('sci3-s4-card-', '');
      const cat = card.getAttribute('data-category')!;
      fireEvent.click(screen.getByTestId(`sci3-s4-pick-${itemId}-${cat}`));
    });
    fireEvent.click(screen.getByRole('button', { name: '送出能源分類' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('全部分類正確');
    fireEvent.click(screen.getByRole('button', { name: '處理下一個小鎮決策' }));
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // 題 2 & 題 3：節能減碳決策
    for (let step = 0; step < 2; step++) {
      const bestBtn = container.querySelector('[data-testid^="sci3-s4-dec-"][data-best="true"]');
      expect(bestBtn).not.toBeNull();
      fireEvent.click(bestBtn!);
      fireEvent.click(screen.getByRole('button', { name: '執行小鎮方案' }));
      fireEvent.click(
        screen.getByRole('button', { name: /處理下一個小鎮決策|領取低碳守護章與規律/ })
      );
      if (step === 0) {
        fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 5【首席科學家邏輯挑戰室】：動態 5 選 3（因果骨牌↔矛盾法庭、既有邏輯題、供電總監零代算）、解鎖金盃與重玩輪換', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage5ScientistLogicLab
          unit={scienceUnit03Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);
    expect(container.querySelectorAll('button button').length).toBe(0);

    // Phase 0：新思維題（因果骨牌排序 或 矛盾法庭）
    const root1 = screen.getByTestId('sci3-s5-root');
    const firstKind = root1.getAttribute('data-new-kind');
    expect(['causal_domino', 'contradiction_court']).toContain(firstKind);
    const playedKind = playNewThinkingStep({
      submitBtnId: 'btn-submit-sci3-stage5',
      nextBtnId: 'btn-next-sci3-stage5',
      triggerOneMistake: true,
    });
    expect(playedKind).toBe(firstKind);
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // Phase 1：既有經典邏輯題（抓錯偵探 或 暗房光影逆向推理）
    if (screen.queryByTestId('sci3-s5-myth')) {
      fireEvent.click(screen.getByTestId('sci3-s5-verdict-wrong'));
      const correctReason = container.querySelector(
        '[data-testid^="sci3-s5-reason-"][data-correct="true"]'
      );
      expect(correctReason).not.toBeNull();
      fireEvent.click(correctReason!);
      fireEvent.click(screen.getByRole('button', { name: '送出偵探報告' }));
      expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('抓錯偵探成功破案');
    } else {
      const darkroom = screen.getByTestId('sci3-s5-darkroom');
      const subKind = darkroom.getAttribute('data-subkind');
      const expected = darkroom.getAttribute('data-expected')!;
      if (subKind === 'mystery_box') {
        expect(screen.getByTestId('mystery-box-cover')).toBeInTheDocument();
        fireEvent.click(
          screen.getByTestId(`sci3-s5-box-mirror-${expected === '/' ? 'slash' : 'backslash'}`)
        );
        fireEvent.click(screen.getByRole('button', { name: '打開暗箱檢驗' }));
        expect(screen.getByTestId('mystery-box-revealed')).toBeInTheDocument();
      } else {
        fireEvent.click(screen.getByTestId(`sci3-s5-shadow-${expected}`));
        fireEvent.click(screen.getByRole('button', { name: '打開暗箱檢驗' }));
      }
    }
    fireEvent.click(screen.getByRole('button', { name: '進入下一道邏輯挑戰' }));
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // Phase 2：低碳小鎮供電總監（100% 保留）：按下「啟動小鎮供電檢驗」前絕不顯示總發電與總碳排加總
    const powerBoard = screen.getByTestId('sci3-s5-power-director');
    const spec: TownPowerChallengeSpec = JSON.parse(powerBoard.getAttribute('data-spec') ?? '{}');
    expect(screen.queryByTestId('sci3-s5-power-eval-panel')).not.toBeInTheDocument();

    // 先刻意只蓋太陽能觸發夜間限制失敗並記錄試錯
    fireEvent.click(screen.getByTestId('sci3-s5-inc-solar'));
    fireEvent.click(screen.getByTestId('sci3-s5-inc-solar'));
    expect(screen.queryByTestId('sci3-s5-power-eval-panel')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '啟動小鎮供電檢驗' }));
    expect(screen.getByTestId('sci3-s5-power-eval-panel')).toBeInTheDocument();
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('小鎮檢驗還沒過關');

    // 找一組真實合法解並調整至該座數
    const validPlan = findValidTownPlans(spec)[0];
    fireEvent.click(screen.getByTestId('sci3-s5-dec-solar'));
    fireEvent.click(screen.getByTestId('sci3-s5-dec-solar'));
    expect(screen.queryByTestId('sci3-s5-power-eval-panel')).not.toBeInTheDocument();

    for (const facId of ['solar', 'wind', 'hydro', 'coal'] as const) {
      for (let k = 0; k < validPlan[facId]; k++) {
        fireEvent.click(screen.getByTestId(`sci3-s5-inc-${facId}`));
      }
    }

    fireEvent.click(screen.getByRole('button', { name: '啟動小鎮供電檢驗' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('供電檢驗全數通過');
    fireEvent.click(screen.getByRole('button', { name: '領取首席科學家金盃！' }));

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    const saved = loadProgressStore();
    expect(saved.units['science-4a-unit03'].stages['stage-5'].badgeUnlocked).toBe(true);
    expect(saved.units['science-4a-unit03'].stages['stage-5'].totalMistakes).toBeGreaterThanOrEqual(
      1
    );

    // 點「再挑戰一輪新題目」-> 驗證相鄰輪次自動切換不同款新思維題型（因果骨牌 ↔ 矛盾法庭）
    fireEvent.click(document.getElementById('btn-rule-replay-new')!);
    const secondKind = screen.getByTestId('sci3-s5-root').getAttribute('data-new-kind');
    expect(['causal_domino', 'contradiction_court']).toContain(secondKind);
    expect(secondKind).not.toBe(firstKind);
    expect(container.querySelectorAll('button button').length).toBe(0);
    assertZeroSvgTooltips(container);
  });
});
