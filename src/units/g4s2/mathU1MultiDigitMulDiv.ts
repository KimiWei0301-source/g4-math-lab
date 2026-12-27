/**
 * 康軒四下（g4s2）數學第 1 單元《多位數的乘與除》（g4s2_math_u1）
 * 純 TypeScript 資料、受控隨機出題引擎與答案診斷模組（零 React runtime、零語音依賴）
 *
 * 課綱對齊：N-4-2（較大位數之乘除直式計算）、n-Ⅱ-2、n-Ⅱ-3
 * 嚴格禁區：禁 N-5-1 兆位以上、禁 N-5-9 整數除法商為小數、禁 N-5-2 三步驟以上應用題
 */

import type { MisconceptionMeta, StageMeta, UnitManifest } from '../../types/unit';
import {
  generateFreshProcedural,
  type DeckStorageAdapter,
} from '../../utils/antiRepeatDeck';
import {
  buildUniqueChoiceOptions,
  formatIntWithCommas,
  pickOne,
  randInt,
  shuffleWithRng,
  type RngFn,
} from '../../utils/g4s2MathHelpers';

export const G4S2_MATH_U1_ID = 'g4s2_math_u1' as const;

export const G4S2_MATH_U1_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '1-1',
    title: '引擎零件大採購',
    subtitle: '三位數 × 三位數直式分層對齊與十位為 0 實戰',
    ruleSummary:
      '三位數乘以三位數時，個位、十位、百位要分三層相乘：算到十位要往左移一格（代表幾個十），算到百位要往左移兩格（代表幾個百），再上下對齊相加！',
    badge: {
      id: 'badge-g4s2-u1-s1',
      stageId: 'stage-1',
      name: '直式引擎裝配章',
      subtitle: '三位數乘法對齊高手',
      kind: 'livery',
      accentColor: '#dc2626',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '1-2',
    title: '渦輪尾零加速器',
    subtitle: '末幾位為 0 的乘法，揪出前段相乘多生出的新 0',
    ruleSummary:
      '算末幾位為 0 的乘法時，先把前面非 0 的數字相乘，再把原本兩個數末尾的 0 全部補回來；遇到 25×4、15×2、24×5 這類組合，前段自己也會生出新的 0，千萬不能漏數！',
    badge: {
      id: 'badge-g4s2-u1-s2',
      stageId: 'stage-2',
      name: '渦輪尾零計數章',
      subtitle: '末位為零乘法專家',
      kind: 'livery',
      accentColor: '#ea580c',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '1-3',
    title: '輪胎貨櫃分裝場',
    subtitle: '三、四位數 ÷ 三位數估商與「餘數必小於除數」檢核',
    ruleSummary:
      '除數是三位數時，可以先看成整百來估商，再用直式精準相減；每次算完都要檢查「餘數一定比除數小」，如果餘數大於或等於除數，代表商估太小了！',
    badge: {
      id: 'badge-g4s2-u1-s3',
      stageId: 'stage-3',
      name: '貨櫃精準分裝章',
      subtitle: '三位數除法估商達人',
      kind: 'livery',
      accentColor: '#b91c1c',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '1-4',
    title: '尾零消除大考驗',
    subtitle: '被除數與除數同消 0，商不變但餘數要把 0 補回來',
    ruleSummary:
      '算末幾位為 0 的除法時，被除數和除數同時消掉幾個 0，算出來的「商」完全不變，但是剩下的「餘數」代表幾個十或幾個百，最後一定要把消掉的 0 補回來！',
    badge: {
      id: 'badge-g4s2-u1-s4',
      stageId: 'stage-4',
      name: '消零還原特級章',
      subtitle: '餘數補零大魔王剋星',
      kind: 'livery',
      accentColor: '#991b1b',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '1-5',
    title: '車隊補給總調度',
    subtitle: '乘除互逆驗算「商 × 除數 ＋ 餘數 ＝ 被除數」與兩步驟調度',
    ruleSummary:
      '用「商 × 除數 ＋ 餘數 ＝ 被除數」可以馬上驗算除法有沒有算對；面對兩步驟補給題，先看清第一步算出總數或剩餘量，再完成第二步乘除或加減就穩贏！',
    badge: {
      id: 'badge-g4s2-u1-s5',
      stageId: 'stage-5',
      name: '車隊總調度金盃',
      subtitle: 'F1 補給站最高榮譽',
      kind: 'trophy',
      accentColor: '#d97706',
    },
  },
];

export const G4S2_MATH_U1_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '引擎零件大採購（三位數 × 三位數）',
    misconception:
      '直式乘法算到乘數的百位時，常忘記往左移兩格（只移一格當成十位），或在乘數十位為 0（如 408 × 205）時發生層次錯位。',
    parentPrompt:
      '陪孩子看直式乘法時可以問：「百位的 3 代表 300 還是 30？算完百位那一層時，最右邊的數字應該對齊哪一位？」',
    parentPromptPlain:
      '陪孩子看直式乘法時可以問：「百位的 3 代表 300 還是 30？算完百位那一層時，最右邊的數字應該對齊哪一位？」',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '渦輪尾零加速器（末幾位為 0 的乘法）',
    misconception:
      '只數題目原本末尾有幾個 0，卻忘記像 25×4＝100、15×2＝30、24×5＝120 前段相乘本身會多生出新的 0，導致答案少寫一個 0。',
    parentPrompt:
      '可以用 250 × 400 問孩子：「先把尾巴的 3 個 0 藏起來，25 × 4 等於多少？這裡已經有幾個 0 了？再補回藏起來的 3 個 0，一共幾個 0？」',
    parentPromptPlain:
      '可以用 250 × 400 問孩子：「先把尾巴的 3 個 0 藏起來，25 × 4 等於多少？這裡已經有幾個 0 了？再補回藏起來的 3 個 0，一共幾個 0？」',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '輪胎貨櫃分裝場（三、四位數 ÷ 三位數）',
    misconception:
      '三位數除數估商偏小時，未檢查餘數是否小於除數，直接留下大於或等於除數的餘數。',
    parentPrompt:
      '算完除法時邀請孩子做一秒健檢：「每箱裝 240 顆，你剩下的零件有沒有超過 240 顆？如果還有超過，是不是還能再多裝滿一箱？」',
    parentPromptPlain:
      '算完除法時邀請孩子做一秒健檢：「每箱裝 240 顆，你剩下的零件有沒有超過 240 顆？如果還有超過，是不是還能再多裝滿一箱？」',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '尾零消除大考驗（末幾位為 0 的除法）',
    misconception:
      '將被除數與除數同消 1 至 2 個 0 後，誤把簡化算式的餘數直接當作最終餘數（如 4800 ÷ 500 誤答 9 餘 3 而非 9 餘 300）。',
    parentPrompt:
      '可以用百元鈔舉例問孩子：「48 張百元鈔每 5 張分一包，分完 9 包還剩 3 張，請問這 3 張百元鈔是 3 元還是 300 元？」',
    parentPromptPlain:
      '可以用百元鈔舉例問孩子：「48 張百元鈔每 5 張分一包，分完 9 包還剩 3 張，請問這 3 張百元鈔是 3 元還是 300 元？」',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '車隊補給總調度（乘除互逆驗算與兩步驟應用）',
    misconception:
      '使用「商 × 除數 ＋ 餘數 ＝ 被除數」逆推原總數時容易漏加餘數，或兩步驟補給題混淆先加減與後乘除的順序。',
    parentPrompt:
      '遇到除法驗算或兩步驟題時，請孩子先說出故事順序：「先算完裝滿箱的零件後，旁邊還沒裝箱的餘數要加回來還是減掉？」',
    parentPromptPlain:
      '遇到除法驗算或兩步驟題時，請孩子先說出故事順序：「先算完裝滿箱的零件後，旁邊還沒裝箱的餘數要加回來還是減掉？」',
  },
];

export const g4s2MathU1Manifest: UnitManifest = {
  id: G4S2_MATH_U1_ID,
  semesterId: 'g4s2',
  subject: 'math',
  subjectLabel: '數學',
  gradeLabel: '康軒四下',
  unitCode: '第 1 單元',
  title: '多位數的乘與除',
  themeTitle: 'F1 賽車零件補給與車隊調度站',
  description:
    '化身 F1 車隊補給工程師，精準對齊三位數直式乘法、抓出渦輪尾零多生的新 0、調度三位數貨櫃分裝與消零餘數還原！',
  hubLabel: '零件補給站',
  accentColor: '#dc2626',
  themeKey: 'f1',
  stages: G4S2_MATH_U1_STAGES,
  misconceptions: G4S2_MATH_U1_MISCONCEPTIONS,
};

export type U1MisconceptionTag =
  | 'correct'
  | 'hundreds_not_shifted'
  | 'place_value_carry_error'
  | 'trailing_zero_missed_new_zero'
  | 'trailing_zero_extra_zero'
  | 'remainder_gte_divisor'
  | 'quotient_off_by_one'
  | 'zero_div_remainder_unrestored'
  | 'inverse_relation_error'
  | 'two_step_operation_error';

export type U1VisualConsequence =
  | 'none'
  | 'crane_misalign'
  | 'turbo_underlight'
  | 'crate_overflow'
  | 'unpacked_crates_glow'
  | 'dispatch_link_warn';

export interface U1ChoiceOption<TValue = number> {
  id: string;
  key: string;
  label: string;
  sublabel?: string;
  value: TValue;
  isCorrect: boolean;
  misconceptionTag: U1MisconceptionTag;
  feedbackHint: string;
  visualConsequence: U1VisualConsequence;
}

export interface U1CheckResult {
  passed: boolean;
  misconceptionTag: U1MisconceptionTag;
  feedbackText: string;
  visualConsequence: U1VisualConsequence;
}

export interface U1RoundOptions {
  rng?: RngFn;
  prevSignatures?: ReadonlySet<string>;
  storage?: DeckStorageAdapter;
}

export interface DivChoiceValue {
  quotient: number;
  remainder: number;
}

export interface U1Stage1Question {
  id: string;
  signature: string;
  partName: string;
  prompt: string;
  multiplicand: number;
  multiplier: number;
  product: number;
  hasTensZero: boolean;
  onesPart: number;
  tensDigit: number;
  tensPart: number;
  hundredsDigit: number;
  hundredsPart: number;
  options: U1ChoiceOption<number>[];
}

export interface U1Stage2Question {
  id: string;
  signature: string;
  partName: string;
  prompt: string;
  multiplicand: number;
  multiplier: number;
  product: number;
  aBase: number;
  bBase: number;
  aZeros: number;
  bZeros: number;
  baseProduct: number;
  initialZeros: number;
  extraZeros: number;
  totalZeros: number;
  generatesExtraZero: boolean;
  options: U1ChoiceOption<number>[];
}

export interface U1Stage3Question {
  id: string;
  signature: string;
  itemName: string;
  prompt: string;
  dividend: number;
  divisor: number;
  quotient: number;
  remainder: number;
  isExact: boolean;
  options: U1ChoiceOption<DivChoiceValue>[];
}

export interface U1Stage4Question {
  id: string;
  signature: string;
  itemName: string;
  prompt: string;
  dividend: number;
  divisor: number;
  cancelZeros: 1 | 2;
  scale: 10 | 100;
  baseDividend: number;
  baseDivisor: number;
  quotient: number;
  baseRemainder: number;
  remainder: number;
  hasNonZeroRemainder: boolean;
  options: U1ChoiceOption<DivChoiceValue>[];
}

export interface U1Stage5Question {
  id: string;
  signature: string;
  mode: 'inverse_check' | 'two_step';
  badgeLabel: string;
  prompt: string;
  step1Label: string;
  step2Label: string;
  formulaHint: string;
  answer: number;
  unitLabel: string;
  quotient?: number;
  divisor?: number;
  remainder?: number;
  options: U1ChoiceOption<number>[];
}

const S1_PARTS = [
  '碳纖煞車片',
  '渦輪葉片組',
  '高壓燃油嘴',
  '鈦合金活塞',
  '前翼感測器',
  '散熱導流板',
  '進氣冷卻閥',
  '電控點火模組',
] as const;

const S2_PARTS = [
  '高速軸承組',
  '輕量螺絲包',
  '氣壓偵測晶片',
  '賽道反光標記',
  '碳纖維鉚釘',
  '防滑輪轂蓋',
  '液壓密封圈',
  '遙測電纜套',
] as const;

const S3_ITEMS = [
  '光頭賽道胎',
  '雨天排水胎',
  '煞車冷卻管',
  '碳纖尾翼扣',
  '快速換胎套筒',
  '油壓緩衝墊',
] as const;

const S4_ITEMS = [
  '賽道安全護欄扣',
  '機油濾芯組',
  '高溫隔熱貼片',
  '車體輕量螺栓',
  '遙測天線配件',
  '進站換胎氣閥',
] as const;

function countTrailingZeros(n: number): number {
  if (n === 0) return 1;
  let cur = Math.abs(n);
  let zeros = 0;
  while (cur % 10 === 0) {
    zeros++;
    cur = Math.floor(cur / 10);
  }
  return zeros;
}

function makeDivOptionKey(v: DivChoiceValue): string {
  return `${v.quotient}:${v.remainder}`;
}

function formatDivLabel(v: DivChoiceValue): string {
  return `商 ${v.quotient}，餘 ${v.remainder}`;
}

function formatDivSublabel(v: DivChoiceValue): string {
  return `裝滿 ${v.quotient} 箱、剩 ${v.remainder} 個`;
}

/** 通用答案檢核純函式（五關共用，確保迷思標籤、溫和引導與視覺後果一致） */
export function evaluateU1Choice<TValue>(
  options: readonly U1ChoiceOption<TValue>[],
  selectedKey: string
): U1CheckResult {
  const picked = options.find((opt) => opt.key === selectedKey);
  if (!picked) {
    return {
      passed: false,
      misconceptionTag: 'place_value_carry_error',
      feedbackText: '請先點選一個答案，再按下確認送出喔！',
      visualConsequence: 'none',
    };
  }
  if (picked.isCorrect) {
    return {
      passed: true,
      misconceptionTag: 'correct',
      feedbackText: picked.feedbackHint,
      visualConsequence: 'none',
    };
  }
  return {
    passed: false,
    misconceptionTag: picked.misconceptionTag,
    feedbackText: picked.feedbackHint,
    visualConsequence: picked.visualConsequence,
  };
}

// ============================================================================
// S1 引擎零件大採購：三位數 × 三位數（含一般進位與十位為 0 變體，積 10,000 ~ 999,999）
// ============================================================================

function buildStage1Question(rng: RngFn, slotIndex: number): U1Stage1Question {
  // 確保每輪 5 題中至少 2 題含十位為 0（乘數十位為 0 或被乘數十位為 0），其餘 3 題為一般進位三位數乘法
  let a = 204;
  let b = 315;

  if (slotIndex === 0) {
    // 乘數十位為 0（專練百位左移兩格跳過十位層）
    const aH = randInt(2, 6, rng);
    const aT = randInt(1, 9, rng);
    const aO = randInt(2, 9, rng);
    a = aH * 100 + aT * 10 + aO;
    const maxBH = Math.min(8, Math.floor(999999 / (a * 100)) - 1);
    const bH = randInt(2, Math.max(2, maxBH), rng);
    const bO = randInt(2, 9, rng);
    b = bH * 100 + bO;
  } else if (slotIndex === 1) {
    // 被乘數十位為 0（有時雙邊十位皆為 0，如 408 × 205）
    const aH = randInt(2, 7, rng);
    const aO = randInt(2, 9, rng);
    a = aH * 100 + aO;
    const maxBH = Math.min(8, Math.floor(999999 / (a * 100)) - 1);
    const bH = randInt(2, Math.max(2, maxBH), rng);
    const bT = rng() < 0.5 ? 0 : randInt(1, 8, rng);
    const bO = randInt(2, 9, rng);
    b = bH * 100 + bT * 10 + bO;
  } else {
    // 一般進位三位數 × 三位數
    const aH = randInt(1, 6, rng);
    const aT = randInt(2, 9, rng);
    const aO = randInt(3, 9, rng);
    a = aH * 100 + aT * 10 + aO;
    const maxBH = Math.min(8, Math.floor(999999 / (a * 100)) - 1);
    const bH = randInt(1, Math.max(2, maxBH), rng);
    const bT = randInt(2, 9, rng);
    const bO = randInt(3, 9, rng);
    b = bH * 100 + bT * 10 + bO;
  }

  // 安全夾限確保積嚴格落於 10,000 ~ 999,999
  while (a * b > 999999) {
    b = Math.max(102, b - 100);
  }
  while (a * b < 10000) {
    a = Math.min(999, a + 100);
  }

  const product = a * b;
  const onesDigit = b % 10;
  const tensDigit = Math.floor((b % 100) / 10);
  const hundredsDigit = Math.floor(b / 100);
  const onesPart = a * onesDigit;
  const tensPart = a * tensDigit * 10;
  const hundredsPart = a * hundredsDigit * 100;
  const hasTensZero = Math.floor((a % 100) / 10) === 0 || tensDigit === 0;

  const partName = pickOne(S1_PARTS, rng);
  const prompt = `車隊向工廠採購 ${b} 套${partName}，每套單價 ${a} 元，這筆採購總共需要多少元？`;

  // 核心誘答 1：百位部分積只乘 10 倍而非 100 倍（未左移兩格）
  const hundredsNotShiftedVal = onesPart + tensPart + a * hundredsDigit * 10;
  // 誘答 2：十位未左移或十位 0 錯估
  const tensMisalignedVal =
    tensDigit > 0 ? onesPart + a * tensDigit + hundredsPart : onesPart + a * 10 + hundredsPart;
  // 誘答 3：進位少算或多算 1000 / 100
  const carryOffVal = product >= 11000 ? product - 1000 : product + 1000;

  const correctOpt: U1ChoiceOption<number> = {
    id: `s1-ans-${a}-${b}`,
    key: String(product),
    label: `${formatIntWithCommas(product)} 元`,
    value: product,
    isCorrect: true,
    misconceptionTag: 'correct',
    feedbackHint: `太準了！${a} × ${b} 分層對齊相加剛好是 ${formatIntWithCommas(product)} 元，貨櫃穩穩入庫！`,
    visualConsequence: 'none',
  };

  const primaryDistractors: U1ChoiceOption<number>[] = [
    {
      id: `s1-d1-${a}-${b}`,
      key: String(hundredsNotShiftedVal),
      label: `${formatIntWithCommas(hundredsNotShiftedVal)} 元`,
      value: hundredsNotShiftedVal,
      isCorrect: false,
      misconceptionTag: 'hundreds_not_shifted',
      feedbackHint:
        '百位數字代表「幾個百」喔！算完百位時，記得分層往左對齊百位（補兩個 0 的位置）再相加。',
      visualConsequence: 'crane_misalign',
    },
    {
      id: `s1-d2-${a}-${b}`,
      key: String(tensMisalignedVal),
      label: `${formatIntWithCommas(tensMisalignedVal)} 元`,
      value: tensMisalignedVal,
      isCorrect: false,
      misconceptionTag: 'place_value_carry_error',
      feedbackHint:
        tensDigit === 0
          ? '乘數的十位是 0，代表有 0 個十，直接跳到百位層時要往左移兩格對齊百位喔！'
          : '十位數字代表「幾個十」，算完十位層時別忘了往左移一格對齊十位再相加喔！',
      visualConsequence: 'crane_misalign',
    },
    {
      id: `s1-d3-${a}-${b}`,
      key: String(carryOffVal),
      label: `${formatIntWithCommas(carryOffVal)} 元`,
      value: carryOffVal,
      isCorrect: false,
      misconceptionTag: 'place_value_carry_error',
      feedbackHint: '很接近了！再檢查一下直式各層相加時的進位數字有沒有漏加或多加喔。',
      visualConsequence: 'crane_misalign',
    },
  ];

  const fallbackNums = [
    product + 1000,
    product + 100,
    Math.max(10000, product - 100),
    product + 2000,
    Math.max(10000, product - 200),
    product + 10,
  ];
  const fallbackDistractors: U1ChoiceOption<number>[] = fallbackNums.map((val, idx) => ({
    id: `s1-fb-${idx}-${val}`,
    key: String(val),
    label: `${formatIntWithCommas(val)} 元`,
    value: val,
    isCorrect: false,
    misconceptionTag: 'place_value_carry_error',
    feedbackHint: '再重新檢查看看個位、十位、百位三層部分積的對齊和進位喔！',
    visualConsequence: 'crane_misalign',
  }));

  const options = buildUniqueChoiceOptions(
    correctOpt,
    primaryDistractors,
    fallbackDistractors,
    rng,
    (o) => o.key,
    4
  );

  return {
    id: `u1-s1-${a}x${b}`,
    signature: `u1-s1:${a}x${b}`,
    partName,
    prompt,
    multiplicand: a,
    multiplier: b,
    product,
    hasTensZero,
    onesPart,
    tensDigit,
    tensPart,
    hundredsDigit,
    hundredsPart,
    options,
  };
}

export function generateU1Stage1Round(options: U1RoundOptions = {}): U1Stage1Question[] {
  const rng = options.rng ?? Math.random;
  const items = generateFreshProcedural<U1Stage1Question>({
    deckKey: 'g4s2_math_u1_s1',
    count: 5,
    generator: (r, idx) => buildStage1Question(r, idx),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures: options.prevSignatures,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return shuffleWithRng(items, rng);
}

// ============================================================================
// S2 渦輪尾零加速器：末幾位為 0 的乘法（每輪 >= 40% 即至少 2 題前段相乘多生出 0）
// ============================================================================

interface S2Template {
  aBase: number;
  aZeros: number;
  bBase: number;
  bZeros: number;
}

const S2_EXTRA_ZERO_TEMPLATES: readonly S2Template[] = [
  { aBase: 25, aZeros: 1, bBase: 4, bZeros: 2 }, // 250 × 400 = 100,000
  { aBase: 15, aZeros: 2, bBase: 2, bZeros: 1 }, // 1500 × 20 = 30,000
  { aBase: 24, aZeros: 1, bBase: 5, bZeros: 1 }, // 240 × 50 = 12,000
  { aBase: 25, aZeros: 1, bBase: 8, bZeros: 1 }, // 250 × 80 = 20,000
  { aBase: 35, aZeros: 1, bBase: 2, bZeros: 2 }, // 350 × 200 = 70,000
  { aBase: 45, aZeros: 1, bBase: 2, bZeros: 2 }, // 450 × 200 = 90,000
  { aBase: 16, aZeros: 1, bBase: 5, bZeros: 2 }, // 160 × 500 = 80,000
  { aBase: 12, aZeros: 2, bBase: 5, bZeros: 1 }, // 1200 × 50 = 60,000
  { aBase: 18, aZeros: 1, bBase: 5, bZeros: 2 }, // 180 × 500 = 90,000
  { aBase: 75, aZeros: 1, bBase: 4, bZeros: 1 }, // 750 × 40 = 30,000
  { aBase: 25, aZeros: 2, bBase: 4, bZeros: 1 }, // 2500 × 40 = 100,000
  { aBase: 15, aZeros: 1, bBase: 6, bZeros: 2 }, // 150 × 600 = 90,000
  { aBase: 15, aZeros: 1, bBase: 8, bZeros: 1 }, // 150 × 80 = 12,000
  { aBase: 35, aZeros: 1, bBase: 4, bZeros: 1 }, // 350 × 40 = 14,000
  { aBase: 35, aZeros: 1, bBase: 6, bZeros: 1 }, // 350 × 60 = 21,000
  { aBase: 45, aZeros: 1, bBase: 4, bZeros: 1 }, // 450 × 40 = 18,000
  { aBase: 45, aZeros: 1, bBase: 6, bZeros: 1 }, // 450 × 60 = 27,000
  { aBase: 25, aZeros: 1, bBase: 6, bZeros: 2 }, // 250 × 600 = 150,000
  { aBase: 32, aZeros: 1, bBase: 5, bZeros: 1 }, // 320 × 50 = 16,000
  { aBase: 36, aZeros: 1, bBase: 5, bZeros: 1 }, // 360 × 50 = 18,000
  { aBase: 14, aZeros: 2, bBase: 5, bZeros: 1 }, // 1400 × 50 = 70,000
  { aBase: 28, aZeros: 1, bBase: 5, bZeros: 2 }, // 280 × 500 = 140,000
  { aBase: 55, aZeros: 1, bBase: 4, bZeros: 1 }, // 550 × 40 = 22,000
  { aBase: 65, aZeros: 1, bBase: 2, bZeros: 2 }, // 650 × 200 = 130,000
  { aBase: 75, aZeros: 1, bBase: 8, bZeros: 1 }, // 750 × 80 = 60,000
  { aBase: 85, aZeros: 1, bBase: 2, bZeros: 1 }, // 850 × 20 = 17,000
  { aBase: 42, aZeros: 1, bBase: 5, bZeros: 1 }, // 420 × 50 = 21,000
  { aBase: 48, aZeros: 1, bBase: 5, bZeros: 1 }, // 480 × 50 = 24,000
  { aBase: 125, aZeros: 1, bBase: 8, bZeros: 1 }, // 1250 × 80 = 100,000
  { aBase: 125, aZeros: 1, bBase: 4, bZeros: 1 }, // 1250 × 40 = 50,000
];

const S2_NORMAL_ZERO_TEMPLATES: readonly S2Template[] = [
  { aBase: 32, aZeros: 1, bBase: 3, bZeros: 2 }, // 320 × 300 = 96,000
  { aBase: 14, aZeros: 2, bBase: 3, bZeros: 1 }, // 1400 × 30 = 42,000
  { aBase: 23, aZeros: 1, bBase: 4, bZeros: 2 }, // 230 × 400 = 92,000
  { aBase: 17, aZeros: 1, bBase: 3, bZeros: 2 }, // 170 × 300 = 51,000
  { aBase: 21, aZeros: 2, bBase: 4, bZeros: 1 }, // 2100 × 40 = 84,000
  { aBase: 13, aZeros: 2, bBase: 6, bZeros: 1 }, // 1300 × 60 = 78,000
  { aBase: 27, aZeros: 1, bBase: 3, bZeros: 1 }, // 270 × 30 = 8,100
  { aBase: 34, aZeros: 1, bBase: 2, bZeros: 2 }, // 340 × 200 = 68,000
  { aBase: 19, aZeros: 1, bBase: 4, bZeros: 2 }, // 190 × 400 = 76,000
  { aBase: 41, aZeros: 1, bBase: 7, bZeros: 1 }, // 410 × 70 = 28,700
  { aBase: 16, aZeros: 2, bBase: 4, bZeros: 1 }, // 1600 × 40 = 64,000
  { aBase: 26, aZeros: 1, bBase: 3, bZeros: 2 }, // 260 × 300 = 78,000
  { aBase: 31, aZeros: 2, bBase: 3, bZeros: 1 }, // 3100 × 30 = 93,000
  { aBase: 18, aZeros: 2, bBase: 4, bZeros: 1 }, // 1800 × 40 = 72,000
  { aBase: 29, aZeros: 1, bBase: 3, bZeros: 1 }, // 290 × 30 = 8,700
  { aBase: 43, aZeros: 1, bBase: 2, bZeros: 2 }, // 430 × 200 = 86,000
  { aBase: 12, aZeros: 2, bBase: 7, bZeros: 1 }, // 1200 × 70 = 84,000
  { aBase: 22, aZeros: 1, bBase: 6, bZeros: 2 }, // 220 × 600 = 132,000
  { aBase: 33, aZeros: 1, bBase: 4, bZeros: 2 }, // 330 × 400 = 132,000
  { aBase: 13, aZeros: 1, bBase: 8, bZeros: 2 }, // 130 × 800 = 104,000
];

function buildStage2Question(rng: RngFn, slotIndex: number): U1Stage2Question {
  // 5 題中強制 3 題（60% >= 40%）為「前段相乘多生出 0」，其餘 2 題為一般尾零乘法
  const wantsExtraZero = slotIndex < 3;
  const tpl = wantsExtraZero
    ? pickOne(S2_EXTRA_ZERO_TEMPLATES, rng)
    : pickOne(S2_NORMAL_ZERO_TEMPLATES, rng);

  const a = tpl.aBase * Math.pow(10, tpl.aZeros);
  const b = tpl.bBase * Math.pow(10, tpl.bZeros);
  const product = a * b;
  const baseProduct = tpl.aBase * tpl.bBase;
  const initialZeros = tpl.aZeros + tpl.bZeros;
  const extraZeros = countTrailingZeros(baseProduct);
  const totalZeros = initialZeros + extraZeros;
  const generatesExtraZero = extraZeros > 0;

  const partName = pickOne(S2_PARTS, rng);
  const prompt = `F1 補給站備妥 ${formatIntWithCommas(b)} 盒${partName}，每盒裝有 ${formatIntWithCommas(a)} 顆，一共準備了幾顆？`;

  const missedOneZero = Math.floor(product / 10);
  const extraOneZero = product * 10;
  // 若生出 2 個新 0（如 25 × 4 = 100），也納入少算 2 個 0 的真實迷思誘答
  const onlyInitialZerosVal =
    extraZeros >= 2
      ? Math.floor(baseProduct / Math.pow(10, extraZeros)) * Math.pow(10, initialZeros)
      : Math.max(100, Math.floor(product / 100));
  const prefixOffVal = (baseProduct + (baseProduct > 20 ? 10 : 1)) * Math.pow(10, initialZeros);

  const correctOpt: U1ChoiceOption<number> = {
    id: `s2-ans-${a}-${b}`,
    key: String(product),
    label: `${formatIntWithCommas(product)} 顆`,
    value: product,
    isCorrect: true,
    misconceptionTag: 'correct',
    feedbackHint: generatesExtraZero
      ? `渦輪全開！${tpl.aBase} × ${tpl.bBase} ＝ ${baseProduct} 本身生出 ${extraZeros} 個新 0，加上原本的 ${initialZeros} 個 0，一共 ${totalZeros} 個 0，答案就是 ${formatIntWithCommas(product)}！`
      : `精準加速！${tpl.aBase} × ${tpl.bBase} ＝ ${baseProduct}，再補回末尾全部 ${initialZeros} 個 0，剛好是 ${formatIntWithCommas(product)} 顆！`,
    visualConsequence: 'none',
  };

  const primaryDistractors: U1ChoiceOption<number>[] = [
    {
      id: `s2-d1-${a}-${b}`,
      key: String(missedOneZero),
      label: `${formatIntWithCommas(missedOneZero)} 顆`,
      value: missedOneZero,
      isCorrect: false,
      misconceptionTag: 'trailing_zero_missed_new_zero',
      feedbackHint: generatesExtraZero
        ? `先算前面的數字時，像 ${tpl.aBase} × ${tpl.bBase} 本身也會生出新的 0！把新 0 和原來的 ${initialZeros} 個 0 一起數清楚喔。`
        : `少算了一個 0 喔！先算 ${tpl.aBase} × ${tpl.bBase}，再把兩個數末尾一共 ${initialZeros} 個 0 全部補上去。`,
      visualConsequence: 'turbo_underlight',
    },
    {
      id: `s2-d2-${a}-${b}`,
      key: String(extraOneZero),
      label: `${formatIntWithCommas(extraOneZero)} 顆`,
      value: extraOneZero,
      isCorrect: false,
      misconceptionTag: 'trailing_zero_extra_zero',
      feedbackHint: `多補了一個 0 喔！數清楚前段相乘的結果加上原本末尾的 ${initialZeros} 個 0，總共是幾個 0？`,
      visualConsequence: 'turbo_underlight',
    },
    {
      id: `s2-d3-${a}-${b}`,
      key: String(onlyInitialZerosVal),
      label: `${formatIntWithCommas(onlyInitialZerosVal)} 顆`,
      value: onlyInitialZerosVal,
      isCorrect: false,
      misconceptionTag: 'trailing_zero_missed_new_zero',
      feedbackHint: generatesExtraZero
        ? `別忘了 ${tpl.aBase} × ${tpl.bBase} 自己就會生出新 0，不能只留原本的 ${initialZeros} 個 0 喔！`
        : '末尾 0 的個數差太多了！先算前面非 0 的乘積，再數清楚原本一共幾個 0。',
      visualConsequence: 'turbo_underlight',
    },
  ];

  const fallbackVals = [
    prefixOffVal,
    (baseProduct + 2) * Math.pow(10, initialZeros),
    Math.max(100, (baseProduct - 2) * Math.pow(10, initialZeros)),
    product + Math.pow(10, initialZeros),
  ];
  const fallbackDistractors: U1ChoiceOption<number>[] = fallbackVals.map((val, idx) => ({
    id: `s2-fb-${idx}-${val}`,
    key: String(val),
    label: `${formatIntWithCommas(val)} 顆`,
    value: val,
    isCorrect: false,
    misconceptionTag: 'place_value_carry_error',
    feedbackHint: `再算一次前面 ${tpl.aBase} × ${tpl.bBase}，然後把所有末尾的 0 一個不漏補上去喔！`,
    visualConsequence: 'turbo_underlight',
  }));

  const options = buildUniqueChoiceOptions(
    correctOpt,
    primaryDistractors,
    fallbackDistractors,
    rng,
    (o) => o.key,
    4
  );

  return {
    id: `u1-s2-${a}x${b}`,
    signature: `u1-s2:${a}x${b}`,
    partName,
    prompt,
    multiplicand: a,
    multiplier: b,
    product,
    aBase: tpl.aBase,
    bBase: tpl.bBase,
    aZeros: tpl.aZeros,
    bZeros: tpl.bZeros,
    baseProduct,
    initialZeros,
    extraZeros,
    totalZeros,
    generatesExtraZero,
    options,
  };
}

export function generateU1Stage2Round(options: U1RoundOptions = {}): U1Stage2Question[] {
  const rng = options.rng ?? Math.random;
  const items = generateFreshProcedural<U1Stage2Question>({
    deckKey: 'g4s2_math_u1_s2',
    count: 5,
    generator: (r, idx) => buildStage2Question(r, idx),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures: options.prevSignatures,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return shuffleWithRng(items, rng);
}

// ============================================================================
// S3 輪胎貨櫃分裝場：三、四位數 ÷ 三位數（divisor 110~490, q 2~19, 嚴格 0 <= r < divisor）
// ============================================================================

function buildStage3Question(rng: RngFn, slotIndex: number): U1Stage3Question {
  // 5 題配置：slot 0,1 整除（含三位數與四位數被除數）；slot 2,3,4 有餘數（含三位數與四位數被除數）
  const isExact = slotIndex < 2;
  const wantsThreeDigitDividend = slotIndex === 0 || slotIndex === 2;

  let divisor: number;
  let quotient: number;
  let remainder: number;
  let dividend: number;

  if (wantsThreeDigitDividend) {
    // 三位數 ÷ 三位數（dividend 範圍 240 ~ 998）
    divisor = randInt(112, 320, rng);
    const maxQ = Math.min(8, Math.floor(990 / divisor));
    quotient = randInt(2, Math.max(2, maxQ), rng);
    const maxR = Math.min(divisor - 1, 998 - divisor * quotient);
    remainder = isExact || maxR < 12 ? 0 : randInt(12, maxR, rng);
    dividend = divisor * quotient + remainder;
  } else {
    // 四位數 ÷ 三位數（dividend 範圍 1,000 ~ 9,990）
    divisor = randInt(115, 488, rng);
    const minQ = Math.max(3, Math.ceil(1000 / divisor));
    const maxQ = Math.min(19, Math.floor(9900 / divisor));
    quotient = randInt(minQ, Math.max(minQ, maxQ), rng);
    const maxR = Math.min(divisor - 1, 9990 - divisor * quotient);
    remainder = isExact || maxR < 15 ? 0 : randInt(15, maxR, rng);
    dividend = divisor * quotient + remainder;
  }

  // 保證不以 0 結尾以免與 S4 重疊
  if (divisor % 10 === 0) {
    divisor = Math.min(489, divisor + randInt(1, 8, rng));
    const dividendCap = wantsThreeDigitDividend ? 990 : 9900;
    while (divisor * quotient > dividendCap && quotient > 2) {
      quotient--;
    }
    const maxR = Math.min(divisor - 1, (wantsThreeDigitDividend ? 998 : 9990) - divisor * quotient);
    remainder = isExact || maxR < 10 ? 0 : Math.min(remainder || randInt(10, maxR, rng), maxR);
    dividend = divisor * quotient + remainder;
  }

  const itemName = pickOne(S3_ITEMS, rng);
  const prompt = `倉庫有 ${formatIntWithCommas(dividend)} 個${itemName}，每 ${divisor} 個裝滿 1 個貨櫃，最多可裝滿幾個貨櫃？還剩幾個？`;

  const correctVal: DivChoiceValue = { quotient, remainder };
  const correctOpt: U1ChoiceOption<DivChoiceValue> = {
    id: `s3-ans-${dividend}-${divisor}`,
    key: makeDivOptionKey(correctVal),
    label: formatDivLabel(correctVal),
    sublabel: formatDivSublabel(correctVal),
    value: correctVal,
    isCorrect: true,
    misconceptionTag: 'correct',
    feedbackHint:
      remainder === 0
        ? `分裝完成！${divisor} × ${quotient} 剛好等於 ${formatIntWithCommas(dividend)}，完美裝滿 ${quotient} 箱沒有剩下！`
        : `分裝完成！${divisor} × ${quotient} ＋ ${remainder} ＝ ${formatIntWithCommas(dividend)}，而且餘數 ${remainder} 比除數 ${divisor} 小！`,
    visualConsequence: 'none',
  };

  // 核心誘答 1：餘數大於或等於除數 (q - 1, r + divisor)
  const overflowVal: DivChoiceValue = {
    quotient: quotient - 1,
    remainder: remainder + divisor,
  };
  // 誘答 2：商估太大 (q + 1, r)
  const tooHighQVal: DivChoiceValue = {
    quotient: quotient + 1,
    remainder: remainder > 0 ? remainder : Math.min(divisor - 1, 20),
  };
  // 誘答 3：商少 1 或餘數小誤差
  const offRemVal: DivChoiceValue =
    remainder === 0
      ? { quotient: quotient - 1, remainder: Math.min(divisor - 1, Math.max(10, Math.floor(divisor / 2))) }
      : { quotient, remainder: (remainder + 10) % divisor };

  const primaryDistractors: U1ChoiceOption<DivChoiceValue>[] = [
    {
      id: `s3-d1-${dividend}-${divisor}`,
      key: makeDivOptionKey(overflowVal),
      label: formatDivLabel(overflowVal),
      sublabel: formatDivSublabel(overflowVal),
      value: overflowVal,
      isCorrect: false,
      misconceptionTag: 'remainder_gte_divisor',
      feedbackHint: `剩下的 ${overflowVal.remainder} 個零件還夠再裝滿一箱（每箱 ${divisor} 個）喔！檢查一下餘數有沒有比除數小。`,
      visualConsequence: 'crate_overflow',
    },
    {
      id: `s3-d2-${dividend}-${divisor}`,
      key: makeDivOptionKey(tooHighQVal),
      label: formatDivLabel(tooHighQVal),
      sublabel: formatDivSublabel(tooHighQVal),
      value: tooHighQVal,
      isCorrect: false,
      misconceptionTag: 'quotient_off_by_one',
      feedbackHint: `商估得太大囉！${divisor} × ${tooHighQVal.quotient} 已經超過總數 ${formatIntWithCommas(dividend)}，把商調小 1 試試看。`,
      visualConsequence: 'crate_overflow',
    },
    {
      id: `s3-d3-${dividend}-${divisor}`,
      key: makeDivOptionKey(offRemVal),
      label: formatDivLabel(offRemVal),
      sublabel: formatDivSublabel(offRemVal),
      value: offRemVal,
      isCorrect: false,
      misconceptionTag: 'quotient_off_by_one',
      feedbackHint: '再仔細用直式相減檢查一次餘數，確認「除數 × 商 ＋ 餘數」有沒有等於被除數喔！',
      visualConsequence: 'crate_overflow',
    },
  ];

  const fallbackVals: DivChoiceValue[] = [
    { quotient: quotient + 1, remainder: 0 },
    { quotient: Math.max(1, quotient - 1), remainder: 0 },
    { quotient: quotient + 2, remainder },
    { quotient, remainder: (remainder + 25) % divisor },
    { quotient, remainder: Math.max(0, remainder - 10) },
  ];
  const fallbackDistractors: U1ChoiceOption<DivChoiceValue>[] = fallbackVals.map((val, idx) => ({
    id: `s3-fb-${idx}-${val.quotient}-${val.remainder}`,
    key: makeDivOptionKey(val),
    label: formatDivLabel(val),
    sublabel: formatDivSublabel(val),
    value: val,
    isCorrect: false,
    misconceptionTag: 'quotient_off_by_one',
    feedbackHint: '用「除數 × 商 ＋ 餘數 ＝ 被除數」驗算一下，馬上就能找出正確的箱數與餘數！',
    visualConsequence: 'crate_overflow',
  }));

  const options = buildUniqueChoiceOptions(
    correctOpt,
    primaryDistractors,
    fallbackDistractors,
    rng,
    (o) => o.key,
    4
  );

  return {
    id: `u1-s3-${dividend}div${divisor}`,
    signature: `u1-s3:${dividend}div${divisor}`,
    itemName,
    prompt,
    dividend,
    divisor,
    quotient,
    remainder,
    isExact: remainder === 0,
    options,
  };
}

export function generateU1Stage3Round(options: U1RoundOptions = {}): U1Stage3Question[] {
  const rng = options.rng ?? Math.random;
  const items = generateFreshProcedural<U1Stage3Question>({
    deckKey: 'g4s2_math_u1_s3',
    count: 5,
    generator: (r, idx) => buildStage3Question(r, idx),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures: options.prevSignatures,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return shuffleWithRng(items, rng);
}

// ============================================================================
// S4 尾零消除大考驗：末幾位為 0 的除法（同消 1~2 個 0，每輪保證 >= 3 題非零餘數）
// ============================================================================

function buildStage4Question(rng: RngFn, slotIndex: number): U1Stage4Question {
  // 5 題中強制 4 題非零餘數（slots 0,1 同消兩個 0；slots 2,3 同消一個 0），1 題整除（slot 4）
  const wantsRemainder = slotIndex < 4;
  const cancelZeros: 1 | 2 = slotIndex === 0 || slotIndex === 1 || (slotIndex === 4 && rng() < 0.5) ? 2 : 1;
  const scale: 10 | 100 = cancelZeros === 2 ? 100 : 10;

  let baseDivisor: number;
  let quotient: number;
  if (cancelZeros === 2) {
    baseDivisor = randInt(3, 9, rng);
    quotient = randInt(3, 18, rng);
  } else {
    baseDivisor = pickOne([12, 14, 15, 16, 18, 24, 25, 32, 35, 42, 45, 48, 52, 64, 75], rng);
    quotient = randInt(3, 19, rng);
  }

  const baseRemainder = wantsRemainder ? randInt(1, baseDivisor - 1, rng) : 0;
  const baseDividend = baseDivisor * quotient + baseRemainder;
  const dividend = baseDividend * scale;
  const divisor = baseDivisor * scale;
  const remainder = baseRemainder * scale;

  const itemName = pickOne(S4_ITEMS, rng);
  const prompt = `補給倉庫清點 ${formatIntWithCommas(dividend)} 個${itemName}，每 ${formatIntWithCommas(divisor)} 個裝成一組，最多可裝幾組？還剩幾個？`;

  const correctVal: DivChoiceValue = { quotient, remainder };
  const correctOpt: U1ChoiceOption<DivChoiceValue> = {
    id: `s4-ans-${dividend}-${divisor}`,
    key: makeDivOptionKey(correctVal),
    label: formatDivLabel(correctVal),
    sublabel: `裝滿 ${quotient} 組、剩 ${formatIntWithCommas(remainder)} 個`,
    value: correctVal,
    isCorrect: true,
    misconceptionTag: 'correct',
    feedbackHint:
      remainder > 0
        ? `大魔王被你破解了！同消 ${cancelZeros} 個 0 算出商 ${quotient}，再把餘數 ${baseRemainder} 補回 ${cancelZeros} 個 0 變成 ${formatIntWithCommas(remainder)}！`
        : `俐落過關！同消 ${cancelZeros} 個 0 後剛好整除，商是 ${quotient}，沒有剩下任何零件！`,
    visualConsequence: 'none',
  };

  const primaryDistractors: U1ChoiceOption<DivChoiceValue>[] = [];

  if (remainder > 0) {
    // 核心魔王誘答：餘數忘記補 0 -> (q, baseRemainder)
    const unRestoredVal: DivChoiceValue = { quotient, remainder: baseRemainder };
    primaryDistractors.push({
      id: `s4-d-unrestored-${dividend}-${divisor}`,
      key: makeDivOptionKey(unRestoredVal),
      label: formatDivLabel(unRestoredVal),
      sublabel: `裝滿 ${quotient} 組、剩 ${baseRemainder} 個`,
      value: unRestoredVal,
      isCorrect: false,
      misconceptionTag: 'zero_div_remainder_unrestored',
      feedbackHint:
        cancelZeros === 2
          ? `同消掉兩個 0 時，商不會變，但剩下的 ${baseRemainder} 代表「${baseRemainder} 個百」，餘數要把消掉的兩個 0 補回來喔！`
          : `同消掉一個 0 時，商不會變，但剩下的 ${baseRemainder} 代表「${baseRemainder} 個十」，餘數要把消掉的 0 補回來喔！`,
      visualConsequence: 'unpacked_crates_glow',
    });

    if (cancelZeros === 2) {
      // 只補回 1 個 0（少補 1 個 0）
      const halfRestoredVal: DivChoiceValue = { quotient, remainder: baseRemainder * 10 };
      primaryDistractors.push({
        id: `s4-d-half-${dividend}-${divisor}`,
        key: makeDivOptionKey(halfRestoredVal),
        label: formatDivLabel(halfRestoredVal),
        sublabel: `裝滿 ${quotient} 組、剩 ${formatIntWithCommas(baseRemainder * 10)} 個`,
        value: halfRestoredVal,
        isCorrect: false,
        misconceptionTag: 'zero_div_remainder_unrestored',
        feedbackHint: `剛才同時消掉了「兩個 0」，所以剩下的 ${baseRemainder} 是 ${baseRemainder} 個百，要補回兩個 0 才完整喔！`,
        visualConsequence: 'unpacked_crates_glow',
      });
    }
  }

  // 誘答：誤把商也一起乘回 10 或 100
  const scaledQuotientVal: DivChoiceValue = {
    quotient: quotient * 10,
    remainder,
  };
  primaryDistractors.push({
    id: `s4-d-scaledq-${dividend}-${divisor}`,
    key: makeDivOptionKey(scaledQuotientVal),
    label: formatDivLabel(scaledQuotientVal),
    sublabel: `裝滿 ${quotient * 10} 組、剩 ${formatIntWithCommas(remainder)} 個`,
    value: scaledQuotientVal,
    isCorrect: false,
    misconceptionTag: 'trailing_zero_extra_zero',
    feedbackHint: `被除數和除數同時消掉 ${cancelZeros} 個 0，算出來的「商」是不會變的喔，不需要幫商補 0！`,
    visualConsequence: 'unpacked_crates_glow',
  });

  // 誘答：餘數大於等於除數
  const overflowVal: DivChoiceValue = {
    quotient: quotient - 1,
    remainder: remainder + divisor,
  };
  primaryDistractors.push({
    id: `s4-d-overflow-${dividend}-${divisor}`,
    key: makeDivOptionKey(overflowVal),
    label: formatDivLabel(overflowVal),
    sublabel: `裝滿 ${quotient - 1} 組、剩 ${formatIntWithCommas(remainder + divisor)} 個`,
    value: overflowVal,
    isCorrect: false,
    misconceptionTag: 'remainder_gte_divisor',
    feedbackHint: `剩下的 ${formatIntWithCommas(overflowVal.remainder)} 個還夠再裝滿一組（每組 ${formatIntWithCommas(divisor)} 個）喔！餘數一定要比除數小。`,
    visualConsequence: 'crate_overflow',
  });

  const fallbackVals: DivChoiceValue[] = [
    { quotient: quotient + 1, remainder },
    { quotient: quotient * scale, remainder: baseRemainder },
    { quotient: Math.max(1, quotient - 1), remainder },
    { quotient: quotient + 1, remainder: 0 },
    { quotient, remainder: remainder + scale },
  ];
  const fallbackDistractors: U1ChoiceOption<DivChoiceValue>[] = fallbackVals.map((val, idx) => ({
    id: `s4-fb-${idx}-${val.quotient}-${val.remainder}`,
    key: makeDivOptionKey(val),
    label: formatDivLabel(val),
    sublabel: `裝滿 ${val.quotient} 組、剩 ${formatIntWithCommas(val.remainder)} 個`,
    value: val,
    isCorrect: false,
    misconceptionTag: 'quotient_off_by_one',
    feedbackHint: `先將被除數和除數同消 ${cancelZeros} 個 0 算出商，再記得幫餘數補回 ${cancelZeros} 個 0 喔！`,
    visualConsequence: 'unpacked_crates_glow',
  }));

  const options = buildUniqueChoiceOptions(
    correctOpt,
    primaryDistractors,
    fallbackDistractors,
    rng,
    (o) => o.key,
    4
  );

  return {
    id: `u1-s4-${dividend}div${divisor}`,
    signature: `u1-s4:${dividend}div${divisor}`,
    itemName,
    prompt,
    dividend,
    divisor,
    cancelZeros,
    scale,
    baseDividend,
    baseDivisor,
    quotient,
    baseRemainder,
    remainder,
    hasNonZeroRemainder: remainder > 0,
    options,
  };
}

export function generateU1Stage4Round(options: U1RoundOptions = {}): U1Stage4Question[] {
  const rng = options.rng ?? Math.random;
  const items = generateFreshProcedural<U1Stage4Question>({
    deckKey: 'g4s2_math_u1_s4',
    count: 5,
    generator: (r, idx) => buildStage4Question(r, idx),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures: options.prevSignatures,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return shuffleWithRng(items, rng);
}

// ============================================================================
// S5 車隊補給總調度：乘除互逆驗算（商 × 除數 + 餘數 = 被除數）與兩步驟生活補給題
// ============================================================================

function buildStage5Question(rng: RngFn, slotIndex: number): U1Stage5Question {
  // slots 0, 1, 2: 乘除互逆驗算；slots 3, 4: 兩步驟生活補給應用題（嚴格限兩步驟、整數商）
  if (slotIndex < 3) {
    const divisor = pickOne([120, 140, 150, 160, 180, 220, 240, 250, 280, 320, 350, 360], rng);
    const quotient = randInt(6, 18, rng);
    const remainder = randInt(15, divisor - 15, rng);
    const dividend = divisor * quotient + remainder;
    const item = pickOne(S1_PARTS, rng);

    const prompt =
      slotIndex === 0
        ? `技師清點一批${item}，每 ${divisor} 個裝一箱，裝滿 ${quotient} 箱後還剩 ${remainder} 個，原本一共有幾個？`
        : `維修紀錄顯示「總數 ÷ ${divisor} ＝ ${quotient} ⋯ ${remainder}」，請用乘除互逆算出原本的${item}總數是多少個？`;

    const forgotRem = divisor * quotient;
    const subRem = Math.max(10, divisor * quotient - remainder);
    const wrongQ = divisor * (quotient + 1) + remainder;

    const correctOpt: U1ChoiceOption<number> = {
      id: `s5-inv-ans-${dividend}`,
      key: String(dividend),
      label: `${formatIntWithCommas(dividend)} 個`,
      value: dividend,
      isCorrect: true,
      misconceptionTag: 'correct',
      feedbackHint: `驗算滿分！${quotient} × ${divisor} ＋ ${remainder} ＝ ${formatIntWithCommas(dividend)} 個，帳冊完全吻合！`,
      visualConsequence: 'none',
    };

    const primaryDistractors: U1ChoiceOption<number>[] = [
      {
        id: `s5-inv-d1-${forgotRem}`,
        key: String(forgotRem),
        label: `${formatIntWithCommas(forgotRem)} 個`,
        value: forgotRem,
        isCorrect: false,
        misconceptionTag: 'inverse_relation_error',
        feedbackHint: `只算到裝滿箱的 ${quotient} × ${divisor} 喔！別忘了把剩下的餘數 ${remainder} 個也加回來！`,
        visualConsequence: 'dispatch_link_warn',
      },
      {
        id: `s5-inv-d2-${subRem}`,
        key: String(subRem),
        label: `${formatIntWithCommas(subRem)} 個`,
        value: subRem,
        isCorrect: false,
        misconceptionTag: 'inverse_relation_error',
        feedbackHint: `餘數是還沒裝箱但「原本就存在」的零件，驗算被除數時要用「商 × 除數 ＋ 餘數」，不是減掉餘數喔！`,
        visualConsequence: 'dispatch_link_warn',
      },
      {
        id: `s5-inv-d3-${wrongQ}`,
        key: String(wrongQ),
        label: `${formatIntWithCommas(wrongQ)} 個`,
        value: wrongQ,
        isCorrect: false,
        misconceptionTag: 'inverse_relation_error',
        feedbackHint: `箱數多算了 1 箱喔！確認一下裝滿的是 ${quotient} 箱，再乘以每箱 ${divisor} 個並加上餘數 ${remainder}。`,
        visualConsequence: 'dispatch_link_warn',
      },
    ];

    const fallbackVals = [
      dividend + 100,
      Math.max(100, dividend - 100),
      dividend + divisor,
      dividend + 10,
    ];
    const fallbackDistractors: U1ChoiceOption<number>[] = fallbackVals.map((val, idx) => ({
      id: `s5-inv-fb-${idx}-${val}`,
      key: String(val),
      label: `${formatIntWithCommas(val)} 個`,
      value: val,
      isCorrect: false,
      misconceptionTag: 'inverse_relation_error',
      feedbackHint: '再驗算一次「商 × 除數 ＋ 餘數」的進位喔！',
      visualConsequence: 'dispatch_link_warn',
    }));

    const options = buildUniqueChoiceOptions(
      correctOpt,
      primaryDistractors,
      fallbackDistractors,
      rng,
      (o) => o.key,
      4
    );

    return {
      id: `u1-s5-inv-${divisor}x${quotient}+${remainder}`,
      signature: `u1-s5-inv:${divisor}x${quotient}+${remainder}`,
      mode: 'inverse_check',
      badgeLabel: '乘除互逆驗算',
      prompt,
      step1Label: `步驟 1：裝滿的 ${quotient} 箱共有幾個（${quotient} × ${divisor}）`,
      step2Label: `步驟 2：加上剩下的 ${remainder} 個餘數`,
      formulaHint: '商 × 除數 ＋ 餘數 ＝ 被除數',
      answer: dividend,
      unitLabel: '個',
      quotient,
      divisor,
      remainder,
      options,
    };
  }

  // 兩步驟生活補給應用題（slot 3：先乘後加；slot 4：先減後除，保證整數商）
  if (slotIndex === 3) {
    const unitPrice = pickOne([150, 180, 220, 240, 250, 320, 350, 420, 450], rng);
    const qty = pickOne([20, 30, 40, 50, 60, 80, 120], rng);
    const subtotal = unitPrice * qty;
    const validFees = [1200, 1500, 1800, 2400, 2500, 3600, 4500].filter((f) => f < subtotal - 200);
    const extraFee = pickOne(validFees.length > 0 ? validFees : [1200], rng);
    const answer = subtotal + extraFee;
    const part = pickOne(S1_PARTS, rng);

    const prompt = `車隊訂購 ${qty} 組${part}，每組 ${unitPrice} 元，另加空運保險費 ${formatIntWithCommas(extraFee)} 元，一共要付多少元？`;

    const forgotExtra = unitPrice * qty;
    const subExtra = Math.max(100, unitPrice * qty - extraFee);
    const missedZero = Math.floor((unitPrice * qty) / 10) + extraFee;

    const correctOpt: U1ChoiceOption<number> = {
      id: `s5-2s-add-${answer}`,
      key: String(answer),
      label: `${formatIntWithCommas(answer)} 元`,
      value: answer,
      isCorrect: true,
      misconceptionTag: 'correct',
      feedbackHint: `調度精準！先算零件費用 ${formatIntWithCommas(unitPrice * qty)} 元，再加上保險費 ${formatIntWithCommas(extraFee)} 元，共 ${formatIntWithCommas(answer)} 元！`,
      visualConsequence: 'none',
    };

    const primaryDistractors: U1ChoiceOption<number>[] = [
      {
        id: `s5-2s-d1-${forgotExtra}`,
        key: String(forgotExtra),
        label: `${formatIntWithCommas(forgotExtra)} 元`,
        value: forgotExtra,
        isCorrect: false,
        misconceptionTag: 'two_step_operation_error',
        feedbackHint: `別忘了還有第二步！算完 ${qty} 組零件的金額後，還要加上空運保險費 ${formatIntWithCommas(extraFee)} 元喔。`,
        visualConsequence: 'dispatch_link_warn',
      },
      {
        id: `s5-2s-d2-${subExtra}`,
        key: String(subExtra),
        label: `${formatIntWithCommas(subExtra)} 元`,
        value: subExtra,
        isCorrect: false,
        misconceptionTag: 'two_step_operation_error',
        feedbackHint: '空運保險費是「另加」的費用，應該要加上去，不是減掉喔！',
        visualConsequence: 'dispatch_link_warn',
      },
      {
        id: `s5-2s-d3-${missedZero}`,
        key: String(missedZero),
        label: `${formatIntWithCommas(missedZero)} 元`,
        value: missedZero,
        isCorrect: false,
        misconceptionTag: 'trailing_zero_missed_new_zero',
        feedbackHint: `第一步 ${unitPrice} × ${qty} 的末尾 0 少算了一個喔！重新數數看尾零再加保險費。`,
        visualConsequence: 'turbo_underlight',
      },
    ];

    const fallbackVals = [answer + 1000, Math.max(100, answer - 1000), answer + 500, answer + 2000];
    const fallbackDistractors: U1ChoiceOption<number>[] = fallbackVals.map((val, idx) => ({
      id: `s5-2s-fb-${idx}-${val}`,
      key: String(val),
      label: `${formatIntWithCommas(val)} 元`,
      value: val,
      isCorrect: false,
      misconceptionTag: 'two_step_operation_error',
      feedbackHint: '先算清楚零件總價，再加上保險費確認一次喔！',
      visualConsequence: 'dispatch_link_warn',
    }));

    const options = buildUniqueChoiceOptions(
      correctOpt,
      primaryDistractors,
      fallbackDistractors,
      rng,
      (o) => o.key,
      4
    );

    return {
      id: `u1-s5-muladd-${unitPrice}x${qty}+${extraFee}`,
      signature: `u1-s5-muladd:${unitPrice}x${qty}+${extraFee}`,
      mode: 'two_step',
      badgeLabel: '兩步驟補給計算',
      prompt,
      step1Label: `步驟 1：先算 ${qty} 組零件總價（${unitPrice} × ${qty}）`,
      step2Label: `步驟 2：再加上空運保險費 ${formatIntWithCommas(extraFee)} 元`,
      formulaHint: '先乘出零件總價，再加運費',
      answer,
      unitLabel: '元',
      options,
    };
  }

  // slot 4：先減後除（嚴格整數商，絕不出現小數商）
  const perBox = pickOne([120, 150, 160, 180, 200, 240, 250, 300], rng);
  const boxes = randInt(8, 24, rng);
  const used = pickOne([400, 600, 800, 900, 1000, 1200, 1500], rng);
  const total = perBox * boxes + used;
  const item = pickOne(S2_PARTS, rng);

  const prompt = `倉庫原有 ${formatIntWithCommas(total)} 顆${item}，先撥出 ${formatIntWithCommas(used)} 顆給 1 號車，剩下的每 ${perBox} 顆裝一箱，剛好裝滿幾箱？`;

  const forgotSub = Math.floor(total / perBox);
  const addedInstead = Math.floor((total + used) / perBox);
  const offByOne = boxes + 1;

  const correctOpt: U1ChoiceOption<number> = {
    id: `s5-subdiv-ans-${boxes}`,
    key: String(boxes),
    label: `${boxes} 箱`,
    value: boxes,
    isCorrect: true,
    misconceptionTag: 'correct',
    feedbackHint: `調度完美！先減掉撥出的 ${formatIntWithCommas(used)} 顆剩 ${formatIntWithCommas(total - used)} 顆，再除以 ${perBox} 剛好裝滿 ${boxes} 箱！`,
    visualConsequence: 'none',
  };

  const primaryDistractors: U1ChoiceOption<number>[] = [
    {
      id: `s5-subdiv-d1-${forgotSub}`,
      key: String(forgotSub),
      label: `${forgotSub} 箱`,
      value: forgotSub,
      isCorrect: false,
      misconceptionTag: 'two_step_operation_error',
      feedbackHint: `要先減掉撥給 1 號車的 ${formatIntWithCommas(used)} 顆，再用「剩下的」零件去分裝喔！`,
      visualConsequence: 'dispatch_link_warn',
    },
    {
      id: `s5-subdiv-d2-${addedInstead}`,
      key: String(addedInstead),
      label: `${addedInstead} 箱`,
      value: addedInstead,
      isCorrect: false,
      misconceptionTag: 'two_step_operation_error',
      feedbackHint: `撥出 ${formatIntWithCommas(used)} 顆代表倉庫零件變少了，第一步要用減法，不是加法喔！`,
      visualConsequence: 'dispatch_link_warn',
    },
    {
      id: `s5-subdiv-d3-${offByOne}`,
      key: String(offByOne),
      label: `${offByOne} 箱`,
      value: offByOne,
      isCorrect: false,
      misconceptionTag: 'quotient_off_by_one',
      feedbackHint: `再檢查一下剩下的 ${formatIntWithCommas(total - used)} 顆除以 ${perBox} 等於幾箱喔！`,
      visualConsequence: 'crate_overflow',
    },
  ];

  const fallbackVals = [Math.max(1, boxes - 1), boxes + 2, Math.max(1, boxes - 2), boxes + 3];
  const fallbackDistractors: U1ChoiceOption<number>[] = fallbackVals.map((val, idx) => ({
    id: `s5-subdiv-fb-${idx}-${val}`,
    key: String(val),
    label: `${val} 箱`,
    value: val,
    isCorrect: false,
    misconceptionTag: 'two_step_operation_error',
    feedbackHint: '先算出剩下的數量，再用同消 0 除法算算看剛好能裝幾箱！',
    visualConsequence: 'dispatch_link_warn',
  }));

  const options = buildUniqueChoiceOptions(
    correctOpt,
    primaryDistractors,
    fallbackDistractors,
    rng,
    (o) => o.key,
    4
  );

  return {
    id: `u1-s5-subdiv-${total}-${used}-${perBox}`,
    signature: `u1-s5-subdiv:${total}-${used}-${perBox}`,
    mode: 'two_step',
    badgeLabel: '兩步驟分裝調度',
    prompt,
    step1Label: `步驟 1：先算撥出後剩下幾顆（${formatIntWithCommas(total)} － ${formatIntWithCommas(used)}）`,
    step2Label: `步驟 2：每 ${perBox} 顆裝一箱（剩餘量 ÷ ${perBox}）`,
    formulaHint: '先減去撥出數量，再除以每箱顆數',
    answer: boxes,
    unitLabel: '箱',
    options,
  };
}

export function generateU1Stage5Round(options: U1RoundOptions = {}): U1Stage5Question[] {
  const rng = options.rng ?? Math.random;
  const items = generateFreshProcedural<U1Stage5Question>({
    deckKey: 'g4s2_math_u1_s5',
    count: 5,
    generator: (r, idx) => buildStage5Question(r, idx),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures: options.prevSignatures,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return shuffleWithRng(items, rng);
}
