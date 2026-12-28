import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../storage/ProgressContext';
import { loadProgressStore } from '../../storage/progressStorage';
import { resetRecentDecks } from '../../utils/antiRepeatDeck';
import { MANDARIN_4B_L03_ID, MANDARIN_4B_L03_MISCONCEPTION_TAGS, mandarin4bL03Manifest } from './index';
import {
  generateMandarin4bL03Stage1Round,
  generateMandarin4bL03Stage2Round,
  generateMandarin4bL03Stage3Round,
  generateMandarin4bL03Stage4Round,
  generateMandarin4bL03Stage5Round,
} from './mandarin4bL03Engine';
import { Mandarin4bL03Hub } from './Mandarin4bL03Hub';
import { Stage1ForestWordDetective } from './stages/Stage1ForestWordDetective';
import { Stage2InterjectionAndEcoVocab } from './stages/Stage2InterjectionAndEcoVocab';
import { Stage3LeopardCatPerspective } from './stages/Stage3LeopardCatPerspective';
import { Stage4RescueReleaseLine } from './stages/Stage4RescueReleaseLine';
import { Stage5ConservationLogicLab } from './stages/Stage5ConservationLogicLab';

const FORBIDDEN_CROSS_RE = /[\u274C\u2716\u2717]/;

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

function playL03Stage5NewThinkingStep(): 'causal_domino' | 'contradiction_court' {
  const cdBoard = screen.queryByTestId('cd-board');
  if (cdBoard) {
    const correctOrder = JSON.parse(cdBoard.getAttribute('data-correct-order')!) as string[];
    fireEvent.click(screen.getByTestId('md-4b-l03-s5-submit'));
    expect(screen.getByTestId('engineer-feedback-bar').textContent).toContain('還沒放進軌道');

    const findCard = (stepId: string) => {
      for (const code of ['A', 'B', 'C', 'D'] as const) {
        const btn = screen.getByTestId(`cd-card-${code}`);
        if (btn.getAttribute('data-step-id') === stepId) return btn;
      }
      throw new Error(`找不到骨牌步驟 ${stepId}`);
    };
    for (const stepId of correctOrder) {
      fireEvent.click(findCard(stepId));
    }
    fireEvent.click(screen.getByTestId('md-4b-l03-s5-submit'));
    expect(screen.getByTestId('engineer-feedback-bar').textContent).toContain('骨牌全數漂亮推倒');
    fireEvent.click(screen.getByTestId('md-4b-l03-s5-next'));
    return 'causal_domino';
  }

  const ccBoard = screen.getByTestId('cc-board');
  const [cA, cB] = JSON.parse(ccBoard.getAttribute('data-conflict-pair')!) as [string, string];
  fireEvent.click(screen.getByTestId('md-4b-l03-s5-submit'));
  expect(screen.getByTestId('engineer-feedback-bar').textContent).toContain('2 張');

  for (const code of ['A', 'B', 'C', 'D'] as const) {
    const btn = screen.getByTestId(`cc-clue-${code}`);
    const cid = btn.getAttribute('data-clue-id')!;
    if (cid === cA || cid === cB) {
      fireEvent.click(btn);
    }
  }
  for (let i = 0; i < 3; i += 1) {
    const rBtn = screen.getByTestId(`cc-reason-${i}`);
    if (rBtn.getAttribute('data-correct') === 'true') {
      fireEvent.click(rBtn);
      break;
    }
  }
  fireEvent.click(screen.getByTestId('md-4b-l03-s5-submit'));
  expect(screen.getByTestId('engineer-feedback-bar').textContent).toContain('矛盾法庭破案成功');
  fireEvent.click(screen.getByTestId('md-4b-l03-s5-next'));
  return 'contradiction_court';
}

describe('翰林四下國語 L3《石虎兄妹》大廳與全 5 關互動流程測試', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    resetRecentDecks(undefined, 'g4s2');
  });

  it('大廳 Hub 渲染繪本框、5 關按鈕與 5 枚徽章槽，且無巢狀按鈕與無 SVG title', () => {
    const onSelectStage = vi.fn();
    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Mandarin4bL03Hub unit={mandarin4bL03Manifest} onSelectStage={onSelectStage} />
      </ProgressProvider>
    );

    expect(screen.getByTestId('md-4b-l03-hub-root')).toBeInTheDocument();
    expect(screen.getByTestId('md-4b-l03-hub-hero-art')).toBeInTheDocument();
    for (let i = 1; i <= 5; i += 1) {
      const btn = screen.getByTestId(`md-4b-l03-enter-stage-${i}`);
      expect(btn).toBeInTheDocument();
      fireEvent.click(btn);
      expect(onSelectStage).toHaveBeenCalledWith(`stage-${i}`);
    }
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
    expect(container.textContent).not.toMatch(FORBIDDEN_CROSS_RE);
  });

  it('第 1 關（形近字＆多音字山林偵探）：首錯不洩答保留選擇、記錄迷思標籤並通關解鎖徽章', () => {
    const seed = 403101;
    const expectedTasks = generateMandarin4bL03Stage1Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage1ForestWordDetective
          unit={mandarin4bL03Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l03-s1-root')).toBeInTheDocument();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l03-s1-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l03-s1-submit'));
        expect(screen.queryByTestId('md-4b-l03-s1-next')).not.toBeInTheDocument();
        expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(
          FORBIDDEN_CROSS_RE
        );
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l03-s1-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l03-s1-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l03-s1-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    const rec = store.units[MANDARIN_4B_L03_ID].stages['stage-1'];
    expect(rec.status).toBe('completed');
    expect(rec.badgeUnlocked).toBe(true);
    expect(rec.totalMistakes).toBe(1);
    expect(Object.keys(rec.mistakeReasons).length).toBeGreaterThanOrEqual(1);
    for (const tag of Object.keys(rec.mistakeReasons)) {
      expect(MANDARIN_4B_L03_MISCONCEPTION_TAGS[tag]).toBeDefined();
    }
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  });

  it('第 2 關（嘆詞語氣＆生態語詞活用站）：首錯不洩答並完整通過 4 題解鎖徽章', () => {
    const seed = 403202;
    const expectedTasks = generateMandarin4bL03Stage2Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage2InterjectionAndEcoVocab
          unit={mandarin4bL03Manifest}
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
          `[data-testid^="md-4b-l03-s2-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l03-s2-submit'));
        expect(screen.queryByTestId('md-4b-l03-s2-next')).not.toBeInTheDocument();
      }
      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l03-s2-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l03-s2-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l03-s2-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    expect(store.units[MANDARIN_4B_L03_ID].stages['stage-2'].badgeUnlocked).toBe(true);
    expect(container.querySelectorAll('button button')).toHaveLength(0);
  });

  it('第 3 關（第一人稱視角＆石虎特徵辨識台）：互動 SVG 切換觀察焦點、首錯不洩答並通關', () => {
    const seed = 403303;
    const expectedTasks = generateMandarin4bL03Stage3Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage3LeopardCatPerspective
          unit={mandarin4bL03Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l03-s3-svg')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('md-4b-l03-s3-zone-ears'));
    expect(screen.getByTestId('md-4b-l03-s3-svg')).toHaveAttribute('data-active-zone', 'ears');
    fireEvent.click(screen.getByTestId('md-4b-l03-s3-zone-habitat'));
    expect(screen.getByTestId('md-4b-l03-s3-svg')).toHaveAttribute('data-active-zone', 'habitat');

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l03-s3-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l03-s3-submit'));
        expect(screen.queryByTestId('md-4b-l03-s3-next')).not.toBeInTheDocument();
      }
      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l03-s3-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l03-s3-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l03-s3-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    expect(store.units[MANDARIN_4B_L03_ID].stages['stage-3'].badgeUnlocked).toBe(true);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  });

  it('第 4 關（淺山危機與野放守護線）：驗證 4 步情節互動排序退回與答錯提醒、保育判別通關', () => {
    const seed = 403404;
    const expectedTasks = generateMandarin4bL03Stage4Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage4RescueReleaseLine
          unit={mandarin4bL03Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (task.kind === 'plot_sequence') {
        const findCard = (stepId: string) => {
          for (const code of ['A', 'B', 'C', 'D'] as const) {
            const btn = screen.getByTestId(`md-4b-l03-s4-card-${code}`);
            if (btn.getAttribute('data-step-id') === stepId) return btn;
          }
          throw new Error(`找不到情節卡 ${stepId}`);
        };

        // 先反序排入觸發一次首錯提示
        for (const stepId of [...task.correctOrder].reverse()) {
          fireEvent.click(findCard(stepId));
        }
        fireEvent.click(screen.getByTestId('md-4b-l03-s4-submit'));
        expect(screen.queryByTestId('md-4b-l03-s4-next')).not.toBeInTheDocument();
        expect(screen.getByTestId('md-4b-l03-s4-slot-0')).toHaveAttribute('data-flagged', 'true');

        // 重排並依正確順序放入
        fireEvent.click(screen.getByTestId('md-4b-l03-s4-reset'));
        for (const stepId of task.correctOrder) {
          fireEvent.click(findCard(stepId));
        }
        fireEvent.click(screen.getByTestId('md-4b-l03-s4-submit'));
      } else {
        const rightBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l03-s4-opt-"][data-option-id="${task.correctOptionId}"]`
        )!;
        fireEvent.click(rightBtn);
        fireEvent.click(screen.getByTestId('md-4b-l03-s4-submit'));
      }
      fireEvent.click(screen.getByTestId('md-4b-l03-s4-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    expect(store.units[MANDARIN_4B_L03_ID].stages['stage-4'].badgeUnlocked).toBe(true);
    expect(container.querySelectorAll('button button')).toHaveLength(0);
  });

  it('第 5 關（山林保育邏輯挑戰室）：雙路徑通關骨牌與矛盾法庭＋經典槽＋友善共存思辨', () => {
    const solveOneRound = (
      seed: number,
      expectedKind: 'causal_domino' | 'contradiction_court'
    ) => {
      window.localStorage.clear();
      window.sessionStorage.clear();
      resetRecentDecks(undefined, 'g4s2');
      const expectedRound = generateMandarin4bL03Stage5Round(makeSeededRng(seed));
      if (expectedRound.newKind !== expectedKind) return false;
      resetRecentDecks(undefined, 'g4s2');

      const { container, unmount } = render(
        <ProgressProvider semesterId="g4s2">
          <Stage5ConservationLogicLab
            unit={mandarin4bL03Manifest}
            onBackToHub={vi.fn()}
            onNextStage={vi.fn()}
            rng={makeSeededRng(seed)}
          />
        </ProgressProvider>
      );

      startMissionIfOpen();
      expect(screen.getByTestId('md-4b-l03-s5-root')).toHaveAttribute(
        'data-new-kind',
        expectedKind
      );

      const played = playL03Stage5NewThinkingStep();
      expect(played).toBe(expectedKind);

      if (expectedRound.classicTask.kind === 'eco_myth') {
        fireEvent.click(screen.getByTestId('md-4b-l03-s5-verdict-wrong'));
        const okReason = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l03-s5-myth-reason-"][data-reason-id="${expectedRound.classicTask.correctReasonId}"]`
        )!;
        fireEvent.click(okReason);
        fireEvent.click(screen.getByTestId('md-4b-l03-s5-submit'));
      } else {
        const okPick = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l03-s5-ded-pick-"][data-card-id="${expectedRound.classicTask.correctCardId}"]`
        )!;
        fireEvent.click(okPick);
        fireEvent.click(screen.getByTestId('md-4b-l03-s5-submit'));
      }
      fireEvent.click(screen.getByTestId('md-4b-l03-s5-next'));

      const okDec = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l03-s5-dec-"][data-option-id="${expectedRound.decisionTask.correctOptionId}"]`
      )!;
      fireEvent.click(okDec);
      fireEvent.click(screen.getByTestId('md-4b-l03-s5-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l03-s5-next'));

      const store = loadProgressStore(window.localStorage, 'g4s2');
      expect(store.units[MANDARIN_4B_L03_ID].stages['stage-5'].badgeUnlocked).toBe(true);
      expect(container.querySelectorAll('button button')).toHaveLength(0);
      expect(container.textContent).not.toMatch(FORBIDDEN_CROSS_RE);
      unmount();
      return true;
    };

    let solvedDomino = false;
    let solvedCourt = false;
    for (let s = 1; s < 50 && (!solvedDomino || !solvedCourt); s += 1) {
      if (!solvedDomino) solvedDomino = solveOneRound(s * 71, 'causal_domino');
      if (!solvedCourt) solvedCourt = solveOneRound(s * 97 + 5, 'contradiction_court');
    }
    expect(solvedDomino).toBe(true);
    expect(solvedCourt).toBe(true);
  });
});
