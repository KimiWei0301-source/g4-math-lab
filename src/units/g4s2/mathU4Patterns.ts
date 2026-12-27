/**
 * 康軒四下（g4s2）數學第 4 單元《數量規律》純 TypeScript 題庫、規律驗算與 Manifest 引擎
 * - 零 React runtime 匯入、零語音依賴
 * - 嚴守 108 課綱 R-4-4（數量模式與推理 II：週期圖形、遞增差值、二維數字表、奇偶數加減乘）
 * - 嚴禁混入五年級以上 R-5-3（代數文字符號 x、y、n）或 R-6-4（等差級數總和公式）
 */

import type { MisconceptionMeta, StageMeta, UnitManifest } from '../../types/unit';
import {
  generateFreshProcedural,
  type DeckStorageAdapter,
} from '../../utils/antiRepeatDeck';
import {
  pickOne,
  pickUniqueDistractors,
  randInt,
  shuffleWithRng,
  type RngFn,
} from '../../utils/g4s2MathHelpers';

export const G4S2_MATH_U4_ID = 'g4s2_math_u4' as const;

export type U4VisualCue =
  | 'none'
  | 'flag_group_tail_glow'
  | 'stair_diff_highlight'
  | 'seat_full_rows_glow'
  | 'energy_orb_pair_merge'
  | 'even_shield_pair_lock';

export type U4MisconceptionTag =
  | 'remainder_zero_as_first'
  | 'flag_remainder_offset'
  | 'growth_shared_edge_or_diff'
  | 'grid_divisible_row_off_by_one'
  | 'calendar_step_offset'
  | 'odd_plus_odd_as_odd'
  | 'parity_ones_digit_check'
  | 'parity_add_sub_rule'
  | 'odd_times_even_as_odd'
  | 'parity_mul_rule'
  | 'dual_clue_elimination';

export const U4_MISCONCEPTION_GUIDANCE = {
  remainder_zero_as_first: {
    hint: '剛好整除沒有餘數，代表剛好排滿最後一組的「最後一個」，不是下一組的第一個喔！',
    visualCue: 'flag_group_tail_glow' as U4VisualCue,
  },
  odd_plus_odd_as_odd: {
    hint: '兩個奇數各自多出來的 1 湊在一起，剛好配成一對，所以「奇數＋奇數＝偶數」喔！',
    visualCue: 'energy_orb_pair_merge' as U4VisualCue,
  },
  odd_times_even_as_odd: {
    hint: '乘法只要其中有一個是偶數，就像把每份都配成雙，乘起來一定都是偶數喔！',
    visualCue: 'even_shield_pair_lock' as U4VisualCue,
  },
  grid_divisible_row_off_by_one: {
    hint: '剛好整除沒有多出來，代表坐在這一排的「最後一個位子」，不會跳進下一排喔！',
    visualCue: 'seat_full_rows_glow' as U4VisualCue,
  },
} as const;

export const G4S2_MATH_U4_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '4-1',
    title: '賽道彩旗循環陣',
    subtitle: '3 至 5 種圖案週期循環，掌握餘數與整除（餘 0＝組尾）規律',
    ruleSummary:
      '找重複圖案的第幾個時，先數出「幾個一組」再做除法：有餘數就從組頭往後數，剛好整除沒有餘數就是每一組的最後一個！',
    badge: {
      id: 'g4s2-u4-badge-stage-1',
      stageId: 'stage-1',
      name: '彩旗週期領航盾',
      subtitle: '破解循環週期與整除組尾陷阱',
      kind: 'shield',
      accentColor: '#4f46e5',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '4-1・4-2',
    title: '能源積木階梯塔',
    subtitle: '觀察前 4 組圖形增加量，列表推算第 5 至 8 組數量',
    ruleSummary:
      '觀察遞增圖形時，先算算看相鄰兩組「每次多增加幾個」：無論每次增加相同數量，或每次多加 1 個，只要一步步列出差值就能推算後面！',
    badge: {
      id: 'g4s2-u4-badge-stage-2',
      stageId: 'stage-2',
      name: '能源階梯推演盾',
      subtitle: '用相鄰差值表精準預判圖形數量',
      kind: 'shield',
      accentColor: '#0284c7',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '4-2',
    title: '高鐵與月曆密碼表',
    subtitle: '破解 4 至 6 欄座位表與 7 欄月曆的行列、整除邊界與對角規律',
    ruleSummary:
      '在每排固定幾格的數字表中，用號碼除以每排格數：剛好整除就落在該排最後一格；月曆同一行往下加 7、往右下加 8、往左下加 6！',
    badge: {
      id: 'g4s2-u4-badge-stage-3',
      stageId: 'stage-3',
      name: '二維座標解碼盾',
      subtitle: '掌握座位表整除邊界與 7 欄月曆秘密',
      kind: 'timing',
      accentColor: '#0d9488',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '4-3',
    title: '奇偶數加減偵測器',
    subtitle: '不硬算直式，看個位數字秒判大數加減的奇偶結果',
    ruleSummary:
      '判斷奇數或偶數只看「個位數字」：同類相加減（奇加減奇、偶加減偶）結果一定是偶數；一奇一偶相加減結果一定是奇數！',
    badge: {
      id: 'g4s2-u4-badge-stage-4',
      stageId: 'stage-4',
      name: '奇偶能量感應盾',
      subtitle: '免列直式秒判大數加減奇偶結果',
      kind: 'shield',
      accentColor: '#7c3aed',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '4-3',
    title: '奇偶乘法與綜合破案',
    subtitle: '破解奇偶乘法鐵律，結合門牌與座位表進行雙條件推理',
    ruleSummary:
      '乘法世界裡只要有一個偶數，積就一定是偶數；只有「奇數 × 奇數」才會得到奇數！把這條規律和座位表結合，就能快速刪去錯誤線索！',
    badge: {
      id: 'g4s2-u4-badge-stage-5',
      stageId: 'stage-5',
      name: '星狐密碼總監金盃',
      subtitle: '制霸奇偶乘法與雙條件密碼破案',
      kind: 'trophy',
      accentColor: '#b45309',
    },
  },
];

export const G4S2_MATH_U4_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '賽道彩旗循環陣',
    misconception:
      '遇到剛好整除、餘數為 0 時，誤以為「餘 0」要選第 1 個圖案，忘記整除代表剛好排完該組最後一個。',
    parentPrompt:
      '請孩子用 3 種色筆畫出「紅、藍、黃」排兩組，數數第 6 支筆是什麼顏色，再對照 6 ÷ 3 剛好整除沒有餘數的位置！',
    parentPromptPlain:
      '請孩子畫出紅藍黃排兩組，數第 6 支是什麼顏色，再對照 6 除以 3 剛好整除的位置。',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '能源積木階梯塔',
    misconception:
      '算並排正方形吸管時直接用「圖號 × 4」而忘記相鄰共用邊，或遇到階梯方塊每次增加量不同（+2、+3、+4）卻誤以為固定加同樣的數。',
    parentPrompt:
      '請孩子把相鄰兩組圖形圈出「新長出來的部分」，一邊圈一邊說每次多加了幾個，就能看出是固定增加還是越加越多喔！',
    parentPromptPlain:
      '請孩子把相鄰兩組圖形圈出新長出來的部分，一邊圈一邊說每次多加幾個，看出規律。',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '高鐵與月曆密碼表',
    misconception:
      '在 4 欄座位表找第 12 號時，看到 12 ÷ 4 ＝ 3 就習慣性再加 1 誤算成第 4 排，或把月曆斜角加 8 與加 6 搞反。',
    parentPrompt:
      '陪孩子看家裡的月曆指指看：每週 7 天，往下跳一週加 7，往右下多一天是加 8，往左下少一天是加 6，用手指走一次就不會搞混！',
    parentPromptPlain:
      '陪孩子看月曆指指看，往下跳一週加 7、往右下加 8、往左下加 6，並核對座位表整除最後一格。',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '奇偶數加減偵測器',
    misconception:
      '看到四位大數就想埋頭算直式，或誤以為「奇數 ＋ 奇數」還是奇數，忘記兩個落單的 1 可以湊成一對偶數。',
    parentPrompt:
      '用兩組奇數顆積木（例如 3 顆和 5 顆）兩兩配對，讓孩子把各自多出來的那 1 顆合在一起，親眼看見奇加奇變成偶數！',
    parentPromptPlain:
      '用 3 顆和 5 顆積木兩兩配對，把各自多出的 1 顆合起來，親眼看見奇數加奇數變成偶數。',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '奇偶乘法與綜合破案',
    misconception:
      '把加減法的「奇＋偶＝奇」套用到乘法，誤以為「奇 × 偶」也是奇數，忽略乘法只要出現偶數就能全部配成雙。',
    parentPrompt:
      '可以問孩子：「3 個一組、排成 4 組（3 × 4），如果每兩組配成一對，會不會有剩下的？」讓孩子自己說出為什麼奇乘偶一定是偶數！',
    parentPromptPlain:
      '問孩子 3 乘 4 把每兩組配成一對會不會有剩下的，讓孩子自己說出為什麼奇數乘偶數一定是偶數。',
  },
];

export const g4s2MathU4Manifest: UnitManifest = {
  id: G4S2_MATH_U4_ID,
  semesterId: 'g4s2',
  subject: 'math',
  subjectLabel: '數學',
  gradeLabel: '康軒四下',
  unitCode: '第 4 單元',
  title: '數量規律',
  themeTitle: 'F1 賽道密碼與星狐能源陣列',
  description:
    '破解 F1 賽道彩旗循環、推算星狐能源積木階梯、解讀高鐵座位表與月曆規律，用奇偶數雷達秒速破案！',
  hubLabel: '賽道密碼站',
  accentColor: '#4f46e5',
  themeKey: 'shield',
  stages: G4S2_MATH_U4_STAGES,
  misconceptions: G4S2_MATH_U4_MISCONCEPTIONS,
};

/* ============================================================================
 * 共用選項型別與去重幫手
 * ============================================================================ */

export interface U4ChoiceOption {
  id: string;
  label: string;
  subLabel?: string;
}

export interface U4EvalResult {
  passed: boolean;
  misconceptionTag?: U4MisconceptionTag;
  hint?: string;
  visualCue: U4VisualCue;
}

function makeFourU4Options(
  correct: U4ChoiceOption,
  primaryDistractors: readonly U4ChoiceOption[],
  fallbackDistractors: readonly U4ChoiceOption[],
  rng: RngFn,
  getKey: (item: U4ChoiceOption) => string = (item) => item.id
): U4ChoiceOption[] {
  const distractors = pickUniqueDistractors(
    correct,
    primaryDistractors,
    fallbackDistractors,
    3,
    getKey
  );
  return shuffleWithRng([correct, ...distractors], rng);
}

/* ============================================================================
 * Stage 1：賽道彩旗循環陣（週期重複圖形，每輪必含至少 2 題整除餘數為 0）
 * ============================================================================ */

export type U4FlagSymbolId =
  | 'red_bolt'
  | 'blue_star'
  | 'amber_check'
  | 'emerald_wing'
  | 'violet_comet'
  | 'orange_turbo';

export interface U4FlagSymbol {
  id: U4FlagSymbolId;
  name: string;
  shortName: string;
  color: string;
  bgLight: string;
  shape: 'bolt' | 'star' | 'check' | 'wing' | 'comet' | 'turbo';
}

export const U4_FLAG_SYMBOLS: readonly U4FlagSymbol[] = [
  { id: 'red_bolt', name: '紅閃電旗', shortName: '紅閃電', color: '#dc2626', bgLight: '#fef2f2', shape: 'bolt' },
  { id: 'blue_star', name: '藍星辰旗', shortName: '藍星辰', color: '#2563eb', bgLight: '#eff6ff', shape: 'star' },
  { id: 'amber_check', name: '黃方格旗', shortName: '黃方格', color: '#d97706', bgLight: '#fffbeb', shape: 'check' },
  { id: 'emerald_wing', name: '綠疾風旗', shortName: '綠疾風', color: '#059669', bgLight: '#ecfdf5', shape: 'wing' },
  { id: 'violet_comet', name: '紫彗星旗', shortName: '紫彗星', color: '#7c3aed', bgLight: '#f5f3ff', shape: 'comet' },
  { id: 'orange_turbo', name: '橘渦輪旗', shortName: '橘渦輪', color: '#ea580c', bgLight: '#fff7ed', shape: 'turbo' },
] as const;

export interface U4Stage1Question {
  id: string;
  signature: string;
  period: 3 | 4 | 5;
  cycle: U4FlagSymbol[];
  /** 畫面上展示的旗幟序列（2 完整循環＋前 2 面） */
  previewFlags: U4FlagSymbol[];
  targetIndex: number; // 15..65
  remainder: number; // 0..period-1
  isDivisible: boolean;
  correctFlag: U4FlagSymbol;
  options: U4ChoiceOption[];
  correctOptionId: U4FlagSymbolId;
  scenario: string;
  prompt: string;
  successDetail: string;
}

/** 確定性計算週期循環第 targetIndex 個元素（1-indexed） */
export function computeCyclicItem<T>(cycle: readonly T[], targetIndex: number): {
  item: T;
  remainder: number;
  indexInCycle: number;
} {
  const period = cycle.length;
  const remainder = targetIndex % period;
  const indexInCycle = remainder === 0 ? period - 1 : remainder - 1;
  return {
    item: cycle[indexInCycle],
    remainder,
    indexInCycle,
  };
}

const S1_SCENARIOS = [
  'F1 主直線賽道兩旁依固定順序插滿彩色領航旗，車隊工程師想知道遠處指定位置的旗幟樣式！',
  '星狐能源走廊依照重複順序掛起導航彩旗，請算出指定編號的旗子是哪一種圖案。',
  '維修區終點門上重複懸掛彩旗陣列，依規律推算後面的指定旗幟會是哪一面吧！',
] as const;

function buildU4Stage1Question(rng: RngFn, slotIndex: number): U4Stage1Question {
  // slot 0 與 slot 1 強制為「整除（餘數為 0）」，保證每輪至少 2 題整除
  const forceDivisible = slotIndex === 0 || slotIndex === 1;
  const periodPool: (3 | 4 | 5)[] = [3, 4, 5];
  const period =
    slotIndex === 0
      ? pickOne([4, 5] as const, rng)
      : slotIndex === 1
        ? pickOne([3, 4] as const, rng)
        : pickOne(periodPool, rng);

  const shuffledAll = shuffleWithRng(U4_FLAG_SYMBOLS, rng);
  const cycle = shuffledAll.slice(0, period);
  const outsideSymbols = shuffledAll.slice(period);

  let targetIndex: number;
  if (forceDivisible) {
    const minMult = Math.ceil(15 / period);
    const maxMult = Math.floor(65 / period);
    targetIndex = randInt(minMult, maxMult, rng) * period;
  } else {
    const rem = randInt(1, period - 1, rng);
    const minMult = Math.ceil((15 - rem) / period);
    const maxMult = Math.floor((65 - rem) / period);
    targetIndex = randInt(minMult, maxMult, rng) * period + rem;
  }

  const { item: correctFlag, remainder } = computeCyclicItem(cycle, targetIndex);
  const isDivisible = remainder === 0;
  const quotient = Math.floor(targetIndex / period);

  // 展示前 2 組完整循環＋第 3 組前 2 個（共 period * 2 + 2 面）
  const previewLength = period * 2 + 2;
  const previewFlags: U4FlagSymbol[] = Array.from({ length: previewLength }, (_, idx) => {
    return cycle[idx % period];
  });

  const correctOption: U4ChoiceOption = {
    id: correctFlag.id,
    label: correctFlag.name,
  };

  // 整除時務必把第 1 個圖案放入主要誘答池，考驗餘 0＝組尾迷思
  const primaryPool: U4FlagSymbol[] = [];
  if (isDivisible) {
    primaryPool.push(cycle[0]);
  } else {
    primaryPool.push(cycle[period - 1], cycle[0]);
  }
  for (const sym of cycle) {
    if (sym.id !== correctFlag.id) primaryPool.push(sym);
  }
  const fallbackPool: U4FlagSymbol[] = outsideSymbols;

  const options = makeFourU4Options(
    correctOption,
    primaryPool.map((s) => ({ id: s.id, label: s.name })),
    fallbackPool.map((s) => ({ id: s.id, label: s.name })),
    rng,
    (o) => o.id
  );

  const successDetail = isDivisible
    ? `每 ${period} 面旗一組，${targetIndex} ÷ ${period} ＝ ${quotient} 剛好整除，所以是每組最後一面「${correctFlag.name}」！`
    : `每 ${period} 面旗一組，${targetIndex} ÷ ${period} ＝ ${quotient} 餘 ${remainder}，從組頭往後數第 ${remainder} 面就是「${correctFlag.name}」！`;

  return {
    id: `u4-s1-p${period}-t${targetIndex}-${cycle[0].id}`,
    signature: `u4s1:p${period}:t${targetIndex}:${cycle.map((c) => c.id).join('-')}`,
    period,
    cycle,
    previewFlags,
    targetIndex,
    remainder,
    isDivisible,
    correctFlag,
    options,
    correctOptionId: correctFlag.id,
    scenario: pickOne(S1_SCENARIOS, rng),
    prompt: `依照上方每 ${period} 面彩旗重複一次的規律，請問第 ${targetIndex} 面彩旗是哪一種？`,
    successDetail,
  };
}

export function generateU4Stage1Round(
  rng: RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  storage?: DeckStorageAdapter
): U4Stage1Question[] {
  const items = generateFreshProcedural<U4Stage1Question>({
    deckKey: 'g4s2_math_u4_stage1',
    semesterId: 'g4s2',
    count: 5,
    generator: (r, idx) => buildU4Stage1Question(r, idx),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures,
    storage,
  });
  return shuffleWithRng(items, rng);
}

export function evaluateU4Stage1Answer(
  question: U4Stage1Question,
  chosenFlagId: string
): U4EvalResult {
  if (chosenFlagId === question.correctOptionId) {
    return { passed: true, visualCue: 'flag_group_tail_glow' };
  }
  // 迷思 1：餘數為 0 誤選第 1 個圖案
  if (question.isDivisible && chosenFlagId === question.cycle[0].id) {
    return {
      passed: false,
      misconceptionTag: 'remainder_zero_as_first',
      hint: U4_MISCONCEPTION_GUIDANCE.remainder_zero_as_first.hint,
      visualCue: U4_MISCONCEPTION_GUIDANCE.remainder_zero_as_first.visualCue,
    };
  }
  if (question.isDivisible) {
    return {
      passed: false,
      misconceptionTag: 'remainder_zero_as_first',
      hint: `先算出 ${question.targetIndex} ÷ ${question.period} 有沒有餘數！剛好整除代表剛好停在每一組的「最後一面」喔。`,
      visualCue: 'flag_group_tail_glow',
    };
  }
  return {
    passed: false,
    misconceptionTag: 'flag_remainder_offset',
    hint: `每 ${question.period} 面彩旗排成一組，先做除法看看 ${question.targetIndex} ÷ ${question.period} 會剩下幾面，再從第 1 面往後數喔！`,
    visualCue: 'flag_group_tail_glow',
  };
}

/* ============================================================================
 * Stage 2：能源積木階梯塔（前 4 組 SVG 圖形 → 推算第 5 至 8 組，嚴禁代數符號）
 * ============================================================================ */

export type U4GrowthPatternKind =
  | 'square_straws'
  | 'triangle_straws'
  | 'pentagon_straws'
  | 'staircase_blocks'
  | 'cross_blocks'
  | 'square_grid_blocks';

export interface U4Stage2Question {
  id: string;
  signature: string;
  patternKind: U4GrowthPatternKind;
  patternTitle: string;
  unitNoun: string;
  /** 圖 1 至 圖 4 精確數量（供測試與解題後對照，答題前絕不預先顯示總和） */
  firstFourCounts: [number, number, number, number];
  /** 相鄰差值（例如 [3, 3, 3] 或 [2, 3, 4]） */
  stepDiffs: [number, number, number];
  targetStep: 5 | 6 | 7 | 8;
  correctCount: number;
  options: U4ChoiceOption[];
  correctOptionId: string;
  scenario: string;
  prompt: string;
  successDetail: string;
}

/** 確定性計算第 step 組（1-indexed）的積木或能量棒數量 */
export function computeGrowthCount(kind: U4GrowthPatternKind, step: number): number {
  switch (kind) {
    case 'square_straws':
      // 圖 1 = 4，每多 1 個並排正方形多 3 根（共用 1 根邊）
      return 4 + (step - 1) * 3;
    case 'triangle_straws':
      // 圖 1 = 3，每多 1 個並排三角形多 2 根
      return 3 + (step - 1) * 2;
    case 'pentagon_straws':
      // 圖 1 = 5，每多 1 個並排五邊形多 4 根
      return 5 + (step - 1) * 4;
    case 'staircase_blocks':
      // 階梯方塊：1, 3, 6, 10, 15, 21, 28, 36
      return (step * (step + 1)) / 2;
    case 'cross_blocks':
      // 十字能源陣：中心 1 塊＋四方向各加 1 塊（1, 5, 9, 13, ...）
      return 1 + (step - 1) * 4;
    case 'square_grid_blocks':
      // 正方形方陣：1, 4, 9, 16, 25, 36, 49, 64
      return step * step;
  }
}

interface U4GrowthMeta {
  kind: U4GrowthPatternKind;
  title: string;
  unitNoun: string;
  scenario: string;
  makeSuccessDetail: (targetStep: number, ans: number) => string;
  makeDistractorValues: (targetStep: number, ans: number) => number[];
}

const U4_GROWTH_CATALOG: readonly U4GrowthMeta[] = [
  {
    kind: 'square_straws',
    title: '並排正方形能量棒',
    unitNoun: '根能量棒',
    scenario: '星狐技師用發光能量棒排成一排相連的正方形，相鄰的正方形會共用中間那一根能量棒。',
    makeSuccessDetail: (s, ans) =>
      `圖 1 用 4 根，每往後多排 1 個正方形只會多加 3 根，推算到第 ${s} 組一共需要 ${ans} 根能量棒！`,
    makeDistractorValues: (s, ans) => [s * 4, ans - 3, ans + 3, ans - 1, ans + 1],
  },
  {
    kind: 'triangle_straws',
    title: '並排三角形支架',
    unitNoun: '根支架',
    scenario: '賽道護欄用三角形支架一格接一格串聯起來，相鄰的三角形共用中間一根斜支架。',
    makeSuccessDetail: (s, ans) =>
      `圖 1 用 3 根，每往後多接 1 個三角形只增加 2 根，一步步往後加到第 ${s} 組就是 ${ans} 根支架！`,
    makeDistractorValues: (s, ans) => [s * 3, ans - 2, ans + 2, ans + 1, ans - 1],
  },
  {
    kind: 'pentagon_straws',
    title: '連環五邊形護盾框',
    unitNoun: '根光條',
    scenario: '星狐陣列把五邊形能量框一個接一個相連起來，相鄰兩個框共用一條邊。',
    makeSuccessDetail: (s, ans) =>
      `圖 1 用 5 根，每多接 1 個五邊形多增加 4 根，往後推算到第 ${s} 組剛好是 ${ans} 根光條！`,
    makeDistractorValues: (s, ans) => [s * 5, ans - 4, ans + 4, ans - 2, ans + 2],
  },
  {
    kind: 'staircase_blocks',
    title: '星狐能源階梯塔',
    unitNoun: '塊積木',
    scenario: '能源發電塔每一層都在底部多加一排階梯方塊，越往後疊得越高。',
    makeSuccessDetail: (s, ans) =>
      `從圖 1 開始每次增加的數量是 ＋2、＋3、＋4、＋5……依序累加到第 ${s} 組一共有 ${ans} 塊積木！`,
    makeDistractorValues: (s, ans) => [
      10 + (s - 4) * 4,
      computeGrowthCount('staircase_blocks', s - 1),
      ans + s,
      ans - 2,
      ans + 2,
    ],
  },
  {
    kind: 'cross_blocks',
    title: '十字擴散能源陣',
    unitNoun: '顆能量方塊',
    scenario: '賽道指揮台從中心 1 顆方塊開始，每升一級就在上下左右四個方向各多延伸 1 顆方塊。',
    makeSuccessDetail: (s, ans) =>
      `圖 1 是 1 顆，往後每組四個方向各加 1 顆（共多 4 顆），推算到第 ${s} 組是 ${ans} 顆能量方塊！`,
    makeDistractorValues: (s, ans) => [s * 4, ans - 4, ans + 4, ans + 1, ans - 1],
  },
  {
    kind: 'square_grid_blocks',
    title: '正方形太陽能板陣列',
    unitNoun: '片太陽能板',
    scenario: '星狐基地把正方形太陽能板逐級擴大，每一組的長邊和寬邊都同時多排 1 片。',
    makeSuccessDetail: (s, ans) =>
      `圖 1 到圖 4 是 1、4、9、16 片，每組增加 3、5、7、9……推算到第 ${s} 組（${s} 排各 ${s} 片）共 ${ans} 片！`,
    makeDistractorValues: (s, ans) => [
      16 + (s - 4) * 7,
      s * 4,
      (s - 1) * (s - 1),
      ans + s,
      ans - s,
    ],
  },
];

function buildU4Stage2Question(rng: RngFn, slotIndex: number): U4Stage2Question {
  // 前 5 關涵蓋多樣圖形（必定包含吸管並排型與階梯方塊型）
  const slotKindChoices: U4GrowthPatternKind[][] = [
    ['square_straws'],
    ['staircase_blocks'],
    ['triangle_straws'],
    ['cross_blocks', 'pentagon_straws'],
    ['square_grid_blocks', 'pentagon_straws'],
  ];
  const chosenKind = pickOne(slotKindChoices[slotIndex % slotKindChoices.length], rng);
  const meta = U4_GROWTH_CATALOG.find((m) => m.kind === chosenKind) ?? U4_GROWTH_CATALOG[0];

  const targetStep = pickOne([5, 6, 7, 8] as const, rng);
  const c1 = computeGrowthCount(meta.kind, 1);
  const c2 = computeGrowthCount(meta.kind, 2);
  const c3 = computeGrowthCount(meta.kind, 3);
  const c4 = computeGrowthCount(meta.kind, 4);
  const correctCount = computeGrowthCount(meta.kind, targetStep);

  const correctOption: U4ChoiceOption = {
    id: `cnt-${correctCount}`,
    label: `${correctCount} ${meta.unitNoun}`,
  };
  const primaryNums = meta
    .makeDistractorValues(targetStep, correctCount)
    .filter((v) => Number.isInteger(v) && v > 0);
  const fallbackNums = [
    correctCount + 2,
    correctCount + 5,
    Math.max(1, correctCount - 3),
    correctCount + 6,
  ];

  const options = makeFourU4Options(
    correctOption,
    primaryNums.map((v) => ({ id: `cnt-${v}`, label: `${v} ${meta.unitNoun}` })),
    fallbackNums.map((v) => ({ id: `cnt-${v}`, label: `${v} ${meta.unitNoun}` })),
    rng,
    (o) => o.id
  );

  return {
    id: `u4-s2-${meta.kind}-step${targetStep}`,
    signature: `u4s2:${meta.kind}:${targetStep}`,
    patternKind: meta.kind,
    patternTitle: meta.title,
    unitNoun: meta.unitNoun,
    firstFourCounts: [c1, c2, c3, c4],
    stepDiffs: [c2 - c1, c3 - c2, c4 - c3],
    targetStep,
    correctCount,
    options,
    correctOptionId: correctOption.id,
    scenario: meta.scenario,
    prompt: `觀察上方圖 1 到圖 4 的變化規律，照這樣排下去，第 ${targetStep} 組需要多少${meta.unitNoun}？`,
    successDetail: meta.makeSuccessDetail(targetStep, correctCount),
  };
}

export function generateU4Stage2Round(
  rng: RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  storage?: DeckStorageAdapter
): U4Stage2Question[] {
  const items = generateFreshProcedural<U4Stage2Question>({
    deckKey: 'g4s2_math_u4_stage2',
    semesterId: 'g4s2',
    count: 5,
    generator: (r, idx) => buildU4Stage2Question(r, idx),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures,
    storage,
  });
  return shuffleWithRng(items, rng);
}

export function evaluateU4Stage2Answer(
  question: U4Stage2Question,
  chosenOptionId: string
): U4EvalResult {
  if (chosenOptionId === question.correctOptionId) {
    return { passed: true, visualCue: 'stair_diff_highlight' };
  }
  const [d1, d2, d3] = question.stepDiffs;
  const isConstantDiff = d1 === d2 && d2 === d3;

  if (isConstantDiff) {
    return {
      passed: false,
      misconceptionTag: 'growth_shared_edge_or_diff',
      hint: `先看圖 1 到圖 4 亮起的新增部分：每往後多一組，都會固定多增加 ${d1} ${question.unitNoun}喔！從圖 4 一步一步往上加到第 ${question.targetStep} 組試試看。`,
      visualCue: 'stair_diff_highlight',
    };
  }
  return {
    passed: false,
    misconceptionTag: 'growth_shared_edge_or_diff',
    hint: `注意喔！這次每次增加的數量不相同：從圖 1 到圖 4 依序多加了 ${d1}、${d2}、${d3}，照著這個增加的節奏一格一格往後加到第 ${question.targetStep} 組吧！`,
    visualCue: 'stair_diff_highlight',
  };
}

/* ============================================================================
 * Stage 3：高鐵與月曆密碼表（二維數字表規律，必含整除邊界題）
 * ============================================================================ */

export type U4Stage3Kind =
  | 'seat_divisible_boundary'
  | 'seat_non_divisible'
  | 'calendar_same_col'
  | 'calendar_diagonal';

export interface U4Stage3Question {
  id: string;
  signature: string;
  kind: U4Stage3Kind;
  cols: 4 | 5 | 6 | 7;
  /** 表格顯示用標頭（座位表或星期日～星期六） */
  colHeaders: string[];
  /** 座位表題使用 */
  targetNumber?: number;
  expectedRow?: number;
  expectedCol?: number;
  isDivisibleBoundary: boolean;
  /** 月曆題使用 */
  baseDate?: number;
  offsetDays?: number; // +7, +14, +8, +6
  calendarDirectionLabel?: string;
  expectedDate?: number;
  /** 整除邊界常見誘答 ID（如第 row+1 排第 1 位） */
  offByOneTrapOptionId?: string;
  options: U4ChoiceOption[];
  correctOptionId: string;
  scenario: string;
  prompt: string;
  successDetail: string;
}

/** 確定性計算二維座位表位置（1-indexed 列與欄） */
export function computeGridPosition(
  seatNum: number,
  cols: number
): { row: number; col: number; isDivisible: boolean } {
  const rem = seatNum % cols;
  const isDivisible = rem === 0;
  const row = isDivisible ? seatNum / cols : Math.floor(seatNum / cols) + 1;
  const col = isDivisible ? cols : rem;
  return { row, col, isDivisible };
}

const WEEKDAY_HEADERS = ['日', '一', '二', '三', '四', '五', '六'];

function makeSeatColHeaders(cols: 4 | 5 | 6): string[] {
  return Array.from({ length: cols }, (_, i) => `第 ${i + 1} 欄`);
}

function buildU4Stage3Question(rng: RngFn, slotIndex: number): U4Stage3Question {
  // slot 0 與 slot 1 強制為「整除邊界題」（例如 4 欄第 12 號、5 欄第 35 號、6 欄第 48 號）
  const slotKinds: U4Stage3Kind[] = [
    'seat_divisible_boundary',
    'seat_divisible_boundary',
    'seat_non_divisible',
    'calendar_same_col',
    'calendar_diagonal',
  ];
  const kind = slotKinds[slotIndex % slotKinds.length];

  if (kind === 'seat_divisible_boundary') {
    const cols: 4 | 5 | 6 =
      slotIndex === 0 ? 4 : pickOne([4, 5, 6] as const, rng);
    const minRow = Math.max(3, Math.ceil(12 / cols));
    const maxRow = Math.floor(80 / cols);
    const row = slotIndex === 0 && rng() < 0.35 ? 3 : randInt(minRow, maxRow, rng);
    const targetNumber = row * cols; // 嚴格整除邊界！
    const pos = computeGridPosition(targetNumber, cols);

    const fmt = (r: number, c: number) => `第 ${r} 排第 ${c} 欄`;
    const correctOption: U4ChoiceOption = {
      id: `r${pos.row}-c${pos.col}`,
      label: fmt(pos.row, pos.col),
    };
    const trapOption: U4ChoiceOption = {
      id: `r${pos.row + 1}-c1`,
      label: fmt(pos.row + 1, 1),
    };
    const primaryDistractors: U4ChoiceOption[] = [
      trapOption,
      { id: `r${pos.row}-c1`, label: fmt(pos.row, 1) },
      { id: `r${pos.row + 1}-c${cols}`, label: fmt(pos.row + 1, cols) },
    ];
    const fallbackDistractors: U4ChoiceOption[] = [
      { id: `r${Math.max(1, pos.row - 1)}-c${cols}`, label: fmt(Math.max(1, pos.row - 1), cols) },
      { id: `r${pos.row}-c${Math.max(1, cols - 1)}`, label: fmt(pos.row, Math.max(1, cols - 1)) },
    ];

    const options = makeFourU4Options(
      correctOption,
      primaryDistractors,
      fallbackDistractors,
      rng,
      (o) => o.id
    );

    return {
      id: `u4-s3-div-c${cols}-n${targetNumber}`,
      signature: `u4s3:div:c${cols}:n${targetNumber}`,
      kind,
      cols,
      colHeaders: makeSeatColHeaders(cols),
      targetNumber,
      expectedRow: pos.row,
      expectedCol: pos.col,
      isDivisibleBoundary: true,
      offByOneTrapOptionId: trapOption.id,
      options,
      correctOptionId: correctOption.id,
      scenario: `高鐵車廂與賽道看台每排固定坐 ${cols} 人，依序從第 1 排第 1 欄往右排號。`,
      prompt: `這張 ${cols} 欄座位表中，第 ${targetNumber} 號位子落在第幾排、第幾欄？`,
      successDetail: `每排坐 ${cols} 人，${targetNumber} ÷ ${cols} 剛好等於 ${pos.row} 沒有餘數，所以第 ${targetNumber} 號就在第 ${pos.row} 排最後一個位子（第 ${pos.col} 欄）！`,
    };
  }

  if (kind === 'seat_non_divisible') {
    const cols = pickOne([4, 5, 6] as const, rng);
    const rem = randInt(1, cols - 1, rng);
    const minQ = Math.max(2, Math.ceil((10 - rem) / cols));
    const maxQ = Math.floor((80 - rem) / cols);
    const q = randInt(minQ, maxQ, rng);
    const targetNumber = q * cols + rem;
    const pos = computeGridPosition(targetNumber, cols);

    const fmt = (r: number, c: number) => `第 ${r} 排第 ${c} 欄`;
    const correctOption: U4ChoiceOption = {
      id: `r${pos.row}-c${pos.col}`,
      label: fmt(pos.row, pos.col),
    };
    const primaryDistractors: U4ChoiceOption[] = [
      { id: `r${q}-c${rem}`, label: fmt(q, rem) }, // 忘記有餘數要進到下一排
      { id: `r${pos.row}-c${cols}`, label: fmt(pos.row, cols) },
      { id: `r${pos.row + 1}-c${rem}`, label: fmt(pos.row + 1, rem) },
    ];
    const fallbackDistractors: U4ChoiceOption[] = [
      { id: `r${pos.row}-c${(rem % cols) + 1}`, label: fmt(pos.row, (rem % cols) + 1) },
      { id: `r${q}-c${cols}`, label: fmt(q, cols) },
    ];

    const options = makeFourU4Options(
      correctOption,
      primaryDistractors,
      fallbackDistractors,
      rng,
      (o) => o.id
    );

    return {
      id: `u4-s3-nondiv-c${cols}-n${targetNumber}`,
      signature: `u4s3:nondiv:c${cols}:n${targetNumber}`,
      kind,
      cols,
      colHeaders: makeSeatColHeaders(cols),
      targetNumber,
      expectedRow: pos.row,
      expectedCol: pos.col,
      isDivisibleBoundary: false,
      options,
      correctOptionId: correctOption.id,
      scenario: `F1 專屬高鐵車廂每排有 ${cols} 個位子，座位號碼從 1 號開始逐排編號。`,
      prompt: `請問第 ${targetNumber} 號車票位在這張 ${cols} 欄座位表的第幾排、第幾欄？`,
      successDetail: `${targetNumber} ÷ ${cols} ＝ ${q} 餘 ${rem}，前面已經坐滿 ${q} 排，多出的 ${rem} 位進到第 ${pos.row} 排第 ${pos.col} 欄！`,
    };
  }

  if (kind === 'calendar_same_col') {
    // 7 欄月曆（1 日落在星期日，1..31 號），同一行往下跳 2 週或 3 週
    const weeks = pickOne([2, 3] as const, rng);
    const maxBase = 31 - weeks * 7;
    const baseDate = randInt(2, maxBase, rng);
    const offsetDays = weeks * 7;
    const expectedDate = baseDate + offsetDays;
    const weekdayLabel = WEEKDAY_HEADERS[(baseDate - 1) % 7];

    const correctOption: U4ChoiceOption = {
      id: `d-${expectedDate}`,
      label: `${expectedDate} 號`,
    };
    const primaryDistractors: U4ChoiceOption[] = [
      { id: `d-${expectedDate - 1}`, label: `${expectedDate - 1} 號` },
      { id: `d-${expectedDate + 1}`, label: `${expectedDate + 1} 號` },
      { id: `d-${baseDate + weeks * 6}`, label: `${baseDate + weeks * 6} 號` },
    ];
    const fallbackDistractors: U4ChoiceOption[] = [
      { id: `d-${baseDate + weeks * 8}`, label: `${baseDate + weeks * 8} 號` },
      { id: `d-${expectedDate - 7}`, label: `${expectedDate - 7} 號` },
    ];

    const options = makeFourU4Options(
      correctOption,
      primaryDistractors,
      fallbackDistractors,
      rng,
      (o) => o.id
    );

    return {
      id: `u4-s3-calcol-b${baseDate}-w${weeks}`,
      signature: `u4s3:calcol:${baseDate}:${weeks}`,
      kind,
      cols: 7,
      colHeaders: WEEKDAY_HEADERS,
      baseDate,
      offsetDays,
      calendarDirectionLabel: `同一行往下 ${weeks} 格`,
      expectedDate,
      isDivisibleBoundary: false,
      options,
      correctOptionId: correctOption.id,
      scenario: '星狐車隊打開 7 欄賽季月曆安排練車日，每星期固定有 7 天。',
      prompt: `月曆中 ${baseDate} 號是星期${weekdayLabel}，沿著同一行往下移 ${weeks} 週，會落在幾號？`,
      successDetail: `月曆同一行每往下 1 格就加 7，往下 ${weeks} 週就是 ${baseDate} ＋ ${offsetDays} ＝ ${expectedDate} 號！`,
    };
  }

  // calendar_diagonal：月曆往右下（+8）或往左下（+6）
  const goRightDown = rng() < 0.5;
  const offsetDays = goRightDown ? 8 : 6;
  // 確保不跨出星期六或星期日邊界（1 號在星期日：col 0..6）
  const validBases: number[] = [];
  for (let d = 1; d <= 22; d++) {
    const colIdx = (d - 1) % 7;
    if (goRightDown && colIdx <= 5 && d + 8 <= 31) validBases.push(d);
    if (!goRightDown && colIdx >= 1 && d + 6 <= 31) validBases.push(d);
  }
  const baseDate = pickOne(validBases, rng);
  const expectedDate = baseDate + offsetDays;
  const dirText = goRightDown ? '右下角' : '左下角';

  const correctOption: U4ChoiceOption = {
    id: `d-${expectedDate}`,
    label: `${expectedDate} 號（多 ${offsetDays}）`,
  };
  const oppositeOffset = goRightDown ? 6 : 8;
  const primaryDistractors: U4ChoiceOption[] = [
    { id: `d-${baseDate + oppositeOffset}`, label: `${baseDate + oppositeOffset} 號（多 ${oppositeOffset}）` },
    { id: `d-${baseDate + 7}`, label: `${baseDate + 7} 號（多 7）` },
    { id: `d-${baseDate + 9}`, label: `${baseDate + 9} 號（多 9）` },
  ];
  const fallbackDistractors: U4ChoiceOption[] = [
    { id: `d-${baseDate + 5}`, label: `${baseDate + 5} 號（多 5）` },
    { id: `d-${baseDate + 10}`, label: `${baseDate + 10} 號（多 10）` },
  ];

  const options = makeFourU4Options(
    correctOption,
    primaryDistractors,
    fallbackDistractors,
    rng,
    (o) => o.id
  );

  return {
    id: `u4-s3-caldiag-b${baseDate}-o${offsetDays}`,
    signature: `u4s3:caldiag:${baseDate}:${offsetDays}`,
    kind,
    cols: 7,
    colHeaders: WEEKDAY_HEADERS,
    baseDate,
    offsetDays,
    calendarDirectionLabel: `往${dirText}移 1 格`,
    expectedDate,
    isDivisibleBoundary: false,
    options,
    correctOptionId: correctOption.id,
    scenario: '觀察 7 欄月曆的斜對角數字規律，找出相鄰斜格的日期密碼！',
    prompt: `在 7 欄月曆上，從 ${baseDate} 號往「${dirText}」斜移 1 格，數字會多多少、變成幾號？`,
    successDetail: goRightDown
      ? `往下一週多 7 天、再往右一天多 1 天，所以往右下移 1 格剛好加 8，${baseDate} ＋ 8 ＝ ${expectedDate} 號！`
      : `往下一週多 7 天、往左一天少 1 天，所以往左下移 1 格剛好加 6，${baseDate} ＋ 6 ＝ ${expectedDate} 號！`,
  };
}

export function generateU4Stage3Round(
  rng: RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  storage?: DeckStorageAdapter
): U4Stage3Question[] {
  const items = generateFreshProcedural<U4Stage3Question>({
    deckKey: 'g4s2_math_u4_stage3',
    semesterId: 'g4s2',
    count: 5,
    generator: (r, idx) => buildU4Stage3Question(r, idx),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures,
    storage,
  });
  return shuffleWithRng(items, rng);
}

export function evaluateU4Stage3Answer(
  question: U4Stage3Question,
  chosenOptionId: string
): U4EvalResult {
  if (chosenOptionId === question.correctOptionId) {
    return { passed: true, visualCue: 'seat_full_rows_glow' };
  }
  if (
    question.isDivisibleBoundary &&
    question.targetNumber !== undefined &&
    question.expectedRow !== undefined
  ) {
    return {
      passed: false,
      misconceptionTag: 'grid_divisible_row_off_by_one',
      hint: `每排坐 ${question.cols} 人，${question.targetNumber} ÷ ${question.cols} 剛好等於 ${question.expectedRow} 沒有多出來，所以第 ${question.targetNumber} 號還坐在第 ${question.expectedRow} 排最後一個位子喔！`,
      visualCue: 'seat_full_rows_glow',
    };
  }
  if (question.kind === 'seat_non_divisible' && question.targetNumber !== undefined) {
    return {
      passed: false,
      misconceptionTag: 'grid_divisible_row_off_by_one',
      hint: `把 ${question.targetNumber} 除以每排 ${question.cols} 人，先看已經坐滿幾排，再看剩下的餘數代表「下一排」的第幾個位子喔！`,
      visualCue: 'seat_full_rows_glow',
    };
  }
  return {
    passed: false,
    misconceptionTag: 'calendar_step_offset',
    hint: '月曆每星期有 7 天：垂直往下 1 格加 7；往右下多 1 天變成加 8；往左下少 1 天變成加 6 喔！',
    visualCue: 'seat_full_rows_glow',
  };
}

/* ============================================================================
 * Stage 4：奇偶數加減偵測器（大數算式秒判奇偶，4-3）
 * ============================================================================ */

export type U4Parity = 'odd' | 'even';

export const U4_PARITY_LABELS: Readonly<Record<U4Parity, string>> = {
  odd: '奇數',
  even: '偶數',
};

export function getParity(n: number): U4Parity {
  return Math.abs(n) % 2 === 0 ? 'even' : 'odd';
}

export function evaluateAddSubParity(
  left: U4Parity,
  right: U4Parity,
  op: '+' | '-'
): U4Parity {
  // 加減法奇偶規則一致：同奇偶得偶，一奇一偶得奇
  void op;
  return left === right ? 'even' : 'odd';
}

export interface U4Stage4Question {
  id: string;
  signature: string;
  leftNum: number;
  rightNum: number;
  op: '+' | '-';
  leftParity: U4Parity;
  rightParity: U4Parity;
  expectedParity: U4Parity;
  exactValue: number;
  options: U4ChoiceOption[];
  correctOptionId: string;
  /** 與輸入奇偶相同但輸出奇偶相反的選項 ID */
  wrongResultOptionId: string;
  scenario: string;
  prompt: string;
  successDetail: string;
}

/** 產生 3 至 4 位數（偶爾讓千位／百位呈現相反奇偶，考驗真正看個位數！） */
function makeBigParityNumber(
  targetParity: U4Parity,
  minVal: number,
  maxVal: number,
  rng: RngFn
): number {
  const base = randInt(minVal, maxVal, rng);
  const currentParity = getParity(base);
  if (currentParity === targetParity) return base;
  return base + 1 <= maxVal ? base + 1 : base - 1;
}

const S4_SCENARIOS = [
  '星狐能源偵測器收到兩組大數訊號，不必列直式，直接觀察個位數字秒判加減結果的奇偶！',
  'F1 遙測電腦要快速分流奇偶封包，靠奇偶規律不硬算直接判斷結果是奇數還是偶數！',
  '基地大門只認奇偶密碼，瞄一眼兩個大數的個位數字，快速判斷算式組合與結果吧！',
] as const;

function buildU4Stage4Question(rng: RngFn, slotIndex: number): U4Stage4Question {
  // 5 題完整涵蓋：奇+奇、偶+偶、奇+偶、奇-奇、偶-奇（或奇-偶）
  const slotDefs: Array<{ lp: U4Parity; rp: U4Parity; op: '+' | '-' }> = [
    { lp: 'odd', rp: 'odd', op: '+' },
    { lp: 'even', rp: 'even', op: '+' },
    { lp: 'odd', rp: 'even', op: '+' },
    { lp: 'odd', rp: 'odd', op: '-' },
    { lp: rng() < 0.5 ? 'even' : 'odd', rp: rng() < 0.5 ? 'odd' : 'even', op: '-' },
  ];
  const def = slotDefs[slotIndex % slotDefs.length];
  // 確保 slot 4 為一奇一偶減法
  const lp: U4Parity = slotIndex === 4 ? (rng() < 0.5 ? 'even' : 'odd') : def.lp;
  const rp: U4Parity = slotIndex === 4 ? (lp === 'even' ? 'odd' : 'even') : def.rp;
  const op = def.op;

  let leftNum: number;
  let rightNum: number;
  if (op === '-') {
    leftNum = makeBigParityNumber(lp, 4500, 9899, rng);
    rightNum = makeBigParityNumber(rp, 1200, 4200, rng);
  } else {
    leftNum = makeBigParityNumber(lp, 1200, 7999, rng);
    rightNum = makeBigParityNumber(rp, 800, 6999, rng);
  }

  const exactValue = op === '+' ? leftNum + rightNum : leftNum - rightNum;
  const expectedParity = getParity(exactValue);
  const wrongParity: U4Parity = expectedParity === 'even' ? 'odd' : 'even';
  const otherLp: U4Parity = lp === 'odd' ? 'even' : 'odd';
  const otherRp: U4Parity = rp === 'odd' ? 'even' : 'odd';

  const opSymbol = op === '+' ? '＋' : '－';
  const makeOpt = (a: U4Parity, b: U4Parity, res: U4Parity): U4ChoiceOption => ({
    id: `${a}-${op}-${b}-${res}`,
    label: `${U4_PARITY_LABELS[a]} ${opSymbol} ${U4_PARITY_LABELS[b]} ➔ 結果是${U4_PARITY_LABELS[res]}`,
  });

  const correctOption = makeOpt(lp, rp, expectedParity);
  const wrongResultOption = makeOpt(lp, rp, wrongParity);
  const wrongInput1 = makeOpt(otherLp, rp, evaluateAddSubParity(otherLp, rp, op));
  const wrongInput2 = makeOpt(lp, otherRp, evaluateAddSubParity(lp, otherRp, op));

  const options = makeFourU4Options(
    correctOption,
    [wrongResultOption, wrongInput1, wrongInput2],
    [makeOpt(otherLp, otherRp, evaluateAddSubParity(otherLp, otherRp, op))],
    rng,
    (o) => o.id
  );

  return {
    id: `u4-s4-${leftNum}${op === '+' ? 'p' : 'm'}${rightNum}`,
    signature: `u4s4:${leftNum}:${op}:${rightNum}`,
    leftNum,
    rightNum,
    op,
    leftParity: lp,
    rightParity: rp,
    expectedParity,
    exactValue,
    options,
    correctOptionId: correctOption.id,
    wrongResultOptionId: wrongResultOption.id,
    scenario: pickOne(S4_SCENARIOS, rng),
    prompt: `不硬算直式，先看個位數字判斷「${leftNum} ${opSymbol} ${rightNum}」的組合與結果奇偶！`,
    successDetail: `${leftNum} 的個位是 ${leftNum % 10}（${U4_PARITY_LABELS[lp]}），${rightNum} 的個位是 ${rightNum % 10}（${U4_PARITY_LABELS[rp]}），所以 ${U4_PARITY_LABELS[lp]} ${opSymbol} ${U4_PARITY_LABELS[rp]} 一定是${U4_PARITY_LABELS[expectedParity]}！`,
  };
}

export function generateU4Stage4Round(
  rng: RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  storage?: DeckStorageAdapter
): U4Stage4Question[] {
  const items = generateFreshProcedural<U4Stage4Question>({
    deckKey: 'g4s2_math_u4_stage4',
    semesterId: 'g4s2',
    count: 5,
    generator: (r, idx) => buildU4Stage4Question(r, idx),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures,
    storage,
  });
  return shuffleWithRng(items, rng);
}

export function evaluateU4Stage4Answer(
  question: U4Stage4Question,
  chosenOptionId: string
): U4EvalResult {
  if (chosenOptionId === question.correctOptionId) {
    return { passed: true, visualCue: 'energy_orb_pair_merge' };
  }
  // 迷思 2：奇＋奇誤判為奇數
  if (
    question.op === '+' &&
    question.leftParity === 'odd' &&
    question.rightParity === 'odd' &&
    chosenOptionId === question.wrongResultOptionId
  ) {
    return {
      passed: false,
      misconceptionTag: 'odd_plus_odd_as_odd',
      hint: U4_MISCONCEPTION_GUIDANCE.odd_plus_odd_as_odd.hint,
      visualCue: U4_MISCONCEPTION_GUIDANCE.odd_plus_odd_as_odd.visualCue,
    };
  }
  if (chosenOptionId === question.wrongResultOptionId) {
    const hint =
      question.leftParity === question.rightParity
        ? '兩個同類（都是奇數或都是偶數）相加減時，落單的 1 會配對或抵消，結果一定是偶數喔！'
        : '一個奇數和一個偶數相加減，多出來的那 1 顆找不到伴，結果一定是奇數喔！';
    return {
      passed: false,
      misconceptionTag: 'parity_add_sub_rule',
      hint,
      visualCue: 'energy_orb_pair_merge',
    };
  }
  return {
    passed: false,
    misconceptionTag: 'parity_ones_digit_check',
    hint: '判斷大數是奇數還是偶數，千萬別看開頭的千位數字！只要看最右邊的「個位數字」是 0、2、4、6、8（偶數）還是 1、3、5、7、9（奇數）就好喔。',
    visualCue: 'energy_orb_pair_merge',
  };
}

/* ============================================================================
 * Stage 5：奇偶乘法與綜合破案（奇偶乘法＋門牌／座位號雙條件推理，4-3）
 * ============================================================================ */

export type U4Stage5Kind = 'mul_parity' | 'door_plate_detective' | 'seat_parity_combo';

export interface U4Stage5Question {
  id: string;
  signature: string;
  kind: U4Stage5Kind;
  /** mul_parity 用 */
  leftNum?: number;
  rightNum?: number;
  leftParity?: U4Parity;
  rightParity?: U4Parity;
  expectedParity?: U4Parity;
  wrongResultOptionId?: string;
  /** 雙條件破案用 */
  clues?: [string, string];
  candidateNumbers?: number[];
  seatCols?: 4 | 6;
  targetSeatRow?: number;
  targetNumber?: number;
  options: U4ChoiceOption[];
  correctOptionId: string;
  scenario: string;
  prompt: string;
  successDetail: string;
}

export function evaluateMulParity(left: U4Parity, right: U4Parity): U4Parity {
  return left === 'even' || right === 'even' ? 'even' : 'odd';
}

function buildU4Stage5Question(rng: RngFn, slotIndex: number): U4Stage5Question {
  // slot 0: 奇 × 偶（或偶 × 奇）必出，專攻奇×偶迷思
  // slot 1: 奇 × 奇
  // slot 2: 偶 × 偶
  // slot 3: 門牌雙條件奇偶推理
  // slot 4: 座位表＋乘法奇偶雙條件破案
  if (slotIndex <= 2) {
    const pairList: Array<[U4Parity, U4Parity]> = [
      rng() < 0.5 ? ['odd', 'even'] : ['even', 'odd'],
      ['odd', 'odd'],
      ['even', 'even'],
    ];
    const [lp, rp] = pairList[slotIndex];
    const leftNum = makeBigParityNumber(lp, 120, 899, rng);
    const rightNum = makeBigParityNumber(rp, 22, 199, rng);
    const exactProd = leftNum * rightNum;
    const expectedParity = getParity(exactProd);
    const wrongParity: U4Parity = expectedParity === 'even' ? 'odd' : 'even';
    const otherLp: U4Parity = lp === 'odd' ? 'even' : 'odd';
    const otherRp: U4Parity = rp === 'odd' ? 'even' : 'odd';

    const makeOpt = (a: U4Parity, b: U4Parity, res: U4Parity): U4ChoiceOption => ({
      id: `${a}-mul-${b}-${res}`,
      label: `${U4_PARITY_LABELS[a]} × ${U4_PARITY_LABELS[b]} ➔ 積是${U4_PARITY_LABELS[res]}`,
    });

    const correctOption = makeOpt(lp, rp, expectedParity);
    const wrongResultOption = makeOpt(lp, rp, wrongParity);
    const wrongInput1 = makeOpt(otherLp, rp, evaluateMulParity(otherLp, rp));
    const wrongInput2 = makeOpt(lp, otherRp, evaluateMulParity(lp, otherRp));

    const options = makeFourU4Options(
      correctOption,
      [wrongResultOption, wrongInput1, wrongInput2],
      [makeOpt(otherLp, otherRp, evaluateMulParity(otherLp, otherRp))],
      rng,
      (o) => o.id
    );

    return {
      id: `u4-s5-mul-${leftNum}x${rightNum}`,
      signature: `u4s5:mul:${leftNum}x${rightNum}`,
      kind: 'mul_parity',
      leftNum,
      rightNum,
      leftParity: lp,
      rightParity: rp,
      expectedParity,
      wrongResultOptionId: wrongResultOption.id,
      options,
      correctOptionId: correctOption.id,
      scenario: '星狐護盾乘法偵測器啟動！不算出完整直式，直接秒判乘法積是奇數還是偶數。',
      prompt: `觀察個位數字，判斷「${leftNum} × ${rightNum}」屬於哪種組合，乘起來的積是奇數還是偶數？`,
      successDetail:
        expectedParity === 'even'
          ? `因為算式裡有偶數，乘起來可以把所有方塊兩兩配成雙，所以 ${leftNum} × ${rightNum} 的積一定是偶數！`
          : `只有「奇數 × 奇數」乘起來才會維持奇數，所以 ${leftNum} × ${rightNum} 的積一定是奇數！`,
    };
  }

  if (slotIndex === 3) {
    // 門牌雙條件推理：從 4 個 (奇偶, 各位數字和奇偶) 象限各取 1 個二位門牌，保證唯一解
    const targetNumParity: U4Parity = rng() < 0.5 ? 'odd' : 'even';
    const targetSumParity: U4Parity = rng() < 0.5 ? 'odd' : 'even';

    const pickByQuadrant = (np: U4Parity, sp: U4Parity): number => {
      const candidates: number[] = [];
      for (let num = 21; num <= 89; num++) {
        const tens = Math.floor(num / 10);
        const ones = num % 10;
        if (ones === 0) continue;
        if (getParity(num) === np && getParity(tens + ones) === sp) {
          candidates.push(num);
        }
      }
      return pickOne(candidates, rng);
    };

    const otherNp: U4Parity = targetNumParity === 'odd' ? 'even' : 'odd';
    const otherSp: U4Parity = targetSumParity === 'odd' ? 'even' : 'odd';

    const ans = pickByQuadrant(targetNumParity, targetSumParity);
    const d1 = pickByQuadrant(targetNumParity, otherSp);
    const d2 = pickByQuadrant(otherNp, targetSumParity);
    const d3 = pickByQuadrant(otherNp, otherSp);

    const sideText =
      targetNumParity === 'odd' ? '單號側（門牌號碼是奇數）' : '雙號側（門牌號碼是偶數）';
    const clue1 = `車庫位在賽道維修街的「${sideText}」`;
    const clue2 = `門牌的「十位數字 ＋ 個位數字」合起來是「${U4_PARITY_LABELS[targetSumParity]}」`;

    const correctOption: U4ChoiceOption = { id: `door-${ans}`, label: `${ans} 號車庫` };
    const options = makeFourU4Options(
      correctOption,
      [d1, d2, d3].map((n) => ({ id: `door-${n}`, label: `${n} 號車庫` })),
      [],
      rng,
      (o) => o.id
    );

    const tens = Math.floor(ans / 10);
    const ones = ans % 10;
    return {
      id: `u4-s5-door-${ans}-${d1}-${d2}`,
      signature: `u4s5:door:${ans}:${targetNumParity}:${targetSumParity}`,
      kind: 'door_plate_detective',
      clues: [clue1, clue2],
      candidateNumbers: [ans, d1, d2, d3],
      targetNumber: ans,
      options,
      correctOptionId: correctOption.id,
      scenario: '星狐車隊要找出藏有備用輪胎的神秘車庫門牌，請同時核對兩條奇偶線索刪去錯誤門牌！',
      prompt: '哪一個車庫門牌同時符合上方「線索 1」與「線索 2」？',
      successDetail: `${ans} 號是${U4_PARITY_LABELS[targetNumParity]}，而且十位 ${tens} ＋ 個位 ${ones} ＝ ${tens + ones}（${U4_PARITY_LABELS[targetSumParity]}），兩條線索完全命中！`,
    };
  }

  // slot 4：座位表＋乘法奇偶雙條件破案
  const seatCols: 4 | 6 = rng() < 0.5 ? 4 : 6;
  const targetRow = randInt(4, 9, rng);
  const wantEven = rng() < 0.5;
  const rowEnd = targetRow * seatCols;
  // 若要偶數：取該排最後一格 rowEnd（整除邊界！）；若要奇數：取 rowEnd - 1
  const ansSeat = wantEven ? rowEnd : rowEnd - 1;
  const wrongParitySameRow = wantEven ? rowEnd - 1 : rowEnd;
  const wrongRowNext = wantEven ? (targetRow + 1) * seatCols : (targetRow + 1) * seatCols - 1;
  const wrongRowPrev = wantEven ? (targetRow - 1) * seatCols - 1 : (targetRow - 1) * seatCols;

  const multRuleText = wantEven
    ? '「奇數 × 偶數」的積同樣是奇或偶（請先套用奇偶乘法規律）'
    : '「奇數 × 奇數」的積同樣是奇或偶（請先套用奇偶乘法規律）';

  const clue1 = `在每排固定坐 ${seatCols} 人的座位表中，這個座位位在「第 ${targetRow} 排」`;
  const clue2 = `座位號碼與${multRuleText}`;

  const correctOption: U4ChoiceOption = { id: `seat-${ansSeat}`, label: `第 ${ansSeat} 號座位` };
  const options = makeFourU4Options(
    correctOption,
    [wrongParitySameRow, wrongRowNext, wrongRowPrev].map((n) => ({
      id: `seat-${n}`,
      label: `第 ${n} 號座位`,
    })),
    [],
    rng,
    (o) => o.id
  );

  const rowStart = (targetRow - 1) * seatCols + 1;
  return {
    id: `u4-s5-seat-c${seatCols}-r${targetRow}-${wantEven ? 'e' : 'o'}`,
    signature: `u4s5:seat:c${seatCols}:r${targetRow}:${wantEven ? 'e' : 'o'}`,
    kind: 'seat_parity_combo',
    clues: [clue1, clue2],
    candidateNumbers: [ansSeat, wrongParitySameRow, wrongRowNext, wrongRowPrev],
    seatCols,
    targetSeatRow: targetRow,
    targetNumber: ansSeat,
    options,
    correctOptionId: correctOption.id,
    scenario: '賽道 VIP 看台每排座位數相同，結合座位表分排與奇偶乘法規律鎖定唯一貴賓座位！',
    prompt: '哪一個座位號碼同時滿足「線索 1」與「線索 2」？',
    successDetail: `第 ${targetRow} 排的號碼是 ${rowStart} 到 ${rowEnd} 號，其中符合${wantEven ? '偶數' : '奇數'}條件的唯一候選就是第 ${ansSeat} 號！`,
  };
}

export function generateU4Stage5Round(
  rng: RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  storage?: DeckStorageAdapter
): U4Stage5Question[] {
  const items = generateFreshProcedural<U4Stage5Question>({
    deckKey: 'g4s2_math_u4_stage5',
    semesterId: 'g4s2',
    count: 5,
    generator: (r, idx) => buildU4Stage5Question(r, idx),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures,
    storage,
  });
  return shuffleWithRng(items, rng);
}

export function evaluateU4Stage5Answer(
  question: U4Stage5Question,
  chosenOptionId: string
): U4EvalResult {
  if (chosenOptionId === question.correctOptionId) {
    return { passed: true, visualCue: 'even_shield_pair_lock' };
  }

  if (question.kind === 'mul_parity') {
    const hasEven = question.leftParity === 'even' || question.rightParity === 'even';
    // 迷思 3：奇 × 偶誤以為是奇數
    if (hasEven && chosenOptionId === question.wrongResultOptionId) {
      return {
        passed: false,
        misconceptionTag: 'odd_times_even_as_odd',
        hint: U4_MISCONCEPTION_GUIDANCE.odd_times_even_as_odd.hint,
        visualCue: U4_MISCONCEPTION_GUIDANCE.odd_times_even_as_odd.visualCue,
      };
    }
    if (chosenOptionId === question.wrongResultOptionId) {
      return {
        passed: false,
        misconceptionTag: 'parity_mul_rule',
        hint: '兩個奇數相乘時，每一份都是奇數且總共有奇數份，沒辦法剛好兩兩配對，所以「奇數 × 奇數 ＝ 奇數」喔！',
        visualCue: 'even_shield_pair_lock',
      };
    }
    return {
      passed: false,
      misconceptionTag: 'parity_ones_digit_check',
      hint: '先檢查兩個數字最右邊的「個位數字」分別是奇數還是偶數，再套用乘法奇偶規律喔！',
      visualCue: 'even_shield_pair_lock',
    };
  }

  if (question.kind === 'seat_parity_combo') {
    return {
      passed: false,
      misconceptionTag: 'dual_clue_elimination',
      hint: `先用每排 ${question.seatCols} 人算出「第 ${question.targetSeatRow} 排」包含哪些號碼（記得整除剛好留在該排最後一格），再檢查奇偶條件喔！`,
      visualCue: 'seat_full_rows_glow',
    };
  }

  return {
    passed: false,
    misconceptionTag: 'dual_clue_elimination',
    hint: '把兩條線索分開核對：先用線索 1 看門牌個位數的奇偶刪掉兩個，再把剩下的門牌「十位＋個位」檢查線索 2 喔！',
    visualCue: 'even_shield_pair_lock',
  };
}
