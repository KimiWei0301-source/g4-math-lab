/**
 * 康軒四下（g4s2）數學第 3 單元《概數》（g4s2_math_u3）
 * 純 TypeScript 資料、受控隨機出題引擎與答案診斷模組（零 React runtime、零語音依賴）
 *
 * 課綱對齊：N-4-4（對大數取概數：無條件進入、無條件捨去、四捨五入、估算與「≈」）、n-Ⅱ-4
 * 嚴格禁區：嚴禁 N-5-11 對小數取概數，全數限定大整數（100 ~ 950,000）與十／百／千／萬位
 */

import type { MisconceptionMeta, StageMeta, UnitManifest } from '../../types/unit';
import {
  generateFreshProcedural,
  type DeckStorageAdapter,
} from '../../utils/antiRepeatDeck';
import {
  PLACE_LABELS,
  RIGHT_NEIGHBOR_PLACE_LABELS,
  buildUniqueChoiceOptions,
  ceilPlace,
  floorPlace,
  formatIntWithCommas,
  pickOne,
  randInt,
  roundHalfUpPlace,
  shuffleWithRng,
  type RngFn,
  type RoundingPlace,
} from '../../utils/g4s2MathHelpers';
import { buildStorySkinSchedule } from '../../utils/g4s2MathStorySkins';

export const G4S2_MATH_U3_ID = 'g4s2_math_u3' as const;

export type U3StorySkinId =
  | 'elixir_defense'
  | 'alloy_car_shop'
  | 'space_fuel'
  | 'rail_crowds';

export const U3_STORY_SKIN_IDS: readonly U3StorySkinId[] = [
  'elixir_defense',
  'alloy_car_shop',
  'space_fuel',
  'rail_crowds',
] as const;

export const G4S2_MATH_U3_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '3-1',
    title: '精確數 vs. 概數雷達',
    subtitle: '分辨學號電話車牌等編號與觀眾人數、山脈高度等統計量',
    ruleSummary:
      '學號、電話、車牌、門牌與密碼少一個數字就找不到人，必須使用「精確數」；人數、高度、庫存與距離這類會變動或測量的數量，才適合用「概數（≈）」快速溝通！',
    badge: {
      id: 'badge-g4s2-u3-s1',
      stageId: 'stage-1',
      name: '精準雷達判讀章',
      subtitle: '生活概數辨識專家',
      kind: 'charts',
      accentColor: '#d97706',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '3-2',
    title: '星狐採購帶錢包',
    subtitle: '無條件進入法：只要有多出零頭就進 1，但尾數全 0 不進位',
    ruleSummary:
      '買東西帶大鈔或安排巴士載客時，只要指定位數後面還有非 0 尾數，就用無條件進入法多進 1；如果指定位數後面全部都是 0，已經剛剛好湊滿，千萬不能硬進位！',
    badge: {
      id: 'badge-g4s2-u3-s2',
      stageId: 'stage-2',
      name: '星狐採購金袋章',
      subtitle: '無條件進入法達人',
      kind: 'charts',
      accentColor: '#b45309',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '3-3',
    title: '能量果裝箱站',
    subtitle: '無條件捨去法：沒裝滿整箱一律捨去，就算尾數是 999 也一樣',
    ruleSummary:
      '算最多裝滿幾箱或滿千換贈品時，沒湊滿一整份的零頭就算高達 999 也不能多算 1 份，要把指定位數右邊的數字全部無條件捨去變成 0！',
    badge: {
      id: 'badge-g4s2-u3-s3',
      stageId: 'stage-3',
      name: '能量果封箱徽章',
      subtitle: '無條件捨去法高手',
      kind: 'charts',
      accentColor: '#ea580c',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '3-4',
    title: '四捨五入魔法秤',
    subtitle: '緊盯右鄰位數 4 捨 5 入，破解 9 連續進位骨牌效應',
    ruleSummary:
      '四捨五入法只看指定位數「右邊緊鄰的那一位」：0 到 4 捨去、5 到 9 進 1；若目標位數本身是 9 又進位變成 10，就要像骨牌一樣繼續往前一位進 1！',
    badge: {
      id: 'badge-g4s2-u3-s4',
      stageId: 'stage-4',
      name: '魔法平衡天秤章',
      subtitle: '四捨五入連續進位大師',
      kind: 'charts',
      accentColor: '#c2410c',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '3-5',
    title: '市集帳本先估再算',
    subtitle: '依照指定方法先把兩個大數分別取概數，再進行加減估算',
    ruleSummary:
      '遇到「先取概數，再計算」的估算題，一定要先把兩個數字各自變成概數卡片，再相加或相減！先精算再取概數不只比較慢，還可能算出不同的結果喔！',
    badge: {
      id: 'badge-g4s2-u3-s5',
      stageId: 'stage-5',
      name: '市集財務總管金盃',
      subtitle: '星狐精靈市集最高榮譽',
      kind: 'trophy',
      accentColor: '#d97706',
    },
  },
];

export const G4S2_MATH_U3_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '精確數 vs. 概數雷達（生活中的概數）',
    misconception:
      '以為只要數字很大就可以取概數，忽略電話號碼、學號、車牌號碼與發票號碼屬於識別編號，改變一位就會完全錯誤。',
    parentPrompt:
      '逛街或看車牌時可以問孩子：「如果把爸爸的手機號碼或家裡門牌取概數變成大概幾號，打電話或寄信還能送到嗎？」',
    parentPromptPlain:
      '逛街或看車牌時可以問孩子：「如果把爸爸的手機號碼或家裡門牌取概數變成大概幾號，打電話或寄信還能送到嗎？」',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '星狐採購帶錢包（無條件進入法）',
    misconception:
      '使用無條件進入法遇到尾數全為 0（如 3,000 元取到千位）時，誤以為「無條件」代表不管怎樣都要加 1，硬寫成 4,000。',
    parentPrompt:
      '結帳時可以問孩子：「這件外套剛好 3,000 元，媽媽只帶千元鈔，帶 3 張就剛剛好付清，需要多帶第 4 張變成 4,000 元嗎？」',
    parentPromptPlain:
      '結帳時可以問孩子：「這件外套剛好 3,000 元，媽媽只帶千元鈔，帶 3 張就剛剛好付清，需要多帶第 4 張變成 4,000 元嗎？」',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '能量果裝箱站（無條件捨去法）',
    misconception:
      '看到尾數非常大（如 4,999 或 12,999）時受四捨五入習慣影響忍不住進位，忘記無條件捨去法只要差 1 沒湊滿就必須捨去。',
    parentPrompt:
      '逛百貨滿千送贈品時可以問孩子：「結帳 4,999 元，只差 1 元就滿 5,000 元，櫃檯阿姨可以算我們滿五千送 5 份贈品，還是只能算 4,000 元送 4 份？」',
    parentPromptPlain:
      '逛百貨滿千送贈品時可以問孩子：「結帳 4,999 元，只差 1 元就滿 5,000 元，櫃檯阿姨可以算我們滿五千送 5 份贈品，還是只能算 4,000 元送 4 份？」',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '四捨五入魔法秤（四捨五入法與連續進位）',
    misconception:
      '常看錯要判斷的右鄰位數，或遇到連續進位（如 19,960 取百位）時把百位 9 變成 0 卻忘記往前推，誤答成 19,000 或 19,100。',
    parentPrompt:
      '寫出 19,960 陪孩子用手指指著百位問：「取到百位要看哪一位？十位的 6 進 1 給百位的 9，9 加 1 滿 10 了要推給誰？千位的 9 再滿 10 又要推給誰？」',
    parentPromptPlain:
      '寫出 19,960 陪孩子用手指指著百位問：「取到百位要看哪一位？十位的 6 進 1 給百位的 9，9 加 1 滿 10 了要推給誰？千位的 9 再滿 10 又要推給誰？」',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '市集帳本先估再算（概數估算加減）',
    misconception:
      '習慣先算出精確加減結果再取概數，未遵守題目「先取概數、再加減」的規則，在兩數同時進位或捨去時得出錯誤估算值。',
    parentPrompt:
      '一起採買估算總價時可以問孩子：「如果我們在心裡先估 2,420 ≈ 2,000、3,450 ≈ 3,000 再相加，跟先精算完 5,870 再取概數，為什麼結果會不一樣？」',
    parentPromptPlain:
      '一起採買估算總價時可以問孩子：「如果我們在心裡先估 2,420 ≈ 2,000、3,450 ≈ 3,000 再相加，跟先精算完 5,870 再取概數，為什麼結果會不一樣？」',
  },
];

export const g4s2MathU3Manifest: UnitManifest = {
  id: G4S2_MATH_U3_ID,
  semesterId: 'g4s2',
  subject: 'math',
  subjectLabel: '數學',
  gradeLabel: '康軒四下',
  unitCode: '第 3 單元',
  title: '概數',
  themeTitle: '星狐精靈市集與財務總管',
  description:
    '協助星狐財務總管辨識精確編號與概數、用無條件進入與捨去處理採購與裝箱、挑戰四捨五入連續進位與先估再算帳本！',
  hubLabel: '星狐市集',
  accentColor: '#d97706',
  themeKey: 'bakery',
  stages: G4S2_MATH_U3_STAGES,
  misconceptions: G4S2_MATH_U3_MISCONCEPTIONS,
};

export type RoundingMethod = 'ceil' | 'floor' | 'round_half_up';

export const ROUNDING_METHOD_LABELS: Readonly<Record<RoundingMethod, string>> = {
  ceil: '無條件進入法',
  floor: '無條件捨去法',
  round_half_up: '四捨五入法',
};

export type U3MisconceptionTag =
  | 'correct'
  | 'exact_vs_approx_confused'
  | 'ceil_zero_tail_forced_up'
  | 'ceil_underpaid'
  | 'floor_999_rounded_up'
  | 'wrong_target_place'
  | 'chain_carry_dropped'
  | 'boundary_4_5_reversed'
  | 'compute_before_round'
  | 'wrong_rounding_method';

export type U3VisualConsequence =
  | 'none'
  | 'radar_mismatch'
  | 'extra_bill_return'
  | 'wallet_short_wiggle'
  | 'place_board_underline'
  | 'crate_incomplete_wiggle'
  | 'domino_carry_flip'
  | 'scale_tip_wiggle'
  | 'ledger_split_cards';

export interface U3ChoiceOption<TValue = number> {
  id: string;
  key: string;
  label: string;
  sublabel?: string;
  value: TValue;
  isCorrect: boolean;
  misconceptionTag: U3MisconceptionTag;
  feedbackHint: string;
  visualConsequence: U3VisualConsequence;
}

export interface U3CheckResult {
  passed: boolean;
  misconceptionTag: U3MisconceptionTag;
  feedbackText: string;
  visualConsequence: U3VisualConsequence;
}

export interface U3RoundOptions {
  rng?: RngFn;
  prevSignatures?: ReadonlySet<string>;
  storage?: DeckStorageAdapter;
}

export interface U3Stage1Question {
  id: string;
  signature: string;
  skinId: U3StorySkinId;
  targetCategory: 'approx' | 'exact';
  prompt: string;
  radarBadge: string;
  options: U3ChoiceOption<string>[];
}

export interface U3Stage2Question {
  id: string;
  signature: string;
  skinId: U3StorySkinId;
  scenarioTag: string;
  prompt: string;
  originalNumber: number;
  place: RoundingPlace;
  placeLabel: string;
  unitLabel: string;
  answer: number;
  isZeroTailTrap: boolean;
  options: U3ChoiceOption<number>[];
}

export interface U3Stage3Question {
  id: string;
  signature: string;
  skinId: U3StorySkinId;
  scenarioTag: string;
  prompt: string;
  originalNumber: number;
  place: RoundingPlace;
  placeLabel: string;
  unitLabel: string;
  answer: number;
  isNineTailBoundary: boolean;
  options: U3ChoiceOption<number>[];
}

export interface U3Stage4Question {
  id: string;
  signature: string;
  skinId: U3StorySkinId;
  kind: 'chain_carry' | 'boundary_4' | 'boundary_5' | 'standard';
  prompt: string;
  originalNumber: number;
  place: RoundingPlace;
  placeLabel: string;
  rightNeighborDigit: number;
  answer: number;
  options: U3ChoiceOption<number>[];
}

export interface U3Stage5Question {
  id: string;
  signature: string;
  skinId: U3StorySkinId;
  method: RoundingMethod;
  methodLabel: string;
  operation: '+' | '-';
  place: RoundingPlace;
  placeLabel: string;
  a: number;
  b: number;
  roundedA: number;
  roundedB: number;
  roundFirstAnswer: number;
  computeFirstAnswer: number;
  unitLabel: string;
  prompt: string;
  options: U3ChoiceOption<number>[];
}

interface U3StorySkinSpec {
  readonly id: U3StorySkinId;
  readonly worldLabel: string;
  readonly s1ApproxPrompt: string;
  readonly s1ExactPrompt: string;
  readonly s2ScenarioTag: string;
  readonly s2UnitLabel: string;
  readonly s2HintSubject: string;
  readonly s2Prompt: (nStr: string, placeLabel: string, billName: string) => string;
  readonly s2AltTag: string;
  readonly s2AltUnit: string;
  readonly s2AltPrompt: (nStr: string, placeLabel: string) => string;
  readonly s3ScenarioTag: string;
  readonly s3UnitLabel: string;
  readonly s3HintSubject: string;
  readonly s3Prompt: (nStr: string, placeStr: string, placeLabel: string) => string;
  readonly s3AltTag: string;
  readonly s3AltUnit: string;
  readonly s3AltPrompt: (nStr: string, placeLabel: string) => string;
  readonly s4HintSubject: string;
  readonly s4Prompt: (nStr: string, placeLabel: string) => string;
  readonly s5AddUnit: string;
  readonly s5AddPrompt: (aStr: string, bStr: string, methodLabel: string, placeLabel: string) => string;
  readonly s5SubUnit: string;
  readonly s5SubPrompt: (aStr: string, bStr: string, methodLabel: string, placeLabel: string) => string;
}

const U3_STORY_SKINS: readonly U3StorySkinSpec[] = [
  {
    id: 'elixir_defense',
    worldLabel: '聖水卡牌塔防',
    s1ApproxPrompt: '聖水塔防戰報要快速播報，哪一項資訊「最適合」用概數（≈）表示？',
    s1ExactPrompt: '聖水公會檔案規定編號不能錯，哪一項「絕對不可以」取概數？',
    s2ScenarioTag: '聖水塔升級備金',
    s2UnitLabel: '元',
    s2HintSubject: '升級防禦塔的備金',
    s2Prompt: (nStr, placeLabel, billName) =>
      `升級防禦塔需 ${nStr} 元，只帶${billName}，無條件進入到${placeLabel}最少帶幾元？`,
    s2AltTag: '聖水飛船出兵席',
    s2AltUnit: '人',
    s2AltPrompt: (nStr, placeLabel) =>
      `防線有 ${nStr} 位守衛搭飛船，用無條件進入法取到${placeLabel}至少備幾席？`,
    s3ScenarioTag: '聖水湊批出兵',
    s3UnitLabel: '滴',
    s3HintSubject: '湊批出兵的聖水',
    s3Prompt: (nStr, placeStr, placeLabel) =>
      `兵營有 ${nStr} 滴聖水，每 ${placeStr} 滴派 1 隊，無條件捨去到${placeLabel}最多用幾滴？`,
    s3AltTag: '塔防滿千換寶箱',
    s3AltUnit: '元',
    s3AltPrompt: (nStr, placeLabel) =>
      `塔防商店存了 ${nStr} 元，滿 1,000 元換寶箱，無條件捨去到${placeLabel}算幾元？`,
    s4HintSubject: '聖水塔防戰績',
    s4Prompt: (nStr, placeLabel) =>
      `聖水塔防戰績累計 ${nStr} 分，用四捨五入法取概數到「${placeLabel}」約幾分？`,
    s5AddUnit: '元',
    s5AddPrompt: (aStr, bStr, methodLabel, placeLabel) =>
      `主塔 ${aStr} 元、副塔 ${bStr} 元，先用${methodLabel}取到${placeLabel}再計算，共約幾元？`,
    s5SubUnit: '元',
    s5SubPrompt: (aStr, bStr, methodLabel, placeLabel) =>
      `金庫 ${aStr} 元、升級花 ${bStr} 元，先用${methodLabel}取到${placeLabel}再計算，約剩幾元？`,
  },
  {
    id: 'alloy_car_shop',
    worldLabel: '迷你合金車城採購',
    s1ApproxPrompt: '合金車城正在做展場海報，哪一項資訊「最適合」用概數（≈）表示？',
    s1ExactPrompt: '合金車城登錄重要編號不可模糊，哪一項「絕對不可以」取概數？',
    s2ScenarioTag: '合金車採購帶鈔',
    s2UnitLabel: '元',
    s2HintSubject: '買合金車帶的鈔票',
    s2Prompt: (nStr, placeLabel, billName) =>
      `買合金車組要 ${nStr} 元，只帶${billName}，無條件進入到${placeLabel}最少帶幾元？`,
    s2AltTag: '車展接駁座位',
    s2AltUnit: '人',
    s2AltPrompt: (nStr, placeLabel) =>
      `合金車展有 ${nStr} 位車迷搭接駁車，無條件進入到${placeLabel}至少要幾席？`,
    s3ScenarioTag: '合金車成組採購',
    s3UnitLabel: '元',
    s3HintSubject: '買整組合金車的預算',
    s3Prompt: (nStr, placeStr, placeLabel) =>
      `帶 ${nStr} 元買合金車，滿 ${placeStr} 元買 1 組，無條件捨去到${placeLabel}最多花幾元？`,
    s3AltTag: '車城滿千換貼紙',
    s3AltUnit: '元',
    s3AltPrompt: (nStr, placeLabel) =>
      `在合金車城花 ${nStr} 元，滿 1,000 元送貼紙，無條件捨去到${placeLabel}算幾元？`,
    s4HintSubject: '合金車城展出數量',
    s4Prompt: (nStr, placeLabel) =>
      `合金車城年度展出 ${nStr} 台車，用四捨五入法取概數到「${placeLabel}」約幾台？`,
    s5AddUnit: '元',
    s5AddPrompt: (aStr, bStr, methodLabel, placeLabel) =>
      `甲車組 ${aStr} 元、乙車組 ${bStr} 元，先用${methodLabel}取到${placeLabel}再計算，共約幾元？`,
    s5SubUnit: '元',
    s5SubPrompt: (aStr, bStr, methodLabel, placeLabel) =>
      `預算 ${aStr} 元、買車花 ${bStr} 元，先用${methodLabel}取到${placeLabel}再計算，約剩幾元？`,
  },
  {
    id: 'space_fuel',
    worldLabel: '火星太空站燃料估算',
    s1ApproxPrompt: '火星太空站要廣播任務摘要，哪一項資訊「最適合」用概數（≈）表示？',
    s1ExactPrompt: '火星太空站安全指令不得差一位，哪一項「絕對不可以」取概數？',
    s2ScenarioTag: '火箭燃料安全儲備',
    s2UnitLabel: '桶',
    s2HintSubject: '火箭安全燃料儲備',
    s2Prompt: (nStr, placeLabel) =>
      `火星火箭需 ${nStr} 桶燃料，用無條件進入法取到${placeLabel}，最少儲備幾桶？`,
    s2AltTag: '登陸艇乘員席次',
    s2AltUnit: '人',
    s2AltPrompt: (nStr, placeLabel) =>
      `太空站有 ${nStr} 位探險員搭艙，用無條件進入法取到${placeLabel}至少備幾席？`,
    s3ScenarioTag: '燃料晶整艙裝箱',
    s3UnitLabel: '顆',
    s3HintSubject: '裝滿整艙的燃料晶',
    s3Prompt: (nStr, placeStr, placeLabel) =>
      `站內有 ${nStr} 顆燃料晶，每 ${placeStr} 顆裝 1 艙，無條件捨去到${placeLabel}最多裝幾顆？`,
    s3AltTag: '太空補給滿千贈品',
    s3AltUnit: '元',
    s3AltPrompt: (nStr, placeLabel) =>
      `太空商店買了 ${nStr} 元，滿 1,000 元換徽章，無條件捨去到${placeLabel}算幾元？`,
    s4HintSubject: '火星太空站燃料',
    s4Prompt: (nStr, placeLabel) =>
      `火星太空站備妥 ${nStr} 桶燃料，用四捨五入法取概數到「${placeLabel}」約幾桶？`,
    s5AddUnit: '桶',
    s5AddPrompt: (aStr, bStr, methodLabel, placeLabel) =>
      `主艙 ${aStr} 桶、副艙 ${bStr} 桶，先用${methodLabel}取到${placeLabel}再計算，共約幾桶？`,
    s5SubUnit: '桶',
    s5SubPrompt: (aStr, bStr, methodLabel, placeLabel) =>
      `站存 ${aStr} 桶、點火用 ${bStr} 桶，先用${methodLabel}取到${placeLabel}再計算，約剩幾桶？`,
  },
  {
    id: 'rail_crowds',
    worldLabel: '環島鐵道運量統計',
    s1ApproxPrompt: '環島鐵道發布假日新聞快報，哪一項資訊「最適合」用概數（≈）表示？',
    s1ExactPrompt: '環島鐵道票務系統規定編號必精確，哪一項「絕對不可以」取概數？',
    s2ScenarioTag: '鐵道採購備鈔',
    s2UnitLabel: '元',
    s2HintSubject: '鐵道採購的鈔票',
    s2Prompt: (nStr, placeLabel, billName) =>
      `車站買設備需 ${nStr} 元，只帶${billName}，無條件進入到${placeLabel}最少帶幾元？`,
    s2AltTag: '環島列車座位預留',
    s2AltUnit: '人',
    s2AltPrompt: (nStr, placeLabel) =>
      `假日列車有 ${nStr} 位旅客搭車，用無條件進入法取到${placeLabel}至少備幾席？`,
    s3ScenarioTag: '紀念車票整箱裝封',
    s3UnitLabel: '張',
    s3HintSubject: '裝滿整箱的紀念票',
    s3Prompt: (nStr, placeStr, placeLabel) =>
      `印好 ${nStr} 張紀念票，每 ${placeStr} 張裝 1 箱，無條件捨去到${placeLabel}最多裝幾張？`,
    s3AltTag: '鐵道賣場滿千贈券',
    s3AltUnit: '元',
    s3AltPrompt: (nStr, placeLabel) =>
      `鐵道館消費 ${nStr} 元，滿 1,000 元送折價券，無條件捨去到${placeLabel}算幾元？`,
    s4HintSubject: '環島車站運量',
    s4Prompt: (nStr, placeLabel) =>
      `環島車站單日運量 ${nStr} 人次，用四捨五入法取概數到「${placeLabel}」約幾人？`,
    s5AddUnit: '人',
    s5AddPrompt: (aStr, bStr, methodLabel, placeLabel) =>
      `北站 ${aStr} 人、南站 ${bStr} 人，先用${methodLabel}取到${placeLabel}再計算，共約幾人？`,
    s5SubUnit: '人',
    s5SubPrompt: (aStr, bStr, methodLabel, placeLabel) =>
      `進站 ${aStr} 人、出站 ${bStr} 人，先用${methodLabel}取到${placeLabel}再計算，約差幾人？`,
  },
] as const;

const MIN_U3_INT = 100;
const MAX_U3_INT = 950000;

function getLowerPlace(place: RoundingPlace): RoundingPlace | null {
  if (place === 10000) return 1000;
  if (place === 1000) return 100;
  if (place === 100) return 10;
  return null;
}

function getHigherPlace(place: RoundingPlace): RoundingPlace | null {
  if (place === 10) return 100;
  if (place === 100) return 1000;
  if (place === 1000) return 10000;
  return null;
}

function applyRoundingMethod(n: number, place: RoundingPlace, method: RoundingMethod): number {
  if (method === 'ceil') return ceilPlace(n, place);
  if (method === 'floor') return floorPlace(n, place);
  return roundHalfUpPlace(n, place);
}

/** 通用 U3 答案檢核純函式 */
export function evaluateU3Choice<TValue>(
  options: readonly U3ChoiceOption<TValue>[],
  selectedKey: string
): U3CheckResult {
  const picked = options.find((opt) => opt.key === selectedKey);
  if (!picked) {
    return {
      passed: false,
      misconceptionTag: 'wrong_target_place',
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
// S1 精確數 vs. 概數雷達（3-1）
// ============================================================================

interface RadarExample {
  id: string;
  text: string;
  tag: string;
  reason: string;
}

const EXACT_ID_EXAMPLES: readonly RadarExample[] = [
  { id: 'ex-student', text: '小狐的國小學號 1140825', tag: '識別學號', reason: '學號是專屬身分編號，少一位或改數字就變成別的同學了！' },
  { id: 'ex-phone', text: '市集客服電話 02-2381-4926', tag: '聯絡電話', reason: '電話號碼只要改一個數字就會打錯給別人，必須保持精確數！' },
  { id: 'ex-plate', text: '補給貨車車牌號碼 8529', tag: '車輛牌照', reason: '車牌號碼是辨識車輛的編號，不能用「大約 8,500」來代替喔！' },
  { id: 'ex-door', text: '星狐烘焙坊門牌號碼 347 號', tag: '地址門牌', reason: '門牌號碼是用來精準定位建築物的，取概數會讓快遞送錯家！' },
  { id: 'ex-zip', text: '寄送包裹的郵遞區號 10694', tag: '郵遞區號', reason: '郵遞區號代表特定區域編號，每個數字都必須完全精確。' },
  { id: 'ex-locker', text: '倉庫置物櫃密碼 4826', tag: '安全密碼', reason: '密碼差一個數字就打不開鎖，絕不能取概數！' },
  { id: 'ex-invoice', text: '統一發票對獎號碼 73915482', tag: '對獎編號', reason: '發票號碼必須每個數字一字不差才算中獎，一定要用精確數！' },
  { id: 'ex-seat', text: '高鐵車票座位 6 車 12 號', tag: '座位編號', reason: '車廂和座位號是用來對號入座的編號，不能取概數說「大約 10 號」。' },
  { id: 'ex-card', text: '圖書館借書證編號 90418', tag: '證件編號', reason: '借書證編號對應唯一一位讀者，不能四捨五入成 90,000！' },
  { id: 'ex-flight', text: '國際班機編號 BR872', tag: '航班代號', reason: '班機編號是航線代碼，差一位就完全是不同航班了！' },
  { id: 'ex-bank', text: '市集匯款帳號末五碼 61904', tag: '帳戶代碼', reason: '銀行帳號用來核對收款人，必須一碼不差保持精確數！' },
  { id: 'ex-bus', text: '公車路線號碼 307 路', tag: '路線編號', reason: '公車路線號碼是路線名稱代碼，不能改成「大約 300 路」！' },
];

const APPROX_STAT_EXAMPLES: readonly RadarExample[] = [
  { id: 'ap-concert', text: '跨年演唱會現場觀眾 42,000 人', tag: '人潮統計', reason: '大型活動觀眾人數會隨時進出變動，很適合用概數快速報給大家！' },
  { id: 'ap-mountain', text: '玉山主峰海拔高度 3,950 公尺', tag: '測量高度', reason: '山脈高度屬於測量數值，日常介紹時很適合用概數來溝通！' },
  { id: 'ap-library', text: '市立總圖書館藏書量 680,000 冊', tag: '館藏統計', reason: '圖書館每天都在進新書或報廢舊書，很適合用概數表示規模！' },
  { id: 'ap-city', text: '星狐鎮今年總人口數 125,000 人', tag: '人口統計', reason: '城市人口數每天都會自然增減，通常都用概數來呈現！' },
  { id: 'ap-stadium', text: '棒球場職棒總冠軍賽進場 18,000 人', tag: '觀眾人數', reason: '新聞播報球場進場觀眾規模時，用概數一目了然最方便！' },
  { id: 'ap-market', text: '精靈市集單日人流量 9,500 人次', tag: '流量統計', reason: '人流量是不斷流動的大數量，非常適合使用概數來估計！' },
  { id: 'ap-trees', text: '國家森林公園總樹木量 450,000 棵', tag: '生態估計', reason: '整座森林的樹木很難精準數到每一棵，最適合用概數表示！' },
  { id: 'ap-marathon', text: '城市馬拉松報名人數 25,000 人', tag: '活動規模', reason: '描述大型路跑的參與規模，使用概數最容易讓人有畫面！' },
  { id: 'ap-revenue', text: '市集義賣募得善款 360,000 元', tag: '金額概估', reason: '在新聞標題快速播報募款規模時，適合先以概數呈現大概金額！' },
  { id: 'ap-coast', text: '臺灣本島海岸線長度 1,200 公里', tag: '地理測量', reason: '海岸線長度會依測量尺規而有細微差異，適合以概數表示！' },
  { id: 'ap-birds', text: '濕地冬季候鳥棲息數量 14,000 隻', tag: '生態調查', reason: '飛來飛去的候鳥屬於估算統計量，最適合用概數紀錄！' },
  { id: 'ap-fruit', text: '果園本季收成能量果 85,000 顆', tag: '產量統計', reason: '農產收成總量屬於龐大統計量，很適合用概數向市集回報！' },
];

function buildStage1Question(
  rng: RngFn,
  slotIndex: number,
  skin: U3StorySkinSpec
): U3Stage1Question {
  // 5 題交替測驗「找出適合概數」與「找出必須精確數」（3 題找概數、2 題找精確數）
  const targetCategory: 'approx' | 'exact' = slotIndex < 3 ? 'approx' : 'exact';

  if (targetCategory === 'approx') {
    const correctItem = pickOne(APPROX_STAT_EXAMPLES, rng);
    const shuffledExact = shuffleWithRng(EXACT_ID_EXAMPLES, rng);
    const correctOpt: U3ChoiceOption<string> = {
      id: `u3-s1-ok-${correctItem.id}`,
      key: correctItem.id,
      label: correctItem.text,
      sublabel: correctItem.tag,
      value: correctItem.id,
      isCorrect: true,
      misconceptionTag: 'correct',
      feedbackHint: `${skin.worldLabel}雷達鎖定正確！${correctItem.reason}`,
      visualConsequence: 'none',
    };
    const distractors: U3ChoiceOption<string>[] = shuffledExact.slice(0, 5).map((ex) => ({
      id: `u3-s1-d-${ex.id}`,
      key: ex.id,
      label: ex.text,
      sublabel: ex.tag,
      value: ex.id,
      isCorrect: false,
      misconceptionTag: 'exact_vs_approx_confused',
      feedbackHint: `${skin.worldLabel}提醒你：這個編號不能取概數喔！${ex.reason}`,
      visualConsequence: 'radar_mismatch',
    }));

    const options = buildUniqueChoiceOptions(
      correctOpt,
      distractors.slice(0, 3),
      distractors.slice(3),
      rng,
      (o) => o.key,
      4
    );

    return {
      id: `u3-s1-approx-${correctItem.id}`,
      signature: `u3-s1:approx:${correctItem.id}`,
      skinId: skin.id,
      targetCategory,
      radarBadge: '尋找「適合取概數」的數量',
      prompt: skin.s1ApproxPrompt,
      options,
    };
  }

  const correctItem = pickOne(EXACT_ID_EXAMPLES, rng);
  const shuffledApprox = shuffleWithRng(APPROX_STAT_EXAMPLES, rng);
  const correctOpt: U3ChoiceOption<string> = {
    id: `u3-s1-ok-${correctItem.id}`,
    key: correctItem.id,
    label: correctItem.text,
    sublabel: correctItem.tag,
    value: correctItem.id,
    isCorrect: true,
    misconceptionTag: 'correct',
    feedbackHint: `${skin.worldLabel}辨識精準！${correctItem.reason}`,
    visualConsequence: 'none',
  };
  const distractors: U3ChoiceOption<string>[] = shuffledApprox.slice(0, 5).map((ap) => ({
    id: `u3-s1-d-${ap.id}`,
    key: ap.id,
    label: ap.text,
    sublabel: ap.tag,
    value: ap.id,
    isCorrect: false,
    misconceptionTag: 'exact_vs_approx_confused',
    feedbackHint: `${skin.worldLabel}提示：這項適合用概數喔！${ap.reason} 找「改一位就出錯的編號」。`,
    visualConsequence: 'radar_mismatch',
  }));

  const options = buildUniqueChoiceOptions(
    correctOpt,
    distractors.slice(0, 3),
    distractors.slice(3),
    rng,
    (o) => o.key,
    4
  );

  return {
    id: `u3-s1-exact-${correctItem.id}`,
    signature: `u3-s1:exact:${correctItem.id}`,
    skinId: skin.id,
    targetCategory,
    radarBadge: '尋找「必須保持精確數」的編號',
    prompt: skin.s1ExactPrompt,
    options,
  };
}

export function generateU3Stage1Round(options: U3RoundOptions = {}): U3Stage1Question[] {
  const rng = options.rng ?? Math.random;
  const slotOrder = shuffleWithRng([0, 1, 2, 3, 4], rng);
  const skinSchedule = buildStorySkinSchedule(U3_STORY_SKINS, 5, rng);
  return generateFreshProcedural<U3Stage1Question>({
    deckKey: 'g4s2_math_u3_s1',
    count: 5,
    generator: (r, idx) => buildStage1Question(r, slotOrder[idx], skinSchedule[idx]),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures: options.prevSignatures,
    storage: options.storage,
    semesterId: 'g4s2',
  });
}

// ============================================================================
// S2 星狐採購帶錢包：無條件進入法（每輪必含 >= 1 題尾數全 0 不進位陷阱題）
// ============================================================================

interface S2ZeroTailCase {
  n: number;
  place: RoundingPlace;
}

const S2_ZERO_TAIL_POOL: readonly S2ZeroTailCase[] = [
  { n: 3000, place: 1000 },
  { n: 5000, place: 1000 },
  { n: 8000, place: 1000 },
  { n: 12000, place: 1000 },
  { n: 24000, place: 1000 },
  { n: 4500, place: 100 },
  { n: 1800, place: 100 },
  { n: 6200, place: 100 },
  { n: 20000, place: 10000 },
  { n: 40000, place: 10000 },
  { n: 70000, place: 10000 },
  { n: 9000, place: 1000 },
];

function buildStage2Question(
  rng: RngFn,
  slotIndex: number,
  skin: U3StorySkinSpec
): U3Stage2Question {
  const isZeroTailTrap = slotIndex === 0;
  let n: number;
  let place: RoundingPlace;
  let unitLabel = skin.s2UnitLabel;
  let scenarioTag = skin.s2ScenarioTag;
  let prompt: string;

  if (isZeroTailTrap) {
    const picked = pickOne(S2_ZERO_TAIL_POOL, rng);
    n = picked.n;
    place = picked.place;
    const placeLabel = PLACE_LABELS[place];
    const billName =
      place === 10000 ? '萬元券' : place === 1000 ? '千元鈔' : place === 100 ? '百元鈔' : '十元幣';
    prompt = skin.s2Prompt(formatIntWithCommas(n), placeLabel, billName);
  } else if (slotIndex === 4) {
    // 席次／載客無條件進入情境
    place = pickOne([10, 100, 1000] as const, rng);
    const minBase = place === 10 ? 12 : place === 100 ? 12 : 3;
    const maxBase = place === 10 ? 95 : place === 100 ? 88 : 65;
    const base = randInt(minBase, maxBase, rng);
    const rem = randInt(1, place - 1, rng);
    n = base * place + rem;
    unitLabel = skin.s2AltUnit;
    scenarioTag = skin.s2AltTag;
    const placeLabel = PLACE_LABELS[place];
    prompt = skin.s2AltPrompt(formatIntWithCommas(n), placeLabel);
  } else {
    place = pickOne([100, 1000, 10000] as const, rng);
    if (place === 100) {
      const base = randInt(12, 850, rng);
      const rem = slotIndex === 1 ? randInt(1, 9, rng) : randInt(10, 99, rng);
      n = base * 100 + rem;
    } else if (place === 1000) {
      const base = randInt(2, 180, rng);
      const rem = slotIndex === 1 ? randInt(1, 95, rng) : randInt(100, 999, rng);
      n = base * 1000 + rem;
    } else {
      const base = randInt(2, 85, rng);
      const rem = randInt(15, 9985, rng);
      n = base * 10000 + rem;
    }
    n = Math.min(MAX_U3_INT - place, Math.max(MIN_U3_INT, n));
    const placeLabel = PLACE_LABELS[place];
    const billName = place === 10000 ? '萬元券' : place === 1000 ? '千元鈔' : '百元鈔';
    prompt = skin.s2Prompt(formatIntWithCommas(n), placeLabel, billName);
  }

  const placeLabel = PLACE_LABELS[place];
  const answer = ceilPlace(n, place);
  const lowerPlace = getLowerPlace(place);
  const higherPlace = getHigherPlace(place);

  const correctOpt: U3ChoiceOption<number> = {
    id: `u3-s2-ok-${n}-${place}`,
    key: String(answer),
    label: `≈ ${formatIntWithCommas(answer)} ${unitLabel}`,
    value: answer,
    isCorrect: true,
    misconceptionTag: 'correct',
    feedbackHint: isZeroTailTrap
      ? `${skin.worldLabel}過關！${formatIntWithCommas(n)} 在${placeLabel}後面全是 0，剛好湊滿不用硬進位，就是 ${formatIntWithCommas(answer)} ${unitLabel}！`
      : `${skin.worldLabel}準備妥當！${formatIntWithCommas(n)} 無條件進入到${placeLabel} ≈ ${formatIntWithCommas(answer)} ${unitLabel}！`,
    visualConsequence: 'none',
  };

  const primaryDistractors: U3ChoiceOption<number>[] = [];

  if (isZeroTailTrap) {
    // 核心陷阱誘答：尾數全 0 卻硬進位 +place
    const forcedUp = n + place;
    primaryDistractors.push({
      id: `u3-s2-d-zero-${forcedUp}`,
      key: String(forcedUp),
      label: `≈ ${formatIntWithCommas(forcedUp)} ${unitLabel}`,
      value: forcedUp,
      isCorrect: false,
      misconceptionTag: 'ceil_zero_tail_forced_up',
      feedbackHint: `${skin.s2HintSubject}在${placeLabel}後面都是 0，已經剛剛好湊滿，不用再多進 1 喔！`,
      visualConsequence: 'extra_bill_return',
    });
  } else {
    // 忘記進位（寫成無條件捨去）
    const floored = floorPlace(n, place);
    primaryDistractors.push({
      id: `u3-s2-d-floor-${floored}`,
      key: String(floored),
      label: `≈ ${formatIntWithCommas(floored)} ${unitLabel}`,
      value: floored,
      isCorrect: false,
      misconceptionTag: 'ceil_underpaid',
      feedbackHint: `準備 ${skin.s2HintSubject} 要夠用喔！只算 ${formatIntWithCommas(floored)} ${unitLabel}會不夠，無條件進入法有零頭就要進 1。`,
      visualConsequence: 'wallet_short_wiggle',
    });
  }

  if (lowerPlace !== null) {
    const wrongLower = ceilPlace(n, lowerPlace);
    primaryDistractors.push({
      id: `u3-s2-d-low-${wrongLower}`,
      key: String(wrongLower),
      label: `≈ ${formatIntWithCommas(wrongLower)} ${unitLabel}`,
      value: wrongLower,
      isCorrect: false,
      misconceptionTag: 'wrong_target_place',
      feedbackHint: `算${skin.s2HintSubject}取到「${placeLabel}」時，要看「${RIGHT_NEIGHBOR_PLACE_LABELS[place]}」與後面尾數，別只取到${PLACE_LABELS[lowerPlace]}喔！`,
      visualConsequence: 'place_board_underline',
    });
  }

  if (higherPlace !== null) {
    const wrongHigher = ceilPlace(n, higherPlace);
    primaryDistractors.push({
      id: `u3-s2-d-high-${wrongHigher}`,
      key: String(wrongHigher),
      label: `≈ ${formatIntWithCommas(wrongHigher)} ${unitLabel}`,
      value: wrongHigher,
      isCorrect: false,
      misconceptionTag: 'wrong_target_place',
      feedbackHint: `${skin.worldLabel}這題只要取到「${placeLabel}」，不小心進到「${PLACE_LABELS[higherPlace]}」囉！`,
      visualConsequence: 'place_board_underline',
    });
  }

  const fallbackVals = [
    answer + place,
    Math.max(place, answer - place),
    answer + place * 2,
    Math.max(place, answer - place * 2),
    lowerPlace ? answer + lowerPlace : answer + 10,
    lowerPlace ? Math.max(10, answer - lowerPlace) : answer + 20,
  ];
  const fallbackDistractors: U3ChoiceOption<number>[] = fallbackVals.map((val, idx) => ({
    id: `u3-s2-fb-${idx}-${val}`,
    key: String(val),
    label: `≈ ${formatIntWithCommas(val)} ${unitLabel}`,
    value: val,
    isCorrect: false,
    misconceptionTag: 'wrong_target_place',
    feedbackHint: `對準${skin.s2HintSubject}的「${placeLabel}」，看看後面有沒有非 0 尾數再決定要不要進 1 喔！`,
    visualConsequence: 'place_board_underline',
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
    id: `u3-s2-${n}-${place}`,
    signature: `u3-s2:${n}:${place}`,
    skinId: skin.id,
    scenarioTag,
    prompt,
    originalNumber: n,
    place,
    placeLabel,
    unitLabel,
    answer,
    isZeroTailTrap,
    options,
  };
}

export function generateU3Stage2Round(options: U3RoundOptions = {}): U3Stage2Question[] {
  const rng = options.rng ?? Math.random;
  const slotOrder = shuffleWithRng([0, 1, 2, 3, 4], rng);
  const skinSchedule = buildStorySkinSchedule(U3_STORY_SKINS, 5, rng);
  return generateFreshProcedural<U3Stage2Question>({
    deckKey: 'g4s2_math_u3_s2',
    count: 5,
    generator: (r, idx) => buildStage2Question(r, slotOrder[idx], skinSchedule[idx]),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures: options.prevSignatures,
    storage: options.storage,
    semesterId: 'g4s2',
  });
}

// ============================================================================
// S3 能量果裝箱站：無條件捨去法（每輪必含 >= 1 題 ...999 仍須捨去邊界題）
// ============================================================================

function buildStage3Question(
  rng: RngFn,
  slotIndex: number,
  skin: U3StorySkinSpec
): U3Stage3Question {
  const isNineTailBoundary = slotIndex === 0;
  let n: number;
  let place: RoundingPlace;
  let scenarioTag = skin.s3ScenarioTag;
  let unitLabel = skin.s3UnitLabel;
  let prompt: string;

  if (isNineTailBoundary) {
    // 強制 ...999 取到千位的經典邊界（如 4,999、12,999、68,999）
    place = 1000;
    const thousands = randInt(2, 88, rng);
    n = thousands * 1000 + 999;
    prompt = skin.s3Prompt(formatIntWithCommas(n), '1,000', '千位');
  } else if (slotIndex === 4) {
    // 滿千換贈品情境
    place = 1000;
    const thousands = randInt(3, 45, rng);
    const rem = randInt(500, 989, rng);
    n = thousands * 1000 + rem;
    scenarioTag = skin.s3AltTag;
    unitLabel = skin.s3AltUnit;
    prompt = skin.s3AltPrompt(formatIntWithCommas(n), '千位');
  } else {
    place = pickOne([100, 1000, 10000] as const, rng);
    if (place === 100) {
      const base = randInt(12, 750, rng);
      const rem = slotIndex === 1 ? randInt(80, 99, rng) : randInt(12, 95, rng);
      n = base * 100 + rem;
    } else if (place === 1000) {
      const base = randInt(2, 240, rng);
      const rem = randInt(120, 995, rng);
      n = base * 1000 + rem;
    } else {
      const base = randInt(2, 85, rng);
      const rem = randInt(5000, 9990, rng);
      n = base * 10000 + rem;
    }
    n = Math.min(MAX_U3_INT, Math.max(MIN_U3_INT, n));
    const placeLabel = PLACE_LABELS[place];
    prompt = skin.s3Prompt(formatIntWithCommas(n), formatIntWithCommas(place), placeLabel);
  }

  const placeLabel = PLACE_LABELS[place];
  const answer = floorPlace(n, place);
  const lowerPlace = getLowerPlace(place);
  const higherPlace = getHigherPlace(place);

  const correctOpt: U3ChoiceOption<number> = {
    id: `u3-s3-ok-${n}-${place}`,
    key: String(answer),
    label: `≈ ${formatIntWithCommas(answer)} ${unitLabel}`,
    value: answer,
    isCorrect: true,
    misconceptionTag: 'correct',
    feedbackHint: isNineTailBoundary
      ? `${skin.worldLabel}破解 999 陷阱！差 1 沒湊滿整份，無條件捨去後就是 ${formatIntWithCommas(answer)} ${unitLabel}！`
      : `${skin.worldLabel}完成！把${placeLabel}右邊沒湊滿的零頭全部捨去，可計入 ${formatIntWithCommas(answer)} ${unitLabel}！`,
    visualConsequence: 'none',
  };

  const primaryDistractors: U3ChoiceOption<number>[] = [];

  // 核心誘答：受四捨五入或 999 吸引而誤進位
  const roundedUp = ceilPlace(n, place);
  primaryDistractors.push({
    id: `u3-s3-d-ceil-${roundedUp}`,
    key: String(roundedUp),
    label: `≈ ${formatIntWithCommas(roundedUp)} ${unitLabel}`,
    value: roundedUp,
    isCorrect: false,
    misconceptionTag: 'floor_999_rounded_up',
    feedbackHint: isNineTailBoundary
      ? `${skin.s3HintSubject}就算尾數是 999 只差 1，沒湊滿整份還是不能進位喔！無條件捨去法要歸 0。`
      : `算${skin.s3HintSubject}要用無條件捨去法喔！沒湊滿一整份（${formatIntWithCommas(place)}）的零頭一律捨去。`,
    visualConsequence: 'crate_incomplete_wiggle',
  });

  if (lowerPlace !== null) {
    const wrongLower = floorPlace(n, lowerPlace);
    primaryDistractors.push({
      id: `u3-s3-d-low-${wrongLower}`,
      key: String(wrongLower),
      label: `≈ ${formatIntWithCommas(wrongLower)} ${unitLabel}`,
      value: wrongLower,
      isCorrect: false,
      misconceptionTag: 'wrong_target_place',
      feedbackHint: `${skin.s3HintSubject}取到「${placeLabel}」要把「${RIGHT_NEIGHBOR_PLACE_LABELS[place]}」與更右邊都變 0，別只捨去到${PLACE_LABELS[lowerPlace]}喔！`,
      visualConsequence: 'place_board_underline',
    });
  }

  if (higherPlace !== null) {
    const wrongHigher = floorPlace(n, higherPlace);
    primaryDistractors.push({
      id: `u3-s3-d-high-${wrongHigher}`,
      key: String(wrongHigher),
      label: `≈ ${formatIntWithCommas(wrongHigher)} ${unitLabel}`,
      value: wrongHigher,
      isCorrect: false,
      misconceptionTag: 'wrong_target_place',
      feedbackHint: `${skin.worldLabel}這題只要取到「${placeLabel}」，不小心捨去到「${PLACE_LABELS[higherPlace]}」囉！`,
      visualConsequence: 'place_board_underline',
    });
  }

  const fallbackVals = [
    Math.max(place, answer - place),
    answer + place * 2,
    lowerPlace ? answer + lowerPlace : answer + 10,
    Math.max(0, answer - place * 2),
    answer + place,
  ];
  const fallbackDistractors: U3ChoiceOption<number>[] = fallbackVals.map((val, idx) => ({
    id: `u3-s3-fb-${idx}-${val}`,
    key: String(val),
    label: `≈ ${formatIntWithCommas(val)} ${unitLabel}`,
    value: val,
    isCorrect: false,
    misconceptionTag: 'wrong_target_place',
    feedbackHint: `鎖定${skin.s3HintSubject}的「${placeLabel}」，把右邊所有零頭直接變成 0 就對囉！`,
    visualConsequence: 'place_board_underline',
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
    id: `u3-s3-${n}-${place}`,
    signature: `u3-s3:${n}:${place}`,
    skinId: skin.id,
    scenarioTag,
    prompt,
    originalNumber: n,
    place,
    placeLabel,
    unitLabel,
    answer,
    isNineTailBoundary,
    options,
  };
}

export function generateU3Stage3Round(options: U3RoundOptions = {}): U3Stage3Question[] {
  const rng = options.rng ?? Math.random;
  const slotOrder = shuffleWithRng([0, 1, 2, 3, 4], rng);
  const skinSchedule = buildStorySkinSchedule(U3_STORY_SKINS, 5, rng);
  return generateFreshProcedural<U3Stage3Question>({
    deckKey: 'g4s2_math_u3_s3',
    count: 5,
    generator: (r, idx) => buildStage3Question(r, slotOrder[idx], skinSchedule[idx]),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures: options.prevSignatures,
    storage: options.storage,
    semesterId: 'g4s2',
  });
}

// ============================================================================
// S4 四捨五入魔法秤（取百／千／萬位，必含連續進位題及臨界 4 與 5 對照題）
// ============================================================================

interface ChainCarrySeed {
  n: number;
  place: RoundingPlace;
}

const S4_CHAIN_CARRY_POOL: readonly ChainCarrySeed[] = [
  { n: 19960, place: 100 }, // 19960 -> 20000
  { n: 29975, place: 100 }, // 29975 -> 30000
  { n: 39984, place: 100 }, // 39984 -> 40000
  { n: 49952, place: 100 }, // 49952 -> 50000
  { n: 59968, place: 100 }, // 59968 -> 60000
  { n: 69991, place: 100 }, // 69991 -> 70000
  { n: 79955, place: 100 }, // 79955 -> 80000
  { n: 89962, place: 100 }, // 89962 -> 90000
  { n: 9974, place: 100 }, // 9974 -> 10000
  { n: 199720, place: 1000 }, // 199720 -> 200000
  { n: 299540, place: 1000 }, // 299540 -> 300000
  { n: 499810, place: 1000 }, // 499810 -> 500000
  { n: 99650, place: 1000 }, // 99650 -> 100000
  { n: 399580, place: 1000 }, // 399580 -> 400000
  { n: 99520, place: 1000 }, // 99520 -> 100000
];

function buildStage4Question(
  rng: RngFn,
  slotIndex: number,
  skin: U3StorySkinSpec
): U3Stage4Question {
  let n: number;
  let place: RoundingPlace;
  let kind: U3Stage4Question['kind'];

  if (slotIndex === 0) {
    // 連續進位骨牌題（如 19960 取百位 -> 20000）
    const seed = pickOne(S4_CHAIN_CARRY_POOL, rng);
    n = seed.n;
    place = seed.place;
    kind = 'chain_carry';
  } else if (slotIndex === 1) {
    // 臨界 4（捨去，刻意搭高尾數如 498 檢驗是否只看右鄰位）
    place = pickOne([100, 1000, 10000] as const, rng);
    kind = 'boundary_4';
    const lower = place === 10000 ? 1000 : place === 1000 ? 100 : 10;
    const prefix =
      place === 100
        ? randInt(15, 650, rng)
        : place === 1000
          ? randInt(12, 320, rng)
          : randInt(4, 85, rng);
    const tail = lower > 10 ? randInt(Math.floor(lower / 2), lower - 1, rng) : randInt(5, 9, rng);
    n = prefix * place + 4 * lower + tail;
  } else if (slotIndex === 2) {
    // 臨界 5（進位，刻意搭低尾數如 501 檢驗只要右鄰是 5 就進位）
    place = pickOne([100, 1000, 10000] as const, rng);
    kind = 'boundary_5';
    const lower = place === 10000 ? 1000 : place === 1000 ? 100 : 10;
    const prefix =
      place === 100
        ? randInt(15, 650, rng)
        : place === 1000
          ? randInt(12, 320, rng)
          : randInt(4, 85, rng);
    const tail = randInt(0, Math.max(1, Math.min(9, lower - 1)), rng);
    n = prefix * place + 5 * lower + tail;
  } else {
    // 一般四捨五入（含易發生位數碰撞的數字如千位後是 0 的型態）
    place = pickOne([100, 1000, 10000] as const, rng);
    kind = 'standard';
    if (place === 100) {
      n = randInt(1200, 89500, rng);
    } else if (place === 1000) {
      n = randInt(12000, 480000, rng);
    } else {
      n = randInt(105000, 895000, rng);
    }
  }

  n = Math.min(MAX_U3_INT - place, Math.max(MIN_U3_INT, n));
  const placeLabel = PLACE_LABELS[place];
  const rightNeighborPlace = RIGHT_NEIGHBOR_PLACE_LABELS[place];
  const lowerUnit = place === 10000 ? 1000 : place === 1000 ? 100 : place === 100 ? 10 : 1;
  const rightNeighborDigit = Math.floor((n % place) / lowerUnit);
  const answer = roundHalfUpPlace(n, place);
  const lowerPlace = getLowerPlace(place);
  const higherPlace = getHigherPlace(place);

  const prompt = skin.s4Prompt(formatIntWithCommas(n), placeLabel);

  const correctOpt: U3ChoiceOption<number> = {
    id: `u3-s4-ok-${n}-${place}`,
    key: String(answer),
    label: `≈ ${formatIntWithCommas(answer)}`,
    value: answer,
    isCorrect: true,
    misconceptionTag: 'correct',
    feedbackHint:
      kind === 'chain_carry'
        ? `${skin.worldLabel}連續進位成功！${formatIntWithCommas(n)} 取到${placeLabel}，9 滿 10 連續往前推，變成 ${formatIntWithCommas(answer)}！`
        : `${skin.worldLabel}估算命中！看右鄰${rightNeighborPlace}數字「${rightNeighborDigit}」，${rightNeighborDigit >= 5 ? '5 以上進 1' : '4 以下捨去'}，結果 ≈ ${formatIntWithCommas(answer)}！`,
    visualConsequence: 'none',
  };

  const primaryDistractors: U3ChoiceOption<number>[] = [];

  if (kind === 'chain_carry') {
    // 核心誘答：連續進位忘記往前推（例如 19960 取百位誤答 19000 或 19100）
    const higherStep = place * 10;
    const droppedZero = Math.floor(n / higherStep) * higherStep;
    const droppedOne = droppedZero + place;
    primaryDistractors.push({
      id: `u3-s4-d-chain0-${droppedZero}`,
      key: String(droppedZero),
      label: `≈ ${formatIntWithCommas(droppedZero)}`,
      value: droppedZero,
      isCorrect: false,
      misconceptionTag: 'chain_carry_dropped',
      feedbackHint: `估算${skin.s4HintSubject}時，${placeLabel}的 9 進位變 10 要繼續向${PLACE_LABELS[(place * 10) as RoundingPlace] ?? '前一位'}進 1，像骨牌一樣推過去喔！`,
      visualConsequence: 'domino_carry_flip',
    });
    primaryDistractors.push({
      id: `u3-s4-d-chain1-${droppedOne}`,
      key: String(droppedOne),
      label: `≈ ${formatIntWithCommas(droppedOne)}`,
      value: droppedOne,
      isCorrect: false,
      misconceptionTag: 'chain_carry_dropped',
      feedbackHint: `估算${skin.s4HintSubject}時，9 加 1 滿 10 該位寫 0 並向前進 1，不能把 1 留在${placeLabel}喔！`,
      visualConsequence: 'domino_carry_flip',
    });
  }

  // 反方向四捨五入（臨界 4 捨 5 入顛倒）
  const oppositeDir =
    rightNeighborDigit >= 5 ? floorPlace(n, place) : floorPlace(n, place) + place;
  primaryDistractors.push({
    id: `u3-s4-d-opp-${oppositeDir}`,
    key: String(oppositeDir),
    label: `≈ ${formatIntWithCommas(oppositeDir)}`,
    value: oppositeDir,
    isCorrect: false,
    misconceptionTag: 'boundary_4_5_reversed',
    feedbackHint:
      rightNeighborDigit === 4
        ? `算${skin.s4HintSubject}看右鄰「${rightNeighborPlace}」是 4，只要 0 到 4 就捨去，不用管更右邊的數字喔！`
        : rightNeighborDigit === 5
          ? `算${skin.s4HintSubject}看右鄰「${rightNeighborPlace}」是 5，四捨五入看到 5 到 9 就要進 1 喔！`
          : `估算${skin.s4HintSubject}要看右鄰「${rightNeighborPlace}」數字「${rightNeighborDigit}」：0 到 4 捨去、5 到 9 進 1！`,
    visualConsequence: 'scale_tip_wiggle',
  });

  // 看錯目標位數（place/10 或 place*10）
  if (lowerPlace !== null) {
    const wrongLower = roundHalfUpPlace(n, lowerPlace);
    primaryDistractors.push({
      id: `u3-s4-d-low-${wrongLower}`,
      key: String(wrongLower),
      label: `≈ ${formatIntWithCommas(wrongLower)}`,
      value: wrongLower,
      isCorrect: false,
      misconceptionTag: 'wrong_target_place',
      feedbackHint: `估算${skin.s4HintSubject}取到「${placeLabel}」時，要看右鄰「${rightNeighborPlace}」決定進位或捨去喔。`,
      visualConsequence: 'place_board_underline',
    });
  }

  if (higherPlace !== null) {
    const wrongHigher = roundHalfUpPlace(n, higherPlace);
    primaryDistractors.push({
      id: `u3-s4-d-high-${wrongHigher}`,
      key: String(wrongHigher),
      label: `≈ ${formatIntWithCommas(wrongHigher)}`,
      value: wrongHigher,
      isCorrect: false,
      misconceptionTag: 'wrong_target_place',
      feedbackHint: `${skin.worldLabel}只要取到「${placeLabel}」，這個答案不小心取到「${PLACE_LABELS[higherPlace]}」囉！`,
      visualConsequence: 'place_board_underline',
    });
  }

  const fallbackVals = [
    answer + place,
    Math.max(place, answer - place),
    answer + place * 2,
    Math.max(place, answer - place * 2),
    lowerPlace ? answer + lowerPlace : answer + 10,
    lowerPlace ? Math.max(10, answer - lowerPlace) : answer + 20,
  ];
  const fallbackDistractors: U3ChoiceOption<number>[] = fallbackVals.map((val, idx) => ({
    id: `u3-s4-fb-${idx}-${val}`,
    key: String(val),
    label: `≈ ${formatIntWithCommas(val)}`,
    value: val,
    isCorrect: false,
    misconceptionTag: 'wrong_target_place',
    feedbackHint: `先鎖定${skin.s4HintSubject}的「${placeLabel}」，再看右鄰「${rightNeighborPlace}」決定捨去或進位！`,
    visualConsequence: 'place_board_underline',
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
    id: `u3-s4-${n}-${place}`,
    signature: `u3-s4:${n}:${place}`,
    skinId: skin.id,
    kind,
    prompt,
    originalNumber: n,
    place,
    placeLabel,
    rightNeighborDigit,
    answer,
    options,
  };
}

export function generateU3Stage4Round(options: U3RoundOptions = {}): U3Stage4Question[] {
  const rng = options.rng ?? Math.random;
  const slotOrder = shuffleWithRng([0, 1, 2, 3, 4], rng);
  const skinSchedule = buildStorySkinSchedule(U3_STORY_SKINS, 5, rng);
  return generateFreshProcedural<U3Stage4Question>({
    deckKey: 'g4s2_math_u3_s4',
    count: 5,
    generator: (r, idx) => buildStage4Question(r, slotOrder[idx], skinSchedule[idx]),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures: options.prevSignatures,
    storage: options.storage,
    semesterId: 'g4s2',
  });
}

// ============================================================================
// S5 市集帳本先估再算（每題保證「先取概數再算」≠「先精算再取概數」）
// ============================================================================

function buildGuaranteedDivergentPair(
  rng: RngFn,
  method: RoundingMethod,
  op: '+' | '-',
  place: RoundingPlace
): { a: number; b: number } {
  const tenth = place === 10000 ? 1000 : place === 1000 ? 100 : 10;

  if (method === 'round_half_up' && op === '+') {
    const bothDown = rng() < 0.5;
    const baseA = randInt(3, 38, rng);
    const baseB = randInt(2, 32, rng);
    if (bothDown) {
      // 兩者餘數皆為 0.3~0.48 倍 place：各自捨去，但相加餘數 >= 0.6 倍 place 會進 1
      const remA = randInt(3 * tenth, 4 * tenth + Math.floor(tenth * 0.8), rng);
      const remB = randInt(3 * tenth, 4 * tenth + Math.floor(tenth * 0.8), rng);
      return { a: baseA * place + remA, b: baseB * place + remB };
    }
    // 兩者餘數皆為 0.52~0.68 倍 place：各自進 1 (+2*place)，但相加餘數 1.04~1.36 (+1*place)
    const remA = randInt(5 * tenth + Math.max(1, Math.floor(tenth * 0.2)), 6 * tenth + Math.floor(tenth * 0.8), rng);
    const remB = randInt(5 * tenth + Math.max(1, Math.floor(tenth * 0.2)), 6 * tenth + Math.floor(tenth * 0.8), rng);
    return { a: baseA * place + remA, b: baseB * place + remB };
  }

  if (method === 'round_half_up' && op === '-') {
    // a 餘數 0.55~0.85（進 1），b 餘數 0.15~0.42（捨去），確保 a%p - b%p < 0.5*p（相減後捨去）
    const baseB = randInt(3, 28, rng);
    const baseA = baseB + randInt(3, 25, rng);
    const remA = randInt(5 * tenth + Math.max(1, Math.floor(tenth * 0.5)), 7 * tenth + Math.floor(tenth * 0.5), rng);
    const minRemB = Math.max(2 * tenth, remA - 4 * tenth);
    const maxRemB = Math.min(4 * tenth + Math.floor(tenth * 0.5), remA - tenth);
    const remB = randInt(Math.min(minRemB, maxRemB), Math.max(minRemB, maxRemB), rng);
    return { a: baseA * place + remA, b: baseB * place + remB };
  }

  if (method === 'ceil' && op === '+') {
    // a, b 餘數各為 0.12~0.42 倍 place：各自進 1 (+2*place)，但相加餘數 < place (+1*place)
    const baseA = randInt(3, 35, rng);
    const baseB = randInt(2, 30, rng);
    const remA = randInt(tenth + 1, 4 * tenth, rng);
    const remB = randInt(tenth + 1, 4 * tenth, rng);
    return { a: baseA * place + remA, b: baseB * place + remB };
  }

  if (method === 'floor' && op === '+') {
    // a, b 餘數各為 0.55~0.92 倍 place：各自捨去 (+0)，但相加餘數 > place (+1*place)
    const baseA = randInt(3, 35, rng);
    const baseB = randInt(2, 30, rng);
    const remA = randInt(5 * tenth + Math.max(1, Math.floor(tenth * 0.5)), 9 * tenth, rng);
    const remB = randInt(5 * tenth + Math.max(1, Math.floor(tenth * 0.5)), 9 * tenth, rng);
    return { a: baseA * place + remA, b: baseB * place + remB };
  }

  // floor with '-': a 餘數 < b 餘數，精算相減會借位導致 floor(a - b) = floor(a) - floor(b) - place
  const baseB = randInt(3, 28, rng);
  const baseA = baseB + randInt(4, 24, rng);
  const remA = randInt(tenth, 3 * tenth + Math.floor(tenth * 0.8), rng);
  const remB = randInt(6 * tenth, 9 * tenth + Math.floor(tenth * 0.5), rng);
  return { a: baseA * place + remA, b: baseB * place + remB };
}

function buildStage5Question(
  rng: RngFn,
  slotIndex: number,
  skin: U3StorySkinSpec
): U3Stage5Question {
  // 5 題涵蓋三種概數法與加減法：
  // 0: 四捨五入 (+), 1: 四捨五入 (-), 2: 無條件進入 (+), 3: 無條件捨去 (+), 4: 無條件捨去 (-)
  const specs: readonly { method: RoundingMethod; op: '+' | '-' }[] = [
    { method: 'round_half_up', op: '+' },
    { method: 'round_half_up', op: '-' },
    { method: 'ceil', op: '+' },
    { method: 'floor', op: '+' },
    { method: 'floor', op: '-' },
  ];
  const { method, op } = specs[slotIndex % specs.length];
  const place: RoundingPlace = pickOne([100, 1000, 10000] as const, rng);

  let pair = buildGuaranteedDivergentPair(rng, method, op, place);
  let roundedA = applyRoundingMethod(pair.a, place, method);
  let roundedB = applyRoundingMethod(pair.b, place, method);
  let roundFirstAnswer = op === '+' ? roundedA + roundedB : roundedA - roundedB;
  let exactVal = op === '+' ? pair.a + pair.b : pair.a - pair.b;
  let computeFirstAnswer = applyRoundingMethod(exactVal, place, method);

  // 雙重保險：確保嚴格滿足 roundFirstAnswer !== computeFirstAnswer 且皆為正整數且在合法範圍
  let guard = 0;
  while (
    (roundFirstAnswer === computeFirstAnswer ||
      roundFirstAnswer <= 0 ||
      exactVal <= 0 ||
      pair.a > MAX_U3_INT ||
      pair.b > MAX_U3_INT) &&
    guard < 20
  ) {
    guard++;
    pair = buildGuaranteedDivergentPair(rng, method, op, place);
    roundedA = applyRoundingMethod(pair.a, place, method);
    roundedB = applyRoundingMethod(pair.b, place, method);
    roundFirstAnswer = op === '+' ? roundedA + roundedB : roundedA - roundedB;
    exactVal = op === '+' ? pair.a + pair.b : pair.a - pair.b;
    computeFirstAnswer = applyRoundingMethod(exactVal, place, method);
  }

  const { a, b } = pair;
  const methodLabel = ROUNDING_METHOD_LABELS[method];
  const placeLabel = PLACE_LABELS[place];
  const unitLabel = op === '+' ? skin.s5AddUnit : skin.s5SubUnit;
  const aStr = formatIntWithCommas(a);
  const bStr = formatIntWithCommas(b);

  const prompt =
    op === '+'
      ? skin.s5AddPrompt(aStr, bStr, methodLabel, placeLabel)
      : skin.s5SubPrompt(aStr, bStr, methodLabel, placeLabel);

  const correctOpt: U3ChoiceOption<number> = {
    id: `u3-s5-ok-${a}-${b}-${method}-${place}`,
    key: String(roundFirstAnswer),
    label: `≈ ${formatIntWithCommas(roundFirstAnswer)} ${unitLabel}`,
    value: roundFirstAnswer,
    isCorrect: true,
    misconceptionTag: 'correct',
    feedbackHint: `${skin.worldLabel}估算過關！先各自取概數成 ${formatIntWithCommas(roundedA)} 和 ${formatIntWithCommas(roundedB)}，再${op === '+' ? '相加' : '相減'}就是 ≈ ${formatIntWithCommas(roundFirstAnswer)} ${unitLabel}！`,
    visualConsequence: 'none',
  };

  const primaryDistractors: U3ChoiceOption<number>[] = [
    {
      id: `u3-s5-d-compfirst-${computeFirstAnswer}`,
      key: String(computeFirstAnswer),
      label: `≈ ${formatIntWithCommas(computeFirstAnswer)} ${unitLabel}`,
      value: computeFirstAnswer,
      isCorrect: false,
      misconceptionTag: 'compute_before_round',
      feedbackHint: `${skin.worldLabel}要請你「先取概數，再${op === '+' ? '加' : '減'}」喔！先把 ${aStr} 和 ${bStr} 分別變概數再算。`,
      visualConsequence: 'ledger_split_cards',
    },
  ];

  // 誘答 2：套錯概數方法（例如該四捨五入卻用無條件進入或捨去）
  const altMethods: RoundingMethod[] =
    method === 'round_half_up'
      ? ['ceil', 'floor']
      : method === 'ceil'
        ? ['floor', 'round_half_up']
        : ['ceil', 'round_half_up'];

  for (const altMethod of altMethods) {
    const altA = applyRoundingMethod(a, place, altMethod);
    const altB = applyRoundingMethod(b, place, altMethod);
    const altAns = op === '+' ? altA + altB : altA - altB;
    if (altAns > 0) {
      primaryDistractors.push({
        id: `u3-s5-d-alt-${altMethod}-${altAns}`,
        key: String(altAns),
        label: `≈ ${formatIntWithCommas(altAns)} ${unitLabel}`,
        value: altAns,
        isCorrect: false,
        misconceptionTag: 'wrong_rounding_method',
        feedbackHint: `${skin.worldLabel}指定要用「${methodLabel}」喔！先把兩個數各自用${methodLabel}取到${placeLabel}。`,
        visualConsequence: 'ledger_split_cards',
      });
    }
  }

  // 誘答 3：看錯位數
  const lowerPlace = getLowerPlace(place);
  if (lowerPlace !== null) {
    const lowA = applyRoundingMethod(a, lowerPlace, method);
    const lowB = applyRoundingMethod(b, lowerPlace, method);
    const lowAns = op === '+' ? lowA + lowB : lowA - lowB;
    if (lowAns > 0) {
      primaryDistractors.push({
        id: `u3-s5-d-low-${lowAns}`,
        key: String(lowAns),
        label: `≈ ${formatIntWithCommas(lowAns)} ${unitLabel}`,
        value: lowAns,
        isCorrect: false,
        misconceptionTag: 'wrong_target_place',
        feedbackHint: `${skin.worldLabel}兩個數都要先取到「${placeLabel}」，不是「${PLACE_LABELS[lowerPlace]}」喔！`,
        visualConsequence: 'place_board_underline',
      });
    }
  }

  const fallbackVals = [
    roundFirstAnswer + place,
    Math.max(place, roundFirstAnswer - place),
    roundFirstAnswer + place * 2,
    Math.max(place, roundFirstAnswer - place * 2),
    roundFirstAnswer + place * 3,
  ];
  const fallbackDistractors: U3ChoiceOption<number>[] = fallbackVals.map((val, idx) => ({
    id: `u3-s5-fb-${idx}-${val}`,
    key: String(val),
    label: `≈ ${formatIntWithCommas(val)} ${unitLabel}`,
    value: val,
    isCorrect: false,
    misconceptionTag: 'compute_before_round',
    feedbackHint: `先把 ${aStr} 和 ${bStr} 拆成兩張${skin.worldLabel}概數卡，再做${op === '+' ? '加法' : '減法'}喔！`,
    visualConsequence: 'ledger_split_cards',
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
    id: `u3-s5-${method}-${op}-${a}-${b}-${place}`,
    signature: `u3-s5:${method}:${op}:${a}:${b}:${place}`,
    skinId: skin.id,
    method,
    methodLabel,
    operation: op,
    place,
    placeLabel,
    a,
    b,
    roundedA,
    roundedB,
    roundFirstAnswer,
    computeFirstAnswer,
    unitLabel,
    prompt,
    options,
  };
}

export function generateU3Stage5Round(options: U3RoundOptions = {}): U3Stage5Question[] {
  const rng = options.rng ?? Math.random;
  const slotOrder = shuffleWithRng([0, 1, 2, 3, 4], rng);
  const skinSchedule = buildStorySkinSchedule(U3_STORY_SKINS, 5, rng);
  return generateFreshProcedural<U3Stage5Question>({
    deckKey: 'g4s2_math_u3_s5',
    count: 5,
    generator: (r, idx) => buildStage5Question(r, slotOrder[idx], skinSchedule[idx]),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures: options.prevSignatures,
    storage: options.storage,
    semesterId: 'g4s2',
  });
}
