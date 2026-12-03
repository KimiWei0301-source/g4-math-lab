import type { ComparisonResult, FractionValue } from '../../../types/fraction';
import {
  addSameDenominator,
  compareSameDenominator,
  multiplyFractionByInt,
  subtractSameDenominator,
  toTotalCells,
} from '../../../utils/fractionMath';

/** 嚴格受控隨機分母白名單（108課綱四上同分母＋單屏視覺友善） */
export const CONTROLLED_DENOMINATORS = [3, 4, 5, 6, 8] as const;
export type ControlledDenominator = (typeof CONTROLLED_DENOMINATORS)[number];

/** 全單元單一油箱與答案總桶數硬上限 */
export const MAX_BARRELS_PER_BANK = 4;

export type RngFn = () => number;

function randInt(min: number, max: number, rng: RngFn): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pickOne<T>(items: readonly T[], rng: RngFn): T {
  return items[Math.floor(rng() * items.length)];
}

function shuffle<T>(items: readonly T[], rng: RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistinct<T>(
  generator: () => T,
  signatureOf: (item: T) => string,
  avoidSignatures: Set<string>,
  maxAttempts: number = 40
): T {
  let candidate = generator();
  for (let i = 0; i < maxAttempts; i++) {
    if (!avoidSignatures.has(signatureOf(candidate))) {
      return candidate;
    }
    candidate = generator();
  }
  return candidate;
}

/* ============================================================================
 * 關卡 1：認識真分數、等於 1 假分數、大於 1 假分數／帶分數（每輪 3 題）
 * ========================================================================== */

export interface Stage1QuestionData {
  id: string;
  signature: string;
  kind: 'proper' | 'improper_one' | 'mixed';
  denominator: ControlledDenominator;
  targetCells: number;
  barrelCount: number;
  requireMixedNotation: boolean;
  acceptWholeOne: boolean;
  expected: FractionValue;
}

export function generateStage1Round(
  rng: RngFn = Math.random,
  prevSignatures: Set<string> = new Set()
): Stage1QuestionData[] {
  const used = new Set(prevSignatures);
  const dens = shuffle(CONTROLLED_DENOMINATORS, rng);

  // Q1：真分數（1 <= n < d，1 桶）
  const q1 = pickDistinct(
    () => {
      const den = pickOne(dens, rng);
      const targetCells = randInt(1, den - 1, rng);
      const signature = `s1-proper-${targetCells}-${den}`;
      return {
        id: `s1-q1-${signature}`,
        signature,
        kind: 'proper' as const,
        denominator: den,
        targetCells,
        barrelCount: 1,
        requireMixedNotation: false,
        acceptWholeOne: false,
        expected: { whole: 0, numerator: targetCells, denominator: den },
      };
    },
    (q) => q.signature,
    used
  );
  used.add(q1.signature);

  // Q2：等於 1 的假分數（d/d = 1，1 桶，優先換不同分母）
  const q2Dens = dens.filter((d) => d !== q1.denominator);
  const q2 = pickDistinct(
    () => {
      const den = pickOne(q2Dens.length > 0 ? q2Dens : dens, rng);
      const signature = `s1-one-${den}-${den}`;
      return {
        id: `s1-q2-${signature}`,
        signature,
        kind: 'improper_one' as const,
        denominator: den,
        targetCells: den,
        barrelCount: 1,
        requireMixedNotation: false,
        acceptWholeOne: true,
        expected: { whole: 0, numerator: den, denominator: den },
      };
    },
    (q) => q.signature,
    used
  );
  used.add(q2.signature);

  // Q3：大於 1 的假分數／帶分數（1~2 整桶 + 散格，總桶數 2~3 <= 4，控制點擊格數友善）
  const q3 = pickDistinct(
    () => {
      const den = pickOne(dens, rng);
      const maxWhole = den <= 5 ? 2 : 1; // 維持總格數約 4~15 格，平板好點不疲累
      const whole = randInt(1, maxWhole, rng);
      const rem = randInt(1, den - 1, rng);
      const targetCells = whole * den + rem;
      const barrelCount = Math.ceil(targetCells / den);
      const signature = `s1-mixed-${whole}-${rem}-${den}`;
      return {
        id: `s1-q3-${signature}`,
        signature,
        kind: 'mixed' as const,
        denominator: den,
        targetCells,
        barrelCount,
        requireMixedNotation: true,
        acceptWholeOne: false,
        expected: { whole, numerator: rem, denominator: den },
      };
    },
    (q) => q.signature,
    used
  );

  return [q1, q2, q3];
}

/* ============================================================================
 * 關卡 2：假分數與帶分數比大小（大於 / 小於 / 一樣多）＆ 互換（每輪 4 題）
 * ========================================================================== */

export interface Stage2CompareQuestion {
  kind: 'compare';
  id: string;
  signature: string;
  denominator: ControlledDenominator;
  barrelCount: number;
  redInitial: FractionValue;
  blueInitial: FractionValue;
  expectedComparison: ComparisonResult;
}

export interface Stage2ConvertQuestion {
  kind: 'convert';
  id: string;
  signature: string;
  direction: 'mixed_to_improper' | 'improper_to_mixed';
  denominator: ControlledDenominator;
  barrelCount: number;
  source: FractionValue;
  expected: FractionValue;
}

export type Stage2QuestionData = Stage2CompareQuestion | Stage2ConvertQuestion;

function buildCompareQuestion(
  targetComparison: ComparisonResult,
  den: ControlledDenominator,
  rng: RngFn
): Stage2CompareQuestion {
  const redGetsImproper = rng() < 0.5;
  let redTotal: number;
  let blueTotal: number;

  if (targetComparison === 'eq') {
    const whole = randInt(1, 3, rng);
    const rem = randInt(1, den - 1, rng);
    redTotal = whole * den + rem;
    blueTotal = redTotal;
  } else {
    // 收集所有合法大於 1 桶、不超過 4 桶且非純整數（餘數 1..den-1）的總格數，挑出接近的兩數以增加思考價值
    const validTotals: number[] = [];
    for (let w = 1; w <= 3; w++) {
      for (let r = 1; r <= den - 1; r++) {
        validTotals.push(w * den + r);
      }
    }
    const baseIdx = randInt(0, validTotals.length - 1, rng);
    const baseVal = validTotals[baseIdx];
    const nearby = validTotals.filter((v) => v !== baseVal && Math.abs(v - baseVal) <= Math.max(3, den - 1));
    const otherVal = pickOne(nearby.length > 0 ? nearby : validTotals.filter((v) => v !== baseVal), rng);

    const bigger = Math.max(baseVal, otherVal);
    const smaller = Math.min(baseVal, otherVal);
    if (targetComparison === 'gt') {
      redTotal = bigger;
      blueTotal = smaller;
    } else {
      redTotal = smaller;
      blueTotal = bigger;
    }
  }

  const makeNotation = (total: number, asImproper: boolean): FractionValue =>
    asImproper
      ? { whole: 0, numerator: total, denominator: den }
      : { whole: Math.floor(total / den), numerator: total % den, denominator: den };

  const redInitial = makeNotation(redTotal, redGetsImproper);
  const blueInitial = makeNotation(blueTotal, !redGetsImproper);
  const barrelCount = Math.ceil(Math.max(redTotal, blueTotal) / den);
  const signature = `s2-cmp-${targetComparison}-${den}-${redTotal}-${blueTotal}-${redGetsImproper ? 'ri' : 'rm'}`;

  return {
    kind: 'compare',
    id: signature,
    signature,
    denominator: den,
    barrelCount,
    redInitial,
    blueInitial,
    expectedComparison: compareSameDenominator(redInitial, blueInitial),
  };
}

export function generateStage2Round(
  rng: RngFn = Math.random,
  prevSignatures: Set<string> = new Set()
): Stage2QuestionData[] {
  const used = new Set(prevSignatures);
  // 隨機打亂「大於 / 小於 / 一樣多」出現順序，避免背題號
  const outcomes = shuffle<ComparisonResult>(['gt', 'lt', 'eq'], rng);
  const denOrder = shuffle(CONTROLLED_DENOMINATORS, rng);

  const compareQuestions: Stage2CompareQuestion[] = outcomes.map((outcome, idx) => {
    const q = pickDistinct(
      () => {
        const den = idx < denOrder.length ? denOrder[idx] : pickOne(CONTROLLED_DENOMINATORS, rng);
        return buildCompareQuestion(outcome, den, rng);
      },
      (item) => item.signature,
      used
    );
    used.add(q.signature);
    return q;
  });

  // 第 4 題：帶分數換假分數 或 假分數換帶分數（隨機交替，總桶數 2~4 桶）
  const convertQ = pickDistinct(
    () => {
      const den = pickOne(CONTROLLED_DENOMINATORS, rng);
      const direction: 'mixed_to_improper' | 'improper_to_mixed' =
        rng() < 0.5 ? 'mixed_to_improper' : 'improper_to_mixed';
      const whole = randInt(1, 3, rng);
      const rem = randInt(1, den - 1, rng);
      const total = whole * den + rem;
      const mixed: FractionValue = { whole, numerator: rem, denominator: den };
      const improper: FractionValue = { whole: 0, numerator: total, denominator: den };
      const barrelCount = Math.ceil(total / den);
      const signature = `s2-conv-${direction}-${den}-${whole}-${rem}`;

      return {
        kind: 'convert' as const,
        id: signature,
        signature,
        direction,
        denominator: den,
        barrelCount,
        source: direction === 'mixed_to_improper' ? mixed : improper,
        expected: direction === 'mixed_to_improper' ? improper : mixed,
      };
    },
    (item) => item.signature,
    used
  );

  return [...compareQuestions, convertQ];
}

/* ============================================================================
 * 關卡 3：同分母加減與借位（每輪強制包含：進位加 + 借位減 + 整數減分數）
 * ========================================================================== */

export interface Stage3AddQuestion {
  mode: 'add';
  subType: 'carry_add';
  id: string;
  signature: string;
  denominator: ControlledDenominator;
  initial: FractionValue;
  addend: FractionValue;
  expected: FractionValue;
  barrelCount: number;
}

export interface Stage3SubtractQuestion {
  mode: 'subtract';
  subType: 'borrow_sub' | 'whole_minus_frac';
  id: string;
  signature: string;
  denominator: ControlledDenominator;
  initial: FractionValue;
  subtrahend: FractionValue;
  expected: FractionValue;
  barrelCount: number;
}

export type Stage3QuestionData = Stage3AddQuestion | Stage3SubtractQuestion;

export function generateStage3Round(
  rng: RngFn = Math.random,
  prevSignatures: Set<string> = new Set()
): Stage3QuestionData[] {
  const used = new Set(prevSignatures);
  const denOrder = shuffle(CONTROLLED_DENOMINATORS, rng);

  // Q1：強制「滿 1 進位加法」（n1 + n2 > den，且結果總桶數 <= 4）
  const q1 = pickDistinct(
    () => {
      const den = denOrder[0];
      const w1 = randInt(1, 2, rng);
      const w2 = w1 === 1 && rng() < 0.35 ? 1 : 0; // 保證 w1 + w2 <= 2，進位後整數部 2 或 3，總桶數 3 或 4 <= 4
      const n1 = randInt(2, den - 1, rng); // 至少 2 格才能保證存在 n2 <= den - 1 使得 n1 + n2 > den
      const minN2 = den - n1 + 1;
      const n2 = randInt(minN2, den - 1, rng);
      const initial: FractionValue = { whole: w1, numerator: n1, denominator: den };
      const addend: FractionValue = { whole: w2, numerator: n2, denominator: den };
      const expected = addSameDenominator(initial, addend);
      const barrelCount = Math.ceil(toTotalCells(expected) / den);
      const signature = `s3-add-${den}-${w1}-${n1}-${w2}-${n2}`;

      return {
        mode: 'add' as const,
        subType: 'carry_add' as const,
        id: signature,
        signature,
        denominator: den,
        initial,
        addend,
        expected,
        barrelCount,
      };
    },
    (q) => q.signature,
    used
  );
  used.add(q1.signature);

  // Q2：強制「散格不夠減、須向整數借 1 的帶分數減法」（w1 >= 2, w2 >= 1, n1 < n2，且總桶數 <= 4）
  const q2 = pickDistinct(
    () => {
      const den = denOrder[1];
      const w1 = randInt(2, 3, rng);
      const w2 = randInt(1, w1 - 1, rng);
      const n1 = randInt(1, den - 2, rng); // 嚴格小於 den - 1，保證必有 n2 > n1
      const n2 = randInt(n1 + 1, den - 1, rng);
      const initial: FractionValue = { whole: w1, numerator: n1, denominator: den };
      const subtrahend: FractionValue = { whole: w2, numerator: n2, denominator: den };
      const expected = subtractSameDenominator(initial, subtrahend);
      const barrelCount = Math.ceil(toTotalCells(initial) / den);
      const signature = `s3-bsub-${den}-${w1}-${n1}-${w2}-${n2}`;

      return {
        mode: 'subtract' as const,
        subType: 'borrow_sub' as const,
        id: signature,
        signature,
        denominator: den,
        initial,
        subtrahend,
        expected,
        barrelCount,
      };
    },
    (q) => q.signature,
    used
  );
  used.add(q2.signature);

  // Q3：強制「整數減分數」（2~3 整桶減去真分數，總桶數 2~3 <= 4）
  const q3 = pickDistinct(
    () => {
      const den = denOrder[2];
      const w1 = randInt(2, 3, rng);
      const n2 = randInt(1, den - 1, rng);
      const initial: FractionValue = { whole: w1, numerator: 0, denominator: den };
      const subtrahend: FractionValue = { whole: 0, numerator: n2, denominator: den };
      const expected = subtractSameDenominator(initial, subtrahend);
      const barrelCount = w1;
      const signature = `s3-wsub-${den}-${w1}-${n2}`;

      return {
        mode: 'subtract' as const,
        subType: 'whole_minus_frac' as const,
        id: signature,
        signature,
        denominator: den,
        initial,
        subtrahend,
        expected,
        barrelCount,
      };
    },
    (q) => q.signature,
    used
  );

  return [q1, q2, q3];
}

/* ============================================================================
 * 關卡 4：分數的整數倍（真分數倍 + 帶分數倍 + 動態陷阱迷思對決，每輪 3 題）
 * ========================================================================== */

export interface Stage4AccumulateQuestion {
  kind: 'accumulate';
  subType: 'proper_mult' | 'mixed_mult';
  id: string;
  signature: string;
  denominator: ControlledDenominator;
  perLap: FractionValue;
  totalLaps: number;
  expectedImproper: FractionValue;
  expectedMixed: FractionValue;
  barrelCount: number;
}

export interface Stage4TrapOption {
  id: string;
  value: FractionValue;
  isCorrect: boolean;
  reasonKey?: 'multiply_denominator' | 'add_whole_mistake';
}

export interface Stage4TrapQuestion {
  kind: 'trap_choice';
  subType: 'trap_mult';
  id: string;
  signature: string;
  denominator: ControlledDenominator;
  perLap: FractionValue;
  totalLaps: number;
  expected: FractionValue;
  trapValue: FractionValue;
  options: Stage4TrapOption[];
  barrelCount: number;
}

export type Stage4QuestionData = Stage4AccumulateQuestion | Stage4TrapQuestion;

export function generateStage4Round(
  rng: RngFn = Math.random,
  prevSignatures: Set<string> = new Set()
): Stage4QuestionData[] {
  const used = new Set(prevSignatures);
  const denOrder = shuffle(CONTROLLED_DENOMINATORS, rng);

  // Q1：真分數整數倍（乘積 > 1 整桶、總桶數 <= 4 且總格數 <= 18 便於逐格點油）
  const q1 = pickDistinct(
    () => {
      const den = denOrder[0];
      const candidates: { num: number; laps: number }[] = [];
      for (let num = 1; num <= den - 1; num++) {
        for (let laps = 2; laps <= 4; laps++) {
          const total = num * laps;
          if (total > den && Math.ceil(total / den) <= MAX_BARRELS_PER_BANK && total <= 18) {
            candidates.push({ num, laps });
          }
        }
      }
      const chosen = pickOne(candidates, rng);
      const perLap: FractionValue = { whole: 0, numerator: chosen.num, denominator: den };
      const { improper, mixed } = multiplyFractionByInt(perLap, chosen.laps);
      const barrelCount = Math.ceil(improper.numerator / den);
      const signature = `s4-pmult-${den}-${chosen.num}-${chosen.laps}`;

      return {
        kind: 'accumulate' as const,
        subType: 'proper_mult' as const,
        id: signature,
        signature,
        denominator: den,
        perLap,
        totalLaps: chosen.laps,
        expectedImproper: improper,
        expectedMixed: mixed,
        barrelCount,
      };
    },
    (q) => q.signature,
    used
  );
  used.add(q1.signature);

  // Q2：帶分數整數倍（1 又 n/d × k，總桶數 <= 4 且總格數 <= 20 便於逐格點油）
  const q2 = pickDistinct(
    () => {
      const den = denOrder[1];
      const candidates: { num: number; laps: number }[] = [];
      for (let num = 1; num <= den - 1; num++) {
        for (let laps = 2; laps <= 3; laps++) {
          const total = (den + num) * laps;
          if (Math.ceil(total / den) <= MAX_BARRELS_PER_BANK && total <= 20) {
            candidates.push({ num, laps });
          }
        }
      }
      const chosen = pickOne(candidates, rng);
      const perLap: FractionValue = { whole: 1, numerator: chosen.num, denominator: den };
      const { improper, mixed } = multiplyFractionByInt(perLap, chosen.laps);
      const barrelCount = Math.ceil(improper.numerator / den);
      const signature = `s4-mmult-${den}-${chosen.num}-${chosen.laps}`;

      return {
        kind: 'accumulate' as const,
        subType: 'mixed_mult' as const,
        id: signature,
        signature,
        denominator: den,
        perLap,
        totalLaps: chosen.laps,
        expectedImproper: improper,
        expectedMixed: mixed,
        barrelCount,
      };
    },
    (q) => q.signature,
    used
  );
  used.add(q2.signature);

  // Q3：動態迷思陷阱對決（n * laps < den，動態生成分子分母皆乘上倍數的經典陷阱選項）
  const q3 = pickDistinct(
    () => {
      const den = denOrder[2];
      const candidates: { num: number; laps: number }[] = [];
      for (let num = 1; num <= den - 1; num++) {
        for (let laps = 2; laps <= 4; laps++) {
          if (num * laps < den) {
            candidates.push({ num, laps });
          }
        }
      }
      const chosen = pickOne(candidates, rng);
      const perLap: FractionValue = { whole: 0, numerator: chosen.num, denominator: den };
      const expected: FractionValue = {
        whole: 0,
        numerator: chosen.num * chosen.laps,
        denominator: den,
      };
      // 經典迷思陷阱：分子與分母都乘上倍數！
      const trapValue: FractionValue = {
        whole: 0,
        numerator: chosen.num * chosen.laps,
        denominator: den * chosen.laps,
      };
      const wholeTrapValue: FractionValue = {
        whole: chosen.laps,
        numerator: chosen.num,
        denominator: den,
      };

      const options = shuffle<Stage4TrapOption>(
        [
          {
            id: 'opt-trap-denom',
            value: trapValue,
            isCorrect: false,
            reasonKey: 'multiply_denominator',
          },
          {
            id: 'opt-correct',
            value: expected,
            isCorrect: true,
          },
          {
            id: 'opt-trap-mixed',
            value: wholeTrapValue,
            isCorrect: false,
            reasonKey: 'add_whole_mistake',
          },
        ],
        rng
      );

      const signature = `s4-trap-${den}-${chosen.num}-${chosen.laps}`;
      return {
        kind: 'trap_choice' as const,
        subType: 'trap_mult' as const,
        id: signature,
        signature,
        denominator: den,
        perLap,
        totalLaps: chosen.laps,
        expected,
        trapValue,
        options,
        barrelCount: 1,
      };
    },
    (q) => q.signature,
    used
  );

  return [q1, q2, q3];
}
