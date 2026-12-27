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
  ITEM_COLORS,
  STATIONERY_LIST,
  STATIONERY_MAP,
  type ItemColorId,
  type StationeryId,
} from '../../../utils/englishUnit03Engine';
import {
  CLASSROOM_SPOTS,
  LONG_OE_WORDS,
  SHORT_O_WORDS,
  SUPPLY_LIST,
  type ClassroomSpotId,
  type FurnitureId,
  type PhonicsOKind,
  type PrepId,
} from '../../../utils/englishUnit04Engine';

/* ============================================================================
 * 型別定義（不污染跨科共用 QuestionAsker / ContradictionCourt 核心型別）
 * ========================================================================== */

export interface Eng4QaCandidatePayload {
  spotId: ClassroomSpotId;
  prep: PrepId;
  furniture: FurnitureId;
  phraseEn: string; // e.g. "in the box" / "under the desk"
  spotZh: string;
  item: StationeryId;
  itemZh: string;
  colorId: ItemColorId;
  speakTextEn: string; // e.g. "The book is in the box."
}

export interface Eng4QuestionAskerQuestion extends QuestionAskerQuestion<Eng4QaCandidatePayload> {
  /** 各問題卡 ID 對應的純英文朗讀字串（嚴格零中文） */
  promptSpeakMap: Record<string, string>;
  /** 破案後示範朗讀的純英文句子 */
  solvedSpeakTextEn: string;
}

export interface Eng4ContradictionCourtQuestion extends ContradictionCourtQuestion {
  /** 有效英文線索卡 ID 對應之純英文朗讀字串（嚴格零中文） */
  clueSpeakMap: Record<string, string>;
  /** 破案後可點播之正確英文句或單字 */
  solvedSpeakTextEn: string;
  solvedSpeakLabel: string;
}

const COLOR_IDS: readonly ItemColorId[] = ['red', 'blue', 'green', 'yellow'];
const REPORTER_NAMES = ['小安', '小宇', '小晴', '小樂', '小凱'] as const;

interface PromptSpec {
  id: string;
  text: string;
  speakTextEn: string;
  test: (p: Eng4QaCandidatePayload) => boolean;
}

/* ============================================================================
 * 1. Unit 4【換你當發問者：3 問猜真相】
 *    6 個隨機教室藏寶候選卡（文具 × in/on/under × box/chair/desk）
 *    使用全部 6 個符合物理直覺的教室格位，避開不自然的 in the chair
 * ========================================================================== */

const TREASURE_PROMPT_SPECS: readonly PromptSpec[] = [
  {
    id: 'p_under',
    text: 'Is it under something?',
    speakTextEn: 'Is it under something?',
    test: (p) => p.prep === 'under',
  },
  {
    id: 'p_on',
    text: 'Is it on something?',
    speakTextEn: 'Is it on something?',
    test: (p) => p.prep === 'on',
  },
  {
    id: 'p_in_box',
    text: 'Is it in the box?',
    speakTextEn: 'Is it in the box?',
    test: (p) => p.spotId === 'in_box',
  },
  {
    id: 'p_on_dc',
    text: 'Is it on the desk or chair?',
    speakTextEn: 'Is it on the desk or chair?',
    test: (p) => p.spotId === 'on_desk' || p.spotId === 'on_chair',
  },
  {
    id: 'p_under_dc',
    text: 'Is it under the desk or chair?',
    speakTextEn: 'Is it under the desk or chair?',
    test: (p) => p.spotId === 'under_desk' || p.spotId === 'under_chair',
  },
  {
    id: 'f_box',
    text: 'Is it in or on the box?',
    speakTextEn: 'Is it in or on the box?',
    test: (p) => p.furniture === 'box',
  },
  {
    id: 'f_desk',
    text: 'Is it on or under the desk?',
    speakTextEn: 'Is it on or under the desk?',
    test: (p) => p.furniture === 'desk',
  },
  {
    id: 'f_chair',
    text: 'Is it on or under the chair?',
    speakTextEn: 'Is it on or under the chair?',
    test: (p) => p.furniture === 'chair',
  },
  {
    id: 'f_not_desk',
    text: 'Is it at the box or chair?',
    speakTextEn: 'Is it at the box or chair?',
    test: (p) => p.furniture === 'box' || p.furniture === 'chair',
  },
  {
    id: 'it_write',
    text: 'Is it for writing?',
    speakTextEn: 'Is it for writing?',
    test: (p) => STATIONERY_MAP[p.item].isForWriting,
  },
  {
    id: 'it_long',
    text: 'Is it a long tool?',
    speakTextEn: 'Is it a long tool?',
    test: (p) => STATIONERY_MAP[p.item].isLongTool,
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
];

function buildTreasureCandidates(
  rng: ThinkingRngFn
): QuestionAskerCandidate<Eng4QaCandidatePayload>[] {
  const spots = thinkingShuffle(CLASSROOM_SPOTS, rng);
  const items = thinkingShuffle(
    STATIONERY_LIST.map((s) => s.id),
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

  return spots.map((spot, idx) => {
    const item = items[idx];
    const spec = STATIONERY_MAP[item];
    const colorId = colors[idx];
    const color = ITEM_COLORS[colorId];
    return {
      id: `e4-cand-${idx + 1}`,
      code: `${idx + 1} 號`,
      label: `${color.zh}${spec.zhLabel}・${spot.zhLabel}（${spot.phraseEn}）`,
      payload: {
        spotId: spot.id,
        prep: spot.prep,
        furniture: spot.furniture,
        phraseEn: spot.phraseEn,
        spotZh: spot.zhLabel,
        item,
        itemZh: spec.zhLabel,
        colorId,
        speakTextEn: `The ${spec.word} is ${spot.phraseEn}.`,
      },
    };
  });
}

function buildTreasureQaOnce(rng: ThinkingRngFn): Eng4QuestionAskerQuestion | null {
  const candidates = buildTreasureCandidates(rng);
  const candIds = candidates.map((c) => c.id);
  const target = thinkingPickOne(candidates, rng);

  const speakById: Record<string, string> = {};
  const allPrompts: QuestionAskerPrompt[] = TREASURE_PROMPT_SPECS.map((sp) => {
    speakById[sp.id] = sp.speakTextEn;
    const truthByCandidateId: Record<string, boolean> = {};
    for (const c of candidates) {
      truthByCandidateId[c.id] = sp.test(c.payload);
    }
    return { id: sp.id, text: sp.text, truthByCandidateId };
  });

  // 確保至少納入 3 題空間介系詞／家具核心題，貼緊 Unit 4 學習重點
  const picked = selectSolvableQuestionSet(candIds, allPrompts, target.id, rng, 5);
  if (!picked) return null;

  const spatialCount = picked.questions.filter(
    (q) => q.id.startsWith('p_') || q.id.startsWith('f_')
  ).length;
  if (spatialCount < 3) return null;

  const promptSpeakMap: Record<string, string> = {};
  for (const q of picked.questions) {
    promptSpeakMap[q.id] = speakById[q.id];
  }

  const tp = target.payload;
  const question: Eng4QuestionAskerQuestion = {
    kind: 'question_asker',
    id: `eng4-qa-${target.id}-${tp.spotId}-${tp.item}`,
    signature: `eng4_qa:${candidates.map((c) => `${c.payload.spotId}_${c.payload.item}_${c.payload.colorId}`).join('|')}=>${target.id}`,
    themeBadge: '教室藏寶池',
    themeTitle: '6 張方位藏寶卡・點卡面手動排除',
    maxQuestions: 3,
    candidates,
    questions: picked.questions,
    targetId: target.id,
    witnessQuestionIds: picked.witnessQuestionIds,
    revealSummary: `秘密寶藏是 ${target.code}「${tp.item} — ${tp.phraseEn}」（${tp.itemZh}在${tp.spotZh}）！`,
    promptSpeakMap,
    solvedSpeakTextEn: `Where's the ${tp.item}? It's ${tp.phraseEn}.`,
  };

  const check = validateQuestionAskerQuestion(question, {
    requireMinTwoQuestions: true,
  });
  return check.valid ? question : null;
}

function buildVerifiedFallbackTreasureQa(): Eng4QuestionAskerQuestion {
  const items: StationeryId[] = ['book', 'eraser', 'marker', 'pen', 'pencil', 'ruler'];
  const colors: ItemColorId[] = ['red', 'blue', 'green', 'yellow', 'red', 'blue'];
  const candidates: QuestionAskerCandidate<Eng4QaCandidatePayload>[] = CLASSROOM_SPOTS.map(
    (spot, idx) => {
      const item = items[idx];
      const spec = STATIONERY_MAP[item];
      const colorId = colors[idx];
      return {
        id: `e4-cand-${idx + 1}`,
        code: `${idx + 1} 號`,
        label: `${spec.zhLabel}・${spot.zhLabel}`,
        payload: {
          spotId: spot.id,
          prep: spot.prep,
          furniture: spot.furniture,
          phraseEn: spot.phraseEn,
          spotZh: spot.zhLabel,
          item,
          itemZh: spec.zhLabel,
          colorId,
          speakTextEn: `The ${spec.word} is ${spot.phraseEn}.`,
        },
      };
    }
  );

  // p_on (3/3), p_under (2/4), f_box (2/4), f_desk (2/4), f_chair (2/4) -> 嚴格 3 問 minimax 可解
  const chosenIds = ['p_on', 'p_under', 'f_box', 'f_desk', 'f_chair'] as const;
  const promptSpeakMap: Record<string, string> = {};
  const questions: QuestionAskerPrompt[] = chosenIds.map((id) => {
    const sp = TREASURE_PROMPT_SPECS.find((p) => p.id === id)!;
    promptSpeakMap[id] = sp.speakTextEn;
    const truthByCandidateId: Record<string, boolean> = {};
    for (const c of candidates) {
      truthByCandidateId[c.id] = sp.test(c.payload);
    }
    return { id: sp.id, text: sp.text, truthByCandidateId };
  });

  return {
    kind: 'question_asker',
    id: 'eng4-qa-fallback-under-desk',
    signature: 'eng4_qa_fallback',
    themeBadge: '教室藏寶池',
    themeTitle: '6 張方位藏寶卡・點卡面手動排除',
    maxQuestions: 3,
    candidates,
    questions,
    targetId: 'e4-cand-6',
    witnessQuestionIds: ['p_under', 'f_desk'],
    revealSummary: '秘密寶藏是 6 號「ruler — under the desk」（直尺在課桌下面）！',
    promptSpeakMap,
    solvedSpeakTextEn: "Where's the ruler? It's under the desk.",
  };
}

/** 產出英語 Unit 4【3 問猜真相】題目（保證 minimax 3 問內必可唯一鎖定目標 + 防膩去重） */
export function generateEng4QuestionAsker(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): Eng4QuestionAskerQuestion {
  const [picked] = generateFreshProcedural<Eng4QuestionAskerQuestion>({
    deckKey: 'eng4_s5_question_asker',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 14,
    maxHistorySize: 12,
    generator: () => {
      for (let attempt = 0; attempt < 80; attempt++) {
        const built = buildTreasureQaOnce(rng);
        if (built) return built;
      }
      return buildVerifiedFallbackTreasureQa();
    },
    getSignature: (q) => q.signature,
  });
  return picked;
}

/* ============================================================================
 * 2. Unit 4【誰跟誰打架了？矛盾法庭】（6 種動態隨機模板 × 雙見證唯一衝突證明）
 * ========================================================================== */

export type Eng4CcTemplateId =
  | 'eng4_cc_under_desk'
  | 'eng4_cc_in_box'
  | 'eng4_cc_phonics_oe'
  | 'eng4_cc_window'
  | 'eng4_cc_on_chair'
  | 'eng4_cc_drill_order';

const ENG4_CC_TEMPLATE_IDS: readonly Eng4CcTemplateId[] = [
  'eng4_cc_under_desk',
  'eng4_cc_in_box',
  'eng4_cc_phonics_oe',
  'eng4_cc_window',
  'eng4_cc_on_chair',
  'eng4_cc_drill_order',
];

function buildEng4CcUnderDesk(rng: ThinkingRngFn): Eng4ContradictionCourtQuestion {
  const pool = thinkingShuffle<StationeryId>(
    ['book', 'eraser', 'marker', 'pen', 'pencil', 'ruler'],
    rng
  );
  const item = pool[0];
  const otherItem = pool[1];
  const colorId = thinkingPickOne(COLOR_IDS, rng);
  const reporter = thinkingPickOne(REPORTER_NAMES, rng);
  const st = STATIONERY_MAP[item];
  const otherSt = STATIONERY_MAP[otherItem];
  const color = ITEM_COLORS[colorId];

  interface World {
    itemSpot: ClassroomSpotId;
    otherSpot: ClassroomSpotId;
    askedWhere: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-under', satisfies: (w) => w.itemSpot === 'under_desk' },
    { id: 'c-on', satisfies: (w) => w.itemSpot === 'on_desk' },
    { id: 'c-q', satisfies: (w) => w.askedWhere },
    { id: 'c-other', satisfies: (w) => w.otherSpot === 'on_chair' },
  ];
  const sampleWorlds: World[] = CLASSROOM_SPOTS.map((sp) => ({
    itemSpot: sp.id,
    otherSpot: 'on_chair',
    askedWhere: true,
  }));
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-under', 'c-on'],
    { itemSpot: 'under_desk', otherSpot: 'on_chair', askedWhere: true },
    { itemSpot: 'on_desk', otherSpot: 'on_chair', askedWhere: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`eng4_cc_under_desk witness failed: ${witness.errors.join('; ')}`);
  }

  const base = buildShuffledContradictionQuestion({
    id: `eng4-cc-under-desk-${item}-${colorId}`,
    signature: `eng4_cc_under_desk:${item}:${otherItem}:${colorId}:${reporter}`,
    templateId: 'eng4_cc_under_desk',
    caseBadge: '方位矛盾案',
    caseTitle: `${reporter} 回報的課桌尋寶紀錄有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-under',
        speaker: '教室巡檢畫面',
        badgeText: '畫面',
        text: `那件${color.zh}${st.zhLabel}（${item}）掉在「課桌底下」的地板上。`,
      },
      {
        id: 'c-on',
        speaker: `${reporter} 英文回報`,
        badgeText: '英文句',
        text: `${reporter} 說那件${st.zhLabel}的位置是："It's on the desk."`,
      },
      {
        id: 'c-q',
        speaker: '隊長提問紀錄',
        badgeText: '問句',
        text: `隊長剛才問的問題是："Where's the ${item}?"`,
      },
      {
        id: 'c-other',
        speaker: '隔壁椅子備註',
        badgeText: '備註',
        text: `另一件${otherSt.zhLabel}放在椅子上："It's on the chair."`,
      },
    ],
    conflictPair: ['c-under', 'c-on'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '「on」是在表面上方；在課桌底下應該說 "It\'s under the desk."，不可能同時在桌下又在桌上！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: `問 1 樣東西在哪裡不能用 "Where's the ${item}?"。`,
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '椅子上不能放任何文具，所以 "on the chair" 和課桌矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary: `在課桌底下應說 "It's under the desk."，放在桌面接觸上方才用 on！`,
    witnessVerified: true,
    rng,
  });

  return {
    ...base,
    clueSpeakMap: {
      'c-on': "It's on the desk.",
      'c-q': `Where's the ${item}?`,
      'c-other': "It's on the chair.",
    },
    solvedSpeakTextEn: "It's under the desk.",
    solvedSpeakLabel: "聽正解：It's under the desk.",
  };
}

function buildEng4CcInBox(rng: ThinkingRngFn): Eng4ContradictionCourtQuestion {
  const item = thinkingPickOne<StationeryId>(
    ['book', 'eraser', 'marker', 'pen', 'pencil', 'ruler'],
    rng
  );
  const colorId = thinkingPickOne(COLOR_IDS, rng);
  const reporter = thinkingPickOne(REPORTER_NAMES, rng);
  const st = STATIONERY_MAP[item];
  const color = ITEM_COLORS[colorId];

  interface World {
    boxRelation: 'in_box' | 'on_box' | 'under_box';
    askedWhere: boolean;
    boxUpright: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-in', satisfies: (w) => w.boxRelation === 'in_box' },
    { id: 'c-under-box', satisfies: (w) => w.boxRelation === 'under_box' },
    { id: 'c-q', satisfies: (w) => w.askedWhere },
    { id: 'c-box', satisfies: (w) => w.boxUpright },
  ];
  const sampleWorlds: World[] = (['in_box', 'on_box', 'under_box'] as const).map((boxRelation) => ({
    boxRelation,
    askedWhere: true,
    boxUpright: true,
  }));
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-in', 'c-under-box'],
    { boxRelation: 'in_box', askedWhere: true, boxUpright: true },
    { boxRelation: 'under_box', askedWhere: true, boxUpright: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`eng4_cc_in_box witness failed: ${witness.errors.join('; ')}`);
  }

  const base = buildShuffledContradictionQuestion({
    id: `eng4-cc-in-box-${item}-${colorId}`,
    signature: `eng4_cc_in_box:${item}:${colorId}:${reporter}`,
    templateId: 'eng4_cc_in_box',
    caseBadge: '箱內矛盾案',
    caseTitle: `${reporter} 的裝備箱清點單有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-in',
        speaker: '裝備箱照片',
        badgeText: '畫面',
        text: `那件${color.zh}${st.zhLabel}（${item}）穩穩裝在「置物箱裡面」（四面被箱子包住）。`,
      },
      {
        id: 'c-under-box',
        speaker: `${reporter} 英文回報`,
        badgeText: '英文句',
        text: `${reporter} 寫下的回報是："It's under the box."`,
      },
      {
        id: 'c-q',
        speaker: '尋寶提問單',
        badgeText: '問句',
        text: `同學正在找它，問了一句："Where's the ${item}?"`,
      },
      {
        id: 'c-box',
        speaker: '教室巡檢備註',
        badgeText: '備註',
        text: '置物箱平穩開口朝上放在教室角落，目前沒有翻倒。',
      },
    ],
    conflictPair: ['c-in', 'c-under-box'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '裝在箱子「裡面」要用 "in"（It\'s in the box.），"under" 是壓在箱子底下，兩者互相矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '只要東西和置物箱 box 有關，一定要說 "on the box" 才對。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '回答時應該把 the 拿掉，寫成 "It\'s under box."。',
        isCorrect: false,
      },
    ],
    resolutionSummary: `被包在置物箱裡面要用 "It's in the box."，壓在底下才是 under！`,
    witnessVerified: true,
    rng,
  });

  return {
    ...base,
    clueSpeakMap: {
      'c-under-box': "It's under the box.",
      'c-q': `Where's the ${item}?`,
    },
    solvedSpeakTextEn: "It's in the box.",
    solvedSpeakLabel: "聽正解：It's in the box.",
  };
}

function buildEng4CcPhonicsOe(rng: ThinkingRngFn): Eng4ContradictionCourtQuestion {
  const longPool = LONG_OE_WORDS.filter((w) =>
    ['note', 'hope', 'home', 'nose', 'rose', 'bone'].includes(w.word)
  );
  const shortPool = SHORT_O_WORDS.filter((w) =>
    ['box', 'hot', 'dog', 'not', 'hop'].includes(w.word)
  );
  const longItem = thinkingPickOne(longPool, rng);
  const shortItem = thinkingPickOne(shortPool, rng);

  interface World {
    phonicsKind: PhonicsOKind;
    shortRefOk: boolean;
    silentERuleOk: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-word', satisfies: (w) => w.phonicsKind === 'long_oe' },
    { id: 'c-basket', satisfies: (w) => w.phonicsKind === 'short_o' },
    { id: 'c-ref', satisfies: (w) => w.shortRefOk },
    { id: 'c-rule', satisfies: (w) => w.silentERuleOk },
  ];
  const sampleWorlds: World[] = [
    { phonicsKind: 'long_oe', shortRefOk: true, silentERuleOk: true },
    { phonicsKind: 'short_o', shortRefOk: true, silentERuleOk: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-word', 'c-basket'],
    { phonicsKind: 'long_oe', shortRefOk: true, silentERuleOk: true },
    { phonicsKind: 'short_o', shortRefOk: true, silentERuleOk: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`eng4_cc_phonics_oe witness failed: ${witness.errors.join('; ')}`);
  }

  const base = buildShuffledContradictionQuestion({
    id: `eng4-cc-phonics-oe-${longItem.word}-${shortItem.word}`,
    signature: `eng4_cc_phonics_oe:${longItem.word}:${shortItem.word}`,
    templateId: 'eng4_cc_phonics_oe',
    caseBadge: '拼讀矛盾案',
    caseTitle: `字卡 "${longItem.word}" 的發音分類表有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-word',
        speaker: '魔法拼讀字卡',
        badgeText: '字卡',
        text: `這張字卡是 "${longItem.word}"（${longItem.zhHint}），字尾有靜音魔法 e（o_e 結構，唸長母音 O）。`,
      },
      {
        id: 'c-basket',
        speaker: '分類籃紀錄',
        badgeText: '籃子',
        text: `分類表把 "${longItem.word}" 放進了「短母音 o（像 box）」籃子。`,
      },
      {
        id: 'c-ref',
        speaker: '短母音示範卡',
        badgeText: '示範',
        text: `短母音 o 籃子的正確示範字是 "${shortItem.word}"（${shortItem.zhHint}，3 字母短促音）。`,
      },
      {
        id: 'c-rule',
        speaker: '拼讀小備忘',
        badgeText: '原理',
        text: '字尾的魔法 e 自己不發音，只負責把前面的 o 變成圓圓的字母 O 音。',
      },
    ],
    conflictPair: ['c-word', 'c-basket'],
    rawReasons: [
      {
        id: 'r-ok',
        text: `"${longItem.word}" 有字尾靜音魔法 e（o_e），是長母音，不能歸類為短母音 o！`,
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: `"${shortItem.word}" 是長母音 o_e，所以示範卡放錯了。`,
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: '只要看到字母 o，不管字尾有沒有 e 都一定唸短母音。',
        isCorrect: false,
      },
    ],
    resolutionSummary: `"${longItem.word}" 屬於長母音 o_e，點小喇叭對比 "${shortItem.word}" 聽聽看！`,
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

function buildEng4CcWindow(rng: ThinkingRngFn): Eng4ContradictionCourtQuestion {
  const reporter = thinkingPickOne(REPORTER_NAMES, rng);
  const supply = thinkingPickOne(SUPPLY_LIST, rng);

  interface World {
    shelterChoice: 'under_desk' | 'near_window';
    drillPosterOk: boolean;
    aisleClear: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-safe', satisfies: (w) => w.shelterChoice === 'under_desk' },
    { id: 'c-window', satisfies: (w) => w.shelterChoice === 'near_window' },
    { id: 'c-steps', satisfies: (w) => w.drillPosterOk },
    { id: 'c-kit', satisfies: (w) => w.aisleClear },
  ];
  const sampleWorlds: World[] = [
    { shelterChoice: 'under_desk', drillPosterOk: true, aisleClear: true },
    { shelterChoice: 'near_window', drillPosterOk: true, aisleClear: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-safe', 'c-window'],
    { shelterChoice: 'under_desk', drillPosterOk: true, aisleClear: true },
    { shelterChoice: 'near_window', drillPosterOk: true, aisleClear: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`eng4_cc_window witness failed: ${witness.errors.join('; ')}`);
  }

  const base = buildShuffledContradictionQuestion({
    id: `eng4-cc-window-${supply.id}`,
    signature: `eng4_cc_window:${reporter}:${supply.id}`,
    templateId: 'eng4_cc_window',
    caseBadge: '防災矛盾案',
    caseTitle: `${reporter} 整理的地震演練指令有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-safe',
        speaker: '校園地震安全守則',
        badgeText: '守則',
        text: '地震搖晃時要立刻躲在堅固課桌下（under the desk），遠離玻璃窗與高櫃。',
      },
      {
        id: 'c-window',
        speaker: `${reporter} 的演練紙條`,
        badgeText: '指令',
        text: '聽到地震警報大響時，立刻起身「站到玻璃窗邊看外面」。',
      },
      {
        id: 'c-steps',
        speaker: '防災英文口訣',
        badgeText: '口訣',
        text: '保命三步驟順序："Drop! Cover! Hold on!"（趴下、掩護、穩住）。',
      },
      {
        id: 'c-kit',
        speaker: '物資巡檢表',
        badgeText: '裝備',
        text: `${supply.zhLabel}（${supply.word}）已收好在安全處，沒有擋住逃生走道。`,
      },
    ],
    conflictPair: ['c-safe', 'c-window'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '地震時玻璃窗可能震破傷人，必須遠離窗邊、就地躲到課桌下（under the desk）！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '口訣 "Drop! Cover! Hold on!" 順序寫錯了，應該先站起來跑出去。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: `${supply.zhLabel}應該堆在教室門口走道中間才方便看。`,
        isCorrect: false,
      },
    ],
    resolutionSummary: '地震演練務必遠離玻璃窗，立刻執行 "Drop! Cover! Hold on!" 躲在 under the desk！',
    witnessVerified: true,
    rng,
  });

  return {
    ...base,
    clueSpeakMap: {
      'c-safe': 'under the desk',
      'c-steps': 'Drop! Cover! Hold on!',
    },
    solvedSpeakTextEn: 'Drop! Cover! Hold on! Go under the desk.',
    solvedSpeakLabel: '聽防災口訣',
  };
}

function buildEng4CcOnChair(rng: ThinkingRngFn): Eng4ContradictionCourtQuestion {
  const pool = thinkingShuffle<StationeryId>(
    ['book', 'eraser', 'marker', 'pen', 'pencil', 'ruler'],
    rng
  );
  const item = pool[0];
  const otherItem = pool[1];
  const colorId = thinkingPickOne(COLOR_IDS, rng);
  const reporter = thinkingPickOne(REPORTER_NAMES, rng);
  const st = STATIONERY_MAP[item];
  const otherSt = STATIONERY_MAP[otherItem];
  const color = ITEM_COLORS[colorId];

  interface World {
    itemSpot: ClassroomSpotId;
    otherSpot: ClassroomSpotId;
    askedWhere: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-on-chair', satisfies: (w) => w.itemSpot === 'on_chair' },
    { id: 'c-under-chair', satisfies: (w) => w.itemSpot === 'under_chair' },
    { id: 'c-q', satisfies: (w) => w.askedWhere },
    { id: 'c-other', satisfies: (w) => w.otherSpot === 'in_box' },
  ];
  const sampleWorlds: World[] = CLASSROOM_SPOTS.map((sp) => ({
    itemSpot: sp.id,
    otherSpot: 'in_box',
    askedWhere: true,
  }));
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-on-chair', 'c-under-chair'],
    { itemSpot: 'on_chair', otherSpot: 'in_box', askedWhere: true },
    { itemSpot: 'under_chair', otherSpot: 'in_box', askedWhere: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`eng4_cc_on_chair witness failed: ${witness.errors.join('; ')}`);
  }

  const base = buildShuffledContradictionQuestion({
    id: `eng4-cc-on-chair-${item}-${colorId}`,
    signature: `eng4_cc_on_chair:${item}:${otherItem}:${colorId}:${reporter}`,
    templateId: 'eng4_cc_on_chair',
    caseBadge: '椅子方位案',
    caseTitle: `${reporter} 的椅子尋寶紀錄有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-on-chair',
        speaker: '教室巡檢畫面',
        badgeText: '畫面',
        text: `那件${color.zh}${st.zhLabel}（${item}）平放接觸在「椅子座面正上方」。`,
      },
      {
        id: 'c-under-chair',
        speaker: `${reporter} 英文回報`,
        badgeText: '英文句',
        text: `${reporter} 回報這件${st.zhLabel}的位置是："It's under the chair."`,
      },
      {
        id: 'c-q',
        speaker: '隊長提問紀錄',
        badgeText: '問句',
        text: `隊長問這件物品的位置："Where's the ${item}?"`,
      },
      {
        id: 'c-other',
        speaker: '裝備箱備註',
        badgeText: '備註',
        text: `另一件${otherSt.zhLabel}收在箱子裡："It's in the box."`,
      },
    ],
    conflictPair: ['c-on-chair', 'c-under-chair'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '放在椅子表面上方要用 "on"（It\'s on the chair.），"under" 是椅子底下，兩者互相打架！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: `箱子裡面不能用 "in the box"，要改說 "under the box"。`,
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: `問 1 樣東西在哪裡不能說 "Where's the ${item}?"。`,
        isCorrect: false,
      },
    ],
    resolutionSummary: `放在椅子座面上方應說 "It's on the chair."，掉到椅子下面才用 under！`,
    witnessVerified: true,
    rng,
  });

  return {
    ...base,
    clueSpeakMap: {
      'c-under-chair': "It's under the chair.",
      'c-q': `Where's the ${item}?`,
      'c-other': "It's in the box.",
    },
    solvedSpeakTextEn: "It's on the chair.",
    solvedSpeakLabel: "聽正解：It's on the chair.",
  };
}

function buildEng4CcDrillOrder(rng: ThinkingRngFn): Eng4ContradictionCourtQuestion {
  const reporter = thinkingPickOne(REPORTER_NAMES, rng);
  const supply = thinkingPickOne(SUPPLY_LIST, rng);

  interface World {
    firstAction: 'drop_cover_hold' | 'run_first_then_drop';
    aisleClear: boolean;
    helmetReady: boolean;
  }
  const predicates: WitnessCluePredicate<World>[] = [
    { id: 'c-order-ok', satisfies: (w) => w.firstAction === 'drop_cover_hold' },
    { id: 'c-order-bad', satisfies: (w) => w.firstAction === 'run_first_then_drop' },
    { id: 'c-aisle', satisfies: (w) => w.aisleClear },
    { id: 'c-kit', satisfies: (w) => w.helmetReady },
  ];
  const sampleWorlds: World[] = [
    { firstAction: 'drop_cover_hold', aisleClear: true, helmetReady: true },
    { firstAction: 'run_first_then_drop', aisleClear: true, helmetReady: true },
  ];
  const witness = verifyUniqueContradictionWitness(
    predicates,
    ['c-order-ok', 'c-order-bad'],
    { firstAction: 'drop_cover_hold', aisleClear: true, helmetReady: true },
    { firstAction: 'run_first_then_drop', aisleClear: true, helmetReady: true },
    sampleWorlds
  );
  if (!witness.valid) {
    throw new Error(`eng4_cc_drill_order witness failed: ${witness.errors.join('; ')}`);
  }

  const base = buildShuffledContradictionQuestion({
    id: `eng4-cc-drill-order-${supply.id}`,
    signature: `eng4_cc_drill_order:${reporter}:${supply.id}`,
    templateId: 'eng4_cc_drill_order',
    caseBadge: '口訣矛盾案',
    caseTitle: `${reporter} 貼出的地震演練步驟海報有 2 張互相打架！`,
    rawClues: [
      {
        id: 'c-order-ok',
        speaker: '防災標準口訣',
        badgeText: '口訣',
        text: '地震搖晃當下應先就地依序做到："Drop! Cover! Hold on!"（先趴下、掩護頭頸、再穩住桌腳）。',
      },
      {
        id: 'c-order-bad',
        speaker: `${reporter} 的演練筆記`,
        badgeText: '筆記',
        text: '筆記寫著：「地板正在劇烈搖晃時，第一步要立刻站起來衝出門，最後才趴下！」',
      },
      {
        id: 'c-aisle',
        speaker: '教室安全巡檢',
        badgeText: '走道',
        text: '平時保持逃生走道淨空（Keep the walkway clear!），等搖晃停止再依指示疏散。',
      },
      {
        id: 'c-kit',
        speaker: '避難物資清單',
        badgeText: '物資',
        text: `${supply.zhLabel}（${supply.word}）已收妥在安全位置備用。`,
      },
    ],
    conflictPair: ['c-order-ok', 'c-order-bad'],
    rawReasons: [
      {
        id: 'r-ok',
        text: '搖晃當下奔跑容易跌倒或被掉落物砸傷，必須先就地 "Drop! Cover! Hold on!"，等搖晃停了才疏散！',
        isCorrect: true,
      },
      {
        id: 'r-w1',
        text: '平時應該把大箱子堆在逃生走道上才安全。',
        isCorrect: false,
      },
      {
        id: 'r-w2',
        text: `${supply.zhLabel}在地震演練時完全不能放進緊急避難包。`,
        isCorrect: false,
      },
    ],
    resolutionSummary: '地震保命順序一定是 "Drop! Cover! Hold on!"，搖晃停止後再沿淨空走道疏散！',
    witnessVerified: true,
    rng,
  });

  return {
    ...base,
    clueSpeakMap: {
      'c-order-ok': 'Drop! Cover! Hold on!',
      'c-aisle': 'Keep the walkway clear!',
    },
    solvedSpeakTextEn: 'Drop! Cover! Hold on!',
    solvedSpeakLabel: '聽保命口訣',
  };
}

/** 產出英語 Unit 4【矛盾法庭】題目（6 種動態模板 × 雙見證唯一衝突證明 + 防膩牌庫） */
export function generateEng4ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  forceTemplateId?: Eng4CcTemplateId
): Eng4ContradictionCourtQuestion {
  const [picked] = generateFreshProcedural<Eng4ContradictionCourtQuestion>({
    deckKey: 'eng4_s5_contradiction_court',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 24,
    maxHistorySize: 12,
    generator: () => {
      const tid =
        forceTemplateId ??
        drawFreshItems({
          deckKey: 'eng4_s5_contradiction_court_tpl',
          pool: ENG4_CC_TEMPLATE_IDS,
          count: 1,
          getId: (id) => id,
          rng,
        })[0];
      const q =
        tid === 'eng4_cc_under_desk'
          ? buildEng4CcUnderDesk(rng)
          : tid === 'eng4_cc_in_box'
            ? buildEng4CcInBox(rng)
            : tid === 'eng4_cc_phonics_oe'
              ? buildEng4CcPhonicsOe(rng)
              : tid === 'eng4_cc_window'
                ? buildEng4CcWindow(rng)
                : tid === 'eng4_cc_on_chair'
                  ? buildEng4CcOnChair(rng)
                  : buildEng4CcDrillOrder(rng);
      const check = validateContradictionCourtQuestion(q);
      if (!check.valid) {
        throw new Error(`Unit 4 contradiction court invalid: ${check.errors.join('; ')}`);
      }
      return q;
    },
    getSignature: (q) => q.signature,
  });
  return picked;
}
