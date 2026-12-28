import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../storage/ProgressContext';
import { loadProgressStore } from '../../storage/progressStorage';
import { resetRecentDecks } from '../../utils/antiRepeatDeck';
import { playNewThinkingStep } from '../../../tests/unit/thinkingTestHelper';
import { ChildrensDayEmblemGraphic } from './components/Mandarin4bL05Badges';
import {
  MANDARIN_4B_L05_MISCONCEPTION_TAGS,
  mandarin4bL05Manifest,
} from './index';
import {
  generateMandarin4bL05Stage1Round,
  generateMandarin4bL05Stage2Round,
  generateMandarin4bL05Stage3Round,
  generateMandarin4bL05Stage4Round,
  generateMandarin4bL05Stage5Round,
} from './mandarin4bL05Engine';
import { Mandarin4bL05Hub } from './Mandarin4bL05Hub';
import {
  MANDARIN_4B_L05_STAGE_COMPONENTS,
  Stage1WorldWordStation,
  Stage2FestivalVocabStation,
  Stage3WorldCultureDial,
  Stage4TurningAndStructure,
  Stage5CrossCultureLogicLab,
} from './stages';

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

const FORBIDDEN_CROSS_REGEX = /[\u274c\u2716\u2717]/;

describe('翰林四下國語 L5《快樂兒童日》大廳與全 5 關互動流程驗證', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks(undefined, 'g4s2');
  });

  it('Mandarin4bL05Hub、Emblem SVG 與 STAGE_COMPONENTS 匯出契約完整且無障礙合規', () => {
    expect(Object.keys(MANDARIN_4B_L05_STAGE_COMPONENTS)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);

    const onSelectStage = vi.fn();
    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Mandarin4bL05Hub unit={mandarin4bL05Manifest} onSelectStage={onSelectStage} />
        <ChildrensDayEmblemGraphic />
      </ProgressProvider>
    );

    expect(screen.getByTestId('md-4b-l05-hub-root')).toBeInTheDocument();
    expect(screen.getByTestId('md-4b-l05-hub-hero-art')).toBeInTheDocument();
    for (let i = 1; i <= 5; i += 1) {
      const btn = screen.getByTestId(`md-4b-l05-enter-stage-${i}`);
      expect(btn).toBeInTheDocument();
      expect(screen.getByTestId(`md-4b-l05-badge-slot-stage-${i}`)).toHaveAttribute(
        'data-unlocked',
        'false'
      );
    }
    fireEvent.click(screen.getByTestId('md-4b-l05-enter-stage-3'));
    expect(onSelectStage).toHaveBeenCalledWith('stage-3');
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
    expect(container.textContent).not.toMatch(FORBIDDEN_CROSS_REGEX);
  });

  it('第 1 關（形近字＆多音字世界站）：驗證首錯不洩答保留選擇、完整通關與 g4s2 徽章解鎖', () => {
    const seed = 50101;
    const expectedTasks = generateMandarin4bL05Stage1Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage1WorldWordStation
          unit={mandarin4bL05Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l05-s1-root')).toBeInTheDocument();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        fireEvent.click(screen.getByTestId('md-4b-l05-s1-submit'));
        expect(screen.getByTestId('engineer-feedback-bar').textContent).toContain('請先');

        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l05-s1-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l05-s1-submit'));
        expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(
          FORBIDDEN_CROSS_REGEX
        );
        expect(screen.queryByTestId('md-4b-l05-s1-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l05-s1-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l05-s1-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l05-s1-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    const rec = store.units['mandarin-4b-l05'].stages['stage-1'];
    expect(rec.status).toBe('completed');
    expect(rec.badgeUnlocked).toBe(true);
    expect(rec.totalMistakes).toBeGreaterThanOrEqual(1);
    expect(Object.keys(rec.mistakeReasons).length).toBeGreaterThan(0);
    for (const tag of Object.keys(rec.mistakeReasons)) {
      expect(tag in MANDARIN_4B_L05_MISCONCEPTION_TAGS).toBe(true);
    }
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  });

  it('第 2 關（節慶祝賀語詞＆成語站）：驗證首錯不洩答與全 4 題通關解鎖徽章', () => {
    const seed = 50202;
    const expectedTasks = generateMandarin4bL05Stage2Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage2FestivalVocabStation
          unit={mandarin4bL05Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l05-s2-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l05-s2-submit'));
        expect(screen.queryByTestId('md-4b-l05-s2-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l05-s2-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l05-s2-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l05-s2-next'));
    }

    const rec = loadProgressStore(window.localStorage, 'g4s2').units['mandarin-4b-l05'].stages[
      'stage-2'
    ];
    expect(rec.badgeUnlocked).toBe(true);
    expect(Object.keys(rec.mistakeReasons).length).toBeGreaterThan(0);
    for (const tag of Object.keys(rec.mistakeReasons)) {
      expect(tag in MANDARIN_4B_L05_MISCONCEPTION_TAGS).toBe(true);
    }
    expect(container.querySelectorAll('button button')).toHaveLength(0);
  });

  it('第 3 關（世界兒童節文化對照盤）：驗證互動 SVG 四展區切換、首錯不洩答與全 3 題通關', () => {
    const seed = 50303;
    const expectedTasks = generateMandarin4bL05Stage3Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage3WorldCultureDial
          unit={mandarin4bL05Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l05-s3-culture-svg')).toBeInTheDocument();

    for (const region of ['taiwan', 'japan_boys', 'japan_girls', 'world_global'] as const) {
      fireEvent.click(screen.getByTestId(`md-4b-l05-s3-region-${region}`));
      expect(screen.getByTestId('md-4b-l05-s3-root')).toHaveAttribute(
        'data-explored-region',
        region
      );
    }

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l05-s3-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l05-s3-submit'));
        expect(screen.queryByTestId('md-4b-l05-s3-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l05-s3-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l05-s3-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l05-s3-next'));
    }

    const rec = loadProgressStore(window.localStorage, 'g4s2').units['mandarin-4b-l05'].stages[
      'stage-3'
    ];
    expect(rec.badgeUnlocked).toBe(true);
    expect(Object.keys(rec.mistakeReasons).length).toBeGreaterThan(0);
    for (const tag of Object.keys(rec.mistakeReasons)) {
      expect(tag in MANDARIN_4B_L05_MISCONCEPTION_TAGS).toBe(true);
    }
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  });

  it('第 4 關（轉折句＆說明方式判別台）：驗證雙向橋與總分總藍圖切換、首錯不洩答與全 4 題通關', () => {
    const seed = 50404;
    const expectedTasks = generateMandarin4bL05Stage4Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage4TurningAndStructure
          unit={mandarin4bL05Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l05-s4-blueprint')).toBeInTheDocument();
    const seenModes = new Set<string>();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      seenModes.add(screen.getByTestId('md-4b-l05-s4-root').getAttribute('data-diagram-mode')!);

      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l05-s4-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l05-s4-submit'));
        expect(screen.queryByTestId('md-4b-l05-s4-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l05-s4-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l05-s4-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l05-s4-next'));
    }

    expect(Array.from(seenModes).sort()).toEqual(['total_split_total', 'turning_bridge']);
    const rec = loadProgressStore(window.localStorage, 'g4s2').units['mandarin-4b-l05'].stages[
      'stage-4'
    ];
    expect(rec.badgeUnlocked).toBe(true);
    expect(Object.keys(rec.mistakeReasons).length).toBeGreaterThan(0);
    for (const tag of Object.keys(rec.mistakeReasons)) {
      expect(tag in MANDARIN_4B_L05_MISCONCEPTION_TAGS).toBe(true);
    }
    expect(container.querySelectorAll('button button')).toHaveLength(0);
  });

  it('第 5 關（跨文化邏輯挑戰室）：完整驗證因果骨牌與矛盾法庭雙路徑＋抓錯／推理＋多元文化思辨通關', () => {
    const solveOneFullRound = (
      seed: number,
      expectedKind: 'causal_domino' | 'contradiction_court'
    ) => {
      window.localStorage.clear();
      resetRecentDecks(undefined, 'g4s2');
      const expectedRound = generateMandarin4bL05Stage5Round(makeSeededRng(seed));
      if (expectedRound.newKind !== expectedKind) return false;
      resetRecentDecks(undefined, 'g4s2');

      const { container, unmount } = render(
        <ProgressProvider semesterId="g4s2">
          <Stage5CrossCultureLogicLab
            unit={mandarin4bL05Manifest}
            onBackToHub={vi.fn()}
            onNextStage={vi.fn()}
            rng={makeSeededRng(seed)}
          />
        </ProgressProvider>
      );

      startMissionIfOpen();
      const root = screen.getByTestId('md-4b-l05-s5-root');
      expect(root.getAttribute('data-new-kind')).toBe(expectedKind);

      const played = playNewThinkingStep({
        submitBtnId: 'btn-md-4b-l05-s5-submit',
        nextBtnId: 'btn-md-4b-l05-s5-next',
        triggerOneMistake: true,
      });
      expect(played).toBe(expectedKind);

      if (expectedRound.classicTask.kind === 'culture_myth') {
        fireEvent.click(screen.getByTestId('md-4b-l05-s5-verdict-wrong'));
        const okReason = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l05-s5-myth-reason-"][data-reason-id="${expectedRound.classicTask.correctReasonId}"]`
        )!;
        fireEvent.click(okReason);
        fireEvent.click(screen.getByTestId('md-4b-l05-s5-submit'));
      } else {
        const okPick = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l05-s5-ded-pick-"][data-card-id="${expectedRound.classicTask.correctCardId}"]`
        )!;
        fireEvent.click(okPick);
        fireEvent.click(screen.getByTestId('md-4b-l05-s5-submit'));
      }
      fireEvent.click(screen.getByTestId('md-4b-l05-s5-next'));

      const wrongDec = expectedRound.decisionTask.options.find(
        (o) => o.id !== expectedRound.decisionTask.correctOptionId
      )!;
      const wrongDecBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l05-s5-dec-"][data-option-id="${wrongDec.id}"]`
      )!;
      fireEvent.click(wrongDecBtn);
      fireEvent.click(screen.getByTestId('md-4b-l05-s5-submit'));
      expect(screen.queryByTestId('md-4b-l05-s5-next')).not.toBeInTheDocument();

      const okDec = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l05-s5-dec-"][data-option-id="${expectedRound.decisionTask.correctOptionId}"]`
      )!;
      fireEvent.click(okDec);
      fireEvent.click(screen.getByTestId('md-4b-l05-s5-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l05-s5-next'));

      const rec = loadProgressStore(window.localStorage, 'g4s2').units['mandarin-4b-l05'].stages[
        'stage-5'
      ];
      expect(rec.badgeUnlocked).toBe(true);
      expect(Object.keys(rec.mistakeReasons).length).toBeGreaterThan(0);
    for (const tag of Object.keys(rec.mistakeReasons)) {
        expect(tag in MANDARIN_4B_L05_MISCONCEPTION_TAGS).toBe(true);
      }
      expect(container.querySelectorAll('button button')).toHaveLength(0);
      expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
      expect(container.textContent).not.toMatch(FORBIDDEN_CROSS_REGEX);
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
