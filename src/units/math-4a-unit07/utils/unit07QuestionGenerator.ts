import {
  composeStage5DynamicRound,
  type Stage5PoolOptions,
} from '../../../components/thinking';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';
import { buildStorySkinSchedule } from '../../../utils/g4s2MathStorySkins';
import {
  generateUnit07ContradictionCourt,
  generateUnit07QuestionAsker,
  U7_SKIN_MAP,
  U7_STORY_SKIN_IDS,
  U7_STORY_SKINS,
  type U7StorySkinId,
  type Unit07ContradictionCourtQuestion,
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

export { U7_STORY_SKIN_IDS, type U7StorySkinId };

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

/* ============================================================================
 * 關卡 1：計時晶片組裝台（每輪 3 題：純二位小數 0.0X、帶個位 0 佔位 A.0B、一般二位小數）
 * ========================================================================== */

export type Stage1ChipKind = 'pure_hundredths' | 'zero_tenths_with_ones' | 'general_two_dp';

export interface Stage1ChipQuestion {
  id: string;
  signature: string;
  skinId: U7StorySkinId;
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
  avoidSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U7StorySkinId
): Stage1ChipQuestion[] {
  const used = new Set(avoidSignatures);
  const defaultSkin = U7_STORY_SKINS[0];

  const qPure = pickDistinct<Stage1ChipQuestion>(
    'math-4a-unit07:stage1:pure',
    (r) => {
      const h = randInt(2, 9, r);
      const centis = toCentis(0, 0, h);
      const display = formatCentis(centis, { fixedTwo: true });
      return {
        id: 'u7-s1-pure',
        signature: `s1-pure-${centis}`,
        skinId: defaultSkin.id,
        kind: 'pure_hundredths',
        targetCentis: centis,
        targetDisplay: display,
        promptText: defaultSkin.s1Pure(display),
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qPure.signature);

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
        skinId: defaultSkin.id,
        kind: 'zero_tenths_with_ones',
        targetCentis: centis,
        targetDisplay: display,
        promptText: defaultSkin.s1ZeroTenths(display),
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qZeroTenths.signature);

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
        skinId: defaultSkin.id,
        kind: 'general_two_dp',
        targetCentis: centis,
        targetDisplay: display,
        promptText: defaultSkin.s1General(display),
      };
    },
    (q) => q.signature,
    used,
    rng
  );

  const ordered = shuffle([qPure, qZeroTenths, qGeneral], rng);
  const skinSchedule = buildStorySkinSchedule(U7_STORY_SKINS, 3, rng, excludeFirstSkinId);
  return ordered.map((q, idx) => {
    const skin = skinSchedule[idx];
    const promptText =
      q.kind === 'pure_hundredths'
        ? skin.s1Pure(q.targetDisplay)
        : q.kind === 'zero_tenths_with_ones'
          ? skin.s1ZeroTenths(q.targetDisplay)
          : skin.s1General(q.targetDisplay);
    return {
      ...q,
      id: `u7-s1-q${idx + 1}`,
      skinId: skin.id,
      promptText,
    };
  });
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

  const lead = U7_SKIN_MAP[question.skinId].hintLead;
  const target = splitCentis(question.targetCentis);
  if (userCentis === 0) {
    return {
      passed: false,
      userCentis,
      hint: `${lead}晶片還沒點亮喔！試著點擊 1 整塊、0.1 能量條或 0.01 微晶格拼出目標數值！`,
    };
  }

  if (target.tenths === 0 && tenths === target.hundredths && hundredths === 0) {
    return {
      passed: false,
      userCentis,
      hint: `${lead}小心 0 佔位陷阱！${question.targetDisplay} 的「${target.hundredths}」是在百分位（0.01 微晶格），不是十分位喔！`,
    };
  }

  if (ones !== target.whole) {
    return {
      passed: false,
      userCentis,
      hint: `${lead}先看小數點左邊的「個位」：${question.targetDisplay} 需要幾塊完整的「1 整塊」呢？`,
    };
  }

  if (tenths !== target.tenths) {
    return {
      passed: false,
      userCentis,
      hint: `${lead}個位對囉！再檢查小數點右邊第一位「十分位（0.1 能量條）」需要幾條才符合 ${question.targetDisplay}！`,
    };
  }

  return {
    passed: false,
    userCentis,
    hint: `${lead}個位和十分位都對囉！再仔細數一數「百分位（0.01 微晶格）」亮了幾顆，要剛好對上 ${question.targetDisplay}！`,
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
  skinId: U7StorySkinId;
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

export function generateUnit07Stage2Round(
  rng: Unit07RngFn = Math.random,
  avoidSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U7StorySkinId
): Stage2TapeQuestion[] {
  const used = new Set(avoidSignatures);
  const defaultSkin = U7_STORY_SKINS[0];

  const qCmToM = pickDistinct<Stage2TapeQuestion>(
    'math-4a-unit07:stage2:cm-m',
    (r) => {
      const meters = randInt(1, 3, r);
      const remCm = randInt(2, 9, r);
      const totalCm = meters * 100 + remCm;
      return {
        id: 'u7-s2-cm-m',
        signature: `s2-cmm-${totalCm}`,
        skinId: defaultSkin.id,
        kind: 'cm_to_m_zero_placeholder',
        givenText: `${totalCm} 公分`,
        answerUnit: 'm',
        targetCentis: totalCm,
        partName: defaultSkin.s2CmPart,
        promptText: defaultSkin.s2CmPrompt(totalCm),
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qCmToM.signature);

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
        skinId: defaultSkin.id,
        kind: 'one_dp_m_to_cm',
        givenText: `${givenM} 公尺`,
        answerUnit: 'cm',
        targetCentis: centis,
        partName: defaultSkin.s2MPatPart,
        promptText: defaultSkin.s2MPrompt(givenM),
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qOneDpToCm.signature);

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
        skinId: defaultSkin.id,
        kind: 'compound_to_m',
        givenText: `${comp.meters} 公尺 ${comp.cm} 公分`,
        answerUnit: 'm',
        targetCentis: totalCm,
        partName: defaultSkin.s2CompPart,
        promptText: defaultSkin.s2CompPrompt(comp.meters, comp.cm),
      };
    },
    (q) => q.signature,
    used,
    rng
  );

  const ordered = shuffle([qCmToM, qOneDpToCm, qCompound], rng);
  const skinSchedule = buildStorySkinSchedule(U7_STORY_SKINS, 3, rng, excludeFirstSkinId);
  return ordered.map((q, idx) => {
    const skin = skinSchedule[idx];
    if (q.kind === 'cm_to_m_zero_placeholder') {
      return {
        ...q,
        id: `u7-s2-q${idx + 1}`,
        skinId: skin.id,
        partName: skin.s2CmPart,
        promptText: skin.s2CmPrompt(q.targetCentis),
      };
    }
    if (q.kind === 'one_dp_m_to_cm') {
      const givenM = formatOneDecimalCentis(q.targetCentis);
      return {
        ...q,
        id: `u7-s2-q${idx + 1}`,
        skinId: skin.id,
        partName: skin.s2MPatPart,
        promptText: skin.s2MPrompt(givenM),
      };
    }
    const comp = cmToCompoundMeters(q.targetCentis);
    return {
      ...q,
      id: `u7-s2-q${idx + 1}`,
      skinId: skin.id,
      partName: skin.s2CompPart,
      promptText: skin.s2CompPrompt(comp.meters, comp.cm),
    };
  });
}

export function evaluateStage2Tape(
  question: Stage2TapeQuestion,
  rawInput: string
): Stage2TapeEvaluation {
  const lead = U7_SKIN_MAP[question.skinId].hintLead;
  if (question.answerUnit === 'cm') {
    const parsedCm = parseWholeIntInput(rawInput);
    if (parsedCm === null) {
      return {
        passed: false,
        userCentis: null,
        hint: `${lead}請先用數字鍵盤輸入整數公分數再送出喔！`,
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
        hint: `${lead}尺寸裁太短裝不上啦！1 公尺＝100 公分、0.1 公尺＝10 公分，${question.givenText} 是 ${target.whole}00 公分再加 ${target.tenths}0 公分喔！`,
      };
    }
    const dir = parsedCm > question.targetCentis ? '太長卡住支架了' : '太短裝不到固定孔';
    return {
      passed: false,
      userCentis: parsedCm,
      hint: `${lead}比對捲尺看看：你輸入的 ${parsedCm} 公分${dir}！記得 1 公尺＝100 公分、0.1 公尺＝10 公分再算一次！`,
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
          ? `${lead}公尺換算成二位小數最多只要寫到小數點後兩位（百分位）喔！`
          : `${lead}請先輸入正確的小數（例如 1.08 或 2.45）再檢驗喔！`,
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
      hint: `${lead}零件太長裝不上啦！${rawInput.trim()} 公尺其實是 ${parsedM.centis} 公分喔！${target.hundredths} 公分不到 10 公分，十分位一定要補 0！`,
    };
  }

  const dir = parsedM.centis > question.targetCentis ? '太長超出支架了' : '太短勾不到支架';
  return {
    passed: false,
    userCentis: parsedM.centis,
    hint: `${lead}看看捲尺對比：${rawInput.trim()} 公尺（${parsedM.centis} 公分）${dir}！記得 1 公分＝0.01 公尺再試一次！`,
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
  skinId: U7StorySkinId;
  storyContext: string;
  kind: Stage3CompareKind;
  leftCentis: number;
  rightCentis: number;
  leftText: string;
  rightText: string;
  expected: CompareSymbol;
  leftCarName: string;
  rightCarName: string;
}

export function generateUnit07Stage3Round(
  rng: Unit07RngFn = Math.random,
  avoidSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U7StorySkinId
): Stage3CompareQuestion[] {
  const used = new Set(avoidSignatures);
  const defaultSkin = U7_STORY_SKINS[0];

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
        skinId: defaultSkin.id,
        storyContext: defaultSkin.s3Context,
        kind: 'diff_len_one_dp_larger',
        leftCentis,
        rightCentis,
        leftText,
        rightText,
        expected: cmp > 0 ? '>' : cmp < 0 ? '<' : '=',
        leftCarName: defaultSkin.s3Pairs[0][0],
        rightCarName: defaultSkin.s3Pairs[0][1],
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
        skinId: defaultSkin.id,
        storyContext: defaultSkin.s3Context,
        kind: 'diff_len_two_dp_larger',
        leftCentis,
        rightCentis,
        leftText,
        rightText,
        expected: cmp > 0 ? '>' : cmp < 0 ? '<' : '=',
        leftCarName: defaultSkin.s3Pairs[0][0],
        rightCarName: defaultSkin.s3Pairs[0][1],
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
        skinId: defaultSkin.id,
        storyContext: defaultSkin.s3Context,
        kind: 'trailing_zero_equal',
        leftCentis: centis,
        rightCentis: centis,
        leftText,
        rightText,
        expected: '=',
        leftCarName: defaultSkin.s3Pairs[0][0],
        rightCarName: defaultSkin.s3Pairs[0][1],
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
        skinId: defaultSkin.id,
        storyContext: defaultSkin.s3Context,
        kind: 'zero_placeholder_contrast',
        leftCentis,
        rightCentis,
        leftText,
        rightText,
        expected: cmp > 0 ? '>' : cmp < 0 ? '<' : '=',
        leftCarName: defaultSkin.s3Pairs[0][0],
        rightCarName: defaultSkin.s3Pairs[0][1],
      };
    },
    (q) => q.signature,
    used,
    rng
  );

  const ordered = shuffle([qOneLarger, qTwoLarger, qTrailingEqual, qZeroContrast], rng);
  const skinSchedule = buildStorySkinSchedule(U7_STORY_SKINS, 4, rng, excludeFirstSkinId);
  return ordered.map((q, idx) => {
    const skin = skinSchedule[idx];
    const [leftCarName, rightCarName] = pickOne(skin.s3Pairs, rng);
    return {
      ...q,
      id: `u7-s3-q${idx + 1}`,
      skinId: skin.id,
      storyContext: skin.s3Context,
      leftCarName,
      rightCarName,
    };
  });
}

export function getStage3MistakeHint(q: Stage3CompareQuestion): string {
  const lead = U7_SKIN_MAP[q.skinId].hintLead;
  if (q.kind === 'trailing_zero_equal') {
    return `${lead}展開百格條比對看看！${q.leftText} 和 ${q.rightText} 填滿的能量條與小格完全一樣多，小數最尾巴多寫 0 大小不變喔！`;
  }
  if (q.kind === 'diff_len_one_dp_larger') {
    return `${lead}別被字數多騙囉！看看對齊好的十分位條：個位一樣後比「十分位」，哪一邊的 0.1 能量條比較多條呢？`;
  }
  if (q.kind === 'zero_placeholder_contrast') {
    return `${lead}注意看十分位！一個是 0 條能量條加上小微晶格，另一個有好幾條 0.1 能量條，從左往右一位一位比就清楚囉！`;
  }
  return `${lead}看看展開後的十分位條與百分位微晶格：兩邊十分位一樣長，最後要比的是多出來的百分位小格喔！`;
}

/* ============================================================================
 * 關卡 4：進站秒差直式計時板（每輪 3 題：位數不同相加、整數減二位小數、跨位退位減法）
 * ========================================================================== */

export type Stage4ArithKind = 'diff_dp_add' | 'whole_minus_two_dp' | 'cross_borrow_sub';

export interface Stage4VerticalQuestion {
  id: string;
  signature: string;
  skinId: U7StorySkinId;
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

export function generateUnit07Stage4Round(
  rng: Unit07RngFn = Math.random,
  avoidSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U7StorySkinId
): Stage4VerticalQuestion[] {
  const used = new Set(avoidSignatures);
  const defaultSkin = U7_STORY_SKINS[0];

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
        skinId: defaultSkin.id,
        kind: 'diff_dp_add',
        operator: '+',
        topCentis,
        bottomCentis,
        topText,
        bottomText,
        answerCentis,
        initialBottomShift,
        storyText: defaultSkin.s4Add(topText, bottomText),
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qDiffAdd.signature);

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
        skinId: defaultSkin.id,
        kind: 'whole_minus_two_dp',
        operator: '-',
        topCentis,
        bottomCentis,
        topText,
        bottomText,
        answerCentis,
        initialBottomShift: -1,
        storyText: defaultSkin.s4WholeSub(topText, bottomText),
      };
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(qWholeSub.signature);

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
        skinId: defaultSkin.id,
        kind: 'cross_borrow_sub',
        operator: '-',
        topCentis,
        bottomCentis,
        topText,
        bottomText,
        answerCentis,
        initialBottomShift,
        storyText: defaultSkin.s4BorrowSub(topText, bottomText),
      };
    },
    (q) => q.signature,
    used,
    rng
  );

  const ordered = shuffle([qDiffAdd, qWholeSub, qCrossBorrow], rng);
  const skinSchedule = buildStorySkinSchedule(U7_STORY_SKINS, 3, rng, excludeFirstSkinId);
  return ordered.map((q, idx) => {
    const skin = skinSchedule[idx];
    const storyText =
      q.kind === 'diff_dp_add'
        ? skin.s4Add(q.topText, q.bottomText)
        : q.kind === 'whole_minus_two_dp'
          ? skin.s4WholeSub(q.topText, q.bottomText)
          : skin.s4BorrowSub(q.topText, q.bottomText);
    return {
      ...q,
      id: `u7-s4-q${idx + 1}`,
      skinId: skin.id,
      storyText,
    };
  });
}

export function evaluateStage4Answer(
  q: Stage4VerticalQuestion,
  rawInput: string
): { passed: boolean; showZeroHelper: boolean; hint?: string } {
  const lead = U7_SKIN_MAP[q.skinId].hintLead;
  const parsed = parseDecimalInputToCentis(rawInput);
  if (!parsed.valid) {
    return {
      passed: false,
      showZeroHelper: false,
      hint:
        parsed.reason === 'too_many_decimals'
          ? `${lead}這題的結果最多到小數點後兩位（百分位），再檢查看看喔！`
          : `${lead}請先用數字鍵盤輸入計算結果（記得點小數點）再送出喔！`,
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
        hint: `${lead}不能直接把 .${botSplit.tenths}${botSplit.hundredths} 抄下來喔！看看上方虛線「.00」：0 不夠減要先向個位借 1 退位！`,
      };
    }
    return {
      passed: false,
      showZeroHelper: true,
      hint: `${lead}再檢查看看退位計算！把整數 ${q.topText} 看成 ${q.topText}.00，從百分位開始一步步借位減！`,
    };
  }

  if (q.kind === 'cross_borrow_sub') {
    return {
      passed: false,
      showZeroHelper: !q.topText.includes('.') || q.topText.split('.')[1].length === 1,
      hint: `${lead}從最右邊的百分位開始減，不夠減就跟左邊借 1（借 1 個 0.1＝10 個 0.01），再算一次！`,
    };
  }

  return {
    passed: false,
    showZeroHelper: false,
    hint: `${lead}小數點已經對齊囉！從最右邊的百分位開始加，滿 10 記得往左進位 1，再核對一下每個位數！`,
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
  skinId: U7StorySkinId;
  storyContext: string;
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
  skinId: U7StorySkinId;
  storyContext: string;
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
  skinId: U7StorySkinId;
  storyContext: string;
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
  rng: Unit07RngFn,
  skinId: U7StorySkinId
): Stage5DetectiveQuestion {
  const skin = U7_SKIN_MAP[skinId];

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
      skinId: skin.id,
      storyContext: `${skin.worldLabel}的菜鳥紀錄員把小數直式算錯了，找出出錯步驟！`,
      errorType,
      problemTitle: `${skin.worldLabel}合計計算：${topStr} ＋ ${botStr}`,
      steps: [
        `把 ${topStr} 寫在上方，${botStr} 寫在下方準備列直式`,
        `把最右邊的「${aT}」和「${bH}」靠右對齊，直接照整數對齊相加`,
        `算出總和為 ${wrongStr} ${skin.unitLabel}並送出紀錄`,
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
      skinId: skin.id,
      storyContext: `${skin.worldLabel}換算長度出了包，揪出錯誤步驟與理由！`,
      errorType,
      problemTitle: `${skin.worldLabel}換算「${m} 公尺 ${cm} 公分」成公尺`,
      steps: [
        `確認整數部分有 ${m} 公尺，寫在小數點左邊的個位`,
        `直接把零頭 ${cm} 公分接在小數點後面，寫成 ${wrongStr} 公尺`,
        `把 ${wrongStr} 公尺填進${skin.ccPartName}檢驗單`,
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
      skinId: skin.id,
      storyContext: `${skin.worldLabel}的減法計算有漏洞，找出最先出錯的步驟！`,
      errorType,
      problemTitle: `${skin.worldLabel}差值計算：${topOnes} － ${botStr}`,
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
    skinId: skin.id,
    storyContext: `${skin.worldLabel}比大小出錯了，點出出錯步驟與理由！`,
    errorType,
    problemTitle: `${skin.worldLabel}數值比較：${aStr} 與 ${bStr}`,
    steps: [
      `先看兩個數的個位都是 ${w}，所以接著看小數點後面的部分`,
      `看到 ${bStr} 的小數部分「${twoT}${twoH}」有兩位數，比「${oneT}」大，就斷定 ${bStr} ＞ ${aStr}`,
      `在紀錄表上把 ${bStr} 標記成較大的數值`,
    ],
    wrongStepIndex: 1,
    reasons,
  };
}

function buildReverseTimingQuestion(
  rng: Unit07RngFn,
  skinId: U7StorySkinId
): Stage5ReverseTimingQuestion {
  const skin = U7_SKIN_MAP[skinId];
  const [carA, carB, carC] = pickOne(skin.s5ReverseSets, rng);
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
      skinId: skin.id,
      storyContext: `${skin.worldLabel}三組快慢線索倒推，算出${carC}的單段秒數！`,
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
      skinId: skin.id,
      storyContext: `${skin.worldLabel}逆向推理三組秒差，找出${carA}的單段秒數！`,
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
    skinId: skin.id,
    storyContext: `${skin.worldLabel}依快慢秒差推算，求出${carC}的單段秒數！`,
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
  weights: readonly [number, number, number, number];
}

const BALLAST_COLOR_CLASSES = [
  'bg-sky-50 border-sky-300 text-sky-950',
  'bg-indigo-50 border-indigo-300 text-indigo-950',
  'bg-teal-50 border-teal-300 text-teal-950',
  'bg-amber-50 border-amber-300 text-amber-950',
] as const;

const BALLAST_PRESETS: readonly BallastPreset[] = [
  { id: 'bp-1', minWeightCentis: 440, maxWeightCentis: 500, weights: [145, 115, 85, 65] },
  { id: 'bp-2', minWeightCentis: 460, maxWeightCentis: 520, weights: [160, 125, 90, 55] },
  { id: 'bp-3', minWeightCentis: 380, maxWeightCentis: 440, weights: [135, 105, 75, 45] },
  { id: 'bp-4', minWeightCentis: 420, maxWeightCentis: 480, weights: [150, 110, 80, 60] },
  { id: 'bp-5', minWeightCentis: 400, maxWeightCentis: 460, weights: [140, 105, 80, 55] },
  { id: 'bp-6', minWeightCentis: 450, maxWeightCentis: 510, weights: [155, 120, 85, 60] },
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
  const lead = U7_SKIN_MAP[q.skinId].hintLead;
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
      hint: `${lead}磅秤上還沒有放零件喔！先點擊各零件的「＋」自由配重再上磅秤檢驗！`,
    };
  }

  if (distinctTypes < q.minDistinctTypes) {
    return {
      passed: false,
      totalCentis,
      distinctTypes,
      reasonKey: 'too_few_types',
      hint: `${lead}磅秤讀數 ${totalText} 公斤，只選了 ${distinctTypes} 種！條件規定「至少要選用 ${q.minDistinctTypes} 種不同零件」才平衡喔！`,
    };
  }

  if (totalCentis < q.minWeightCentis) {
    const shortCentis = subCentis(q.minWeightCentis, totalCentis);
    return {
      passed: false,
      totalCentis,
      distinctTypes,
      reasonKey: 'underweight',
      hint: `${lead}磅秤讀數 ${totalText} 公斤太輕了（距離下限 ${minText} 公斤還差 ${formatCentis(shortCentis, { fixedTwo: true })} 公斤），再補加一些配重零件吧！`,
    };
  }

  if (totalCentis > q.maxWeightCentis) {
    const overCentis = subCentis(totalCentis, q.maxWeightCentis);
    return {
      passed: false,
      totalCentis,
      distinctTypes,
      reasonKey: 'overweight',
      hint: `${lead}磅秤讀數 ${totalText} 公斤超重了（超過上限 ${maxText} 公斤多了 ${formatCentis(overCentis, { fixedTwo: true })} 公斤），減少或換輕一點的零件試試！`,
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

function buildBallastQuestion(
  rng: Unit07RngFn,
  skinId: U7StorySkinId
): Stage5BallastQuestion {
  const skin = U7_SKIN_MAP[skinId];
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

  const themedParts = preset.weights.map((weightCentis, idx) => ({
    name: skin.s5BallastParts[idx],
    weightCentis,
    colorClass: BALLAST_COLOR_CLASSES[idx],
  }));

  const shuffledParts: BallastPart[] = shuffle(themedParts, rng).map((p, idx) => ({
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
    skinId: skin.id,
    storyContext: `${skin.worldLabel}零件配重任務：達成重量區間與至少三種零件！`,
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

function buildUnit07Stage5ClassicSlots(
  rng: Unit07RngFn,
  avoidSignatures: Set<string>,
  skinIds: readonly [U7StorySkinId, U7StorySkinId, U7StorySkinId]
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
      return buildDetectiveQuestion(errType, r, skinIds[0]);
    },
    (q) => q.signature,
    used,
    rng
  );
  used.add(q1.signature);

  const q2 = pickDistinct<Stage5ReverseTimingQuestion>(
    'math-4a-unit07:stage5:reverse',
    (r) => buildReverseTimingQuestion(r, skinIds[1]),
    (q) => q.signature,
    used,
    rng
  );
  used.add(q2.signature);

  const q3 = pickDistinct<Stage5BallastQuestion>(
    'math-4a-unit07:stage5:ballast',
    (r) => buildBallastQuestion(r, skinIds[2]),
    (q) => q.signature,
    used,
    rng
  );

  return [q1, q2, q3];
}

export function generateUnit07Stage5Round(
  rng: Unit07RngFn = Math.random,
  avoidSignatures: Set<string> = new Set(),
  excludeFirstSkinId?: U7StorySkinId
): Unit07Stage5Round {
  const skinSchedule = buildStorySkinSchedule(U7_STORY_SKINS, 3, rng, excludeFirstSkinId);
  return buildUnit07Stage5ClassicSlots(rng, avoidSignatures, [
    skinSchedule[0].id,
    skinSchedule[1].id,
    skinSchedule[2].id,
  ]);
}

export type Unit07Stage5DynamicQuestion =
  | Unit07QuestionAskerQuestion
  | Unit07ContradictionCourtQuestion
  | Stage5DetectiveQuestion
  | Stage5ReverseTimingQuestion
  | Stage5BallastQuestion;

export type Unit07Stage5DynamicRound = [
  Unit07QuestionAskerQuestion | Unit07ContradictionCourtQuestion,
  Stage5DetectiveQuestion | Stage5ReverseTimingQuestion,
  Stage5BallastQuestion,
];

export type Unit07Stage5PoolOptions = Stage5PoolOptions & {
  excludeFirstSkinId?: U7StorySkinId;
};

/**
 * 第 7 單元關卡 5 升級版「動態 5 選 3 題型輪替池」：
 * 1. 新思維機制（3 問猜真相 ↔ 矛盾法庭，相鄰輪次優先切換）
 * 2. 既有邏輯題（計時員抓錯偵探 或 排位賽秒差逆向倒推 隨機抽）
 * 3. 既有開放式空力零件配重總監壓軸
 */
export function generateUnit07Stage5DynamicRound(
  rng: Unit07RngFn = Math.random,
  options: Unit07Stage5PoolOptions = {}
): Unit07Stage5DynamicRound {
  const prev = new Set(options.prevSignatures ?? []);
  const skinSchedule = buildStorySkinSchedule(
    U7_STORY_SKINS,
    3,
    rng,
    options.excludeFirstSkinId
  );
  return composeStage5DynamicRound(
    rng,
    {
      buildQuestionAsker: () =>
        generateUnit07QuestionAsker(rng, prev, { skinId: skinSchedule[0].id }),
      buildContradictionCourt: () =>
        generateUnit07ContradictionCourt(rng, prev, { skinId: skinSchedule[0].id }),
      buildClassicRound: () =>
        buildUnit07Stage5ClassicSlots(rng, prev, [
          skinSchedule[1].id,
          skinSchedule[1].id,
          skinSchedule[2].id,
        ]),
    },
    options
  );
}
