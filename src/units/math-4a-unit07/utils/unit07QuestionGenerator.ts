import {
  composeStage5DynamicRound,
  type ContradictionCourtQuestion,
  type Stage5PoolOptions,
} from '../../../components/thinking';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';
import {
  generateUnit07ContradictionCourt,
  generateUnit07QuestionAsker,
  type Unit07QuestionAskerQuestion,
} from './unit07ThinkingGenerators';
import {
  addCentis,
  cmToCompoundMeters,
  compareCentis,
  formatCentis,
  formatOneDecimalCentis,
  parseDecimalInputToCentis,
  parseWholeIntInput,
  splitCentis,
  subCentis,
  toCentis,
} from '../../../utils/decimalMath';

export type Unit07RngFn = () => number;

function randInt(min: number, max: number, rng: Unit07RngFn): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pickOne<T>(items: readonly T[], rng: Unit07RngFn): T {
  return items[Math.floor(rng() * items.length)];
}

function shuffle<T>(items: readonly T[], rng: Unit07RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistinct<T>(
  deckKey: string,
  generator: (r: Unit07RngFn) => T,
  signatureOf: (item: T) => string,
  avoidSignatures: Set<string>,
  rng: Unit07RngFn,
  maxAttempts: number = 32
): T {
  const [picked] = generateFreshProcedural<T>({
    deckKey,
    count: 1,
    generator: (r) => generator(r),
    getSignature: signatureOf,
    prevSignatures: avoidSignatures,
    maxAttemptsPerItem: maxAttempts,
    rng,
  });
  return picked;
}

const U7_S1_PURE_STORIES: readonly { id: string; build: (display: string) => string }[] = [
  { id: 'f1', build: (d) => `F1 計時晶片需要設定為 ${d} 秒！請點亮對應的 1 整塊、0.1 能量條與 0.01 微晶格！` },
  { id: 'baseball', build: (d) => `棒球場紅外線測速儀記錄球差為 ${d} 秒，請點亮對應的位值晶片！` },
  { id: 'starfox', build: (d) => `星狐訓練營的反應雷達目標是 ${d} 秒，請親手組裝出正確晶片！` },
  { id: 'baking', build: (d) => `烘焙電子秤顯示香料重量為 ${d} 公斤，請用位值方塊排出這個二位小數！` },
  { id: 'market', build: (d) => `採買紀錄單上的精密重量標記為 ${d} 公斤，請點亮對應的 1、0.1 與 0.01 晶片！` },
];

const U7_S1_ZERO_TENTHS_STORIES: readonly { id: string; build: (display: string) => string }[] = [
  { id: 'f1', build: (d) => `這段賽道計時基準是 ${d} 秒！請注意看每個位值，親手點亮正確的晶片組！` },
  { id: 'baseball', build: (d) => `本壘衝刺碼表顯示 ${d} 秒，注意十分位數字，組裝出對應的晶片！` },
  { id: 'starfox', build: (d) => `星狐飛行器懸停測試時間為 ${d} 秒，請點亮正確的整塊與微晶格！` },
  { id: 'baking', build: (d) => `烘焙師秤出奶油重 ${d} 公斤，請看清每個位值並點亮對應晶片！` },
  { id: 'market', build: (d) => `市集採買的水果籃重 ${d} 公斤，請點亮對應的 1、0.1 與 0.01 方塊！` },
];

const U7_S1_GENERAL_STORIES: readonly { id: string; build: (display: string) => string }[] = [
  { id: 'f1', build: (d) => `請組裝出 ${d} 秒的賽道感應晶片（滿 10 格會自動進位成上一層喔）！` },
  { id: 'baseball', build: (d) => `棒球投手牽制動作耗時 ${d} 秒，請點亮對應的位值晶片組！` },
  { id: 'starfox', build: (d) => `星狐營地衝刺賽紀錄為 ${d} 秒，請依位值組出這組計時晶片！` },
  { id: 'baking', build: (d) => `烘焙坊發酵麵團重 ${d} 公斤，請點亮正確的 1、0.1 與 0.01 積木！` },
  { id: 'market', build: (d) => `日常採買的米袋標示 ${d} 公斤，請用位值晶片組出這個小數！` },
];

/* ============================================================================
 * 關卡 1：計時晶片組裝台（每輪 3 題：純二位小數 0.0X、帶個位 0 佔位 A.0B、一般二位小數）
 * ========================================================================== */

export type Stage1ChipKind = 'pure_hundredths' | 'zero_tenths_with_ones' | 'general_two_dp';

export interface Stage1ChipQuestion {
  id: string;
  signature: string;
  kind: Stage1ChipKind;
  targetCentis: number;
  targetDisplay: string;
  promptText: string;
}

export interface Stage1ChipEvaluation {
  passed: boolean;
  userCentis: number;
  hint?: string;
}

export function generateUnit07Stage1Round(
  rng: Unit07RngFn = Math.random,
  avoidSignatures: Set<string> = new Set()
): Stage1ChipQuestion[] {
  const used = new Set(avoidSignatures);

  const [pureStory] = drawFreshItems({
    deckKey: 'math-4a-unit07:stage1:pure-story',
    pool: U7_S1_PURE_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
  const qPure = pickDistinct<Stage1ChipQuestion>(
    'math-4a-unit07:stage1:pure',
    (r) => {
      const h = randInt(2, 9, r);
      const centis = toCentis(0, 0, h);
      const display = formatCentis(centis, { fixedTwo: true });
      return {
        id: 'u7-s1-pure',
        signature: `s1-pure-${centis}`,
        kind: 'pure_hundredths',
        targetCentis: centis,
        targetDisplay: display,
        promptText: pureStory.build(display),
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qPure.signature);

  const [ztStory] = drawFreshItems({
    deckKey: 'math-4a-unit07:stage1:zt-story',
    pool: U7_S1_ZERO_TENTHS_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
  const qZeroTenths = pickDistinct<Stage1ChipQuestion>(
    'math-4a-unit07:stage1:zero-tenths',
    (r) => {
      const ones = randInt(1, 3, r);
      const h = randInt(1, 9, r);
      const centis = toCentis(ones, 0, h);
      const display = formatCentis(centis, { fixedTwo: true });
      return {
        id: 'u7-s1-zero-tenths',
        signature: `s1-zt-${centis}`,
        kind: 'zero_tenths_with_ones',
        targetCentis: centis,
        targetDisplay: display,
        promptText: ztStory.build(display),
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qZeroTenths.signature);

  const [genStory] = drawFreshItems({
    deckKey: 'math-4a-unit07:stage1:gen-story',
    pool: U7_S1_GENERAL_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
  const qGeneral = pickDistinct<Stage1ChipQuestion>(
    'math-4a-unit07:stage1:general',
    (r) => {
      const ones = randInt(1, 3, r);
      const t = randInt(1, 8, r);
      const h = randInt(1, 9, r);
      const centis = toCentis(ones, t, h);
      const display = formatCentis(centis, { fixedTwo: true });
      return {
        id: 'u7-s1-general',
        signature: `s1-gen-${centis}`,
        kind: 'general_two_dp',
        targetCentis: centis,
        targetDisplay: display,
        promptText: genStory.build(display),
      };
    },
    (q) => q.signature,
    used,
    rng
  );

  return shuffle([qPure, qZeroTenths, qGeneral], rng).map((q, idx) => ({
    ...q,
    id: `u7-s1-q${idx + 1}`,
  }));
}

export function evaluateStage1Chips(
  question: Stage1ChipQuestion,
  ones: number,
  tenths: number,
  hundredths: number
): Stage1ChipEvaluation {
  const userCentis = toCentis(ones, tenths, hundredths);
  if (userCentis === question.targetCentis) {
    return { passed: true, userCentis };
  }

  const target = splitCentis(question.targetCentis);
  if (userCentis === 0) {
    return {
      passed: false,
      userCentis,
      hint: '晶片還沒點亮喔！試著點擊 1 整塊、0.1 能量條或 0.01 微晶格來拼出目標數字！',
    };
  }

  if (target.tenths === 0 && tenths === target.hundredths && hundredths === 0) {
    return {
      passed: false,
      userCentis,
      hint: `小心 0 佔位陷阱！${question.targetDisplay} 的「${target.hundredths}」是在小數點後第二位的「百分位（0.01 微晶格）」，不是十分位（0.1 能量條）喔！`,
    };
  }

  if (ones !== target.whole) {
    return {
      passed: false,
      userCentis,
      hint: `先看小數點左邊的「個位」：${question.targetDisplay} 需要幾塊完整的「1 整塊」呢？`,
    };
  }

  if (tenths !== target.tenths) {
    return {
      passed: false,
      userCentis,
      hint: `個位對囉！再檢查看看小數點右邊第一位「十分位（0.1 能量條）」需要幾條才符合 ${question.targetDisplay}！`,
    };
  }

  return {
    passed: false,
    userCentis,
    hint: `個位和十分位都對囉！再仔細數一數「百分位（0.01 微晶格）」亮了幾顆，要剛好對上 ${question.targetDisplay}！`,
  };
}

/* ============================================================================
 * 關卡 2：賽車整備捲尺站（每輪 3 題：0 佔位 cm->m、一位小數 m->cm、複名數轉小數）
 * ========================================================================== */

export type Stage2ConversionKind =
  | 'cm_to_m_zero_placeholder'
  | 'one_dp_m_to_cm'
  | 'compound_to_m';

export interface Stage2TapeQuestion {
  id: string;
  signature: string;
  kind: Stage2ConversionKind;
  givenText: string;
  answerUnit: 'm' | 'cm';
  /** 目標長度（統一以公分 / centis 儲存，例如 108 公分 = 1.08 公尺 = 108） */
  targetCentis: number;
  partName: string;
  promptText: string;
}

export interface Stage2TapeEvaluation {
  passed: boolean;
  /** 若輸入合法，換算成公分（centis）供捲尺並列比對顯示 */
  userCentis: number | null;
  hint?: string;
}

const U7_S2_CM_M_STORIES: readonly { id: string; partName: string; build: (cm: number) => string }[] = [
  { id: 'f1', partName: '碳纖尾翼寬度', build: (c) => `整備單寫著碳纖尾翼寬度是 ${c} 公分，換算成「公尺」該填多少呢？` },
  { id: 'baseball', partName: '棒球場打擊區寬度', build: (c) => `球場整備單寫著打擊區標線長 ${c} 公分，換算成「公尺」是多少？` },
  { id: 'starfox', partName: '星狐機翼天線', build: (c) => `星狐訓練營的機翼天線長 ${c} 公分，換算成「公尺」該填多少？` },
  { id: 'baking', partName: '長條烘焙烤盤台', build: (c) => `烘焙坊長條工作台寬 ${c} 公分，寫成「公尺」的小數是多少？` },
  { id: 'market', partName: '緞帶包裝長度', build: (c) => `採買禮盒需要剪下 ${c} 公分的緞帶，換算成「公尺」是多少？` },
];

const U7_S2_M_CM_STORIES: readonly { id: string; partName: string; build: (m: string) => string }[] = [
  { id: 'f1', partName: '前鼻翼總寬', build: (m) => `賽車前鼻翼規格是 ${m} 公尺，換算成「公分」是多少公分？` },
  { id: 'baseball', partName: '牛棚投球墊長', build: (m) => `棒球場牛棚投球墊長 ${m} 公尺，換算成「公分」是多少公分？` },
  { id: 'starfox', partName: '星狐跳遠起跳線', build: (m) => `星狐訓練營跳遠起跳線寬 ${m} 公尺，換算成「公分」是多少？` },
  { id: 'baking', partName: '桿麵長桌長度', build: (m) => `烘焙坊桿麵長桌長度是 ${m} 公尺，換算成「公分」是多少？` },
  { id: 'market', partName: '彩帶佈置長度', build: (m) => `文具店買的彩帶長 ${m} 公尺，換算成「公分」是多少公分？` },
];

const U7_S2_COMP_STORIES: readonly {
  id: string;
  partName: string;
  build: (m: number, cm: number) => string;
}[] = [
  { id: 'f1', partName: '底板擾流條長度', build: (m, c) => `技師量出底板擾流條長 ${m} 公尺 ${c} 公分，寫成「公尺」的小數是多少？` },
  { id: 'baseball', partName: '界外區護墊長', build: (m, c) => `棒球場界外護墊長 ${m} 公尺 ${c} 公分，寫成「公尺」的小數是多少？` },
  { id: 'starfox', partName: '星狐平衡木長', build: (m, c) => `星狐營地平衡木量出 ${m} 公尺 ${c} 公分，寫成「公尺」是多少？` },
  { id: 'baking', partName: '麵包陳列架寬', build: (m, c) => `烘焙坊麵包陳列架寬 ${m} 公尺 ${c} 公分，寫成「公尺」是多少？` },
  { id: 'market', partName: '書桌布套長度', build: (m, c) => `家裡採買的桌布長 ${m} 公尺 ${c} 公分，寫成「公尺」的小數是多少？` },
];

export function generateUnit07Stage2Round(
  rng: Unit07RngFn = Math.random,
  avoidSignatures: Set<string> = new Set()
): Stage2TapeQuestion[] {
  const used = new Set(avoidSignatures);

  const [s1] = drawFreshItems({
    deckKey: 'math-4a-unit07:stage2:cm-m-story',
    pool: U7_S2_CM_M_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
  const qCmToM = pickDistinct<Stage2TapeQuestion>(
    'math-4a-unit07:stage2:cm-m',
    (r) => {
      const meters = randInt(1, 3, r);
      const remCm = randInt(2, 9, r);
      const totalCm = meters * 100 + remCm;
      return {
        id: 'u7-s2-cm-m',
        signature: `s2-cmm-${totalCm}`,
        kind: 'cm_to_m_zero_placeholder',
        givenText: `${totalCm} 公分`,
        answerUnit: 'm',
        targetCentis: totalCm,
        partName: s1.partName,
        promptText: s1.build(totalCm),
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qCmToM.signature);

  const [s2] = drawFreshItems({
    deckKey: 'math-4a-unit07:stage2:m-cm-story',
    pool: U7_S2_M_CM_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
  const qOneDpToCm = pickDistinct<Stage2TapeQuestion>(
    'math-4a-unit07:stage2:m-cm',
    (r) => {
      const meters = randInt(1, 3, r);
      const tenths = randInt(1, 9, r);
      const centis = toCentis(meters, tenths, 0);
      const givenM = formatOneDecimalCentis(centis);
      return {
        id: 'u7-s2-m-cm',
        signature: `s2-mcm-${centis}`,
        kind: 'one_dp_m_to_cm',
        givenText: `${givenM} 公尺`,
        answerUnit: 'cm',
        targetCentis: centis,
        partName: s2.partName,
        promptText: s2.build(givenM),
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qOneDpToCm.signature);

  const [s3] = drawFreshItems({
    deckKey: 'math-4a-unit07:stage2:comp-story',
    pool: U7_S2_COMP_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
  const qCompound = pickDistinct<Stage2TapeQuestion>(
    'math-4a-unit07:stage2:compound',
    (r) => {
      const meters = randInt(1, 3, r);
      const useSingleDigitCm = r() < 0.65;
      const remCm = useSingleDigitCm ? randInt(2, 9, r) : randInt(12, 95, r);
      const totalCm = meters * 100 + remCm;
      const comp = cmToCompoundMeters(totalCm);
      return {
        id: 'u7-s2-compound',
        signature: `s2-comp-${totalCm}`,
        kind: 'compound_to_m',
        givenText: `${comp.meters} 公尺 ${comp.cm} 公分`,
        answerUnit: 'm',
        targetCentis: totalCm,
        partName: s3.partName,
        promptText: s3.build(comp.meters, comp.cm),
      };
    },
    (q) => q.signature,
    used,
    rng
  );

  return shuffle([qCmToM, qOneDpToCm, qCompound], rng).map((q, idx) => ({
    ...q,
    id: `u7-s2-q${idx + 1}`,
  }));
}

export function evaluateStage2Tape(
  question: Stage2TapeQuestion,
  rawInput: string
): Stage2TapeEvaluation {
  if (question.answerUnit === 'cm') {
    const parsedCm = parseWholeIntInput(rawInput);
    if (parsedCm === null) {
      return {
        passed: false,
        userCentis: null,
        hint: '請先用數字鍵盤輸入整數公分數再送出喔！',
      };
    }
    if (parsedCm === question.targetCentis) {
      return { passed: true, userCentis: parsedCm };
    }
    const target = splitCentis(question.targetCentis);
    if (parsedCm === target.whole * 10 + target.tenths) {
      return {
        passed: false,
        userCentis: parsedCm,
        hint: `零件裁太短裝不上啦！1 公尺＝100 公分、0.1 公尺＝10 公分，${question.givenText} 是 ${target.whole}00 公分再加上 ${target.tenths}0 公分喔！`,
      };
    }
    const dir = parsedCm > question.targetCentis ? '太長卡住車架了' : '太短裝不到固定孔';
    return {
      passed: false,
      userCentis: parsedCm,
      hint: `比對捲尺看看：你裁的 ${parsedCm} 公分${dir}！記得 1 公尺＝100 公分、0.1 公尺＝10 公分再算一次！`,
    };
  }

  // answerUnit === 'm'
  const parsedM = parseDecimalInputToCentis(rawInput);
  if (!parsedM.valid) {
    return {
      passed: false,
      userCentis: null,
      hint:
        parsedM.reason === 'too_many_decimals'
          ? '公尺換算成二位小數最多只要寫到小數點後兩位（百分位）喔！'
          : '請先輸入正確的小數（例如 1.08 或 2.45）再檢驗喔！',
    };
  }

  if (parsedM.centis === question.targetCentis) {
    return { passed: true, userCentis: parsedM.centis };
  }

  const target = splitCentis(question.targetCentis);
  // 經典迷思：108 公分（或 1 公尺 8 公分）錯寫成 1.8 公尺（180 公分）
  if (
    target.tenths === 0 &&
    parsedM.centis === toCentis(target.whole, target.hundredths, 0)
  ) {
    return {
      passed: false,
      userCentis: parsedM.centis,
      hint: `尾翼太長裝不上啦！你寫的 ${rawInput.trim()} 公尺其實是 ${parsedM.centis} 公分喔！${target.hundredths} 公分不到 10 公分，要寫在百分位、十分位一定要補 0！`,
    };
  }

  const dir = parsedM.centis > question.targetCentis ? '太長超出支架了' : '太短勾不到支架';
  return {
    passed: false,
    userCentis: parsedM.centis,
    hint: `看看捲尺對比：你輸入的 ${rawInput.trim()} 公尺（${parsedM.centis} 公分）${dir}！記得 1 公分＝0.01 公尺再試一次！`,
  };
}

/* ============================================================================
 * 關卡 3：排位賽計時塔對決（每輪 4 題：位數不同一位大、位數不同二位大、尾 0 相等、百分位 0 佔位）
 * ========================================================================== */

export type Stage3CompareKind =
  | 'diff_len_one_dp_larger'
  | 'diff_len_two_dp_larger'
  | 'trailing_zero_equal'
  | 'zero_placeholder_contrast';

export type CompareSymbol = '>' | '=' | '<';

export interface Stage3CompareQuestion {
  id: string;
  signature: string;
  kind: Stage3CompareKind;
  leftCentis: number;
  rightCentis: number;
  leftText: string;
  rightText: string;
  expected: CompareSymbol;
  leftCarName: string;
  rightCarName: string;
}

const COMPARE_CAR_PAIRS: readonly { id: string; pair: [string, string] }[] = [
  { id: 'pair-1', pair: ['極光 07 號', '銀箭 14 號'] },
  { id: 'pair-2', pair: ['閃電 22 號', '藍鯊 31 號'] },
  { id: 'pair-3', pair: ['彗星 08 號', '疾風 19 號'] },
  { id: 'pair-4', pair: ['獵鷹 11 號', '星塵 27 號'] },
  { id: 'pair-5', pair: ['星狐 01 號', '赤翼 09 號'] },
  { id: 'pair-6', pair: ['猛虎 16 號', '飛龍 25 號'] },
  { id: 'pair-7', pair: ['雷霆 05 號', '青鳥 18 號'] },
  { id: 'pair-8', pair: ['流星 03 號', '白鯨 42 號'] },
];

export function generateUnit07Stage3Round(
  rng: Unit07RngFn = Math.random,
  avoidSignatures: Set<string> = new Set()
): Stage3CompareQuestion[] {
  const used = new Set(avoidSignatures);
  const carPairs = drawFreshItems({
    deckKey: 'math-4a-unit07:stage3:car-pairs',
    pool: COMPARE_CAR_PAIRS,
    getId: (p) => p.id,
    count: 4,
    rng,
  }).map((p) => p.pair);

  // 1. 位數不同且一位小數大（如 1.2 vs 1.18）
  const qOneLarger = pickDistinct<Stage3CompareQuestion>(
    'math-4a-unit07:stage3:one-larger',
    (r) => {
      const whole = randInt(1, 3, r);
      const oneT = randInt(2, 9, r);
      const twoT = oneT - 1;
      const twoH = randInt(2, 9, r);
      const oneC = toCentis(whole, oneT, 0);
      const twoC = toCentis(whole, twoT, twoH);
      const flip = r() < 0.5;
      const leftCentis = flip ? twoC : oneC;
      const rightCentis = flip ? oneC : twoC;
      const leftText = flip
        ? formatCentis(twoC, { fixedTwo: true })
        : formatOneDecimalCentis(oneC);
      const rightText = flip
        ? formatOneDecimalCentis(oneC)
        : formatCentis(twoC, { fixedTwo: true });
      const cmp = compareCentis(leftCentis, rightCentis);
      return {
        id: 'u7-s3-1',
        signature: `s3-1l-${leftText}-${rightText}`,
        kind: 'diff_len_one_dp_larger',
        leftCentis,
        rightCentis,
        leftText,
        rightText,
        expected: cmp > 0 ? '>' : cmp < 0 ? '<' : '=',
        leftCarName: carPairs[0][0],
        rightCarName: carPairs[0][1],
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qOneLarger.signature);

  // 2. 位數不同且二位小數大（如 1.3 vs 1.35）
  const qTwoLarger = pickDistinct<Stage3CompareQuestion>(
    'math-4a-unit07:stage3:two-larger',
    (r) => {
      const whole = randInt(1, 3, r);
      const tenths = randInt(1, 8, r);
      const twoH = randInt(2, 9, r);
      const oneC = toCentis(whole, tenths, 0);
      const twoC = toCentis(whole, tenths, twoH);
      const flip = r() < 0.5;
      const leftCentis = flip ? twoC : oneC;
      const rightCentis = flip ? oneC : twoC;
      const leftText = flip
        ? formatCentis(twoC, { fixedTwo: true })
        : formatOneDecimalCentis(oneC);
      const rightText = flip
        ? formatOneDecimalCentis(oneC)
        : formatCentis(twoC, { fixedTwo: true });
      const cmp = compareCentis(leftCentis, rightCentis);
      return {
        id: 'u7-s3-2',
        signature: `s3-2l-${leftText}-${rightText}`,
        kind: 'diff_len_two_dp_larger',
        leftCentis,
        rightCentis,
        leftText,
        rightText,
        expected: cmp > 0 ? '>' : cmp < 0 ? '<' : '=',
        leftCarName: carPairs[1][0],
        rightCarName: carPairs[1][1],
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qTwoLarger.signature);

  // 3. 末尾補 0 相等（如 2.5 vs 2.50）
  const qTrailingEqual = pickDistinct<Stage3CompareQuestion>(
    'math-4a-unit07:stage3:trailing-eq',
    (r) => {
      const whole = randInt(1, 3, r);
      const tenths = randInt(1, 9, r);
      const centis = toCentis(whole, tenths, 0);
      const flip = r() < 0.5;
      const leftText = flip
        ? formatCentis(centis, { fixedTwo: true })
        : formatOneDecimalCentis(centis);
      const rightText = flip
        ? formatOneDecimalCentis(centis)
        : formatCentis(centis, { fixedTwo: true });
      return {
        id: 'u7-s3-3',
        signature: `s3-eq-${leftText}-${rightText}`,
        kind: 'trailing_zero_equal',
        leftCentis: centis,
        rightCentis: centis,
        leftText,
        rightText,
        expected: '=',
        leftCarName: carPairs[2][0],
        rightCarName: carPairs[2][1],
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qTrailingEqual.signature);

  // 4. 百分位 0 佔位（如 1.09 vs 1.9）
  const qZeroContrast = pickDistinct<Stage3CompareQuestion>(
    'math-4a-unit07:stage3:zero-contrast',
    (r) => {
      const whole = randInt(1, 3, r);
      const digit = randInt(3, 9, r);
      const smallC = toCentis(whole, 0, digit);
      const bigC = toCentis(whole, digit, 0);
      const flip = r() < 0.5;
      const leftCentis = flip ? bigC : smallC;
      const rightCentis = flip ? smallC : bigC;
      const leftText = flip
        ? formatOneDecimalCentis(bigC)
        : formatCentis(smallC, { fixedTwo: true });
      const rightText = flip
        ? formatCentis(smallC, { fixedTwo: true })
        : formatOneDecimalCentis(bigC);
      const cmp = compareCentis(leftCentis, rightCentis);
      return {
        id: 'u7-s3-4',
        signature: `s3-zp-${leftText}-${rightText}`,
        kind: 'zero_placeholder_contrast',
        leftCentis,
        rightCentis,
        leftText,
        rightText,
        expected: cmp > 0 ? '>' : cmp < 0 ? '<' : '=',
        leftCarName: carPairs[3][0],
        rightCarName: carPairs[3][1],
      };
    },
    (q) => q.signature,
    used,
    rng
  );

  return shuffle([qOneLarger, qTwoLarger, qTrailingEqual, qZeroContrast], rng).map((q, idx) => ({
    ...q,
    id: `u7-s3-q${idx + 1}`,
  }));
}

export function getStage3MistakeHint(q: Stage3CompareQuestion): string {
  if (q.kind === 'trailing_zero_equal') {
    return `展開百格條比對看看！${q.leftText} 和 ${q.rightText} 填滿的能量條與小格完全一樣多，小數最尾巴多寫 0 大小不會改變喔！`;
  }
  if (q.kind === 'diff_len_one_dp_larger') {
    return `別被字數多騙囉！看看下方對齊好的十分位條：從個位一樣後比「十分位」，哪一邊的 0.1 能量條比較多條呢？`;
  }
  if (q.kind === 'zero_placeholder_contrast') {
    return `注意看十分位！一個是 0 條能量條加上小微晶格，另一個整整有好幾條 0.1 能量條，從左往右一位一位比就清楚囉！`;
  }
  return `看看展開後的十分位條與百分位微晶格：兩邊十分位一樣長，最後要比的是多出來的百分位小格喔！`;
}

/* ============================================================================
 * 關卡 4：進站秒差直式計時板（每輪 3 題：位數不同相加、整數減二位小數、跨位退位減法）
 * ========================================================================== */

export type Stage4ArithKind = 'diff_dp_add' | 'whole_minus_two_dp' | 'cross_borrow_sub';

export interface Stage4VerticalQuestion {
  id: string;
  signature: string;
  kind: Stage4ArithKind;
  operator: '+' | '-';
  topCentis: number;
  bottomCentis: number;
  topText: string;
  bottomText: string;
  answerCentis: number;
  /** 步驟 A 下方數字初始故意錯位格數（嚴格不為 0，正數代表偏右、負數代表偏左） */
  initialBottomShift: -1 | 1 | 2;
  storyText: string;
}

const U7_S4_ADD_STORIES: readonly { id: string; build: (a: string, b: string) => string }[] = [
  { id: 'f1', build: (a, b) => `換胎耗時 ${a} 秒，調整前翼再加 ${b} 秒，總進站時間是幾秒？` },
  { id: 'baseball', build: (a, b) => `跑壘員衝向一壘花 ${a} 秒，再盜上二壘花 ${b} 秒，兩段合計幾秒？` },
  { id: 'starfox', build: (a, b) => `星狐營地先搬 ${a} 公斤裝備，再加 ${b} 公斤補給，總重幾公斤？` },
  { id: 'baking', build: (a, b) => `烘焙坊先倒入 ${a} 公斤麵粉，再加 ${b} 公斤糖粉，一共幾公斤？` },
  { id: 'market', build: (a, b) => `市集採買蘋果 ${a} 公斤與橘子 ${b} 公斤，提袋總重幾公斤？` },
];

const U7_S4_WSUB_STORIES: readonly { id: string; build: (a: string, b: string) => string }[] = [
  { id: 'f1', build: (a, b) => `目標標準進站時間是 ${a} 秒，車隊實際只花了 ${b} 秒，比標準快了幾秒？` },
  { id: 'baseball', build: (a, b) => `球場準備了 ${a} 公升運動飲料，中場喝掉 ${b} 公升，還剩幾公升？` },
  { id: 'starfox', build: (a, b) => `星狐訓練營有一條 ${a} 公尺繩索，剪下 ${b} 公尺後還剩幾公尺？` },
  { id: 'baking', build: (a, b) => `廚房原有 ${a} 公斤砂糖，做餅乾用掉 ${b} 公斤，還剩幾公斤？` },
  { id: 'market', build: (a, b) => `購物袋承重上限 ${a} 公斤，已放入 ${b} 公斤水果，還能再放幾公斤？` },
];

const U7_S4_BSUB_STORIES: readonly { id: string; build: (a: string, b: string) => string }[] = [
  { id: 'f1', build: (a, b) => `上一圈進站花 ${a} 秒，這一圈縮短到 ${b} 秒，一共進步了幾秒？` },
  { id: 'baseball', build: (a, b) => `外野手上午傳球耗時 ${a} 秒，下午練到 ${b} 秒，快了幾秒？` },
  { id: 'starfox', build: (a, b) => `星狐營地原有 ${a} 公斤乾糧，分發 ${b} 公斤給小隊，還剩幾公斤？` },
  { id: 'baking', build: (a, b) => `大碗裡有 ${a} 公升鮮奶，做布丁倒出 ${b} 公升，還剩幾公升？` },
  { id: 'market', build: (a, b) => `採買西瓜重 ${a} 公斤，切出 ${b} 公斤分享給鄰居，還剩幾公斤？` },
];

export function generateUnit07Stage4Round(
  rng: Unit07RngFn = Math.random,
  avoidSignatures: Set<string> = new Set()
): Stage4VerticalQuestion[] {
  const used = new Set(avoidSignatures);

  const [addStory] = drawFreshItems({
    deckKey: 'math-4a-unit07:stage4:add-story',
    pool: U7_S4_ADD_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
  const qDiffAdd = pickDistinct<Stage4VerticalQuestion>(
    'math-4a-unit07:stage4:add',
    (r) => {
      const aOnes = randInt(1, 4, r);
      const aTenths = randInt(2, 9, r);
      const bOnes = randInt(1, 4, r);
      const bTenths = randInt(1, 8, r);
      const bHundredths = randInt(2, 9, r);
      const oneDp = toCentis(aOnes, aTenths, 0);
      const twoDp = toCentis(bOnes, bTenths, bHundredths);

      const oneOnBottom = r() < 0.55;
      const topCentis = oneOnBottom ? twoDp : oneDp;
      const bottomCentis = oneOnBottom ? oneDp : twoDp;
      const topText = oneOnBottom
        ? formatCentis(twoDp, { fixedTwo: true })
        : formatOneDecimalCentis(oneDp);
      const bottomText = oneOnBottom
        ? formatOneDecimalCentis(oneDp)
        : formatCentis(twoDp, { fixedTwo: true });
      const initialBottomShift: -1 | 1 | 2 = oneOnBottom ? 1 : -1;
      const answerCentis = addCentis(topCentis, bottomCentis);

      return {
        id: 'u7-s4-add',
        signature: `s4-add-${topText}-${bottomText}`,
        kind: 'diff_dp_add',
        operator: '+',
        topCentis,
        bottomCentis,
        topText,
        bottomText,
        answerCentis,
        initialBottomShift,
        storyText: addStory.build(topText, bottomText),
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qDiffAdd.signature);

  const [wsubStory] = drawFreshItems({
    deckKey: 'math-4a-unit07:stage4:wsub-story',
    pool: U7_S4_WSUB_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
  const qWholeSub = pickDistinct<Stage4VerticalQuestion>(
    'math-4a-unit07:stage4:whole-sub',
    (r) => {
      const topOnes = randInt(3, 8, r);
      const bOnes = randInt(1, topOnes - 2, r);
      const bTenths = randInt(1, 8, r);
      const bHundredths = randInt(2, 9, r);
      const topCentis = toCentis(topOnes, 0, 0);
      const bottomCentis = toCentis(bOnes, bTenths, bHundredths);
      const topText = `${topOnes}`;
      const bottomText = formatCentis(bottomCentis, { fixedTwo: true });
      const answerCentis = subCentis(topCentis, bottomCentis);

      return {
        id: 'u7-s4-whole-sub',
        signature: `s4-wsub-${topText}-${bottomText}`,
        kind: 'whole_minus_two_dp',
        operator: '-',
        topCentis,
        bottomCentis,
        topText,
        bottomText,
        answerCentis,
        initialBottomShift: -1,
        storyText: wsubStory.build(topText, bottomText),
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qWholeSub.signature);

  const [bsubStory] = drawFreshItems({
    deckKey: 'math-4a-unit07:stage4:bsub-story',
    pool: U7_S4_BSUB_STORIES,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
  const qCrossBorrow = pickDistinct<Stage4VerticalQuestion>(
    'math-4a-unit07:stage4:cross-borrow',
    (r) => {
      const useOneDpTop = r() < 0.5;
      const topOnes = randInt(4, 8, r);
      const topTenths = randInt(1, 4, r);
      const topHundredths = useOneDpTop ? 0 : randInt(1, 4, r);
      const bOnes = randInt(1, topOnes - 2, r);
      const bTenths = randInt(topTenths + 1, 8, r);
      const bHundredths = randInt(topHundredths + 2, 9, r);
      const topCentis = toCentis(topOnes, topTenths, topHundredths);
      const bottomCentis = toCentis(bOnes, bTenths, bHundredths);
      const topText = useOneDpTop
        ? formatOneDecimalCentis(topCentis)
        : formatCentis(topCentis, { fixedTwo: true });
      const bottomText = formatCentis(bottomCentis, { fixedTwo: true });
      const answerCentis = subCentis(topCentis, bottomCentis);
      const initialBottomShift: -1 | 1 | 2 = useOneDpTop ? -1 : 1;

      return {
        id: 'u7-s4-borrow',
        signature: `s4-bsub-${topText}-${bottomText}`,
        kind: 'cross_borrow_sub',
        operator: '-',
        topCentis,
        bottomCentis,
        topText,
        bottomText,
        answerCentis,
        initialBottomShift,
        storyText: bsubStory.build(topText, bottomText),
      };
    },
    (q) => q.signature,
    used,
    rng
  );

  return shuffle([qDiffAdd, qWholeSub, qCrossBorrow], rng).map((q, idx) => ({
    ...q,
    id: `u7-s4-q${idx + 1}`,
  }));
}

export function evaluateStage4Answer(
  q: Stage4VerticalQuestion,
  rawInput: string
): { passed: boolean; showZeroHelper: boolean; hint?: string } {
  const parsed = parseDecimalInputToCentis(rawInput);
  if (!parsed.valid) {
    return {
      passed: false,
      showZeroHelper: false,
      hint:
        parsed.reason === 'too_many_decimals'
          ? '這題的結果最多到小數點後兩位（百分位），再檢查看看喔！'
          : '請先用數字鍵盤輸入計算結果（記得點小數點）再送出喔！',
    };
  }

  if (parsed.centis === q.answerCentis) {
    return { passed: true, showZeroHelper: false };
  }

  // 偵測整數減小數忘補 .00 直接抄下小數部分的經典迷思
  if (q.kind === 'whole_minus_two_dp') {
    const topSplit = splitCentis(q.topCentis);
    const botSplit = splitCentis(q.bottomCentis);
    const naiveCopy = toCentis(topSplit.whole - botSplit.whole, botSplit.tenths, botSplit.hundredths);
    const naiveCopyMinusOne = toCentis(
      Math.max(0, topSplit.whole - botSplit.whole - 1),
      botSplit.tenths,
      botSplit.hundredths
    );
    if (parsed.centis === naiveCopy || parsed.centis === naiveCopyMinusOne) {
      return {
        passed: false,
        showZeroHelper: true,
        hint: `不能直接把 .${botSplit.tenths}${botSplit.hundredths} 抄下來喔！看看上方幫你標出來的虛線「.00」：0 不夠減，要先向個位借 1 變成 10 個 0.1 再退位！`,
      };
    }
    return {
      passed: false,
      showZeroHelper: true,
      hint: `再檢查看看退位計算！可以把整數 ${q.topText} 看成 ${q.topText}.00，從百分位開始一步步借位減！`,
    };
  }

  if (q.kind === 'cross_borrow_sub') {
    return {
      passed: false,
      showZeroHelper: !q.topText.includes('.') || q.topText.split('.')[1].length === 1,
      hint: '差一點點！從最右邊的百分位開始減，不夠減就跟左邊借 1（借 1 個 0.1 ＝ 10 個 0.01，借 1 個 1 ＝ 10 個 0.1），再算一次！',
    };
  }

  return {
    passed: false,
    showZeroHelper: false,
    hint: '小數點已經對齊囉！從最右邊的百分位開始加，滿 10 記得往左進位 1，再核對一下每個位數！',
  };
}

/* ============================================================================
 * 關卡 5：賽事總監邏輯挑戰室（抓錯偵探 ＋ 秒差逆向倒推 ＋ 空力零件配重總監）
 * ========================================================================== */

export type RookieDecimalErrorType =
  | 'misaligned_vertical'
  | 'missing_zero_placeholder'
  | 'copy_down_hundredths'
  | 'more_digits_bigger';

export interface Stage5DetectiveReason {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Stage5DetectiveQuestion {
  kind: 'rookie_detective';
  id: string;
  signature: string;
  errorType: RookieDecimalErrorType;
  problemTitle: string;
  steps: [string, string, string];
  wrongStepIndex: 0 | 1 | 2;
  reasons: Stage5DetectiveReason[];
}

export interface Stage5ReverseTimingQuestion {
  kind: 'reverse_timing';
  id: string;
  signature: string;
  targetCar: string;
  knownCar: string;
  knownCentis: number;
  clueLines: [string, string];
  /** 正確目標車秒數（centis） */
  answerCentis: number;
  /** 若孩子把「快＝秒數少、慢＝秒數多」整個反過來算會得到的誤判值，供答錯精準點破 */
  flippedTrapCentis: number;
}

export interface BallastPart {
  id: string;
  name: string;
  weightCentis: number;
  weightDisplay: string;
  colorClass: string;
}

export interface Stage5BallastQuestion {
  kind: 'ballast_director';
  id: string;
  signature: string;
  minWeightCentis: number;
  maxWeightCentis: number;
  minDistinctTypes: number;
  maxQtyPerPart: number;
  parts: BallastPart[];
  /** 預先計算確認之兩組不同合法解（供 100 輪壓測驗證多解性） */
  sampleSolutions: [number[], number[]];
  validSolutionCount: number;
}

export type Unit07Stage5Round = [
  Stage5DetectiveQuestion,
  Stage5ReverseTimingQuestion,
  Stage5BallastQuestion,
];

function buildDetectiveQuestion(
  errorType: RookieDecimalErrorType,
  rng: Unit07RngFn
): Stage5DetectiveQuestion {
  if (errorType === 'misaligned_vertical') {
    const aO = randInt(1, 3, rng);
    const aT = randInt(2, 7, rng);
    const bO = randInt(1, 3, rng);
    const bT = randInt(1, 5, rng);
    const bH = randInt(2, 8, rng);
    const topStr = `${aO}.${aT}`;
    const botStr = `${bO}.${bT}${bH}`;
    // 錯誤示範：把 aO.aT 靠右對齊當成 0.aOaT 加上去
    const wrongCentis = toCentis(0, aO, aT) + toCentis(bO, bT, bH);
    const wrongStr = formatCentis(wrongCentis, { fixedTwo: true });
    const reasons = shuffle<Stage5DetectiveReason>(
      [
        {
          id: 'r-ok',
          text: '小數直式加法必須把「小數點上下對齊」，不能把最右邊的數字直接靠右對齊，不然十分位會和百分位混在一起加！',
          isCorrect: true,
        },
        {
          id: 'r-d1',
          text: '一位小數和二位小數本來就不能相加，一定要先把百分位刪掉才能算。',
          isCorrect: false,
        },
        {
          id: 'r-d2',
          text: '因為加法一定要從左邊個位開始加，所以靠右排才會算錯。',
          isCorrect: false,
        },
      ],
      rng
    );

    return {
      kind: 'rookie_detective',
      id: 'u7-s5-q1',
      signature: `s5-det-misalign-${topStr}-${botStr}`,
      errorType,
      problemTitle: `計算兩段計時總和：${topStr} ＋ ${botStr}`,
      steps: [
        `把 ${topStr} 寫在上方，${botStr} 寫在下方準備列直式`,
        `把最右邊的「${aT}」和「${bH}」靠右對齊，直接照整數對齊相加`,
        `算出總和為 ${wrongStr} 秒並送出紀錄`,
      ],
      wrongStepIndex: 1,
      reasons,
    };
  }

  if (errorType === 'missing_zero_placeholder') {
    const m = randInt(1, 3, rng);
    const cm = randInt(3, 9, rng);
    const wrongStr = `${m}.${cm}`;
    const rightStr = `${m}.0${cm}`;
    const reasons = shuffle<Stage5DetectiveReason>(
      [
        {
          id: 'r-ok',
          text: `1 公尺＝100 公分，${cm} 公分是 0.0${cm} 公尺不是 0.${cm} 公尺！十分位沒有數字一定要補 0 佔位，寫成 ${rightStr} 公尺才對。`,
          isCorrect: true,
        },
        {
          id: 'r-d1',
          text: `${m} 公尺 ${cm} 公分應該把兩個數字直接相乘，寫成 ${m * cm} 公尺才正確。`,
          isCorrect: false,
        },
        {
          id: 'r-d2',
          text: '公尺換算成小數時，一定要把個位數也減 1，所以應該寫成 0.0 才對。',
          isCorrect: false,
        },
      ],
      rng
    );

    return {
      kind: 'rookie_detective',
      id: 'u7-s5-q1',
      signature: `s5-det-zero-${m}-${cm}`,
      errorType,
      problemTitle: `把車身量測尺寸「${m} 公尺 ${cm} 公分」換算成公尺`,
      steps: [
        `確認整數部分有 ${m} 公尺，寫在小數點左邊的個位`,
        `直接把零頭 ${cm} 公分接在小數點後面，寫成 ${wrongStr} 公尺`,
        `把 ${wrongStr} 公尺填進賽車檢驗單`,
      ],
      wrongStepIndex: 1,
      reasons,
    };
  }

  if (errorType === 'copy_down_hundredths') {
    const topOnes = randInt(4, 7, rng);
    const bOnes = randInt(1, topOnes - 2, rng);
    const bT = randInt(2, 7, rng);
    const bH = randInt(3, 9, rng);
    const botStr = `${bOnes}.${bT}${bH}`;
    const wrongStr = `${topOnes - bOnes}.${bT}${bH}`;
    const reasons = shuffle<Stage5DetectiveReason>(
      [
        {
          id: 'r-ok',
          text: `整數 ${topOnes} 等於 ${topOnes}.00，小數部分是 00 不夠減 ${bT}${bH}，必須向個位借 1 退位，不能把 .${bT}${bH} 直接抄下來！`,
          isCorrect: true,
        },
        {
          id: 'r-d1',
          text: `整數減小數時，應該把 ${topOnes} 和 ${bOnes} 加起來再扣掉小數。`,
          isCorrect: false,
        },
        {
          id: 'r-d2',
          text: '這題其實算對了，只是小數點忘了往右移一格。',
          isCorrect: false,
        },
      ],
      rng
    );

    return {
      kind: 'rookie_detective',
      id: 'u7-s5-q1',
      signature: `s5-det-copy-${topOnes}-${botStr}`,
      errorType,
      problemTitle: `計算秒數進步幅度：${topOnes} － ${botStr}`,
      steps: [
        `把整數 ${topOnes} 對準 ${botStr} 的個位 ${bOnes} 排好直式`,
        `看到上面沒有小數部分，就直接把下面的 .${bT}${bH} 照抄到答案裡`,
        `再把個位 ${topOnes} － ${bOnes} ＝ ${topOnes - bOnes}，寫出答案 ${wrongStr}`,
      ],
      wrongStepIndex: 1,
      reasons,
    };
  }

  // more_digits_bigger
  const w = randInt(1, 3, rng);
  const oneT = randInt(3, 8, rng);
  const twoT = oneT - 1;
  const twoH = randInt(4, 9, rng);
  const aStr = `${w}.${oneT}`;
  const bStr = `${w}.${twoT}${twoH}`;
  const reasons = shuffle<Stage5DetectiveReason>(
    [
      {
        id: 'r-ok',
        text: `比小數大小要從高位一位一位比，不能看字數多寡！${aStr} 的十分位是 ${oneT}，已經比 ${bStr} 的十分位 ${twoT} 大了（${aStr}0 ＞ ${bStr}）。`,
        isCorrect: true,
      },
      {
        id: 'r-d1',
        text: `因為 ${bStr} 有兩個小數數字，任何二位小數都一定比一位小數還要小。`,
        isCorrect: false,
      },
      {
        id: 'r-d2',
        text: '只要把小數點遮起來直接比整數大小，就能永遠比對小數大小。',
        isCorrect: false,
      },
    ],
    rng
  );

  return {
    kind: 'rookie_detective',
    id: 'u7-s5-q1',
    signature: `s5-det-cmp-${aStr}-${bStr}`,
    errorType,
    problemTitle: `比較兩組空力指數的大小：${aStr} 與 ${bStr}`,
    steps: [
      `先看兩個數的個位都是 ${w}，所以接著看小數點後面的部分`,
      `看到 ${bStr} 的小數部分「${twoT}${twoH}」有兩位數，比「${oneT}」大，就斷定 ${bStr} ＞ ${aStr}`,
      `在戰術表上把 ${bStr} 標記成較大的數值`,
    ],
    wrongStepIndex: 1,
    reasons,
  };
}

const REVERSE_CAR_SETS: readonly { id: string; cars: [string, string, string] }[] = [
  { id: 'set-1', cars: ['極光號', '藍箭號', '銀翼號'] },
  { id: 'set-2', cars: ['閃電號', '赤隼號', '星塵號'] },
  { id: 'set-3', cars: ['颶風號', '黑豹號', '彗星號'] },
  { id: 'set-4', cars: ['星狐號', '猛虎號', '雷霆號'] },
  { id: 'set-5', cars: ['青鳥號', '飛龍號', '赤鷹號'] },
  { id: 'set-6', cars: ['流星號', '白鯨號', '奔雷號'] },
];

function buildReverseTimingQuestion(rng: Unit07RngFn): Stage5ReverseTimingQuestion {
  const [carSet] = drawFreshItems({
    deckKey: 'math-4a-unit07:stage5:reverse-cars',
    pool: REVERSE_CAR_SETS,
    getId: (s) => s.id,
    count: 1,
    rng,
  });
  const [carA, carB, carC] = carSet.cars;
  const pattern = randInt(0, 2, rng);

  // 確保所有秒數為 3.00 ~ 9.99 正二位小數，且差值帶兩位小數有進退位挑戰
  const baseCentis = randInt(460, 680, rng);
  const diff1 = randInt(24, 96, rng);
  const diff2 = randInt(18, 89, rng);

  if (pattern === 0) {
    // 已知 B 秒數；A 比 B 快 diff1（A = B - diff1）；C 比 A 慢 diff2（C = A + diff2）；問 C
    const bTime = baseCentis;
    const aTime = subCentis(bTime, diff1);
    const cTime = addCentis(aTime, diff2);
    const flippedTrap = subCentis(addCentis(bTime, diff1), diff2);
    return {
      kind: 'reverse_timing',
      id: 'u7-s5-q2',
      signature: `s5-rev-0-${bTime}-${diff1}-${diff2}`,
      targetCar: carC,
      knownCar: carB,
      knownCentis: bTime,
      clueLines: [
        `${carA} 比 ${carB} 快 ${formatCentis(diff1, { fixedTwo: true })} 秒。`,
        `${carC} 比 ${carA} 慢 ${formatCentis(diff2, { fixedTwo: true })} 秒。`,
      ],
      answerCentis: cTime,
      flippedTrapCentis: flippedTrap,
    };
  }

  if (pattern === 1) {
    // 逆向倒推：已知 C 秒數；C 比 B 慢 diff2（故 B = C - diff2）；B 比 A 慢 diff1（故 A = B - diff1）；問 A
    const cTime = baseCentis + 120;
    const bTime = subCentis(cTime, diff2);
    const aTime = subCentis(bTime, diff1);
    const flippedTrap = addCentis(addCentis(cTime, diff2), diff1);
    return {
      kind: 'reverse_timing',
      id: 'u7-s5-q2',
      signature: `s5-rev-1-${cTime}-${diff1}-${diff2}`,
      targetCar: carA,
      knownCar: carC,
      knownCentis: cTime,
      clueLines: [
        `${carC} 比 ${carB} 慢 ${formatCentis(diff2, { fixedTwo: true })} 秒。`,
        `${carB} 比 ${carA} 慢 ${formatCentis(diff1, { fixedTwo: true })} 秒。`,
      ],
      answerCentis: aTime,
      flippedTrapCentis: flippedTrap,
    };
  }

  // pattern === 2：已知 A 秒數；A 比 B 快 diff1（故 B = A + diff1）；C 比 B 快 diff2（故 C = B - diff2）；問 C
  const aTime = baseCentis;
  const bTime = addCentis(aTime, diff1);
  const cTime = subCentis(bTime, diff2);
  const flippedTrap = addCentis(subCentis(aTime, diff1), diff2);
  return {
    kind: 'reverse_timing',
    id: 'u7-s5-q2',
    signature: `s5-rev-2-${aTime}-${diff1}-${diff2}`,
    targetCar: carC,
    knownCar: carA,
    knownCentis: aTime,
    clueLines: [
      `${carA} 比 ${carB} 快 ${formatCentis(diff1, { fixedTwo: true })} 秒。`,
      `${carC} 比 ${carB} 快 ${formatCentis(diff2, { fixedTwo: true })} 秒。`,
    ],
    answerCentis: cTime,
    flippedTrapCentis: flippedTrap,
  };
}

interface BallastPreset {
  id: string;
  minWeightCentis: number;
  maxWeightCentis: number;
  parts: { name: string; weightCentis: number; colorClass: string }[];
}

const BALLAST_PRESETS: readonly BallastPreset[] = [
  {
    id: 'bp-1',
    minWeightCentis: 440,
    maxWeightCentis: 500,
    parts: [
      { name: '碳纖前翼片', weightCentis: 145, colorClass: 'bg-sky-50 border-sky-300 text-sky-950' },
      { name: '側箱導流板', weightCentis: 115, colorClass: 'bg-indigo-50 border-indigo-300 text-indigo-950' },
      { name: '底板配重塊', weightCentis: 85, colorClass: 'bg-teal-50 border-teal-300 text-teal-950' },
      { name: '尾翼平衡片', weightCentis: 65, colorClass: 'bg-amber-50 border-amber-300 text-amber-950' },
    ],
  },
  {
    id: 'bp-2',
    minWeightCentis: 460,
    maxWeightCentis: 520,
    parts: [
      { name: '鈦合金防撞條', weightCentis: 160, colorClass: 'bg-sky-50 border-sky-300 text-sky-950' },
      { name: '碳纖側裙板', weightCentis: 125, colorClass: 'bg-indigo-50 border-indigo-300 text-indigo-950' },
      { name: '煞車散熱導管', weightCentis: 90, colorClass: 'bg-teal-50 border-teal-300 text-teal-950' },
      { name: '氣流定風翼', weightCentis: 55, colorClass: 'bg-amber-50 border-amber-300 text-amber-950' },
    ],
  },
  {
    id: 'bp-3',
    minWeightCentis: 380,
    maxWeightCentis: 440,
    parts: [
      { name: '鼻錐配重模組', weightCentis: 135, colorClass: 'bg-sky-50 border-sky-300 text-sky-950' },
      { name: '底盤穩定翼', weightCentis: 105, colorClass: 'bg-indigo-50 border-indigo-300 text-indigo-950' },
      { name: '後擴散導片', weightCentis: 75, colorClass: 'bg-teal-50 border-teal-300 text-teal-950' },
      { name: '進氣口微調片', weightCentis: 45, colorClass: 'bg-amber-50 border-amber-300 text-amber-950' },
    ],
  },
  {
    id: 'bp-4',
    minWeightCentis: 420,
    maxWeightCentis: 480,
    parts: [
      { name: '雙層尾翼主片', weightCentis: 150, colorClass: 'bg-sky-50 border-sky-300 text-sky-950' },
      { name: '懸吊配重襯墊', weightCentis: 110, colorClass: 'bg-indigo-50 border-indigo-300 text-indigo-950' },
      { name: '側箱穩流鰭片', weightCentis: 80, colorClass: 'bg-teal-50 border-teal-300 text-teal-950' },
      { name: '輪圈整流罩', weightCentis: 60, colorClass: 'bg-amber-50 border-amber-300 text-amber-950' },
    ],
  },
  {
    id: 'bp-5',
    minWeightCentis: 400,
    maxWeightCentis: 460,
    parts: [
      { name: '星狐機翼配重', weightCentis: 140, colorClass: 'bg-sky-50 border-sky-300 text-sky-950' },
      { name: '座艙平衡條', weightCentis: 105, colorClass: 'bg-indigo-50 border-indigo-300 text-indigo-950' },
      { name: '尾舵穩壓片', weightCentis: 80, colorClass: 'bg-teal-50 border-teal-300 text-teal-950' },
      { name: '起落架小配重', weightCentis: 55, colorClass: 'bg-amber-50 border-amber-300 text-amber-950' },
    ],
  },
  {
    id: 'bp-6',
    minWeightCentis: 450,
    maxWeightCentis: 510,
    parts: [
      { name: '高筋麵粉大袋', weightCentis: 155, colorClass: 'bg-sky-50 border-sky-300 text-sky-950' },
      { name: '無鹽奶油塊', weightCentis: 120, colorClass: 'bg-indigo-50 border-indigo-300 text-indigo-950' },
      { name: '砂糖補充包', weightCentis: 85, colorClass: 'bg-teal-50 border-teal-300 text-teal-950' },
      { name: '可可粉小盒', weightCentis: 60, colorClass: 'bg-amber-50 border-amber-300 text-amber-950' },
    ],
  },
];

export interface BallastEvaluation {
  passed: boolean;
  totalCentis: number;
  distinctTypes: number;
  reasonKey:
    | 'ok'
    | 'empty'
    | 'too_few_types'
    | 'underweight'
    | 'overweight';
  hint?: string;
}

export function evaluateStage5Ballast(
  q: Stage5BallastQuestion,
  quantities: number[]
): BallastEvaluation {
  let totalCentis = 0;
  let distinctTypes = 0;

  for (let i = 0; i < q.parts.length; i++) {
    const qty = quantities[i] ?? 0;
    if (qty > 0) {
      distinctTypes += 1;
      totalCentis += q.parts[i].weightCentis * qty;
    }
  }

  const totalText = formatCentis(totalCentis, { fixedTwo: true });
  const minText = formatCentis(q.minWeightCentis, { fixedTwo: true });
  const maxText = formatCentis(q.maxWeightCentis, { fixedTwo: true });

  if (totalCentis === 0) {
    return {
      passed: false,
      totalCentis,
      distinctTypes,
      reasonKey: 'empty',
      hint: '磅秤上還沒有放零件喔！先點擊各零件的「＋」自由配重再上磅秤檢驗！',
    };
  }

  if (distinctTypes < q.minDistinctTypes) {
    return {
      passed: false,
      totalCentis,
      distinctTypes,
      reasonKey: 'too_few_types',
      hint: `磅秤讀數 ${totalText} 公斤，但你只選了 ${distinctTypes} 種零件！條件規定「至少要選用 ${q.minDistinctTypes} 種不同零件」才符合空力平衡喔！`,
    };
  }

  if (totalCentis < q.minWeightCentis) {
    const shortCentis = subCentis(q.minWeightCentis, totalCentis);
    return {
      passed: false,
      totalCentis,
      distinctTypes,
      reasonKey: 'underweight',
      hint: `磅秤讀數 ${totalText} 公斤太輕了（距離下限 ${minText} 公斤還差 ${formatCentis(shortCentis, { fixedTwo: true })} 公斤），再補加一些配重零件吧！`,
    };
  }

  if (totalCentis > q.maxWeightCentis) {
    const overCentis = subCentis(totalCentis, q.maxWeightCentis);
    return {
      passed: false,
      totalCentis,
      distinctTypes,
      reasonKey: 'overweight',
      hint: `磅秤讀數 ${totalText} 公斤超重了（超過上限 ${maxText} 公斤多了 ${formatCentis(overCentis, { fixedTwo: true })} 公斤），減少或換輕一點的零件試試！`,
    };
  }

  return {
    passed: true,
    totalCentis,
    distinctTypes,
    reasonKey: 'ok',
  };
}

function enumerateValidBallastSolutions(
  parts: BallastPart[],
  minWeightCentis: number,
  maxWeightCentis: number,
  minDistinctTypes: number,
  maxQtyPerPart: number
): number[][] {
  const results: number[][] = [];
  for (let q0 = 0; q0 <= maxQtyPerPart; q0++) {
    for (let q1 = 0; q1 <= maxQtyPerPart; q1++) {
      for (let q2 = 0; q2 <= maxQtyPerPart; q2++) {
        for (let q3 = 0; q3 <= maxQtyPerPart; q3++) {
          const arr = [q0, q1, q2, q3];
          const distinct = arr.filter((n) => n > 0).length;
          if (distinct < minDistinctTypes) continue;
          const sum =
            q0 * parts[0].weightCentis +
            q1 * parts[1].weightCentis +
            q2 * parts[2].weightCentis +
            q3 * parts[3].weightCentis;
          if (sum >= minWeightCentis && sum <= maxWeightCentis) {
            results.push(arr);
          }
        }
      }
    }
  }
  return results;
}

function buildBallastQuestion(rng: Unit07RngFn): Stage5BallastQuestion {
  const [preset] = drawFreshItems({
    deckKey: 'math-4a-unit07:stage5:ballast-preset',
    pool: BALLAST_PRESETS,
    getId: (p) => p.id,
    count: 1,
    rng,
  });
  // 允許微調目標區間（±0.10 公斤）讓重玩數字更豐富
  const shiftChoices = [-10, 0, 10, 20] as const;
  const shift = pickOne(shiftChoices, rng);
  const minWeightCentis = preset.minWeightCentis + shift;
  const maxWeightCentis = preset.maxWeightCentis + shift;
  const minDistinctTypes = 3;
  const maxQtyPerPart = 4;

  const shuffledParts: BallastPart[] = shuffle(preset.parts, rng).map((p, idx) => ({
    id: `part-${idx}`,
    name: p.name,
    weightCentis: p.weightCentis,
    weightDisplay: formatCentis(p.weightCentis, { fixedTwo: true }),
    colorClass: p.colorClass,
  }));

  const allValid = enumerateValidBallastSolutions(
    shuffledParts,
    minWeightCentis,
    maxWeightCentis,
    minDistinctTypes,
    maxQtyPerPart
  );

  // 防禦式退回（所有預設 preset 在 ±10/+20 位移下皆保證遠大於 4 組解）
  const sample0 = allValid[0] ?? [1, 1, 1, 0];
  const sample1 = allValid[allValid.length - 1] ?? [0, 1, 1, 1];

  return {
    kind: 'ballast_director',
    id: 'u7-s5-q3',
    signature: `s5-bal-${preset.id}-${minWeightCentis}-${maxWeightCentis}`,
    minWeightCentis,
    maxWeightCentis,
    minDistinctTypes,
    maxQtyPerPart,
    parts: shuffledParts,
    sampleSolutions: [sample0, sample1],
    validSolutionCount: allValid.length,
  };
}

const ALL_ERROR_TYPES: readonly RookieDecimalErrorType[] = [
  'misaligned_vertical',
  'missing_zero_placeholder',
  'copy_down_hundredths',
  'more_digits_bigger',
];

export function generateUnit07Stage5Round(
  rng: Unit07RngFn = Math.random,
  avoidSignatures: Set<string> = new Set()
): Unit07Stage5Round {
  const used = new Set(avoidSignatures);

  const q1 = pickDistinct<Stage5DetectiveQuestion>(
    'math-4a-unit07:stage5:detective',
    (r) => {
      const [errType] = drawFreshItems({
        deckKey: 'math-4a-unit07:stage5:detective-type',
        pool: ALL_ERROR_TYPES,
        getId: (t) => t,
        count: 1,
        rng: r,
      });
      return buildDetectiveQuestion(errType, r);
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(q1.signature);

  const q2 = pickDistinct<Stage5ReverseTimingQuestion>(
    'math-4a-unit07:stage5:reverse',
    (r) => buildReverseTimingQuestion(r),
    (q) => q.signature,
    used,
    rng
  );
  used.add(q2.signature);

  const q3 = pickDistinct<Stage5BallastQuestion>(
    'math-4a-unit07:stage5:ballast',
    (r) => buildBallastQuestion(r),
    (q) => q.signature,
    used,
    rng
  );

  return [q1, q2, q3];
}

export type Unit07Stage5DynamicQuestion =
  | Unit07QuestionAskerQuestion
  | ContradictionCourtQuestion
  | Stage5DetectiveQuestion
  | Stage5ReverseTimingQuestion
  | Stage5BallastQuestion;

export type Unit07Stage5DynamicRound = [
  Unit07QuestionAskerQuestion | ContradictionCourtQuestion,
  Stage5DetectiveQuestion | Stage5ReverseTimingQuestion,
  Stage5BallastQuestion,
];

/**
 * 第 7 單元關卡 5 升級版「動態 5 選 3 題型輪替池」：
 * 1. 新思維機制（3 問猜真相 ↔ 矛盾法庭，相鄰輪次優先切換）
 * 2. 既有邏輯題（計時員抓錯偵探 或 排位賽秒差逆向倒推 隨機抽）
 * 3. 既有開放式空力零件配重總監壓軸
 */
export function generateUnit07Stage5DynamicRound(
  rng: Unit07RngFn = Math.random,
  options: Stage5PoolOptions = {}
): Unit07Stage5DynamicRound {
  const prev = new Set(options.prevSignatures ?? []);
  return composeStage5DynamicRound(
    rng,
    {
      buildQuestionAsker: () => generateUnit07QuestionAsker(rng, prev),
      buildContradictionCourt: () => generateUnit07ContradictionCourt(rng, prev),
      buildClassicRound: () => generateUnit07Stage5Round(rng, prev),
    },
    options
  );
}
