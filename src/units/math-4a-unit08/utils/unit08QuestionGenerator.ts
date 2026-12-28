import {
  composeStage5DynamicRound,
  type Stage5PoolOptions,
} from '../../../components/thinking';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';
import { buildStorySkinSchedule } from '../../../utils/g4s2MathStorySkins';
import {
  U8_SKIN_MAP,
  U8_STORY_SKINS,
  U8_STORY_SKIN_IDS,
  generateUnit08ContradictionCourt,
  generateUnit08QuestionAsker,
  type U8StorySkinId,
  type U8StorySkinSpec,
  type Unit08ContradictionCourtQuestion,
  type Unit08QuestionAskerQuestion,
} from './unit08ThinkingGenerators';
import {
  evaluateTwoStep,
  formatTwoStepExpression,
  tryEvaluateWrongOrder,
  type ParenPlacement,
  type StepSide,
  type TwoStepExpression,
} from '../../../utils/operationsMath';

export { U8_STORY_SKIN_IDS };
export type { U8StorySkinId };

export type Unit08RngFn = () => number;

function randInt(min: number, max: number, rng: Unit08RngFn): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pickOne<T>(items: readonly T[], rng: Unit08RngFn): T {
  return items[Math.floor(rng() * items.length)];
}

function shuffle<T>(items: readonly T[], rng: Unit08RngFn): T[] {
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
  rng: Unit08RngFn,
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
 * 關卡 1：球袋管理員（8-1、8-2 同級由左而右＋括號改變順序，每輪 3 題）
 * ========================================================================== */

export type Unit08Stage1SubType = 'sub_add' | 'div_mult' | 'parens_override';

export interface Unit08Stage1Question {
  id: string;
  signature: string;
  skinId: U8StorySkinId;
  subType: Unit08Stage1SubType;
  story: string;
  unitWord: string;
  expr: TwoStepExpression;
  firstSide: StepSide;
  intermediate: number;
  finalResult: number;
  wrongOrderResult: { wrongIntermediate: number; wrongFinal: number } | null;
}

export function generateUnit08Stage1Round(
  rng: Unit08RngFn = Math.random,
  prevSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U8StorySkinId
): [Unit08Stage1Question, Unit08Stage1Question, Unit08Stage1Question] {
  const used = new Set(prevSignatures);
  const [skin1, skin2, skin3] = buildStorySkinSchedule(
    U8_STORY_SKINS,
    3,
    rng,
    excludeFirstSkinId
  );

  // Q1：先減後加 A － B ＋ C
  const q1 = pickDistinct(
    () => {
      const b = randInt(12, 34, rng);
      const c = randInt(10, 28, rng);
      const a = randInt(b + c + 6, Math.min(98, b + c + 36), rng);
      const expr: TwoStepExpression = { a, op1: '-', b, op2: '+', c, parens: 'none' };
      const evalRes = evaluateTwoStep(expr);
      const signature = `u8-s1-subadd-${a}-${b}-${c}`;
      return {
        id: signature,
        signature,
        skinId: skin1.id,
        subType: 'sub_add' as const,
        story: skin1.s1SubAdd(a, b, c),
        unitWord: skin1.s1SubAddUnit,
        expr,
        firstSide: evalRes.firstSide,
        intermediate: evalRes.intermediate,
        finalResult: evalRes.finalResult,
        wrongOrderResult: tryEvaluateWrongOrder(expr),
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage1:subadd',
    rng
  );
  used.add(q1.signature);

  // Q2：先除後乘 A ÷ B × C
  const q2 = pickDistinct(
    () => {
      const candidates: { a: number; b: number; c: number }[] = [];
      for (let b = 2; b <= 8; b++) {
        for (let c = 2; c <= 5; c++) {
          for (let k = 1; k <= 4; k++) {
            const a = b * c * k;
            const finalVal = (a / b) * c;
            if (a >= 16 && a <= 96 && finalVal <= 200 && finalVal !== k) {
              candidates.push({ a, b, c });
            }
          }
        }
      }
      const { a, b, c } = pickOne(candidates, rng);
      const expr: TwoStepExpression = { a, op1: '/', b, op2: '*', c, parens: 'none' };
      const evalRes = evaluateTwoStep(expr);
      const signature = `u8-s1-divmult-${a}-${b}-${c}`;
      return {
        id: signature,
        signature,
        skinId: skin2.id,
        subType: 'div_mult' as const,
        story: skin2.s1DivMult(a, b, c),
        unitWord: skin2.s1DivMultUnit,
        expr,
        firstSide: evalRes.firstSide,
        intermediate: evalRes.intermediate,
        finalResult: evalRes.finalResult,
        wrongOrderResult: tryEvaluateWrongOrder(expr),
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage1:divmult',
    rng
  );
  used.add(q2.signature);

  // Q3：帶括號改變順序 A － (B ＋ C) 或 A ÷ (B × C)
  const q3 = pickDistinct(
    () => {
      const useDiv = rng() < 0.5;
      if (!useDiv) {
        const b = randInt(12, 28, rng);
        const c = randInt(10, 26, rng);
        const a = randInt(b + c + 8, Math.min(98, b + c + 35), rng);
        const expr: TwoStepExpression = { a, op1: '-', b, op2: '+', c, parens: 'right' };
        const evalRes = evaluateTwoStep(expr);
        const signature = `u8-s1-p-sub-${a}-${b}-${c}`;
        return {
          id: signature,
          signature,
          skinId: skin3.id,
          subType: 'parens_override' as const,
          story: skin3.s1PSub(a, b, c),
          unitWord: skin3.s1PSubUnit,
          expr,
          firstSide: evalRes.firstSide,
          intermediate: evalRes.intermediate,
          finalResult: evalRes.finalResult,
          wrongOrderResult: tryEvaluateWrongOrder(expr),
        };
      }

      const candidates: { a: number; b: number; c: number }[] = [];
      for (let b = 2; b <= 5; b++) {
        for (let c = 2; c <= 5; c++) {
          for (let k = 2; k <= 6; k++) {
            const a = b * c * k;
            if (a >= 24 && a <= 96) {
              candidates.push({ a, b, c });
            }
          }
        }
      }
      const { a, b, c } = pickOne(candidates, rng);
      const expr: TwoStepExpression = { a, op1: '/', b, op2: '*', c, parens: 'right' };
      const evalRes = evaluateTwoStep(expr);
      const signature = `u8-s1-p-div-${a}-${b}-${c}`;
      return {
        id: signature,
        signature,
        skinId: skin3.id,
        subType: 'parens_override' as const,
        story: skin3.s1PDiv(a, b, c),
        unitWord: skin3.s1PDivUnit,
        expr,
        firstSide: evalRes.firstSide,
        intermediate: evalRes.intermediate,
        finalResult: evalRes.finalResult,
        wrongOrderResult: tryEvaluateWrongOrder(expr),
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage1:parens',
    rng
  );

  return [q1, q2, q3];
}

/* ============================================================================
 * 關卡 2：球場販賣部收銀機（8-3、8-4 先乘除後加減，乘除刻意置於右側，每輪 3 題）
 * ========================================================================== */

export type Unit08Stage2SubType = 'add_mult' | 'sub_mult' | 'addsub_div';

export interface Unit08Stage2Question {
  id: string;
  signature: string;
  skinId: U8StorySkinId;
  subType: Unit08Stage2SubType;
  story: string;
  singleItemLabel: string;
  multiItemLabel: string;
  protestQuote: string;
  expr: TwoStepExpression;
  firstSide: StepSide;
  intermediate: number;
  finalResult: number;
  wrongOrderResult: { wrongIntermediate: number; wrongFinal: number } | null;
}

export function generateUnit08Stage2Round(
  rng: Unit08RngFn = Math.random,
  prevSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U8StorySkinId
): [Unit08Stage2Question, Unit08Stage2Question, Unit08Stage2Question] {
  const used = new Set(prevSignatures);
  const [skin1, skin2, skin3] = buildStorySkinSchedule(
    U8_STORY_SKINS,
    3,
    rng,
    excludeFirstSkinId
  );

  // Q1：加乘混合 A ＋ B × C（乘法放右側）
  const q1 = pickDistinct(
    () => {
      const a = randInt(6, 20, rng) * 5; // 30..100
      const b = randInt(4, 14, rng) * 5; // 20..70
      const c = randInt(2, 6, rng);
      const [singleItem] = drawFreshItems({
        deckKey: `math-4a-unit08:stage2:single-item:${skin1.id}`,
        pool: skin1.s2SingleItems,
        getId: (x) => x,
        count: 1,
        rng,
      });
      const [multiDrink] = drawFreshItems({
        deckKey: `math-4a-unit08:stage2:multi-drink:${skin1.id}`,
        pool: skin1.s2MultiDrinks,
        getId: (x) => x,
        count: 1,
        rng,
      });
      const expr: TwoStepExpression = { a, op1: '+', b, op2: '*', c, parens: 'none' };
      const evalRes = evaluateTwoStep(expr);
      const signature = `u8-s2-addmult-${a}-${b}-${c}`;
      return {
        id: signature,
        signature,
        skinId: skin1.id,
        subType: 'add_mult' as const,
        story: `${skin1.worldLabel}：買 1 份 ${a} 元${singleItem}和 ${c} 份 ${b} 元${multiDrink}，共幾元？`,
        singleItemLabel: `1 份${singleItem}（${a} 元）`,
        multiItemLabel: `${c} 份${multiDrink}（每份 ${b} 元）`,
        protestQuote: `${skin1.hintLead}只買 1 份${singleItem}，不能連${singleItem}也一起乘 ${c} 份！`,
        expr,
        firstSide: evalRes.firstSide,
        intermediate: evalRes.intermediate,
        finalResult: evalRes.finalResult,
        wrongOrderResult: tryEvaluateWrongOrder(expr),
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage2:addmult',
    rng
  );
  used.add(q1.signature);

  // Q2：減乘混合 A － B × C（乘法放右側，確保 A > B × C）
  const q2 = pickDistinct(
    () => {
      const b = randInt(4, 12, rng) * 5; // 20..60
      const c = randInt(2, 5, rng);
      const minWallet = Math.ceil((b * c + 25) / 50) * 50;
      const maxWallet = Math.min(500, minWallet + 150);
      const steps = Math.max(0, Math.floor((maxWallet - minWallet) / 50));
      const a = minWallet + randInt(0, steps, rng) * 50;
      const [item] = drawFreshItems({
        deckKey: `math-4a-unit08:stage2:multi-item:${skin2.id}`,
        pool: skin2.s2MultiItems,
        getId: (x) => x,
        count: 1,
        rng,
      });
      const expr: TwoStepExpression = { a, op1: '-', b, op2: '*', c, parens: 'none' };
      const evalRes = evaluateTwoStep(expr);
      const signature = `u8-s2-submult-${a}-${b}-${c}`;
      return {
        id: signature,
        signature,
        skinId: skin2.id,
        subType: 'sub_mult' as const,
        story: `${skin2.worldLabel}帶 ${a} 元，買 ${c} 份 ${b} 元${item}，付錢後還剩幾元？`,
        singleItemLabel: `原本帶了 ${a} 元`,
        multiItemLabel: `${c} 份${item}（每份 ${b} 元）`,
        protestQuote: `${skin2.hintLead}若先算 ${a} － ${b} 再乘 ${c}，剩下的錢反而比原本還多，應先乘後減！`,
        expr,
        firstSide: evalRes.firstSide,
        intermediate: evalRes.intermediate,
        finalResult: evalRes.finalResult,
        wrongOrderResult: tryEvaluateWrongOrder(expr),
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage2:submult',
    rng
  );
  used.add(q2.signature);

  // Q3：加減與除混合 A ＋ B ÷ C 或 A － B ÷ C（除法放右側，保證完全整除）
  const q3 = pickDistinct(
    () => {
      const useSub = rng() < 0.5;
      const c = randInt(2, 6, rng);
      const unitPrice = randInt(3, 12, rng) * 5; // 15..60
      const b = unitPrice * c; // 整盒價錢，保證 b % c === 0
      const a = useSub
        ? randInt(Math.ceil((unitPrice + 25) / 10), Math.min(20, Math.ceil((unitPrice + 100) / 10)), rng) * 10
        : randInt(5, 18, rng) * 5;

      const expr: TwoStepExpression = {
        a,
        op1: useSub ? '-' : '+',
        b,
        op2: '/',
        c,
        parens: 'none',
      };
      const evalRes = evaluateTwoStep(expr);
      const signature = `u8-s2-div-${useSub ? 'sub' : 'add'}-${a}-${b}-${c}`;
      const story = useSub
        ? `${skin3.worldLabel}帶 ${a} 元單買 1 ${skin3.s2DivPackUnit}${skin3.s2DivUnitItem}（${c} ${skin3.s2DivPackUnit}共 ${b} 元），還剩幾元？`
        : `${skin3.worldLabel}：買 ${a} 元${skin3.s2DivSingleLabel}與 1 ${skin3.s2DivPackUnit}${skin3.s2DivUnitItem}（${c} ${skin3.s2DivPackUnit} ${b} 元），共幾元？`;
      const protestQuote = useSub
        ? `${skin3.hintLead}只買 1 ${skin3.s2DivPackUnit}${skin3.s2DivUnitItem}，應先算 ${b} ÷ ${c} 單價再減！`
        : `${skin3.hintLead}${skin3.s2DivSingleLabel}沒有平分，不能把它一起拿去除以 ${c}！`;

      return {
        id: signature,
        signature,
        skinId: skin3.id,
        subType: 'addsub_div' as const,
        story,
        singleItemLabel: useSub ? `帶了 ${a} 元` : `1 件${skin3.s2DivSingleLabel}（${a} 元）`,
        multiItemLabel: `1 ${skin3.s2DivPackUnit}${skin3.s2DivUnitItem}（${b} 元 ÷ ${c} ${skin3.s2DivPackUnit}）`,
        protestQuote,
        expr,
        firstSide: evalRes.firstSide,
        intermediate: evalRes.intermediate,
        finalResult: evalRes.finalResult,
        wrongOrderResult: tryEvaluateWrongOrder(expr),
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage2:addsubdiv',
    rng
  );

  return [q1, q2, q3];
}

/* ============================================================================
 * 關卡 3：套餐括號包裝機（括號與兩步驟併式＋防盲目亂加括號，每輪 3 題）
 * ========================================================================== */

export type Unit08Stage3SubType = 'combo_mult' | 'remain_div' | 'no_parens_needed';

export interface Unit08Stage3Question {
  id: string;
  signature: string;
  skinId: U8StorySkinId;
  subType: Unit08Stage3SubType;
  story: string;
  unitWord: string;
  /** 呈現於包裝機上的無括號基底算式 */
  baseExpr: TwoStepExpression;
  /** 符合題意的正確括號放法（'left' 或 'none'） */
  expectedParens: ParenPlacement;
  /** 正確加上（或不加）括號後的完整算式 */
  correctExpr: TwoStepExpression;
  expectedIntermediate: number;
  expectedResult: number;
  /** 若採錯誤括號位置時的包裝異常短語 */
  missingParensEffect: string;
}

export function generateUnit08Stage3Round(
  rng: Unit08RngFn = Math.random,
  prevSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U8StorySkinId
): [Unit08Stage3Question, Unit08Stage3Question, Unit08Stage3Question] {
  const used = new Set(prevSignatures);
  const schedule = buildStorySkinSchedule(U8_STORY_SKINS, 3, rng, excludeFirstSkinId);
  // 先決定三題題型呈現順序，再依最終順序派發不重複皮膚，確保相鄰兩題與跨輪首題絕不撞梗
  const subTypeOrder = shuffle<Unit08Stage3SubType>(
    ['combo_mult', 'remain_div', 'no_parens_needed'],
    rng
  );

  const buildBySubType = (
    subType: Unit08Stage3SubType,
    skin: U8StorySkinSpec
  ): Unit08Stage3Question => {
    if (subType === 'combo_mult') {
      return pickDistinct(
        () => {
          const a = randInt(7, 15, rng) * 5; // 35..75
          const b = randInt(3, 8, rng) * 5; // 15..40
          const c = randInt(2, 6, rng);
          const baseExpr: TwoStepExpression = { a, op1: '+', b, op2: '*', c, parens: 'none' };
          const correctExpr: TwoStepExpression = { ...baseExpr, parens: 'left' };
          const evalRes = evaluateTwoStep(correctExpr);
          const signature = `u8-s3-combo-${a}-${b}-${c}`;
          return {
            id: signature,
            signature,
            skinId: skin.id,
            subType: 'combo_mult' as const,
            story: skin.s3Combo(a, b, c),
            unitWord: '元',
            baseExpr,
            expectedParens: 'left' as const,
            correctExpr,
            expectedIntermediate: evalRes.intermediate,
            expectedResult: evalRes.finalResult,
            missingParensEffect: `${skin.hintLead}漏加括號了！包裝機只把第二項乘了 ${c} 份，第一項漏乘！`,
          };
        },
        (q) => q.signature,
        used,
        'math-4a-unit08:stage3:combo',
        rng
      );
    }

    if (subType === 'remain_div') {
      return pickDistinct(
        () => {
          const c = randInt(2, 6, rng);
          const perGroup = randInt(5, 16, rng);
          const b = randInt(10, 32, rng);
          const a = b + perGroup * c;
          const baseExpr: TwoStepExpression = { a, op1: '-', b, op2: '/', c, parens: 'none' };
          const correctExpr: TwoStepExpression = { ...baseExpr, parens: 'left' };
          const evalRes = evaluateTwoStep(correctExpr);
          const signature = `u8-s3-remain-${a}-${b}-${c}`;
          return {
            id: signature,
            signature,
            skinId: skin.id,
            subType: 'remain_div' as const,
            story: skin.s3Remain(a, b, c),
            unitWord: skin.s3RemainUnit,
            baseExpr,
            expectedParens: 'left' as const,
            correctExpr,
            expectedIntermediate: evalRes.intermediate,
            expectedResult: evalRes.finalResult,
            missingParensEffect: `${skin.hintLead}漏加括號了！沒先扣掉保留份量，反而先拿 ${b} 除以 ${c}！`,
          };
        },
        (q) => q.signature,
        used,
        'math-4a-unit08:stage3:remain',
        rng
      );
    }

    return pickDistinct(
      () => {
        const useSub = rng() < 0.45;
        const b = randInt(4, 12, rng) * 5;
        const c = randInt(2, 5, rng);
        const a = useSub
          ? Math.ceil((b * c + 30) / 50) * 50 + randInt(0, 2, rng) * 50
          : randInt(6, 18, rng) * 5;

        const baseExpr: TwoStepExpression = {
          a,
          op1: useSub ? '-' : '+',
          b,
          op2: '*',
          c,
          parens: 'none',
        };
        const evalRes = evaluateTwoStep(baseExpr);
        const signature = `u8-s3-noparens-${useSub ? 'sub' : 'add'}-${a}-${b}-${c}`;
        const story = useSub ? skin.s3NoParenSub(a, b, c) : skin.s3NoParenAdd(a, b, c);

        return {
          id: signature,
          signature,
          skinId: skin.id,
          subType: 'no_parens_needed' as const,
          story,
          unitWord: '元',
          baseExpr,
          expectedParens: 'none' as const,
          correctExpr: baseExpr,
          expectedIntermediate: evalRes.intermediate,
          expectedResult: evalRes.finalResult,
          missingParensEffect: `${skin.hintLead}這題原本就會先算 ${b} × ${c}，把 ${a} 框進括號反而把金額混在一起乘！`,
        };
      },
      (q) => q.signature,
      used,
      'math-4a-unit08:stage3:noparens',
      rng
    );
  };

  const results: Unit08Stage3Question[] = [];
  for (let idx = 0; idx < 3; idx++) {
    const built = buildBySubType(subTypeOrder[idx], schedule[idx]);
    used.add(built.signature);
    results.push(built);
  }
  return [results[0], results[1], results[2]];
}

/* ============================================================================
 * 關卡 4：逐次減項計分板（8-5 四則混合標準拆解，每輪 4 題）
 * ========================================================================== */

export type Unit08Stage4SubType = 'same_level' | 'mul_div_right' | 'left_parens' | 'right_parens';

export interface Unit08Stage4Question {
  id: string;
  signature: string;
  subType: Unit08Stage4SubType;
  label: string;
  expr: TwoStepExpression;
  firstSide: StepSide;
  intermediate: number;
  finalResult: number;
  line2Prefix: string;
  line2Suffix: string;
}

export function generateUnit08Stage4Round(
  rng: Unit08RngFn = Math.random,
  prevSignatures: Set<string> = new Set()
): [Unit08Stage4Question, Unit08Stage4Question, Unit08Stage4Question, Unit08Stage4Question] {
  const used = new Set(prevSignatures);

  // Q1：無括號同級（先減後加 或 先除後乘）
  const q1 = pickDistinct(
    () => {
      const useDivMult = rng() < 0.5;
      let expr: TwoStepExpression;
      if (!useDivMult) {
        const b = randInt(14, 42, rng);
        const c = randInt(12, 36, rng);
        const a = randInt(b + 12, Math.min(120, b + 55), rng);
        expr = { a, op1: '-', b, op2: '+', c, parens: 'none' };
      } else {
        const b = randInt(2, 8, rng);
        const q = randInt(3, 12, rng);
        const c = randInt(2, 7, rng);
        expr = { a: b * q, op1: '/', b, op2: '*', c, parens: 'none' };
      }
      const ev = evaluateTwoStep(expr);
      const signature = `u8-s4-same-${expr.a}-${expr.op1}-${expr.b}-${expr.op2}-${expr.c}`;
      return {
        id: signature,
        signature,
        subType: 'same_level' as const,
        label: '無括號同級運算',
        expr,
        ...ev,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage4:same',
    rng
  );
  used.add(q1.signature);

  // Q2：無括號乘除在右（先乘除後加減）
  const q2 = pickDistinct(
    () => {
      const mode = randInt(0, 3, rng);
      let expr: TwoStepExpression;
      if (mode === 0) {
        const a = randInt(25, 120, rng);
        const b = randInt(6, 25, rng);
        const c = randInt(2, 6, rng);
        expr = { a, op1: '+', b, op2: '*', c, parens: 'none' };
      } else if (mode === 1) {
        const b = randInt(6, 22, rng);
        const c = randInt(2, 6, rng);
        const a = randInt(b * c + 12, Math.min(240, b * c + 85), rng);
        expr = { a, op1: '-', b, op2: '*', c, parens: 'none' };
      } else if (mode === 2) {
        const c = randInt(2, 7, rng);
        const q = randInt(4, 18, rng);
        const a = randInt(18, 95, rng);
        expr = { a, op1: '+', b: c * q, op2: '/', c, parens: 'none' };
      } else {
        const c = randInt(2, 7, rng);
        const q = randInt(4, 16, rng);
        const a = randInt(q + 15, q + 85, rng);
        expr = { a, op1: '-', b: c * q, op2: '/', c, parens: 'none' };
      }
      const ev = evaluateTwoStep(expr);
      const signature = `u8-s4-mdr-${expr.a}-${expr.op1}-${expr.b}-${expr.op2}-${expr.c}`;
      return {
        id: signature,
        signature,
        subType: 'mul_div_right' as const,
        label: '加減與乘除混合',
        expr,
        ...ev,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage4:mdr',
    rng
  );
  used.add(q2.signature);

  // Q3：左括號優先
  const q3 = pickDistinct(
    () => {
      const useDiv = rng() < 0.5;
      let expr: TwoStepExpression;
      if (!useDiv) {
        const a = randInt(12, 48, rng);
        const b = randInt(8, 36, rng);
        const c = randInt(2, 6, rng);
        expr = { a, op1: '+', b, op2: '*', c, parens: 'left' };
      } else {
        const c = randInt(2, 7, rng);
        const q = randInt(4, 18, rng);
        const b = randInt(10, 40, rng);
        expr = { a: b + c * q, op1: '-', b, op2: '/', c, parens: 'left' };
      }
      const ev = evaluateTwoStep(expr);
      const signature = `u8-s4-lp-${expr.a}-${expr.op1}-${expr.b}-${expr.op2}-${expr.c}`;
      return {
        id: signature,
        signature,
        subType: 'left_parens' as const,
        label: '左括號優先拆解',
        expr,
        ...ev,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage4:lp',
    rng
  );
  used.add(q3.signature);

  // Q4：右括號優先
  const q4 = pickDistinct(
    () => {
      const mode = randInt(0, 2, rng);
      let expr: TwoStepExpression;
      if (mode === 0) {
        const b = randInt(12, 36, rng);
        const c = randInt(10, 32, rng);
        const a = randInt(b + c + 12, Math.min(180, b + c + 65), rng);
        expr = { a, op1: '-', b, op2: '+', c, parens: 'right' };
      } else if (mode === 1) {
        const b = randInt(2, 5, rng);
        const c = randInt(2, 5, rng);
        const k = randInt(2, 7, rng);
        expr = { a: b * c * k, op1: '/', b, op2: '*', c, parens: 'right' };
      } else {
        const c = randInt(8, 28, rng);
        const b = randInt(c + 4, c + 24, rng);
        const a = randInt(2, 7, rng);
        expr = { a, op1: '*', b, op2: '-', c, parens: 'right' };
      }
      const ev = evaluateTwoStep(expr);
      const signature = `u8-s4-rp-${expr.a}-${expr.op1}-${expr.b}-${expr.op2}-${expr.c}`;
      return {
        id: signature,
        signature,
        subType: 'right_parens' as const,
        label: '右括號優先拆解',
        expr,
        ...ev,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage4:rp',
    rng
  );

  return [q1, q2, q3, q4];
}

/* ============================================================================
 * 關卡 5：總教練邏輯挑戰室（每輪動態生成 3 種進階邏輯題型）
 * - 題型 1：菜鳥紀錄員抓錯偵探（4 種經典錯法動態代數）
 * - 題型 2：算式遮字倒推解密（□ 神秘數字，保證唯一正整數解）
 * - 題型 3：球隊預算採買總監（多條件非唯一解，保證 >= 4 組合法解）
 * ========================================================================== */

export type Unit08DebugBugType =
  | 'same_level_right_first'
  | 'add_before_mult'
  | 'missing_parens'
  | 'div_mult_right_first';

export interface Unit08DebugStep {
  stepNumber: 1 | 2 | 3;
  title: string;
  body: string;
}

export interface Unit08DebugReason {
  id: string;
  isCorrect: boolean;
  text: string;
}

export interface Unit08Stage5DebugQuestion {
  kind: 'debug_detective';
  id: string;
  signature: string;
  skinId: U8StorySkinId;
  storyContext: string;
  bugType: Unit08DebugBugType;
  problemTitle: string;
  steps: [Unit08DebugStep, Unit08DebugStep, Unit08DebugStep];
  /** 0-indexed 唯一最先出錯步驟（1 或 2） */
  buggyStepIndex: 1 | 2;
  reasons: Unit08DebugReason[];
  correctAnswer: number;
  correctExprText: string;
}

export type Unit08BlankPattern =
  | 'left_add_mult'
  | 'left_sub_div'
  | 'right_add_mult'
  | 'right_sub_mult';

export interface Unit08Stage5BlankQuestion {
  kind: 'reverse_blank';
  id: string;
  signature: string;
  skinId: U8StorySkinId;
  storyContext: string;
  pattern: Unit08BlankPattern;
  /** 呈現給孩子的遮字算式，含「□」與標準中文運算符號 */
  equationText: string;
  story: string;
  answer: number;
  /** 用於答錯診斷的常見方向錯誤數字 */
  commonWrongHintNumber: number;
  step1HintText: string;
}

export interface BudgetEquipmentItem {
  id: string;
  name: string;
  price: number;
  iconKey: 'ball' | 'glove' | 'bottle' | 'cap' | 'grip' | 'wristband';
}

export interface Unit08Stage5BudgetQuestion {
  kind: 'budget_strategy';
  id: string;
  signature: string;
  skinId: U8StorySkinId;
  storyContext: string;
  budget: number;
  maxChange: number;
  minDistinctItems: number;
  items: [BudgetEquipmentItem, BudgetEquipmentItem, BudgetEquipmentItem];
  /** 演算法預先枚舉之所有合法解（保證 >= 4 組不同組合） */
  feasibleSolutions: [number, number, number][];
}

export type Unit08Stage5Question =
  | Unit08Stage5DebugQuestion
  | Unit08Stage5BlankQuestion
  | Unit08Stage5BudgetQuestion;

export interface Unit08BudgetEvaluation {
  passed: boolean;
  reasonKey: 'passed' | 'empty_cart' | 'over_budget' | 'too_few_types' | 'too_much_change';
  totalCost: number;
  change: number;
  distinctTypes: number;
}

/** 檢驗球隊預算採買總監的裝備數量是否同時滿足預算上限、找零上限與裝備多樣性條件 */
export function evaluateUnit08BudgetStrategy(
  question: Unit08Stage5BudgetQuestion,
  quantities: readonly [number, number, number]
): Unit08BudgetEvaluation {
  const totalCost =
    question.items[0].price * quantities[0] +
    question.items[1].price * quantities[1] +
    question.items[2].price * quantities[2];
  const change = question.budget - totalCost;
  const distinctTypes = quantities.filter((q) => q > 0).length;

  if (totalCost === 0) {
    return { passed: false, reasonKey: 'empty_cart', totalCost, change, distinctTypes };
  }
  if (totalCost > question.budget) {
    return { passed: false, reasonKey: 'over_budget', totalCost, change, distinctTypes };
  }
  if (distinctTypes < question.minDistinctItems) {
    return { passed: false, reasonKey: 'too_few_types', totalCost, change, distinctTypes };
  }
  if (change > question.maxChange) {
    return { passed: false, reasonKey: 'too_much_change', totalCost, change, distinctTypes };
  }

  return { passed: true, reasonKey: 'passed', totalCost, change, distinctTypes };
}

function generateUnit08DebugQuestion(
  rng: Unit08RngFn,
  used: Set<string>,
  skin: U8StorySkinSpec
): Unit08Stage5DebugQuestion {
  const bugTypes: readonly Unit08DebugBugType[] = [
    'same_level_right_first',
    'add_before_mult',
    'missing_parens',
    'div_mult_right_first',
  ];

  return pickDistinct(
    () => {
      const [bugType] = drawFreshItems({
        deckKey: 'math-4a-unit08:stage5:debug-type',
        pool: bugTypes,
        getId: (t) => t,
        count: 1,
        rng,
      });

      if (bugType === 'same_level_right_first') {
        const b = randInt(15, 35, rng);
        const c = randInt(10, 25, rng);
        const a = randInt(b + c + 10, Math.min(98, b + c + 35), rng);
        const expr: TwoStepExpression = { a, op1: '-', b, op2: '+', c, parens: 'none' };
        const exprStr = formatTwoStepExpression(expr);
        const correct = evaluateTwoStep(expr).finalResult;
        const wrongRight = b + c;
        const wrongAns = a - wrongRight;
        const signature = `u8-s5-dbg-slr-${a}-${b}-${c}`;

        return {
          kind: 'debug_detective' as const,
          id: signature,
          signature,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}紀錄員檢算：${exprStr}`,
          bugType,
          problemTitle: `${skin.worldLabel}：計算 ${exprStr}`,
          steps: [
            {
              stepNumber: 1,
              title: '檢查算式有沒有括號',
              body: `觀察算式「${a} － ${b} ＋ ${c}」，裡面只有減法和加法，而且沒有括號。`,
            },
            {
              stepNumber: 2,
              title: '挑選先算的區塊',
              body: `覺得右邊比較好算，先算右邊的加法：${b} ＋ ${c} ＝ ${wrongRight}。`,
            },
            {
              stepNumber: 3,
              title: '算出最後結果',
              body: `用 ${a} 減掉剛剛算出的 ${wrongRight}，得出答案 ${wrongAns}。`,
            },
          ],
          buggyStepIndex: 1 as const,
          reasons: shuffle<Unit08DebugReason>(
            [
              {
                id: 'reason-correct',
                isCorrect: true,
                text: `只有加減而且沒有括號時，必須「由左而右」先算 ${a} － ${b}，不能偷跑先算右邊的加法！`,
              },
              {
                id: 'reason-d1',
                isCorrect: false,
                text: '加法永遠比減法大，所以不管有沒有括號都應該先算加法才對。',
              },
              {
                id: 'reason-d2',
                isCorrect: false,
                text: `最後一步應該把 ${a} 和 ${wrongRight} 相加，而不是相減。`,
              },
            ],
            rng
          ),
          correctAnswer: correct,
          correctExprText: `${exprStr} ＝ ${correct}`,
        };
      }

      if (bugType === 'add_before_mult') {
        const a = randInt(5, 16, rng) * 5;
        const b = randInt(3, 12, rng) * 5;
        const c = randInt(2, 5, rng);
        const expr: TwoStepExpression = { a, op1: '+', b, op2: '*', c, parens: 'none' };
        const exprStr = formatTwoStepExpression(expr);
        const correct = evaluateTwoStep(expr).finalResult;
        const wrongSum = a + b;
        const wrongAns = wrongSum * c;
        const signature = `u8-s5-dbg-abm-${a}-${b}-${c}`;

        return {
          kind: 'debug_detective' as const,
          id: signature,
          signature,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}紀錄員檢算：${exprStr}`,
          bugType,
          problemTitle: `${skin.worldLabel}：計算 ${exprStr}`,
          steps: [
            {
              stepNumber: 1,
              title: '讀取完整混合算式',
              body: `算式「${a} ＋ ${b} × ${c}」同時出現加法和乘法，而且沒有括號。`,
            },
            {
              stepNumber: 2,
              title: '從左邊直接先算加法',
              body: `直接從左邊先算 ${a} ＋ ${b} ＝ ${wrongSum}，再準備乘以 ${c}。`,
            },
            {
              stepNumber: 3,
              title: '乘上份數得出結果',
              body: `拿剛剛的 ${wrongSum} × ${c}，寫下最終答案 ${wrongAns}。`,
            },
          ],
          buggyStepIndex: 1 as const,
          reasons: shuffle<Unit08DebugReason>(
            [
              {
                id: 'reason-correct',
                isCorrect: true,
                text: `沒有括號時必須「先乘除、後加減」，應該先算 ${b} × ${c}，不能直接從左邊先加！`,
              },
              {
                id: 'reason-d1',
                isCorrect: false,
                text: '所有四則混合算式一律只能由左而右計算，所以步驟 2 沒有錯。',
              },
              {
                id: 'reason-d2',
                isCorrect: false,
                text: `步驟 3 的乘法寫錯方向，應該用 ${c} 去除以 ${wrongSum} 才對。`,
              },
            ],
            rng
          ),
          correctAnswer: correct,
          correctExprText: `${exprStr} ＝ ${correct}`,
        };
      }

      if (bugType === 'missing_parens') {
        const a = randInt(7, 14, rng) * 5;
        const b = randInt(3, 8, rng) * 5;
        const c = randInt(3, 6, rng);
        const correctExpr: TwoStepExpression = { a, op1: '+', b, op2: '*', c, parens: 'left' };
        const correct = evaluateTwoStep(correctExpr).finalResult;
        const wrongAns = a + b * c;
        const signature = `u8-s5-dbg-mp-${a}-${b}-${c}`;
        const title = skin.s5DebugMissingParenTitle(a, b, c);

        return {
          kind: 'debug_detective' as const,
          id: signature,
          signature,
          skinId: skin.id,
          storyContext: title,
          bugType,
          problemTitle: title,
          steps: [
            {
              stepNumber: 1,
              title: '整理每組組合內容',
              body: `每組都要 ${a} 元${skin.s5DebugItemA}和 ${b} 元${skin.s5DebugItemB}，需要先合起來算 1 組價錢。`,
            },
            {
              stepNumber: 2,
              title: '確認總共要買幾組',
              body: `${skin.worldLabel}共有 ${c} 個${skin.s5DebugGroupName}要買同套組合，要把 1 組價錢乘以 ${c}。`,
            },
            {
              stepNumber: 3,
              title: '寫出兩步驟併式並結帳',
              body: `把算式寫成「${a} ＋ ${b} × ${c}」，沒加括號直接算出 ${wrongAns} 元。`,
            },
          ],
          buggyStepIndex: 2 as const,
          reasons: shuffle<Unit08DebugReason>(
            [
              {
                id: 'reason-correct',
                isCorrect: true,
                text: `要先算 1 組（${a} ＋ ${b}）再乘以 ${c}，併式必須加上括號寫成 (${a} ＋ ${b}) × ${c}！`,
              },
              {
                id: 'reason-d1',
                isCorrect: false,
                text: `括號應該加在乘法外面寫成 ${a} ＋ (${b} × ${c})，這樣${skin.s5DebugItemA}才不會少算。`,
              },
              {
                id: 'reason-d2',
                isCorrect: false,
                text: `這題不能用乘法，必須把 ${a}、${b}、${c} 三個數字全部加起來。`,
              },
            ],
            rng
          ),
          correctAnswer: correct,
          correctExprText: `${formatTwoStepExpression(correctExpr)} ＝ ${correct}`,
        };
      }

      // div_mult_right_first：同級除乘誤先算右邊乘法
      const candidates: { a: number; b: number; c: number }[] = [];
      for (let b = 2; b <= 6; b++) {
        for (let c = 2; c <= 5; c++) {
          for (let k = 1; k <= 4; k++) {
            const a = b * c * k;
            const correct = (a / b) * c;
            if (a >= 24 && a <= 96 && correct !== k) {
              candidates.push({ a, b, c });
            }
          }
        }
      }
      const { a, b, c } = pickOne(candidates, rng);
      const expr: TwoStepExpression = { a, op1: '/', b, op2: '*', c, parens: 'none' };
      const exprStr = formatTwoStepExpression(expr);
      const correct = evaluateTwoStep(expr).finalResult;
      const wrongProd = b * c;
      const wrongAns = a / wrongProd;
      const signature = `u8-s5-dbg-dmr-${a}-${b}-${c}`;

      return {
        kind: 'debug_detective' as const,
        id: signature,
        signature,
        skinId: skin.id,
        storyContext: `${skin.worldLabel}紀錄員檢算：${exprStr}`,
        bugType: 'div_mult_right_first' as const,
        problemTitle: `${skin.worldLabel}：計算 ${exprStr}`,
        steps: [
          {
            stepNumber: 1,
            title: '檢查運算符號與括號',
            body: `算式「${a} ÷ ${b} × ${c}」只有除法和乘法，沒有括號。`,
          },
          {
            stepNumber: 2,
            title: '確認參與計算的三個數字',
            body: `共有 ${a}、${b}、${c} 三個數字，準備分兩步驟算出最後答案。`,
          },
          {
            stepNumber: 3,
            title: '先算乘法再算除法',
            body: `覺得乘法比除法優先，先算 ${b} × ${c} ＝ ${wrongProd}，再算 ${a} ÷ ${wrongProd} ＝ ${wrongAns}。`,
          },
        ],
        buggyStepIndex: 2 as const,
        reasons: shuffle<Unit08DebugReason>(
          [
            {
              id: 'reason-correct',
              isCorrect: true,
              text: `乘法和除法屬於同一層級！沒有括號時要「由左而右」先算 ${a} ÷ ${b}，不是乘法優先！`,
            },
            {
              id: 'reason-d1',
              isCorrect: false,
              text: '乘法一定永遠比除法先算，所以步驟 3 的順序沒問題，只是除錯了。',
            },
            {
              id: 'reason-d2',
              isCorrect: false,
              text: `看到除法和乘法在一起時，必須把 ${a} 同時乘以 ${b} 和 ${c} 才對。`,
            },
          ],
          rng
        ),
        correctAnswer: correct,
        correctExprText: `${exprStr} ＝ ${correct}`,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage5:debug',
    rng
  );
}

function generateUnit08BlankQuestion(
  rng: Unit08RngFn,
  used: Set<string>,
  skin: U8StorySkinSpec
): Unit08Stage5BlankQuestion {
  const patterns: readonly Unit08BlankPattern[] = [
    'left_add_mult',
    'left_sub_div',
    'right_add_mult',
    'right_sub_mult',
  ];

  return pickDistinct(
    () => {
      const [pattern] = drawFreshItems({
        deckKey: 'math-4a-unit08:stage5:blank-pattern',
        pool: patterns,
        getId: (p) => p,
        count: 1,
        rng,
      });

      if (pattern === 'left_add_mult') {
        const answer = randInt(8, 45, rng);
        const b = randInt(6, 30, rng);
        const c = randInt(2, 6, rng);
        const r = (answer + b) * c;
        const signature = `u8-s5-blk-lam-${answer}-${b}-${c}`;
        const story = `${skin.worldLabel}算式遮住一格！先算括號再乘 ${c} 得 ${r}，請倒推 □ 是多少？`;
        return {
          kind: 'reverse_blank' as const,
          id: signature,
          signature,
          skinId: skin.id,
          storyContext: story,
          pattern,
          equationText: `(□ ＋ ${b}) × ${c} ＝ ${r}`,
          story,
          answer,
          commonWrongHintNumber: r / c + b,
          step1HintText: `${skin.hintLead}先把括號 (□ ＋ ${b}) 當一整包，用 ${r} ÷ ${c} 算出括號裡是多少！`,
        };
      }

      if (pattern === 'left_sub_div') {
        const r = randInt(5, 22, rng);
        const c = randInt(2, 6, rng);
        const b = randInt(10, 35, rng);
        const answer = r * c + b;
        const signature = `u8-s5-blk-lsd-${answer}-${b}-${c}`;
        const story = `${skin.worldLabel}原有 □ ${skin.s5BlankUnit}，扣 ${b} ${skin.s5BlankUnit}平分 ${c} ${skin.s5BlankPackName}得 ${r} ${skin.s5BlankUnit}，求 □？`;
        return {
          kind: 'reverse_blank' as const,
          id: signature,
          signature,
          skinId: skin.id,
          storyContext: story,
          pattern,
          equationText: `(□ － ${b}) ÷ ${c} ＝ ${r}`,
          story,
          answer,
          commonWrongHintNumber: Math.max(0, r * c - b),
          step1HintText: `${skin.hintLead}先把 (□ － ${b}) 當一整包，先倒推 ${r} × ${c} 再加回 ${b}！`,
        };
      }

      if (pattern === 'right_add_mult') {
        const answer = randInt(4, 28, rng);
        const c = randInt(2, 7, rng);
        const a = randInt(15, 85, rng);
        const r = a + answer * c;
        const signature = `u8-s5-blk-ram-${a}-${answer}-${c}`;
        const story = `${skin.worldLabel}無括號先乘後加！${a} 加「□ × ${c}」得 ${r}，請問 □ 是多少？`;
        return {
          kind: 'reverse_blank' as const,
          id: signature,
          signature,
          skinId: skin.id,
          storyContext: story,
          pattern,
          equationText: `${a} ＋ □ × ${c} ＝ ${r}`,
          story,
          answer,
          commonWrongHintNumber: r - a,
          step1HintText: `${skin.hintLead}先把「□ × ${c}」當一塊，先用 ${r} － ${a} 算出那一塊，再除以 ${c}！`,
        };
      }

      // right_sub_mult: A － □ × C ＝ R
      const answer = randInt(4, 24, rng);
      const c = randInt(2, 6, rng);
      const r = randInt(15, 90, rng);
      const a = r + answer * c;
      const signature = `u8-s5-blk-rsm-${a}-${answer}-${c}`;
      const story = `${skin.worldLabel}有 ${a} 元，扣掉 ${c} 件 □ 元裝備剩 ${r} 元，每件 □ 幾元？`;
      return {
        kind: 'reverse_blank' as const,
        id: signature,
        signature,
        skinId: skin.id,
        storyContext: story,
        pattern: 'right_sub_mult' as const,
        equationText: `${a} － □ × ${c} ＝ ${r}`,
        story,
        answer,
        commonWrongHintNumber: a - r,
        step1HintText: `${skin.hintLead}先算花掉多少元（${a} － ${r}），那是「□ × ${c}」，再除以 ${c} 就知道 □！`,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage5:blank',
    rng
  );
}

interface PrecomputedBudgetSetup {
  budget: number;
  maxChange: number;
  prices: [number, number, number];
  feasible: [number, number, number][];
}

let cachedBudgetSetups: PrecomputedBudgetSetup[] | null = null;

function getValidBudgetSetups(): PrecomputedBudgetSetup[] {
  if (cachedBudgetSetups) return cachedBudgetSetups;
  const budgets = [280, 300, 320, 350, 360, 400, 420, 450] as const;
  const maxChanges = [30, 40, 50] as const;
  const priceTriples: readonly [number, number, number][] = [
    [120, 75, 45],
    [130, 85, 40],
    [140, 90, 50],
    [110, 70, 35],
    [125, 80, 45],
    [150, 95, 55],
    [115, 65, 40],
    [135, 80, 50],
  ];

  const validSetups: PrecomputedBudgetSetup[] = [];
  for (const budget of budgets) {
    for (const maxChange of maxChanges) {
      for (const prices of priceTriples) {
        const feasible: [number, number, number][] = [];
        for (let q0 = 0; q0 <= 5; q0++) {
          for (let q1 = 0; q1 <= 5; q1++) {
            for (let q2 = 0; q2 <= 6; q2++) {
              const cost = q0 * prices[0] + q1 * prices[1] + q2 * prices[2];
              if (cost > budget) continue;
              const change = budget - cost;
              if (change > maxChange) continue;
              const distinct = (q0 > 0 ? 1 : 0) + (q1 > 0 ? 1 : 0) + (q2 > 0 ? 1 : 0);
              if (distinct >= 2) {
                feasible.push([q0, q1, q2]);
              }
            }
          }
        }
        // 嚴格確保每題至少有 4 組以上不同可行組合，讓孩子能自由規劃採買策略
        if (feasible.length >= 4) {
          validSetups.push({ budget, maxChange, prices, feasible });
        }
      }
    }
  }
  cachedBudgetSetups = validSetups;
  return validSetups;
}

function generateUnit08BudgetQuestion(
  rng: Unit08RngFn,
  used: Set<string>,
  skin: U8StorySkinSpec
): Unit08Stage5BudgetQuestion {
  const validSetups = getValidBudgetSetups();

  return pickDistinct(
    () => {
      const setup = pickOne(validSetups, rng);
      const pickedMeta = drawFreshItems({
        deckKey: `math-4a-unit08:stage5:budget-items:${skin.id}`,
        pool: skin.s5BudgetPool,
        getId: (item) => item.name,
        count: 3,
        rng,
      });
      const items: [BudgetEquipmentItem, BudgetEquipmentItem, BudgetEquipmentItem] = [
        { id: 'eq-0', name: pickedMeta[0].name, iconKey: pickedMeta[0].iconKey, price: setup.prices[0] },
        { id: 'eq-1', name: pickedMeta[1].name, iconKey: pickedMeta[1].iconKey, price: setup.prices[1] },
        { id: 'eq-2', name: pickedMeta[2].name, iconKey: pickedMeta[2].iconKey, price: setup.prices[2] },
      ];
      const signature = `u8-s5-budget-${setup.budget}-${setup.maxChange}-${setup.prices.join('-')}`;

      return {
        kind: 'budget_strategy' as const,
        id: signature,
        signature,
        skinId: skin.id,
        storyContext: `${skin.worldLabel}採買任務：預算 ${setup.budget} 元內至少選 2 種裝備。`,
        budget: setup.budget,
        maxChange: setup.maxChange,
        minDistinctItems: 2,
        items,
        feasibleSolutions: setup.feasible,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage5:budget',
    rng
  );
}

function generateUnit08Stage5RoundWithSkins(
  rng: Unit08RngFn,
  prevSignatures: Set<string>,
  skins: [U8StorySkinSpec, U8StorySkinSpec, U8StorySkinSpec]
): [Unit08Stage5DebugQuestion, Unit08Stage5BlankQuestion, Unit08Stage5BudgetQuestion] {
  const used = new Set(prevSignatures);

  const q1 = generateUnit08DebugQuestion(rng, used, skins[0]);
  used.add(q1.signature);

  const q2 = generateUnit08BlankQuestion(rng, used, skins[1]);
  used.add(q2.signature);

  const q3 = generateUnit08BudgetQuestion(rng, used, skins[2]);
  return [q1, q2, q3];
}

/**
 * 第 8 單元關卡 5【總教練邏輯挑戰室】：每輪動態生成 3 種進階邏輯題型
 * 1. 菜鳥紀錄員抓錯偵探（除錯思維）
 * 2. 算式遮字倒推解密（反推因果）
 * 3. 球隊預算採買總監（多條件決策，非唯一解）
 */
export function generateUnit08Stage5Round(
  rng: Unit08RngFn = Math.random,
  prevSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U8StorySkinId
): [Unit08Stage5DebugQuestion, Unit08Stage5BlankQuestion, Unit08Stage5BudgetQuestion] {
  const [skin1, skin2, skin3] = buildStorySkinSchedule(
    U8_STORY_SKINS,
    3,
    rng,
    excludeFirstSkinId
  );
  return generateUnit08Stage5RoundWithSkins(rng, prevSignatures, [skin1, skin2, skin3]);
}

export type Unit08Stage5DynamicQuestion =
  | Unit08QuestionAskerQuestion
  | Unit08ContradictionCourtQuestion
  | Unit08Stage5Question;

export type Unit08Stage5DynamicRound = [
  Unit08QuestionAskerQuestion | Unit08ContradictionCourtQuestion,
  Unit08Stage5DebugQuestion | Unit08Stage5BlankQuestion,
  Unit08Stage5BudgetQuestion,
];

/**
 * 第 8 單元關卡 5 升級版「動態 5 選 3 題型輪替池」：
 * 1. 新思維機制（3 問猜真相 ↔ 矛盾法庭，相鄰輪次優先切換）
 * 2. 既有邏輯題（紀錄員抓錯偵探 或 算式遮字倒推 隨機抽）
 * 3. 既有開放式球隊預算採買總監壓軸
 */
export function generateUnit08Stage5DynamicRound(
  rng: Unit08RngFn = Math.random,
  options: Stage5PoolOptions & { excludeFirstSkinId?: U8StorySkinId } = {}
): Unit08Stage5DynamicRound {
  const prev = new Set(options.prevSignatures ?? []);
  const [skin1, skin2, skin3] = buildStorySkinSchedule(
    U8_STORY_SKINS,
    3,
    rng,
    options.excludeFirstSkinId
  );
  return composeStage5DynamicRound(
    rng,
    {
      buildQuestionAsker: () => generateUnit08QuestionAsker(rng, prev, { skinId: skin1.id }),
      buildContradictionCourt: () =>
        generateUnit08ContradictionCourt(rng, prev, { skinId: skin1.id }),
      buildClassicRound: () =>
        generateUnit08Stage5RoundWithSkins(rng, prev, [
          U8_SKIN_MAP[skin2.id],
          U8_SKIN_MAP[skin2.id],
          U8_SKIN_MAP[skin3.id],
        ]),
    },
    options
  );
}
