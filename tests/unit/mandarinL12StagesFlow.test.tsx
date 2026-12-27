import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { loadProgressStore } from '../../src/storage/progressStorage';
import { mandarinL12Manifest } from '../../src/units/mandarin-4a-l12';
import {
  generateMandarinL12Stage1Round,
  generateMandarinL12Stage2Round,
  generateMandarinL12Stage3Round,
  generateMandarinL12Stage4Round,
  generateMandarinL12Stage5Round,
} from '../../src/units/mandarin-4a-l12/mandarinL12Engine';
import { Stage1WordDetective } from '../../src/units/mandarin-4a-l12/stages/Stage1WordDetective';
import { Stage2PolysemyAndVocab } from '../../src/units/mandarin-4a-l12/stages/Stage2PolysemyAndVocab';
import { Stage3PoetryImagery } from '../../src/units/mandarin-4a-l12/stages/Stage3PoetryImagery';
import { Stage4Unit4Synthesis } from '../../src/units/mandarin-4a-l12/stages/Stage4Unit4Synthesis';
import { Stage5DeepSeaLogicLab } from '../../src/units/mandarin-4a-l12/stages/Stage5DeepSeaLogicLab';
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

describe('翰林四上國語 L12《寧靜的音樂會》全 5 關互動流程與統一答錯回饋驗證', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks();
  });

  it('第 1 關（「夂／夊」辨字音符站）：驗證首錯不洩答保留選擇、完整通關並解鎖徽章', () => {
    const seed = 120101;
    const expectedTasks = generateMandarinL12Stage1Round(makeSeededRng(seed));
    resetRecentDecks();

    const { container } = render(
      <ProgressProvider>
        <Stage1WordDetective
          unit={mandarinL12Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-l12-s1-root')).toBeInTheDocument();

    let sawSuiGuide = false;
    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (task.category === 'component_sui') {
        expect(screen.getByTestId('md-l12-s1-sui-guide')).toBeInTheDocument();
        sawSuiGuide = true;
      }

      if (i === 0) {
        fireEvent.click(screen.getByTestId('md-l12-s1-submit'));
        expect(screen.getByTestId('engineer-feedback-bar').textContent).toContain('請先點選');

        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-l12-s1-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-l12-s1-submit'));
        expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(/[❌✖✗]/);
        expect(screen.queryByTestId('md-l12-s1-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-l12-s1-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-l12-s1-submit'));
      fireEvent.click(screen.getByTestId('md-l12-s1-next'));
    }

    expect(sawSuiGuide).toBe(true);
    const store = loadProgressStore();
    expect(store.units['mandarin-4a-l12'].stages['stage-1'].status).toBe('completed');
    expect(store.units['mandarin-4a-l12'].stages['stage-1'].badgeUnlocked).toBe(true);
    expect(store.units['mandarin-4a-l12'].stages['stage-1'].totalMistakes).toBeGreaterThanOrEqual(1);
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  });

  it('第 2 關（「教養」多義詞語彙館）：驗證教養動名速查對照卡、答錯回饋與全 4 題通關', () => {
    const seed = 120202;
    const expectedTasks = generateMandarinL12Stage2Round(makeSeededRng(seed));
    resetRecentDecks();

    const { container } = render(
      <ProgressProvider>
        <Stage2PolysemyAndVocab
          unit={mandarinL12Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    let sawJyGuide = false;

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (task.category === 'polysemy_jiaoyang' && task.sampleSentence.includes('教養')) {
        expect(screen.getByTestId('md-l12-s2-jy-guide')).toBeInTheDocument();
        sawJyGuide = true;
      }

      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-l12-s2-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-l12-s2-submit'));
        expect(screen.queryByTestId('md-l12-s2-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-l12-s2-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-l12-s2-submit'));
      fireEvent.click(screen.getByTestId('md-l12-s2-next'));
    }

    expect(sawJyGuide).toBe(true);
    expect(loadProgressStore().units['mandarin-4a-l12'].stages['stage-2'].badgeUnlocked).toBe(
      true
    );
    expect(container.querySelectorAll('button button')).toHaveLength(0);
  });

  it('第 3 關（深海詩歌意象共鳴台）：驗證互動 SVG 舞台光暈切換、答錯不洩答與全 4 題通關', () => {
    const seed = 120303;
    const expectedTasks = generateMandarinL12Stage3Round(makeSeededRng(seed));
    resetRecentDecks();

    const { container } = render(
      <ProgressProvider>
        <Stage3PoetryImagery
          unit={mandarinL12Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-l12-s3-stage-svg')).toBeInTheDocument();
    expect(screen.getByTestId('md-l12-s3-root')).toHaveAttribute('data-resonance-mode', 'calm');
    fireEvent.click(screen.getByTestId('md-l12-s3-glow-bright'));
    expect(screen.getByTestId('md-l12-s3-root')).toHaveAttribute('data-resonance-mode', 'bright');
    fireEvent.click(screen.getByTestId('md-l12-s3-glow-calm'));
    expect(screen.getByTestId('md-l12-s3-root')).toHaveAttribute('data-resonance-mode', 'calm');

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-l12-s3-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-l12-s3-submit'));
        expect(screen.queryByTestId('md-l12-s3-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-l12-s3-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-l12-s3-submit'));
      expect(screen.getByTestId('md-l12-s3-root')).toHaveAttribute('data-resonance-mode', 'bright');
      fireEvent.click(screen.getByTestId('md-l12-s3-next'));
    }

    expect(loadProgressStore().units['mandarin-4a-l12'].stages['stage-3'].badgeUnlocked).toBe(
      true
    );
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  });

  it('第 4 關（海洋三課主旨整合台）：驗證第肆單元三課對照儀表板歸位與主旨整合全 4 題通關', () => {
    const seed = 120404;
    const expectedTasks = generateMandarinL12Stage4Round(makeSeededRng(seed));
    resetRecentDecks();

    const { container } = render(
      <ProgressProvider>
        <Stage4Unit4Synthesis
          unit={mandarinL12Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-l12-s4-dashboard')).toBeInTheDocument();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (task.kind === 'lesson_match') {
        if (i === 0) {
          const wrongLesson = (['l10', 'l11', 'l12'] as const).find(
            (l) => l !== task.correctLessonId
          )!;
          fireEvent.click(screen.getByTestId(`md-l12-s4-lesson-${wrongLesson}`));
          fireEvent.click(screen.getByTestId('md-l12-s4-submit'));
          expect(screen.queryByTestId('md-l12-s4-next')).not.toBeInTheDocument();
        }
        fireEvent.click(screen.getByTestId(`md-l12-s4-lesson-${task.correctLessonId}`));
        fireEvent.click(screen.getByTestId('md-l12-s4-submit'));
      } else {
        const rightBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-l12-s4-opt-"][data-option-id="${task.correctOptionId}"]`
        )!;
        fireEvent.click(rightBtn);
        fireEvent.click(screen.getByTestId('md-l12-s4-submit'));
      }
      fireEvent.click(screen.getByTestId('md-l12-s4-next'));
    }

    expect(loadProgressStore().units['mandarin-4a-l12'].stages['stage-4'].badgeUnlocked).toBe(
      true
    );
    expect(container.querySelectorAll('button button')).toHaveLength(0);
  });

  it('第 5 關（深海嘉賓邏輯挑戰室）：完整驗證因果骨牌與矛盾法庭雙路徑＋抓錯／推理＋有教養嘉賓思辨通關', () => {
    const solveOneFullRound = (
      seed: number,
      expectedKind: 'causal_domino' | 'contradiction_court'
    ) => {
      window.localStorage.clear();
      resetRecentDecks();
      const expectedRound = generateMandarinL12Stage5Round(makeSeededRng(seed));
      if (expectedRound.newKind !== expectedKind) return false;
      resetRecentDecks();

      const { container, unmount } = render(
        <ProgressProvider>
          <Stage5DeepSeaLogicLab
            unit={mandarinL12Manifest}
            onBackToHub={vi.fn()}
            onNextStage={vi.fn()}
            rng={makeSeededRng(seed)}
          />
        </ProgressProvider>
      );

      startMissionIfOpen();
      const root = screen.getByTestId('md-l12-s5-root');
      expect(root.getAttribute('data-new-kind')).toBe(expectedKind);

      const played = playNewThinkingStep({
        submitBtnId: 'btn-md-l12-s5-submit',
        nextBtnId: 'btn-md-l12-s5-next',
        triggerOneMistake: true,
      });
      expect(played).toBe(expectedKind);

      if (expectedRound.classicTask.kind === 'poetry_myth') {
        fireEvent.click(screen.getByTestId('md-l12-s5-verdict-wrong'));
        const okReason = container.querySelector<HTMLElement>(
          `[data-testid^="md-l12-s5-myth-reason-"][data-reason-id="${expectedRound.classicTask.correctReasonId}"]`
        )!;
        fireEvent.click(okReason);
        fireEvent.click(screen.getByTestId('md-l12-s5-submit'));
      } else {
        const okPick = container.querySelector<HTMLElement>(
          `[data-testid^="md-l12-s5-ded-pick-"][data-card-id="${expectedRound.classicTask.correctCardId}"]`
        )!;
        fireEvent.click(okPick);
        fireEvent.click(screen.getByTestId('md-l12-s5-submit'));
      }
      fireEvent.click(screen.getByTestId('md-l12-s5-next'));

      const okDec = container.querySelector<HTMLElement>(
        `[data-testid^="md-l12-s5-dec-"][data-option-id="${expectedRound.decisionTask.correctOptionId}"]`
      )!;
      fireEvent.click(okDec);
      fireEvent.click(screen.getByTestId('md-l12-s5-submit'));
      fireEvent.click(screen.getByTestId('md-l12-s5-next'));

      expect(loadProgressStore().units['mandarin-4a-l12'].stages['stage-5'].badgeUnlocked).toBe(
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
      if (!solvedDomino) solvedDomino = solveOneFullRound(s * 73, 'causal_domino');
      if (!solvedCourt) solvedCourt = solveOneFullRound(s * 89 + 3, 'contradiction_court');
    }
    expect(solvedDomino).toBe(true);
    expect(solvedCourt).toBe(true);
  });
});
