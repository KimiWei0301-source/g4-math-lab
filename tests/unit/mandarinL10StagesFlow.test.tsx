import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { loadProgressStore } from '../../src/storage/progressStorage';
import { mandarinL10Manifest } from '../../src/units/mandarin-4a-l10';
import { Stage1WordDetective } from '../../src/units/mandarin-4a-l10/stages/Stage1WordDetective';
import { Stage2OceanVocabulary } from '../../src/units/mandarin-4a-l10/stages/Stage2OceanVocabulary';
import { Stage3SentenceCondenser } from '../../src/units/mandarin-4a-l10/stages/Stage3SentenceCondenser';
import { Stage4CoralReefLab } from '../../src/units/mandarin-4a-l10/stages/Stage4CoralReefLab';
import { Stage5OceanLogicLab } from '../../src/units/mandarin-4a-l10/stages/Stage5OceanLogicLab';
import { playNewThinkingStep } from './thinkingTestHelper';

function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function startMissionIfOpen() {
  const btn = screen.queryByRole('button', { name: '我讀懂任務了，出發！' });
  if (btn) fireEvent.click(btn);
}

describe('翰林四上國語 L10《海中的熱帶雨林》全 5 關互動流程與統一答錯回饋測試', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('第 1 關（「艹／敬」辨字潛水站）：空送有提示、第一次答錯保留作答不洩答、通關解鎖徽章並可再戰新題', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage1WordDetective
          unit={mandarinL10Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(1001)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-l10-s1-root')).toBeInTheDocument();
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);

    // 1. 未選送出 -> 引導提示
    fireEvent.click(screen.getByTestId('md-l10-s1-submit'));
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('先點選');

    // 2. 選錯 -> 保留選取、標記琥珀框不出現紅叉
    const wrongBtn = container.querySelector<HTMLElement>(
      '[data-testid^="md-l10-s1-opt-"][data-correct="false"]'
    )!;
    fireEvent.click(wrongBtn);
    fireEvent.click(screen.getByTestId('md-l10-s1-submit'));
    expect(wrongBtn).toHaveAttribute('aria-pressed', 'true');
    expect(wrongBtn).toHaveAttribute('data-flagged', 'true');
    expect(container.textContent).not.toMatch(/[❌✖✗]/);

    // 3. 完成全部 4 題解鎖第 1 關徽章
    for (let step = 0; step < 4; step++) {
      const okBtn = container.querySelector<HTMLElement>(
        '[data-testid^="md-l10-s1-opt-"][data-correct="true"]'
      )!;
      fireEvent.click(okBtn);
      fireEvent.click(screen.getByTestId('md-l10-s1-submit'));
      fireEvent.click(screen.getByTestId('md-l10-s1-next'));
    }

    const store = loadProgressStore();
    expect(store.units['mandarin-4a-l10'].stages['stage-1'].status).toBe('completed');
    expect(store.units['mandarin-4a-l10'].stages['stage-1'].badgeUnlocked).toBe(true);
    expect(store.units['mandarin-4a-l10'].stages['stage-1'].totalMistakes).toBeGreaterThanOrEqual(1);

    // 4. 再挑戰一輪新題目
    fireEvent.click(screen.getByRole('button', { name: /再挑戰一輪新題目/ }));
    expect(screen.getByTestId('md-l10-s1-root')).toBeInTheDocument();
  });

  it('第 2 關（「息」字成語海洋庫）：顯示息字對照卡、答錯保留作答不洩答並完成 4 題通關', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage2OceanVocabulary
          unit={mandarinL10Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(2002)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-l10-s2-root')).toBeInTheDocument();

    let sawXiGuide = false;
    for (let step = 0; step < 4; step++) {
      if (screen.queryByTestId('md-l10-s2-xi-guide')) {
        sawXiGuide = true;
      }
      if (step === 0) {
        const wrongBtn = container.querySelector<HTMLElement>(
          '[data-testid^="md-l10-s2-opt-"][data-correct="false"]'
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-l10-s2-submit'));
        expect(wrongBtn).toHaveAttribute('aria-pressed', 'true');
        expect(wrongBtn).toHaveAttribute('data-flagged', 'true');
        expect(container.textContent).not.toMatch(/[❌✖✗]/);
      }
      const okBtn = container.querySelector<HTMLElement>(
        '[data-testid^="md-l10-s2-opt-"][data-correct="true"]'
      )!;
      fireEvent.click(okBtn);
      fireEvent.click(screen.getByTestId('md-l10-s2-submit'));
      fireEvent.click(screen.getByTestId('md-l10-s2-next'));
    }

    expect(sawXiGuide).toBe(true);
    expect(loadProgressStore().units['mandarin-4a-l10'].stages['stage-2'].badgeUnlocked).toBe(
      true
    );
  });

  it('第 3 關（長句縮寫剪刀手）：互動剪除原因與舉例即時更新預覽、誤剪核心給提示、完成精選重點句通關', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage3SentenceCondenser
          unit={mandarinL10Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(3003)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-l10-s3-click-board')).toBeInTheDocument();
    expect(screen.getByTestId('md-l10-s3-live-preview')).toBeInTheDocument();

    // 誤剪核心片段 -> 琥珀標記＋保留作答，不洩答
    const firstCore = container.querySelector<HTMLElement>(
      '[data-testid^="md-l10-s3-seg-"][data-role="core"]'
    )!;
    fireEvent.click(firstCore);
    fireEvent.click(screen.getByTestId('md-l10-s3-submit'));
    expect(firstCore).toHaveAttribute('data-flagged', 'true');
    expect(container.textContent).not.toMatch(/[❌✖✗]/);

    // 還原按鈕有回饋並清空剪除狀態
    fireEvent.click(screen.getByTestId('md-l10-s3-clear'));
    expect(firstCore).toHaveAttribute('data-clipped', 'false');

    // Step 0 & Step 1: 剪除所有非 core（原因與舉例）片段
    for (let s = 0; s < 2; s++) {
      const trimBtns = container.querySelectorAll<HTMLElement>(
        '[data-testid^="md-l10-s3-seg-"]:not([data-role="core"])'
      );
      trimBtns.forEach((btn) => fireEvent.click(btn));
      fireEvent.click(screen.getByTestId('md-l10-s3-submit'));
      fireEvent.click(screen.getByTestId('md-l10-s3-next'));
    }

    // Step 2 & Step 3: 精準縮寫句三選一
    startMissionIfOpen();
    expect(screen.getByTestId('md-l10-s3-summary-panel')).toBeInTheDocument();
    for (let s = 0; s < 2; s++) {
      const okBtn = container.querySelector<HTMLElement>(
        '[data-testid^="md-l10-s3-sum-"][data-correct="true"]'
      )!;
      fireEvent.click(okBtn);
      fireEvent.click(screen.getByTestId('md-l10-s3-submit'));
      fireEvent.click(screen.getByTestId('md-l10-s3-next'));
    }

    expect(loadProgressStore().units['mandarin-4a-l10'].stages['stage-3'].badgeUnlocked).toBe(
      true
    );
  });

  it('第 4 關（珊瑚白化＆護海隊）：可切換 25°C／31°C 互動水溫 SVG（零 title）、完成科學與四條規範通關', () => {
    const { container } = render(
      <ProgressProvider>
        <Stage4CoralReefLab
          unit={mandarinL10Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(4004)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    const svg = screen.getByTestId('md-l10-s4-reef-svg');
    expect(svg).toBeInTheDocument();
    expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);

    // 切換高溫白化與清涼健康模式
    fireEvent.click(screen.getByTestId('md-l10-s4-temp-hot'));
    expect(screen.getByTestId('md-l10-s4-reef-svg')).toHaveAttribute('data-temp-mode', 'hot');
    fireEvent.click(screen.getByTestId('md-l10-s4-temp-normal'));
    expect(screen.getByTestId('md-l10-s4-reef-svg')).toHaveAttribute('data-temp-mode', 'normal');

    // Step 0 & Step 1: 科學觀念辨析（先答錯一次驗證保留選取）
    const wrongOpt = container.querySelector<HTMLElement>(
      '[data-testid^="md-l10-s4-opt-"][data-correct="false"]'
    )!;
    fireEvent.click(wrongOpt);
    fireEvent.click(screen.getByTestId('md-l10-s4-submit'));
    expect(wrongOpt).toHaveAttribute('aria-pressed', 'true');
    expect(wrongOpt).toHaveAttribute('data-flagged', 'true');

    for (let s = 0; s < 2; s++) {
      const okOpt = container.querySelector<HTMLElement>(
        '[data-testid^="md-l10-s4-opt-"][data-correct="true"]'
      )!;
      fireEvent.click(okOpt);
      fireEvent.click(screen.getByTestId('md-l10-s4-submit'));
      fireEvent.click(screen.getByTestId('md-l10-s4-next'));
    }

    // Step 2 & Step 3: 海洋活動規範糾察隊
    startMissionIfOpen();
    expect(screen.getByTestId('md-l10-s4-rules-strip')).toBeInTheDocument();
    for (let s = 0; s < 2; s++) {
      const okOpt = container.querySelector<HTMLElement>(
        '[data-testid^="md-l10-s4-opt-"][data-correct="true"]'
      )!;
      fireEvent.click(okOpt);
      fireEvent.click(screen.getByTestId('md-l10-s4-submit'));
      fireEvent.click(screen.getByTestId('md-l10-s4-next'));
    }

    expect(loadProgressStore().units['mandarin-4a-l10'].stages['stage-4'].badgeUnlocked).toBe(
      true
    );
  });

  it('第 5 關（海洋保育邏輯挑戰室）：完整驗證因果骨牌與矛盾法庭雙路徑＋抓錯／推理＋護海決策通關', () => {
    const solveOneFullRound = (seed: number, expectedKind: 'causal_domino' | 'contradiction_court') => {
      window.localStorage.clear();
      const { container, unmount } = render(
        <ProgressProvider>
          <Stage5OceanLogicLab
            unit={mandarinL10Manifest}
            onBackToHub={vi.fn()}
            onNextStage={vi.fn()}
            rng={makeSeededRng(seed)}
          />
        </ProgressProvider>
      );

      startMissionIfOpen();
      const root = screen.getByTestId('md-l10-s5-root');
      const actualKind = root.getAttribute('data-new-kind');
      if (actualKind !== expectedKind) {
        unmount();
        return false;
      }

      // Step 0: CausalDomino or ContradictionCourt（含 1 次溫和試錯檢查）
      const played = playNewThinkingStep({
        submitBtnId: 'btn-md-l10-s5-submit',
        nextBtnId: 'btn-md-l10-s5-next',
        triggerOneMistake: true,
      });
      expect(played).toBe(expectedKind);

      // Step 1: ocean_myth or species_deduction
      if (screen.queryByTestId('md-l10-s5-myth')) {
        fireEvent.click(screen.getByTestId('md-l10-s5-verdict-wrong'));
        const okReason = container.querySelector<HTMLElement>(
          '[data-testid^="md-l10-s5-reason-"][data-correct="true"]'
        )!;
        fireEvent.click(okReason);
        fireEvent.click(screen.getByTestId('md-l10-s5-submit'));
      } else {
        const ded = screen.getByTestId('md-l10-s5-deduction');
        const correctId = ded.getAttribute('data-correct-card')!;
        fireEvent.click(screen.getByTestId(`md-l10-s5-pick-${correctId}`));
        fireEvent.click(screen.getByTestId('md-l10-s5-submit'));
      }
      fireEvent.click(screen.getByTestId('md-l10-s5-next'));

      // Step 2: 壓軸護海決策思辨
      const okDec = container.querySelector<HTMLElement>(
        '[data-testid^="md-l10-s5-dec-"][data-correct="true"]'
      )!;
      fireEvent.click(okDec);
      fireEvent.click(screen.getByTestId('md-l10-s5-submit'));
      fireEvent.click(screen.getByTestId('md-l10-s5-next'));

      expect(loadProgressStore().units['mandarin-4a-l10'].stages['stage-5'].badgeUnlocked).toBe(
        true
      );
      expect(container.querySelectorAll('button button')).toHaveLength(0);
      expect(container.textContent).not.toMatch(/[❌✖✗]/);
      unmount();
      return true;
    };

    let solvedDomino = false;
    let solvedCourt = false;
    for (let s = 1; s < 50 && (!solvedDomino || !solvedCourt); s++) {
      if (!solvedDomino) solvedDomino = solveOneFullRound(s * 77, 'causal_domino');
      if (!solvedCourt) solvedCourt = solveOneFullRound(s * 91 + 3, 'contradiction_court');
    }
    expect(solvedDomino).toBe(true);
    expect(solvedCourt).toBe(true);
  });
});
