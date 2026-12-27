/**
 * 康軒四上英語《Wonder World 3》Unit 4: Earthquake Drill 零 UI 相依純空間與邏輯核心
 *
 * 嚴格鎖定課綱白名單（絕不超綱）：
 * - 核心單字（6）：in, on, under, box, chair, desk（搭配複習 Unit 3 文具）
 * - 單數問答句型：Where's the ...? -> It's in/on/under the ...（絕不考複數 Where are）
 * - Phonics：短母音 o vs 長母音 o_e（靜音 e 魔法）
 * - 地震防災：Drop -> Cover -> Hold on 與 under the desk 掩蔽
 */
import type { StationeryId } from './englishUnit03Engine';

export type PrepId = 'in' | 'on' | 'under';
export type FurnitureId = 'box' | 'chair' | 'desk';
export type PhonicsOKind = 'short_o' | 'long_oe';
export type DrillStepId = 'drop' | 'cover' | 'hold_on';
export type SupplyItemId = 'helmet' | 'flashlight' | 'water';
export type TreasureItemId = StationeryId | SupplyItemId;

/** 6 個符合自然物理直覺的教室格位（避開不自然的 in the chair） */
export type ClassroomSpotId =
  | 'in_box'
  | 'on_box'
  | 'on_chair'
  | 'under_chair'
  | 'on_desk'
  | 'under_desk';

export interface ClassroomSpotSpec {
  id: ClassroomSpotId;
  prep: PrepId;
  furniture: FurnitureId;
  phraseEn: string;
  zhLabel: string;
}

export const CLASSROOM_SPOTS: readonly ClassroomSpotSpec[] = [
  { id: 'in_box', prep: 'in', furniture: 'box', phraseEn: 'in the box', zhLabel: '置物箱裡面' },
  { id: 'on_box', prep: 'on', furniture: 'box', phraseEn: 'on the box', zhLabel: '置物箱上面' },
  { id: 'on_chair', prep: 'on', furniture: 'chair', phraseEn: 'on the chair', zhLabel: '椅子上面' },
  { id: 'under_chair', prep: 'under', furniture: 'chair', phraseEn: 'under the chair', zhLabel: '椅子下面' },
  { id: 'on_desk', prep: 'on', furniture: 'desk', phraseEn: 'on the desk', zhLabel: '課桌上面' },
  { id: 'under_desk', prep: 'under', furniture: 'desk', phraseEn: 'under the desk', zhLabel: '課桌下面' },
];

export const CLASSROOM_SPOT_MAP: Record<ClassroomSpotId, ClassroomSpotSpec> = {
  in_box: CLASSROOM_SPOTS[0],
  on_box: CLASSROOM_SPOTS[1],
  on_chair: CLASSROOM_SPOTS[2],
  under_chair: CLASSROOM_SPOTS[3],
  on_desk: CLASSROOM_SPOTS[4],
  under_desk: CLASSROOM_SPOTS[5],
};

export const CLASSROOM_SPOT_IDS: readonly ClassroomSpotId[] = CLASSROOM_SPOTS.map((s) => s.id);

export interface FurnitureSpec {
  id: FurnitureId;
  word: FurnitureId;
  zhLabel: string;
  fixedPrefix: string;
  missingParts: string[];
  distractorParts: string[];
}

export const FURNITURE_LIST: readonly FurnitureSpec[] = [
  {
    id: 'box',
    word: 'box',
    zhLabel: '置物箱／盒子',
    fixedPrefix: 'b',
    missingParts: ['o', 'x'],
    distractorParts: ['a', 's'],
  },
  {
    id: 'chair',
    word: 'chair',
    zhLabel: '椅子',
    fixedPrefix: 'c',
    missingParts: ['h', 'air'],
    distractorParts: ['k', 'ear'],
  },
  {
    id: 'desk',
    word: 'desk',
    zhLabel: '課桌',
    fixedPrefix: 'd',
    missingParts: ['e', 'sk'],
    distractorParts: ['i', 'st'],
  },
];

export const FURNITURE_MAP: Record<FurnitureId, FurnitureSpec> = {
  box: FURNITURE_LIST[0],
  chair: FURNITURE_LIST[1],
  desk: FURNITURE_LIST[2],
};

export interface SupplySpec {
  id: SupplyItemId;
  word: SupplyItemId;
  zhLabel: string;
}

export const SUPPLY_LIST: readonly SupplySpec[] = [
  { id: 'helmet', word: 'helmet', zhLabel: '安全頭盔' },
  { id: 'flashlight', word: 'flashlight', zhLabel: '手電筒' },
  { id: 'water', word: 'water', zhLabel: '飲用水' },
];

export const SUPPLY_MAP: Record<SupplyItemId, SupplySpec> = {
  helmet: SUPPLY_LIST[0],
  flashlight: SUPPLY_LIST[1],
  water: SUPPLY_LIST[2],
};

export interface MagicOPair {
  id: string;
  baseWord: string;
  magicWord: string;
  baseZh: string;
  magicZh: string;
  baseIcon: 'not' | 'hop' | 'rod' | 'mop' | 'rob' | 'cod';
  magicIcon: 'note' | 'hope' | 'rode' | 'mope' | 'robe' | 'code';
}

export const MAGIC_O_PAIRS: readonly MagicOPair[] = [
  { id: 'not-note', baseWord: 'not', magicWord: 'note', baseZh: '不是／不要', magicZh: '便條紙／音符', baseIcon: 'not', magicIcon: 'note' },
  { id: 'hop-hope', baseWord: 'hop', magicWord: 'hope', baseZh: '單腳跳', magicZh: '希望／許願', baseIcon: 'hop', magicIcon: 'hope' },
  { id: 'rod-rode', baseWord: 'rod', magicWord: 'rode', baseZh: '釣魚竿', magicZh: '騎過車', baseIcon: 'rod', magicIcon: 'rode' },
  { id: 'mop-mope', baseWord: 'mop', magicWord: 'mope', baseZh: '拖把', magicZh: '悶悶不樂', baseIcon: 'mop', magicIcon: 'mope' },
  { id: 'rob-robe', baseWord: 'rob', magicWord: 'robe', baseZh: '搶劫（壞蛋）', magicZh: '長袍／浴袍', baseIcon: 'rob', magicIcon: 'robe' },
  { id: 'cod-code', baseWord: 'cod', magicWord: 'code', baseZh: '鱈魚', magicZh: '密碼鎖', baseIcon: 'cod', magicIcon: 'code' },
];

export interface PhonicsOWordItem {
  word: string;
  kind: PhonicsOKind;
  zhHint: string;
}

export const SHORT_O_WORDS: readonly PhonicsOWordItem[] = [
  { word: 'box', kind: 'short_o', zhHint: '箱子' },
  { word: 'hot', kind: 'short_o', zhHint: '熱的' },
  { word: 'dog', kind: 'short_o', zhHint: '小狗' },
  { word: 'pot', kind: 'short_o', zhHint: '鍋子' },
  { word: 'fox', kind: 'short_o', zhHint: '狐狸' },
  { word: 'top', kind: 'short_o', zhHint: '陀螺／頂端' },
  { word: 'hop', kind: 'short_o', zhHint: '單腳跳' },
  { word: 'mop', kind: 'short_o', zhHint: '拖把' },
  { word: 'not', kind: 'short_o', zhHint: '不是' },
  { word: 'rod', kind: 'short_o', zhHint: '釣竿' },
  { word: 'log', kind: 'short_o', zhHint: '原木' },
  { word: 'jog', kind: 'short_o', zhHint: '慢跑' },
  { word: 'dot', kind: 'short_o', zhHint: '圓點' },
  { word: 'pop', kind: 'short_o', zhHint: '爆開聲' },
];

export const LONG_OE_WORDS: readonly PhonicsOWordItem[] = [
  { word: 'home', kind: 'long_oe', zhHint: '家' },
  { word: 'note', kind: 'long_oe', zhHint: '便條紙' },
  { word: 'nose', kind: 'long_oe', zhHint: '鼻子' },
  { word: 'rose', kind: 'long_oe', zhHint: '玫瑰花' },
  { word: 'bone', kind: 'long_oe', zhHint: '骨頭' },
  { word: 'cone', kind: 'long_oe', zhHint: '甜筒／圓錐' },
  { word: 'hope', kind: 'long_oe', zhHint: '希望' },
  { word: 'robe', kind: 'long_oe', zhHint: '長袍' },
  { word: 'rode', kind: 'long_oe', zhHint: '騎過' },
  { word: 'rope', kind: 'long_oe', zhHint: '繩子' },
  { word: 'hole', kind: 'long_oe', zhHint: '洞口' },
  { word: 'pole', kind: 'long_oe', zhHint: '旗桿' },
  { word: 'vote', kind: 'long_oe', zhHint: '投票' },
  { word: 'joke', kind: 'long_oe', zhHint: '笑話' },
];

const SHORT_O_SET = new Set(SHORT_O_WORDS.map((w) => w.word));
const LONG_OE_SET = new Set(LONG_OE_WORDS.map((w) => w.word));

// ==================== 1. 基礎規則與 Phonics o / o_e ====================

export function classifyPhonicsO(rawWord: string): PhonicsOKind | null {
  const w = rawWord.trim().toLowerCase();
  if (SHORT_O_SET.has(w)) return 'short_o';
  if (LONG_OE_SET.has(w)) return 'long_oe';
  if (MAGIC_O_PAIRS.some((p) => p.baseWord === w)) return 'short_o';
  if (MAGIC_O_PAIRS.some((p) => p.magicWord === w)) return 'long_oe';
  return null;
}

export function formatWhereQuestion(item: string): string {
  return `Where's the ${item}?`;
}

export function formatLocationAnswer(prep: PrepId, furniture: FurnitureId): string {
  return `It's ${prep} the ${furniture}.`;
}

export function evaluateMagicOTransform(
  pair: MagicOPair,
  addedMagicE: boolean,
  targetKind: PhonicsOKind
): {
  valid: boolean;
  builtWord: string;
  expectedWord: string;
  reason: 'ok' | 'missing_magic_e' | 'extra_magic_e';
} {
  const builtWord = addedMagicE ? pair.magicWord : pair.baseWord;
  const expectedWord = targetKind === 'long_oe' ? pair.magicWord : pair.baseWord;
  if (builtWord === expectedWord) {
    return { valid: true, builtWord, expectedWord, reason: 'ok' };
  }
  return {
    valid: false,
    builtWord,
    expectedWord,
    reason: targetKind === 'long_oe' ? 'missing_magic_e' : 'extra_magic_e',
  };
}

export function evaluatePhonicsOSort(
  items: readonly PhonicsOWordItem[],
  assignments: Record<string, PhonicsOKind | null | undefined>
): { valid: boolean; incomplete: boolean; wrongWords: string[] } {
  if (items.some((it) => !assignments[it.word])) {
    return { valid: false, incomplete: true, wrongWords: [] };
  }
  const wrongWords = items
    .filter((it) => assignments[it.word] !== it.kind)
    .map((it) => it.word);
  return { valid: wrongWords.length === 0, incomplete: false, wrongWords };
}

// ==================== 2. 關卡 2：介系詞 ＋ 教室名詞拼讀 ====================

export type SpatialBuildEvalResult =
  | { valid: true; phrase: string }
  | {
      valid: false;
      reason: 'incomplete' | 'wrong_prep' | 'wrong_spelling' | 'both_wrong';
      builtWord?: string;
    };

export function evaluateSpatialBuild(
  spec: FurnitureSpec,
  expectedPrep: PrepId,
  pickedPrep: PrepId | null,
  pickedParts: (string | null)[]
): SpatialBuildEvalResult {
  if (!pickedPrep || pickedParts.length !== spec.missingParts.length || pickedParts.some((p) => !p)) {
    return { valid: false, reason: 'incomplete' };
  }
  const builtWord = `${spec.fixedPrefix}${pickedParts.join('')}`;
  const prepOk = pickedPrep === expectedPrep;
  const wordOk = builtWord === spec.word;

  if (prepOk && wordOk) {
    return { valid: true, phrase: `${pickedPrep} the ${builtWord}` };
  }
  if (!prepOk && !wordOk) {
    return { valid: false, reason: 'both_wrong', builtWord };
  }
  if (!prepOk) {
    return { valid: false, reason: 'wrong_prep', builtWord };
  }
  return { valid: false, reason: 'wrong_spelling', builtWord };
}

// ==================== 3. 關卡 3：Where's / It's 單數組句檢核 ====================

export function evaluateWhereQuestionTokens(
  tokens: readonly string[],
  expectedItem: string
): { valid: true; sentence: string } | { valid: false; reason: 'incomplete' | 'wrong_wh' | 'wrong_order' } {
  if (tokens.length !== 4) {
    return { valid: false, reason: 'incomplete' };
  }
  const [t0, t1, t2, t3] = tokens;
  if (t0 === "Where's" && t1 === 'the' && t2 === expectedItem && t3 === '?') {
    return { valid: true, sentence: `Where's the ${expectedItem}?` };
  }
  if (t0 !== "Where's" && t1 === 'the' && t2 === expectedItem && t3 === '?') {
    return { valid: false, reason: 'wrong_wh' };
  }
  return { valid: false, reason: 'wrong_order' };
}

export function evaluateWhereAnswerTokens(
  tokens: readonly string[],
  expectedPrep: PrepId,
  expectedFurniture: FurnitureId
):
  | { valid: true; sentence: string }
  | { valid: false; reason: 'incomplete' | 'wrong_prep' | 'wrong_furniture' | 'wrong_order' } {
  if (tokens.length !== 5) {
    return { valid: false, reason: 'incomplete' };
  }
  const [t0, t1, t2, t3, t4] = tokens;
  if (t0 === "It's" && t1 === expectedPrep && t2 === 'the' && t3 === expectedFurniture && t4 === '.') {
    return { valid: true, sentence: `It's ${expectedPrep} the ${expectedFurniture}.` };
  }
  if (
    t0 === "It's" &&
    (t1 === 'in' || t1 === 'on' || t1 === 'under') &&
    t1 !== expectedPrep &&
    t2 === 'the' &&
    t3 === expectedFurniture &&
    t4 === '.'
  ) {
    return { valid: false, reason: 'wrong_prep' };
  }
  if (t0 === "It's" && t1 === expectedPrep && t2 === 'the' && t3 !== expectedFurniture && t4 === '.') {
    return { valid: false, reason: 'wrong_furniture' };
  }
  return { valid: false, reason: 'wrong_order' };
}

// ==================== 4. 關卡 4：地震防災三步驟順序 ====================

export const EXPECTED_DRILL_ORDER: readonly DrillStepId[] = ['drop', 'cover', 'hold_on'];

export function evaluateDrillSequence(
  pickedOrder: readonly DrillStepId[]
): { valid: boolean; reason: 'ok' | 'incomplete' | 'wrong_order' } {
  if (pickedOrder.length !== 3) {
    return { valid: false, reason: 'incomplete' };
  }
  const ok =
    pickedOrder[0] === 'drop' && pickedOrder[1] === 'cover' && pickedOrder[2] === 'hold_on';
  return { valid: ok, reason: ok ? 'ok' : 'wrong_order' };
}

// ==================== 5. 關卡 5(b)：排除法唯一解檢核 ====================

export function verifyUniqueSpotElimination<T extends { id: string }>(
  items: readonly T[],
  clues: readonly { predicate: (item: T) => boolean }[]
): { valid: boolean; matchedIds: string[] } {
  const matchedIds = items
    .filter((item) => clues.every((c) => c.predicate(item)))
    .map((item) => item.id);
  return {
    valid: items.length === 4 && matchedIds.length === 1,
    matchedIds,
  };
}

// ==================== 6. 關卡 5(c)：防災物資開放式多解部署檢核 ====================

export type DeploymentRule =
  | { id: string; kind: 'exact_spot'; item: SupplyItemId; spot: ClassroomSpotId; textEn: string; textZhHint: string }
  | { id: string; kind: 'forbid_spot'; spot: ClassroomSpotId; textEn: string; textZhHint: string };

export type DeploymentPlacements = Partial<Record<SupplyItemId, ClassroomSpotId>>;

export interface DeploymentEvalResult {
  valid: boolean;
  incomplete: boolean;
  duplicateSpot: boolean;
  violatedRuleIds: string[];
}

export function evaluateDeployment(
  placements: DeploymentPlacements,
  rules: readonly DeploymentRule[],
  requiredItems: readonly SupplyItemId[] = ['helmet', 'flashlight', 'water']
): DeploymentEvalResult {
  const missing = requiredItems.some((it) => !placements[it]);
  if (missing) {
    return { valid: false, incomplete: true, duplicateSpot: false, violatedRuleIds: [] };
  }

  const chosenSpots = requiredItems.map((it) => placements[it]!);
  if (new Set(chosenSpots).size !== requiredItems.length) {
    return { valid: false, incomplete: false, duplicateSpot: true, violatedRuleIds: [] };
  }

  const violatedRuleIds: string[] = [];
  for (const rule of rules) {
    if (rule.kind === 'exact_spot') {
      if (placements[rule.item] !== rule.spot) {
        violatedRuleIds.push(rule.id);
      }
    } else if (rule.kind === 'forbid_spot') {
      if (chosenSpots.includes(rule.spot)) {
        violatedRuleIds.push(rule.id);
      }
    }
  }

  return {
    valid: violatedRuleIds.length === 0,
    incomplete: false,
    duplicateSpot: false,
    violatedRuleIds,
  };
}

/** 窮舉所有互異格位擺法，驗證題組是否具備開放式多解（供 100 輪壓力測試與範例解驗證） */
export function findValidDeployments(
  spotIds: readonly ClassroomSpotId[],
  rules: readonly DeploymentRule[],
  requiredItems: readonly SupplyItemId[] = ['helmet', 'flashlight', 'water']
): Record<SupplyItemId, ClassroomSpotId>[] {
  const results: Record<SupplyItemId, ClassroomSpotId>[] = [];
  const [i0, i1, i2] = requiredItems;

  for (const s0 of spotIds) {
    for (const s1 of spotIds) {
      if (s1 === s0) continue;
      for (const s2 of spotIds) {
        if (s2 === s0 || s2 === s1) continue;
        const candidate: Record<SupplyItemId, ClassroomSpotId> = {
          [i0]: s0,
          [i1]: s1,
          [i2]: s2,
        } as Record<SupplyItemId, ClassroomSpotId>;
        if (evaluateDeployment(candidate, rules, requiredItems).valid) {
          results.push(candidate);
        }
      }
    }
  }
  return results;
}
