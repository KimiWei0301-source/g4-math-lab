import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { loadProgressStore } from '../../src/storage/progressStorage';
import { mandarinL11Manifest } from '../../src/units/mandarin-4a-l11';
import {
  generateMandarinL11Stage1Round,
  generateMandarinL11Stage2Round,
  generateMandarinL11Stage3Round,
  generateMandarinL11Stage4Round,
  generateMandarinL11Stage5Round,
} from '../../src/units/mandarin-4a-l11/mandarinL11Engine';
import { Stage1WordDetective } from '../../src/units/mandarin-4a-l11/stages/Stage1WordDetective';
import { Stage2PunctuationAndPhrase } from '../../src/units/mandarin-4a-l11/stages/Stage2PunctuationAndPhrase';
import { Stage3TruthScanner } from '../../src/units/mandarin-4a-l11/stages/Stage3TruthScanner';
import { Stage4MoodShiftWave } from '../../src/units/mandarin-4a-l11/stages/Stage4MoodShiftWave';
import { Stage5CleanOceanLogicLab } from '../../src/units/mandarin-4a-l11/stages/Stage5CleanOceanLogicLab';
import { resetRecentDecks } from '../../src/utils/antiRepeatDeck';
import { playNewThinkingStep } from './thinkingTestHelper';

function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function startMissionIfOpen() {
  const startBtn = document.getElementById('btn-mission-start');
  if (startBtn) fireEvent.click(startBtn);
}

describe('翰林四上國語 L11《美食島》全 5 關互動流程與統一答錯回饋驗證', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks();
  });

  it('第 1 關（刀／刁辨字探測站）：驗證首錯不洩答保留選擇、完整通關並解鎖徽章', () => {
    const seed = 110101;
    const expectedTasks = generateMandarinL11Stage1Round(makeSeededRng(seed));
    resetRecentDecks();

    const { container } = render(
      <ProgressProvider>
        <Stage1WordDetective
          unit={mandarinL11Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-l11-s1-root')).toBeInTheDocument();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        // 先測空選送出必有溫和回饋
        fireEvent.click(screen.getByTestId('md-l11-s1-submit'));
        expect(screen.getByTestId('engineer-feedback-bar').textContent).toContain('請先點選');

        // 故意點錯一次：確認不洩答、不紅叉、進入再看線索
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-l11-s1-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-l11-s1-submit'));
        expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(/[❌✖✗]/);
        expect(screen.queryByTestId('md-l11-s1-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-l11-s1-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-l11-s1-submit'));
      fireEvent.click(screen.getByTestId('md-l11-s1-next'));
    }

    const store = loadProgressStore();
    expect(store.units['mandarin-4a-l11'].stages['stage-1'].status).toBe('completed');
    expect(store.units['mandarin-4a-l11'].stages['stage-1'].badgeUnlocked).toBe(true);
    expect(store.units['mandarin-4a-l11'].stages['stage-1'].totalMistakes).toBeGreaterThanOrEqual(1);
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  });

  it('第 2 關（破折號＆短語拼裝台）：驗證破折號速查對照卡、答錯回饋與全 4 題通關', () => {
    const seed = 110202;
    const expectedTasks = generateMandarinL11Stage2Round(makeSeededRng(seed));
    resetRecentDecks();

    const { container } = render(
      <ProgressProvider>
        <Stage2PunctuationAndPhrase
          unit={mandarinL11Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    let sawDashGuide = false;

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (task.category === 'dash_function') {
        expect(screen.getByTestId('md-l11-s2-dash-guide')).toBeInTheDocument();
        sawDashGuide = true;
      }

      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-l11-s2-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-l11-s2-submit'));
        expect(screen.queryByTestId('md-l11-s2-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-l11-s2-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-l11-s2-submit'));
      fireEvent.click(screen.getByTestId('md-l11-s2-next'));
    }

    expect(sawDashGuide).toBe(true);
    expect(loadProgressStore().units['mandarin-4a-l11'].stages['stage-2'].badgeUnlocked).toBe(
      true
    );
    expect(container.querySelectorAll('button button')).toHaveLength(0);
  });

  it('第 3 關（美食島真相透視鏡）：驗證互動 SVG 透視掃描切換、反諷解讀面板與全 4 題通關', () => {
    const seed = 110303;
    const expectedTasks = generateMandarinL11Stage3Round(makeSeededRng(seed));
    resetRecentDecks();

    const { container } = render(
      <ProgressProvider>
        <Stage3TruthScanner
          unit={mandarinL11Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (task.kind === 'xray_scan') {
        const svg = screen.getByTestId('md-l11-s3-xray-svg');
        expect(svg).toHaveAttribute('data-mode', 'animal');
        fireEvent.click(screen.getByTestId('md-l11-s3-lens-xray'));
        expect(screen.getByTestId('md-l11-s3-xray-svg')).toHaveAttribute('data-mode', 'scanning');
      } else {
        expect(screen.getByTestId('md-l11-s3-irony-panel')).toBeInTheDocument();
      }

      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-l11-s3-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-l11-s3-submit'));
        expect(screen.queryByTestId('md-l11-s3-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-l11-s3-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-l11-s3-submit'));

      if (task.kind === 'xray_scan') {
        expect(screen.getByTestId('md-l11-s3-xray-svg')).toHaveAttribute('data-mode', 'decoded');
      }

      fireEvent.click(screen.getByTestId('md-l11-s3-next'));
    }

    expect(loadProgressStore().units['mandarin-4a-l11'].stages['stage-3'].badgeUnlocked).toBe(
      true
    );
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  });

  it('第 4 關（先喜後憂故事波浪線）：驗證 SVG 海浪節點歸位、轉折點與 L10 跨課對照通關', () => {
    const seed = 110404;
    const expectedTasks = generateMandarinL11Stage4Round(makeSeededRng(seed));
    resetRecentDecks();

    const { container } = render(
      <ProgressProvider>
        <Stage4MoodShiftWave
          unit={mandarinL11Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-l11-s4-wave-svg')).toBeInTheDocument();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (task.kind === 'wave_position') {
        if (i === 0) {
          const wrongNode = (['start', 'peak', 'drop', 'ending'] as const).find(
            (n) => n !== task.correctNodeId
          )!;
          fireEvent.click(screen.getByTestId(`md-l11-s4-node-${wrongNode}`));
          fireEvent.click(screen.getByTestId('md-l11-s4-submit'));
          expect(screen.queryByTestId('md-l11-s4-next')).not.toBeInTheDocument();
        }
        fireEvent.click(screen.getByTestId(`md-l11-s4-node-${task.correctNodeId}`));
        expect(screen.getByTestId('md-l11-s4-wave-svg')).toHaveAttribute(
          'data-active-node',
          task.correctNodeId
        );
        fireEvent.click(screen.getByTestId('md-l11-s4-submit'));
      } else {
        const rightBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-l11-s4-opt-"][data-option-id="${task.correctOptionId}"]`
        )!;
        fireEvent.click(rightBtn);
        fireEvent.click(screen.getByTestId('md-l11-s4-submit'));
      }
      fireEvent.click(screen.getByTestId('md-l11-s4-next'));
    }

    expect(loadProgressStore().units['mandarin-4a-l11'].stages['stage-4'].badgeUnlocked).toBe(
      true
    );
    expect(container.querySelectorAll('button button')).toHaveLength(0);
  });

  it('第 5 關（守護蔚藍邏輯挑戰室）：完整驗證因果骨牌與矛盾法庭雙路徑＋抓錯／推理＋源頭減塑通關', () => {
    const solveOneFullRound = (
      seed: number,
      expectedKind: 'causal_domino' | 'contradiction_court'
    ) => {
      window.localStorage.clear();
      resetRecentDecks();
      const expectedRound = generateMandarinL11Stage5Round(makeSeededRng(seed));
      if (expectedRound.newKind !== expectedKind) return false;
      resetRecentDecks();

      const { container, unmount } = render(
        <ProgressProvider>
          <Stage5CleanOceanLogicLab
            unit={mandarinL11Manifest}
            onBackToHub={vi.fn()}
            onNextStage={vi.fn()}
            rng={makeSeededRng(seed)}
          />
        </ProgressProvider>
      );

      startMissionIfOpen();
      const root = screen.getByTestId('md-l11-s5-root');
      expect(root.getAttribute('data-new-kind')).toBe(expectedKind);

      // Step 0: CausalDomino or ContradictionCourt（含 1 次溫和試錯檢查）
      const played = playNewThinkingStep({
        submitBtnId: 'btn-md-l11-s5-submit',
        nextBtnId: 'btn-md-l11-s5-next',
        triggerOneMistake: true,
      });
      expect(played).toBe(expectedKind);

      // Step 1: ocean_myth or evidence_deduction
      if (expectedRound.classicTask.kind === 'ocean_myth') {
        fireEvent.click(screen.getByTestId('md-l11-s5-verdict-wrong'));
        const okReason = container.querySelector<HTMLElement>(
          `[data-testid^="md-l11-s5-myth-reason-"][data-reason-id="${expectedRound.classicTask.correctReasonId}"]`
        )!;
        fireEvent.click(okReason);
        fireEvent.click(screen.getByTestId('md-l11-s5-submit'));
      } else {
        const okPick = container.querySelector<HTMLElement>(
          `[data-testid^="md-l11-s5-ded-pick-"][data-card-id="${expectedRound.classicTask.correctCardId}"]`
        )!;
        fireEvent.click(okPick);
        fireEvent.click(screen.getByTestId('md-l11-s5-submit'));
      }
      fireEvent.click(screen.getByTestId('md-l11-s5-next'));

      // Step 2: 壓軸日常源頭減塑決策
      const okDec = container.querySelector<HTMLElement>(
        `[data-testid^="md-l11-s5-dec-"][data-option-id="${expectedRound.decisionTask.correctOptionId}"]`
      )!;
      fireEvent.click(okDec);
      fireEvent.click(screen.getByTestId('md-l11-s5-submit'));
      fireEvent.click(screen.getByTestId('md-l11-s5-next'));

      expect(loadProgressStore().units['mandarin-4a-l11'].stages['stage-5'].badgeUnlocked).toBe(
        true
      );
      expect(container.querySelectorAll('button button')).toHaveLength(0);
      expect(container.textContent).not.toMatch(/[❌✖✗]/);
      unmount();
      return true;
    };

    let solvedDomino = false;
    let solvedCourt = false;
    for (let s = 1; s < 60 && (!solvedDomino || !solvedCourt); s += 1) {
      if (!solvedDomino) solvedDomino = solveOneFullRound(s * 71, 'causal_domino');
      if (!solvedCourt) solvedCourt = solveOneFullRound(s * 83 + 5, 'contradiction_court');
    }
    expect(solvedDomino).toBe(true);
    expect(solvedCourt).toBe(true);
  });
});
