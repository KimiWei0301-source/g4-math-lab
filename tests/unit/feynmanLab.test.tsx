import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/App';
import { ParentNotesDrawer } from '../../src/components/ParentNotesDrawer';
import {
  createEmptyFeynmanStore,
  evaluateStep1Choice,
  evaluateStep2Choice,
  FEYNMAN_LESSONS,
  FEYNMAN_STORAGE_KEY,
  FEYNMAN_SUBJECT_TABS,
  getFeynmanLessonById,
  getFeynmanParentSummaryItems,
  getNextFeynmanLessonId,
  getParentStampedFeynmanCount,
  getTaughtFeynmanCount,
  loadFeynmanStore,
  markFeynmanParentStamped,
  markFeynmanTaught,
  resetFeynmanStore,
  saveFeynmanStore,
  shuffleFeynmanOptions,
  type FeynmanRngFn,
} from '../../src/components/feynman';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import {
  createEmptyStore,
  PROGRESS_STORAGE_KEY,
  recordStageEnter,
  saveProgressStore,
} from '../../src/storage/progressStorage';
import { unit09Manifest } from '../../src/units/math-4a-unit09';
import {
  containsChineseChars,
  ENGLISH_SPEECH_RATES,
  resetEnglishSpeechStateForTests,
  SPEECH_CANCEL_BUFFER_MS,
} from '../../src/utils/englishSpeech';

function createSeededRng(seed: number): FeynmanRngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

class MockUtterance {
  text: string;
  lang = '';
  rate = 1;
  pitch = 1;
  voice: SpeechSynthesisVoice | null = null;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(text: string) {
    this.text = text;
  }
}

const ASCII_SLASH_NUM_RE = /\d+\s*\/\s*\d+/;
const RED_CROSS_RE = /[❌✖✗]/;

function collectStrings(value: unknown, acc: string[] = []): string[] {
  if (typeof value === 'string') {
    acc.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, acc);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectStrings(v, acc);
  }
  return acc;
}

function getMisconceptionButton(container: HTMLElement): HTMLElement {
  const el = container.querySelector<HTMLElement>(
    '[data-testid^="feynman-stmt-"][data-is-misconception="true"]'
  );
  if (!el) throw new Error('找不到迷思選項');
  return el;
}

function getTrueStatementButton(container: HTMLElement): HTMLElement {
  const el = container.querySelector<HTMLElement>(
    'button[data-testid^="feynman-stmt-"][data-is-misconception="false"]'
  );
  if (!el) throw new Error('找不到正確敘述選項');
  return el;
}

function getReasonButton(container: HTMLElement, correct: boolean): HTMLElement {
  const el = container.querySelector<HTMLElement>(
    `button[data-testid^="feynman-reason-"][data-is-correct="${correct ? 'true' : 'false'}"]`
  );
  if (!el) throw new Error('找不到理由選項');
  return el;
}

describe('feynmanEngine 純邏輯引擎（五科 20 大迷思題庫、防原序洗牌、判定不洩答與獨立儲存）', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('完整收錄五科 20 題（數學 5、自然 4、社會 4、英語 3、國語 4），編號連續且 ID 唯一', () => {
    expect(FEYNMAN_LESSONS).toHaveLength(20);
    expect(FEYNMAN_LESSONS.map((l) => l.id)).toEqual([
      'math-u6-congruent',
      'math-u7-decimal-length',
      'math-u8-order-ops',
      'math-u9-fraction-denom',
      'math-u10-wave-axis',
      'sci-u3-dark-room',
      'sci-u3-fossil-renewable',
      'sci-u4-series-bulb',
      'sci-u4-graphite-led',
      'soc-u3-eco-worship',
      'soc-u3-oldstreet-parking',
      'soc-u4-qingming-calendar',
      'soc-u4-indigenous-respect',
      'eng-u3-this-that',
      'eng-u3-magic-e',
      'eng-u4-in-on-under',
      'man-l08-flashback',
      'man-l09-script-stage',
      'man-l10-condense-sentence',
      'man-l12-polysemy-jiaoyang',
    ]);
    expect(new Set(FEYNMAN_LESSONS.map((l) => l.id)).size).toBe(20);
    expect(FEYNMAN_LESSONS.map((l) => l.order)).toEqual(
      Array.from({ length: 20 }, (_, i) => i + 1)
    );

    const countBy = (s: string) => FEYNMAN_LESSONS.filter((l) => l.subject === s).length;
    expect(countBy('math')).toBe(5);
    expect(countBy('science')).toBe(4);
    expect(countBy('social')).toBe(4);
    expect(countBy('english')).toBe(3);
    expect(countBy('mandarin')).toBe(4);
    expect(FEYNMAN_SUBJECT_TABS.map((t) => [t.id, t.count])).toEqual([
      ['all', 20],
      ['math', 5],
      ['science', 4],
      ['social', 4],
      ['english', 3],
      ['mandarin', 4],
    ]);

    // ID 前綴與科目一致
    for (const lesson of FEYNMAN_LESSONS) {
      const prefix = {
        math: 'math-',
        science: 'sci-',
        social: 'soc-',
        english: 'eng-',
        mandarin: 'man-',
      }[lesson.subject];
      expect(lesson.id.startsWith(prefix)).toBe(true);
    }
  });

  it('每題恰 1 句迷思、恰 1 張正確理由，所有錯誤選項皆有專屬溫和提示且內容完整', () => {
    for (const lesson of FEYNMAN_LESSONS) {
      expect(lesson.statements).toHaveLength(3);
      expect(lesson.reasons).toHaveLength(3);
      expect(lesson.statements.filter((s) => s.isMisconception)).toHaveLength(1);
      expect(lesson.reasons.filter((r) => r.isCorrect)).toHaveLength(1);
      expect(new Set(lesson.statements.map((s) => s.id)).size).toBe(3);
      expect(new Set(lesson.reasons.map((r) => r.id)).size).toBe(3);

      for (const s of lesson.statements) {
        expect(s.text.trim().length).toBeGreaterThan(5);
        if (!s.isMisconception) {
          expect(s.wrongHint.trim().length, `${lesson.id}/${s.id} 缺提示`).toBeGreaterThan(8);
        }
      }
      for (const r of lesson.reasons) {
        expect(r.text.trim().length).toBeGreaterThan(5);
        if (!r.isCorrect) {
          expect(r.wrongHint.trim().length, `${lesson.id}/${r.id} 缺提示`).toBeGreaterThan(8);
        }
      }
      expect(lesson.teacherSummary.trim().length).toBeGreaterThan(8);
      expect(lesson.speakingMission).toContain('30 秒');
      expect(lesson.parentCheckPoint.trim().length).toBeGreaterThan(8);
      expect(lesson.parentCheckKeywords.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('全題庫零斜線分數、零紅叉；分數題以直式分數片段呈現；英語朗讀片語僅限英語題且為純英文', () => {
    const allStrings = collectStrings(FEYNMAN_LESSONS);
    for (const str of allStrings) {
      expect(str, `出現斜線分數：${str}`).not.toMatch(ASCII_SLASH_NUM_RE);
      expect(str).not.toMatch(RED_CROSS_RE);
    }

    const fractionLesson = getFeynmanLessonById('math-u9-fraction-denom')!;
    const fractionSegments = collectStrings(fractionLesson).length;
    expect(fractionSegments).toBeGreaterThan(0);
    const segs = [
      ...(fractionLesson.titleSegments ?? []),
      ...fractionLesson.statements.flatMap((s) => s.segments ?? []),
    ];
    expect(segs.some((seg) => seg.kind === 'fraction')).toBe(true);

    for (const lesson of FEYNMAN_LESSONS) {
      const phrases = [
        ...lesson.statements.map((s) => s.audioPhrase),
        ...lesson.reasons.map((r) => r.audioPhrase),
        ...(lesson.englishChips ?? []).map((c) => c.audioPhrase),
      ].filter((p): p is string => typeof p === 'string');

      if (lesson.subject === 'english') {
        expect(lesson.englishChips?.length ?? 0).toBeGreaterThan(0);
        expect(phrases.length).toBeGreaterThan(0);
        for (const phrase of phrases) {
          expect(containsChineseChars(phrase), `英語朗讀含中文：${phrase}`).toBe(false);
          expect(phrase.trim().length).toBeGreaterThan(0);
        }
      } else {
        expect(lesson.englishChips).toBeUndefined();
        expect(phrases).toHaveLength(0);
      }
    }
  });

  it('洗牌絕不回到原序、正解可落於任一位置，退化 RNG 走確定性左旋回退', () => {
    for (const lesson of FEYNMAN_LESSONS) {
      const positions = new Set<number>();
      const rng = createSeededRng(lesson.order * 97);
      for (let i = 0; i < 40; i++) {
        const shuffled = shuffleFeynmanOptions(lesson.statements, rng);
        expect(shuffled.map((s) => s.id)).not.toEqual(lesson.statements.map((s) => s.id));
        expect(new Set(shuffled.map((s) => s.id)).size).toBe(3);
        positions.add(shuffled.findIndex((s) => s.isMisconception));

        const reasons = shuffleFeynmanOptions(lesson.reasons, rng);
        expect(reasons.map((r) => r.id)).not.toEqual(lesson.reasons.map((r) => r.id));
      }
      expect(positions.size).toBeGreaterThanOrEqual(2);
    }

    // 恆回傳 0.9999 的退化 RNG：Fisher-Yates 皆為原序 -> 左旋 1 格
    const lesson = FEYNMAN_LESSONS[0];
    const fallback = shuffleFeynmanOptions(lesson.statements, () => 0.99999999);
    expect(fallback.map((s) => s.id)).toEqual([
      lesson.statements[1].id,
      lesson.statements[2].id,
      lesson.statements[0].id,
    ]);
    // NaN RNG 不拋錯且仍非原序
    const nanShuffled = shuffleFeynmanOptions(lesson.statements, () => Number.NaN);
    expect(nanShuffled.map((s) => s.id)).not.toEqual(lesson.statements.map((s) => s.id));
  });

  it('兩階段判定：選錯只回傳該選項專屬提示、絕不洩露正解 ID；未選給引導；選對回傳總結', () => {
    for (const lesson of FEYNMAN_LESSONS) {
      expect(evaluateStep1Choice(lesson, null)).toMatchObject({
        passed: false,
        reasonKey: 'none_selected',
      });
      expect(evaluateStep1Choice(lesson, 'not-exist')).toMatchObject({
        passed: false,
        reasonKey: 'none_selected',
      });
      const misconception = lesson.statements.find((s) => s.isMisconception)!;
      const correctReason = lesson.reasons.find((r) => r.isCorrect)!;

      for (const s of lesson.statements.filter((x) => !x.isMisconception)) {
        const res = evaluateStep1Choice(lesson, s.id);
        expect(res.passed).toBe(false);
        expect(res.reasonKey).toBe('wrong_statement');
        if (!res.passed) expect(res.hintText).toBe(s.wrongHint);
        expect(JSON.stringify(res)).not.toContain(misconception.id);
      }
      const ok = evaluateStep1Choice(lesson, misconception.id);
      expect(ok).toMatchObject({ passed: true, reasonKey: 'caught_misconception' });

      expect(evaluateStep2Choice(lesson, null)).toMatchObject({
        passed: false,
        reasonKey: 'none_selected',
      });
      for (const r of lesson.reasons.filter((x) => !x.isCorrect)) {
        const res = evaluateStep2Choice(lesson, r.id);
        expect(res.passed).toBe(false);
        expect(res.reasonKey).toBe('wrong_reason');
        if (!res.passed) expect(res.hintText).toBe(r.wrongHint);
        expect(JSON.stringify(res)).not.toContain(correctReason.id);
        expect(JSON.stringify(res)).not.toContain(correctReason.text);
      }
      expect(evaluateStep2Choice(lesson, correctReason.id)).toMatchObject({
        passed: true,
        reasonKey: 'explained_correctly',
        summaryText: lesson.teacherSummary,
      });
    }
  });

  it('下一題循環、獨立儲存鍵、既有 16 題向下相容與損毀 JSON 容錯，且絕不觸碰 g4_math_lab_progress_v1', () => {
    expect(getNextFeynmanLessonId('math-u6-congruent')).toBe('math-u7-decimal-length');
    expect(getNextFeynmanLessonId('eng-u4-in-on-under')).toBe('man-l08-flashback');
    expect(getNextFeynmanLessonId('man-l12-polysemy-jiaoyang')).toBe('math-u6-congruent');
    expect(getFeynmanLessonById('nope')).toBeUndefined();
    expect(getFeynmanLessonById(null)).toBeUndefined();

    window.localStorage.setItem(PROGRESS_STORAGE_KEY, '{"sentinel":true}');

    // 損毀與錯誤結構一律回空白進度
    for (const raw of [
      '{broken json',
      'null',
      '[]',
      '42',
      '{"schemaVersion":2,"lessons":{}}',
      '{"schemaVersion":1,"lessons":[]}',
      '{"schemaVersion":1}',
    ]) {
      window.localStorage.setItem(FEYNMAN_STORAGE_KEY, raw);
      expect(loadFeynmanStore()).toEqual(createEmptyFeynmanStore());
    }

    // 既有 16 題紀錄向下相容：未知題號與錯誤型別被過濾，既有的 16 題紀錄 100% 保留，且可同時寫入新增國語 4 題
    window.localStorage.setItem(
      FEYNMAN_STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        lessons: {
          'math-u6-congruent': { taught: true, parentStamped: false, updatedAt: 'x' },
          'sci-u3-dark-room': { taught: 'yes', parentStamped: true, updatedAt: 5 },
          'unknown-lesson': { taught: true, parentStamped: true },
          'soc-u3-eco-worship': [true],
        },
      })
    );
    const cleaned = loadFeynmanStore();
    expect(Object.keys(cleaned.lessons).sort()).toEqual(['math-u6-congruent', 'sci-u3-dark-room']);
    expect(cleaned.lessons['sci-u3-dark-room']).toEqual({
      taught: true,
      parentStamped: true,
      updatedAt: null,
    });

    // 讀寫流程（含既有題與新增國語題共存）
    let store = createEmptyFeynmanStore();
    store = markFeynmanTaught(store, 'math-u9-fraction-denom', '2026-01-01T00:00:00.000Z');
    store = markFeynmanTaught(store, 'eng-u3-magic-e', '2026-01-02T00:00:00.000Z');
    store = markFeynmanParentStamped(store, 'eng-u3-magic-e', '2026-01-03T00:00:00.000Z');
    store = markFeynmanParentStamped(store, 'soc-u4-qingming-calendar', '2026-01-04T00:00:00.000Z');
    store = markFeynmanTaught(store, 'man-l08-flashback', '2026-01-04T12:00:00.000Z');
    expect(getTaughtFeynmanCount(store)).toBe(4);
    expect(getParentStampedFeynmanCount(store)).toBe(2);

    // 再次標記 taught 不會抹除已蓋章
    store = markFeynmanTaught(store, 'eng-u3-magic-e', '2026-01-05T00:00:00.000Z');
    expect(store.lessons['eng-u3-magic-e']?.parentStamped).toBe(true);

    // 家長摘要：待蓋章優先，其餘依時間新到舊
    expect(getFeynmanParentSummaryItems(store).map((i) => [i.lesson.id, i.status])).toEqual([
      ['man-l08-flashback', 'pending_stamp'],
      ['math-u9-fraction-denom', 'pending_stamp'],
      ['eng-u3-magic-e', 'stamped'],
      ['soc-u4-qingming-calendar', 'stamped'],
    ]);
    expect(getFeynmanParentSummaryItems(store, 1)).toHaveLength(1);

    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    saveFeynmanStore(store);
    expect(setItem).toHaveBeenCalledTimes(1);
    expect(setItem.mock.calls[0][0]).toBe(FEYNMAN_STORAGE_KEY);
    setItem.mockRestore();

    expect(loadFeynmanStore()).toEqual(store);
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe('{"sentinel":true}');

    // 寫入失敗靜默忽略
    expect(() =>
      saveFeynmanStore(store, {
        setItem: () => {
          throw new Error('quota');
        },
      })
    ).not.toThrow();

    expect(resetFeynmanStore()).toEqual(createEmptyFeynmanStore());
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe('{"sentinel":true}');
  });
});

describe('星狐小老師費曼特訓室 UI 整合流程（首頁入口、五科 20 題大廳、3 步教學、英語語音隔離、國語零 TTS、家長小筆記）', () => {
  const originalSynth = window.speechSynthesis;
  const originalUtterance = (globalThis as { SpeechSynthesisUtterance?: unknown })
    .SpeechSynthesisUtterance;

  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '/';
    resetEnglishSpeechStateForTests();
  });

  afterEach(() => {
    resetEnglishSpeechStateForTests();
    vi.useRealTimers();
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: originalSynth,
    });
    Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
      configurable: true,
      writable: true,
      value: originalUtterance,
    });
  });

  it('首頁入口顯示「已教懂 0 ∕ 20」（保留 0 ∕ 90）、大廳五科 6 顆篩選卡數正確且數學補第 6 格捷徑卡', () => {
    const { container } = render(<App />);

    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('0 ∕ 90');
    const entryBtn = screen.getByTestId('btn-open-feynman-lab');
    expect(entryBtn).toHaveTextContent('星狐小老師：費曼特訓室');
    expect(screen.getByTestId('home-feynman-progress')).toHaveTextContent('已教懂 0 ∕ 20');
    // 既有圖鑑入口仍存在
    expect(screen.getByTestId('btn-open-visual-atlas')).toBeInTheDocument();
    expect(container.querySelectorAll('button button')).toHaveLength(0);

    fireEvent.click(entryBtn);
    expect(window.location.hash).toBe('#/feynman');
    expect(screen.getByTestId('feynman-hub')).toBeInTheDocument();
    expect(screen.getByTestId('feynman-hub-taught-count')).toHaveTextContent('已教懂 0 ∕ 20');
    expect(screen.getByTestId('feynman-hub-stamped-count')).toHaveTextContent('親子口說蓋章 0 ∕ 20');
    expect(screen.getByTestId('btn-feynman-reset')).toBeDisabled();
    expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();

    const cards = () => container.querySelectorAll('[data-testid^="feynman-lesson-card-"]');
    expect(cards()).toHaveLength(20);
    expect(screen.getByTestId('feynman-lesson-grid')).toHaveAttribute('data-filter', 'all');

    fireEvent.click(screen.getByTestId('feynman-filter-math'));
    expect(cards()).toHaveLength(5);
    expect(screen.getByTestId('btn-feynman-math-next')).toHaveTextContent('0 ∕ 5');
    fireEvent.click(screen.getByTestId('feynman-filter-science'));
    expect(cards()).toHaveLength(4);
    expect(screen.queryByTestId('btn-feynman-math-next')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('feynman-filter-social'));
    expect(cards()).toHaveLength(4);
    fireEvent.click(screen.getByTestId('feynman-filter-english'));
    expect(cards()).toHaveLength(3);
    fireEvent.click(screen.getByTestId('feynman-filter-mandarin'));
    expect(cards()).toHaveLength(4);
    expect(screen.getByTestId('feynman-lesson-card-man-l08-flashback')).toBeInTheDocument();
    expect(screen.getByTestId('feynman-lesson-card-man-l09-script-stage')).toBeInTheDocument();
    expect(screen.getByTestId('feynman-lesson-card-man-l10-condense-sentence')).toBeInTheDocument();
    expect(screen.getByTestId('feynman-lesson-card-man-l12-polysemy-jiaoyang')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('feynman-filter-all'));
    expect(cards()).toHaveLength(20);

    // 分數題卡片標題渲染直式分數且頁面零斜線分數
    const fractionCard = screen.getByTestId('feynman-lesson-card-math-u9-fraction-denom');
    expect(within(fractionCard).getAllByTestId('vertical-fraction').length).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(ASCII_SLASH_NUM_RE);
    expect(container.textContent).not.toMatch(RED_CROSS_RE);
    expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);
    expect(container.querySelectorAll('button button')).toHaveLength(0);

    // 返回首頁
    fireEvent.click(screen.getByTestId('btn-feynman-back-lobby'));
    expect(screen.getByTestId('multi-unit-lobby')).toBeInTheDocument();
  });

  it('自然題 3 步流程：選錯保留原選取並顯示該句專屬琥珀提示、為什麼卡選對寫入已教懂、口說蓋章後同步首頁', () => {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, '{"sentinel":true}');
    window.location.hash = '#/feynman/sci-u4-series-bulb';
    const { container } = render(<App />);
    const lesson = getFeynmanLessonById('sci-u4-series-bulb')!;

    const stage = screen.getByTestId('feynman-stage');
    expect(stage).toHaveAttribute('data-lesson-id', 'sci-u4-series-bulb');
    expect(stage).toHaveAttribute('data-step', '1');
    expect(screen.getByTestId('starfox-stage-avatar')).toHaveAttribute('data-mood', 'confused');
    expect(screen.getByTestId('feynman-step1-placeholder')).toBeInTheDocument();
    expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();
    expect(container.querySelectorAll('[data-testid^="feynman-stmt-audio-"]')).toHaveLength(0);

    // 未選就送出 -> 引導提示、不前進
    fireEvent.click(screen.getByTestId('btn-feynman-step1-submit'));
    expect(screen.getByTestId('feynman-step1-feedback')).toHaveTextContent('先點選');
    expect(stage).toHaveAttribute('data-step', '1');

    // 選錯（正確敘述）-> 專屬提示、保留選取、琥珀標記、不公布迷思
    const wrongBtn = getTrueStatementButton(container);
    const wrongId = wrongBtn.getAttribute('data-testid')!.replace('feynman-stmt-', '');
    const wrongSpec = lesson.statements.find((s) => s.id === wrongId)!;
    fireEvent.click(wrongBtn);
    expect(wrongBtn).toHaveAttribute('aria-pressed', 'true');
    expect(wrongBtn).toHaveAttribute('data-flagged', 'false');
    fireEvent.click(screen.getByTestId('btn-feynman-step1-submit'));
    expect(stage).toHaveAttribute('data-step', '1');
    expect(screen.getByTestId('feynman-step1-feedback')).toHaveTextContent(wrongSpec.wrongHint);
    expect(wrongBtn).toHaveAttribute('aria-pressed', 'true');
    expect(wrongBtn).toHaveAttribute('data-flagged', 'true');
    expect(screen.getByTestId('starfox-stage-avatar')).toHaveAttribute('data-mood', 'thinking');
    expect(getMisconceptionButton(container)).toHaveAttribute('data-flagged', 'false');
    expect(getMisconceptionButton(container)).toHaveAttribute('aria-pressed', 'false');
    expect(container.textContent).not.toMatch(RED_CROSS_RE);

    // 選對迷思 -> Step 2
    fireEvent.click(getMisconceptionButton(container));
    expect(wrongBtn).toHaveAttribute('data-flagged', 'false');
    fireEvent.click(screen.getByTestId('btn-feynman-step1-submit'));
    expect(stage).toHaveAttribute('data-step', '2');
    expect(screen.getByTestId('starfox-speech-bubble')).toHaveTextContent('為什麼會這樣呢？');

    // 為什麼卡選錯 -> 針對性提示，未標記已教懂
    const wrongReason = getReasonButton(container, false);
    const wrongReasonId = wrongReason.getAttribute('data-testid')!.replace('feynman-reason-', '');
    fireEvent.click(wrongReason);
    fireEvent.click(screen.getByTestId('btn-feynman-step2-submit'));
    expect(screen.getByTestId('feynman-step2-feedback')).toHaveTextContent(
      lesson.reasons.find((r) => r.id === wrongReasonId)!.wrongHint
    );
    expect(wrongReason).toHaveAttribute('data-flagged', 'true');
    expect(wrongReason).toHaveAttribute('aria-pressed', 'true');
    expect(stage).toHaveAttribute('data-step2-solved', 'false');
    expect(loadFeynmanStore().lessons['sci-u4-series-bulb']).toBeUndefined();

    // 選對理由 -> 總結 ＋ 寫入 taught
    fireEvent.click(getReasonButton(container, true));
    fireEvent.click(screen.getByTestId('btn-feynman-step2-submit'));
    expect(stage).toHaveAttribute('data-step2-solved', 'true');
    const summary = screen.getByTestId('feynman-step2-summary');
    expect(summary).toHaveTextContent('✨ 你的理由和老師的理由一樣嗎？');
    expect(summary).toHaveTextContent(lesson.teacherSummary);
    expect(screen.getByTestId('starfox-stage-avatar')).toHaveAttribute('data-mood', 'aha');
    expect(loadFeynmanStore().lessons['sci-u4-series-bulb']).toMatchObject({
      taught: true,
      parentStamped: false,
    });

    // Step 3 口說任務卡
    fireEvent.click(screen.getByTestId('btn-feynman-step2-submit'));
    expect(stage).toHaveAttribute('data-step', '3');
    expect(screen.getByTestId('feynman-speaking-mission-card')).toHaveTextContent(
      lesson.speakingMission
    );
    expect(screen.queryByTestId('feynman-parent-check-content')).not.toBeInTheDocument();
    const toggle = screen.getByTestId('btn-feynman-toggle-parent-check');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('feynman-parent-check-content')).toHaveTextContent(
      lesson.parentCheckPoint
    );
    expect(container.querySelectorAll('input, textarea')).toHaveLength(0);

    fireEvent.click(screen.getByTestId('btn-feynman-stamp-parent'));
    expect(stage).toHaveAttribute('data-parent-stamped', 'true');
    expect(screen.getByTestId('starfox-stage-avatar')).toHaveAttribute('data-mood', 'cheer');
    expect(screen.getByTestId('feynman-step3-notice')).toHaveTextContent('蓋章成功');
    expect(loadFeynmanStore().lessons['sci-u4-series-bulb']).toMatchObject({
      taught: true,
      parentStamped: true,
    });

    // 再按一次蓋章給予回饋不靜止
    fireEvent.click(screen.getByTestId('btn-feynman-stamp-parent'));
    expect(screen.getByTestId('feynman-step3-notice')).toHaveTextContent('已經蓋好');

    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);

    // 教下一題
    fireEvent.click(screen.getByTestId('btn-feynman-next-lesson'));
    expect(window.location.hash).toBe(`#/feynman/${getNextFeynmanLessonId('sci-u4-series-bulb')}`);
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '1');
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute(
      'data-lesson-id',
      'sci-u4-graphite-led'
    );

    // 回大廳 -> 首頁同步 1 ∕ 20，全站徽章仍 0 ∕ 90 且主進度鍵未被改寫
    fireEvent.click(screen.getByTestId('btn-feynman-back-hub'));
    expect(screen.getByTestId('feynman-lesson-card-sci-u4-series-bulb')).toHaveAttribute(
      'data-stamped',
      'true'
    );
    fireEvent.click(screen.getByTestId('btn-feynman-back-lobby'));
    expect(screen.getByTestId('home-feynman-progress')).toHaveTextContent('已教懂 1 ∕ 20');
    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('0 ∕ 90');
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe('{"sentinel":true}');
  });

  it('國語 4 題完整 3 步流程（倒敘法／多義詞教養）：統一答錯回饋不洩答、口說蓋章持久化且嚴格零中文 TTS', () => {
    // 預先寫入舊版 16 題其中 1 題的歷史紀錄，驗證 100% 向下相容保留
    let legacy = createEmptyFeynmanStore();
    legacy = markFeynmanParentStamped(legacy, 'math-u6-congruent', '2026-01-10T00:00:00.000Z');
    saveFeynmanStore(legacy);
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, '{"sentinel":"keep90"}');

    window.location.hash = '#/feynman/man-l08-flashback';
    const { container } = render(<App />);
    const lesson = getFeynmanLessonById('man-l08-flashback')!;

    const stage = screen.getByTestId('feynman-stage');
    expect(stage).toHaveAttribute('data-lesson-id', 'man-l08-flashback');
    expect(stage).toHaveAttribute('data-step', '1');
    expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();
    expect(container.querySelectorAll('[data-testid*="-audio-"]')).toHaveLength(0);

    // Step 1 選錯（正確敘述）：保留原本選取、顯示針對性琥珀提示、零紅叉、不洩答
    const wrongStmt = getTrueStatementButton(container);
    const wrongStmtId = wrongStmt.getAttribute('data-testid')!.replace('feynman-stmt-', '');
    fireEvent.click(wrongStmt);
    fireEvent.click(screen.getByTestId('btn-feynman-step1-submit'));
    expect(stage).toHaveAttribute('data-step', '1');
    expect(wrongStmt).toHaveAttribute('aria-pressed', 'true');
    expect(wrongStmt).toHaveAttribute('data-flagged', 'true');
    expect(screen.getByTestId('feynman-step1-feedback')).toHaveTextContent(
      lesson.statements.find((s) => s.id === wrongStmtId)!.wrongHint
    );
    expect(container.textContent).not.toMatch(RED_CROSS_RE);

    // 選對迷思 -> Step 2
    fireEvent.click(getMisconceptionButton(container));
    fireEvent.click(screen.getByTestId('btn-feynman-step1-submit'));
    expect(stage).toHaveAttribute('data-step', '2');

    // Step 2 選錯 -> 該干擾項專屬琥珀提示，不洩答
    const wrongReason = getReasonButton(container, false);
    const wrongReasonId = wrongReason.getAttribute('data-testid')!.replace('feynman-reason-', '');
    fireEvent.click(wrongReason);
    fireEvent.click(screen.getByTestId('btn-feynman-step2-submit'));
    expect(stage).toHaveAttribute('data-step2-solved', 'false');
    expect(wrongReason).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('feynman-step2-feedback')).toHaveTextContent(
      lesson.reasons.find((r) => r.id === wrongReasonId)!.wrongHint
    );

    // Step 2 選對 -> 寫入 taught 並保留舊紀錄
    fireEvent.click(getReasonButton(container, true));
    fireEvent.click(screen.getByTestId('btn-feynman-step2-submit'));
    expect(stage).toHaveAttribute('data-step2-solved', 'true');
    expect(screen.getByTestId('feynman-step2-summary')).toHaveTextContent(lesson.teacherSummary);

    // Step 3 親子口說任務卡＋檢核點＋蓋章
    fireEvent.click(screen.getByTestId('btn-feynman-step2-submit'));
    expect(stage).toHaveAttribute('data-step', '3');
    expect(screen.getByTestId('feynman-speaking-mission-card')).toHaveTextContent(
      lesson.speakingMission
    );
    fireEvent.click(screen.getByTestId('btn-feynman-toggle-parent-check'));
    expect(screen.getByTestId('feynman-parent-check-content')).toHaveTextContent(
      lesson.parentCheckPoint
    );
    fireEvent.click(screen.getByTestId('btn-feynman-stamp-parent'));
    expect(stage).toHaveAttribute('data-parent-stamped', 'true');
    expect(container.querySelectorAll('[data-testid*="-audio-"]')).toHaveLength(0);
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);

    // 既有 16 題舊紀錄與新增國語紀錄並存，首頁進度顯示 2 ∕ 20 且主進度鍵 untouched
    const saved = loadFeynmanStore();
    expect(saved.lessons['math-u6-congruent']?.parentStamped).toBe(true);
    expect(saved.lessons['man-l08-flashback']?.parentStamped).toBe(true);
    fireEvent.click(screen.getByTestId('btn-feynman-back-hub'));
    expect(screen.getByTestId('feynman-hub-taught-count')).toHaveTextContent('已教懂 2 ∕ 20');
    expect(screen.getByTestId('feynman-hub-stamped-count')).toHaveTextContent('親子口說蓋章 2 ∕ 20');
    fireEvent.click(screen.getByTestId('btn-feynman-back-lobby'));
    expect(screen.getByTestId('home-feynman-progress')).toHaveTextContent('已教懂 2 ∕ 20');
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe('{"sentinel":"keep90"}');
  });

  it('數學分數題全程渲染直式分數且畫面零斜線分數；已教懂題可直接跳到口說卡；大廳二次確認重設', () => {
    let seeded = createEmptyFeynmanStore();
    seeded = markFeynmanTaught(seeded, 'math-u9-fraction-denom');
    saveFeynmanStore(seeded);

    window.location.hash = '#/feynman/math-u9-fraction-denom';
    const { container } = render(<App />);
    expect(container.querySelectorAll('[data-testid="vertical-fraction"]').length).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(ASCII_SLASH_NUM_RE);

    // Step 1 選錯提示中同樣零斜線分數
    fireEvent.click(getTrueStatementButton(container));
    fireEvent.click(screen.getByTestId('btn-feynman-step1-submit'));
    expect(screen.getByTestId('feynman-step1-feedback')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(ASCII_SLASH_NUM_RE);

    fireEvent.click(getMisconceptionButton(container));
    fireEvent.click(screen.getByTestId('btn-feynman-step1-submit'));
    expect(container.querySelectorAll('[data-testid="vertical-fraction"]').length).toBeGreaterThan(0);
    fireEvent.click(getReasonButton(container, true));
    fireEvent.click(screen.getByTestId('btn-feynman-step2-submit'));
    expect(container.textContent).not.toMatch(ASCII_SLASH_NUM_RE);

    // 洗牌重來 -> 回 Step 1，已教懂可直接跳口說卡
    fireEvent.click(screen.getByTestId('btn-feynman-replay'));
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '1');
    fireEvent.click(screen.getByTestId('btn-feynman-jump-step3'));
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '3');
    expect(container.textContent).not.toMatch(ASCII_SLASH_NUM_RE);

    // 大廳二次確認重設
    fireEvent.click(screen.getByTestId('btn-feynman-back-hub'));
    expect(screen.getByTestId('feynman-hub-taught-count')).toHaveTextContent('1');
    fireEvent.click(screen.getByTestId('btn-feynman-reset'));
    fireEvent.click(screen.getByTestId('btn-feynman-reset-cancel'));
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).not.toBeNull();
    fireEvent.click(screen.getByTestId('btn-feynman-reset'));
    fireEvent.click(screen.getByTestId('btn-feynman-reset-confirm'));
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBeNull();
    expect(screen.getByTestId('feynman-hub-taught-count')).toHaveTextContent('0');
  });

  it('未知題號自動回到特訓室大廳', () => {
    window.location.hash = '#/feynman/not-a-lesson';
    render(<App />);
    expect(screen.getByTestId('feynman-hub')).toBeInTheDocument();
  });

  it('英語題：掛載零自動播放、具語速切換鍵與 sibling 小喇叭（零巢狀），手動點擊以 en-US 發音；數自社國零語音控制', () => {
    vi.useFakeTimers();
    const speak = vi.fn();
    const cancel = vi.fn();
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: {
        speak,
        cancel,
        resume: vi.fn(),
        paused: false,
        getVoices: () => [],
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
    });
    Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
      configurable: true,
      writable: true,
      value: MockUtterance,
    });

    window.location.hash = '#/feynman/eng-u3-this-that';
    const { container, unmount } = render(<App />);
    const lesson = getFeynmanLessonById('eng-u3-this-that')!;

    expect(screen.getByTestId('english-speech-speed-toggle')).toBeInTheDocument();
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    const stmtAudio = container.querySelectorAll('[data-testid^="feynman-stmt-audio-"]');
    expect(stmtAudio.length).toBe(lesson.statements.filter((s) => s.audioPhrase).length);

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(speak).not.toHaveBeenCalled();

    // 手動點第 1 顆小喇叭
    const firstAudio = stmtAudio[0] as HTMLElement;
    const stmtId = firstAudio.getAttribute('data-testid')!.replace('feynman-stmt-audio-', '');
    fireEvent.click(firstAudio);
    act(() => {
      vi.advanceTimersByTime(SPEECH_CANCEL_BUFFER_MS);
    });
    expect(speak).toHaveBeenCalledTimes(1);
    const utter = speak.mock.calls[0][0] as MockUtterance;
    expect(utter.lang).toBe('en-US');
    expect(utter.rate).toBe(ENGLISH_SPEECH_RATES.normal);
    expect(utter.text).toBe(lesson.statements.find((s) => s.id === stmtId)!.audioPhrase);
    expect(containsChineseChars(utter.text)).toBe(false);

    // 點選選項本身不發音（選項與喇叭為兄弟節點）
    fireEvent.click(getMisconceptionButton(container));
    fireEvent.click(screen.getByTestId('btn-feynman-step1-submit'));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(speak).toHaveBeenCalledTimes(1);

    fireEvent.click(getReasonButton(container, true));
    fireEvent.click(screen.getByTestId('btn-feynman-step2-submit'));
    fireEvent.click(screen.getByTestId('btn-feynman-step2-submit'));
    expect(screen.getByTestId('feynman-english-chips')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-testid^="feynman-chip-audio-"]')).toHaveLength(
      lesson.englishChips!.length
    );
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(speak).toHaveBeenCalledTimes(1);
    unmount();

    // 非英語題（含國語全 4 題）嚴格零語音控制與零中文 TTS
    for (const id of [
      'math-u8-order-ops',
      'sci-u3-dark-room',
      'soc-u4-qingming-calendar',
      'man-l08-flashback',
      'man-l09-script-stage',
      'man-l10-condense-sentence',
      'man-l12-polysemy-jiaoyang',
    ]) {
      window.location.hash = `#/feynman/${id}`;
      const view = render(<App />);
      expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();
      expect(view.container.querySelectorAll('[data-testid*="-audio-"]')).toHaveLength(0);
      view.unmount();
    }
    expect(speak).toHaveBeenCalledTimes(1);
  });

  it('家長小筆記顯示「星狐小老師・親子口說檢核」X ∕ 20 進度與國語檢核點，且「重設全部紀錄」不清除費曼進度', () => {
    vi.useFakeTimers();

    let progress = createEmptyStore();
    progress = recordStageEnter(progress, unit09Manifest.id, 'stage-1');
    saveProgressStore(progress);

    let feynman = createEmptyFeynmanStore();
    feynman = markFeynmanTaught(feynman, 'math-u7-decimal-length', '2026-02-01T00:00:00.000Z');
    feynman = markFeynmanParentStamped(feynman, 'eng-u3-magic-e', '2026-02-02T00:00:00.000Z');
    feynman = markFeynmanTaught(feynman, 'man-l12-polysemy-jiaoyang', '2026-02-03T00:00:00.000Z');
    saveFeynmanStore(feynman);

    render(
      <ProgressProvider>
        <ParentNotesDrawer unit={unit09Manifest} />
      </ProgressProvider>
    );

    const triggerBtn = screen.getByRole('button', { name: /家長小筆記/ });
    fireEvent.pointerDown(triggerBtn);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.pointerUp(triggerBtn);

    const section = screen.getByTestId('parent-feynman-section');
    expect(section).toHaveTextContent('🦊 星狐小老師・親子口說檢核');
    expect(screen.getByTestId('parent-feynman-taught')).toHaveTextContent('已教懂 3 ∕ 20');
    expect(screen.getByTestId('parent-feynman-stamped')).toHaveTextContent('口說已蓋章 1 ∕ 20');
    const pendingMandarin = screen.getByTestId('parent-feynman-item-man-l12-polysemy-jiaoyang');
    expect(pendingMandarin).toHaveAttribute('data-status', 'pending_stamp');
    expect(pendingMandarin).toHaveTextContent('國語・L12 音樂會');
    expect(pendingMandarin).toHaveTextContent(
      getFeynmanLessonById('man-l12-polysemy-jiaoyang')!.parentCheckPoint
    );
    const pendingMath = screen.getByTestId('parent-feynman-item-math-u7-decimal-length');
    expect(pendingMath).toHaveAttribute('data-status', 'pending_stamp');
    expect(pendingMath).toHaveTextContent(
      getFeynmanLessonById('math-u7-decimal-length')!.parentCheckPoint
    );
    expect(screen.getByTestId('parent-feynman-item-eng-u3-magic-e')).toHaveAttribute(
      'data-status',
      'stamped'
    );
    expect(section.textContent).not.toMatch(ASCII_SLASH_NUM_RE);

    fireEvent.click(screen.getByRole('button', { name: '重設全部紀錄' }));
    fireEvent.click(screen.getByRole('button', { name: '確定清除重設' }));
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
    expect(loadFeynmanStore()).toEqual(feynman);
    expect(screen.getByTestId('parent-feynman-taught')).toHaveTextContent('已教懂 3 ∕ 20');
  });
});
