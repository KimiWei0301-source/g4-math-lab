import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/App';
import {
  createEmptyAtlasSlots,
  evaluateAtlasPlacement,
  findPlacedOrderForCard,
  getMasteredAtlasCount,
  getNextVisualAtlasId,
  getVisualAtlasById,
  loadVisualAtlasStore,
  markVisualAtlasMastered,
  placeAtlasCard,
  removeAtlasSlot,
  resetVisualAtlasStore,
  saveVisualAtlasStore,
  shuffleAtlasCards,
  VISUAL_ATLAS_CATALOG,
  VISUAL_ATLAS_STORAGE_KEY,
  type AtlasRngFn,
} from '../../src/components/atlas';
import { PROGRESS_STORAGE_KEY } from '../../src/storage/progressStorage';
import {
  containsChineseChars,
  ENGLISH_SPEECH_RATES,
  resetEnglishSpeechStateForTests,
  SPEECH_CANCEL_BUFFER_MS,
} from '../../src/utils/englishSpeech';

function createSeededRng(seed: number): AtlasRngFn {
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

describe('visualAtlasEngine 純邏輯引擎測試（7 張圖鑑、洗牌、槽位批改與獨立儲存）', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('完整定義 7 張跨科空間記憶圖鑑（槽數 6/5/5/6/6/6/6）且符合合規與課綱事實紅線', () => {
    expect(VISUAL_ATLAS_CATALOG.map((a) => [a.id, a.subject, a.nodes.length])).toEqual([
      ['social-u3-oldstreet', 'social', 6],
      ['social-u4-indigenous-map', 'social', 5],
      ['social-u4-seasonal-wheel', 'social', 5],
      ['science-u3-light-energy', 'science', 6],
      ['science-u4-circuit-compare', 'science', 6],
      ['english-u3-lost-found', 'english', 6],
      ['english-u4-classroom-map', 'english', 6],
    ]);

    for (const atlas of VISUAL_ATLAS_CATALOG) {
      expect(getVisualAtlasById(atlas.id)).toBe(atlas);
      const ids = atlas.nodes.map((n) => n.id);
      expect(new Set(ids).size).toBe(atlas.nodes.length);
      expect(atlas.nodes.map((n) => n.order)).toEqual(atlas.nodes.map((_, i) => i + 1));

      // 文案零斜線數字／日期、零紅叉
      const joined = collectStrings(atlas).join(' ');
      expect(joined, `${atlas.id} 不得出現斜線數字或日期`).not.toMatch(ASCII_SLASH_NUM_RE);
      expect(joined, `${atlas.id} 不得出現紅叉符號`).not.toMatch(RED_CROSS_RE);

      // 語音欄位嚴格分科隔離
      for (const node of atlas.nodes) {
        if (atlas.subject === 'english') {
          expect(node.speechText && node.speechText.trim().length > 0).toBe(true);
          expect(containsChineseChars(node.speechText!)).toBe(false);
        } else {
          expect(node.speechText).toBeUndefined();
        }
      }
    }

    // 社會 U4 四季節慶輪明確區分清明節（solar_term 國曆節氣）與其餘 4 節（lunar 農曆）
    const wheel = getVisualAtlasById('social-u4-seasonal-wheel')!;
    const qingming = wheel.nodes.find((n) => n.id === 'qingming')!;
    expect(qingming.calendarKind).toBe('solar_term');
    expect(qingming.sublabel).toContain('國曆節氣');
    for (const n of wheel.nodes.filter((x) => x.id !== 'qingming')) {
      expect(n.calendarKind).toBe('lunar');
    }

    // 英語 U4 教室圖嚴格排除不自然的 in the chair
    const classroom = getVisualAtlasById('english-u4-classroom-map')!;
    expect(collectStrings(classroom).join(' ')).not.toContain('It\'s in the chair');
    expect(getNextVisualAtlasId('english-u4-classroom-map')).toBe('social-u3-oldstreet');

    // 路線 3 混搭底圖：社會 3 張＋英語 2 張對應 public/atlas/*.jpg 且自然 2 張維持精繪 SVG
    const illustrated = VISUAL_ATLAS_CATALOG.filter((a) => Boolean(a.illustrationFile));
    expect(illustrated.map((a) => a.illustrationFile)).toEqual([
      'social-u3-oldstreet.jpg',
      'social-u4-indigenous-map.jpg',
      'social-u4-seasonal-wheel.jpg',
      'english-u3-lost-found.jpg',
      'english-u4-classroom-map.jpg',
    ]);
    for (const sciId of ['science-u3-light-energy', 'science-u4-circuit-compare'] as const) {
      expect(getVisualAtlasById(sciId)?.illustrationFile).toBeUndefined();
    }
  });

  it('shuffleAtlasCards 連續 100 輪與極端常數 RNG 皆絕不等於原始順序', () => {
    const rng = createSeededRng(20261209);
    for (const atlas of VISUAL_ATLAS_CATALOG) {
      const origIds = atlas.nodes.map((n) => n.id);

      const constHigh = shuffleAtlasCards(atlas.nodes, () => 0.999999);
      expect(constHigh.map((n) => n.id)).not.toEqual(origIds);
      expect(constHigh.map((n) => n.id)).toEqual([...origIds.slice(1), origIds[0]]);

      const constZero = shuffleAtlasCards(atlas.nodes, () => 0);
      expect(constZero.map((n) => n.id)).not.toEqual(origIds);
      expect(new Set(constZero.map((n) => n.id)).size).toBe(origIds.length);

      for (let i = 0; i < 100; i++) {
        const shuffled = shuffleAtlasCards(atlas.nodes, rng);
        expect(shuffled.map((n) => n.id)).not.toEqual(origIds);
        expect(new Set(shuffled.map((n) => n.id)).size).toBe(origIds.length);
      }
    }
  });

  it('placeAtlasCard / removeAtlasSlot / evaluateAtlasPlacement 維持固定槽位不左移並回報最早錯位線索', () => {
    const atlas = getVisualAtlasById('social-u4-indigenous-map')!;
    const [n0, n1, n2, n3, n4] = atlas.nodes;
    let slots = createEmptyAtlasSlots(atlas);

    // 依序放入前 3 格（預設補最前空位）
    slots = placeAtlasCard(atlas, slots, n0.id).slots;
    slots = placeAtlasCard(atlas, slots, n2.id).slots;
    slots = placeAtlasCard(atlas, slots, n1.id).slots;
    expect(slots[n0.id]).toBe(n0.id);
    expect(slots[n1.id]).toBe(n2.id);
    expect(slots[n2.id]).toBe(n1.id);
    expect(findPlacedOrderForCard(atlas, slots, n2.id)).toBe(2);

    // 防止重複放入同一張卡
    expect(placeAtlasCard(atlas, slots, n2.id).placedSlotId).toBeNull();

    // 指定瞄準第 5 格放入 n4
    slots = placeAtlasCard(atlas, slots, n4.id, n4.id).slots;
    expect(slots[n4.id]).toBe(n4.id);
    expect(slots[n3.id]).toBeNull();

    // 未放滿 -> incomplete
    const inc = evaluateAtlasPlacement(atlas, slots);
    expect(inc.passed).toBe(false);
    expect(inc.reasonKey).toBe('incomplete');
    expect(inc.missingCount).toBe(1);
    expect(inc.firstWrongSlotId).toBeNull();

    // 補入最後 1 格 n3 -> 第 2 格起對調，回傳 firstWrongOrder = 2 與空間線索
    slots = placeAtlasCard(atlas, slots, n3.id).slots;
    const wrong = evaluateAtlasPlacement(atlas, slots);
    expect(wrong.passed).toBe(false);
    expect(wrong.reasonKey).toBe('wrong_order');
    expect(wrong.firstWrongSlotId).toBe(n1.id);
    expect(wrong.firstWrongOrder).toBe(2);
    expect(wrong.hintText).toBe(n1.spatialHint);

    // 退回第 2 格，第 3、4、5 格維持原位不左移
    slots = removeAtlasSlot(slots, n1.id);
    expect(slots[n1.id]).toBeNull();
    expect(slots[n2.id]).toBe(n1.id);
    expect(slots[n3.id]).toBe(n3.id);

    // 修正第 2、3 格 -> solved
    slots = removeAtlasSlot(slots, n2.id);
    slots = placeAtlasCard(atlas, slots, n1.id, n1.id).slots;
    slots = placeAtlasCard(atlas, slots, n2.id, n2.id).slots;
    const ok = evaluateAtlasPlacement(atlas, slots);
    expect(ok.passed).toBe(true);
    expect(ok.reasonKey).toBe('solved');
    expect(ok.correctCount).toBe(5);
  });

  it('獨立讀寫 g4_math_lab_visual_atlas_v1、容忍損毀 JSON 且絕不碰 g4_math_lab_progress_v1', () => {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, '{"schemaVersion":1,"units":{}}');

    let store = loadVisualAtlasStore();
    expect(getMasteredAtlasCount(store)).toBe(0);

    store = markVisualAtlasMastered(store, 'social-u3-oldstreet', 3, '2026-12-09T00:00:00Z');
    store = markVisualAtlasMastered(store, 'social-u3-oldstreet', 1, '2026-12-09T00:05:00Z');
    saveVisualAtlasStore(store);

    const reloaded = loadVisualAtlasStore();
    expect(getMasteredAtlasCount(reloaded)).toBe(1);
    expect(reloaded.atlases['social-u3-oldstreet']?.completedCount).toBe(2);
    expect(reloaded.atlases['social-u3-oldstreet']?.bestAttempts).toBe(1);

    // 重設圖鑑僅清圖鑑鍵，60 枚徽章主進度完好無缺
    resetVisualAtlasStore();
    expect(window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(
      '{"schemaVersion":1,"units":{}}'
    );

    // 損毀資料安全降級
    window.localStorage.setItem(VISUAL_ATLAS_STORAGE_KEY, '{broken-json');
    expect(getMasteredAtlasCount(loadVisualAtlasStore())).toBe(0);
  });
});

describe('互動圖像記憶圖鑑 UI 與端對端整合測試（App 路由、雙模式、零紅叉、語音隔離）', () => {
  const originalSynth = window.speechSynthesis;
  const originalUtterance = globalThis.SpeechSynthesisUtterance;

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

  it('首頁入口顯示 0 ∕ 7（保留 0 ∕ 60）、進圖鑑大廳篩選、完成社會圖鑑寫入 1 ∕ 7 且無語音控制項與零紅叉', () => {
    const { container } = render(<App />);

    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('0 ∕ 60');
    const entryBtn = screen.getByTestId('btn-open-visual-atlas');
    expect(entryBtn).toHaveTextContent('考前 3 分鐘：圖像記憶圖鑑');
    expect(entryBtn).toHaveTextContent('已完成 0 ∕ 7');

    // 進入圖鑑大廳
    fireEvent.click(entryBtn);
    expect(screen.getByTestId('visual-atlas-hub')).toBeInTheDocument();
    expect(screen.getByTestId('atlas-hub-progress')).toHaveTextContent('已完成 0 ∕ 7');
    expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();

    // 篩選社會 / 自然 / 英語
    fireEvent.click(screen.getByTestId('atlas-filter-social'));
    expect(container.querySelectorAll('[data-testid^="atlas-card-"]').length).toBe(3);
    fireEvent.click(screen.getByTestId('atlas-filter-science'));
    expect(container.querySelectorAll('[data-testid^="atlas-card-"]').length).toBe(2);
    fireEvent.click(screen.getByTestId('atlas-filter-english'));
    expect(container.querySelectorAll('[data-testid^="atlas-card-"]').length).toBe(2);
    fireEvent.click(screen.getByTestId('atlas-filter-all'));
    expect(container.querySelectorAll('[data-testid^="atlas-card-"]').length).toBe(7);
    expect(container.querySelectorAll('[data-testid^="atlas-thumb-img-"]').length).toBe(5);
    expect(container.querySelectorAll('[data-testid^="atlas-thumb-svg-"]').length).toBe(2);
    expect(
      getVisualAtlasById('english-u4-classroom-map')?.nodes.find((n) => n.id === 'phonics_magic_oe')
        ?.sublabel
    ).toBe('not ➔ note');

    // 進入社會 U4 四季節慶時鐘輪
    fireEvent.click(screen.getByTestId('atlas-card-social-u4-seasonal-wheel'));
    const stage = screen.getByTestId('visual-atlas-stage');
    expect(stage).toHaveAttribute('data-atlas-mode', 'study');
    expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);
    expect(container.textContent).not.toMatch(RED_CROSS_RE);

    // 看圖模式點選清明節熱點，確認清楚標示國曆節氣
    fireEvent.click(screen.getByTestId('atlas-slot-qingming'));
    expect(screen.getByTestId('atlas-study-detail')).toHaveTextContent('清明節');
    expect(screen.getByTestId('atlas-study-detail')).toHaveTextContent('國曆節氣');

    // 切換至考前拼圖模式
    fireEvent.click(screen.getByTestId('btn-atlas-start-quiz'));
    expect(stage).toHaveAttribute('data-atlas-mode', 'quiz');
    const wheel = getVisualAtlasById('social-u4-seasonal-wheel')!;
    const ids = wheel.nodes.map((n) => n.id);

    // 故意排入錯誤順序（前兩格互換）
    const wrongOrder = [ids[1], ids[0], ids[2], ids[3], ids[4]];
    for (const id of wrongOrder) {
      fireEvent.click(screen.getByTestId(`atlas-card-choice-${id}`));
    }

    // 已用卡片原地灰化停用，且按「檢查拼圖！」前絕無提前標記對錯
    for (const id of ids) {
      expect(screen.getByTestId(`atlas-card-choice-${id}`)).toBeDisabled();
      expect(screen.getByTestId(`atlas-card-choice-${id}`)).toHaveAttribute('data-placed', 'true');
      expect(screen.getByTestId(`atlas-slot-${id}`)).toHaveAttribute('data-flagged', 'false');
      expect(screen.getByTestId(`atlas-slot-${id}`)).toHaveAttribute('data-solved', 'false');
    }

    // 檢查拼圖 -> 僅第 1 格亮起溫和琥珀框＋空間線索，零紅叉
    fireEvent.click(screen.getByTestId('btn-atlas-check'));
    expect(screen.getByTestId(`atlas-slot-${ids[0]}`)).toHaveAttribute('data-flagged', 'true');
    expect(screen.getByTestId(`atlas-slot-${ids[1]}`)).toHaveAttribute('data-flagged', 'false');
    expect(screen.getByTestId('atlas-feedback-bar')).toHaveTextContent('第 1 格');
    expect(container.textContent).not.toMatch(RED_CROSS_RE);

    // 點第 1、2 格退回（琥珀框清除且第 3 格留在原位）並改放正解
    fireEvent.click(screen.getByTestId(`atlas-slot-${ids[0]}`));
    expect(screen.getByTestId(`atlas-slot-${ids[0]}`)).toHaveAttribute('data-flagged', 'false');
    expect(screen.getByTestId(`atlas-slot-${ids[2]}`)).toHaveAttribute('data-placed-card', ids[2]);
    fireEvent.click(screen.getByTestId(`atlas-slot-${ids[1]}`));
    fireEvent.click(screen.getByTestId(`atlas-card-choice-${ids[0]}`));
    fireEvent.click(screen.getByTestId(`atlas-card-choice-${ids[1]}`));

    // 再次檢查 -> 全部放對並持久化為 1 ∕ 7
    fireEvent.click(screen.getByTestId('btn-atlas-check'));
    expect(stage).toHaveAttribute('data-atlas-solved', 'true');
    expect(screen.getByTestId('atlas-feedback-bar')).toHaveTextContent('太棒了');

    // 回到圖鑑大廳與首頁，進度同步更新為 1 ∕ 7，且全站徽章維持 0 ∕ 60
    fireEvent.click(screen.getByTestId('btn-atlas-back-hub'));
    expect(screen.getByTestId('atlas-hub-progress')).toHaveTextContent('已完成 1 ∕ 7');
    fireEvent.click(screen.getByTestId('btn-atlas-back-lobby'));
    expect(screen.getByTestId('home-atlas-progress')).toHaveTextContent('已完成 1 ∕ 7');
    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('0 ∕ 60');
  });

  it('英語圖鑑掛載零自動播放、具備語速切換鍵與非巢狀 sibling 小喇叭，且手動點擊以 0.90 語速發音', () => {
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

    window.location.hash = '#/atlas/english-u4-classroom-map';
    const { container } = render(<App />);

    expect(screen.getByTestId('visual-atlas-stage')).toHaveAttribute(
      'data-atlas-id',
      'english-u4-classroom-map'
    );
    expect(screen.getByTestId('english-speech-speed-toggle')).toBeInTheDocument();
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('[data-testid^="atlas-study-speak-"]')).toHaveLength(6);

    // 掛載零自動播放
    act(() => {
      vi.advanceTimersByTime(120);
    });
    expect(speak).not.toHaveBeenCalled();

    // 手動點擊 under_desk 旁獨立小喇叭 -> en-US @ 0.90
    fireEvent.click(screen.getByTestId('atlas-study-speak-under_desk'));
    act(() => {
      vi.advanceTimersByTime(SPEECH_CANCEL_BUFFER_MS);
    });
    expect(speak).toHaveBeenCalledTimes(1);
    const utter = speak.mock.calls[0][0] as MockUtterance;
    expect(utter.lang).toBe('en-US');
    expect(utter.rate).toBe(ENGLISH_SPEECH_RATES.normal);
    expect(utter.text).toContain('under the desk');

    // 切到拼圖模式同樣有 6 顆非巢狀 sibling 小喇叭且無自動播放
    fireEvent.click(screen.getByTestId('atlas-mode-quiz'));
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('[data-testid^="atlas-quiz-speak-"]')).toHaveLength(6);
    act(() => {
      vi.advanceTimersByTime(120);
    });
    expect(speak).toHaveBeenCalledTimes(1);
  });

  it('路線 3：public/atlas 存在 5 張底圖 JPG，且自然 2 張精繪 SVG 於拼圖作答中熄滅微光並隱藏破梗字、拼對後點亮', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    for (const atlas of VISUAL_ATLAS_CATALOG) {
      if (!atlas.illustrationFile) continue;
      const filePath = path.resolve(process.cwd(), 'public', 'atlas', atlas.illustrationFile);
      expect(fs.existsSync(filePath), `缺少繪本底圖 ${atlas.illustrationFile}`).toBe(true);
      expect(fs.statSync(filePath).size).toBeGreaterThan(10000);
    }

    // 自然 U4 串並聯電路：看圖亮起且顯示輔助字 -> 拼圖中 data-lit="false" 且隱藏破梗字 -> 拼對亮起
    window.location.hash = '#/atlas/science-u4-circuit-compare';
    const { container } = render(<App />);
    const circuitSvg = screen.getByTestId('svg-science-u4-circuit-compare');
    expect(circuitSvg).toHaveAttribute('data-lit', 'true');
    expect(container.textContent).toContain('單圈串聯微亮');
    expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);

    fireEvent.click(screen.getByTestId('btn-atlas-start-quiz'));
    expect(screen.getByTestId('svg-science-u4-circuit-compare')).toHaveAttribute('data-lit', 'false');
    expect(container.textContent).not.toContain('單圈串聯微亮');
    expect(container.textContent).not.toContain('正接負成一排');

    const sci4 = getVisualAtlasById('science-u4-circuit-compare')!;
    for (const node of sci4.nodes) {
      fireEvent.click(screen.getByTestId(`atlas-card-choice-${node.id}`));
    }
    fireEvent.click(screen.getByTestId('btn-atlas-check'));
    expect(screen.getByTestId('svg-science-u4-circuit-compare')).toHaveAttribute('data-lit', 'true');
  });
});
