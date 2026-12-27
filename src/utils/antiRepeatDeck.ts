/**
 * 全站共用「防膩不重複抽題牌庫」純 TypeScript 引擎（零 React、零語音依賴）：
 *
 * 1. drawFreshItems：牌庫耗盡制（Shuffle-Deck）＋跨輪防連抽視窗。
 *    當 pool.length >= count * 2 時，嚴格保證相鄰兩輪重疊題數為 0。
 * 2. generateFreshProcedural：程式化題目簽章去重（Signature Dedup），
 *    避免單輪內與相鄰輪次連續出現相同數字／結構簽章，超時自動優雅回退不無窮迴圈。
 * 3. resetRecentDecks / clearDeck：清除歷史牌庫供測試與除錯使用。
 *
 * 獨立儲存於 localStorage 鍵 g4_math_lab_recent_decks_v1（含損毀 JSON 容錯與記憶體回退），
 * 絕不觸碰既有 4 個學習進度與設定儲存鍵。
 */

import {
  DEFAULT_SEMESTER_ID,
  getSemesterStorageKey,
  type SemesterId,
} from '../core/semesterPacks';

export const RECENT_DECKS_STORAGE_KEY = 'g4_math_lab_recent_decks_v1' as const;
export const RECENT_DECKS_SCHEMA_VERSION = 1 as const;

export type DeckRngFn = () => number;

export interface DeckHistoryRecord {
  /** 依抽出先後排列（最舊在前、最新在後） */
  seenIds: string[];
  /** 上一輪剛抽出的 ID（用於牌庫耗盡重洗時嚴格排除相鄰連抽） */
  lastRoundIds: string[];
}

export interface RecentDecksStore {
  schemaVersion: typeof RECENT_DECKS_SCHEMA_VERSION;
  decks: Record<string, DeckHistoryRecord>;
}

export interface DeckStorageAdapter {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export interface DrawFreshItemsOptions<T> {
  deckKey: string;
  pool: readonly T[];
  getId: (item: T) => string;
  count: number;
  rng?: DeckRngFn;
  storage?: DeckStorageAdapter;
  semesterId?: SemesterId;
}

export interface GenerateFreshProceduralOptions<T> {
  deckKey: string;
  count: number;
  generator: (rng: DeckRngFn, index: number) => T;
  getSignature: (item: T) => string;
  maxAttemptsPerItem?: number;
  maxHistorySize?: number;
  rng?: DeckRngFn;
  prevSignatures?: ReadonlySet<string>;
  storage?: DeckStorageAdapter;
  semesterId?: SemesterId;
}

/** 無 localStorage 或無痕配額受限環境之分學期記憶體回退存放區 */
const memoryStores = new Map<string, RecentDecksStore>();

function resolveDeckStorageKey(semesterId: SemesterId = DEFAULT_SEMESTER_ID): string {
  return getSemesterStorageKey(semesterId, RECENT_DECKS_STORAGE_KEY);
}

function getMemoryStoreForKey(storageKey: string): RecentDecksStore {
  return memoryStores.get(storageKey) ?? createEmptyRecentDecksStore();
}

function createEmptyRecentDecksStore(): RecentDecksStore {
  return {
    schemaVersion: RECENT_DECKS_SCHEMA_VERSION,
    decks: {},
  };
}

function clampRng(rng: DeckRngFn): number {
  const raw = rng();
  if (!Number.isFinite(raw)) return 0;
  if (raw <= 0) return 0;
  if (raw >= 1) return 0.9999999999;
  return raw;
}

function shuffleWithRng<T>(items: readonly T[], rng: DeckRngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(clampRng(rng) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function resolveStorage(explicit?: DeckStorageAdapter): DeckStorageAdapter | null {
  if (explicit) return explicit;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item === 'string' && item.length > 0 && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function sanitizeStore(parsed: unknown): RecentDecksStore {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return createEmptyRecentDecksStore();
  }
  const obj = parsed as Partial<RecentDecksStore>;
  if (
    obj.schemaVersion !== RECENT_DECKS_SCHEMA_VERSION ||
    !obj.decks ||
    typeof obj.decks !== 'object' ||
    Array.isArray(obj.decks)
  ) {
    return createEmptyRecentDecksStore();
  }

  const cleanDecks: Record<string, DeckHistoryRecord> = {};
  for (const [key, rec] of Object.entries(obj.decks)) {
    if (typeof key !== 'string' || key.length === 0) continue;
    if (!rec || typeof rec !== 'object' || Array.isArray(rec)) continue;
    const record = rec as Partial<DeckHistoryRecord>;
    cleanDecks[key] = {
      seenIds: sanitizeStringArray(record.seenIds),
      lastRoundIds: sanitizeStringArray(record.lastRoundIds),
    };
  }

  return {
    schemaVersion: RECENT_DECKS_SCHEMA_VERSION,
    decks: cleanDecks,
  };
}

function loadStore(
  explicit?: DeckStorageAdapter,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): {
  store: RecentDecksStore;
  usedStorage: DeckStorageAdapter | null;
  storageKey: string;
} {
  const storageKey = resolveDeckStorageKey(semesterId);
  const storage = resolveStorage(explicit);
  if (!storage) {
    return { store: cloneStore(getMemoryStoreForKey(storageKey)), usedStorage: null, storageKey };
  }
  try {
    const raw = storage.getItem(storageKey);
    if (!raw) {
      return { store: createEmptyRecentDecksStore(), usedStorage: storage, storageKey };
    }
    const parsed: unknown = JSON.parse(raw);
    return { store: sanitizeStore(parsed), usedStorage: storage, storageKey };
  } catch {
    // 損毀 JSON 或讀取受限：若為損毀 JSON 仍可寫回乾淨狀態；若 storage 異常則退回記憶體
    try {
      storage.getItem(storageKey);
      return { store: createEmptyRecentDecksStore(), usedStorage: storage, storageKey };
    } catch {
      return { store: cloneStore(getMemoryStoreForKey(storageKey)), usedStorage: null, storageKey };
    }
  }
}

function cloneStore(store: RecentDecksStore): RecentDecksStore {
  const decks: Record<string, DeckHistoryRecord> = {};
  for (const [key, rec] of Object.entries(store.decks)) {
    decks[key] = {
      seenIds: [...rec.seenIds],
      lastRoundIds: [...rec.lastRoundIds],
    };
  }
  return {
    schemaVersion: RECENT_DECKS_SCHEMA_VERSION,
    decks,
  };
}

function saveStore(
  store: RecentDecksStore,
  storage: DeckStorageAdapter | null,
  storageKey: string
): void {
  memoryStores.set(storageKey, cloneStore(store));
  if (!storage) return;
  try {
    storage.setItem(storageKey, JSON.stringify(store));
  } catch {
    // 無痕或儲存空間已滿時靜默保留記憶體狀態不中斷學習
  }
}

/**
 * 牌庫耗盡制（Shuffle-Deck）＋跨輪防連抽視窗抽題：
 * - 優先抽出尚未做過（unseen）的項目
 * - 當牌庫快耗盡（unseen.length < count）時，先全取 unseen，缺口從「嚴格排除 lastRoundIds」的最早歷史題補齊
 * - 僅當 pool.length < count + lastRoundIds.length 時，才以最早出現者做最小化重疊回退
 * - 當 pool.length >= count * 2 時，數學保證相鄰兩輪重疊題數嚴格為 0
 */
export function drawFreshItems<T>(options: DrawFreshItemsOptions<T>): T[] {
  const {
    deckKey,
    pool,
    getId,
    count,
    rng = Math.random,
    storage,
    semesterId = DEFAULT_SEMESTER_ID,
  } = options;
  const targetCount = Math.max(0, Math.floor(count));
  if (targetCount === 0 || pool.length === 0) {
    return [];
  }

  // 建立以 ID 為索引的去重池（若題庫有重複 ID，保留最先出現的項目）
  const uniquePool: T[] = [];
  const poolIdSet = new Set<string>();
  for (const item of pool) {
    const id = getId(item);
    if (!poolIdSet.has(id)) {
      poolIdSet.add(id);
      uniquePool.push(item);
    }
  }

  const effectiveCount = Math.min(targetCount, uniquePool.length);
  const { store, usedStorage, storageKey } = loadStore(storage, semesterId);
  const existing = store.decks[deckKey];

  const validSeenIds = (existing?.seenIds ?? []).filter((id) => poolIdSet.has(id));
  const validLastRoundIds = (existing?.lastRoundIds ?? []).filter((id) => poolIdSet.has(id));

  // 確保 lastRoundIds 皆視為已看過，避免外部手動篡改造成相鄰重疊
  const seenOrder: string[] = [...validSeenIds];
  const seenSet = new Set<string>(seenOrder);
  for (const id of validLastRoundIds) {
    if (!seenSet.has(id)) {
      seenSet.add(id);
      seenOrder.push(id);
    }
  }
  const lastRoundSet = new Set<string>(validLastRoundIds);

  const unseen: T[] = [];
  const seen: T[] = [];
  for (const item of uniquePool) {
    if (seenSet.has(getId(item))) {
      seen.push(item);
    } else {
      unseen.push(item);
    }
  }

  let picked: T[];
  let nextSeenIds: string[];

  if (unseen.length >= effectiveCount) {
    picked = shuffleWithRng(unseen, rng).slice(0, effectiveCount);
    const pickedIds = picked.map(getId);
    nextSeenIds = [...seenOrder, ...pickedIds];
  } else {
    const chosen: T[] = [...unseen];
    const deficit = effectiveCount - chosen.length;

    const seenRank = new Map<string, number>();
    seenOrder.forEach((id, idx) => seenRank.set(id, idx));

    const seenNotLast = seen
      .filter((item) => !lastRoundSet.has(getId(item)))
      .sort((a, b) => (seenRank.get(getId(a)) ?? 0) - (seenRank.get(getId(b)) ?? 0));

    const refillFromOldest = seenNotLast.slice(0, deficit);
    chosen.push(...refillFromOldest);

    if (chosen.length < effectiveCount) {
      const remainingDeficit = effectiveCount - chosen.length;
      const seenFromLast = seen
        .filter((item) => lastRoundSet.has(getId(item)))
        .sort((a, b) => (seenRank.get(getId(a)) ?? 0) - (seenRank.get(getId(b)) ?? 0));
      chosen.push(...seenFromLast.slice(0, remainingDeficit));
    }

    picked = shuffleWithRng(chosen, rng);
    nextSeenIds = picked.map(getId);
  }

  const nextLastRoundIds = picked.map(getId);
  store.decks[deckKey] = {
    seenIds: nextSeenIds,
    lastRoundIds: nextLastRoundIds,
  };
  saveStore(store, usedStorage, storageKey);

  return picked;
}

/**
 * 程式化出題簽章去重（Signature Dedup）：
 * - 在單輪內與跨輪歷史視窗間避免產生重複簽章（如相同數字／角度／分數組合）
 * - 優先挑選「不在本輪且不在歷史視窗」的題目；次優先「不在本輪且不在上一輪」；
 *   再次優先「不在本輪」；達到 maxAttemptsPerItem 後優雅回退，保證絕不無窮迴圈。
 */
export function generateFreshProcedural<T>(options: GenerateFreshProceduralOptions<T>): T[] {
  const {
    deckKey,
    count,
    generator,
    getSignature,
    maxAttemptsPerItem = 24,
    maxHistorySize,
    rng = Math.random,
    prevSignatures,
    storage,
    semesterId = DEFAULT_SEMESTER_ID,
  } = options;

  const targetCount = Math.max(0, Math.floor(count));
  if (targetCount === 0) return [];

  const attemptsLimit = Math.max(1, Math.floor(maxAttemptsPerItem));
  const historyCap = Math.max(targetCount * 3, maxHistorySize ?? 24);

  const { store } = loadStore(storage, semesterId);
  const existing = store.decks[deckKey];
  const prevSeenIds = existing?.seenIds ?? [];
  const prevLastRoundIds = existing?.lastRoundIds ?? [];

  const recentSet = new Set<string>(prevSeenIds);
  const lastRoundSet = new Set<string>(prevLastRoundIds);
  if (prevSignatures) {
    for (const sig of prevSignatures) {
      recentSet.add(sig);
      lastRoundSet.add(sig);
    }
  }

  const results: T[] = [];
  const currentRoundSigs = new Set<string>();
  const pickedSigs: string[] = [];

  for (let i = 0; i < targetCount; i++) {
    let chosen: T | null = null;
    let chosenSig = '';
    let bestTier = -1; // 3 = fresh vs all recent, 2 = fresh vs lastRound, 1 = fresh vs currentRound, 0 = fallback

    for (let attempt = 0; attempt < attemptsLimit; attempt++) {
      const candidate = generator(rng, i);
      const sig = getSignature(candidate);
      const inCurrent = currentRoundSigs.has(sig);
      const inLast = lastRoundSet.has(sig);
      const inRecent = recentSet.has(sig);

      let tier = 0;
      if (!inCurrent && !inRecent) {
        tier = 3;
      } else if (!inCurrent && !inLast) {
        tier = 2;
      } else if (!inCurrent) {
        tier = 1;
      }

      if (tier > bestTier) {
        chosen = candidate;
        chosenSig = sig;
        bestTier = tier;
      }

      if (tier === 3) {
        break;
      }
    }

    const finalItem = chosen ?? generator(rng, i);
    const finalSig = chosen ? chosenSig : getSignature(finalItem);
    results.push(finalItem);
    currentRoundSigs.add(finalSig);
    pickedSigs.push(finalSig);
  }

  // 合併並裁切歷史視窗（保留最新 historyCap 筆，確保最舊簽章自然釋出）
  const mergedSeen: string[] = [];
  const dedupSeen = new Set<string>();
  for (const sig of [...prevSeenIds, ...pickedSigs]) {
    if (!dedupSeen.has(sig)) {
      dedupSeen.add(sig);
      mergedSeen.push(sig);
    }
  }
  const trimmedSeen =
    mergedSeen.length > historyCap ? mergedSeen.slice(mergedSeen.length - historyCap) : mergedSeen;

  const { store: latestStore, usedStorage: latestStorage, storageKey } = loadStore(
    storage,
    semesterId
  );
  latestStore.decks[deckKey] = {
    seenIds: trimmedSeen,
    lastRoundIds: pickedSigs,
  };
  saveStore(latestStore, latestStorage, storageKey);

  return results;
}

/** 清除單一 deckKey 的抽題歷史（不影響其他牌庫與學習進度鍵） */
export function clearDeck(
  deckKey: string,
  storage?: DeckStorageAdapter,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): void {
  const { store, usedStorage, storageKey } = loadStore(storage, semesterId);
  if (deckKey in store.decks) {
    delete store.decks[deckKey];
  }
  const mem = memoryStores.get(storageKey);
  if (mem && deckKey in mem.decks) {
    delete mem.decks[deckKey];
  }
  saveStore(store, usedStorage, storageKey);
}

/** 清除指定學期的防膩抽題歷史牌庫（絕不觸碰學習進度鍵與其他學期） */
export function resetRecentDecks(
  storage?: DeckStorageAdapter,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): void {
  const storageKey = resolveDeckStorageKey(semesterId);
  memoryStores.set(storageKey, createEmptyRecentDecksStore());
  const target = resolveStorage(storage);
  if (!target) return;
  try {
    target.removeItem(storageKey);
  } catch {
    // 靜默忽略
  }
}

/** 讀取指定 deckKey 目前紀錄快照（僅供測試與稽核使用） */
export function getDeckSnapshot(
  deckKey: string,
  storage?: DeckStorageAdapter,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): DeckHistoryRecord | null {
  const { store } = loadStore(storage, semesterId);
  const rec = store.decks[deckKey];
  if (!rec) return null;
  return {
    seenIds: [...rec.seenIds],
    lastRoundIds: [...rec.lastRoundIds],
  };
}
