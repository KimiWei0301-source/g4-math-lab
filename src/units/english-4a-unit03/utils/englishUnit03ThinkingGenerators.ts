import {
  buildShuffledContradictionQuestion,
  selectSolvableQuestionSet,
  thinkingPickOne,
  thinkingShuffle,
  validateContradictionCourtQuestion,
  validateQuestionAskerQuestion,
  verifyUniqueContradictionWitness,
  type ContradictionCourtQuestion,
  type QuestionAskerCandidate,
  type QuestionAskerPrompt,
  type QuestionAskerQuestion,
  type ThinkingRngFn,
  type WitnessCluePredicate,
} from '../../../components/thinking/thinkingGamesEngine';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';
import {
  articleForStationery,
  ITEM_COLORS,
  LONG_IE_WORDS,
  SHORT_I_WORDS,
  STATIONERY_LIST,
  STATIONERY_MAP,
  type ArticleWord,
  type DistanceKind,
  type ItemColorId,
  type PhonicsKind,
  type StationeryId,
} from '../../../utils/englishUnit03Engine';

/* ============================================================================
 * 型別定義（不污染跨科共用 QuestionAsker / ContradictionCourt 核心型別）
 * ========================================================================== */

export type Eng3QaSubTheme = 'lost_item' | 'phonics_i';

export type Eng3QaCandidatePayload =
  | {
      subTheme: 'lost_item';
      item: StationeryId;
      colorId: ItemColorId;
      distance: DistanceKind;
      article: ArticleWord;
      phraseEn: string; // e.g. "an eraser" / "a pen"（避免 "a red eraser" 與 an 規則混淆）
      zhLabel: string;
      speakTextEn: string; // e.g. "It is red. It is an eraser."
    }
  | {
      subTheme: 'phonics_i';
      word: string;
      phonicsKind: PhonicsKind;
      zhHint: string;
      hasMagicE: boolean;
      speakTextEn: string;
    };

export interface Eng3QuestionAskerQuestion extends QuestionAskerQuestion<Eng3QaCandidatePayload> {
  subTheme: Eng3QaSubTheme;
  /** 各問題卡 ID 對應的純英文朗讀字串（嚴格零中文） */
  promptSpeakMap: Record<string, string>;
  /** 破案後示範朗讀的純英文句子 */
  solvedSpeakTextEn: string;
}

export interface Eng3ContradictionCourtQuestion extends ContradictionCourtQuestion {
  /** 僅文法正確的英文線索卡才收錄純英文朗讀字串（故意錯句破案前不唸） */
  clueSpeakMap: Record<string, string>;
  /** 破案後可點播之正確英文句或單字 */
  solvedSpeakTextEn: string;
  solvedSpeakLabel: string;
}

const COLOR_IDS: readonly ItemColorId[] = ['red', 'blue', 'green', 'yellow'];
const STUDENT_NAMES = ['Mia', 'Leo', 'Amy', 'Ben', 'Max', 'Eva'] as const;
const NUMBER_WORDS = new Set(['five', 'six', 'nine']);

interface PromptSpec<TPayload> {
  id: string;
  text: string;
  speakTextEn: string;
  test: (payload: TPayload) => boolean;
}

/* ============================================================================
 * 1. Unit 3【換你當發問者：3 問猜真相】
 *    - 子主題 A（約 70%）：失物招領偵探池（文具 × 顏色 × 近遠 this/that）
 *    - 子主題 B（約 30%）：Phonics i / i_e 魔法字卡池
 * ========================================================================== */

const LOST_ITEM_PROMPT_SPECS: readonly PromptSpec<
  Extract<Eng3QaCandidatePayload, { subTheme: 'lost_item' }>
>[] = [
  { id: 'c_red', text: 'Is it red?', speakTextEn: 'Is it red?', test: (p) => p.colorId === 'red' },
  {
    id: 'c_blue',
    text: 'Is it blue?',
    speakTextEn: 'Is it blue?',
    test: (p) => p.colorId === 'blue',
  },
  {
    id: 'c_green',
    text: 'Is it green?',
    speakTextEn: 'Is it green?',
    test: (p) => p.colorId === 'green',
  },
  {
    id: 'c_yellow',
    text: 'Is it yellow?',
    speakTextEn: 'Is it yellow?',
    test: (p) => p.colorId === 'yellow',
  },
  {
    id: 'c_warm',
    text: 'Is it red or yellow?',
    speakTextEn: 'Is it red or yellow?',
    test: (p) => p.colorId === 'red' || p.colorId === 'yellow',
  },
  {
    id: 'c_cool',
    text: 'Is it blue or green?',
    speakTextEn: 'Is it blue or green?',
    test: (p) => p.colorId === 'blue' || p.colorId === 'green',
  },
  {
    id: 'c_rb',
    text: 'Is it red or blue?',
    speakTextEn: 'Is it red or blue?',
    test: (p) => p.colorId === 'red' || p.colorId === 'blue',
  },
  {
    id: 'd_near',
    text: 'Is it near you (this)?',
    speakTextEn: 'Is it near you?',
    test: (p) => p.distance === 'near',
  },
  {
    id: 'd_far',
    text: 'Is it far away (that)?',
    speakTextEn: 'Is it far away?',
    test: (p) => p.distance === 'far',
  },
  {
    id: 'art_an',
    text: 'Does it use "an"?',
    speakTextEn: 'Does it use an?',
    test: (p) => p.article === 'an',
  },
  {
    id: 'fn_write',
    text: 'Is it for writing?',
    speakTextEn: 'Is it for writing?',
    test: (p) => STATIONERY_MAP[p.item].isForWriting,
  },
  {
    id: 'sh_long',
    text: 'Is it a long tool?',
    speakTextEn: 'Is it a long tool?',
    test: (p) => STATIONERY_MAP[p.item].isLongTool,
  },
  {
    id: 'it_book_er',
    text: 'Is it a book or an eraser?',
    speakTextEn: 'Is it a book or an eraser?',
    test: (p) => p.item === 'book' || p.item === 'eraser',
  },
  {
    id: 'it_pen_family',
    text: 'Is it a pen or a pencil?',
    speakTextEn: 'Is it a pen or a pencil?',
    test: (p) => p.item === 'pen' || p.item === 'pencil',
  },
];

const PHONICS_PROMPT_SPECS: readonly PromptSpec<
  Extract<Eng3QaCandidatePayload, { subTheme: 'phonics_i' }>
>[] = [
  {
    id: 'ph_magic_e',
    text: 'Does it have a magic e (i_e)?',
    speakTextEn: 'Does it have a magic e?',
    test: (p) => p.hasMagicE,
  },
  {
    id: 'ph_short_i',
    text: 'Does it have a short i sound?',
    speakTextEn: 'Does it have a short i sound?',
    test: (p) => p.phonicsKind === 'short_i',
  },
  {
    id: 'ph_num',
    text: 'Is it a number word?',
    speakTextEn: 'Is it a number word?',
    test: (p) => NUMBER_WORDS.has(p.word),
  },
  {
    id: 'ph_has_t',
    text: 'Does it have the letter "t"?',
    speakTextEn: 'Does it have the letter t?',
    test: (p) => p.word.includes('t'),
  },
  {
    id: 'ph_has_n',
    text: 'Does it have the letter "n"?',
    speakTextEn: 'Does it have the letter n?',
    test: (p) => p.word.includes('n'),
  },
  {
    id: 'ph_has_g',
    text: 'Does it have the letter "g"?',
    speakTextEn: 'Does it have the letter g?',
    test: (p) => p.word.includes('g'),
  },
  {
    id: 'ph_has_k',
    text: 'Does it have the letter "k"?',
    speakTextEn: 'Does it have the letter k?',
    test: (p) => p.word.includes('k'),
  },
  {
    id: 'ph_has_d',
    text: 'Does it have the letter "d"?',
    speakTextEn: 'Does it have the letter d?',
    test: (p) => p.word.includes('d'),
  },
  {
    id: 'ph_start_pb',
    text: 'Does it start with "p" or "b"?',
    speakTextEn: 'Does it start with p or b?',
    test: (p) => p.word.startsWith('p') || p.word.startsWith('b'),
  },
  {
    id: 'ph_start_fk',
    text: 'Does it start with "f" or "k"?',
    speakTextEn: 'Does it start with f or k?',
    test: (p) => p.word.startsWith('f') || p.word.startsWith('k'),
  },
  {
    id: 'ph_start_sl',
    text: 'Does it start with "s" or "l"?',
    speakTextEn: 'Does it start with s or l?',
    test: (p) => p.word.startsWith('s') || p.word.startsWith('l'),
  },
  {
    id: 'ph_start_hrd',
    text: 'Does it start with "h", "r", or "d"?',
    speakTextEn: 'Does it start with h, r, or d?',
    test: (p) => p.word.startsWith('h') || p.word.startsWith('r') || p.word.startsWith('d'),
  },
];

function buildLostItemCandidates(
  rng: ThinkingRngFn
): QuestionAskerCandidate<Extract<Eng3QaCandidatePayload, { subTheme: 'lost_item' }>>[] {
  const distances = thinkingShuffle<DistanceKind>(
    ['near', 'near', 'near', 'far', 'far', 'far'],
    rng
  );
  const colors = thinkingShuffle<ItemColorId>(
    [
      'red',
      'blue',
      'green',
      'yellow',
      thinkingPickOne(COLOR_IDS, rng),
      thinkingPickOne(COLOR_IDS, rng),
    ],
    rng
  );
  const items = thinkingShuffle(
    STATIONERY_LIST.map((s) => s.id),
    rng
  );

  // 偶爾重複 eraser 或筆類讓顏色與距離成為更有趣的區分鍵，同時保證 6 張完全相異
  if (rng() < 0.45) {
    items[5] = 'eraser';
  }

  const seenKeys = new Set<string>();
  const finalEntries: { item: StationeryId; colorId: ItemColorId; distance: DistanceKind }[] = [];
  for (let i = 0; i < 6; i++) {
    let item = items[i];
    let colorId = colors[i];
    const distance = distances[i];
    let key = `${item}-${colorId}-${distance}`;
    let guard = 0;
    while (seenKeys.has(key) && guard < 20) {
      colorId = COLOR_IDS[(COLOR_IDS.indexOf(colorId) + 1) % COLOR_IDS.length];
      if (guard > 4) {
        item = STATIONERY_LIST[(i + guard) % STATIONERY_LIST.length].id;
      }
      key = `${item}-${colorId}-${distance}`;
      guard += 1;
    }
    seenKeys.add(key);
    finalEntries.push({ item, colorId, distance });
  }

  return finalEntries.map((entry, idx) => {
    const spec = STATIONERY_MAP[entry.item];
    const color = ITEM_COLORS[entry.colorId];
    const article = articleForStationery(entry.item);
    const phraseEn = `${article} ${spec.word}`;
    const distWord = entry.distance === 'near' ? 'This' : 'That';
    return {
      id: `e3-cand-${idx + 1}`,
      code: `${idx + 1} 號`,
      label: `${color.zh}${spec.zhLabel}（${entry.distance === 'near' ? '近 this' : '遠 that'}）`,
      payload: {
        subTheme: 'lost_item',
        item: entry.item,
        colorId: entry.colorId,
        distance: entry.distance,
        article,
        phraseEn,
        zhLabel: `${color.zh}${spec.zhLabel}`,
        speakTextEn: `${distWord} is ${phraseEn}. It is ${color.en}.`,
      },
    };
  });
}

function buildPhonicsCandidates(
  rng: ThinkingRngFn
): QuestionAskerCandidate<Extract<Eng3QaCandidatePayload, { subTheme: 'phonics_i' }>>[] {
  const shortPicked = thinkingShuffle(SHORT_I_WORDS, rng).slice(0, 3);
  const longPicked = thinkingShuffle(LONG_IE_WORDS, rng).slice(0, 3);
  const combined = thinkingShuffle([...shortPicked, ...longPicked], rng);

  return combined.map((entry, idx) => ({
    id: `e3-ph-${idx + 1}`,
    code: `${idx + 1} 號`,
    label: `${entry.word}（${entry.zhHint}）`,
    payload: {
      subTheme: 'phonics_i',
      word: entry.word,
      phonicsKind: entry.kind,
      zhHint: entry.zhHint,
      hasMagicE: entry.kind === 'long_ie',
      speakTextEn: entry.word,
    },
  }));
}

function buildLostItemQaOnce(rng: ThinkingRngFn): Eng3QuestionAskerQuestion | null {
  const candidates = buildLostItemCandidates(rng);
  const candIds = candidates.map((c) => c.id);
  const target = thinkingPickOne(candidates, rng);

  const speakById: Record<string, string> = {};
  const allPrompts: QuestionAskerPrompt[] = LOST_ITEM_PROMPT_SPECS.map((sp) => {
    speakById[sp.id] = sp.speakTextEn;
    const truthByCandidateId: Record<string, boolean> = {};
    for (const c of candidates) {
      truthByCandidateId[c.id] = sp.test(c.payload);
    }
    return { id: sp.id, text: sp.text, truthByCandidateId };
  });

  const picked = selectSolvableQuestionSet(candIds, allPrompts, target.id, rng, 5);
  if (!picked) return null;

  const promptSpeakMap: Record<string, string> = {};
  for (const q of picked.questions) {
    promptSpeakMap[q.id] = speakById[q.id];
  }

  const tp = target.payload;
  const dem = tp.distance === 'near' ? 'this' : 'that';
  const distZh = tp.distance === 'near' ? '近・用 this' : '遠・用 that';
  const color = ITEM_COLORS[tp.colorId];

  const question: Eng3QuestionAskerQuestion = {
    kind: 'question_asker',
    subTheme: 'lost_item',
    id: `eng3-qa-lost-${target.id}-${tp.item}-${tp.colorId}`,
    signature: `eng3_qa_lost:${candidates.map((c) => `${c.payload.item}_${c.payload.colorId}_${c.payload.distance}`).join('|')}=>${target.id}`,
    themeBadge: '失物招領池',
    themeTitle: '6 件英文失物卡・點卡面手動排除',
    maxQuestions: 3,
    candidates,
    questions: picked.questions,
    targetId: target.id,
    witnessQuestionIds: picked.witnessQuestionIds,
    revealSummary: `秘密失物是 ${target.code}「${tp.phraseEn}」（${color.zh}、${distZh}）！`,
    promptSpeakMap,
    solvedSpeakTextEn: `Is ${dem} your ${tp.item}? Yes, it is. It is ${color.en}.`,
  };

  const check = validateQuestionAskerQuestion(question, {
    requireMinTwoQuestions: true,
  });
  return check.valid ? question : null;
}

function buildPhonicsQaOnce(rng: ThinkingRngFn): Eng3QuestionAskerQuestion | null {
  const candidates = buildPhonicsCandidates(rng);
  const candIds = candidates.map((c) => c.id);
  const target = thinkingPickOne(candidates, rng);

  const speakById: Record<string, string> = {};
  const allPrompts: QuestionAskerPrompt[] = PHONICS_PROMPT_SPECS.map((sp) => {
    speakById[sp.id] = sp.speakTextEn;
    const truthByCandidateId: Record<string, boolean> = {};
    for (const c of candidates) {
      truthByCandidateId[c.id] = sp.test(c.payload);
    }
    return { id: sp.id, text: sp.text, truthByCandidateId };
  });

  const picked = selectSolvableQuestionSet(candIds, allPrompts, target.id, rng, 5);
  if (!picked) return null;

  const promptSpeakMap: Record<string, string> = {};
  for (const q of picked.questions) {
    promptSpeakMap[q.id] = speakById[q.id];
  }

  const tp = target.payload;
  const kindZh = tp.hasMagicE ? '長母音 i_e（有魔法 e）' : '短母音 i';

  const question: Eng3QuestionAskerQuestion = {
    kind: 'question_asker',
    subTheme: 'phonics_i',
    id: `eng3-qa-ph-${target.id}-${tp.word}`,
    signature: `eng3_qa_ph:${candidates.map((c) => c.payload.word).join('|')}=>${tp.word}`,
    themeBadge: 'Phonics i ∕ i_e',
    themeTitle: '6 張拼讀字卡・點卡面手動排除',
    maxQuestions: 3,
    candidates,
    questions: picked.questions,
    targetId: target.id,
    witnessQuestionIds: picked.witnessQuestionIds,
    revealSummary: `秘密字卡是 ${target.code}「${tp.word}」（${tp.zhHint}・${kindZh}）！`,
    promptSpeakMap,
    solvedSpeakTextEn: tp.word,
  };

  const check = validateQuestionAskerQuestion(question, {
    requireMinTwoQuestions: true,
  });
  return check.valid ? question : null;
}

function buildVerifiedFallbackLostItemQa(): Eng3QuestionAskerQuestion {
  const specs: { item: StationeryId; colorId: ItemColorId; distance: DistanceKind }[] = [
    { item: 'book', colorId: 'red', distance: 'near' },
    { item: 'eraser', colorId: 'blue', distance: 'near' },
    { item: 'pen', colorId: 'green', distance: 'near' },
    { item: 'pencil', colorId: 'red', distance: 'far' },
    { item: 'marker', colorId: 'blue', distance: 'far' },
    { item: 'ruler', colorId: 'yellow', distance: 'far' },
  ];
  const candidates: QuestionAskerCandidate<
    Extract<Eng3QaCandidatePayload, { subTheme: 'lost_item' }>
  >[] = specs.map((s, idx) => {
    const st = STATIONERY_MAP[s.item];
    const color = ITEM_COLORS[s.colorId];
    const article = articleForStationery(s.item);
    const phraseEn = `${article} ${st.word}`;
    return {
      id: `e3-cand-${idx + 1}`,
      code: `${idx + 1} 號`,
      label: `${color.zh}${st.zhLabel}`,
      payload: {
        subTheme: 'lost_item',
        item: s.item,
        colorId: s.colorId,
        distance: s.distance,
        article,
        phraseEn,
        zhLabel: `${color.zh}${st.zhLabel}`,
        speakTextEn: `${s.distance === 'near' ? 'This' : 'That'} is ${phraseEn}. It is ${color.en}.`,
      },
    };
  });

  const chosenIds = ['d_near', 'c_warm', 'c_blue', 'fn_write', 'sh_long'] as const;
  const promptSpeakMap: Record<string, string> = {};
  const questions: QuestionAskerPrompt[] = chosenIds.map((id) => {
    const sp = LOST_ITEM_PROMPT_SPECS.find((p) => p.id === id)!;
    promptSpeakMap[id] = sp.speakTextEn;
    const truthByCandidateId: Record<string, boolean> = {};
    for (const c of candidates) {
      truthByCandidateId[c.id] = sp.test(c.payload);
    }
    return { id: sp.id, text: sp.text, truthByCandidateId };
  });

  return {
    kind: 'question_asker',
    subTheme: 'lost_item',
    id: 'eng3-qa-fallback-pencil',
    signature: 'eng3_qa_fallback',
    themeBadge: '失物招領池',
    themeTitle: '6 件英文失物卡・點卡面手動排除',
    maxQuestions: 3,
    candidates,
    questions,
    targetId: 'e3-cand-4',
    witnessQuestionIds: ['d_near', 'c_warm', 'fn_write'],
    revealSummary: '秘密失物是 4 號「a pencil」（紅色、遠・用 that）！',
    promptSpeakMap,
    solvedSpeakTextEn: 'Is that your pencil? Yes, it is. It is red.',
  };
}

/** 產出英語 Unit 3【3 問猜真相】題目（保證 minimax 3 問內必可唯一鎖定目標 + 防膩去重） */
export function generateEng3QuestionAsker(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  forceSubTheme?: Eng3QaSubTheme
): Eng3QuestionAskerQuestion {
  const [picked] = generateFreshProcedural<Eng3QuestionAskerQuestion>({
    deckKey: 'eng3_s5_question_asker',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 14,
    maxHistorySize: 12,
    generator: () => {
      const subTheme: Eng3QaSubTheme = forceSubTheme ?? (rng() < 0.7 ? 'lost_item' : 'phonics_i');
      for (let attempt = 0; attempt < 60; attempt++) {
        const built =
          subTheme === 'lost_item' ? buildLostItemQaOnce(rng) : buildPhonicsQaOnce(rng);
        if (built) return built;
      }
      // 若 phonics 偶發未中，再試 lost_item 並提供數學驗證保底題
      for (let attempt = 0; attempt < 30; attempt++) {
        const built = buildLostItemQaOnce(rng);
        if (built) return built;
      }
      return buildVerifiedFallbackLostItemQa();
    },
    getSignature: (q) => q.signature,
  });
  return picked;
}

/* ============================================================================
 * 2. Unit 3【誰跟誰打架了？矛盾法庭】（6 種動態隨機模板 × 雙見證唯一衝突證明）
 * ========================================================================== */

export type Eng3CcTemplateId =
  | 'eng3_cc_far_this'
  | 'eng3_cc_yes_its'
  | 'eng3_cc_a_eraser'
  | 'eng3_cc_phonics_ie'
  | 'eng3_cc_near_that'
  | 'eng3_cc_yes_no_color';

const ENG3_CC_TEMPLATE_IDS: readonly Eng3CcTemplateId[] = [
  'eng3_cc_far_this',
  'eng3_cc_yes_its',
  'eng3_cc_a_eraser',
  'eng3_cc_phonics_ie',
  'eng3_cc_near_that',
  'eng3_cc_yes_no_color',
];

function buildEng3CcFarThis(rng: ThinkingRngFn): Eng3ContradictionCourtQuestion {
  const item = thinkingPickOne<StationeryId>(['book', 'marker', 'pen', 'pencil', 'ruler'], rng);
  const colorId = thinkingPickOne(COLOR_IDS, rng);
  const student = thinkingPickOne(STUDENT_NAMES, rng);
  const st = STATIONERY_MAP[item];
  const color = ITEM_COLORS[colorId];
  const article = articleForStationery(item);

  interface World {
    distance: DistanceKind;
    demonstrative: 'this' | 'that';
    colorId: ItemColorId;
    singular: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-far', satisfies: (w) => w.distance === 'far' },
    { id: 'c-this', satisfies: (w) => w.demonstrative === 'this' && w.distance === 'near' },
    { id: 'c-color', satisfies: (w) => w.colorId === colorId && w.singular },
    { id: 'c-art', satisfies: (w) => w.singular },
  ];
  const sampleWorlds: World[] = [
    { distance: 'far', demonstrative: 'that', colorId, singular: true },
    { distance: 'near', demonstrative: 'this', colorId, singular: true },
    { distance: 'far', demonstrative: 'this', colorId, singular: true },
    { distance: 'near', demonstrative: 'that', colorId, singular: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-far', 'c-this'],
    { distance: 'far', demonstrative: 'that', colorId, singular: true },
    { distance: 'near', demonstrative: 'this', colorId, singular: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`eng3_cc_far_this witness failed: ${witness.errors.join('; ')}`);
  }

  const base = buildShuffledContradictionQuestion({
    id: `eng3-cc-far-this-${item}-${colorId}`,
    signature: `eng3_cc_far_this:${item}:${colorId}:${student}`,
    templateId: 'eng3_cc_far_this',
    caseBadge: '偵探矛盾案',
    caseTitle: `${student} 的遠近問句紀錄有 2 張線索互相打架！`,
    rawClues: [
      {
        id: 'c-far',
        speaker: '現場距離紀錄',
        badgeText: '畫面',
        text: `偵探站在教室門口，伸手指著「遠方講桌上」的${color.zh}${st.zhLabel}（離自己很遠）。`,
      },
      {
        id: 'c-this',
        speaker: '現場英文問句',
        badgeText: '英文句',
        text: `偵探對著那樣東西問："Is this your ${item}?"`,
      },
      {
        id: 'c-color',
        speaker: '外觀顏色卡',
        badgeText: '外觀',
        text: `這件失物是${color.zh}（${color.en}）的，一共只有 1 樣（單數）。`,
      },
      {
        id: 'c-art',
        speaker: '招領櫃標籤',
        badgeText: '單字',
        text: `櫃檯登記這件單數文具寫作 "${article} ${item}"。`,
      },
    ],
    conflictPair: ['c-far', 'c-this'],
    rawReasons: [
      {
        id: 'r-ok',
        text: `東西在「遠方」要用 that 問（Is that your ${item}?），不能用近距離的 this！`,
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: `${color.zh}的東西不能用 Is 開頭問句，要改成 Yes 開頭。`,
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: `${item} 前面必須寫成 "an ${item}"，寫成 "${article} ${item}" 才是錯的。`,
        isCorrect: false,
      },
    ],
    resolutionSummary: `指著遠方物品應問 "Is that your ${item}?"，近距離拿在手上才用 this！`,
    witnessVerified: true,
    rng,
  });

  return {
    ...base,
    clueSpeakMap: {
      'c-this': `Is this your ${item}?`,
      'c-art': `${article} ${item}`,
    },
    solvedSpeakTextEn: `Is that your ${item}?`,
    solvedSpeakLabel: `聽正解：Is that your ${item}?`,
  };
}

function buildEng3CcYesIts(rng: ThinkingRngFn): Eng3ContradictionCourtQuestion {
  const item = thinkingPickOne<StationeryId>(['book', 'eraser', 'marker', 'pen', 'pencil', 'ruler'], rng);
  const colorId = thinkingPickOne(COLOR_IDS, rng);
  const distance = thinkingPickOne<DistanceKind>(['near', 'far'], rng);
  const owner = thinkingPickOne(STUDENT_NAMES, rng);
  const dem = distance === 'near' ? 'this' : 'that';
  const st = STATIONERY_MAP[item];
  const color = ITEM_COLORS[colorId];

  interface World {
    answerKind: 'yes_full' | 'yes_contracted' | 'no_contracted';
    validGrammar: boolean;
    askedQuestion: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-rule', satisfies: (w) => w.validGrammar && w.answerKind === 'yes_full' },
    { id: 'c-wrong', satisfies: (w) => w.answerKind === 'yes_contracted' },
    { id: 'c-q', satisfies: (w) => w.askedQuestion },
    { id: 'c-neg', satisfies: (w) => w.askedQuestion },
  ];
  const sampleWorlds: World[] = [
    { answerKind: 'yes_full', validGrammar: true, askedQuestion: true },
    { answerKind: 'yes_contracted', validGrammar: false, askedQuestion: true },
    { answerKind: 'no_contracted', validGrammar: true, askedQuestion: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-rule', 'c-wrong'],
    { answerKind: 'yes_full', validGrammar: true, askedQuestion: true },
    { answerKind: 'yes_contracted', validGrammar: false, askedQuestion: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`eng3_cc_yes_its witness failed: ${witness.errors.join('; ')}`);
  }

  const base = buildShuffledContradictionQuestion({
    id: `eng3-cc-yes-its-${item}-${colorId}`,
    signature: `eng3_cc_yes_its:${item}:${colorId}:${distance}:${owner}`,
    templateId: 'eng3_cc_yes_its',
    caseBadge: '簡答矛盾案',
    caseTitle: `${owner} 認領失物的對話紙條有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-rule',
        speaker: '誠實認領守則',
        badgeText: '規則',
        text: `這件${color.zh}${st.zhLabel}是 ${owner} 的；英文「肯定簡答」的 it is 站在句尾，不能縮寫。`,
      },
      {
        id: 'c-wrong',
        speaker: '對話紙條紀錄',
        badgeText: '紙條',
        text: `${owner} 的回覆紙條寫著："Yes, it's."`,
      },
      {
        id: 'c-q',
        speaker: '偵探提問紀錄',
        badgeText: '問句',
        text: `偵探先有禮貌地問："Is ${dem} your ${item}?"`,
      },
      {
        id: 'c-neg',
        speaker: '教室文法海報',
        badgeText: '備註',
        text: `如果「不是」自己的東西，否定簡答可以縮寫成："No, it's not."`,
      },
    ],
    conflictPair: ['c-rule', 'c-wrong'],
    rawReasons: [
      {
        id: 'r-ok',
        text: `肯定簡答 "Yes, it is." 後面沒有 not 撐住，不能縮寫成 "Yes, it's."！`,
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: `否定簡答也不能寫成 "No, it's not."，因為英文完全沒有縮寫。`,
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: `問句只能用 "Is this"，不能用 "Is that" 問文具。`,
        isCorrect: false,
      },
    ],
    resolutionSummary: `肯定簡答必須完整寫成 "Yes, it is."，只有否定後面有 not 才能縮寫成 "No, it's not."！`,
    witnessVerified: true,
    rng,
  });

  // 依核准設計：故意錯句 "Yes, it's." 破案前不掛載 SpeakButton，破案後提供 "Yes, it is."
  return {
    ...base,
    clueSpeakMap: {
      'c-q': `Is ${dem} your ${item}?`,
      'c-neg': "No, it's not.",
    },
    solvedSpeakTextEn: 'Yes, it is.',
    solvedSpeakLabel: '聽正解：Yes, it is.',
  };
}

function buildEng3CcAEraser(rng: ThinkingRngFn): Eng3ContradictionCourtQuestion {
  const colorId = thinkingPickOne(COLOR_IDS, rng);
  const otherItem = thinkingPickOne<StationeryId>(['book', 'marker', 'pen', 'pencil', 'ruler'], rng);
  const color = ITEM_COLORS[colorId];
  const otherSpec = STATIONERY_MAP[otherItem];

  interface World {
    item: StationeryId;
    articleUsed: ArticleWord;
    otherIsConsonant: boolean;
    singular: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-eraser', satisfies: (w) => w.item === 'eraser' && w.articleUsed === 'an' },
    { id: 'c-a-eraser', satisfies: (w) => w.item === 'eraser' && w.articleUsed === 'a' },
    { id: 'c-other', satisfies: (w) => w.otherIsConsonant },
    { id: 'c-count', satisfies: (w) => w.singular },
  ];
  const sampleWorlds: World[] = [
    { item: 'eraser', articleUsed: 'an', otherIsConsonant: true, singular: true },
    { item: 'eraser', articleUsed: 'a', otherIsConsonant: true, singular: true },
    { item: otherItem, articleUsed: 'a', otherIsConsonant: true, singular: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-eraser', 'c-a-eraser'],
    { item: 'eraser', articleUsed: 'an', otherIsConsonant: true, singular: true },
    { item: 'eraser', articleUsed: 'a', otherIsConsonant: true, singular: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`eng3_cc_a_eraser witness failed: ${witness.errors.join('; ')}`);
  }

  const base = buildShuffledContradictionQuestion({
    id: `eng3-cc-a-eraser-${colorId}-${otherItem}`,
    signature: `eng3_cc_a_eraser:${colorId}:${otherItem}`,
    templateId: 'eng3_cc_a_eraser',
    caseBadge: '冠詞矛盾案',
    caseTitle: '失物招領黑板的 a ∕ an 登記有 2 張互相打架！',
    rawClues: [
      {
        id: 'c-eraser',
        speaker: '失物實體標籤',
        badgeText: '規則',
        text: `這件失物是${color.zh}橡皮擦（eraser），母音開頭的聲音前面必須搭配 "an"。`,
      },
      {
        id: 'c-a-eraser',
        speaker: '招領黑板公告',
        badgeText: '黑板',
        text: `黑板公告上寫著："It's a eraser."`,
      },
      {
        id: 'c-other',
        speaker: '隔壁格子登記',
        badgeText: '對照',
        text: `隔壁放的${otherSpec.zhLabel}不是母音開頭，寫作 "a ${otherItem}"。`,
      },
      {
        id: 'c-count',
        speaker: '數量清點單',
        badgeText: '數量',
        text: '今天招領盒裡一共只撿到 1 個橡皮擦（單數）。',
      },
    ],
    conflictPair: ['c-eraser', 'c-a-eraser'],
    rawReasons: [
      {
        id: 'r-ok',
        text: 'eraser 是母音開頭的聲音，應該說 "an eraser"，不能寫成 "a eraser"！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '所有 6 種文具前面一律都要用 "an"，所以 "a ' + otherItem + '" 寫錯了。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '只有撿到 2 個以上橡皮擦時，前面才可以加 "an"。',
        isCorrect: false,
      },
    ],
    resolutionSummary: 'Unit 3 六種文具中，eraser 是母音開頭，正確說法是 "It\'s an eraser."！',
    witnessVerified: true,
    rng,
  });

  // 故意錯句 "It's a eraser." 破案前不掛載 SpeakButton，破案後提供 "It's an eraser."
  return {
    ...base,
    clueSpeakMap: {
      'c-eraser': 'eraser',
      'c-other': `a ${otherItem}`,
    },
    solvedSpeakTextEn: "It's an eraser.",
    solvedSpeakLabel: "聽正解：It's an eraser.",
  };
}

function buildEng3CcPhonicsIe(rng: ThinkingRngFn): Eng3ContradictionCourtQuestion {
  const longPool = LONG_IE_WORDS.filter((w) =>
    ['kite', 'bike', 'pine', 'five', 'line', 'nine'].includes(w.word)
  );
  const shortPool = SHORT_I_WORDS.filter((w) => ['pig', 'six', 'pin', 'kit', 'big'].includes(w.word));
  const longItem = thinkingPickOne(longPool, rng);
  const shortItem = thinkingPickOne(shortPool, rng);

  interface World {
    phonicsKind: PhonicsKind;
    shortRefOk: boolean;
    silentERuleOk: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-word', satisfies: (w) => w.phonicsKind === 'long_ie' },
    { id: 'c-basket', satisfies: (w) => w.phonicsKind === 'short_i' },
    { id: 'c-ref', satisfies: (w) => w.shortRefOk },
    { id: 'c-rule', satisfies: (w) => w.silentERuleOk },
  ];
  const sampleWorlds: World[] = [
    { phonicsKind: 'long_ie', shortRefOk: true, silentERuleOk: true },
    { phonicsKind: 'short_i', shortRefOk: true, silentERuleOk: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-word', 'c-basket'],
    { phonicsKind: 'long_ie', shortRefOk: true, silentERuleOk: true },
    { phonicsKind: 'short_i', shortRefOk: true, silentERuleOk: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`eng3_cc_phonics_ie witness failed: ${witness.errors.join('; ')}`);
  }

  const base = buildShuffledContradictionQuestion({
    id: `eng3-cc-phonics-ie-${longItem.word}-${shortItem.word}`,
    signature: `eng3_cc_phonics_ie:${longItem.word}:${shortItem.word}`,
    templateId: 'eng3_cc_phonics_ie',
    caseBadge: '拼讀矛盾案',
    caseTitle: `字卡 "${longItem.word}" 的發音分類表有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-word',
        speaker: '魔法拼讀字卡',
        badgeText: '字卡',
        text: `這張字卡是 "${longItem.word}"（${longItem.zhHint}），字尾有靜音魔法 e（i_e 結構，唸長母音 I）。`,
      },
      {
        id: 'c-basket',
        speaker: '分類籃紀錄',
        badgeText: '籃子',
        text: `分類表把 "${longItem.word}" 放進了「短母音 i（沒有魔法 e）」籃子。`,
      },
      {
        id: 'c-ref',
        speaker: '短母音示範卡',
        badgeText: '示範',
        text: `短母音 i 籃子的正確示範字是 "${shortItem.word}"（${shortItem.zhHint}，3 字母短促音）。`,
      },
      {
        id: 'c-rule',
        speaker: '拼讀小備忘',
        badgeText: '原理',
        text: '字尾的魔法 e 自己不發音，只負責把前面的 i 變成長母音。',
      },
    ],
    conflictPair: ['c-word', 'c-basket'],
    rawReasons: [
      {
        id: 'r-ok',
        text: `"${longItem.word}" 有字尾靜音魔法 e（i_e），是長母音，不能放進短母音 i 籃子！`,
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: `"${shortItem.word}" 有靜音魔法 e，所以示範卡放錯籃子了。`,
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '只要單字裡面有字母 i，不管是 kite 還是 pig 全部都是短母音。',
        isCorrect: false,
      },
    ],
    resolutionSummary: `"${longItem.word}" 屬於長母音 i_e，點小喇叭對比 "${shortItem.word}" 就能聽出差別！`,
    witnessVerified: true,
    rng,
  });

  return {
    ...base,
    clueSpeakMap: {
      'c-word': longItem.word,
      'c-ref': shortItem.word,
    },
    solvedSpeakTextEn: longItem.word,
    solvedSpeakLabel: `聽發音：${longItem.word}`,
  };
}

function buildEng3CcNearThat(rng: ThinkingRngFn): Eng3ContradictionCourtQuestion {
  const item = thinkingPickOne<StationeryId>(['book', 'marker', 'pen', 'pencil', 'ruler'], rng);
  const colorId = thinkingPickOne(COLOR_IDS, rng);
  const student = thinkingPickOne(STUDENT_NAMES, rng);
  const st = STATIONERY_MAP[item];
  const color = ITEM_COLORS[colorId];
  const article = articleForStationery(item);

  interface World {
    distance: DistanceKind;
    demonstrative: 'this' | 'that';
    colorId: ItemColorId;
    singular: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-near', satisfies: (w) => w.distance === 'near' },
    { id: 'c-that', satisfies: (w) => w.demonstrative === 'that' && w.distance === 'far' },
    { id: 'c-color', satisfies: (w) => w.colorId === colorId && w.singular },
    { id: 'c-art', satisfies: (w) => w.singular },
  ];
  const sampleWorlds: World[] = [
    { distance: 'near', demonstrative: 'this', colorId, singular: true },
    { distance: 'far', demonstrative: 'that', colorId, singular: true },
    { distance: 'near', demonstrative: 'that', colorId, singular: true },
    { distance: 'far', demonstrative: 'this', colorId, singular: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-near', 'c-that'],
    { distance: 'near', demonstrative: 'this', colorId, singular: true },
    { distance: 'far', demonstrative: 'that', colorId, singular: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`eng3_cc_near_that witness failed: ${witness.errors.join('; ')}`);
  }

  const base = buildShuffledContradictionQuestion({
    id: `eng3-cc-near-that-${item}-${colorId}`,
    signature: `eng3_cc_near_that:${item}:${colorId}:${student}`,
    templateId: 'eng3_cc_near_that',
    caseBadge: '近距矛盾案',
    caseTitle: `${student} 手上拿著失物的問句紀錄有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-near',
        speaker: '現場距離紀錄',
        badgeText: '畫面',
        text: `偵探把這件${color.zh}${st.zhLabel}直接拿在「自己手上」（近在眼前）。`,
      },
      {
        id: 'c-that',
        speaker: '現場英文問句',
        badgeText: '英文句',
        text: `偵探舉起手上的文具，卻開口問："Is that your ${item}?"`,
      },
      {
        id: 'c-color',
        speaker: '外觀顏色卡',
        badgeText: '外觀',
        text: `這件失物是${color.zh}（${color.en}）的，數量一共只有 1 樣（單數）。`,
      },
      {
        id: 'c-art',
        speaker: '招領櫃標籤',
        badgeText: '單字',
        text: `櫃檯登記這件單數文具寫作 "${article} ${item}"。`,
      },
    ],
    conflictPair: ['c-near', 'c-that'],
    rawReasons: [
      {
        id: 'r-ok',
        text: `拿在手上屬於「近距離」，應該用 this 問（Is this your ${item}?），遠方才用 that！`,
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: `${item} 是子音開頭，但前面一定要改寫成 "an ${item}"。`,
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '問句開頭不能用 Is，要改成 No 開頭才正確。',
        isCorrect: false,
      },
    ],
    resolutionSummary: `近距離拿在手上要問 "Is this your ${item}?"，指著遠方物品才用 that！`,
    witnessVerified: true,
    rng,
  });

  return {
    ...base,
    clueSpeakMap: {
      'c-that': `Is that your ${item}?`,
      'c-art': `${article} ${item}`,
    },
    solvedSpeakTextEn: `Is this your ${item}?`,
    solvedSpeakLabel: `聽正解：Is this your ${item}?`,
  };
}

function buildEng3CcYesNoColor(rng: ThinkingRngFn): Eng3ContradictionCourtQuestion {
  const item = thinkingPickOne<StationeryId>(['book', 'marker', 'pen', 'pencil', 'ruler'], rng);
  const colors = thinkingShuffle(COLOR_IDS, rng);
  const foundColorId = colors[0];
  const ownColorId = colors[1];
  const student = thinkingPickOne(STUDENT_NAMES, rng);
  const st = STATIONERY_MAP[item];
  const foundColor = ITEM_COLORS[foundColorId];
  const ownColor = ITEM_COLORS[ownColorId];

  interface World {
    isOwner: boolean;
    askedPolite: boolean;
    honestRule: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-diff', satisfies: (w) => !w.isOwner },
    { id: 'c-yes', satisfies: (w) => w.isOwner },
    { id: 'c-q', satisfies: (w) => w.askedPolite },
    { id: 'c-honest', satisfies: (w) => w.honestRule },
  ];
  const sampleWorlds: World[] = [
    { isOwner: false, askedPolite: true, honestRule: true },
    { isOwner: true, askedPolite: true, honestRule: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-diff', 'c-yes'],
    { isOwner: false, askedPolite: true, honestRule: true },
    { isOwner: true, askedPolite: true, honestRule: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`eng3_cc_yes_no_color witness failed: ${witness.errors.join('; ')}`);
  }

  const base = buildShuffledContradictionQuestion({
    id: `eng3-cc-yes-no-${item}-${foundColorId}-${ownColorId}`,
    signature: `eng3_cc_yes_no_color:${item}:${foundColorId}:${ownColorId}:${student}`,
    templateId: 'eng3_cc_yes_no_color',
    caseBadge: '誠實矛盾案',
    caseTitle: `${student} 的失物比對紀錄有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-diff',
        speaker: '失物顏色比對',
        badgeText: '比對',
        text: `撿到的是「${foundColor.zh}」${st.zhLabel}，但 ${student} 自己的${st.zhLabel}是「${ownColor.zh}」（My ${item} is ${ownColor.en}.），不是同一樣。`,
      },
      {
        id: 'c-yes',
        speaker: `${student} 的回答卡`,
        badgeText: '回答',
        text: `${student} 卻看著這件失物回答："Yes, it is."`,
      },
      {
        id: 'c-q',
        speaker: '偵探提問紀錄',
        badgeText: '問句',
        text: `偵探拿著這件${foundColor.zh}${st.zhLabel}問："Is this your ${item}?"`,
      },
      {
        id: 'c-honest',
        speaker: '班級誠實公約',
        badgeText: '公約',
        text: '誠實小偵探只認領屬於自己的文具，不是自己的會禮貌搖頭說明。',
      },
    ],
    conflictPair: ['c-diff', 'c-yes'],
    rawReasons: [
      {
        id: 'r-ok',
        text: `既然顏色不同、不是 ${student} 的東西，就應該誠實回答 "No, it's not."，不能說 "Yes, it is."！`,
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: `問句應該改寫成 "Is this an ${item}?" 才禮貌。`,
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '只要撿到好看的文具，不管是不是自己的都可以回答 Yes。',
        isCorrect: false,
      },
    ],
    resolutionSummary: `不是自己的文具要誠實回答 "No, it's not."，把失物留給真正的主人！`,
    witnessVerified: true,
    rng,
  });

  return {
    ...base,
    clueSpeakMap: {
      'c-diff': `My ${item} is ${ownColor.en}.`,
      'c-yes': 'Yes, it is.',
      'c-q': `Is this your ${item}?`,
    },
    solvedSpeakTextEn: "No, it's not.",
    solvedSpeakLabel: "聽正解：No, it's not.",
  };
}

/** 產出英語 Unit 3【矛盾法庭】題目（6 種動態模板 × 雙見證唯一衝突證明 + 防膩牌庫） */
export function generateEng3ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  forceTemplateId?: Eng3CcTemplateId
): Eng3ContradictionCourtQuestion {
  const [picked] = generateFreshProcedural<Eng3ContradictionCourtQuestion>({
    deckKey: 'eng3_s5_contradiction_court',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 24,
    maxHistorySize: 12,
    generator: () => {
      const tid =
        forceTemplateId ??
        drawFreshItems({
          deckKey: 'eng3_s5_contradiction_court_tpl',
          pool: ENG3_CC_TEMPLATE_IDS,
          count: 1,
          getId: (id) => id,
          rng,
        })[0];
      const q =
        tid === 'eng3_cc_far_this'
          ? buildEng3CcFarThis(rng)
          : tid === 'eng3_cc_yes_its'
            ? buildEng3CcYesIts(rng)
            : tid === 'eng3_cc_a_eraser'
              ? buildEng3CcAEraser(rng)
              : tid === 'eng3_cc_phonics_ie'
                ? buildEng3CcPhonicsIe(rng)
                : tid === 'eng3_cc_near_that'
                  ? buildEng3CcNearThat(rng)
                  : buildEng3CcYesNoColor(rng);
      const check = validateContradictionCourtQuestion(q);
      if (!check.valid) {
        throw new Error(`Unit 3 contradiction court invalid: ${check.errors.join('; ')}`);
      }
      return q;
    },
    getSignature: (q) => q.signature,
  });
  return picked;
}
