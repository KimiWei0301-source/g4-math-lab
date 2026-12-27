import {
  composeStage5DynamicRound,
  type ClassicLogicSlot,
  type Stage5PoolOptions,
  type ThinkingGameKind,
} from '../../../components/thinking/thinkingGamesEngine';
import {
  generateEng3ContradictionCourt,
  generateEng3QuestionAsker,
  type Eng3ContradictionCourtQuestion,
  type Eng3QuestionAskerQuestion,
} from './englishUnit03ThinkingGenerators';
import {
  articleForStationery,
  classifyPhonicsWord,
  demonstrativeForDistance,
  formatQuestionSentence,
  ITEM_COLORS,
  LONG_IE_WORDS,
  MAGIC_E_PAIRS,
  SHORT_I_WORDS,
  STATIONERY_LIST,
  STATIONERY_MAP,
  verifyUniqueElimination,
  type ArticleWord,
  type DistanceKind,
  type ItemColorId,
  type MagicEPair,
  type PhonicsKind,
  type PhonicsWordItem,
  type StationeryId,
  type StationerySpec,
} from '../../../utils/englishUnit03Engine';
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

// ==================== 關卡 1：魔法靜音 e 拼讀工坊 ====================

export interface Stage1MagicETask {
  id: string;
  kind: 'magic_e';
  pair: MagicEPair;
  targetKind: PhonicsKind;
  targetWord: string;
  targetZh: string;
  targetIcon: MagicEPair['baseIcon'] | MagicEPair['magicIcon'];
  needsMagicE: boolean;
}

export interface Stage1PhonicsSortTask {
  id: string;
  kind: 'phonics_sort';
  words: PhonicsWordItem[];
}

export type Eng3Stage1Task = Stage1MagicETask | Stage1PhonicsSortTask;

export interface Eng3Stage1Round {
  signature: string;
  tasks: Eng3Stage1Task[];
}

export function generateEng3Stage1Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): Eng3Stage1Round {
  const [picked] = generateFreshProcedural<Eng3Stage1Round>({
    deckKey: 'eng3_s1_round',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const pickedPairs = drawFreshItems({
        deckKey: 'eng3_s1_magic_e_pairs',
        pool: MAGIC_E_PAIRS,
        count: 2,
        getId: (p) => p.id,
        rng,
      });
      const targetKinds = shuffle<PhonicsKind>(['short_i', 'long_ie'], rng);

      const t1: Stage1MagicETask = {
        id: `s1-me-${pickedPairs[0].id}-${targetKinds[0]}`,
        kind: 'magic_e',
        pair: pickedPairs[0],
        targetKind: targetKinds[0],
        targetWord: targetKinds[0] === 'long_ie' ? pickedPairs[0].magicWord : pickedPairs[0].baseWord,
        targetZh: targetKinds[0] === 'long_ie' ? pickedPairs[0].magicZh : pickedPairs[0].baseZh,
        targetIcon: targetKinds[0] === 'long_ie' ? pickedPairs[0].magicIcon : pickedPairs[0].baseIcon,
        needsMagicE: targetKinds[0] === 'long_ie',
      };
      const t2: Stage1MagicETask = {
        id: `s1-me-${pickedPairs[1].id}-${targetKinds[1]}`,
        kind: 'magic_e',
        pair: pickedPairs[1],
        targetKind: targetKinds[1],
        targetWord: targetKinds[1] === 'long_ie' ? pickedPairs[1].magicWord : pickedPairs[1].baseWord,
        targetZh: targetKinds[1] === 'long_ie' ? pickedPairs[1].magicZh : pickedPairs[1].baseZh,
        targetIcon: targetKinds[1] === 'long_ie' ? pickedPairs[1].magicIcon : pickedPairs[1].baseIcon,
        needsMagicE: targetKinds[1] === 'long_ie',
      };

      const shortPick = drawFreshItems({
        deckKey: 'eng3_s1_short_i',
        pool: SHORT_I_WORDS,
        count: 2,
        getId: (w) => w.word,
        rng,
      });
      const longPick = drawFreshItems({
        deckKey: 'eng3_s1_long_ie',
        pool: LONG_IE_WORDS,
        count: 2,
        getId: (w) => w.word,
        rng,
      });
      const sortWords = shuffle([...shortPick, ...longPick], rng);
      for (const w of sortWords) {
        if (classifyPhonicsWord(w.word) !== w.kind) {
          throw new Error(`Phonics 分類不一致：${w.word}`);
        }
      }

      const t3: Stage1PhonicsSortTask = {
        id: `s1-sort-${sortWords.map((w) => w.word).join('-')}`,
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

// ==================== 關卡 2：失物招領分類台（文具拼讀 ＋ a / an） ====================

export interface Eng3Stage2Task {
  id: string;
  spec: StationerySpec;
  colorId: ItemColorId;
  expectedArticle: ArticleWord;
  partChoices: string[];
  speakPhrase: string;
}

export interface Eng3Stage2Round {
  signature: string;
  tasks: Eng3Stage2Task[];
}

export function generateEng3Stage2Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): Eng3Stage2Round {
  const nonErasers = STATIONERY_LIST.filter((s) => s.id !== 'eraser');

  const [picked] = generateFreshProcedural<Eng3Stage2Round>({
    deckKey: 'eng3_s2_round',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const others = drawFreshItems({
        deckKey: 'eng3_s2_non_erasers',
        pool: nonErasers,
        count: 2,
        getId: (s) => s.id,
        rng,
      });
      // 每輪強制包含 1 題 eraser，確保必練 an eraser vs a ...
      const selectedSpecs = shuffle([STATIONERY_MAP.eraser, others[0], others[1]], rng);
      const colors = shuffle(COLOR_IDS, rng);

      const tasks: Eng3Stage2Task[] = selectedSpecs.map((spec, idx) => {
        const expectedArticle = articleForStationery(spec.id);
        return {
          id: `s2-${spec.id}-${colors[idx]}`,
          spec,
          colorId: colors[idx],
          expectedArticle,
          partChoices: shuffle([...spec.missingParts, ...spec.distractorParts], rng),
          speakPhrase: `${expectedArticle} ${spec.word}`,
        };
      });

      const sig = tasks.map((t) => t.id).join('|');
      return { signature: sig, tasks };
    },
    getSignature: (r) => r.signature,
  });
  return picked;
}

// ==================== 關卡 3：近 this 遠 that 距離雷達 ====================

export interface TokenTile {
  id: string;
  text: string;
}

export interface Eng3Stage3Task {
  id: string;
  item: StationeryId;
  colorId: ItemColorId;
  distance: DistanceKind;
  expectedDemonstrative: 'this' | 'that';
  expectedSentence: string;
  expectedTokens: string[];
  tokenBank: TokenTile[];
  sceneCaptionZh: string;
}

export interface Eng3Stage3Round {
  signature: string;
  tasks: Eng3Stage3Task[];
}

export function generateEng3Stage3Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): Eng3Stage3Round {
  const [picked] = generateFreshProcedural<Eng3Stage3Round>({
    deckKey: 'eng3_s3_round',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const specs = drawFreshItems({
        deckKey: 'eng3_s3_stationery',
        pool: STATIONERY_LIST,
        count: 3,
        getId: (s) => s.id,
        rng,
      });
      const colors = shuffle(COLOR_IDS, rng);
      // 強制每輪同時包含 near 與 far
      const distances = shuffle<DistanceKind>(
        ['near', 'far', pickOne(['near', 'far'] as const, rng)],
        rng
      );

      const tasks: Eng3Stage3Task[] = specs.map((spec, idx) => {
        const distance = distances[idx];
        const expectedDemonstrative = demonstrativeForDistance(distance);
        const expectedTokens = ['Is', expectedDemonstrative, 'your', spec.id, '?'];
        const rawBank = shuffle(['Is', 'this', 'that', 'your', spec.id, '?'], rng);
        return {
          id: `s3-${spec.id}-${distance}-${colors[idx]}`,
          item: spec.id,
          colorId: colors[idx],
          distance,
          expectedDemonstrative,
          expectedSentence: formatQuestionSentence(distance, spec.id),
          expectedTokens,
          tokenBank: rawBank.map((text, tIdx) => ({ id: `tok-${idx}-${tIdx}`, text })),
          sceneCaptionZh:
            distance === 'near'
              ? `小偵探手上拿著 1 個${spec.zhLabel}，想問同學是不是他的：`
              : `小偵探指著遠方課桌上的${spec.zhLabel}，想問同學是不是他的：`,
        };
      });

      const sig = tasks.map((t) => t.id).join('|');
      return { signature: sig, tasks };
    },
    getSignature: (r) => r.signature,
  });
  return picked;
}

// ==================== 關卡 4：誠實偵探對話台 ====================

export interface DialogueReplyOption {
  id: string;
  text: string;
  isCorrect: boolean;
  isContractionTrap: boolean;
}

export interface Eng3Stage4Task {
  id: string;
  item: StationeryId;
  foundColorId: ItemColorId;
  ownColorId: ItemColorId;
  distance: DistanceKind;
  questionText: string;
  expectedAnswer: 'yes' | 'no';
  noteZh: string;
  noteEn: string;
  options: DialogueReplyOption[];
  correctOptionId: string;
}

export interface Eng3Stage4Round {
  signature: string;
  tasks: Eng3Stage4Task[];
}

export function generateEng3Stage4Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): Eng3Stage4Round {
  const [picked] = generateFreshProcedural<Eng3Stage4Round>({
    deckKey: 'eng3_s4_round',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const specs = drawFreshItems({
        deckKey: 'eng3_s4_stationery',
        pool: STATIONERY_LIST,
        count: 3,
        getId: (s) => s.id,
        rng,
      });
      const answers = shuffle<'yes' | 'no'>(
        ['yes', 'no', pickOne(['yes', 'no'] as const, rng)],
        rng
      );
      const distances = shuffle<DistanceKind>(
        ['near', 'far', pickOne(['near', 'far'] as const, rng)],
        rng
      );

      const tasks: Eng3Stage4Task[] = specs.map((spec, idx) => {
        const ans = answers[idx];
        const distance = distances[idx];
        const colorPair = shuffle(COLOR_IDS, rng);
        const foundColorId = colorPair[0];
        const ownColorId = ans === 'yes' ? foundColorId : colorPair[1];
        const foundColor = ITEM_COLORS[foundColorId];
        const ownColor = ITEM_COLORS[ownColorId];

        const options: DialogueReplyOption[] = shuffle(
          [
            {
              id: 'yes-ok',
              text: 'Yes, it is.',
              isCorrect: ans === 'yes',
              isContractionTrap: false,
            },
            {
              id: 'no-ok',
              text: "No, it's not.",
              isCorrect: ans === 'no',
              isContractionTrap: false,
            },
            {
              id: 'yes-trap',
              text: "Yes, it's.",
              isCorrect: false,
              isContractionTrap: true,
            },
            {
              id: 'order-trap',
              text: ans === 'yes' ? 'Yes, is it.' : 'No, it is.',
              isCorrect: false,
              isContractionTrap: false,
            },
          ],
          rng
        );

        return {
          id: `s4-${spec.id}-${ans}-${foundColorId}-${distance}`,
          item: spec.id,
          foundColorId,
          ownColorId,
          distance,
          questionText: formatQuestionSentence(distance, spec.id),
          expectedAnswer: ans,
          noteZh:
            ans === 'yes'
              ? `你剛才不小心弄丟了一樣「${ownColor.zh}${spec.zhLabel}」，和眼前撿到的完全一樣！`
              : `你自己的${spec.zhLabel}是「${ownColor.zh}」的，不是這一樣「${foundColor.zh}」的喔！`,
          noteEn: `My ${spec.word} is ${ownColor.en}.`,
          options,
          correctOptionId: ans === 'yes' ? 'yes-ok' : 'no-ok',
        };
      });

      const sig = tasks.map((t) => t.id).join('|');
      return { signature: sig, tasks };
    },
    getSignature: (r) => r.signature,
  });
  return picked;
}

// ==================== 關卡 5：英語偵探總監邏輯挑戰室 ====================

export interface Eng3MythCase {
  id: string;
  kind: 'myth';
  rookieName: string;
  sceneZh: string;
  wrongClaimEn: string;
  correctedEn: string;
  speakText: string;
  visualType: 'far_this' | 'near_that' | 'contraction' | 'article_eraser' | 'phonics_ie';
  visualItem?: StationeryId;
  visualColor?: ItemColorId;
  expectedVerdict: 'wrong';
  reasons: { id: string; text: string; isCorrect: boolean }[];
}

export interface EliminationLostItem {
  id: string;
  item: StationeryId;
  colorId: ItemColorId;
  article: ArticleWord;
  labelEn: string;
  labelZh: string;
}

export interface EliminationClue {
  id: string;
  textEn: string;
  predicate: (card: EliminationLostItem) => boolean;
}

export interface Eng3EliminationTask {
  id: string;
  kind: 'elimination';
  cards: EliminationLostItem[];
  clues: EliminationClue[];
  correctCardId: string;
}

export interface ReturnStudentClue {
  id: string;
  name: string;
  avatarColor: string;
  speechEn: string;
  isTrueOwner: boolean;
}

export interface Eng3ReturnMissionTask {
  id: string;
  kind: 'return_mission';
  item: StationeryId;
  colorId: ItemColorId;
  distance: DistanceKind;
  expectedDemonstrative: 'this' | 'that';
  expectedSentence: string;
  expectedTokens: string[];
  tokenBank: TokenTile[];
  students: ReturnStudentClue[];
  correctOwnerId: string;
}

export interface Eng3Stage5Round {
  signature: string;
  myth: Eng3MythCase;
  elimination: Eng3EliminationTask;
  returnMission: Eng3ReturnMissionTask;
}

function buildMythCase(rng: RngFn): Eng3MythCase {
  const sampleItem = pickOne(['book', 'marker', 'pencil', 'ruler'] as const, rng);
  const sampleItemAlt = pickOne(['pen', 'book', 'ruler', 'marker'] as const, rng);
  const sampleColor = pickOne(COLOR_IDS, rng);
  const phonicsWord = pickOne(['kite', 'bike', 'five', 'line', 'pine'] as const, rng);
  const phonicsWordAlt = pickOne(['nine', 'fine', 'bite', 'ride', 'time'] as const, rng);

  const templates: (Omit<Eng3MythCase, 'reasons'> & {
    templateSlot: string;
    rawReasons: { id: string; text: string; isCorrect: boolean }[];
  })[] = [
    {
      templateSlot: 'far_this_1',
      id: `myth-far-this-${sampleItem}`,
      kind: 'myth',
      rookieName: '菜鳥偵探小丁',
      sceneZh: `小丁站在教室門口，伸手指著「遠方課桌上」的${STATIONERY_MAP[sampleItem].zhLabel}說：`,
      wrongClaimEn: `Is this your ${sampleItem}?`,
      correctedEn: `Is that your ${sampleItem}?`,
      speakText: `Is that your ${sampleItem}?`,
      visualType: 'far_this',
      visualItem: sampleItem,
      visualColor: sampleColor,
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: '指著「遠方」的東西要用 that（Is that your ...?），不能用近距離的 this！',
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: '問句開頭不能用 Is，一定要改成 your 放最前面。',
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: `${sampleItem} 前面一定要改成 an ${sampleItem}。`,
          isCorrect: false,
        },
      ],
    },
    {
      templateSlot: 'far_this_2',
      id: `myth-far-this-hall-${sampleItemAlt}`,
      kind: 'myth',
      rookieName: '菜鳥偵探小樂',
      sceneZh: `小樂在走廊這頭指著「遠方失物招領桌」上的${STATIONERY_MAP[sampleItemAlt].zhLabel}問：`,
      wrongClaimEn: `Is this your ${sampleItemAlt}?`,
      correctedEn: `Is that your ${sampleItemAlt}?`,
      speakText: `Is that your ${sampleItemAlt}?`,
      visualType: 'far_this',
      visualItem: sampleItemAlt,
      visualColor: sampleColor,
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: '目標在走廊遠方，要使用遠距離指示詞 that（Is that your ...?）才正確！',
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: '英文問句不可以加問號，要把問號改掉。',
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: '只要看到文具就一定要用 this，完全沒有 that。',
          isCorrect: false,
        },
      ],
    },
    {
      templateSlot: 'contraction_1',
      id: `myth-contraction-${sampleItem}`,
      kind: 'myth',
      rookieName: '菜鳥偵探波波',
      sceneZh: `同學問「Is this your ${sampleItem}?」，波波確認是自己的，便在紀錄本寫下：`,
      wrongClaimEn: "Yes, it's.",
      correctedEn: 'Yes, it is.',
      speakText: 'Yes, it is.',
      visualType: 'contraction',
      visualItem: sampleItem,
      visualColor: sampleColor,
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: "肯定簡答「Yes, it is.」的 it is 站在句尾，絕對不能縮寫成 Yes, it's.！",
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: '只要回答 Yes 就一定要加上 not 才禮貌。',
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: "否定回答 No, it's not. 也不能使用縮寫。",
          isCorrect: false,
        },
      ],
    },
    {
      templateSlot: 'contraction_2',
      id: `myth-contraction-far-${sampleItemAlt}`,
      kind: 'myth',
      rookieName: '菜鳥偵探小凱',
      sceneZh: `老師指著遠方問「Is that your ${sampleItemAlt}?」，小凱開心認領卻回了一句：`,
      wrongClaimEn: "Yes, it's.",
      correctedEn: 'Yes, it is.',
      speakText: 'Yes, it is.',
      visualType: 'contraction',
      visualItem: sampleItemAlt,
      visualColor: sampleColor,
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: "英文肯定簡答句尾必須完整寫出「Yes, it is.」，不可縮寫為 Yes, it's.！",
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: '回答 Is that 的問題時只能回答 No，不能回答 Yes。',
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: '應該把順序倒過來寫成 Yes, is it. 才正確。',
          isCorrect: false,
        },
      ],
    },
    {
      templateSlot: 'article_eraser_1',
      id: 'myth-a-eraser',
      kind: 'myth',
      rookieName: '菜鳥偵探阿奇',
      sceneZh: '阿奇撿到一個橡皮擦，在失物招領牌上寫了：',
      wrongClaimEn: 'a eraser',
      correctedEn: 'an eraser',
      speakText: 'an eraser',
      visualType: 'article_eraser',
      visualItem: 'eraser',
      visualColor: sampleColor,
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: 'eraser 是母音 e 開頭的發音，要寫成「an eraser」，不能寫「a eraser」！',
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: '所有文具前面都要寫 an（例如 an book、an pen）。',
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: 'eraser 是「直尺」的意思，阿奇拼錯物品了。',
          isCorrect: false,
        },
      ],
    },
    {
      templateSlot: 'article_eraser_2',
      id: 'myth-a-eraser-sentence',
      kind: 'myth',
      rookieName: '菜鳥偵探妮妮',
      sceneZh: '妮妮在失物清單登記剛撿到的橡皮擦，卻寫了一整句：',
      wrongClaimEn: "It's a eraser.",
      correctedEn: "It's an eraser.",
      speakText: "It's an eraser.",
      visualType: 'article_eraser',
      visualItem: 'eraser',
      visualColor: sampleColor,
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: 'eraser 是母音發音開頭，前面必須配冠詞 an，正確寫法是 "It\'s an eraser."！',
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: "It's 不能放在句首介紹物品，要改寫成 Your。",
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: '只有紅色的橡皮擦才用 an，其他顏色都用 a。',
          isCorrect: false,
        },
      ],
    },
    {
      templateSlot: 'phonics_ie_1',
      id: `myth-phonics-${phonicsWord}`,
      kind: 'myth',
      rookieName: '菜鳥偵探多多',
      sceneZh: `多多整理發音字卡時，把「${phonicsWord}」放進「短母音 i（像 pig）」的籃子裡！`,
      wrongClaimEn: `${phonicsWord} → 短母音 i`,
      correctedEn: `${phonicsWord} → 長母音 i_e`,
      speakText: phonicsWord,
      visualType: 'phonics_ie',
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: `${phonicsWord} 字尾有不發音的「魔法靜音 e」，所以屬於長母音 i_e，不是短母音 i！`,
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: `${phonicsWord} 字尾的 e 要大聲唸出來，變成兩個短母音。`,
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: '只要單字裡有字母 i，不管有沒有 e 全部都是短母音 i。',
          isCorrect: false,
        },
      ],
    },
    {
      templateSlot: 'phonics_ie_2',
      id: `myth-phonics-alt-${phonicsWordAlt}`,
      kind: 'myth',
      rookieName: '菜鳥偵探小宇',
      sceneZh: `小宇把「${phonicsWordAlt}」和「six / pin」歸在同一組，說它們都唸短母音 i！`,
      wrongClaimEn: `${phonicsWordAlt} → 短母音 i`,
      correctedEn: `${phonicsWordAlt} → 長母音 i_e`,
      speakText: phonicsWordAlt,
      visualType: 'phonics_ie',
      expectedVerdict: 'wrong',
      rawReasons: [
        {
          id: 'r-ok',
          text: `${phonicsWordAlt} 是 i_e 結構，字尾靜音魔法 e 會讓前面的 i 唸成長母音，不是短母音！`,
          isCorrect: true,
        },
        {
          id: 'r-w1',
          text: 'six 和 pin 字尾都有隱藏的魔法 e，全部都是長母音。',
          isCorrect: false,
        },
        {
          id: 'r-w2',
          text: '長母音 i_e 和短母音 i 的發音完全一模一樣。',
          isCorrect: false,
        },
      ],
    },
  ];

  const [chosen] = drawFreshItems({
    deckKey: 'eng3_s5_myth',
    pool: templates,
    count: 1,
    getId: (t) => t.templateSlot,
    rng,
  });
  const { rawReasons, templateSlot: _slot, ...rest } = chosen;
  void _slot;
  return {
    ...rest,
    reasons: shuffle(rawReasons, rng),
  };
}

function buildEliminationTask(rng: RngFn): Eng3EliminationTask {
  const colors = shuffle(COLOR_IDS, rng);
  const [c1, c2, c3] = colors;
  const specs = shuffle(STATIONERY_LIST, rng);
  const [s1, s2, s3] = specs;

  const mkCard = (id: string, spec: StationerySpec, colorId: ItemColorId): EliminationLostItem => ({
    id,
    item: spec.id,
    colorId,
    article: articleForStationery(spec.id),
    labelEn: `${ITEM_COLORS[colorId].en} ${spec.word}`,
    labelZh: `${ITEM_COLORS[colorId].zh}${spec.zhLabel}`,
  });

  const target = mkCard('card-target', s1, c1);
  const dec1 = mkCard('card-d1', s2, c1); // 同色不同物
  const dec2 = mkCard('card-d2', s1, c2); // 同物不同色
  const dec3 = mkCard('card-d3', s3, c3); // 不同色不同物

  const cards = shuffle([target, dec1, dec2, dec3], rng);

  const clueItem2: EliminationClue =
    s1.id === 'eraser'
      ? {
          id: 'clue-an',
          textEn: 'We say "an" for it.',
          predicate: (card) => card.article === 'an',
        }
      : {
          id: 'clue-not-s2',
          textEn: `It is not ${articleForStationery(s2.id)} ${s2.word}.`,
          predicate: (card) => card.item !== s2.id,
        };

  const clues: EliminationClue[] = shuffle(
    [
      {
        id: 'clue-not-c2',
        textEn: `It is not ${ITEM_COLORS[c2].en}.`,
        predicate: (card) => card.colorId !== c2,
      },
      clueItem2,
      {
        id: 'clue-not-c3',
        textEn: `It is not ${ITEM_COLORS[c3].en}.`,
        predicate: (card) => card.colorId !== c3,
      },
    ],
    rng
  );

  const check = verifyUniqueElimination(cards, clues);
  if (!check.valid || check.matchedIds[0] !== target.id) {
    throw new Error(`英語排除法唯一解驗證失敗：${check.matchedIds.join(', ')}`);
  }

  return {
    id: `elim-${s1.id}-${c1}-${s2.id}-${c2}`,
    kind: 'elimination',
    cards,
    clues,
    correctCardId: target.id,
  };
}

const STUDENT_ROSTERS: readonly {
  id: string;
  members: readonly { id: string; name: string; avatarColor: string }[];
}[] = [
  {
    id: 'roster-1',
    members: [
      { id: 'stu-1', name: 'Amy', avatarColor: '#ec4899' },
      { id: 'stu-2', name: 'Ben', avatarColor: '#2563eb' },
      { id: 'stu-3', name: 'Leo', avatarColor: '#059669' },
    ],
  },
  {
    id: 'roster-2',
    members: [
      { id: 'stu-1', name: 'Mia', avatarColor: '#8b5cf6' },
      { id: 'stu-2', name: 'Sam', avatarColor: '#d97706' },
      { id: 'stu-3', name: 'Eva', avatarColor: '#0d9488' },
    ],
  },
  {
    id: 'roster-3',
    members: [
      { id: 'stu-1', name: 'Max', avatarColor: '#e11d48' },
      { id: 'stu-2', name: 'Zoe', avatarColor: '#0284c7' },
      { id: 'stu-3', name: 'Kai', avatarColor: '#16a34a' },
    ],
  },
  {
    id: 'roster-4',
    members: [
      { id: 'stu-1', name: 'Lily', avatarColor: '#db2777' },
      { id: 'stu-2', name: 'Tom', avatarColor: '#4f46e5' },
      { id: 'stu-3', name: 'Ray', avatarColor: '#ea580c' },
    ],
  },
  {
    id: 'roster-5',
    members: [
      { id: 'stu-1', name: 'Nora', avatarColor: '#7c3aed' },
      { id: 'stu-2', name: 'Owen', avatarColor: '#0891b2' },
      { id: 'stu-3', name: 'Ivy', avatarColor: '#65a30d' },
    ],
  },
  {
    id: 'roster-6',
    members: [
      { id: 'stu-1', name: 'Ada', avatarColor: '#c026d3' },
      { id: 'stu-2', name: 'Jay', avatarColor: '#2563eb' },
      { id: 'stu-3', name: 'Ken', avatarColor: '#0f766e' },
    ],
  },
];

function buildReturnMissionTask(rng: RngFn): Eng3ReturnMissionTask {
  const [rosterObj] = drawFreshItems({
    deckKey: 'eng3_s5_roster',
    pool: STUDENT_ROSTERS,
    count: 1,
    getId: (r) => r.id,
    rng,
  });
  const roster = shuffle(rosterObj.members, rng);
  const specs = shuffle(STATIONERY_LIST, rng);
  const targetSpec = specs[0];
  const otherSpec = specs[1];
  const colors = shuffle(COLOR_IDS, rng);
  const targetColor = colors[0];
  const wrongColor = colors[1];
  const distance = pickOne<DistanceKind>(['near', 'far'], rng);
  const expectedDemonstrative = demonstrativeForDistance(distance);

  const nonOwner2Line =
    rng() < 0.5
      ? `No, it's not my ${targetSpec.word}.`
      : `My ${otherSpec.word} is ${ITEM_COLORS[targetColor].en}.`;

  const students: ReturnStudentClue[] = shuffle(
    [
      {
        ...roster[0],
        speechEn: `My ${targetSpec.word} is ${ITEM_COLORS[targetColor].en}.`,
        isTrueOwner: true,
      },
      {
        ...roster[1],
        speechEn: `My ${targetSpec.word} is ${ITEM_COLORS[wrongColor].en}.`,
        isTrueOwner: false,
      },
      {
        ...roster[2],
        speechEn: nonOwner2Line,
        isTrueOwner: false,
      },
    ],
    rng
  );

  const trueOwner = students.find((s) => s.isTrueOwner)!;
  const expectedTokens = ['Is', expectedDemonstrative, 'your', targetSpec.id, '?'];
  const rawBank = shuffle(['Is', 'this', 'that', 'your', targetSpec.id, '?'], rng);

  return {
    id: `ret-${targetSpec.id}-${targetColor}-${distance}-${trueOwner.name}`,
    kind: 'return_mission',
    item: targetSpec.id,
    colorId: targetColor,
    distance,
    expectedDemonstrative,
    expectedSentence: formatQuestionSentence(distance, targetSpec.id),
    expectedTokens,
    tokenBank: rawBank.map((text, idx) => ({ id: `rtok-${idx}`, text })),
    students,
    correctOwnerId: trueOwner.id,
  };
}

export function generateEng3Stage5Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): Eng3Stage5Round {
  const [picked] = generateFreshProcedural<Eng3Stage5Round>({
    deckKey: 'eng3_s5_round',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const myth = buildMythCase(rng);
      const elimination = buildEliminationTask(rng);
      const returnMission = buildReturnMissionTask(rng);
      const sig = `${myth.id}|${elimination.id}|${returnMission.id}`;
      return { signature: sig, myth, elimination, returnMission };
    },
    getSignature: (r) => r.signature,
  });
  return picked;
}

export type Eng3Stage5NewTask = Eng3QuestionAskerQuestion | Eng3ContradictionCourtQuestion;
export type Eng3Stage5ClassicTask = Eng3MythCase | Eng3EliminationTask;

export interface Eng3Stage5DynamicRound {
  signature: string;
  newKind: ThinkingGameKind;
  classicSlot: ClassicLogicSlot;
  newTask: Eng3Stage5NewTask;
  classicTask: Eng3Stage5ClassicTask;
  returnMission: Eng3ReturnMissionTask;
}

/**
 * 英語 Unit 3 第 5 關「動態 5 選 3」輪替池出題器：
 * 1. 新思維題（3 問猜真相 ↔ 矛盾法庭，相鄰輪次優先切換）
 * 2. 既有經典邏輯題（抓錯法庭 或 英文短句排除法 隨機抽）
 * 3. 既有開放式誠實歸還任務總監壓軸（100% 保留）
 */
export function generateEng3Stage5DynamicRound(
  rng: RngFn = Math.random,
  options: Stage5PoolOptions = {}
): Eng3Stage5DynamicRound {
  const [newTask, classicTask, returnMission] = composeStage5DynamicRound<
    Eng3QuestionAskerQuestion,
    Eng3ContradictionCourtQuestion,
    Eng3MythCase,
    Eng3EliminationTask,
    Eng3ReturnMissionTask
  >(
    rng,
    {
      buildQuestionAsker: () => generateEng3QuestionAsker(rng, options.prevSignatures),
      buildContradictionCourt: () => generateEng3ContradictionCourt(rng, options.prevSignatures),
      buildClassicRound: () => {
        const classic = generateEng3Stage5Round(rng);
        return [classic.myth, classic.elimination, classic.returnMission] as const;
      },
    },
    options
  );

  const classicSlot: ClassicLogicSlot =
    classicTask.kind === 'myth' ? 'detective' : 'reverse_or_elim';

  return {
    signature: `${newTask.signature}||${classicTask.id}||${returnMission.id}`,
    newKind: newTask.kind,
    classicSlot,
    newTask,
    classicTask,
    returnMission,
  };
}
