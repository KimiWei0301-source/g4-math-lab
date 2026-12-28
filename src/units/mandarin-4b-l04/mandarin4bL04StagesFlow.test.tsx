import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../storage/ProgressContext';
import { loadProgressStore } from '../../storage/progressStorage';
import { resetRecentDecks } from '../../utils/antiRepeatDeck';
import {
  MANDARIN_4B_L04_ID,
  MANDARIN_4B_L04_MISCONCEPTION_TAGS,
  mandarin4bL04Manifest,
} from './index';
import {
  generateMandarin4bL04Stage1Round,
  generateMandarin4bL04Stage2Round,
  generateMandarin4bL04Stage3Round,
  generateMandarin4bL04Stage4Round,
  generateMandarin4bL04Stage5Round,
} from './mandarin4bL04Engine';
import { Mandarin4bL04Hub } from './Mandarin4bL04Hub';
import { Stage1HarborWordDetective } from './stages/Stage1HarborWordDetective';
import { Stage2TaoCultureVocab } from './stages/Stage2TaoCultureVocab';
import { Stage3RhetoricRhythmStage } from './stages/Stage3RhetoricRhythmStage';
import { Stage4FlyingFishSeasonMap } from './stages/Stage4FlyingFishSeasonMap';
import { Stage5OceanSustainLogicLab } from './stages/Stage5OceanSustainLogicLab';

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

function playL04Stage5NewThinkingStep(): 'causal_domino' | 'contradiction_court' {
  const cdBoard = screen.queryByTestId('cd-board');
  if (cdBoard) {
    const correctOrder = JSON.parse(cdBoard.getAttribute('data-correct-order')!) as string[];
    fireEvent.click(screen.getByTestId('md-4b-l04-s5-submit'));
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
    fireEvent.click(screen.getByTestId('md-4b-l04-s5-submit'));
    expect(screen.getByTestId('engineer-feedback-bar').textContent).toContain('骨牌全數漂亮推倒');
    fireEvent.click(screen.getByTestId('md-4b-l04-s5-next'));
    return 'causal_domino';
  }

  const ccBoard = screen.getByTestId('cc-board');
  const [cA, cB] = JSON.parse(ccBoard.getAttribute('data-conflict-pair')!) as [string, string];
  fireEvent.click(screen.getByTestId('md-4b-l04-s5-submit'));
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
  fireEvent.click(screen.getByTestId('md-4b-l04-s5-submit'));
  expect(screen.getByTestId('engineer-feedback-bar').textContent).toContain('矛盾法庭破案成功');
  fireEvent.click(screen.getByTestId('md-4b-l04-s5-next'));
  return 'contradiction_court';
}

describe('翰林四下國語 L4《阿里棒棒》大廳與全 5 關互動流程測試', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    resetRecentDecks(undefined, 'g4s2');
  });

  it('大廳 Hub 渲染繪本框、5 關按鈕與 5 枚徽章槽，且無巢狀按鈕與無 SVG title', () => {
    const onSelectStage = vi.fn();
    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Mandarin4bL04Hub unit={mandarin4bL04Manifest} onSelectStage={onSelectStage} />
      </ProgressProvider>
    );

    expect(screen.getByTestId('md-4b-l04-hub-root')).toBeInTheDocument();
    expect(screen.getByTestId('md-4b-l04-hub-hero-art')).toBeInTheDocument();
    for (let i = 1; i <= 5; i += 1) {
      const btn = screen.getByTestId(`md-4b-l04-enter-stage-${i}`);
      expect(btn).toBeInTheDocument();
      fireEvent.click(btn);
      expect(onSelectStage).toHaveBeenCalledWith(`stage-${i}`);
    }
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
    expect(container.textContent).not.toMatch(FORBIDDEN_CROSS_RE);
  });

  it('第 1 關（部件＆量詞辨字港灣站）：首錯不洩答保留選擇、記錄合法迷思標籤並通關解鎖徽章', () => {
    const seed = 404101;
    const expectedTasks = generateMandarin4bL04Stage1Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage1HarborWordDetective
          unit={mandarin4bL04Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l04-s1-root')).toBeInTheDocument();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l04-s1-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l04-s1-submit'));
        expect(screen.queryByTestId('md-4b-l04-s1-next')).not.toBeInTheDocument();
        expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(
          FORBIDDEN_CROSS_RE
        );
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l04-s1-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l04-s1-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l04-s1-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    const rec = store.units[MANDARIN_4B_L04_ID].stages['stage-1'];
    expect(rec.status).toBe('completed');
    expect(rec.badgeUnlocked).toBe(true);
    expect(rec.totalMistakes).toBe(1);
    expect(Object.keys(rec.mistakeReasons).length).toBeGreaterThanOrEqual(1);
    for (const tag of Object.keys(rec.mistakeReasons)) {
      expect(MANDARIN_4B_L04_MISCONCEPTION_TAGS[tag]).toBeDefined();
    }
    expect(container.querySelectorAll('button button')).toHaveLength(0);
  });

  it('第 2 關（達悟文化語詞＆成語站）：首錯不洩答並完整通過 4 題解鎖徽章', () => {
    const seed = 404202;
    const expectedTasks = generateMandarin4bL04Stage2Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage2TaoCultureVocab
          unit={mandarin4bL04Manifest}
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
          `[data-testid^="md-4b-l04-s2-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l04-s2-submit'));
        expect(screen.queryByTestId('md-4b-l04-s2-next')).not.toBeInTheDocument();
      }
      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l04-s2-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l04-s2-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l04-s2-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    expect(store.units[MANDARIN_4B_L04_ID].stages['stage-2'].badgeUnlocked).toBe(true);
  });

  it('第 3 關（呼告＆頂真修辭節奏台）：驗證修辭辨識與互動頂真接龍（含首錯退回與銜接點亮）', () => {
    const seed = 404303;
    const expectedTasks = generateMandarin4bL04Stage3Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage3RhetoricRhythmStage
          unit={mandarin4bL04Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (task.kind === 'rhetoric_identify') {
        if (i === 0) {
          const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
          const wrongBtn = container.querySelector<HTMLElement>(
            `[data-testid^="md-4b-l04-s3-opt-"][data-option-id="${wrongOpt.id}"]`
          )!;
          fireEvent.click(wrongBtn);
          fireEvent.click(screen.getByTestId('md-4b-l04-s3-submit'));
          expect(screen.queryByTestId('md-4b-l04-s3-next')).not.toBeInTheDocument();
        }
        const rightBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l04-s3-opt-"][data-option-id="${task.correctOptionId}"]`
        )!;
        fireEvent.click(rightBtn);
        fireEvent.click(screen.getByTestId('md-4b-l04-s3-submit'));
      } else {
        // 互動頂真接龍：先放錯首詞觸發溫和提示，再點槽位退回重接正確頂真句
        expect(screen.queryByTestId('md-4b-l04-s3-bridge-highlight')).not.toBeInTheDocument();
        const wrongTile = task.tiles.find(
          (t) => t.id !== task.correctPair[0] && t.id !== task.correctPair[1]
        )!;
        const tileBtn = (tileId: string) =>
          container.querySelector<HTMLElement>(
            `[data-testid^="md-4b-l04-s3-tile-"][data-tile-id="${tileId}"]`
          )!;

        fireEvent.click(tileBtn(wrongTile.id));
        fireEvent.click(tileBtn(task.correctPair[1]));
        fireEvent.click(screen.getByTestId('md-4b-l04-s3-submit'));
        expect(screen.queryByTestId('md-4b-l04-s3-next')).not.toBeInTheDocument();

        fireEvent.click(screen.getByTestId('md-4b-l04-s3-slot-0'));
        fireEvent.click(tileBtn(task.correctPair[0]));
        fireEvent.click(screen.getByTestId('md-4b-l04-s3-submit'));
        expect(screen.getByTestId('md-4b-l04-s3-bridge-highlight')).toBeInTheDocument();
      }
      fireEvent.click(screen.getByTestId('md-4b-l04-s3-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    expect(store.units[MANDARIN_4B_L04_ID].stages['stage-3'].badgeUnlocked).toBe(true);
    expect(container.querySelectorAll('button button')).toHaveLength(0);
  });

  it('第 4 關（三月招魚祭 ➔ 八月共享永續圖）：驗證互動 SVG 雙時節切換、首錯不洩答與通關', () => {
    const seed = 404404;
    const expectedTasks = generateMandarin4bL04Stage4Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage4FlyingFishSeasonMap
          unit={mandarin4bL04Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l04-s4-svg')).toHaveAttribute('data-season-view', 'march');
    fireEvent.click(screen.getByTestId('md-4b-l04-s4-view-august'));
    expect(screen.getByTestId('md-4b-l04-s4-svg')).toHaveAttribute('data-season-view', 'august');
    fireEvent.click(screen.getByTestId('md-4b-l04-s4-view-march'));
    expect(screen.getByTestId('md-4b-l04-s4-svg')).toHaveAttribute('data-season-view', 'march');

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l04-s4-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l04-s4-submit'));
        expect(screen.queryByTestId('md-4b-l04-s4-next')).not.toBeInTheDocument();
      }
      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l04-s4-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l04-s4-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l04-s4-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    expect(store.units[MANDARIN_4B_L04_ID].stages['stage-4'].badgeUnlocked).toBe(true);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  });

  it('第 5 關（蘭嶼永續邏輯挑戰室）：雙路徑通關骨牌與矛盾法庭＋經典槽＋文化永續思辨', () => {
    const solveOneRound = (
      seed: number,
      expectedKind: 'causal_domino' | 'contradiction_court'
    ) => {
      window.localStorage.clear();
      window.sessionStorage.clear();
      resetRecentDecks(undefined, 'g4s2');
      const expectedRound = generateMandarin4bL04Stage5Round(makeSeededRng(seed));
      if (expectedRound.newKind !== expectedKind) return false;
      resetRecentDecks(undefined, 'g4s2');

      const { container, unmount } = render(
        <ProgressProvider semesterId="g4s2">
          <Stage5OceanSustainLogicLab
            unit={mandarin4bL04Manifest}
            onBackToHub={vi.fn()}
            onNextStage={vi.fn()}
            rng={makeSeededRng(seed)}
          />
        </ProgressProvider>
      );

      startMissionIfOpen();
      expect(screen.getByTestId('md-4b-l04-s5-root')).toHaveAttribute(
        'data-new-kind',
        expectedKind
      );

      const played = playL04Stage5NewThinkingStep();
      expect(played).toBe(expectedKind);

      if (expectedRound.classicTask.kind === 'culture_myth') {
        fireEvent.click(screen.getByTestId('md-4b-l04-s5-verdict-wrong'));
        const okReason = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l04-s5-myth-reason-"][data-reason-id="${expectedRound.classicTask.correctReasonId}"]`
        )!;
        fireEvent.click(okReason);
        fireEvent.click(screen.getByTestId('md-4b-l04-s5-submit'));
      } else {
        const okPick = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l04-s5-ded-pick-"][data-card-id="${expectedRound.classicTask.correctCardId}"]`
        )!;
        fireEvent.click(okPick);
        fireEvent.click(screen.getByTestId('md-4b-l04-s5-submit'));
      }
      fireEvent.click(screen.getByTestId('md-4b-l04-s5-next'));

      const okDec = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l04-s5-dec-"][data-option-id="${expectedRound.decisionTask.correctOptionId}"]`
      )!;
      fireEvent.click(okDec);
      fireEvent.click(screen.getByTestId('md-4b-l04-s5-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l04-s5-next'));

      const store = loadProgressStore(window.localStorage, 'g4s2');
      expect(store.units[MANDARIN_4B_L04_ID].stages['stage-5'].badgeUnlocked).toBe(true);
      expect(container.querySelectorAll('button button')).toHaveLength(0);
      expect(container.textContent).not.toMatch(FORBIDDEN_CROSS_RE);
      unmount();
      return true;
    };

    let solvedDomino = false;
    let solvedCourt = false;
    for (let s = 1; s < 50 && (!solvedDomino || !solvedCourt); s += 1) {
      if (!solvedDomino) solvedDomino = solveOneRound(s * 73, 'causal_domino');
      if (!solvedCourt) solvedCourt = solveOneRound(s * 89 + 3, 'contradiction_court');
    }
    expect(solvedDomino).toBe(true);
    expect(solvedCourt).toBe(true);
  });
});
