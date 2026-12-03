export interface FractionValue {
  /** 帶分數的整數桶數（真分數或純假分數時為 0） */
  whole: number;
  /** 散格分子（0 表示剛好整數桶） */
  numerator: number;
  /** 每 1 整桶平分成幾格（分母，必須 >= 2） */
  denominator: number;
}

export type FractionKind =
  | 'proper'         // 真分數（未滿 1 桶：whole === 0 && 0 < numerator < denominator）
  | 'improper_one'   // 等於 1 的假分數（whole === 0 && numerator === denominator）
  | 'improper'       // 大於 1 的假分數（whole === 0 && numerator > denominator）
  | 'mixed'          // 標準帶分數（whole > 0 && 0 < numerator < denominator）
  | 'whole'          // 純整數桶（whole > 0 && numerator === 0）
  | 'zero'           // 0 桶
  | 'unpacked_mixed'; // 教學過渡態（如開桶借位後的 1 又 7/6，或進位前的 1 又 9/6）

export type ComparisonResult = 'gt' | 'lt' | 'eq';
