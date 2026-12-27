/**
 * 康軒四下（g4s2）數學期中範圍 U1–U5 共用純函式數學與防呆工具
 * - 零 React、零語音依賴
 * - 全程以整數縮放與整數運算杜絕 IEEE-754 浮點誤差
 * - 內建迷思誘答碰撞去重與順位補齊，確保選項絕對互異
 */

export type RngFn = () => number;

/** 四年級大整數取概數指定位數（十位、百位、千位、萬位） */
export type RoundingPlace = 10 | 100 | 1000 | 10000;

/** 小數縮放倍率（10 代表一位小數、100 代表二位小數，嚴格不含千分位） */
export type DecimalScale = 10 | 100;

export const ROUNDING_PLACES: readonly RoundingPlace[] = [10, 100, 1000, 10000] as const;

export const PLACE_LABELS: Readonly<Record<RoundingPlace, string>> = {
  10: '十位',
  100: '百位',
  1000: '千位',
  10000: '萬位',
};

export const RIGHT_NEIGHBOR_PLACE_LABELS: Readonly<Record<RoundingPlace, string>> = {
  10: '個位',
  100: '十位',
  1000: '百位',
  10000: '千位',
};

export interface FormatScaledDecimalOptions {
  /** 是否去除小數點後末尾無意義 0（預設 true，例如 60 縮放 10 -> "6"、270 縮放 100 -> "2.7"） */
  trimTrailingZeros?: boolean;
}

export interface ScaledDecimalProduct {
  /** 整數縮放後的精確積（例如 1.15 × 3 對應 115 × 3 = 345） */
  scaledProduct: number;
  scale: DecimalScale;
  /** 化簡末尾 0 後的標準顯示字串（例如 "3.45"、"6"、"2.7"、"0.48"） */
  formatted: string;
  /** 未去末尾 0 的完整小數位顯示字串（例如 "6.0"、"2.70"、"1.00"） */
  unsimplified: string;
}

function assertNonNegativeInteger(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${label} 必須為非負整數，收到：${value}`);
  }
}

function assertRoundingPlace(place: number): asserts place is RoundingPlace {
  if (place !== 10 && place !== 100 && place !== 1000 && place !== 10000) {
    throw new RangeError(`place 必須為 10、100、1000 或 10000，收到：${place}`);
  }
}

function assertDecimalScale(scale: number): asserts scale is DecimalScale {
  if (scale !== 10 && scale !== 100) {
    throw new RangeError(`scale 必須為 10（一位小數）或 100（二位小數），收到：${scale}`);
  }
}

function clampRng(rng: RngFn): number {
  const raw = rng();
  if (!Number.isFinite(raw) || raw <= 0) return 0;
  if (raw >= 1) return 0.9999999999;
  return raw;
}

/** 建立可重現之確定性偽亂數產生器（Mulberry32），供壓力測試與邊界驗算使用 */
export function createSeededRng(seed: number): RngFn {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 產生 [min, max] 閉區間內的均勻隨機整數 */
export function randInt(min: number, max: number, rng: RngFn = Math.random): number {
  if (!Number.isInteger(min) || !Number.isInteger(max) || min > max) {
    throw new RangeError(`randInt 區間無效：[${min}, ${max}]`);
  }
  return min + Math.floor(clampRng(rng) * (max - min + 1));
}

/** 使用指定 rng 進行 Fisher-Yates 洗牌（不變動原陣列） */
export function shuffleWithRng<T>(items: readonly T[], rng: RngFn = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(clampRng(rng) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** 從非空陣列隨機挑選一個元素 */
export function pickOne<T>(items: readonly T[], rng: RngFn = Math.random): T {
  if (items.length === 0) {
    throw new RangeError('pickOne 不可傳入空陣列');
  }
  return items[Math.floor(clampRng(rng) * items.length)];
}

/** 整數千分位格式化（例如 12000 -> "12,000"） */
export function formatIntWithCommas(value: number): string {
  if (!Number.isInteger(value)) {
    throw new RangeError(`formatIntWithCommas 需要整數，收到：${value}`);
  }
  const sign = value < 0 ? '-' : '';
  const digits = String(Math.abs(value));
  return `${sign}${digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

/**
 * 迷思誘答碰撞去重與順位補齊器：
 * - 先排除與正解（correct）同鍵的項目
 * - 依序自 primaryCandidates 收集不重複誘答
 * - 若因同值碰撞導致數量不足，依序自 fallbackCandidates 補齊至 count 個
 * - 保證回傳陣列長度 === count 且全數與 correct 及彼此互異
 */
export function pickUniqueDistractors<T>(
  correct: T,
  primaryCandidates: readonly T[],
  fallbackCandidates: readonly T[] = [],
  count: number = 3,
  getKey: (item: T) => string = (item) => String(item)
): T[] {
  if (!Number.isInteger(count) || count < 0) {
    throw new RangeError(`count 必須為非負整數，收到：${count}`);
  }
  if (count === 0) return [];

  const seen = new Set<string>([getKey(correct)]);
  const picked: T[] = [];

  const tryCollect = (pool: readonly T[]) => {
    for (const candidate of pool) {
      if (picked.length >= count) break;
      const key = getKey(candidate);
      if (seen.has(key)) continue;
      seen.add(key);
      picked.push(candidate);
    }
  };

  tryCollect(primaryCandidates);
  tryCollect(fallbackCandidates);

  if (picked.length < count) {
    throw new Error(
      `pickUniqueDistractors 無法湊足 ${count} 個不重複誘答（僅取得 ${picked.length} 個，正解鍵：${getKey(correct)}）`
    );
  }

  return picked;
}

/**
 * 將正解與不重複誘答合併並洗牌，輸出保證全部互異的選項清單（預設 4 選 1）。
 */
export function buildUniqueChoiceOptions<T>(
  correct: T,
  primaryDistractors: readonly T[],
  fallbackDistractors: readonly T[] = [],
  rng: RngFn = Math.random,
  getKey: (item: T) => string = (item) => String(item),
  totalOptions: number = 4
): T[] {
  if (!Number.isInteger(totalOptions) || totalOptions < 2) {
    throw new RangeError(`totalOptions 必須 >= 2，收到：${totalOptions}`);
  }
  const distractors = pickUniqueDistractors(
    correct,
    primaryDistractors,
    fallbackDistractors,
    totalOptions - 1,
    getKey
  );
  return shuffleWithRng([correct, ...distractors], rng);
}

/**
 * 零浮點誤差整數縮放小數格式化：
 * - scaledInt 為乘上 scale 後的整數（例：1.15 × 3 => scaledInt=345, scale=100 => "3.45"）
 * - 嚴禁經過原生浮點除法或 toFixed，全程純整數拆位與字串組裝
 */
export function formatScaledDecimal(
  scaledInt: number,
  scale: DecimalScale,
  options: FormatScaledDecimalOptions = {}
): string {
  if (!Number.isInteger(scaledInt)) {
    throw new RangeError(`scaledInt 必須為整數，收到：${scaledInt}`);
  }
  assertDecimalScale(scale);

  const trimTrailingZeros = options.trimTrailingZeros ?? true;
  const sign = scaledInt < 0 ? '-' : '';
  const abs = Math.abs(scaledInt);
  const whole = Math.floor(abs / scale);
  const rem = abs % scale;
  const decimals = scale === 10 ? 1 : 2;
  let fracStr = String(rem).padStart(decimals, '0');

  if (trimTrailingZeros) {
    fracStr = fracStr.replace(/0+$/, '');
    if (fracStr.length === 0) {
      return `${sign}${whole}`;
    }
  }

  return `${sign}${whole}.${fracStr}`;
}

/**
 * 四年級「一位／二位小數 × 正整數」零浮點誤差乘法核心：
 * - rawInt 為被乘數放大 scale 倍後的非負整數（例如 1.15 傳入 rawInt=115, scale=100）
 * - multiplier 必須為正整數（嚴守 N-4-7 紅線，絕不接受小數乘數）
 */
export function multiplyScaledDecimal(
  rawInt: number,
  multiplier: number,
  scale: DecimalScale
): ScaledDecimalProduct {
  assertNonNegativeInteger(rawInt, 'rawInt');
  assertNonNegativeInteger(multiplier, 'multiplier');
  assertDecimalScale(scale);

  const scaledProduct = rawInt * multiplier;
  return {
    scaledProduct,
    scale,
    formatted: formatScaledDecimal(scaledProduct, scale, { trimTrailingZeros: true }),
    unsimplified: formatScaledDecimal(scaledProduct, scale, { trimTrailingZeros: false }),
  };
}

/**
 * 無條件進入法（大整數取概數至指定位數）：
 * - 重要邊界：指定位數以下尾數全為 0 時「不進位」（例如 ceilPlace(3000, 1000) === 3000）
 */
export function ceilPlace(n: number, place: RoundingPlace): number {
  assertNonNegativeInteger(n, 'n');
  assertRoundingPlace(place);
  const remainder = n % place;
  if (remainder === 0) {
    return n;
  }
  return n - remainder + place;
}

/**
 * 無條件捨去法（大整數取概數至指定位數）：
 * - 直接捨去指定位數以下的全部尾數（例如 floorPlace(3999, 1000) === 3000）
 */
export function floorPlace(n: number, place: RoundingPlace): number {
  assertNonNegativeInteger(n, 'n');
  assertRoundingPlace(place);
  return n - (n % place);
}

/**
 * 四捨五入法（大整數取概數至指定位數）：
 * - 觀察右邊緊鄰位數（0–4 捨去、5–9 進位），自然支援 9 連續進位（如 19960 取百位 -> 20000）
 */
export function roundHalfUpPlace(n: number, place: RoundingPlace): number {
  assertNonNegativeInteger(n, 'n');
  assertRoundingPlace(place);
  const remainder = n % place;
  const half = place / 2;
  if (remainder >= half) {
    return n - remainder + place;
  }
  return n - remainder;
}
