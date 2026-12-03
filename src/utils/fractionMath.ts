import type { ComparisonResult, FractionKind, FractionValue } from '../types/fraction';

/** 108課綱四上紅線允許之標準視覺分割分母範圍 */
export const ALLOWED_DENOMINATORS = [2, 3, 4, 5, 6, 7, 8, 10] as const;

export function validateDenominator(denominator: number): void {
  if (!Number.isInteger(denominator) || denominator < 2) {
    throw new Error(`分母必須為大於等於 2 的整數，收到：${denominator}`);
  }
}

/** 嚴格同分母守衛：四上第 9 單元嚴禁異分母運算 */
export function assertSameDenominator(a: FractionValue, b: FractionValue): void {
  validateDenominator(a.denominator);
  validateDenominator(b.denominator);
  if (a.denominator !== b.denominator) {
    throw new Error(
      `違反四上不超綱紅線：嚴禁異分母運算（收到分母 ${a.denominator} 與 ${b.denominator}）`
    );
  }
}

/** 換算為總散格數（即同分母假分數的分子） */
export function toTotalCells(value: FractionValue): number {
  validateDenominator(value.denominator);
  return value.whole * value.denominator + value.numerator;
}

/** 判斷分數目前的表現型態 */
export function classifyFraction(value: FractionValue): FractionKind {
  validateDenominator(value.denominator);
  if (value.whole === 0 && value.numerator === 0) return 'zero';
  if (value.whole === 0) {
    if (value.numerator < value.denominator) return 'proper';
    if (value.numerator === value.denominator) return 'improper_one';
    return 'improper';
  }
  if (value.numerator === 0) return 'whole';
  if (value.numerator < value.denominator) return 'mixed';
  return 'unpacked_mixed';
}

/**
 * 將總散格數打包為整數桶＋剩餘散格（帶分數／整數／真分數）。
 * 注意：嚴格遵守不強制約分原則，原樣保留分母！
 */
export function packToMixed(totalCells: number, denominator: number): FractionValue {
  validateDenominator(denominator);
  if (!Number.isInteger(totalCells) || totalCells < 0) {
    throw new Error(`總格數必須為非負整數，收到：${totalCells}`);
  }
  const whole = Math.floor(totalCells / denominator);
  const numerator = totalCells % denominator;
  return { whole, numerator, denominator };
}

/** 將帶分數或整數拆開成純散格（假分數），保留原分母不約分 */
export function unpackToImproper(value: FractionValue): FractionValue {
  validateDenominator(value.denominator);
  return {
    whole: 0,
    numerator: toTotalCells(value),
    denominator: value.denominator,
  };
}

/** 同分母比大小 */
export function compareSameDenominator(a: FractionValue, b: FractionValue): ComparisonResult {
  assertSameDenominator(a, b);
  const cellsA = toTotalCells(a);
  const cellsB = toTotalCells(b);
  if (cellsA > cellsB) return 'gt';
  if (cellsA < cellsB) return 'lt';
  return 'eq';
}

/** 同分母分數相等檢查（油量相同，不論是否打包） */
export function isEquivalentSameDenominator(a: FractionValue, b: FractionValue): boolean {
  if (a.denominator !== b.denominator) return false;
  return toTotalCells(a) === toTotalCells(b);
}

/** 完全相同的記法檢查（整數、分子、分母皆一致） */
export function isExactNotationMatch(a: FractionValue, b: FractionValue): boolean {
  return (
    a.whole === b.whole &&
    a.numerator === b.numerator &&
    a.denominator === b.denominator
  );
}

/** 同分母分數加法（自動滿桶打包，絕不約分） */
export function addSameDenominator(a: FractionValue, b: FractionValue): FractionValue {
  assertSameDenominator(a, b);
  return packToMixed(toTotalCells(a) + toTotalCells(b), a.denominator);
}

/**
 * 向整數借 1 桶開蓋倒進散格區：
 * 1 整桶固定倒出 denominator 格（絕不是 10 格！）
 */
export function borrowOneBarrel(value: FractionValue): FractionValue {
  validateDenominator(value.denominator);
  if (value.whole < 1) {
    throw new Error('沒有整桶可以開蓋借位');
  }
  return {
    whole: value.whole - 1,
    numerator: value.numerator + value.denominator,
    denominator: value.denominator,
  };
}

/** 同分母分數減法（支援不夠減借位，絕不約分） */
export function subtractSameDenominator(
  minuend: FractionValue,
  subtrahend: FractionValue
): FractionValue {
  assertSameDenominator(minuend, subtrahend);
  const diff = toTotalCells(minuend) - toTotalCells(subtrahend);
  if (diff < 0) {
    throw new Error('被減數油量小於減數，無法相減');
  }
  return packToMixed(diff, minuend.denominator);
}

/**
 * 分數的整數倍（對應 9-4 同分母連加概念）：
 * 分母（油桶規格）從頭到尾不變，僅分子／整數乘以整數倍！
 */
export function multiplyFractionByInt(
  value: FractionValue,
  multiplier: number
): { improper: FractionValue; mixed: FractionValue } {
  validateDenominator(value.denominator);
  if (!Number.isInteger(multiplier) || multiplier < 0) {
    throw new Error(`倍數必須為非負整數，收到：${multiplier}`);
  }
  const totalCells = toTotalCells(value) * multiplier;
  return {
    improper: {
      whole: 0,
      numerator: totalCells,
      denominator: value.denominator,
    },
    mixed: packToMixed(totalCells, value.denominator),
  };
}

/**
 * 偵測學生在借位減法中是否犯了「借 1 當 10」的經典迷思：
 * 例如 3 又 1/6 - 1 又 4/6，正解 1 又 3/6，借 1 當 10 會算出 1 又 7/6（或 1 又 6/6）；
 * 例如 2 - 3/5，正解 1 又 2/5，借 1 當 10 會算出 1 又 7/5（或 7/5）。
 */
export function isBorrowAsTenMistake(
  minuend: FractionValue,
  subtrahend: FractionValue,
  studentAnswer: FractionValue
): boolean {
  if (minuend.denominator === 10) return false;
  const expected = subtractSameDenominator(minuend, subtrahend);
  const tenOffset = 10 - minuend.denominator;
  const borrowedAsTenNumerator = expected.numerator + tenOffset;
  const forgotOriginalScatterNumerator = 10 - subtrahend.numerator;

  return (
    studentAnswer.denominator === minuend.denominator &&
    (studentAnswer.numerator === borrowedAsTenNumerator ||
      studentAnswer.numerator === forgotOriginalScatterNumerator ||
      studentAnswer.numerator === minuend.numerator + 10)
  );
}
