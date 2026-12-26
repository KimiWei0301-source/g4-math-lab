/**
 * 康軒四上英語《Wonder World 3》Unit 3: Be Honest 零 UI 相依純邏輯核心
 *
 * 嚴格鎖定課綱白名單（絕不超綱）：
 * - 核心單字（6）：book, eraser, marker, pen, pencil, ruler（含 a / an eraser）
 * - 單數問答句型：Is this/that your ...? -> Yes, it is. / No, it's not.（守門不可縮寫 Yes, it's.）
 * - Phonics：短母音 i vs 長母音 i_e（靜音 e 魔法）
 */

export type StationeryId = 'book' | 'eraser' | 'marker' | 'pen' | 'pencil' | 'ruler';
export type ItemColorId = 'red' | 'blue' | 'green' | 'yellow';
export type DistanceKind = 'near' | 'far';
export type PhonicsKind = 'short_i' | 'long_ie';
export type ArticleWord = 'a' | 'an';

export interface StationerySpec {
  id: StationeryId;
  word: StationeryId;
  article: ArticleWord;
  zhLabel: string;
  /** 關卡 2 缺漏音節／字母拼讀結構 */
  fixedPrefix: string;
  fixedMiddle?: string;
  fixedSuffix?: string;
  missingParts: string[];
  distractorParts: string[];
  /** 用於關卡 5 英文線索的特徵判定 */
  isLongTool: boolean;
  isForWriting: boolean;
}

export const STATIONERY_LIST: readonly StationerySpec[] = [
  {
    id: 'book',
    word: 'book',
    article: 'a',
    zhLabel: '書本',
    fixedPrefix: 'b',
    missingParts: ['oo', 'k'],
    distractorParts: ['ee', 't'],
    isLongTool: false,
    isForWriting: false,
  },
  {
    id: 'eraser',
    word: 'eraser',
    article: 'an',
    zhLabel: '橡皮擦',
    fixedPrefix: 'e',
    missingParts: ['ra', 'ser'],
    distractorParts: ['re', 'ter'],
    isLongTool: false,
    isForWriting: false,
  },
  {
    id: 'marker',
    word: 'marker',
    article: 'a',
    zhLabel: '彩色筆／麥克筆',
    fixedPrefix: 'm',
    missingParts: ['ar', 'ker'],
    distractorParts: ['or', 'pen'],
    isLongTool: true,
    isForWriting: true,
  },
  {
    id: 'pen',
    word: 'pen',
    article: 'a',
    zhLabel: '原子筆',
    fixedPrefix: 'p',
    missingParts: ['e', 'n'],
    distractorParts: ['a', 'm'],
    isLongTool: true,
    isForWriting: true,
  },
  {
    id: 'pencil',
    word: 'pencil',
    article: 'a',
    zhLabel: '鉛筆',
    fixedPrefix: '',
    missingParts: ['pen', 'cil'],
    distractorParts: ['pan', 'ler'],
    isLongTool: true,
    isForWriting: true,
  },
  {
    id: 'ruler',
    word: 'ruler',
    article: 'a',
    zhLabel: '直尺',
    fixedPrefix: 'r',
    missingParts: ['u', 'ler'],
    distractorParts: ['o', 'ser'],
    isLongTool: true,
    isForWriting: false,
  },
] as const;

export const STATIONERY_MAP: Record<StationeryId, StationerySpec> = {
  book: STATIONERY_LIST[0],
  eraser: STATIONERY_LIST[1],
  marker: STATIONERY_LIST[2],
  pen: STATIONERY_LIST[3],
  pencil: STATIONERY_LIST[4],
  ruler: STATIONERY_LIST[5],
};

export interface ColorSpec {
  id: ItemColorId;
  en: string;
  zh: string;
  fill: string;
  dark: string;
  soft: string;
}

export const ITEM_COLORS: Record<ItemColorId, ColorSpec> = {
  red: { id: 'red', en: 'red', zh: '紅色', fill: '#ef4444', dark: '#991b1b', soft: '#fee2e2' },
  blue: { id: 'blue', en: 'blue', zh: '藍色', fill: '#3b82f6', dark: '#1e40af', soft: '#dbeafe' },
  green: { id: 'green', en: 'green', zh: '綠色', fill: '#10b981', dark: '#065f46', soft: '#d1fae5' },
  yellow: { id: 'yellow', en: 'yellow', zh: '黃色', fill: '#f59e0b', dark: '#92400e', soft: '#fef3c7' },
};

export interface MagicEPair {
  id: string;
  baseWord: string; // 短母音 i（3 字母）
  magicWord: string; // 長母音 i_e（baseWord + 'e'）
  baseZh: string;
  magicZh: string;
  baseIcon: 'pin' | 'kit' | 'fin' | 'bit' | 'hid' | 'dim';
  magicIcon: 'pine' | 'kite' | 'fine' | 'bite' | 'hide' | 'dime';
}

export const MAGIC_E_PAIRS: readonly MagicEPair[] = [
  { id: 'pin-pine', baseWord: 'pin', magicWord: 'pine', baseZh: '大頭針', magicZh: '松樹', baseIcon: 'pin', magicIcon: 'pine' },
  { id: 'kit-kite', baseWord: 'kit', magicWord: 'kite', baseZh: '工具箱', magicZh: '風箏', baseIcon: 'kit', magicIcon: 'kite' },
  { id: 'fin-fine', baseWord: 'fin', magicWord: 'fine', baseZh: '魚鰭', magicZh: '很好／晴朗', baseIcon: 'fin', magicIcon: 'fine' },
  { id: 'bit-bite', baseWord: 'bit', magicWord: 'bite', baseZh: '一小塊', magicZh: '咬一口', baseIcon: 'bit', magicIcon: 'bite' },
  { id: 'hid-hide', baseWord: 'hid', magicWord: 'hide', baseZh: '躲過（剛才）', magicZh: '躲藏', baseIcon: 'hid', magicIcon: 'hide' },
  { id: 'dim-dime', baseWord: 'dim', magicWord: 'dime', baseZh: '微暗燈光', magicZh: '十分硬幣', baseIcon: 'dim', magicIcon: 'dime' },
] as const;

export interface PhonicsWordItem {
  word: string;
  kind: PhonicsKind;
  zhHint: string;
}

export const SHORT_I_WORDS: readonly PhonicsWordItem[] = [
  { word: 'pig', kind: 'short_i', zhHint: '小豬' },
  { word: 'six', kind: 'short_i', zhHint: '數字 6' },
  { word: 'pin', kind: 'short_i', zhHint: '大頭針' },
  { word: 'kit', kind: 'short_i', zhHint: '工具箱' },
  { word: 'fin', kind: 'short_i', zhHint: '魚鰭' },
  { word: 'bit', kind: 'short_i', zhHint: '一小塊' },
  { word: 'big', kind: 'short_i', zhHint: '大大的' },
  { word: 'sit', kind: 'short_i', zhHint: '坐下' },
  { word: 'dig', kind: 'short_i', zhHint: '挖掘' },
  { word: 'lip', kind: 'short_i', zhHint: '嘴唇' },
  { word: 'kid', kind: 'short_i', zhHint: '小朋友' },
  { word: 'lid', kind: 'short_i', zhHint: '蓋子' },
  { word: 'win', kind: 'short_i', zhHint: '獲勝' },
  { word: 'zip', kind: 'short_i', zhHint: '拉鍊' },
] as const;

export const LONG_IE_WORDS: readonly PhonicsWordItem[] = [
  { word: 'kite', kind: 'long_ie', zhHint: '風箏' },
  { word: 'bike', kind: 'long_ie', zhHint: '腳踏車' },
  { word: 'five', kind: 'long_ie', zhHint: '數字 5' },
  { word: 'line', kind: 'long_ie', zhHint: '一條線' },
  { word: 'nine', kind: 'long_ie', zhHint: '數字 9' },
  { word: 'pine', kind: 'long_ie', zhHint: '松樹' },
  { word: 'fine', kind: 'long_ie', zhHint: '很好／晴朗' },
  { word: 'bite', kind: 'long_ie', zhHint: '咬一口' },
  { word: 'hide', kind: 'long_ie', zhHint: '躲藏' },
  { word: 'ride', kind: 'long_ie', zhHint: '騎車' },
  { word: 'time', kind: 'long_ie', zhHint: '時間' },
  { word: 'side', kind: 'long_ie', zhHint: '旁邊／側面' },
  { word: 'dive', kind: 'long_ie', zhHint: '跳水／潛水' },
  { word: 'mine', kind: 'long_ie', zhHint: '我的東西' },
] as const;

const SHORT_I_SET = new Set(SHORT_I_WORDS.map((w) => w.word));
const LONG_IE_SET = new Set(LONG_IE_WORDS.map((w) => w.word));

// ==================== 1. 基礎規則函式 ====================

/** 康軒四上 Unit 3 不定冠詞判定（eraser -> an，其餘 -> a） */
export function articleForStationery(item: StationeryId): ArticleWord {
  return item === 'eraser' ? 'an' : 'a';
}

/** 距離對應單數指示代名詞（近 near -> this；遠 far -> that） */
export function demonstrativeForDistance(distance: DistanceKind): 'this' | 'that' {
  return distance === 'near' ? 'this' : 'that';
}

/** 組合標準單數問句 */
export function formatQuestionSentence(distance: DistanceKind, item: StationeryId): string {
  return `Is ${demonstrativeForDistance(distance)} your ${item}?`;
}

/** Phonics 白名單分類（短母音 i vs 長母音 i_e；非白名單字回傳 null） */
export function classifyPhonicsWord(rawWord: string): PhonicsKind | null {
  const w = rawWord.trim().toLowerCase();
  if (SHORT_I_SET.has(w)) return 'short_i';
  if (LONG_IE_SET.has(w)) return 'long_ie';
  if (MAGIC_E_PAIRS.some((p) => p.baseWord === w)) return 'short_i';
  if (MAGIC_E_PAIRS.some((p) => p.magicWord === w)) return 'long_ie';
  return null;
}

// ==================== 2. 關卡 1：魔法靜音 e 與分類檢核 ====================

export interface MagicEEvalResult {
  valid: boolean;
  builtWord: string;
  expectedWord: string;
  reason: 'ok' | 'missing_magic_e' | 'extra_magic_e';
}

export function evaluateMagicETransform(
  pair: MagicEPair,
  addedMagicE: boolean,
  targetKind: PhonicsKind
): MagicEEvalResult {
  const builtWord = addedMagicE ? pair.magicWord : pair.baseWord;
  const expectedWord = targetKind === 'long_ie' ? pair.magicWord : pair.baseWord;
  if (builtWord === expectedWord) {
    return { valid: true, builtWord, expectedWord, reason: 'ok' };
  }
  return {
    valid: false,
    builtWord,
    expectedWord,
    reason: targetKind === 'long_ie' ? 'missing_magic_e' : 'extra_magic_e',
  };
}

export interface PhonicsSortEvalResult {
  valid: boolean;
  incomplete: boolean;
  wrongWords: string[];
}

export function evaluatePhonicsSort(
  items: readonly PhonicsWordItem[],
  assignments: Record<string, PhonicsKind | null | undefined>
): PhonicsSortEvalResult {
  const missing = items.some((it) => !assignments[it.word]);
  if (missing) {
    return { valid: false, incomplete: true, wrongWords: [] };
  }
  const wrongWords = items
    .filter((it) => assignments[it.word] !== it.kind)
    .map((it) => it.word);
  return {
    valid: wrongWords.length === 0,
    incomplete: false,
    wrongWords,
  };
}

// ==================== 3. 關卡 2：文具拼讀與 a / an 檢核 ====================

export type StationeryBuildEvalResult =
  | { valid: true; fullPhrase: string }
  | {
      valid: false;
      reason: 'incomplete' | 'wrong_article_an_eraser' | 'wrong_article_a' | 'wrong_spelling' | 'both_wrong';
      builtWord?: string;
    };

export function evaluateStationeryBuild(
  spec: StationerySpec,
  pickedArticle: ArticleWord | null,
  pickedParts: (string | null)[]
): StationeryBuildEvalResult {
  if (!pickedArticle || pickedParts.length !== spec.missingParts.length || pickedParts.some((p) => !p)) {
    return { valid: false, reason: 'incomplete' };
  }
  const builtWord = `${spec.fixedPrefix}${pickedParts.join('')}`;
  const spellingOk = builtWord === spec.word;
  const articleOk = pickedArticle === articleForStationery(spec.id);

  if (spellingOk && articleOk) {
    return { valid: true, fullPhrase: `${pickedArticle} ${builtWord}` };
  }
  if (!spellingOk && !articleOk) {
    return { valid: false, reason: 'both_wrong', builtWord };
  }
  if (!articleOk) {
    return {
      valid: false,
      reason: spec.id === 'eraser' ? 'wrong_article_an_eraser' : 'wrong_article_a',
      builtWord,
    };
  }
  return { valid: false, reason: 'wrong_spelling', builtWord };
}

// ==================== 4. 關卡 3：Is this / that your ...? 組句檢核 ====================

export type QuestionEvalResult =
  | { valid: true; sentence: string }
  | {
      valid: false;
      reason: 'incomplete' | 'wrong_distance' | 'wrong_item' | 'wrong_order';
    };

/** 檢驗 5 詞塊問句：['Is', 'this'|'that', 'your', item, '?'] */
export function evaluateQuestionTokens(
  selectedTokens: readonly string[],
  expectedDistance: DistanceKind,
  expectedItem: StationeryId
): QuestionEvalResult {
  const expectedDem = demonstrativeForDistance(expectedDistance);
  const wrongDem = expectedDistance === 'near' ? 'that' : 'this';

  if (selectedTokens.length !== 5) {
    return { valid: false, reason: 'incomplete' };
  }

  const [t0, t1, t2, t3, t4] = selectedTokens;
  if (t0 === 'Is' && t1 === expectedDem && t2 === 'your' && t3 === expectedItem && t4 === '?') {
    return { valid: true, sentence: `Is ${expectedDem} your ${expectedItem}?` };
  }
  if (t0 === 'Is' && t1 === wrongDem && t2 === 'your' && t3 === expectedItem && t4 === '?') {
    return { valid: false, reason: 'wrong_distance' };
  }
  if (t0 === 'Is' && t1 === expectedDem && t2 === 'your' && t4 === '?' && t3 !== expectedItem) {
    return { valid: false, reason: 'wrong_item' };
  }
  return { valid: false, reason: 'wrong_order' };
}

// ==================== 5. 關卡 5：排除法唯一解與歸還總監檢核 ====================

export interface EliminationClueCheck<T> {
  predicate: (item: T) => boolean;
}

/** 嚴格檢驗 4 張失物卡套用所有線索後「恰只有 1 樣」完全符合 */
export function verifyUniqueElimination<T extends { id: string }>(
  items: readonly T[],
  clues: readonly EliminationClueCheck<T>[]
): { valid: boolean; matchedIds: string[] } {
  const matchedIds = items
    .filter((item) => clues.every((c) => c.predicate(item)))
    .map((item) => item.id);
  return {
    valid: items.length === 4 && matchedIds.length === 1,
    matchedIds,
  };
}

export type ReturnMissionEvalResult =
  | { valid: true; sentence: string }
  | {
      valid: false;
      reason:
        | 'missing_owner'
        | 'incomplete_question'
        | 'wrong_owner'
        | 'wrong_distance'
        | 'wrong_item'
        | 'wrong_order';
    };

/** 檢驗關卡 5(c) 誠實歸還任務總監：同時核對失主推理與組句 */
export function evaluateReturnMission(
  selectedOwnerId: string | null,
  builtTokens: readonly string[],
  expectedOwnerId: string,
  expectedDistance: DistanceKind,
  expectedItem: StationeryId
): ReturnMissionEvalResult {
  if (!selectedOwnerId) {
    return { valid: false, reason: 'missing_owner' };
  }
  if (builtTokens.length !== 5) {
    return { valid: false, reason: 'incomplete_question' };
  }
  const qRes = evaluateQuestionTokens(builtTokens, expectedDistance, expectedItem);
  if (selectedOwnerId !== expectedOwnerId) {
    return { valid: false, reason: 'wrong_owner' };
  }
  if (!qRes.valid) {
    return {
      valid: false,
      reason: qRes.reason === 'incomplete' ? 'incomplete_question' : qRes.reason,
    };
  }
  return { valid: true, sentence: qRes.sentence };
}
