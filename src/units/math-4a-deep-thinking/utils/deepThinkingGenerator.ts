import type { FractionValue } from '../../../types/fraction';
import { formatCentis, splitCentis, toCentis } from '../../../utils/decimalMath';
import {
  comparePerturbation,
  findOpsDirectorSolutions,
  getGridTriInfo,
  isEqualToOneFractionVal,
  isImproperFractionVal,
  isMixedFractionVal,
  isProperFractionVal,
  verifyWodbQuad,
  type FinaleShieldCondition,
  type PerturbDirection,
  type WodbVerifiableItem,
} from '../../../utils/deepThinkingEngine';
import { addSameDenominator, packToMixed, toTotalCells } from '../../../utils/fractionMath';
import {
  evaluateTwoStep,
  formatTwoStepExpression,
  type MathOperator,
  type TwoStepExpression,
} from '../../../utils/operationsMath';
import type { GridTriangle } from '../../../utils/triangleGeometry';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';
import { pickNextStorySkin } from '../../../utils/g4s2MathStorySkins';

export type RngFn = () => number;

function pickOne<T>(items: readonly T[], rng: RngFn): T {
  return items[Math.floor(rng() * items.length)];
}

function randInt(min: number, max: number, rng: RngFn): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function shuffle<T>(items: readonly T[], rng: RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ==================== 關卡 1：變因推演雷達（四則／小數／分數各 1 題） ====================

export interface PerturbDeltaOption {
  id: string;
  /** 純文字或直式分數資料（分數題用 fractionDisplay 以標準直式呈現） */
  label: string;
  fractionDisplay?: FractionValue;
  isCorrect: boolean;
}

export interface Stage1StructureSegment {
  text?: string;
  fraction?: FractionValue;
  changed: boolean;
}

export interface DeepStage1Task {
  id: string;
  domain: 'ops' | 'decimal' | 'fraction';
  domainBadge: string;
  title: string;
  prompt: string;
  /** 未變區塊與變動區塊，答錯後才灰化未變、高亮變動 */
  beforeSegments: Stage1StructureSegment[];
  afterSegments: Stage1StructureSegment[];
  expectedDirection: PerturbDirection;
  deltaOptions: PerturbDeltaOption[];
  correctDeltaId: string;
  /** 答題成功或答錯後才顯示的結構解析（絕不提前破梗） */
  causalExplain: string;
}

export interface DeepStage1Round {
  signature: string;
  tasks: DeepStage1Task[];
}

function buildOpsPerturbTask(rng: RngFn): DeepStage1Task {
  const variant = pickOne(['sub_mul_inc', 'add_mul_inc', 'both_shift_sub', 'paren_sub'] as const, rng);

  if (variant === 'sub_mul_inc') {
    const c = randInt(4, 9, rng);
    const b = randInt(3, 7, rng);
    const a = (b + 2) * c + randInt(10, 35, rng);
    const before = evaluateTwoStep({ a, op1: '-', b, op2: '*', c, parens: 'none' }).finalResult;
    const after = evaluateTwoStep({ a, op1: '-', b: b + 1, op2: '*', c, parens: 'none' }).finalResult;
    const cmp = comparePerturbation(before, after);

    const distractors = Array.from(new Set([1, b, c + 1, c * 2].filter((v) => v !== cmp.absDelta))).slice(0, 2);
    const opts: PerturbDeltaOption[] = shuffle(
      [
        { id: `d-${cmp.absDelta}`, label: `相差 ${cmp.absDelta}`, isCorrect: true },
        ...distractors.map((v) => ({ id: `d-${v}`, label: `相差 ${v}`, isCorrect: false })),
        { id: 'd-0', label: '相差 0（完全一樣）', isCorrect: false },
      ],
      rng
    );

    return {
      id: `s1-ops-submul-${a}-${b}-${c}`,
      domain: 'ops',
      domainBadge: '四則結構',
      title: '變因雷達：減號後面的乘數多 1',
      prompt: `不要硬算答案！把 ${b} 變成 ${b + 1} 後，新算式的結果會比原本變大、變小還是不變？相差多少？`,
      beforeSegments: [
        { text: `${a} － `, changed: false },
        { text: `${b}`, changed: true },
        { text: ` × ${c}`, changed: false },
      ],
      afterSegments: [
        { text: `${a} － `, changed: false },
        { text: `${b + 1}`, changed: true },
        { text: ` × ${c}`, changed: false },
      ],
      expectedDirection: cmp.direction,
      deltaOptions: opts,
      correctDeltaId: `d-${cmp.absDelta}`,
      causalExplain: `先算乘法！原本扣掉 ${b} 個 ${c}，現在多扣了 1 個 ${c}（也就是多扣 ${c}），所以答案反而「變小 ${c}」！`,
    };
  }

  if (variant === 'add_mul_inc') {
    const c = randInt(5, 9, rng);
    const b = randInt(2, 6, rng);
    const k = pickOne([1, 2] as const, rng);
    const a = randInt(18, 48, rng);
    const before = evaluateTwoStep({ a, op1: '+', b, op2: '*', c, parens: 'none' }).finalResult;
    const after = evaluateTwoStep({ a, op1: '+', b: b + k, op2: '*', c, parens: 'none' }).finalResult;
    const cmp = comparePerturbation(before, after);

    const distractors = Array.from(new Set([k, c + k, b + k, k * b].filter((v) => v !== cmp.absDelta && v > 0))).slice(0, 2);
    const opts: PerturbDeltaOption[] = shuffle(
      [
        { id: `d-${cmp.absDelta}`, label: `相差 ${cmp.absDelta}`, isCorrect: true },
        ...distractors.map((v) => ({ id: `d-${v}`, label: `相差 ${v}`, isCorrect: false })),
        { id: 'd-0', label: '相差 0（完全一樣）', isCorrect: false },
      ],
      rng
    );

    return {
      id: `s1-ops-addmul-${a}-${b}-${c}-${k}`,
      domain: 'ops',
      domainBadge: '四則結構',
      title: '變因雷達：加號後面的乘數增加',
      prompt: `不用算完總和！把 ${b} 換成 ${b + k}，答案會變大、變小還是不變？相差多少？`,
      beforeSegments: [
        { text: `${a} ＋ `, changed: false },
        { text: `${b}`, changed: true },
        { text: ` × ${c}`, changed: false },
      ],
      afterSegments: [
        { text: `${a} ＋ `, changed: false },
        { text: `${b + k}`, changed: true },
        { text: ` × ${c}`, changed: false },
      ],
      expectedDirection: cmp.direction,
      deltaOptions: opts,
      correctDeltaId: `d-${cmp.absDelta}`,
      causalExplain: `前面的 ${a} 沒變！後面從 ${b} 個 ${c} 變成 ${b + k} 個 ${c}，多出了 ${k} 個 ${c}，所以答案「變大 ${cmp.absDelta}」！`,
    };
  }

  if (variant === 'both_shift_sub') {
    const b = randInt(12, 26, rng);
    const diff = randInt(6, 15, rng);
    const a = b + diff;
    const c = randInt(3, 8, rng);
    const k = randInt(5, 9, rng);
    const before = evaluateTwoStep({ a, op1: '-', b, op2: '*', c, parens: 'left' }).finalResult;
    const after = evaluateTwoStep({ a: a + k, op1: '-', b: b + k, op2: '*', c, parens: 'left' }).finalResult;
    const cmp = comparePerturbation(before, after);

    const opts: PerturbDeltaOption[] = shuffle(
      [
        { id: 'd-0', label: '相差 0（完全一樣）', isCorrect: true },
        { id: `d-${k}`, label: `相差 ${k}`, isCorrect: false },
        { id: `d-${k * 2}`, label: `相差 ${k * 2}`, isCorrect: false },
        { id: `d-${k * c}`, label: `相差 ${k * c}`, isCorrect: false },
      ],
      rng
    );

    return {
      id: `s1-ops-shift-${a}-${b}-${c}-${k}`,
      domain: 'ops',
      domainBadge: '四則結構',
      title: '變因雷達：括號內兩數同時增加',
      prompt: `被減數與減數同時加上 ${k}，再乘以 ${c}，新算式答案會怎麼變？`,
      beforeSegments: [
        { text: '(', changed: false },
        { text: `${a}`, changed: true },
        { text: ' － ', changed: false },
        { text: `${b}`, changed: true },
        { text: `) × ${c}`, changed: false },
      ],
      afterSegments: [
        { text: '(', changed: false },
        { text: `${a + k}`, changed: true },
        { text: ' － ', changed: false },
        { text: `${b + k}`, changed: true },
        { text: `) × ${c}`, changed: false },
      ],
      expectedDirection: cmp.direction,
      deltaOptions: opts,
      correctDeltaId: 'd-0',
      causalExplain: `兩個人同時長高 ${k} 公分，身高差完全不會變！括號裡的差一樣，再乘以 ${c} 答案也「不變（相差 0）」！`,
    };
  }

  // paren_sub: (a + b) * c -> a decreases by 1
  const a = randInt(11, 24, rng);
  const b = randInt(5, 14, rng);
  const c = randInt(4, 9, rng);
  const before = evaluateTwoStep({ a, op1: '+', b, op2: '*', c, parens: 'left' }).finalResult;
  const after = evaluateTwoStep({ a: a - 1, op1: '+', b, op2: '*', c, parens: 'left' }).finalResult;
  const cmp = comparePerturbation(before, after);

  const distractors = Array.from(new Set([1, c + 1, c * 2].filter((v) => v !== cmp.absDelta))).slice(0, 2);
  const opts: PerturbDeltaOption[] = shuffle(
    [
      { id: `d-${cmp.absDelta}`, label: `相差 ${cmp.absDelta}`, isCorrect: true },
      ...distractors.map((v) => ({ id: `d-${v}`, label: `相差 ${v}`, isCorrect: false })),
      { id: 'd-0', label: '相差 0（完全一樣）', isCorrect: false },
    ],
    rng
  );

  return {
    id: `s1-ops-parensub-${a}-${b}-${c}`,
    domain: 'ops',
    domainBadge: '四則結構',
    title: '變因雷達：括號裡的數少 1',
    prompt: `把括號裡的 ${a} 改成 ${a - 1}，不用硬算，最後答案會怎麼變？相差多少？`,
    beforeSegments: [
      { text: '(', changed: false },
      { text: `${a}`, changed: true },
      { text: ` ＋ ${b}) × ${c}`, changed: false },
    ],
    afterSegments: [
      { text: '(', changed: false },
      { text: `${a - 1}`, changed: true },
      { text: ` ＋ ${b}) × ${c}`, changed: false },
    ],
    expectedDirection: cmp.direction,
    deltaOptions: opts,
    correctDeltaId: `d-${cmp.absDelta}`,
    causalExplain: `括號裡的和少了 1，外面要乘以 ${c} 倍，所以總答案「變小 ${c}」！`,
  };
}

function buildDecimalPerturbTask(rng: RngFn): DeepStage1Task {
  const variant = pickOne(['tenth_up_hund_down', 'sub_tenth_up', 'trailing_zero'] as const, rng);

  if (variant === 'tenth_up_hund_down') {
    const whole = randInt(1, 6, rng);
    const t = randInt(1, 7, rng);
    const h = randInt(2, 9, rng);
    const before = toCentis(whole, t, h);
    const after = toCentis(whole, t + 1, h - 1);
    const cmp = comparePerturbation(before, after); // +9 centis = 0.09

    const opts: PerturbDeltaOption[] = shuffle(
      [
        { id: 'd-9', label: '相差 0.09', isCorrect: true },
        { id: 'd-0', label: '相差 0（互相抵銷）', isCorrect: false },
        { id: 'd-11', label: '相差 0.11', isCorrect: false },
        { id: 'd-10', label: '相差 0.10', isCorrect: false },
      ],
      rng
    );

    return {
      id: `s1-dec-th-${before}`,
      domain: 'decimal',
      domainBadge: '小數位值',
      title: '變因雷達：十分位＋1、百分位－1',
      prompt: '把小數的十分位多 1、百分位少 1，會互相抵銷嗎？判斷變大／變小／不變與差多少！',
      beforeSegments: [
        { text: `${whole}.`, changed: false },
        { text: `${t}${h}`, changed: true },
      ],
      afterSegments: [
        { text: `${whole}.`, changed: false },
        { text: `${t + 1}${h - 1}`, changed: true },
      ],
      expectedDirection: cmp.direction,
      deltaOptions: opts,
      correctDeltaId: 'd-9',
      causalExplain: '十分位多 1 是多「0.10」，百分位少 1 才少「0.01」！0.10 － 0.01 ＝ 0.09，所以其實「變大 0.09」喔！',
    };
  }

  if (variant === 'sub_tenth_up') {
    const a = toCentis(randInt(5, 8, rng), randInt(4, 8, rng), randInt(1, 9, rng));
    const bWhole = randInt(1, 3, rng);
    const bT = randInt(1, 6, rng);
    const bH = randInt(1, 9, rng);
    const bBefore = toCentis(bWhole, bT, bH);
    const bAfter = toCentis(bWhole, bT + 1, bH);
    const cmp = comparePerturbation(a - bBefore, a - bAfter); // smaller by 10 centis = 0.1

    const opts: PerturbDeltaOption[] = shuffle(
      [
        { id: 'd-10', label: '相差 0.1', isCorrect: true },
        { id: 'd-1', label: '相差 0.01', isCorrect: false },
        { id: 'd-100', label: '相差 1', isCorrect: false },
        { id: 'd-0', label: '相差 0（不變）', isCorrect: false },
      ],
      rng
    );

    return {
      id: `s1-dec-sub-${a}-${bBefore}`,
      domain: 'decimal',
      domainBadge: '小數位值',
      title: '變因雷達：減數的十分位多 1',
      prompt: '不要列直式硬算！減數的十分位多 1 後，相減的差會變大、變小還是不變？相差多少？',
      beforeSegments: [
        { text: `${formatCentis(a, { fixedTwo: true })} － ${bWhole}.`, changed: false },
        { text: `${bT}`, changed: true },
        { text: `${bH}`, changed: false },
      ],
      afterSegments: [
        { text: `${formatCentis(a, { fixedTwo: true })} － ${bWhole}.`, changed: false },
        { text: `${bT + 1}`, changed: true },
        { text: `${bH}`, changed: false },
      ],
      expectedDirection: cmp.direction,
      deltaOptions: opts,
      correctDeltaId: 'd-10',
      causalExplain: '被減數沒變，但減數多了 1 個十分位（多扣 0.1），所以剩下的差反而「變小 0.1」！',
    };
  }

  // trailing_zero: e.g. 3.4 -> 3.40 (unchanged!)
  const w = randInt(1, 8, rng);
  const t = randInt(1, 9, rng);
  const val = toCentis(w, t, 0);
  const cmp = comparePerturbation(val, val);
  const opts: PerturbDeltaOption[] = shuffle(
    [
      { id: 'd-0', label: '相差 0（完全一樣）', isCorrect: true },
      { id: 'd-1', label: '相差 0.01', isCorrect: false },
      { id: 'd-10', label: '相差 0.1', isCorrect: false },
      { id: 'd-90', label: '相差 0.9', isCorrect: false },
    ],
    rng
  );

  return {
    id: `s1-dec-zero-${val}`,
    domain: 'decimal',
    domainBadge: '小數位值',
    title: '變因雷達：小數末尾多寫一個 0',
    prompt: `把 ${w}.${t} 改寫成 ${w}.${t}0，看起來多了一位數字，數值會變大、變小還是不變？`,
    beforeSegments: [{ text: `${w}.${t}`, changed: false }],
    afterSegments: [
      { text: `${w}.${t}`, changed: false },
      { text: '0', changed: true },
    ],
    expectedDirection: cmp.direction,
    deltaOptions: opts,
    correctDeltaId: 'd-0',
    causalExplain: `小數末尾補 0 只是多了「0 個 0.01」，${w}.${t} 和 ${w}.${t}0 代表完全一樣的大小（相差 0）！`,
  };
}

function buildFractionPerturbTask(rng: RngFn): DeepStage1Task {
  const variant = pickOne(['sub_inc_one', 'add_balance', 'mult_num_inc'] as const, rng);
  const d = pickOne([4, 5, 6, 8, 10] as const, rng);

  if (variant === 'sub_inc_one') {
    const a: FractionValue = { whole: randInt(3, 5, rng), numerator: randInt(2, d - 1, rng), denominator: d };
    const bNum = randInt(1, d - 2, rng);
    const bBefore: FractionValue = { whole: 1, numerator: bNum, denominator: d };
    const bAfter: FractionValue = { whole: 1, numerator: bNum + 1, denominator: d };
    const cmp = comparePerturbation(
      toTotalCells(a) - toTotalCells(bBefore),
      toTotalCells(a) - toTotalCells(bAfter)
    );

    const opts: PerturbDeltaOption[] = shuffle(
      [
        {
          id: 'd-1',
          label: '1 格',
          fractionDisplay: { whole: 0, numerator: 1, denominator: d },
          isCorrect: true,
        },
        {
          id: 'd-2',
          label: '2 格',
          fractionDisplay: { whole: 0, numerator: 2, denominator: d },
          isCorrect: false,
        },
        {
          id: 'd-whole',
          label: '相差 1 整桶',
          isCorrect: false,
        },
        {
          id: 'd-0',
          label: '相差 0（完全一樣）',
          isCorrect: false,
        },
      ],
      rng
    );

    return {
      id: `s1-frac-sub-${d}-${a.whole}-${a.numerator}-${bNum}`,
      domain: 'fraction',
      domainBadge: '分數結構',
      title: '變因雷達：減數的分子多 1 格',
      prompt: '不要硬算剩下的油量！減數的分子多了 1 格後，剩下的差會變大、變小還是不變？相差多少？',
      beforeSegments: [
        { fraction: a, changed: false },
        { text: ' － ', changed: false },
        { fraction: bBefore, changed: true },
      ],
      afterSegments: [
        { fraction: a, changed: false },
        { text: ' － ', changed: false },
        { fraction: bAfter, changed: true },
      ],
      expectedDirection: cmp.direction,
      deltaOptions: opts,
      correctDeltaId: 'd-1',
      causalExplain: `被減數沒變，減數多倒掉了 ${d} 分之 1 桶，所以剩下的油量反而「變小 ${d} 分之 1」！`,
    };
  }

  if (variant === 'add_balance') {
    const aNum = randInt(1, d - 2, rng);
    const bNum = randInt(2, d - 1, rng);
    const a1: FractionValue = { whole: 1, numerator: aNum, denominator: d };
    const b1: FractionValue = { whole: 2, numerator: bNum, denominator: d };
    const a2: FractionValue = { whole: 1, numerator: aNum + 1, denominator: d };
    const b2: FractionValue = { whole: 2, numerator: bNum - 1, denominator: d };
    const cmp = comparePerturbation(
      toTotalCells(a1) + toTotalCells(b1),
      toTotalCells(a2) + toTotalCells(b2)
    );

    const opts: PerturbDeltaOption[] = shuffle(
      [
        { id: 'd-0', label: '相差 0（完全一樣）', isCorrect: true },
        {
          id: 'd-1',
          label: '1 格',
          fractionDisplay: { whole: 0, numerator: 1, denominator: d },
          isCorrect: false,
        },
        {
          id: 'd-2',
          label: '2 格',
          fractionDisplay: { whole: 0, numerator: 2, denominator: d },
          isCorrect: false,
        },
        { id: 'd-whole', label: '相差 1 整桶', isCorrect: false },
      ],
      rng
    );

    return {
      id: `s1-frac-bal-${d}-${aNum}-${bNum}`,
      domain: 'fraction',
      domainBadge: '分數結構',
      title: '變因雷達：一個多 1 格、一個少 1 格',
      prompt: '加法裡，左邊油箱多 1 格、右邊油箱少 1 格，總油量會變大、變小還是不變？',
      beforeSegments: [
        { fraction: a1, changed: true },
        { text: ' ＋ ', changed: false },
        { fraction: b1, changed: true },
      ],
      afterSegments: [
        { fraction: a2, changed: true },
        { text: ' ＋ ', changed: false },
        { fraction: b2, changed: true },
      ],
      expectedDirection: cmp.direction,
      deltaOptions: opts,
      correctDeltaId: 'd-0',
      causalExplain: '只是把右邊的 1 格移到左邊而已！總油量沒有增加也沒有減少，完全「不變（相差 0）」！',
    };
  }

  // mult_num_inc: k × (n/d) -> k × ((n+1)/d), increases by k/d
  // 確保分母 >= 5，讓 1、k、k+1（k 為 2 或 3）永遠為三個嚴格相異且小於分母的真分數分子
  const dMul = d === 4 ? pickOne([5, 6, 8, 10] as const, rng) : d;
  const k = randInt(2, 3, rng);
  const n = randInt(1, dMul - 2, rng);
  const fBefore: FractionValue = { whole: 0, numerator: n, denominator: dMul };
  const fAfter: FractionValue = { whole: 0, numerator: n + 1, denominator: dMul };
  const cmp = comparePerturbation(k * n, k * (n + 1)); // bigger by k cells

  const opts: PerturbDeltaOption[] = shuffle(
    [
      {
        id: `d-${k}`,
        label: `${k} 格`,
        fractionDisplay: { whole: 0, numerator: k, denominator: dMul },
        isCorrect: true,
      },
      {
        id: 'd-1',
        label: '1 格',
        fractionDisplay: { whole: 0, numerator: 1, denominator: dMul },
        isCorrect: false,
      },
      {
        id: `d-${k + 1}`,
        label: `${k + 1} 格`,
        fractionDisplay: { whole: 0, numerator: k + 1, denominator: dMul },
        isCorrect: false,
      },
      { id: 'd-0', label: '相差 0（完全一樣）', isCorrect: false },
    ],
    rng
  );

  return {
    id: `s1-frac-mul-${dMul}-${n}-${k}`,
    domain: 'fraction',
    domainBadge: '分數結構',
    title: '變因雷達：每份多 1 格，買好幾份',
    prompt: `每份油量多 1 格，總共 ${k} 份，總油量會變大、變小還是不變？相差多少？`,
    beforeSegments: [
      { fraction: fBefore, changed: true },
      { text: ` × ${k}`, changed: false },
    ],
    afterSegments: [
      { fraction: fAfter, changed: true },
      { text: ` × ${k}`, changed: false },
    ],
    expectedDirection: cmp.direction,
    deltaOptions: opts,
    correctDeltaId: `d-${k}`,
    causalExplain: `每 1 份都多出 ${dMul} 分之 1，一共有 ${k} 份，所以總共「變大 ${dMul} 分之 ${k}」！`,
  };
}

export function generateDeepStage1Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): DeepStage1Round {
  const [picked] = generateFreshProcedural<DeepStage1Round>({
    deckKey: 'math-deep:s1',
    count: 1,
    rng,
    generator: () => {
      const tOps = buildOpsPerturbTask(rng);
      const tDec = buildDecimalPerturbTask(rng);
      const tFrac = buildFractionPerturbTask(rng);
      const sig = `${tOps.id}|${tDec.id}|${tFrac.id}`;
      return { signature: sig, tasks: [tOps, tDec, tFrac] };
    },
    getSignature: (r) => r.signature,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 12,
  });
  return picked;
}

// ==================== 關卡 2：反例獵人法庭 ====================

export type CourtVerdict = 'always' | 'sometimes' | 'never';
export type CounterexampleMode = 'triangle_pegboard' | 'decimal_digits' | 'ops_parens';

export interface Stage2StaticClaimTask {
  id: string;
  kind: 'static_claim';
  topicBadge: string;
  claim: string;
  expectedVerdict: 'always' | 'never';
  explanation: string;
  wrongHint: string;
}

export interface Stage2CounterexampleTask {
  id: string;
  kind: 'counterexample_build';
  mode: CounterexampleMode;
  topicBadge: string;
  claim: string;
  expectedVerdict: 'sometimes';
  buildPrompt: string;
  /** 僅 ops_parens 使用 */
  baseExpr?: Omit<TwoStepExpression, 'parens'>;
  validPlacement?: 'left' | 'right';
}

export type DeepStage2Task = Stage2StaticClaimTask | Stage2CounterexampleTask;

export interface DeepStage2Round {
  signature: string;
  tasks: DeepStage2Task[];
}

const STATIC_CLAIMS_POOL: Omit<Stage2StaticClaimTask, 'kind'>[] = [
  {
    id: 's2-always-equi',
    topicBadge: '三角形定理',
    claim: '「正三角形的三個角，每一個角都是銳角（比 90° 小）。」',
    expectedVerdict: 'always',
    explanation: '答對了！正三角形三條邊一樣長、三個角一樣大，而且每一個角都比 90° 直角小，這句話「永遠成立」！',
    wrongHint: '拿 90° 角尺比比看正三角形的角喔！正三角形有可能出現直角或鈍角嗎？',
  },
  {
    id: 's2-always-frac',
    topicBadge: '同分母分數',
    claim: '「分母相同的兩個真分數，分子比較大的那個分數一定比較大。」',
    expectedVerdict: 'always',
    explanation: '正確！分母相同代表每 1 格一樣大，分子越大就是裝了越多格，所以「永遠成立」！',
    wrongHint: '想想兩個切得一樣大塊的披薩，拿比較多塊的一定比較多喔！',
  },
  {
    id: 's2-always-dec-zero',
    topicBadge: '小數性質',
    claim: '「在任何一位小數的末尾補上一個 0（例如 2.6 變 2.60），數值大小不會改變。」',
    expectedVerdict: 'always',
    explanation: '沒錯！末尾補 0 只是多了 0 個百分位，原本的個位和十分位完全一樣，所以「永遠成立」！',
    wrongHint: '2.6 元（2 元 6 角）和 2.60 元是一樣多錢的喔！',
  },
  {
    id: 's2-never-two-right',
    topicBadge: '三角形紅線',
    claim: '「一個三角形可以同時擁有兩個直角（90°）。」',
    expectedVerdict: 'never',
    explanation: '抓到了！如果底邊兩端都畫 90° 垂直往上，兩條邊會平行永遠碰不到一起，根本圍不成三角形，所以「絕不成立」！',
    wrongHint: '試著在腦中畫一條水平線，左右兩端都垂直往上畫 90°──上面兩條線會交會嗎？',
  },
  {
    id: 's2-never-proper-sub-gt1',
    topicBadge: '分數推理',
    claim: '「兩個同分母真分數相減（大的減小的），算出來的差會大於 1。」',
    expectedVerdict: 'never',
    explanation: '推理滿分！每個真分數本來就比 1 小，再減掉一點點只會更小，不可能大於 1，所以「絕不成立」！',
    wrongHint: '兩個不到 1 整桶的油相減，剩下的油有可能超過 1 整桶嗎？',
  },
  {
    id: 's2-always-ops-shift',
    topicBadge: '四則規律',
    claim: '「兩個整數相減時，如果被減數和減數同時加上 10，算出來的差一定不變。」',
    expectedVerdict: 'always',
    explanation: '太準了！兩個人同時長高 10 公分，身高差距完全不會變，所以「永遠成立」！',
    wrongHint: '試試看 25 － 12 和 35 － 22，兩數同時多 10 後，差距有改變嗎？',
  },
  {
    id: 's2-never-two-obtuse',
    topicBadge: '三角形紅線',
    claim: '「一個三角形可以同時擁有兩個鈍角（都大於 90°）。」',
    expectedVerdict: 'never',
    explanation: '精準抓破綻！兩個鈍角張開的角度都比直角還大，兩邊往外散開永遠無法圍成三角形，所以「絕不成立」！',
    wrongHint: '兩個 90° 都已經平行圍不起來了，兩個大於 90° 的角會往哪邊張開呢？',
  },
  {
    id: 's2-always-mixed-gt-proper',
    topicBadge: '分數比較',
    claim: '「任何一個帶分數（整數部分至少為 1），一定比任何一個真分數都還要大。」',
    expectedVerdict: 'always',
    explanation: '完全正確！帶分數都大於 1，而所有真分數都小於 1，所以帶分數一定比較大，「永遠成立」！',
    wrongHint: '先想想 1 當分界線：帶分數都在 1 的哪一邊？真分數都在 1 的哪一邊呢？',
  },
];

function buildCounterexampleTask(mode: CounterexampleMode, rng: RngFn): Stage2CounterexampleTask {
  if (mode === 'triangle_pegboard') {
    return {
      id: 's2-ce-triangle',
      kind: 'counterexample_build',
      mode: 'triangle_pegboard',
      topicBadge: '三角形反例',
      claim: '「等腰三角形一定是銳角三角形。」',
      expectedVerdict: 'sometimes',
      buildPrompt: '請在右側 7×7 釘板上點出 3 個頂點，造出一個「等腰直角」或「等腰鈍角」三角形推翻這句話！',
    };
  }
  if (mode === 'decimal_digits') {
    return {
      id: 's2-ce-decimal',
      kind: 'counterexample_build',
      mode: 'decimal_digits',
      topicBadge: '小數反例',
      claim: '「小數點後面寫的位數越多，這個數一定越大。」',
      expectedVerdict: 'sometimes',
      buildPrompt: '請用下方鍵盤輸入一組反例（兩數小數位數不同，但位數少的那個反而比較大）！',
    };
  }

  // ops_parens: pick randomized expr where EXACTLY 1 paren placement leaves result unchanged and the other changes it!
  const presets: { base: Omit<TwoStepExpression, 'parens'>; valid: 'left' | 'right' }[] = [
    { base: { a: 20, op1: '+', b: 4, op2: '*', c: 5 }, valid: 'right' },
    { base: { a: 45, op1: '-', b: 3, op2: '*', c: 6 }, valid: 'right' },
    { base: { a: 6, op1: '*', b: 5, op2: '+', c: 8 }, valid: 'left' },
    { base: { a: 8, op1: '*', b: 4, op2: '-', c: 12 }, valid: 'left' },
    { base: { a: 30, op1: '+', b: 18, op2: '/', c: 3 }, valid: 'right' },
    { base: { a: 24, op1: '/', b: 4, op2: '+', c: 9 }, valid: 'left' },
  ];
  const [chosen] = drawFreshItems({
    deckKey: 'math-deep:s2:ops-presets',
    pool: presets,
    count: 1,
    getId: (p) => `${p.base.a}-${p.base.op1}-${p.base.b}-${p.base.op2}-${p.base.c}`,
    rng,
  });
  return {
    id: `s2-ce-ops-${chosen.base.a}-${chosen.base.b}-${chosen.base.c}`,
    kind: 'counterexample_build',
    mode: 'ops_parens',
    topicBadge: '四則反例',
    claim: '「任何兩步驟算式只要加上括號，算出來的答案一定會改變。」',
    expectedVerdict: 'sometimes',
    buildPrompt: `算式：${formatTwoStepExpression({ ...chosen.base, parens: 'none' })} ── 請點選把括號套在「左邊」或「右邊」，證明答案完全沒變！`,
    baseExpr: chosen.base,
    validPlacement: chosen.valid,
  };
}

export function generateDeepStage2Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): DeepStage2Round {
  const allModes: CounterexampleMode[] = ['triangle_pegboard', 'decimal_digits', 'ops_parens'];
  const [picked] = generateFreshProcedural<DeepStage2Round>({
    deckKey: 'math-deep:s2',
    count: 1,
    rng,
    generator: () => {
      const pickedModes = shuffle(allModes, rng).slice(0, 2);
      const [staticRaw] = drawFreshItems({
        deckKey: 'math-deep:s2:static-claims',
        pool: STATIC_CLAIMS_POOL,
        count: 1,
        getId: (c) => c.id,
        rng,
      });
      const ce1 = buildCounterexampleTask(pickedModes[0], rng);
      const ce2 = buildCounterexampleTask(pickedModes[1], rng);
      const st: Stage2StaticClaimTask = { ...staticRaw, kind: 'static_claim' };

      const tasks = shuffle<DeepStage2Task>([ce1, ce2, st], rng);
      const sig = tasks.map((t) => t.id).join('|');
      return { signature: sig, tasks };
    },
    getSignature: (r) => r.signature,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
  });
  return picked;
}

// ==================== 關卡 3：WODB 四選一：誰最特別？（無唯一解） ====================

export type WodbDomain = 'fraction' | 'decimal' | 'triangle' | 'ops';

export type WodbCellPayload =
  | { domain: 'fraction'; value: FractionValue }
  | { domain: 'decimal'; centis: number; text: string; places: 0 | 1 | 2 }
  | { domain: 'triangle'; pts: GridTriangle; caption: string }
  | { domain: 'ops'; expr: TwoStepExpression };

export interface WodbQuadTask {
  id: string;
  domain: WodbDomain;
  domainBadge: string;
  title: string;
  prompt: string;
  items: WodbVerifiableItem<WodbCellPayload>[];
}

export interface DeepStage3Round {
  signature: string;
  quads: WodbQuadTask[];
}

function buildWodbBank(rng: RngFn): WodbQuadTask[] {
  const mk = (
    id: string,
    domain: WodbDomain,
    domainBadge: string,
    title: string,
    rawItems: Omit<WodbVerifiableItem<WodbCellPayload>, 'slotLabel'>[]
  ): WodbQuadTask => {
    const slots = ['A', 'B', 'C', 'D'] as const;
    const shuffled = shuffle(rawItems, rng).map((it, idx) => ({
      ...it,
      slotLabel: slots[idx],
      reasonChoices: shuffle(it.reasonChoices, rng),
    }));
    const check = verifyWodbQuad(shuffled);
    if (!check.valid) {
      throw new Error(`WODB 四宮格 ${id} 唯一性驗證失敗：${check.violations.join('；')}`);
    }
    return {
      id,
      domain,
      domainBadge,
      title,
      prompt: '這 4 個物件每一個都能當「最特別的主角」！先選 1 格並配對「只有它符合」的理由。',
      items: shuffled,
    };
  };

  return [
    // 1. 分數四宮格 A
    mk('wodb-frac-a', 'fraction', '分數多視角', '分數四宮格：誰最特別？', [
      {
        id: 'fa-proper',
        data: { domain: 'fraction', value: { whole: 0, numerator: 3, denominator: 4 } },
        uniqueRule: (d) => d.domain === 'fraction' && isProperFractionVal(d.value),
        uniqueReasonText: '它是唯一小於 1 的「真分數」',
        reasonChoices: [
          { id: 'r1', text: '它是唯一小於 1 的「真分數」', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一分母是 4 的分數', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一大於 2 的分數', isUniqueForItem: false },
        ],
      },
      {
        id: 'fa-one',
        data: { domain: 'fraction', value: { whole: 0, numerator: 4, denominator: 4 } },
        uniqueRule: (d) => d.domain === 'fraction' && isEqualToOneFractionVal(d.value),
        uniqueReasonText: '它是唯一數值剛好「等於 1」的分數',
        reasonChoices: [
          { id: 'r1', text: '它是唯一數值剛好「等於 1」的分數', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一沒有整數寫法的分數', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一小於 1 的真分數', isUniqueForItem: false },
        ],
      },
      {
        id: 'fa-mixed',
        data: { domain: 'fraction', value: { whole: 1, numerator: 1, denominator: 4 } },
        uniqueRule: (d) => d.domain === 'fraction' && isMixedFractionVal(d.value),
        uniqueReasonText: '它是唯一寫成「帶分數」的記法',
        reasonChoices: [
          { id: 'r1', text: '它是唯一寫成「帶分數」的記法', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一大於 1 的分數', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一分母是 4 的分數', isUniqueForItem: false },
        ],
      },
      {
        id: 'fa-den5',
        data: { domain: 'fraction', value: { whole: 0, numerator: 7, denominator: 5 } },
        uniqueRule: (d) => d.domain === 'fraction' && d.value.denominator === 5,
        uniqueReasonText: '它是唯一「分母不是 4（平分成 5 份）」的分數',
        reasonChoices: [
          { id: 'r1', text: '它是唯一「分母不是 4（平分成 5 份）」的分數', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一「假分數」', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一剛好等於 1 的分數', isUniqueForItem: false },
        ],
      },
    ]),

    // 2. 分數四宮格 B
    mk('wodb-frac-b', 'fraction', '分數多視角', '進階分數四宮格：誰最特別？', [
      {
        id: 'fb-proper',
        data: { domain: 'fraction', value: { whole: 0, numerator: 5, denominator: 6 } },
        uniqueRule: (d) => d.domain === 'fraction' && isProperFractionVal(d.value),
        uniqueReasonText: '它是唯一不到 1 整桶的「真分數」',
        reasonChoices: [
          { id: 'r1', text: '它是唯一不到 1 整桶的「真分數」', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一分母為 6 的分數', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一寫成帶分數的分數', isUniqueForItem: false },
        ],
      },
      {
        id: 'fb-imp',
        data: { domain: 'fraction', value: { whole: 0, numerator: 11, denominator: 6 } },
        uniqueRule: (d) => d.domain === 'fraction' && isImproperFractionVal(d.value),
        uniqueReasonText: '它是唯一寫成「假分數」的記法',
        reasonChoices: [
          { id: 'r1', text: '它是唯一寫成「假分數」的記法', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一超過 1 整桶的分數', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一超過 2 整桶的分數', isUniqueForItem: false },
        ],
      },
      {
        id: 'fb-gt2',
        data: { domain: 'fraction', value: { whole: 2, numerator: 1, denominator: 6 } },
        uniqueRule: (d) =>
          d.domain === 'fraction' && toTotalCells(d.value) > 2 * d.value.denominator,
        uniqueReasonText: '它是唯一數值「大於 2」的分數',
        reasonChoices: [
          { id: 'r1', text: '它是唯一數值「大於 2」的分數', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一寫成「帶分數」的記法', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一分子為 1 的分數', isUniqueForItem: false },
        ],
      },
      {
        id: 'fb-den8',
        data: { domain: 'fraction', value: { whole: 1, numerator: 1, denominator: 8 } },
        uniqueRule: (d) => d.domain === 'fraction' && d.value.denominator === 8,
        uniqueReasonText: '它是唯一「分母是 8（其餘都是 6）」的分數',
        reasonChoices: [
          { id: 'r1', text: '它是唯一「分母是 8（其餘都是 6）」的分數', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一超過 1 的分數', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一真分數', isUniqueForItem: false },
        ],
      },
    ]),

    // 3. 小數四宮格
    mk('wodb-dec-a', 'decimal', '小數多視角', '小數四宮格：誰最特別？', [
      {
        id: 'da-lt1',
        data: { domain: 'decimal', centis: 75, text: '0.75', places: 2 },
        uniqueRule: (d) => d.domain === 'decimal' && d.centis < 100,
        uniqueReasonText: '它是唯一「小於 1（個位是 0）」的數',
        reasonChoices: [
          { id: 'r1', text: '它是唯一「小於 1（個位是 0）」的數', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一二位小數', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一百分位是 5 的數', isUniqueForItem: false },
        ],
      },
      {
        id: 'da-1dp',
        data: { domain: 'decimal', centis: 150, text: '1.5', places: 1 },
        uniqueRule: (d) => d.domain === 'decimal' && d.places === 1,
        uniqueReasonText: '它是唯一寫成「一位小數」的數',
        reasonChoices: [
          { id: 'r1', text: '它是唯一寫成「一位小數」的數', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一介於 1 和 2 之間的數', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一最大的數', isUniqueForItem: false },
        ],
      },
      {
        id: 'da-t0',
        data: { domain: 'decimal', centis: 105, text: '1.05', places: 2 },
        uniqueRule: (d) => d.domain === 'decimal' && splitCentis(d.centis).tenths === 0,
        uniqueReasonText: '它是唯一「十分位是 0」的數',
        reasonChoices: [
          { id: 'r1', text: '它是唯一「十分位是 0」的數', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一二位小數', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一小於 1 的數', isUniqueForItem: false },
        ],
      },
      {
        id: 'da-gt2',
        data: { domain: 'decimal', centis: 235, text: '2.35', places: 2 },
        uniqueRule: (d) => d.domain === 'decimal' && d.centis > 200,
        uniqueReasonText: '它是唯一「大於 2（個位是 2）」的數',
        reasonChoices: [
          { id: 'r1', text: '它是唯一「大於 2（個位是 2）」的數', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一百分位是 5 的數', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一寫成一位小數的數', isUniqueForItem: false },
        ],
      },
    ]),

    // 4. 三角形四宮格（0..4 格點零誤差驗證）
    mk('wodb-tri-a', 'triangle', '三角形多視角', '三角形四宮格：誰最特別？', [
      {
        id: 'ta-acute',
        data: {
          domain: 'triangle',
          pts: [
            { x: 1, y: 4 },
            { x: 3, y: 4 },
            { x: 2, y: 0 },
          ],
          caption: '等腰・三銳角',
        },
        uniqueRule: (d) => d.domain === 'triangle' && getGridTriInfo(d.pts).angleType === 'acute',
        uniqueReasonText: '它是唯一三個角都小於 90° 的「銳角三角形」',
        reasonChoices: [
          { id: 'r1', text: '它是唯一三個角都小於 90° 的「銳角三角形」', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一「等腰三角形」', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一有 90° 直角的三角形', isUniqueForItem: false },
        ],
      },
      {
        id: 'ta-iso-right',
        data: {
          domain: 'triangle',
          pts: [
            { x: 0, y: 4 },
            { x: 3, y: 4 },
            { x: 0, y: 1 },
          ],
          caption: '兩邊相等・含 90°',
        },
        uniqueRule: (d) => {
          if (d.domain !== 'triangle') return false;
          const info = getGridTriInfo(d.pts);
          return info.sideType === 'isosceles' && info.angleType === 'right';
        },
        uniqueReasonText: '它是唯一同時「等腰又有直角」的等腰直角三角形',
        reasonChoices: [
          {
            id: 'r1',
            text: '它是唯一同時「等腰又有直角」的等腰直角三角形',
            isUniqueForItem: true,
          },
          { id: 'r2', text: '它是唯一有 90° 直角的三角形', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一三邊都不相等的三角形', isUniqueForItem: false },
        ],
      },
      {
        id: 'ta-obtuse',
        data: {
          domain: 'triangle',
          pts: [
            { x: 0, y: 3 },
            { x: 4, y: 3 },
            { x: 2, y: 2 },
          ],
          caption: '等腰・含大於 90° 角',
        },
        uniqueRule: (d) => d.domain === 'triangle' && getGridTriInfo(d.pts).angleType === 'obtuse',
        uniqueReasonText: '它是唯一含有大於 90° 角的「鈍角三角形」',
        reasonChoices: [
          { id: 'r1', text: '它是唯一含有大於 90° 角的「鈍角三角形」', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一「等腰三角形」', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一銳角三角形', isUniqueForItem: false },
        ],
      },
      {
        id: 'ta-scalene',
        data: {
          domain: 'triangle',
          pts: [
            { x: 0, y: 4 },
            { x: 4, y: 4 },
            { x: 0, y: 1 },
          ],
          caption: '三邊長 3、4、5',
        },
        uniqueRule: (d) => d.domain === 'triangle' && getGridTriInfo(d.pts).sideType === 'scalene',
        uniqueReasonText: '它是唯一三條邊都不一樣長的「不等邊三角形」',
        reasonChoices: [
          {
            id: 'r1',
            text: '它是唯一三條邊都不一樣長的「不等邊三角形」',
            isUniqueForItem: true,
          },
          { id: 'r2', text: '它是唯一有直角的三角形', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一鈍角三角形', isUniqueForItem: false },
        ],
      },
    ]),

    // 5. 四則四宮格
    mk('wodb-ops-a', 'ops', '四則多視角', '算式四宮格：誰最特別？', [
      {
        id: 'oa-val20',
        data: { domain: 'ops', expr: { a: 10, op1: '+', b: 2, op2: '*', c: 5, parens: 'none' } },
        uniqueRule: (d) => d.domain === 'ops' && evaluateTwoStep(d.expr).finalResult === 20,
        uniqueReasonText: '它是唯一算出來的答案「等於 20（最小）」的算式',
        reasonChoices: [
          {
            id: 'r1',
            text: '它是唯一算出來的答案「等於 20（最小）」的算式',
            isUniqueForItem: true,
          },
          { id: 'r2', text: '它是唯一沒有括號的算式', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一有加法「＋」的算式', isUniqueForItem: false },
        ],
      },
      {
        id: 'oa-paren',
        data: { domain: 'ops', expr: { a: 10, op1: '+', b: 4, op2: '*', c: 5, parens: 'left' } },
        uniqueRule: (d) => d.domain === 'ops' && d.expr.parens !== 'none',
        uniqueReasonText: '它是唯一「有括號、必須先算左邊」的算式',
        reasonChoices: [
          { id: 'r1', text: '它是唯一「有括號、必須先算左邊」的算式', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一用到乘法「×」的算式', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一答案等於 30 的算式', isUniqueForItem: false },
        ],
      },
      {
        id: 'oa-sub',
        data: { domain: 'ops', expr: { a: 50, op1: '-', b: 4, op2: '*', c: 5, parens: 'none' } },
        uniqueRule: (d) => d.domain === 'ops' && (d.expr.op1 === '-' || d.expr.op2 === '-'),
        uniqueReasonText: '它是唯一用到「減法（－）」的算式',
        reasonChoices: [
          { id: 'r1', text: '它是唯一用到「減法（－）」的算式', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一答案等於 30 的算式', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一先算右邊的算式', isUniqueForItem: false },
        ],
      },
      {
        id: 'oa-div',
        data: { domain: 'ops', expr: { a: 20, op1: '+', b: 20, op2: '/', c: 2, parens: 'none' } },
        uniqueRule: (d) => d.domain === 'ops' && (d.expr.op1 === '/' || d.expr.op2 === '/'),
        uniqueReasonText: '它是唯一用到「除法（÷）」的算式',
        reasonChoices: [
          { id: 'r1', text: '它是唯一用到「除法（÷）」的算式', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一答案等於 30 的算式', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一沒有括號的算式', isUniqueForItem: false },
        ],
      },
    ]),
    // 6. 小數四宮格 B
    mk('wodb-dec-b', 'decimal', '小數多視角', '進階小數四宮格：誰最特別？', [
      {
        id: 'db-lt1',
        data: { domain: 'decimal', centis: 85, text: '0.85', places: 2 },
        uniqueRule: (d) => d.domain === 'decimal' && d.centis < 100,
        uniqueReasonText: '它是唯一「小於 1（個位是 0）」的數',
        reasonChoices: [
          { id: 'r1', text: '它是唯一「小於 1（個位是 0）」的數', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一二位小數', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一百分位是 5 的數', isUniqueForItem: false },
        ],
      },
      {
        id: 'db-1dp',
        data: { domain: 'decimal', centis: 140, text: '1.4', places: 1 },
        uniqueRule: (d) => d.domain === 'decimal' && d.places === 1,
        uniqueReasonText: '它是唯一寫成「一位小數」的數',
        reasonChoices: [
          { id: 'r1', text: '它是唯一寫成「一位小數」的數', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一介於 1 和 2 之間的數', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一大於 3 的數', isUniqueForItem: false },
        ],
      },
      {
        id: 'db-t0',
        data: { domain: 'decimal', centis: 108, text: '1.08', places: 2 },
        uniqueRule: (d) => d.domain === 'decimal' && splitCentis(d.centis).tenths === 0,
        uniqueReasonText: '它是唯一「十分位是 0」的數',
        reasonChoices: [
          { id: 'r1', text: '它是唯一「十分位是 0」的數', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一二位小數', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一小於 1 的數', isUniqueForItem: false },
        ],
      },
      {
        id: 'db-gt3',
        data: { domain: 'decimal', centis: 325, text: '3.25', places: 2 },
        uniqueRule: (d) => d.domain === 'decimal' && d.centis > 300,
        uniqueReasonText: '它是唯一「大於 3（個位是 3）」的數',
        reasonChoices: [
          { id: 'r1', text: '它是唯一「大於 3（個位是 3）」的數', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一百分位是 5 的數', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一寫成一位小數的數', isUniqueForItem: false },
        ],
      },
    ]),

    // 7. 三角形四宮格 B
    mk('wodb-tri-b', 'triangle', '三角形多視角', '進階三角形四宮格：誰最特別？', [
      {
        id: 'tb-acute',
        data: {
          domain: 'triangle',
          pts: [
            { x: 0, y: 4 },
            { x: 4, y: 4 },
            { x: 2, y: 0 },
          ],
          caption: '等腰・三銳角',
        },
        uniqueRule: (d) => d.domain === 'triangle' && getGridTriInfo(d.pts).angleType === 'acute',
        uniqueReasonText: '它是唯一三個角都小於 90° 的「銳角三角形」',
        reasonChoices: [
          { id: 'r1', text: '它是唯一三個角都小於 90° 的「銳角三角形」', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一「等腰三角形」', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一有 90° 直角的三角形', isUniqueForItem: false },
        ],
      },
      {
        id: 'tb-iso-right',
        data: {
          domain: 'triangle',
          pts: [
            { x: 0, y: 0 },
            { x: 4, y: 0 },
            { x: 0, y: 4 },
          ],
          caption: '兩邊相等・含 90°',
        },
        uniqueRule: (d) => {
          if (d.domain !== 'triangle') return false;
          const info = getGridTriInfo(d.pts);
          return info.sideType === 'isosceles' && info.angleType === 'right';
        },
        uniqueReasonText: '它是唯一同時「等腰又有直角」的等腰直角三角形',
        reasonChoices: [
          { id: 'r1', text: '它是唯一同時「等腰又有直角」的等腰直角三角形', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一有 90° 直角的三角形', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一三邊都不相等的三角形', isUniqueForItem: false },
        ],
      },
      {
        id: 'tb-obtuse',
        data: {
          domain: 'triangle',
          pts: [
            { x: 0, y: 4 },
            { x: 4, y: 4 },
            { x: 2, y: 3 },
          ],
          caption: '等腰・含大於 90° 角',
        },
        uniqueRule: (d) => d.domain === 'triangle' && getGridTriInfo(d.pts).angleType === 'obtuse',
        uniqueReasonText: '它是唯一含有大於 90° 角的「鈍角三角形」',
        reasonChoices: [
          { id: 'r1', text: '它是唯一含有大於 90° 角的「鈍角三角形」', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一「等腰三角形」', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一銳角三角形', isUniqueForItem: false },
        ],
      },
      {
        id: 'tb-scalene',
        data: {
          domain: 'triangle',
          pts: [
            { x: 0, y: 0 },
            { x: 4, y: 0 },
            { x: 0, y: 3 },
          ],
          caption: '三邊長 3、4、5',
        },
        uniqueRule: (d) => d.domain === 'triangle' && getGridTriInfo(d.pts).sideType === 'scalene',
        uniqueReasonText: '它是唯一三條邊都不一樣長的「不等邊三角形」',
        reasonChoices: [
          { id: 'r1', text: '它是唯一三條邊都不一樣長的「不等邊三角形」', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一有直角的三角形', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一鈍角三角形', isUniqueForItem: false },
        ],
      },
    ]),

    // 8. 四則四宮格 B
    mk('wodb-ops-b', 'ops', '四則多視角', '進階算式四宮格：誰最特別？', [
      {
        id: 'ob-val40',
        data: { domain: 'ops', expr: { a: 16, op1: '+', b: 4, op2: '*', c: 6, parens: 'none' } },
        uniqueRule: (d) => d.domain === 'ops' && evaluateTwoStep(d.expr).finalResult === 40,
        uniqueReasonText: '它是唯一算出來的答案「等於 40（最小）」的算式',
        reasonChoices: [
          { id: 'r1', text: '它是唯一算出來的答案「等於 40（最小）」的算式', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一沒有括號的算式', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一有加法「＋」的算式', isUniqueForItem: false },
        ],
      },
      {
        id: 'ob-paren',
        data: { domain: 'ops', expr: { a: 12, op1: '+', b: 8, op2: '*', c: 3, parens: 'left' } },
        uniqueRule: (d) => d.domain === 'ops' && d.expr.parens !== 'none',
        uniqueReasonText: '它是唯一「有括號、必須先算左邊」的算式',
        reasonChoices: [
          { id: 'r1', text: '它是唯一「有括號、必須先算左邊」的算式', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一用到乘法「×」的算式', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一答案等於 60 的算式', isUniqueForItem: false },
        ],
      },
      {
        id: 'ob-sub',
        data: { domain: 'ops', expr: { a: 80, op1: '-', b: 4, op2: '*', c: 5, parens: 'none' } },
        uniqueRule: (d) => d.domain === 'ops' && (d.expr.op1 === '-' || d.expr.op2 === '-'),
        uniqueReasonText: '它是唯一用到「減法（－）」的算式',
        reasonChoices: [
          { id: 'r1', text: '它是唯一用到「減法（－）」的算式', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一答案等於 60 的算式', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一先算右邊的算式', isUniqueForItem: false },
        ],
      },
      {
        id: 'ob-div',
        data: { domain: 'ops', expr: { a: 45, op1: '+', b: 30, op2: '/', c: 2, parens: 'none' } },
        uniqueRule: (d) => d.domain === 'ops' && (d.expr.op1 === '/' || d.expr.op2 === '/'),
        uniqueReasonText: '它是唯一用到「除法（÷）」的算式',
        reasonChoices: [
          { id: 'r1', text: '它是唯一用到「除法（÷）」的算式', isUniqueForItem: true },
          { id: 'r2', text: '它是唯一答案等於 60 的算式', isUniqueForItem: false },
          { id: 'r3', text: '它是唯一沒有括號的算式', isUniqueForItem: false },
        ],
      },
    ]),
  ];
}

export function generateDeepStage3Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): DeepStage3Round {
  const [picked] = generateFreshProcedural<DeepStage3Round>({
    deckKey: 'math-deep:s3',
    count: 1,
    rng,
    generator: () => {
      const bank = buildWodbBank(rng);
      const first = drawFreshItems({
        deckKey: 'math-deep:s3:quads',
        pool: bank,
        count: 1,
        getId: (q) => q.id,
        rng,
      })[0];
      const otherDomains = bank.filter((q) => q.domain !== first.domain);
      const second = drawFreshItems({
        deckKey: 'math-deep:s3:quads-second',
        pool: otherDomains,
        count: 1,
        getId: (q) => q.id,
        rng,
      })[0];
      const quads = [first, second];
      const sig = quads.map((q) => q.id).join('|');
      return { signature: sig, quads };
    },
    getSignature: (r) => r.signature,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 8,
  });
  return picked;
}

// ==================== 關卡 4：換你當出題總監（四則／小數借位／分數借位） ====================

export interface Stage4OpsBuildTask {
  id: string;
  kind: 'ops_build';
  mode: 'target' | 'max';
  tiles: number[];
  op1: MathOperator;
  op2: MathOperator;
  goalValue: number;
  title: string;
  story: string;
  /** 僅供測試與驗證之 1 組範例解 */
  sampleSolution: { a: number; b: number; c: number; parens: 'none' | 'left' | 'right' };
}

export interface Stage4DecimalBorrowTask {
  id: string;
  kind: 'decimal_borrow';
  targetCentis: number;
  title: string;
  story: string;
}

export interface Stage4FractionBorrowTask {
  id: string;
  kind: 'fraction_borrow';
  target: FractionValue;
  title: string;
  story: string;
}

export type DeepStage4Task =
  | Stage4OpsBuildTask
  | Stage4DecimalBorrowTask
  | Stage4FractionBorrowTask;

export interface DeepStage4Round {
  signature: string;
  tasks: DeepStage4Task[];
}

function buildStage4OpsTask(rng: RngFn): Stage4OpsBuildTask {
  const mode = pickOne(['target', 'max'] as const, rng);
  const presets: { tiles: number[]; op1: MathOperator; op2: MathOperator }[] = [
    { tiles: [3, 5, 8], op1: '+', op2: '*' },
    { tiles: [2, 4, 7, 9], op1: '+', op2: '*' },
    { tiles: [4, 6, 9], op1: '+', op2: '*' },
    { tiles: [3, 6, 8, 5], op1: '-', op2: '*' },
    { tiles: [5, 7, 9], op1: '+', op2: '*' },
    { tiles: [2, 5, 6, 8], op1: '+', op2: '*' },
  ];
  const [preset] = drawFreshItems({
    deckKey: 'math-deep:s4:ops-presets',
    pool: presets,
    count: 1,
    getId: (p) => `${p.tiles.join('-')}-${p.op1}`,
    rng,
  });
  const res = findOpsDirectorSolutions(preset.tiles, preset.op1, preset.op2);
  if (res.validSolutions.length === 0 || res.maxValue === null) {
    throw new Error('四則造題模板無合法解');
  }

  if (mode === 'max') {
    const best = res.validSolutions.find((s) => s.value === res.maxValue)!;
    return {
      id: `s4-ops-max-${preset.tiles.join('-')}`,
      kind: 'ops_build',
      mode: 'max',
      tiles: shuffle(preset.tiles, rng),
      op1: preset.op1,
      op2: preset.op2,
      goalValue: res.maxValue,
      title: '出題總監：拼出「最大答案」併式！',
      story: `從下方挑選 3 張數字牌放進算式槽，並自由搭配括號，拼出「可能的最大答案」！（提示：送出前不會幫你代算喔！）`,
      sampleSolution: { a: best.a, b: best.b, c: best.c, parens: best.parens },
    };
  }

  // target mode: prefer an interesting reachable value with parens effect (not trivially smallest)
  const interesting = res.validSolutions.filter((s) => s.value >= 20 && s.value <= 120);
  const chosen = pickOne(interesting.length > 0 ? interesting : res.validSolutions, rng);
  return {
    id: `s4-ops-tgt-${preset.tiles.join('-')}-${chosen.value}`,
    kind: 'ops_build',
    mode: 'target',
    tiles: shuffle(preset.tiles, rng),
    op1: preset.op1,
    op2: preset.op2,
    goalValue: chosen.value,
    title: `出題總監：湊出目標值 ${chosen.value}！`,
    story: `挑選 3 張數字牌排進算式槽，搭配「無括號／括左邊／括右邊」，讓兩步驟併式的答案剛好等於 ${chosen.value}！`,
    sampleSolution: { a: chosen.a, b: chosen.b, c: chosen.c, parens: chosen.parens },
  };
}

export function generateDeepStage4Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): DeepStage4Round {
  const decTargets = [86, 137, 148, 165, 229, 247, 174, 95] as const;
  const fracDens = [4, 5, 6, 8, 10] as const;

  const [picked] = generateFreshProcedural<DeepStage4Round>({
    deckKey: 'math-deep:s4',
    count: 1,
    rng,
    generator: () => {
      const tOps = buildStage4OpsTask(rng);
      const [targetCentis] = drawFreshItems({
        deckKey: 'math-deep:s4:dec-targets',
        pool: decTargets,
        count: 1,
        getId: (v) => `dec-${v}`,
        rng,
      });
      const tDec: Stage4DecimalBorrowTask = {
        id: `s4-dec-${targetCentis}`,
        kind: 'decimal_borrow',
        targetCentis,
        title: `出題總監：設計差是 ${formatCentis(targetCentis, { fixedTwo: true })} 的借位小數題`,
        story: `請自己輸入兩個二位小數，讓「第一個數 － 第二個數 ＝ ${formatCentis(targetCentis, { fixedTwo: true })}」，而且「百分位一定要不夠減、向十分位借 1」！`,
      };

      const d = pickOne(fracDens, rng);
      const targetNum = randInt(2, d - 1, rng);
      const targetWhole = randInt(1, 2, rng);
      const target: FractionValue = { whole: targetWhole, numerator: targetNum, denominator: d };
      const tFrac: Stage4FractionBorrowTask = {
        id: `s4-frac-${d}-${targetWhole}-${targetNum}`,
        kind: 'fraction_borrow',
        target,
        title: '出題總監：設計必借位的帶分數減法題！',
        story: '請自己設定兩個同分母帶分數（整桶至少 1、分子至少 1），相減剛好等於目標分數，而且「散格不夠減、必須向整數借 1 桶」！',
      };

      const sig = `${tOps.id}|${tDec.id}|${tFrac.id}`;
      return { signature: sig, tasks: [tOps, tDec, tFrac] };
    },
    getSignature: (r) => r.signature,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 12,
  });
  return picked;
}

// ==================== 關卡 5：跨單元總決賽（4 套三階段連貫主題劇本） ====================

export type DeepStage5SkinId =
  | 'classic_f1_baseball_elf'
  | 'mecha_space_expedition'
  | 'brick_city_kart_gp'
  | 'volleyball_dino_museum';

export const DEEP_STAGE5_SKIN_IDS: readonly DeepStage5SkinId[] = [
  'classic_f1_baseball_elf',
  'mecha_space_expedition',
  'brick_city_kart_gp',
  'volleyball_dino_museum',
] as const;

export interface FinalePlayerTime {
  id: string;
  name: string;
  teamColor: string;
  timeCentis: number; // 例如 218 => 2.18 秒（越小越快！）
}

export interface FinalePhase1Data {
  players: FinalePlayerTime[];
  championId: string;
  slowestId: string;
  /** 冠軍與最慢選手的秒差（百分位整數） */
  expectedGapCentis: number;
  prompt: string;
  boardBadge: string;
  chartTitle: string;
  question1Label: string;
  emptyHint: string;
  wrongChampHint: string;
  wrongGapHint: string;
  successMessage: string;
  nextBtnLabel: string;
}

export interface FinalePhase2Data {
  fuelLap1: FractionValue;
  fuelLap2: FractionValue;
  expectedFuelTotal: FractionValue;
  budget: number;
  itemCount: number;
  unitPrice: number;
  itemName: string;
  expectedRemaining: number;
  exprChoices: { id: string; text: string; isCorrect: boolean }[];
  prompt: string;
  bannerText: string;
  fractionBadge: string;
  fractionLeadText: string;
  fractionCarryText: string;
  budgetBadge: string;
  budgetPrompt: string;
  emptyHint: string;
  unpackedFuelHint: string;
  wrongFuelHint: string;
  wrongExprHint: string;
  wrongRemainingHint: string;
  successMessage: string;
  nextBtnLabel: string;
}

export interface FinalePhase3Data {
  condition: FinaleShieldCondition;
  prompt: string;
  forgeBadge: string;
  heading: string;
  conditionTitle: string;
  emblemName: string;
  submitBtnLabel: string;
  hints: Record<
    'not_enough_points' | 'duplicate_point' | 'collinear' | 'touched_bottom' | 'wrong_shape',
    string
  >;
  successMessage: string;
}

export interface DeepStage5Round {
  signature: string;
  skinId: DeepStage5SkinId;
  skinTitle: string;
  missionTitle: string;
  missionFlowSummary: string;
  phaseLabels: [string, string, string];
  phase1: FinalePhase1Data;
  phase2: FinalePhase2Data;
  phase3: FinalePhase3Data;
}

interface FinaleRosterEntry {
  readonly id: string;
  readonly name: string;
  readonly teamColor: string;
}

interface DeepStage5StorySkin {
  readonly id: DeepStage5SkinId;
  readonly skinTitle: string;
  readonly shortWorld: string;
  readonly missionTitle: string;
  readonly missionFlowSummary: string;
  readonly phaseLabels: readonly [string, string, string];
  readonly rosters: readonly (readonly [
    FinaleRosterEntry,
    FinaleRosterEntry,
    FinaleRosterEntry,
    FinaleRosterEntry,
  ])[];
  readonly gearNames: readonly string[];
  readonly itemUnit: string;
  readonly budgetLabel: string;
  readonly roleTitle: string;
  readonly slowestRole: string;
  readonly p1Prompt: string;
  readonly p1BoardBadge: string;
  readonly p1ChartTitle: string;
  readonly p1Question1Label: string;
  readonly p1EmptyHint: string;
  readonly p1WrongChampHint: string;
  readonly p1WrongGapHint: string;
  readonly p1NextBtnLabel: string;
  readonly p1SuccessAction: string;
  readonly p1SuccessNext: string;
  readonly p2PromptVerb: string;
  readonly p2FractionThing: string;
  readonly p2BudgetThing: string;
  readonly p2BannerAction: string;
  readonly p2FractionBadge: string;
  readonly p2FractionLead: string;
  readonly p2BudgetBadge: string;
  readonly p2EmptyHint: string;
  readonly p2WrongExprHint: string;
  readonly p2NextBtnLabel: string;
  readonly p3PromptVerb: string;
  readonly p3ForgeBadge: string;
  readonly p3HeadingVerb: string;
  readonly p3ConditionTitle: string;
  readonly p3EmblemName: string;
  readonly p3SubmitBtnLabel: string;
}

const DEEP_STAGE5_SKINS: readonly DeepStage5StorySkin[] = [
  {
    id: 'classic_f1_baseball_elf',
    skinTitle: '經典總決賽：賽車 × 棒球 × 精靈',
    shortWorld: '賽道精靈聯賽',
    missionTitle: '拆掉標籤！三合一跨界聯賽總決賽',
    missionFlowSummary:
      '先看圖找出最快的王牌選手與秒差 ➔ 幫他加總油料並計算裝備預算 ➔ 最後親手鍛造精靈護盾隊徽，搶下深度思考大滿貫金盃！',
    phaseLabels: ['表現圖與秒差判讀', '油料與裝備整備', '精靈隊徽鍛造'],
    rosters: [
      [
        { id: 'p1', name: '疾風小翔', teamColor: '#dc2626' },
        { id: 'p2', name: '閃電阿凱', teamColor: '#2563eb' },
        { id: 'p3', name: '飛燕小晴', teamColor: '#059669' },
        { id: 'p4', name: '烈焰阿豪', teamColor: '#d97706' },
      ],
      [
        { id: 'p1', name: '星塵小宇', teamColor: '#7c3aed' },
        { id: 'p2', name: '海豚小恩', teamColor: '#0284c7' },
        { id: 'p3', name: '紅隼小安', teamColor: '#be123c' },
        { id: 'p4', name: '雷霆阿傑', teamColor: '#0f766e' },
      ],
      [
        { id: 'p1', name: '極光子軒', teamColor: '#e11d48' },
        { id: 'p2', name: '彗星承恩', teamColor: '#1d4ed8' },
        { id: 'p3', name: '翠風語彤', teamColor: '#047857' },
        { id: 'p4', name: '赤龍冠宇', teamColor: '#b45309' },
      ],
    ],
    gearNames: ['聯名安全帽', '王者球棒', '精靈護腕', '賽車手套', '星狐水壺', '冠軍球帽'],
    itemUnit: '個',
    budgetLabel: '預算',
    roleTitle: '王牌選手',
    slowestRole: '最慢選手',
    p1Prompt: '先從進站表現圖選出「最快（秒數最小）」的王牌選手，再算出他和最慢選手相差幾秒！',
    p1BoardBadge: '跨界聯賽計時板（F1 進站換胎）',
    p1ChartTitle: 'F1 進站換胎表現圖（單位：秒・秒數越小越快！）',
    p1Question1Label: '1. 誰是進站最快（秒數最小）的王牌選手？',
    p1EmptyHint: '請先點選「最快的王牌選手」，並用鍵盤輸入「最慢 − 最快」相差幾秒喔！',
    p1WrongChampHint: '注意賽車計時規則：進站換胎「秒數越小（長條越矮）」代表動作越快喔！再找找最矮的那一根！',
    p1WrongGapHint: '王牌選手找對了！再把圖上「最高（最慢）」減去「最矮（最快）」的秒數，注意小數點與百分位借位喔！',
    p1NextBtnLabel: '前進整備站',
    p1SuccessAction: '奪冠',
    p1SuccessNext: '準備進入整備站！',
    p2PromptVerb: '準備決賽',
    p2FractionThing: '兩圈總油量',
    p2BudgetThing: '裝備採購併式與剩餘金額',
    p2BannerAction: '晉級整備站！同時完成油料與裝備採購：',
    p2FractionBadge: '整備 A・賽車兩圈油料總和',
    p2FractionLead: '請算出總油量（桶），',
    p2BudgetBadge: '整備 B・棒球聯名裝備採購',
    p2EmptyHint: '請同時完成左側「總油量」與右側「選算式 ＋ 輸入剩餘元數」再送出整備喔！',
    p2WrongExprHint: '左側總油量答對了！再看右側：買裝備是從預算「扣掉」總花費，記得先算「單價 × 數量」再減喔！',
    p2NextBtnLabel: '前進隊徽鍛造台',
    p3PromptVerb: '鍛造符合條件的',
    p3ForgeBadge: '精靈隊徽鍛造台・最終決戰',
    p3HeadingVerb: '鍛造',
    p3ConditionTitle: '指定精靈隊徽條件：',
    p3EmblemName: '精靈護盾隊徽',
    p3SubmitBtnLabel: '送出隊徽檢驗',
  },
  {
    id: 'mecha_space_expedition',
    skinTitle: '星際機甲 × 火星太空站總決賽',
    shortWorld: '火星機甲整備塢',
    missionTitle: '拆掉標籤！星際機甲火星遠征決賽',
    missionFlowSummary:
      '先看測試圖選出推進最快的主力機與秒差 ➔ 算能量電池總耗量與整備塢零件經費 ➔ 最後打造對稱裝甲胸徽，奪下深度思考大滿貫金盃！',
    phaseLabels: ['測試圖與秒差判讀', '電池與零件整備', '機甲胸徽打造'],
    rosters: [
      [
        { id: 'p1', name: '天狼零號', teamColor: '#2563eb' },
        { id: 'p2', name: '蒼穹一號', teamColor: '#0284c7' },
        { id: 'p3', name: '星盾二號', teamColor: '#7c3aed' },
        { id: 'p4', name: '烈陽三號', teamColor: '#d97706' },
      ],
      [
        { id: 'p1', name: '極光甲型', teamColor: '#0f766e' },
        { id: 'p2', name: '彗星乙型', teamColor: '#1d4ed8' },
        { id: 'p3', name: '銀翼丙型', teamColor: '#be123c' },
        { id: 'p4', name: '赤焰丁型', teamColor: '#c2410c' },
      ],
    ],
    gearNames: ['推進噴嘴', '裝甲翼板', '雷射感應器', '合金關節組', '冷卻散熱片', '能源穩壓核'],
    itemUnit: '組',
    budgetLabel: '經費',
    roleTitle: '主力機甲',
    slowestRole: '最慢機甲',
    p1Prompt: '先從機甲測試圖選出「推進最快（秒數最小）」的主力機，再算與最慢機甲相差幾秒！',
    p1BoardBadge: '火星機甲測試板（推進器秒數）',
    p1ChartTitle: '機甲推進測試圖（單位：秒・秒數越小越快！）',
    p1Question1Label: '1. 哪一具是推進最快（秒數最小）的主力機甲？',
    p1EmptyHint: '整備長提醒：先選出「推進最快的主力機」，再輸入「最慢 − 最快」相差幾秒喔！',
    p1WrongChampHint: '火星測速站提醒：機甲推進「秒數越小（長條越矮）」代表加速越快喔！再找找最矮的那一根！',
    p1WrongGapHint: '主力機甲找對了！再把「最慢機甲」減去「最快機甲」的秒數，注意對齊小數點與百分位借位喔！',
    p1NextBtnLabel: '前進補給艙',
    p1SuccessAction: '獲選主力機',
    p1SuccessNext: '前往火星太空站補給艙！',
    p2PromptVerb: '備戰火星',
    p2FractionThing: '兩段能量電池總量',
    p2BudgetThing: '零件採購併式與剩餘經費',
    p2BannerAction: '抵達火星太空站！同時完成電池與零件採購：',
    p2FractionBadge: '整備 A・航段能量電池總耗量',
    p2FractionLead: '請算出兩段電池總量，',
    p2BudgetBadge: '整備 B・整備塢零件採購經費',
    p2EmptyHint: '太空站提醒：請同時填妥左側「電池總量」與右側「零件算式 ＋ 剩餘元數」再送出喔！',
    p2WrongExprHint: '左側能量電池算對了！再看右側：採購零件是從經費「扣掉」總花費，記得先算「單價 × 數量」再減喔！',
    p2NextBtnLabel: '前進裝甲打造台',
    p3PromptVerb: '打造符合條件的',
    p3ForgeBadge: '機甲胸徽打造台・最終決戰',
    p3HeadingVerb: '打造',
    p3ConditionTitle: '指定裝甲胸徽條件：',
    p3EmblemName: '對稱裝甲胸徽',
    p3SubmitBtnLabel: '送出胸徽檢驗',
  },
  {
    id: 'brick_city_kart_gp',
    skinTitle: '顆粒積木城 × 卡丁車大獎賽',
    shortWorld: '積木城大獎賽',
    missionTitle: '拆掉標籤！顆粒積木城卡丁車總決賽',
    missionFlowSummary:
      '先看衝刺圖選出最快的卡丁車手與秒差 ➔ 算加速果汁瓶總量與積木看台預算 ➔ 最後拼出冠軍旗幟三角徽章，搶下深度思考大滿貫金盃！',
    phaseLabels: ['衝刺圖與秒差判讀', '果汁與看台預算', '冠軍旗徽拼裝'],
    rosters: [
      [
        { id: 'p1', name: '金幣小凱', teamColor: '#d97706' },
        { id: 'p2', name: '蘑菇小晴', teamColor: '#dc2626' },
        { id: 'p3', name: '星星阿宇', teamColor: '#2563eb' },
        { id: 'p4', name: '積木小恩', teamColor: '#059669' },
      ],
      [
        { id: 'p1', name: '飛車小翔', teamColor: '#e11d48' },
        { id: 'p2', name: '方塊小安', teamColor: '#0284c7' },
        { id: 'p3', name: '彩虹阿傑', teamColor: '#9333ea' },
        { id: 'p4', name: '閃耀語彤', teamColor: '#15803d' },
      ],
    ],
    gearNames: ['顆粒看台組', '起跑拱門磚', '金幣計分板', '彩虹路緣磚', '維修棚積木', '冠軍頒獎台'],
    itemUnit: '盒',
    budgetLabel: '預算',
    roleTitle: '王牌車手',
    slowestRole: '最慢車手',
    p1Prompt: '先從卡丁車衝刺圖選出「最快（秒數最小）」的王牌車手，再算與最慢車手相差幾秒！',
    p1BoardBadge: '積木城大獎賽計時板（衝刺秒數）',
    p1ChartTitle: '卡丁車衝刺計時圖（單位：秒・秒數越小越快！）',
    p1Question1Label: '1. 誰是衝刺最快（秒數最小）的卡丁車手？',
    p1EmptyHint: '賽道裁判提醒：先選出「衝刺最快的車手」，再輸入「最慢 − 最快」相差幾秒喔！',
    p1WrongChampHint: '金幣賽道提醒：卡丁車衝刺「秒數越小（長條越矮）」代表跑得越快喔！再找找最矮的那一根！',
    p1WrongGapHint: '王牌車手找對了！再把「最慢車手」減去「最快車手」的秒數，注意對齊小數點與百分位借位喔！',
    p1NextBtnLabel: '前進賽事補給',
    p1SuccessAction: '搶下桿位',
    p1SuccessNext: '前進積木城賽事補給站！',
    p2PromptVerb: '備戰大獎賽',
    p2FractionThing: '兩圈加速果汁總量',
    p2BudgetThing: '看台零件併式與剩餘預算',
    p2BannerAction: '進站補給！同時完成加速果汁與積木看台採購：',
    p2FractionBadge: '整備 A・多圈加速果汁總量',
    p2FractionLead: '請算出加速果汁總量，',
    p2BudgetBadge: '整備 B・積木看台與拱門預算',
    p2EmptyHint: '積木城補給站提醒：請完成左側「果汁總量」與右側「積木算式 ＋ 剩餘元數」再送出喔！',
    p2WrongExprHint: '左側加速果汁算對了！再看右側：買積木看台是從預算「扣掉」總花費，先算「單價 × 數量」再減喔！',
    p2NextBtnLabel: '前進旗徽拼裝台',
    p3PromptVerb: '拼出符合條件的',
    p3ForgeBadge: '積木旗徽拼裝台・最終決戰',
    p3HeadingVerb: '拼出',
    p3ConditionTitle: '指定冠軍旗徽條件：',
    p3EmblemName: '冠軍旗幟徽章',
    p3SubmitBtnLabel: '送出旗徽檢驗',
  },
  {
    id: 'volleyball_dino_museum',
    skinTitle: '熱血排球社 × 恐龍化石展館',
    shortWorld: '排球社恐龍特展',
    missionTitle: '拆掉標籤！排球社與恐龍展館總決賽',
    missionFlowSummary:
      '先看折返跑圖選出最快的王牌主攻手與秒差 ➔ 算運動水壺總容量與恐龍展館預算 ➔ 最後設計恐龍三角隊旗，搶下深度思考大滿貫金盃！',
    phaseLabels: ['折返跑與秒差判讀', '水壺與展館預算', '恐龍隊旗設計'],
    rosters: [
      [
        { id: 'p1', name: '快攻小翔', teamColor: '#ea580c' },
        { id: 'p2', name: '飛躍阿豪', teamColor: '#2563eb' },
        { id: 'p3', name: '攔網小晴', teamColor: '#059669' },
        { id: 'p4', name: '重扣小宇', teamColor: '#be123c' },
      ],
      [
        { id: 'p1', name: '旋風承恩', teamColor: '#7c3aed' },
        { id: 'p2', name: '靈巧語彤', teamColor: '#0284c7' },
        { id: 'p3', name: '疾步冠宇', teamColor: '#b45309' },
        { id: 'p4', name: '鐵壁品睿', teamColor: '#0f766e' },
      ],
    ],
    gearNames: ['化石展門票', '暴龍模型組', '恐龍圖鑑本', '三葉蟲徽章', '琥珀紀念飾', '翼龍拼圖盒'],
    itemUnit: '份',
    budgetLabel: '預算',
    roleTitle: '王牌主攻手',
    slowestRole: '最慢隊員',
    p1Prompt: '先從折返跑計時圖選出「最快（秒數最小）」的主攻手，再算與最慢隊員相差幾秒！',
    p1BoardBadge: '排球社體能計時板（折返跑秒數）',
    p1ChartTitle: '主攻手折返跑計時圖（單位：秒・秒數越小越快！）',
    p1Question1Label: '1. 誰是折返跑最快（秒數最小）的王牌主攻手？',
    p1EmptyHint: '排球教練提醒：先選出「折返跑最快的主攻手」，再輸入「最慢 − 最快」相差幾秒喔！',
    p1WrongChampHint: '排球體能館提醒：折返跑「秒數越小（長條越矮）」代表速度越快喔！再找找最矮的那一根！',
    p1WrongGapHint: '王牌主攻手找對了！再把「最慢隊員」減去「最快主攻手」的秒數，注意對齊小數點與百分位借位喔！',
    p1NextBtnLabel: '前進展館補給',
    p1SuccessAction: '奪下王牌',
    p1SuccessNext: '前進恐龍展館補給站！',
    p2PromptVerb: '準備賽後行程',
    p2FractionThing: '運動水壺總容量',
    p2BudgetThing: '恐龍展館併式與剩餘預算',
    p2BannerAction: '賽後集合！同時完成運動水壺與恐龍展館採購：',
    p2FractionBadge: '整備 A・賽後運動水壺總容量',
    p2FractionLead: '請算出運動水壺總量，',
    p2BudgetBadge: '整備 B・恐龍展館票券與紀念品',
    p2EmptyHint: '排球經理提醒：請完成左側「水壺總量」與右側「展館算式 ＋ 剩餘元數」再送出喔！',
    p2WrongExprHint: '左側水壺容量算對了！再看右側：買展館票券是從預算「扣掉」總花費，先算「單價 × 數量」再減喔！',
    p2NextBtnLabel: '前進隊旗設計台',
    p3PromptVerb: '設計符合條件的',
    p3ForgeBadge: '恐龍隊旗設計台・最終決戰',
    p3HeadingVerb: '設計',
    p3ConditionTitle: '指定恐龍隊旗條件：',
    p3EmblemName: '恐龍三角隊旗',
    p3SubmitBtnLabel: '送出隊旗檢驗',
  },
];

const FINALE_SHIELD_CONDITIONS: readonly FinaleShieldCondition[] = [
  {
    requiredSideType: 'isosceles',
    requiredAngleType: 'right',
    avoidBottomRow: false,
    label: '等腰直角三角形（兩邊一樣長，且含 1 個 90° 直角）',
  },
  {
    requiredSideType: 'isosceles',
    requiredAngleType: 'obtuse',
    avoidBottomRow: false,
    label: '等腰鈍角三角形（兩邊一樣長，且含 1 個大於 90° 的角）',
  },
  {
    requiredSideType: 'isosceles',
    requiredAngleType: 'acute',
    avoidBottomRow: true,
    label: '等腰銳角三角形，且「不可碰到最底排虛線」',
  },
  {
    requiredSideType: 'scalene',
    requiredAngleType: 'right',
    avoidBottomRow: false,
    label: '直角不等邊三角形（三邊長不同，且含 1 個 90° 直角）',
  },
];

function extractStage5SkinIdFromSignature(signature?: string): DeepStage5SkinId | undefined {
  if (!signature) return undefined;
  const prefix = signature.split('|')[0];
  if ((DEEP_STAGE5_SKIN_IDS as readonly string[]).includes(prefix)) {
    return prefix as DeepStage5SkinId;
  }
  return undefined;
}

export function generateDeepStage5Round(
  rng: RngFn = Math.random,
  previousSignature?: string,
  previousSkinId?: DeepStage5SkinId
): DeepStage5Round {
  const excludeSkinId = previousSkinId ?? extractStage5SkinIdFromSignature(previousSignature);
  const skin = pickNextStorySkin(DEEP_STAGE5_SKINS, excludeSkinId, rng);

  const [picked] = generateFreshProcedural<DeepStage5Round>({
    deckKey: 'math-deep:s5',
    count: 1,
    rng,
    generator: () => {
      const [roster] = drawFreshItems({
        deckKey: `math-deep:s5:rosters:${skin.id}`,
        pool: skin.rosters,
        count: 1,
        getId: (r) => r[0].name,
        rng,
      });
      // 生成 4 個互不相同且清楚可辨的秒數（2.08 ~ 3.04 秒，整數百分位零浮點誤差）
      const baseFast = randInt(208, 228, rng);
      const offsets = shuffle([0, randInt(15, 25, rng), randInt(34, 48, rng), randInt(58, 76, rng)], rng);
      const players: FinalePlayerTime[] = roster.map((r, i) => ({
        id: r.id,
        name: r.name,
        teamColor: r.teamColor,
        timeCentis: baseFast + offsets[i],
      }));

      const sorted = [...players].sort((x, y) => x.timeCentis - y.timeCentis);
      const champion = sorted[0];
      const slowest = sorted[sorted.length - 1];
      const expectedGapCentis = slowest.timeCentis - champion.timeCentis;

      // 階段 2：同分母分數（強制滿桶進位）＋ 兩步驟預算併式
      const d = pickOne([4, 5, 6, 8] as const, rng);
      const n1 = randInt(Math.ceil(d * 0.5), d - 1, rng);
      const n2 = randInt(d - n1 + 1, d - 1, rng);
      const fuelLap1: FractionValue = { whole: randInt(1, 2, rng), numerator: n1, denominator: d };
      const fuelLap2: FractionValue = { whole: randInt(1, 2, rng), numerator: n2, denominator: d };
      const expectedFuelTotal = addSameDenominator(fuelLap1, fuelLap2);
      const verifyPacked = packToMixed(toTotalCells(fuelLap1) + toTotalCells(fuelLap2), d);
      if (verifyPacked.whole !== expectedFuelTotal.whole || verifyPacked.numerator !== expectedFuelTotal.numerator) {
        throw new Error('決賽總分數打包不一致');
      }

      const itemCount = randInt(3, 5, rng);
      const unitPrice = pickOne([120, 140, 150, 160, 180] as const, rng);
      const budget = itemCount * unitPrice + randInt(120, 360, rng);
      const [itemName] = drawFreshItems({
        deckKey: `math-deep:s5:gear:${skin.id}`,
        pool: skin.gearNames,
        count: 1,
        getId: (g) => g,
        rng,
      });
      const expectedRemaining = evaluateTwoStep({
        a: budget,
        op1: '-',
        b: unitPrice,
        op2: '*',
        c: itemCount,
        parens: 'none',
      }).finalResult;

      const exprChoices = shuffle(
        [
          {
            id: 'expr-ok',
            text: `${budget} － ${unitPrice} × ${itemCount}`,
            isCorrect: true,
          },
          {
            id: 'expr-wrong-paren',
            text: `(${budget} － ${unitPrice}) × ${itemCount}`,
            isCorrect: false,
          },
          {
            id: 'expr-wrong-add',
            text: `${budget} ＋ ${unitPrice} × ${itemCount}`,
            isCorrect: false,
          },
        ],
        rng
      );

      const [condition] = drawFreshItems({
        deckKey: 'math-deep:s5:shield',
        pool: FINALE_SHIELD_CONDITIONS,
        count: 1,
        getId: (c) => `${c.requiredSideType}-${c.requiredAngleType}`,
        rng,
      });

      const sig = `${skin.id}|${champion.name}-${baseFast}|${d}-${n1}-${n2}|${budget}-${itemCount}|${condition.requiredSideType}-${condition.requiredAngleType}`;
      const champSec = formatCentis(champion.timeCentis, { fixedTwo: true });
      const gapSec = formatCentis(expectedGapCentis, { fixedTwo: true });

      return {
        signature: sig,
        skinId: skin.id,
        skinTitle: skin.skinTitle,
        missionTitle: skin.missionTitle,
        missionFlowSummary: skin.missionFlowSummary,
        phaseLabels: [skin.phaseLabels[0], skin.phaseLabels[1], skin.phaseLabels[2]],
        phase1: {
          players,
          championId: champion.id,
          slowestId: slowest.id,
          expectedGapCentis,
          prompt: skin.p1Prompt,
          boardBadge: skin.p1BoardBadge,
          chartTitle: skin.p1ChartTitle,
          question1Label: skin.p1Question1Label,
          emptyHint: skin.p1EmptyHint,
          wrongChampHint: skin.p1WrongChampHint,
          wrongGapHint: skin.p1WrongGapHint,
          successMessage: `判讀精準！${champion.name} 以 ${champSec} 秒${skin.p1SuccessAction}，比${skin.slowestRole}快了 ${gapSec} 秒！${skin.p1SuccessNext}`,
          nextBtnLabel: skin.p1NextBtnLabel,
        },
        phase2: {
          fuelLap1,
          fuelLap2,
          expectedFuelTotal,
          budget,
          itemCount,
          unitPrice,
          itemName,
          expectedRemaining,
          exprChoices,
          prompt: `為 ${champion.name} ${skin.p2PromptVerb}：算出${skin.p2FractionThing}，並挑對${skin.p2BudgetThing}！`,
          bannerText: `${skin.roleTitle}「${champion.name}」${skin.p2BannerAction}`,
          fractionBadge: skin.p2FractionBadge,
          fractionLeadText: skin.p2FractionLead,
          fractionCarryText: `滿 ${d} 格記得打包進位成整桶`,
          budgetBadge: skin.p2BudgetBadge,
          budgetPrompt: `${skin.budgetLabel} ${budget} 元，買 ${itemCount} ${skin.itemUnit}「${itemName}」（每${skin.itemUnit} ${unitPrice} 元），剩幾元？`,
          emptyHint: skin.p2EmptyHint,
          unpackedFuelHint: `「${skin.shortWorld}」提醒：左側總散格算對囉！但分子超過 ${d} 格，記得把每滿 ${d} 格打包進位成「1 整桶」喔！`,
          wrongFuelHint: `「${skin.shortWorld}」提醒：先檢查左側${skin.p2FractionThing}，把整桶和整桶相加、散格和散格相加，滿 ${d} 格記得進位成 1 整桶！`,
          wrongExprHint: skin.p2WrongExprHint,
          wrongRemainingHint: `「${skin.shortWorld}」提醒：分數與併式都選對了！再仔細算一次 ${unitPrice} × ${itemCount}，再用 ${budget} 減掉它吧！`,
          successMessage: `整備完美過關！${skin.p2FractionThing}打包正確，採購後剩下 ${expectedRemaining} 元。最後一步：為 ${champion.name} ${skin.p3HeadingVerb}${skin.p3EmblemName}！`,
          nextBtnLabel: skin.p2NextBtnLabel,
        },
        phase3: {
          condition,
          prompt: `最後一步！在 7×7 釘板為 ${champion.name} ${skin.p3PromptVerb}${skin.p3EmblemName}！`,
          forgeBadge: skin.p3ForgeBadge,
          heading: `為「${champion.name}」${skin.p3HeadingVerb}${skin.p3EmblemName}！`,
          conditionTitle: skin.p3ConditionTitle,
          emblemName: skin.p3EmblemName,
          submitBtnLabel: skin.p3SubmitBtnLabel,
          hints: {
            not_enough_points: `「${skin.shortWorld}」提醒：請在右側釘板上點滿 3 個頂點，圍成${skin.p3EmblemName}再送出喔！`,
            duplicate_point: `「${skin.shortWorld}」提醒：有頂點重複了，請點選 3 個不同位置的格點！`,
            collinear: `「${skin.shortWorld}」提醒：這 3 個點排成一條直線，圍不成${skin.p3EmblemName}喔！把其中一點拉開試試。`,
            touched_bottom: `「${skin.shortWorld}」提醒：有頂點踩到最底排金色虛線區了，把頂點往上移一排吧！`,
            wrong_shape: `「${skin.shortWorld}」提醒：還差一點點！請確認${skin.p3EmblemName}同時符合「${condition.label}」，數數格點長度與對照 90° 直角喔！`,
          },
          successMessage: `大滿貫達成！${champion.name} 的${skin.p3EmblemName}完成檢驗，你已準備好領取【深度思考大滿貫金盃】！`,
        },
      };
    },
    getSignature: (r) => r.signature,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 12,
  });
  return picked;
}
