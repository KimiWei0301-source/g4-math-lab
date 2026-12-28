import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProgressProvider } from '../../storage/ProgressContext';
import { loadProgressStore } from '../../storage/progressStorage';
import { resetRecentDecks } from '../../utils/antiRepeatDeck';
import {
  GrandpaSecretEmblemGraphic,
  Mandarin4bL06Badges,
} from './components/Mandarin4bL06Badges';
import {
  MANDARIN_4B_L06_ID,
  MANDARIN_4B_L06_MISCONCEPTION_TAGS,
  MANDARIN_4B_L06_STAGES,
  mandarin4bL06Manifest,
} from './index';
import {
  generateMandarin4bL06Stage1Round,
  generateMandarin4bL06Stage2Round,
  generateMandarin4bL06Stage3Round,
  generateMandarin4bL06Stage4Round,
  generateMandarin4bL06Stage5Round,
} from './mandarin4bL06Engine';
import { Mandarin4bL06Hub } from './Mandarin4bL06Hub';
import {
  MANDARIN_4B_L06_STAGE_COMPONENTS,
  Stage1CharAndPolyphone,
  Stage2VocabAndReduplication,
  Stage3TungFlowerRhetoric,
  Stage4SecretAndLeicha,
  Stage5FamilyLogicLab,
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

const FORBIDDEN_RED_X = /[\u274c\u2716\u2717]/;
const FORBIDDEN_SLASH_DIGITS = /\d+\s*\u002f\s*\d+/;
const VALID_TAGS = new Set(Object.keys(MANDARIN_4B_L06_MISCONCEPTION_TAGS));

/** 在第 5 關互動流程中完整操作共用因果骨牌或矛盾法庭（並刻意觸發一次真實失誤驗證標籤落點） */
function playStage5ThinkingStep(options: {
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

    const findCardByStepId = (stepId: string) => {
      for (const code of ['A', 'B', 'C', 'D'] as const) {
        const btn = screen.getByTestId(`cd-card-${code}`);
        if (btn.getAttribute('data-step-id') === stepId) return btn;
      }
      throw new Error(`找不到步驟卡 ${stepId}`);
    };

    // 先故意倒序填入驗證首錯標記與記錯標籤
    const reversed = [...correctOrder].reverse();
    for (const stepId of reversed) {
      fireEvent.click(findCardByStepId(stepId));
    }
    fireEvent.click(document.getElementById(submitBtnId)!);
    expect(screen.queryByTestId('md-4b-l06-s5-next')).not.toBeInTheDocument();

    // 重設後依正確順序填入並過關
    fireEvent.click(screen.getByTestId('md-4b-l06-s5-reset'));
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

  // 先故意點兩張矛盾卡＋錯誤理由，驗證記錄 l06_s5_court_conflict 而不洩答
  for (const code of ['A', 'B', 'C', 'D'] as const) {
    const btn = screen.getByTestId(`cc-clue-${code}`);
    const cid = btn.getAttribute('data-clue-id')!;
    if (cid === cA || cid === cB) {
      fireEvent.click(btn);
    }
  }
  for (let i = 0; i < 3; i += 1) {
    const rBtn = screen.getByTestId(`cc-reason-${i}`);
    if (rBtn.getAttribute('data-correct') === 'false') {
      fireEvent.click(rBtn);
      break;
    }
  }
  fireEvent.click(document.getElementById(submitBtnId)!);
  expect(screen.queryByTestId('md-4b-l06-s5-next')).not.toBeInTheDocument();

  // 改選正確理由過關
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

describe('翰林四下國語第 6 課《阿公的祕密》Hub、徽章與全 5 關互動流程整合測試', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    resetRecentDecks(undefined, 'g4s2');
  });

  it('Hub、徽章櫃、主標章與關卡對照表：完整渲染、SVG defs ID 唯一性與無障礙零違規', () => {
    expect(Object.keys(MANDARIN_4B_L06_STAGE_COMPONENTS)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);

    const onSelectStage = vi.fn();
    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Mandarin4bL06Hub unit={mandarin4bL06Manifest} onSelectStage={onSelectStage} />
        <div data-testid="emblem-pair">
          <GrandpaSecretEmblemGraphic />
          <GrandpaSecretEmblemGraphic />
        </div>
        <Mandarin4bL06Badges
          stages={MANDARIN_4B_L06_STAGES}
          unlockedMap={{
            'stage-1': true,
            'stage-2': true,
            'stage-3': true,
            'stage-4': true,
            'stage-5': true,
          }}
        />
      </ProgressProvider>
    );

    expect(screen.getByTestId('md-4b-l06-hub-root')).toBeInTheDocument();
    const heroArt = screen.getByTestId('md-4b-l06-hub-hero-art');
    expect(heroArt).toHaveAttribute('data-storybook-asset', 'l06GrandpaSecret');

    for (let n = 1; n <= 5; n += 1) {
      const btn = screen.getByTestId(`md-4b-l06-enter-stage-${n}`);
      expect(btn).toBeInTheDocument();
      fireEvent.click(btn);
      expect(onSelectStage).toHaveBeenLastCalledWith(`stage-${n}`);
    }

    // 確認兩個主標章與 5 枚解鎖徽章的 SVG <defs> ID 全部互不衝突
    const defsIds = Array.from(container.querySelectorAll('svg defs [id]')).map((el) =>
      el.getAttribute('id')
    );
    expect(defsIds.length).toBeGreaterThanOrEqual(6);
    expect(new Set(defsIds).size).toBe(defsIds.length);

    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
    expect(container.textContent).not.toMatch(FORBIDDEN_RED_X);
    expect(container.textContent).not.toMatch(FORBIDDEN_SLASH_DIGITS);
  });

  it('第 1 關（形近字＆多音字山林站）：首錯不洩答保留選擇、完整通關並於 g4s2 寫入有效標籤與徽章', () => {
    const seed = 460101;
    const expectedTasks = generateMandarin4bL06Stage1Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage1CharAndPolyphone
          unit={mandarin4bL06Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l06-s1-root')).toBeInTheDocument();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        fireEvent.click(screen.getByTestId('md-4b-l06-s1-submit'));
        expect(screen.getByTestId('engineer-feedback-bar').textContent).toContain('請先點選');

        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l06-s1-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l06-s1-submit'));
        expect(screen.getByTestId('engineer-feedback-bar').textContent).not.toMatch(
          FORBIDDEN_RED_X
        );
        expect(screen.queryByTestId('md-4b-l06-s1-next')).not.toBeInTheDocument();
        expect(wrongBtn.textContent).toContain('再看線索');
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l06-s1-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l06-s1-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l06-s1-next'));
    }

    const g4s2Store = loadProgressStore(window.localStorage, 'g4s2');
    const rec = g4s2Store.units[MANDARIN_4B_L06_ID].stages['stage-1'];
    expect(rec.status).toBe('completed');
    expect(rec.badgeUnlocked).toBe(true);
    expect(rec.totalMistakes).toBe(1);
    for (const tag of Object.keys(rec.mistakeReasons)) {
      expect(VALID_TAGS.has(tag), `stage-1 記錄了未登記標籤 ${tag}`).toBe(true);
    }

    // 確保不污染 g4s1 進度
    const g4s1Store = loadProgressStore(window.localStorage, 'g4s1');
    expect(g4s1Store.units[MANDARIN_4B_L06_ID]).toBeUndefined();

    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  });

  it('第 2 關（賞花語詞＆疊詞品味台）：首錯不洩答、記錄有效迷思標籤並全 4 題通關', () => {
    const seed = 460202;
    const expectedTasks = generateMandarin4bL06Stage2Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage2VocabAndReduplication
          unit={mandarin4bL06Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    expect(screen.getByTestId('md-4b-l06-s2-root')).toBeInTheDocument();

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l06-s2-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l06-s2-submit'));
        expect(screen.queryByTestId('md-4b-l06-s2-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l06-s2-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l06-s2-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l06-s2-next'));
    }

    const rec = loadProgressStore(window.localStorage, 'g4s2').units[MANDARIN_4B_L06_ID].stages[
      'stage-2'
    ];
    expect(rec.badgeUnlocked).toBe(true);
    expect(rec.totalMistakes).toBe(1);
    for (const tag of Object.keys(rec.mistakeReasons)) {
      expect(VALID_TAGS.has(tag)).toBe(true);
    }
    expect(container.querySelectorAll('button button')).toHaveLength(0);
  });

  it('第 3 關（油桐花譬喻＆擬人魔法屋）：驗證互動桐花山徑 SVG、作答前零破梗與全 4 題通關', () => {
    const seed = 460303;
    const expectedTasks = generateMandarin4bL06Stage3Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage3TungFlowerRhetoric
          unit={mandarin4bL06Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    const trailSvg = screen.getByTestId('md-4b-l06-s3-trail-svg');
    expect(trailSvg).toBeInTheDocument();
    expect(trailSvg.querySelectorAll('defs [id]').length).toBeGreaterThanOrEqual(3);

    // 互動切換山徑晨光與微風花雨（確認作答前 SVG 區塊不洩漏「譬喻」或「擬人」分類）
    expect(screen.getByTestId('md-4b-l06-s3-root')).toHaveAttribute('data-scene-mode', 'morning');
    expect(trailSvg.textContent).not.toMatch(/譬喻|擬人/);
    fireEvent.click(screen.getByTestId('md-4b-l06-s3-mode-breeze'));
    expect(screen.getByTestId('md-4b-l06-s3-root')).toHaveAttribute('data-scene-mode', 'breeze');
    fireEvent.click(screen.getByTestId('md-4b-l06-s3-mode-morning'));
    expect(screen.getByTestId('md-4b-l06-s3-root')).toHaveAttribute('data-scene-mode', 'morning');

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l06-s3-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l06-s3-submit'));
        expect(screen.queryByTestId('md-4b-l06-s3-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l06-s3-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l06-s3-submit'));
      expect(screen.getByTestId('md-4b-l06-s3-root')).toHaveAttribute('data-scene-mode', 'breeze');
      fireEvent.click(screen.getByTestId('md-4b-l06-s3-next'));
    }

    const rec = loadProgressStore(window.localStorage, 'g4s2').units[MANDARIN_4B_L06_ID].stages[
      'stage-3'
    ];
    expect(rec.badgeUnlocked).toBe(true);
    for (const tag of Object.keys(rec.mistakeReasons)) {
      expect(VALID_TAGS.has(tag)).toBe(true);
    }
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  });

  it('第 4 關（阿公的祕密與客家擂茶解碼）：驗證互動擂茶陶缽 SVG、作答前零破梗與全 3 題通關', () => {
    const seed = 460404;
    const expectedTasks = generateMandarin4bL06Stage4Round(makeSeededRng(seed));
    resetRecentDecks(undefined, 'g4s2');

    const { container } = render(
      <ProgressProvider semesterId="g4s2">
        <Stage4SecretAndLeicha
          unit={mandarin4bL06Manifest}
          onBackToHub={vi.fn()}
          onNextStage={vi.fn()}
          rng={makeSeededRng(seed)}
        />
      </ProgressProvider>
    );

    startMissionIfOpen();
    const mortarSvg = screen.getByTestId('md-4b-l06-s4-mortar-svg');
    expect(mortarSvg).toBeInTheDocument();
    expect(mortarSvg.querySelectorAll('defs [id]').length).toBeGreaterThanOrEqual(4);

    // 互動切換陶缽刻紋、木棒研磨、熱水沖泡（作答前 SVG 內絕不偷寫三大原料名稱破梗）
    expect(screen.getByTestId('md-4b-l06-s4-root')).toHaveAttribute('data-mortar-view', 'grooves');
    fireEvent.click(screen.getByTestId('md-4b-l06-s4-view-grind'));
    expect(screen.getByTestId('md-4b-l06-s4-root')).toHaveAttribute('data-mortar-view', 'grind');
    fireEvent.click(screen.getByTestId('md-4b-l06-s4-view-brew'));
    expect(screen.getByTestId('md-4b-l06-s4-root')).toHaveAttribute('data-mortar-view', 'brew');
    expect(mortarSvg.textContent).not.toMatch(/茶葉|花生|芝麻/);

    for (let i = 0; i < expectedTasks.length; i += 1) {
      const task = expectedTasks[i];
      if (i === 0) {
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongBtn = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l06-s4-opt-"][data-option-id="${wrongOpt.id}"]`
        )!;
        fireEvent.click(wrongBtn);
        fireEvent.click(screen.getByTestId('md-4b-l06-s4-submit'));
        expect(screen.queryByTestId('md-4b-l06-s4-next')).not.toBeInTheDocument();
      }

      const rightBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l06-s4-opt-"][data-option-id="${task.correctOptionId}"]`
      )!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('md-4b-l06-s4-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l06-s4-next'));
    }

    const rec = loadProgressStore(window.localStorage, 'g4s2').units[MANDARIN_4B_L06_ID].stages[
      'stage-4'
    ];
    expect(rec.badgeUnlocked).toBe(true);
    for (const tag of Object.keys(rec.mistakeReasons)) {
      expect(VALID_TAGS.has(tag)).toBe(true);
    }
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
  });

  it('第 5 關（桐花親情邏輯挑戰室）：雙思維路徑（骨牌與矛盾法庭）＋經典槽＋親情分享完整通關與標籤驗證', () => {
    const solveOneFullRound = (
      seed: number,
      expectedKind: 'causal_domino' | 'contradiction_court'
    ) => {
      window.localStorage.clear();
      resetRecentDecks(undefined, 'g4s2');
      const expectedRound = generateMandarin4bL06Stage5Round(makeSeededRng(seed));
      if (expectedRound.newKind !== expectedKind) return false;
      resetRecentDecks(undefined, 'g4s2');

      const { container, unmount } = render(
        <ProgressProvider semesterId="g4s2">
          <Stage5FamilyLogicLab
            unit={mandarin4bL06Manifest}
            onBackToHub={vi.fn()}
            onNextStage={vi.fn()}
            rng={makeSeededRng(seed)}
          />
        </ProgressProvider>
      );

      startMissionIfOpen();
      const root = screen.getByTestId('md-4b-l06-s5-root');
      expect(root.getAttribute('data-new-kind')).toBe(expectedKind);

      const played = playStage5ThinkingStep({
        submitBtnId: 'btn-md-4b-l06-s5-submit',
        nextBtnId: 'btn-md-4b-l06-s5-next',
      });
      expect(played).toBe(expectedKind);

      // Step 1: 迷思抓錯或線索推理（刻意先觸發一次誤答檢驗標籤）
      if (expectedRound.classicTask.kind === 'story_myth') {
        fireEvent.click(screen.getByTestId('md-4b-l06-s5-verdict-correct'));
        fireEvent.click(screen.getByTestId('md-4b-l06-s5-submit'));
        expect(screen.queryByTestId('md-4b-l06-s5-next')).not.toBeInTheDocument();

        fireEvent.click(screen.getByTestId('md-4b-l06-s5-verdict-wrong'));
        const okReason = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l06-s5-myth-reason-"][data-reason-id="${expectedRound.classicTask.correctReasonId}"]`
        )!;
        fireEvent.click(okReason);
        fireEvent.click(screen.getByTestId('md-4b-l06-s5-submit'));
      } else {
        const dedTask = expectedRound.classicTask;
        const wrongCard = dedTask.cards.find((c) => c.id !== dedTask.correctCardId)!;
        const wrongPick = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l06-s5-ded-pick-"][data-card-id="${wrongCard.id}"]`
        )!;
        fireEvent.click(wrongPick);
        fireEvent.click(screen.getByTestId('md-4b-l06-s5-submit'));
        expect(screen.queryByTestId('md-4b-l06-s5-next')).not.toBeInTheDocument();

        const okPick = container.querySelector<HTMLElement>(
          `[data-testid^="md-4b-l06-s5-ded-pick-"][data-card-id="${dedTask.correctCardId}"]`
        )!;
        fireEvent.click(okPick);
        fireEvent.click(screen.getByTestId('md-4b-l06-s5-submit'));
      }
      fireEvent.click(screen.getByTestId('md-4b-l06-s5-next'));

      // Step 2: 壓軸親情分享思辨（先試錯一次再選正解）
      const wrongDec = expectedRound.decisionTask.options.find(
        (o) => o.id !== expectedRound.decisionTask.correctOptionId
      )!;
      const wrongDecBtn = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l06-s5-dec-"][data-option-id="${wrongDec.id}"]`
      )!;
      fireEvent.click(wrongDecBtn);
      fireEvent.click(screen.getByTestId('md-4b-l06-s5-submit'));
      expect(screen.queryByTestId('md-4b-l06-s5-next')).not.toBeInTheDocument();

      const okDec = container.querySelector<HTMLElement>(
        `[data-testid^="md-4b-l06-s5-dec-"][data-option-id="${expectedRound.decisionTask.correctOptionId}"]`
      )!;
      fireEvent.click(okDec);
      fireEvent.click(screen.getByTestId('md-4b-l06-s5-submit'));
      fireEvent.click(screen.getByTestId('md-4b-l06-s5-next'));

      const rec = loadProgressStore(window.localStorage, 'g4s2').units[MANDARIN_4B_L06_ID].stages[
        'stage-5'
      ];
      expect(rec.badgeUnlocked).toBe(true);
      expect(rec.totalMistakes).toBeGreaterThanOrEqual(3);
      for (const tag of Object.keys(rec.mistakeReasons)) {
        expect(VALID_TAGS.has(tag), `stage-5 記錄了未登記標籤 ${tag}`).toBe(true);
      }

      expect(container.querySelectorAll('button button')).toHaveLength(0);
      expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
      expect(container.textContent).not.toMatch(FORBIDDEN_RED_X);
      expect(container.textContent).not.toMatch(FORBIDDEN_SLASH_DIGITS);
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
