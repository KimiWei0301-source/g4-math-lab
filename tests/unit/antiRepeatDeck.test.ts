import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearDeck,
  drawFreshItems,
  generateFreshProcedural,
  getDeckSnapshot,
  RECENT_DECKS_STORAGE_KEY,
  resetRecentDecks,
  type DeckStorageAdapter,
} from '../../src/utils/antiRepeatDeck';

// Visual Atlas & Feynman Lab
import {
  createEmptyVisualAtlasStore,
  pickRandomChallengeAtlasId,
  VISUAL_ATLAS_CATALOG,
} from '../../src/components/atlas/visualAtlasEngine';
import {
  createEmptyFeynmanStore,
  FEYNMAN_LESSONS,
  pickRecommendedFeynmanLessonId,
  type FeynmanLessonId,
} from '../../src/components/feynman/feynmanEngine';

// Math (6 hubs: U6–U10 + Deep Thinking)
import {
  generateUnit06Stage1Round,
  generateUnit06Stage2Round,
  generateUnit06Stage3Round,
  generateUnit06Stage4Round,
  generateUnit06Stage5DynamicRound,
} from '../../src/units/math-4a-unit06/utils/unit06QuestionGenerator';
import {
  generateUnit07Stage1Round,
  generateUnit07Stage2Round,
  generateUnit07Stage3Round,
  generateUnit07Stage4Round,
  generateUnit07Stage5DynamicRound,
} from '../../src/units/math-4a-unit07/utils/unit07QuestionGenerator';
import {
  generateUnit08Stage1Round,
  generateUnit08Stage2Round,
  generateUnit08Stage3Round,
  generateUnit08Stage4Round,
  generateUnit08Stage5DynamicRound,
} from '../../src/units/math-4a-unit08/utils/unit08QuestionGenerator';
import {
  generateStage1Round as generateUnit09Stage1Round,
  generateStage2Round as generateUnit09Stage2Round,
  generateStage3Round as generateUnit09Stage3Round,
  generateStage4Round as generateUnit09Stage4Round,
  generateUnit09Stage5DynamicRound,
} from '../../src/units/math-4a-unit09/utils/questionGenerator';
import {
  generateUnit10Stage1Round,
  generateUnit10Stage2Round,
  generateUnit10Stage3Round,
  generateUnit10Stage4Round,
  generateUnit10Stage5DynamicRound,
} from '../../src/units/math-4a-unit10/utils/unit10QuestionGenerator';
import {
  generateDeepStage1Round,
  generateDeepStage2Round,
  generateDeepStage3Round,
  generateDeepStage4Round,
  generateDeepStage5Round,
} from '../../src/units/math-4a-deep-thinking/utils/deepThinkingGenerator';

// Science (2 hubs: U3–U4)
import {
  generateScienceStage1Round,
  generateScienceStage2Round,
  generateScienceStage3Round,
  generateScienceStage4Round,
  generateScienceUnit03Stage5DynamicRound,
} from '../../src/units/science-4a-unit03/utils/scienceUnit03Generator';
import {
  generateScienceUnit04Stage1Round,
  generateScienceUnit04Stage2Round,
  generateScienceUnit04Stage3Round,
  generateScienceUnit04Stage4Round,
  generateScienceUnit04Stage5DynamicRound,
} from '../../src/units/science-4a-unit04/utils/scienceUnit04Generator';

// Social (2 hubs: U3–U4)
import {
  generateSocialStage1Round,
  generateSocialStage2Round,
  generateSocialStage3Round,
  generateSocialStage4Round,
  generateSocialUnit03Stage5DynamicRound,
} from '../../src/units/social-4a-unit03/utils/socialUnit03Generator';
import {
  generateSocialU4Stage1Round,
  generateSocialU4Stage2Round,
  generateSocialU4Stage3Round,
  generateSocialU4Stage4Round,
  generateSocialUnit04Stage5DynamicRound,
} from '../../src/units/social-4a-unit04/utils/socialUnit04Generator';

// English (2 hubs: U3–U4)
import {
  generateEng3Stage1Round,
  generateEng3Stage2Round,
  generateEng3Stage3Round,
  generateEng3Stage4Round,
  generateEng3Stage5DynamicRound,
} from '../../src/units/english-4a-unit03/utils/englishUnit03Generator';
import {
  generateEng4Stage1Round,
  generateEng4Stage2Round,
  generateEng4Stage3Round,
  generateEng4Stage4Round,
  generateEng4Stage5DynamicRound,
} from '../../src/units/english-4a-unit04/utils/englishUnit04Generator';

// Mandarin (6 hubs: L07–L12)
import {
  generateStage1Round as generateL07Stage1Round,
  generateStage2Round as generateL07Stage2Round,
  generateStage3Round as generateL07Stage3Round,
  generateStage4Round as generateL07Stage4Round,
  generateMandarinL07Stage5Round,
} from '../../src/units/mandarin-4a-l07/mandarinL07Engine';
import {
  generateL08Stage1Round,
  generateL08Stage2Round,
  generateL08Stage3Round,
  generateL08Stage4Round,
  generateMandarinL08Stage5Round,
} from '../../src/units/mandarin-4a-l08/mandarinL08Engine';
import {
  generateL09Stage1Round,
  generateL09Stage2Round,
  generateL09Stage3Round,
  generateL09Stage4Round,
  generateMandarinL09Stage5Round,
} from '../../src/units/mandarin-4a-l09/mandarinL09Engine';
import {
  generateL10Stage1Round,
  generateL10Stage2Round,
  generateL10Stage3Round,
  generateL10Stage4Round,
  generateMandarinL10Stage5Round,
} from '../../src/units/mandarin-4a-l10/mandarinL10Engine';
import {
  generateMandarinL11Stage1Round,
  generateMandarinL11Stage2Round,
  generateMandarinL11Stage3Round,
  generateMandarinL11Stage4Round,
  generateMandarinL11Stage5Round,
} from '../../src/units/mandarin-4a-l11/mandarinL11Engine';
import {
  generateMandarinL12Stage1Round,
  generateMandarinL12Stage2Round,
  generateMandarinL12Stage3Round,
  generateMandarinL12Stage4Round,
  generateMandarinL12Stage5Round,
} from '../../src/units/mandarin-4a-l12/mandarinL12Engine';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function countOverlap(a: readonly string[], b: readonly string[]): number {
  const setB = new Set(b);
  return a.filter((item) => setB.has(item)).length;
}

function extractItemKey(item: unknown): string {
  if (item && typeof item === 'object') {
    const rec = item as Record<string, unknown>;
    if (typeof rec.signature === 'string' && rec.signature.length > 0) return rec.signature;
    if (typeof rec.id === 'string' && rec.id.length > 0) return rec.id;
    if (typeof rec.word === 'string' && rec.word.length > 0) return rec.word;
    if (typeof rec.wordId === 'string' && rec.wordId.length > 0) return rec.wordId;
    if (typeof rec.prompt === 'string' && rec.prompt.length > 0) return rec.prompt;
  }
  return JSON.stringify(item);
}

function extractRoundItemKeys(round: unknown): string[] {
  if (Array.isArray(round)) {
    return round.map(extractItemKey);
  }
  if (round && typeof round === 'object') {
    const rec = round as Record<string, unknown>;
    for (const field of ['tasks', 'questions', 'items', 'cards', 'puzzles', 'cases', 'slots', 'entries']) {
      const val = rec[field];
      if (Array.isArray(val) && val.length > 0) {
        return val.map(extractItemKey);
      }
    }
    // 複合式關卡物件（例如國語 L07–L10 第 3、4 關包含多組任務陣列或單一任務物件）
    const collected: string[] = [];
    for (const [k, val] of Object.entries(rec)) {
      if (k === 'signature') continue;
      if (Array.isArray(val) && val.length > 0) {
        val.forEach((item) => collected.push(extractItemKey(item)));
      } else if (
        val &&
        typeof val === 'object' &&
        ('id' in (val as Record<string, unknown>) ||
          'signature' in (val as Record<string, unknown>))
      ) {
        collected.push(extractItemKey(val));
      }
    }
    if (collected.length > 0) return collected;
    if (typeof rec.signature === 'string' && rec.signature.length > 0) {
      return [rec.signature];
    }
  }
  return [JSON.stringify(round)];
}

function extractStage5Signature(round: unknown): string {
  if (Array.isArray(round)) {
    return round.map(extractItemKey).join('|');
  }
  if (round && typeof round === 'object') {
    const rec = round as Record<string, unknown>;
    if (typeof rec.signature === 'string' && rec.signature.length > 0) {
      return rec.signature;
    }
    const parts: string[] = [];
    for (const field of ['newTask', 'classicTask', 'decisionTask', 'step1', 'step2', 'step3', 'slots']) {
      if (rec[field] !== undefined) {
        parts.push(
          Array.isArray(rec[field])
            ? (rec[field] as unknown[]).map(extractItemKey).join(',')
            : extractItemKey(rec[field])
        );
      }
    }
    if (parts.length > 0) return parts.join('|');
  }
  return JSON.stringify(round);
}

describe('共用防膩抽題引擎 antiRepeatDeck 壓力與容錯測試', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks();
  });

  it('drawFreshItems 100 輪壓力測試：當 pool.length >= count * 2 時，相鄰兩輪重疊題數嚴格為 0', () => {
    const scenarios = [
      { poolSize: 8, count: 4 },
      { poolSize: 6, count: 3 },
      { poolSize: 9, count: 4 },
      { poolSize: 10, count: 4 },
      { poolSize: 12, count: 4 },
      { poolSize: 2, count: 1 },
    ];

    scenarios.forEach(({ poolSize, count }, idx) => {
      const deckKey = `stress-deck-${poolSize}-${count}`;
      const pool = Array.from({ length: poolSize }, (_, i) => ({ id: `q-${i + 1}` }));
      const rng = createSeededRng(20260001 + idx * 97);

      let prevIds: string[] = [];
      const allVisited = new Set<string>();

      for (let round = 0; round < 100; round += 1) {
        const drawn = drawFreshItems({
          deckKey,
          pool,
          getId: (item) => item.id,
          count,
          rng,
        });
        expect(drawn).toHaveLength(count);
        const ids = drawn.map((item) => item.id);
        expect(new Set(ids).size).toBe(count);

        if (prevIds.length > 0) {
          expect(countOverlap(prevIds, ids)).toBe(0);
        }
        prevIds = ids;
        ids.forEach((id) => allVisited.add(id));
      }

      // 100 輪後必完整走過題庫所有題目
      expect(allVisited.size).toBe(poolSize);
    });
  });

  it('drawFreshItems 牌庫耗盡與優雅回退：pool < 2*count 時最小化重疊且永不崩潰', () => {
    const pool = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }));
    const rng = createSeededRng(20260111);

    const r1 = drawFreshItems({ deckKey: 'small-5-4', pool, getId: (x) => x.id, count: 4, rng });
    const r2 = drawFreshItems({ deckKey: 'small-5-4', pool, getId: (x) => x.id, count: 4, rng });
    expect(r1).toHaveLength(4);
    expect(r2).toHaveLength(4);
    // 第 1 輪未抽到的那 1 題，在第 2 輪必須優先被抽出（重疊數為 3 而非 4）
    const r1Ids = r1.map((x) => x.id);
    const r2Ids = r2.map((x) => x.id);
    const missingFromR1 = pool.find((x) => !r1Ids.includes(x.id))!.id;
    expect(r2Ids).toContain(missingFromR1);
    expect(countOverlap(r1Ids, r2Ids)).toBe(3);

    // 邊界輸入：count=0、空池、超過池長、重複 ID、極端 rng
    expect(drawFreshItems({ deckKey: 'edge-zero', pool, getId: (x) => x.id, count: 0 })).toEqual(
      []
    );
    expect(
      drawFreshItems({ deckKey: 'edge-empty', pool: [], getId: (x: { id: string }) => x.id, count: 4 })
    ).toEqual([]);
    const dupPool = [{ id: 'x' }, { id: 'x' }, { id: 'y' }];
    const overDrawn = drawFreshItems({
      deckKey: 'edge-dup',
      pool: dupPool,
      getId: (x) => x.id,
      count: 5,
      rng: () => Number.NaN,
    });
    expect(overDrawn.map((x) => x.id).sort()).toEqual(['x', 'y']);
  });

  it('generateFreshProcedural 壓力與防無窮迴圈測試：單輪與跨輪去重，超時安全回退', () => {
    const rng = createSeededRng(20260222);
    let prevSigs: string[] = [];

    for (let round = 0; round < 50; round += 1) {
      const items = generateFreshProcedural<{ a: number; b: number; sig: string }>({
        deckKey: 'proc-math-demo',
        count: 4,
        rng,
        getSignature: (x) => x.sig,
        generator: (r) => {
          const a = Math.floor(r() * 50) + 1;
          const b = Math.floor(r() * 50) + 1;
          return { a, b, sig: `${a}+${b}` };
        },
      });
      expect(items).toHaveLength(4);
      const sigs = items.map((x) => x.sig);
      expect(new Set(sigs).size).toBe(4);
      if (prevSigs.length > 0) {
        expect(countOverlap(prevSigs, sigs)).toBe(0);
      }
      prevSigs = sigs;
    }

    // 模擬極小簽章空間（僅 2 種可能），驗證於 maxAttemptsPerItem 內安全收斂絕不卡死
    let toggle = 0;
    const bounded = generateFreshProcedural<{ sig: string }>({
      deckKey: 'proc-tiny-space',
      count: 4,
      maxAttemptsPerItem: 6,
      getSignature: (x) => x.sig,
      generator: () => {
        toggle += 1;
        return { sig: toggle % 2 === 0 ? 'even' : 'odd' };
      },
    });
    expect(bounded).toHaveLength(4);
    expect(new Set(bounded.map((x) => x.sig)).size).toBe(2);

    // 巢狀持久化回歸測試：generateFreshProcedural 內部呼叫 drawFreshItems 時子牌庫歷史不得被覆蓋
    const subPool = Array.from({ length: 6 }, (_, i) => ({ id: `sub-${i + 1}` }));
    const [nestedR1] = generateFreshProcedural<{ ids: string[] }>({
      deckKey: 'nested-outer',
      count: 1,
      rng,
      getSignature: (x) => x.ids.join('|'),
      generator: (r) => ({
        ids: drawFreshItems({
          deckKey: 'nested-inner',
          pool: subPool,
          getId: (item) => item.id,
          count: 3,
          rng: r,
        }).map((item) => item.id),
      }),
    });
    const [nestedR2] = generateFreshProcedural<{ ids: string[] }>({
      deckKey: 'nested-outer',
      count: 1,
      rng,
      getSignature: (x) => x.ids.join('|'),
      generator: (r) => ({
        ids: drawFreshItems({
          deckKey: 'nested-inner',
          pool: subPool,
          getId: (item) => item.id,
          count: 3,
          rng: r,
        }).map((item) => item.id),
      }),
    });
    expect(countOverlap(nestedR1.ids, nestedR2.ids)).toBe(0);
    expect(getDeckSnapshot('nested-inner')?.lastRoundIds).toEqual(nestedR2.ids);
  });

  it('localStorage 損毀 JSON 容錯、拋錯記憶體回退與既有 4 鍵 100% 隔離保證', () => {
    const EXISTING_KEYS: Record<string, string> = {
      g4_math_lab_progress_v1: JSON.stringify({ schemaVersion: 1, units: { u6: { stars: 3 } } }),
      g4_math_lab_visual_atlas_v1: JSON.stringify({ schemaVersion: 1, atlases: { a1: true } }),
      g4_math_lab_feynman_v1: JSON.stringify({ schemaVersion: 1, lessons: { f1: true } }),
      g4_math_lab_english_speech_speed_v1: '0.85',
    };

    for (const [k, v] of Object.entries(EXISTING_KEYS)) {
      window.localStorage.setItem(k, v);
    }

    // 寫入損毀 JSON 與錯誤版本資料到 g4_math_lab_recent_decks_v1
    window.localStorage.setItem(RECENT_DECKS_STORAGE_KEY, '{corrupted_json!!!');
    const pool = Array.from({ length: 8 }, (_, i) => ({ id: `item-${i}` }));
    const rng = createSeededRng(20260333);

    const r1 = drawFreshItems({ deckKey: 'iso-deck', pool, getId: (x) => x.id, count: 4, rng });
    expect(r1).toHaveLength(4);
    expect(getDeckSnapshot('iso-deck')?.lastRoundIds).toEqual(r1.map((x) => x.id));

    // clearDeck 僅清除單一牌庫，不影響其他牌庫與既有 4 鍵
    drawFreshItems({ deckKey: 'other-deck', pool, getId: (x) => x.id, count: 4, rng });
    clearDeck('iso-deck');
    expect(getDeckSnapshot('iso-deck')).toBeNull();
    expect(getDeckSnapshot('other-deck')).not.toBeNull();

    // resetRecentDecks 僅清除 g4_math_lab_recent_decks_v1
    resetRecentDecks();
    expect(window.localStorage.getItem(RECENT_DECKS_STORAGE_KEY)).toBeNull();

    // 嚴格比對既有 4 個鍵完全未變動
    for (const [k, v] of Object.entries(EXISTING_KEYS)) {
      expect(window.localStorage.getItem(k)).toBe(v);
    }

    // 模擬完全拋錯的 storage（無痕／配額鎖定），自動退回記憶體且仍防相鄰重複
    const brokenStorage: DeckStorageAdapter = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {
        throw new Error('SecurityError');
      },
    };
    const m1 = drawFreshItems({
      deckKey: 'mem-fallback',
      pool,
      getId: (x) => x.id,
      count: 4,
      rng,
      storage: brokenStorage,
    });
    const m2 = drawFreshItems({
      deckKey: 'mem-fallback',
      pool,
      getId: (x) => x.id,
      count: 4,
      rng,
      storage: brokenStorage,
    });
    expect(countOverlap(m1.map((x) => x.id), m2.map((x) => x.id))).toBe(0);
  });
});

describe('全站五科 18 大館 ＋ 視覺圖鑑 ＋ 費曼學習法 防膩不重複與題庫下限自動化稽核', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks();
  });

  it('視覺圖鑑（11 張）與費曼學習法（22 講）推薦引擎接入防膩抽題：連抽不重複', () => {
    const rng = createSeededRng(20260401);
    const atlasStore = createEmptyVisualAtlasStore();
    const drawnAtlases = new Set<string>();
    let prevAtlas = '';

    for (let i = 0; i < VISUAL_ATLAS_CATALOG.length; i += 1) {
      const id = pickRandomChallengeAtlasId(atlasStore, rng);
      expect(id).not.toBe(prevAtlas);
      drawnAtlases.add(id);
      prevAtlas = id;
    }
    // 連續 11 次隨機挑戰覆蓋全 11 張圖鑑零重複
    expect(drawnAtlases.size).toBe(VISUAL_ATLAS_CATALOG.length);

    const feynmanStore = createEmptyFeynmanStore();
    const drawnLessons = new Set<string>();
    let prevLesson: FeynmanLessonId | undefined;
    for (let i = 0; i < Math.min(12, FEYNMAN_LESSONS.length); i += 1) {
      const id = pickRecommendedFeynmanLessonId(feynmanStore, {
        excludeId: prevLesson,
        rng,
      });
      expect(id).not.toBe(prevLesson);
      drawnLessons.add(id);
      prevLesson = id;
    }
    expect(drawnLessons.size).toBeGreaterThanOrEqual(8);
  });

  it('自然（U3–U4）、社會（U3–U4）、英語（U3–U4）全 6 館第 1～4 關：連玩 2 輪零重疊且題庫 >= 單輪 2 倍', () => {
    const staticStageAuditList: Array<{
      name: string;
      generate: (rng: () => number) => unknown;
    }> = [
      // Science U3
      { name: '自然 U3 第 1 關', generate: (r) => generateScienceStage1Round(r) },
      { name: '自然 U3 第 2 關', generate: (r) => generateScienceStage2Round(r) },
      { name: '自然 U3 第 3 關', generate: (r) => generateScienceStage3Round(r) },
      { name: '自然 U3 第 4 關', generate: (r) => generateScienceStage4Round(r) },
      // Science U4
      { name: '自然 U4 第 1 關', generate: (r) => generateScienceUnit04Stage1Round(r) },
      { name: '自然 U4 第 2 關', generate: (r) => generateScienceUnit04Stage2Round(r) },
      { name: '自然 U4 第 3 關', generate: (r) => generateScienceUnit04Stage3Round(r) },
      { name: '自然 U4 第 4 關', generate: (r) => generateScienceUnit04Stage4Round(r) },
      // Social U3
      { name: '社會 U3 第 1 關', generate: (r) => generateSocialStage1Round(r) },
      { name: '社會 U3 第 2 關', generate: (r) => generateSocialStage2Round(r) },
      { name: '社會 U3 第 3 關', generate: (r) => generateSocialStage3Round(r) },
      { name: '社會 U3 第 4 關', generate: (r) => generateSocialStage4Round(r) },
      // Social U4
      { name: '社會 U4 第 1 關', generate: (r) => generateSocialU4Stage1Round(r) },
      { name: '社會 U4 第 2 關', generate: (r) => generateSocialU4Stage2Round(r) },
      { name: '社會 U4 第 3 關', generate: (r) => generateSocialU4Stage3Round(r) },
      { name: '社會 U4 第 4 關', generate: (r) => generateSocialU4Stage4Round(r) },
      // English U3
      { name: '英語 U3 第 1 關', generate: (r) => generateEng3Stage1Round(r) },
      { name: '英語 U3 第 2 關', generate: (r) => generateEng3Stage2Round(r) },
      { name: '英語 U3 第 3 關', generate: (r) => generateEng3Stage3Round(r) },
      { name: '英語 U3 第 4 關', generate: (r) => generateEng3Stage4Round(r) },
      // English U4
      { name: '英語 U4 第 1 關', generate: (r) => generateEng4Stage1Round(r) },
      { name: '英語 U4 第 2 關', generate: (r) => generateEng4Stage2Round(r) },
      { name: '英語 U4 第 3 關', generate: (r) => generateEng4Stage3Round(r) },
      { name: '英語 U4 第 4 關', generate: (r) => generateEng4Stage4Round(r) },
    ];

    const failures: string[] = [];
    staticStageAuditList.forEach(({ name, generate }, idx) => {
      resetRecentDecks();
      const rng = createSeededRng(20260501 + idx * 31);
      const r1 = extractRoundItemKeys(generate(rng));
      const r2 = extractRoundItemKeys(generate(rng));

      if (r1.length < 3) failures.push(`${name}: 單輪題數 ${r1.length} < 3`);
      const overlap = countOverlap(r1, r2);
      if (overlap > 0) failures.push(`${name}: 連玩 2 輪重疊 ${overlap} 題`);

      const seenAll = new Set<string>([...r1, ...r2]);
      for (let extra = 0; extra < 14; extra += 1) {
        extractRoundItemKeys(generate(rng)).forEach((key) => seenAll.add(key));
      }
      if (seenAll.size < r1.length * 2) {
        failures.push(`${name}: 題庫容量 ${seenAll.size} < 2×單輪(${r1.length * 2})`);
      }
    });
    expect(failures).toEqual([]);
  });

  it('國語（L7–L12 全 6 課）第 1～4 關：連玩 2 輪零重疊且題庫 >= 單輪 2 倍', () => {
    const mandarinStageAuditList: Array<{
      name: string;
      generate: (rng: () => number) => unknown;
    }> = [
      // L07
      { name: '國語 L07 第 1 關', generate: (r) => generateL07Stage1Round(r) },
      { name: '國語 L07 第 2 關', generate: (r) => generateL07Stage2Round(r) },
      { name: '國語 L07 第 3 關', generate: (r) => generateL07Stage3Round(r) },
      { name: '國語 L07 第 4 關', generate: (r) => generateL07Stage4Round(r) },
      // L08
      { name: '國語 L08 第 1 關', generate: (r) => generateL08Stage1Round(r) },
      { name: '國語 L08 第 2 關', generate: (r) => generateL08Stage2Round(r) },
      { name: '國語 L08 第 3 關', generate: (r) => generateL08Stage3Round(r) },
      { name: '國語 L08 第 4 關', generate: (r) => generateL08Stage4Round(r) },
      // L09
      { name: '國語 L09 第 1 關', generate: (r) => generateL09Stage1Round(r) },
      { name: '國語 L09 第 2 關', generate: (r) => generateL09Stage2Round(r) },
      { name: '國語 L09 第 3 關', generate: (r) => generateL09Stage3Round(r) },
      { name: '國語 L09 第 4 關', generate: (r) => generateL09Stage4Round(r) },
      // L10
      { name: '國語 L10 第 1 關', generate: (r) => generateL10Stage1Round(r) },
      { name: '國語 L10 第 2 關', generate: (r) => generateL10Stage2Round(r) },
      { name: '國語 L10 第 3 關', generate: (r) => generateL10Stage3Round(r) },
      { name: '國語 L10 第 4 關', generate: (r) => generateL10Stage4Round(r) },
      // L11
      { name: '國語 L11 第 1 關', generate: (r) => generateMandarinL11Stage1Round(r) },
      { name: '國語 L11 第 2 關', generate: (r) => generateMandarinL11Stage2Round(r) },
      { name: '國語 L11 第 3 關', generate: (r) => generateMandarinL11Stage3Round(r) },
      { name: '國語 L11 第 4 關', generate: (r) => generateMandarinL11Stage4Round(r) },
      // L12
      { name: '國語 L12 第 1 關', generate: (r) => generateMandarinL12Stage1Round(r) },
      { name: '國語 L12 第 2 關', generate: (r) => generateMandarinL12Stage2Round(r) },
      { name: '國語 L12 第 3 關', generate: (r) => generateMandarinL12Stage3Round(r) },
      { name: '國語 L12 第 4 關', generate: (r) => generateMandarinL12Stage4Round(r) },
    ];

    const failures: string[] = [];
    mandarinStageAuditList.forEach(({ name, generate }, idx) => {
      resetRecentDecks();
      const rng = createSeededRng(20260601 + idx * 37);
      const r1 = extractRoundItemKeys(generate(rng));
      const r2 = extractRoundItemKeys(generate(rng));

      if (r1.length < 3) failures.push(`${name}: 單輪題數 ${r1.length} < 3`);
      const overlap = countOverlap(r1, r2);
      if (overlap > 0) failures.push(`${name}: 連玩 2 輪重疊 ${overlap} 題`);

      const seenAll = new Set<string>([...r1, ...r2]);
      for (let extra = 0; extra < 14; extra += 1) {
        extractRoundItemKeys(generate(rng)).forEach((key) => seenAll.add(key));
      }
      if (seenAll.size < r1.length * 2) {
        failures.push(`${name}: 題庫容量 ${seenAll.size} < 2×單輪(${r1.length * 2})`);
      }
    });
    expect(failures).toEqual([]);
  });

  it('數學（U6–U10 ＋ 深度思考館）全 6 館第 1～4 關：簽章去重連玩 2 輪無重複題組', () => {
    const mathStageAuditList: Array<{
      name: string;
      generate: (rng: () => number) => unknown;
    }> = [
      { name: '數學 U6 第 1 關', generate: (r) => generateUnit06Stage1Round(r) },
      { name: '數學 U6 第 2 關', generate: (r) => generateUnit06Stage2Round(r) },
      { name: '數學 U6 第 3 關', generate: (r) => generateUnit06Stage3Round(r) },
      { name: '數學 U6 第 4 關', generate: (r) => generateUnit06Stage4Round(r) },
      { name: '數學 U7 第 1 關', generate: (r) => generateUnit07Stage1Round(r) },
      { name: '數學 U7 第 2 關', generate: (r) => generateUnit07Stage2Round(r) },
      { name: '數學 U7 第 3 關', generate: (r) => generateUnit07Stage3Round(r) },
      { name: '數學 U7 第 4 關', generate: (r) => generateUnit07Stage4Round(r) },
      { name: '數學 U8 第 1 關', generate: (r) => generateUnit08Stage1Round(r) },
      { name: '數學 U8 第 2 關', generate: (r) => generateUnit08Stage2Round(r) },
      { name: '數學 U8 第 3 關', generate: (r) => generateUnit08Stage3Round(r) },
      { name: '數學 U8 第 4 關', generate: (r) => generateUnit08Stage4Round(r) },
      { name: '數學 U9 第 1 關', generate: (r) => generateUnit09Stage1Round(r) },
      { name: '數學 U9 第 2 關', generate: (r) => generateUnit09Stage2Round(r) },
      { name: '數學 U9 第 3 關', generate: (r) => generateUnit09Stage3Round(r) },
      { name: '數學 U9 第 4 關', generate: (r) => generateUnit09Stage4Round(r) },
      { name: '數學 U10 第 1 關', generate: (r) => generateUnit10Stage1Round(r) },
      { name: '數學 U10 第 2 關', generate: (r) => generateUnit10Stage2Round(r) },
      { name: '數學 U10 第 3 關', generate: (r) => generateUnit10Stage3Round(r) },
      { name: '數學 U10 第 4 關', generate: (r) => generateUnit10Stage4Round(r) },
      { name: '數學深度思考館 第 1 關', generate: (r) => generateDeepStage1Round(r) },
      { name: '數學深度思考館 第 2 關', generate: (r) => generateDeepStage2Round(r) },
      { name: '數學深度思考館 第 3 關', generate: (r) => generateDeepStage3Round(r) },
      { name: '數學深度思考館 第 4 關', generate: (r) => generateDeepStage4Round(r) },
    ];

    mathStageAuditList.forEach(({ name, generate }, idx) => {
      resetRecentDecks();
      const rng = createSeededRng(20260701 + idx * 41);
      const r1 = extractRoundItemKeys(generate(rng));
      const r2 = extractRoundItemKeys(generate(rng));

      expect(r1.length, `${name} 單輪題數應 >= 2`).toBeGreaterThanOrEqual(2);
      expect(countOverlap(r1, r2), `${name} 連玩 2 輪簽章應零重疊`).toBe(0);
    });
  });

  it('全站 18 大館第 5 關綜合思考室：連續多輪簽章不重複且動態題型豐富', () => {
    const stage5Generators: Array<{
      name: string;
      generate: (rng: () => number, prevSig?: string) => string;
    }> = [
      {
        name: '數學 U6 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateUnit06Stage5DynamicRound(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '數學 U7 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateUnit07Stage5DynamicRound(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '數學 U8 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateUnit08Stage5DynamicRound(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '數學 U9 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateUnit09Stage5DynamicRound(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '數學 U10 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateUnit10Stage5DynamicRound(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '數學深度思考館 第 5 關',
        generate: (r) => extractStage5Signature(generateDeepStage5Round(r)),
      },
      {
        name: '自然 U3 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateScienceUnit03Stage5DynamicRound(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '自然 U4 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateScienceUnit04Stage5DynamicRound(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '社會 U3 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateSocialUnit03Stage5DynamicRound(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '社會 U4 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateSocialUnit04Stage5DynamicRound(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '英語 U3 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateEng3Stage5DynamicRound(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '英語 U4 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateEng4Stage5DynamicRound(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '國語 L07 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateMandarinL07Stage5Round(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '國語 L08 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateMandarinL08Stage5Round(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '國語 L09 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateMandarinL09Stage5Round(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '國語 L10 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateMandarinL10Stage5Round(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '國語 L11 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateMandarinL11Stage5Round(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
      {
        name: '國語 L12 第 5 關',
        generate: (r, p) =>
          extractStage5Signature(
            generateMandarinL12Stage5Round(r, p ? { prevSignatures: new Set([p]) } : {})
          ),
      },
    ];

    stage5Generators.forEach(({ name, generate }, idx) => {
      resetRecentDecks();
      const rng = createSeededRng(20260801 + idx * 53);
      const s1 = generate(rng);
      const s2 = generate(rng, s1);
      expect(s1.length, `${name} 應產出非空簽章`).toBeGreaterThan(0);
      expect(s2, `${name} 連玩 2 輪應不同組合`).not.toBe(s1);
    });
  });
});
