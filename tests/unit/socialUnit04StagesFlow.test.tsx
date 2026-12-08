import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { loadProgressStore } from '../../src/storage/progressStorage';
import {
  findValidCalendarPlans,
  type CalendarCuratorSpec,
} from '../../src/utils/socialUnit04Engine';
import { socialUnit04Manifest } from '../../src/units/social-4a-unit04';
import { Stage1ClockCompare } from '../../src/units/social-4a-unit04/stages/Stage1ClockCompare';
import { Stage2FestivalCausality } from '../../src/units/social-4a-unit04/stages/Stage2FestivalCausality';
import { Stage3CalendarPuzzle } from '../../src/units/social-4a-unit04/stages/Stage3CalendarPuzzle';
import { Stage4ExhibitionTable } from '../../src/units/social-4a-unit04/stages/Stage4ExhibitionTable';
import { Stage5CuratorLogicLab } from '../../src/units/social-4a-unit04/stages/Stage5CuratorLogicLab';
import { playNewThinkingStep } from './thinkingTestHelper';

function assertZeroSvgTooltips(container: HTMLElement) {
  expect(container.querySelectorAll('svg title').length).toBe(0);
  expect(container.querySelectorAll('svg [title]').length).toBe(0);
}

describe('康軒四上社會第 4 單元《家鄉的作息、節慶與節日》五大關卡整合測試', () => {
  it('關卡 1【古今時鐘對照室】：圓盤判讀、夜間輪班與 4 張作息分類過關與重玩', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage1ClockCompare
          unit={socialUnit04Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    // 題 1 & 題 2：圓盤判讀與夜間輪班
    for (let step = 0; step < 2; step++) {
      const correctOpt = container.querySelector(
        '[data-testid^="soc4-s1-opt-"][data-correct="true"]'
      );
      expect(correctOpt).not.toBeNull();
      fireEvent.click(correctOpt!);
      fireEvent.click(screen.getByRole('button', { name: '送出觀察結果' }));
      fireEvent.click(screen.getByRole('button', { name: '前往下一項時鐘任務' }));
      fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    }

    // 題 3：4 張作息卡片分類（先故意分錯 1 張確認橘框提示，再修正）
    const cards = Array.from(container.querySelectorAll('[data-testid^="soc4-s1-card-"]'));
    expect(cards).toHaveLength(4);
    cards.forEach((card, idx) => {
      const id = card.getAttribute('data-testid')!.replace('soc4-s1-card-', '');
      const era = card.getAttribute('data-era')!;
      const pick = idx === 0 ? (era === 'traditional' ? 'modern' : 'traditional') : era;
      fireEvent.click(screen.getByTestId(`soc4-s1-pick-${id}-${pick}`));
    });
    fireEvent.click(screen.getByRole('button', { name: '確認作息分類' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('橘色框框');

    const firstId = cards[0].getAttribute('data-testid')!.replace('soc4-s1-card-', '');
    const firstEra = cards[0].getAttribute('data-era')!;
    fireEvent.click(screen.getByTestId(`soc4-s1-pick-${firstId}-${firstEra}`));
    fireEvent.click(screen.getByRole('button', { name: '確認作息分類' }));
    fireEvent.click(screen.getByRole('button', { name: '領取古今時鐘章與規律' }));

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '再挑戰一輪新題目' }));
    expect(screen.getByTestId('mission-card-overlay')).toBeInTheDocument();
  });

  it('關卡 2【原漢節慶因果推理館】：預設隱藏關鍵詞，答錯才高亮環境關鍵詞並完成 3 題', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage2FestivalCausality
          unit={socialUnit04Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    // 答錯前不顯示環境關鍵詞
    expect(screen.queryByTestId('soc4-s2-env-keywords')).not.toBeInTheDocument();

    const wrongOpt = container.querySelector('[data-testid^="soc4-s2-opt-"][data-correct="false"]');
    fireEvent.click(wrongOpt!);
    fireEvent.click(screen.getByRole('button', { name: '送出因果推理' }));
    expect(screen.getByTestId('soc4-s2-env-keywords')).toBeInTheDocument();

    for (let step = 0; step < 3; step++) {
      const correctOpt = container.querySelector(
        '[data-testid^="soc4-s2-opt-"][data-correct="true"]'
      );
      fireEvent.click(correctOpt!);
      fireEvent.click(screen.getByRole('button', { name: '送出因果推理' }));
      fireEvent.click(
        screen.getByRole('button', { name: /前往下一份節慶檔案|領取歲時節慶章與規律/ })
      );
      if (step < 2) {
        fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 3【國曆 vs 農曆行事曆解謎】：雙軌歸類＋國定感恩與多元文化節日 3 題過關', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage3CalendarPuzzle
          unit={socialUnit04Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);

    const cards = container.querySelectorAll('[data-testid^="soc4-s3-card-"]');
    expect(cards.length).toBe(4);
    cards.forEach((card) => {
      const id = card.getAttribute('data-testid')!.replace('soc4-s3-card-', '');
      const track = card.getAttribute('data-track')!;
      fireEvent.click(screen.getByTestId(`soc4-s3-pick-${id}-${track}`));
    });
    fireEvent.click(screen.getByRole('button', { name: '確認雙軌歸類' }));
    fireEvent.click(screen.getByRole('button', { name: '前往下一道行事曆謎題' }));
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    for (let step = 0; step < 2; step++) {
      const correctOpt = container.querySelector(
        '[data-testid^="soc4-s3-opt-"][data-correct="true"]'
      );
      fireEvent.click(correctOpt!);
      fireEvent.click(screen.getByRole('button', { name: '送出節日解謎' }));
      fireEvent.click(
        screen.getByRole('button', { name: /前往下一道行事曆謎題|領取雙軌曆法章與規律/ })
      );
      if (step === 0) {
        fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 4【家鄉歲時展覽策劃台】：對照古今過節展板與祭典禮儀完成 3 題過關', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage4ExhibitionTable
          unit={socialUnit04Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);
    expect(screen.getByTestId('soc4-s4-compare-panel')).toBeInTheDocument();

    for (let step = 0; step < 3; step++) {
      const correctOpt = container.querySelector(
        '[data-testid^="soc4-s4-opt-"][data-correct="true"]'
      );
      fireEvent.click(correctOpt!);
      fireEvent.click(screen.getByRole('button', { name: '確認展板定稿' }));
      fireEvent.click(
        screen.getByRole('button', { name: /前往下一區展覽展板|領取文化禮儀章與規律/ })
      );
      if (step < 2) {
        fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
  });

  it('關卡 5【家鄉策展總監邏輯挑戰室】：動態 5 選 3（因果骨牌↔矛盾法庭、既有邏輯題、年度月曆不代算）、解鎖金盃與重玩輪換', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage5CuratorLogicLab
          unit={socialUnit04Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
        />
      </ProgressProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));
    assertZeroSvgTooltips(container);
    expect(container.querySelectorAll('button button').length).toBe(0);

    // Phase 0：新思維題（因果骨牌排序 或 矛盾法庭）
    const firstKind = screen.getByTestId('soc4-s5-root').getAttribute('data-new-kind');
    expect(['causal_domino', 'contradiction_court']).toContain(firstKind);
    const playedKind = playNewThinkingStep({
      submitBtnId: 'btn-submit-soc4-stage5',
      nextBtnId: 'btn-next-soc4-stage5',
      triggerOneMistake: true,
    });
    expect(playedKind).toBe(firstKind);
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // Phase 1：既有經典邏輯題（抓錯偵探 或 神祕節日排除法）
    if (screen.queryByTestId('soc4-s5-myth')) {
      fireEvent.click(screen.getByTestId('soc4-s5-verdict-wrong'));
      const correctReason = container.querySelector(
        '[data-testid^="soc4-s5-reason-"][data-correct="true"]'
      );
      fireEvent.click(correctReason!);
      fireEvent.click(screen.getByRole('button', { name: '送出審稿報告' }));
    } else {
      const elimBoard = screen.getByTestId('soc4-s5-elimination');
      const correctCardId = elimBoard.getAttribute('data-correct-card')!;
      const wrongCard = container.querySelector(
        '[data-testid^="soc4-s5-card-"][data-correct="false"]'
      )!;
      const wrongId = wrongCard.getAttribute('data-testid')!.replace('soc4-s5-card-', '');

      fireEvent.click(screen.getByTestId(`soc4-s5-elim-${wrongId}`));
      expect(screen.getByTestId(`soc4-s5-card-${wrongId}`)).toHaveAttribute('data-eliminated', 'true');
      expect(screen.getByTestId(`soc4-s5-elim-badge-${wrongId}`)).toHaveTextContent('已排除');
      expect(elimBoard.textContent).not.toMatch(/[❌✖✗]/);

      fireEvent.click(screen.getByTestId(`soc4-s5-pick-${correctCardId}`));
      fireEvent.click(screen.getByRole('button', { name: '揭曉神祕節日' }));
    }
    fireEvent.click(screen.getByRole('button', { name: '進入下一道策展挑戰' }));
    fireEvent.click(screen.getByRole('button', { name: '我讀懂任務了，出發！' }));

    // Phase 2：家鄉年度文化月曆總監（100% 保留）：提交審查前絕不自動幫算總經費或總分！
    const curatorBoard = screen.getByTestId('soc4-s5-curator');
    const spec: CalendarCuratorSpec = JSON.parse(curatorBoard.getAttribute('data-spec') ?? '{}');
    expect(screen.queryByTestId('soc4-s5-curator-eval')).not.toBeInTheDocument();
    expect(screen.getByTestId('soc4-s5-curator-standby')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('soc4-s5-prop-commercial_raffle_trap'));
    fireEvent.click(screen.getByTestId('soc4-s5-prop-indigenous_tour'));
    expect(screen.queryByTestId('soc4-s5-curator-eval')).not.toBeInTheDocument();
    expect(curatorBoard.textContent).not.toContain('總經費：');

    fireEvent.click(screen.getByRole('button', { name: '提交文化委員會審查' }));
    expect(screen.getByTestId('soc4-s5-curator-eval')).toBeInTheDocument();
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('純抽獎商業特賣會');

    fireEvent.click(screen.getByTestId('soc4-s5-prop-commercial_raffle_trap'));
    fireEvent.click(screen.getByTestId('soc4-s5-prop-indigenous_tour'));
    expect(screen.queryByTestId('soc4-s5-curator-eval')).not.toBeInTheDocument();

    const validPlans = findValidCalendarPlans(spec);
    expect(validPlans.length).toBeGreaterThanOrEqual(3);
    for (const eid of validPlans[0]) {
      fireEvent.click(screen.getByTestId(`soc4-s5-prop-${eid}`));
    }
    expect(screen.queryByTestId('soc4-s5-curator-eval')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '提交文化委員會審查' }));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('文化委員會一致通過');
    fireEvent.click(screen.getByRole('button', { name: '領取策展總監金盃！' }));
    expect(screen.getByTestId('rule-banner-overlay')).toHaveTextContent('策展總監金盃');

    const stored = loadProgressStore();
    expect(stored.units['social-4a-unit04']?.stages['stage-5']?.badgeUnlocked).toBe(true);

    // 點「再挑戰一輪新題目」-> 驗證相鄰輪次自動切換不同款新思維題型
    fireEvent.click(document.getElementById('btn-rule-replay-new')!);
    const secondKind = screen.getByTestId('soc4-s5-root').getAttribute('data-new-kind');
    expect(['causal_domino', 'contradiction_court']).toContain(secondKind);
    expect(secondKind).not.toBe(firstKind);
    expect(container.querySelectorAll('button button').length).toBe(0);
    assertZeroSvgTooltips(container);
  });
});
