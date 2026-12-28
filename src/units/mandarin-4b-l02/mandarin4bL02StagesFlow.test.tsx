import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../storage/ProgressContext';
import { loadProgressStore } from '../../storage/progressStorage';
import { resetRecentDecks } from '../../utils/antiRepeatDeck';
import { GreenMagicSchoolEmblemGraphic } from './components/Mandarin4bL02Badges';
import {
  MANDARIN_4B_L02_MISCONCEPTION_TAGS,
  mandarin4bL02Manifest,
} from './index';
import { Mandarin4bL02Hub } from './Mandarin4bL02Hub';
import {
  generateMandarin4bL02Stage1Round,
  generateMandarin4bL02Stage2Round,
  generateMandarin4bL02Stage3Round,
  generateMandarin4bL02Stage4Round,
  generateMandarin4bL02Stage5Round,
} from './mandarin4bL02Engine';
import {
  MANDARIN_4B_L02_STAGE_COMPONENTS,
  Stage1WordArchitect,
  Stage2IdiomWorkshop,
  Stage3BreathingHouseLab,
  Stage4TourAndMethods,
  Stage5GreenLogicLab,
} from './stages';

const FORBIDDEN_CROSS_RE = /[\u274c\u2716\u2717]/;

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

function assertCleanDomAndTags(container: HTMLElement, stageId: string) {
  expect(container.querySelectorAll('button button')).toHaveLength(0);
  expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  expect(container.textContent ?? '').not.toMatch(FORBIDDEN_CROSS_RE);

  const store = loadProgressStore(window.localStorage, 'g4s2');
  const unitRec = store.units['mandarin-4b-l02'];
  const stageRec = unitRec?.stages[stageId];
  expect(stageRec).toBeDefined();
  for (const tag of Object.keys(stageRec?.mistakeReasons ?? {})) {
    expect(
      MANDARIN_4B_L02_MISCONCEPTION_TAGS[tag],
      `關卡 ${stageId} 寫入了未登記之迷思標籤：${tag}`
    ).toBeDefined();
  }
  for (const entry of unitRec?.recentMisconceptionTags ?? []) {
    expect(
      MANDARIN_4B_L02_MISCONCEPTION_TAGS[entry.tag],
      `單元紀錄寫入了未登記之迷思標籤：${entry.tag}`
    ).toBeDefined();
  }
}

function playStage5NewThinkingStep(options: {
  submitBtnId: string;
  nextBtnId: string;
}): 'causal_domino' | 'contradiction_court' {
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

    const findCardByStepId = (stepId: string) => {
      for (const code of ['A', 'B', 'C', 'D'] as const) {
        const btn = screen.getByTestId(`cd-card-${code}`);
        if (btn.getAttribute('data-step-id') === stepId) return btn;
      }
      throw new Error(`找不到骨牌步驟卡 ${stepId}`);
    };

    // 先故意排錯一次以觸發溫和提示與迷思標籤紀錄
    fireEvent.click(findCardByStepId(correctOrder[1]));
    fireEvent.click(findCardByStepId(correctOrder[0]));
    fireEvent.click(findCardByStepId(correctOrder[2]));
    fireEvent.click(findCardByStepId(correctOrder[3]));
    fireEvent.click(document.getElementById(submitBtnId)!);
    expect(screen.queryByTestId('md-4b-l02-s5-next')).not.toBeInTheDocument();

    // 重設後依正確順序排列過關
    fireEvent.click(screen.getByTestId('md-4b-l02-s5-reset'));
    for (const stepId of correctOrder) {
      fireEvent.click(findCardByStepId(stepId));
    }
    fireEvent.click(document.getElementById(submitBtnId)!);
    expect(cdBoard).toHaveAttribute('data-solved', 'true');
    fireEvent.click(document.getElementById(nextBtnId)!);
    return 'causal_domino';
  }

  const ccBoard = screen.getByTestId('cc-board');
  const [cA, cB] = JSON.parse(ccBoard.getAttribute('data-conflict-pair')!) as [string, string];

  // 先點選兩張正確線索搭配錯誤理由觸發一次首錯提示
  for (const code of ['A', 'B', 'C', 'D'] as const) {
    const btn = screen.getByTestId(`cc-clue-${code}`);
    const cid = btn.getAttribute('data-clue-id')!;
    if (cid === cA || cid === cB) {
      fireEvent.click(btn);
    }
  }
  for (let i = 0; i < 3; i += 1) {
    const rBtn = screen.getByTestId(`cc-reason-${i}`);
    if (rBtn.getAttribute('data-correct') !== 'true') {
      fireEvent.click(rBtn);
      break;
    }
  }
  fireEvent.click(document.getElementById(submitBtnId)!);
  expect(screen.queryByTestId('md-4b-l02-s5-next')).not.toBeInTheDocument();

  // 切換為正確理由破案
  for (let i = 0; i < 3; i += 1) {
    const rBtn = screen.getByTestId(`cc-reason-${i}`);
    if (rBtn.getAttribute('data-correct') === 'true') {
      fireEvent.click(rBtn);
      break;
    }
  }
  fireEvent.click(document.getElementById(submitBtnId)!);
  expect(screen.getByTestId('engineer-feedback-bar').textContent).toContain('矛盾法庭破案成功');
  fireEvent.click(document.getElementById(nextBtnId)!);
  return 'contradiction_court';
}

describe('翰林四下國語第 2 課《綠色魔法學校》大廳與全 5 關互動通關流程（g4s2）', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks(undefined, 'g4s2');
  });

  it('Mandarin4bL02Hub、主標章與 MANDARIN_4B_L02_STAGE_COMPONENTS 契約皆正常運作', () => {
    expect(Object.keys(MANDARIN_4B_L02_STAGE_COMPONENTS).sort()).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);

    const onSelectStage = vi.fn();
    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <div>
          <GreenMagicSchoolEmblemGraphic />
          <Mandarin4bL02Hub unit={mandarin4bL02Manifest} onSelectStage={onSelectStage} />
        </div>
      </ProgressProvider>
    );

    expect(screen.getByTestId('md-4b-l02-hub-root')).toBeInTheDocument();
    expect(screen.getByTestId('md-4b-l02-hub-hero-art')).toHaveAttribute(
      'data-storybook-asset',
      'l02GreenMagicSchool'
    );

    for (let i = 1; i <= 5; i += 1) {
      const btn = screen.getByTestId(`md-4b-l02-enter-stage-${i}`);
      expect(btn).toBeInTheDocument();
      expect(screen.getByTestId(`md-4b-l02-badge-slot-stage-${i}`)).toHaveAttribute(
        'data-unlocked',
        'false'
      );
    }

    fireEvent.click(screen.getByTestId('md-4b-l02-enter-stage-3'));
    expect(onSelectStage).toHaveBeenCalledWith('stage-3');
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
    expect(container.textContent ?? '').not.toMatch(FORBIDDEN_CROSS_RE);
  });

  it('第 1 關（形近字＆多音字建築師站）：首錯不洩答、作答前無歸類表、全 4 題通關解鎖徽章', () => {
    const seed = 420101;
    const expectedTasks = generateMandarin4bL02Stage1Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage1WordArchitect
          unit={mandarin4bL02Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l02-s1-root')).toBeInTheDocument();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        fireEvent.click(screen.getByTestId('md-4b-l02-s1-submit'));
        expect(screen.getByTestId('engineer-feedback-bar').textContent).toContain('請先點選');

        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l02-s1-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l02-s1-submit'));
        expect(screen.queryByTestId('md-4b-l02-s1-next')).not.toBeInTheDocument();
        expect(wrongBtn.textContent).toContain('再看線索');
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l02-s1-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l02-s1-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l02-s1-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    expect(store.units['mandarin-4b-l02'].stages['stage-1'].status).toBe('completed');
    expect(store.units['mandarin-4b-l02'].stages['stage-1'].badgeUnlocked).toBe(true);
    expect(store.units['mandarin-4b-l02'].stages['stage-1'].totalMistakes).toBeGreaterThanOrEqual(
      1
    );
    assertCleanDomAndTags(container, 'stage-1');
  });

  it('第 2 關（綠建築語詞＆成語活用台）：驗證情境選詞、誤用抓錯、首錯不洩答與全 4 題通關', () => {
    const seed = 420202;
    const expectedTasks = generateMandarin4bL02Stage2Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage2IdiomWorkshop
          unit={mandarin4bL02Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l02-s2-root')).toBeInTheDocument();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l02-s2-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l02-s2-submit'));
        expect(screen.queryByTestId('md-4b-l02-s2-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l02-s2-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l02-s2-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l02-s2-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    expect(store.units['mandarin-4b-l02'].stages['stage-2'].badgeUnlocked).toBe(true);
    assertCleanDomAndTags(container, 'stage-2');
  });

  it('第 3 關（會呼吸的房子 SVG 剖面實驗室）：驗證互動 SVG 切換、useId defs、首錯不洩答與全 3 題通關', () => {
    const seed = 420303;
    const expectedTasks = generateMandarin4bL02Stage3Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage3BreathingHouseLab
          unit={mandarin4bL02Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    const svg = screen.getByTestId('md-4b-l02-s3-cross-section-svg');
    expect(svg).toBeInTheDocument();

    // 檢查所有 <defs> 內節點皆使用動態 useId()
    const defIds = Array.from(svg.querySelectorAll('defs [id]')).map((el) =>
      el.getAttribute('id')
    );
    expect(defIds.length).toBeGreaterThanOrEqual(4);
    expect(new Set(defIds).size).toBe(defIds.length);

    // 切換自然通風對流 <-> 太陽能與控制臺（含夏冬角度）
    fireEvent.click(screen.getByTestId('md-4b-l02-s3-mode-solar'));
    expect(screen.getByTestId('md-4b-l02-s3-root')).toHaveAttribute('data-lab-mode', 'solar');
    fireEvent.click(screen.getByTestId('md-4b-l02-s3-season-winter'));
    expect(screen.getByTestId('md-4b-l02-s3-root')).toHaveAttribute('data-season-angle', 'winter');
    fireEvent.click(screen.getByTestId('md-4b-l02-s3-mode-vent'));
    expect(screen.getByTestId('md-4b-l02-s3-root')).toHaveAttribute('data-lab-mode', 'ventilation');

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l02-s3-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l02-s3-submit'));
        expect(screen.queryByTestId('md-4b-l02-s3-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l02-s3-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l02-s3-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l02-s3-next'));
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    expect(store.units['mandarin-4b-l02'].stages['stage-3'].badgeUnlocked).toBe(true);
    assertCleanDomAndTags(container, 'stage-3');
  });

  it('第 4 關（遊記順序與說明手法偵探）：驗證移步換景 4 步排序送出前零對錯標記、單格退回與說明手法全 3 題通關', () => {
    const seed = 420404;
    const expectedTasks = generateMandarin4bL02Stage4Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage4TourAndMethods
          unit={mandarin4bL02Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l02-s4-root')).toHaveAttribute(
      'data-task-kind',
      'tour_sequence'
    );

    const seqTask = expectedTasks[0];
    if (seqTask.kind === 'tour_sequence') {
      const findStepCard = (stepId: string) => {
        for (const code of ['A', 'B', 'C', 'D'] as const) {
          const btn = screen.getByTestId(`md-4b-l02-s4-card-${code}`);
          if (btn.getAttribute('data-step-id') === stepId) return btn;
        }
        throw new Error(`找不到路線卡 ${stepId}`);
      };

      // 先排一個錯誤順序，確認送出前零對錯標記
      fireEvent.click(findStepCard(seqTask.correctOrder[0]));
      fireEvent.click(findStepCard(seqTask.correctOrder[2]));
      fireEvent.click(findStepCard(seqTask.correctOrder[1]));
      fireEvent.click(findStepCard(seqTask.correctOrder[3]));

      for (let slot = 0; slot < 4; slot += 1) {
        expect(screen.getByTestId(`md-4b-l02-s4-slot-${slot}`)).toHaveAttribute(
          'data-flagged',
          'false'
        );
        expect(screen.getByTestId(`md-4b-l02-s4-slot-${slot}`)).toHaveAttribute(
          'data-solved',
          'false'
        );
      }

      // 送出後應僅標記第 2 站（索引 1）並保留其餘格位
      fireEvent.click(screen.getByTestId('md-4b-l02-s4-submit'));
      expect(screen.getByTestId('md-4b-l02-s4-slot-1')).toHaveAttribute('data-flagged', 'true');
      expect(screen.queryByTestId('md-4b-l02-s4-next')).not.toBeInTheDocument();

      // 單格退回第 2、3 站不左移第 4 站，再重新填入正確順序
      fireEvent.click(screen.getByTestId('md-4b-l02-s4-slot-1'));
      expect(screen.getByTestId('md-4b-l02-s4-slot-1')).toHaveAttribute('data-filled', 'false');
      expect(screen.getByTestId('md-4b-l02-s4-slot-3')).toHaveAttribute(
        'data-step-id',
        seqTask.correctOrder[3]
      );
      fireEvent.click(screen.getByTestId('md-4b-l02-s4-slot-2'));
      fireEvent.click(findStepCard(seqTask.correctOrder[1]));
      fireEvent.click(findStepCard(seqTask.correctOrder[2]));

      fireEvent.click(screen.getByTestId('md-4b-l02-s4-submit'));
      expect(screen.getByTestId('md-4b-l02-s4-seq-board')).toHaveAttribute('data-solved', 'true');
      fireEvent.click(screen.getByTestId('md-4b-l02-s4-next'));
    }

    for (let i = 1; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (task.kind === 'explanation_method') {
        if (i === 1) {
          const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
          const wrongBtn = container.querySelector<HTMLElement>(
            `[data-testid^="md-4b-l02-s4-opt-"][data-option-id="${wrongOpt.id}"]`
          )!;
          fireEvent.click(wrongBtn);
          fireEvent.click(screen.getByTestId('md-4b-l02-s4-submit'));
          expect(screen.queryByTestId('md-4b-l02-s4-next')).not.toBeInTheDocument();
        }
        const rightBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l02-s4-opt-"][data-option-id="${task.correctOptionId}"]`
        )!;
        fireEvent.click(rightBtn);
        fireEvent.click(screen.getByTestId('md-4b-l02-s4-submit'));
        fireEvent.click(screen.getByTestId('md-4b-l02-s4-next'));
      }
    }

    const store = loadProgressStore(window.localStorage, 'g4s2');
    expect(store.units['mandarin-4b-l02'].stages['stage-4'].badgeUnlocked).toBe(true);
    assertCleanDomAndTags(container, 'stage-4');
  });

  it('第 5 關（節能減碳邏輯挑戰室）：完整驗證骨牌與矛盾法庭雙路徑＋迷思／推理＋居家節能思辨通關', () => {
    const solveOneFullRound = (
      seed: number,
      expectedKind: 'causal_domino' | 'contradiction_court'
    ) => {
      window.localStorage.clear();
      resetRecentDecks(undefined, 'g4s2');
      const expectedRound = generateMandarin4bL02Stage5Round(makeSeededRng(seed));
      if (expectedRound.newKind !== expectedKind) return false;
      resetRecentDecks(undefined, 'g4s2');

      const { container, unmount } = render(
        <ProgressProvider semesterId="g4s2">
          <Stage5GreenLogicLab
            unit={mandarin4bL02Manifest}
            onBackToHub={vi.fn()}
            onNextStage={vi.fn()}
            rng={makeSeededRng(seed)}
          />
        </ProgressProvider>
      );

      startMissionIfOpen();
      const root = screen.getByTestId('md-4b-l02-s5-root');
      expect(root.getAttribute('data-new-kind')).toBe(expectedKind);

      const played = playStage5NewThinkingStep({
        submitBtnId: 'btn-md-4b-l02-s5-submit',
        nextBtnId: 'btn-md-4b-l02-s5-next',
      });
      expect(played).toBe(expectedKind);

      if (expectedRound.classicTask.kind === 'green_myth') {
        fireEvent.click(screen.getByTestId('md-4b-l02-s5-verdict-wrong'));
        const okReason = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l02-s5-myth-reason-"][data-reason-id="${expectedRound.classicTask.correctReasonId}"]`
        )!;
        fireEvent.click(okReason);
        fireEvent.click(screen.getByTestId('md-4b-l02-s5-submit'));
      } else {
        const dedTask = expectedRound.classicTask;
        // 先排除一張干擾卡再鎖定正解卡
        const wrongCardIdx = dedTask.cards.findIndex((c) => c.id !== dedTask.correctCardId);
        if (wrongCardIdx >= 0) {
          fireEvent.click(screen.getByTestId(`md-4b-l02-s5-ded-elim-${wrongCardIdx}`));
        }
        const okPick = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l02-s5-ded-pick-"][data-card-id="${dedTask.correctCardId}"]`
        )!;
        fireEvent.click(okPick);
        fireEvent.click(screen.getByTestId('md-4b-l02-s5-submit'));
      }
      fireEvent.click(screen.getByTestId('md-4b-l02-s5-next'));

      // Step 2: 觸發一次首錯再選正解通關
      const wrongDec = expectedRound.decisionTask.options.find(
        (o) => o.id !== expectedRound.decisionTask.correctOptionId
      )!;
      const wrongDecBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l02-s5-dec-"][data-option-id="${wrongDec.id}"]`
      )!;
      fireEvent.click(wrongDecBtn);
      fireEvent.click(screen.getByTestId('md-4b-l02-s5-submit'));
      expect(screen.queryByTestId('md-4b-l02-s5-next')).not.toBeInTheDocument();

      const okDec = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l02-s5-dec-"][data-option-id="${expectedRound.decisionTask.correctOptionId}"]`
      )!;
      fireEvent.click(okDec);
      fireEvent.click(screen.getByTestId('md-4b-l02-s5-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l02-s5-next'));

      const store = loadProgressStore(window.localStorage, 'g4s2');
      expect(store.units['mandarin-4b-l02'].stages['stage-5'].badgeUnlocked).toBe(true);
      assertCleanDomAndTags(container, 'stage-5');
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
