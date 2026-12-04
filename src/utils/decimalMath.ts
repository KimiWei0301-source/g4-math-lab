/**
 * 康軒四上第 7 單元《小數》零浮點誤差百分位整數運算核心：
 * - 所有二位小數內部一律以非負百分位整數 `centis` 儲存與運算（例如 1.25 -> 125、0.07 -> 7、5 -> 500）
 * - 嚴禁使用 JavaScript 原生浮點數進行加減或大小比較，徹底杜絕 0.1 + 0.2 !== 0.3 等誤差
 * - 嚴守康軒四上課綱範圍（7-1～7-4）：二位小數與位值、公尺與公分換算、大小比較、二位小數加減
 * - 絕不提前引入四下小數乘法／除法，全程無負數
 */

export interface SplitCentis {
  whole: number;
  tenths: number;
  hundredths: number;
}

export interface FormatCentisOptions {
  /** 是否強制補滿小數點後兩位（例如 250 -> "2.50"、500 -> "5.00"） */
  fixedTwo?: boolean;
  /** 是否去除末尾無意義 0（例如 250 -> "2.5"、500 -> "5"） */
  trimTrailingZeros?: boolean;
}

export type ParseDecimalResult =
  | {
      valid: true;
      centis: number;
      decimalPlaces: 0 | 1 | 2;
      normalizedText: string;
    }
  | {
      valid: false;
      reason: 'empty' | 'invalid_format' | 'too_many_decimals';
    };

function assertNonNegativeInt(val: number, name: string): void {
  if (!Number.isInteger(val) || val < 0) {
    throw new RangeError(`${name} 必須為非負整數，收到：${val}`);
  }
}

/** 由個位、十分位、百分位精準組合成百分位整數 centis */
export function toCentis(ones: number, tenths: number, hundredths: number): number {
  assertNonNegativeInt(ones, 'ones');
  assertNonNegativeInt(tenths, 'tenths');
  assertNonNegativeInt(hundredths, 'hundredths');
  return ones * 100 + tenths * 10 + hundredths;
}

/** 將百分位整數拆解為個位、十分位、百分位 */
export function splitCentis(centis: number): SplitCentis {
  assertNonNegativeInt(centis, 'centis');
  const whole = Math.floor(centis / 100);
  const rem = centis % 100;
  const tenths = Math.floor(rem / 10);
  const hundredths = rem % 10;
  return { whole, tenths, hundredths };
}

/** 依格式選項將 centis 轉成顯示字串（全程純整數字串組裝，無浮點轉換） */
export function formatCentis(centis: number, options: FormatCentisOptions = {}): string {
  const { whole, tenths, hundredths } = splitCentis(centis);

  if (options.fixedTwo) {
    return `${whole}.${tenths}${hundredths}`;
  }

  if (options.trimTrailingZeros) {
    if (tenths === 0 && hundredths === 0) return `${whole}`;
    if (hundredths === 0) return `${whole}.${tenths}`;
    return `${whole}.${tenths}${hundredths}`;
  }

  // 預設：若百分位為 0 且十分位不為 0 保留 1 位；若皆為 0 顯示整數；否則 2 位
  if (tenths === 0 && hundredths === 0) return `${whole}`;
  if (hundredths === 0) return `${whole}.${tenths}`;
  return `${whole}.${tenths}${hundredths}`;
}

/** 固定顯示一位小數（僅適用於 centis 為 10 的倍數，例如 150 -> "1.5"、200 -> "2.0"） */
export function formatOneDecimalCentis(centis: number): string {
  const { whole, tenths, hundredths } = splitCentis(centis);
  if (hundredths !== 0) {
    return `${whole}.${tenths}${hundredths}`;
  }
  return `${whole}.${tenths}`;
}

/** 嚴格解析小四學生輸入的小數／整數字串為百分位整數 centis（不允許負數或超過兩位小數） */
export function parseDecimalInputToCentis(raw: string): ParseDecimalResult {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { valid: false, reason: 'empty' };
  }

  // 僅允許純數字與最多 1 個小數點，且小數點前後皆須有數字（例如 0.07、1.5、5）
  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    return { valid: false, reason: 'invalid_format' };
  }

  const [wholePart, fracPart = ''] = trimmed.split('.');
  if (fracPart.length > 2) {
    return { valid: false, reason: 'too_many_decimals' };
  }

  const whole = Number.parseInt(wholePart, 10);
  const tenths = fracPart.length >= 1 ? Number.parseInt(fracPart[0], 10) : 0;
  const hundredths = fracPart.length === 2 ? Number.parseInt(fracPart[1], 10) : 0;
  const centis = toCentis(whole, tenths, hundredths);
  const decimalPlaces = fracPart.length as 0 | 1 | 2;

  return {
    valid: true,
    centis,
    decimalPlaces,
    normalizedText: formatCentis(centis, { fixedTwo: decimalPlaces === 2 }),
  };
}

/** 嚴格解析整數公分輸入（非負整數） */
export function parseWholeIntInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  return Number.parseInt(trimmed, 10);
}

/** 純整數百分位加法 */
export function addCentis(a: number, b: number): number {
  assertNonNegativeInt(a, 'a');
  assertNonNegativeInt(b, 'b');
  return a + b;
}

/** 純整數百分位減法（嚴格保證不出現負數） */
export function subCentis(a: number, b: number): number {
  assertNonNegativeInt(a, 'a');
  assertNonNegativeInt(b, 'b');
  if (a < b) {
    throw new RangeError(`四上小數減法不得為負數：${a} - ${b}`);
  }
  return a - b;
}

/** 純整數百分位大小比較 */
export function compareCentis(a: number, b: number): -1 | 0 | 1 {
  assertNonNegativeInt(a, 'a');
  assertNonNegativeInt(b, 'b');
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/** 公尺（以 centis 表示）換算為公分：1 公尺＝100 公分，數值與 centis 完全一致 */
export function metersCentisToCm(metersCentis: number): number {
  assertNonNegativeInt(metersCentis, 'metersCentis');
  return metersCentis;
}

/** 公分換算為公尺（以 centis 表示） */
export function cmToMetersCentis(cm: number): number {
  assertNonNegativeInt(cm, 'cm');
  return cm;
}

/** 公分拆解為「X 公尺 Y 公分」複名數 */
export function cmToCompoundMeters(cm: number): { meters: number; cm: number } {
  assertNonNegativeInt(cm, 'cm');
  return {
    meters: Math.floor(cm / 100),
    cm: cm % 100,
  };
}
