import {
  composeStage5DynamicRound,
  type ClassicLogicSlot,
  type Stage5PoolOptions,
  type ThinkingGameKind,
} from '../../../components/thinking/thinkingGamesEngine';
import {
  generateEng4ContradictionCourt,
  generateEng4QuestionAsker,
  type Eng4ContradictionCourtQuestion,
  type Eng4QuestionAskerQuestion,
} from './englishUnit04ThinkingGenerators';
import {
  STATIONERY_LIST,
  STATIONERY_MAP,
  type ItemColorId,
  type StationeryId,
} from '../../../utils/englishUnit03Engine';
import {
  CLASSROOM_SPOT_IDS,
  CLASSROOM_SPOT_MAP,
  CLASSROOM_SPOTS,
  classifyPhonicsO,
  findValidDeployments,
  formatLocationAnswer,
  formatWhereQuestion,
  FURNITURE_MAP,
  LONG_OE_WORDS,
  MAGIC_O_PAIRS,
  SHORT_O_WORDS,
  verifyUniqueSpotElimination,
  type ClassroomSpotId,
  type ClassroomSpotSpec,
  type DeploymentRule,
  type DrillStepId,
  type FurnitureSpec,
  type MagicOPair,
  type PhonicsOKind,
  type PhonicsOWordItem,
  type PrepId,
  type SupplyItemId,
  type TreasureItemId,
} from '../../../utils/englishUnit04Engine';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';

export type RngFn = () => number;

function pickOne<T>(items: readonly T[], rng: RngFn): T {
  return items[Math.floor(rng() * items.length)];
}

function shuffle<T>(items: readonly T[], rng: RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const COLOR_IDS: readonly ItemColorId[] = ['red', 'blue', 'green', 'yellow'];

export interface TokenTile {
  id: string;
  text: string;
}

// ==================== 關卡 1：魔法靜音 o_e 拼讀工坊 ====================

export interface Eng4Stage1MagicOTask {
  id: string;
  kind: 'magic_o';
  pair: MagicOPair;
  targetKind: PhonicsOKind;
  targetWord: string;
  targetZh: string;
  targetIcon: MagicOPair['baseIcon'] | MagicOPair['magicIcon'];
  needsMagicE: boolean;
}

export interface Eng4Stage1SortTask {
  id: string;
  kind: 'phonics_sort';
  words: PhonicsOWordItem[];
}

export type Eng4Stage1Task = Eng4Stage1MagicOTask | Eng4Stage1SortTask;

export interface Eng4Stage1Round {
  signature: string;
  tasks: Eng4Stage1Task[];
}

export function generateEng4Stage1Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): Eng4Stage1Round {
  const [picked] = generateFreshProcedural<Eng4Stage1Round>({
    deckKey: 'eng4_s1_round',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const pairs = drawFreshItems({
        deckKey: 'eng4_s1_magic_o_pairs',
        pool: MAGIC_O_PAIRS,
        count: 2,
        getId: (p) => p.id,
        rng,
      });
      const kinds = shuffle<PhonicsOKind>(['short_o', 'long_oe'], rng);

      const mk = (pair: MagicOPair, kind: PhonicsOKind): Eng4Stage1MagicOTask => ({
        id: `e4s1-mo-${pair.id}-${kind}`,
        kind: 'magic_o',
        pair,
        targetKind: kind,
        targetWord: kind === 'long_oe' ? pair.magicWord : pair.baseWord,
        targetZh: kind === 'long_oe' ? pair.magicZh : pair.baseZh,
        targetIcon: kind === 'long_oe' ? pair.magicIcon : pair.baseIcon,
        needsMagicE: kind === 'long_oe',
      });

      const t1 = mk(pairs[0], kinds[0]);
      const t2 = mk(pairs[1], kinds[1]);

      const shortPick = drawFreshItems({
        deckKey: 'eng4_s1_short_o',
        pool: SHORT_O_WORDS,
        count: 2,
        getId: (w) => w.word,
        rng,
      });
      const longPick = drawFreshItems({
        deckKey: 'eng4_s1_long_oe',
        pool: LONG_OE_WORDS,
        count: 2,
        getId: (w) => w.word,
        rng,
      });
      const sortWords = shuffle([...shortPick, ...longPick], rng);
      for (const w of sortWords) {
        if (classifyPhonicsO(w.word) !== w.kind) {
          throw new Error(`Phonics o/o_e 分類不一致：${w.word}`);
        }
      }

      const t3: Eng4Stage1SortTask = {
        id: `e4s1-sort-${sortWords.map((w) => w.word).join('-')}`,
        kind: 'phonics_sort',
        words: sortWords,
      };

      const sig = `${t1.id}|${t2.id}|${t3.id}`;
      return { signature: sig, tasks: [t1, t2, t3] };
    },
    getSignature: (r) => r.signature,
  });
  return picked;
}

// ==================== 關卡 2：教室方位與防災裝備箱 ====================

export interface Eng4Stage2Task {
  id: string;
  furniture: FurnitureSpec;
  expectedPrep: PrepId;
  spotId: ClassroomSpotId;
  item: TreasureItemId;
  itemZh: string;
  colorId: ItemColorId;
  partChoices: string[];
  phraseEn: string;
}

export interface Eng4Stage2RoundData {
  signature: string;
  tasks: Eng4Stage2Task[];
}

const STAGE2_ITEMS: readonly { id: TreasureItemId; zh: string }[] = [
  { id: 'book', zh: '書本' },
  { id: 'eraser', zh: '橡皮擦' },
  { id: 'marker', zh: '彩色筆' },
  { id: 'pen', zh: '原子筆' },
  { id: 'pencil', zh: '鉛筆' },
  { id: 'ruler', zh: '直尺' },
  { id: 'helmet', zh: '安全頭盔' },
  { id: 'flashlight', zh: '手電筒' },
];

const BIJECTIVE_SPOT_COMBOS: readonly { id: string; spots: readonly ClassroomSpotId[] }[] = [
  { id: 'combo-a', spots: ['in_box', 'on_chair', 'under_desk'] },
  { id: 'combo-b', spots: ['in_box', 'under_chair', 'on_desk'] },
];

export function generateEng4Stage2Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): Eng4Stage2RoundData {
  const [picked] = generateFreshProcedural<Eng4Stage2RoundData>({
    deckKey: 'eng4_s2_round',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      // 確保每輪同時涵蓋 box / chair / desk 各 1 次 AND in / on / under 各 1 次，且全為自然物理位置
      const [comboEntry] = drawFreshItems({
        deckKey: 'eng4_s2_spot_combo',
        pool: BIJECTIVE_SPOT_COMBOS,
        count: 1,
        getId: (c) => c.id,
        rng,
      });
      const combo = shuffle(comboEntry.spots, rng);
      const items = drawFreshItems({
        deckKey: 'eng4_s2_items',
        pool: STAGE2_ITEMS,
        count: 3,
        getId: (i) => i.id,
        rng,
      });
      const colors = shuffle(COLOR_IDS, rng);

      const tasks: Eng4Stage2Task[] = combo.map((spotId, idx) => {
        const spot = CLASSROOM_SPOT_MAP[spotId];
        const fSpec = FURNITURE_MAP[spot.furniture];
        return {
          id: `e4s2-${spotId}-${items[idx].id}-${colors[idx]}`,
          furniture: fSpec,
          expectedPrep: spot.prep,
          spotId,
          item: items[idx].id,
          itemZh: items[idx].zh,
          colorId: colors[idx],
          partChoices: shuffle([...fSpec.missingParts, ...fSpec.distractorParts], rng),
          phraseEn: spot.phraseEn,
        };
      });

      const sig = tasks.map((t) => t.id).join('|');
      return { signature: sig, tasks };
    },
    getSignature: (r) => r.signature,
  });
  return picked;
}

// ==================== 關卡 3：Where's 尋寶雷達站 ====================

export interface Stage3BuildQuestionTask {
  id: string;
  mode: 'build_question';
  item: StationeryId;
  itemZh: string;
  colorId: ItemColorId;
  expectedTokens: string[];
  expectedSentence: string;
  tokenBank: TokenTile[];
}

export interface Stage3BuildAnswerTask {
  id: string;
  mode: 'build_answer';
  item: StationeryId;
  itemZh: string;
  colorId: ItemColorId;
  spot: ClassroomSpotSpec;
  questionEn: string;
  expectedTokens: string[];
  expectedSentence: string;
  tokenBank: TokenTile[];
}

export interface Stage3HotspotHuntTask {
  id: string;
  mode: 'hotspot_hunt';
  item: StationeryId;
  itemZh: string;
  colorId: ItemColorId;
  targetSpot: ClassroomSpotSpec;
  questionEn: string;
  answerEn: string;
}

export type Eng4Stage3Task =
  | Stage3BuildQuestionTask
  | Stage3BuildAnswerTask
  | Stage3HotspotHuntTask;

export interface Eng4Stage3Round {
  signature: string;
  tasks: Eng4Stage3Task[];
}

export function generateEng4Stage3Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): Eng4Stage3Round {
  const [picked] = generateFreshProcedural<Eng4Stage3Round>({
    deckKey: 'eng4_s3_round',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const items = drawFreshItems({
        deckKey: 'eng4_s3_items',
        pool: STATIONERY_LIST,
        count: 3,
        getId: (i) => i.id,
        rng,
      });
      const colors = shuffle(COLOR_IDS, rng);
      const spots = drawFreshItems({
        deckKey: 'eng4_s3_spots',
        pool: CLASSROOM_SPOTS,
        count: 2,
        getId: (s) => s.id,
        rng,
      });

      // 題 1：組問句 Where's the [item] ?（含 What's 干擾詞）
      const qTokens = ["Where's", 'the', items[0].id, '?'];
      const qBank = shuffle(["Where's", "What's", 'the', items[0].id, '?'], rng).map((text, idx) => ({
        id: `qtok-${idx}`,
        text,
      }));
      const t1: Stage3BuildQuestionTask = {
        id: `e4s3-q-${items[0].id}-${colors[0]}`,
        mode: 'build_question',
        item: items[0].id,
        itemZh: items[0].zhLabel,
        colorId: colors[0],
        expectedTokens: qTokens,
        expectedSentence: formatWhereQuestion(items[0].id),
        tokenBank: qBank,
      };

      // 題 2：看教室圖組答句 It's [prep] the [furniture] .（含另 2 個介系詞干擾）
      const aSpot = spots[0];
      const otherPreps = (['in', 'on', 'under'] as const).filter((p) => p !== aSpot.prep);
      const aTokens = ["It's", aSpot.prep, 'the', aSpot.furniture, '.'];
      const aBank = shuffle(
        ["It's", aSpot.prep, otherPreps[0], otherPreps[1], 'the', aSpot.furniture, '.'],
        rng
      ).map((text, idx) => ({ id: `atok-${idx}`, text }));
      const t2: Stage3BuildAnswerTask = {
        id: `e4s3-a-${items[1].id}-${aSpot.id}`,
        mode: 'build_answer',
        item: items[1].id,
        itemZh: items[1].zhLabel,
        colorId: colors[1],
        spot: aSpot,
        questionEn: formatWhereQuestion(items[1].id),
        expectedTokens: aTokens,
        expectedSentence: formatLocationAnswer(aSpot.prep, aSpot.furniture),
        tokenBank: aBank,
      };

      // 題 3：讀英文對話，直接在教室 SVG 熱區上點擊找出隱藏物品
      const hSpot = spots[1];
      const t3: Stage3HotspotHuntTask = {
        id: `e4s3-h-${items[2].id}-${hSpot.id}`,
        mode: 'hotspot_hunt',
        item: items[2].id,
        itemZh: items[2].zhLabel,
        colorId: colors[2],
        targetSpot: hSpot,
        questionEn: formatWhereQuestion(items[2].id),
        answerEn: formatLocationAnswer(hSpot.prep, hSpot.furniture),
      };

      const sig = `${t1.id}|${t2.id}|${t3.id}`;
      return { signature: sig, tasks: [t1, t2, t3] };
    },
    getSignature: (r) => r.signature,
  });
  return picked;
}

// ==================== 關卡 4：地震防災演練指揮官 ====================

export interface DrillCardSpec {
  id: DrillStepId;
  en: string;
  zh: string;
  desc: string;
}

export interface Stage4DrillOrderTask {
  id: string;
  mode: 'drill_order';
  cards: DrillCardSpec[];
}

export type ShelterZoneId = 'under_desk' | 'window' | 'tall_shelf' | 'light_fixture';

export interface Stage4ShelterHotspotTask {
  id: string;
  mode: 'shelter_hotspot';
  scenarioZh: string;
  expectedZone: 'under_desk';
  commands: { id: string; textEn: string; isCorrect: boolean }[];
}

export interface SafetyCheckCard {
  id: string;
  en: string;
  zh: string;
  isSafe: boolean;
  reasonZh: string;
}

export interface Stage4KitAisleTask {
  id: string;
  mode: 'kit_aisle_check';
  cards: SafetyCheckCard[];
  safeIds: string[];
}

export type Eng4Stage4Task =
  | Stage4DrillOrderTask
  | Stage4ShelterHotspotTask
  | Stage4KitAisleTask;

export interface Eng4Stage4Round {
  signature: string;
  tasks: Eng4Stage4Task[];
}

const DRILL_CARDS_BASE: readonly DrillCardSpec[] = [
  { id: 'drop', en: 'Drop!', zh: '趴下', desc: '立刻壓低身體、雙膝跪地避免跌倒' },
  { id: 'cover', en: 'Cover!', zh: '掩護', desc: '躲到堅固課桌下，護住頭與頸部' },
  { id: 'hold_on', en: 'Hold on!', zh: '穩住', desc: '雙手抓牢桌腳，直到搖晃停止' },
];

const SHELTER_SCENARIOS: readonly { id: string; text: string }[] = [
  { id: 'sc-alarm', text: '警報響起！教室地板開始上下左右搖晃，請點選最安全的掩蔽點並下達英文指令！' },
  { id: 'sc-class', text: '正在上英語課時突然發生地震！馬上點選教室裡最安全的躲避位置與英文口令！' },
  { id: 'sc-reading', text: '午休前閱讀時間突然一陣搖晃，書架發出聲響！請立刻選出最安全掩蔽處與口令！' },
  { id: 'sc-drill', text: '防災演練哨音響了！小隊長請快速指出最堅固的躲避點並喊出正確英文指令！' },
  { id: 'sc-art', text: '美勞課剛收好文具突然感覺地板晃動！馬上點選正確掩蔽點並下達英文口令！' },
  { id: 'sc-morning', text: '早自習時警報廣播響起！請遠離玻璃窗與高櫃，點出正確掩蔽點與英文口令！' },
];

const SHELTER_WRONG_COMMANDS: readonly { id: string; textEn: string; isCorrect: false }[] = [
  { id: 'cmd-w1', textEn: 'Sit on the desk!', isCorrect: false },
  { id: 'cmd-w2', textEn: 'Stand by the window!', isCorrect: false },
  { id: 'cmd-w3', textEn: 'Jump on the chair!', isCorrect: false },
  { id: 'cmd-w4', textEn: 'Stand under the light!', isCorrect: false },
  { id: 'cmd-w5', textEn: 'Run near the tall shelf!', isCorrect: false },
  { id: 'cmd-w6', textEn: 'Put the box on your head!', isCorrect: false },
];

const SAFE_CHECKS_POOL: readonly SafetyCheckCard[] = [
  {
    id: 'safe-flashlight',
    en: 'The flashlight is in the box.',
    zh: '把手電筒放進緊急避難箱裡收好。',
    isSafe: true,
    reasonZh: '停電時能馬上從避難箱拿到手電筒！',
  },
  {
    id: 'safe-water',
    en: 'The water is in the box.',
    zh: '將飲用水整齊放進緊急避難箱備用。',
    isSafe: true,
    reasonZh: '緊急飲用水放箱內固定，地震後隨時可用！',
  },
  {
    id: 'safe-helmet',
    en: 'The helmet is under the desk.',
    zh: '將安全頭盔放在課桌下好拿取的位置。',
    isSafe: true,
    reasonZh: '地震時能第一時間保護頭部！',
  },
  {
    id: 'safe-aisle',
    en: 'Keep the walkway clear!',
    zh: '椅子靠攏、書包不亂丟，保持逃生走道淨空。',
    isSafe: true,
    reasonZh: '走道淨空才能安全疏散不絆倒！',
  },
  {
    id: 'safe-low-books',
    en: 'Put heavy books on the low shelf.',
    zh: '把厚重書本收在穩固的低矮書櫃下層。',
    isSafe: true,
    reasonZh: '重物放低處重心穩，地震時不會從高處砸落！',
  },
  {
    id: 'safe-kit-ready',
    en: 'Check the box near the desk.',
    zh: '定期檢查緊急避難箱裡的飲水與手電筒電量。',
    isSafe: true,
    reasonZh: '平時定期檢查物資，緊急時刻才派得上用場！',
  },
];

const UNSAFE_CHECKS_POOL: readonly SafetyCheckCard[] = [
  {
    id: 'unsafe-box-aisle',
    en: 'Put big boxes in the doorway.',
    zh: '把好幾個大箱子堆在教室門口與走道上。',
    isSafe: false,
    reasonZh: '大箱子堵住門口會阻礙大家疏散逃生！',
  },
  {
    id: 'unsafe-heavy-high',
    en: 'Put heavy books on the high shelf.',
    zh: '把厚重書本疊在高櫃子最頂端不固定。',
    isSafe: false,
    reasonZh: '搖晃時高處重物容易掉落砸傷人！',
  },
  {
    id: 'unsafe-chair-block',
    en: 'Leave chairs under the exit door.',
    zh: '把倒下的椅子隨意留在大門逃生口。',
    isSafe: false,
    reasonZh: '會絆倒疏散中的同學，非常危險！',
  },
  {
    id: 'unsafe-bag-walkway',
    en: 'Leave bags in the walkway.',
    zh: '下課把書包和球隨手丟在逃生走道中間。',
    isSafe: false,
    reasonZh: '走道堆放雜物會害疏散時跌倒碰撞喔！',
  },
  {
    id: 'unsafe-glass-edge',
    en: 'Put glass jars on the tall shelf.',
    zh: '把玻璃瓶疊在搖晃易掉的高架邊緣。',
    isSafe: false,
    reasonZh: '玻璃摔落碎裂會割傷同學，千萬不能放高處！',
  },
  {
    id: 'unsafe-lock-kit',
    en: 'Hide the flashlight under heavy boxes.',
    zh: '把手電筒與飲水壓在一堆搬不動的大箱子最底下。',
    isSafe: false,
    reasonZh: '緊急物資被重物壓住，停電時會來不及拿取！',
  },
];

export function generateEng4Stage4Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): Eng4Stage4Round {
  const [picked] = generateFreshProcedural<Eng4Stage4Round>({
    deckKey: 'eng4_s4_round',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      let shuffledDrill = shuffle(DRILL_CARDS_BASE, rng);
      if (
        shuffledDrill[0].id === 'drop' &&
        shuffledDrill[1].id === 'cover' &&
        shuffledDrill[2].id === 'hold_on'
      ) {
        shuffledDrill = [shuffledDrill[1], shuffledDrill[2], shuffledDrill[0]];
      }

      const t1: Stage4DrillOrderTask = {
        id: `e4s4-order-${shuffledDrill.map((c) => c.id).join('-')}`,
        mode: 'drill_order',
        cards: shuffledDrill,
      };

      const [scenario] = drawFreshItems({
        deckKey: 'eng4_s4_shelter_scenario',
        pool: SHELTER_SCENARIOS,
        count: 1,
        getId: (s) => s.id,
        rng,
      });
      const wrongCmds = drawFreshItems({
        deckKey: 'eng4_s4_wrong_cmds',
        pool: SHELTER_WRONG_COMMANDS,
        count: 2,
        getId: (c) => c.id,
        rng,
      });
      const commands = shuffle(
        [
          { id: 'cmd-ok', textEn: 'Go under the desk!', isCorrect: true },
          ...wrongCmds,
        ],
        rng
      );
      const t2: Stage4ShelterHotspotTask = {
        id: `e4s4-shelter-${scenario.id}-${wrongCmds.map((c) => c.id).join('-')}`,
        mode: 'shelter_hotspot',
        scenarioZh: scenario.text,
        expectedZone: 'under_desk',
        commands,
      };

      const pickedSafe = drawFreshItems({
        deckKey: 'eng4_s4_safe_checks',
        pool: SAFE_CHECKS_POOL,
        count: 2,
        getId: (c) => c.id,
        rng,
      });
      const pickedUnsafe = drawFreshItems({
        deckKey: 'eng4_s4_unsafe_checks',
        pool: UNSAFE_CHECKS_POOL,
        count: 2,
        getId: (c) => c.id,
        rng,
      });
      const cards = shuffle([...pickedSafe, ...pickedUnsafe], rng);
      const safeIds = pickedSafe.map((c) => c.id).sort();

      const t3: Stage4KitAisleTask = {
        id: `e4s4-kit-${safeIds.join('-')}-${pickedUnsafe.map((c) => c.id).sort().join('-')}`,
        mode: 'kit_aisle_check',
        cards,
        safeIds,
      };

      const sig = `${t1.id}|${t2.id}|${t3.id}`;
      return { signature: sig, tasks: [t1, t2, t3] };
    },
    getSignature: (r) => r.signature,
  });
  return picked;
}

// ==================== 關卡 5：英語防災總監邏輯挑戰室 ====================

export interface Eng4MythCase {
  id: string;
  rookieName: string;
  sceneZh: string;
  wrongClaimEn: string;
  correctedEn: string;
  speakText: string;
  visualType: 'under_as_on' | 'in_as_under' | 'phonics_oe' | 'window_shelter';
  visualSpot?: ClassroomSpotId;
  visualItem?: TreasureItemId;
  visualColor?: ItemColorId;
  expectedVerdict: 'wrong';
  reasons: { id: string; text: string; isCorrect: boolean }[];
}

export interface SpotEliminationClue {
  id: string;
  textEn: string;
  predicate: (spot: ClassroomSpotSpec) => boolean;
}

export interface Eng4EliminationTask {
  id: string;
  item: StationeryId;
  itemZh: string;
  colorId: ItemColorId;
  cards: ClassroomSpotSpec[];
  clues: SpotEliminationClue[];
  correctSpotId: ClassroomSpotId;
}

export interface Eng4DeploymentTask {
  id: string;
  titleZh: string;
  rules: DeploymentRule[];
  requiredItems: SupplyItemId[];
  sampleSolution: Record<SupplyItemId, ClassroomSpotId>;
  solutionCount: number;
}

export interface Eng4Stage5Round {
  signature: string;
  myth: Eng4MythCase;
  elimination: Eng4EliminationTask;
  deployment: Eng4DeploymentTask;
}

function buildMythCase(rng: RngFn): Eng4MythCase {
  const sampleItem = pickOne<StationeryId>(['book', 'eraser', 'pencil', 'ruler'], rng);
  const sampleItemAlt = pickOne<StationeryId>(['marker', 'pen', 'book', 'pencil'], rng);
  const sampleColor = pickOne(COLOR_IDS, rng);
  const oeWord = pickOne(['note', 'home', 'nose', 'rose', 'hope'] as const, rng);
  const oeWordAlt = pickOne(['bone', 'cone', 'robe', 'rope', 'hole'] as const, rng);

  const templates: (Omit<Eng4MythCase, 'reasons'> & {
    templateSlot: string;
    rawReasons: { id: string; text: string; isCorrect: boolean }[];
  })[] = [
    {
      templateSlot: 'under_as_on_1',
      id: `myth-under-on-${sampleItem}`,
      rookieName: '菜鳥安全員小安',
      sceneZh: `小安看到${STATIONERY_MAP[sampleItem].zhLabel}掉在「課桌底下」，卻報告說：`,
      wrongClaimEn: "It's on the desk.",
      correctedEn: "It's under the desk.",
      speakText: "It's under the desk.",
      visualType: 'under_as_on',
      visualSpot: 'under_desk',
      visualItem: sampleItem,
      visualColor: sampleColor,
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: '「on」是在表面上方；掉在課桌底下應該用「under（It\'s under the desk.）」！',
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: '單數物品回答要用 Where\'s，不能用 It\'s。',
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: 'desk 是「箱子」的意思，小安看錯家具了。',
          isCorrect: false,
        },
      ],
    },
    {
      templateSlot: 'under_as_on_2',
      id: `myth-under-on-chair-${sampleItemAlt}`,
      rookieName: '菜鳥安全員小羽',
      sceneZh: `小羽發現${STATIONERY_MAP[sampleItemAlt].zhLabel}滾到「椅子下面」，卻寫成：`,
      wrongClaimEn: "It's on the chair.",
      correctedEn: "It's under the chair.",
      speakText: "It's under the chair.",
      visualType: 'under_as_on',
      visualSpot: 'under_chair',
      visualItem: sampleItemAlt,
      visualColor: sampleColor,
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: '滾到椅子底下必須用「under（It\'s under the chair.）」，on 是放在椅面上！',
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: '椅子前面不能加 the，要寫 on chair。',
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: 'chair 是「課桌」的意思，所以名詞寫錯了。',
          isCorrect: false,
        },
      ],
    },
    {
      templateSlot: 'in_as_under_1',
      id: `myth-in-under-${sampleItem}`,
      rookieName: '菜鳥安全員阿寶',
      sceneZh: '阿寶把手電筒裝進「置物箱裡面」，卻在標籤寫上：',
      wrongClaimEn: "It's under the box.",
      correctedEn: "It's in the box.",
      speakText: "It's in the box.",
      visualType: 'in_as_under',
      visualSpot: 'in_box',
      visualItem: 'flashlight',
      visualColor: 'yellow',
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: '裝在箱子「裡面」要用「in（It\'s in the box.）」，under 是「在下面」喔！',
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: '箱子前面不能加 the，一定要寫 under box。',
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: '只要碰到箱子一律只能用 on，不能用 in。',
          isCorrect: false,
        },
      ],
    },
    {
      templateSlot: 'in_as_under_2',
      id: `myth-in-under-water-${sampleItemAlt}`,
      rookieName: '菜鳥安全員小翔',
      sceneZh: '小翔把緊急飲用水收在「避難箱裡面」，清點單卻寫了：',
      wrongClaimEn: "It's under the box.",
      correctedEn: "It's in the box.",
      speakText: "It's in the box.",
      visualType: 'in_as_under',
      visualSpot: 'in_box',
      visualItem: 'water',
      visualColor: 'blue',
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: '被收進箱子「內部裡面」要用 in（It\'s in the box.），不能寫壓在底下的 under！',
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: '飲用水不屬於單數物品，不能用 It\'s 回答。',
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: 'in 代表「在外面」，under 才代表「在裡面」。',
          isCorrect: false,
        },
      ],
    },
    {
      templateSlot: 'phonics_oe_1',
      id: `myth-phonics-${oeWord}`,
      rookieName: '菜鳥安全員皮皮',
      sceneZh: `皮皮整理發音卡時，把「${oeWord}」放進「短母音 o（像 box）」的籃子裡！`,
      wrongClaimEn: `${oeWord} → 短母音 o`,
      correctedEn: `${oeWord} → 長母音 o_e`,
      speakText: oeWord,
      visualType: 'phonics_oe',
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: `${oeWord} 字尾有不發音的「魔法靜音 e」，會讓 o 唸出長母音 o_e，不是短母音 o！`,
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: `${oeWord} 字尾的 e 要用力唸出聲音才對。`,
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: '只要單字裡有字母 o，不管有沒有 e 全部都是短母音 o。',
          isCorrect: false,
        },
      ],
    },
    {
      templateSlot: 'phonics_oe_2',
      id: `myth-phonics-alt-${oeWordAlt}`,
      rookieName: '菜鳥安全員小琳',
      sceneZh: `小琳把「${oeWordAlt}」和「hot / dog」分在一起，說它們都是短母音 o！`,
      wrongClaimEn: `${oeWordAlt} → 短母音 o`,
      correctedEn: `${oeWordAlt} → 長母音 o_e`,
      speakText: oeWordAlt,
      visualType: 'phonics_oe',
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: `${oeWordAlt} 是 o_e 結構，字尾靜音魔法 e 會把 o 變成長母音，不是短母音 o！`,
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: 'hot 和 dog 也都唸長母音 o_e，所以全部都該放長母音籃。',
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: `${oeWordAlt} 裡面沒有母音字母 o。`,
          isCorrect: false,
        },
      ],
    },
    {
      templateSlot: 'window_shelter_1',
      id: 'myth-window-shelter',
      rookieName: '菜鳥安全員小胖',
      sceneZh: '地震演練警報大響時，小胖對大家大喊要站到「玻璃窗邊」：',
      wrongClaimEn: 'Stand by the window!',
      correctedEn: 'Go under the desk!',
      speakText: 'Go under the desk!',
      visualType: 'window_shelter',
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: '地震時玻璃窗可能震破割傷人！應該躲到堅固課桌下（Go under the desk!）並穩住桌腳！',
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: '地震時應該爬到課桌上面（on the desk）站高一點才安全。',
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: '應該先慢慢站起來收完所有書本再去窗邊。',
          isCorrect: false,
        },
      ],
    },
    {
      templateSlot: 'window_shelter_2',
      id: 'myth-window-shelter-shelf',
      rookieName: '菜鳥安全員阿宏',
      sceneZh: '地震搖晃開始時，阿宏說要靠著「大片窗戶與高書櫃」站著看外面：',
      wrongClaimEn: 'Stand by the window!',
      correctedEn: 'Go under the desk!',
      speakText: 'Go under the desk!',
      visualType: 'window_shelter',
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: '窗戶玻璃與高櫃在劇烈搖晃時非常危險！要立刻就地趴下躲進課桌下（Go under the desk!）！',
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: '應該站在吊燈正下方抬頭觀察天花板。',
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: '地震時要先衝去開窗戶把頭伸出去看。',
          isCorrect: false,
        },
      ],
    },
  ];

  const [chosen] = drawFreshItems({
    deckKey: 'eng4_s5_myth',
    pool: templates,
    count: 1,
    getId: (t) => t.templateSlot,
    rng,
  });
  const { rawReasons, templateSlot: _slot, ...rest } = chosen;
  void _slot;
  return { ...rest, reasons: shuffle(rawReasons, rng) };
}

function buildSpotEliminationTask(rng: RngFn): Eng4EliminationTask {
  const itemSpec = pickOne(STATIONERY_LIST, rng);
  const colorId = pickOne(COLOR_IDS, rng);
  const picked = shuffle(CLASSROOM_SPOTS, rng).slice(0, 4);
  const target = picked[0];
  const decoys = picked.slice(1);

  // 為每個干擾點產生 1 條簡短明確的 Unit 4 英文否定線索（或精簡合併），保證恰剩 target 唯一解
  const clues: SpotEliminationClue[] = shuffle(
    decoys.map((dec, idx) => ({
      id: `clue-${idx}-${dec.id}`,
      textEn: `It is not ${dec.phraseEn}.`,
      predicate: (spot: ClassroomSpotSpec) => spot.id !== dec.id,
    })),
    rng
  );

  // 若 target 具有該 4 格中唯一的介系詞（例如 in_box 是唯一 in），可 50% 機率用「非該家具」或保留 3 條清晰線索
  const shuffledCards = shuffle(picked, rng);
  const check = verifyUniqueSpotElimination(shuffledCards, clues);
  if (!check.valid || check.matchedIds[0] !== target.id) {
    throw new Error(`Unit 4 尋寶排除法唯一解驗證失敗：${check.matchedIds.join(', ')}`);
  }

  return {
    id: `e4-elim-${itemSpec.id}-${target.id}`,
    item: itemSpec.id,
    itemZh: itemSpec.zhLabel,
    colorId,
    cards: shuffledCards,
    clues,
    correctSpotId: target.id,
  };
}

const DEPLOYMENT_TEMPLATES: readonly { id: string; titleZh: string; rules: DeploymentRule[] }[] = [
  {
    id: 'dep-1',
    titleZh: '演練配置 A：桌下頭盔＋箱內手電筒＋淨空椅面',
    rules: [
      { id: 'r1', kind: 'exact_spot', item: 'helmet', spot: 'under_desk', textEn: 'The helmet is under the desk.', textZhHint: '安全頭盔放在課桌下' },
      { id: 'r2', kind: 'exact_spot', item: 'flashlight', spot: 'in_box', textEn: 'Put the flashlight in the box.', textZhHint: '手電筒放進置物箱裡' },
      { id: 'r3', kind: 'forbid_spot', spot: 'on_chair', textEn: "Don't put anything on the chair.", textZhHint: '椅子上面不可放任何東西' },
    ],
  },
  {
    id: 'dep-2',
    titleZh: '演練配置 B：桌下頭盔＋箱內飲水＋淨空桌面',
    rules: [
      { id: 'r1', kind: 'exact_spot', item: 'helmet', spot: 'under_desk', textEn: 'The helmet is under the desk.', textZhHint: '安全頭盔放在課桌下' },
      { id: 'r2', kind: 'exact_spot', item: 'water', spot: 'in_box', textEn: 'Put the water in the box.', textZhHint: '飲用水放進置物箱裡' },
      { id: 'r3', kind: 'forbid_spot', spot: 'on_desk', textEn: "Don't put anything on the desk.", textZhHint: '課桌上面不可放任何東西' },
    ],
  },
  {
    id: 'dep-3',
    titleZh: '演練配置 C：箱內手電筒＋椅下飲水＋箱上淨空',
    rules: [
      { id: 'r1', kind: 'exact_spot', item: 'flashlight', spot: 'in_box', textEn: 'Put the flashlight in the box.', textZhHint: '手電筒放進置物箱裡' },
      { id: 'r2', kind: 'exact_spot', item: 'water', spot: 'under_chair', textEn: 'The water is under the chair.', textZhHint: '飲用水放在椅子下' },
      { id: 'r3', kind: 'forbid_spot', spot: 'on_box', textEn: "Don't put anything on the box.", textZhHint: '置物箱上面不可放任何東西' },
    ],
  },
  {
    id: 'dep-4',
    titleZh: '演練配置 D：箱內頭盔＋桌上手電筒＋椅下淨空',
    rules: [
      { id: 'r1', kind: 'exact_spot', item: 'helmet', spot: 'in_box', textEn: 'Put the helmet in the box.', textZhHint: '安全頭盔放進置物箱裡' },
      { id: 'r2', kind: 'exact_spot', item: 'flashlight', spot: 'on_desk', textEn: 'The flashlight is on the desk.', textZhHint: '手電筒放在課桌上' },
      { id: 'r3', kind: 'forbid_spot', spot: 'under_chair', textEn: "Don't put anything under the chair.", textZhHint: '椅子下面不可放任何東西' },
    ],
  },
  {
    id: 'dep-5',
    titleZh: '演練配置 E：桌下頭盔＋椅下手電筒＋箱上淨空',
    rules: [
      { id: 'r1', kind: 'exact_spot', item: 'helmet', spot: 'under_desk', textEn: 'The helmet is under the desk.', textZhHint: '安全頭盔放在課桌下' },
      { id: 'r2', kind: 'exact_spot', item: 'flashlight', spot: 'under_chair', textEn: 'Put the flashlight under the chair.', textZhHint: '手電筒放在椅子下' },
      { id: 'r3', kind: 'forbid_spot', spot: 'on_box', textEn: "Don't put anything on the box.", textZhHint: '置物箱上面不可放任何東西' },
    ],
  },
  {
    id: 'dep-6',
    titleZh: '演練配置 F：自由防災部署（雙禁區・6 種正解）',
    rules: [
      { id: 'r1', kind: 'exact_spot', item: 'helmet', spot: 'under_desk', textEn: 'The helmet is under the desk.', textZhHint: '安全頭盔放在課桌下' },
      { id: 'r2', kind: 'forbid_spot', spot: 'on_chair', textEn: "Don't put anything on the chair.", textZhHint: '椅子上面不可放任何東西' },
      { id: 'r3', kind: 'forbid_spot', spot: 'on_desk', textEn: "Don't put anything on the desk.", textZhHint: '課桌上面不可放任何東西' },
    ],
  },
  {
    id: 'dep-7',
    titleZh: '演練配置 G：桌下頭盔＋箱內飲水＋淨空椅面',
    rules: [
      { id: 'r1', kind: 'exact_spot', item: 'helmet', spot: 'under_desk', textEn: 'The helmet is under the desk.', textZhHint: '安全頭盔放在課桌下' },
      { id: 'r2', kind: 'exact_spot', item: 'water', spot: 'in_box', textEn: 'Put the water in the box.', textZhHint: '飲用水放進置物箱裡' },
      { id: 'r3', kind: 'forbid_spot', spot: 'on_chair', textEn: "Don't put anything on the chair.", textZhHint: '椅子上面不可放任何東西' },
    ],
  },
  {
    id: 'dep-8',
    titleZh: '演練配置 H：桌下手電筒＋雙禁區自由配（6 種正解）',
    rules: [
      { id: 'r1', kind: 'exact_spot', item: 'flashlight', spot: 'under_desk', textEn: 'The flashlight is under the desk.', textZhHint: '手電筒放在課桌下' },
      { id: 'r2', kind: 'forbid_spot', spot: 'on_desk', textEn: "Don't put anything on the desk.", textZhHint: '課桌上面不可放任何東西' },
      { id: 'r3', kind: 'forbid_spot', spot: 'on_box', textEn: "Don't put anything on the box.", textZhHint: '置物箱上面不可放任何東西' },
    ],
  },
];

function buildDeploymentTask(rng: RngFn): Eng4DeploymentTask {
  const [tpl] = drawFreshItems({
    deckKey: 'eng4_s5_deploy',
    pool: DEPLOYMENT_TEMPLATES,
    count: 1,
    getId: (t) => t.id,
    rng,
  });
  const requiredItems: SupplyItemId[] = ['helmet', 'flashlight', 'water'];
  const allSols = findValidDeployments(CLASSROOM_SPOT_IDS, tpl.rules, requiredItems);
  if (allSols.length < 2) {
    throw new Error(`防災部署模板 ${tpl.id} 合法解不足 2 組（收到 ${allSols.length}）`);
  }
  return {
    id: tpl.id,
    titleZh: tpl.titleZh,
    rules: shuffle(tpl.rules, rng),
    requiredItems,
    sampleSolution: allSols[0],
    solutionCount: allSols.length,
  };
}

export function generateEng4Stage5Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): Eng4Stage5Round {
  const [picked] = generateFreshProcedural<Eng4Stage5Round>({
    deckKey: 'eng4_s5_round',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const myth = buildMythCase(rng);
      const elimination = buildSpotEliminationTask(rng);
      const deployment = buildDeploymentTask(rng);
      const sig = `${myth.id}|${elimination.id}|${deployment.id}`;
      return { signature: sig, myth, elimination, deployment };
    },
    getSignature: (r) => r.signature,
  });
  return picked;
}

export type Eng4Stage5NewTask = Eng4QuestionAskerQuestion | Eng4ContradictionCourtQuestion;
export type Eng4Stage5ClassicTask =
  | { kind: 'myth'; task: Eng4MythCase }
  | { kind: 'elimination'; task: Eng4EliminationTask };

export interface Eng4Stage5DynamicRound {
  signature: string;
  newKind: ThinkingGameKind;
  classicSlot: ClassicLogicSlot;
  newTask: Eng4Stage5NewTask;
  classicTask: Eng4Stage5ClassicTask;
  deployment: Eng4DeploymentTask;
}

/**
 * 英語 Unit 4 第 5 關「動態 5 選 3」輪替池出題器：
 * 1. 新思維題（3 問猜真相 ↔ 矛盾法庭，相鄰輪次優先切換）
 * 2. 既有經典邏輯題（抓錯法庭 或 教室尋寶線索排除法 隨機抽）
 * 3. 既有開放式多解防災物資部署壓軸（100% 保留）
 */
export function generateEng4Stage5DynamicRound(
  rng: RngFn = Math.random,
  options: Stage5PoolOptions = {}
): Eng4Stage5DynamicRound {
  const [newTask, classicTask, deployment] = composeStage5DynamicRound<
    Eng4QuestionAskerQuestion,
    Eng4ContradictionCourtQuestion,
    { kind: 'myth'; task: Eng4MythCase },
    { kind: 'elimination'; task: Eng4EliminationTask },
    Eng4DeploymentTask
  >(
    rng,
    {
      buildQuestionAsker: () => generateEng4QuestionAsker(rng, options.prevSignatures),
      buildContradictionCourt: () => generateEng4ContradictionCourt(rng, options.prevSignatures),
      buildClassicRound: () => {
        const classic = generateEng4Stage5Round(rng);
        return [
          { kind: 'myth', task: classic.myth },
          { kind: 'elimination', task: classic.elimination },
          classic.deployment,
        ] as const;
      },
    },
    options
  );

  const classicSlot: ClassicLogicSlot =
    classicTask.kind === 'myth' ? 'detective' : 'reverse_or_elim';

  return {
    signature: `${newTask.signature}||${classicTask.task.id}||${deployment.id}`,
    newKind: newTask.kind,
    classicSlot,
    newTask,
    classicTask,
    deployment,
  };
}
