import {
  buildShuffledCausalDominoQuestion,
  buildShuffledContradictionQuestion,
  verifyUniqueContradictionWitness,
  type CausalDominoQuestion,
  type CausalDominoStep,
  type ContradictionClue,
  type ContradictionCourtQuestion,
  type ContradictionReason,
} from '../../components/thinking/thinkingGamesEngine';
import type { MisconceptionMeta, StageMeta, UnitManifest } from '../../types/unit';
import {
  drawFreshItems,
  type DeckRngFn,
  type DeckStorageAdapter,
} from '../../utils/antiRepeatDeck';

/**
 * 康軒四下英語 Wonder World 4 Unit 1《居家空間：小小偵探屋探案》（g4s2_english_u1）純 TypeScript 邏輯引擎
 * - 零 React、零音訊依賴
 * - 全面接入 antiRepeatDeck.ts（semesterId: 'g4s2'）保證相鄰兩輪零重複
 * - 嚴守 108 課綱英語文第二學習階段（1-Ⅱ-2、1-Ⅱ-7、1-Ⅱ-9、1-Ⅱ-10、3-Ⅱ-2、3-Ⅱ-3、Ab-Ⅱ-1、Ab-Ⅱ-4、Ac-Ⅱ-2、Ac-Ⅱ-3、B-Ⅱ-1、D-Ⅱ-1）
 * - 嚴禁過去式、未來式、比較級、自由打字整句與商標品牌詞
 */

export const G4S2_ENGLISH_U1_ID = 'g4s2_english_u1' as const;

export type English4bU1RngFn = DeckRngFn;

export interface English4bU1RoundOptions {
  rng?: English4bU1RngFn;
  storage?: DeckStorageAdapter;
}

/* ============================================================================
 * 1. 核心詞彙與關卡、家長迷思引導、迷思標籤註冊表（eng4b_u1_ 前綴）
 * ========================================================================== */

export type CoreRoomId =
  | 'bedroom'
  | 'bathroom'
  | 'living_room'
  | 'dining_room'
  | 'kitchen'
  | 'yard';

export interface CoreRoomMeta {
  id: CoreRoomId;
  en: string;
  zh: string;
  floorLabel: string;
  itemsZh: string;
  sampleSentenceEn: string;
}

export const CORE_ROOMS: readonly CoreRoomMeta[] = [
  {
    id: 'bedroom',
    en: 'bedroom',
    zh: '臥室',
    floorLabel: '二樓左間',
    itemsZh: '格紋棉被、枕頭、書桌、小夜燈',
    sampleSentenceEn: "I'm in the bedroom.",
  },
  {
    id: 'bathroom',
    en: 'bathroom',
    zh: '浴室',
    floorLabel: '二樓右間',
    itemsZh: '白色浴缸、牙刷、毛巾、洗手台',
    sampleSentenceEn: "He's in the bathroom.",
  },
  {
    id: 'living_room',
    en: 'living room',
    zh: '客廳',
    floorLabel: '一樓左間',
    itemsZh: '大沙發、茶几、書櫃、小地毯',
    sampleSentenceEn: "She's in the living room.",
  },
  {
    id: 'dining_room',
    en: 'dining room',
    zh: '餐廳',
    floorLabel: '一樓中間',
    itemsZh: '木頭圓餐桌、碗筷、餐椅、吊燈',
    sampleSentenceEn: "He's in the dining room.",
  },
  {
    id: 'kitchen',
    en: 'kitchen',
    zh: '廚房',
    floorLabel: '一樓右間',
    itemsZh: '瓦斯爐、湯鍋、電鍋、水壺',
    sampleSentenceEn: "She's in the kitchen.",
  },
  {
    id: 'yard',
    en: 'yard',
    zh: '院子',
    floorLabel: '屋外前庭',
    itemsZh: '青草地、花盆、澆花壺、石板小路',
    sampleSentenceEn: "It's in the yard.",
  },
] as const;

export const CORE_ROOM_MAP: Readonly<Record<CoreRoomId, CoreRoomMeta>> = {
  bedroom: CORE_ROOMS[0],
  bathroom: CORE_ROOMS[1],
  living_room: CORE_ROOMS[2],
  dining_room: CORE_ROOMS[3],
  kitchen: CORE_ROOMS[4],
  yard: CORE_ROOMS[5],
};

/** 延伸識別空間（僅供線索補充或語意對照，不超出四下範圍） */
export const EXTENSION_ROOMS = [
  { id: 'hallway', en: 'hallway', zh: '走廊' },
  { id: 'balcony', en: 'balcony', zh: '陽台' },
  { id: 'garage', en: 'garage', zh: '車庫' },
] as const;

export const G4S2_ENGLISH_U1_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '空間字彙',
    title: '剖面屋尋蹤',
    subtitle: '聽英文認六大居家空間，配對生活物品線索',
    ruleSummary:
      '記住家裡六大空間：bedroom（臥室）、bathroom（浴室）、living room（客廳）、dining room（餐廳）、kitchen（廚房）與 yard（院子），看見生活物品就能立刻鎖定房間！',
    badge: {
      id: 'g4s2-eng-u1-badge-1',
      stageId: 'stage-1',
      name: '偵探屋圖資手',
      subtitle: '熟記六大居家空間',
      kind: 'english',
      accentColor: '#4f46e5',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '位置問答',
    title: '問答定位儀',
    subtitle: '聽問句辨識主詞與房間，選出正確英文回報',
    ruleSummary:
      "回答位置問句要抓準「問誰答誰」：Where are you? 用 I'm；問男生用 He's；問女生用 She's；問小動物或物品用 It's，房間前別忘了加上 in the！",
    badge: {
      id: 'g4s2-eng-u1-badge-2',
      stageId: 'stage-2',
      name: '空間方位通',
      subtitle: '問答代名詞零失誤',
      kind: 'english',
      accentColor: '#0284c7',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: 'Phonics th',
    title: 'th 聲紋辨識台',
    subtitle: '聽辨無聲與有聲 th，配對同組發音字',
    ruleSummary:
      '唸 th 時舌尖輕碰上下門牙：像 bath、math、three 只輕輕吐氣、喉嚨不震動（無聲）；像 this、that、mother 喉嚨會嗡嗡震動（有聲）！',
    badge: {
      id: 'g4s2-eng-u1-badge-3',
      stageId: 'stage-3',
      name: 'th 聲紋解碼師',
      subtitle: '聽辨無聲與有聲 th',
      kind: 'english',
      accentColor: '#7c3aed',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '語序組句',
    title: '線索紙條組句',
    subtitle: '點選字卡排好語序，組出完整居家位置句',
    ruleSummary:
      "英文位置回報句固定順序為「主詞＋縮寫 be 動詞 ➔ in ➔ the ➔ 房間名稱」，例如 She's in the dining room.，千萬別漏掉小字 the 喔！",
    badge: {
      id: 'g4s2-eng-u1-badge-4',
      stageId: 'stage-4',
      name: '偵探組句高手',
      subtitle: '精準組裝空間句型',
      kind: 'english',
      accentColor: '#0f766e',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '綜合破案',
    title: '偵探屋綜合破案',
    subtitle: '因果骨牌推理與矛盾法庭，整合空間破案',
    ruleSummary:
      "先從生活物品推理房間，再核對主詞（I'm、He's、She's、It's）與 in the 語序，就能排通偵探骨牌、在矛盾法庭一眼抓出衝突線索！",
    badge: {
      id: 'g4s2-eng-u1-badge-5',
      stageId: 'stage-5',
      name: '星狐神探總徽章',
      subtitle: '骨牌與法庭雙制霸',
      kind: 'english',
      accentColor: '#d97706',
    },
  },
];

const MISCONCEPTION_PROMPTS = [
  "在家和孩子玩 2 分鐘捉迷藏！爸媽問「Where's Dad?」或「Where's Mom?」，請孩子指著家裡的房間大聲說出 bedroom、bathroom、living room、dining room、kitchen 或 yard。",
  "每天回家或吃飯前玩「空間點名」：站在廚房喊「Where are you?」，讓孩子自然回答「I'm in the ...」，再互相考考家人的位置，練熟 He's 與 She's 的切換！",
  '陪孩子用兩根手指輕輕摸著喉嚨，舌尖微碰門牙唸唸看 bath、three、thank（喉嚨不震動）和 this、that、mother（喉嚨嗡嗡震動），立刻就能感受清濁音差異！',
  '在家用便利貼一起貼房間小門牌，帶著孩子打三拍子唸「in — the — kitchen」、「in — the — bedroom」，把 in the 記成一組好朋友，就不會漏掉 the！',
  "餐桌旁玩「偵探抓小糊塗」：爸媽故意講一句線索打架的句子（例如看著媽媽在煮飯卻說 He's in the bathroom.），請孩子當星狐小偵探指出矛盾並說出正確英文！",
] as const;

export const G4S2_ENGLISH_U1_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '剖面屋尋蹤',
    misconception:
      '容易把同樣 b 開頭、room 結尾的 bedroom（臥室）與 bathroom（浴室）看反，或混淆 living room（客廳）、dining room（餐廳）與 kitchen（廚房）。',
    parentPrompt: MISCONCEPTION_PROMPTS[0],
    parentPromptPlain: MISCONCEPTION_PROMPTS[0],
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '問答定位儀',
    misconception:
      "常誤把男生的 He's 與女生的 She's 混用，或在聽到「Where are you?」時忘記切換第一人稱 I'm，甚至忘記說 in the。",
    parentPrompt: MISCONCEPTION_PROMPTS[1],
    parentPromptPlain: MISCONCEPTION_PROMPTS[1],
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: 'th 聲紋辨識台',
    misconception:
      '容易把 th 唸成 s 或 d，或分不清無聲吐氣 th（如 bath、three、thank）與有聲震動 th（如 this、that、mother）的發音手感。',
    parentPrompt: MISCONCEPTION_PROMPTS[2],
    parentPromptPlain: MISCONCEPTION_PROMPTS[2],
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '線索紙條組句',
    misconception:
      '組句時常漏掉冠詞 the（寫成 in kitchen）、誤用介系詞 on 或 at，或是把問句與答句的語序排反。',
    parentPrompt: MISCONCEPTION_PROMPTS[3],
    parentPromptPlain: MISCONCEPTION_PROMPTS[3],
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '偵探屋綜合破案',
    misconception:
      '跨線索推理時容易只看房間關鍵字而漏看主詞性別、in the 語法，或將「物品線索 ➔ 房間推斷 ➔ 英文回報」的因果步驟顛倒。',
    parentPrompt: MISCONCEPTION_PROMPTS[4],
    parentPromptPlain: MISCONCEPTION_PROMPTS[4],
  },
];

export const G4S2_ENGLISH_U1_MISCONCEPTION_TAGS: Readonly<
  Record<string, { label: string; tip: string }>
> = {
  eng4b_u1_room_vocab_confusion: {
    label: '居家空間英文單字辨識混淆',
    tip: '區分字首聲音與拼字：bed（床）＋room 是臥室，bath（洗澡）＋room 是浴室；living room 是客廳，dining room 是餐廳。',
  },
  eng4b_u1_room_item_association: {
    label: '生活物品與居家空間功能配對混淆',
    tip: '從物品聯想日常動作：浴缸牙刷在 bathroom、圓餐桌在 dining room、鍋子爐台在 kitchen、花盆草皮在 yard。',
  },
  eng4b_u1_pronoun_agreement: {
    label: "主詞代名詞（I'm／He's／She's／It's）對應混淆",
    tip: "先看問句主角是誰：問 you 答 I'm，問男生答 He's，問女生答 She's，問寵物或物品答 It's。",
  },
  eng4b_u1_missing_in_the: {
    label: '漏寫 in the 片語或誤用介系詞',
    tip: '表示「在某個空間裡」要記成一組積木「in ＋ the ＋ 空間名」，像是 in the kitchen、in the yard。',
  },
  eng4b_u1_th_voicing_confusion: {
    label: 'th 無聲吐氣與有聲震動發音混淆',
    tip: '把手指輕放喉嚨試唸：bath、math、three 只吐氣不震動；this、that、mother、brother 喉嚨會明顯震動。',
  },
  eng4b_u1_sentence_word_order: {
    label: '英文位置句語序顛倒或動詞誤選',
    tip: "口訣記住「誰（I'm／He's／She's／It's）➔ in ➔ the ➔ 哪裡」，問單數物品則用 Where is the ...?",
  },
  eng4b_u1_domino_order: {
    label: '偵探空間推理因果骨牌順序顛倒',
    tip: '順著偵探辦案節奏排排看：先提出問題或發現物品線索 ➔ 推斷房間 ➔ 核對主角 ➔ 說出正確英文回報句！',
  },
  eng4b_u1_court_conflict: {
    label: '矛盾法庭未鎖定真正衝突的兩張偵探線索卡',
    tip: '找出談論「同一位家人或同一間房」卻說法互相打架的兩張卡，再核對白話理由確認矛盾點。',
  },
};

export const g4s2EnglishU1Manifest: UnitManifest = {
  id: G4S2_ENGLISH_U1_ID,
  semesterId: 'g4s2',
  subject: 'english',
  subjectLabel: '英語',
  gradeLabel: '康軒四下',
  unitCode: 'Unit 1',
  title: '居家空間',
  themeTitle: '小小偵探屋探案',
  description:
    "跟著星狐偵探走進剖面偵探屋，聽發音認六大居家空間、玩 Where's 定位問答、解碼 th 聲紋與線索組句，成為最強空間小神探！",
  hubLabel: '偵探屋',
  accentColor: '#4f46e5',
  themeKey: 'detectivehouse',
  stages: G4S2_ENGLISH_U1_STAGES,
  misconceptions: G4S2_ENGLISH_U1_MISCONCEPTIONS,
};

/* ============================================================================
 * 2. 共用洗牌與評分型別（純函式）
 * ========================================================================== */

export interface English4bU1ChoiceOption {
  id: string;
  label: string;
  sublabel?: string;
  audioExampleEn?: string;
  isCorrect: boolean;
  wrongHint: string;
  misconceptionTag: string;
}

export interface English4bU1EvalResult {
  passed: boolean;
  feedbackText: string;
  misconceptionTag: string;
}

function shuffleArray<T>(items: readonly T[], rng: English4bU1RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const raw = rng();
    const clamped = Number.isFinite(raw) ? Math.max(0, Math.min(0.999999, raw)) : 0;
    const j = Math.floor(clamped * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function evaluateEnglish4bU1Choice(
  options: readonly English4bU1ChoiceOption[],
  selectedOptionId: string | null,
  successFeedback: string,
  fallbackTag: string
): English4bU1EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedbackText: '請先點選一個答案選項，再按下「確認送出」喔！',
      misconceptionTag: fallbackTag,
    };
  }
  const picked = options.find((o) => o.id === selectedOptionId);
  if (!picked) {
    return {
      passed: false,
      feedbackText: '找不到這張選項卡，請重新點選後再送出！',
      misconceptionTag: fallbackTag,
    };
  }
  if (picked.isCorrect) {
    return {
      passed: true,
      feedbackText: successFeedback,
      misconceptionTag: picked.misconceptionTag,
    };
  }
  return {
    passed: false,
    feedbackText: picked.wrongHint,
    misconceptionTag: picked.misconceptionTag,
  };
}

/* ============================================================================
 * 3. 關卡 1【剖面屋尋蹤】（12 題池抽 4 題：6 題聽音尋房 ＋ 6 題物品線索尋房）
 * ========================================================================== */

export type Stage1Mode = 'listen' | 'clue';

export interface English4bU1Stage1Question {
  id: string;
  signature: string;
  mode: Stage1Mode;
  badgeLabel: string;
  /** 題幹文字（聽音模式絕不含目標房間英文或中文，防止作答前破梗） */
  promptZh: string;
  /** 偵探線索敘述（物品模式不直寫房間名稱） */
  clueZh: string;
  /** 純英文音訊文字（聽音模式為目標空間英文；線索模式為無破梗問句） */
  audioTextEn: string;
  /** 音訊按鈕無障礙文字（絕不洩漏目標字） */
  audioAriaLabel: string;
  targetRoomId: CoreRoomId;
  /** 答對後供手動跟唸的純英文完整句 */
  solvedSentenceEn: string;
  successFeedback: string;
}

const STAGE1_POOL: readonly English4bU1Stage1Question[] = [
  {
    id: 'eng4b-u1-s1-listen-bedroom',
    signature: 's1-listen-bedroom',
    mode: 'listen',
    badgeLabel: '聽音尋房',
    promptZh: '點英文小喇叭聽房間名稱，並在剖面偵探屋選出對應的空間！',
    clueZh: '星狐正在二樓與一樓之間定位中，請仔細聽開頭音再點選房間卡。',
    audioTextEn: 'bedroom',
    audioAriaLabel: '聽房間英文發音',
    targetRoomId: 'bedroom',
    solvedSentenceEn: "I'm in the bedroom.",
    successFeedback: "找到了！bedroom 就是「臥室」，裡頭有床鋪與小夜燈。可以唸唸看：I'm in the bedroom.",
  },
  {
    id: 'eng4b-u1-s1-listen-bathroom',
    signature: 's1-listen-bathroom',
    mode: 'listen',
    badgeLabel: '聽音尋房',
    promptZh: '點英文小喇叭聽房間名稱，並在剖面偵探屋選出對應的空間！',
    clueZh: '星狐收到一段語音訊號，請聽清楚單字裡的 th 吐氣音，選出正確空間！',
    audioTextEn: 'bathroom',
    audioAriaLabel: '聽房間英文發音',
    targetRoomId: 'bathroom',
    solvedSentenceEn: "He's in the bathroom.",
    successFeedback: "鎖定成功！bathroom 就是「浴室」，裡頭有浴缸與毛巾。跟著唸：He's in the bathroom.",
  },
  {
    id: 'eng4b-u1-s1-listen-living',
    signature: 's1-listen-living',
    mode: 'listen',
    badgeLabel: '聽音尋房',
    promptZh: '點英文小喇叭聽房間名稱，並在剖面偵探屋選出對應的空間！',
    clueZh: '注意聽這個空間名稱是由兩個英文單字組成的喔！點選對應房間卡。',
    audioTextEn: 'living room',
    audioAriaLabel: '聽房間英文發音',
    targetRoomId: 'living_room',
    solvedSentenceEn: "She's in the living room.",
    successFeedback: "太準了！living room 就是「客廳」，大家常在沙發旁聊天看書。She's in the living room.",
  },
  {
    id: 'eng4b-u1-s1-listen-dining',
    signature: 's1-listen-dining',
    mode: 'listen',
    badgeLabel: '聽音尋房',
    promptZh: '點英文小喇叭聽房間名稱，並在剖面偵探屋選出對應的空間！',
    clueZh: '聽聽看開頭的音節，這個空間名稱也是兩個英文單字組成的喔！',
    audioTextEn: 'dining room',
    audioAriaLabel: '聽房間英文發音',
    targetRoomId: 'dining_room',
    solvedSentenceEn: "He's in the dining room.",
    successFeedback: "破案得分！dining room 就是「餐廳」，擺著圓餐桌與碗筷。He's in the dining room.",
  },
  {
    id: 'eng4b-u1-s1-listen-kitchen',
    signature: 's1-listen-kitchen',
    mode: 'listen',
    badgeLabel: '聽音尋房',
    promptZh: '點英文小喇叭聽房間名稱，並在剖面偵探屋選出對應的空間！',
    clueZh: '仔細聽這個沒有 room 結尾的空間單字，找出偵探屋裡對應的位置！',
    audioTextEn: 'kitchen',
    audioAriaLabel: '聽房間英文發音',
    targetRoomId: 'kitchen',
    solvedSentenceEn: "She's in the kitchen.",
    successFeedback: "答對囉！kitchen 就是「廚房」，有爐台、湯鍋和電鍋。She's in the kitchen.",
  },
  {
    id: 'eng4b-u1-s1-listen-yard',
    signature: 's1-listen-yard',
    mode: 'listen',
    badgeLabel: '聽音尋房',
    promptZh: '點英文小喇叭聽房間名稱，並在剖面偵探屋選出對應的空間！',
    clueZh: '這個單字短短的只有一個音節，快聽聽發音並點選對應的空間卡！',
    audioTextEn: 'yard',
    audioAriaLabel: '聽房間英文發音',
    targetRoomId: 'yard',
    solvedSentenceEn: "It's in the yard.",
    successFeedback: "偵測成功！yard 就是屋外的「院子」，有草皮、花盆與澆花壺。It's in the yard.",
  },
  {
    id: 'eng4b-u1-s1-clue-bedroom',
    signature: 's1-clue-bedroom',
    mode: 'clue',
    badgeLabel: '物品尋房',
    promptZh: '觀察剖面屋裡星狐放大鏡標記的空間與物品線索，選出正確英文單字！',
    clueZh: '星狐在標記處發現格紋棉被、鬆軟枕頭、書桌和床頭小夜燈，這裡的英文是什麼？',
    audioTextEn: 'Where is the lamp?',
    audioAriaLabel: '聽情境英文提問',
    targetRoomId: 'bedroom',
    solvedSentenceEn: "It's in the bedroom.",
    successFeedback: "答對了！有棉被、枕頭和床頭燈的地方就是 bedroom（臥室）。It's in the bedroom.",
  },
  {
    id: 'eng4b-u1-s1-clue-bathroom',
    signature: 's1-clue-bathroom',
    mode: 'clue',
    badgeLabel: '物品尋房',
    promptZh: '觀察剖面屋裡星狐放大鏡標記的空間與物品線索，選出正確英文單字！',
    clueZh: '星狐在標記處看到白色浴缸、牙刷、鏡子和乾淨毛巾，這裡的英文是什麼？',
    audioTextEn: 'Where is the towel?',
    audioAriaLabel: '聽情境英文提問',
    targetRoomId: 'bathroom',
    solvedSentenceEn: "It's in the bathroom.",
    successFeedback: "答對囉！有浴缸、牙刷和毛巾的地方就是 bathroom（浴室）。It's in the bathroom.",
  },
  {
    id: 'eng4b-u1-s1-clue-living',
    signature: 's1-clue-living',
    mode: 'clue',
    badgeLabel: '物品尋房',
    promptZh: '觀察剖面屋裡星狐放大鏡標記的空間與物品線索，選出正確英文單字！',
    clueZh: '星狐在標記處看到舒適沙發、茶几、小地毯和整排書櫃，這裡的英文是什麼？',
    audioTextEn: 'Where is the book?',
    audioAriaLabel: '聽情境英文提問',
    targetRoomId: 'living_room',
    solvedSentenceEn: "It's in the living room.",
    successFeedback: "太棒了！有沙發、茶几和書櫃的起居空間就是 living room（客廳）。It's in the living room.",
  },
  {
    id: 'eng4b-u1-s1-clue-dining',
    signature: 's1-clue-dining',
    mode: 'clue',
    badgeLabel: '物品尋房',
    promptZh: '觀察剖面屋裡星狐放大鏡標記的空間與物品線索，選出正確英文單字！',
    clueZh: '星狐在標記處看到木頭圓餐桌、整齊擺好的碗筷和溫暖吊燈，這裡的英文是什麼？',
    audioTextEn: 'Where is the bowl?',
    audioAriaLabel: '聽情境英文提問',
    targetRoomId: 'dining_room',
    solvedSentenceEn: "It's in the dining room.",
    successFeedback: "真厲害！全家人圍著圓桌吃飯的地方就是 dining room（餐廳）。It's in the dining room.",
  },
  {
    id: 'eng4b-u1-s1-clue-kitchen',
    signature: 's1-clue-kitchen',
    mode: 'clue',
    badgeLabel: '物品尋房',
    promptZh: '觀察剖面屋裡星狐放大鏡標記的空間與物品線索，選出正確英文單字！',
    clueZh: '星狐在標記處看到爐火、湯鍋、電鍋、茶壺與流理台，這裡的英文是什麼？',
    audioTextEn: 'Where is the pot?',
    audioAriaLabel: '聽情境英文提問',
    targetRoomId: 'kitchen',
    solvedSentenceEn: "It's in the kitchen.",
    successFeedback: "完全正確！放著鍋子、電鍋和爐台的料理空間就是 kitchen（廚房）。It's in the kitchen.",
  },
  {
    id: 'eng4b-u1-s1-clue-yard',
    signature: 's1-clue-yard',
    mode: 'clue',
    badgeLabel: '物品尋房',
    promptZh: '觀察剖面屋裡星狐放大鏡標記的空間與物品線索，選出正確英文單字！',
    clueZh: '星狐在屋外前庭看到青草皮、紅磚牆上的花盆和澆花壺，這裡的英文是什麼？',
    audioTextEn: 'Over there. Where is the ball?',
    audioAriaLabel: '聽情境英文提問',
    targetRoomId: 'yard',
    solvedSentenceEn: "It's in the yard.",
    successFeedback: "鎖定目標！屋外有草皮和花盆的空間就是 yard（院子）。It's in the yard.",
  },
];

export function generateEnglish4bU1Stage1Round(
  options: English4bU1RoundOptions = {}
): English4bU1Stage1Question[] {
  const rng = options.rng ?? Math.random;
  return drawFreshItems({
    deckKey: 'g4s2_english_u1_stage1',
    pool: STAGE1_POOL,
    getId: (q) => q.id,
    count: 4,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
}

/** 關卡 1 專屬首錯診斷（絕不洩漏正解，針對混淆組合給予溫暖引導） */
export function evaluateEnglish4bU1Stage1Pick(
  question: English4bU1Stage1Question,
  selectedRoomId: CoreRoomId | null
): English4bU1EvalResult {
  if (!selectedRoomId) {
    return {
      passed: false,
      feedbackText: '請先點選偵探屋裡的一張空間卡片，再按下「確認送出」喔！',
      misconceptionTag: 'eng4b_u1_room_vocab_confusion',
    };
  }
  if (selectedRoomId === question.targetRoomId) {
    return {
      passed: true,
      feedbackText: question.successFeedback,
      misconceptionTag:
        question.mode === 'listen'
          ? 'eng4b_u1_room_vocab_confusion'
          : 'eng4b_u1_room_item_association',
    };
  }

  const pairKey = [selectedRoomId, question.targetRoomId].sort().join('+');
  if (pairKey === 'bathroom+bedroom') {
    return {
      passed: false,
      feedbackText:
        question.mode === 'listen'
          ? '這兩個房間都是 b 開頭、room 結尾喔！再按一次小喇叭（可切慢速），聽聽看前面是 bed 還是有吐氣音的 bath！'
          : '小心 bedroom 和 bathroom 長得很像喔！先看字首：bed（床）還是 bath（洗澡），再對照放大鏡指的擺設！',
      misconceptionTag: 'eng4b_u1_room_vocab_confusion',
    };
  }
  if (pairKey === 'dining_room+living_room') {
    return {
      passed: false,
      feedbackText:
        question.mode === 'listen'
          ? '客廳和餐廳的英文都是「兩個字＋room」喔！再聽一次第一個字的開頭音，想想沙發起居和圓桌用餐哪一間才對！'
          : 'living room 和 dining room 都以 room 結尾喔！再看一次線索裡的家具是沙發書櫃還是圓餐桌碗筷。',
      misconceptionTag: 'eng4b_u1_room_vocab_confusion',
    };
  }
  if (pairKey === 'dining_room+kitchen') {
    return {
      passed: false,
      feedbackText:
        '「煮飯料理的地方」和「圍著圓桌吃飯的地方」是隔壁兩個不同空間喔！再核對一次線索或重聽發音！',
      misconceptionTag: 'eng4b_u1_room_item_association',
    };
  }
  if (question.mode === 'listen') {
    return {
      passed: false,
      feedbackText:
        '差一點點！再點一次英文小喇叭（也可以切到慢速模式），聽清楚單字的音節長短與開頭音，重新選一間試試！',
      misconceptionTag: 'eng4b_u1_room_vocab_confusion',
    };
  }
  return {
    passed: false,
    feedbackText:
      '再看看放大鏡標記的家具和物品線索喔！想想看平常我們會在哪個英文空間用到這些東西，重新挑一個單字！',
    misconceptionTag: 'eng4b_u1_room_item_association',
  };
}

/* ============================================================================
 * 4. 關卡 2【問答定位儀】（12 題池抽 4 題：Where are you? / Where's he/she/Name / Where is the ...?）
 * ========================================================================== */

export type CharacterAvatarKind =
  | 'you'
  | 'mom'
  | 'dad'
  | 'boy'
  | 'girl'
  | 'grandma'
  | 'grandpa'
  | 'cat'
  | 'book';

export interface English4bU1Stage2Question {
  id: string;
  signature: string;
  badgeLabel: string;
  promptZh: string;
  questionEn: string;
  characterNameEn: string;
  characterRoleZh: string;
  avatarKind: CharacterAvatarKind;
  roomId: CoreRoomId;
  options: English4bU1ChoiceOption[];
  successFeedback: string;
}

const STAGE2_POOL: readonly English4bU1Stage2Question[] = [
  {
    id: 'eng4b-u1-s2-01',
    signature: 's2-where-mom-kitchen',
    badgeLabel: '人物定位',
    promptZh: '點小喇叭聽英文問句，看左側定位雷達的對象與空間，選出主詞與房間都正確的答句！',
    questionEn: "Where's Mom?",
    characterNameEn: 'Mom',
    characterRoleZh: '媽媽（女生）',
    avatarKind: 'mom',
    roomId: 'kitchen',
    options: [
      {
        id: 'opt-a',
        label: "She's in the kitchen.",
        sublabel: '她在廚房裡。',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-b',
        label: "He's in the kitchen.",
        sublabel: '他在廚房裡（主詞性別不符）。',
        isCorrect: false,
        wrongHint: "房間找對了，但主詞不太對喔！問句找的是 Mom（媽媽），女生應該用哪個代名詞開頭？",
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-c',
        label: "She's in kitchen.",
        sublabel: '漏了小字 the。',
        isCorrect: false,
        wrongHint: '主詞和房間都看對了，不過「在某個空間裡面」中間少了一個重要小字，檢查一下 in 後面喔！',
        misconceptionTag: 'eng4b_u1_missing_in_the',
      },
      {
        id: 'opt-d',
        label: "She's in the dining room.",
        sublabel: '她在餐廳裡（空間不符）。',
        isCorrect: false,
        wrongHint: '主詞選對囉！但再看看左側雷達裡的家具（爐火與湯鍋），確認一下是哪個英文房間！',
        misconceptionTag: 'eng4b_u1_room_vocab_confusion',
      },
    ],
    successFeedback: "定位成功！問 Mom 要用女生代名詞 She's，加上 in the kitchen，完整句就是 She's in the kitchen.",
  },
  {
    id: 'eng4b-u1-s2-02',
    signature: 's2-where-kevin-bathroom',
    badgeLabel: '人物定位',
    promptZh: '點小喇叭聽英文問句，看左側定位雷達的對象與空間，選出主詞與房間都正確的答句！',
    questionEn: "Where's Kevin?",
    characterNameEn: 'Kevin',
    characterRoleZh: 'Kevin（男生）',
    avatarKind: 'boy',
    roomId: 'bathroom',
    options: [
      {
        id: 'opt-a',
        label: "He's in the bathroom.",
        sublabel: '他在浴室裡。',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-b',
        label: "She's in the bathroom.",
        sublabel: '她在浴室裡（主詞性別不符）。',
        isCorrect: false,
        wrongHint: '房間看對了，但主詞不太對喔！先看看左側雷達裡的 Kevin 是男生還是女生？',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-c',
        label: "He's in the bedroom.",
        sublabel: '他在臥室裡（空間不符）。',
        isCorrect: false,
        wrongHint: '主詞對了，但小心 bedroom 和 bathroom 容易看反喔！看看左側雷達裡的浴缸與毛巾。',
        misconceptionTag: 'eng4b_u1_room_vocab_confusion',
      },
      {
        id: 'opt-d',
        label: "He's in bathroom.",
        sublabel: '漏了小字 the。',
        isCorrect: false,
        wrongHint: '主詞和房間都對了，但「在浴室裡」不能漏掉 in 後面的小字 the 喔！',
        misconceptionTag: 'eng4b_u1_missing_in_the',
      },
    ],
    successFeedback: "定位滿分！Kevin 是男生要用 He's，再加上 in the bathroom，就是 He's in the bathroom.",
  },
  {
    id: 'eng4b-u1-s2-03',
    signature: 's2-where-you-bedroom',
    badgeLabel: '第一人稱問答',
    promptZh: '點小喇叭聽英文問句，想像星狐在對你說話，選出最正確的英文回報！',
    questionEn: 'Where are you?',
    characterNameEn: 'You',
    characterRoleZh: '你自己（回答者）',
    avatarKind: 'you',
    roomId: 'bedroom',
    options: [
      {
        id: 'opt-a',
        label: "I'm in the bedroom.",
        sublabel: '我在臥室裡。',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-b',
        label: "You're in the bedroom.",
        sublabel: '你在臥室裡（人稱未切換）。',
        isCorrect: false,
        wrongHint: '對方問「Where are you?（你在哪裡？）」，回答自己在哪裡要換成第一人稱「我」開頭喔！',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-c',
        label: "I'm in the bathroom.",
        sublabel: '我在浴室裡（空間不符）。',
        isCorrect: false,
        wrongHint: "開頭 I'm 很棒！但再看看左側雷達裡有棉被、枕頭和書桌，小心別把兩個 b 開頭的房間看混囉！",
        misconceptionTag: 'eng4b_u1_room_vocab_confusion',
      },
      {
        id: 'opt-d',
        label: "I'm on the bedroom.",
        sublabel: '介系詞誤用 on。',
        isCorrect: false,
        wrongHint: '主詞和房間都對了，但表示「在房間裡面」要搭配哪個介系詞才對呢？',
        misconceptionTag: 'eng4b_u1_missing_in_the',
      },
    ],
    successFeedback: "回答超自然！聽到 Where are you? 要用 I'm 回答，完整句就是 I'm in the bedroom.",
  },
  {
    id: 'eng4b-u1-s2-04',
    signature: 's2-where-dad-living',
    badgeLabel: '人物定位',
    promptZh: '點小喇叭聽英文問句，看左側定位雷達的對象與空間，選出主詞與房間都正確的答句！',
    questionEn: "Where's Dad?",
    characterNameEn: 'Dad',
    characterRoleZh: '爸爸（男生）',
    avatarKind: 'dad',
    roomId: 'living_room',
    options: [
      {
        id: 'opt-a',
        label: "He's in the living room.",
        sublabel: '他在客廳裡。',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-b',
        label: "She's in the living room.",
        sublabel: '她在客廳裡（主詞性別不符）。',
        isCorrect: false,
        wrongHint: '空間找對囉！不過問句主角是 Dad（爸爸），男生要搭配哪一個開頭？',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-c',
        label: "He's in the dining room.",
        sublabel: '他在餐廳裡（空間不符）。',
        isCorrect: false,
        wrongHint: '主詞答對了，不過再看左側雷達裡的大沙發和書櫃，確認一下是客廳還是餐廳的英文喔！',
        misconceptionTag: 'eng4b_u1_room_vocab_confusion',
      },
      {
        id: 'opt-d',
        label: "He's living room.",
        sublabel: '漏了 in the。',
        isCorrect: false,
        wrongHint: '房間前面不能直接接主詞喔！「在……裡面」需要加上完整片語 in the。',
        misconceptionTag: 'eng4b_u1_missing_in_the',
      },
    ],
    successFeedback: "精準回報！爸爸是男生用 He's，沙發書櫃是 living room，所以是 He's in the living room.",
  },
  {
    id: 'eng4b-u1-s2-05',
    signature: 's2-where-amy-dining',
    badgeLabel: '人物定位',
    promptZh: '點小喇叭聽英文問句，看左側定位雷達的對象與空間，選出主詞與房間都正確的答句！',
    questionEn: "Where's Amy?",
    characterNameEn: 'Amy',
    characterRoleZh: 'Amy（女生）',
    avatarKind: 'girl',
    roomId: 'dining_room',
    options: [
      {
        id: 'opt-a',
        label: "She's in the dining room.",
        sublabel: '她在餐廳裡。',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-b',
        label: "He's in the dining room.",
        sublabel: '他在餐廳裡（主詞性別不符）。',
        isCorrect: false,
        wrongHint: '空間找對囉！再確認左側雷達的 Amy 是女生，應該換哪一個開頭？',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-c',
        label: "She's in dining room.",
        sublabel: '漏了小字 the。',
        isCorrect: false,
        wrongHint: '主詞和空間名稱都對了，但別忘了 in 和房間名稱中間要有小字 the 喔！',
        misconceptionTag: 'eng4b_u1_missing_in_the',
      },
      {
        id: 'opt-d',
        label: "She's in the living room.",
        sublabel: '她在客廳裡（空間不符）。',
        isCorrect: false,
        wrongHint: '主詞對了，但看左側雷達裡擺著圓餐桌、碗筷和吊燈，那間是用餐的地方喔！',
        misconceptionTag: 'eng4b_u1_room_vocab_confusion',
      },
    ],
    successFeedback: "超棒的！Amy 是女生用 She's，加上 in the dining room，整句就是 She's in the dining room.",
  },
  {
    id: 'eng4b-u1-s2-06',
    signature: 's2-where-you-yard',
    badgeLabel: '第一人稱問答',
    promptZh: '點小喇叭聽英文問句，想像你在屋外的草皮花盆旁，選出最正確的英文回報！',
    questionEn: 'Where are you?',
    characterNameEn: 'You',
    characterRoleZh: '你自己（回答者）',
    avatarKind: 'you',
    roomId: 'yard',
    options: [
      {
        id: 'opt-a',
        label: "I'm in the yard.",
        sublabel: '我在院子裡。',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-b',
        label: "He's in the yard.",
        sublabel: '他在院子裡（人稱不符）。',
        isCorrect: false,
        wrongHint: '別人問的是「Where are you?（你在哪裡？）」，回答自己在哪裡要用第一人稱開頭喔！',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-c',
        label: "I'm in yard.",
        sublabel: '漏了小字 the。',
        isCorrect: false,
        wrongHint: '主詞和空間名稱都抓對了，不過「在院子裡」記得要把 in the 兩字寫完整喔！',
        misconceptionTag: 'eng4b_u1_missing_in_the',
      },
      {
        id: 'opt-d',
        label: "I'm in the kitchen.",
        sublabel: '我在廚房裡（空間不符）。',
        isCorrect: false,
        wrongHint: "開頭 I'm 沒錯，但看左側雷達的草皮、花盆和澆花壺，是在屋外空間喔！",
        misconceptionTag: 'eng4b_u1_room_vocab_confusion',
      },
    ],
    successFeedback: "答對囉！草皮與花盆在屋外院子 yard，回答 Where are you? 就是 I'm in the yard.",
  },
  {
    id: 'eng4b-u1-s2-07',
    signature: 's2-where-leo-yard',
    badgeLabel: '人物定位',
    promptZh: '點小喇叭聽英文問句，看左側定位雷達的對象與空間，選出主詞與房間都正確的答句！',
    questionEn: "Where's Leo?",
    characterNameEn: 'Leo',
    characterRoleZh: 'Leo（男生）',
    avatarKind: 'boy',
    roomId: 'yard',
    options: [
      {
        id: 'opt-a',
        label: "He's in the yard.",
        sublabel: '他在院子裡。',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-b',
        label: "She's in the yard.",
        sublabel: '她在院子裡（主詞性別不符）。',
        isCorrect: false,
        wrongHint: '位置找對了！再看左側雷達裡的 Leo 是男生，主詞要換成男生代名詞喔。',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-c',
        label: "He's on the yard.",
        sublabel: '介系詞誤用 on。',
        isCorrect: false,
        wrongHint: '主詞和空間名稱都對了，但課本句型「在院子裡」要搭配 in the，再檢查看看介系詞！',
        misconceptionTag: 'eng4b_u1_missing_in_the',
      },
      {
        id: 'opt-d',
        label: "He's in the bedroom.",
        sublabel: '他在臥室裡（空間不符）。',
        isCorrect: false,
        wrongHint: '主詞對了，但再看左側雷達裡有陽光草皮和澆花壺，並不是二樓有床的房間喔！',
        misconceptionTag: 'eng4b_u1_room_vocab_confusion',
      },
    ],
    successFeedback: "完全正確！Leo 是男生、位置在院子，完整回報就是 He's in the yard.",
  },
  {
    id: 'eng4b-u1-s2-08',
    signature: 's2-where-grandma-bedroom',
    badgeLabel: '人物定位',
    promptZh: '點小喇叭聽英文問句，看左側定位雷達的對象與空間，選出主詞與房間都正確的答句！',
    questionEn: "Where's Grandma?",
    characterNameEn: 'Grandma',
    characterRoleZh: '奶奶（女生）',
    avatarKind: 'grandma',
    roomId: 'bedroom',
    options: [
      {
        id: 'opt-a',
        label: "She's in the bedroom.",
        sublabel: '她在臥室裡。',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-b',
        label: "He's in the bedroom.",
        sublabel: '他在臥室裡（主詞性別不符）。',
        isCorrect: false,
        wrongHint: '房間看對囉！不過 Grandma（奶奶）是女性，應該要用哪個代名詞？',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-c',
        label: "She's in the bathroom.",
        sublabel: '她在浴室裡（空間不符）。',
        isCorrect: false,
        wrongHint: '主詞對囉，但看看左側雷達裡是床鋪、棉被和小夜燈，小心別選成有浴缸的那一間喔！',
        misconceptionTag: 'eng4b_u1_room_vocab_confusion',
      },
      {
        id: 'opt-d',
        label: "She's in bedroom.",
        sublabel: '漏了小字 the。',
        isCorrect: false,
        wrongHint: '主詞和房間都看對了，但 in 和房間之間別漏掉小字 the 喔！',
        misconceptionTag: 'eng4b_u1_missing_in_the',
      },
    ],
    successFeedback: "定位滿分！奶奶是女性用 She's，床鋪小夜燈是 bedroom，合起來就是 She's in the bedroom.",
  },
  {
    id: 'eng4b-u1-s2-09',
    signature: 's2-where-grandpa-dining',
    badgeLabel: '人物定位',
    promptZh: '點小喇叭聽英文問句，看左側定位雷達的對象與空間，選出主詞與房間都正確的答句！',
    questionEn: "Where's Grandpa?",
    characterNameEn: 'Grandpa',
    characterRoleZh: '爺爺（男生）',
    avatarKind: 'grandpa',
    roomId: 'dining_room',
    options: [
      {
        id: 'opt-a',
        label: "He's in the dining room.",
        sublabel: '他在餐廳裡。',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-b',
        label: "She's in the dining room.",
        sublabel: '她在餐廳裡（主詞性別不符）。',
        isCorrect: false,
        wrongHint: '房間看對囉！但 Grandpa（爺爺）是男性，開頭代名詞要檢查一下喔！',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-c',
        label: "He's in the kitchen.",
        sublabel: '他在廚房裡（空間不符）。',
        isCorrect: false,
        wrongHint: '主詞對了，但雷達畫面裡是圓餐桌、餐椅和碗筷，不是瓦斯爐與湯鍋喔！',
        misconceptionTag: 'eng4b_u1_room_item_association',
      },
      {
        id: 'opt-d',
        label: "He in the dining room.",
        sublabel: "少了縮寫 's。",
        isCorrect: false,
        wrongHint: "房間和介系詞都對，但主詞 He 後面漏了 be 動詞縮寫 's 喔！",
        misconceptionTag: 'eng4b_u1_sentence_word_order',
      },
    ],
    successFeedback: "真細心！爺爺是男性用 He's，圓餐桌是 dining room，完整答句就是 He's in the dining room.",
  },
  {
    id: 'eng4b-u1-s2-10',
    signature: 's2-where-you-kitchen',
    badgeLabel: '第一人稱問答',
    promptZh: '點小喇叭聽英文問句，想像你正在幫家人端水壺，選出最正確的英文回報！',
    questionEn: 'Where are you?',
    characterNameEn: 'You',
    characterRoleZh: '你自己（回答者）',
    avatarKind: 'you',
    roomId: 'kitchen',
    options: [
      {
        id: 'opt-a',
        label: "I'm in the kitchen.",
        sublabel: '我在廚房裡。',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-b',
        label: "She's in the kitchen.",
        sublabel: '她在廚房裡（人稱不符）。',
        isCorrect: false,
        wrongHint: '問句問的是 Where are you?（你在哪裡？），回答自己的位置要換成第一人稱喔！',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-c',
        label: "I'm in kitchen.",
        sublabel: '漏了小字 the。',
        isCorrect: false,
        wrongHint: '主詞和空間名稱都對了，但 in 和 kitchen 中間少了一個重要小字喔！',
        misconceptionTag: 'eng4b_u1_missing_in_the',
      },
      {
        id: 'opt-d',
        label: "I'm in the dining room.",
        sublabel: '我在餐廳裡（空間不符）。',
        isCorrect: false,
        wrongHint: "開頭 I'm 很棒！但看左側雷達的爐台、湯鍋和電鍋，是煮飯料理的空間喔！",
        misconceptionTag: 'eng4b_u1_room_item_association',
      },
    ],
    successFeedback: "答對了！問 you 答 I'm，爐台與鍋子在 kitchen，所以是 I'm in the kitchen.",
  },
  {
    id: 'eng4b-u1-s2-11',
    signature: 's2-where-cat-living',
    badgeLabel: '寵物定位',
    promptZh: '點小喇叭聽英文問句，看看小貓咪躲在哪個空間裡，選出正確的英文回答！',
    questionEn: 'Where is the cat?',
    characterNameEn: 'The cat',
    characterRoleZh: '小貓（動物）',
    avatarKind: 'cat',
    roomId: 'living_room',
    options: [
      {
        id: 'opt-a',
        label: "It's in the living room.",
        sublabel: '牠在客廳裡。',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-b',
        label: "I'm in the living room.",
        sublabel: '我在客廳裡（主詞不符）。',
        isCorrect: false,
        wrongHint: '問句找的是 the cat（小貓），回答單一動物或物品時不能用 I\'m 喔！',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-c',
        label: "It's in living room.",
        sublabel: '漏了小字 the。',
        isCorrect: false,
        wrongHint: "主詞 It's 和房間都看對了，不過「在客廳裡」別漏掉 in 後面的 the 喔！",
        misconceptionTag: 'eng4b_u1_missing_in_the',
      },
      {
        id: 'opt-d',
        label: "It's in the yard.",
        sublabel: '牠在院子裡（空間不符）。',
        isCorrect: false,
        wrongHint: "開頭 It's 選得很好，但再看看左側雷達裡是大沙發、茶几和書櫃，並不是屋外草皮喔！",
        misconceptionTag: 'eng4b_u1_room_vocab_confusion',
      },
    ],
    successFeedback: "找到了！回答小貓 the cat 要用 It's，沙發與茶几在客廳，完整句是 It's in the living room.",
  },
  {
    id: 'eng4b-u1-s2-12',
    signature: 's2-where-book-bathroom',
    badgeLabel: '失物定位',
    promptZh: '點小喇叭聽英文問句，看看故事書落在哪裡，選出主詞與空間都正確的回報句！',
    questionEn: 'Where is the book?',
    characterNameEn: 'The book',
    characterRoleZh: '故事書（物品）',
    avatarKind: 'book',
    roomId: 'bathroom',
    options: [
      {
        id: 'opt-a',
        label: "Over there. It's in the bathroom.",
        sublabel: '在那邊。它在浴室裡。',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-b',
        label: "Over there. She's in the bathroom.",
        sublabel: '它在浴室裡（主詞誤用 She）。',
        isCorrect: false,
        wrongHint: '房間看對了，不過 the book（一本書）是物品不是女生喔！物品要換哪一個代名詞？',
        misconceptionTag: 'eng4b_u1_pronoun_agreement',
      },
      {
        id: 'opt-c',
        label: "Over there. It's in bathroom.",
        sublabel: '漏了小字 the。',
        isCorrect: false,
        wrongHint: "Over there. 和 It's 都超棒，但房間前面還少了一個重要小字 the 喔！",
        misconceptionTag: 'eng4b_u1_missing_in_the',
      },
      {
        id: 'opt-d',
        label: "Over there. It's in the bedroom.",
        sublabel: '它在臥室裡（空間不符）。',
        isCorrect: false,
        wrongHint: "主詞 It's 對了，但再看左側雷達的白色浴缸與毛巾，小心別把 bedroom 和 bathroom 看反！",
        misconceptionTag: 'eng4b_u1_room_vocab_confusion',
      },
    ],
    successFeedback: "破案得分！用生活用語 Over there.（在那邊）加上 It's in the bathroom.，回報超道地！",
  },
];

export function generateEnglish4bU1Stage2Round(
  options: English4bU1RoundOptions = {}
): English4bU1Stage2Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_english_u1_stage2',
    pool: STAGE2_POOL,
    getId: (q) => q.id,
    count: 4,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => ({
    ...q,
    options: shuffleArray(q.options, rng),
  }));
}

/* ============================================================================
 * 5. 關卡 3【th 聲紋辨識台】（12 題池抽 4 題：6 題清濁分類 ＋ 6 題聽音找同組夥伴字）
 *    12 個核心 th 單字全覆蓋：
 *    - 無聲 /θ/: bath, math, thin, three, thank, teeth
 *    - 有聲 /ð/: this, that, they, mother, father, brother
 * ========================================================================== */

export type ThVoicing = 'voiceless' | 'voiced';
export type Stage3TaskKind = 'classify' | 'partner';

export interface English4bU1Stage3Question {
  id: string;
  signature: string;
  kind: Stage3TaskKind;
  badgeLabel: string;
  /** 題幹絕不洩漏 targetWord 拼字或中文翻譯 */
  promptZh: string;
  /** 純英文目標發音單字（作答前嚴格隱藏） */
  targetWord: string;
  targetZh: string;
  voicing: ThVoicing;
  options: English4bU1ChoiceOption[];
  successFeedback: string;
}

const STAGE3_POOL: readonly English4bU1Stage3Question[] = [
  // ---- A. 6 題清濁聲紋分類（classify）：目標字皆不等於代表字 bath / this，零碰撞零破梗 ----
  {
    id: 'eng4b-u1-s3-cls-math',
    signature: 's3-cls-math',
    kind: 'classify',
    badgeLabel: '清濁聲紋分類',
    promptZh: '點左側小喇叭聽目標字（可切慢速），辨識它是無聲吐氣 th 還是有聲震動 th！',
    targetWord: 'math',
    targetZh: '數學',
    voicing: 'voiceless',
    options: [
      {
        id: 'opt-voiceless',
        label: '無聲吐氣 th（如 bath）',
        sublabel: '舌尖輕碰門牙、只輕輕吐氣，喉嚨不震動',
        audioExampleEn: 'bath',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-voiced',
        label: '有聲震動 th（如 this）',
        sublabel: '舌尖輕碰門牙，喉嚨會嗡嗡震動',
        audioExampleEn: 'this',
        isCorrect: false,
        wrongHint: '再切換慢速聽一次目標字尾音喔！點右邊例字比對看看，它跟 bath 一樣只有輕輕吐氣、喉嚨不震動喔！',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
    ],
    successFeedback: '聲紋解碼成功！目標字是 math（數學），字尾 th 只吐氣不震動，屬於無聲吐氣 th！',
  },
  {
    id: 'eng4b-u1-s3-cls-thin',
    signature: 's3-cls-thin',
    kind: 'classify',
    badgeLabel: '清濁聲紋分類',
    promptZh: '點左側小喇叭聽目標字（可切慢速），辨識它是無聲吐氣 th 還是有聲震動 th！',
    targetWord: 'thin',
    targetZh: '瘦的、薄的',
    voicing: 'voiceless',
    options: [
      {
        id: 'opt-voiceless',
        label: '無聲吐氣 th（如 bath）',
        sublabel: '舌尖輕碰門牙、只輕輕吐氣，喉嚨不震動',
        audioExampleEn: 'bath',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-voiced',
        label: '有聲震動 th（如 this）',
        sublabel: '舌尖輕碰門牙，喉嚨會嗡嗡震動',
        audioExampleEn: 'this',
        isCorrect: false,
        wrongHint: '把手輕放喉嚨試著跟唸目標字的開頭音！聽聽看是像氣流輕輕吹出來，還是像喉嚨嗡嗡響？',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
    ],
    successFeedback: '太準了！目標字是 thin（瘦的、薄的），字首 th 輕輕吐氣不震動，屬於無聲吐氣 th！',
  },
  {
    id: 'eng4b-u1-s3-cls-three',
    signature: 's3-cls-three',
    kind: 'classify',
    badgeLabel: '清濁聲紋分類',
    promptZh: '點左側小喇叭聽目標字（可切慢速），辨識它是無聲吐氣 th 還是有聲震動 th！',
    targetWord: 'three',
    targetZh: '數字三',
    voicing: 'voiceless',
    options: [
      {
        id: 'opt-voiceless',
        label: '無聲吐氣 th（如 bath）',
        sublabel: '舌尖輕碰門牙、只輕輕吐氣，喉嚨不震動',
        audioExampleEn: 'bath',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-voiced',
        label: '有聲震動 th（如 this）',
        sublabel: '舌尖輕碰門牙，喉嚨會嗡嗡震動',
        audioExampleEn: 'this',
        isCorrect: false,
        wrongHint: '再點一次慢速小喇叭聽開頭的氣流聲喔！也可以點例字 bath 和 this 的小喇叭來回比較！',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
    ],
    successFeedback: '聽力超強！目標字是 three（三），開頭 th 只吐氣不震動，屬於無聲吐氣 th！',
  },
  {
    id: 'eng4b-u1-s3-cls-that',
    signature: 's3-cls-that',
    kind: 'classify',
    badgeLabel: '清濁聲紋分類',
    promptZh: '點左側小喇叭聽目標字（可切慢速），辨識它是無聲吐氣 th 還是有聲震動 th！',
    targetWord: 'that',
    targetZh: '那個',
    voicing: 'voiced',
    options: [
      {
        id: 'opt-voiceless',
        label: '無聲吐氣 th（如 bath）',
        sublabel: '舌尖輕碰門牙、只輕輕吐氣，喉嚨不震動',
        audioExampleEn: 'bath',
        isCorrect: false,
        wrongHint: '再聽一次目標字的開頭音喔！跟唸時摸摸喉嚨，有沒有感覺到明顯的嗡嗡震動？',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-voiced',
        label: '有聲震動 th（如 this）',
        sublabel: '舌尖輕碰門牙，喉嚨會嗡嗡震動',
        audioExampleEn: 'this',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
    ],
    successFeedback: '解碼成功！目標字是 that（那個），開頭 th 和 this 一樣喉嚨會震動，屬於有聲震動 th！',
  },
  {
    id: 'eng4b-u1-s3-cls-they',
    signature: 's3-cls-they',
    kind: 'classify',
    badgeLabel: '清濁聲紋分類',
    promptZh: '點左側小喇叭聽目標字（可切慢速），辨識它是無聲吐氣 th 還是有聲震動 th！',
    targetWord: 'they',
    targetZh: '他們',
    voicing: 'voiced',
    options: [
      {
        id: 'opt-voiceless',
        label: '無聲吐氣 th（如 bath）',
        sublabel: '舌尖輕碰門牙、只輕輕吐氣，喉嚨不震動',
        audioExampleEn: 'bath',
        isCorrect: false,
        wrongHint: '聽起來不是單純的氣流聲喔！再點一下目標字和例字 this 比較看看開頭震動感！',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-voiced',
        label: '有聲震動 th（如 this）',
        sublabel: '舌尖輕碰門牙，喉嚨會嗡嗡震動',
        audioExampleEn: 'this',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
    ],
    successFeedback: '答對囉！目標字是 they（他們），開頭 th 帶著聲帶震動，屬於有聲震動 th！',
  },
  {
    id: 'eng4b-u1-s3-cls-mother',
    signature: 's3-cls-mother',
    kind: 'classify',
    badgeLabel: '清濁聲紋分類',
    promptZh: '點左側小喇叭聽目標字（可切慢速），辨識它是無聲吐氣 th 還是有聲震動 th！',
    targetWord: 'mother',
    targetZh: '媽媽',
    voicing: 'voiced',
    options: [
      {
        id: 'opt-voiceless',
        label: '無聲吐氣 th（如 bath）',
        sublabel: '舌尖輕碰門牙、只輕輕吐氣，喉嚨不震動',
        audioExampleEn: 'bath',
        isCorrect: false,
        wrongHint: '仔細聽單字中間的 th 喔！切到慢速模式聽聽看，喉嚨是不是跟著嗡嗡震動呢？',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-voiced',
        label: '有聲震動 th（如 this）',
        sublabel: '舌尖輕碰門牙，喉嚨會嗡嗡震動',
        audioExampleEn: 'this',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
    ],
    successFeedback: '聲紋鎖定！目標字是 mother（媽媽），字中的 th 喉嚨會震動，屬於有聲震動 th！',
  },

  // ---- B. 6 題聽音找同組夥伴字（partner）：4 選 1，絕不包含 targetWord 本身 ----
  {
    id: 'eng4b-u1-s3-ptn-bath',
    signature: 's3-ptn-bath',
    kind: 'partner',
    badgeLabel: '尋找同組夥伴',
    promptZh: '點左側小喇叭聽目標字，再從右側 4 張字卡中找出 th 發音同組的夥伴字！',
    targetWord: 'bath',
    targetZh: '洗澡',
    voicing: 'voiceless',
    options: [
      {
        id: 'opt-a',
        label: 'three',
        sublabel: '無聲吐氣 th（數字三）',
        audioExampleEn: 'three',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-b',
        label: 'this',
        sublabel: '有聲震動 th（這個）',
        audioExampleEn: 'this',
        isCorrect: false,
        wrongHint: '點點看 this 的小喇叭喔！this 的 th 喉嚨會震動，跟剛剛聽到的輕輕吐氣音不同組喔！',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-c',
        label: 'mother',
        sublabel: '有聲震動 th（媽媽）',
        audioExampleEn: 'mother',
        isCorrect: false,
        wrongHint: 'mother 中間的 th 會讓喉嚨震動，跟目標字的輕吐氣 th 不同組喔！再聽聽其他字卡。',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-d',
        label: 'they',
        sublabel: '有聲震動 th（他們）',
        audioExampleEn: 'they',
        isCorrect: false,
        wrongHint: 'they 開頭的 th 帶有喉嚨震動聲，和目標字的無聲氣流音不一樣喔！再比對一次。',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
    ],
    successFeedback: '配對成功！目標字 bath（洗澡）和 three（三）都是「無聲吐氣 th」好夥伴！',
  },
  {
    id: 'eng4b-u1-s3-ptn-thank',
    signature: 's3-ptn-thank',
    kind: 'partner',
    badgeLabel: '尋找同組夥伴',
    promptZh: '點左側小喇叭聽目標字，再從右側 4 張字卡中找出 th 發音同組的夥伴字！',
    targetWord: 'thank',
    targetZh: '感謝',
    voicing: 'voiceless',
    options: [
      {
        id: 'opt-a',
        label: 'math',
        sublabel: '無聲吐氣 th（數學）',
        audioExampleEn: 'math',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-b',
        label: 'that',
        sublabel: '有聲震動 th（那個）',
        audioExampleEn: 'that',
        isCorrect: false,
        wrongHint: 'that 的開頭 th 喉嚨會震動喔！聽聽看目標字是輕輕吐氣，找找哪一張字卡也不震動？',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-c',
        label: 'father',
        sublabel: '有聲震動 th（爸爸）',
        audioExampleEn: 'father',
        isCorrect: false,
        wrongHint: 'father 中間的 th 喉嚨會震動，與目標字不同組！點小喇叭多聽幾張字卡比對看看。',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-d',
        label: 'brother',
        sublabel: '有聲震動 th（兄弟）',
        audioExampleEn: 'brother',
        isCorrect: false,
        wrongHint: 'brother 的 th 帶有聲帶震動，不是純吐氣音喔！再聽一次目標字找夥伴。',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
    ],
    successFeedback: '太厲害了！目標字 thank（感謝）和 math（數學）都是「無聲吐氣 th」同組夥伴！',
  },
  {
    id: 'eng4b-u1-s3-ptn-teeth',
    signature: 's3-ptn-teeth',
    kind: 'partner',
    badgeLabel: '尋找同組夥伴',
    promptZh: '點左側小喇叭聽目標字，再從右側 4 張字卡中找出 th 發音同組的夥伴字！',
    targetWord: 'teeth',
    targetZh: '牙齒',
    voicing: 'voiceless',
    options: [
      {
        id: 'opt-a',
        label: 'thin',
        sublabel: '無聲吐氣 th（瘦的、薄的）',
        audioExampleEn: 'thin',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-b',
        label: 'this',
        sublabel: '有聲震動 th（這個）',
        audioExampleEn: 'this',
        isCorrect: false,
        wrongHint: 'this 開頭喉嚨會震動，但目標字尾音只有輕輕吐氣喔！試著找同樣輕吐氣的夥伴字。',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-c',
        label: 'they',
        sublabel: '有聲震動 th（他們）',
        audioExampleEn: 'they',
        isCorrect: false,
        wrongHint: 'they 屬於有聲震動 th，跟目標字尾音的無聲吐氣不同組喔！',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-d',
        label: 'mother',
        sublabel: '有聲震動 th（媽媽）',
        audioExampleEn: 'mother',
        isCorrect: false,
        wrongHint: 'mother 裡的 th 喉嚨會震動喔！再聽聽哪張字卡只靠舌尖輕吐氣？',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
    ],
    successFeedback: '聽辨滿分！目標字 teeth（牙齒）和 thin（薄的）都屬於「無聲吐氣 th」！',
  },
  {
    id: 'eng4b-u1-s3-ptn-this',
    signature: 's3-ptn-this',
    kind: 'partner',
    badgeLabel: '尋找同組夥伴',
    promptZh: '點左側小喇叭聽目標字，再從右側 4 張字卡中找出 th 發音同組的夥伴字！',
    targetWord: 'this',
    targetZh: '這個',
    voicing: 'voiced',
    options: [
      {
        id: 'opt-a',
        label: 'mother',
        sublabel: '有聲震動 th（媽媽）',
        audioExampleEn: 'mother',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-b',
        label: 'bath',
        sublabel: '無聲吐氣 th（洗澡）',
        audioExampleEn: 'bath',
        isCorrect: false,
        wrongHint: 'bath 只有輕輕吐氣、喉嚨不震動喔！再聽聽目標字開頭，找一個喉嚨也會嗡嗡震動的字！',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-c',
        label: 'math',
        sublabel: '無聲吐氣 th（數學）',
        audioExampleEn: 'math',
        isCorrect: false,
        wrongHint: 'math 的字尾 th 是無聲吐氣，和目標字帶有震動的 th 不同組喔！',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-d',
        label: 'three',
        sublabel: '無聲吐氣 th（數字三）',
        audioExampleEn: 'three',
        isCorrect: false,
        wrongHint: 'three 的開頭 th 不震動喉嚨喔！點其他字卡的小喇叭找找看哪一個會震動？',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
    ],
    successFeedback: '配對得分！目標字 this（這個）和 mother（媽媽）都是「有聲震動 th」好夥伴！',
  },
  {
    id: 'eng4b-u1-s3-ptn-father',
    signature: 's3-ptn-father',
    kind: 'partner',
    badgeLabel: '尋找同組夥伴',
    promptZh: '點左側小喇叭聽目標字，再從右側 4 張字卡中找出 th 發音同組的夥伴字！',
    targetWord: 'father',
    targetZh: '爸爸',
    voicing: 'voiced',
    options: [
      {
        id: 'opt-a',
        label: 'they',
        sublabel: '有聲震動 th（他們）',
        audioExampleEn: 'they',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-b',
        label: 'thank',
        sublabel: '無聲吐氣 th（感謝）',
        audioExampleEn: 'thank',
        isCorrect: false,
        wrongHint: 'thank 的 th 只輕輕吐氣不震動喔！目標字裡面的 th 會讓喉嚨嗡嗡響，再找找同組夥伴！',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-c',
        label: 'thin',
        sublabel: '無聲吐氣 th（瘦的、薄的）',
        audioExampleEn: 'thin',
        isCorrect: false,
        wrongHint: 'thin 開頭只有氣流音，和目標字的震動 th 不同組喔！',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-d',
        label: 'teeth',
        sublabel: '無聲吐氣 th（牙齒）',
        audioExampleEn: 'teeth',
        isCorrect: false,
        wrongHint: 'teeth 的字尾 th 是無聲吐氣，不是喉嚨震動的夥伴喔！再點聽其他字卡。',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
    ],
    successFeedback: '聲紋完全吻合！目標字 father（爸爸）和 they（他們）都屬於「有聲震動 th」！',
  },
  {
    id: 'eng4b-u1-s3-ptn-brother',
    signature: 's3-ptn-brother',
    kind: 'partner',
    badgeLabel: '尋找同組夥伴',
    promptZh: '點左側小喇叭聽目標字，再從右側 4 張字卡中找出 th 發音同組的夥伴字！',
    targetWord: 'brother',
    targetZh: '兄弟',
    voicing: 'voiced',
    options: [
      {
        id: 'opt-a',
        label: 'that',
        sublabel: '有聲震動 th（那個）',
        audioExampleEn: 'that',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-b',
        label: 'bath',
        sublabel: '無聲吐氣 th（洗澡）',
        audioExampleEn: 'bath',
        isCorrect: false,
        wrongHint: 'bath 結尾只有輕輕吐氣，但目標字中間的 th 喉嚨會震動喔！再比較看看！',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-c',
        label: 'three',
        sublabel: '無聲吐氣 th（數字三）',
        audioExampleEn: 'three',
        isCorrect: false,
        wrongHint: 'three 開頭是無聲氣流音，和目標字的震動 th 不同組喔！',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
      {
        id: 'opt-d',
        label: 'math',
        sublabel: '無聲吐氣 th（數學）',
        audioExampleEn: 'math',
        isCorrect: false,
        wrongHint: 'math 的字尾 th 不震動喉嚨，請再找出同為有聲震動的字卡！',
        misconceptionTag: 'eng4b_u1_th_voicing_confusion',
      },
    ],
    successFeedback: '神探耳朵！目標字 brother（兄弟）和 that（那個）都是「有聲震動 th」同組夥伴！',
  },
];

export function generateEnglish4bU1Stage3Round(
  options: English4bU1RoundOptions = {}
): English4bU1Stage3Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_english_u1_stage3',
    pool: STAGE3_POOL,
    getId: (q) => q.id,
    count: 4,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => ({
    ...q,
    options: q.kind === 'partner' ? shuffleArray(q.options, rng) : [...q.options],
  }));
}

/* ============================================================================
 * 6. 關卡 4【線索紙條組句】（10 題池抽 4 題：零打字、點選式 4 槽字塊組句）
 * ========================================================================== */

export interface Stage4WordTile {
  id: string;
  text: string;
}

export interface English4bU1Stage4Question {
  id: string;
  signature: string;
  badgeLabel: string;
  promptZh: string;
  /** 左側提示卡語境問句或任務標題（純英文，不含答案句破梗） */
  promptAudioEn: string;
  promptBubbleZh: string;
  characterNameEn: string;
  characterRoleZh: string;
  avatarKind: CharacterAvatarKind;
  roomId: CoreRoomId;
  expectedTokens: readonly [string, string, string, string];
  expectedSentence: string;
  expectedZh: string;
  tileBank: readonly Stage4WordTile[];
  /** 故意加入的誘答代名詞與誘答介系詞，供精準診斷使用 */
  distractorPronoun?: string;
  distractorPrep?: string;
  successFeedback: string;
}

interface Stage4Template {
  id: string;
  signature: string;
  badgeLabel: string;
  promptZh: string;
  promptAudioEn: string;
  promptBubbleZh: string;
  characterNameEn: string;
  characterRoleZh: string;
  avatarKind: CharacterAvatarKind;
  roomId: CoreRoomId;
  expectedTokens: readonly [string, string, string, string];
  distractors: readonly [string, string];
  distractorPronoun?: string;
  distractorPrep?: string;
  expectedSentence: string;
  expectedZh: string;
  successFeedback: string;
}

const STAGE4_TEMPLATES: readonly Stage4Template[] = [
  {
    id: 'eng4b-u1-s4-01',
    signature: 's4-she-dining-room',
    badgeLabel: '女生回報句',
    promptZh: '依左側線索點選 4 張字條，照正確順序組出「媽媽在餐廳裡」的英文回報句！',
    promptAudioEn: "Where's Mom?",
    promptBubbleZh: '星狐問：媽媽在哪裡？（看右側圓餐桌線索）',
    characterNameEn: 'Mom',
    characterRoleZh: '媽媽（女生）',
    avatarKind: 'mom',
    roomId: 'dining_room',
    expectedTokens: ["She's", 'in', 'the', 'dining room.'],
    distractors: ["He's", 'on'],
    distractorPronoun: "He's",
    distractorPrep: 'on',
    expectedSentence: "She's in the dining room.",
    expectedZh: '她在餐廳裡。',
    successFeedback: "組句滿分！She's in the dining room. 主詞、in the 與房間名稱全數精準到位！",
  },
  {
    id: 'eng4b-u1-s4-02',
    signature: 's4-he-bathroom',
    badgeLabel: '男生回報句',
    promptZh: '依左側線索點選 4 張字條，照正確順序組出「Kevin 在浴室裡」的英文回報句！',
    promptAudioEn: "Where's Kevin?",
    promptBubbleZh: '星狐問：Kevin 在哪裡？（看右側浴缸毛巾線索）',
    characterNameEn: 'Kevin',
    characterRoleZh: 'Kevin（男生）',
    avatarKind: 'boy',
    roomId: 'bathroom',
    expectedTokens: ["He's", 'in', 'the', 'bathroom.'],
    distractors: ["She's", 'at'],
    distractorPronoun: "She's",
    distractorPrep: 'at',
    expectedSentence: "He's in the bathroom.",
    expectedZh: '他在浴室裡。',
    successFeedback: "太棒了！He's in the bathroom. 語序與 in the 一個都沒漏！",
  },
  {
    id: 'eng4b-u1-s4-03',
    signature: 's4-im-bedroom',
    badgeLabel: '自我回報句',
    promptZh: '聽到 Where are you? 時，依左側線索點選 4 張字條組出「我在臥室裡」！',
    promptAudioEn: 'Where are you?',
    promptBubbleZh: '星狐問：你在哪裡？（看右側棉被書桌線索）',
    characterNameEn: 'You',
    characterRoleZh: '你自己（第一人稱）',
    avatarKind: 'you',
    roomId: 'bedroom',
    expectedTokens: ["I'm", 'in', 'the', 'bedroom.'],
    distractors: ["You're", 'on'],
    distractorPronoun: "You're",
    distractorPrep: 'on',
    expectedSentence: "I'm in the bedroom.",
    expectedZh: '我在臥室裡。',
    successFeedback: "回答超自然！聽到 Where are you? 就用 I'm in the bedroom. 回報！",
  },
  {
    id: 'eng4b-u1-s4-04',
    signature: 's4-she-kitchen',
    badgeLabel: '女生回報句',
    promptZh: '依左側線索點選 4 張字條，照正確順序組出「奶奶在廚房裡」的英文回報句！',
    promptAudioEn: "Where's Grandma?",
    promptBubbleZh: '星狐問：奶奶在哪裡？（看右側爐火湯鍋線索）',
    characterNameEn: 'Grandma',
    characterRoleZh: '奶奶（女生）',
    avatarKind: 'grandma',
    roomId: 'kitchen',
    expectedTokens: ["She's", 'in', 'the', 'kitchen.'],
    distractors: ["He's", 'a'],
    distractorPronoun: "He's",
    distractorPrep: 'a',
    expectedSentence: "She's in the kitchen.",
    expectedZh: '她在廚房裡。',
    successFeedback: "神探級組句！She's in the kitchen. 記得用 in the 搭配空間名稱喔！",
  },
  {
    id: 'eng4b-u1-s4-05',
    signature: 's4-he-living-room',
    badgeLabel: '男生回報句',
    promptZh: '依左側線索點選 4 張字條，照正確順序組出「爸爸在客廳裡」的英文回報句！',
    promptAudioEn: "Where's Dad?",
    promptBubbleZh: '星狐問：爸爸在哪裡？（看右側沙發茶几線索）',
    characterNameEn: 'Dad',
    characterRoleZh: '爸爸（男生）',
    avatarKind: 'dad',
    roomId: 'living_room',
    expectedTokens: ["He's", 'in', 'the', 'living room.'],
    distractors: ["She's", 'on'],
    distractorPronoun: "She's",
    distractorPrep: 'on',
    expectedSentence: "He's in the living room.",
    expectedZh: '他在客廳裡。',
    successFeedback: "完美過關！He's in the living room. 語序流暢又正確！",
  },
  {
    id: 'eng4b-u1-s4-06',
    signature: 's4-it-yard',
    badgeLabel: '寵物回報句',
    promptZh: '依左側線索點選 4 張字條，照正確順序組出「小貓在院子裡」的英文回報句！',
    promptAudioEn: 'Where is the cat?',
    promptBubbleZh: '星狐問：小貓在哪裡？（看右側草皮花盆線索）',
    characterNameEn: 'The cat',
    characterRoleZh: '小貓（單一動物）',
    avatarKind: 'cat',
    roomId: 'yard',
    expectedTokens: ["It's", 'in', 'the', 'yard.'],
    distractors: ["I'm", 'on'],
    distractorPronoun: "I'm",
    distractorPrep: 'on',
    expectedSentence: "It's in the yard.",
    expectedZh: '牠在院子裡。',
    successFeedback: "太棒了！動物與物品用 It's，加上 in the yard 就是 It's in the yard.",
  },
  {
    id: 'eng4b-u1-s4-07',
    signature: 's4-im-living-room',
    badgeLabel: '自我回報句',
    promptZh: '聽到 Where are you? 時，依左側線索點選 4 張字條組出「我在客廳裡」！',
    promptAudioEn: 'Where are you?',
    promptBubbleZh: '星狐問：你在哪裡？（看右側沙發書櫃線索）',
    characterNameEn: 'You',
    characterRoleZh: '你自己（第一人稱）',
    avatarKind: 'you',
    roomId: 'living_room',
    expectedTokens: ["I'm", 'in', 'the', 'living room.'],
    distractors: ["He's", 'at'],
    distractorPronoun: "He's",
    distractorPrep: 'at',
    expectedSentence: "I'm in the living room.",
    expectedZh: '我在客廳裡。',
    successFeedback: "組句正確！I'm in the living room. 念起來超順口！",
  },
  {
    id: 'eng4b-u1-s4-08',
    signature: 's4-he-kitchen',
    badgeLabel: '男生回報句',
    promptZh: '依左側線索點選 4 張字條，照正確順序組出「爺爺在廚房裡」的英文回報句！',
    promptAudioEn: "Where's Grandpa?",
    promptBubbleZh: '星狐問：爺爺在哪裡？（看右側爐火電鍋線索）',
    characterNameEn: 'Grandpa',
    characterRoleZh: '爺爺（男生）',
    avatarKind: 'grandpa',
    roomId: 'kitchen',
    expectedTokens: ["He's", 'in', 'the', 'kitchen.'],
    distractors: ["She's", 'a'],
    distractorPronoun: "She's",
    distractorPrep: 'a',
    expectedSentence: "He's in the kitchen.",
    expectedZh: '他在廚房裡。',
    successFeedback: "組句高手！He's in the kitchen. 主詞與 in the 完全正確！",
  },
  {
    id: 'eng4b-u1-s4-09',
    signature: 's4-she-yard',
    badgeLabel: '女生回報句',
    promptZh: '依左側線索點選 4 張字條，照正確順序組出「Amy 在院子裡」的英文回報句！',
    promptAudioEn: "Where's Amy?",
    promptBubbleZh: '星狐問：Amy 在哪裡？（看右側草皮澆花壺線索）',
    characterNameEn: 'Amy',
    characterRoleZh: 'Amy（女生）',
    avatarKind: 'girl',
    roomId: 'yard',
    expectedTokens: ["She's", 'in', 'the', 'yard.'],
    distractors: ["He's", 'on'],
    distractorPronoun: "He's",
    distractorPrep: 'on',
    expectedSentence: "She's in the yard.",
    expectedZh: '她在院子裡。',
    successFeedback: "漂亮完成！She's in the yard. 可以點綠色小喇叭跟唸整句喔！",
  },
  {
    id: 'eng4b-u1-s4-10',
    signature: 's4-where-is-the-cat',
    badgeLabel: '偵探提問句',
    promptZh: '輪到你當星狐發問！點選 4 張字條組出英文問句「小貓在哪裡？」',
    promptAudioEn: 'Over there!',
    promptBubbleZh: '偵探任務：開口問「小貓在哪裡？」',
    characterNameEn: 'The cat',
    characterRoleZh: '尋找小貓（提問句）',
    avatarKind: 'cat',
    roomId: 'living_room',
    expectedTokens: ['Where', 'is', 'the', 'cat?'],
    distractors: ['are', 'in'],
    distractorPrep: 'in',
    expectedSentence: 'Where is the cat?',
    expectedZh: '小貓在哪裡？',
    successFeedback: '發問高手！Where is the cat? 用單數 is 加上 the cat，問句超標準！',
  },
];

export function generateEnglish4bU1Stage4Round(
  options: English4bU1RoundOptions = {}
): English4bU1Stage4Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_english_u1_stage4',
    pool: STAGE4_TEMPLATES,
    getId: (t) => t.id,
    count: 4,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });

  return drawn.map((tpl) => {
    const rawTiles: Stage4WordTile[] = [
      ...tpl.expectedTokens.map((text, idx) => ({ id: `${tpl.id}-req-${idx}`, text })),
      ...tpl.distractors.map((text, idx) => ({ id: `${tpl.id}-dis-${idx}`, text })),
    ];
    return {
      id: tpl.id,
      signature: tpl.signature,
      badgeLabel: tpl.badgeLabel,
      promptZh: tpl.promptZh,
      promptAudioEn: tpl.promptAudioEn,
      promptBubbleZh: tpl.promptBubbleZh,
      characterNameEn: tpl.characterNameEn,
      characterRoleZh: tpl.characterRoleZh,
      avatarKind: tpl.avatarKind,
      roomId: tpl.roomId,
      expectedTokens: tpl.expectedTokens,
      expectedSentence: tpl.expectedSentence,
      expectedZh: tpl.expectedZh,
      tileBank: shuffleArray(rawTiles, rng),
      distractorPronoun: tpl.distractorPronoun,
      distractorPrep: tpl.distractorPrep,
      successFeedback: tpl.successFeedback,
    };
  });
}

export interface Stage4EvalResult extends English4bU1EvalResult {
  reasonKey: 'solved' | 'incomplete' | 'wrong_pronoun' | 'wrong_in_the' | 'wrong_order';
}

/** 關卡 4 點選式組句驗證（依錯因精準回傳溫暖琥珀提示與註冊迷思標籤，絕不破梗） */
export function evaluateEnglish4bU1Stage4Sentence(
  question: English4bU1Stage4Question,
  placedTileIds: readonly (string | null)[]
): Stage4EvalResult {
  const filledIds = placedTileIds.filter((id): id is string => Boolean(id));
  if (filledIds.length < question.expectedTokens.length) {
    return {
      passed: false,
      reasonKey: 'incomplete',
      feedbackText: '還有空槽位沒放字條喔！請點選下方字卡填滿 4 格，再按下「組句驗證」。',
      misconceptionTag: 'eng4b_u1_sentence_word_order',
    };
  }

  const tileTextById = new Map(question.tileBank.map((t) => [t.id, t.text]));
  const placedTexts = placedTileIds.map((id) => (id ? tileTextById.get(id) ?? '' : ''));

  const isExact = question.expectedTokens.every((tok, idx) => placedTexts[idx] === tok);
  if (isExact) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedbackText: question.successFeedback,
      misconceptionTag: 'eng4b_u1_sentence_word_order',
    };
  }

  // 1. 先檢查是否錯拿了誘答代名詞（例如 He's vs She's 或 You're vs I'm）
  if (question.distractorPronoun && placedTexts.includes(question.distractorPronoun)) {
    return {
      passed: false,
      reasonKey: 'wrong_pronoun',
      feedbackText:
        '主詞字條不太對喔！先看左側主角是男生、女生、你自己還是小動物，點上方該槽位退回重選主詞字卡！',
      misconceptionTag: 'eng4b_u1_pronoun_agreement',
    };
  }

  // 2. 檢查是否誤用介系詞（on / at / a）或漏掉 the（適用於位置回報句）
  if (
    question.expectedTokens[1] === 'in' &&
    (placedTexts.includes('on') ||
      placedTexts.includes('at') ||
      placedTexts.includes('a') ||
      !placedTexts.includes('in') ||
      !placedTexts.includes('the'))
  ) {
    return {
      passed: false,
      reasonKey: 'wrong_in_the',
      feedbackText:
        '檢查一下介系詞和小字 the 喔！「在某個房間裡面」固定要同時用到 in 與 the，點槽位退回再調整！',
      misconceptionTag: 'eng4b_u1_missing_in_the',
    };
  }

  // 3. 提問句誤選 are / in 檢查
  if (question.expectedTokens[0] === 'Where' && (placedTexts.includes('are') || placedTexts.includes('in'))) {
    return {
      passed: false,
      reasonKey: 'wrong_order',
      feedbackText:
        '問「一隻小貓在哪裡」要搭配單數動詞，且問句不需要多放 in 喔！點上方錯誤槽位退回換一張試試！',
      misconceptionTag: 'eng4b_u1_sentence_word_order',
    };
  }

  // 4. 字卡都選對了，但語序顛倒
  return {
    passed: false,
    reasonKey: 'wrong_order',
    feedbackText:
      question.expectedTokens[0] === 'Where'
        ? '字卡都挑對了，但語序有點顛倒喔！想想英文問句「疑問詞 ➔ be 動詞 ➔ the ➔ 對象」，點槽位可退回重排！'
        : '字卡都挑對了，但語序有點顛倒喔！照著「主詞縮寫 ➔ in ➔ the ➔ 房間」順序排排看，點槽位就能退回！',
    misconceptionTag: 'eng4b_u1_sentence_word_order',
  };
}

/* ============================================================================
 * 7. 關卡 5【偵探屋綜合破案】（每輪 3 題：2 因果骨牌 ＋ 1 矛盾法庭）
 *    - 6 組因果骨牌範本（抽 2，相鄰輪次 0 重複，嚴守中性標籤）
 *    - 6 組矛盾法庭範本（抽 1，相鄰輪次 0 重複，嚴守中性見證人＋雙見證世界驗證）
 * ========================================================================== */

export interface U1DominoTemplate {
  templateId: string;
  chainBadge: string;
  chainTitle: string;
  orderedSteps: readonly [
    Omit<CausalDominoStep, 'code'>,
    Omit<CausalDominoStep, 'code'>,
    Omit<CausalDominoStep, 'code'>,
    Omit<CausalDominoStep, 'code'>,
  ];
  slotHints: [string, string, string, string];
  summaryText: string;
  /** 破關後供手動點聽之純英文完整回報句 */
  solvedSentenceEn: string;
}

export interface English4bU1DominoQuestion extends CausalDominoQuestion {
  solvedSentenceEn: string;
}

export interface U1CourtTemplate {
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  rawClues: readonly [
    Omit<ContradictionClue, 'code'>,
    Omit<ContradictionClue, 'code'>,
    Omit<ContradictionClue, 'code'>,
    Omit<ContradictionClue, 'code'>,
  ];
  conflictPair: readonly [string, string];
  rawReasons: readonly [ContradictionReason, ContradictionReason, ContradictionReason];
  resolutionSummary: string;
  /** 破案後於 renderSolvedAction 朗讀之修正後純英文句 */
  correctedSentenceEn: string;
}

export interface English4bU1CourtQuestion extends ContradictionCourtQuestion {
  correctedSentenceEn: string;
}

const STAGE5_DOMINO_TEMPLATES: readonly U1DominoTemplate[] = [
  {
    templateId: 'eng4b_u1_domino_kevin_bath',
    chainBadge: '偵探推理骨牌',
    chainTitle: '刷牙水聲追蹤鏈：從牙刷水聲一路推回 Kevin 的英文位置回報！',
    orderedSteps: [
      { id: 's1', tag: '偵探筆記', text: "星狐走進屋內展開點名，開口提問：「Where's Kevin?」" },
      { id: 's2', tag: '屋內觀察', text: '從二樓右邊門縫傳來水龍頭聲，裡頭擺著浴缸、牙刷與乾淨毛巾。' },
      { id: 's3', tag: '空間筆記', text: '比對剖面屋圖資，鎖定這間有浴缸與洗手台的空間英文是 bathroom。' },
      { id: 's4', tag: '英語筆記', text: "確認 Kevin 是男生並加上 in the，回報完整句：「He's in the bathroom.」" },
    ],
    slotHints: [
      "先找出星狐開口提問「Where's Kevin?」準備找人的那張卡！",
      '提出問題之後，星狐在屋內聽見並觀察到哪一項現場物品線索？',
      '看見浴缸、牙刷和毛巾後，比對圖資推斷出哪一個英文空間名稱？',
      '空間與主角都鎖定後，用正確代名詞與 in the 說出哪句英文回報？',
    ],
    summaryText:
      "提問 Where's Kevin? ➔ 發現浴缸與牙刷水聲 ➔ 鎖定 bathroom ➔ 完整回報 He's in the bathroom.",
    solvedSentenceEn: "He's in the bathroom.",
  },
  {
    templateId: 'eng4b_u1_domino_mom_kitchen',
    chainBadge: '偵探推理骨牌',
    chainTitle: '湯鍋香氣追蹤鏈：順著熱湯香氣找出媽媽的英文位置回報！',
    orderedSteps: [
      { id: 's1', tag: '偵探筆記', text: "晚餐時間到了，小偵探四處張望並發問：「Where's Mom?」" },
      { id: 's2', tag: '屋內觀察', text: '一樓右側飄出溫暖湯香，流理台旁擺著瓦斯爐、湯鍋、水壺與電鍋。' },
      { id: 's3', tag: '空間筆記', text: '確認這間料理餐點的空間不是餐廳，英文名稱是 kitchen。' },
      { id: 's4', tag: '英語筆記', text: "配合媽媽選用 She's 與 in the，清楚回報：「She's in the kitchen.」" },
    ],
    slotHints: [
      "先找出晚餐時間小偵探發問「Where's Mom?」的卡片！",
      '發問之後，在一樓右側聞到香氣並看見哪些料理用品？',
      '看到瓦斯爐、湯鍋和電鍋之後，辨識出哪一個英文空間名稱？',
      '確認媽媽是女性並搭配 in the，排上哪一張完整英文回報句？',
    ],
    summaryText:
      "提問 Where's Mom? ➔ 看到湯鍋與電鍋 ➔ 鎖定 kitchen ➔ 完整回報 She's in the kitchen.",
    solvedSentenceEn: "She's in the kitchen.",
  },
  {
    templateId: 'eng4b_u1_domino_dad_living',
    chainBadge: '偵探推理骨牌',
    chainTitle: '翻書聲追蹤鏈：從沙發與書櫃線索推回爸爸的英文回報！',
    orderedSteps: [
      { id: 's1', tag: '偵探筆記', text: "星狐拿著地圖想請教爸爸，先開口詢問：「Where's Dad?」" },
      { id: 's2', tag: '屋內觀察', text: '走過走廊望進一樓左側，看見大沙發、茶几、小地毯與整排書櫃。' },
      { id: 's3', tag: '空間筆記', text: '辨認出全家看書聊天的起居空間，英文名稱是 living room。' },
      { id: 's4', tag: '英語筆記', text: "確認爸爸是男生並搭上 in the，完成回報：「He's in the living room.」" },
    ],
    slotHints: [
      "先找星狐拿地圖開口問「Where's Dad?」的發問卡！",
      '發問後望進一樓左側，看到哪些起居室家具線索？',
      '從沙發、茶几和書櫃推斷出哪一個兩個字的空間英文？',
      '確認爸爸主詞與 in the 語序，放上正確的英文回報句！',
    ],
    summaryText:
      "提問 Where's Dad? ➔ 發現沙發與書櫃 ➔ 鎖定 living room ➔ 完整回報 He's in the living room.",
    solvedSentenceEn: "He's in the living room.",
  },
  {
    templateId: 'eng4b_u1_domino_amy_dining',
    chainBadge: '偵探推理骨牌',
    chainTitle: '碗筷擺盤追蹤鏈：從圓餐桌線索鎖定 Amy 的英文位置回報！',
    orderedSteps: [
      { id: 's1', tag: '偵探筆記', text: "開飯前點名找不到人，大家一起問：「Where's Amy?」" },
      { id: 's2', tag: '屋內觀察', text: '一樓中央溫暖吊燈亮著，木頭圓餐桌上整齊擺著碗筷與湯匙。' },
      { id: 's3', tag: '空間筆記', text: '區分煮飯廚房與用餐區，推斷這間圓桌空間的英文是 dining room。' },
      { id: 's4', tag: '英語筆記', text: "配合 Amy 為女生且不漏 the，大聲回報：「She's in the dining room.」" },
    ],
    slotHints: [
      "先找大家開飯前點名詢問「Where's Amy?」的卡片！",
      '問完後在一樓中央吊燈下，觀察到哪組餐桌物品線索？',
      '看見圓餐桌和碗筷，推斷出哪個英文空間名稱？',
      '主詞與空間皆到位後，說出哪一句完整英文回報？',
    ],
    summaryText:
      "提問 Where's Amy? ➔ 看見圓餐桌與碗筷 ➔ 鎖定 dining room ➔ 完整回報 She's in the dining room.",
    solvedSentenceEn: "She's in the dining room.",
  },
  {
    templateId: 'eng4b_u1_domino_cat_yard',
    chainBadge: '偵探推理骨牌',
    chainTitle: '腳印尋貓鏈：循著泥土小腳印找出小貓的英文位置回報！',
    orderedSteps: [
      { id: 's1', tag: '偵探筆記', text: '屋內沙發空蕩蕩的，星狐舉起放大鏡問：「Where is the cat?」' },
      { id: 's2', tag: '屋內觀察', text: '走出前門看到青草皮、石板小路、紅磚花盆和一個銀色澆花壺。' },
      { id: 's3', tag: '空間筆記', text: '核對屋外前庭草地與花盆，鎖定這個戶外空間的英文是 yard。' },
      { id: 's4', tag: '英語筆記', text: "小貓用動物代名詞 It's 加上 in the，回報：「Over there. It's in the yard.」" },
    ],
    slotHints: [
      '先找出星狐發現沙發空著、開口問「Where is the cat?」的卡片！',
      '開口找貓之後，走出前門看見哪些戶外植物與石板線索？',
      '從草皮、花盆與澆花壺推斷出哪一個簡短的英文空間名？',
      '小貓是動物要用 It\'s，排上帶有 Over there. 的英文回報句！',
    ],
    summaryText:
      "提問 Where is the cat? ➔ 看見草皮與花盆 ➔ 鎖定 yard ➔ 完整回報 Over there. It's in the yard.",
    solvedSentenceEn: "Over there. It's in the yard.",
  },
  {
    templateId: 'eng4b_u1_domino_you_bedroom',
    chainBadge: '偵探推理骨牌',
    chainTitle: '捉迷藏回報鏈：收到呼喊後用第一人稱回報你在臥室的位置！',
    orderedSteps: [
      { id: 's1', tag: '偵探筆記', text: '捉迷藏時間，星狐在一樓大聲呼喊：「Where are you?」' },
      { id: 's2', tag: '屋內觀察', text: '你看看身邊有格紋棉被、鬆軟枕頭、書桌和亮著的床頭小夜燈。' },
      { id: 's3', tag: '空間筆記', text: '核對有床鋪與枕頭的房間名稱，確認正確英文是 bedroom。' },
      { id: 's4', tag: '英語筆記', text: "回答自己位置切換成第一人稱 I'm，開心回報：「I'm in the bedroom.」" },
    ],
    slotHints: [
      '先找星狐大聲問你「Where are you?」的那張卡片！',
      '聽到呼喊後，先環顧自己身旁看到了哪些房間物品？',
      '看見格紋棉被、枕頭與書桌後，確定自己身處哪一個英文房間？',
      "回應 Where are you? 要用第一人稱 I'm，放上完整英文回報句！",
    ],
    summaryText:
      "聽到 Where are you? ➔ 觀察棉被與小夜燈 ➔ 鎖定 bedroom ➔ 切換第一人稱回報 I'm in the bedroom.",
    solvedSentenceEn: "I'm in the bedroom.",
  },
];

/**
 * 6 組矛盾法庭題庫：
 * - 所有 speaker 嚴格採用中性稱呼：「線索卡・星狐偵探」「線索卡・小光隊員」「線索卡・小安隊員」「線索卡・阿樂隊員」
 * - 零劇透字眼、零超綱過去式／未來式
 * - 每題皆附 correctedSentenceEn，僅於破案後透過 renderSolvedAction 手動點聽正確英文句
 */
const STAGE5_COURT_TEMPLATES: readonly U1CourtTemplate[] = [
  {
    templateId: 'eng4b_u1_court_mom_pronoun',
    caseBadge: '偵探矛盾法庭',
    caseTitle: '廚房回報比對：星狐團隊傳回四張筆記，哪兩張線索互相打架？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '線索卡・星狐偵探',
        badgeText: '屋內筆記',
        text: '廚房裡有爐火與湯鍋，我們問「Where\'s Mom?」時，回答女生的代名詞要寫 She\'s in the kitchen.',
      },
      {
        id: 'clue-b',
        speaker: '線索卡・小光隊員',
        badgeText: '回報紙條',
        text: '我問「Where\'s Mom?」時，因為媽媽在廚房裡，所以英文直接寫成 He\'s in the kitchen.',
      },
      {
        id: 'clue-c',
        speaker: '線索卡・小安隊員',
        badgeText: '聲紋紀錄',
        text: '唸單字 bath 和 three 時，舌尖輕碰門牙只輕輕吐氣，喉嚨不震動。',
      },
      {
        id: 'clue-d',
        speaker: '線索卡・阿樂隊員',
        badgeText: '庭院紀錄',
        text: '屋外有青草皮、石板路與花盆的空間，英文名稱是 yard。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: "兩張都在回答 Mom 的位置，但一張用女生代名詞 She's，另一張卻寫男生 He's，主詞性別正面矛盾！",
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為 bath 和 three 必須讓喉嚨大力震動，所以聲紋紀錄互相打架。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為有青草皮與花盆的庭院英文不能叫做 yard，所以庭院紀錄有衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      "問 Mom（媽媽）要用女生代名詞 She's，正確完整回報是 She's in the kitchen.！",
    correctedSentenceEn: "She's in the kitchen.",
  },
  {
    templateId: 'eng4b_u1_court_missing_the',
    caseBadge: '偵探矛盾法庭',
    caseTitle: '介系詞拼圖比對：回報 Kevin 在浴室時，哪兩張線索卡互相衝突？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '線索卡・星狐偵探',
        badgeText: '語序筆記',
        text: "表示「在浴室裡」時，in 和 bathroom 中間必須加上小字 the，完整寫成 He's in the bathroom.",
      },
      {
        id: 'clue-b',
        speaker: '線索卡・小安隊員',
        badgeText: '現場紙條',
        text: "表示「在浴室裡」時不用放小字 the，直接寫成 He's in bathroom. 才完整。",
      },
      {
        id: 'clue-c',
        speaker: '線索卡・小光隊員',
        badgeText: '房間筆記',
        text: '擺著木頭圓餐桌、餐椅與碗筷的空間，英文叫做 dining room。',
      },
      {
        id: 'clue-d',
        speaker: '線索卡・阿樂隊員',
        badgeText: '發音筆記',
        text: '單字 this、that 與 mother 的 th 發音，喉嚨都會感覺到明顯震動。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張指出「在浴室裡」必須加上小字 the（in the bathroom），另一張卻說不用放 the，兩張語法說法相反！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為放圓餐桌與碗筷的餐廳英文不叫 dining room，所以房間筆記互相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為 this 和 mother 的 th 唸起來喉嚨不震動，所以發音筆記有衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      "「在某個空間裡」固定要搭配 in the，正確句子是 He's in the bathroom.！",
    correctedSentenceEn: "He's in the bathroom.",
  },
  {
    templateId: 'eng4b_u1_court_bed_vs_bath',
    caseBadge: '偵探矛盾法庭',
    caseTitle: '二樓空間比對：棉被與浴缸放哪一間？揪出互相打架的兩張線索！',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '線索卡・小光隊員',
        badgeText: '二樓觀察',
        text: '二樓左邊擺著棉被、枕頭與書桌的臥室，英文單字是 bedroom，可以說 I\'m in the bedroom.',
      },
      {
        id: 'clue-b',
        speaker: '線索卡・阿樂隊員',
        badgeText: '圖資紙條',
        text: '二樓左邊有棉被、枕頭與床頭燈的臥室，英文應該叫 bathroom，絕不能叫 bedroom。',
      },
      {
        id: 'clue-c',
        speaker: '線索卡・星狐偵探',
        badgeText: '客廳筆記',
        text: '一樓左側有大沙發、茶几與書櫃的客廳，英文名稱是 living room。',
      },
      {
        id: 'clue-d',
        speaker: '線索卡・小安隊員',
        badgeText: '用語筆記',
        text: '想指出「就在那邊」時，可以用生活用語 Over there.',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '兩張都在說有棉被枕頭的二樓臥室，一張說是 bedroom，另一張卻硬說是 bathroom 並否定 bedroom，兩張正面矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為有大沙發與書櫃的客廳英文不叫 living room，所以客廳筆記互相打架。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為 Over there. 不是用來指方向的生活用語，所以用語筆記不合理。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      "有床鋪棉被的是 bedroom（臥室），有浴缸的才是 bathroom（浴室）；正確句是 I'm in the bedroom.！",
    correctedSentenceEn: "I'm in the bedroom.",
  },
  {
    templateId: 'eng4b_u1_court_where_are_you',
    caseBadge: '偵探矛盾法庭',
    caseTitle: '捉迷藏問答比對：聽到 Where are you? 怎麼回答才對？找出矛盾雙卡！',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '線索卡・星狐偵探',
        badgeText: '對話紀錄',
        text: "聽到別人問「Where are you?」時，要換成第一人稱回答自己的位置，例如 I'm in the living room.",
      },
      {
        id: 'clue-b',
        speaker: '線索卡・小光隊員',
        badgeText: '對話紙條',
        text: "聽到別人問「Where are you?」時不能用 I'm，必須原樣照抄說 You're in the living room. 回答自己在哪裡。",
      },
      {
        id: 'clue-c',
        speaker: '線索卡・小安隊員',
        badgeText: '廚房筆記',
        text: '煮飯用的瓦斯爐、湯鍋與電鍋擺在 kitchen（廚房）。',
      },
      {
        id: 'clue-d',
        speaker: '線索卡・阿樂隊員',
        badgeText: '聲紋筆記',
        text: '單字 math、thin 與 thank 的 th 都屬於無聲吐氣音。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: "一張指出回答 Where are you? 要切換第一人稱 I'm，另一張卻說不能用 I'm、要照抄 You're，兩張完全相反！",
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為湯鍋和電鍋不能放在 kitchen，所以廚房筆記互相衝突。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為 math 和 thank 都是有聲震動 th，所以聲紋筆記互相打架。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      "別人問 Where are you?（你在哪裡？），要換成第一人稱 I'm 回答：I'm in the living room.！",
    correctedSentenceEn: "I'm in the living room.",
  },
  {
    templateId: 'eng4b_u1_court_th_voicing',
    caseBadge: '偵探矛盾法庭',
    caseTitle: 'th 聲紋檔案比對：bath 與 mother 屬於同一組 th 發音嗎？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '線索卡・小安隊員',
        badgeText: '聲紋實驗',
        text: '唸 bath（洗澡）時喉嚨不震動、只輕吐氣，而 mother（媽媽）的 th 喉嚨會震動，兩者不同組。',
      },
      {
        id: 'clue-b',
        speaker: '線索卡・阿樂隊員',
        badgeText: '發音紀錄',
        text: 'bath 和 mother 的 th 發音完全相同，兩者唸起來喉嚨都完全不會震動。',
      },
      {
        id: 'clue-c',
        speaker: '線索卡・星狐偵探',
        badgeText: '人物紀錄',
        text: "詢問爸爸位置「Where's Dad?」，他在餐廳吃飯時回報 He's in the dining room.",
      },
      {
        id: 'clue-d',
        speaker: '線索卡・小光隊員',
        badgeText: '陽台紀錄',
        text: '除六大核心空間外，我們也認識 hallway（走廊）與 balcony（陽台）等居家位置。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張說明 bath 不震動而 mother 會震動、兩者不同組，另一張卻說兩者完全相同都不震動，說法正面打架！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: "因為問 Dad 時不能使用 He's，所以人物紀錄互相矛盾。",
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為走廊英文不是 hallway，所以陽台紀錄與他卡衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      'bath 是無聲吐氣 th，mother 是有聲震動 th，發音組別不同喔！點右側小喇叭聽這組對照！',
    correctedSentenceEn: 'bath, mother',
  },
  {
    templateId: 'eng4b_u1_court_item_pronoun',
    caseBadge: '偵探矛盾法庭',
    caseTitle: '尋貓回報比對：小貓在院子裡要用哪個代名詞與介系詞？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '線索卡・星狐偵探',
        badgeText: '尋貓筆記',
        text: "回答「Where is the cat?」時，單一動物要用 It's 搭配 in the yard，完整句是 It's in the yard.",
      },
      {
        id: 'clue-b',
        speaker: '線索卡・小光隊員',
        badgeText: '庭院紙條',
        text: "回答「Where is the cat?」時不用 It's，也不必用 in the，直接寫成 I'm on yard. 就對了。",
      },
      {
        id: 'clue-c',
        speaker: '線索卡・小安隊員',
        badgeText: '臥室筆記',
        text: '睡覺休息的房間有床鋪與枕頭，英文單字是 bedroom。',
      },
      {
        id: 'clue-d',
        speaker: '線索卡・阿樂隊員',
        badgeText: '發音紀錄',
        text: '單字 brother 與 father 中間的 th 唸起來喉嚨都會嗡嗡震動。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: "一張指出小貓要用 It's 加上 in the yard，另一張卻否定 It's 和 in the、改成 I'm on yard，兩張直接衝突！",
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為有床鋪和枕頭的房間不能叫 bedroom，所以臥室筆記互相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為 brother 和 father 的 th 都不震動喉嚨，所以發音紀錄有衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      "回答單一動物或物品要使用 It's，並搭配 in the yard，正確句子是 It's in the yard.！",
    correctedSentenceEn: "It's in the yard.",
  },
];

export function buildVerifiedEnglish4bU1CourtQuestion(
  tpl: U1CourtTemplate,
  rng: English4bU1RngFn
): English4bU1CourtQuestion {
  type SimpleWorld = { claimA: boolean; factC: boolean; factD: boolean };
  const predicates = [
    { id: tpl.rawClues[0].id, satisfies: (w: SimpleWorld) => w.claimA },
    { id: tpl.rawClues[1].id, satisfies: (w: SimpleWorld) => !w.claimA },
    { id: tpl.rawClues[2].id, satisfies: (w: SimpleWorld) => w.factC },
    { id: tpl.rawClues[3].id, satisfies: (w: SimpleWorld) => w.factD },
  ];
  const allWorlds: SimpleWorld[] = [];
  for (const a of [false, true]) {
    for (const c of [false, true]) {
      for (const d of [false, true]) {
        allWorlds.push({ claimA: a, factC: c, factD: d });
      }
    }
  }
  const witnessCheck = verifyUniqueContradictionWitness(
    predicates,
    tpl.conflictPair,
    { claimA: true, factC: true, factD: true },
    { claimA: false, factC: true, factD: true },
    allWorlds
  );

  const base = buildShuffledContradictionQuestion({
    id: `g4s2-eng-u1-cc-${tpl.templateId}`,
    signature: `cc:${tpl.templateId}`,
    templateId: tpl.templateId,
    caseBadge: tpl.caseBadge,
    caseTitle: tpl.caseTitle,
    rawClues: tpl.rawClues,
    conflictPair: [tpl.conflictPair[0], tpl.conflictPair[1]],
    rawReasons: tpl.rawReasons,
    resolutionSummary: tpl.resolutionSummary,
    witnessVerified: witnessCheck.valid,
    rng,
  });

  return {
    ...base,
    correctedSentenceEn: tpl.correctedSentenceEn,
  };
}

export type English4bU1Stage5Task = English4bU1DominoQuestion | English4bU1CourtQuestion;

export interface English4bU1Stage5Round {
  signature: string;
  tasks: [English4bU1DominoQuestion, English4bU1CourtQuestion, English4bU1DominoQuestion];
}

/**
 * 關卡 5【偵探屋綜合破案】每輪 3 題：
 * - 透過 drawFreshItems（semesterId: 'g4s2'）自 6 組因果骨牌抽 2 ＋ 自 6 組矛盾法庭抽 1
 * - 採［骨牌 1 ➔ 法庭 1 ➔ 骨牌 2］節奏，保證兩類題型每輪皆登場且相鄰輪次 0 重複
 */
export function generateEnglish4bU1Stage5Round(
  options: English4bU1RoundOptions = {}
): English4bU1Stage5Round {
  const rng = options.rng ?? Math.random;

  const dominoTemplates = drawFreshItems({
    deckKey: 'g4s2_english_u1_stage5_domino',
    pool: STAGE5_DOMINO_TEMPLATES,
    getId: (t) => t.templateId,
    count: 2,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });

  const courtTemplates = drawFreshItems({
    deckKey: 'g4s2_english_u1_stage5_court',
    pool: STAGE5_COURT_TEMPLATES,
    getId: (t) => t.templateId,
    count: 1,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });

  const buildDomino = (tpl: U1DominoTemplate): English4bU1DominoQuestion => ({
    ...buildShuffledCausalDominoQuestion({
      id: `g4s2-eng-u1-cd-${tpl.templateId}`,
      signature: `cd:${tpl.templateId}`,
      templateId: tpl.templateId,
      chainBadge: tpl.chainBadge,
      chainTitle: tpl.chainTitle,
      orderedSteps: tpl.orderedSteps,
      slotHints: tpl.slotHints,
      summaryText: tpl.summaryText,
      rng,
    }),
    solvedSentenceEn: tpl.solvedSentenceEn,
  });

  const domino1 = buildDomino(dominoTemplates[0]);
  const court1 = buildVerifiedEnglish4bU1CourtQuestion(courtTemplates[0], rng);
  const domino2 = buildDomino(dominoTemplates[1]);

  return {
    signature: `${domino1.signature}|${court1.signature}|${domino2.signature}`,
    tasks: [domino1, court1, domino2],
  };
}

/* ============================================================================
 * 8. 題庫稽核匯出（供單元與壓力測試驗證）
 * ========================================================================== */

export const ENGLISH_4B_U1_STAGE1_POOL_FOR_AUDIT = STAGE1_POOL;
export const ENGLISH_4B_U1_STAGE2_POOL_FOR_AUDIT = STAGE2_POOL;
export const ENGLISH_4B_U1_STAGE3_POOL_FOR_AUDIT = STAGE3_POOL;
export const ENGLISH_4B_U1_STAGE4_TEMPLATES_FOR_AUDIT = STAGE4_TEMPLATES;
export const ENGLISH_4B_U1_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT = STAGE5_DOMINO_TEMPLATES;
export const ENGLISH_4B_U1_STAGE5_COURT_TEMPLATES_FOR_AUDIT = STAGE5_COURT_TEMPLATES;

export const ENGLISH_4B_U1_POOL_AUDIT = {
  stage1Total: STAGE1_POOL.length,
  stage1DrawCount: 4,
  stage2Total: STAGE2_POOL.length,
  stage2DrawCount: 4,
  stage3Total: STAGE3_POOL.length,
  stage3DrawCount: 4,
  stage4Total: STAGE4_TEMPLATES.length,
  stage4DrawCount: 4,
  stage5DominoTotal: STAGE5_DOMINO_TEMPLATES.length,
  stage5DominoDrawCount: 2,
  stage5CourtTotal: STAGE5_COURT_TEMPLATES.length,
  stage5CourtDrawCount: 1,
  allMisconceptionTagsUsed: Array.from(
    new Set([
      'eng4b_u1_room_vocab_confusion',
      'eng4b_u1_room_item_association',
      ...STAGE2_POOL.flatMap((q) => q.options.map((o) => o.misconceptionTag)),
      ...STAGE3_POOL.flatMap((q) => q.options.map((o) => o.misconceptionTag)),
      'eng4b_u1_pronoun_agreement',
      'eng4b_u1_missing_in_the',
      'eng4b_u1_sentence_word_order',
      'eng4b_u1_domino_order',
      'eng4b_u1_court_conflict',
    ])
  ),
} as const;
