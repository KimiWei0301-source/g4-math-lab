import {
  buildShuffledContradictionQuestion,
  selectSolvableQuestionSet,
  thinkingPickOne,
  thinkingRandInt,
  thinkingShuffle,
  verifyUniqueContradictionWitness,
  type ContradictionCourtQuestion,
  type QuestionAskerCandidate,
  type QuestionAskerPrompt,
  type QuestionAskerQuestion,
  type ThinkingRngFn,
} from '../../../components/thinking';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';
import { pickNextStorySkin } from '../../../utils/g4s2MathStorySkins';
import {
  evaluateTwoStep,
  formatTwoStepExpression,
  isMulDiv,
  type StepSide,
  type TwoStepExpression,
} from '../../../utils/operationsMath';

export type U8StorySkinId =
  | 'baseball_dugout'
  | 'brick_city_build'
  | 'elixir_camp'
  | 'alloy_car_depot';

export const U8_STORY_SKIN_IDS: readonly U8StorySkinId[] = [
  'baseball_dugout',
  'brick_city_build',
  'elixir_camp',
  'alloy_car_depot',
] as const;

export interface U8StorySkinSpec {
  readonly id: U8StorySkinId;
  readonly worldLabel: string;
  readonly hintLead: string;
  readonly qaThemeBadge: string;
  readonly qaThemeTitle: string;
  readonly qaCardTerm: string;
  readonly ccCaseBadge: string;
  readonly ccUnitName: string;
  readonly ccComboItemA: string;
  readonly ccComboItemB: string;
  readonly s1SubAddUnit: string;
  readonly s1SubAdd: (a: number, b: number, c: number) => string;
  readonly s1DivMultUnit: string;
  readonly s1DivMult: (a: number, b: number, c: number) => string;
  readonly s1PSubUnit: string;
  readonly s1PSub: (a: number, b: number, c: number) => string;
  readonly s1PDivUnit: string;
  readonly s1PDiv: (a: number, b: number, c: number) => string;
  readonly s2SingleItems: readonly string[];
  readonly s2MultiDrinks: readonly string[];
  readonly s2MultiItems: readonly string[];
  readonly s2DivSingleLabel: string;
  readonly s2DivUnitItem: string;
  readonly s2DivPackUnit: string;
  readonly s3Combo: (a: number, b: number, c: number) => string;
  readonly s3RemainUnit: string;
  readonly s3Remain: (a: number, b: number, c: number) => string;
  readonly s3NoParenSub: (a: number, b: number, c: number) => string;
  readonly s3NoParenAdd: (a: number, b: number, c: number) => string;
  readonly s5DebugMissingParenTitle: (a: number, b: number, c: number) => string;
  readonly s5DebugItemA: string;
  readonly s5DebugItemB: string;
  readonly s5DebugGroupName: string;
  readonly s5BlankUnit: string;
  readonly s5BlankPackName: string;
  readonly s5BudgetPool: readonly {
    name: string;
    iconKey: 'ball' | 'glove' | 'bottle' | 'cap' | 'grip' | 'wristband';
  }[];
}

export const U8_STORY_SKINS: readonly U8StorySkinSpec[] = [
  {
    id: 'baseball_dugout',
    worldLabel: '棒球隊經理指揮中心',
    hintLead: '核對球隊算式帳本時，',
    qaThemeBadge: '球隊戰術併式池',
    qaThemeTitle: '棒球隊經理室：6 張併式 3 問推理',
    qaCardTerm: '戰術算式',
    ccCaseBadge: '球場矛盾法庭',
    ccUnitName: '球袋練習球',
    ccComboItemA: '飯糰',
    ccComboItemB: '運動飲料',
    s1SubAddUnit: '顆',
    s1SubAdd: (a, b, c) => `球袋原有 ${a} 顆練習球，拿出 ${b} 顆又補進 ${c} 顆，現有幾顆？`,
    s1DivMultUnit: '顆',
    s1DivMult: (a, b, c) => `把 ${a} 顆棒球平分裝 ${b} 袋，同樣裝法準備 ${c} 袋共幾顆？`,
    s1PSubUnit: '顆',
    s1PSub: (a, b, c) => `球袋原有 ${a} 顆球，兩隊各借走 ${b} 與 ${c} 顆，還剩幾顆？`,
    s1PDivUnit: '顆',
    s1PDiv: (a, b, c) => `球隊把 ${a} 顆球裝進 ${b} 大箱、每箱分 ${c} 小袋，每袋幾顆？`,
    s2SingleItems: ['鮪魚飯糰', '起司三明治', '烤雞腿堡', '鮮奶吐司'],
    s2MultiDrinks: ['運動飲料', '現打果汁', '冰紅茶', '能量果凍'],
    s2MultiItems: ['熱狗堡', '奶油玉米杯', '棒球雞蛋糕', '薯條杯'],
    s2DivSingleLabel: '護腕',
    s2DivUnitItem: '比賽球',
    s2DivPackUnit: '顆',
    s3Combo: (a, b, c) => `球隊買 ${c} 份能量套餐，每份含 ${a} 元漢堡和 ${b} 元果汁，共幾元？`,
    s3RemainUnit: '顆',
    s3Remain: (a, b, c) => `球庫原有 ${a} 顆球，留 ${b} 顆比賽用，其餘平分 ${c} 組，每組幾顆？`,
    s3NoParenSub: (a, b, c) => `球隊公費原有 ${a} 元，買 ${c} 盒每盒 ${b} 元止滑粉，還剩幾元？`,
    s3NoParenAdd: (a, b, c) => `球隊原有 ${a} 元公費，賣出 ${c} 張 ${b} 元應援票，現有幾元？`,
    s5DebugMissingParenTitle: (a, b, c) => `球隊買 ${c} 份套餐（${a} 元漢堡＋${b} 元果汁）共幾元？`,
    s5DebugItemA: '漢堡',
    s5DebugItemB: '果汁',
    s5DebugGroupName: '隊員',
    s5BlankUnit: '顆',
    s5BlankPackName: '球袋',
    s5BudgetPool: [
      { name: '比賽用棒球', iconKey: 'ball' },
      { name: '打擊手套', iconKey: 'glove' },
      { name: '運動水壺', iconKey: 'bottle' },
      { name: '球隊鴨舌帽', iconKey: 'cap' },
      { name: '止滑握把布', iconKey: 'grip' },
      { name: '吸汗護腕', iconKey: 'wristband' },
    ],
  },
  {
    id: 'brick_city_build',
    worldLabel: '迷你積木城市',
    hintLead: '計算積木城市零件時，',
    qaThemeBadge: '積木城市併式池',
    qaThemeTitle: '迷你積木城市：6 張併式 3 問推理',
    qaCardTerm: '城市藍圖算式',
    ccCaseBadge: '積木城市法庭',
    ccUnitName: '顆粒積木塊',
    ccComboItemA: '屋頂磚包',
    ccComboItemB: '窗框零件包',
    s1SubAddUnit: '顆',
    s1SubAdd: (a, b, c) => `積木箱有 ${a} 顆磚，蓋車站用掉 ${b} 顆又補進 ${c} 顆，現有幾顆？`,
    s1DivMultUnit: '顆',
    s1DivMult: (a, b, c) => `把 ${a} 顆積木平分裝 ${b} 盒，同樣規格買 ${c} 盒共有幾顆？`,
    s1PSubUnit: '顆',
    s1PSub: (a, b, c) => `積木盒原有 ${a} 顆，蓋塔用 ${b} 顆、鋪路用 ${c} 顆，還剩幾顆？`,
    s1PDivUnit: '顆',
    s1PDiv: (a, b, c) => `把 ${a} 顆積木分進 ${b} 大盒、每盒分 ${c} 小包，每小包幾顆？`,
    s2SingleItems: ['城門底座', '車站屋頂組', '公園大樹組', '紅綠燈組'],
    s2MultiDrinks: ['透明窗框包', '路燈零件包', '人偶配件包', '彩色花磚包'],
    s2MultiItems: ['房屋牆面組', '馬路底板組', '消防車零件', '橋樑支架組'],
    s2DivSingleLabel: '城市底板',
    s2DivUnitItem: '積木小包',
    s2DivPackUnit: '包',
    s3Combo: (a, b, c) => `積木工坊買 ${c} 套建築組，每套含 ${a} 元磚包和 ${b} 元底板，共幾元？`,
    s3RemainUnit: '顆',
    s3Remain: (a, b, c) => `積木桶有 ${a} 顆零件，先留 ${b} 顆當備品，其餘分給 ${c} 區，每區幾顆？`,
    s3NoParenSub: (a, b, c) => `積木預算有 ${a} 元，買了 ${c} 包每包 ${b} 元路燈零件，還剩幾元？`,
    s3NoParenAdd: (a, b, c) => `積木基金原有 ${a} 元，賣出 ${c} 盒 ${b} 元展示組，現有幾元？`,
    s5DebugMissingParenTitle: (a, b, c) => `買 ${c} 套積木屋（${a} 元磚包＋${b} 元底板）共幾元？`,
    s5DebugItemA: '磚包',
    s5DebugItemB: '底板',
    s5DebugGroupName: '街區',
    s5BlankUnit: '顆',
    s5BlankPackName: '收納盒',
    s5BudgetPool: [
      { name: '高樓積木組', iconKey: 'ball' },
      { name: '道路底板包', iconKey: 'grip' },
      { name: '透明窗框盒', iconKey: 'bottle' },
      { name: '街景路燈組', iconKey: 'cap' },
      { name: '橋樑支架包', iconKey: 'glove' },
      { name: '小鎮花磚包', iconKey: 'wristband' },
    ],
  },
  {
    id: 'elixir_camp',
    worldLabel: '聖水卡牌塔防營',
    hintLead: '核算塔防聖水併式時，',
    qaThemeBadge: '塔防配隊併式池',
    qaThemeTitle: '聖水卡牌塔防營：6 張併式 3 問推理',
    qaCardTerm: '配隊併式',
    ccCaseBadge: '塔防營矛盾法庭',
    ccUnitName: '聖水能量瓶',
    ccComboItemA: '箭塔藍圖',
    ccComboItemB: '聖水補給瓶',
    s1SubAddUnit: '滴',
    s1SubAdd: (a, b, c) => `聖水塔原有 ${a} 滴聖水，出兵耗 ${b} 滴又回充 ${c} 滴，現有幾滴？`,
    s1DivMultUnit: '張',
    s1DivMult: (a, b, c) => `把 ${a} 張防禦卡平分 ${b} 副牌組，同樣配法組 ${c} 副共幾張？`,
    s1PSubUnit: '滴',
    s1PSub: (a, b, c) => `儲水槽有 ${a} 滴聖水，升箭塔用 ${b} 滴、放法術用 ${c} 滴，剩幾滴？`,
    s1PDivUnit: '張',
    s1PDiv: (a, b, c) => `營地有 ${a} 張技能卡，分給 ${b} 營區、每區分 ${c} 小隊，每小隊幾張？`,
    s2SingleItems: ['城門護盾券', '箭塔升級券', '法師徽章', '聖水核心石'],
    s2MultiDrinks: ['聖水補充瓶', '盾兵卡牌包', '弓手卡牌包', '治療藥水瓶'],
    s2MultiItems: ['精銳卡牌包', '城牆強化卷', '能量晶石袋', '投石機藍圖'],
    s2DivSingleLabel: '防禦徽章',
    s2DivUnitItem: '精銳卡牌',
    s2DivPackUnit: '張',
    s3Combo: (a, b, c) => `塔防營組 ${c} 支守備隊，每隊花 ${a} 元升塔和 ${b} 元補水，共幾元？`,
    s3RemainUnit: '滴',
    s3Remain: (a, b, c) => `聖水庫有 ${a} 滴聖水，先留 ${b} 滴守主塔，其餘分 ${c} 隊，每隊幾滴？`,
    s3NoParenSub: (a, b, c) => `塔防軍費原有 ${a} 元，買 ${c} 瓶每瓶 ${b} 元聖水藥劑，還剩幾元？`,
    s3NoParenAdd: (a, b, c) => `營地原本有 ${a} 元金幣，領取 ${c} 份 ${b} 元守城獎勵，現有幾元？`,
    s5DebugMissingParenTitle: (a, b, c) => `組 ${c} 支守備隊（${a} 元升塔＋${b} 元補給）共幾元？`,
    s5DebugItemA: '升塔費',
    s5DebugItemB: '補給瓶',
    s5DebugGroupName: '小隊',
    s5BlankUnit: '張',
    s5BlankPackName: '牌庫',
    s5BudgetPool: [
      { name: '箭塔強化包', iconKey: 'cap' },
      { name: '聖水補給瓶', iconKey: 'bottle' },
      { name: '盾兵卡牌盒', iconKey: 'glove' },
      { name: '法師符文石', iconKey: 'ball' },
      { name: '城牆修復布', iconKey: 'grip' },
      { name: '先鋒護腕章', iconKey: 'wristband' },
    ],
  },
  {
    id: 'alloy_car_depot',
    worldLabel: '迷你合金車調度站',
    hintLead: '核對合金車出貨單時，',
    qaThemeBadge: '車庫調度併式池',
    qaThemeTitle: '迷你合金車調度站：6 張併式推理',
    qaCardTerm: '調度算式',
    ccCaseBadge: '調度站矛盾法庭',
    ccUnitName: '迷你合金車',
    ccComboItemA: '合金跑車',
    ccComboItemB: '壓克力展示盒',
    s1SubAddUnit: '輛',
    s1SubAdd: (a, b, c) => `車庫原有 ${a} 輛合金車，出貨 ${b} 輛又進貨 ${c} 輛，現有幾輛？`,
    s1DivMultUnit: '輛',
    s1DivMult: (a, b, c) => `把 ${a} 輛合金車平裝進 ${b} 個貨櫃，相同貨櫃共 ${c} 個有幾輛？`,
    s1PSubUnit: '輛',
    s1PSub: (a, b, c) => `倉庫有 ${a} 輛合金車，北區領 ${b} 輛、南區領 ${c} 輛，還剩幾輛？`,
    s1PDivUnit: '輛',
    s1PDiv: (a, b, c) => `調度站將 ${a} 輛車裝 ${b} 貨櫃、每櫃分 ${c} 門市，每門市幾輛？`,
    s2SingleItems: ['雙層拖車頭', '立體停車場', '警車特別版', '雲梯消防車'],
    s2MultiDrinks: ['迷你跑車', '工程砂石車', '展示壓克力盒', '賽道彎道組'],
    s2MultiItems: ['收藏禮盒組', '經典合金車', '貨櫃收納盒', '軌道直道組'],
    s2DivSingleLabel: '展示台座',
    s2DivUnitItem: '迷你合金車',
    s2DivPackUnit: '輛',
    s3Combo: (a, b, c) => `門市訂 ${c} 組收藏包，每組含 ${a} 元合金車和 ${b} 元運費，共幾元？`,
    s3RemainUnit: '輛',
    s3Remain: (a, b, c) => `調度站有 ${a} 輛車，先留 ${b} 輛展示，其餘平分 ${c} 門市，每家幾輛？`,
    s3NoParenSub: (a, b, c) => `門市採買金有 ${a} 元，買 ${c} 輛每輛 ${b} 元合金車，還剩幾元？`,
    s3NoParenAdd: (a, b, c) => `調度站原有 ${a} 元零用金，賣出 ${c} 盒 ${b} 元展示箱，現有幾元？`,
    s5DebugMissingParenTitle: (a, b, c) => `訂 ${c} 組收藏包（${a} 元合金車＋${b} 元運費）共幾元？`,
    s5DebugItemA: '合金車',
    s5DebugItemB: '運費',
    s5DebugGroupName: '門市',
    s5BlankUnit: '輛',
    s5BlankPackName: '貨櫃',
    s5BudgetPool: [
      { name: '經典合金跑車', iconKey: 'ball' },
      { name: '雙層貨櫃箱', iconKey: 'bottle' },
      { name: '壓克力展示盒', iconKey: 'cap' },
      { name: '防刮保養布', iconKey: 'grip' },
      { name: '車庫整備手套', iconKey: 'glove' },
      { name: '限定車貼組', iconKey: 'wristband' },
    ],
  },
] as const;

export const U8_SKIN_MAP: Readonly<Record<U8StorySkinId, U8StorySkinSpec>> = {
  baseball_dugout: U8_STORY_SKINS[0],
  brick_city_build: U8_STORY_SKINS[1],
  elixir_camp: U8_STORY_SKINS[2],
  alloy_car_depot: U8_STORY_SKINS[3],
};

export interface U8ThinkingSkinOptions {
  skinId?: U8StorySkinId;
  excludeSkinId?: U8StorySkinId;
}

export interface Unit08ExprCandidatePayload {
  expr: TwoStepExpression;
  exprText: string;
  /** 僅供出題引擎內部真值判定與壓力測試，UI 絕不可偷印給孩子！ */
  finalResult: number;
  firstSide: StepSide;
  firstIsMulDiv: boolean;
  parensChangeResult: boolean;
}

export type Unit08QuestionAskerQuestion = QuestionAskerQuestion<Unit08ExprCandidatePayload> & {
  skinId: U8StorySkinId;
  storyContext: string;
};

export type Unit08ContradictionCourtQuestion = ContradictionCourtQuestion & {
  skinId: U8StorySkinId;
  storyContext: string;
};

const CARD_CODES = ['A 卡', 'B 卡', 'C 卡', 'D 卡', 'E 卡', 'F 卡'] as const;

function analyzeExpr(expr: TwoStepExpression): Unit08ExprCandidatePayload | null {
  try {
    const ev = evaluateTwoStep(expr);
    if (ev.finalResult < 4 || ev.finalResult > 200) return null;
    const firstOp = ev.firstSide === 'left' ? expr.op1 : expr.op2;
    let parensChangeResult = false;
    if (expr.parens !== 'none') {
      // 確保拿掉括號後也可於四上無負數／整除範圍內檢算，避免學生驗算時遇到負數或餘數
      const stripped = evaluateTwoStep({ ...expr, parens: 'none' });
      parensChangeResult = stripped.finalResult !== ev.finalResult;
    }
    return {
      expr,
      exprText: formatTwoStepExpression(expr),
      finalResult: ev.finalResult,
      firstSide: ev.firstSide,
      firstIsMulDiv: isMulDiv(firstOp),
      parensChangeResult,
    };
  } catch {
    return null;
  }
}

function sampleSixExpressions(rng: ThinkingRngFn): Unit08ExprCandidatePayload[] {
  const generators: Array<() => TwoStepExpression> = [
    // 同級加減（無括號，先算左）
    () => {
      const b = thinkingRandInt(10, 28, rng);
      const a = b + thinkingRandInt(18, 45, rng);
      const c = thinkingRandInt(8, 25, rng);
      return { a, op1: '-', b, op2: '+', c, parens: 'none' };
    },
    // 加減＋右括號（有括號，先算右，去括號會改變答案）
    () => {
      const b = thinkingRandInt(8, 20, rng);
      const c = thinkingRandInt(6, 18, rng);
      const a = b + c + thinkingRandInt(15, 48, rng);
      return { a, op1: '-', b, op2: '+', c, parens: 'right' };
    },
    // 先乘後減（無括號，先算右，先算乘除）
    () => {
      const b = thinkingRandInt(4, 12, rng);
      const c = thinkingRandInt(3, 7, rng);
      const a = b * c + thinkingRandInt(12, 48, rng);
      return { a, op1: '-', b, op2: '*', c, parens: 'none' };
    },
    // 先乘後加（無括號，先算右，先算乘除）
    () => {
      const a = thinkingRandInt(12, 55, rng);
      const b = thinkingRandInt(4, 12, rng);
      const c = thinkingRandInt(2, 6, rng);
      return { a, op1: '+', b, op2: '*', c, parens: 'none' };
    },
    // 左括號打包乘（有括號，先算左，去括號會改變答案）
    () => {
      const a = thinkingRandInt(6, 18, rng);
      const b = thinkingRandInt(5, 16, rng);
      const c = thinkingRandInt(2, 5, rng);
      return { a, op1: '+', b, op2: '*', c, parens: 'left' };
    },
    // 左括號先減後乘（有括號，含減法，去括號會改變答案且無負數）
    () => {
      const b = thinkingRandInt(4, 9, rng);
      const c = thinkingRandInt(2, 5, rng);
      const a = b * c + thinkingRandInt(4, 15, rng);
      return { a, op1: '-', b, op2: '*', c, parens: 'left' };
    },
    // 先除後加（無括號，先算右，必整除）
    () => {
      const c = thinkingPickOne([2, 3, 4, 5, 6], rng);
      const q = thinkingRandInt(4, 14, rng);
      const a = thinkingRandInt(15, 65, rng);
      return { a, op1: '+', b: c * q, op2: '/', c, parens: 'none' };
    },
    // 冗餘左括號乘加（有括號，但拿掉後答案不變！）
    () => {
      const a = thinkingRandInt(4, 14, rng);
      const b = thinkingRandInt(3, 6, rng);
      const c = thinkingRandInt(10, 40, rng);
      return { a, op1: '*', b, op2: '+', c, parens: 'left' };
    },
    // 先乘後減（左括號冗餘）
    () => {
      const a = thinkingRandInt(7, 15, rng);
      const b = thinkingRandInt(4, 7, rng);
      const c = thinkingRandInt(5, 22, rng);
      return { a, op1: '*', b, op2: '-', c, parens: 'left' };
    },
  ];

  const pickedGens = thinkingShuffle(generators, rng);
  const items: Unit08ExprCandidatePayload[] = [];
  const seenText = new Set<string>();

  for (const gen of pickedGens) {
    if (items.length >= 6) break;
    for (let t = 0; t < 20; t++) {
      const analyzed = analyzeExpr(gen());
      if (analyzed && !seenText.has(analyzed.exprText)) {
        seenText.add(analyzed.exprText);
        items.push(analyzed);
        break;
      }
    }
  }
  return thinkingShuffle(items, rng);
}

function buildExprPrompts(
  candidates: readonly QuestionAskerCandidate<Unit08ExprCandidatePayload>[]
): QuestionAskerPrompt[] {
  const defs: Array<{ id: string; text: string; test: (p: Unit08ExprCandidatePayload) => boolean }> = [
    {
      id: 'u8-q-parens',
      text: '算式裡面有括號 ( ) 嗎？',
      test: (p) => p.expr.parens !== 'none',
    },
    {
      id: 'u8-q-first-right',
      text: '第一步要先算「右邊」嗎？',
      test: (p) => p.firstSide === 'right',
    },
    {
      id: 'u8-q-first-md',
      text: '第一步要先算乘法 × 或除法 ÷ 嗎？',
      test: (p) => p.firstIsMulDiv,
    },
    {
      id: 'u8-q-has-sub',
      text: '算式裡面有減法 － 嗎？',
      test: (p) => p.expr.op1 === '-' || p.expr.op2 === '-',
    },
    {
      id: 'u8-q-has-md',
      text: '算式裡面有乘法 × 或除法 ÷ 嗎？',
      test: (p) => isMulDiv(p.expr.op1) || isMulDiv(p.expr.op2),
    },
    {
      id: 'u8-q-parens-matter',
      text: '有括號，且拿掉括號後答案會變嗎？',
      test: (p) => p.parensChangeResult,
    },
    {
      id: 'u8-q-gt-50',
      text: '最後算出的答案大於 50 嗎？',
      test: (p) => p.finalResult > 50,
    },
    {
      id: 'u8-q-gt-70',
      text: '最後算出的答案大於 70 嗎？',
      test: (p) => p.finalResult > 70,
    },
    {
      id: 'u8-q-even',
      text: '最後算出的答案是雙數（偶數）嗎？',
      test: (p) => p.finalResult % 2 === 0,
    },
  ];

  return defs.map((d) => ({
    id: d.id,
    text: d.text,
    truthByCandidateId: Object.fromEntries(candidates.map((c) => [c.id, d.test(c.payload)])),
  }));
}

/** 生成第 8 單元《整數四則計算》【3 問猜真相】題目（卡片絕不偷印結果） */
export function generateUnit08QuestionAsker(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  skinOptions?: U8ThinkingSkinOptions
): Unit08QuestionAskerQuestion {
  const skin = skinOptions?.skinId
    ? U8_SKIN_MAP[skinOptions.skinId]
    : pickNextStorySkin(U8_STORY_SKINS, skinOptions?.excludeSkinId, rng);

  const [question] = generateFreshProcedural<Unit08QuestionAskerQuestion>({
    deckKey: 'math-4a-unit08:stage5:qa',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 28,
    getSignature: (q) => q.signature,
    generator: (r) => {
      for (let attempt = 0; attempt < 120; attempt++) {
        const exprs = sampleSixExpressions(r);
        if (exprs.length !== 6) continue;
        const candidates: QuestionAskerCandidate<Unit08ExprCandidatePayload>[] = exprs.map(
          (payload, idx) => ({
            id: `u8-qa-c-${idx}`,
            code: CARD_CODES[idx],
            label: payload.exprText,
            payload,
          })
        );
        const candIds = candidates.map((c) => c.id);
        const target = thinkingPickOne(candidates, r);
        const selected = selectSolvableQuestionSet(
          candIds,
          buildExprPrompts(candidates),
          target.id,
          r,
          5
        );
        if (!selected) continue;

        const sig = `u8-qa-${exprs.map((e) => e.exprText).sort().join('|')}-t-${target.payload.exprText}`;
        return {
          kind: 'question_asker' as const,
          id: sig,
          signature: sig,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}從 6 張兩步驟併式藏了 1 張，3 問內鎖定！`,
          themeBadge: skin.qaThemeBadge,
          themeTitle: skin.qaThemeTitle,
          maxQuestions: 3,
          candidates,
          questions: selected.questions,
          targetId: target.id,
          witnessQuestionIds: selected.witnessQuestionIds,
          revealSummary: `秘密${skin.qaCardTerm}是「${target.code}：${target.payload.exprText}（＝ ${target.payload.finalResult}）」！`,
        };
      }

      const fallbackRaw: TwoStepExpression[] = [
        { a: 60, op1: '-', b: 20, op2: '+', c: 15, parens: 'none' },
        { a: 60, op1: '-', b: 20, op2: '+', c: 15, parens: 'right' },
        { a: 80, op1: '-', b: 8, op2: '*', c: 5, parens: 'none' },
        { a: 25, op1: '+', b: 9, op2: '*', c: 4, parens: 'none' },
        { a: 12, op1: '+', b: 8, op2: '*', c: 4, parens: 'left' },
        { a: 12, op1: '*', b: 5, op2: '+', c: 11, parens: 'left' },
      ];
      const exprs = thinkingShuffle(
        fallbackRaw.map((e) => analyzeExpr(e)!),
        r
      );
      const candidates = exprs.map((payload, idx) => ({
        id: `u8-qa-c-${idx}`,
        code: CARD_CODES[idx],
        label: payload.exprText,
        payload,
      }));
      const target = candidates[0];
      const selected = selectSolvableQuestionSet(
        candidates.map((c) => c.id),
        buildExprPrompts(candidates),
        target.id,
        r,
        5
      )!;
      const sig = `u8-qa-fb-${target.payload.exprText}`;
      return {
        kind: 'question_asker' as const,
        id: sig,
        signature: sig,
        skinId: skin.id,
        storyContext: `${skin.worldLabel}從 6 張兩步驟併式藏了 1 張，3 問內鎖定！`,
        themeBadge: skin.qaThemeBadge,
        themeTitle: skin.qaThemeTitle,
        maxQuestions: 3,
        candidates,
        questions: selected.questions,
        targetId: target.id,
        witnessQuestionIds: selected.witnessQuestionIds,
        revealSummary: `秘密${skin.qaCardTerm}是「${target.code}：${target.payload.exprText}（＝ ${target.payload.finalResult}）」！`,
      };
    },
  });
  return question;
}

/** 6 種第 8 單元動態隨機矛盾模板（無負數、除法必整除、雙見證世界驗證） */
export function generateUnit08ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  skinOptions?: U8ThinkingSkinOptions
): Unit08ContradictionCourtQuestion {
  const skin = skinOptions?.skinId
    ? U8_SKIN_MAP[skinOptions.skinId]
    : pickNextStorySkin(U8_STORY_SKINS, skinOptions?.excludeSkinId, rng);

  const templatePool: readonly {
    templateId: string;
    build: (r: ThinkingRngFn) => Unit08ContradictionCourtQuestion;
  }[] = [
    // 模板 1：A - B × C（無括號） vs 第一步先算 A - B
    {
      templateId: 'u8_sub_mul_order',
      build: (r) => {
        const b = thinkingRandInt(4, 12, r);
        const c = thinkingRandInt(2, 6, r);
        const a = b * c + thinkingRandInt(12, 48, r);
        const exprText = `${a} － ${b} × ${c}`;
        const correctVal = a - b * c;
        const wrongVal = (a - b) * c;

        interface World {
          hasParensLeft: boolean;
          firstIsSub: boolean;
          isTwoStep: boolean;
          hasSubAndMul: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => !w.hasParensLeft && !w.firstIsSub },
            { id: 'c2', satisfies: (w) => w.firstIsSub },
            { id: 'n1', satisfies: (w) => w.isTwoStep },
            { id: 'n2', satisfies: (w) => w.hasSubAndMul },
          ],
          ['c1', 'c2'],
          { hasParensLeft: false, firstIsSub: false, isTwoStep: true, hasSubAndMul: true },
          { hasParensLeft: true, firstIsSub: true, isTwoStep: true, hasSubAndMul: true },
          [{ hasParensLeft: false, firstIsSub: true, isTwoStep: true, hasSubAndMul: true }]
        );
        const sig = `u8-cc-submul-${a}-${b}-${c}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u8_sub_mul_order',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：加減乘混合算式打架了！`,
          rawClues: [
            { id: 'c1', speaker: '官方計分單', text: `原本的算式是 ${exprText}（裡面沒有括號）。` },
            { id: 'c2', speaker: '現場紀錄員', text: `照四則規則，第一步要先算 ${a} － ${b}，再乘 ${c}！` },
            { id: 'n1', speaker: '核對組', text: '這是一道正整數的兩步驟併式。' },
            { id: 'n2', speaker: '符號核對', text: '算式裡同時出現了減號「－」和乘號「×」。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `沒有括號時要「先乘除後加減」！必須先算 ${b} × ${c}（正確答案 ${correctVal}），先減會錯算成 ${wrongVal}！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '只要算式同時有減法和乘法，就一定要由左而右先算減法。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `先算 ${a} － ${b} 和先算 ${b} × ${c} 得到的答案其實會一樣。`,
            },
          ],
          resolutionSummary: `無括號的 ${exprText} 必須先乘後減，不能先算 ${a} － ${b}！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}查驗混合算式紀錄，揪出打架的兩條！`,
        };
      },
    },

    // 模板 2：同級 A - B + C（無括號） vs 先算右邊 B + C
    {
      templateId: 'u8_same_level_right_first',
      build: (r) => {
        const b = thinkingRandInt(12, 28, r);
        const c = thinkingRandInt(8, 22, r);
        const a = b + c + thinkingRandInt(15, 40, r);
        const correctVal = a - b + c;
        const wrongVal = a - (b + c);

        interface World {
          hasParensRight: boolean;
          firstRightAdd: boolean;
          onlyAddSub: boolean;
          positiveResult: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => !w.hasParensRight && !w.firstRightAdd },
            { id: 'c2', satisfies: (w) => w.firstRightAdd },
            { id: 'n1', satisfies: (w) => w.onlyAddSub },
            { id: 'n2', satisfies: (w) => w.positiveResult },
          ],
          ['c1', 'c2'],
          { hasParensRight: false, firstRightAdd: false, onlyAddSub: true, positiveResult: true },
          { hasParensRight: true, firstRightAdd: true, onlyAddSub: true, positiveResult: true },
          [{ hasParensRight: false, firstRightAdd: true, onlyAddSub: true, positiveResult: true }]
        );
        const sig = `u8-cc-same-${a}-${b}-${c}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u8_same_level_right_first',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：${skin.ccUnitName}加減順序打架！`,
          rawClues: [
            { id: 'c1', speaker: '盤點紀錄', text: `原本算式是 ${a} － ${b} ＋ ${c}（沒有任何括號）。` },
            { id: 'c2', speaker: '計分助理', text: `為了好算，要先算 ${b} ＋ ${c}，再用 ${a} 去減掉它！` },
            { id: 'n1', speaker: '符號檢查', text: '這道算式裡只有加法和減法。' },
            { id: 'n2', speaker: '組長覆核', text: '算完的結果一定是一個正整數。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `只有加減且沒括號要「由左而右」算（${correctVal}）；先算 ${b} ＋ ${c} 再減會變成把 ${c} 也扣掉（${wrongVal}）！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '加法永遠比減法大，所以不管順序都要先算加法。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: '算式裡只有加減法時，永遠會算出負數。',
            },
          ],
          resolutionSummary: `同級加減無括號必須由左而右算，${a} － ${b} ＋ ${c} ≠ ${a} － (${b} ＋ ${c})！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}核對同級加減順序，找出互相衝突的兩條！`,
        };
      },
    },

    // 模板 3：套餐括號 (p1 + p2) × k vs 漏括號 p1 + p2 × k 宣稱同價
    {
      templateId: 'u8_combo_missing_parens',
      build: (r) => {
        const p1 = thinkingPickOne([35, 45, 50, 60], r);
        const p2 = thinkingPickOne([20, 25, 30], r);
        const k = thinkingPickOne([3, 4, 5], r);
        const rightTotal = (p1 + p2) * k;
        const wrongTotal = p1 + p2 * k;

        interface World {
          comboCountForRice: number;
          totalEqualsWrong: boolean;
          ricePrice: number;
          drinkCount: number;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => w.comboCountForRice === k && !w.totalEqualsWrong },
            { id: 'c2', satisfies: (w) => w.totalEqualsWrong },
            { id: 'n1', satisfies: (w) => w.ricePrice === p1 },
            { id: 'n2', satisfies: (w) => w.drinkCount === k },
          ],
          ['c1', 'c2'],
          { comboCountForRice: k, totalEqualsWrong: false, ricePrice: p1, drinkCount: k },
          { comboCountForRice: 1, totalEqualsWrong: true, ricePrice: p1, drinkCount: k },
          [{ comboCountForRice: k, totalEqualsWrong: true, ricePrice: p1, drinkCount: k }]
        );
        const sig = `u8-cc-paren-${p1}-${p2}-${k}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u8_combo_missing_parens',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：套組結帳括號紀錄打架！`,
          rawClues: [
            {
              id: 'c1',
              speaker: '採購單',
              text: `買 ${k} 組套組（每組 1 份 ${p1} 元${skin.ccComboItemA}和 1 份 ${p2} 元${skin.ccComboItemB}），列式 (${p1} ＋ ${p2}) × ${k}。`,
            },
            {
              id: 'c2',
              speaker: '結帳人員',
              text: `把括號拿掉改成 ${p1} ＋ ${p2} × ${k} 來結帳，總金額會一模一樣！`,
            },
            { id: 'n1', speaker: '價目表', text: `單買 1 份${skin.ccComboItemA}的定價是 ${p1} 元。` },
            { id: 'n2', speaker: '出貨清單', text: `這筆訂單總共裝了 ${k} 份${skin.ccComboItemB}。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `拿掉括號只會算到 1 份${skin.ccComboItemA}和 ${k} 份${skin.ccComboItemB}（${wrongTotal} 元），少了 ${k - 1} 份，跟 ${rightTotal} 元不同！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '括號只是用來讓算式看起來比較整齊，拿掉絕對不會影響答案。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `(${p1} ＋ ${p2}) × ${k} 應該要先算 ${p2} × ${k} 再加 ${p1}。`,
            },
          ],
          resolutionSummary: `套組打包必須保留括號，(${p1} ＋ ${p2}) × ${k} ＝ ${rightTotal} 元，與 ${wrongTotal} 元不同！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}檢查套組括號併式，揪出矛盾的兩張卡！`,
        };
      },
    },

    // 模板 4：A + B ÷ C（無括號） vs 誤先加再除的結果
    {
      templateId: 'u8_add_div_wrong_total',
      build: (r) => {
        const c = thinkingPickOne([2, 3, 4, 5], r);
        const qa = thinkingRandInt(4, 12, r);
        const qb = thinkingRandInt(3, 10, r);
        const a = c * qa;
        const b = c * qb;
        const correctVal = a + qb;
        const wrongVal = qa + qb;

        interface World {
          result: number;
          divExact: boolean;
          noParens: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => w.noParens && w.result === correctVal },
            { id: 'c2', satisfies: (w) => w.result === wrongVal },
            { id: 'n1', satisfies: (w) => w.divExact },
            { id: 'n2', satisfies: (w) => w.noParens || !w.noParens },
          ],
          ['c1', 'c2'],
          { result: correctVal, divExact: true, noParens: true },
          { result: wrongVal, divExact: true, noParens: false },
          [{ result: wrongVal, divExact: true, noParens: true }]
        );
        const sig = `u8-cc-adddiv-${a}-${b}-${c}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u8_add_div_wrong_total',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：平分計算單的答案打架了！`,
          rawClues: [
            { id: 'c1', speaker: '官方題卡', text: `沒有括號的算式 ${a} ＋ ${b} ÷ ${c} 照規則計算。` },
            { id: 'c2', speaker: '計算小單', text: `我算完這張題卡，最後的正確答案是 ${wrongVal}！` },
            { id: 'n1', speaker: '驗算筆記', text: `${b} ÷ ${c} 可以剛好完全整除，沒有餘數。` },
            { id: 'n2', speaker: '檢核員', text: '題卡裡的每個數字都是正整數。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `沒有括號要先算除法 ${b} ÷ ${c} ＝ ${qb}，再加 ${a} 得 ${correctVal}；${wrongVal} 是誤先算 (${a} ＋ ${b}) 再除！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: `因為 ${a} ＋ ${b} 剛好也能被 ${c} 整除，所以應該先算加法。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `${b} ÷ ${c} 不能先算，因為除號排在加號的右邊。`,
            },
          ],
          resolutionSummary: `無括號要先算除法 ${b} ÷ ${c} ＝ ${qb}，再加 ${a} 等於 ${correctVal}，不是 ${wrongVal}！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}覆核加除混合單，找出打架的兩條線索！`,
        };
      },
    },

    // 模板 5：同級 A ÷ B × C（無括號） vs 先算右邊 B × C
    {
      templateId: 'u8_div_mult_right_first',
      build: (r) => {
        const b = thinkingPickOne([2, 3, 4], r);
        const c = thinkingPickOne([2, 3, 4], r);
        const k = thinkingRandInt(2, 5, r);
        const a = b * c * k;
        const correctVal = (a / b) * c;
        const wrongVal = k;

        interface World {
          hasRightParens: boolean;
          firstIsRightMul: boolean;
          onlyMulDiv: boolean;
          exactDiv: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => !w.hasRightParens && !w.firstIsRightMul },
            { id: 'c2', satisfies: (w) => w.firstIsRightMul },
            { id: 'n1', satisfies: (w) => w.onlyMulDiv },
            { id: 'n2', satisfies: (w) => w.exactDiv },
          ],
          ['c1', 'c2'],
          { hasRightParens: false, firstIsRightMul: false, onlyMulDiv: true, exactDiv: true },
          { hasRightParens: true, firstIsRightMul: true, onlyMulDiv: true, exactDiv: true },
          [{ hasRightParens: false, firstIsRightMul: true, onlyMulDiv: true, exactDiv: true }]
        );
        const sig = `u8-cc-divmul-${a}-${b}-${c}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u8_div_mult_right_first',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：${skin.ccUnitName}乘除順序打架！`,
          rawClues: [
            { id: 'c1', speaker: '作業工單', text: `沒有括號的算式是 ${a} ÷ ${b} × ${c}。` },
            { id: 'c2', speaker: '分裝記錄員', text: `乘法比除法優先，所以必須先算右邊的 ${b} × ${c}，得到結果 ${wrongVal}！` },
            { id: 'n1', speaker: '符號檢查', text: '這道算式只包含除法「÷」與乘法「×」。' },
            { id: 'n2', speaker: '庫存表', text: `${a} 除以 ${b} 可以剛好整除沒有餘數。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `乘除是同一級！沒括號要「由左而右」先算 ${a} ÷ ${b} 再乘 ${c}（得 ${correctVal}），不是先算右邊得 ${wrongVal}！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '乘法一定永遠比除法先算，就算沒有括號也要先乘再除。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `只要 ${a} 能被 ${b} 整除，兩種順序算出來就會一樣。`,
            },
          ],
          resolutionSummary: `乘除同級無括號必須由左而右算，${a} ÷ ${b} × ${c} ＝ ${correctVal}！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}比對乘除同級紀錄，找出矛盾的兩張卡！`,
        };
      },
    },

    // 模板 6：先減再平分 (A - B) ÷ C vs 沒加括號宣稱先算減法
    {
      templateId: 'u8_remain_div_parens',
      build: (r) => {
        const c = thinkingPickOne([2, 3, 4, 5], r);
        const per = thinkingRandInt(5, 12, r);
        const b = c * thinkingRandInt(2, 5, r);
        const a = b + per * c;
        const rightAns = per;
        const wrongAns = a - b / c;

        interface World {
          hasLeftParens: boolean;
          result: number;
          isTwoStep: boolean;
          exactDiv: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => !w.hasLeftParens && w.result === wrongAns },
            { id: 'c2', satisfies: (w) => w.result === rightAns },
            { id: 'n1', satisfies: (w) => w.isTwoStep },
            { id: 'n2', satisfies: (w) => w.exactDiv },
          ],
          ['c1', 'c2'],
          { hasLeftParens: false, result: wrongAns, isTwoStep: true, exactDiv: true },
          { hasLeftParens: true, result: rightAns, isTwoStep: true, exactDiv: true },
          [{ hasLeftParens: false, result: rightAns, isTwoStep: true, exactDiv: true }]
        );
        const sig = `u8-cc-remdiv-${a}-${b}-${c}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u8_remain_div_parens',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：分配括號紀錄打架了！`,
          rawClues: [
            { id: 'c1', speaker: '公告算式板', text: `看板上寫的是沒有括號的 ${a} － ${b} ÷ ${c}。` },
            { id: 'c2', speaker: '物資驗算單', text: `這道看板算式照規則算出來的正確答案是 ${rightAns}！` },
            { id: 'n1', speaker: '調度備註', text: '這是一道包含減號和除號的兩步驟算式。' },
            { id: 'n2', speaker: '清點員', text: '式子裡的除法都可以整除，沒有小數或餘數。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `沒有括號要先算 ${b} ÷ ${c} ＝ ${b / c}，結果是 ${wrongAns}；想先扣掉 ${b} 再平分得到 ${rightAns} 必須加括號 (${a} － ${b}) ÷ ${c}！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '減號排在除號左邊，所以不加括號也會先算減法。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `不管有沒有括號，${a} － ${b} ÷ ${c} 算出來的答案都是 ${rightAns}。`,
            },
          ],
          resolutionSummary: `想先減再除必須加括號 (${a} － ${b}) ÷ ${c} ＝ ${rightAns}，無括號會先算除法！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}核對先減再除紀錄，揪出矛盾的兩張！`,
        };
      },
    },
  ];

  const [question] = generateFreshProcedural<Unit08ContradictionCourtQuestion>({
    deckKey: 'math-4a-unit08:stage5:cc',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 24,
    getSignature: (q) => q.signature,
    generator: (r) => {
      const [chosen] = drawFreshItems({
        deckKey: 'math-4a-unit08:stage5:cc:templates',
        pool: templatePool,
        getId: (t) => t.templateId,
        count: 1,
        rng: r,
      });
      return chosen.build(r);
    },
  });
  return question;
}
