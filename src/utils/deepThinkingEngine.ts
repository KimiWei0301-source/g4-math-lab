/**
 * 特別館【數學深度思考館】零 UI 相依純驗證核心
 *
 * 直接複用康軒四上 4 套純數學引擎，確保零浮點誤差、無負數、除法整除、同分母與整數格點幾何：
 * - triangleGeometry.ts（第 6 單元）
 * - decimalMath.ts（第 7 單元）
 * - operationsMath.ts（第 8 單元）
 * - fractionMath.ts（第 9 單元）
 */
import type { FractionValue } from '../types/fraction';
import {
  formatCentis,
  parseDecimalInputToCentis,
  splitCentis,
} from './decimalMath';
import {
  assertSameDenominator,
  classifyFraction,
  toTotalCells,
} from './fractionMath';
import {
  evaluateTwoStep,
  type MathOperator,
  type ParenPlacement,
  type TwoStepEvaluation,
  type TwoStepExpression,
} from './operationsMath';
import {
  classifyGridTriangle,
  type AngleType,
  type GridTriangle,
  type SideType,
} from './triangleGeometry';

// ==================== 1. 關卡 1：變因推演雷達 ====================

export type PerturbDirection = 'bigger' | 'smaller' | 'same';

export interface PerturbComparison {
  direction: PerturbDirection;
  absDelta: number;
}

/** 精準比較兩個整數值（整數算式結果、百分位整數 centis、或同分母總散格數）的變化方向與絕對差 */
export function comparePerturbation(before: number, after: number): PerturbComparison {
  if (!Number.isInteger(before) || !Number.isInteger(after)) {
    throw new Error(`變因比較僅接受整數以杜絕浮點誤差，收到：${before}, ${after}`);
  }
  if (after > before) {
    return { direction: 'bigger', absDelta: after - before };
  }
  if (after < before) {
    return { direction: 'smaller', absDelta: before - after };
  }
  return { direction: 'same', absDelta: 0 };
}

// ==================== 2. 關卡 2：反例獵人法庭 ====================

export type TriangleCounterexampleResult =
  | { valid: true; sideType: 'isosceles'; angleType: 'right' | 'obtuse' }
  | {
      valid: false;
      reason: 'not_enough_points' | 'duplicate_point' | 'collinear' | 'not_isosceles' | 'still_acute';
      actualSideType?: SideType;
      actualAngleType?: AngleType;
    };

/** 檢驗「等腰三角形一定是銳角三角形」的反例（須為等腰直角或等腰鈍角） */
export function evaluateIsoscelesNonAcuteCounterexample(
  pts: GridTriangle | { x: number; y: number }[]
): TriangleCounterexampleResult {
  if (pts.length !== 3) {
    return { valid: false, reason: 'not_enough_points' };
  }
  const analysis = classifyGridTriangle([pts[0], pts[1], pts[2]]);
  if (!analysis.valid) {
    return { valid: false, reason: analysis.reason };
  }
  if (analysis.sideType === 'scalene') {
    return {
      valid: false,
      reason: 'not_isosceles',
      actualSideType: analysis.sideType,
      actualAngleType: analysis.angleType,
    };
  }
  if (analysis.angleType === 'acute') {
    return {
      valid: false,
      reason: 'still_acute',
      actualSideType: analysis.sideType,
      actualAngleType: analysis.angleType,
    };
  }
  return {
    valid: true,
    sideType: 'isosceles',
    angleType: analysis.angleType,
  };
}

export type DecimalCounterexampleResult =
  | {
      valid: true;
      largerText: string;
      largerPlaces: number;
      smallerText: string;
      smallerPlaces: number;
    }
  | {
      valid: false;
      reason: 'invalid_input' | 'same_places' | 'equal_value' | 'supports_claim';
    };

/**
 * 檢驗「小數位數越多，這個數一定越大」的反例（雙向順序皆接受）：
 * 只要其中一數的小數位數「嚴格較少」，但數值 centis「嚴格較大」即成立（例如 1.2 與 1.15）。
 * 若兩數值相等（例如 1.2 與 1.20）則回傳 equal_value，引導區分相等與大於。
 */
export function evaluateDecimalDigitCounterexample(
  rawA: string,
  rawB: string
): DecimalCounterexampleResult {
  const a = parseDecimalInputToCentis(rawA);
  const b = parseDecimalInputToCentis(rawB);
  if (!a.valid || !b.valid) {
    return { valid: false, reason: 'invalid_input' };
  }
  if (a.decimalPlaces === b.decimalPlaces) {
    return { valid: false, reason: 'same_places' };
  }
  if (a.centis === b.centis) {
    return { valid: false, reason: 'equal_value' };
  }
  if (a.decimalPlaces < b.decimalPlaces && a.centis > b.centis) {
    return {
      valid: true,
      largerText: a.normalizedText,
      largerPlaces: a.decimalPlaces,
      smallerText: b.normalizedText,
      smallerPlaces: b.decimalPlaces,
    };
  }
  if (b.decimalPlaces < a.decimalPlaces && b.centis > a.centis) {
    return {
      valid: true,
      largerText: b.normalizedText,
      largerPlaces: b.decimalPlaces,
      smallerText: a.normalizedText,
      smallerPlaces: a.decimalPlaces,
    };
  }
  return { valid: false, reason: 'supports_claim' };
}

export type ParenCounterexampleResult =
  | { valid: true; originalValue: number; withParenValue: number }
  | {
      valid: false;
      reason: 'invalid_order' | 'value_changed';
      originalValue: number;
      withParenValue?: number;
    };

/** 安全求值兩步驟算式（若中途出現負數或無法整除回傳 null） */
export function safeEvaluateTwoStep(expr: TwoStepExpression): TwoStepEvaluation | null {
  try {
    return evaluateTwoStep(expr);
  } catch {
    return null;
  }
}

/** 檢驗「算式加上括號，答案一定會改變」的反例（括號後答案必須與原式相同） */
export function evaluateParenNoChangeCounterexample(
  baseExpr: Omit<TwoStepExpression, 'parens'>,
  placement: 'left' | 'right'
): ParenCounterexampleResult {
  const orig = evaluateTwoStep({ ...baseExpr, parens: 'none' });
  const next = safeEvaluateTwoStep({ ...baseExpr, parens: placement });
  if (!next) {
    return { valid: false, reason: 'invalid_order', originalValue: orig.finalResult };
  }
  if (next.finalResult === orig.finalResult) {
    return {
      valid: true,
      originalValue: orig.finalResult,
      withParenValue: next.finalResult,
    };
  }
  return {
    valid: false,
    reason: 'value_changed',
    originalValue: orig.finalResult,
    withParenValue: next.finalResult,
  };
}

// ==================== 3. 關卡 3：WODB 四選一唯一特徵檢核器 ====================

export interface WodbReasonChoice {
  id: string;
  text: string;
  isUniqueForItem: boolean;
}

export interface WodbVerifiableItem<TData> {
  id: string;
  slotLabel: 'A' | 'B' | 'C' | 'D';
  data: TData;
  uniqueRule: (data: TData) => boolean;
  uniqueReasonText: string;
  reasonChoices: WodbReasonChoice[];
}

/**
 * 數學嚴格檢核一組 WODB 四宮格：
 * 1. 恰有 4 個物件
 * 2. 每個物件的 uniqueRule 在 4 個物件中「恰只有自己」回傳 true，其餘 3 個皆為 false
 * 3. 每個物件的選項中恰有 1 個 isUniqueForItem === true
 */
export function verifyWodbQuad<TData>(items: WodbVerifiableItem<TData>[]): {
  valid: boolean;
  violations: string[];
} {
  const violations: string[] = [];
  if (items.length !== 4) {
    violations.push(`四宮格必須恰有 4 格，收到 ${items.length}`);
    return { valid: false, violations };
  }

  for (const item of items) {
    const matched = items.filter((candidate) => item.uniqueRule(candidate.data));
    if (matched.length !== 1 || matched[0].id !== item.id) {
      violations.push(
        `物件 ${item.id} 的特徵未達唯一性（符合者：${matched.map((m) => m.id).join(', ') || '無'}）`
      );
    }
    const trueChoices = item.reasonChoices.filter((c) => c.isUniqueForItem);
    if (trueChoices.length !== 1) {
      violations.push(`物件 ${item.id} 的正確理由選項數不為 1（收到 ${trueChoices.length}）`);
    }
  }

  return { valid: violations.length === 0, violations };
}

/** 常用 WODB 複用判定小工具 */
export function isProperFractionVal(v: FractionValue): boolean {
  return classifyFraction(v) === 'proper';
}

export function isMixedFractionVal(v: FractionValue): boolean {
  return classifyFraction(v) === 'mixed';
}

export function isImproperFractionVal(v: FractionValue): boolean {
  const k = classifyFraction(v);
  return k === 'improper' || k === 'improper_one';
}

export function isEqualToOneFractionVal(v: FractionValue): boolean {
  return toTotalCells(v) === v.denominator;
}

export function getGridTriInfo(pts: GridTriangle) {
  const res = classifyGridTriangle(pts);
  if (!res.valid) {
    throw new Error(`WODB 三角形格點不合法：${res.reason}`);
  }
  return res;
}

// ==================== 4. 關卡 4：換你當出題總監（逆向建構與借位判定） ====================

export interface OpsDirectorSolution {
  a: number;
  b: number;
  c: number;
  parens: ParenPlacement;
  value: number;
}

/** 窮舉給定數字牌（3 或 4 張）在固定 op1、op2 與括號放置下的所有合法兩步驟算式 */
export function findOpsDirectorSolutions(
  tiles: number[],
  op1: MathOperator,
  op2: MathOperator
): {
  validSolutions: OpsDirectorSolution[];
  maxValue: number | null;
  reachableValues: number[];
} {
  const validSolutions: OpsDirectorSolution[] = [];
  const parensList: ParenPlacement[] = ['none', 'left', 'right'];
  const n = tiles.length;

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      for (let k = 0; k < n; k++) {
        if (k === i || k === j) continue;
        for (const parens of parensList) {
          const ev = safeEvaluateTwoStep({
            a: tiles[i],
            op1,
            b: tiles[j],
            op2,
            c: tiles[k],
            parens,
          });
          if (ev) {
            validSolutions.push({
              a: tiles[i],
              b: tiles[j],
              c: tiles[k],
              parens,
              value: ev.finalResult,
            });
          }
        }
      }
    }
  }

  const reachableSet = new Set(validSolutions.map((s) => s.value));
  const reachableValues = Array.from(reachableSet).sort((x, y) => x - y);
  const maxValue = reachableValues.length > 0 ? reachableValues[reachableValues.length - 1] : null;

  return { validSolutions, maxValue, reachableValues };
}

export type OpsDirectorEvalResult =
  | { valid: true; actualValue: number }
  | {
      valid: false;
      reason: 'incomplete' | 'invalid_tiles' | 'invalid_arithmetic' | 'wrong_value';
      actualValue?: number;
    };

/** 檢驗孩子用數字牌與括號拼出的兩步驟併式（僅於送出後呼叫，絕不提前代算） */
export function evaluateOpsDirectorAttempt(
  availableTiles: number[],
  pickedIndices: (number | null)[],
  op1: MathOperator,
  op2: MathOperator,
  parens: ParenPlacement,
  goalValue: number
): OpsDirectorEvalResult {
  if (pickedIndices.length !== 3 || pickedIndices.some((idx) => idx === null)) {
    return { valid: false, reason: 'incomplete' };
  }
  const [i, j, k] = pickedIndices as [number, number, number];
  const unique = new Set([i, j, k]);
  if (
    unique.size !== 3 ||
    i < 0 ||
    j < 0 ||
    k < 0 ||
    i >= availableTiles.length ||
    j >= availableTiles.length ||
    k >= availableTiles.length
  ) {
    return { valid: false, reason: 'invalid_tiles' };
  }

  const ev = safeEvaluateTwoStep({
    a: availableTiles[i],
    op1,
    b: availableTiles[j],
    op2,
    c: availableTiles[k],
    parens,
  });
  if (!ev) {
    return { valid: false, reason: 'invalid_arithmetic' };
  }
  if (ev.finalResult === goalValue) {
    return { valid: true, actualValue: ev.finalResult };
  }
  return { valid: false, reason: 'wrong_value', actualValue: ev.finalResult };
}

export type DecimalBorrowEvalResult =
  | { valid: true; aText: string; bText: string; diffText: string }
  | {
      valid: false;
      reason: 'invalid_input' | 'not_positive_diff' | 'wrong_diff' | 'no_hundredths_borrow';
      actualDiffText?: string;
      aHundredths?: number;
      bHundredths?: number;
    };

/**
 * 檢驗小數百分位借位造題（無窮多解）：
 * 1. 兩數皆為合法 <= 2 位小數
 * 2. A > B 且 A － B === targetCentis
 * 3. 必發生百分位借位：splitCentis(A).hundredths < splitCentis(B).hundredths
 */
export function evaluateDecimalBorrowDesign(
  rawA: string,
  rawB: string,
  targetCentis: number
): DecimalBorrowEvalResult {
  const a = parseDecimalInputToCentis(rawA);
  const b = parseDecimalInputToCentis(rawB);
  if (!a.valid || !b.valid) {
    return { valid: false, reason: 'invalid_input' };
  }
  if (a.centis <= b.centis) {
    return { valid: false, reason: 'not_positive_diff' };
  }
  const diff = a.centis - b.centis;
  const sA = splitCentis(a.centis);
  const sB = splitCentis(b.centis);

  if (diff !== targetCentis) {
    return {
      valid: false,
      reason: 'wrong_diff',
      actualDiffText: formatCentis(diff, { fixedTwo: true }),
    };
  }
  if (sA.hundredths >= sB.hundredths) {
    return {
      valid: false,
      reason: 'no_hundredths_borrow',
      actualDiffText: formatCentis(diff, { fixedTwo: true }),
      aHundredths: sA.hundredths,
      bHundredths: sB.hundredths,
    };
  }
  return {
    valid: true,
    aText: formatCentis(a.centis, { fixedTwo: true }),
    bText: formatCentis(b.centis, { fixedTwo: true }),
    diffText: formatCentis(diff, { fixedTwo: true }),
  };
}

export type FractionBorrowEvalResult =
  | { valid: true }
  | {
      valid: false;
      reason:
        | 'not_mixed_proper'
        | 'not_positive_diff'
        | 'wrong_diff'
        | 'no_borrow_needed';
      actualDiffCells?: number;
    };

/**
 * 檢驗同分母帶分數借位造題（無窮多解）：
 * 1. 同分母，且兩數散格皆為標準真分數部分（1 <= numerator < denominator，被減數 whole >= 1，減數 whole >= 1 或 >= 0 皆須有散格）
 * 2. toTotalCells(A) － toTotalCells(B) === toTotalCells(target)
 * 3. 必發生散格不夠減向整數借 1：A.numerator < B.numerator
 */
export function evaluateFractionBorrowDesign(
  a: FractionValue,
  b: FractionValue,
  target: FractionValue
): FractionBorrowEvalResult {
  assertSameDenominator(a, target);
  assertSameDenominator(b, target);
  const d = target.denominator;

  if (
    a.whole < 1 ||
    a.numerator < 1 ||
    a.numerator >= d ||
    b.whole < 1 ||
    b.numerator < 1 ||
    b.numerator >= d
  ) {
    return { valid: false, reason: 'not_mixed_proper' };
  }

  const cellsA = toTotalCells(a);
  const cellsB = toTotalCells(b);
  const targetCells = toTotalCells(target);

  if (cellsA <= cellsB) {
    return { valid: false, reason: 'not_positive_diff' };
  }

  const diffCells = cellsA - cellsB;
  if (diffCells !== targetCells) {
    return { valid: false, reason: 'wrong_diff', actualDiffCells: diffCells };
  }

  if (a.numerator >= b.numerator) {
    return { valid: false, reason: 'no_borrow_needed', actualDiffCells: diffCells };
  }

  return { valid: true };
}

// ==================== 5. 關卡 5：跨單元總決賽釘板檢核 ====================

export interface FinaleShieldCondition {
  requiredSideType: 'isosceles' | 'scalene';
  requiredAngleType: AngleType;
  avoidBottomRow: boolean;
  label: string;
}

export function evaluateFinaleShield(
  pts: { x: number; y: number }[],
  condition: FinaleShieldCondition,
  bottomRowY: number = 6
): {
  valid: boolean;
  reason?: 'not_enough_points' | 'duplicate_point' | 'collinear' | 'touched_bottom' | 'wrong_shape';
  actualSideType?: SideType;
  actualAngleType?: AngleType;
} {
  if (pts.length !== 3) {
    return { valid: false, reason: 'not_enough_points' };
  }
  const analysis = classifyGridTriangle([pts[0], pts[1], pts[2]]);
  if (!analysis.valid) {
    return { valid: false, reason: analysis.reason };
  }
  if (condition.avoidBottomRow && pts.some((p) => p.y === bottomRowY)) {
    return {
      valid: false,
      reason: 'touched_bottom',
      actualSideType: analysis.sideType,
      actualAngleType: analysis.angleType,
    };
  }
  const sideOk =
    condition.requiredSideType === 'isosceles'
      ? analysis.sideType === 'isosceles'
      : analysis.sideType === 'scalene';
  if (sideOk && analysis.angleType === condition.requiredAngleType) {
    return {
      valid: true,
      actualSideType: analysis.sideType,
      actualAngleType: analysis.angleType,
    };
  }
  return {
    valid: false,
    reason: 'wrong_shape',
    actualSideType: analysis.sideType,
    actualAngleType: analysis.angleType,
  };
}
