import type { MisconceptionMeta, StageMeta, UnitManifest } from '../../types/unit';
import { generateFreshProcedural, type DeckStorageAdapter } from '../../utils/antiRepeatDeck';
import {
  buildUniqueChoiceOptions,
  formatScaledDecimal,
  multiplyScaledDecimal,
  pickOne,
  randInt,
  type DecimalScale,
  type RngFn,
} from '../../utils/g4s2MathHelpers';
import { buildStorySkinSchedule } from '../../utils/g4s2MathStorySkins';

export const G4S2_MATH_U5_ID = 'g4s2_math_u5' as const;

export type U5StorySkinId =
  | 'deep_sea_sub'
  | 'volleyball_training'
  | 'dino_scale'
  | 'gem_arena_skill';

export const U5_STORY_SKIN_IDS: readonly U5StorySkinId[] = [
  'deep_sea_sub',
  'volleyball_training',
  'dino_scale',
  'gem_arena_skill',
] as const;

interface U5StorySkinSpec {
  readonly id: U5StorySkinId;
  readonly worldLabel: string;
  readonly hintLead: string;
  readonly s1Title: string;
  readonly s1UnitLabel: string;
  readonly s1ContainerLabel: string;
  readonly s1Story: (decText: string, mult: number) => string;
  readonly s2Title: string;
  readonly s2UnitLabel: string;
  readonly s2Story: (decText: string, mult: number) => string;
  readonly s4LocateTenths: (targetText: string) => string;
  readonly s4LocateHundredths: (targetText: string) => string;
  readonly s4JumpTenths: (stepText: string, mult: number) => string;
  readonly s4JumpHundredths: (stepText: string, mult: number) => string;
  readonly s5SubTitle: string;
  readonly s5SubUnitLabel: string;
  readonly s5SubStep1Label: string;
  readonly s5SubStep2Label: string;
  readonly s5SubStory: (u: string, m: number, s: string) => string;
  readonly s5AddTitle: string;
  readonly s5AddUnitLabel: string;
  readonly s5AddStep1Label: string;
  readonly s5AddStep2Label: string;
  readonly s5AddStory: (u: string, m: number, s: string) => string;
}

const U5_STORY_SKINS: readonly U5StorySkinSpec[] = [
  {
    id: 'deep_sea_sub',
    worldLabel: '海研號深海潛艇',
    hintLead: '校準潛艇儀表時，',
    s1Title: '海研號氧氣補給槽',
    s1UnitLabel: '公升',
    s1ContainerLabel: '瓶',
    s1Story: (d, m) => `海研號潛艇每瓶氧氣槽裝 ${d} 公升，帶上 ${m} 瓶下潛，共帶幾公升？`,
    s2Title: '深海潛艇下潛測速儀',
    s2UnitLabel: '公尺',
    s2Story: (d, m) => `海研號深海潛艇每秒下潛 ${d} 公尺，持續下潛 ${m} 秒，共下潛幾公尺？`,
    s4LocateTenths: (t) => `海研號深海探測：請在數線上點出下潛 ${t} 公里的刻度！`,
    s4LocateHundredths: (t) => `海研號精密聲納：請在數線上點出距礁石 ${t} 公尺的刻度！`,
    s4JumpTenths: (step, m) => `海研號從 0 每次前進 ${step} 公里，連進 ${m} 次（${step} × ${m}），點出停靠點！`,
    s4JumpHundredths: (step, m) => `深海聲納從 0 每次探測 ${step} 公尺，連測 ${m} 段（${step} × ${m}），點出終點！`,
    s5SubTitle: '深海氧氣瓶餘量精算',
    s5SubUnitLabel: '公升',
    s5SubStep1Label: '先算攜帶氧氣總量',
    s5SubStep2Label: '再減掉探勘消耗量',
    s5SubStory: (u, m, s) => `海研號每瓶氧氣 ${u} 公升，帶了 ${m} 瓶，深海探勘用掉 ${s} 公升，還剩幾公升？`,
    s5AddTitle: '深海聲納探測總距',
    s5AddUnitLabel: '公尺',
    s5AddStep1Label: '先算分段探測總長',
    s5AddStep2Label: '再加上原有探測距',
    s5AddStory: (u, m, s) => `潛艇聲納每段探測 ${u} 公尺，測了 ${m} 段，加上原有 ${s} 公尺，總探測幾公尺？`,
  },
  {
    id: 'volleyball_training',
    worldLabel: '熱血排球與羽球訓練',
    hintLead: '記錄球場訓練數據時，',
    s1Title: '排球社運動飲料水壺',
    s1UnitLabel: '公升',
    s1ContainerLabel: '壺',
    s1Story: (d, m) => `熱血排球社每壺運動飲料裝 ${d} 公升，備妥 ${m} 壺補水，共幾公升？`,
    s2Title: '羽球折返跑距離計錄',
    s2UnitLabel: '公尺',
    s2Story: (d, m) => `羽球折返跑每趟長 ${d} 公尺，隊員連續衝刺 ${m} 趟，共跑了幾公尺？`,
    s4LocateTenths: (t) => `排球社路跑訓練：請在數線上點出跑了 ${t} 公里的刻度！`,
    s4LocateHundredths: (t) => `羽球折返測距尺：請在數線上點出落點 ${t} 公尺的刻度！`,
    s4JumpTenths: (step, m) => `排球隊從 0 每次折返 ${step} 公里，連跑 ${m} 趟（${step} × ${m}），點出終點！`,
    s4JumpHundredths: (step, m) => `羽球步法從 0 每步跨 ${step} 公尺，連跨 ${m} 步（${step} × ${m}），點出落點！`,
    s5SubTitle: '排球社補水餘量精算',
    s5SubUnitLabel: '公升',
    s5SubStep1Label: '先算備妥飲料總量',
    s5SubStep2Label: '再減掉中場喝掉的量',
    s5SubStory: (u, m, s) => `排球社每壺飲料 ${u} 公升，準備 ${m} 壺，中場喝掉 ${s} 公升後，還剩幾公升？`,
    s5AddTitle: '羽球折返訓練總距離',
    s5AddUnitLabel: '公尺',
    s5AddStep1Label: '先算折返衝刺總距',
    s5AddStep2Label: '再加上暖身跑距離',
    s5AddStory: (u, m, s) => `羽球訓練每趟折返 ${u} 公尺，跑了 ${m} 趟，加上暖身 ${s} 公尺，共跑幾公尺？`,
  },
  {
    id: 'dino_scale',
    worldLabel: '恐龍化石比例營',
    hintLead: '核對恐龍比例尺時，',
    s1Title: '化石修復保護液桶',
    s1UnitLabel: '公升',
    s1ContainerLabel: '桶',
    s1Story: (d, m) => `恐龍化石營每桶保護液裝 ${d} 公升，修復組調配 ${m} 桶，共幾公升？`,
    s2Title: '恐龍步幅比例量測',
    s2UnitLabel: '公尺',
    s2Story: (d, m) => `恐龍比例營測得每步步幅 ${d} 公尺，連續走 ${m} 步，共走了幾公尺？`,
    s4LocateTenths: (t) => `恐龍谷足跡地圖：請在數線上點出走了 ${t} 公里的刻度！`,
    s4LocateHundredths: (t) => `化石比例尺量測：請在數線上點出骨長 ${t} 公尺的刻度！`,
    s4JumpTenths: (step, m) => `恐龍隊從 0 每次遷徙 ${step} 公里，連走 ${m} 段（${step} × ${m}），點出位置！`,
    s4JumpHundredths: (step, m) => `小恐龍從 0 每步步幅 ${step} 公尺，連走 ${m} 步（${step} × ${m}），點出足跡！`,
    s5SubTitle: '草食恐龍飼料庫存',
    s5SubUnitLabel: '公斤',
    s5SubStep1Label: '先算準備飼料總重',
    s5SubStep2Label: '再減掉餵食耗掉的量',
    s5SubStory: (u, m, s) => `恐龍比例營每袋飼料 ${u} 公斤，備了 ${m} 袋，餵食耗掉 ${s} 公斤，還剩幾公斤？`,
    s5AddTitle: '恐龍化石步跡總長',
    s5AddUnitLabel: '公尺',
    s5AddStep1Label: '先算連續步跡總長',
    s5AddStep2Label: '再加上尾跡長度',
    s5AddStory: (u, m, s) => `恐龍化石步距每步 ${u} 公尺，走了 ${m} 步，加上尾跡 ${s} 公尺，全長幾公尺？`,
  },
  {
    id: 'gem_arena_skill',
    worldLabel: '星際競技場技能組',
    hintLead: '計算星際技能數值時，',
    s1Title: '星際能量液補充管',
    s1UnitLabel: '公升',
    s1ContainerLabel: '管',
    s1Story: (d, m) => `星際競技場每管能量液裝 ${d} 公升，隊伍補滿 ${m} 管，共幾公升？`,
    s2Title: '星際護盾技能持續秒數',
    s2UnitLabel: '秒',
    s2Story: (d, m) => `星際護盾技能每次持續 ${d} 秒，連開 ${m} 次技能組，共持續幾秒？`,
    s4LocateTenths: (t) => `星際賽場能量條：請在數線上點出射程 ${t} 公里的刻度！`,
    s4LocateHundredths: (t) => `競技場技能校準：請在數線上點出範圍 ${t} 公尺的刻度！`,
    s4JumpTenths: (step, m) => `星際戰機從 0 每次衝刺 ${step} 公里，連衝 ${m} 次（${step} × ${m}），點出落點！`,
    s4JumpHundredths: (step, m) => `能量光束從 0 每段延伸 ${step} 公尺，連發 ${m} 段（${step} × ${m}），點出終點！`,
    s5SubTitle: '能量晶體合成餘量',
    s5SubUnitLabel: '公斤',
    s5SubStep1Label: '先算收集晶體總重',
    s5SubStep2Label: '再減掉合成用掉的量',
    s5SubStory: (u, m, s) => `競技場每枚能量晶體 ${u} 公斤，收了 ${m} 枚，合成用掉 ${s} 公斤，還剩幾公斤？`,
    s5AddTitle: '星際護盾累計持續時間',
    s5AddUnitLabel: '秒',
    s5AddStep1Label: '先算連開護盾總秒數',
    s5AddStep2Label: '再加上額外延長秒數',
    s5AddStory: (u, m, s) => `星際護盾每次開 ${u} 秒，連開 ${m} 次，加上額外延長 ${s} 秒，共持續幾秒？`,
  },
] as const;

const U5_SKIN_MAP: Readonly<Record<U5StorySkinId, U5StorySkinSpec>> = {
  deep_sea_sub: U5_STORY_SKINS[0],
  volleyball_training: U5_STORY_SKINS[1],
  dino_scale: U5_STORY_SKINS[2],
  gem_arena_skill: U5_STORY_SKINS[3],
};

export const G4S2_MATH_U5_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '5-1',
    title: '運動飲料量杯',
    subtitle: '精算一位小數 × 正整數，先點小數點再化簡末尾的 0',
    ruleSummary:
      '算「一位小數 × 正整數」時，先當成整數乘法算完，再從積的右邊數一位點上小數點；小數點後最末尾的 0 最後再畫掉！',
    badge: {
      id: 'badge-g4s2-u5-s1',
      stageId: 'stage-1',
      name: '補給量杯精算章',
      subtitle: '一位小數整數倍達人',
      kind: 'timing',
      accentColor: '#0284c7',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '5-2',
    title: '賽車精準油耗儀',
    subtitle: '精算二位小數 × 正整數，掌握純小數補 0 與尾零化簡',
    ruleSummary:
      '算「二位小數 × 正整數」時，積要從右邊數兩位點上小數點；整數位不夠時記得補 0 佔位，點好小數點後再畫掉末尾的 0！',
    badge: {
      id: 'badge-g4s2-u5-s2',
      stageId: 'stage-2',
      name: '極速油耗校準章',
      subtitle: '二位小數整數倍專家',
      kind: 'timing',
      accentColor: '#0d9488',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '5-1・5-2',
    title: '小數點位置雷達',
    subtitle: '善用已知整數積，不重算秒定小數點落點',
    ruleSummary:
      '被乘數有幾位小數，乘上整數後的積就先從右邊數幾位點上小數點，順序絕對是「先點小數點，再畫掉末尾 0」！',
    badge: {
      id: 'badge-g4s2-u5-s3',
      stageId: 'stage-3',
      name: '小數點定位雷達章',
      subtitle: '秒定小數點高手',
      kind: 'timing',
      accentColor: '#2563eb',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '5-4',
    title: '小數數線起跑線',
    subtitle: '辨識 10 等分刻度，互動點選小數位置與等距倍數跳步',
    ruleSummary:
      '看小數數線第一步先數「兩個相鄰標記之間平分成幾小格」：1 大格分 10 格，每小格是 0.1；0.1 再分 10 格，每小格是 0.01！',
    badge: {
      id: 'badge-g4s2-u5-s4',
      stageId: 'stage-4',
      name: '賽道數線領航章',
      subtitle: '小數數線標示達人',
      kind: 'timing',
      accentColor: '#4f46e5',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '5-3',
    title: '補給站兩步驟任務',
    subtitle: '結合小數乘法與小數加減，完成棒球場與車隊兩步驟精算',
    ruleSummary:
      '遇到小數兩步驟應用題，先分清楚第一步要用「小數 × 整數」算出總量，第二步再依題意對齊小數點做加減，每一步都不遺漏！',
    badge: {
      id: 'badge-g4s2-u5-s5',
      stageId: 'stage-5',
      name: '補給精算金盃',
      subtitle: '小數乘法全能總監',
      kind: 'trophy',
      accentColor: '#d97706',
    },
  },
];

export const G4S2_MATH_U5_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '運動飲料量杯（一位小數 × 正整數）',
    misconception:
      '算完整數乘法後忘記點上小數點（答案放大 10 倍），或遇到 1.5 × 4 時先把 60 的尾零畫掉才點小數點而誤寫成 0.6。',
    parentPrompt:
      '可以拿量杯陪孩子聊聊：「1.5 公升裝 4 瓶，先想成 15 個 0.1 乘以 4 是 60 個 0.1，先點好小數點變成 6.0，最後才把尾零畫掉變成 6，如果先畫掉 0 會發生什麼事？」',
    parentPromptPlain:
      '可以拿量杯陪孩子聊聊：1.5 公升裝 4 瓶，先想成 15 個 0.1 乘以 4 是 60 個 0.1，先點好小數點變成 6.0，最後才把尾零畫掉變成 6，如果先畫掉 0 會發生什麼事？',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '賽車精準油耗儀（二位小數 × 正整數）',
    misconception:
      '計算純小數如 0.08 × 6 時，容易遺漏個位補 0 而誤寫成 4.8，或在 0.25 × 4、1.35 × 2 化簡末尾 0 時少數小數位。',
    parentPrompt:
      '請孩子把 0.08 想成「8 個 0.01」再問：「8 個 0.01 乘以 6 是 48 個 0.01，連 1 都還不到，點兩位小數時個位要補什麼數字呢？」',
    parentPromptPlain:
      '請孩子把 0.08 想成 8 個 0.01 再問：8 個 0.01 乘以 6 是 48 個 0.01，連 1 都還不到，點兩位小數時個位要補什麼數字呢？',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '小數點位置雷達（由整數積推小數點）',
    misconception:
      '面對已知整數算式（如 36 × 15 = 540），看到尾數有 0 容易先劃掉 0 再數小數位，把 3.6 × 15 誤判為 5.4 或把 0.36 × 15 誤判為 0.54。',
    parentPrompt:
      '可以和孩子玩「遮住尾零順序大考驗」：寫下 540 後，先用手指從右邊數一格或兩格點上小數點，再把小數點最後的 0 輕輕劃掉，感受為什麼順序不能顛倒。',
    parentPromptPlain:
      '可以和孩子玩遮住尾零順序大考驗：寫下 540 後，先從右邊數小數位點上小數點，再把小數點最後的 0 輕輕劃掉，感受為什麼順序不能顛倒。',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '小數數線起跑線（小數數線標示）',
    misconception:
      '沒先確認大格單位就把 0.1 誤當成 0.01（或把 0.01 誤當成 0.1），或數刻度時把起點「0」當作第 1 格而整體少數 1 格。',
    parentPrompt:
      '看數線前先陪孩子做「兩步檢查」：先看相鄰兩個大數字差多少、中間分成幾小格，再用手指像跳青蛙一樣從起點往右「跳格子」數，就不容易把起點多數一格囉！',
    parentPromptPlain:
      '看數線前先陪孩子做兩步檢查：先看相鄰兩個大數字差多少、中間分成幾小格，再像跳青蛙一樣從起點往右跳格子數，就不容易把起點多數一格。',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '補給站兩步驟任務（小數乘法＋加減應用）',
    misconception:
      '兩步驟應用題常在算出第一步小數乘法後就忘記執行第二步加減，或把「分給隊員、用掉」誤做成加法，或加減時未對齊小數點。',
    parentPrompt:
      '陪孩子讀應用題時，可以請他先用自己的話分成「先算什麼、再算什麼」兩句話，並用估算檢查：買 6 瓶 1.25 公升大約 7 公升多，分掉 2.4 公升後應該會變少才合理！',
    parentPromptPlain:
      '陪孩子讀應用題時，請他先用自己的話分成先算什麼與再算什麼兩句話，並用估算檢查分掉之後應該變少才合理。',
  },
];

export const g4s2MathU5Manifest: UnitManifest = {
  id: G4S2_MATH_U5_ID,
  semesterId: 'g4s2',
  subject: 'math',
  subjectLabel: '數學',
  gradeLabel: '康軒四下',
  unitCode: '第 5 單元',
  title: '小數乘法',
  themeTitle: '棒球場補給站與 F1 油耗精算室',
  description:
    '操作運動飲料量杯與 F1 精準油耗儀，精算一位與二位小數的整數倍、秒定小數點、標示小數數線，並完成兩步驟補給精算！',
  hubLabel: '油耗精算室',
  accentColor: '#0284c7',
  themeKey: 'timing',
  stages: G4S2_MATH_U5_STAGES,
  misconceptions: G4S2_MATH_U5_MISCONCEPTIONS,
};

export type U5MisconceptionTag =
  | 'forgot_decimal_point'
  | 'trim_zero_before_dot'
  | 'numberline_scale_confusion'
  | 'leading_zero_omitted'
  | 'wrong_second_op'
  | 'stopped_at_step1'
  | 'calc_slip';

export type U5VisualEffect =
  | 'beaker_overflow'
  | 'gauge_dot_then_trim'
  | 'numberline_ticks_flash'
  | 'place_value_lights'
  | 'two_step_gate_pulse';

export interface U5ChoiceOption {
  value: string;
  isCorrect: boolean;
  misconceptionTag?: U5MisconceptionTag;
  visualEffect?: U5VisualEffect;
  hintText?: string;
}

export interface MathU5Stage1Question {
  id: string;
  signature: string;
  skinId: U5StorySkinId;
  archetype: 'trailing_zero' | 'general_carry';
  contextTitle: string;
  storyText: string;
  unitLabel: string;
  containerLabel: string;
  rawInt: number;
  scale: 10;
  multiplicandText: string;
  multiplier: number;
  scaledProduct: number;
  unsimplifiedText: string;
  answerText: string;
  hasTrailingZero: boolean;
  options: U5ChoiceOption[];
}

export interface MathU5Stage2Question {
  id: string;
  signature: string;
  skinId: U5StorySkinId;
  archetype:
    | 'pure_leading_zero'
    | 'trailing_zero_to_whole'
    | 'trailing_zero_to_tenth'
    | 'two_digit_multiplier'
    | 'general_two_decimal';
  contextTitle: string;
  storyText: string;
  unitLabel: string;
  rawInt: number;
  scale: 100;
  multiplicandText: string;
  multiplier: number;
  scaledProduct: number;
  unsimplifiedText: string;
  answerText: string;
  needsLeadingZero: boolean;
  hasTrailingZero: boolean;
  options: U5ChoiceOption[];
}

export interface MathU5Stage3Question {
  id: string;
  signature: string;
  archetype:
    | 'tenths_trailing_zero'
    | 'hundredths_trailing_zero'
    | 'hundredths_leading_zero'
    | 'tenths_general'
    | 'hundredths_general';
  baseInt: number;
  multiplier: number;
  intProduct: number;
  targetScale: DecimalScale;
  targetMultiplicandText: string;
  scaledProduct: number;
  unsimplifiedText: string;
  answerText: string;
  hasTrailingZero: boolean;
  needsLeadingZero: boolean;
  options: U5ChoiceOption[];
}

export interface MathU5Stage4Question {
  id: string;
  signature: string;
  skinId: U5StorySkinId;
  mode: 'direct_locate' | 'equal_jumps';
  scale: DecimalScale;
  /** 數線起點對應之整數縮放值（scale=10 時 10 代表 1；scale=100 時 10 代表 0.1） */
  startScaled: number;
  /** 總小格數固定為 20（2 大格 × 10 小格） */
  totalTicks: 20;
  /** 正確落點之刻度索引（1..20） */
  targetTick: number;
  targetScaled: number;
  targetText: string;
  majorLabels: [string, string, string];
  stepSizeLabel: '0.1' | '0.01';
  majorStepLabel: '1' | '0.1';
  /** 僅於 equal_jumps 模式填入（strictly decimal × positive integer） */
  stepRawInt?: number;
  stepDecimalText?: string;
  multiplier?: number;
  storyText: string;
  unitLabel: string;
}

export interface MathU5Stage5Question {
  id: string;
  signature: string;
  skinId: U5StorySkinId;
  contextTitle: string;
  storyText: string;
  unitLabel: string;
  step1Label: string;
  step2Label: string;
  unitRawInt: number;
  unitScale: DecimalScale;
  unitDecimalText: string;
  multiplier: number;
  step1Centis: number;
  step1Formatted: string;
  secondOp: 'add' | 'sub';
  secondCentis: number;
  secondFormatted: string;
  finalCentis: number;
  answerText: string;
  options: U5ChoiceOption[];
}

export interface U5RoundOptions {
  rng?: RngFn;
  prevSignatures?: ReadonlySet<string>;
  storage?: DeckStorageAdapter;
}

const TEN = 10;
const HUNDRED = 100;

/** 計算小數字串的小數位數（供測試與防超綱千分位檢查） */
export function countDecimalPlaces(decimalStr: string): number {
  const dotIdx = decimalStr.indexOf('.');
  if (dotIdx === -1) return 0;
  return decimalStr.length - dotIdx - 1;
}

/** 驗證選項值是否符合四年級紅線：正數且最多二位小數 */
function isValidG4DecimalOption(value: string): boolean {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return false;
  if (value === '0' || value === '0.0' || value === '0.00') return false;
  return countDecimalPlaces(value) <= 2;
}

const HINT_FORGOT_DECIMAL =
  '先當整數算完後，別忘了看被乘數有幾位小數，再從右邊數過來點上小數點喔！';
const HINT_TRIM_ZERO_FIRST =
  '一定要「先點好小數點」，最後再把小數點後最末尾的 0 畫掉，順序顛倒會縮小 10 倍喔！';
const HINT_LEADING_ZERO =
  '被乘數是二位小數（幾個 0.01），從右邊往左數兩位點上小數點時，如果整數部分不夠，記得在個位補 0 佔位喔！';
const HINT_CARRY_SLIP =
  '小數點位置抓得不錯，不過十分位或百分位滿十要記得往前進位喔，再細心核對一次！';
const HINT_CALC_SLIP =
  '再檢查一次整數乘法與小數點位置：先算出整數積，再看被乘數有幾位小數來點小數點！';

// ======================== S1：運動飲料量杯（一位小數 × 正整數） ========================

const S1_TRAILING_PAIRS: readonly (readonly [number, number])[] = (() => {
  const pairs: [number, number][] = [];
  const fives = [5, 15, 25, 35, 45, 55, 65, 75, 85];
  const evens = [2, 4, 6, 8, 12, 14, 16, 18, 22, 24];
  for (const r of fives) {
    for (const m of evens) {
      pairs.push([r, m]);
    }
  }
  const evenTenths = [4, 6, 8, 12, 14, 16, 18, 22, 24, 26, 28, 32, 34, 36, 38, 42, 44, 46, 48];
  const multFives = [5, 10, 15, 20];
  for (const r of evenTenths) {
    for (const m of multFives) {
      pairs.push([r, m]);
    }
  }
  const oddTenths = [13, 17, 19, 23, 27, 29, 31, 37, 43];
  for (const r of oddTenths) {
    pairs.push([r, 10], [r, 20]);
  }
  return pairs;
})();

function buildS1Question(
  rng: RngFn,
  index: number,
  skin: U5StorySkinSpec
): MathU5Stage1Question {
  // 每輪 5 題中，index 0 與 index 2 固定為「積末尾為 0 須化簡」，確保至少 2 題尾零化簡
  const isTrailingSlot = index === 0 || index === 2;
  let rawInt: number;
  let multiplier: number;

  if (isTrailingSlot) {
    const [r, m] = pickOne(S1_TRAILING_PAIRS, rng);
    rawInt = r;
    multiplier = m;
  } else {
    // 一般進位（一位小數 × 正整數 2..24，積末尾非 0 且十分位乘完 >= 10 產生進位）
    let pickedRaw = 14;
    let pickedMult = 3;
    for (let attempt = 0; attempt < 40; attempt++) {
      const candidateRaw = randInt(3, 89, rng);
      if (candidateRaw % TEN === 0) continue;
      const candidateMult = randInt(2, 24, rng);
      const prod = candidateRaw * candidateMult;
      if (prod % TEN === 0) continue;
      if ((candidateRaw % TEN) * candidateMult < TEN) continue;
      pickedRaw = candidateRaw;
      pickedMult = candidateMult;
      break;
    }
    rawInt = pickedRaw;
    multiplier = pickedMult;
  }

  const product = multiplyScaledDecimal(rawInt, multiplier, TEN);
  const multiplicandText = formatScaledDecimal(rawInt, TEN);
  const hasTrailingZero = product.scaledProduct % TEN === 0;

  const correctOption: U5ChoiceOption = {
    value: product.formatted,
    isCorrect: true,
  };

  const primaryDistractors: U5ChoiceOption[] = [];

  // 迷思 1：忘記點小數點（放大 10 倍）
  const forgotDotVal = String(product.scaledProduct);
  if (isValidG4DecimalOption(forgotDotVal)) {
    primaryDistractors.push({
      value: forgotDotVal,
      isCorrect: false,
      misconceptionTag: 'forgot_decimal_point',
      visualEffect: 'beaker_overflow',
      hintText: `${skin.hintLead}${HINT_FORGOT_DECIMAL}`,
    });
  }

  // 迷思 2：先把尾零畫掉才點小數點（縮小 10 倍）
  if (hasTrailingZero) {
    const trimmedEarlyScaled = product.scaledProduct / TEN;
    const trimmedEarlyVal = formatScaledDecimal(trimmedEarlyScaled, TEN);
    if (isValidG4DecimalOption(trimmedEarlyVal)) {
      primaryDistractors.push({
        value: trimmedEarlyVal,
        isCorrect: false,
        misconceptionTag: 'trim_zero_before_dot',
        visualEffect: 'gauge_dot_then_trim',
        hintText: `${skin.hintLead}${HINT_TRIM_ZERO_FIRST}`,
      });
    }
  }

  // 迷思 3：十分位進位遺漏（把十分位進位吞掉）
  const wholePart = Math.floor(rawInt / TEN);
  const tenthDigit = rawInt % TEN;
  const noCarryScaled = wholePart * multiplier * TEN + ((tenthDigit * multiplier) % TEN);
  if (noCarryScaled > 0) {
    const noCarryVal = formatScaledDecimal(noCarryScaled, TEN);
    if (isValidG4DecimalOption(noCarryVal)) {
      primaryDistractors.push({
        value: noCarryVal,
        isCorrect: false,
        misconceptionTag: 'calc_slip',
        visualEffect: 'place_value_lights',
        hintText: `${skin.hintLead}${HINT_CARRY_SLIP}`,
      });
    }
  }

  // 迷思 4：誤點成兩位小數（純小數或一般小數多數一位）
  if (product.scaledProduct < 1000) {
    const shiftedTwoVal = formatScaledDecimal(product.scaledProduct, HUNDRED);
    if (isValidG4DecimalOption(shiftedTwoVal)) {
      primaryDistractors.push({
        value: shiftedTwoVal,
        isCorrect: false,
        misconceptionTag: hasTrailingZero ? 'trim_zero_before_dot' : 'leading_zero_omitted',
        visualEffect: hasTrailingZero ? 'gauge_dot_then_trim' : 'place_value_lights',
        hintText: hasTrailingZero
          ? `${skin.hintLead}${HINT_TRIM_ZERO_FIRST}`
          : `${skin.hintLead}被乘數只有「一位」小數喔！從積的右邊往左數一位點上小數點就可以了。`,
      });
    }
  }

  const fallbackOffsets = [10, -10, 1, -1, 20, -20, 2, 5, 30, 11];
  const fallbackDistractors: U5ChoiceOption[] = [];
  for (const delta of fallbackOffsets) {
    const candScaled = product.scaledProduct + delta;
    if (candScaled <= 0) continue;
    const val = formatScaledDecimal(candScaled, TEN);
    if (isValidG4DecimalOption(val)) {
      fallbackDistractors.push({
        value: val,
        isCorrect: false,
        misconceptionTag: 'calc_slip',
        visualEffect: 'beaker_overflow',
        hintText: `${skin.hintLead}${HINT_CALC_SLIP}`,
      });
    }
  }

  const options = buildUniqueChoiceOptions(
    correctOption,
    primaryDistractors,
    fallbackDistractors,
    rng,
    (o) => o.value,
    4
  );

  return {
    id: `u5-s1-${rawInt}x${multiplier}-${index}`,
    signature: `s1:${rawInt}x${multiplier}`,
    skinId: skin.id,
    archetype: hasTrailingZero ? 'trailing_zero' : 'general_carry',
    contextTitle: skin.s1Title,
    storyText: skin.s1Story(multiplicandText, multiplier),
    unitLabel: skin.s1UnitLabel,
    containerLabel: skin.s1ContainerLabel,
    rawInt,
    scale: TEN,
    multiplicandText,
    multiplier,
    scaledProduct: product.scaledProduct,
    unsimplifiedText: product.unsimplified,
    answerText: product.formatted,
    hasTrailingZero,
    options,
  };
}

export function generateMathU5Stage1Round(options: U5RoundOptions = {}): MathU5Stage1Question[] {
  const { rng = Math.random, prevSignatures, storage } = options;
  const skinSchedule = buildStorySkinSchedule(U5_STORY_SKINS, 5, rng);
  return generateFreshProcedural<MathU5Stage1Question>({
    deckKey: 'g4s2_math_u5_s1',
    semesterId: 'g4s2',
    count: 5,
    rng,
    prevSignatures,
    storage,
    maxAttemptsPerItem: 28,
    generator: (r, idx) => buildS1Question(r, idx, skinSchedule[idx]),
    getSignature: (q) => q.signature,
  });
}

// ======================== S2：賽車精準油耗儀（二位小數 × 正整數） ========================

const S2_PURE_LEADING_ZERO_PAIRS: readonly (readonly [number, number])[] = (() => {
  const pairs: [number, number][] = [];
  // 特別收錄個位與十分位補 0 之純小數（如 0.08 × 6 = 0.48、0.04 × 2 = 0.08）
  const smallRaws = [2, 3, 4, 6, 7, 8, 9];
  for (const r of smallRaws) {
    for (let m = 2; m <= 24; m++) {
      const prod = r * m;
      if (prod < HUNDRED && prod % TEN !== 0) {
        pairs.push([r, m]);
      }
    }
  }
  const teenRaws = [11, 12, 13, 14, 16, 17, 18, 19, 21, 23, 24, 27, 29, 31, 32, 37, 41, 43, 47];
  for (const r of teenRaws) {
    for (let m = 2; m <= 8; m++) {
      const prod = r * m;
      if (prod < HUNDRED && prod % TEN !== 0) {
        pairs.push([r, m]);
      }
    }
  }
  return pairs;
})();

const S2_WHOLE_SIMPLIFY_PAIRS: readonly (readonly [number, number])[] = (() => {
  const pairs: [number, number][] = [];
  const quarters = [25, 75, 125, 175, 225, 275, 325, 375];
  const fours = [4, 8, 12, 16, 20, 24];
  for (const r of quarters) {
    for (const m of fours) {
      pairs.push([r, m]);
    }
  }
  const fiveEndings = [5, 15, 35, 45, 55, 65, 85, 95, 105, 115, 135, 145, 165, 185, 215, 235];
  for (const r of fiveEndings) {
    pairs.push([r, 20]);
  }
  return pairs;
})();

const S2_TENTH_SIMPLIFY_PAIRS: readonly (readonly [number, number])[] = (() => {
  const pairs: [number, number][] = [];
  const fiveEndings = [15, 35, 45, 55, 65, 85, 95, 115, 135, 145, 165, 185, 215, 235, 245];
  const evens = [2, 4, 6, 8, 12, 14, 16, 18, 22, 24];
  for (const r of fiveEndings) {
    for (const m of evens) {
      const prod = r * m;
      if (prod % TEN === 0 && prod % HUNDRED !== 0) {
        pairs.push([r, m]);
      }
    }
  }
  const evenEndings = [12, 14, 16, 18, 24, 28, 32, 36, 42, 46, 54, 62, 68, 74, 86, 104, 116, 124, 136, 142, 168];
  const multFives = [5, 10, 15, 20];
  for (const r of evenEndings) {
    for (const m of multFives) {
      const prod = r * m;
      if (prod % TEN === 0 && prod % HUNDRED !== 0) {
        pairs.push([r, m]);
      }
    }
  }
  return pairs;
})();

function buildS2Question(
  rng: RngFn,
  index: number,
  skin: U5StorySkinSpec
): MathU5Stage2Question {
  const archetypes: MathU5Stage2Question['archetype'][] = [
    'pure_leading_zero',
    'trailing_zero_to_whole',
    'trailing_zero_to_tenth',
    'two_digit_multiplier',
    'general_two_decimal',
  ];
  const archetype = archetypes[index % archetypes.length];

  let rawInt = 115;
  let multiplier = 3;

  if (archetype === 'pure_leading_zero') {
    const [r, m] = pickOne(S2_PURE_LEADING_ZERO_PAIRS, rng);
    rawInt = r;
    multiplier = m;
  } else if (archetype === 'trailing_zero_to_whole') {
    const [r, m] = pickOne(S2_WHOLE_SIMPLIFY_PAIRS, rng);
    rawInt = r;
    multiplier = m;
  } else if (archetype === 'trailing_zero_to_tenth') {
    const [r, m] = pickOne(S2_TENTH_SIMPLIFY_PAIRS, rng);
    rawInt = r;
    multiplier = m;
  } else if (archetype === 'two_digit_multiplier') {
    rawInt = 114;
    multiplier = 13;
    for (let attempt = 0; attempt < 40; attempt++) {
      const r = randInt(12, 349, rng);
      if (r % TEN === 0) continue;
      const m = randInt(11, 24, rng);
      if ((r * m) % TEN === 0) continue;
      rawInt = r;
      multiplier = m;
      break;
    }
  } else {
    // 涵蓋 IEEE-754 經典案例群與中間含 0 之二位小數（如 1.15×3、0.29×7、2.06×8）
    const classicPool: readonly (readonly [number, number])[] = [
      [115, 3],
      [29, 7],
      [114, 7],
      [206, 8],
      [308, 6],
      [109, 9],
      [238, 4],
      [47, 9],
      [127, 6],
      [219, 8],
    ];
    if (rng() < 0.35) {
      const [r, m] = pickOne(classicPool, rng);
      rawInt = r;
      multiplier = m;
    } else {
      for (let attempt = 0; attempt < 40; attempt++) {
        const r = randInt(103, 489, rng);
        if (r % TEN === 0) continue;
        const m = randInt(3, 18, rng);
        if ((r * m) % TEN === 0) continue;
        rawInt = r;
        multiplier = m;
        break;
      }
    }
  }

  const product = multiplyScaledDecimal(rawInt, multiplier, HUNDRED);
  const multiplicandText = formatScaledDecimal(rawInt, HUNDRED);
  const needsLeadingZero = product.scaledProduct < HUNDRED;
  const hasTrailingZero = product.scaledProduct % TEN === 0;

  const correctOption: U5ChoiceOption = {
    value: product.formatted,
    isCorrect: true,
  };

  const primaryDistractors: U5ChoiceOption[] = [];

  // 迷思 1：補零位值遺漏 / 少數一位小數（例如 0.08 × 6 = 0.48 誤答 4.8；0.04 × 2 = 0.08 誤答 0.8）
  const oneDecimalShift = formatScaledDecimal(product.scaledProduct, TEN);
  if (isValidG4DecimalOption(oneDecimalShift)) {
    primaryDistractors.push({
      value: oneDecimalShift,
      isCorrect: false,
      misconceptionTag: 'leading_zero_omitted',
      visualEffect: 'place_value_lights',
      hintText: needsLeadingZero
        ? `${skin.hintLead}${HINT_LEADING_ZERO}`
        : `${skin.hintLead}被乘數有「兩位」小數喔！從整數積最右邊往左數兩位點上小數點！`,
    });
  }

  // 迷思 2：忘記點小數點（放大 100 倍）
  const forgotDotVal = String(product.scaledProduct);
  if (isValidG4DecimalOption(forgotDotVal)) {
    primaryDistractors.push({
      value: forgotDotVal,
      isCorrect: false,
      misconceptionTag: 'forgot_decimal_point',
      visualEffect: 'beaker_overflow',
      hintText: `${skin.hintLead}${HINT_FORGOT_DECIMAL}`,
    });
  }

  // 迷思 3：先把尾零畫掉才點小數點（僅於積末尾有 0 時生成，且嚴格維持 <= 2 位小數）
  if (hasTrailingZero) {
    const trimmedEarlyScaled = product.scaledProduct / TEN;
    const trimmedEarlyVal = formatScaledDecimal(trimmedEarlyScaled, HUNDRED);
    if (isValidG4DecimalOption(trimmedEarlyVal)) {
      primaryDistractors.push({
        value: trimmedEarlyVal,
        isCorrect: false,
        misconceptionTag: 'trim_zero_before_dot',
        visualEffect: 'gauge_dot_then_trim',
        hintText: `${skin.hintLead}${HINT_TRIM_ZERO_FIRST}`,
      });
    }
    if (product.scaledProduct % HUNDRED === 0) {
      const trimmedTwoZerosVal = formatScaledDecimal(product.scaledProduct / HUNDRED, HUNDRED);
      if (isValidG4DecimalOption(trimmedTwoZerosVal)) {
        primaryDistractors.push({
          value: trimmedTwoZerosVal,
          isCorrect: false,
          misconceptionTag: 'trim_zero_before_dot',
          visualEffect: 'gauge_dot_then_trim',
          hintText: `${skin.hintLead}${HINT_TRIM_ZERO_FIRST}`,
        });
      }
    }
  }

  // 迷思 4：純小數十分位 0 誤插於兩數字之間（例如 0.48 誤寫成 4.08）
  if (needsLeadingZero && product.scaledProduct >= TEN) {
    const tensD = Math.floor(product.scaledProduct / TEN);
    const onesD = product.scaledProduct % TEN;
    const misplacedZeroVal = formatScaledDecimal(tensD * HUNDRED + onesD, HUNDRED);
    if (isValidG4DecimalOption(misplacedZeroVal)) {
      primaryDistractors.push({
        value: misplacedZeroVal,
        isCorrect: false,
        misconceptionTag: 'leading_zero_omitted',
        visualEffect: 'place_value_lights',
        hintText: `${skin.hintLead}${HINT_LEADING_ZERO}`,
      });
    }
  }

  const fallbackOffsets = [10, -10, 100, -100, 1, -1, 20, 5, 30, 110, 12];
  const fallbackDistractors: U5ChoiceOption[] = [];
  for (const delta of fallbackOffsets) {
    const candScaled = product.scaledProduct + delta;
    if (candScaled <= 0) continue;
    const val = formatScaledDecimal(candScaled, HUNDRED);
    if (isValidG4DecimalOption(val)) {
      fallbackDistractors.push({
        value: val,
        isCorrect: false,
        misconceptionTag: 'calc_slip',
        visualEffect: 'place_value_lights',
        hintText: `${skin.hintLead}${HINT_CALC_SLIP}`,
      });
    }
  }

  const options = buildUniqueChoiceOptions(
    correctOption,
    primaryDistractors,
    fallbackDistractors,
    rng,
    (o) => o.value,
    4
  );

  return {
    id: `u5-s2-${rawInt}x${multiplier}-${index}`,
    signature: `s2:${rawInt}x${multiplier}`,
    skinId: skin.id,
    archetype,
    contextTitle: skin.s2Title,
    storyText: skin.s2Story(multiplicandText, multiplier),
    unitLabel: skin.s2UnitLabel,
    rawInt,
    scale: HUNDRED,
    multiplicandText,
    multiplier,
    scaledProduct: product.scaledProduct,
    unsimplifiedText: product.unsimplified,
    answerText: product.formatted,
    needsLeadingZero,
    hasTrailingZero,
    options,
  };
}

export function generateMathU5Stage2Round(options: U5RoundOptions = {}): MathU5Stage2Question[] {
  const { rng = Math.random, prevSignatures, storage } = options;
  const skinSchedule = buildStorySkinSchedule(U5_STORY_SKINS, 5, rng);
  return generateFreshProcedural<MathU5Stage2Question>({
    deckKey: 'g4s2_math_u5_s2',
    semesterId: 'g4s2',
    count: 5,
    rng,
    prevSignatures,
    storage,
    maxAttemptsPerItem: 28,
    generator: (r, idx) => buildS2Question(r, idx, skinSchedule[idx]),
    getSignature: (q) => q.signature,
  });
}

// ======================== S3：小數點位置雷達（不重算秒定小數點） ========================

const S3_TRAILING_PAIRS: readonly (readonly [number, number])[] = (() => {
  const pairs: [number, number][] = [];
  const evenBases = [12, 14, 16, 18, 24, 26, 28, 32, 34, 36, 38, 42, 44, 46, 48, 52, 56, 64, 72, 84];
  const multFives = [5, 10, 15, 20];
  for (const b of evenBases) {
    for (const m of multFives) {
      pairs.push([b, m]);
    }
  }
  const fiveBases = [15, 25, 35, 45, 55, 65, 75, 85, 95, 115, 125, 135, 145];
  const evenMults = [4, 6, 8, 12, 14, 16, 18, 22, 24];
  for (const b of fiveBases) {
    for (const m of evenMults) {
      pairs.push([b, m]);
    }
  }
  return pairs;
})();

const S3_LEADING_ZERO_PAIRS: readonly (readonly [number, number])[] = (() => {
  const pairs: [number, number][] = [];
  for (let b = 3; b <= 9; b++) {
    for (let m = 4; m <= 24; m++) {
      const prod = b * m;
      if (prod >= 12 && prod < HUNDRED && prod % TEN !== 0) {
        pairs.push([b, m]);
      }
    }
  }
  for (const b of [11, 12, 13, 14, 16, 17, 18, 19]) {
    for (let m = 2; m <= 8; m++) {
      const prod = b * m;
      if (prod < HUNDRED && prod % TEN !== 0) {
        pairs.push([b, m]);
      }
    }
  }
  return pairs;
})();

function buildS3Question(rng: RngFn, index: number): MathU5Stage3Question {
  const archetypes: MathU5Stage3Question['archetype'][] = [
    'tenths_trailing_zero',
    'hundredths_trailing_zero',
    'hundredths_leading_zero',
    'tenths_general',
    'hundredths_general',
  ];
  const archetype = archetypes[index % archetypes.length];

  let baseInt = 36;
  let multiplier = 15;
  let targetScale: DecimalScale = TEN;

  if (archetype === 'tenths_trailing_zero') {
    const [b, m] = pickOne(S3_TRAILING_PAIRS, rng);
    baseInt = b;
    multiplier = m;
    targetScale = TEN;
  } else if (archetype === 'hundredths_trailing_zero') {
    const [b, m] = pickOne(S3_TRAILING_PAIRS, rng);
    baseInt = b;
    multiplier = m;
    targetScale = HUNDRED;
  } else if (archetype === 'hundredths_leading_zero') {
    const [b, m] = pickOne(S3_LEADING_ZERO_PAIRS, rng);
    baseInt = b;
    multiplier = m;
    targetScale = HUNDRED;
  } else if (archetype === 'tenths_general') {
    targetScale = TEN;
    baseInt = 24;
    multiplier = 13;
    for (let attempt = 0; attempt < 40; attempt++) {
      const b = randInt(12, 189, rng);
      if (b % TEN === 0) continue;
      const m = randInt(11, 24, rng);
      if ((b * m) % TEN === 0) continue;
      baseInt = b;
      multiplier = m;
      break;
    }
  } else {
    targetScale = HUNDRED;
    baseInt = 124;
    multiplier = 13;
    for (let attempt = 0; attempt < 40; attempt++) {
      const b = randInt(14, 249, rng);
      if (b % TEN === 0) continue;
      const m = randInt(11, 24, rng);
      if ((b * m) % TEN === 0) continue;
      baseInt = b;
      multiplier = m;
      break;
    }
  }

  const product = multiplyScaledDecimal(baseInt, multiplier, targetScale);
  const intProduct = product.scaledProduct;
  const targetMultiplicandText = formatScaledDecimal(baseInt, targetScale);
  const hasTrailingZero = intProduct % TEN === 0;
  const needsLeadingZero = targetScale === HUNDRED && intProduct < HUNDRED;

  const correctOption: U5ChoiceOption = {
    value: product.formatted,
    isCorrect: true,
  };

  const primaryDistractors: U5ChoiceOption[] = [];

  // 迷思 1：忘記點小數點（直接選整數積）
  const forgotDotVal = String(intProduct);
  if (isValidG4DecimalOption(forgotDotVal)) {
    primaryDistractors.push({
      value: forgotDotVal,
      isCorrect: false,
      misconceptionTag: 'forgot_decimal_point',
      visualEffect: 'beaker_overflow',
      hintText: HINT_FORGOT_DECIMAL,
    });
  }

  // 迷思 2：先畫掉尾零再數小數位（僅於 intProduct 尾數為 0）
  if (hasTrailingZero) {
    const trimmedVal = formatScaledDecimal(intProduct / TEN, targetScale);
    if (isValidG4DecimalOption(trimmedVal)) {
      primaryDistractors.push({
        value: trimmedVal,
        isCorrect: false,
        misconceptionTag: 'trim_zero_before_dot',
        visualEffect: 'gauge_dot_then_trim',
        hintText: HINT_TRIM_ZERO_FIRST,
      });
    }
  }

  // 迷思 3：小數位數數錯（一位與二位互換）
  const altScale: DecimalScale = targetScale === TEN ? HUNDRED : TEN;
  const altShiftVal = formatScaledDecimal(intProduct, altScale);
  if (isValidG4DecimalOption(altShiftVal)) {
    primaryDistractors.push({
      value: altShiftVal,
      isCorrect: false,
      misconceptionTag: needsLeadingZero
        ? 'leading_zero_omitted'
        : hasTrailingZero && targetScale === TEN
          ? 'trim_zero_before_dot'
          : 'leading_zero_omitted',
      visualEffect: needsLeadingZero ? 'place_value_lights' : 'gauge_dot_then_trim',
      hintText: needsLeadingZero
        ? HINT_LEADING_ZERO
        : targetScale === TEN
          ? '再數一次被乘數的小數位！它只有「一位」小數，所以只需從右邊數一位點上小數點。'
          : '再數一次被乘數的小數位！它有「兩位」小數，要從右邊數兩位點上小數點喔。',
    });
  }

  // 迷思 4：兩位數積誤把 0 插在中間（如 0.96 -> 9.06）
  if (needsLeadingZero && intProduct >= TEN && intProduct < HUNDRED) {
    const tensD = Math.floor(intProduct / TEN);
    const onesD = intProduct % TEN;
    const midZeroVal = formatScaledDecimal(tensD * HUNDRED + onesD, HUNDRED);
    if (isValidG4DecimalOption(midZeroVal)) {
      primaryDistractors.push({
        value: midZeroVal,
        isCorrect: false,
        misconceptionTag: 'leading_zero_omitted',
        visualEffect: 'place_value_lights',
        hintText: HINT_LEADING_ZERO,
      });
    }
  }

  // 迷思 5：往反方向放大 10 倍，或進一步尾零誤縮（皆嚴格保持 <= 2 位小數）
  const fallbackDistractors: U5ChoiceOption[] = [];
  if (intProduct % HUNDRED === 0) {
    const doubleTrimVal = formatScaledDecimal(intProduct / HUNDRED, HUNDRED);
    if (isValidG4DecimalOption(doubleTrimVal)) {
      fallbackDistractors.push({
        value: doubleTrimVal,
        isCorrect: false,
        misconceptionTag: 'trim_zero_before_dot',
        visualEffect: 'gauge_dot_then_trim',
        hintText: HINT_TRIM_ZERO_FIRST,
      });
    }
  }
  if (intProduct % TEN === 0) {
    const extraShiftVal = formatScaledDecimal(intProduct / TEN, HUNDRED);
    if (isValidG4DecimalOption(extraShiftVal)) {
      fallbackDistractors.push({
        value: extraShiftVal,
        isCorrect: false,
        misconceptionTag: 'trim_zero_before_dot',
        visualEffect: 'gauge_dot_then_trim',
        hintText: HINT_TRIM_ZERO_FIRST,
      });
    }
  }
  const amp10Val = String(intProduct * TEN);
  if (isValidG4DecimalOption(amp10Val)) {
    fallbackDistractors.push({
      value: amp10Val,
      isCorrect: false,
      misconceptionTag: 'forgot_decimal_point',
      visualEffect: 'beaker_overflow',
      hintText: '被乘數是小數，乘出來的結果應該比整數積「更小」，而不是放大 10 倍喔！',
    });
  }
  const amp100Val = String(intProduct * HUNDRED);
  if (isValidG4DecimalOption(amp100Val)) {
    fallbackDistractors.push({
      value: amp100Val,
      isCorrect: false,
      misconceptionTag: 'forgot_decimal_point',
      visualEffect: 'beaker_overflow',
      hintText: HINT_FORGOT_DECIMAL,
    });
  }

  const options = buildUniqueChoiceOptions(
    correctOption,
    primaryDistractors,
    fallbackDistractors,
    rng,
    (o) => o.value,
    4
  );

  return {
    id: `u5-s3-${baseInt}x${multiplier}-s${targetScale}-${index}`,
    signature: `s3:${baseInt}x${multiplier}:s${targetScale}`,
    archetype,
    baseInt,
    multiplier,
    intProduct,
    targetScale,
    targetMultiplicandText,
    scaledProduct: intProduct,
    unsimplifiedText: product.unsimplified,
    answerText: product.formatted,
    hasTrailingZero,
    needsLeadingZero,
    options,
  };
}

export function generateMathU5Stage3Round(options: U5RoundOptions = {}): MathU5Stage3Question[] {
  const { rng = Math.random, prevSignatures, storage } = options;
  return generateFreshProcedural<MathU5Stage3Question>({
    deckKey: 'g4s2_math_u5_s3',
    semesterId: 'g4s2',
    count: 5,
    rng,
    prevSignatures,
    storage,
    maxAttemptsPerItem: 28,
    generator: (r, idx) => buildS3Question(r, idx),
    getSignature: (q) => q.signature,
  });
}

// ======================== S4：小數數線起跑線（SVG 互動數線標示） ========================

const S4_TENTHS_STARTS: readonly number[] = [0, 10, 20, 30];
const S4_HUNDREDTHS_STARTS: readonly number[] = [0, 10, 20, 30, 50, 120, 140, 210, 250];
const S4_MINOR_TICKS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19];

const S4_JUMP_PAIRS: readonly (readonly [number, number])[] = (() => {
  const pairs: [number, number][] = [];
  for (let step = 2; step <= 9; step++) {
    for (let mult = 2; mult <= 9; mult++) {
      const target = step * mult;
      if (target >= 4 && target <= 20) {
        pairs.push([step, mult]);
      }
    }
  }
  return pairs;
})();

const S4_CROSS_TEN_JUMP_PAIRS: readonly (readonly [number, number])[] = S4_JUMP_PAIRS.filter(
  ([step, mult]) => step * mult >= 11 && step * mult <= 20
);

function buildS4Question(
  rng: RngFn,
  index: number,
  skin: U5StorySkinSpec
): MathU5Stage4Question {
  // 0: 十分位定位；1: 百分位定位；2: 十分位倍數跳步；3: 百分位倍數跳步；4: 跨大格倍數跳步（十分位／百分位交替）
  if (index === 0 || index === 1) {
    const scale: DecimalScale = index === 0 ? TEN : HUNDRED;
    const startScaled =
      scale === TEN ? pickOne(S4_TENTHS_STARTS, rng) : pickOne(S4_HUNDREDTHS_STARTS, rng);
    const targetTick = pickOne(S4_MINOR_TICKS, rng);
    const targetScaled = startScaled + targetTick;
    const targetText = formatScaledDecimal(targetScaled, scale);
    const majorLabels: [string, string, string] = [
      formatScaledDecimal(startScaled, scale),
      formatScaledDecimal(startScaled + TEN, scale),
      formatScaledDecimal(startScaled + 20, scale),
    ];
    const unitLabel = scale === TEN ? '公里' : '公尺';
    const storyText =
      scale === TEN
        ? skin.s4LocateTenths(targetText)
        : skin.s4LocateHundredths(targetText);

    return {
      id: `u5-s4-loc-s${scale}-${startScaled}-${targetTick}-${index}`,
      signature: `s4:loc:s${scale}:${startScaled}:${targetTick}`,
      skinId: skin.id,
      mode: 'direct_locate',
      scale,
      startScaled,
      totalTicks: 20,
      targetTick,
      targetScaled,
      targetText,
      majorLabels,
      stepSizeLabel: scale === TEN ? '0.1' : '0.01',
      majorStepLabel: scale === TEN ? '1' : '0.1',
      storyText,
      unitLabel,
    };
  }

  // 等距倍數跳步（strictly decimal × positive integer，起點皆為 0）
  const scale: DecimalScale =
    index === 2 ? TEN : index === 3 ? HUNDRED : rng() < 0.5 ? TEN : HUNDRED;
  const pool = index === 4 ? S4_CROSS_TEN_JUMP_PAIRS : S4_JUMP_PAIRS;
  const [stepRawInt, multiplier] = pickOne(pool, rng);
  const targetTick = stepRawInt * multiplier;
  const product = multiplyScaledDecimal(stepRawInt, multiplier, scale);
  const stepDecimalText = formatScaledDecimal(stepRawInt, scale);
  const majorLabels: [string, string, string] = [
    '0',
    formatScaledDecimal(TEN, scale),
    formatScaledDecimal(20, scale),
  ];
  const unitLabel = scale === TEN ? '公里' : '公尺';
  const storyText =
    scale === TEN
      ? skin.s4JumpTenths(stepDecimalText, multiplier)
      : skin.s4JumpHundredths(stepDecimalText, multiplier);

  return {
    id: `u5-s4-jump-s${scale}-${stepRawInt}x${multiplier}-${index}`,
    signature: `s4:jump:s${scale}:${stepRawInt}x${multiplier}`,
    skinId: skin.id,
    mode: 'equal_jumps',
    scale,
    startScaled: 0,
    totalTicks: 20,
    targetTick,
    targetScaled: targetTick,
    targetText: product.formatted,
    majorLabels,
    stepSizeLabel: scale === TEN ? '0.1' : '0.01',
    majorStepLabel: scale === TEN ? '1' : '0.1',
    stepRawInt,
    stepDecimalText,
    multiplier,
    storyText,
    unitLabel,
  };
}

export function generateMathU5Stage4Round(options: U5RoundOptions = {}): MathU5Stage4Question[] {
  const { rng = Math.random, prevSignatures, storage } = options;
  const skinSchedule = buildStorySkinSchedule(U5_STORY_SKINS, 5, rng);
  return generateFreshProcedural<MathU5Stage4Question>({
    deckKey: 'g4s2_math_u5_s4',
    semesterId: 'g4s2',
    count: 5,
    rng,
    prevSignatures,
    storage,
    maxAttemptsPerItem: 28,
    generator: (r, idx) => buildS4Question(r, idx, skinSchedule[idx]),
    getSignature: (q) => q.signature,
  });
}

/** 取得 S4 數線錯題之溫和引導文案（嚴格不劇透正解） */
export function getMathU5Stage4MistakeHint(
  question: MathU5Stage4Question,
  selectedTick: number
): string {
  const skin = U5_SKIN_MAP[question.skinId];
  const baseScaleHint =
    question.scale === TEN
      ? '先看兩大數字間平分 10 格，每小格是 0.1 喔。'
      : '先看兩 0.1 標記間平分 10 格，每小格是 0.01 喔。';

  if (question.mode === 'equal_jumps' && question.stepDecimalText && question.multiplier) {
    if (selectedTick === question.stepRawInt) {
      return `${skin.hintLead}那是只前進 1 次（${question.stepDecimalText}）的位置喔！要連續前進 ${question.multiplier} 次，${baseScaleHint}`;
    }
    const direction = selectedTick < question.targetTick ? '往右多數幾格' : '往左退回幾格';
    return `${skin.hintLead}${baseScaleHint}從 0 每次跳 ${question.stepRawInt} 小格、共跳 ${question.multiplier} 次，試著${direction}看看！`;
  }

  const direction = selectedTick < question.targetTick ? '再往右數數看' : '再往左檢查一下';
  return `${skin.hintLead}${baseScaleHint}看亮燈的 10 等分刻度，從大數字一格格數，${direction}！`;
}

// ======================== S5：補給站兩步驟任務（小數乘法＋加減應用） ========================

function buildS5Question(
  rng: RngFn,
  index: number,
  skin: U5StorySkinSpec
): MathU5Stage5Question {
  // 0: sub(2位小數), 1: add(1位小數), 2: sub(1位小數), 3: add(2位小數), 4: sub(2位小數)
  const op: 'add' | 'sub' = index === 1 || index === 3 ? 'add' : 'sub';
  const unitScale: DecimalScale = index === 1 || index === 2 ? TEN : HUNDRED;

  let unitRawInt = unitScale === TEN ? 15 : 125;
  let multiplier = 6;
  let step1Centis = unitScale === TEN ? unitRawInt * multiplier * TEN : unitRawInt * multiplier;
  let secondCentis = 240;

  if (index === 0 && rng() < 0.25) {
    // 保留規格經典原型族群（不限死單一數字，搭配其他高頻變體）
    const classicSub: readonly (readonly [number, number, number])[] = [
      [125, 6, 240],
      [145, 4, 190],
      [175, 4, 235],
      [225, 4, 340],
      [135, 6, 260],
      [115, 8, 350],
    ];
    const [r, m, s] = pickOne(classicSub, rng);
    unitRawInt = r;
    multiplier = m;
    step1Centis = r * m;
    secondCentis = s;
  } else {
    for (let attempt = 0; attempt < 40; attempt++) {
      const candidateRaw =
        unitScale === TEN ? randInt(12, 48, rng) : randInt(35, 285, rng);
      if (candidateRaw % TEN === 0) continue;
      const candidateMult = randInt(3, 12, rng);
      const s1Centis =
        unitScale === TEN ? candidateRaw * candidateMult * TEN : candidateRaw * candidateMult;

      let candidateSecond: number;
      if (op === 'sub') {
        const minSecond = Math.max(40, Math.floor((s1Centis * 20) / HUNDRED));
        const maxSecond = Math.floor((s1Centis * 72) / HUNDRED);
        if (maxSecond <= minSecond + 20) continue;
        // 混合一位小數（10 的倍數）與二位小數，訓練對齊小數點加減
        const rawSecond = randInt(minSecond, maxSecond, rng);
        candidateSecond =
          unitScale === TEN || rng() < 0.45 ? Math.floor(rawSecond / TEN) * TEN : rawSecond;
        if (candidateSecond <= 0 || candidateSecond % HUNDRED === 0) continue;
        if (s1Centis - candidateSecond < 25) continue;
      } else {
        const rawSecond = randInt(65, 485, rng);
        candidateSecond =
          unitScale === TEN && rng() < 0.5 ? Math.floor(rawSecond / TEN) * TEN : rawSecond;
        if (candidateSecond <= 0 || candidateSecond % HUNDRED === 0) continue;
      }

      unitRawInt = candidateRaw;
      multiplier = candidateMult;
      step1Centis = s1Centis;
      secondCentis = candidateSecond;
      break;
    }
  }

  const finalCentis = op === 'sub' ? step1Centis - secondCentis : step1Centis + secondCentis;
  const unitDecimalText = formatScaledDecimal(unitRawInt, unitScale);
  const step1Formatted = formatScaledDecimal(step1Centis, HUNDRED);
  const secondFormatted = formatScaledDecimal(secondCentis, HUNDRED);
  const answerText = formatScaledDecimal(finalCentis, HUNDRED);

  const contextTitle = op === 'sub' ? skin.s5SubTitle : skin.s5AddTitle;
  const unitLabel = op === 'sub' ? skin.s5SubUnitLabel : skin.s5AddUnitLabel;
  const step1Label = op === 'sub' ? skin.s5SubStep1Label : skin.s5AddStep1Label;
  const step2Label = op === 'sub' ? skin.s5SubStep2Label : skin.s5AddStep2Label;
  const storyText =
    op === 'sub'
      ? skin.s5SubStory(unitDecimalText, multiplier, secondFormatted)
      : skin.s5AddStory(unitDecimalText, multiplier, secondFormatted);

  const correctOption: U5ChoiceOption = {
    value: answerText,
    isCorrect: true,
  };

  const primaryDistractors: U5ChoiceOption[] = [];

  // 迷思 1：第二步加減方向顛倒
  const oppositeCentis = op === 'sub' ? step1Centis + secondCentis : step1Centis - secondCentis;
  if (oppositeCentis > 0) {
    const oppVal = formatScaledDecimal(oppositeCentis, HUNDRED);
    if (isValidG4DecimalOption(oppVal)) {
      primaryDistractors.push({
        value: oppVal,
        isCorrect: false,
        misconceptionTag: 'wrong_second_op',
        visualEffect: 'two_step_gate_pulse',
        hintText:
          op === 'sub'
            ? `${skin.hintLead}題目問用掉後「還剩多少」，第二步應該用減法，不是相加喔！`
            : `${skin.hintLead}題目問加上原本「一共有多少」，第二步應該用加法，不是相減喔！`,
      });
    }
  }

  // 迷思 2：只算完第一步小數乘法，忘記第二步加減
  if (isValidG4DecimalOption(step1Formatted)) {
    primaryDistractors.push({
      value: step1Formatted,
      isCorrect: false,
      misconceptionTag: 'stopped_at_step1',
      visualEffect: 'two_step_gate_pulse',
      hintText: `${skin.hintLead}你算出了第一步乘法總量，別忘了還要完成第二步的加減任務喔！`,
    });
  }

  // 迷思 3：忘記點小數點（或少點一位小數）
  const shiftedRight = formatScaledDecimal(finalCentis, TEN);
  if (isValidG4DecimalOption(shiftedRight)) {
    primaryDistractors.push({
      value: shiftedRight,
      isCorrect: false,
      misconceptionTag: 'forgot_decimal_point',
      visualEffect: 'beaker_overflow',
      hintText: `${skin.hintLead}${HINT_FORGOT_DECIMAL}`,
    });
  }

  // 迷思 4：末尾 0 處理失誤（若 finalCentis 尾數為 0）
  if (finalCentis % TEN === 0) {
    const earlyTrimVal = formatScaledDecimal(finalCentis / TEN, HUNDRED);
    if (isValidG4DecimalOption(earlyTrimVal)) {
      primaryDistractors.push({
        value: earlyTrimVal,
        isCorrect: false,
        misconceptionTag: 'trim_zero_before_dot',
        visualEffect: 'gauge_dot_then_trim',
        hintText: `${skin.hintLead}${HINT_TRIM_ZERO_FIRST}`,
      });
    }
  }

  const fallbackOffsets = [100, -100, 10, -10, 50, -50, 20, -20, 5, 110, 200];
  const fallbackDistractors: U5ChoiceOption[] = [];
  for (const delta of fallbackOffsets) {
    const cand = finalCentis + delta;
    if (cand <= 0) continue;
    const val = formatScaledDecimal(cand, HUNDRED);
    if (isValidG4DecimalOption(val)) {
      fallbackDistractors.push({
        value: val,
        isCorrect: false,
        misconceptionTag: 'calc_slip',
        visualEffect: 'place_value_lights',
        hintText: `${skin.hintLead}再檢查一次第一步乘法與第二步小數點有沒有上下對齊喔！`,
      });
    }
  }

  const options = buildUniqueChoiceOptions(
    correctOption,
    primaryDistractors,
    fallbackDistractors,
    rng,
    (o) => o.value,
    4
  );

  return {
    id: `u5-s5-${unitRawInt}s${unitScale}x${multiplier}-${op}-${secondCentis}-${index}`,
    signature: `s5:${unitRawInt}s${unitScale}x${multiplier}:${op}:${secondCentis}`,
    skinId: skin.id,
    contextTitle,
    storyText,
    unitLabel,
    step1Label,
    step2Label,
    unitRawInt,
    unitScale,
    unitDecimalText,
    multiplier,
    step1Centis,
    step1Formatted,
    secondOp: op,
    secondCentis,
    secondFormatted,
    finalCentis,
    answerText,
    options,
  };
}

export function generateMathU5Stage5Round(options: U5RoundOptions = {}): MathU5Stage5Question[] {
  const { rng = Math.random, prevSignatures, storage } = options;
  const skinSchedule = buildStorySkinSchedule(U5_STORY_SKINS, 5, rng);
  return generateFreshProcedural<MathU5Stage5Question>({
    deckKey: 'g4s2_math_u5_s5',
    semesterId: 'g4s2',
    count: 5,
    rng,
    prevSignatures,
    storage,
    maxAttemptsPerItem: 28,
    generator: (r, idx) => buildS5Question(r, idx, skinSchedule[idx]),
    getSignature: (q) => q.signature,
  });
}
