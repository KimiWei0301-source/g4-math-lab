/**
 * 康軒四下（g4s2）數學第 2 單元《四邊形》純 TypeScript 題庫、幾何驗算與 Manifest 引擎
 * - 零 React runtime 匯入、零語音依賴
 * - 嚴守 108 課綱 S-4-5（垂直與平行）、S-4-8（特殊四邊形與包含關係）、S-4-6（全等圖形）
 * - 嚴禁混入五年級 S-5-1（內角和與對角線證明）、S-5-2（平行四邊形與梯形面積公式）、S-5-4（線對稱軸推論）
 * - 全程使用整數向量外積與內積驗算，零浮點誤差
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
import { buildStorySkinSchedule } from '../../utils/g4s2MathStorySkins';

export const G4S2_MATH_U2_ID = 'g4s2_math_u2' as const;

export type U2StorySkinId =
  | 'block_craft'
  | 'court_tactics'
  | 'dino_museum'
  | 'detective_case';

export const U2_STORY_SKIN_IDS: readonly U2StorySkinId[] = [
  'block_craft',
  'court_tactics',
  'dino_museum',
  'detective_case',
] as const;

interface U2StorySkinSpec {
  readonly id: U2StorySkinId;
  readonly worldLabel: string;
  readonly hintLead: string;
  readonly s1PerpScenario: string;
  readonly s1CommonPerpScenario: string;
  readonly s1DistPickScenario: string;
  readonly s1DistValScenario: string;
  readonly s2Scenario: string;
  readonly s2Prompt: string;
  readonly s3Scenario: (condLabel: string) => string;
  readonly s4Scenario: (quadLabel: string) => string;
  readonly s5Scenario: (targetLabel: string) => string;
  readonly s5Prompt: (targetLabel: string) => string;
}

const U2_STORY_SKINS: readonly U2StorySkinSpec[] = [
  {
    id: 'block_craft',
    worldLabel: '方塊建築工坊',
    hintLead: '檢查方塊地磚時，',
    s1PerpScenario: '方塊建築工坊鋪設基地地磚，找出相交成 90° 直角的標線。',
    s1CommonPerpScenario: '紅石基準線穿過四條方塊地磚線，找出同時垂直紅線而平行的兩條！',
    s1DistPickScenario: '基地兩條平行地磚邊之間畫了四條測距線，哪條是真實距離？',
    s1DistValScenario: '平行方塊通道左端量好垂直與斜線長，右端垂直距離是幾公尺？',
    s2Scenario: '方塊建築工坊搬來一塊轉斜的地磚建材，觀察角與邊的記號吧！',
    s2Prompt: '觀察方塊建材上的直角方框、等長短線與平行箭頭，它是哪種四邊形？',
    s3Scenario: (cond) => `方塊工坊要挑選「${cond}」的基地地磚建材！`,
    s4Scenario: (quad) => `工坊將這塊「${quad}」方塊板沿紅線剪開，準備鋪在基地兩側。`,
    s5Scenario: (target) => `方塊工坊要蓋「${target}」基地地基，A、B、C 三角已定位！`,
    s5Prompt: (target) => `在 8×6 工坊格點中點出第 4 頂點 D，連成一個「${target}」！`,
  },
  {
    id: 'court_tactics',
    worldLabel: '球類戰術板',
    hintLead: '對照球場戰術線時，',
    s1PerpScenario: '排球與籃球戰術板正在畫邊線，找出相交成 90° 直角的兩條線。',
    s1CommonPerpScenario: '羽球場中線垂直穿過四條線，找出同時垂直紅線而平行的兩條！',
    s1DistPickScenario: '球場兩條平行底線間拉了四條測量繩，哪條才是最短真實距離？',
    s1DistValScenario: '平行邊線左邊量得垂直與斜線長，移到右邊量垂直距離是幾公尺？',
    s2Scenario: '排球與羽球戰術板標出一塊斜放戰術區，快辨認它的形狀吧！',
    s2Prompt: '觀察戰術區塊上的直角方框、等長短線與平行箭頭，它是哪種四邊形？',
    s3Scenario: (cond) => `球類戰術板要圈出「${cond}」的發球區與禁區圖形！`,
    s4Scenario: (quad) => `教練將「${quad}」戰術區沿紅色對角線切開，分成兩組站位區。`,
    s5Scenario: (target) => `籃球與排球戰術板要畫「${target}」禁區，A、B、C 三點已標好！`,
    s5Prompt: (target) => `在 8×6 戰術格點中點出第 4 頂點 D，連成一個「${target}」！`,
  },
  {
    id: 'dino_museum',
    worldLabel: '恐龍化石展館',
    hintLead: '觀察化石展台時，',
    s1PerpScenario: '恐龍化石展館設計玻璃護欄，請找出相交成 90° 直角的兩條線。',
    s1CommonPerpScenario: '展館基準紅線穿過四條展台線，找出同時垂直紅線而平行的兩條！',
    s1DistPickScenario: '化石步道兩條平行護欄間有四條量尺線，哪條代表真實距離？',
    s1DistValScenario: '恐龍展廳兩條平行線左端量好長度，右端垂直距離會是幾公尺？',
    s2Scenario: '恐龍化石展館新運來一座斜放展示台，幫它貼上正確形狀牌！',
    s2Prompt: '觀察化石展台上的直角方框、等長短線與平行箭頭，它是哪種四邊形？',
    s3Scenario: (cond) => `恐龍化石展館要挑選「${cond}」的玻璃展示櫃底座！`,
    s4Scenario: (quad) => `展館將這片「${quad}」化石展板沿紅線一刀剪開，擺放兩件標本。`,
    s5Scenario: (target) => `恐龍展館要圍出「${target}」化石展台，A、B、C 三角已打釘！`,
    s5Prompt: (target) => `在 8×6 展館格點中點出第 4 頂點 D，連成一個「${target}」！`,
  },
  {
    id: 'detective_case',
    worldLabel: '小小偵探事務所',
    hintLead: '核對偵探線索時，',
    s1PerpScenario: '小小偵探事務所比對地圖線索，找出相交成 90° 直角的兩條線。',
    s1CommonPerpScenario: '紅色基準線穿過四條線索線，找出同時垂直紅線而平行的兩條！',
    s1DistPickScenario: '兩條平行封鎖線間畫了四條測距線，偵探該量哪條才是真距離？',
    s1DistValScenario: '平行線索道左邊量好垂直與斜線長，右邊垂直距離會是幾公尺？',
    s2Scenario: '小小偵探收到一張轉斜的幾何證物卡，快依記號查清它的身分！',
    s2Prompt: '依證物圖上的直角方框、等長短線與平行箭頭，指認它是哪種四邊形？',
    s3Scenario: (cond) => `小小偵探依「${cond}」線索，指認所有符合的四邊形！`,
    s4Scenario: (quad) => `偵探把「${quad}」藏寶紙沿紅色對角線剪開，比對兩塊三角形！`,
    s5Scenario: (target) => `小小偵探要在地圖圍出「${target}」封鎖線，A、B、C 三點已鎖定！`,
    s5Prompt: (target) => `在 8×6 偵探格點中點出第 4 頂點 D，連成一個「${target}」！`,
  },
] as const;

const U2_SKIN_MAP: Readonly<Record<U2StorySkinId, U2StorySkinSpec>> = {
  block_craft: U2_STORY_SKINS[0],
  court_tactics: U2_STORY_SKINS[1],
  dino_museum: U2_STORY_SKINS[2],
  detective_case: U2_STORY_SKINS[3],
};

export const U2_ROTATION_ANGLES = [0, 15, 30, 45] as const;
export type U2RotationDeg = (typeof U2_ROTATION_ANGLES)[number];

export const U2_GRID_COLS = 8 as const;
export const U2_GRID_ROWS = 6 as const;

export type U2QuadKind = 'square' | 'rectangle' | 'parallelogram' | 'rhombus' | 'trapezoid';

export const U2_QUAD_ORDER: readonly U2QuadKind[] = [
  'square',
  'rectangle',
  'parallelogram',
  'rhombus',
  'trapezoid',
] as const;

export const U2_QUAD_LABELS: Readonly<Record<U2QuadKind, string>> = {
  square: '正方形',
  rectangle: '長方形',
  parallelogram: '平行四邊形',
  rhombus: '菱形',
  trapezoid: '梯形',
};

export type U2VisualCue =
  | 'none'
  | 'turf_calibration_glow'
  | 'measure_line_bend_retract'
  | 'parallel_pair_flash'
  | 'fence_corner_flash'
  | 'diagonal_split_pulse';

export type U2MisconceptionTag =
  | 'rotated_square_as_rhombus'
  | 'slanted_parallel_distance'
  | 'parallelogram_vs_trapezoid'
  | 'square_missing_in_rectangle'
  | 'perpendicular_angle_check'
  | 'parallel_common_perp_check'
  | 'quad_property_check'
  | 'diagonal_congruence_check'
  | 'grid_collinear_or_concave'
  | 'grid_wrong_quad_type';

export const U2_MISCONCEPTION_GUIDANCE: Readonly<
  Record<
    'rotated_square_as_rhombus' | 'slanted_parallel_distance' | 'parallelogram_vs_trapezoid' | 'square_missing_in_rectangle',
    { hint: string; visualCue: U2VisualCue }
  >
> = {
  rotated_square_as_rhombus: {
    hint: '把頭歪一下看看四個角落的直角記號！四邊等長又有四個直角，它還是正方形喔。',
    visualCue: 'turf_calibration_glow',
  },
  slanted_parallel_distance: {
    hint: '量兩條平行線之間的距離時，尺要跟平行線「垂直」擺放，才是最短的真實距離喔！',
    visualCue: 'measure_line_bend_retract',
  },
  parallelogram_vs_trapezoid: {
    hint: '數數看有「幾雙」對邊互相平行：只有一雙是梯形，兩雙都是平行四邊形家族喔。',
    visualCue: 'parallel_pair_flash',
  },
  square_missing_in_rectangle: {
    hint: '正方形的條件最嚴格，它同時符合長方形、菱形和平行四邊形的所有條件喔！',
    visualCue: 'fence_corner_flash',
  },
};

export const G4S2_MATH_U2_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '2-1',
    title: '球場白線校準',
    subtitle: '垂直 90° 判定・同垂線平行・平行線間垂直距離處處相等',
    ruleSummary:
      '兩條線相交成直角就是互相垂直；同時垂直於同一條線的兩條線互相平行，而且平行線之間的垂直距離處處都一樣長！',
    badge: {
      id: 'g4s2-u2-badge-stage-1',
      stageId: 'stage-1',
      name: '白線校準金尺章',
      subtitle: '精準抓出 90° 垂直線與平行線真實距離',
      kind: 'baseball',
      accentColor: '#15803d',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '2-2',
    title: '內野形狀分類站',
    subtitle: '辨認正方形、長方形、平行四邊形、菱形與梯形（含斜放圖形）',
    ruleSummary:
      '看清直角記號、等長短線和平行箭頭：四邊形不管旋轉幾度，只要邊長、直角與平行條件符合，名稱就不會改變！',
    badge: {
      id: 'g4s2-u2-badge-stage-2',
      stageId: 'stage-2',
      name: '內野五形識別章',
      subtitle: '旋轉斜放也能一眼認出五大家族四邊形',
      kind: 'baseball',
      accentColor: '#0284c7',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '2-2',
    title: '四邊形性質對決',
    subtitle: '檢驗邊長、直角與平行性質，釐清正方形與長方形包含關係',
    ruleSummary:
      '正方形條件最嚴格，它同時也是長方形、菱形和平行四邊形；梯形只有一雙對邊互相平行，和兩雙平行的家族不同喔！',
    badge: {
      id: 'g4s2-u2-badge-stage-3',
      stageId: 'stage-3',
      name: '家族性質洞察章',
      subtitle: '看穿四邊形共同特徵與嚴格包含關係',
      kind: 'baseball',
      accentColor: '#7c3aed',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '2-3',
    title: '對角線草皮剪裁',
    subtitle: '沿對角線剪開四邊形，觀察兩個三角形是否全等與種類',
    ruleSummary:
      '沿著一條對角線剪開：正方形、長方形、平行四邊形和菱形都能剪出兩個全等三角形，但上下底不等長的梯形剪出的兩個三角形不會全等！',
    badge: {
      id: 'g4s2-u2-badge-stage-4',
      stageId: 'stage-4',
      name: '草皮全等剪裁章',
      subtitle: '用對角線精準預測剪出的全等三角形',
      kind: 'baseball',
      accentColor: '#0d9488',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '2-3',
    title: '格點球場畫線師',
    subtitle: '在 8×6 球場點陣點出第 4 個頂點，畫出指定四邊形',
    ruleSummary:
      '在點陣上找第 4 個頂點時，先觀察已知邊的「橫移幾格、直移幾格」：兩雙對邊都平行可畫出平行四邊形或長方形，梯形則只能有一雙對邊平行！',
    badge: {
      id: 'g4s2-u2-badge-stage-5',
      stageId: 'stage-5',
      name: '首席球場設計金盃',
      subtitle: '親手在 8×6 格點精準定出四邊形頂點',
      kind: 'trophy',
      accentColor: '#b45309',
    },
  },
];

export const G4S2_MATH_U2_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '球場白線校準',
    misconception:
      '容易以為只有水平或鉛直的線才叫平行，或是量兩條平行線的距離時，隨手拿斜線段去量而沒有保持 90° 垂直。',
    parentPrompt:
      '拿一把直尺和三角板在紙上轉斜角度，問孩子：「這兩條線轉歪之後，只要跟同一條紅線都成直角，它們之間的距離會變嗎？」',
    parentPromptPlain:
      '拿一把直尺和三角板在紙上轉斜角度，問孩子這兩條線轉歪之後，只要跟同一條紅線都成直角，它們之間的距離會變嗎？',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '內野形狀分類站',
    misconception:
      '看到旋轉 45° 斜放的正方形就直覺誤喊成「菱形」，或是看到直角梯形有兩個直角就誤認成長方形或平行四邊形。',
    parentPrompt:
      '拿一張正方形便條紙斜著擺在桌上，問孩子：「轉歪後這張紙的四個角還是直角嗎？四條邊有沒有一樣長？」',
    parentPromptPlain:
      '拿一張正方形便條紙斜著擺在桌上，問孩子轉歪後這張紙的四個角還是直角嗎，四條邊有沒有一樣長？',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '四邊形性質對決',
    misconception:
      '認為「正方形不是長方形」或「正方形不是菱形」，以及把兩雙對邊平行的平行四邊形和只有一雙平行的梯形搞混。',
    parentPrompt:
      '可以和孩子核對條件清單：「長方形只需要兩雙對邊平行和四個直角，正方形有沒有全部做到？那它算不算長方形的一種呢？」',
    parentPromptPlain:
      '和孩子核對條件清單：長方形只需要兩雙對邊平行和四個直角，正方形有沒有全部做到，算不算長方形的一種？',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '對角線草皮剪裁',
    misconception:
      '誤以為所有四邊形沿對角線剪開都能得到兩個全等三角形，或忽略長方形兩邊不等長而誤判為等腰直角三角形。',
    parentPrompt:
      '拿長方形和梯形廢紙各剪一條對角線疊疊看，讓孩子親眼確認哪一種轉個方向能完全重合、哪一種怎麼轉都疊不起來！',
    parentPromptPlain:
      '拿長方形和梯形廢紙各剪一條對角線疊疊看，讓孩子親眼確認哪一種轉方向能完全重合、哪一種疊不起來。',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '格點球場畫線師',
    misconception:
      '畫梯形時不小心把第 4 個頂點點成兩雙對邊平行的平行四邊形，或點在同一直線上導致三點共線圍不出四邊形。',
    parentPrompt:
      '在格點上數步數問孩子：「如果對邊往右走的格數和原本那條邊完全一樣，會變成兩雙都平行，那想畫梯形要怎麼調整才只有一雙平行？」',
    parentPromptPlain:
      '在格點上數步數問孩子：如果對邊橫移直移完全一樣就會兩雙平行，想畫梯形要怎麼調整才只有一雙平行？',
  },
];

export const g4s2MathU2Manifest: UnitManifest = {
  id: G4S2_MATH_U2_ID,
  semesterId: 'g4s2',
  subject: 'math',
  subjectLabel: '數學',
  gradeLabel: '康軒四下',
  unitCode: '第 2 單元',
  title: '四邊形',
  themeTitle: '棒球場幾何球場設計師',
  description:
    '化身棒球場幾何設計師，校準垂直與平行白線、分類斜放四邊形、破解包含關係與對角線全等剪裁，並在 8×6 格點親手畫線！',
  hubLabel: '球場設計室',
  accentColor: '#15803d',
  themeKey: 'baseball',
  stages: G4S2_MATH_U2_STAGES,
  misconceptions: G4S2_MATH_U2_MISCONCEPTIONS,
};

/* ============================================================================
 * 幾何純函式工具（向量外積、內積、凸四邊形判定、旋轉變換）
 * ============================================================================ */

export interface Point2D {
  x: number;
  y: number;
}

export interface GridPoint2D {
  x: number;
  y: number;
}

/** 二維向量外積 dx1 * dy2 - dy1 * dx2 */
export function cross2D(dx1: number, dy1: number, dx2: number, dy2: number): number {
  return dx1 * dy2 - dy1 * dx2;
}

/** 二維向量內積 dx1 * dx2 + dy1 * dy2 */
export function dot2D(dx1: number, dy1: number, dx2: number, dy2: number): number {
  return dx1 * dx2 + dy1 * dy2;
}

/** 兩點距離平方（純整數座標時完全無浮點誤差） */
export function distSq2D(a: Point2D, b: Point2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return dx * dx + dy * dy;
}

export function sameGridPoint(a: GridPoint2D, b: GridPoint2D): boolean {
  return a.x === b.x && a.y === b.y;
}

/** 繞指定中心旋轉（角度制，僅用於 SVG 座標顯示） */
export function rotatePointDeg(pt: Point2D, center: Point2D, deg: number): Point2D {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = pt.x - center.x;
  const dy = pt.y - center.y;
  return {
    x: center.x + dx * cos - dy * sin,
    y: center.y + dx * sin + dy * cos,
  };
}

/* ============================================================================
 * Stage 1：球場白線校準（垂直與平行，S-4-5）
 * ============================================================================ */

export interface U2ChoiceOption {
  id: string;
  label: string;
  subLabel?: string;
}

function makeFourChoiceOptions(
  correct: U2ChoiceOption,
  primaryDistractors: readonly U2ChoiceOption[],
  fallbackDistractors: readonly U2ChoiceOption[],
  rng: RngFn,
  getKey: (item: U2ChoiceOption) => string = (item) => item.id
): U2ChoiceOption[] {
  const distractors = pickUniqueDistractors(
    correct,
    primaryDistractors,
    fallbackDistractors,
    3,
    getKey
  );
  return shuffleWithRng([correct, ...distractors], rng);
}

export type U2Stage1Kind =
  | 'perpendicular_pair'
  | 'parallel_common_perp'
  | 'parallel_distance_pick'
  | 'parallel_distance_value';

export interface U2Stage1LineSpec {
  id: string;
  label: string;
  angleDeg: number; // 相對於參考基準線的夾角（90 表示垂直）
  isPerpendicular: boolean;
  /** 用於 parallel_distance_pick：在平行線間之偏移與起訖點 */
  xTop?: number;
  xBottom?: number;
  lengthMeters?: number;
}

export interface U2Stage1Question {
  id: string;
  signature: string;
  skinId: U2StorySkinId;
  kind: U2Stage1Kind;
  rotationDeg: U2RotationDeg;
  scenario: string;
  prompt: string;
  lines: U2Stage1LineSpec[];
  /** 用於 parallel_distance_value 的已知垂直距離與斜線長度 */
  knownPerpMeters?: number;
  knownSlantMeters?: number;
  options: U2ChoiceOption[];
  correctOptionId: string;
  /** 若題目有特別標記的斜線迷思選項 ID */
  slantedTrapOptionIds: string[];
  successDetail: string;
}

export interface U2EvalResult {
  passed: boolean;
  misconceptionTag?: U2MisconceptionTag;
  hint?: string;
  visualCue: U2VisualCue;
}

const LINE_LABELS_4 = ['甲', '乙', '丙', '丁'] as const;

function getS1SkinScenario(skin: U2StorySkinSpec, kind: U2Stage1Kind): string {
  switch (kind) {
    case 'perpendicular_pair':
      return skin.s1PerpScenario;
    case 'parallel_common_perp':
      return skin.s1CommonPerpScenario;
    case 'parallel_distance_pick':
      return skin.s1DistPickScenario;
    case 'parallel_distance_value':
      return skin.s1DistValScenario;
  }
}

function buildU2Stage1Question(
  rng: RngFn,
  slotIndex: number,
  skin: U2StorySkinSpec
): U2Stage1Question {
  const rotationDeg = pickOne(U2_ROTATION_ANGLES, rng);
  const slotKinds: U2Stage1Kind[] = [
    'perpendicular_pair',
    'parallel_common_perp',
    'parallel_distance_pick',
    'parallel_distance_value',
    pickOne(['parallel_distance_pick', 'parallel_common_perp', 'perpendicular_pair'], rng),
  ];
  const kind = slotKinds[slotIndex % slotKinds.length];
  const scenario = getS1SkinScenario(skin, kind);

  if (kind === 'perpendicular_pair') {
    const correctIdx = randInt(0, 3, rng);
    const nonPerpAngles = shuffleWithRng([55, 65, 118, 128, 70, 112], rng);
    let nonIdx = 0;
    const lines: U2Stage1LineSpec[] = LINE_LABELS_4.map((label, idx) => {
      const isPerp = idx === correctIdx;
      const angleDeg = isPerp ? 90 : nonPerpAngles[nonIdx++];
      return {
        id: `line-${idx}`,
        label,
        angleDeg,
        isPerpendicular: isPerp,
      };
    });
    const correctOption: U2ChoiceOption = {
      id: lines[correctIdx].id,
      label: `第 ${lines[correctIdx].label} 組標線`,
    };
    const distractorOptions: U2ChoiceOption[] = lines
      .filter((_, idx) => idx !== correctIdx)
      .map((l) => ({ id: l.id, label: `第 ${l.label} 組標線` }));
    const options = makeFourChoiceOptions(
      correctOption,
      distractorOptions,
      [],
      rng,
      (o) => o.id
    );
    return {
      id: `u2-s1-perp-${rotationDeg}-${correctIdx}-${nonPerpAngles[0]}`,
      signature: `s1:perp:${rotationDeg}:${correctIdx}:${nonPerpAngles.slice(0, 3).join(',')}`,
      skinId: skin.id,
      kind,
      rotationDeg,
      scenario,
      prompt: '觀察各組交會標線的角度，哪一組互相「垂直」（成 90° 直角）？',
      lines,
      options,
      correctOptionId: correctOption.id,
      slantedTrapOptionIds: [],
      successDetail: `${skin.worldLabel}校準成功！第 ${lines[correctIdx].label} 組標線相交成 90° 直角，不管旋轉幾度都互相垂直！`,
    };
  }

  if (kind === 'parallel_common_perp') {
    const pairChoices: [number, number][] = [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [1, 3],
      [2, 3],
    ];
    const [p1, p2] = pickOne(pairChoices, rng);
    const slantAngles = shuffleWithRng([64, 116, 70, 110], rng);
    let sIdx = 0;
    const lines: U2Stage1LineSpec[] = LINE_LABELS_4.map((label, idx) => {
      const isPerp = idx === p1 || idx === p2;
      return {
        id: `line-${idx}`,
        label,
        angleDeg: isPerp ? 90 : slantAngles[sIdx++],
        isPerpendicular: isPerp,
      };
    });
    const makePairOption = (a: number, b: number): U2ChoiceOption => {
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      return {
        id: `pair-${lo}-${hi}`,
        label: `標線 ${LINE_LABELS_4[lo]} 和標線 ${LINE_LABELS_4[hi]}`,
      };
    };
    const correctOption = makePairOption(p1, p2);
    const otherPairs = shuffleWithRng(
      pairChoices.filter(([a, b]) => !(a === p1 && b === p2)),
      rng
    ).map(([a, b]) => makePairOption(a, b));

    const options = makeFourChoiceOptions(
      correctOption,
      otherPairs,
      [],
      rng,
      (o) => o.id
    );
    return {
      id: `u2-s1-comm-${rotationDeg}-${p1}-${p2}`,
      signature: `s1:comm:${rotationDeg}:${p1}-${p2}`,
      skinId: skin.id,
      kind,
      rotationDeg,
      scenario,
      prompt: '哪兩條標線同時垂直於紅色參考線，因此「互相平行」？',
      lines,
      options,
      correctOptionId: correctOption.id,
      slantedTrapOptionIds: [],
      successDetail: `${skin.worldLabel}確認完成！標線 ${LINE_LABELS_4[p1]} 和標線 ${LINE_LABELS_4[p2]} 都垂直於紅線，彼此互相平行！`,
    };
  }

  if (kind === 'parallel_distance_pick') {
    const correctIdx = randInt(0, 3, rng);
    const baseXs = [75, 145, 220, 295];
    const slantOffsets = shuffleWithRng([46, -42, 58, -54], rng);
    let sIdx = 0;
    const lines: U2Stage1LineSpec[] = LINE_LABELS_4.map((label, idx) => {
      const isPerp = idx === correctIdx;
      const topX = baseXs[idx];
      const botX = isPerp ? topX : topX + slantOffsets[sIdx++];
      return {
        id: `seg-${idx}`,
        label,
        angleDeg: isPerp ? 90 : 62,
        isPerpendicular: isPerp,
        xTop: topX,
        xBottom: botX,
      };
    });
    const correctOption: U2ChoiceOption = {
      id: lines[correctIdx].id,
      label: `測距線 ${lines[correctIdx].label}`,
    };
    const distractors: U2ChoiceOption[] = lines
      .filter((_, idx) => idx !== correctIdx)
      .map((l) => ({ id: l.id, label: `測距線 ${l.label}` }));
    const options = makeFourChoiceOptions(
      correctOption,
      distractors,
      [],
      rng,
      (o) => o.id
    );
    return {
      id: `u2-s1-distpick-${rotationDeg}-${correctIdx}`,
      signature: `s1:distpick:${rotationDeg}:${correctIdx}`,
      skinId: skin.id,
      kind,
      rotationDeg,
      scenario,
      prompt: '要量這兩條平行線之間的「距離」，該選哪一條測距線？',
      lines,
      options,
      correctOptionId: correctOption.id,
      slantedTrapOptionIds: distractors.map((d) => d.id),
      successDetail: `${skin.worldLabel}量測正確！測距線 ${lines[correctIdx].label} 與平行線成 90° 垂直，是最短真實距離！`,
    };
  }

  // parallel_distance_value
  const knownPerpMeters = pickOne([12, 15, 16, 18, 20, 24, 28, 30], rng);
  const slantDelta = pickOne([3, 4, 5, 6], rng);
  const knownSlantMeters = knownPerpMeters + slantDelta;
  const correctOpt: U2ChoiceOption = {
    id: `m-${knownPerpMeters}`,
    label: `${knownPerpMeters} 公尺`,
  };
  const primaryDistractors: U2ChoiceOption[] = [
    { id: `m-${knownSlantMeters}`, label: `${knownSlantMeters} 公尺` },
    { id: `m-${knownPerpMeters + slantDelta + 2}`, label: `${knownPerpMeters + slantDelta + 2} 公尺` },
    { id: `m-${Math.max(4, knownPerpMeters - slantDelta)}`, label: `${Math.max(4, knownPerpMeters - slantDelta)} 公尺` },
  ];
  const fallbackDistractors: U2ChoiceOption[] = [
    { id: `m-${knownPerpMeters + 2}`, label: `${knownPerpMeters + 2} 公尺` },
    { id: `m-${knownPerpMeters + 8}`, label: `${knownPerpMeters + 8} 公尺` },
    { id: `m-${knownPerpMeters - 2}`, label: `${knownPerpMeters - 2} 公尺` },
  ];
  const options = makeFourChoiceOptions(
    correctOpt,
    primaryDistractors,
    fallbackDistractors,
    rng,
    (o) => o.id
  );

  return {
    id: `u2-s1-distval-${rotationDeg}-${knownPerpMeters}-${knownSlantMeters}`,
    signature: `s1:distval:${rotationDeg}:${knownPerpMeters}:${knownSlantMeters}`,
    skinId: skin.id,
    kind,
    rotationDeg,
    scenario,
    prompt: `左邊垂直線長 ${knownPerpMeters} 公尺、斜線長 ${knownSlantMeters} 公尺，右邊「？」垂直線長幾公尺？`,
    lines: [
      { id: 'perp-left', label: `${knownPerpMeters} 公尺`, angleDeg: 90, isPerpendicular: true, xTop: 95, xBottom: 95, lengthMeters: knownPerpMeters },
      { id: 'slant-mid', label: `${knownSlantMeters} 公尺`, angleDeg: 62, isPerpendicular: false, xTop: 185, xBottom: 235, lengthMeters: knownSlantMeters },
      { id: 'perp-right', label: '？公尺', angleDeg: 90, isPerpendicular: true, xTop: 300, xBottom: 300 },
    ],
    knownPerpMeters,
    knownSlantMeters,
    options,
    correctOptionId: correctOpt.id,
    slantedTrapOptionIds: [`m-${knownSlantMeters}`],
    successDetail: `${skin.worldLabel}平行線之間的垂直距離處處相等，所以右邊一樣是 ${knownPerpMeters} 公尺！`,
  };
}

export function generateU2Stage1Round(
  rng: RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  storage?: DeckStorageAdapter
): U2Stage1Question[] {
  const slotOrder = shuffleWithRng([0, 1, 2, 3, 4], rng);
  const skinSchedule = buildStorySkinSchedule(U2_STORY_SKINS, 5, rng);
  return generateFreshProcedural<U2Stage1Question>({
    deckKey: 'g4s2_math_u2_stage1',
    semesterId: 'g4s2',
    count: 5,
    generator: (r, idx) => buildU2Stage1Question(r, slotOrder[idx], skinSchedule[idx]),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures,
    storage,
  });
}

export function evaluateU2Stage1Answer(
  question: U2Stage1Question,
  chosenOptionId: string
): U2EvalResult {
  if (chosenOptionId === question.correctOptionId) {
    return { passed: true, visualCue: 'none' };
  }
  const skin = U2_SKIN_MAP[question.skinId];
  if (
    question.kind === 'parallel_distance_pick' ||
    (question.kind === 'parallel_distance_value' &&
      question.slantedTrapOptionIds.includes(chosenOptionId))
  ) {
    return {
      passed: false,
      misconceptionTag: 'slanted_parallel_distance',
      hint: `${skin.hintLead}量平行線距離時尺要保持「垂直」擺放，斜線會變長不是真實距離喔！`,
      visualCue: U2_MISCONCEPTION_GUIDANCE.slanted_parallel_distance.visualCue,
    };
  }
  if (question.kind === 'parallel_distance_value') {
    return {
      passed: false,
      misconceptionTag: 'slanted_parallel_distance',
      hint: `${skin.hintLead}平行線間的「垂直距離」處處相等，再看一次左邊垂直線段的長度喔！`,
      visualCue: 'parallel_pair_flash',
    };
  }
  if (question.kind === 'parallel_common_perp') {
    return {
      passed: false,
      misconceptionTag: 'parallel_common_perp_check',
      hint: `${skin.hintLead}找找哪兩條線和紅線交會都有「直角小方框」，同時垂直紅線就會互相平行！`,
      visualCue: 'parallel_pair_flash',
    };
  }
  return {
    passed: false,
    misconceptionTag: 'perpendicular_angle_check',
    hint: `${skin.hintLead}把頭跟著圖形轉一下，互相垂直的兩條線一定要剛剛好成 90° 直角喔！`,
    visualCue: 'turf_calibration_glow',
  };
}

/* ============================================================================
 * Stage 2：內野形狀分類站（五種四邊形辨識，必含 45° 正方形與直角梯形）
 * ============================================================================ */

export interface U2Stage2Question {
  id: string;
  signature: string;
  skinId: U2StorySkinId;
  quadKind: U2QuadKind;
  rotationDeg: U2RotationDeg;
  isRightTrapezoid: boolean;
  /** 基礎多邊形（中心在 (180, 125)，未旋轉前之精確座標） */
  baseVertices: [Point2D, Point2D, Point2D, Point2D];
  /** 哪些頂點為 90° 直角（0..3） */
  rightAngleVertexIndices: number[];
  /** 邊等長短線標記數（對應邊 0-1, 1-2, 2-3, 3-0；0 表示不標） */
  edgeTickCounts: [number, number, number, number];
  /** 平行箭頭標記數（對應邊 0-1, 1-2, 2-3, 3-0；0 表示不標） */
  edgeParallelArrows: [number, number, number, number];
  scenario: string;
  prompt: string;
  options: U2ChoiceOption[];
  correctOptionId: U2QuadKind;
  successDetail: string;
}

function buildQuadGeometry(
  quadKind: U2QuadKind,
  isRightTrapezoid: boolean,
  variant: number
): Pick<
  U2Stage2Question,
  'baseVertices' | 'rightAngleVertexIndices' | 'edgeTickCounts' | 'edgeParallelArrows'
> {
  const cx = 180;
  const cy = 125;

  if (quadKind === 'square') {
    const half = variant % 2 === 0 ? 52 : 58;
    return {
      baseVertices: [
        { x: cx - half, y: cy - half },
        { x: cx + half, y: cy - half },
        { x: cx + half, y: cy + half },
        { x: cx - half, y: cy + half },
      ],
      rightAngleVertexIndices: [0, 1, 2, 3],
      edgeTickCounts: [1, 1, 1, 1],
      edgeParallelArrows: [1, 2, 1, 2],
    };
  }

  if (quadKind === 'rectangle') {
    const hw = variant % 2 === 0 ? 74 : 68;
    const hh = variant % 2 === 0 ? 42 : 46;
    return {
      baseVertices: [
        { x: cx - hw, y: cy - hh },
        { x: cx + hw, y: cy - hh },
        { x: cx + hw, y: cy + hh },
        { x: cx - hw, y: cy + hh },
      ],
      rightAngleVertexIndices: [0, 1, 2, 3],
      edgeTickCounts: [2, 1, 2, 1],
      edgeParallelArrows: [1, 2, 1, 2],
    };
  }

  if (quadKind === 'parallelogram') {
    const hw = variant % 2 === 0 ? 64 : 58;
    const hh = variant % 2 === 0 ? 40 : 44;
    const skew = variant % 2 === 0 ? 28 : -26;
    return {
      baseVertices: [
        { x: cx - hw + skew, y: cy - hh },
        { x: cx + hw + skew, y: cy - hh },
        { x: cx + hw - skew, y: cy + hh },
        { x: cx - hw - skew, y: cy + hh },
      ],
      rightAngleVertexIndices: [],
      edgeTickCounts: [2, 1, 2, 1],
      edgeParallelArrows: [1, 2, 1, 2],
    };
  }

  if (quadKind === 'rhombus') {
    // 明顯非 90° 的菱形（對角線比約 1.65，四邊等長）
    const rx = variant % 2 === 0 ? 76 : 70;
    const ry = variant % 2 === 0 ? 46 : 42;
    return {
      baseVertices: [
        { x: cx, y: cy - ry },
        { x: cx + rx, y: cy },
        { x: cx, y: cy + ry },
        { x: cx - rx, y: cy },
      ],
      rightAngleVertexIndices: [],
      edgeTickCounts: [1, 1, 1, 1],
      edgeParallelArrows: [1, 2, 1, 2],
    };
  }

  // trapezoid
  if (isRightTrapezoid) {
    const hh = 46;
    const leftX = cx - 64;
    const topRightX = variant % 2 === 0 ? cx + 22 : cx + 32;
    const botRightX = cx + 70;
    return {
      baseVertices: [
        { x: leftX, y: cy - hh },
        { x: topRightX, y: cy - hh },
        { x: botRightX, y: cy + hh },
        { x: leftX, y: cy + hh },
      ],
      rightAngleVertexIndices: [0, 3],
      edgeTickCounts: [0, 0, 0, 0],
      edgeParallelArrows: [1, 0, 1, 0],
    };
  }

  const hh = 46;
  const topHalf = variant % 2 === 0 ? 38 : 44;
  const botHalf = 74;
  return {
    baseVertices: [
      { x: cx - topHalf, y: cy - hh },
      { x: cx + topHalf, y: cy - hh },
      { x: cx + botHalf, y: cy + hh },
      { x: cx - botHalf, y: cy + hh },
    ],
    rightAngleVertexIndices: [],
    edgeTickCounts: [0, 0, 0, 0],
    edgeParallelArrows: [1, 0, 1, 0],
  };
}

function buildU2Stage2Question(
  rng: RngFn,
  slotIndex: number,
  skin: U2StorySkinSpec
): U2Stage2Question {
  // 5 關必涵蓋全部 5 種四邊形，且 slot 0 鎖定旋轉 45° 正方形、slot 1 鎖定直角梯形
  const slotDefs: { kind: U2QuadKind; forceRot?: U2RotationDeg; forceRightTrap?: boolean }[] = [
    { kind: 'square', forceRot: 45 },
    { kind: 'trapezoid', forceRightTrap: true },
    { kind: 'rectangle' },
    { kind: 'parallelogram' },
    { kind: 'rhombus' },
  ];
  const def = slotDefs[slotIndex % slotDefs.length];
  const rotationDeg: U2RotationDeg =
    def.forceRot !== undefined ? def.forceRot : pickOne(U2_ROTATION_ANGLES, rng);
  const isRightTrapezoid = def.kind === 'trapezoid' && Boolean(def.forceRightTrap);
  const variant = randInt(0, 3, rng);
  const geom = buildQuadGeometry(def.kind, isRightTrapezoid, variant);

  const primaryDistractorKinds: Record<U2QuadKind, U2QuadKind[]> = {
    square: ['rhombus', 'rectangle', 'parallelogram', 'trapezoid'],
    rectangle: ['square', 'parallelogram', 'trapezoid', 'rhombus'],
    parallelogram: ['trapezoid', 'rhombus', 'rectangle', 'square'],
    rhombus: ['square', 'parallelogram', 'trapezoid', 'rectangle'],
    trapezoid: ['parallelogram', 'rectangle', 'rhombus', 'square'],
  };

  const correctOption: U2ChoiceOption = {
    id: def.kind,
    label: U2_QUAD_LABELS[def.kind],
  };
  const distractors: U2ChoiceOption[] = primaryDistractorKinds[def.kind].map((k) => ({
    id: k,
    label: U2_QUAD_LABELS[k],
  }));

  const options = makeFourChoiceOptions(
    correctOption,
    distractors,
    [],
    rng,
    (o) => o.id
  );

  const detailMap: Record<U2QuadKind, string> = {
    square: `${skin.worldLabel}分類正確！四邊等長且有四個 90° 直角，不管旋轉幾度都是「正方形」！`,
    rectangle: `${skin.worldLabel}分類正確！四個角都是 90° 直角且對邊平行等長，是「長方形」！`,
    parallelogram: `${skin.worldLabel}分類正確！兩雙對邊平行等長、非直角且非四邊等長，是「平行四邊形」！`,
    rhombus: `${skin.worldLabel}分類正確！四邊一樣長且兩雙對邊平行，但沒有直角，是「菱形」！`,
    trapezoid: isRightTrapezoid
      ? `${skin.worldLabel}分類正確！雖有兩個直角，但只有一雙對邊互相平行，是「梯形」！`
      : `${skin.worldLabel}分類正確！只有一雙對邊互相平行，另一雙不平行，是「梯形」！`,
  };

  return {
    id: `u2-s2-${def.kind}-${isRightTrapezoid ? 'rt-' : ''}${rotationDeg}-${variant}`,
    signature: `s2:${def.kind}:${isRightTrapezoid ? 'rt' : 'std'}:${rotationDeg}:${variant}`,
    skinId: skin.id,
    quadKind: def.kind,
    rotationDeg,
    isRightTrapezoid,
    ...geom,
    scenario: skin.s2Scenario,
    prompt: skin.s2Prompt,
    options,
    correctOptionId: def.kind,
    successDetail: detailMap[def.kind],
  };
}

export function generateU2Stage2Round(
  rng: RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  storage?: DeckStorageAdapter
): U2Stage2Question[] {
  const slotOrder = shuffleWithRng([0, 1, 2, 3, 4], rng);
  const skinSchedule = buildStorySkinSchedule(U2_STORY_SKINS, 5, rng);
  return generateFreshProcedural<U2Stage2Question>({
    deckKey: 'g4s2_math_u2_stage2',
    semesterId: 'g4s2',
    count: 5,
    generator: (r, idx) => buildU2Stage2Question(r, slotOrder[idx], skinSchedule[idx]),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures,
    storage,
  });
}

export function evaluateU2Stage2Answer(
  question: U2Stage2Question,
  chosenKind: U2QuadKind
): U2EvalResult {
  if (chosenKind === question.correctOptionId) {
    return { passed: true, visualCue: 'none' };
  }
  const skin = U2_SKIN_MAP[question.skinId];
  if (question.quadKind === 'square' && chosenKind === 'rhombus') {
    return {
      passed: false,
      misconceptionTag: 'rotated_square_as_rhombus',
      hint: `${skin.hintLead}歪頭看看四個角落的直角方框！四邊等長又有四個直角，轉斜了仍是正方形喔。`,
      visualCue: U2_MISCONCEPTION_GUIDANCE.rotated_square_as_rhombus.visualCue,
    };
  }
  if (
    (question.quadKind === 'trapezoid' && chosenKind !== 'trapezoid') ||
    (question.quadKind === 'parallelogram' && chosenKind === 'trapezoid')
  ) {
    return {
      passed: false,
      misconceptionTag: 'parallelogram_vs_trapezoid',
      hint: `${skin.hintLead}數數有「幾雙」對邊平行：只有一雙是梯形，兩雙都是平行四邊形家族喔！`,
      visualCue: U2_MISCONCEPTION_GUIDANCE.parallelogram_vs_trapezoid.visualCue,
    };
  }
  if (question.quadKind === 'rhombus' && chosenKind === 'square') {
    return {
      passed: false,
      misconceptionTag: 'quad_property_check',
      hint: `${skin.hintLead}雖然四條邊一樣長，但四個角落沒有直角方框記號，表示不是 90° 直角喔！`,
      visualCue: 'turf_calibration_glow',
    };
  }
  return {
    passed: false,
    misconceptionTag: 'quad_property_check',
    hint: `${skin.hintLead}先數有幾雙平行箭頭，再看四個角有沒有直角方框、四條邊短線是否都一樣多喔！`,
    visualCue: 'parallel_pair_flash',
  };
}

/* ============================================================================
 * Stage 3：四邊形性質對決（包含關係多選檢驗，S-4-8）
 * ============================================================================ */

export interface U2Stage3Question {
  id: string;
  signature: string;
  skinId: U2StorySkinId;
  propertyId: string;
  scenario: string;
  prompt: string;
  expectedKinds: readonly U2QuadKind[];
  rotationDeg: U2RotationDeg;
  successDetail: string;
}

interface U2PropertyTemplate {
  propertyId: string;
  slotGroup: 'rect_inclusion' | 'equal_sides' | 'trapezoid_only' | 'parallel_family' | 'extra';
  condLabel: string;
  prompt: string;
  expectedKinds: readonly U2QuadKind[];
  successDetail: string;
}

const U2_PROPERTY_TEMPLATES: readonly U2PropertyTemplate[] = [
  {
    propertyId: 'two_parallel_four_right',
    slotGroup: 'rect_inclusion',
    condLabel: '兩雙對邊平行且四個角都是直角',
    prompt: '請點選「所有」符合「兩雙對邊平行且四個角都是直角」的四邊形！',
    expectedKinds: ['square', 'rectangle'],
    successDetail: '正方形和長方形都滿足兩雙對邊平行且四個角都是直角，正方形也是特別的長方形！',
  },
  {
    propertyId: 'four_right_angles_only',
    slotGroup: 'rect_inclusion',
    condLabel: '四個角落全都是 90° 直角',
    prompt: '請點選「所有」一定擁有「四個角都是直角」的四邊形！',
    expectedKinds: ['square', 'rectangle'],
    successDetail: '只有正方形與長方形一定有四個直角，千萬別漏掉條件最嚴格的正方形喔！',
  },
  {
    propertyId: 'all_four_sides_equal',
    slotGroup: 'equal_sides',
    condLabel: '四條邊都一樣長',
    prompt: '請點選「所有」滿足「四條邊都一樣長」的四邊形！',
    expectedKinds: ['square', 'rhombus'],
    successDetail: '正方形和菱形的四條邊都一樣長，差別在於正方形多了四個直角！',
  },
  {
    propertyId: 'two_parallel_and_equal_sides',
    slotGroup: 'equal_sides',
    condLabel: '兩雙對邊平行且四條邊等長',
    prompt: '請點選「所有」符合「兩雙對邊平行且四條邊等長」的四邊形！',
    expectedKinds: ['square', 'rhombus'],
    successDetail: '正方形和菱形都同時擁有兩雙平行對邊與四條等長邊！',
  },
  {
    propertyId: 'only_one_pair_parallel',
    slotGroup: 'trapezoid_only',
    condLabel: '只有一雙對邊互相平行',
    prompt: '請點選符合「只有一雙對邊互相平行」的四邊形！',
    expectedKinds: ['trapezoid'],
    successDetail: '只有一雙對邊互相平行的是梯形，其餘四種都有兩雙對邊平行！',
  },
  {
    propertyId: 'two_pairs_parallel',
    slotGroup: 'parallel_family',
    condLabel: '兩雙對邊分別互相平行',
    prompt: '請點選「所有」擁有「兩雙對邊分別互相平行」的四邊形！',
    expectedKinds: ['square', 'rectangle', 'parallelogram', 'rhombus'],
    successDetail: '正方形、長方形、平行四邊形和菱形都有兩雙對邊互相平行，只有梯形不是！',
  },
  {
    propertyId: 'opposite_sides_equal_and_parallel',
    slotGroup: 'parallel_family',
    condLabel: '兩雙對邊分別平行且一樣長',
    prompt: '請點選「所有」符合「兩雙對邊分別平行且一樣長」的四邊形！',
    expectedKinds: ['square', 'rectangle', 'parallelogram', 'rhombus'],
    successDetail: '兩雙對邊分別平行且一樣長，正是平行四邊形大家族（含正方形、長方形、菱形）的共同特徵！',
  },
  {
    propertyId: 'both_rect_and_rhombus',
    slotGroup: 'extra',
    condLabel: '同時有四個直角又四邊等長',
    prompt: '請點選唯一「同時是長方形也是菱形」（四直角＋四邊等長）的四邊形！',
    expectedKinds: ['square'],
    successDetail: '正方形條件最嚴格，它同時符合長方形的四直角與菱形的四邊等長！',
  },
  {
    propertyId: 'rotated_still_four_right',
    slotGroup: 'extra',
    condLabel: '旋轉 45° 後依然有四個直角',
    prompt: '請點選「所有」旋轉 45° 後依然有「四個直角」的四邊形！',
    expectedKinds: ['square', 'rectangle'],
    successDetail: '旋轉不會改變角的大小，正方形和長方形轉斜後依然有四個 90° 直角！',
  },
];

function buildU2Stage3Question(
  rng: RngFn,
  slotIndex: number,
  skin: U2StorySkinSpec
): U2Stage3Question {
  const groups: U2PropertyTemplate['slotGroup'][] = [
    'rect_inclusion',
    'equal_sides',
    'trapezoid_only',
    'parallel_family',
    'extra',
  ];
  const group = groups[slotIndex % groups.length];
  const candidates = U2_PROPERTY_TEMPLATES.filter((t) => t.slotGroup === group);
  const chosen = pickOne(candidates, rng);
  const rotationDeg = pickOne(U2_ROTATION_ANGLES, rng);

  return {
    id: `u2-s3-${chosen.propertyId}-${rotationDeg}`,
    signature: `s3:${chosen.propertyId}:${rotationDeg}`,
    skinId: skin.id,
    propertyId: chosen.propertyId,
    scenario: skin.s3Scenario(chosen.condLabel),
    prompt: chosen.prompt,
    expectedKinds: [...chosen.expectedKinds],
    rotationDeg,
    successDetail: `${skin.worldLabel}檢驗通過！${chosen.successDetail}`,
  };
}

export function generateU2Stage3Round(
  rng: RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  storage?: DeckStorageAdapter
): U2Stage3Question[] {
  const slotOrder = shuffleWithRng([0, 1, 2, 3, 4], rng);
  const skinSchedule = buildStorySkinSchedule(U2_STORY_SKINS, 5, rng);
  return generateFreshProcedural<U2Stage3Question>({
    deckKey: 'g4s2_math_u2_stage3',
    semesterId: 'g4s2',
    count: 5,
    generator: (r, idx) => buildU2Stage3Question(r, slotOrder[idx], skinSchedule[idx]),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures,
    storage,
  });
}

export function evaluateU2Stage3Selection(
  question: U2Stage3Question,
  selectedKinds: readonly U2QuadKind[]
): U2EvalResult {
  const selectedSet = new Set(selectedKinds);
  const expectedSet = new Set(question.expectedKinds);
  const skin = U2_SKIN_MAP[question.skinId];

  if (selectedSet.size === 0) {
    return {
      passed: false,
      misconceptionTag: 'quad_property_check',
      hint: `${skin.hintLead}請先點選符合條件的四邊形卡片（可能不只一種），再送出檢驗喔！`,
      visualCue: 'fence_corner_flash',
    };
  }

  const exactMatch =
    selectedSet.size === expectedSet.size &&
    [...expectedSet].every((k) => selectedSet.has(k));
  if (exactMatch) {
    return { passed: true, visualCue: 'none' };
  }

  // 迷思 4：漏選正方形（例如四直角題只選長方形，或平行家族漏選正方形）
  if (expectedSet.has('square') && !selectedSet.has('square')) {
    return {
      passed: false,
      misconceptionTag: 'square_missing_in_rectangle',
      hint: `${skin.hintLead}條件最嚴格的正方形同時符合長方形、菱形與平行四邊形喔，別漏選它！`,
      visualCue: U2_MISCONCEPTION_GUIDANCE.square_missing_in_rectangle.visualCue,
    };
  }

  // 迷思 3：混淆平行四邊形與梯形
  const trapezoidMistake =
    (expectedSet.has('trapezoid') && selectedSet.size > 1) ||
    (expectedSet.has('trapezoid') && !selectedSet.has('trapezoid')) ||
    (!expectedSet.has('trapezoid') && selectedSet.has('trapezoid'));
  if (trapezoidMistake) {
    return {
      passed: false,
      misconceptionTag: 'parallelogram_vs_trapezoid',
      hint: `${skin.hintLead}數數有「幾雙」對邊平行：只有一雙是梯形，兩雙才是平行四邊形家族喔！`,
      visualCue: U2_MISCONCEPTION_GUIDANCE.parallelogram_vs_trapezoid.visualCue,
    };
  }

  // 檢查是否多選了不符條件的形狀或漏選了另一種
  const hasExtra = [...selectedSet].some((k) => !expectedSet.has(k));
  if (hasExtra) {
    return {
      passed: false,
      misconceptionTag: 'quad_property_check',
      hint: `${skin.hintLead}有幾個選到的形狀不完全符合條件喔！逐一核對直角方框與等長短線。`,
      visualCue: 'fence_corner_flash',
    };
  }

  return {
    passed: false,
    misconceptionTag: 'quad_property_check',
    hint: `${skin.hintLead}你選的都符合條件，但還漏掉其他也符合的四邊形家族成員喔！再找找看。`,
    visualCue: 'parallel_pair_flash',
  };
}

/* ============================================================================
 * Stage 4：對角線草皮剪裁（分割與全等三角形，2-3 + S-4-6）
 * ============================================================================ */

export type U2DiagonalCutOutcome =
  | 'congruent_isosceles_right'
  | 'congruent_scalene_right'
  | 'congruent_obtuse_scalene'
  | 'congruent_isosceles_obtuse'
  | 'congruent_isosceles_acute'
  | 'not_congruent';

export interface U2DiagonalAnalysis {
  congruent: boolean;
  tri1SidesSq: [number, number, number];
  tri2SidesSq: [number, number, number];
  tri1IsRight: boolean;
  tri1IsIsosceles: boolean;
  tri1IsObtuse: boolean;
}

/**
 * 純整數／精確距離平方驗算：沿頂點 diagStartIdx 到 (diagStartIdx + 2) 對角線剪開四邊形，
 * 檢查兩三角形三邊長平方集合是否全等（SSS）與三角形角度／邊長類型。
 */
export function analyzeDiagonalCut(
  vertices: readonly [Point2D, Point2D, Point2D, Point2D],
  diagStartIdx: 0 | 1
): U2DiagonalAnalysis {
  const a = vertices[diagStartIdx];
  const b = vertices[(diagStartIdx + 1) % 4];
  const c = vertices[(diagStartIdx + 2) % 4];
  const d = vertices[(diagStartIdx + 3) % 4];

  const sortThree = (x: number, y: number, z: number): [number, number, number] => {
    const arr = [x, y, z].sort((m, n) => m - n);
    return [arr[0], arr[1], arr[2]];
  };

  const t1 = sortThree(distSq2D(a, b), distSq2D(b, c), distSq2D(c, a));
  const t2 = sortThree(distSq2D(a, d), distSq2D(d, c), distSq2D(c, a));

  const eps = 1e-6;
  const congruent =
    Math.abs(t1[0] - t2[0]) < eps &&
    Math.abs(t1[1] - t2[1]) < eps &&
    Math.abs(t1[2] - t2[2]) < eps;

  const legSum = t1[0] + t1[1];
  const tri1IsRight = Math.abs(legSum - t1[2]) < eps;
  const tri1IsObtuse = legSum < t1[2] - eps;
  const tri1IsIsosceles =
    Math.abs(t1[0] - t1[1]) < eps || Math.abs(t1[1] - t1[2]) < eps;

  return {
    congruent,
    tri1SidesSq: t1,
    tri2SidesSq: t2,
    tri1IsRight,
    tri1IsIsosceles,
    tri1IsObtuse,
  };
}

export interface U2Stage4Question {
  id: string;
  signature: string;
  skinId: U2StorySkinId;
  quadKind: U2QuadKind;
  quadLabel: string;
  rotationDeg: U2RotationDeg;
  /** 精確整數座標（供驗算） */
  exactVertices: [Point2D, Point2D, Point2D, Point2D];
  /** 對應 SVG 繪圖座標（中心 180, 125） */
  svgVertices: [Point2D, Point2D, Point2D, Point2D];
  diagStartIdx: 0 | 1;
  expectedOutcome: U2DiagonalCutOutcome;
  rightAngleVertexIndices: number[];
  edgeTickCounts: [number, number, number, number];
  edgeParallelArrows: [number, number, number, number];
  scenario: string;
  prompt: string;
  options: U2ChoiceOption[];
  correctOptionId: string;
  successDetail: string;
}

interface U2CutSpec {
  quadKind: U2QuadKind;
  quadLabel: string;
  exactVertices: [Point2D, Point2D, Point2D, Point2D];
  diagStartIdx: 0 | 1;
  expectedOutcome: U2DiagonalCutOutcome;
  rightAngleVertexIndices: number[];
  edgeTickCounts: [number, number, number, number];
  edgeParallelArrows: [number, number, number, number];
  correctLabel: string;
  distractorLabels: [string, string, string];
  successDetail: string;
}

const U2_CUT_SPECS: readonly U2CutSpec[] = [
  {
    quadKind: 'square',
    quadLabel: '正方形',
    exactVertices: [
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 4 },
      { x: 0, y: 4 },
    ],
    diagStartIdx: 0,
    expectedOutcome: 'congruent_isosceles_right',
    rightAngleVertexIndices: [0, 1, 2, 3],
    edgeTickCounts: [1, 1, 1, 1],
    edgeParallelArrows: [1, 2, 1, 2],
    correctLabel: '兩個全等的等腰直角三角形',
    distractorLabels: [
      '兩個不全等的直角三角形',
      '兩個全等的鈍角三角形',
      '兩個全等的正三角形',
    ],
    successDetail: '正方形四邊等長且有四個直角，沿對角線剪開剛好分成兩個全等的等腰直角三角形！',
  },
  {
    quadKind: 'rectangle',
    quadLabel: '長方形（長大於寬）',
    exactVertices: [
      { x: 0, y: 0 },
      { x: 6, y: 0 },
      { x: 6, y: 3 },
      { x: 0, y: 3 },
    ],
    diagStartIdx: 0,
    expectedOutcome: 'congruent_scalene_right',
    rightAngleVertexIndices: [0, 1, 2, 3],
    edgeTickCounts: [2, 1, 2, 1],
    edgeParallelArrows: [1, 2, 1, 2],
    correctLabel: '兩個全等的直角三角形（三邊不等長）',
    distractorLabels: [
      '兩個全等的等腰直角三角形',
      '兩個不全等的直角三角形',
      '兩個全等的鈍角三角形',
    ],
    successDetail: '長方形的長和寬不一樣長，沿對角線剪開會得到兩個全等但三邊不等長的直角三角形！',
  },
  {
    quadKind: 'parallelogram',
    quadLabel: '平行四邊形',
    exactVertices: [
      { x: 0, y: 0 },
      { x: 6, y: 0 },
      { x: 8, y: 4 },
      { x: 2, y: 4 },
    ],
    diagStartIdx: 0,
    expectedOutcome: 'congruent_obtuse_scalene',
    rightAngleVertexIndices: [],
    edgeTickCounts: [2, 1, 2, 1],
    edgeParallelArrows: [1, 2, 1, 2],
    correctLabel: '兩個全等的鈍角三角形',
    distractorLabels: [
      '兩個全等的直角三角形',
      '兩個不全等的三角形',
      '兩個全等的正三角形',
    ],
    successDetail: '平行四邊形對邊等長，沿對角線剪開旋轉 180° 就能完全重疊，是兩個全等的鈍角三角形！',
  },
  {
    quadKind: 'rhombus',
    quadLabel: '菱形',
    // 3-4-5 畢氏三元組構成精確整數邊長 5 的菱形，沿長對角線剪出等腰鈍角三角形
    exactVertices: [
      { x: 0, y: 0 },
      { x: 5, y: 0 },
      { x: 8, y: 4 },
      { x: 3, y: 4 },
    ],
    diagStartIdx: 0,
    expectedOutcome: 'congruent_isosceles_obtuse',
    rightAngleVertexIndices: [],
    edgeTickCounts: [1, 1, 1, 1],
    edgeParallelArrows: [1, 2, 1, 2],
    correctLabel: '兩個全等的等腰鈍角三角形',
    distractorLabels: [
      '兩個全等的直角三角形',
      '兩個不全等的三角形',
      '兩個全等的正三角形',
    ],
    successDetail: '菱形四條邊一樣長，沿長對角線剪開會得到兩個全等的等腰鈍角三角形！',
  },
  {
    quadKind: 'rhombus',
    quadLabel: '菱形',
    // 同菱形沿短對角線 (5,0)-(3,4) 剪出等腰銳角三角形
    exactVertices: [
      { x: 0, y: 0 },
      { x: 5, y: 0 },
      { x: 8, y: 4 },
      { x: 3, y: 4 },
    ],
    diagStartIdx: 1,
    expectedOutcome: 'congruent_isosceles_acute',
    rightAngleVertexIndices: [],
    edgeTickCounts: [1, 1, 1, 1],
    edgeParallelArrows: [1, 2, 1, 2],
    correctLabel: '兩個全等的等腰銳角三角形',
    distractorLabels: [
      '兩個全等的直角三角形',
      '兩個不全等的三角形',
      '兩個全等的鈍角三角形',
    ],
    successDetail: '菱形四條邊一樣長，沿短對角線剪開會得到兩個全等的等腰銳角三角形！',
  },
  {
    quadKind: 'trapezoid',
    quadLabel: '直角梯形',
    exactVertices: [
      { x: 0, y: 0 },
      { x: 6, y: 0 },
      { x: 3, y: 4 },
      { x: 0, y: 4 },
    ],
    diagStartIdx: 0,
    expectedOutcome: 'not_congruent',
    rightAngleVertexIndices: [0, 3],
    edgeTickCounts: [0, 0, 0, 0],
    edgeParallelArrows: [1, 0, 1, 0],
    correctLabel: '兩個不全等的三角形',
    distractorLabels: [
      '兩個全等的直角三角形',
      '兩個全等的等腰三角形',
      '兩個全等的鈍角三角形',
    ],
    successDetail: '梯形的上底和下底不一樣長，沿對角線剪開的兩個三角形大小不同，沒辦法疊合全等喔！',
  },
  {
    quadKind: 'trapezoid',
    quadLabel: '梯形',
    exactVertices: [
      { x: 0, y: 0 },
      { x: 7, y: 0 },
      { x: 5, y: 4 },
      { x: 2, y: 4 },
    ],
    diagStartIdx: 0,
    expectedOutcome: 'not_congruent',
    rightAngleVertexIndices: [],
    edgeTickCounts: [0, 0, 0, 0],
    edgeParallelArrows: [1, 0, 1, 0],
    correctLabel: '兩個不全等的三角形',
    distractorLabels: [
      '兩個全等的等腰三角形',
      '兩個全等的直角三角形',
      '兩個全等的鈍角三角形',
    ],
    successDetail: '梯形只有一雙對邊平行且上下底長度不同，剪開後兩塊三角形大小不一樣，不是全等圖形！',
  },
];

function mapExactToSvgVertices(
  verts: readonly [Point2D, Point2D, Point2D, Point2D]
): [Point2D, Point2D, Point2D, Point2D] {
  const xs = verts.map((v) => v.x);
  const ys = verts.map((v) => v.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const scale = Math.min(148 / spanX, 96 / spanY);
  const midX = (minX + maxX) * 0.5;
  const midY = (minY + maxY) * 0.5;
  const cx = 180;
  const cy = 125;

  return verts.map((v) => ({
    x: cx + (v.x - midX) * scale,
    // 螢幕 y 軸朝下，數學 y 軸朝上，翻轉 y 讓上底在上
    y: cy - (v.y - midY) * scale,
  })) as [Point2D, Point2D, Point2D, Point2D];
}

function buildU2Stage4Question(
  rng: RngFn,
  slotIndex: number,
  skin: U2StorySkinSpec
): U2Stage4Question {
  const slotPools: U2CutSpec[][] = [
    [U2_CUT_SPECS[0]], // square
    [U2_CUT_SPECS[1]], // rectangle
    [U2_CUT_SPECS[2]], // parallelogram
    [U2_CUT_SPECS[3], U2_CUT_SPECS[4]], // rhombus (long or short diagonal)
    [U2_CUT_SPECS[5], U2_CUT_SPECS[6]], // trapezoid (right or isosceles)
  ];
  const spec = pickOne(slotPools[slotIndex % slotPools.length], rng);
  const rotationDeg = pickOne(U2_ROTATION_ANGLES, rng);

  const correctOption: U2ChoiceOption = {
    id: spec.expectedOutcome,
    label: spec.correctLabel,
  };
  const distractors: U2ChoiceOption[] = spec.distractorLabels.map((label, idx) => ({
    id: `dist-${idx}`,
    label,
  }));
  const options = makeFourChoiceOptions(
    correctOption,
    distractors,
    [],
    rng,
    (o) => o.label
  );

  return {
    id: `u2-s4-${spec.expectedOutcome}-${rotationDeg}`,
    signature: `s4:${spec.expectedOutcome}:${spec.quadLabel}:${rotationDeg}`,
    skinId: skin.id,
    quadKind: spec.quadKind,
    quadLabel: spec.quadLabel,
    rotationDeg,
    exactVertices: [...spec.exactVertices] as [Point2D, Point2D, Point2D, Point2D],
    svgVertices: mapExactToSvgVertices(spec.exactVertices),
    diagStartIdx: spec.diagStartIdx,
    expectedOutcome: spec.expectedOutcome,
    rightAngleVertexIndices: [...spec.rightAngleVertexIndices],
    edgeTickCounts: [...spec.edgeTickCounts] as [number, number, number, number],
    edgeParallelArrows: [...spec.edgeParallelArrows] as [number, number, number, number],
    scenario: skin.s4Scenario(spec.quadLabel),
    prompt: '沿著這條紅色對角線剪開後，會剪出哪兩種三角形？',
    options,
    correctOptionId: correctOption.id,
    successDetail: `${skin.worldLabel}剪裁命中！${spec.successDetail}`,
  };
}

export function generateU2Stage4Round(
  rng: RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  storage?: DeckStorageAdapter
): U2Stage4Question[] {
  const slotOrder = shuffleWithRng([0, 1, 2, 3, 4], rng);
  const skinSchedule = buildStorySkinSchedule(U2_STORY_SKINS, 5, rng);
  return generateFreshProcedural<U2Stage4Question>({
    deckKey: 'g4s2_math_u2_stage4',
    semesterId: 'g4s2',
    count: 5,
    generator: (r, idx) => buildU2Stage4Question(r, slotOrder[idx], skinSchedule[idx]),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures,
    storage,
  });
}

export function evaluateU2Stage4Answer(
  question: U2Stage4Question,
  chosenOptionId: string
): U2EvalResult {
  if (chosenOptionId === question.correctOptionId) {
    return { passed: true, visualCue: 'diagonal_split_pulse' };
  }
  const skin = U2_SKIN_MAP[question.skinId];
  if (question.quadKind === 'trapezoid') {
    return {
      passed: false,
      misconceptionTag: 'diagonal_congruence_check',
      hint: `${skin.hintLead}比比上下兩條平行邊一樣長嗎？一長一短沿對角線剪開，兩塊三角形無法完全疊合喔！`,
      visualCue: 'diagonal_split_pulse',
    };
  }
  if (question.quadKind === 'rectangle') {
    return {
      passed: false,
      misconceptionTag: 'diagonal_congruence_check',
      hint: `${skin.hintLead}長方形雖有直角，但「長」和「寬」不一樣長喔！想想剪出的直角三角形三邊會相等嗎？`,
      visualCue: 'diagonal_split_pulse',
    };
  }
  if (question.quadKind === 'square') {
    return {
      passed: false,
      misconceptionTag: 'rotated_square_as_rhombus',
      hint: `${skin.hintLead}正方形原本就有四個 90° 直角與四條等長邊，剪開後每個三角形都有直角和兩條等長邊喔！`,
      visualCue: 'turf_calibration_glow',
    };
  }
  return {
    passed: false,
    misconceptionTag: 'diagonal_congruence_check',
    hint: `${skin.hintLead}先看對邊是否等長、原圖有沒有直角，再想想轉個方向兩塊三角形能不能完全疊合！`,
    visualCue: 'diagonal_split_pulse',
  };
}

/* ============================================================================
 * Stage 5：格點球場畫線師（8×6 整數點陣互動選第 4 頂點，嚴格向量外積驗算）
 * ============================================================================ */

export type U2GridTargetKind = 'parallelogram' | 'rectangle' | 'trapezoid';

export interface U2Stage5Question {
  id: string;
  signature: string;
  skinId: U2StorySkinId;
  targetKind: U2GridTargetKind;
  targetLabel: string;
  /** 球場已定好的 3 個依序頂點 A — B — C */
  fixedPoints: [GridPoint2D, GridPoint2D, GridPoint2D];
  scenario: string;
  prompt: string;
  successDetail: string;
}

export interface U2GridQuadEvaluation extends U2EvalResult {
  isConvex: boolean;
  isCollinear: boolean;
  parallelPairs: number;
  rightAngles: number;
  actualKind: U2QuadKind | 'general_quad' | 'invalid';
}

/**
 * 嚴格以純整數向量外積 dx1 * dy2 - dy1 * dx2 !== 0 驗算四邊形 A-B-C-D：
 * 1. 四點相異且在 8×6 整數點陣內
 * 2. 任連續三點不共線（4 個外積皆不為 0）且同號（嚴格凸四邊形，無凹角亦無自交）
 * 3. 梯形嚴格滿足「僅有一雙對邊平行」（parallelPairs === 1）
 * 4. 平行四邊形滿足兩雙對邊平行（parallelPairs === 2）
 * 5. 長方形滿足兩雙對邊平行且四個直角（parallelPairs === 2 && rightAngles === 4）
 */
export function evaluateU2GridQuad(
  a: GridPoint2D,
  b: GridPoint2D,
  c: GridPoint2D,
  d: GridPoint2D,
  targetKind: U2GridTargetKind
): U2GridQuadEvaluation {
  // 檢查範圍與相異
  const inBounds =
    Number.isInteger(d.x) &&
    Number.isInteger(d.y) &&
    d.x >= 0 &&
    d.x < U2_GRID_COLS &&
    d.y >= 0 &&
    d.y < U2_GRID_ROWS;
  if (!inBounds || sameGridPoint(d, a) || sameGridPoint(d, b) || sameGridPoint(d, c)) {
    return {
      passed: false,
      isConvex: false,
      isCollinear: true,
      parallelPairs: 0,
      rightAngles: 0,
      actualKind: 'invalid',
      misconceptionTag: 'grid_collinear_or_concave',
      hint: '請在 8×6 點陣中點選一個還沒被使用的新格點作為第 4 個頂點 D 喔！',
      visualCue: 'fence_corner_flash',
    };
  }

  // 四條依序邊向量 A->B, B->C, C->D, D->A
  const e0x = b.x - a.x;
  const e0y = b.y - a.y;
  const e1x = c.x - b.x;
  const e1y = c.y - b.y;
  const e2x = d.x - c.x;
  const e2y = d.y - c.y;
  const e3x = a.x - d.x;
  const e3y = a.y - d.y;

  // 四個轉角外積（dx1 * dy2 - dy1 * dx2）
  const c0 = cross2D(e0x, e0y, e1x, e1y);
  const c1 = cross2D(e1x, e1y, e2x, e2y);
  const c2 = cross2D(e2x, e2y, e3x, e3y);
  const c3 = cross2D(e3x, e3y, e0x, e0y);

  const isCollinear = c0 === 0 || c1 === 0 || c2 === 0 || c3 === 0;
  const allPos = c0 > 0 && c1 > 0 && c2 > 0 && c3 > 0;
  const allNeg = c0 < 0 && c1 < 0 && c2 < 0 && c3 < 0;
  const isConvex = !isCollinear && (allPos || allNeg);

  if (!isConvex) {
    return {
      passed: false,
      isConvex: false,
      isCollinear,
      parallelPairs: 0,
      rightAngles: 0,
      actualKind: 'invalid',
      misconceptionTag: 'grid_collinear_or_concave',
      hint: isCollinear
        ? '有三個頂點排在同一條直線上了，圍不出四邊形喔！換一個不在同一直線上的格點試試看。'
        : '這樣連線會出現內凹或線條交叉喔！把頂點 D 往外側移一點，讓四條邊順順圍成凸四邊形。',
      visualCue: 'fence_corner_flash',
    };
  }

  // 驗算兩雙對邊是否平行（外積為 0）
  const abParallelCd = cross2D(e0x, e0y, e2x, e2y) === 0;
  const bcParallelDa = cross2D(e1x, e1y, e3x, e3y) === 0;
  const parallelPairs = (abParallelCd ? 1 : 0) + (bcParallelDa ? 1 : 0);

  // 驗算四個頂角是否為 90° 直角（內積為 0）
  const r0 = dot2D(e0x, e0y, e1x, e1y) === 0 ? 1 : 0;
  const r1 = dot2D(e1x, e1y, e2x, e2y) === 0 ? 1 : 0;
  const r2 = dot2D(e2x, e2y, e3x, e3y) === 0 ? 1 : 0;
  const r3 = dot2D(e3x, e3y, e0x, e0y) === 0 ? 1 : 0;
  const rightAngles = r0 + r1 + r2 + r3;

  const d0 = distSq2D(a, b);
  const d1 = distSq2D(b, c);
  const d2 = distSq2D(c, d);
  const d3 = distSq2D(d, a);
  const allSidesEqual = d0 === d1 && d1 === d2 && d2 === d3;

  let actualKind: U2QuadKind | 'general_quad' = 'general_quad';
  if (parallelPairs === 2) {
    if (rightAngles === 4) {
      actualKind = allSidesEqual ? 'square' : 'rectangle';
    } else {
      actualKind = allSidesEqual ? 'rhombus' : 'parallelogram';
    }
  } else if (parallelPairs === 1) {
    actualKind = 'trapezoid';
  }

  if (targetKind === 'trapezoid') {
    if (parallelPairs === 1) {
      return {
        passed: true,
        isConvex: true,
        isCollinear: false,
        parallelPairs,
        rightAngles,
        actualKind,
        visualCue: 'none',
      };
    }
    if (parallelPairs === 2) {
      return {
        passed: false,
        isConvex: true,
        isCollinear: false,
        parallelPairs,
        rightAngles,
        actualKind,
        misconceptionTag: 'parallelogram_vs_trapezoid',
        hint: U2_MISCONCEPTION_GUIDANCE.parallelogram_vs_trapezoid.hint,
        visualCue: U2_MISCONCEPTION_GUIDANCE.parallelogram_vs_trapezoid.visualCue,
      };
    }
    return {
      passed: false,
      isConvex: true,
      isCollinear: false,
      parallelPairs,
      rightAngles,
      actualKind,
      misconceptionTag: 'grid_wrong_quad_type',
      hint: '目前一雙平行的對邊都沒有喔！試著讓新畫的邊和其中一條已知邊保持相同方向平行。',
      visualCue: 'parallel_pair_flash',
    };
  }

  if (targetKind === 'rectangle') {
    if (parallelPairs === 2 && rightAngles === 4) {
      return {
        passed: true,
        isConvex: true,
        isCollinear: false,
        parallelPairs,
        rightAngles,
        actualKind,
        visualCue: 'none',
      };
    }
    return {
      passed: false,
      isConvex: true,
      isCollinear: false,
      parallelPairs,
      rightAngles,
      actualKind,
      misconceptionTag: 'grid_wrong_quad_type',
      hint: '長方形需要兩雙對邊互相平行，而且四個角落都要是 90° 直角！數數看從 B 到 A 走了幾格，從 C 照樣走就能找到 D 喔。',
      visualCue: 'fence_corner_flash',
    };
  }

  // targetKind === 'parallelogram'
  if (parallelPairs === 2) {
    return {
      passed: true,
      isConvex: true,
      isCollinear: false,
      parallelPairs,
      rightAngles,
      actualKind,
      visualCue: 'none',
    };
  }
  if (parallelPairs === 1) {
    return {
      passed: false,
      isConvex: true,
      isCollinear: false,
      parallelPairs,
      rightAngles,
      actualKind,
      misconceptionTag: 'parallelogram_vs_trapezoid',
      hint: U2_MISCONCEPTION_GUIDANCE.parallelogram_vs_trapezoid.hint,
      visualCue: U2_MISCONCEPTION_GUIDANCE.parallelogram_vs_trapezoid.visualCue,
    };
  }
  return {
    passed: false,
    isConvex: true,
    isCollinear: false,
    parallelPairs,
    rightAngles,
    actualKind,
    misconceptionTag: 'grid_wrong_quad_type',
    hint: '平行四邊形需要「兩雙」對邊都互相平行！先觀察從 B 到 C 橫移和直移了幾格，從 A 走一樣的步數就能找到 D。',
    visualCue: 'parallel_pair_flash',
  };
}

/** 掃描 8×6 整數點陣，列出所有符合目標四邊形條件的合法第 4 頂點 */
export function findValidU2GridPoints(
  a: GridPoint2D,
  b: GridPoint2D,
  c: GridPoint2D,
  targetKind: U2GridTargetKind
): GridPoint2D[] {
  const valid: GridPoint2D[] = [];
  for (let y = 0; y < U2_GRID_ROWS; y++) {
    for (let x = 0; x < U2_GRID_COLS; x++) {
      const pt = { x, y };
      if (evaluateU2GridQuad(a, b, c, pt, targetKind).passed) {
        valid.push(pt);
      }
    }
  }
  return valid;
}

interface U2GridPuzzlePreset {
  id: string;
  targetKind: U2GridTargetKind;
  fixedPoints: [GridPoint2D, GridPoint2D, GridPoint2D];
  scenario: string;
  successDetail: string;
}

const U2_GRID_PRESETS: readonly U2GridPuzzlePreset[] = [
  // 長方形（含水平與 45° 斜放整數格點）
  {
    id: 'rect-horiz-1',
    targetKind: 'rectangle',
    fixedPoints: [{ x: 1, y: 1 }, { x: 6, y: 1 }, { x: 6, y: 4 }],
    scenario: '球場準備在內野鋪設長方形牛棚區，A、B、C 三個角釘已經打好！',
    successDetail: '太精準了！四個角落都是 90° 直角且兩雙對邊等長平行，長方形牛棚區完成！',
  },
  {
    id: 'rect-horiz-2',
    targetKind: 'rectangle',
    fixedPoints: [{ x: 2, y: 4 }, { x: 2, y: 1 }, { x: 6, y: 1 }],
    scenario: '記者席看台需要圍成標準長方形，已標好 A—B—C 兩條垂直邊。',
    successDetail: '完美直角收邊！長方形記者席四個角都是 90°，對邊完全平行！',
  },
  {
    id: 'rect-tilted-45',
    targetKind: 'rectangle',
    // AB=(2,-2), BC=(3,3) -> dot=0, D=(4,5) 完美落在 8×6 內
    fixedPoints: [{ x: 1, y: 2 }, { x: 3, y: 0 }, { x: 6, y: 3 }],
    scenario: '外野紀念廣場設計成「斜放的長方形」，A、B、C 三點已經定位完成！',
    successDetail: '超厲害！就算斜放在格點上，四個角依然全是 90° 直角，標準斜放長方形完成！',
  },
  // 平行四邊形（含水平底與斜底）
  {
    id: 'para-horiz-1',
    targetKind: 'parallelogram',
    fixedPoints: [{ x: 2, y: 1 }, { x: 6, y: 1 }, { x: 5, y: 4 }],
    scenario: '跑壘衝刺區要畫成平行四邊形，A—B 與 B—C 兩條邊已經先拉好白線。',
    successDetail: '兩雙對邊分別平行且步數完全對齊，平行四邊形跑壘區畫線成功！',
  },
  {
    id: 'para-horiz-2',
    targetKind: 'parallelogram',
    fixedPoints: [{ x: 1, y: 4 }, { x: 5, y: 4 }, { x: 6, y: 1 }],
    scenario: '內野草皮要設計一塊平行的斜邊休息區，請找出唯一的第 4 個頂點 D！',
    successDetail: '從 A 出發走和 B 到 C 一樣的格數，兩雙對邊穩穩平行，平行四邊形完成！',
  },
  {
    id: 'para-tilted-1',
    targetKind: 'parallelogram',
    fixedPoints: [{ x: 1, y: 2 }, { x: 4, y: 1 }, { x: 6, y: 3 }],
    scenario: '斜角熱身草皮需要圍出一個平行四邊形，觀察 A—B 與 B—C 的斜率格數吧！',
    successDetail: '兩雙斜邊的橫移與直移步數完全一致，斜放平行四邊形完美鎖定！',
  },
  {
    id: 'para-tilted-2',
    targetKind: 'parallelogram',
    fixedPoints: [{ x: 2, y: 4 }, { x: 5, y: 3 }, { x: 6, y: 1 }],
    scenario: '教練想把三壘旁草皮畫成平行四邊形，找出讓兩雙對邊都平行的第 4 頂點。',
    successDetail: '精準算出對應步數，兩雙對邊互相平行的平行四邊形大功告成！',
  },
  // 梯形（嚴格僅有一雙對邊平行，且平行四邊形點也在格內作為真實挑戰）
  {
    id: 'trap-horiz-1',
    targetKind: 'trapezoid',
    fixedPoints: [{ x: 2, y: 1 }, { x: 5, y: 1 }, { x: 6, y: 4 }],
    scenario: '外野觀眾台要畫成「梯形」，切記只能有「一雙」對邊互相平行喔！',
    successDetail: '太棒了！這塊場地只有一雙對邊互相平行、另一雙不平行，是標準梯形！',
  },
  {
    id: 'trap-horiz-2',
    targetKind: 'trapezoid',
    fixedPoints: [{ x: 1, y: 4 }, { x: 6, y: 4 }, { x: 5, y: 1 }],
    scenario: '全壘打牆前草皮要修剪成「梯形」，小心別點成兩雙平行的平行四邊形喔！',
    successDetail: '避開了平行四邊形陷阱，精準畫出只有一雙對邊平行的梯形！',
  },
  {
    id: 'trap-right-1',
    targetKind: 'trapezoid',
    fixedPoints: [{ x: 1, y: 1 }, { x: 1, y: 4 }, { x: 6, y: 4 }],
    scenario: '本壘後方要圍出一塊「梯形」器材區（已有一組直角邊），點出第 4 頂點 D！',
    successDetail: '精準畫出梯形！雖然左邊有直角，但因為上下底不一樣長，所以只有一雙對邊平行喔！',
  },
  {
    id: 'trap-vert-1',
    targetKind: 'trapezoid',
    fixedPoints: [{ x: 2, y: 1 }, { x: 2, y: 4 }, { x: 5, y: 5 }],
    scenario: '左外野通道要圍成「梯形」，找一個讓左右對邊平行、但上下不平行的頂點 D！',
    successDetail: '完美！只有左右這雙對邊互相平行，上下兩邊不平行，標準梯形完成！',
  },
];

const TARGET_KIND_LABELS: Readonly<Record<U2GridTargetKind, string>> = {
  rectangle: '長方形',
  parallelogram: '平行四邊形',
  trapezoid: '梯形',
};

function buildU2Stage5Question(
  rng: RngFn,
  slotIndex: number,
  skin: U2StorySkinSpec
): U2Stage5Question {
  const slotTargets: U2GridTargetKind[] = [
    'rectangle',
    'parallelogram',
    'trapezoid',
    'parallelogram',
    'trapezoid',
  ];
  const targetKind = slotTargets[slotIndex % slotTargets.length];
  const pool = U2_GRID_PRESETS.filter((p) => p.targetKind === targetKind);
  const preset = pickOne(pool, rng);
  const targetLabel = TARGET_KIND_LABELS[targetKind];

  // 搜尋所有合法整數平移量 (dx, dy)，確保 3 個固定點與至少 1 個正解頂點 D 皆落在 8×6 點陣內
  const validShifts: Array<{ dx: number; dy: number }> = [];
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const shifted = preset.fixedPoints.map((p) => ({
        x: p.x + dx,
        y: p.y + dy,
      })) as [GridPoint2D, GridPoint2D, GridPoint2D];
      const allInBounds = shifted.every(
        (p) => p.x >= 0 && p.x < U2_GRID_COLS && p.y >= 0 && p.y < U2_GRID_ROWS
      );
      if (!allInBounds) continue;
      if (findValidU2GridPoints(shifted[0], shifted[1], shifted[2], targetKind).length > 0) {
        validShifts.push({ dx, dy });
      }
    }
  }
  const shift = validShifts.length > 0 ? pickOne(validShifts, rng) : { dx: 0, dy: 0 };
  const shiftedFixed = preset.fixedPoints.map((p) => ({
    x: p.x + shift.dx,
    y: p.y + shift.dy,
  })) as [GridPoint2D, GridPoint2D, GridPoint2D];

  return {
    id: `u2-s5-${preset.id}-s${shift.dx}_${shift.dy}`,
    signature: `s5:${preset.id}:${shift.dx},${shift.dy}`,
    skinId: skin.id,
    targetKind,
    targetLabel,
    fixedPoints: shiftedFixed,
    scenario: skin.s5Scenario(targetLabel),
    prompt: skin.s5Prompt(targetLabel),
    successDetail: `${skin.worldLabel}畫線成功！${preset.successDetail}`,
  };
}

export function generateU2Stage5Round(
  rng: RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  storage?: DeckStorageAdapter
): U2Stage5Question[] {
  const slotOrder = shuffleWithRng([0, 1, 2, 3, 4], rng);
  const skinSchedule = buildStorySkinSchedule(U2_STORY_SKINS, 5, rng);
  return generateFreshProcedural<U2Stage5Question>({
    deckKey: 'g4s2_math_u2_stage5',
    semesterId: 'g4s2',
    count: 5,
    generator: (r, idx) => buildU2Stage5Question(r, slotOrder[idx], skinSchedule[idx]),
    getSignature: (q) => q.signature,
    rng,
    prevSignatures,
    storage,
  });
}
