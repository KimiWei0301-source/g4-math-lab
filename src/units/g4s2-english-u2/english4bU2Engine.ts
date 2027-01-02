/**
 * 康軒四下英語 Wonder World 4 Unit 2《正在做什麼》（g4s2_english_u2｜熱血球社視訊特訓）
 * 對應教材：Unit 2 "A Video Call from Boka" ＋ Get Ready 暖身數字 60 至 100
 * 純 TypeScript 題庫與邏輯引擎（嚴格零 React、零語音匯入）：
 * - 108 課綱英語文第二學習階段（Stage II）：1-II-2、1-II-7、1-II-9、1-II-10、3-II-2、3-II-3、Ab-II-1、Ab-II-4、Ac-II-2、Ac-II-3、B-II-1、D-II-1
 * - 嚴守 Stage II 邊界：僅使用現在進行式與基本數字問答，絕無過去式、未來式、比較級或自由打字拼寫
 * - 全面接入 antiRepeatDeck.ts（semesterId: 'g4s2'），保證相鄰兩輪抽題 0 重複
 * - 第 5 關結合 CausalDomino（4 步因果骨牌）＋ ContradictionCourt（雙見證世界唯一衝突對驗證）
 */

import {
  buildShuffledCausalDominoQuestion,
  buildShuffledContradictionQuestion,
  verifyUniqueContradictionWitness,
  type CausalDominoQuestion,
  type CausalDominoStep,
  type ContradictionCourtQuestion,
  type ContradictionReason,
  type WitnessCluePredicate,
} from '../../components/thinking/thinkingGamesEngine';
import type { MisconceptionMeta, StageMeta, UnitManifest } from '../../types/unit';
import {
  drawFreshItems,
  type DeckRngFn,
  type DeckStorageAdapter,
} from '../../utils/antiRepeatDeck';

export const G4S2_ENGLISH_U2_ID = 'g4s2_english_u2' as const;

export const G4S2_ENGLISH_U2_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '2-1',
    title: '球社視訊格',
    subtitle: '聽動作與背號線索，點擊正確隊員視訊格',
    ruleSummary:
      '認識六大必考現在進行式動作（cooking、eating、reading、sleeping、writing、running）與延伸動作，再把球衣背號 sixty（60）到 one hundred（100）聽清楚，就能一秒鎖定視訊畫面裡的隊員！',
    badge: {
      id: 'badge-g4s2-eng-u2-s1',
      stageId: 'stage-1',
      name: '視訊特派員',
      subtitle: '球社動作聽辨章',
      kind: 'english',
      accentColor: '#0284c7',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '2-2',
    title: 'V-ing 變身坊',
    subtitle: '用積木拆解三大變化，拼出正確現在進行式',
    ruleSummary:
      '動詞變身 V-ing 有三大口訣：1. 直接加 -ing（eat → eating、read → reading）；2. 字尾有不發音 e 先去 e 再加 -ing（write → writing）；3. 短母音加單子音先重複字尾再加 -ing（run → running、swim → swimming、clap → clapping），別忘了前面要搭配正確的 be 動詞！',
    badge: {
      id: 'badge-g4s2-eng-u2-s2',
      stageId: 'stage-2',
      name: '進行式魔術師',
      subtitle: '三大變化工坊章',
      kind: 'english',
      accentColor: '#0369a1',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: 'Phonics',
    title: 'ng／nk 灌籃',
    subtitle: '分辨鼻音尾音差異，將英文單字球精準灌籃',
    ruleSummary:
      '聽辨字尾兩大鼻音家族：-ng（sing、king、song、wing、ring、long）尾音像雲朵般圓潤柔和；-nk（pink、sink、bank、wink、dunk、link）在鼻音最後會多一聲清脆的輕音 k，用 0.65 慢速一聽就分明！',
    badge: {
      id: 'badge-g4s2-eng-u2-s3',
      stageId: 'stage-3',
      name: '鼻音灌籃王',
      subtitle: '尾音聽辨球場章',
      kind: 'english',
      accentColor: '#d97706',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '2-3',
    title: '賽前視訊連線',
    subtitle: '聽懂隊長視訊提問，選出主詞一致的回應句',
    ruleSummary:
      '視訊問答抓住主詞黃金對應：問 What are you doing? 要回答 I\'m ...；問 What\'s he doing? 回答 He\'s ...；問 What\'s she doing? 回答 She\'s ...；問 What are they doing? 回答 They\'re ...，再對照球衣背號 60 到 100 就不會答錯！',
    badge: {
      id: 'badge-g4s2-eng-u2-s4',
      stageId: 'stage-4',
      name: '球社連線隊長',
      subtitle: '視訊問答默契章',
      kind: 'english',
      accentColor: '#0d9488',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯挑戰',
    title: '球社總動員破案',
    subtitle: '結合骨牌排序與矛盾法庭，破解球社綜合謎案',
    ruleSummary:
      '把居家空間、現在進行式 V-ing 變化、球衣背號 60 至 100 與 -ng、-nk 尾音規則串成完整推理鏈，並在矛盾法庭裡比對四張中立線索卡，找出唯一互相打架的錯誤說法！',
    badge: {
      id: 'badge-g4s2-eng-u2-s5',
      stageId: 'stage-5',
      name: '熱血球社總徽章',
      subtitle: '綜合破案榮譽盃',
      kind: 'english',
      accentColor: '#b45309',
    },
  },
];

export const G4S2_ENGLISH_U2_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '球社視訊格',
    misconception: '常混淆 reading 與 writing、cooking 與 eating 的動作意思，或聽錯 seventy（70）與 sixty（60）、eighty（80）與 ninety（90）。',
    parentPrompt:
      '吃晚餐或寫功課時，試著用英文問孩子："What are you doing?" 請他邊做動作邊答 "I\'m eating." 或 "I\'m writing."，順便玩報球衣號碼 sixty 到 one hundred 的小遊戲！',
    parentPromptPlain:
      '吃晚餐或寫功課時，試著用英文問孩子："What are you doing?" 請他邊做動作邊答 "I\'m eating." 或 "I\'m writing."，順便玩報球衣號碼 sixty 到 one hundred 的小遊戲！',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: 'V-ing 變身坊',
    misconception: '常直接把 write 拼成 writeing（忘記去不發音 e）、把 run 拼成 runing（忘記重複 n），或漏掉 be 動詞寫成 He eating.。',
    parentPrompt:
      '請孩子當小老師解釋三個積木魔法：「為什麼 write 變 writing 要先收起不發音的 e？為什麼 run 變 running 要多加一個 n？句子裡少了 is 或 am 會怎樣？」',
    parentPromptPlain:
      '請孩子當小老師解釋三個積木魔法：「為什麼 write 變 writing 要先收起不發音的 e？為什麼 run 變 running 要多加一個 n？句子裡少了 is 或 am 會怎樣？」',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: 'ng／nk 灌籃',
    misconception: '常把 -ng（如 sing、song）與 -nk（如 pink、dunk）聽成一樣的鼻音，忽略 -nk 字尾那一下清脆的輕音 k。',
    parentPrompt:
      '和孩子輪流唸兩組字：sing 對比 sink、wing 對比 wink，提醒孩子唸 -nk 時把舌根最後輕輕彈出一個小小 k 音，就像籃球清脆擦板進框！',
    parentPromptPlain:
      '和孩子輪流唸兩組字：sing 對比 sink、wing 對比 wink，提醒孩子唸 -nk 時把舌根最後輕輕彈出一個小小 k 音，就像籃球清脆擦板進框！',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '賽前視訊連線',
    misconception: '聽到 What are you doing? 時容易照抄 you 或誤答 He\'s，或把男隊員 He\'s 與女隊員 She\'s、複數 They\'re 搞混。',
    parentPrompt:
      '在家裡假裝視訊通話：爸媽問 "What are you doing?"，看孩子能不能立刻改用 "I\'m ..." 回答；再指著家人問 "What\'s he doing?" 或 "What\'s she doing?" 練習切換主詞！',
    parentPromptPlain:
      '在家裡假裝視訊通話：爸媽問 "What are you doing?"，看孩子能不能立刻改用 "I\'m ..." 回答；再指著家人問 "What\'s he doing?" 或 "What\'s she doing?" 練習切換主詞！',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '球社總動員破案',
    misconception: '同時出現空間、數字背號、動作拼字與發音規則時，容易只看其中一個線索而忽略主詞或拼字矛盾。',
    parentPrompt:
      '破案後請孩子唸一次正確的英文回報句（例如 "He\'s cooking in the kitchen."），說說他是怎麼發現哪兩張線索卡互相打架的！',
    parentPromptPlain:
      '破案後請孩子唸一次正確的英文回報句（例如 "He\'s cooking in the kitchen."），說說他是怎麼發現哪兩張線索卡互相打架的！',
  },
];

export const G4S2_ENGLISH_U2_MISCONCEPTION_TAGS: Readonly<
  Record<string, { label: string; tip: string }>
> = {
  eng4b_u2_action_meaning: {
    label: '混淆動作單字 V-ing 與畫面意義',
    tip: '先抓動作畫面關鍵物件：鍋鏟煮飯是 cooking、書本是 reading、鉛筆筆記本是 writing、球鞋奔跑是 running！',
  },
  eng4b_u2_number_60_100: {
    label: '混淆 60 到 100 英文數字與背號',
    tip: '記住十位數字首音：sixty（60）、seventy（70）、eighty（80）、ninety（90），一百是 one hundred（100）！',
  },
  eng4b_u2_ving_direct_add: {
    label: '直接加 -ing 動詞誤改字尾',
    tip: 'eat、read、cook、sleep、sing、draw 只要直接加上 -ing 就完成，不必重複字尾喔！',
  },
  eng4b_u2_ving_drop_e: {
    label: '字尾不發音 e 忘記去 e 再加 -ing',
    tip: '看到字尾有不發音的 e（像 write），先悄悄收起 e 再接上 -ing，才會變成正確的 writing！',
  },
  eng4b_u2_ving_double_end: {
    label: '短母音加單子音忘記重複字尾',
    tip: '像 run、swim、clap 這種短母音加單子音，要先重複最後一個字母再加 -ing：running、swimming、clapping！',
  },
  eng4b_u2_missing_be_verb: {
    label: '現在進行式漏掉 be 動詞',
    tip: '說「正在做某事」時，主詞後面一定要有 be 動詞（I\'m、He\'s、She\'s、They\'re），不能直接寫 He eating. 喔！',
  },
  eng4b_u2_pronoun_be_match: {
    label: '混淆 I\'m、He\'s、She\'s、They\'re 主詞搭配',
    tip: '看清對象再配主詞：自己用 I\'m、男生用 He\'s、女生用 She\'s、兩位以上隊員用 They\'re！',
  },
  eng4b_u2_phonics_ng_nk_end: {
    label: '混淆鼻音尾音 -ng 與清脆尾音 -nk',
    tip: '用 0.65 慢速再聽一次：-ng 像雲朵柔和收尾；-nk 最後會多一聲清脆的輕音 k！',
  },
  eng4b_u2_you_to_im_reply: {
    label: '問 What are you doing? 忘記改用 I\'m 回答',
    tip: '別人問你 What are you doing?（你正在做什麼？），回答自己時要把主詞換成 I\'m ... 喔！',
  },
  eng4b_u2_domino_causal_order: {
    label: '球社破案因果骨牌先後順序錯置',
    tip: '依序想一想：先看見場地與背號線索 → 隊長發問 → 運用拼字或主詞規則 → 完成英文回報句！',
  },
  eng4b_u2_court_contradiction: {
    label: '球社矛盾法庭線索交叉比對偏差',
    tip: '把四張線索卡兩兩比對，找出不可能在同一個英語規則下同時成立的那兩張，再挑白話理由！',
  },
};

export const g4s2EnglishU2Manifest: UnitManifest = {
  id: G4S2_ENGLISH_U2_ID,
  semesterId: 'g4s2',
  subject: 'english',
  subjectLabel: '英語',
  gradeLabel: '康軒四下',
  unitCode: 'Unit 2',
  title: '正在做什麼',
  themeTitle: '熱血球社視訊特訓',
  description:
    '接起球社視訊連線！用 60 到 100 號球衣線索辨識 V-ing 動作、拆解三大拼字變身積木、挑戰 -ng 與 -nk 鼻音灌籃，再用完整英文對話破解球社謎案！',
  hubLabel: '熱血球社',
  accentColor: '#0284c7',
  themeKey: 'sportsclub',
  stages: G4S2_ENGLISH_U2_STAGES,
  misconceptions: G4S2_ENGLISH_U2_MISCONCEPTIONS,
};

/* ============================================================================
 * 共用型別與隨機輔助
 * ========================================================================== */

export type ActionVerbId =
  | 'cooking'
  | 'eating'
  | 'reading'
  | 'sleeping'
  | 'writing'
  | 'running'
  | 'singing'
  | 'swimming'
  | 'drawing'
  | 'clapping';

export type JerseyNumber = 60 | 70 | 80 | 90 | 100;

export type VingSpellingRule = 'direct' | 'drop_e' | 'double_end';

export type PhonicsEndingKind = 'ng' | 'nk';

export type CharacterAvatarKind = 'boy' | 'girl' | 'pair';

export interface English4bU2RoundOptions {
  rng?: DeckRngFn;
  storage?: DeckStorageAdapter;
}

export interface English4bU2ChoiceOption {
  key: string;
  label: string;
  isCorrect: boolean;
  hint: string;
  misconceptionTag?: string;
}

export interface English4bU2Evaluation {
  passed: boolean;
  feedbackText: string;
  misconceptionTag?: string;
}

export const JERSEY_NUMBER_WORDS: Readonly<Record<JerseyNumber, string>> = {
  60: 'sixty',
  70: 'seventy',
  80: 'eighty',
  90: 'ninety',
  100: 'one hundred',
};

export const ACTION_ZH_LABELS: Readonly<Record<ActionVerbId, string>> = {
  cooking: '正在煮飯',
  eating: '正在吃東西',
  reading: '正在閱讀',
  sleeping: '正在睡覺',
  writing: '正在寫字',
  running: '正在跑步',
  singing: '正在唱歌',
  swimming: '正在游泳',
  drawing: '正在畫畫',
  clapping: '正在拍手',
};

function shuffleArray<T>(items: readonly T[], rng: DeckRngFn): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const raw = rng();
    const clamped = Number.isFinite(raw) ? Math.min(0.9999999999, Math.max(0, raw)) : 0;
    const j = Math.floor(clamped * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ============================================================================
 * 關卡 1【球社視訊格】：聽動作 V-ing 與 60–100 球衣背號，點擊 4 格視訊畫面
 * 題庫 10 題，每輪抽 4 題（涵蓋 6 大核心動作＋延伸動作＋60、70、80、90、100）
 * ========================================================================== */

export interface Stage1VideoTile {
  key: 'tile-a' | 'tile-b' | 'tile-c' | 'tile-d';
  jerseyNumber: JerseyNumber;
  character: CharacterAvatarKind;
  action: ActionVerbId;
  isCorrect: boolean;
  hint: string;
  misconceptionTag?: string;
}

export interface English4bU2Stage1Question {
  id: string;
  signature: string;
  badgeLabel: string;
  /** 僅供手動小喇叭朗讀之純英文指令（作答前絕不顯示於題幹或視訊格上） */
  audioText: string;
  /** 題幹中性操作指示（嚴格零破梗） */
  prompt: string;
  targetAction: ActionVerbId;
  targetJersey: JerseyNumber;
  /** 答對後才顯示的中文句意 */
  zhMeaning: string;
  successSummary: string;
  tiles: [Stage1VideoTile, Stage1VideoTile, Stage1VideoTile, Stage1VideoTile];
}

export const STAGE1_VIDEO_CALL_POOL: readonly English4bU2Stage1Question[] = [
  {
    id: 'eng4b_u2_s1_q01',
    signature: 'eng4b_u2_s1_q01',
    badgeLabel: '視訊動作任務',
    audioText: "He's running.",
    prompt: '點擊小喇叭聽英文視訊回報，再選出畫面中動作相符的隊員視訊格！',
    targetAction: 'running',
    targetJersey: 60,
    zhMeaning: '他正在跑步。',
    successSummary: '鎖定成功！He\'s running. 就是 60 號男隊員正在跑步！',
    tiles: [
      {
        key: 'tile-a',
        jerseyNumber: 60,
        character: 'boy',
        action: 'running',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'tile-b',
        jerseyNumber: 70,
        character: 'boy',
        action: 'reading',
        isCorrect: false,
        hint: '這位男隊員正在看書，再聽一次喇叭裡的動作單字，找找哪一位正在賣力往前衝！',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'tile-c',
        jerseyNumber: 80,
        character: 'girl',
        action: 'running',
        isCorrect: false,
        hint: '動作很接近，但喇叭開頭說的是男生的主詞 He\'s 喔！再看一次視訊格裡的人物。',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
      {
        key: 'tile-d',
        jerseyNumber: 90,
        character: 'boy',
        action: 'sleeping',
        isCorrect: false,
        hint: '這位隊員正在休息睡覺喔！按一次小喇叭重聽，聽聽他正在做哪個充滿活力的動作。',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
    ],
  },
  {
    id: 'eng4b_u2_s1_q02',
    signature: 'eng4b_u2_s1_q02',
    badgeLabel: '背號＋動作雙線索',
    audioText: 'Number seventy is cooking.',
    prompt: '仔細聽英文裡的「球衣背號」與「動作」雙重線索，選出正確視訊格！',
    targetAction: 'cooking',
    targetJersey: 70,
    zhMeaning: '70 號隊員正在煮飯。',
    successSummary: '耳朵超靈敏！Number seventy is cooking. 是 70 號隊員正在煮飯！',
    tiles: [
      {
        key: 'tile-a',
        jerseyNumber: 70,
        character: 'girl',
        action: 'cooking',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'tile-b',
        jerseyNumber: 60,
        character: 'girl',
        action: 'cooking',
        isCorrect: false,
        hint: '動作對了，但背號不對喔！sixty 是 60，喇叭唸的是哪一個七開頭的十位數字呢？',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
      {
        key: 'tile-c',
        jerseyNumber: 70,
        character: 'boy',
        action: 'eating',
        isCorrect: false,
        hint: '背號抓對了，但畫面裡的隊員正在享用點心，再聽一次喇叭裡拿鍋鏟的動作單字！',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'tile-d',
        jerseyNumber: 90,
        character: 'girl',
        action: 'writing',
        isCorrect: false,
        hint: '背號和動作都不一樣喔！先用慢速再聽一次開頭的數字，接著看拿著廚具的畫面。',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
    ],
  },
  {
    id: 'eng4b_u2_s1_q03',
    signature: 'eng4b_u2_s1_q03',
    badgeLabel: '視訊動作任務',
    audioText: "She's writing.",
    prompt: '點擊小喇叭聽英文視訊回報，找出主詞與動作都相符的隊員視訊格！',
    targetAction: 'writing',
    targetJersey: 80,
    zhMeaning: '她正在寫字。',
    successSummary: '太準確了！She\'s writing. 就是 80 號女隊員正在筆記本上寫字！',
    tiles: [
      {
        key: 'tile-a',
        jerseyNumber: 80,
        character: 'girl',
        action: 'writing',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'tile-b',
        jerseyNumber: 60,
        character: 'girl',
        action: 'reading',
        isCorrect: false,
        hint: '這位女隊員正在翻書閱讀，不是拿筆動手寫喔！再聽一次喇叭辨別這個動作。',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'tile-c',
        jerseyNumber: 70,
        character: 'boy',
        action: 'writing',
        isCorrect: false,
        hint: '拿筆動作抓到了，但喇叭開頭說的是女生的主詞 She\'s 喔！再找找女隊員畫面。',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
      {
        key: 'tile-d',
        jerseyNumber: 100,
        character: 'girl',
        action: 'drawing',
        isCorrect: false,
        hint: '這位隊員拿的是畫筆在畫圖喔！再重聽一次，找拿鉛筆在筆記本上記錄的畫面。',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
    ],
  },
  {
    id: 'eng4b_u2_s1_q04',
    signature: 'eng4b_u2_s1_q04',
    badgeLabel: '背號＋動作雙線索',
    audioText: 'Number eighty is eating.',
    prompt: '仔細聽英文裡的「球衣背號」與「動作」線索，點出正確隊員視訊格！',
    targetAction: 'eating',
    targetJersey: 80,
    zhMeaning: '80 號隊員正在吃東西。',
    successSummary: '命中目標！Number eighty is eating. 是 80 號隊員正在吃點心！',
    tiles: [
      {
        key: 'tile-a',
        jerseyNumber: 80,
        character: 'boy',
        action: 'eating',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'tile-b',
        jerseyNumber: 90,
        character: 'boy',
        action: 'eating',
        isCorrect: false,
        hint: '動作看對了，但背號不對喔！ninety 是 90，喇叭說的數字開頭聽起來像數字 8！',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
      {
        key: 'tile-c',
        jerseyNumber: 80,
        character: 'girl',
        action: 'cooking',
        isCorrect: false,
        hint: '背號對了，但這位隊員正在拿鍋子下廚，不是張口品嘗美食喔！',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'tile-d',
        jerseyNumber: 60,
        character: 'boy',
        action: 'sleeping',
        isCorrect: false,
        hint: '先再聽一次背號數字，再找畫面裡端著餐碗補充體力的隊員！',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
    ],
  },
  {
    id: 'eng4b_u2_s1_q05',
    signature: 'eng4b_u2_s1_q05',
    badgeLabel: '視訊動作任務',
    audioText: "She's reading.",
    prompt: '點擊小喇叭聽英文視訊回報，選出畫面與主詞完全吻合的隊員！',
    targetAction: 'reading',
    targetJersey: 90,
    zhMeaning: '她正在閱讀。',
    successSummary: '回報正確！She\'s reading. 就是 90 號女隊員正在專心閱讀書本！',
    tiles: [
      {
        key: 'tile-a',
        jerseyNumber: 90,
        character: 'girl',
        action: 'reading',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'tile-b',
        jerseyNumber: 60,
        character: 'boy',
        action: 'reading',
        isCorrect: false,
        hint: '這格確實在看書，但喇叭說的是女生的主詞 She\'s 喔！再找看看女隊員在哪一格。',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
      {
        key: 'tile-c',
        jerseyNumber: 70,
        character: 'girl',
        action: 'writing',
        isCorrect: false,
        hint: '這格女隊員正在拿筆寫字，再聽一次喇叭裡翻書看字的動作單字！',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'tile-d',
        jerseyNumber: 100,
        character: 'girl',
        action: 'singing',
        isCorrect: false,
        hint: '這格女隊員正在拿麥克風唱歌喔！再按小喇叭確認她正在做哪個安靜的動作。',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
    ],
  },
  {
    id: 'eng4b_u2_s1_q06',
    signature: 'eng4b_u2_s1_q06',
    badgeLabel: '背號＋動作雙線索',
    audioText: 'Number ninety is sleeping.',
    prompt: '聽清楚英文裡的球衣背號與動作，點選相符的視訊格回報隊長！',
    targetAction: 'sleeping',
    targetJersey: 90,
    zhMeaning: '90 號隊員正在睡覺。',
    successSummary: '噓！抓到了，Number ninety is sleeping. 就是 90 號隊員正在補眠睡覺！',
    tiles: [
      {
        key: 'tile-a',
        jerseyNumber: 90,
        character: 'boy',
        action: 'sleeping',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'tile-b',
        jerseyNumber: 70,
        character: 'boy',
        action: 'sleeping',
        isCorrect: false,
        hint: '動作答對了，可是背號是 70（seventy）喔！喇叭裡唸的是九開頭的數字。',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
      {
        key: 'tile-c',
        jerseyNumber: 90,
        character: 'girl',
        action: 'reading',
        isCorrect: false,
        hint: '背號抓對了！但這位隊員醒著在看書，再聽一次喇叭裡閉眼休息的動作。',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'tile-d',
        jerseyNumber: 80,
        character: 'boy',
        action: 'swimming',
        isCorrect: false,
        hint: '背號與動作都不相符喔！試著切換慢速重聽數字和動作單字。',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
    ],
  },
  {
    id: 'eng4b_u2_s1_q07',
    signature: 'eng4b_u2_s1_q07',
    badgeLabel: '滿分背號任務',
    audioText: 'Number one hundred is swimming.',
    prompt: '仔細聽滿分級的球衣背號與動作，找出對應的隊員視訊格！',
    targetAction: 'swimming',
    targetJersey: 100,
    zhMeaning: '100 號隊員正在游泳。',
    successSummary: '精準滿分！Number one hundred is swimming. 是 100 號隊員正在游泳！',
    tiles: [
      {
        key: 'tile-a',
        jerseyNumber: 100,
        character: 'girl',
        action: 'swimming',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'tile-b',
        jerseyNumber: 60,
        character: 'girl',
        action: 'swimming',
        isCorrect: false,
        hint: '動作選對了！但背號不對，喇叭唸的是最大號的三位數背號喔！',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
      {
        key: 'tile-c',
        jerseyNumber: 100,
        character: 'boy',
        action: 'running',
        isCorrect: false,
        hint: '100 號抓對了！不過喇叭裡的動作在水池裡進行，不是在跑道上喔！',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'tile-d',
        jerseyNumber: 80,
        character: 'girl',
        action: 'singing',
        isCorrect: false,
        hint: '先找找三位數的背號，再看戴著蛙鏡在水波裡划水的動作圖示！',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
    ],
  },
  {
    id: 'eng4b_u2_s1_q08',
    signature: 'eng4b_u2_s1_q08',
    badgeLabel: '雙人視訊連線',
    audioText: "They're clapping.",
    prompt: '點擊小喇叭聽複數隊員的動作回報，找出對應的視訊畫面！',
    targetAction: 'clapping',
    targetJersey: 60,
    zhMeaning: '他們正在拍手。',
    successSummary: '默契滿分！They\'re clapping. 就是兩位隊員正在一起拍手加油！',
    tiles: [
      {
        key: 'tile-a',
        jerseyNumber: 60,
        character: 'pair',
        action: 'clapping',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'tile-b',
        jerseyNumber: 70,
        character: 'pair',
        action: 'singing',
        isCorrect: false,
        hint: '兩位隊員（They\'re）找對了，但這格正在拿麥克風唱歌，再聽一次拍掌加油的英文！',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'tile-c',
        jerseyNumber: 80,
        character: 'boy',
        action: 'clapping',
        isCorrect: false,
        hint: '拍手動作對了，但喇叭開頭說的是複數主詞 They\'re（兩位隊員）喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
      {
        key: 'tile-d',
        jerseyNumber: 100,
        character: 'girl',
        action: 'eating',
        isCorrect: false,
        hint: '喇叭說的是複數 They\'re，先找畫面裡有兩位隊員同時入鏡的視訊格！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
  {
    id: 'eng4b_u2_s1_q09',
    signature: 'eng4b_u2_s1_q09',
    badgeLabel: '背號＋動作雙線索',
    audioText: 'Number sixty is drawing.',
    prompt: '聽清楚英文裡的球衣背號與動作，點擊正確隊員視訊格！',
    targetAction: 'drawing',
    targetJersey: 60,
    zhMeaning: '60 號隊員正在畫畫。',
    successSummary: '畫龍點睛！Number sixty is drawing. 就是 60 號隊員正在畫畫！',
    tiles: [
      {
        key: 'tile-a',
        jerseyNumber: 60,
        character: 'girl',
        action: 'drawing',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'tile-b',
        jerseyNumber: 70,
        character: 'girl',
        action: 'drawing',
        isCorrect: false,
        hint: '拿畫筆的動作對了！但 70 是 seventy，喇叭唸的開頭像數字 6 喔！',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
      {
        key: 'tile-c',
        jerseyNumber: 60,
        character: 'boy',
        action: 'writing',
        isCorrect: false,
        hint: '60 號抓對了！不過這位隊員正在寫筆記，再找拿調色盤畫圖的隊員。',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'tile-d',
        jerseyNumber: 90,
        character: 'boy',
        action: 'cooking',
        isCorrect: false,
        hint: '先鎖定六十號背號，再聽一次喇叭裡創作圖畫的動作單字！',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
    ],
  },
  {
    id: 'eng4b_u2_s1_q10',
    signature: 'eng4b_u2_s1_q10',
    badgeLabel: '雙人視訊連線',
    audioText: "They're singing.",
    prompt: '點擊小喇叭聽複數隊員的動作回報，點選正確的視訊畫面！',
    targetAction: 'singing',
    targetJersey: 100,
    zhMeaning: '他們正在唱歌。',
    successSummary: '好聽滿分！They\'re singing. 就是 100 號雙人搭檔正在開心唱歌！',
    tiles: [
      {
        key: 'tile-a',
        jerseyNumber: 100,
        character: 'pair',
        action: 'singing',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'tile-b',
        jerseyNumber: 80,
        character: 'girl',
        action: 'singing',
        isCorrect: false,
        hint: '唱歌動作選對了，但喇叭開頭是複數主詞 They\'re，表示有兩位隊員一起唱喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
      {
        key: 'tile-c',
        jerseyNumber: 70,
        character: 'pair',
        action: 'clapping',
        isCorrect: false,
        hint: '兩位隊員找對了，但這格正在拍手，再聽一次有音符飄揚的動作單字！',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'tile-d',
        jerseyNumber: 90,
        character: 'boy',
        action: 'reading',
        isCorrect: false,
        hint: '先找有兩位隊員的畫面，再聽一次帶有 -ng 尾音的開心動作！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
];

export function evaluateStage1Selection(
  question: English4bU2Stage1Question,
  selectedTileKey: string | null
): English4bU2Evaluation {
  if (!selectedTileKey) {
    return {
      passed: false,
      feedbackText: '請先點選小喇叭聽指令，再點擊一個隊員視訊格喔！',
    };
  }
  const tile = question.tiles.find((t) => t.key === selectedTileKey);
  if (!tile) {
    return {
      passed: false,
      feedbackText: '找不到剛才選取的視訊格，請再點選一次！',
    };
  }
  if (tile.isCorrect) {
    return {
      passed: true,
      feedbackText: question.successSummary,
    };
  }
  return {
    passed: false,
    feedbackText: tile.hint,
    misconceptionTag: tile.misconceptionTag,
  };
}

export function generateEnglish4bU2Stage1Round(
  options: English4bU2RoundOptions = {}
): English4bU2Stage1Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_english_u2_stage1',
    pool: STAGE1_VIDEO_CALL_POOL,
    getId: (q) => q.id,
    count: 4,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => ({
    ...q,
    tiles: shuffleArray(q.tiles, rng) as English4bU2Stage1Question['tiles'],
  }));
}

/* ============================================================================
 * 關卡 2【V-ing 變身坊】：三大 V-ing 拼字規則＋be 動詞一致
 * 4 個分桶各 4 題（總題庫 16 題），每輪各抽 1 題 ＝ 4 題：
 * - 保證每一輪 100% 涵蓋全部三大拼字規則（direct、drop_e、double_end）
 * - 每桶池深 4 >= 2×1，保證相鄰兩輪 0 重複
 * ========================================================================== */

export interface English4bU2Stage2Question {
  id: string;
  signature: string;
  rule: VingSpellingRule;
  subjectLabel: 'I' | 'He' | 'She' | 'They';
  character: CharacterAvatarKind;
  jerseyNumber: JerseyNumber;
  baseVerb: string;
  transformedVerb: string;
  action: ActionVerbId;
  prompt: string;
  /** 答對後供手動朗讀的純英文完整句 */
  solvedAudioText: string;
  zhMeaning: string;
  ruleExplainText: string;
  successSummary: string;
  options: [
    English4bU2ChoiceOption,
    English4bU2ChoiceOption,
    English4bU2ChoiceOption,
    English4bU2ChoiceOption,
  ];
}

export const STAGE2_DIRECT_BUCKET: readonly English4bU2Stage2Question[] = [
  {
    id: 'eng4b_u2_s2_dir_01',
    signature: 'eng4b_u2_s2_dir_01',
    rule: 'direct',
    subjectLabel: 'He',
    character: 'boy',
    jerseyNumber: 60,
    baseVerb: 'eat',
    transformedVerb: 'eating',
    action: 'eating',
    prompt: '把主詞 He 和原形動詞 eat 組成現在進行式，哪一句拼字與文法都正確？',
    solvedAudioText: "He's eating.",
    zhMeaning: '他正在吃東西。',
    ruleExplainText: 'eat 直接加上 -ing → eating，男隊員搭配 He\'s！',
    successSummary: '變身完美！eat 直接加 -ing 變成 eating，完整句是 He\'s eating.',
    options: [
      { key: 'a', label: "He's eating.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: 'He eating.',
        isCorrect: false,
        hint: '動詞拼對了，但主詞 He 後面漏掉重要的 be 動詞縮寫喔！',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'c',
        label: "He's eatting.",
        isCorrect: false,
        hint: '看看 eat 的母音有兩個字母 ea，不必重複字尾 t，直接加 -ing 就好喔！',
        misconceptionTag: 'eng4b_u2_ving_direct_add',
      },
      {
        key: 'd',
        label: "She's eating.",
        isCorrect: false,
        hint: '動詞變化很正確，但這題工作台上的主詞徽章是男隊員 He 喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
  {
    id: 'eng4b_u2_s2_dir_02',
    signature: 'eng4b_u2_s2_dir_02',
    rule: 'direct',
    subjectLabel: 'She',
    character: 'girl',
    jerseyNumber: 70,
    baseVerb: 'read',
    transformedVerb: 'reading',
    action: 'reading',
    prompt: '把主詞 She 和原形動詞 read 組成現在進行式，選出正確的變身句子！',
    solvedAudioText: "She's reading.",
    zhMeaning: '她正在閱讀。',
    ruleExplainText: 'read 直接加上 -ing → reading，女隊員搭配 She\'s！',
    successSummary: '答對了！read 直接加 -ing 變成 reading，完整句是 She\'s reading.',
    options: [
      { key: 'a', label: "She's reading.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: 'She reading.',
        isCorrect: false,
        hint: '現在進行式一定要有 be 動詞！She 後面少了縮寫 \'s 喔。',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'c',
        label: "She's readding.",
        isCorrect: false,
        hint: 'read 有兩個母音字母 ea，直接加 -ing 就完成，不用多加一個 d！',
        misconceptionTag: 'eng4b_u2_ving_direct_add',
      },
      {
        key: 'd',
        label: "He's reading.",
        isCorrect: false,
        hint: '再瞄一眼左側主詞牌，這位女隊員的主詞是 She，不是 He 喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
  {
    id: 'eng4b_u2_s2_dir_03',
    signature: 'eng4b_u2_s2_dir_03',
    rule: 'direct',
    subjectLabel: 'I',
    character: 'girl',
    jerseyNumber: 80,
    baseVerb: 'cook',
    transformedVerb: 'cooking',
    action: 'cooking',
    prompt: '把主詞 I 和原形動詞 cook 組成現在進行式，哪一個選項完全正確？',
    solvedAudioText: "I'm cooking.",
    zhMeaning: '我正在煮飯。',
    ruleExplainText: 'cook 直接加上 -ing → cooking，主詞 I 搭配 I\'m！',
    successSummary: '香噴噴過關！cook 直接加 -ing 變成 cooking，完整句是 I\'m cooking.',
    options: [
      { key: 'a', label: "I'm cooking.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: 'I cooking.',
        isCorrect: false,
        hint: '主詞 I 後面忘記加上 be 動詞縮寫 \'m 了，補上才完整喔！',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'c',
        label: "I'm cookking.",
        isCorrect: false,
        hint: 'cook 中間有兩個 o，不用重複字尾 k，直接接 -ing 就好！',
        misconceptionTag: 'eng4b_u2_ving_direct_add',
      },
      {
        key: 'd',
        label: "They're cooking.",
        isCorrect: false,
        hint: '左側積木指定的主詞是單數的 I，要找 I\'m 開頭的句子喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
  {
    id: 'eng4b_u2_s2_dir_04',
    signature: 'eng4b_u2_s2_dir_04',
    rule: 'direct',
    subjectLabel: 'He',
    character: 'boy',
    jerseyNumber: 90,
    baseVerb: 'sleep',
    transformedVerb: 'sleeping',
    action: 'sleeping',
    prompt: '把主詞 He 和原形動詞 sleep 變身現在進行式，選出正確答案！',
    solvedAudioText: "He's sleeping.",
    zhMeaning: '他正在睡覺。',
    ruleExplainText: 'sleep 直接加上 -ing → sleeping，男隊員搭配 He\'s！',
    successSummary: '安穩過關！sleep 直接加 -ing 變成 sleeping，完整句是 He\'s sleeping.',
    options: [
      { key: 'a', label: "He's sleeping.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: 'He sleeping.',
        isCorrect: false,
        hint: '少了一個關鍵小零件！現在進行式在 He 後面要接上 be 動詞。',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'c',
        label: "He's sleepping.",
        isCorrect: false,
        hint: 'sleep 中間有兩個 e，直接加上 -ing 就行了，不需重複字尾 p！',
        misconceptionTag: 'eng4b_u2_ving_direct_add',
      },
      {
        key: 'd',
        label: "I'm sleeping.",
        isCorrect: false,
        hint: '變身後的動詞沒錯，但這題的主詞牌是 He，不是 I 喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
];

export const STAGE2_DROP_E_BUCKET: readonly English4bU2Stage2Question[] = [
  {
    id: 'eng4b_u2_s2_drope_01',
    signature: 'eng4b_u2_s2_drope_01',
    rule: 'drop_e',
    subjectLabel: 'I',
    character: 'boy',
    jerseyNumber: 60,
    baseVerb: 'write',
    transformedVerb: 'writing',
    action: 'writing',
    prompt: '把主詞 I 和原形動詞 write 變身現在進行式，注意字尾不發音的 e！',
    solvedAudioText: "I'm writing.",
    zhMeaning: '我正在寫字。',
    ruleExplainText: 'write 字尾有不發音的 e，先去 e 再加 -ing → writing！',
    successSummary: '魔法成功！write 先去掉不發音的 e 再加 -ing，變成 I\'m writing.',
    options: [
      { key: 'a', label: "I'm writing.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "I'm writeing.",
        isCorrect: false,
        hint: '注意看 write 最後面有個不發音的 e，加 -ing 之前要先把它悄悄收起來喔！',
        misconceptionTag: 'eng4b_u2_ving_drop_e',
      },
      {
        key: 'c',
        label: 'I writing.',
        isCorrect: false,
        hint: 'writing 拼對了！但主詞 I 後面少了 be 動詞縮寫 \'m 喔。',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'd',
        label: "I'm writting.",
        isCorrect: false,
        hint: 'write 只要去不發音的 e 再加 -ing 就好，不需要把 t 寫兩次喔！',
        misconceptionTag: 'eng4b_u2_ving_drop_e',
      },
    ],
  },
  {
    id: 'eng4b_u2_s2_drope_02',
    signature: 'eng4b_u2_s2_drope_02',
    rule: 'drop_e',
    subjectLabel: 'She',
    character: 'girl',
    jerseyNumber: 70,
    baseVerb: 'write',
    transformedVerb: 'writing',
    action: 'writing',
    prompt: '把主詞 She 和原形動詞 write 變身現在進行式，哪一句拼字正確？',
    solvedAudioText: "She's writing.",
    zhMeaning: '她正在寫字。',
    ruleExplainText: 'write 先去不發音的 e 再加 -ing → writing，搭配女隊員 She\'s！',
    successSummary: '去 e 魔法達陣！write 變身 writing，完整句是 She\'s writing.',
    options: [
      { key: 'a', label: "She's writing.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "She's writeing.",
        isCorrect: false,
        hint: '字尾不發音的 e 還沒拿掉喔！去 e 再接 -ing 再找找看。',
        misconceptionTag: 'eng4b_u2_ving_drop_e',
      },
      {
        key: 'c',
        label: 'She writing.',
        isCorrect: false,
        hint: '動詞去 e 變身成功，但別忘了在 She 後面加上 be 動詞！',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'd',
        label: "He's writing.",
        isCorrect: false,
        hint: 'writing 拼得很棒，但左側工作台上是女隊員 She 喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
  {
    id: 'eng4b_u2_s2_drope_03',
    signature: 'eng4b_u2_s2_drope_03',
    rule: 'drop_e',
    subjectLabel: 'He',
    character: 'boy',
    jerseyNumber: 80,
    baseVerb: 'write',
    transformedVerb: 'writing',
    action: 'writing',
    prompt: '80 號男隊員正在記錄戰術！把 He 和 write 組成正確的現在進行式：',
    solvedAudioText: "He's writing.",
    zhMeaning: '他正在寫字。',
    ruleExplainText: 'write 先去不發音的 e 再加 -ing → writing，搭配男隊員 He\'s！',
    successSummary: '超精準！write 去 e 加 -ing 變成 writing，完整句是 He\'s writing.',
    options: [
      { key: 'a', label: "He's writing.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "He's writeing.",
        isCorrect: false,
        hint: 'write 尾巴的 e 不發音，變身 V-ing 時記得先把它收掉喔！',
        misconceptionTag: 'eng4b_u2_ving_drop_e',
      },
      {
        key: 'c',
        label: 'He writing.',
        isCorrect: false,
        hint: '拼字正確，但現在進行式不能省略 He 後面的 be 動詞縮寫 \'s！',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'd',
        label: "They're writing.",
        isCorrect: false,
        hint: '80 號隊員只有一位男生，主詞應該用 He\'s 而不是複數 They\'re 喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
  {
    id: 'eng4b_u2_s2_drope_04',
    signature: 'eng4b_u2_s2_drope_04',
    rule: 'drop_e',
    subjectLabel: 'They',
    character: 'pair',
    jerseyNumber: 90,
    baseVerb: 'write',
    transformedVerb: 'writing',
    action: 'writing',
    prompt: '兩位隊員一起整理賽程！把 They 和 write 組成正確的現在進行式：',
    solvedAudioText: "They're writing.",
    zhMeaning: '他們正在寫字。',
    ruleExplainText: 'write 先去不發音的 e 再加 -ing → writing，複數搭配 They\'re！',
    successSummary: '團隊滿分！write 去 e 變成 writing，複數完整句是 They\'re writing.',
    options: [
      { key: 'a', label: "They're writing.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "They're writeing.",
        isCorrect: false,
        hint: '複數主詞配對了，但 write 尾巴的不發音 e 忘記去掉囉！',
        misconceptionTag: 'eng4b_u2_ving_drop_e',
      },
      {
        key: 'c',
        label: 'They writing.',
        isCorrect: false,
        hint: 'writing 拼得很正確，但 They 後面漏掉 be 動詞縮寫 \'re 了！',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'd',
        label: "She's writing.",
        isCorrect: false,
        hint: '畫面裡有兩位隊員，主詞是複數 They，記得找 They\'re 開頭的句子！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
];

export const STAGE2_DOUBLE_END_BUCKET: readonly English4bU2Stage2Question[] = [
  {
    id: 'eng4b_u2_s2_dbl_01',
    signature: 'eng4b_u2_s2_dbl_01',
    rule: 'double_end',
    subjectLabel: 'He',
    character: 'boy',
    jerseyNumber: 60,
    baseVerb: 'run',
    transformedVerb: 'running',
    action: 'running',
    prompt: '把主詞 He 和原形動詞 run 變身現在進行式，留意短母音加單子音！',
    solvedAudioText: "He's running.",
    zhMeaning: '他正在跑步。',
    ruleExplainText: 'run 是短母音 u 加單子音 n，先重複字尾 n 再加 -ing → running！',
    successSummary: '衝刺過關！run 重複字尾 n 變成 running，完整句是 He\'s running.',
    options: [
      { key: 'a', label: "He's running.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "He's runing.",
        isCorrect: false,
        hint: 'run 是短母音加單子音，直接加 -ing 會少一個 n 喔！記得重複字尾！',
        misconceptionTag: 'eng4b_u2_ving_double_end',
      },
      {
        key: 'c',
        label: 'He running.',
        isCorrect: false,
        hint: '雙寫 n 拼對了！不過 He 後面漏掉 be 動詞縮寫 \'s 囉。',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'd',
        label: "She's running.",
        isCorrect: false,
        hint: 'running 拼對了，但這題工作台上的主詞是男隊員 He 喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
  {
    id: 'eng4b_u2_s2_dbl_02',
    signature: 'eng4b_u2_s2_dbl_02',
    rule: 'double_end',
    subjectLabel: 'She',
    character: 'girl',
    jerseyNumber: 70,
    baseVerb: 'swim',
    transformedVerb: 'swimming',
    action: 'swimming',
    prompt: '把主詞 She 和原形動詞 swim 變身現在進行式，選出拼字正確的句子！',
    solvedAudioText: "She's swimming.",
    zhMeaning: '她正在游泳。',
    ruleExplainText: 'swim 是短母音 i 加單子音 m，先重複字尾 m 再加 -ing → swimming！',
    successSummary: '水花滿分！swim 重複字尾 m 變成 swimming，完整句是 She\'s swimming.',
    options: [
      { key: 'a', label: "She's swimming.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "She's swiming.",
        isCorrect: false,
        hint: 'swim 屬於短母音加單子音，加 -ing 前記得把最後的 m 重複一次喔！',
        misconceptionTag: 'eng4b_u2_ving_double_end',
      },
      {
        key: 'c',
        label: 'She swimming.',
        isCorrect: false,
        hint: 'swimming 拼對了！再檢查 She 後面有沒有加上 be 動詞。',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'd',
        label: "He's swimming.",
        isCorrect: false,
        hint: '動詞變化很棒，但左側隊員的主詞是女隊員 She 喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
  {
    id: 'eng4b_u2_s2_dbl_03',
    signature: 'eng4b_u2_s2_dbl_03',
    rule: 'double_end',
    subjectLabel: 'They',
    character: 'pair',
    jerseyNumber: 80,
    baseVerb: 'clap',
    transformedVerb: 'clapping',
    action: 'clapping',
    prompt: '兩位隊員開心拍手！把 They 和原形動詞 clap 組成現在進行式：',
    solvedAudioText: "They're clapping.",
    zhMeaning: '他們正在拍手。',
    ruleExplainText: 'clap 是短母音 a 加單子音 p，先重複字尾 p 再加 -ing → clapping！',
    successSummary: '掌聲鼓勵！clap 重複字尾 p 變成 clapping，完整句是 They\'re clapping.',
    options: [
      { key: 'a', label: "They're clapping.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "They're claping.",
        isCorrect: false,
        hint: 'clap 是短母音加單子音，加 -ing 之前記得把尾巴的 p 寫兩次喔！',
        misconceptionTag: 'eng4b_u2_ving_double_end',
      },
      {
        key: 'c',
        label: 'They clapping.',
        isCorrect: false,
        hint: 'clapping 拼得很標準，但 They 後面缺少 be 動詞縮寫 \'re！',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'd',
        label: "I'm clapping.",
        isCorrect: false,
        hint: '這題主詞是兩位隊員 They，要找 They\'re 開頭的句子喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
  {
    id: 'eng4b_u2_s2_dbl_04',
    signature: 'eng4b_u2_s2_dbl_04',
    rule: 'double_end',
    subjectLabel: 'They',
    character: 'pair',
    jerseyNumber: 100,
    baseVerb: 'run',
    transformedVerb: 'running',
    action: 'running',
    prompt: '100 號雙人組正在操場暖身！把 They 和 run 組成現在進行式：',
    solvedAudioText: "They're running.",
    zhMeaning: '他們正在跑步。',
    ruleExplainText: 'run 重複字尾 n 再加 -ing → running，兩位隊員用 They\'re！',
    successSummary: '雙人衝刺成功！They\'re running. 的主詞與重複字尾都對了！',
    options: [
      { key: 'a', label: "They're running.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "They're runing.",
        isCorrect: false,
        hint: 'They\'re 選對了，但 run 是短母音加單子音，記得多補一個 n 再加 -ing！',
        misconceptionTag: 'eng4b_u2_ving_double_end',
      },
      {
        key: 'c',
        label: 'They running.',
        isCorrect: false,
        hint: 'running 拼字滿分，別忘了 They 後面一定要加 be 動詞縮寫 \'re！',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'd',
        label: "He's running.",
        isCorrect: false,
        hint: '畫面裡有兩位隊員一起跑，主詞要用複數 They\'re 喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
];

export const STAGE2_MIXED_BUCKET: readonly English4bU2Stage2Question[] = [
  {
    id: 'eng4b_u2_s2_mix_01',
    signature: 'eng4b_u2_s2_mix_01',
    rule: 'direct',
    subjectLabel: 'She',
    character: 'girl',
    jerseyNumber: 100,
    baseVerb: 'sing',
    transformedVerb: 'singing',
    action: 'singing',
    prompt: '100 號隊員正在練隊歌！把 She 和原形動詞 sing 組成現在進行式：',
    solvedAudioText: "She's singing.",
    zhMeaning: '她正在唱歌。',
    ruleExplainText: 'sing 字尾有兩個子音 ng，直接加上 -ing → singing！',
    successSummary: '好歌喉過關！sing 直接加 -ing 變成 singing，完整句是 She\'s singing.',
    options: [
      { key: 'a', label: "She's singing.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "She's singging.",
        isCorrect: false,
        hint: 'sing 字尾已經有 n 和 g 兩個子音，不必重複 g，直接加 -ing 就好！',
        misconceptionTag: 'eng4b_u2_ving_direct_add',
      },
      {
        key: 'c',
        label: 'She singing.',
        isCorrect: false,
        hint: 'singing 拼對了，但 She 後面忘記放 be 動詞縮寫 \'s 喔！',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'd',
        label: "He's singing.",
        isCorrect: false,
        hint: '看看左側主詞牌，正在唱歌的是女隊員 She 喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
  {
    id: 'eng4b_u2_s2_mix_02',
    signature: 'eng4b_u2_s2_mix_02',
    rule: 'direct',
    subjectLabel: 'I',
    character: 'boy',
    jerseyNumber: 70,
    baseVerb: 'draw',
    transformedVerb: 'drawing',
    action: 'drawing',
    prompt: '把主詞 I 和原形動詞 draw 變身現在進行式，挑出正確的句子！',
    solvedAudioText: "I'm drawing.",
    zhMeaning: '我正在畫畫。',
    ruleExplainText: 'draw 直接加上 -ing → drawing，搭配 I\'m！',
    successSummary: '畫技一流！draw 直接加 -ing 變成 drawing，完整句是 I\'m drawing.',
    options: [
      { key: 'a', label: "I'm drawing.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "I'm drawwing.",
        isCorrect: false,
        hint: 'draw 只要直接加上 -ing 就完成，不必重複字尾 w 喔！',
        misconceptionTag: 'eng4b_u2_ving_direct_add',
      },
      {
        key: 'c',
        label: 'I drawing.',
        isCorrect: false,
        hint: 'drawing 很正確，但主詞 I 後面少了 be 動詞縮寫 \'m 喔！',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'd',
        label: "She's drawing.",
        isCorrect: false,
        hint: '這題工作台的主詞牌是 I，要選 I\'m 開頭的句子喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
  {
    id: 'eng4b_u2_s2_mix_03',
    signature: 'eng4b_u2_s2_mix_03',
    rule: 'double_end',
    subjectLabel: 'I',
    character: 'boy',
    jerseyNumber: 90,
    baseVerb: 'swim',
    transformedVerb: 'swimming',
    action: 'swimming',
    prompt: '把主詞 I 和原形動詞 swim 變身現在進行式，注意字尾變化！',
    solvedAudioText: "I'm swimming.",
    zhMeaning: '我正在游泳。',
    ruleExplainText: 'swim 先重複字尾 m 再加 -ing → swimming，主詞搭配 I\'m！',
    successSummary: '游得又快又穩！swim 重複 m 變成 swimming，完整句是 I\'m swimming.',
    options: [
      { key: 'a', label: "I'm swimming.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "I'm swiming.",
        isCorrect: false,
        hint: 'swim 是短母音加單子音，變身 V-ing 要多寫一個 m 再接 -ing 喔！',
        misconceptionTag: 'eng4b_u2_ving_double_end',
      },
      {
        key: 'c',
        label: 'I swimming.',
        isCorrect: false,
        hint: 'swimming 拼對了！但主詞 I 後面一定要有 be 動詞縮寫 \'m。',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'd',
        label: "They're swimming.",
        isCorrect: false,
        hint: '左側主詞牌是單數 I，請找 I\'m 開頭的正確句子！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
  {
    id: 'eng4b_u2_s2_mix_04',
    signature: 'eng4b_u2_s2_mix_04',
    rule: 'double_end',
    subjectLabel: 'He',
    character: 'boy',
    jerseyNumber: 80,
    baseVerb: 'clap',
    transformedVerb: 'clapping',
    action: 'clapping',
    prompt: '80 號男隊員在場邊拍手加油！把 He 和 clap 組成現在進行式：',
    solvedAudioText: "He's clapping.",
    zhMeaning: '他正在拍手。',
    ruleExplainText: 'clap 先重複字尾 p 再加 -ing → clapping，男隊員搭配 He\'s！',
    successSummary: '加油聲響亮！clap 重複字尾 p 變成 clapping，完整句是 He\'s clapping.',
    options: [
      { key: 'a', label: "He's clapping.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "He's claping.",
        isCorrect: false,
        hint: 'clap 是短母音加單子音，加 -ing 前記得把最後的 p 重複一次！',
        misconceptionTag: 'eng4b_u2_ving_double_end',
      },
      {
        key: 'c',
        label: 'He clapping.',
        isCorrect: false,
        hint: 'clapping 拼得很準，但 He 後面漏了 be 動詞縮寫 \'s 喔！',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
      {
        key: 'd',
        label: "She's clapping.",
        isCorrect: false,
        hint: '這格是男隊員 He，再檢查看看開頭的人稱代名詞！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
    ],
  },
];

export const STAGE2_VING_WORKSHOP_POOL: readonly English4bU2Stage2Question[] = [
  ...STAGE2_DIRECT_BUCKET,
  ...STAGE2_DROP_E_BUCKET,
  ...STAGE2_DOUBLE_END_BUCKET,
  ...STAGE2_MIXED_BUCKET,
];

export function evaluateStage2Choice(
  question: English4bU2Stage2Question,
  selectedKey: string | null
): English4bU2Evaluation {
  if (!selectedKey) {
    return {
      passed: false,
      feedbackText: '請先點選一個變身後的英文句子，再按確認送出喔！',
    };
  }
  const picked = question.options.find((o) => o.key === selectedKey);
  if (!picked) {
    return {
      passed: false,
      feedbackText: '找不到剛才的選項，請重新點選一個答案！',
    };
  }
  if (picked.isCorrect) {
    return {
      passed: true,
      feedbackText: question.successSummary,
    };
  }
  return {
    passed: false,
    feedbackText: picked.hint,
    misconceptionTag: picked.misconceptionTag,
  };
}

export function generateEnglish4bU2Stage2Round(
  options: English4bU2RoundOptions = {}
): English4bU2Stage2Question[] {
  const rng = options.rng ?? Math.random;
  const direct = drawFreshItems({
    deckKey: 'g4s2_english_u2_stage2_direct',
    pool: STAGE2_DIRECT_BUCKET,
    getId: (q) => q.id,
    count: 1,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  const dropE = drawFreshItems({
    deckKey: 'g4s2_english_u2_stage2_drop_e',
    pool: STAGE2_DROP_E_BUCKET,
    getId: (q) => q.id,
    count: 1,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  const doubleEnd = drawFreshItems({
    deckKey: 'g4s2_english_u2_stage2_double_end',
    pool: STAGE2_DOUBLE_END_BUCKET,
    getId: (q) => q.id,
    count: 1,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  const mixed = drawFreshItems({
    deckKey: 'g4s2_english_u2_stage2_mixed',
    pool: STAGE2_MIXED_BUCKET,
    getId: (q) => q.id,
    count: 1,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });

  const combined = shuffleArray([...direct, ...dropE, ...doubleEnd, ...mixed], rng);
  return combined.map((q) => ({
    ...q,
    options: shuffleArray(q.options, rng) as English4bU2Stage2Question['options'],
  }));
}

/* ============================================================================
 * 關卡 3【ng／nk 灌籃】：純聽辨 -ng（雲朵鼻音）vs -nk（清脆尾音）
 * 6 個 -ng ＋ 6 個 -nk（總題庫 12 題），每輪各抽 2 題 ＝ 4 題，相鄰輪 0 重複
 * ========================================================================== */

export interface English4bU2Stage3Question {
  id: string;
  signature: string;
  word: string;
  stem: string;
  ending: PhonicsEndingKind;
  zhMeaning: string;
  /** 左籃框（-ng）參考範例字（保證絕不等於本題目標字，避免任何聯想破梗） */
  ngCueExample: string;
  /** 右籃框（-nk）參考範例字（保證絕不等於本題目標字） */
  nkCueExample: string;
  wrongHint: string;
  successSummary: string;
}

export const STAGE3_NG_POOL: readonly English4bU2Stage3Question[] = [
  {
    id: 'eng4b_u2_s3_ng_sing',
    signature: 'eng4b_u2_s3_ng_sing',
    word: 'sing',
    stem: 'si',
    ending: 'ng',
    zhMeaning: '唱歌',
    ngCueExample: 'song',
    nkCueExample: 'pink',
    wrongHint: '再切換右上角「🐢 慢速」聽一次尾音：這個字結尾像雲朵般柔和滑出，沒有清脆的輕音 k 喔！',
    successSummary: '空心灌籃！sing（唱歌）尾音是圓潤柔和的 -ng 雲朵鼻音！',
  },
  {
    id: 'eng4b_u2_s3_ng_king',
    signature: 'eng4b_u2_s3_ng_king',
    word: 'king',
    stem: 'ki',
    ending: 'ng',
    zhMeaning: '國王',
    ngCueExample: 'sing',
    nkCueExample: 'pink',
    wrongHint: '小心別被開頭的 k 音騙了喔！請專心聽「最後一個尾音」，最後沒有彈出輕音 k。',
    successSummary: '王者灌籃！king（國王）尾音是柔和綿長的 -ng 雲朵鼻音！',
  },
  {
    id: 'eng4b_u2_s3_ng_song',
    signature: 'eng4b_u2_s3_ng_song',
    word: 'song',
    stem: 'so',
    ending: 'ng',
    zhMeaning: '歌曲',
    ngCueExample: 'sing',
    nkCueExample: 'pink',
    wrongHint: '再聽一次尾音看看！結束時氣流從鼻腔柔柔散開，沒有突然停住彈出 k 音喔。',
    successSummary: '美妙進框！song（歌曲）尾音是圓潤的 -ng 雲朵鼻音！',
  },
  {
    id: 'eng4b_u2_s3_ng_wing',
    signature: 'eng4b_u2_s3_ng_wing',
    word: 'wing',
    stem: 'wi',
    ending: 'ng',
    zhMeaning: '翅膀',
    ngCueExample: 'sing',
    nkCueExample: 'pink',
    wrongHint: '試試右上角慢速 0.65 再聽一遍！這個字尾音滑順不乾脆，沒有額外的輕音 k。',
    successSummary: '展翅灌籃！wing（翅膀）尾音是柔和的 -ng 雲朵鼻音！',
  },
  {
    id: 'eng4b_u2_s3_ng_ring',
    signature: 'eng4b_u2_s3_ng_ring',
    word: 'ring',
    stem: 'ri',
    ending: 'ng',
    zhMeaning: '戒指／鈴響',
    ngCueExample: 'sing',
    nkCueExample: 'pink',
    wrongHint: '仔細聽字尾的共鳴：聲音像鈴聲嗡嗡延續，並沒有清脆的 k 收尾喔！',
    successSummary: '清亮灌籃！ring（戒指／鈴響）尾音是圓潤的 -ng 雲朵鼻音！',
  },
  {
    id: 'eng4b_u2_s3_ng_long',
    signature: 'eng4b_u2_s3_ng_long',
    word: 'long',
    stem: 'lo',
    ending: 'ng',
    zhMeaning: '長的',
    ngCueExample: 'sing',
    nkCueExample: 'pink',
    wrongHint: '按慢速再聽一次字尾：這個字尾音平順柔和地結束，沒有輕敲一下的 k 音喔！',
    successSummary: '長射灌籃！long（長的）尾音是柔和延展的 -ng 雲朵鼻音！',
  },
];

export const STAGE3_NK_POOL: readonly English4bU2Stage3Question[] = [
  {
    id: 'eng4b_u2_s3_nk_pink',
    signature: 'eng4b_u2_s3_nk_pink',
    word: 'pink',
    stem: 'pi',
    ending: 'nk',
    zhMeaning: '粉紅色',
    ngCueExample: 'sing',
    nkCueExample: 'dunk',
    wrongHint: '切換右上角「🐢 慢速」再聽最後 0.5 秒！鼻音後面是不是多了一聲清脆的輕音 k？',
    successSummary: '擦板灌籃！pink（粉紅色）尾音帶有清脆的 -nk 輕音 k！',
  },
  {
    id: 'eng4b_u2_s3_nk_sink',
    signature: 'eng4b_u2_s3_nk_sink',
    word: 'sink',
    stem: 'si',
    ending: 'nk',
    zhMeaning: '洗手台',
    ngCueExample: 'song',
    nkCueExample: 'pink',
    wrongHint: '和雲朵鼻音比比看：這個字最後會輕輕彈出一個清脆的 k 收尾，再聽一次！',
    successSummary: '清脆灌籃！sink（洗手台）尾音最後收在清脆的 -nk！',
  },
  {
    id: 'eng4b_u2_s3_nk_bank',
    signature: 'eng4b_u2_s3_nk_bank',
    word: 'bank',
    stem: 'ba',
    ending: 'nk',
    zhMeaning: '銀行',
    ngCueExample: 'sing',
    nkCueExample: 'pink',
    wrongHint: '把注意力放到字的最尾巴：鼻音之後有一個乾脆短促的 k 音，再按小喇叭聽聽看！',
    successSummary: '穩穩灌籃！bank（銀行）尾音是乾脆有力的 -nk！',
  },
  {
    id: 'eng4b_u2_s3_nk_wink',
    signature: 'eng4b_u2_s3_nk_wink',
    word: 'wink',
    stem: 'wi',
    ending: 'nk',
    zhMeaning: '眨眼',
    ngCueExample: 'sing',
    nkCueExample: 'pink',
    wrongHint: '用慢速再聽一次字尾！結束時有一個小小、清脆的 k 聲停頓喔！',
    successSummary: '帥氣灌籃！wink（眨眼）尾音是清脆收尾的 -nk！',
  },
  {
    id: 'eng4b_u2_s3_nk_dunk',
    signature: 'eng4b_u2_s3_nk_dunk',
    word: 'dunk',
    stem: 'du',
    ending: 'nk',
    zhMeaning: '灌籃',
    ngCueExample: 'sing',
    nkCueExample: 'pink',
    wrongHint: '這個字聽起來像籃球俐落扣進籃框！再聽最後一瞬間那個清脆的 k 音。',
    successSummary: '招牌灌籃！dunk（灌籃）尾音正是俐落清脆的 -nk！',
  },
  {
    id: 'eng4b_u2_s3_nk_link',
    signature: 'eng4b_u2_s3_nk_link',
    word: 'link',
    stem: 'li',
    ending: 'nk',
    zhMeaning: '連結',
    ngCueExample: 'sing',
    nkCueExample: 'pink',
    wrongHint: '再切換慢速聽字尾：鼻音後緊接著一聲清脆的輕音 k，不是柔和雲朵收尾喔！',
    successSummary: '連線灌籃！link（連結）尾音最後有清脆的 -nk！',
  },
];

export const STAGE3_PHONICS_POOL: readonly English4bU2Stage3Question[] = [
  ...STAGE3_NG_POOL,
  ...STAGE3_NK_POOL,
];

export function evaluateStage3Hoop(
  question: English4bU2Stage3Question,
  selectedHoop: PhonicsEndingKind | null
): English4bU2Evaluation {
  if (!selectedHoop) {
    return {
      passed: false,
      feedbackText: '請先點擊小喇叭聽英文單字尾音，再選擇要灌進哪一個籃框喔！',
    };
  }
  if (selectedHoop === question.ending) {
    return {
      passed: true,
      feedbackText: question.successSummary,
    };
  }
  return {
    passed: false,
    feedbackText: question.wrongHint,
    misconceptionTag: 'eng4b_u2_phonics_ng_nk_end',
  };
}

export function generateEnglish4bU2Stage3Round(
  options: English4bU2RoundOptions = {}
): English4bU2Stage3Question[] {
  const rng = options.rng ?? Math.random;
  const ngPicked = drawFreshItems({
    deckKey: 'g4s2_english_u2_stage3_ng',
    pool: STAGE3_NG_POOL,
    getId: (q) => q.id,
    count: 2,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  const nkPicked = drawFreshItems({
    deckKey: 'g4s2_english_u2_stage3_nk',
    pool: STAGE3_NK_POOL,
    getId: (q) => q.id,
    count: 2,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return shuffleArray([...ngPicked, ...nkPicked], rng);
}

/* ============================================================================
 * 關卡 4【賽前視訊連線】：完整視訊對話配對（you→I'm、he→He's、she→She's、they→They're ＋ 60–100）
 * 題庫 10 題，每輪抽 4 題，相鄰輪 0 重複
 * ========================================================================== */

export interface English4bU2Stage4Question {
  id: string;
  signature: string;
  badgeLabel: string;
  /** 隊長英文提問（附手動小喇叭） */
  questionEn: string;
  /** 隊長提問中文情境（不含答案動作譯名，避免洩答） */
  scenarioNote: string;
  subjectPerspective: 'self' | 'boy' | 'girl' | 'pair';
  action: ActionVerbId;
  jerseyNumber: JerseyNumber;
  /** 是否在答句中結合球衣背號英文數字線索 */
  includesNumberClue: boolean;
  /** 答對後供手動朗讀的純英文正確答句 */
  correctReplyEn: string;
  dialogueZhSummary: string;
  successSummary: string;
  options: [
    English4bU2ChoiceOption,
    English4bU2ChoiceOption,
    English4bU2ChoiceOption,
    English4bU2ChoiceOption,
  ];
}

export const STAGE4_DIALOGUE_POOL: readonly English4bU2Stage4Question[] = [
  {
    id: 'eng4b_u2_s4_q01',
    signature: 'eng4b_u2_s4_q01',
    badgeLabel: '問 you 答 I\'m',
    questionEn: 'What are you doing?',
    scenarioNote: '星狐隊長直接視訊問「你」正在做什麼，看看自己的畫面回答吧！',
    subjectPerspective: 'self',
    action: 'reading',
    jerseyNumber: 60,
    includesNumberClue: false,
    correctReplyEn: "I'm reading.",
    dialogueZhSummary: '「你正在做什麼？」「我正在閱讀。」',
    successSummary: '連線完美！問 What are you doing? 要改用 I\'m 回答：I\'m reading.',
    options: [
      { key: 'a', label: "I'm reading.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "He's reading.",
        isCorrect: false,
        hint: '動作看對了！可是隊長問的是「你」（you），回答自己要換成 I\'m 喔！',
        misconceptionTag: 'eng4b_u2_you_to_im_reply',
      },
      {
        key: 'c',
        label: "I'm cooking.",
        isCorrect: false,
        hint: '主詞 I\'m 答得很棒！再仔細看左側視訊畫面裡手上拿著的是書本還是鍋鏟？',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'd',
        label: 'I reading.',
        isCorrect: false,
        hint: '主詞和動作都抓到了，別忘了現在進行式要在 I 後面加上 be 動詞 \'m！',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
    ],
  },
  {
    id: 'eng4b_u2_s4_q02',
    signature: 'eng4b_u2_s4_q02',
    badgeLabel: '問 you 答 I\'m',
    questionEn: 'What are you doing?',
    scenarioNote: '隊長視訊打給身穿 70 號球衣的你，問你現在正在做什麼！',
    subjectPerspective: 'self',
    action: 'writing',
    jerseyNumber: 70,
    includesNumberClue: true,
    correctReplyEn: "I'm number seventy. I'm writing.",
    dialogueZhSummary: '「你正在做什麼？」「我是 70 號。我正在寫字。」',
    successSummary: '回報超清楚！問 you 答 I\'m，70 號是 seventy，完整回應超棒！',
    options: [
      { key: 'a', label: "I'm number seventy. I'm writing.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "I'm number sixty. I'm writing.",
        isCorrect: false,
        hint: 'I\'m writing. 完全正確，但看看你的球衣號碼是 70，不是 sixty（60）喔！',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
      {
        key: 'c',
        label: "She's number seventy. She's writing.",
        isCorrect: false,
        hint: '數字和動作都對，但隊長直接問你 What are you doing?，要回答 I\'m 喔！',
        misconceptionTag: 'eng4b_u2_you_to_im_reply',
      },
      {
        key: 'd',
        label: "I'm number seventy. I'm eating.",
        isCorrect: false,
        hint: '背號 70（seventy）對了，再看畫面裡你手上的鉛筆和筆記本是哪個動作！',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
    ],
  },
  {
    id: 'eng4b_u2_s4_q03',
    signature: 'eng4b_u2_s4_q03',
    badgeLabel: '男隊員即時回報',
    questionEn: "What's he doing?",
    scenarioNote: '隊長看到鏡頭裡 80 號男隊員的畫面，問他正在做什麼！',
    subjectPerspective: 'boy',
    action: 'running',
    jerseyNumber: 80,
    includesNumberClue: true,
    correctReplyEn: "He's number eighty. He's running.",
    dialogueZhSummary: '「他正在做什麼？」「他是 80 號。他正在跑步。」',
    successSummary: '主詞背號全對！問 he 答 He\'s，80 是 eighty，He\'s running.',
    options: [
      { key: 'a', label: "He's number eighty. He's running.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "She's number eighty. She's running.",
        isCorrect: false,
        hint: '80 號和動作都對，但隊長問的是男隊員 What\'s he doing?，不能用 She\'s 回答喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
      {
        key: 'c',
        label: "He's number ninety. He's running.",
        isCorrect: false,
        hint: '主詞和動作很棒，但畫面上的背號是 80，不是 ninety（90）喔！',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
      {
        key: 'd',
        label: "He's number eighty. He's sleeping.",
        isCorrect: false,
        hint: '背號 80 對了！再看看畫面裡這位隊員正在球場衝刺，不是在睡覺喔。',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
    ],
  },
  {
    id: 'eng4b_u2_s4_q04',
    signature: 'eng4b_u2_s4_q04',
    badgeLabel: '女隊員即時回報',
    questionEn: "What's she doing?",
    scenarioNote: '隊長切換到 90 號女隊員的鏡頭，問她正在做什麼！',
    subjectPerspective: 'girl',
    action: 'cooking',
    jerseyNumber: 90,
    includesNumberClue: true,
    correctReplyEn: "She's number ninety. She's cooking.",
    dialogueZhSummary: '「她正在做什麼？」「她是 90 號。她正在煮飯。」',
    successSummary: '答得超流利！問 she 答 She\'s，90 是 ninety，She\'s cooking.',
    options: [
      { key: 'a', label: "She's number ninety. She's cooking.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "He's number ninety. He's cooking.",
        isCorrect: false,
        hint: '背號和動作對了，但隊長問的是女隊員 What\'s she doing?，主詞要換成 She\'s 喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
      {
        key: 'c',
        label: "She's number seventy. She's cooking.",
        isCorrect: false,
        hint: '女隊員和動作都對，再看一眼球衣上的數字是 90，不是 seventy（70）！',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
      {
        key: 'd',
        label: "She's number ninety. She's reading.",
        isCorrect: false,
        hint: '90 號找對了！再看畫面裡她戴著圍裙拿鍋鏟，不是拿書本喔。',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
    ],
  },
  {
    id: 'eng4b_u2_s4_q05',
    signature: 'eng4b_u2_s4_q05',
    badgeLabel: '雙人組連線回報',
    questionEn: 'What are they doing?',
    scenarioNote: '鏡頭照到兩位穿著 100 號球衣的搭檔，隊長問他們正在做什麼！',
    subjectPerspective: 'pair',
    action: 'singing',
    jerseyNumber: 100,
    includesNumberClue: false,
    correctReplyEn: "They're singing.",
    dialogueZhSummary: '「他們正在做什麼？」「他們正在唱歌。」',
    successSummary: '合聲滿分！問 What are they doing? 要用複數主詞回答 They\'re singing.',
    options: [
      { key: 'a', label: "They're singing.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "He's singing.",
        isCorrect: false,
        hint: '動作看對了，但鏡頭裡有兩位隊員，隊長問的是複數 they，要用 They\'re 回答喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
      {
        key: 'c',
        label: "They're sleeping.",
        isCorrect: false,
        hint: '複數主詞 They\'re 答對了，再看畫面裡飄出的音符與麥克風是什麼動作！',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'd',
        label: 'They singing.',
        isCorrect: false,
        hint: 'They 和 singing 都對了，別忘了在中間加上 be 動詞縮寫 \'re 喔！',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
    ],
  },
  {
    id: 'eng4b_u2_s4_q06',
    signature: 'eng4b_u2_s4_q06',
    badgeLabel: '男隊員即時回報',
    questionEn: "What's he doing?",
    scenarioNote: '中場休息時間，鏡頭拍到 60 號男隊員的畫面，隊長問他正在做什麼！',
    subjectPerspective: 'boy',
    action: 'eating',
    jerseyNumber: 60,
    includesNumberClue: true,
    correctReplyEn: "He's number sixty. He's eating.",
    dialogueZhSummary: '「他正在做什麼？」「他是 60 號。他正在吃東西。」',
    successSummary: '能量補給完成！60 是 sixty，男隊員回答 He\'s eating.',
    options: [
      { key: 'a', label: "He's number sixty. He's eating.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "He's number eighty. He's eating.",
        isCorrect: false,
        hint: '動作與主詞對了，但球衣數字是 60，不是 eighty（80）喔！',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
      {
        key: 'c',
        label: "I'm number sixty. I'm eating.",
        isCorrect: false,
        hint: '隊長問的是鏡頭裡的男隊員 What\'s he doing?，不是問你，主詞要用 He\'s 喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
      {
        key: 'd',
        label: "He's number sixty. He's writing.",
        isCorrect: false,
        hint: '60 號（sixty）選對了！再看畫面裡他端著餐碗，不是在寫作業喔。',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
    ],
  },
  {
    id: 'eng4b_u2_s4_q07',
    signature: 'eng4b_u2_s4_q07',
    badgeLabel: '女隊員即時回報',
    questionEn: "What's she doing?",
    scenarioNote: '計分板亮起 100 分！鏡頭照到 100 號女隊員，隊長問她正在做什麼！',
    subjectPerspective: 'girl',
    action: 'swimming',
    jerseyNumber: 100,
    includesNumberClue: true,
    correctReplyEn: "She's number one hundred. She's swimming.",
    dialogueZhSummary: '「她正在做什麼？」「她是 100 號。她正在游泳。」',
    successSummary: '滿分表現！100 是 one hundred，女隊員主詞與動作全對！',
    options: [
      { key: 'a', label: "She's number one hundred. She's swimming.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "She's number ninety. She's swimming.",
        isCorrect: false,
        hint: '主詞與動作都對了，但畫面上的背號是三位數 100，不是 ninety（90）喔！',
        misconceptionTag: 'eng4b_u2_number_60_100',
      },
      {
        key: 'c',
        label: "They're number one hundred. They're swimming.",
        isCorrect: false,
        hint: '畫面裡只有一位女隊員，隊長問的是 she，應該用 She\'s 回答喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
      {
        key: 'd',
        label: "She's number one hundred. She's cooking.",
        isCorrect: false,
        hint: '100 號（one hundred）答對了！再看畫面裡的水花與蛙鏡是哪個動作！',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
    ],
  },
  {
    id: 'eng4b_u2_s4_q08',
    signature: 'eng4b_u2_s4_q08',
    badgeLabel: '問 you 答 I\'m',
    questionEn: 'What are you doing?',
    scenarioNote: '賽前彩繪海報時間！隊長問「你」正在做什麼，看畫面回答吧！',
    subjectPerspective: 'self',
    action: 'drawing',
    jerseyNumber: 80,
    includesNumberClue: false,
    correctReplyEn: "I'm drawing.",
    dialogueZhSummary: '「你正在做什麼？」「我正在畫畫。」',
    successSummary: '創意滿點！問 What are you doing? 回答自己要說 I\'m drawing.',
    options: [
      { key: 'a', label: "I'm drawing.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "You're drawing.",
        isCorrect: false,
        hint: '隊長問你 What are you doing? 時，回答自己不能照抄 You\'re，要改說 I\'m 喔！',
        misconceptionTag: 'eng4b_u2_you_to_im_reply',
      },
      {
        key: 'c',
        label: "I'm sleeping.",
        isCorrect: false,
        hint: 'I\'m 切換得很好！再看畫面裡拿著調色盤和畫筆的是哪一個動作。',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'd',
        label: "They're drawing.",
        isCorrect: false,
        hint: '隊長正在一對一問你本人，回答自己要使用 I\'m 喔！',
        misconceptionTag: 'eng4b_u2_you_to_im_reply',
      },
    ],
  },
  {
    id: 'eng4b_u2_s4_q09',
    signature: 'eng4b_u2_s4_q09',
    badgeLabel: '雙人組連線回報',
    questionEn: 'What are they doing?',
    scenarioNote: '場邊兩位隊員正在加油打氣，隊長問他們正在做什麼！',
    subjectPerspective: 'pair',
    action: 'clapping',
    jerseyNumber: 70,
    includesNumberClue: false,
    correctReplyEn: "They're clapping.",
    dialogueZhSummary: '「他們正在做什麼？」「他們正在拍手。」',
    successSummary: '啦啦隊滿分！問 they 答 They\'re，完整句是 They\'re clapping.',
    options: [
      { key: 'a', label: "They're clapping.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "She's clapping.",
        isCorrect: false,
        hint: '拍手動作對了，但隊長問的是兩位隊員 they，要用複數 They\'re 回答喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
      {
        key: 'c',
        label: "They're running.",
        isCorrect: false,
        hint: 'They\'re 選對了！再看畫面裡兩位隊員舉起雙手互相拍掌的動作。',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'd',
        label: 'They clapping.',
        isCorrect: false,
        hint: '主詞與動詞都對，但中間漏掉了 be 動詞縮寫 \'re 喔！',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
    ],
  },
  {
    id: 'eng4b_u2_s4_q10',
    signature: 'eng4b_u2_s4_q10',
    badgeLabel: '女隊員即時回報',
    questionEn: "What's she doing?",
    scenarioNote: '午休時間到了，鏡頭拍到 70 號女隊員安靜休息中，隊長問她正在做什麼！',
    subjectPerspective: 'girl',
    action: 'sleeping',
    jerseyNumber: 70,
    includesNumberClue: false,
    correctReplyEn: "She's sleeping.",
    dialogueZhSummary: '「她正在做什麼？」「她正在睡覺。」',
    successSummary: '輕聲回報過關！問 she 答 She\'s，完整句是 She\'s sleeping.',
    options: [
      { key: 'a', label: "She's sleeping.", isCorrect: true, hint: '' },
      {
        key: 'b',
        label: "He's sleeping.",
        isCorrect: false,
        hint: '動作看對了，但隊長問的是女隊員 What\'s she doing?，要回答 She\'s 喔！',
        misconceptionTag: 'eng4b_u2_pronoun_be_match',
      },
      {
        key: 'c',
        label: "She's eating.",
        isCorrect: false,
        hint: 'She\'s 主詞正確！看看畫面裡飄著 Zzz 枕頭圖示，她是正在休息睡覺喔。',
        misconceptionTag: 'eng4b_u2_action_meaning',
      },
      {
        key: 'd',
        label: 'She sleeping.',
        isCorrect: false,
        hint: '別忘記現在進行式需要 be 動詞，在 She 後面補上縮寫 \'s 吧！',
        misconceptionTag: 'eng4b_u2_missing_be_verb',
      },
    ],
  },
];

export function evaluateStage4Choice(
  question: English4bU2Stage4Question,
  selectedKey: string | null
): English4bU2Evaluation {
  if (!selectedKey) {
    return {
      passed: false,
      feedbackText: '請先點選一句回應隊長的英文句子，再按下確認送出喔！',
    };
  }
  const picked = question.options.find((o) => o.key === selectedKey);
  if (!picked) {
    return {
      passed: false,
      feedbackText: '找不到剛才選取的對話選項，請重新點選！',
    };
  }
  if (picked.isCorrect) {
    return {
      passed: true,
      feedbackText: question.successSummary,
    };
  }
  return {
    passed: false,
    feedbackText: picked.hint,
    misconceptionTag: picked.misconceptionTag,
  };
}

export function generateEnglish4bU2Stage4Round(
  options: English4bU2RoundOptions = {}
): English4bU2Stage4Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_english_u2_stage4',
    pool: STAGE4_DIALOGUE_POOL,
    getId: (q) => q.id,
    count: 4,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => ({
    ...q,
    options: shuffleArray(q.options, rng) as English4bU2Stage4Question['options'],
  }));
}

/* ============================================================================
 * 關卡 5【球社總動員破案】：跨單元整合（U1 居家空間＋U2 動作＋60–100 背號＋-ng／-nk）
 * - 6 組 CausalDomino 模板（每輪抽 2 題）
 * - 6 組 ContradictionCourt 模板（每輪抽 1 題，全數通過雙見證世界驗證）
 * - 每輪固定 3 題：[骨牌 1, 法庭 1, 骨牌 2]，保證兩款思維遊戲每輪登場且相鄰輪 0 重複
 * ========================================================================== */

export interface Stage5DominoTemplate {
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
  /** 骨牌完成後可供孩子點擊聆聽的純英文完整句 */
  solvedAudioText: string;
}

export const STAGE5_DOMINO_TEMPLATES: readonly Stage5DominoTemplate[] = [
  {
    templateId: 'eng4b_u2_domino_01',
    chainBadge: '球社推理骨牌',
    chainTitle: '70 號隊員廚房香味連線案',
    orderedSteps: [
      {
        id: 's1',
        tag: '畫面線索',
        text: '視訊畫面看見 70 號男隊員站在廚房（kitchen）爐台前拿著鍋鏟。',
      },
      {
        id: 's2',
        tag: '隊長提問',
        text: '星狐隊長對著螢幕發問：What\'s he doing?',
      },
      {
        id: 's3',
        tag: '規則拆解',
        text: '原形 cook 直接加 -ing 變成 cooking，男隊員搭配 He\'s，70 唸作 seventy。',
      },
      {
        id: 's4',
        tag: '英文回報',
        text: '完成雙線索回報：Number seventy is in the kitchen. He\'s cooking.',
      },
    ],
    slotHints: [
      '先找「在廚房裡看見 70 號男隊員拿鍋鏟」這張現場畫面線索放在最前面喔！',
      '看到現場畫面後，接下來是星狐隊長提出英文問句 What\'s he doing?。',
      '聽到提問後，要先運用 cook 加 -ing 與 He\'s、seventy 的規則拆解！',
      '最後一步才是送出完整的英文雙線索回報句喔！',
    ],
    summaryText: '推理滿分！看見廚房裡的 70 號男隊員 → 隊長發問 → 確認 cooking 與 He\'s → 完成英文回報！',
    solvedAudioText: "Number seventy is in the kitchen. He's cooking.",
  },
  {
    templateId: 'eng4b_u2_domino_02',
    chainBadge: '球社推理骨牌',
    chainTitle: '80 號隊員臥室戰術筆記案',
    orderedSteps: [
      {
        id: 's1',
        tag: '畫面線索',
        text: '鏡頭拍到 80 號女隊員坐在臥室（bedroom）書桌前拿鉛筆寫筆記。',
      },
      {
        id: 's2',
        tag: '隊長提問',
        text: '星狐隊長切換鏡頭發問：What\'s she doing?',
      },
      {
        id: 's3',
        tag: '規則拆解',
        text: '原形 write 字尾有不發音 e，先去 e 再加 -ing 變成 writing，女隊員用 She\'s。',
      },
      {
        id: 's4',
        tag: '英文回報',
        text: '送出完整回報：Number eighty is in the bedroom. She\'s writing.',
      },
    ],
    slotHints: [
      '先放「80 號女隊員在臥室書桌前拿筆」的現場畫面線索！',
      '看見畫面之後，接著輪到隊長發問 What\'s she doing? 喔。',
      '再把「write 去 e 加 -ing 變成 writing、配 She\'s」的拼字拆解放進第三格！',
      '最後一步把完整英文回報句拼上就大功告成！',
    ],
    summaryText: '去 e 魔法與空間定位全通！80 號（eighty）女隊員在臥室裡 She\'s writing.',
    solvedAudioText: "Number eighty is in the bedroom. She's writing.",
  },
  {
    templateId: 'eng4b_u2_domino_03',
    chainBadge: '球社推理骨牌',
    chainTitle: '90 號隊員院子衝刺暖身案',
    orderedSteps: [
      {
        id: 's1',
        tag: '畫面線索',
        text: '戶外鏡頭拍到 90 號男隊員在院子（yard）裡邁開步伐往前奔跑。',
      },
      {
        id: 's2',
        tag: '隊長提問',
        text: '隊長確認戶外畫面後提問：What\'s he doing?',
      },
      {
        id: 's3',
        tag: '規則拆解',
        text: '原形 run 是短母音加單子音，先重複 n 再加 -ing 成 running，90 是 ninety。',
      },
      {
        id: 's4',
        tag: '英文回報',
        text: '完成總部回報：Number ninety is in the yard. He\'s running.',
      },
    ],
    slotHints: [
      '先找出「90 號男隊員在院子裡往前奔跑」這張最初的現場畫面線索！',
      '第二格放入隊長看到畫面後的英文提問 What\'s he doing?。',
      '第三格放入 run 重複字尾 n 變 running 與 ninety 的規則拆解！',
      '第四格放上完整的英文回報句就完成連鎖推倒！',
    ],
    summaryText: '節奏超流暢！院子（yard）裡的 90 號（ninety）男隊員：He\'s running.',
    solvedAudioText: "Number ninety is in the yard. He's running.",
  },
  {
    templateId: 'eng4b_u2_domino_04',
    chainBadge: '球社推理骨牌',
    chainTitle: '60 號隊員客廳練唱隊歌案',
    orderedSteps: [
      {
        id: 's1',
        tag: '畫面線索',
        text: '身穿 60 號球衣的你正在客廳（living room）拿著麥克風練唱隊歌。',
      },
      {
        id: 's2',
        tag: '隊長提問',
        text: '星狐隊長直接視訊問你：What are you doing?',
      },
      {
        id: 's3',
        tag: '規則拆解',
        text: '問 you 要換成 I\'m 回答，sing 尾音是雲朵鼻音 -ng，直接加 -ing 成 singing。',
      },
      {
        id: 's4',
        tag: '英文回報',
        text: '對著麥克風回答：I\'m number sixty. I\'m singing in the living room.',
      },
    ],
    slotHints: [
      '先放「60 號的你在客廳拿麥克風練唱」這個現場情境！',
      '接下來是星狐隊長直接視訊問你：What are you doing?。',
      '第三格放入「問 you 答 I\'m、sing 直接加 -ing 成 singing」的規則思考！',
      '最後一格放上你用 I\'m 說出的完整英文回答句！',
    ],
    summaryText: '主詞轉換與發音全對！問 What are you doing? → I\'m singing in the living room.',
    solvedAudioText: "I'm number sixty. I'm singing in the living room.",
  },
  {
    templateId: 'eng4b_u2_domino_05',
    chainBadge: '球社推理骨牌',
    chainTitle: '100 號雙人組泳池特訓案',
    orderedSteps: [
      {
        id: 's1',
        tag: '畫面線索',
        text: '鏡頭轉向中庭泳池，兩位 100 號隊員正戴著蛙鏡在水裡划水。',
      },
      {
        id: 's2',
        tag: '隊長提問',
        text: '隊長看著雙人視訊畫面問：What are they doing?',
      },
      {
        id: 's3',
        tag: '規則拆解',
        text: '兩位隊員要用複數 They\'re，swim 重複字尾 m 變 swimming，100 是 one hundred。',
      },
      {
        id: 's4',
        tag: '英文回報',
        text: '完成複數回報：They\'re number one hundred. They\'re swimming.',
      },
    ],
    slotHints: [
      '第一格先放「兩位 100 號隊員在泳池划水」的視訊現場線索！',
      '看到兩位隊員之後，第二格是隊長提問 What are they doing?。',
      '第三格放入複數主詞 They\'re、swim 重複 m 與 one hundred 的拆解！',
      '最後放入完整的複數英文回報句就過關囉！',
    ],
    summaryText: '水花四濺的滿分推理！兩位 100 號（one hundred）隊員：They\'re swimming.',
    solvedAudioText: "They're number one hundred. They're swimming.",
  },
  {
    templateId: 'eng4b_u2_domino_06',
    chainBadge: '球社推理骨牌',
    chainTitle: '賽後餐廳補充能量連線案',
    orderedSteps: [
      {
        id: 's1',
        tag: '畫面線索',
        text: '賽後鏡頭拍到兩位隊員坐在餐廳（dining room）餐桌旁端著飯碗。',
      },
      {
        id: 's2',
        tag: '隊長提問',
        text: '隊長關心大家的餐桌狀況並提問：What are they doing?',
      },
      {
        id: 's3',
        tag: '規則拆解',
        text: '兩位隊員搭配複數 They\'re，原形 eat 直接加上 -ing 變成 eating。',
      },
      {
        id: 's4',
        tag: '英文回報',
        text: '送出完整餐廳回報：They\'re eating in the dining room.',
      },
    ],
    slotHints: [
      '先把「兩位隊員在餐廳餐桌旁端著飯碗」的畫面線索放在第一格！',
      '接著放入隊長發問 What are they doing? 的視訊提問。',
      '第三格放入 They\'re 與 eat 直接加 -ing 變成 eating 的規則拆解！',
      '最後放上完整的餐廳英文回報句就推倒成功！',
    ],
    summaryText: '跨單元整合滿分！餐廳（dining room）裡的兩位隊員：They\'re eating in the dining room.',
    solvedAudioText: "They're eating in the dining room.",
  },
];

export const STAGE5_DOMINO_SOLVED_AUDIO: Readonly<Record<string, string>> = Object.fromEntries(
  STAGE5_DOMINO_TEMPLATES.map((tpl) => [tpl.templateId, tpl.solvedAudioText])
);

type CourtBoolWorld = Record<string, boolean>;

interface Stage5CourtClueSpec<TWorld> {
  id: string;
  text: string;
  satisfies: (world: TWorld) => boolean;
}

export interface Stage5CourtTemplate<TWorld = CourtBoolWorld> {
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  rawClues: readonly [
    Stage5CourtClueSpec<TWorld>,
    Stage5CourtClueSpec<TWorld>,
    Stage5CourtClueSpec<TWorld>,
    Stage5CourtClueSpec<TWorld>,
  ];
  conflictPair: [string, string];
  rawReasons: readonly [ContradictionReason, ContradictionReason, ContradictionReason];
  resolutionSummary: string;
  /** 破案後才提供手動小喇叭聆聽的正確純英文示範句 */
  solvedAudioText: string;
  worldWithFirst: TWorld;
  worldWithSecond: TWorld;
  sampleWorlds: readonly TWorld[];
}

function buildBoolWorlds(keys: readonly string[]): CourtBoolWorld[] {
  const total = 1 << keys.length;
  const worlds: CourtBoolWorld[] = [];
  for (let mask = 0; mask < total; mask += 1) {
    const w: CourtBoolWorld = {};
    for (let i = 0; i < keys.length; i += 1) {
      w[keys[i]] = Boolean((mask >> i) & 1);
    }
    worlds.push(w);
  }
  return worlds;
}

export const STAGE5_COURT_TEMPLATES: readonly Stage5CourtTemplate<CourtBoolWorld>[] = [
  {
    templateId: 'eng4b_u2_court_01',
    caseBadge: '球社矛盾法庭',
    caseTitle: '視訊問答主詞打架案',
    rawClues: [
      {
        id: 'c1',
        text: '隊長直接問你 What are you doing? 時，回答自己應該改用 I\'m，說成 I\'m reading.',
        satisfies: (w) => Boolean(w.replyWithIm),
      },
      {
        id: 'c2',
        text: '隊長直接問你 What are you doing? 時，回答自己不可以改用 I\'m，必須說成 He\'s reading.',
        satisfies: (w) => !w.replyWithIm,
      },
      {
        id: 'c3',
        text: '客廳的英文是 living room，閱讀的進行式是 reading。',
        satisfies: (w) => Boolean(w.roomAndRead),
      },
      {
        id: 'c4',
        text: '詢問單一男隊員正在做什麼時，英文問句是 What\'s he doing?',
        satisfies: (w) => Boolean(w.askHePattern),
      },
    ],
    conflictPair: ['c1', 'c2'],
    rawReasons: [
      {
        id: 'r1',
        text: '別人問 What are you doing? 時要改用 I\'m 回答自己，不可能必須用 He\'s 回答自己，兩張說法互相衝突！',
        isCorrect: true,
      },
      {
        id: 'r2',
        text: '客廳不是 living room，所以空間單字那張卡片不成立。',
        isCorrect: false,
      },
      {
        id: 'r3',
        text: '問男隊員不能用 What\'s he doing?，所以問句那張互相打架。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '抓到矛盾！問 What are you doing? 時回答自己一定要換成 I\'m，說成 I\'m reading.',
    solvedAudioText: "What are you doing? I'm reading in the living room.",
    worldWithFirst: { replyWithIm: true, roomAndRead: true, askHePattern: true },
    worldWithSecond: { replyWithIm: false, roomAndRead: true, askHePattern: true },
    sampleWorlds: buildBoolWorlds(['replyWithIm', 'roomAndRead', 'askHePattern']),
  },
  {
    templateId: 'eng4b_u2_court_02',
    caseBadge: '球社矛盾法庭',
    caseTitle: 'write 變身去 e 拼字案',
    rawClues: [
      {
        id: 'c1',
        text: '原形動詞 write 字尾有不發音的 e，變身現在進行式要先去 e 再加 -ing，寫成 writing。',
        satisfies: (w) => Boolean(w.writeDropsE),
      },
      {
        id: 'c2',
        text: '原形動詞 write 變身現在進行式不能去 e，一定要保留 e 寫成 writeing 才正確。',
        satisfies: (w) => !w.writeDropsE,
      },
      {
        id: 'c3',
        text: '臥室的英文是 bedroom，70 號球衣的英文是 seventy。',
        satisfies: (w) => Boolean(w.bedroomSeventy),
      },
      {
        id: 'c4',
        text: '描述女隊員正在做某個動作時，句首可搭配 She\'s。',
        satisfies: (w) => Boolean(w.sheContraction),
      },
    ],
    conflictPair: ['c1', 'c2'],
    rawReasons: [
      {
        id: 'r1',
        text: 'write 變身現在進行式要先去不發音的 e 寫成 writing，和「保留 e 寫成 writeing」完全相反！',
        isCorrect: true,
      },
      {
        id: 'r2',
        text: '70 的英文不是 seventy，所以背號那張卡片互相衝突。',
        isCorrect: false,
      },
      {
        id: 'r3',
        text: '女隊員不可以用 She\'s 當開頭，所以主詞那張不合理。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '拼字破案！write 字尾的 e 不發音，加 -ing 前記得去 e 寫成 writing！',
    solvedAudioText: "She's writing in the bedroom.",
    worldWithFirst: { writeDropsE: true, bedroomSeventy: true, sheContraction: true },
    worldWithSecond: { writeDropsE: false, bedroomSeventy: true, sheContraction: true },
    sampleWorlds: buildBoolWorlds(['writeDropsE', 'bedroomSeventy', 'sheContraction']),
  },
  {
    templateId: 'eng4b_u2_court_03',
    caseBadge: '球社矛盾法庭',
    caseTitle: 'run 重複字尾檢驗案',
    rawClues: [
      {
        id: 'c1',
        text: '原形動詞 run 是短母音加單子音，變身現在進行式要重複字尾 n，拼成 running。',
        satisfies: (w) => Boolean(w.runDoublesN),
      },
      {
        id: 'c2',
        text: '原形動詞 run 變身現在進行式絕對不能重複 n，只能拼成 runing。',
        satisfies: (w) => !w.runDoublesN,
      },
      {
        id: 'c3',
        text: '院子的英文是 yard，男隊員跑步可以回報 He\'s running in the yard.',
        satisfies: (w) => Boolean(w.yardReport),
      },
      {
        id: 'c4',
        text: 'eat 和 sleep 變身現在進行式時直接加 -ing，成為 eating 與 sleeping。',
        satisfies: (w) => Boolean(w.directAddRule),
      },
    ],
    conflictPair: ['c1', 'c2'],
    rawReasons: [
      {
        id: 'r1',
        text: 'run 變身 V-ing 必須重複字尾 n 拼成 running，不可能同時又不能重複 n，兩張說法直接打架！',
        isCorrect: true,
      },
      {
        id: 'r2',
        text: 'eat 加 -ing 不能寫成 eating，所以直接加規則那張矛盾。',
        isCorrect: false,
      },
      {
        id: 'r3',
        text: 'yard 不是院子的英文，所以場地那張卡片不成立。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '重複字尾破案！run 是短母音加單子音，一定要雙寫 n 變成 running！',
    solvedAudioText: "He's running in the yard.",
    worldWithFirst: { runDoublesN: true, yardReport: true, directAddRule: true },
    worldWithSecond: { runDoublesN: false, yardReport: true, directAddRule: true },
    sampleWorlds: buildBoolWorlds(['runDoublesN', 'yardReport', 'directAddRule']),
  },
  {
    templateId: 'eng4b_u2_court_04',
    caseBadge: '球社矛盾法庭',
    caseTitle: 'ng 與 nk 灌籃分類案',
    rawClues: [
      {
        id: 'c1',
        text: 'pink 和 dunk 字尾最後都有清脆的輕音 k，應該投進 -nk 籃框。',
        satisfies: (w) => Boolean(w.pinkDunkAreNk),
      },
      {
        id: 'c2',
        text: 'pink 和 dunk 字尾完全沒有輕音 k，應該投進 -ng 雲朵鼻音籃框。',
        satisfies: (w) => !w.pinkDunkAreNk,
      },
      {
        id: 'c3',
        text: 'sing、king、song 屬於圓潤柔和的 -ng 鼻音家族。',
        satisfies: (w) => Boolean(w.singKingNg),
      },
      {
        id: 'c4',
        text: '切換慢速 0.65 朗讀英文單字，能幫助耳朵聽清字尾細節。',
        satisfies: (w) => Boolean(w.slowHelps),
      },
    ],
    conflictPair: ['c1', 'c2'],
    rawReasons: [
      {
        id: 'r1',
        text: 'pink 和 dunk 字尾都是 -nk 清脆尾音，不可能同時又屬於沒有 k 音的 -ng 籃框！',
        isCorrect: true,
      },
      {
        id: 'r2',
        text: 'sing 和 song 不屬於 -ng 家族，所以鼻音家族那張卡片錯了。',
        isCorrect: false,
      },
      {
        id: 'r3',
        text: '慢速 0.65 無法幫助聽清字尾，所以語速那張卡片互相衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '聽辨破案！pink 與 dunk 結尾都帶有清脆的 k 音，穩穩屬於 -nk 籃框！',
    solvedAudioText: 'pink, dunk',
    worldWithFirst: { pinkDunkAreNk: true, singKingNg: true, slowHelps: true },
    worldWithSecond: { pinkDunkAreNk: false, singKingNg: true, slowHelps: true },
    sampleWorlds: buildBoolWorlds(['pinkDunkAreNk', 'singKingNg', 'slowHelps']),
  },
  {
    templateId: 'eng4b_u2_court_05',
    caseBadge: '球社矛盾法庭',
    caseTitle: '球衣背號英文對照案',
    rawClues: [
      {
        id: 'c1',
        text: '80 號隊員的英文背號是 eighty，100 號的英文則是 one hundred。',
        satisfies: (w) => Boolean(w.eightyHundredRight),
      },
      {
        id: 'c2',
        text: '80 號隊員的英文背號是 sixty，100 號的英文則是 ninety。',
        satisfies: (w) => !w.eightyHundredRight,
      },
      {
        id: 'c3',
        text: '60 唸作 sixty，70 唸作 seventy，90 唸作 ninety。',
        satisfies: (w) => Boolean(w.otherNumbersOk),
      },
      {
        id: 'c4',
        text: '描述兩位以上隊員正在做動作時，開頭主詞可使用 They\'re。',
        satisfies: (w) => Boolean(w.theyPluralOk),
      },
    ],
    conflictPair: ['c1', 'c2'],
    rawReasons: [
      {
        id: 'r1',
        text: '80 是 eighty、100 是 one hundred，不可能同時變成 sixty 與 ninety，兩張背號卡衝突！',
        isCorrect: true,
      },
      {
        id: 'r2',
        text: '70 的英文不是 seventy，所以十位數對照那張卡片打架。',
        isCorrect: false,
      },
      {
        id: 'r3',
        text: '兩位隊員不能用 They\'re 表示，所以複數主詞那張不成立。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '背號破案！80 是 eighty、100 是 one hundred，sixty 是 60、ninety 是 90！',
    solvedAudioText: 'eighty, one hundred',
    worldWithFirst: { eightyHundredRight: true, otherNumbersOk: true, theyPluralOk: true },
    worldWithSecond: { eightyHundredRight: false, otherNumbersOk: true, theyPluralOk: true },
    sampleWorlds: buildBoolWorlds(['eightyHundredRight', 'otherNumbersOk', 'theyPluralOk']),
  },
  {
    templateId: 'eng4b_u2_court_06',
    caseBadge: '球社矛盾法庭',
    caseTitle: '廚房煮飯 be 動詞缺漏案',
    rawClues: [
      {
        id: 'c1',
        text: '表達「她正在廚房煮飯」要保留 be 動詞，完整寫成 She\'s cooking in the kitchen.',
        satisfies: (w) => Boolean(w.needsBeVerb),
      },
      {
        id: 'c2',
        text: '表達「她正在廚房煮飯」不能寫 be 動詞，一定要寫成 She cooking in the kitchen.',
        satisfies: (w) => !w.needsBeVerb,
      },
      {
        id: 'c3',
        text: '廚房的英文是 kitchen，cook 直接加 -ing 成為 cooking。',
        satisfies: (w) => Boolean(w.kitchenCookOk),
      },
      {
        id: 'c4',
        text: '餐廳的英文是 dining room，吃東西的現在進行式是 eating。',
        satisfies: (w) => Boolean(w.diningEatOk),
      },
    ],
    conflictPair: ['c1', 'c2'],
    rawReasons: [
      {
        id: 'r1',
        text: '現在進行式必須有 be 動詞接 V-ing（She\'s cooking），和「不能寫 be 動詞」完全矛盾！',
        isCorrect: true,
      },
      {
        id: 'r2',
        text: '廚房不是 kitchen，所以單字拼法那張卡片互相衝突。',
        isCorrect: false,
      },
      {
        id: 'r3',
        text: 'dining room 不是餐廳，所以餐廳那張卡片有錯。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '文法破案！現在進行式一定要有 be 動詞，完整句是 She\'s cooking in the kitchen.',
    solvedAudioText: "She's cooking in the kitchen.",
    worldWithFirst: { needsBeVerb: true, kitchenCookOk: true, diningEatOk: true },
    worldWithSecond: { needsBeVerb: false, kitchenCookOk: true, diningEatOk: true },
    sampleWorlds: buildBoolWorlds(['needsBeVerb', 'kitchenCookOk', 'diningEatOk']),
  },
];

export const STAGE5_COURT_TEMPLATES_FOR_AUDIT: readonly Stage5CourtTemplate<CourtBoolWorld>[] =
  STAGE5_COURT_TEMPLATES;

export const STAGE5_COURT_SOLVED_AUDIO: Readonly<Record<string, string>> = Object.fromEntries(
  STAGE5_COURT_TEMPLATES.map((tpl) => [tpl.templateId, tpl.solvedAudioText])
);

export const STAGE5_NEUTRAL_SPEAKERS = [
  '線索卡・70 號隊員',
  '線索卡・80 號隊員',
  '線索卡・90 號隊員',
  '線索卡・星狐裁判',
] as const;

function buildVerifiedCourtQuestion<TWorld>(
  tpl: Stage5CourtTemplate<TWorld>,
  rng: DeckRngFn,
  instanceSuffix: string
): ContradictionCourtQuestion {
  const predicates: WitnessCluePredicate<TWorld>[] = tpl.rawClues.map((c) => ({
    id: c.id,
    satisfies: c.satisfies,
  }));
  const witnessCheck = verifyUniqueContradictionWitness(
    predicates,
    tpl.conflictPair,
    tpl.worldWithFirst,
    tpl.worldWithSecond,
    tpl.sampleWorlds
  );
  if (!witnessCheck.valid) {
    throw new Error(
      `矛盾法庭題庫 ${tpl.templateId} 未通過雙見證世界驗證：${witnessCheck.errors.join('；')}`
    );
  }

  const built = buildShuffledContradictionQuestion({
    id: `${tpl.templateId}_${instanceSuffix}`,
    signature: tpl.templateId,
    templateId: tpl.templateId,
    caseBadge: tpl.caseBadge,
    caseTitle: tpl.caseTitle,
    rawClues: tpl.rawClues.map((c) => ({
      id: c.id,
      text: c.text,
    })),
    conflictPair: tpl.conflictPair,
    rawReasons: tpl.rawReasons,
    resolutionSummary: tpl.resolutionSummary,
    witnessVerified: witnessCheck.valid,
    rng,
  });

  const cluesWithNeutralSpeakers = built.clues.map((clue, idx) => ({
    ...clue,
    speaker: STAGE5_NEUTRAL_SPEAKERS[idx],
  })) as ContradictionCourtQuestion['clues'];

  return {
    ...built,
    clues: cluesWithNeutralSpeakers,
  };
}

export type English4bU2Stage5Task = CausalDominoQuestion | ContradictionCourtQuestion;

/**
 * 關卡 5【球社總動員破案】每輪固定 3 題：
 * - 2 題 4 步因果骨牌（6 題抽 2）＋ 1 題雙見證世界矛盾法庭（6 題抽 1）
 * - 採交錯順序：[骨牌 1, 法庭 1, 骨牌 2]，確保兩類高階思維遊戲每輪登場且相鄰輪 0 重複
 */
export function generateEnglish4bU2Stage5Round(
  options: English4bU2RoundOptions = {}
): [CausalDominoQuestion, ContradictionCourtQuestion, CausalDominoQuestion] {
  const rng = options.rng ?? Math.random;
  const dominoTemplates = drawFreshItems({
    deckKey: 'g4s2_english_u2_stage5_domino',
    pool: STAGE5_DOMINO_TEMPLATES,
    getId: (t) => t.templateId,
    count: 2,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });

  const courtTemplates = drawFreshItems({
    deckKey: 'g4s2_english_u2_stage5_court',
    pool: STAGE5_COURT_TEMPLATES_FOR_AUDIT,
    getId: (t) => t.templateId,
    count: 1,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });

  const domino1 = buildShuffledCausalDominoQuestion({
    id: `${dominoTemplates[0].templateId}_d1`,
    signature: dominoTemplates[0].templateId,
    templateId: dominoTemplates[0].templateId,
    chainBadge: dominoTemplates[0].chainBadge,
    chainTitle: dominoTemplates[0].chainTitle,
    orderedSteps: dominoTemplates[0].orderedSteps,
    slotHints: dominoTemplates[0].slotHints,
    summaryText: dominoTemplates[0].summaryText,
    rng,
  });

  const court1 = buildVerifiedCourtQuestion(courtTemplates[0], rng, 'c1');

  const domino2 = buildShuffledCausalDominoQuestion({
    id: `${dominoTemplates[1].templateId}_d2`,
    signature: dominoTemplates[1].templateId,
    templateId: dominoTemplates[1].templateId,
    chainBadge: dominoTemplates[1].chainBadge,
    chainTitle: dominoTemplates[1].chainTitle,
    orderedSteps: dominoTemplates[1].orderedSteps,
    slotHints: dominoTemplates[1].slotHints,
    summaryText: dominoTemplates[1].summaryText,
    rng,
  });

  return [domino1, court1, domino2];
}

export const G4S2_ENGLISH_U2_POOL_AUDIT = {
  stage1Total: STAGE1_VIDEO_CALL_POOL.length,
  stage1DrawCount: 4,
  stage2Total: STAGE2_VING_WORKSHOP_POOL.length,
  stage2DrawCount: 4,
  stage3Total: STAGE3_PHONICS_POOL.length,
  stage3DrawCount: 4,
  stage4Total: STAGE4_DIALOGUE_POOL.length,
  stage4DrawCount: 4,
  stage5DominoTotal: STAGE5_DOMINO_TEMPLATES.length,
  stage5DominoDrawCount: 2,
  stage5CourtTotal: STAGE5_COURT_TEMPLATES.length,
  stage5CourtDrawCount: 1,
} as const;
