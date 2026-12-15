import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/App';
import {
  createEmptyAtlasSlots,
  evaluateAtlasPlacement,
  findPlacedOrderForCard,
  getMasteredAtlasCount,
  getNextVisualAtlasId,
  getTotalAtlasSlotCount,
  getVisualAtlasById,
  loadVisualAtlasStore,
  markVisualAtlasMastered,
  pickRandomChallengeAtlasId,
  placeAtlasCard,
  removeAtlasSlot,
  resetVisualAtlasStore,
  saveVisualAtlasStore,
  shuffleAtlasCards,
  VISUAL_ATLAS_CATALOG,
  VISUAL_ATLAS_STORAGE_KEY,
  VISUAL_ATLAS_SUBJECT_TABS,
  type AtlasRngFn,
} from '../../src/components/atlas';
import { FEYNMAN_STORAGE_KEY } from '../../src/components/feynman';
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

describe('visualAtlasEngine 純邏輯引擎測試（五科全覆蓋 11 張／63 槽、洗牌、槽位批改與向下相容儲存）', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('完整定義五科 11 張跨科空間記憶圖鑑（共 63 槽）且符合合規與課綱事實紅線', () => {
    expect(VISUAL_ATLAS_CATALOG.map((a) => [a.id, a.subject, a.nodes.length])).toEqual([
      ['social-u3-oldstreet', 'social', 6],
      ['social-u4-indigenous-map', 'social', 5],
      ['social-u4-seasonal-wheel', 'social', 5],
      ['science-u3-light-energy', 'science', 6],
      ['science-u4-circuit-compare', 'science', 6],
      ['english-u3-lost-found', 'english', 6],
      ['english-u4-classroom-map', 'english', 6],
      ['math-geo-number', 'math', 6],
      ['math-ops-charts', 'math', 5],
      ['mandarin-radical-microscope', 'mandarin', 6],
      ['mandarin-six-lessons-islands', 'mandarin', 6],
    ]);

    expect(VISUAL_ATLAS_CATALOG).toHaveLength(11);
    expect(getTotalAtlasSlotCount()).toBe(63);

    expect(VISUAL_ATLAS_SUBJECT_TABS).toEqual([
      { id: 'all', label: '全部', count: 11 },
      { id: 'math', label: '數學', count: 2 },
      { id: 'science', label: '自然', count: 2 },
      { id: 'social', label: '社會', count: 3 },
      { id: 'english', label: '英語', count: 2 },
      { id: 'mandarin', label: '國語', count: 2 },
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

      // 語音欄位嚴格分科隔離（僅英語圖鑑允許純英文 speechText；數／自／社／國嚴格為 undefined）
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
    expect(collectStrings(classroom).join(' ')).not.toContain("It's in the chair");
    expect(getNextVisualAtlasId('english-u4-classroom-map')).toBe('math-geo-number');
    expect(getNextVisualAtlasId('mandarin-six-lessons-islands')).toBe('social-u3-oldstreet');

    // 數學分數槽位嚴格附帶直式分數 segments
    const mathGeo = getVisualAtlasById('math-geo-number')!;
    const fracDenom = mathGeo.nodes.find((n) => n.id === 'fraction_denom_size')!;
    const fracConvert = mathGeo.nodes.find((n) => n.id === 'improper_mixed_convert')!;
    expect(fracDenom.memoryStorySegments?.some((s) => s.kind === 'fraction')).toBe(true);
    expect(fracConvert.memoryStorySegments?.some((s) => s.kind === 'fraction')).toBe(true);

    // 混搭底圖：社會 3＋英語 2＋國語雙島圖 1 共 6 張 JPG；自然 2＋數學 2＋國語顯微鏡 1 共 5 張純向量動態 SVG
    const illustrated = VISUAL_ATLAS_CATALOG.filter((a) => Boolean(a.illustrationFile));
    expect(illustrated.map((a) => a.illustrationFile)).toEqual([
      'social-u3-oldstreet.jpg',
      'social-u4-indigenous-map.jpg',
      'social-u4-seasonal-wheel.jpg',
      'english-u3-lost-found.jpg',
      'english-u4-classroom-map.jpg',
      'mandarin-six-lessons-islands.jpg',
    ]);
    for (const svgId of [
      'science-u3-light-energy',
      'science-u4-circuit-compare',
      'math-geo-number',
      'math-ops-charts',
      'mandarin-radical-microscope',
    ] as const) {
      expect(getVisualAtlasById(svgId)?.illustrationFile).toBeUndefined();
    }
  });

  it('shuffleAtlasCards 連續 100 輪與極端常數 RNG 皆絕不等於原始順序（涵蓋新增數學與國語 4 張）', () => {
    const rng = createSeededRng(20261215);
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

    slots = placeAtlasCard(atlas, slots, n0.id).slots;
    slots = placeAtlasCard(atlas, slots, n2.id).slots;
    slots = placeAtlasCard(atlas, slots, n1.id).slots;
    expect(slots[n0.id]).toBe(n0.id);
    expect(slots[n1.id]).toBe(n2.id);
    expect(slots[n2.id]).toBe(n1.id);
    expect(findPlacedOrderForCard(atlas, slots, n2.id)).toBe(2);

    expect(placeAtlasCard(atlas, slots, n2.id).placedSlotId).toBeNull();

    slots = placeAtlasCard(atlas, slots, n4.id, n4.id).slots;
    expect(slots[n4.id]).toBe(n4.id);
    expect(slots[n3.id]).toBeNull();

    const inc = evaluateAtlasPlacement(atlas, slots);
    expect(inc.passed).toBe(false);
    expect(inc.reasonKey).toBe('incomplete');
    expect(inc.missingCount).toBe(1);
    expect(inc.firstWrongSlotId).toBeNull();

    slots = placeAtlasCard(atlas, slots, n3.id).slots;
    const wrong = evaluateAtlasPlacement(atlas, slots);
    expect(wrong.passed).toBe(false);
    expect(wrong.reasonKey).toBe('wrong_order');
    expect(wrong.firstWrongSlotId).toBe(n1.id);
    expect(wrong.firstWrongOrder).toBe(2);
    expect(wrong.hintText).toBe(n1.spatialHint);

    slots = removeAtlasSlot(slots, n1.id);
    expect(slots[n1.id]).toBeNull();
    expect(slots[n2.id]).toBe(n1.id);
    expect(slots[n3.id]).toBe(n3.id);

    slots = removeAtlasSlot(slots, n2.id);
    slots = placeAtlasCard(atlas, slots, n1.id, n1.id).slots;
    slots = placeAtlasCard(atlas, slots, n2.id, n2.id).slots;
    const ok = evaluateAtlasPlacement(atlas, slots);
    expect(ok.passed).toBe(true);
    expect(ok.reasonKey).toBe('solved');
    expect(ok.correctCount).toBe(5);
  });

  it('100% 向下相容既有 7 張 localStorage 紀錄、支援隨機挑戰選題，且絕不碰主進度與費曼儲存鍵', () => {
    const progressSentinel = '{"schemaVersion":1,"units":{"math-4a-unit09":{}}}';
    const feynmanSentinel = '{"schemaVersion":1,"lessons":{"math-u9-fraction-denom":{"taught":true}}}';
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, progressSentinel);
    window.localStorage.setItem(FEYNMAN_STORAGE_KEY, feynmanSentinel);

    // 模擬升級前舊版 7 張圖鑑之本機紀錄
    const legacyStore = {
      schemaVersion: 1,
      atlases: {
        'social-u3-oldstreet': {
          mastered: true,
          completedCount: 3,
          bestAttempts: 1,
          lastCompletedAt: '2026-12-09T00:05:00Z',
        },
        'science-u4-circuit-compare': {
          mastered: true,
          completedCount: 2,
          bestAttempts: 2,
          lastCompletedAt: '2026-12-10T01:00:00Z',
        },
        'english-u3-lost-found': {
          mastered: true,
          completedCount: 1,
          bestAttempts: 1,
          lastCompletedAt: '2026-12-11T02:00:00Z',
        },
      },
    };
    window.localStorage.setItem(VISUAL_ATLAS_STORAGE_KEY, JSON.stringify(legacyStore));

    let store = loadVisualAtlasStore();
    expect(getMasteredAtlasCount(store)).toBe(3);
    expect(store.atlases['social-u3-oldstreet']?.completedCount).toBe(3);
    expect(store.atlases['science-u4-circuit-compare']?.bestAttempts).toBe(2);
    expect(store.atlases['english-u3-lost-found']?.mastered).toBe(true);

    // 隨機挑戰優先挑選未掌握之圖鑑
    for (let i = 0; i < 20; i++) {
      const picked = pickRandomChallengeAtlasId(store, createSeededRng(i + 1));
      expect(store.atlases[picked]?.mastered).not.toBe(true);
    }

    // 新增完成數學與國語圖鑑後，既有 3 張紀錄完好保留
    store = markVisualAtlasMastered(store, 'math-geo-number', 1, '2026-12-15T05:00:00Z');
    store = markVisualAtlasMastered(store, 'mandarin-six-lessons-islands', 2, '2026-12-15T05:10:00Z');
    saveVisualAtlasStore(store);

    const reloaded = loadVisualAtlasStore();
    expect(getMasteredAtlasCount(reloaded)).toBe(5);
    expect(reloaded.atlases['social-u3-oldstreet']?.completedCount).toBe(3);
    expect(reloaded.atlases['math-geo-number']?.bestAttempts).toBe(1);
    expect(reloaded.atlases['mandarin-six-lessons-islands']?.bestAttempts).toBe(2);

    // 全部 11 張掌握後，隨機挑戰仍安全從全 11 張回傳有效 ID
    let allMastered = reloaded;
    for (const atlas of VISUAL_ATLAS_CATALOG) {
      allMastered = markVisualAtlasMastered(allMastered, atlas.id, 1);
    }
    expect(getMasteredAtlasCount(allMastered)).toBe(11);
    expect(getVisualAtlasById(pickRandomChallengeAtlasId(allMastered, () => 0.5))).toBeDefined();

    // 重設圖鑑僅清圖鑑鍵，90 枚徽章主進度與 20 題費曼特訓室完好無缺
    resetVisualAtlasStore();
    expect(window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(progressSentinel);
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBe(feynmanSentinel);

    // 損毀資料安全降級
    window.localStorage.setItem(VISUAL_ATLAS_STORAGE_KEY, '{broken-json');
    expect(getMasteredAtlasCount(loadVisualAtlasStore())).toBe(0);
  });
});

describe('互動圖像記憶圖鑑 UI 與端對端整合測試（五科 11 張、4×3 大廳、直式分數、防破梗、零中文 TTS）', () => {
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

  it('首頁入口顯示 0 ∕ 11（保留 0 ∕ 90 與 0 ∕ 22）、大廳 6 科篩選與 4×3（11 卡＋第 12 格捷徑）與 <defs> ID 隔離', () => {
    const { container } = render(<App />);

    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('0 ∕ 90');
    expect(screen.getByTestId('home-feynman-progress')).toHaveTextContent('已教懂 0 ∕ 22');
    const entryBtn = screen.getByTestId('btn-open-visual-atlas');
    expect(entryBtn).toHaveTextContent('考前 3 分鐘：圖像記憶圖鑑');
    expect(entryBtn).toHaveTextContent('已完成 0 ∕ 11');

    // 進入圖鑑大廳
    fireEvent.click(entryBtn);
    expect(screen.getByTestId('visual-atlas-hub')).toBeInTheDocument();
    expect(screen.getByTestId('atlas-hub-progress')).toHaveTextContent('已完成 0 ∕ 11');
    expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();
    expect(container.querySelectorAll('button button')).toHaveLength(0);

    // 驗證頂部 6 顆科目篩選膠囊皆存在並可正確切換
    const filterNav = screen.getByTestId('atlas-subject-filter-nav');
    expect(filterNav.querySelectorAll('button')).toHaveLength(6);

    fireEvent.click(screen.getByTestId('atlas-filter-math'));
    expect(container.querySelectorAll('[data-testid^="atlas-card-"]').length).toBe(2);
    expect(screen.queryByTestId('atlas-hub-summary-card')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('atlas-filter-science'));
    expect(container.querySelectorAll('[data-testid^="atlas-card-"]').length).toBe(2);

    fireEvent.click(screen.getByTestId('atlas-filter-social'));
    expect(container.querySelectorAll('[data-testid^="atlas-card-"]').length).toBe(3);

    fireEvent.click(screen.getByTestId('atlas-filter-english'));
    expect(container.querySelectorAll('[data-testid^="atlas-card-"]').length).toBe(2);

    fireEvent.click(screen.getByTestId('atlas-filter-mandarin'));
    expect(container.querySelectorAll('[data-testid^="atlas-card-"]').length).toBe(2);

    // 回到「全部 11」：11 張圖譜卡（6 張 JPG 縮圖＋5 張 SVG 縮圖）＋第 12 格總進度／隨機挑戰捷徑卡
    fireEvent.click(screen.getByTestId('atlas-filter-all'));
    expect(container.querySelectorAll('[data-testid^="atlas-card-"]').length).toBe(11);
    expect(container.querySelectorAll('[data-testid^="atlas-thumb-img-"]').length).toBe(6);
    expect(container.querySelectorAll('[data-testid^="atlas-thumb-svg-"]').length).toBe(5);
    expect(screen.getByTestId('atlas-hub-summary-card')).toBeInTheDocument();
    expect(screen.getByTestId('btn-atlas-random-challenge')).toBeInTheDocument();

    // 驗證新增 3 支 SVG 元件皆使用 React useId() 隔離 <defs> ID，且大廳內零重複 ID、零 <title>
    const allSvgDefIds = Array.from(container.querySelectorAll('svg defs [id]')).map((el) => el.id);
    expect(new Set(allSvgDefIds).size).toBe(allSvgDefIds.length);
    expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);

    // 點擊第 12 格隨機挑戰按鈕可進入有效圖鑑舞台
    fireEvent.click(screen.getByTestId('btn-atlas-random-challenge'));
    expect(screen.getByTestId('visual-atlas-stage')).toBeInTheDocument();
  });

  it('完成社會圖鑑寫入 1 ∕ 11、首錯不洩答、零紅叉且主進度維持 0 ∕ 90', () => {
    window.location.hash = '#/atlas/social-u4-seasonal-wheel';
    const { container } = render(<App />);

    const stage = screen.getByTestId('visual-atlas-stage');
    expect(stage).toHaveAttribute('data-atlas-mode', 'study');
    expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);
    expect(container.textContent).not.toMatch(RED_CROSS_RE);

    fireEvent.click(screen.getByTestId('atlas-slot-qingming'));
    expect(screen.getByTestId('atlas-study-detail')).toHaveTextContent('清明節');
    expect(screen.getByTestId('atlas-study-detail')).toHaveTextContent('國曆節氣');

    fireEvent.click(screen.getByTestId('btn-atlas-start-quiz'));
    expect(stage).toHaveAttribute('data-atlas-mode', 'quiz');
    const wheel = getVisualAtlasById('social-u4-seasonal-wheel')!;
    const ids = wheel.nodes.map((n) => n.id);

    const wrongOrder = [ids[1], ids[0], ids[2], ids[3], ids[4]];
    for (const id of wrongOrder) {
      fireEvent.click(screen.getByTestId(`atlas-card-choice-${id}`));
    }

    for (const id of ids) {
      expect(screen.getByTestId(`atlas-card-choice-${id}`)).toBeDisabled();
      expect(screen.getByTestId(`atlas-card-choice-${id}`)).toHaveAttribute('data-placed', 'true');
      expect(screen.getByTestId(`atlas-slot-${id}`)).toHaveAttribute('data-flagged', 'false');
      expect(screen.getByTestId(`atlas-slot-${id}`)).toHaveAttribute('data-solved', 'false');
    }

    fireEvent.click(screen.getByTestId('btn-atlas-check'));
    expect(screen.getByTestId(`atlas-slot-${ids[0]}`)).toHaveAttribute('data-flagged', 'true');
    expect(screen.getByTestId(`atlas-slot-${ids[1]}`)).toHaveAttribute('data-flagged', 'false');
    expect(screen.getByTestId('atlas-feedback-bar')).toHaveTextContent('第 1 格');
    expect(container.textContent).not.toMatch(RED_CROSS_RE);

    fireEvent.click(screen.getByTestId(`atlas-slot-${ids[0]}`));
    expect(screen.getByTestId(`atlas-slot-${ids[0]}`)).toHaveAttribute('data-flagged', 'false');
    expect(screen.getByTestId(`atlas-slot-${ids[2]}`)).toHaveAttribute('data-placed-card', ids[2]);
    fireEvent.click(screen.getByTestId(`atlas-slot-${ids[1]}`));
    fireEvent.click(screen.getByTestId(`atlas-card-choice-${ids[0]}`));
    fireEvent.click(screen.getByTestId(`atlas-card-choice-${ids[1]}`));

    fireEvent.click(screen.getByTestId('btn-atlas-check'));
    expect(stage).toHaveAttribute('data-atlas-solved', 'true');
    expect(screen.getByTestId('atlas-feedback-bar')).toHaveTextContent('太棒了');

    fireEvent.click(screen.getByTestId('btn-atlas-back-hub'));
    expect(screen.getByTestId('atlas-hub-progress')).toHaveTextContent('已完成 1 ∕ 11');
    fireEvent.click(screen.getByTestId('btn-atlas-back-lobby'));
    expect(screen.getByTestId('home-atlas-progress')).toHaveTextContent('已完成 1 ∕ 11');
    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('0 ∕ 90');
  });

  it('新增數學 2 張：直式 <Fraction /> 零斜線分數、拼圖隱藏破梗文字、零中文 TTS 且完整過關持久化', () => {
    // 1. 圖譜 8：幾何＆數感圖解站（math-geo-number）
    window.location.hash = '#/atlas/math-geo-number';
    const { container, unmount } = render(<App />);

    expect(screen.getByTestId('visual-atlas-stage')).toHaveAttribute('data-atlas-subject', 'math');
    expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();
    expect(container.querySelectorAll('[data-testid^="atlas-study-speak-"]')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.textContent).not.toMatch(ASCII_SLASH_NUM_RE);
    expect(container.textContent).not.toMatch(RED_CROSS_RE);

    // 看圖模式點選分數槽位 5 與 6，驗證真正直式 <Fraction /> 元件渲染且零斜線分數
    fireEvent.click(screen.getByTestId('atlas-slot-fraction_denom_size'));
    expect(screen.getByTestId('atlas-study-detail').querySelectorAll('[data-testid="vertical-fraction"]').length).toBeGreaterThanOrEqual(4);
    fireEvent.click(screen.getByTestId('atlas-slot-improper_mixed_convert'));
    expect(screen.getByTestId('atlas-study-detail').querySelectorAll('[data-testid="vertical-fraction"]').length).toBeGreaterThanOrEqual(4);
    expect(container.textContent).not.toMatch(ASCII_SLASH_NUM_RE);

    // 看圖模式 SVG 發光且顯示輔助字 -> 拼圖中 data-lit="false" 且隱藏破梗文字 -> 拼對點亮
    const geoSvg = screen.getByTestId('svg-math-geo-number');
    expect(geoSvg).toHaveAttribute('data-lit', 'true');
    expect(geoSvg.textContent).toContain('1.5 ＝ 1.50 ＞ 1.25');

    fireEvent.click(screen.getByTestId('btn-atlas-start-quiz'));
    expect(screen.getByTestId('svg-math-geo-number')).toHaveAttribute('data-lit', 'false');
    expect(screen.getByTestId('svg-math-geo-number').textContent).not.toContain('三銳角');
    expect(screen.getByTestId('svg-math-geo-number').textContent).not.toContain('1.5 ＝ 1.50');
    expect(screen.getByTestId('svg-math-geo-number').textContent).not.toContain('5 ÷ 4');
    // 拼圖待選卡同樣以直式 <Fraction /> 渲染分數
    expect(screen.getByTestId('atlas-quiz-tray').querySelectorAll('[data-testid="vertical-fraction"]').length).toBeGreaterThanOrEqual(4);

    const geoSpec = getVisualAtlasById('math-geo-number')!;
    for (const node of geoSpec.nodes) {
      fireEvent.click(screen.getByTestId(`atlas-card-choice-${node.id}`));
    }
    fireEvent.click(screen.getByTestId('btn-atlas-check'));
    expect(screen.getByTestId('visual-atlas-stage')).toHaveAttribute('data-atlas-solved', 'true');
    expect(screen.getByTestId('svg-math-geo-number')).toHaveAttribute('data-lit', 'true');
    unmount();

    // 2. 圖譜 9：四則＆圖表避雷雷達（math-ops-charts）
    window.location.hash = '#/atlas/math-ops-charts';
    const r2 = render(<App />);
    expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();
    expect(r2.container.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);

    const opsSvg = screen.getByTestId('svg-math-ops-charts');
    expect(opsSvg).toHaveAttribute('data-lit', 'true');
    expect(opsSvg.textContent).toContain('先算括號內');

    fireEvent.click(screen.getByTestId('btn-atlas-start-quiz'));
    expect(screen.getByTestId('svg-math-ops-charts')).toHaveAttribute('data-lit', 'false');
    expect(screen.getByTestId('svg-math-ops-charts').textContent).not.toContain('先算括號內');
    expect(screen.getByTestId('svg-math-ops-charts').textContent).not.toContain('A − B − C');
    expect(screen.getByTestId('svg-math-ops-charts').textContent).not.toContain('比倍數必看實際數字');

    const opsSpec = getVisualAtlasById('math-ops-charts')!;
    for (const node of opsSpec.nodes) {
      fireEvent.click(screen.getByTestId(`atlas-card-choice-${node.id}`));
    }
    fireEvent.click(screen.getByTestId('btn-atlas-check'));
    expect(screen.getByTestId('visual-atlas-stage')).toHaveAttribute('data-atlas-solved', 'true');
    expect(screen.getByTestId('svg-math-ops-charts')).toHaveAttribute('data-lit', 'true');
    expect(getMasteredAtlasCount(loadVisualAtlasStore())).toBe(2);
  });

  it('新增國語 2 張：顯微鏡 SVG 防破梗且全對亮起、雙島繪本底圖正確載入且兩張皆嚴格零中文 TTS', () => {
    // 1. 圖譜 10：易錯部件＆多音字顯微鏡（mandarin-radical-microscope）
    window.location.hash = '#/atlas/mandarin-radical-microscope';
    const r1 = render(<App />);

    expect(screen.getByTestId('visual-atlas-stage')).toHaveAttribute('data-atlas-subject', 'mandarin');
    expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();
    expect(r1.container.querySelectorAll('[data-testid^="atlas-study-speak-"]')).toHaveLength(0);
    expect(r1.container.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);
    expect(r1.container.querySelectorAll('button button')).toHaveLength(0);

    const radSvg = screen.getByTestId('svg-mandarin-radical-microscope');
    expect(radSvg).toHaveAttribute('data-lit', 'true');
    expect(radSvg.textContent).toContain('欠');
    expect(radSvg.textContent).toContain('攵');
    expect(radSvg.textContent).toContain('L7');

    // 切入拼圖作答中：嚴格隱藏所有解答字、部件字與課號
    fireEvent.click(screen.getByTestId('btn-atlas-start-quiz'));
    const midQuizSvg = screen.getByTestId('svg-mandarin-radical-microscope');
    expect(midQuizSvg).toHaveAttribute('data-lit', 'false');
    for (const spoiler of ['欠', '攵', '頓', '純', '囪', '囟', '艹', '敬', '刀', '刁', '夂', '夊', 'L7', 'L12']) {
      expect(midQuizSvg.textContent, `拼圖作答中顯微鏡 SVG 不得破梗顯示「${spoiler}」`).not.toContain(spoiler);
    }

    const radSpec = getVisualAtlasById('mandarin-radical-microscope')!;
    for (const node of radSpec.nodes) {
      fireEvent.click(screen.getByTestId(`atlas-card-choice-${node.id}`));
    }
    fireEvent.click(screen.getByTestId('btn-atlas-check'));
    expect(screen.getByTestId('visual-atlas-stage')).toHaveAttribute('data-atlas-solved', 'true');
    expect(screen.getByTestId('svg-mandarin-radical-microscope')).toHaveAttribute('data-lit', 'true');
    expect(screen.getByTestId('svg-mandarin-radical-microscope').textContent).toContain('欠');
    r1.unmount();

    // 2. 圖譜 11：六課文體＆寫作策略雙島圖（mandarin-six-lessons-islands）
    window.location.hash = '#/atlas/mandarin-six-lessons-islands';
    const r2 = render(<App />);
    expect(screen.getByTestId('visual-atlas-stage')).toHaveAttribute('data-atlas-subject', 'mandarin');
    expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();
    expect(r2.container.querySelectorAll('[data-testid^="atlas-study-speak-"]')).toHaveLength(0);
    expect(r2.container.querySelectorAll('svg title, svg [title], [data-tooltip]')).toHaveLength(0);

    const backdropImg = screen.getByTestId('atlas-backdrop-img-mandarin-six-lessons-islands');
    expect(backdropImg).toHaveAttribute('src', expect.stringContaining('atlas/mandarin-six-lessons-islands.jpg'));

    // 點選其中一地標驗證重點內容
    fireEvent.click(screen.getByTestId('atlas-slot-l11_bottle_raft'));
    expect(screen.getByTestId('atlas-study-detail')).toHaveTextContent('反諷童話');
    expect(screen.getByTestId('atlas-study-detail')).toHaveTextContent('破折號');

    fireEvent.click(screen.getByTestId('btn-atlas-start-quiz'));
    const islandSpec = getVisualAtlasById('mandarin-six-lessons-islands')!;
    for (const node of islandSpec.nodes) {
      fireEvent.click(screen.getByTestId(`atlas-card-choice-${node.id}`));
    }
    fireEvent.click(screen.getByTestId('btn-atlas-check'));
    expect(screen.getByTestId('visual-atlas-stage')).toHaveAttribute('data-atlas-solved', 'true');
    expect(getMasteredAtlasCount(loadVisualAtlasStore())).toBe(2);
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

    act(() => {
      vi.advanceTimersByTime(120);
    });
    expect(speak).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('atlas-study-speak-under_desk'));
    act(() => {
      vi.advanceTimersByTime(SPEECH_CANCEL_BUFFER_MS);
    });
    expect(speak).toHaveBeenCalledTimes(1);
    const utter = speak.mock.calls[0][0] as MockUtterance;
    expect(utter.lang).toBe('en-US');
    expect(utter.rate).toBe(ENGLISH_SPEECH_RATES.normal);
    expect(utter.text).toContain('under the desk');

    fireEvent.click(screen.getByTestId('atlas-mode-quiz'));
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('[data-testid^="atlas-quiz-speak-"]')).toHaveLength(6);
    act(() => {
      vi.advanceTimersByTime(120);
    });
    expect(speak).toHaveBeenCalledTimes(1);
  });

  it('public/atlas 潔淨檢查：恰有 6 張繪本 JPG、零子目錄與零 __MACOSX，且自然 SVG 防破梗維持正常', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const atlasDir = path.resolve(process.cwd(), 'public', 'atlas');
    const entries = fs.readdirSync(atlasDir, { withFileTypes: true });

    // 零子目錄與零 __MACOSX 殘留
    expect(entries.filter((e) => e.isDirectory())).toHaveLength(0);
    expect(entries.map((e) => e.name).sort()).toEqual([
      'english-u3-lost-found.jpg',
      'english-u4-classroom-map.jpg',
      'mandarin-six-lessons-islands.jpg',
      'social-u3-oldstreet.jpg',
      'social-u4-indigenous-map.jpg',
      'social-u4-seasonal-wheel.jpg',
    ]);

    for (const atlas of VISUAL_ATLAS_CATALOG) {
      if (!atlas.illustrationFile) continue;
      const filePath = path.join(atlasDir, atlas.illustrationFile);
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
