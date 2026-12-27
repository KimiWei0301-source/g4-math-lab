import {
  composeStage5DynamicRound,
  type ContradictionCourtQuestion,
  type Stage5PoolOptions,
} from '../../../components/thinking';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';
import {
  generateUnit09ContradictionCourt,
  generateUnit09QuestionAsker,
  type Unit09QuestionAskerQuestion,
} from './unit09ThinkingGenerators';
import type { ComparisonResult, FractionValue } from '../../../types/fraction';
import {
  addSameDenominator,
  compareSameDenominator,
  multiplyFractionByInt,
  packToMixed,
  subtractSameDenominator,
  toTotalCells,
} from '../../../utils/fractionMath';

/** 嚴格受控隨機分母白名單（108課綱四上同分母＋單屏視覺友善） */
export const CONTROLLED_DENOMINATORS = [3, 4, 5, 6, 8] as const;
export type ControlledDenominator = (typeof CONTROLLED_DENOMINATORS)[number];

/** 全單元單一油箱與答案總桶數硬上限 */
export const MAX_BARRELS_PER_BANK = 4;

/** 單元 9 跨生活情境變體庫（F1 賽車、棒球場、星狐營地、烘焙坊、日常採買） */
export const U9_LIFE_STORY_THEMES: readonly { id: string; label: string }[] = [
  { id: 'f1-pit', label: 'F1 賽車維修站油箱' },
  { id: 'baseball-hydration', label: '棒球場運動飲料桶' },
  { id: 'starfox-camp', label: '星狐訓練營能量槽' },
  { id: 'bakery-batter', label: '烘焙坊鮮奶量杯' },
  { id: 'market-juice', label: '市集鮮榨果汁壺' },
  { id: 'kitchen-honey', label: '廚房蜂蜜分裝罐' },
];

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
  deckKey: string,
  rng: RngFn,
  maxAttempts: number = 32
): T {
  const [picked] = generateFreshProcedural<T>({
    deckKey,
    count: 1,
    generator: () => generator(),
    getSignature: signatureOf,
    prevSignatures: avoidSignatures,
    maxAttemptsPerItem: maxAttempts,
    rng,
  });
  return picked;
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
  storyTheme?: string;
}

export function generateStage1Round(
  rng: RngFn = Math.random,
  prevSignatures: Set<string> = new Set()
): Stage1QuestionData[] {
  const used = new Set(prevSignatures);
  const dens = shuffle(CONTROLLED_DENOMINATORS, rng);
  const themes = drawFreshItems({
    deckKey: 'math-4a-unit09:stage1:themes',
    pool: U9_LIFE_STORY_THEMES,
    getId: (t) => t.id,
    count: 3,
    rng,
  });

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
        storyTheme: themes[0].label,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit09:stage1:proper',
    rng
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
        storyTheme: themes[1].label,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit09:stage1:one',
    rng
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
        storyTheme: themes[2].label,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit09:stage1:mixed',
    rng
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
      used,
      `math-4a-unit09:stage2:compare-${outcome}`,
      rng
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
    used,
    'math-4a-unit09:stage2:convert',
    rng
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
    used,
    'math-4a-unit09:stage3:carry-add',
    rng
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
    used,
    'math-4a-unit09:stage3:borrow-sub',
    rng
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
    used,
    'math-4a-unit09:stage3:whole-sub',
    rng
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
    used,
    'math-4a-unit09:stage4:proper-mult',
    rng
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
    used,
    'math-4a-unit09:stage4:mixed-mult',
    rng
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
    used,
    'math-4a-unit09:stage4:trap-mult',
    rng
  );

  return [q1, q2, q3];
}

/* ============================================================================
 * 關卡 5：總監邏輯挑戰室（每輪動態生成 3 種進階邏輯題型）
 * - 題型 1：菜鳥工程師抓錯偵探（除錯思維，4 種經典漏洞動態代數）
 * - 題型 2：賽道逆向倒推（反推因果，保證整除與不超 4 桶）
 * - 題型 3：進站策略總監（多條件決策，非唯一解，保證必有可行策略且全衝刺會爆油）
 * ========================================================================== */

export type RichMathSegment =
  | { kind: 'text'; text: string }
  | { kind: 'strong'; text: string }
  | { kind: 'fraction'; value: FractionValue };

export type Stage5BugType =
  | 'borrow_as_10'
  | 'multiply_denom'
  | 'swap_quotient_remainder'
  | 'forgot_carry';

export interface Stage5DebugStep {
  stepNumber: 1 | 2 | 3;
  title: string;
  segments: RichMathSegment[];
}

export interface Stage5DebugReasonOption {
  id: string;
  isCorrect: boolean;
  segments: RichMathSegment[];
}

export interface Stage5DebugQuestion {
  kind: 'debug_detective';
  id: string;
  signature: string;
  bugType: Stage5BugType;
  denominator: ControlledDenominator;
  problemSegments: RichMathSegment[];
  steps: [Stage5DebugStep, Stage5DebugStep, Stage5DebugStep];
  /** 0-indexed 唯一最先出錯步驟（1 或 2） */
  buggyStepIndex: 1 | 2;
  reasons: Stage5DebugReasonOption[];
  correctAnswer: FractionValue;
  barrelCount: number;
}

export type Stage5ReverseSubType = 'find_per_lap' | 'find_initial';

export interface Stage5ReverseQuestion {
  kind: 'reverse_deduction';
  id: string;
  signature: string;
  subType: Stage5ReverseSubType;
  denominator: ControlledDenominator;
  laps: number;
  initialFuel: FractionValue;
  perLapFuel: FractionValue;
  remainingFuel: FractionValue;
  expected: FractionValue;
  scratchBarrelCount: number;
}

export type Stage5StrategyConstraintType = 'min_sprint' | 'min_reserve';
export type LapDriveMode = 'sprint' | 'eco';

export interface Stage5StrategyQuestion {
  kind: 'pit_strategy';
  id: string;
  signature: string;
  denominator: ControlledDenominator;
  totalLaps: number;
  capacityWhole: number;
  capacityCells: number;
  sprintFuel: FractionValue;
  ecoFuel: FractionValue;
  sprintCells: number;
  ecoCells: number;
  constraintType: Stage5StrategyConstraintType;
  minSprintLaps: number;
  minReserveCells: number;
  minReserveFuel: FractionValue;
  /** 全部合法的衝刺圈數集合（必為非空，且每種圈數皆具多組圈次排列） */
  feasibleSprintCounts: number[];
  barrelCount: number;
}

export type Stage5QuestionData =
  | Stage5DebugQuestion
  | Stage5ReverseQuestion
  | Stage5StrategyQuestion;

export interface Stage5StrategyEvaluation {
  passed: boolean;
  reasonKey: 'passed' | 'out_of_fuel' | 'reserve_too_low' | 'too_few_sprints';
  usedCells: number;
  remainingCells: number;
  sprintCount: number;
  stoppedAtLap: number;
}

/** 檢驗孩子排出的每圈衝刺／省油策略是否同時滿足油箱上限與所有動態限制條件 */
export function evaluateStage5Strategy(
  question: Stage5StrategyQuestion,
  lapModes: readonly LapDriveMode[]
): Stage5StrategyEvaluation {
  let runningUsed = 0;
  let outOfFuelAtLap = question.totalLaps;
  let ranOut = false;

  for (let i = 0; i < question.totalLaps; i++) {
    const mode = lapModes[i] ?? 'eco';
    runningUsed += mode === 'sprint' ? question.sprintCells : question.ecoCells;
    if (!ranOut && runningUsed > question.capacityCells) {
      ranOut = true;
      outOfFuelAtLap = i + 1;
    }
  }

  const usedCells = runningUsed;
  const remainingCells = question.capacityCells - usedCells;
  const sprintCount = lapModes.filter((m) => m === 'sprint').length;

  if (usedCells > question.capacityCells) {
    return {
      passed: false,
      reasonKey: 'out_of_fuel',
      usedCells,
      remainingCells,
      sprintCount,
      stoppedAtLap: outOfFuelAtLap,
    };
  }

  if (remainingCells < question.minReserveCells) {
    return {
      passed: false,
      reasonKey: 'reserve_too_low',
      usedCells,
      remainingCells,
      sprintCount,
      stoppedAtLap: question.totalLaps,
    };
  }

  if (sprintCount < question.minSprintLaps) {
    return {
      passed: false,
      reasonKey: 'too_few_sprints',
      usedCells,
      remainingCells,
      sprintCount,
      stoppedAtLap: question.totalLaps,
    };
  }

  return {
    passed: true,
    reasonKey: 'passed',
    usedCells,
    remainingCells,
    sprintCount,
    stoppedAtLap: question.totalLaps,
  };
}

function generateStage5DebugQuestion(
  rng: RngFn,
  used: Set<string>,
  preferredDen: ControlledDenominator
): Stage5DebugQuestion {
  const bugTypes: readonly Stage5BugType[] = [
    'borrow_as_10',
    'multiply_denom',
    'swap_quotient_remainder',
    'forgot_carry',
  ];

  return pickDistinct(
    () => {
      const [bugType] = drawFreshItems({
        deckKey: 'math-4a-unit09:stage5:debug-type',
        pool: bugTypes,
        getId: (t) => t,
        count: 1,
        rng,
      });
      const den = rng() < 0.7 ? preferredDen : pickOne(CONTROLLED_DENOMINATORS, rng);

      if (bugType === 'borrow_as_10') {
        const aWhole = randInt(2, 3, rng);
        const bWhole = randInt(1, aWhole - 1, rng);
        const aNum = randInt(1, den - 2, rng);
        const bNum = randInt(aNum + 1, den - 1, rng);

        const minuend: FractionValue = { whole: aWhole, numerator: aNum, denominator: den };
        const subtrahend: FractionValue = { whole: bWhole, numerator: bNum, denominator: den };
        const wrongRewritten: FractionValue = {
          whole: aWhole - 1,
          numerator: aNum + 10,
          denominator: den,
        };
        const wrongResult: FractionValue = {
          whole: aWhole - 1 - bWhole,
          numerator: aNum + 10 - bNum,
          denominator: den,
        };
        const correctAnswer = subtractSameDenominator(minuend, subtrahend);
        const signature = `s5-dbg-borrow10-${den}-${aWhole}-${aNum}-${bWhole}-${bNum}`;

        const reasons = shuffle<Stage5DebugReasonOption>(
          [
            {
              id: 'reason-correct',
              isCorrect: true,
              segments: [
                { kind: 'text', text: '這台車 1 整桶只有 ' },
                { kind: 'strong', text: `${den} 格` },
                { kind: 'text', text: '，向整數借 1 桶只能倒出 ' },
                { kind: 'strong', text: `${den} 格` },
                { kind: 'text', text: '，不能當成 10 格！' },
              ],
            },
            {
              id: 'reason-d1',
              isCorrect: false,
              segments: [
                {
                  kind: 'text',
                  text: '同分母分數減法不用向整桶借位，直接拿大的分子減小的分子就可以了。',
                },
              ],
            },
            {
              id: 'reason-d2',
              isCorrect: false,
              segments: [
                { kind: 'text', text: '向整數借 1 桶開蓋之後，分母也必須跟著減 1 變成 ' },
                { kind: 'strong', text: `${den - 1}` },
                { kind: 'text', text: ' 才對。' },
              ],
            },
          ],
          rng
        );

        return {
          kind: 'debug_detective' as const,
          id: signature,
          signature,
          bugType,
          denominator: den,
          problemSegments: [
            { kind: 'fraction', value: minuend },
            { kind: 'strong', text: ' － ' },
            { kind: 'fraction', value: subtrahend },
            { kind: 'text', text: ' ＝ ？' },
          ],
          steps: [
            {
              stepNumber: 1,
              title: '確認分母與散格夠不夠減',
              segments: [
                { kind: 'text', text: '1 整桶有 ' },
                { kind: 'strong', text: `${den} 格` },
                { kind: 'text', text: '；散格 ' },
                { kind: 'strong', text: `${aNum} 格` },
                { kind: 'text', text: ' 不夠減 ' },
                { kind: 'strong', text: `${bNum} 格` },
                { kind: 'text', text: '，決定向整桶借 1 桶。' },
              ],
            },
            {
              stepNumber: 2,
              title: '開蓋借 1 桶改寫被減數',
              segments: [
                { kind: 'text', text: '整桶少 1 變 ' },
                { kind: 'strong', text: `${aWhole - 1}` },
                { kind: 'text', text: ' 桶，把借出的 1 桶當成 ' },
                { kind: 'strong', text: '10 格' },
                { kind: 'text', text: '，改寫成 ' },
                { kind: 'fraction', value: wrongRewritten },
                { kind: 'text', text: ' 桶。' },
              ],
            },
            {
              stepNumber: 3,
              title: '整桶減整桶、散格減散格',
              segments: [
                { kind: 'text', text: '拿改寫後的數字減去 ' },
                { kind: 'fraction', value: subtrahend },
                { kind: 'text', text: '，得出 ' },
                { kind: 'fraction', value: wrongResult },
                { kind: 'text', text: ' 桶。' },
              ],
            },
          ],
          buggyStepIndex: 1 as const,
          reasons,
          correctAnswer,
          barrelCount: Math.min(MAX_BARRELS_PER_BANK, aWhole + 1),
        };
      }

      if (bugType === 'multiply_denom') {
        const n = randInt(1, den - 1, rng);
        const k = randInt(2, 3, rng);
        const perLap: FractionValue = { whole: 0, numerator: n, denominator: den };
        const wrongResult: FractionValue = {
          whole: 0,
          numerator: n * k,
          denominator: den * k,
        };
        const correctAnswer = multiplyFractionByInt(perLap, k).mixed;
        const signature = `s5-dbg-multden-${den}-${n}-${k}`;

        const reasons = shuffle<Stage5DebugReasonOption>(
          [
            {
              id: 'reason-correct',
              isCorrect: true,
              segments: [
                { kind: 'text', text: '1 整桶平分 ' },
                { kind: 'strong', text: `${den} 格` },
                { kind: 'text', text: ' 的規格（分母）不會變，只能把分子乘以 ' },
                { kind: 'strong', text: `${k}` },
                { kind: 'text', text: '，分母不能乘！' },
              ],
            },
            {
              id: 'reason-d1',
              isCorrect: false,
              segments: [
                { kind: 'text', text: '算分數的整數倍時，應該只把分母乘以 ' },
                { kind: 'strong', text: `${k}` },
                { kind: 'text', text: '，分子要保持原本的 ' },
                { kind: 'strong', text: `${n}` },
                { kind: 'text', text: ' 不動。' },
              ],
            },
            {
              id: 'reason-d2',
              isCorrect: false,
              segments: [
                { kind: 'text', text: '分數乘以 ' },
                { kind: 'strong', text: `${k}` },
                { kind: 'text', text: ' 時，必須直接把 ' },
                { kind: 'strong', text: `${k}` },
                { kind: 'text', text: ' 寫到整數桶的位置才對。' },
              ],
            },
          ],
          rng
        );

        return {
          kind: 'debug_detective' as const,
          id: signature,
          signature,
          bugType,
          denominator: den,
          problemSegments: [
            { kind: 'fraction', value: perLap },
            { kind: 'strong', text: ` × ${k} 圈` },
            { kind: 'text', text: ' ＝ ？' },
          ],
          steps: [
            {
              stepNumber: 1,
              title: '讀取每圈耗油與總圈數',
              segments: [
                { kind: 'text', text: '每跑 1 圈需要 ' },
                { kind: 'fraction', value: perLap },
                { kind: 'text', text: ' 桶（每桶平分 ' },
                { kind: 'strong', text: `${den} 格` },
                { kind: 'text', text: '），總共跑 ' },
                { kind: 'strong', text: `${k} 圈` },
                { kind: 'text', text: '。' },
              ],
            },
            {
              stepNumber: 2,
              title: '乘上圈數算出新分數',
              segments: [
                { kind: 'text', text: '把分子 ' },
                { kind: 'strong', text: `${n} × ${k} ＝ ${n * k}` },
                { kind: 'text', text: '，分母也一起乘以 ' },
                { kind: 'strong', text: `${k}` },
                { kind: 'text', text: '（' },
                { kind: 'strong', text: `${den} × ${k} ＝ ${den * k}` },
                { kind: 'text', text: '）。' },
              ],
            },
            {
              stepNumber: 3,
              title: '填寫總加油單準備出發',
              segments: [
                { kind: 'text', text: '依照上面算出的數字，寫下總共需要 ' },
                { kind: 'fraction', value: wrongResult },
                { kind: 'text', text: ' 桶油。' },
              ],
            },
          ],
          buggyStepIndex: 1 as const,
          reasons,
          correctAnswer,
          barrelCount: Math.min(MAX_BARRELS_PER_BANK, Math.max(1, Math.ceil((n * k) / den))),
        };
      }

      if (bugType === 'swap_quotient_remainder') {
        const pairs: { q: number; r: number }[] = [];
        for (let q = 1; q <= 3; q++) {
          for (let r = 1; r <= den - 1; r++) {
            if (q !== r && q + 1 <= MAX_BARRELS_PER_BANK) {
              pairs.push({ q, r });
            }
          }
        }
        const { q, r } = pickOne(pairs, rng);
        const totalCells = q * den + r;
        const sourceImproper: FractionValue = {
          whole: 0,
          numerator: totalCells,
          denominator: den,
        };
        const wrongMixed: FractionValue = {
          whole: r,
          numerator: q,
          denominator: den,
        };
        const correctAnswer: FractionValue = {
          whole: q,
          numerator: r,
          denominator: den,
        };
        const signature = `s5-dbg-swapqr-${den}-${q}-${r}`;

        const reasons = shuffle<Stage5DebugReasonOption>(
          [
            {
              id: 'reason-correct',
              isCorrect: true,
              segments: [
                { kind: 'text', text: '商 ' },
                { kind: 'strong', text: `${q}` },
                { kind: 'text', text: ' 代表裝滿 ' },
                { kind: 'strong', text: `${q} 整桶` },
                { kind: 'text', text: '，餘數 ' },
                { kind: 'strong', text: `${r}` },
                { kind: 'text', text: ' 代表剩下的散格，商和餘數位置寫反了！' },
              ],
            },
            {
              id: 'reason-d1',
              isCorrect: false,
              segments: [
                { kind: 'text', text: '假分數換帶分數時不能用除法，應該用 ' },
                { kind: 'strong', text: `${totalCells} － ${den}` },
                { kind: 'text', text: ' 算出整桶數才對。' },
              ],
            },
            {
              id: 'reason-d2',
              isCorrect: false,
              segments: [
                { kind: 'text', text: '換成帶分數之後，原本的分母 ' },
                { kind: 'strong', text: `${den}` },
                { kind: 'text', text: ' 必須改成餘數 ' },
                { kind: 'strong', text: `${r}` },
                { kind: 'text', text: ' 才算完成。' },
              ],
            },
          ],
          rng
        );

        return {
          kind: 'debug_detective' as const,
          id: signature,
          signature,
          bugType,
          denominator: den,
          problemSegments: [
            { kind: 'text', text: '將假分數 ' },
            { kind: 'fraction', value: sourceImproper },
            { kind: 'text', text: ' 桶換成帶分數' },
          ],
          steps: [
            {
              stepNumber: 1,
              title: '確認 1 整桶有幾格',
              segments: [
                { kind: 'text', text: '這台車每 1 整桶平分成 ' },
                { kind: 'strong', text: `${den} 格` },
                { kind: 'text', text: '，現在一共有 ' },
                { kind: 'strong', text: `${totalCells} 格` },
                { kind: 'text', text: ' 散油要打包。' },
              ],
            },
            {
              stepNumber: 2,
              title: '用除法算出整桶數與剩餘格數',
              segments: [
                { kind: 'text', text: '算算看能裝滿幾整桶：' },
                { kind: 'strong', text: `${totalCells} ÷ ${den} ＝ ${q} … ${r}` },
                { kind: 'text', text: '（商是 ' },
                { kind: 'strong', text: `${q}` },
                { kind: 'text', text: '，餘數是 ' },
                { kind: 'strong', text: `${r}` },
                { kind: 'text', text: '）。' },
              ],
            },
            {
              stepNumber: 3,
              title: '寫成帶分數記法',
              segments: [
                { kind: 'text', text: '把餘數寫在整數桶、商寫在分子散格，寫成 ' },
                { kind: 'fraction', value: wrongMixed },
                { kind: 'text', text: ' 桶。' },
              ],
            },
          ],
          buggyStepIndex: 2 as const,
          reasons,
          correctAnswer,
          barrelCount: Math.min(MAX_BARRELS_PER_BANK, q + 1),
        };
      }

      // forgot_carry：同分母加法散格滿桶漏進位
      const wholePairs: readonly { aW: number; bW: number }[] = [
        { aW: 1, bW: 1 },
        { aW: 1, bW: 0 },
        { aW: 2, bW: 0 },
      ];
      const { aW, bW } = pickOne(wholePairs, rng);
      const scatterPairs: { aN: number; bN: number }[] = [];
      for (let aN = 1; aN <= den - 1; aN++) {
        for (let bN = 1; bN <= den - 1; bN++) {
          if (aN + bN > den) {
            scatterPairs.push({ aN, bN });
          }
        }
      }
      const { aN, bN } = pickOne(scatterPairs, rng);
      const baseWhole = aW + bW;
      const sumScatter = aN + bN;
      const rem = sumScatter - den;

      const leftVal: FractionValue = { whole: aW, numerator: aN, denominator: den };
      const rightVal: FractionValue = { whole: bW, numerator: bN, denominator: den };
      const wrongResult: FractionValue = { whole: baseWhole, numerator: rem, denominator: den };
      const correctAnswer = addSameDenominator(leftVal, rightVal);
      const signature = `s5-dbg-carry-${den}-${aW}-${aN}-${bW}-${bN}`;

      const reasons = shuffle<Stage5DebugReasonOption>(
        [
          {
            id: 'reason-correct',
            isCorrect: true,
            segments: [
              { kind: 'text', text: '散格湊滿 ' },
              { kind: 'strong', text: `${den} 格` },
              { kind: 'text', text: ' 就變成了 1 整桶，必須進位多加 1，整數應該變成 ' },
              { kind: 'strong', text: `${baseWhole + 1}` },
              { kind: 'text', text: ' 桶才對！' },
            ],
          },
          {
            id: 'reason-d1',
            isCorrect: false,
            segments: [
              { kind: 'text', text: '同分母分數相加時，分母也必須一起相加變成 ' },
              { kind: 'strong', text: `${den * 2}` },
              { kind: 'text', text: ' 格才對。' },
            ],
          },
          {
            id: 'reason-d2',
            isCorrect: false,
            segments: [
              { kind: 'text', text: '散格加起來超過 ' },
              { kind: 'strong', text: `${den}` },
              { kind: 'text', text: ' 格時，必須把多出來的 ' },
              { kind: 'strong', text: `${rem}` },
              { kind: 'text', text: ' 格直接捨去不寫。' },
            ],
          },
        ],
        rng
      );

      const step1Segments: RichMathSegment[] =
        bW > 0
          ? [
              { kind: 'text', text: '把兩邊的整桶加起來：' },
              { kind: 'strong', text: `${aW} ＋ ${bW} ＝ ${baseWhole}` },
              { kind: 'text', text: ' 整桶。' },
            ]
          : [
              { kind: 'text', text: '先數數看原本封好的整桶，一共有 ' },
              { kind: 'strong', text: `${baseWhole}` },
              { kind: 'text', text: ' 整桶。' },
            ];

      return {
        kind: 'debug_detective' as const,
        id: signature,
        signature,
        bugType: 'forgot_carry' as const,
        denominator: den,
        problemSegments: [
          { kind: 'fraction', value: leftVal },
          { kind: 'strong', text: ' ＋ ' },
          { kind: 'fraction', value: rightVal },
          { kind: 'text', text: ' ＝ ？' },
        ],
        steps: [
          {
            stepNumber: 1,
            title: '先算整桶數量',
            segments: step1Segments,
          },
          {
            stepNumber: 2,
            title: '把散格合起來看有沒有滿桶',
            segments: [
              { kind: 'text', text: '散格相加：' },
              { kind: 'strong', text: `${aN} ＋ ${bN} ＝ ${sumScatter}` },
              { kind: 'text', text: ' 格，超過 1 整桶（' },
              { kind: 'strong', text: `${den} 格` },
              { kind: 'text', text: '）還多出 ' },
              { kind: 'strong', text: `${rem} 格` },
              { kind: 'text', text: '。' },
            ],
          },
          {
            stepNumber: 3,
            title: '寫下最後總油量',
            segments: [
              { kind: 'text', text: '把多出的 ' },
              { kind: 'strong', text: `${rem} 格` },
              { kind: 'text', text: ' 寫在分子，整桶照寫 ' },
              { kind: 'strong', text: `${baseWhole}` },
              { kind: 'text', text: ' 桶，得出 ' },
              { kind: 'fraction', value: wrongResult },
              { kind: 'text', text: ' 桶。' },
            ],
          },
        ],
        buggyStepIndex: 2 as const,
        reasons,
        correctAnswer,
        barrelCount: Math.min(MAX_BARRELS_PER_BANK, baseWhole + 2),
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit09:stage5:debug',
    rng
  );
}

function generateStage5ReverseQuestion(
  rng: RngFn,
  used: Set<string>,
  preferredDen: ControlledDenominator
): Stage5ReverseQuestion {
  const subTypes: readonly Stage5ReverseSubType[] = ['find_per_lap', 'find_initial'];

  return pickDistinct(
    () => {
      const [subType] = drawFreshItems({
        deckKey: 'math-4a-unit09:stage5:reverse-type',
        pool: subTypes,
        getId: (t) => t,
        count: 1,
        rng,
      });
      const den = rng() < 0.7 ? preferredDen : pickOne(CONTROLLED_DENOMINATORS, rng);
      const maxCells = MAX_BARRELS_PER_BANK * den;

      const candidates: { laps: number; perLapCells: number; remainingCells: number }[] = [];
      for (let laps = 2; laps <= 4; laps++) {
        for (let perLapCells = 1; perLapCells <= den + Math.floor(den / 2); perLapCells++) {
          // 確保每圈耗油是真分數或帶分數（不要剛好是整數桶，更能練分數推理）
          if (perLapCells % den === 0) continue;
          const usedCells = perLapCells * laps;
          if (usedCells >= maxCells) continue;

          const minRem = 1;
          const maxRem = maxCells - usedCells;
          for (let rem = minRem; rem <= maxRem; rem++) {
            const initialCells = usedCells + rem;
            if (initialCells <= den) continue;
            if (initialCells > maxCells) continue;
            // 優先讓出發或剩餘至少一方帶散格，更能展現借位或進位推理
            if (rem % den === 0 && initialCells % den === 0) continue;
            candidates.push({ laps, perLapCells, remainingCells: rem });
          }
        }
      }

      const chosen = pickOne(candidates, rng);
      const initialCells = chosen.perLapCells * chosen.laps + chosen.remainingCells;
      const initialFuel = packToMixed(initialCells, den);
      const perLapFuel = packToMixed(chosen.perLapCells, den);
      const remainingFuel = packToMixed(chosen.remainingCells, den);
      const expected = subType === 'find_per_lap' ? perLapFuel : initialFuel;
      const scratchBarrelCount = Math.min(
        MAX_BARRELS_PER_BANK,
        Math.max(2, Math.ceil(initialCells / den))
      );
      const signature = `s5-rev-${subType}-${den}-${chosen.laps}-${chosen.perLapCells}-${chosen.remainingCells}`;

      return {
        kind: 'reverse_deduction' as const,
        id: signature,
        signature,
        subType,
        denominator: den,
        laps: chosen.laps,
        initialFuel,
        perLapFuel,
        remainingFuel,
        expected,
        scratchBarrelCount,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit09:stage5:reverse',
    rng
  );
}

function generateStage5StrategyQuestion(
  rng: RngFn,
  used: Set<string>,
  preferredDen: ControlledDenominator
): Stage5StrategyQuestion {
  const constraintTypes: readonly Stage5StrategyConstraintType[] = ['min_sprint', 'min_reserve'];

  return pickDistinct(
    () => {
      const [constraintType] = drawFreshItems({
        deckKey: 'math-4a-unit09:stage5:strategy-type',
        pool: constraintTypes,
        getId: (t) => t,
        count: 1,
        rng,
      });
      const den = rng() < 0.7 ? preferredDen : pickOne(CONTROLLED_DENOMINATORS, rng);

      interface Candidate {
        totalLaps: number;
        capacityWhole: number;
        sprintCells: number;
        ecoCells: number;
        minSprintLaps: number;
        minReserveCells: number;
        feasibleSprintCounts: number[];
      }

      const candidates: Candidate[] = [];
      for (const totalLaps of [4, 5]) {
        for (const capacityWhole of [3, 4]) {
          const capacityCells = capacityWhole * den;
          for (let sprintCells = 2; sprintCells <= den - 1; sprintCells++) {
            for (let ecoCells = 1; ecoCells < sprintCells; ecoCells++) {
              if (constraintType === 'min_sprint') {
                // 全衝刺必超過油箱上限（逼出策略取捨），全省油不可爆油
                if (totalLaps * sprintCells <= capacityCells) continue;
                if (totalLaps * ecoCells > capacityCells) continue;

                for (let minSprint = 2; minSprint <= totalLaps - 1; minSprint++) {
                  const feasible: number[] = [];
                  for (let s = minSprint; s < totalLaps; s++) {
                    const usedCells = s * sprintCells + (totalLaps - s) * ecoCells;
                    if (usedCells <= capacityCells) {
                      feasible.push(s);
                    }
                  }
                  if (feasible.length >= 1) {
                    candidates.push({
                      totalLaps,
                      capacityWhole,
                      sprintCells,
                      ecoCells,
                      minSprintLaps: minSprint,
                      minReserveCells: 0,
                      feasibleSprintCounts: feasible,
                    });
                  }
                }
              } else {
                // min_reserve：完賽後至少保留 r 格備用油，且至少選 1 圈衝刺模式
                const minSprint = 1;
                for (let minReserve = 1; minReserve <= Math.min(2, den - 1); minReserve++) {
                  const usable = capacityCells - minReserve;
                  // 全衝刺必違反油箱或備用油上限
                  if (totalLaps * sprintCells <= usable) continue;
                  const feasible: number[] = [];
                  for (let s = minSprint; s < totalLaps; s++) {
                    const usedCells = s * sprintCells + (totalLaps - s) * ecoCells;
                    if (usedCells <= usable) {
                      feasible.push(s);
                    }
                  }
                  if (feasible.length >= 1) {
                    candidates.push({
                      totalLaps,
                      capacityWhole,
                      sprintCells,
                      ecoCells,
                      minSprintLaps: minSprint,
                      minReserveCells: minReserve,
                      feasibleSprintCounts: feasible,
                    });
                  }
                }
              }
            }
          }
        }
      }

      const chosen = pickOne(candidates, rng);
      const capacityCells = chosen.capacityWhole * den;
      const signature = `s5-strat-${constraintType}-${den}-${chosen.totalLaps}-${chosen.capacityWhole}-${chosen.sprintCells}-${chosen.ecoCells}-${chosen.minSprintLaps}-${chosen.minReserveCells}`;

      return {
        kind: 'pit_strategy' as const,
        id: signature,
        signature,
        denominator: den,
        totalLaps: chosen.totalLaps,
        capacityWhole: chosen.capacityWhole,
        capacityCells,
        sprintFuel: { whole: 0, numerator: chosen.sprintCells, denominator: den },
        ecoFuel: { whole: 0, numerator: chosen.ecoCells, denominator: den },
        sprintCells: chosen.sprintCells,
        ecoCells: chosen.ecoCells,
        constraintType,
        minSprintLaps: chosen.minSprintLaps,
        minReserveCells: chosen.minReserveCells,
        minReserveFuel: { whole: 0, numerator: chosen.minReserveCells, denominator: den },
        feasibleSprintCounts: chosen.feasibleSprintCounts,
        barrelCount: chosen.capacityWhole,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit09:stage5:strategy',
    rng
  );
}

/**
 * 關卡 5【總監邏輯挑戰室】：每輪動態生成 3 種邏輯推理題型
 * 1. 菜鳥工程師抓錯偵探（除錯思維）
 * 2. 賽道逆向倒推（反推因果）
 * 3. 進站策略總監（多條件決策，非唯一解）
 */
export function generateStage5Round(
  rng: RngFn = Math.random,
  prevSignatures: Set<string> = new Set()
): [Stage5DebugQuestion, Stage5ReverseQuestion, Stage5StrategyQuestion] {
  const used = new Set(prevSignatures);
  const denOrder = shuffle(CONTROLLED_DENOMINATORS, rng);

  const q1 = generateStage5DebugQuestion(rng, used, denOrder[0]);
  used.add(q1.signature);

  const q2 = generateStage5ReverseQuestion(rng, used, denOrder[1]);
  used.add(q2.signature);

  const q3 = generateStage5StrategyQuestion(rng, used, denOrder[2]);
  return [q1, q2, q3];
}

export type Unit09Stage5DynamicQuestion =
  | Unit09QuestionAskerQuestion
  | ContradictionCourtQuestion
  | Stage5QuestionData;

export type Unit09Stage5DynamicRound = [
  Unit09QuestionAskerQuestion | ContradictionCourtQuestion,
  Stage5DebugQuestion | Stage5ReverseQuestion,
  Stage5StrategyQuestion,
];

/**
 * 第 9 單元關卡 5 升級版「動態 5 選 3 題型輪替池」：
 * 1. 新思維機制（3 問猜真相 ↔ 矛盾法庭，相鄰輪次優先切換）
 * 2. 既有邏輯題（工程師抓錯偵探 或 賽道逆向倒推 隨機抽）
 * 3. 既有開放式進站策略總監壓軸
 */
export function generateUnit09Stage5DynamicRound(
  rng: RngFn = Math.random,
  options: Stage5PoolOptions = {}
): Unit09Stage5DynamicRound {
  const prev = new Set(options.prevSignatures ?? []);
  return composeStage5DynamicRound(
    rng,
    {
      buildQuestionAsker: () => generateUnit09QuestionAsker(rng, prev),
      buildContradictionCourt: () => generateUnit09ContradictionCourt(rng, prev),
      buildClassicRound: () => generateStage5Round(rng, prev),
    },
    options
  );
}

