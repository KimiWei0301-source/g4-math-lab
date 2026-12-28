import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../storage/ProgressContext';
import { loadProgressStore } from '../../storage/progressStorage';
import { resetRecentDecks } from '../../utils/antiRepeatDeck';
import { RiceDucksEmblemGraphic } from './components/Mandarin4bL01Badges';
import {
  MANDARIN_4B_L01_MISCONCEPTION_TAGS,
  mandarin4bL01Manifest,
} from './index';
import {
  generateMandarin4bL01Stage1Round,
  generateMandarin4bL01Stage2Round,
  generateMandarin4bL01Stage3Round,
  generateMandarin4bL01Stage4Round,
  generateMandarin4bL01Stage5Round,
  type L01DuckDutyId,
} from './mandarin4bL01Engine';
import { Mandarin4bL01Hub } from './Mandarin4bL01Hub';
import { MANDARIN_4B_L01_STAGE_COMPONENTS } from './stages';
import { Stage1WordDetective } from './stages/Stage1WordDetective';
import { Stage2PunAndVocab } from './stages/Stage2PunAndVocab';
import { Stage3ConcretePoem } from './stages/Stage3ConcretePoem';
import { Stage4NaturalFarmingBoard } from './stages/Stage4NaturalFarmingBoard';
import { Stage5PaddyLogicLab } from './stages/Stage5PaddyLogicLab';

const FORBIDDEN_RED_CROSS = /[\u274c\u2716\u2717]/;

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

function playStage5NewThinkingStep(options: {
  submitBtnId: string;
  nextBtnId: string;
}): 'contradiction_court' | 'causal_domino' {
  const { submitBtnId, nextBtnId } = options;

  const cdBoard = screen.queryByTestId('cd-board');
  if (cdBoard) {
    const correctOrder = JSON.parse(cdBoard.getAttribute('data-correct-order')!) as [
      string,
      string,
      string,
      string,
    ];
    for (let i = 0; i < 4; i += 1) {
      expect(screen.getByTestId(`cd-slot-${i}`)).toHaveAttribute('data-flagged', 'false');
      expect(screen.getByTestId(`cd-slot-${i}`)).toHaveAttribute('data-solved', 'false');
    }

    // 未排滿先送出觸發溫和提示
    fireEvent.click(document.getElementById(submitBtnId)!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('還沒放進軌道');

    const findCardByStepId = (stepId: string) => {
      for (const code of ['A', 'B', 'C', 'D'] as const) {
        const btn = screen.getByTestId(`cd-card-${code}`);
        if (btn.getAttribute('data-step-id') === stepId) return btn;
      }
      throw new Error(`找不到步驟卡 ${stepId}`);
    };

    // 故意放反前兩張驗證首錯記誤且亮起琥珀框
    fireEvent.click(findCardByStepId(correctOrder[1]));
    fireEvent.click(findCardByStepId(correctOrder[0]));
    fireEvent.click(findCardByStepId(correctOrder[2]));
    fireEvent.click(findCardByStepId(correctOrder[3]));
    fireEvent.click(document.getElementById(submitBtnId)!);
    expect(screen.getByTestId('cd-slot-0')).toHaveAttribute('data-flagged', 'true');
    expect(document.getElementById(nextBtnId)).not.toBeInTheDocument();

    // 點擊重設後依正解排序通關
    fireEvent.click(screen.getByTestId('md-4b-l01-s5-reset'));
    for (const stepId of correctOrder) {
      fireEvent.click(findCardByStepId(stepId));
    }
    fireEvent.click(document.getElementById(submitBtnId)!);
    expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('骨牌全數漂亮推倒');
    fireEvent.click(document.getElementById(nextBtnId)!);
    return 'causal_domino';
  }

  const ccBoard = screen.getByTestId('cc-board');
  const [cA, cB] = JSON.parse(ccBoard.getAttribute('data-conflict-pair')!) as [string, string];

  // 未選滿 2 張先送出觸發溫和提醒
  fireEvent.click(document.getElementById(submitBtnId)!);
  expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('2 張');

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
  fireEvent.click(document.getElementById(submitBtnId)!);
  expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('矛盾法庭破案成功');
  fireEvent.click(document.getElementById(nextBtnId)!);
  return 'contradiction_court';
}

describe('翰林四下國語 L1《稻間鴨》大廳、全 5 關互動流程與統一答錯回饋驗證', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks(undefined, 'g4s2');
  });

  it('Mandarin4bL01Hub、Emblem 與 STAGE_COMPONENTS 匯出契約與無障礙檢查', () => {
    expect(Object.keys(MANDARIN_4B_L01_STAGE_COMPONENTS)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);

    const onSelectStage = vi.fn();
    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <RiceDucksEmblemGraphic />
        <Mandarin4bL01Hub unit={mandarin4bL01Manifest} onSelectStage={onSelectStage} />
      </ProgressProvider>
    );

    expect(screen.getByTestId('md-4b-l01-hub-root')).toBeInTheDocument();
    expect(screen.getByTestId('md-4b-l01-hub-hero-art')).toHaveAttribute(
      'data-storybook-asset',
      'l01RiceDucks'
    );

    for (let s = 1; s <= 5; s += 1) {
      const btn = screen.getByTestId(`md-4b-l01-enter-stage-${s}`);
      expect(btn).toBeInTheDocument();
      fireEvent.click(btn);
      expect(onSelectStage).toHaveBeenCalledWith(`stage-${s}`);
    }

    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
    expect(container.textContent).not.toMatch(FORBIDDEN_RED_CROSS);
  });

  it('第 1 關（「甲／申」辨字＆多音字稻田站）：首錯不洩答保留選擇、記錄合法迷思標籤並解鎖徽章', () => {
    const seed = 410101;
    const expectedTasks = generateMandarin4bL01Stage1Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage1WordDetective
          unit={mandarin4bL01Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l01-s1-root')).toBeInTheDocument();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        fireEvent.click(screen.getByTestId('md-4b-l01-s1-submit'));
        expect(screen.getByTestId('engineer-feedback-bar').textContent).toContain('請先點選');

        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l01-s1-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l01-s1-submit'));
        expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(
          FORBIDDEN_RED_CROSS
        );
        expect(screen.queryByTestId('md-4b-l01-s1-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l01-s1-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l01-s1-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l01-s1-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    const stageRec = store.units['mandarin-4b-l01'].stages['stage-1'];
    expect(stageRec.status).toBe('completed');
    expect(stageRec.badgeUnlocked).toBe(true);
    expect(stageRec.totalMistakes).toBeGreaterThanOrEqual(1);
    for (const reasonKey of Object.keys(stageRec.mistakeReasons)) {
      expect(MANDARIN_4B_L01_MISCONCEPTION_TAGS[reasonKey]).toBeDefined();
    }
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  });

  it('第 2 關（語詞與「甲甲甲」雙關解碼）：驗證首錯不洩答與全 4 題通關', () => {
    const seed = 410202;
    const expectedTasks = generateMandarin4bL01Stage2Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage2PunAndVocab
          unit={mandarin4bL01Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l01-s2-root')).toBeInTheDocument();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l01-s2-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l01-s2-submit'));
        expect(screen.queryByTestId('md-4b-l01-s2-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l01-s2-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l01-s2-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l01-s2-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    expect(store.units['mandarin-4b-l01'].stages['stage-2'].badgeUnlocked).toBe(true);
    expect(container.querySelectorAll('button button')).toHaveLength(0);
  });

  it('第 3 關（互動 5×5 圖像詩動畫台）：驗證四階段互動切換、首錯不洩答與全 3 題通關', () => {
    const seed = 410303;
    const expectedTasks = generateMandarin4bL01Stage3Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage3ConcretePoem
          unit={mandarin4bL01Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l01-s3-poem-svg')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('md-4b-l01-s3-stage-3'));
    expect(screen.getByTestId('md-4b-l01-s3-root')).toHaveAttribute('data-view-stage', '3');
    fireEvent.click(screen.getByTestId('md-4b-l01-s3-step-anim'));
    expect(screen.getByTestId('md-4b-l01-s3-root')).toHaveAttribute('data-view-stage', '0');

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l01-s3-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l01-s3-submit'));
        expect(screen.queryByTestId('md-4b-l01-s3-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l01-s3-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l01-s3-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l01-s3-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    expect(store.units['mandarin-4b-l01'].stages['stage-3'].badgeUnlocked).toBe(true);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  });

  it('第 4 關（稻間鴨自然農法分工板）：驗證四大分工配對、農法辨析與首錯回饋通關', () => {
    const seed = 410404;
    const expectedTasks = generateMandarin4bL01Stage4Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage4NaturalFarmingBoard
          unit={mandarin4bL01Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l01-s4-duty-board')).toBeInTheDocument();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (task.kind === 'duty_match') {
        if (i === 0) {
          const wrongDuty = (
            ['pest_control', 'weeding', 'root_treading', 'natural_fertilizer'] as L01DuckDutyId[]
          ).find((d) => d !== task.correctDutyId)!;
          fireEvent.click(screen.getByTestId(`md-4b-l01-s4-duty-${wrongDuty}`));
          fireEvent.click(screen.getByTestId('md-4b-l01-s4-submit'));
          expect(screen.queryByTestId('md-4b-l01-s4-next')).not.toBeInTheDocument();
        }
        fireEvent.click(screen.getByTestId(`md-4b-l01-s4-duty-${task.correctDutyId}`));
        fireEvent.click(screen.getByTestId('md-4b-l01-s4-submit'));
      } else {
        const rightBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l01-s4-opt-"][data-option-id="${task.correctOptionId}"]`
        )!;
        fireEvent.click(rightBtn);
        fireEvent.click(screen.getByTestId('md-4b-l01-s4-submit'));
      }
      fireEvent.click(screen.getByTestId('md-4b-l01-s4-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    expect(store.units['mandarin-4b-l01'].stages['stage-4'].badgeUnlocked).toBe(true);
    expect(container.querySelectorAll('button button')).toHaveLength(0);
  });

  it('第 5 關（稻田生態邏輯挑戰室）：完整驗證因果骨牌與矛盾法庭雙路徑＋抓錯／推理＋生態農法思辨通關', () => {
    const solveOneFullRound = (
      seed: number,
      expectedKind: 'causal_domino' | 'contradiction_court'
    ) => {
      window.localStorage.clear();
      resetRecentDecks(undefined, 'g4s2');
      const expectedRound = generateMandarin4bL01Stage5Round(makeSeededRng(seed));
      if (expectedRound.newKind !== expectedKind) return false;
      resetRecentDecks(undefined, 'g4s2');

      const { container, unmount } = render(
        <ProgressProvider semesterId="g4s2">
          <Stage5PaddyLogicLab
            unit={mandarin4bL01Manifest}
            onBackToHub={vi.fn()}
            onNextStage={vi.fn()}
            rng={makeSeededRng(seed)}
          />
        </ProgressProvider>
      );

      startMissionIfOpen();
      const root = screen.getByTestId('md-4b-l01-s5-root');
      expect(root.getAttribute('data-new-kind')).toBe(expectedKind);

      const played = playStage5NewThinkingStep({
        submitBtnId: 'btn-md-4b-l01-s5-submit',
        nextBtnId: 'btn-md-4b-l01-s5-next',
      });
      expect(played).toBe(expectedKind);

      if (expectedRound.classicTask.kind === 'paddy_myth') {
        fireEvent.click(screen.getByTestId('md-4b-l01-s5-verdict-wrong'));
        const okReason = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l01-s5-myth-reason-"][data-reason-id="${expectedRound.classicTask.correctReasonId}"]`
        )!;
        fireEvent.click(okReason);
        fireEvent.click(screen.getByTestId('md-4b-l01-s5-submit'));
      } else {
        const okPick = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l01-s5-ded-pick-"][data-card-id="${expectedRound.classicTask.correctCardId}"]`
        )!;
        fireEvent.click(okPick);
        fireEvent.click(screen.getByTestId('md-4b-l01-s5-submit'));
      }
      fireEvent.click(screen.getByTestId('md-4b-l01-s5-next'));

      const okDec = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l01-s5-dec-"][data-option-id="${expectedRound.decisionTask.correctOptionId}"]`
      )!;
      fireEvent.click(okDec);
      fireEvent.click(screen.getByTestId('md-4b-l01-s5-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l01-s5-next'));

      const store = loadProgressStore(window.localStorage, 'g4s2');
      const stageRec = store.units['mandarin-4b-l01'].stages['stage-5'];
      expect(stageRec.badgeUnlocked).toBe(true);
      for (const reasonKey of Object.keys(stageRec.mistakeReasons)) {
        expect(MANDARIN_4B_L01_MISCONCEPTION_TAGS[reasonKey]).toBeDefined();
      }
      expect(container.querySelectorAll('button button')).toHaveLength(0);
      expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
      expect(container.textContent).not.toMatch(FORBIDDEN_RED_CROSS);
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
