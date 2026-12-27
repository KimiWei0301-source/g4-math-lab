import {
  composeStage5DynamicRound,
  type ContradictionCourtQuestion,
  type Stage5PoolOptions,
} from '../../../components/thinking';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';
import {
  generateUnit08ContradictionCourt,
  generateUnit08QuestionAsker,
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

const U8_S1_SUBADD_STORIES: readonly { id: string; unitWord: string; build: (a: number, b: number, c: number) => string }[] = [
  { id: 'baseball', unitWord: '顆', build: (a, b, c) => `球袋原本有 ${a} 顆練習球，打擊訓練拿出 ${b} 顆後，裝備車又補進 ${c} 顆。現在球袋裡共有幾顆球？` },
  { id: 'f1', unitWord: '顆', build: (a, b, c) => `F1 維修站原有 ${a} 顆備用螺帽，換胎用掉 ${b} 顆後，補給箱又送進 ${c} 顆，現在共有幾顆？` },
  { id: 'starfox', unitWord: '張', build: (a, b, c) => `星狐訓練營原有 ${a} 張任務卡，發出 ${b} 張後，教官又印了 ${c} 張補進來，現在共有幾張？` },
  { id: 'baking', unitWord: '個', build: (a, b, c) => `烘焙坊架上有 ${a} 個可頌，早上賣出 ${b} 個後，烤箱又出爐 ${c} 個，現在架上有幾個？` },
  { id: 'market', unitWord: '元', build: (a, b, c) => `採買零錢包裡原本有 ${a} 元，買文具花掉 ${b} 元後，爸爸又放進 ${c} 元，現在共有幾元？` },
];

const U8_S1_DIVMULT_STORIES: readonly { id: string; unitWord: string; build: (a: number, b: number, c: number) => string }[] = [
  { id: 'baseball', unitWord: '顆', build: (a, b, c) => `球隊把 ${a} 顆棒球平分裝成 ${b} 個球袋，同樣裝法的球袋一共準備了 ${c} 袋，總共有幾顆球？` },
  { id: 'f1', unitWord: '條', build: (a, b, c) => `車隊把 ${a} 條賽車輪胎平分到 ${b} 個車庫，同樣規格的 ${c} 個車庫總共有幾條輪胎？` },
  { id: 'starfox', unitWord: '份', build: (a, b, c) => `星狐營地把 ${a} 份點心平分給 ${b} 支小隊，同樣份量的 ${c} 支小隊合計拿到幾份點心？` },
  { id: 'baking', unitWord: '塊', build: (a, b, c) => `烘焙師把 ${a} 塊餅乾平分裝成 ${b} 盒，客人一次買了 ${c} 盒，一共買到幾塊餅乾？` },
  { id: 'market', unitWord: '枝', build: (a, b, c) => `文具行把 ${a} 枝彩色筆平分綁成 ${b} 束，老師採買了 ${c} 束，總共拿到幾枝彩色筆？` },
];

const U8_S1_PSUB_STORIES: readonly { id: string; unitWord: string; build: (a: number, b: number, c: number) => string }[] = [
  { id: 'baseball', unitWord: '顆', build: (a, b, c) => `球袋原有 ${a} 顆球，一隊借走 ${b} 顆、二隊借走 ${c} 顆，先把兩隊借走的合起來扣掉，還剩幾顆球？` },
  { id: 'f1', unitWord: '公升', build: (a, b, c) => `車庫原有 ${a} 公升備用機油，紅車用掉 ${b} 公升、藍車用掉 ${c} 公升，合起來扣掉後還剩幾公升？` },
  { id: 'starfox', unitWord: '張', build: (a, b, c) => `星狐營地有 ${a} 張貼紙，甲組領走 ${b} 張、乙組領走 ${c} 張，合起來扣掉後還剩幾張？` },
  { id: 'baking', unitWord: '個', build: (a, b, c) => `烘焙盤原有 ${a} 個杯子蛋糕，外帶 ${b} 個、內用 ${c} 個，先把拿走的合起來扣掉，還剩幾個？` },
  { id: 'market', unitWord: '元', build: (a, b, c) => `採買預算有 ${a} 元，買水果花 ${b} 元、買牛奶花 ${c} 元，把花掉的合起來扣掉，還剩幾元？` },
];

const U8_S1_PDIV_STORIES: readonly { id: string; unitWord: string; build: (a: number, b: number, c: number) => string }[] = [
  { id: 'baseball', unitWord: '顆', build: (a, b, c) => `球隊有 ${a} 顆球，要裝進 ${b} 個大箱子、每箱再分成 ${c} 小袋，每小袋可以分到幾顆球？` },
  { id: 'f1', unitWord: '個', build: (a, b, c) => `賽車廠有 ${a} 個螺絲，平分裝進 ${b} 個工具櫃、每櫃有 ${c} 個抽屜，每個抽屜放幾個？` },
  { id: 'starfox', unitWord: '本', build: (a, b, c) => `星狐營地有 ${a} 本手冊，平分給 ${b} 個中隊、每個中隊有 ${c} 個小隊，每小隊分到幾本？` },
  { id: 'baking', unitWord: '塊', build: (a, b, c) => `烘焙坊烤了 ${a} 塊司康，裝成 ${b} 大盒、每大盒再分 ${c} 小包，每小包有幾塊？` },
  { id: 'market', unitWord: '顆', build: (a, b, c) => `果農採收 ${a} 顆橘子，裝進 ${b} 個紙箱、每箱分 ${c} 網袋，每網袋有幾顆？` },
];

/* ============================================================================
 * 關卡 1：球袋管理員（8-1、8-2 同級由左而右＋括號改變順序，每輪 3 題）
 * ========================================================================== */

export type Unit08Stage1SubType = 'sub_add' | 'div_mult' | 'parens_override';

export interface Unit08Stage1Question {
  id: string;
  signature: string;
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
  prevSignatures: Set<string> = new Set()
): [Unit08Stage1Question, Unit08Stage1Question, Unit08Stage1Question] {
  const used = new Set(prevSignatures);

  // Q1：先減後加 A － B ＋ C
  const [subAddStory] = drawFreshItems({
    deckKey: 'math-4a-unit08:stage1:subadd-story',
    pool: U8_S1_SUBADD_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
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
        subType: 'sub_add' as const,
        story: subAddStory.build(a, b, c),
        unitWord: subAddStory.unitWord,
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
  const [divMultStory] = drawFreshItems({
    deckKey: 'math-4a-unit08:stage1:divmult-story',
    pool: U8_S1_DIVMULT_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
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
        subType: 'div_mult' as const,
        story: divMultStory.build(a, b, c),
        unitWord: divMultStory.unitWord,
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
  const [pSubStory] = drawFreshItems({
    deckKey: 'math-4a-unit08:stage1:psub-story',
    pool: U8_S1_PSUB_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
  const [pDivStory] = drawFreshItems({
    deckKey: 'math-4a-unit08:stage1:pdiv-story',
    pool: U8_S1_PDIV_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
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
          subType: 'parens_override' as const,
          story: pSubStory.build(a, b, c),
          unitWord: pSubStory.unitWord,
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
        subType: 'parens_override' as const,
        story: pDivStory.build(a, b, c),
        unitWord: pDivStory.unitWord,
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

const SINGLE_SNACKS = ['鮪魚飯糰', '起司三明治', '烤雞腿堡', '鮮奶吐司', '焦糖布丁', '肉鬆麵包'] as const;
const MULTI_DRINKS = ['運動飲料', '現打果汁', '冰紅茶', '能量果凍', '鮮奶茶', '冬瓜茶'] as const;
const MULTI_SNACKS = ['熱狗堡', '奶油玉米杯', '棒球雞蛋糕', '薯條杯', '酥皮蛋塔', '地瓜球'] as const;

export function generateUnit08Stage2Round(
  rng: Unit08RngFn = Math.random,
  prevSignatures: Set<string> = new Set()
): [Unit08Stage2Question, Unit08Stage2Question, Unit08Stage2Question] {
  const used = new Set(prevSignatures);

  // Q1：加乘混合 A ＋ B × C（乘法放右側）
  const q1 = pickDistinct(
    () => {
      const a = randInt(6, 20, rng) * 5; // 30..100
      const b = randInt(4, 14, rng) * 5; // 20..70
      const c = randInt(2, 6, rng);
      const [snack] = drawFreshItems({
        deckKey: 'math-4a-unit08:stage2:single-snack',
        pool: SINGLE_SNACKS,
        getId: (x) => x,
        count: 1,
        rng,
      });
      const [drink] = drawFreshItems({
        deckKey: 'math-4a-unit08:stage2:multi-drink',
        pool: MULTI_DRINKS,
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
        subType: 'add_mult' as const,
        story: `顧客買了 1 份 ${a} 元的${snack}，又買了 ${c} 杯每杯 ${b} 元的${drink}，收銀機一共該收幾元？`,
        singleItemLabel: `1 份${snack}（${a} 元）`,
        multiItemLabel: `${c} 杯${drink}（每杯 ${b} 元）`,
        protestQuote: `抗議！我只買 1 份${snack}，怎麼連${snack}也算我 ${c} 份的錢啦！`,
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
        deckKey: 'math-4a-unit08:stage2:multi-snack',
        pool: MULTI_SNACKS,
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
        subType: 'sub_mult' as const,
        story: `小隊長帶了 ${a} 元去採買點心，買了 ${c} 份每份 ${b} 元的${item}，付錢後還剩下幾元？`,
        singleItemLabel: `原本帶了 ${a} 元`,
        multiItemLabel: `${c} 份${item}（每份 ${b} 元）`,
        protestQuote: `等等！如果先用 ${a} － ${b} 再乘 ${c}，剩下的錢竟然比原本帶的還多，帳單怪怪的！`,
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
        ? `球隊帶了 ${a} 元去買 1 顆單賣的比賽球（1 盒 ${c} 顆賣 ${b} 元），付錢後還剩下幾元？`
        : `小球員買了 1 條 ${a} 元的護腕，再單買 1 顆比賽球（1 盒 ${c} 顆賣 ${b} 元），一共要付幾元？`;
      const protestQuote = useSub
        ? `抗議！我只買 1 顆球，怎麼把整盒 ${c} 顆的價錢先拿去扣掉再除啦！`
        : `抗議！護腕沒有要平分給 ${c} 個人，怎麼連護腕也一起拿去除以 ${c} 啦！`;

      return {
        id: signature,
        signature,
        subType: 'addsub_div' as const,
        story,
        singleItemLabel: useSub ? `帶了 ${a} 元` : `1 條護腕（${a} 元）`,
        multiItemLabel: `1 顆球（${b} 元 ÷ ${c} 顆）`,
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

const U8_S3_COMBO_STORIES: readonly { id: string; build: (a: number, b: number, c: number) => string }[] = [
  { id: 'baseball', build: (a, b, c) => `球隊幫 ${c} 位球員各買 1 份能量套餐，每份套餐有 ${a} 元漢堡和 ${b} 元果汁，一共要付幾元？` },
  { id: 'f1', build: (a, b, c) => `F1 車隊替 ${c} 位技師各訂 1 組餐點，每組含 ${a} 元便當和 ${b} 元茶飲，合計幾元？` },
  { id: 'starfox', build: (a, b, c) => `星狐訓練營替 ${c} 個小隊各準備 1 份補給包，內含 ${a} 元餅乾和 ${b} 元堅果，共要幾元？` },
  { id: 'baking', build: (a, b, c) => `烘焙坊賣出 ${c} 組下午茶禮盒，每組有 ${a} 元蛋糕和 ${b} 元紅茶，總共賣得幾元？` },
  { id: 'market', build: (a, b, c) => `開學採買 ${c} 組文具袋，每組放進 ${a} 元筆盒和 ${b} 元筆記本，合計要付幾元？` },
];

const U8_S3_REMAIN_STORIES: readonly { id: string; unitWord: string; build: (a: number, b: number, c: number) => string }[] = [
  { id: 'baseball', unitWord: '顆', build: (a, b, c) => `球庫原本有 ${a} 顆棒球，先挑出 ${b} 顆比賽用球收好，剩下的平分給 ${c} 個守備組練習，每組分到幾顆？` },
  { id: 'f1', unitWord: '張', build: (a, b, c) => `賽車場印了 ${a} 張通行證，先留下 ${b} 張給工作人員，剩下的平分給 ${c} 支車隊，每隊幾張？` },
  { id: 'starfox', unitWord: '枚', build: (a, b, c) => `星狐營地共有 ${a} 枚徽章，先收起 ${b} 枚當決賽獎品，其餘平分給 ${c} 個小隊，每隊幾枚？` },
  { id: 'baking', unitWord: '塊', build: (a, b, c) => `烘焙師烤了 ${a} 塊餅乾，先留 ${b} 塊當試吃品，剩下的平分裝進 ${c} 個禮盒，每盒幾塊？` },
  { id: 'market', unitWord: '顆', build: (a, b, c) => `箱子裡有 ${a} 顆蘋果，先送出 ${b} 顆給鄰居，剩下的平分裝成 ${c} 袋，每袋有幾顆？` },
];

export function generateUnit08Stage3Round(
  rng: Unit08RngFn = Math.random,
  prevSignatures: Set<string> = new Set()
): [Unit08Stage3Question, Unit08Stage3Question, Unit08Stage3Question] {
  const used = new Set(prevSignatures);

  // 題型 A：買多組套餐 (A ＋ B) × C（必須加左括號）
  const [comboStory] = drawFreshItems({
    deckKey: 'math-4a-unit08:stage3:combo-story',
    pool: U8_S3_COMBO_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
  const comboQ = pickDistinct(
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
        subType: 'combo_mult' as const,
        story: comboStory.build(a, b, c),
        unitWord: '元',
        baseExpr,
        expectedParens: 'left' as const,
        correctExpr,
        expectedIntermediate: evalRes.intermediate,
        expectedResult: evalRes.finalResult,
        missingParensEffect: `漏加括號了！包裝機只把第二項乘了 ${c} 份，第一項只有 1 份，其他 ${c - 1} 份拿到空盤子啦！`,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage3:combo',
    rng
  );
  used.add(comboQ.signature);

  // 題型 B：剩下再平分 (A － B) ÷ C（必須加左括號，保證完全整除）
  const [remainStory] = drawFreshItems({
    deckKey: 'math-4a-unit08:stage3:remain-story',
    pool: U8_S3_REMAIN_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
  const remainQ = pickDistinct(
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
        subType: 'remain_div' as const,
        story: remainStory.build(a, b, c),
        unitWord: remainStory.unitWord,
        baseExpr,
        expectedParens: 'left' as const,
        correctExpr,
        expectedIntermediate: evalRes.intermediate,
        expectedResult: evalRes.finalResult,
        missingParensEffect: `漏加括號了！包裝機沒先扣掉保留份量，反而先拿 ${b} 去除以 ${c}，每組分到的數量全亂套啦！`,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage3:remain',
    rng
  );
  used.add(remainQ.signature);

  // 題型 C：不需加括號防盲目亂加（A ＋ B × C 或 A － B × C）
  const noParensQ = pickDistinct(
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
      const story = useSub
        ? `球隊公費原本有 ${a} 元，買了 ${c} 盒每盒 ${b} 元的止滑粉，公費還剩下幾元？`
        : `球隊原本已有 ${a} 元公費，賣出 ${c} 張每張 ${b} 元的應援票後，現在公費總共有幾元？`;

      return {
        id: signature,
        signature,
        subType: 'no_parens_needed' as const,
        story,
        unitWord: '元',
        baseExpr,
        expectedParens: 'none' as const,
        correctExpr: baseExpr,
        expectedIntermediate: evalRes.intermediate,
        expectedResult: evalRes.finalResult,
        missingParensEffect: `這題原本就會先算 ${b} × ${c}，把 ${a} 硬框進括號裡反而把公費和單價混在一起乘，金額全算錯啦！`,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage3:noparens',
    rng
  );

  // 隨機打亂順序，避免孩子背「第 3 題都不用加括號」
  const ordered = shuffle([comboQ, remainQ, noParensQ], rng);
  return [ordered[0], ordered[1], ordered[2]];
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
  used: Set<string>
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
        const correct = evaluateTwoStep(expr).finalResult;
        const wrongRight = b + c;
        const wrongAns = a - wrongRight;
        const signature = `u8-s5-dbg-slr-${a}-${b}-${c}`;

        return {
          kind: 'debug_detective' as const,
          id: signature,
          signature,
          bugType,
          problemTitle: `計算：${formatTwoStepExpression(expr)}`,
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
          correctExprText: `${formatTwoStepExpression(expr)} ＝ ${correct}`,
        };
      }

      if (bugType === 'add_before_mult') {
        const a = randInt(5, 16, rng) * 5;
        const b = randInt(3, 12, rng) * 5;
        const c = randInt(2, 5, rng);
        const expr: TwoStepExpression = { a, op1: '+', b, op2: '*', c, parens: 'none' };
        const correct = evaluateTwoStep(expr).finalResult;
        const wrongSum = a + b;
        const wrongAns = wrongSum * c;
        const signature = `u8-s5-dbg-abm-${a}-${b}-${c}`;

        return {
          kind: 'debug_detective' as const,
          id: signature,
          signature,
          bugType,
          problemTitle: `計算：${formatTwoStepExpression(expr)}`,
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
          correctExprText: `${formatTwoStepExpression(expr)} ＝ ${correct}`,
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

        return {
          kind: 'debug_detective' as const,
          id: signature,
          signature,
          bugType,
          problemTitle: `情境：${c} 位隊員每人買 1 個 ${a} 元漢堡和 1 杯 ${b} 元果汁，共幾元？`,
          steps: [
            {
              stepNumber: 1,
              title: '整理每人套餐內容',
              body: `每位隊員都點了 ${a} 元漢堡和 ${b} 元果汁，需要先合起來算 1 份套餐的價錢。`,
            },
            {
              stepNumber: 2,
              title: '確認總共要買幾份',
              body: `球隊一共有 ${c} 位隊員都要這套一樣的餐點，要把 1 份套餐乘以 ${c}。`,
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
                text: `要先算 1 份套餐（${a} ＋ ${b}）再乘以 ${c}，併式必須加上括號寫成 (${a} ＋ ${b}) × ${c}！`,
              },
              {
                id: 'reason-d1',
                isCorrect: false,
                text: `括號應該加在乘法外面寫成 ${a} ＋ (${b} × ${c})，這樣漢堡才不會少算。`,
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
      const correct = evaluateTwoStep(expr).finalResult;
      const wrongProd = b * c;
      const wrongAns = a / wrongProd;
      const signature = `u8-s5-dbg-dmr-${a}-${b}-${c}`;

      return {
        kind: 'debug_detective' as const,
        id: signature,
        signature,
        bugType: 'div_mult_right_first' as const,
        problemTitle: `計算：${formatTwoStepExpression(expr)}`,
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
        correctExprText: `${formatTwoStepExpression(expr)} ＝ ${correct}`,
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
  used: Set<string>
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
        return {
          kind: 'reverse_blank' as const,
          id: signature,
          signature,
          pattern,
          equationText: `(□ ＋ ${b}) × ${c} ＝ ${r}`,
          story: `計分板有個數字被泥巴遮住了！先算括號再乘以 ${c} 剛好等於 ${r}，請倒推出 □ 是多少？`,
          answer,
          commonWrongHintNumber: r / c + b,
          step1HintText: `先把括號 (□ ＋ ${b}) 當成一整包：一整包 × ${c} ＝ ${r}，先用 ${r} ÷ ${c} 算出括號裡是多少！`,
        };
      }

      if (pattern === 'left_sub_div') {
        const r = randInt(5, 22, rng);
        const c = randInt(2, 6, rng);
        const b = randInt(10, 35, rng);
        const answer = r * c + b;
        const signature = `u8-s5-blk-lsd-${answer}-${b}-${c}`;
        return {
          kind: 'reverse_blank' as const,
          id: signature,
          signature,
          pattern,
          equationText: `(□ － ${b}) ÷ ${c} ＝ ${r}`,
          story: `原本有 □ 顆球，先扣掉 ${b} 顆再平分成 ${c} 袋，每袋剛好 ${r} 顆。請問 □ 是多少？`,
          answer,
          commonWrongHintNumber: Math.max(0, r * c - b),
          step1HintText: `先把 (□ － ${b}) 當成一整包：一整包 ÷ ${c} ＝ ${r}，先倒推 ${r} × ${c} 算出括號裡是多少，再加回 ${b}！`,
        };
      }

      if (pattern === 'right_add_mult') {
        const answer = randInt(4, 28, rng);
        const c = randInt(2, 7, rng);
        const a = randInt(15, 85, rng);
        const r = a + answer * c;
        const signature = `u8-s5-blk-ram-${a}-${answer}-${c}`;
        return {
          kind: 'reverse_blank' as const,
          id: signature,
          signature,
          pattern,
          equationText: `${a} ＋ □ × ${c} ＝ ${r}`,
          story: `沒有括號要先乘後加！${a} 加上「□ × ${c}」剛好等於 ${r}，請問神秘數字 □ 是多少？`,
          answer,
          commonWrongHintNumber: r - a,
          step1HintText: `先把「□ × ${c}」當成一塊：${a} 加上那一塊等於 ${r}，先用 ${r} － ${a} 算出那一塊，再除以 ${c}！`,
        };
      }

      // right_sub_mult: A － □ × C ＝ R
      const answer = randInt(4, 24, rng);
      const c = randInt(2, 6, rng);
      const r = randInt(15, 90, rng);
      const a = r + answer * c;
      const signature = `u8-s5-blk-rsm-${a}-${answer}-${c}`;
      return {
        kind: 'reverse_blank' as const,
        id: signature,
        signature,
        pattern: 'right_sub_mult' as const,
        equationText: `${a} － □ × ${c} ＝ ${r}`,
        story: `原本有 ${a} 元，扣掉「${c} 件每件 □ 元」的裝備後還剩 ${r} 元，請問每件裝備 □ 是幾元？`,
        answer,
        commonWrongHintNumber: a - r,
        step1HintText: `先算一共花掉多少元（${a} － ${r}），那正是「□ × ${c}」的結果，最後再除以 ${c} 就知道 □ 了！`,
      };
    },
    (q) => q.signature,
    used,
    'math-4a-unit08:stage5:blank',
    rng
  );
}

const EQUIPMENT_POOL: readonly { name: string; iconKey: BudgetEquipmentItem['iconKey'] }[] = [
  { name: '比賽用棒球', iconKey: 'ball' },
  { name: '打擊手套', iconKey: 'glove' },
  { name: '運動水壺', iconKey: 'bottle' },
  { name: '球隊鴨舌帽', iconKey: 'cap' },
  { name: '止滑握把布', iconKey: 'grip' },
  { name: '吸汗護腕', iconKey: 'wristband' },
  { name: '軟式練習球', iconKey: 'ball' },
  { name: '保冷水壺', iconKey: 'bottle' },
];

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
  used: Set<string>
): Unit08Stage5BudgetQuestion {
  const validSetups = getValidBudgetSetups();

  return pickDistinct(
    () => {
      const setup = pickOne(validSetups, rng);
      const pickedMeta = drawFreshItems({
        deckKey: 'math-4a-unit08:stage5:budget-items',
        pool: EQUIPMENT_POOL,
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

/**
 * 第 8 單元關卡 5【總教練邏輯挑戰室】：每輪動態生成 3 種進階邏輯題型
 * 1. 菜鳥紀錄員抓錯偵探（除錯思維）
 * 2. 算式遮字倒推解密（反推因果）
 * 3. 球隊預算採買總監（多條件決策，非唯一解）
 */
export function generateUnit08Stage5Round(
  rng: Unit08RngFn = Math.random,
  prevSignatures: Set<string> = new Set()
): [Unit08Stage5DebugQuestion, Unit08Stage5BlankQuestion, Unit08Stage5BudgetQuestion] {
  const used = new Set(prevSignatures);

  const q1 = generateUnit08DebugQuestion(rng, used);
  used.add(q1.signature);

  const q2 = generateUnit08BlankQuestion(rng, used);
  used.add(q2.signature);

  const q3 = generateUnit08BudgetQuestion(rng, used);
  return [q1, q2, q3];
}

export type Unit08Stage5DynamicQuestion =
  | Unit08QuestionAskerQuestion
  | ContradictionCourtQuestion
  | Unit08Stage5Question;

export type Unit08Stage5DynamicRound = [
  Unit08QuestionAskerQuestion | ContradictionCourtQuestion,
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
  options: Stage5PoolOptions = {}
): Unit08Stage5DynamicRound {
  const prev = new Set(options.prevSignatures ?? []);
  return composeStage5DynamicRound(
    rng,
    {
      buildQuestionAsker: () => generateUnit08QuestionAsker(rng, prev),
      buildContradictionCourt: () => generateUnit08ContradictionCourt(rng, prev),
      buildClassicRound: () => generateUnit08Stage5Round(rng, prev),
    },
    options
  );
}
