import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { loadProgressStore } from '../../src/storage/progressStorage';
import {
  findValidStadiumPlans,
  type StadiumPowerSpec,
} from '../../src/utils/circuitEngine';
import { scienceUnit04Manifest } from '../../src/units/science-4a-unit04';
import { Stage1BulbEngineer } from '../../src/units/science-4a-unit04/stages/Stage1BulbEngineer';
import { Stage2ConductorLab } from '../../src/units/science-4a-unit04/stages/Stage2ConductorLab';
import { Stage3StadiumWiring } from '../../src/units/science-4a-unit04/stages/Stage3StadiumWiring';
import { Stage4SafetyRecycle } from '../../src/units/science-4a-unit04/stages/Stage4SafetyRecycle';
import { Stage5ElectricalLogicLab } from '../../src/units/science-4a-unit04/stages/Stage5ElectricalLogicLab';
import { playNewThinkingStep } from './thinkingTestHelper';

function assertZeroSvgTooltips(container: HTMLElement) {
  expect(container.querySelectorAll('svg title').length).toBe(0);
  expect(container.querySelectorAll('svg [title]').length).toBe(0);
}

describe('南一四上自然第 4 單元《電路好好玩》五大關卡整合測試（不提前亮燈、親手拆燈、多解配電與零 Tooltip）', () => {
  it('關卡 1【燈泡點亮工程師】：通電前絕不提前亮燈、點選錯誤引發斷路或短路警告、完成 3 題與重玩', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage1BulbEngineer
          unit={scienceUnit04Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    // 題 1：修好接點（按通電前先確認沒有提前出現通路完成字樣）
    expect(screen.getByTestId('sci4-stage1-board')).toHaveTextContent('待機中');
    // 先直接通電觸發錯誤回饋
    fireEvent.click(screen.getByRole('button', { name: '通電測試！' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent(/短路|斷路|同一極|懸空/);

    // 確保紅線接正極＋側邊螺紋、藍線接負極＋底部錫點
    const ensureBtnText = (testId: string, expectedSub: string) => {
      for (let k = 0; k < 4; k++) {
        const el = screen.getByTestId(testId);
        if (el.textContent?.includes(expectedSub)) break;
        fireEvent.click(el);
      }
    };
    ensureBtnText('sci4-s1-wireA-bat', '正極');
    ensureBtnText('sci4-s1-wireA-bulb', '側邊螺紋');
    ensureBtnText('sci4-s1-wireB-bat', '負極');
    ensureBtnText('sci4-s1-wireB-bulb', '底部錫點');
    fireEvent.click(screen.getByRole('button', { name: '通電測試！' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('通電成功');
    fireEvent.click(screen.getByRole('button', { name: '挑戰下一組電路接線' }));
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // 題 2：3 選 1 接法判讀
    const validBtn = container.querySelector('[data-testid^="sci4-s1-diagram-"][data-valid="true"]');
    expect(validBtn).not.toBeNull();
    fireEvent.click(validBtn!);
    fireEvent.click(screen.getByRole('button', { name: '通電測試！' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('選對了');
    fireEvent.click(screen.getByRole('button', { name: '挑戰下一組電路接線' }));
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // 題 3：修好接點＋壓下開關
    ensureBtnText('sci4-s1-wireA-bat', '正極');
    ensureBtnText('sci4-s1-wireA-bulb', '側邊螺紋');
    ensureBtnText('sci4-s1-wireB-bat', '負極');
    ensureBtnText('sci4-s1-wireB-bulb', '底部錫點');
    fireEvent.click(screen.getByTestId('sci4-s1-switch-toggle'));
    fireEvent.click(screen.getByRole('button', { name: '通電測試！' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('通電成功');
    fireEvent.click(screen.getByRole('button', { name: '領取通路工程章與規律' }));

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    expect(screen.getByTestId('mission-card-overlay')).toBeInTheDocument();
  });

  it('關卡 2【材質導電測試台】：先預測後夾上通電驗證、答錯對照實測修正並過關', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage2ConductorLab
          unit={scienceUnit04Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    const board = screen.getByTestId('sci4-stage2-board');
    expect(board).toHaveAttribute('data-tested', 'false');

    const cards = Array.from(container.querySelectorAll('[data-testid^="sci4-s2-card-"]'));
    expect(cards.length).toBe(4);

    // 刻意將第 1 張預測反過來，觸發夾上驗證後修正
    cards.forEach((card, idx) => {
      const id = card.getAttribute('data-testid')!.replace('sci4-s2-card-', '');
      const isCond = card.getAttribute('data-conductor') === 'true';
      const pick = idx === 0 ? !isCond : isCond;
      fireEvent.click(screen.getByTestId(`sci4-s2-pick-${id}-${pick}`));
    });
    fireEvent.click(screen.getByRole('button', { name: '夾上通電驗證！' }));
    expect(board).toHaveAttribute('data-tested', 'true');
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('已經夾上通電');

    // 修正第 1 張後重新確認過關
    const firstId = cards[0].getAttribute('data-testid')!.replace('sci4-s2-card-', '');
    const firstCond = cards[0].getAttribute('data-conductor') === 'true';
    fireEvent.click(screen.getByTestId(`sci4-s2-pick-${firstId}-${firstCond}`));
    fireEvent.click(screen.getByRole('button', { name: '依實驗結果重新確認' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('全部命中');
    fireEvent.click(screen.getByRole('button', { name: '領取導體認證章與規律' }));
    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 3【棒球場串並聯照明台】：電池亮度、親手拆燈見證並聯不熄滅與 LED 極性翻轉 3 題過關', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage3StadiumWiring
          unit={scienceUnit04Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    // 題 1：電池亮度
    const b1 = screen.getByTestId('sci4-stage3-board');
    const targetBright = b1.getAttribute('data-expected');
    fireEvent.click(
      screen.getByTestId(`sci4-s3-bat-${targetBright === 'bright' ? 'two_series' : 'two_parallel'}`)
    );
    fireEvent.click(screen.getByRole('button', { name: '通電測試！' }));
    fireEvent.click(screen.getByRole('button', { name: '進入下一個照明實驗' }));
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // 題 2：雙燈並聯＋親手拆掉 1 顆燈泡
    // 先維持串聯通電並親手拆燈，目睹全暗！
    fireEvent.click(screen.getByRole('button', { name: '通電測試！' }));
    expect(screen.getByTestId('sci4-s3-remove-panel')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('sci4-s3-remove-0'));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('全暗了');

    // 改選雙燈並聯 ➔ 通電 ➔ 親手拆掉 1 號燈泡 ➔ 見證另一顆照亮！
    fireEvent.click(screen.getByTestId('sci4-s3-bulb-two_parallel'));
    fireEvent.click(screen.getByRole('button', { name: '通電測試！' }));
    fireEvent.click(screen.getByTestId('sci4-s3-remove-0'));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('照樣發亮');
    fireEvent.click(screen.getByRole('button', { name: '進入下一個照明實驗' }));
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // 題 3：LED 極性翻轉（初始必反接，翻轉一次即對齊正極）
    fireEvent.click(screen.getByTestId('sci4-s3-flip-led'));
    fireEvent.click(screen.getByRole('button', { name: '通電測試！' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('亮起來了');
    fireEvent.click(screen.getByRole('button', { name: '領取串並聯章與規律' }));
    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 4【用電安全與電池回收站】：廢電池分類與 2 題安全巡檢過關', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage4SafetyRecycle
          unit={scienceUnit04Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    const cards = container.querySelectorAll('[data-testid^="sci4-s4-card-"]');
    expect(cards.length).toBe(4);
    cards.forEach((card) => {
      const id = card.getAttribute('data-testid')!.replace('sci4-s4-card-', '');
      const bin = card.getAttribute('data-bin')!;
      fireEvent.click(screen.getByTestId(`sci4-s4-pick-${id}-${bin}`));
    });
    fireEvent.click(screen.getByRole('button', { name: '確認回收分類' }));
    fireEvent.click(screen.getByRole('button', { name: '前往下一處安全巡檢' }));
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    for (let step = 0; step < 2; step++) {
      const safeBtn = container.querySelector('[data-testid^="sci4-s4-safe-"][data-safe="true"]');
      expect(safeBtn).not.toBeNull();
      fireEvent.click(safeBtn!);
      fireEvent.click(screen.getByRole('button', { name: '送出安全巡檢' }));
      fireEvent.click(
        screen.getByRole('button', { name: /前往下一處安全巡檢|領取安全回收章與規律/ })
      );
      if (step === 0) {
        fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 5【首席電機工程師邏輯挑戰室】：動態 5 選 3（因果骨牌↔矛盾法庭、既有邏輯題、配電總監不破梗）、解鎖金盃與重玩輪換', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage5ElectricalLogicLab
          unit={scienceUnit04Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);
    expect(container.querySelectorAll('button button').length).toBe(0);

    // Phase 0：新思維題（因果骨牌排序 或 矛盾法庭）
    const firstKind = screen.getByTestId('sci4-s5-root').getAttribute('data-new-kind');
    expect(['causal_domino', 'contradiction_court']).toContain(firstKind);
    const playedKind = playNewThinkingStep({
      submitBtnId: 'btn-submit-sci4-stage5',
      nextBtnId: 'btn-next-sci4-stage5',
      triggerOneMistake: true,
    });
    expect(playedKind).toBe(firstKind);
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // Phase 1：既有經典邏輯題（抓錯偵探 或 故障電路除錯逆推）
    if (screen.queryByTestId('sci4-s5-myth')) {
      fireEvent.click(screen.getByTestId('sci4-s5-verdict-wrong'));
      const correctReason = container.querySelector(
        '[data-testid^="sci4-s5-reason-"][data-correct="true"]'
      );
      expect(correctReason).not.toBeNull();
      fireEvent.click(correctReason!);
      fireEvent.click(screen.getByRole('button', { name: '送出偵探報告' }));
    } else {
      const faultBoard = screen.getByTestId('sci4-s5-fault');
      const correctProbe = faultBoard.getAttribute('data-correct-probe')!;
      fireEvent.click(screen.getByTestId(`sci4-s5-probe-${correctProbe}`));
      fireEvent.click(screen.getByRole('button', { name: '檢修驗證故障點' }));
    }
    fireEvent.click(screen.getByRole('button', { name: '進入下一道電機挑戰' }));
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // Phase 2：棒球場配電總監（100% 保留）：按驗收前絕不出現驗收燈號面板
    const directorBoard = screen.getByTestId('sci4-s5-director');
    const spec: StadiumPowerSpec = JSON.parse(directorBoard.getAttribute('data-spec') ?? '{}');
    expect(screen.queryByTestId('sci4-s5-director-eval')).not.toBeInTheDocument();

    // 先以預設串聯送電觸發失敗並紀錄試錯
    fireEvent.click(screen.getByRole('button', { name: '送電＋單燈故障驗收' }));
    expect(screen.getByTestId('sci4-s5-director-eval')).toBeInTheDocument();
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('驗收還沒過關');

    // 套用一組真實合法解，驗證調整過程中驗收結果立即清除不偷跑
    const validPlan = findValidStadiumPlans(spec)[0];
    fireEvent.click(screen.getByTestId(`sci4-s5-bat-${validPlan.batteryWiring}`));
    expect(screen.queryByTestId('sci4-s5-director-eval')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId(`sci4-s5-bulb-${validPlan.bulbWiring}`));
    fireEvent.click(screen.getByTestId(`sci4-s5-mat-${validPlan.switchMaterialId}`));

    fireEvent.click(screen.getByRole('button', { name: '送電＋單燈故障驗收' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('雙階段驗收全數過關');
    fireEvent.click(screen.getByRole('button', { name: '領取首席電機師金盃！' }));

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    const saved = loadProgressStore();
    expect(saved.units['science-4a-unit04'].stages['stage-5'].badgeUnlocked).toBe(true);
    expect(saved.units['science-4a-unit04'].stages['stage-5'].totalMistakes).toBeGreaterThanOrEqual(
      1
    );

    // 點「再挑戰一輪新題目」-> 驗證相鄰輪次自動切換不同款新思維題型
    fireEvent.click(document.getElementById('btn-rule-replay-new')!);
    const secondKind = screen.getByTestId('sci4-s5-root').getAttribute('data-new-kind');
    expect(['causal_domino', 'contradiction_court']).toContain(secondKind);
    expect(secondKind).not.toBe(firstKind);
    expect(container.querySelectorAll('button button').length).toBe(0);
    assertZeroSvgTooltips(container);
  });
});
