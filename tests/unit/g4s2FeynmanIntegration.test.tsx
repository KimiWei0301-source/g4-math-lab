import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/App';
import {
  ALL_FEYNMAN_LESSONS,
  createEmptyFeynmanStore,
  FEYNMAN_LESSONS,
  FEYNMAN_STORAGE_KEY,
  G4S2_FEYNMAN_LESSONS,
  getFeynmanLessonById,
  getFeynmanLessonsBySemester,
  getFeynmanLessonSemesterId,
  getFeynmanSubjectTabsBySemester,
  getNextFeynmanLessonId,
  getParentStampedFeynmanCount,
  getTaughtFeynmanCount,
  loadFeynmanStore,
  markFeynmanParentStamped,
  saveFeynmanStore,
} from '../../src/components/feynman';
import { getSemesterStorageKey, loadActiveSemesterId } from '../../src/core/semesterPacks';
import { PROGRESS_STORAGE_KEY } from '../../src/storage/progressStorage';
import {
  containsChineseChars,
  ENGLISH_SPEECH_RATES,
  resetEnglishSpeechStateForTests,
  SPEECH_CANCEL_BUFFER_MS,
} from '../../src/utils/englishSpeech';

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
const RED_CROSS_RE = /[\u274c\u2716\u2717]/;

function getMisconceptionBtn(container: HTMLElement): HTMLElement {
  const el = container.querySelector<HTMLElement>(
    'button[data-testid^="feynman-stmt-"][data-is-misconception="true"]'
  );
  if (!el) throw new Error('找不到迷思選項');
  return el;
}

function getTrueStmtBtn(container: HTMLElement): HTMLElement {
  const el = container.querySelector<HTMLElement>(
    'button[data-testid^="feynman-stmt-"][data-is-misconception="false"]'
  );
  if (!el) throw new Error('找不到正確敘述選項');
  return el;
}

function getReasonBtn(container: HTMLElement, correct: boolean): HTMLElement {
  const el = container.querySelector<HTMLElement>(
    `button[data-testid^="feynman-reason-"][data-is-correct="${correct ? 'true' : 'false'}"]`
  );
  if (!el) throw new Error('找不到理由選項');
  return el;
}

describe('四下期中（g4s2）星狐費曼小老師 22 堂整合與學期隔離測試', () => {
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

  it('Registry 動態切換：g4s1 維持原 22 堂、g4s2 完整 22 堂（數 6、自 4、社 3、英 3、國 6），全站 44 堂 ID 零衝突', () => {
    expect(FEYNMAN_LESSONS).toHaveLength(22);
    expect(G4S2_FEYNMAN_LESSONS).toHaveLength(22);
    expect(ALL_FEYNMAN_LESSONS).toHaveLength(44);
    expect(new Set(ALL_FEYNMAN_LESSONS.map((l) => l.id)).size).toBe(44);

    const g4s1 = getFeynmanLessonsBySemester('g4s1');
    const g4s2 = getFeynmanLessonsBySemester('g4s2');
    expect(g4s1).toHaveLength(22);
    expect(g4s2).toHaveLength(22);
    expect(g4s2.map((l) => l.order)).toEqual(Array.from({ length: 22 }, (_, i) => i + 1));

    expect(getFeynmanSubjectTabsBySemester('g4s1').map((t) => [t.id, t.count])).toEqual([
      ['all', 22],
      ['math', 5],
      ['science', 4],
      ['social', 4],
      ['english', 3],
      ['mandarin', 6],
    ]);
    expect(getFeynmanSubjectTabsBySemester('g4s2').map((t) => [t.id, t.count])).toEqual([
      ['all', 22],
      ['math', 6],
      ['science', 4],
      ['social', 3],
      ['english', 3],
      ['mandarin', 6],
    ]);

    expect(getFeynmanLessonSemesterId('feyn_g4s2_math_u1_mul')).toBe('g4s2');
    expect(getFeynmanLessonSemesterId('feyn_g4s2_mandarin_l6')).toBe('g4s2');
    expect(getNextFeynmanLessonId('feyn_g4s2_mandarin_l6', 'g4s2')).toBe('feyn_g4s2_math_u1_mul');
    expect(getNextFeynmanLessonId('feyn_g4s2_science_u2_metamorphosis', 'g4s2')).toBe(
      'feyn_g4s2_social_u1_industry'
    );
  });

  it('g4s2 首頁啟用星狐費曼入口（已教懂 0 ∕ 22），進入大廳五科篩選與雙頁切換完全隔離 g4s1', () => {
    // 預先種入 g4s1 費曼紀錄，驗證切至 g4s2 時完全獨立為 0 ∕ 22 且不污染原鍵
    let g4s1Seed = createEmptyFeynmanStore();
    g4s1Seed = markFeynmanParentStamped(g4s1Seed, 'math-u6-congruent', '2026-01-01T00:00:00.000Z');
    saveFeynmanStore(g4s1Seed, undefined, 'g4s1');
    const g4s1RawBefore = window.localStorage.getItem(FEYNMAN_STORAGE_KEY);

    const { container } = render(<App />);
    expect(screen.getByTestId('home-feynman-progress')).toHaveTextContent('已教懂 1 ∕ 22');

    // 切換至 4 下
    fireEvent.click(screen.getByTestId('semester-tab-g4s2'));
    expect(screen.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    expect(screen.getByTestId('btn-open-feynman-lab')).toBeInTheDocument();
    expect(screen.getByTestId('home-feynman-progress')).toHaveTextContent('已教懂 0 ∕ 22');

    // 進入 g4s2 費曼大廳
    fireEvent.click(screen.getByTestId('btn-open-feynman-lab'));
    expect(window.location.hash).toBe('#/feynman');
    expect(screen.getByTestId('feynman-hub')).toHaveAttribute('data-semester-id', 'g4s2');
    expect(screen.getByTestId('feynman-hub-semester-badge')).toHaveTextContent('4下期中');
    expect(screen.getByTestId('feynman-hub-taught-count')).toHaveTextContent('已教懂 0 ∕ 22');
    expect(screen.getByTestId('feynman-hub-stamped-count')).toHaveTextContent('親子口說蓋章 0 ∕ 22');

    const cards = () => container.querySelectorAll('[data-testid^="feynman-lesson-card-"]');
    // 第 1 頁 12 堂（數 6 + 自 4 + 社前 2）
    expect(cards()).toHaveLength(12);
    expect(screen.getByTestId('feynman-lesson-card-feyn_g4s2_math_u1_mul')).toBeInTheDocument();
    expect(screen.getByTestId('feynman-lesson-card-feyn_g4s2_science_u2_metamorphosis')).toBeInTheDocument();

    // 第 2 頁 10 堂（社第 3 + 英 3 + 國 6）
    fireEvent.click(screen.getByTestId('btn-feynman-page-2'));
    expect(cards()).toHaveLength(10);
    expect(screen.getByTestId('feynman-lesson-card-feyn_g4s2_english_phonics')).toBeInTheDocument();
    expect(screen.getByTestId('feynman-lesson-card-feyn_g4s2_mandarin_l6')).toBeInTheDocument();

    // 五科篩選驗證：數 6（不出現 5 題補格卡）、自 4、社 3、英 3、國 6
    fireEvent.click(screen.getByTestId('feynman-filter-math'));
    expect(cards()).toHaveLength(6);
    expect(screen.queryByTestId('btn-feynman-math-next')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('feynman-filter-science'));
    expect(cards()).toHaveLength(4);
    fireEvent.click(screen.getByTestId('feynman-filter-social'));
    expect(cards()).toHaveLength(3);
    fireEvent.click(screen.getByTestId('feynman-filter-english'));
    expect(cards()).toHaveLength(3);
    fireEvent.click(screen.getByTestId('feynman-filter-mandarin'));
    expect(cards()).toHaveLength(6);

    expect(container.textContent).not.toMatch(ASCII_SLASH_NUM_RE);
    expect(container.textContent).not.toMatch(RED_CROSS_RE);
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);

    // 切回首頁再切回 4上期末，確認原 22 堂與舊紀錄 100% 完好
    fireEvent.click(screen.getByTestId('btn-feynman-back-lobby'));
    fireEvent.click(screen.getByTestId('semester-tab-g4s1'));
    expect(screen.getByTestId('home-feynman-progress')).toHaveTextContent('已教懂 1 ∕ 22');
    fireEvent.click(screen.getByTestId('btn-open-feynman-lab'));
    expect(screen.getByTestId('feynman-hub')).toHaveAttribute('data-semester-id', 'g4s1');
    expect(screen.getByTestId('feynman-lesson-card-math-u6-congruent')).toBeInTheDocument();
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBe(g4s1RawBefore);
  });

  it('g4s2 英語 Phonics 課堂：零自動播放、手動 SpeakButton 鎖定 en-US 且慢速小卡以 0.65 朗讀；數/自/社/國嚴格零語音控制', () => {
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

    // 預留 g4s1 sentinel 驗證寫入 g4s2 不污染 g4s1
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, '{"sentinel":"g4s1-progress"}');
    window.localStorage.setItem(
      FEYNMAN_STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        lessons: {
          'math-u6-congruent': { taught: true, parentStamped: true, updatedAt: '2026-01-01T00:00:00.000Z' },
        },
      })
    );
    const g4s1Before = window.localStorage.getItem(FEYNMAN_STORAGE_KEY);

    window.location.hash = '#/feynman/feyn_g4s2_english_phonics';
    const { container, unmount } = render(<App />);
    const lesson = getFeynmanLessonById('feyn_g4s2_english_phonics')!;

    expect(loadActiveSemesterId()).toBe('g4s2');
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-lesson-id', 'feyn_g4s2_english_phonics');
    expect(screen.getByTestId('english-speech-speed-toggle')).toBeInTheDocument();
    expect(container.querySelectorAll('button button')).toHaveLength(0);

    // 掛載零自動播放
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(speak).not.toHaveBeenCalled();

    // 手動點 Step 1 第 1 顆小喇叭：標準 0.90、en-US、純英文
    const stmtAudios = container.querySelectorAll<HTMLElement>('[data-testid^="feynman-stmt-audio-"]');
    expect(stmtAudios.length).toBe(3);
    fireEvent.click(stmtAudios[0]);
    act(() => {
      vi.advanceTimersByTime(SPEECH_CANCEL_BUFFER_MS);
    });
    expect(speak).toHaveBeenCalledTimes(1);
    const firstUtter = speak.mock.calls[0][0] as MockUtterance;
    expect(firstUtter.lang).toBe('en-US');
    expect(firstUtter.rate).toBe(ENGLISH_SPEECH_RATES.normal);
    expect(containsChineseChars(firstUtter.text)).toBe(false);

    // 走完 Step 1（先試錯檢查零破梗）-> Step 2 -> Step 3
    fireEvent.click(getTrueStmtBtn(container));
    fireEvent.click(screen.getByTestId('btn-feynman-step1-submit'));
    expect(screen.getByTestId('feynman-step1-feedback')).toBeVisible();
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '1');

    fireEvent.click(getMisconceptionBtn(container));
    fireEvent.click(screen.getByTestId('btn-feynman-step1-submit'));
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '2');

    fireEvent.click(getReasonBtn(container, true));
    fireEvent.click(screen.getByTestId('btn-feynman-step2-submit'));
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step2-solved', 'true');
    fireEvent.click(screen.getByTestId('btn-feynman-step2-submit'));
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '3');

    // 手動點 Step 3 Phonics 慢速小卡：鎖定 rate 0.65、en-US、純英文
    const chipBtns = container.querySelectorAll<HTMLElement>('[data-testid^="feynman-chip-audio-"]');
    expect(chipBtns).toHaveLength(lesson.englishChips!.length);
    fireEvent.click(chipBtns[0]);
    act(() => {
      vi.advanceTimersByTime(SPEECH_CANCEL_BUFFER_MS);
    });
    expect(speak).toHaveBeenCalledTimes(2);
    const slowUtter = speak.mock.calls[1][0] as MockUtterance;
    expect(slowUtter.lang).toBe('en-US');
    expect(slowUtter.rate).toBe(0.65);
    expect(containsChineseChars(slowUtter.text)).toBe(false);

    // 蓋章並驗證只寫入 g4s2_g4_math_lab_feynman_v1，完全不污染 g4s1
    fireEvent.click(screen.getByTestId('btn-feynman-stamp-parent'));
    const g4s2Key = getSemesterStorageKey('g4s2', FEYNMAN_STORAGE_KEY);
    expect(window.localStorage.getItem(g4s2Key)).toContain('feyn_g4s2_english_phonics');
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBe(g4s1Before);
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe('{"sentinel":"g4s1-progress"}');
    expect(getTaughtFeynmanCount(loadFeynmanStore(undefined, 'g4s2'), 'g4s2')).toBe(1);
    expect(getParentStampedFeynmanCount(loadFeynmanStore(undefined, 'g4s2'), 'g4s2')).toBe(1);
    unmount();

    // g4s2 數／自／社／國代表課堂嚴格零語音控制與零自動播放
    for (const id of [
      'feyn_g4s2_math_u1_mul',
      'feyn_g4s2_science_u1_buoyancy',
      'feyn_g4s2_social_u2_population',
      'feyn_g4s2_mandarin_l1',
      'feyn_g4s2_mandarin_l6',
    ] as const) {
      window.location.hash = `#/feynman/${id}`;
      const view = render(<App />);
      expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();
      expect(view.container.querySelectorAll('[data-testid*="-audio-"]')).toHaveLength(0);
      view.unmount();
    }
    expect(speak).toHaveBeenCalledTimes(2);
  });
});
