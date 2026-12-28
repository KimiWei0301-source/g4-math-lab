/**
 * 翰林四下國語第 4 課《阿里棒棒》（抒情詩歌・蘭嶼達悟族飛魚季）純邏輯引擎
 * - 零 React 依賴、零語音依賴、零紅叉、零斜線分數
 * - 全程透過 drawFreshItems(..., semesterId: 'g4s2') 達成跨輪防膩與學期隔離
 * - 所有靜態題庫量均嚴格 >= 單輪抽題數之 2 倍，保證相鄰兩輪重疊題數為 0
 * - 統一答錯回饋：首錯絕不洩漏答案、保留作答並提供針對性線索；每個錯誤標籤皆對應 MANDARIN_4B_L04_MISCONCEPTION_TAGS
 * - 第 5 關直接輸出共用思維元件（CausalDominoGame ＋ ContradictionCourtGame），經雙見證世界驗證且標籤保持完全中性
 */

import {
  buildShuffledCausalDominoQuestion,
  buildShuffledContradictionQuestion,
  pickNextCausalPoolKinds,
  verifyUniqueContradictionWitness,
  type CausalDominoQuestion,
  type CausalStage5PoolOptions,
  type CausalThinkingGameKind,
  type ContradictionCourtQuestion,
} from '../../components/thinking/thinkingGamesEngine';
import { drawFreshItems } from '../../utils/antiRepeatDeck';

export type Mandarin4bL04RngFn = () => number;

const G4S2_SEMESTER = 'g4s2' as const;

/* ============================================================================
 * 通用工具：防原序洗牌與檢核結果型別
 * ========================================================================== */

export function shuffleWithoutOriginalOrder<T>(
  items: readonly T[],
  rng: Mandarin4bL04RngFn = Math.random,
  getKey?: (item: T) => string
): T[] {
  if (items.length <= 1) return [...items];
  const keyOf = getKey ?? ((x: T) => String(x));
  const origKeys = items.map(keyOf);

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    const sameAsOrig = copy.every((item, idx) => keyOf(item) === origKeys[idx]);
    if (!sameAsOrig) return copy;
  }

  return [...items.slice(1), items[0]];
}

export interface Mandarin4bL04EvalResult {
  passed: boolean;
  feedback: string;
  misconceptionTag?: string;
}

/* ============================================================================
 * 第 1 關｜部件＆量詞辨字港灣站（題庫 12 題，每輪抽 4 題：形近 2 ＋ 部首 1 ＋ 量詞 1）
 * ========================================================================== */

export type L04Stage1Category = 'similar_char' | 'radical_check' | 'measure_word';

export interface L04Stage1Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L04Stage1Task {
  id: string;
  category: L04Stage1Category;
  categoryBadge: string;
  pairChip: string;
  prompt: string;
  sentenceBefore: string;
  blankLabel: string;
  sentenceAfter: string;
  options: L04Stage1Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: string;
}

const STAGE1_SIMILAR_POOL: readonly L04Stage1Task[] = [
  {
    id: 'l04-s1-sim-dai',
    category: 'similar_char',
    categoryBadge: '形近字辨析',
    pairChip: '戴／帶／代',
    prompt: '形容達悟族勇士把珍貴的銀盔穿戴在頭上，空格應該填入哪一個字？',
    sentenceBefore: '三月的招魚祭上，達悟族勇士頭',
    blankLabel: '？',
    sentenceAfter: '銀盔，向著大海莊嚴祈福。',
    options: [
      {
        id: 'dai_wear',
        label: '戴',
        subLabel: '戈部・把帽子頭飾加在頭或身上',
        wrongHint: '',
      },
      {
        id: 'dai_bring',
        label: '帶',
        subLabel: '巾部・攜帶、帶領',
        wrongHint: '「帶」常用在「帶領、隨身攜帶」；把帽子、眼鏡或銀盔放上頭頂要用戈部的字喔！',
      },
      {
        id: 'dai_replace',
        label: '代',
        subLabel: '人部・替代、世代',
        wrongHint: '「代」用在「代表、世代」，並不是把頭盔放在頭上的動詞喔！再看看哪個字是戈部！',
      },
    ],
    correctOptionId: 'dai_wear',
    explanation: '「戴」是戈部，用在「戴銀盔、戴帽子、戴眼鏡」，與隨身攜「帶」的「帶」意思大不同！',
    misconceptionTag: 'l04_similar_char',
  },
  {
    id: 'l04-s1-sim-sou',
    category: 'similar_char',
    categoryBadge: '形近字辨析',
    pairChip: '艘／搜／瘦',
    prompt: '計算海邊並排停放的拼板舟數量時，空格裡該選哪一個字？',
    sentenceBefore: '晨曦灑落蘭嶼港灣，一',
    blankLabel: '？',
    sentenceAfter: '艘紅白黑雕紋拼板舟整齊並列在海邊。',
    options: [
      {
        id: 'sou_boat',
        label: '艘',
        subLabel: '舟部・船隻量詞',
        wrongHint: '',
      },
      {
        id: 'sou_search',
        label: '搜',
        subLabel: '手部・尋找、查尋',
        wrongHint: '「搜」是手部，用在「搜尋、搜索」；計算船隻的量詞應該跟船有關，左邊是舟部喔！',
      },
      {
        id: 'shou_thin',
        label: '瘦',
        subLabel: '疒部・不胖、纖細',
        wrongHint: '「瘦」指身體消瘦，並不是計算拼板舟的量詞喔！找找左邊帶有「舟」部的字！',
      },
    ],
    correctOptionId: 'sou_boat',
    explanation: '「艘」左邊是舟部，專門用來計算各種船隻，例如「一艘艘拼板舟」！',
    misconceptionTag: 'l04_similar_char',
  },
  {
    id: 'l04-s1-sim-kui',
    category: 'similar_char',
    categoryBadge: '形近字辨析',
    pairChip: '盔／虧／灰',
    prompt: '描寫達悟族男士在重要祭典配戴的傳統銀製頭飾，空格該填哪一個字？',
    sentenceBefore: '這頂世代相傳的銀',
    blankLabel: '？',
    sentenceAfter: '在蘭嶼晨光下閃耀著莊嚴的銀色光輝。',
    options: [
      {
        id: 'kui_helmet',
        label: '盔',
        subLabel: '皿部・戰士或儀典戴的頭盔',
        wrongHint: '',
      },
      {
        id: 'kui_loss',
        label: '虧',
        subLabel: '虍部・損失、幸好',
        wrongHint: '「虧」用在「吃虧、幸虧」，表示受損或幸好；指頭上戴的「頭＿＿、銀＿＿」底部是皿部喔！',
      },
      {
        id: 'hui_ash',
        label: '灰',
        subLabel: '火部・灰塵、灰色',
        wrongHint: '「灰」是指灰塵或顏色（灰色），不是「銀＿＿」的正確用字喔！看清楚下面有沒有「皿」字！',
      },
    ],
    correctOptionId: 'kui_helmet',
    explanation: '「盔」底下是皿部，形狀像倒扣保護頭部的容器，用在「銀盔、頭盔、安全盔」！',
    misconceptionTag: 'l04_similar_char',
  },
  {
    id: 'l04-s1-sim-zhao',
    category: 'similar_char',
    categoryBadge: '形近字辨析',
    pairChip: '召／招／照',
    prompt: '描寫勇士高舉雄雞、以莊重歌聲呼喚飛魚成群到來，空格應該選哪一個字？',
    sentenceBefore: '三月的海風輕輕吹拂，達悟族勇士大聲',
    blankLabel: '？',
    sentenceAfter: '喚遠方的阿里棒棒游回蘭嶼。',
    options: [
      {
        id: 'zhao_summon',
        label: '召',
        subLabel: '口部・呼喚、召集',
        wrongHint: '',
      },
      {
        id: 'zhao_wave',
        label: '招',
        subLabel: '手部・揮手示意',
        wrongHint: '「招」是手部，常用在「招手、招待、招魚祭」；「＿＿喚」的喚是口部，前面搭配同樣有口部的字喔！',
      },
      {
        id: 'zhao_shine',
        label: '照',
        subLabel: '火部・光線照射',
        wrongHint: '「照」與陽光照射或照顧有關，無法和「喚」組成呼喚飛魚的詞喔！',
      },
    ],
    correctOptionId: 'zhao_summon',
    explanation: '「召喚」兩個字都有口部，寫出勇士開口呼喚飛魚的誠摯祈願；而「招魚祭」的「招」則是手部！',
    misconceptionTag: 'l04_similar_char',
  },
];

const STAGE1_RADICAL_POOL: readonly L04Stage1Task[] = [
  {
    id: 'l04-s1-rad-zhou',
    category: 'radical_check',
    categoryBadge: '部首結構辨識',
    pairChip: '舟部家族',
    prompt: '「一艘艘拼板舟並列海邊」裡，下面哪一個字的部首是「舟」部，和船隻直接相關？',
    sentenceBefore: '請找出屬於「舟部」的字：一',
    blankLabel: '？',
    sentenceAfter: '艘拼板舟正等待出海。',
    options: [
      {
        id: 'rad_sou',
        label: '艘',
        subLabel: '左「舟」右「叟」',
        wrongHint: '',
      },
      {
        id: 'rad_dai',
        label: '戴',
        subLabel: '「戈」部結構',
        wrongHint: '「戴」的部首是「戈」部，和穿戴頭飾有關，字形裡沒有「舟」部喔！',
      },
      {
        id: 'rad_ci',
        label: '賜',
        subLabel: '左「貝」右「易」',
        wrongHint: '「賜」左邊是「貝」部，代表珍貴賞賜，並不是「舟」部喔！',
      },
    ],
    correctOptionId: 'rad_sou',
    explanation: '「艘」與「舟、船、航」都是舟部家族，看到舟部就能立刻聯想到海上行船！',
    misconceptionTag: 'l04_radical',
  },
  {
    id: 'l04-s1-rad-ge',
    category: 'radical_check',
    categoryBadge: '部首結構辨識',
    pairChip: '戈部家族',
    prompt: '課文裡描寫勇士「戴上銀盔」，請問「戴」這個字在字典裡應該查哪一個部首？',
    sentenceBefore: '查字典找「戴」字時，應該先找到「',
    blankLabel: '？',
    sentenceAfter: '」部！',
    options: [
      {
        id: 'ge',
        label: '戈部',
        subLabel: '包圍在右上與右側的部件',
        wrongHint: '',
      },
      {
        id: 'zhou',
        label: '舟部',
        subLabel: '與船隻相關的部首',
        wrongHint: '「舟部」是「艘、船、舟」的部首，「戴」字裡面並沒有「舟」喔！看一看右上角那一長斜鉤！',
      },
      {
        id: 'jin',
        label: '巾部',
        subLabel: '「帶」字的部首',
        wrongHint: '「巾部」是攜「帶」的「帶」字部首喔！「戴銀盔」的「戴」右邊藏著另一個武器部首！',
      },
    ],
    correctOptionId: 'ge',
    explanation: '「戴」屬於戈部（與戰、戲同部首），牢記部首就不容易再跟巾部的「帶」寫混了！',
    misconceptionTag: 'l04_radical',
  },
  {
    id: 'l04-s1-rad-shi',
    category: 'radical_check',
    categoryBadge: '部首結構辨識',
    pairChip: '示部家族',
    prompt: '課文裡「祈求生生不息」的「祈」，左邊偏旁「礻」代表祭祀與祈福，它屬於哪一個部首？',
    sentenceBefore: '向天神虔誠禱告的「祈」字，左邊「礻」屬於「',
    blankLabel: '？',
    sentenceAfter: '」！',
    options: [
      {
        id: 'shi',
        label: '示部',
        subLabel: '與祭典、祝福、神明有關',
        wrongHint: '',
      },
      {
        id: 'yi',
        label: '衣部',
        subLabel: '「衤」多一點，與衣服有關',
        wrongHint: '仔細數數看點劃！「衣部」偏旁「衤」右邊有兩點（如袖、補），「祈」左邊「礻」只有一點喔！',
      },
      {
        id: 'kou',
        label: '口部',
        subLabel: '與嘴巴發聲有關',
        wrongHint: '「口部」是「召、喚」的部首；「祈」的左邊偏旁是「礻」，代表祭祀祈禱喔！',
      },
    ],
    correctOptionId: 'shi',
    explanation: '示部（礻）代表祭台與祈願，像「祈、神、祝、福」都是示部，跟飛魚祭祈福好貼合！',
    misconceptionTag: 'l04_radical',
  },
  {
    id: 'l04-s1-rad-bei',
    category: 'radical_check',
    categoryBadge: '部首結構辨識',
    pairChip: '貝部家族',
    prompt: '詩句「期待天神再賜予」的「賜」字，左邊部首代表古代珍貴貝殼貨幣，它是哪個部首？',
    sentenceBefore: '表達上天珍貴賞賜的「賜」字，左邊部首是「',
    blankLabel: '？',
    sentenceAfter: '」！',
    options: [
      {
        id: 'bei',
        label: '貝部',
        subLabel: '與財物、珍貴贈予有關',
        wrongHint: '',
      },
      {
        id: 'zu',
        label: '足部',
        subLabel: '與雙腳動作有關（如踢）',
        wrongHint: '左邊換成「足」部就變成「踢」球的「踢」囉！「賜予」左邊是代表珍寶的部首！',
      },
      {
        id: 'ri',
        label: '日部',
        subLabel: '與太陽時間有關',
        wrongHint: '「賜」的右邊上面才有「日」，它的部首在左邊，和「贈、貴、賞」一樣喔！',
      },
    ],
    correctOptionId: 'bei',
    explanation: '「賜」是貝部，古代以貝殼為珍貴寶物，用來表達達悟族把飛魚視為天神最珍貴的恩賜！',
    misconceptionTag: 'l04_radical',
  },
];

const STAGE1_MEASURE_POOL: readonly L04Stage1Task[] = [
  {
    id: 'l04-s1-mw-boat',
    category: 'measure_word',
    categoryBadge: '量詞情境搭配',
    pairChip: '一艘艘／一串串／一頂頂',
    prompt: '形容蘭嶼海邊並列著許多紅白黑雕紋的拼板舟，空格裡最適合用哪一個疊字量詞？',
    sentenceBefore: '三月的蘭嶼海灣，',
    blankLabel: '？',
    sentenceAfter: '拼板舟並列海邊，準備迎接飛魚季。',
    options: [
      {
        id: 'mw_sou',
        label: '一艘艘',
        subLabel: '搭配船隻的疊字量詞',
        wrongHint: '',
      },
      {
        id: 'mw_chuan',
        label: '一串串',
        subLabel: '搭配成排串起的物品',
        wrongHint: '「一串串」在課文裡是形容屋前張掛晾曬的飛魚，並不是用來計算大型拼板舟喔！',
      },
      {
        id: 'mw_ding',
        label: '一頂頂',
        subLabel: '搭配帽子或頭盔',
        wrongHint: '「一頂頂」用來形容帽子或銀盔；海邊並排停放的拼板舟要用船隻專屬量詞喔！',
      },
    ],
    correctOptionId: 'mw_sou',
    explanation: '「一艘艘拼板舟」用疊字量詞寫出船隻眾多又整齊壯觀的開季氣勢！',
    misconceptionTag: 'l04_measure_word',
  },
  {
    id: 'l04-s1-mw-fish',
    category: 'measure_word',
    categoryBadge: '量詞情境搭配',
    pairChip: '一串串／一艘艘／一朵朵',
    prompt: '八月的蘭嶼傳統屋前，綁成排晾曬的飛魚乾隨風輕晃，空格裡該填入哪個量詞？',
    sentenceBefore: '八月的陽光下，',
    blankLabel: '？',
    sentenceAfter: '飛魚張掛屋前，全家洋溢著豐收的喜悅。',
    options: [
      {
        id: 'mw_chuan',
        label: '一串串',
        subLabel: '形容成排串起晾掛的樣子',
        wrongHint: '',
      },
      {
        id: 'mw_sou',
        label: '一艘艘',
        subLabel: '船隻專屬量詞',
        wrongHint: '「一艘艘」是用來形容拼板舟的量詞喔！想想飛魚晾在架子上成排綁在一起的模樣！',
      },
      {
        id: 'mw_duo',
        label: '一朵朵',
        subLabel: '形容雲彩或花朵',
        wrongHint: '「一朵朵」常用來形容花或白雲，不適合形容張掛在屋前成排晾曬的飛魚喔！',
      },
    ],
    correctOptionId: 'mw_chuan',
    explanation: '「一串串飛魚」生動勾勒出蘭嶼屋前曬魚架掛滿豐收飛魚的畫面！',
    misconceptionTag: 'l04_measure_word',
  },
  {
    id: 'l04-s1-mw-helmet',
    category: 'measure_word',
    categoryBadge: '量詞情境搭配',
    pairChip: '一頂／一艘／一串',
    prompt: '形容達悟族勇士頭上戴著發亮的銀盔，前面應該搭配哪一個量詞？',
    sentenceBefore: '族中長輩珍藏著',
    blankLabel: '？',
    sentenceAfter: '光亮莊嚴的銀盔，只在重要招魚祭時配戴。',
    options: [
      {
        id: 'mw_ding',
        label: '一頂',
        subLabel: '帽子、頭盔、斗笠的量詞',
        wrongHint: '',
      },
      {
        id: 'mw_sou',
        label: '一艘',
        subLabel: '船艦、拼板舟的量詞',
        wrongHint: '「一艘」是船隻的量詞，銀盔是戴在頭上的傳統頭飾，要換成帽子頭盔的量詞喔！',
      },
      {
        id: 'mw_chuan',
        label: '一串',
        subLabel: '成串串起物件的量詞',
        wrongHint: '「一串」用來形容串起來的飛魚或鑰匙，一顆完整的銀盔要用帽子頭盔專屬量詞喔！',
      },
    ],
    correctOptionId: 'mw_ding',
    explanation: '帽子、頭盔、斗笠和銀盔都是戴在頭頂的物品，搭配量詞「一頂」最精準！',
    misconceptionTag: 'l04_measure_word',
  },
  {
    id: 'l04-s1-mw-rooster',
    category: 'measure_word',
    categoryBadge: '量詞情境搭配',
    pairChip: '一隻／一艘／一頁',
    prompt: '招魚祭時，勇士朝向大海高舉雄雞祈福，描寫單隻雄雞時要用哪一個量詞？',
    sentenceBefore: '三月祭典清晨，勇士面向大海高舉',
    blankLabel: '？',
    sentenceAfter: '雄雞，虔誠召喚飛魚到來。',
    options: [
      {
        id: 'mw_zhi',
        label: '一隻',
        subLabel: '禽鳥與部分動物常用量詞',
        wrongHint: '',
      },
      {
        id: 'mw_sou',
        label: '一艘',
        subLabel: '船隻專屬量詞',
        wrongHint: '「一艘」只能用在船隻（如拼板舟），不能用在活生生的雄雞身上喔！',
      },
      {
        id: 'mw_ye',
        label: '一頁',
        subLabel: '書本紙張量詞',
        wrongHint: '「一頁」用來計算書本紙張，雄雞是家禽鳥類，想想最常見的動物量詞！',
      },
    ],
    correctOptionId: 'mw_zhi',
    explanation: '「一隻雄雞」「一艘拼板舟」「一頂銀盔」「一串串飛魚」，用對量詞讓畫面立刻鮮活起來！',
    misconceptionTag: 'l04_measure_word',
  },
];

export function generateMandarin4bL04Stage1Round(
  rng: Mandarin4bL04RngFn = Math.random
): L04Stage1Task[] {
  const sims = drawFreshItems({
    deckKey: 'mandarin-4b-l04-s1-sim',
    pool: STAGE1_SIMILAR_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const rads = drawFreshItems({
    deckKey: 'mandarin-4b-l04-s1-rad',
    pool: STAGE1_RADICAL_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const mws = drawFreshItems({
    deckKey: 'mandarin-4b-l04-s1-mw',
    pool: STAGE1_MEASURE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });

  return [...sims, ...rads, ...mws].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL04Stage1Answer(
  task: L04Stage1Task,
  selectedOptionId: string | null
): Mandarin4bL04EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先從上方三張港灣卡片中點選一張，再按下「送出辨識」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `辨識精準！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '再觀察一下部首結構與搭配名詞，換一張卡片試試看！',
    misconceptionTag: task.misconceptionTag,
  };
}

/* ============================================================================
 * 第 2 關｜達悟文化語詞＆成語站（題庫 12 題，每輪抽 4 題：文化 2 ＋ 永續 1 ＋ 抓誤用 1）
 * ========================================================================== */

export type L04Stage2Category = 'culture_vocab' | 'sustain_idiom' | 'misuse_detective';

export interface L04Stage2Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L04Stage2Task {
  id: string;
  category: L04Stage2Category;
  categoryBadge: string;
  focusChip: string;
  prompt: string;
  sampleSentence: string;
  options: L04Stage2Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: string;
}

const STAGE2_CULTURE_POOL: readonly L04Stage2Task[] = [
  {
    id: 'l04-s2-cul-alibangbang',
    category: 'culture_vocab',
    categoryBadge: '達悟文化語詞',
    focusChip: '阿里棒棒',
    prompt: '課文題目《阿里棒棒》源自蘭嶼達悟族語，這個充滿活力的稱呼指的是什麼？',
    sampleSentence: '「請天神賜給我們豐足的【阿里棒棒】，請天神保佑我們出海時順利平安。」',
    options: [
      {
        id: 'flying_fish',
        label: '飛魚',
        subLabel: '春季隨黑潮洄游到蘭嶼海域的珍貴魚群',
        wrongHint: '',
      },
      {
        id: 'wooden_paddle',
        label: '長木槳',
        subLabel: '用來划動漁船的木頭工具',
        wrongHint: '詩中說「賜給我們豐足的阿里棒棒」，後來屋前又張掛一串串晾曬，指的可是海裡珍貴的魚群喔！',
      },
      {
        id: 'silver_hat',
        label: '傳統頭飾',
        subLabel: '祭典配戴的金屬頭盔',
        wrongHint: '金屬頭飾在課文裡叫「銀盔」喔！「阿里棒棒」是達悟族人呼喚隨海流游來的海洋禮物！',
      },
    ],
    correctOptionId: 'flying_fish',
    explanation: '「阿里棒棒」正是達悟族語對「飛魚」的稱呼，也是整首詩歌開頭熱情呼喚的主角！',
    misconceptionTag: 'l04_culture_vocab',
  },
  {
    id: 'l04-s2-cul-boat',
    category: 'culture_vocab',
    categoryBadge: '達悟文化語詞',
    focusChip: '拼板舟',
    prompt: '蘭嶼海邊並列著達悟族人用多種木材精巧拼合、繪有紅白黑船眼紋的傳統漁船，它叫做什麼？',
    sampleSentence: '三月的蘭嶼海邊，一艘艘【＿＿】整齊並列，準備迎向浩瀚黑潮。',
    options: [
      {
        id: 'tatala',
        label: '拼板舟',
        subLabel: '多塊天然木板拼接而成的達悟傳統舟船',
        wrongHint: '',
      },
      {
        id: 'silver_helmet',
        label: '銀盔',
        subLabel: '勇士在重要祭典配戴的銀製頭盔',
        wrongHint: '「銀盔」是戴在頭上的傳統珍貴頭飾，不是用來出海捕魚的船隻喔！',
      },
      {
        id: 'flying_fish',
        label: '阿里棒棒',
        subLabel: '飛魚的達悟族語稱呼',
        wrongHint: '「阿里棒棒」是指飛魚喔！想想前面搭配的量詞是「一艘艘」，應該填哪一種傳統舟船？',
      },
    ],
    correctOptionId: 'tatala',
    explanation: '「拼板舟」展現達悟族精湛的造船工藝與自然智慧，每一艘都承載著部落的祝福與規範！',
    misconceptionTag: 'l04_culture_vocab',
  },
  {
    id: 'l04-s2-cul-helmet',
    category: 'culture_vocab',
    categoryBadge: '達悟文化語詞',
    focusChip: '銀盔',
    prompt: '在莊嚴的蘭嶼招魚祭上，達悟族勇士頭上戴著世代相傳、閃耀銀光的傳統頭飾是什麼？',
    sampleSentence: '祭典清晨，族人配戴著珍貴的【＿＿】，面向大海高舉雄雞祈福。',
    options: [
      {
        id: 'silver_helmet',
        label: '銀盔',
        subLabel: '以銀片敲製而成、象徵榮耀與祈福的傳統頭盔',
        wrongHint: '',
      },
      {
        id: 'tatala',
        label: '拼板舟',
        subLabel: '出海捕飛魚的傳統舟船',
        wrongHint: '「拼板舟」是划在海上的船，不會「配戴」在頭上喔！找找勇士頭上的傳統服飾！',
      },
      {
        id: 'harvest_season',
        label: '捕魚季',
        subLabel: '出海捕撈飛魚的季節期間',
        wrongHint: '「捕魚季」是指一段時間季節，無法搭配前面的動詞「配戴」喔！',
      },
    ],
    correctOptionId: 'silver_helmet',
    explanation: '「銀盔」是達悟族極具代表性的傳家寶物，在重要祭典配戴展現對天神與大海的崇敬！',
    misconceptionTag: 'l04_culture_vocab',
  },
  {
    id: 'l04-s2-cul-summon',
    category: 'culture_vocab',
    categoryBadge: '達悟文化語詞',
    focusChip: '召喚',
    prompt: '達悟族勇士高舉雄雞，以誠摯心意呼喚飛魚游向蘭嶼海域，最適合用哪一個語詞？',
    sampleSentence: '三月飛魚祭上，勇士站在海灘上朝著遠方浪花【＿＿】阿里棒棒。',
    options: [
      {
        id: 'summon',
        label: '召喚',
        subLabel: '莊重誠懇的呼喚、招來',
        wrongHint: '',
      },
      {
        id: 'leftover',
        label: '剩餘',
        subLabel: '留下來多出來的部分',
        wrongHint: '「剩餘」是指剩下的多餘部分，並不是面向大海呼喚飛魚的動作喔！',
      },
      {
        id: 'share',
        label: '共享',
        subLabel: '大家一起歡樂分享',
        wrongHint: '「共享」用在八月全家圍坐品嘗飛魚的時候；三月開季朝海面呼喚飛魚有專屬動詞喔！',
      },
    ],
    correctOptionId: 'summon',
    explanation: '「召喚」帶有莊重與期盼的色彩，正好表現招魚祭上族人向大海呼喚飛魚的神聖儀式感！',
    misconceptionTag: 'l04_culture_vocab',
  },
];

const STAGE2_IDIOM_POOL: readonly L04Stage2Task[] = [
  {
    id: 'l04-s2-idi-endless',
    category: 'sustain_idiom',
    categoryBadge: '永續成語應用',
    focusChip: '生生不息',
    prompt: '形容珍愛海洋資源不過度捕撈，讓飛魚與萬物世世代代不斷繁衍延續，空格該填哪個成語？',
    sampleSentence: '達悟族人堅守「不貪求、不剩餘」的約定，祈求大海裡的飛魚群【＿＿】。',
    options: [
      {
        id: 'endless_life',
        label: '生生不息',
        subLabel: '生命不斷繁衍滋長、永不停歇',
        wrongHint: '',
      },
      {
        id: 'exhausted',
        label: '一網打盡',
        subLabel: '全部抓光不留餘地',
        wrongHint: '如果把飛魚「一網打盡」全部抓光，明年就沒有魚回來了！達悟族祈求的是生命不斷延續喔！',
      },
      {
        id: 'dim_night',
        label: '黯淡無光',
        subLabel: '昏暗沒有光彩',
        wrongHint: '「黯淡無光」形容光線灰暗，並不是描寫海洋生命代代延續的正面祝福喔！',
      },
    ],
    correctOptionId: 'endless_life',
    explanation: '「生生不息」正是本課核心永續祝願：懂得節制與感恩，自然生命才能綿延不絕！',
    misconceptionTag: 'l04_sustain_idiom',
  },
  {
    id: 'l04-s2-idi-notgreedy',
    category: 'sustain_idiom',
    categoryBadge: '海洋倫理語詞',
    focusChip: '不貪求、不剩餘',
    prompt: '描寫「只捕撈一家足夠享用的數量，既不多抓也不浪費」的海洋倫理，最適合填入哪一組語詞？',
    sampleSentence: '面對大海賜予的豐收，族人始終秉持「【＿＿】」的傳統智慧，珍惜每一條飛魚。',
    options: [
      {
        id: 'no_greed_no_waste',
        label: '不貪求、不剩餘',
        subLabel: '克制貪念且絕不浪費食材',
        wrongHint: '',
      },
      {
        id: 'take_all',
        label: '多多益善、全部搬空',
        subLabel: '毫無上限盡量搶收',
        wrongHint: '毫無上限地搶收會耗盡海洋資源，和達悟族知足珍惜的精神完全相反喔！',
      },
      {
        id: 'ignore_sea',
        label: '漠不關心、隨意丟棄',
        subLabel: '毫不在意也不愛惜',
        wrongHint: '達悟族對海洋懷抱滿滿感激與敬意，絕不會隨意丟棄漁獲喔！',
      },
    ],
    correctOptionId: 'no_greed_no_waste',
    explanation: '「不貪求、不剩餘」短短六個字，道盡台灣原住民族最動人的海洋永續哲學！',
    misconceptionTag: 'l04_sustain_idiom',
  },
  {
    id: 'l04-s2-idi-bestow',
    category: 'sustain_idiom',
    categoryBadge: '詩歌核心語詞',
    focusChip: '賜予',
    prompt: '形容懷著謙卑感恩的心情，期待天神把下一個豐收季節「賞賜給予」部落，空格最適合填哪個詞？',
    sampleSentence: '八月收季時，族人期待天神再【＿＿】，迎來下一個豐收的捕魚季。',
    options: [
      {
        id: 'bestow',
        label: '賜予',
        subLabel: '由尊長或上天恩惠賞賜給予',
        wrongHint: '',
      },
      {
        id: 'demand',
        label: '搶奪',
        subLabel: '用強硬手段奪走',
        wrongHint: '達悟族對天神與大海充滿敬畏感恩，絕不是用「搶奪」的態度喔！',
      },
      {
        id: 'hide',
        label: '隱藏',
        subLabel: '躲起來不讓人看見',
        wrongHint: '「期待天神再隱藏」和下句「豐收的捕魚季」意思搭不起來喔！找找表示上天賞賜的詞！',
      },
    ],
    correctOptionId: 'bestow',
    explanation: '「賜予」一詞流露出達悟族對大自然的敬畏與感激，把豐收看作天神的恩典而非理所當然！',
    misconceptionTag: 'l04_sustain_idiom',
  },
  {
    id: 'l04-s2-idi-share',
    category: 'sustain_idiom',
    categoryBadge: '詩歌核心語詞',
    focusChip: '共享',
    prompt: '描寫八月時全家人歡聚在屋前，一起品嘗、共同擁有這份飛魚豐收喜悅，空格最適合填哪個詞？',
    sampleSentence: '八月的蘭嶼晚風徐徐，全家人圍坐屋前【＿＿】鮮美的飛魚大餐。',
    options: [
      {
        id: 'share',
        label: '共享',
        subLabel: '共同分享、一起享受美好',
        wrongHint: '',
      },
      {
        id: 'monopolize',
        label: '獨占',
        subLabel: '一個人霸占不給別人',
        wrongHint: '句中寫著「全家人圍坐屋前」，強調大家團聚一起分享，並不是一個人「獨占」喔！',
      },
      {
        id: 'leftover',
        label: '剩餘',
        subLabel: '多出來用不完的部分',
        wrongHint: '「剩餘」不能當作「一起品嘗飛魚大餐」的動詞喔！再找找表示共同分享的語詞！',
      },
    ],
    correctOptionId: 'share',
    explanation: '「共享」寫出達悟族重視家人團聚與部落互助分享的溫暖文化！',
    misconceptionTag: 'l04_sustain_idiom',
  },
];

const STAGE2_MISUSE_POOL: readonly L04Stage2Task[] = [
  {
    id: 'l04-s2-mis-endless',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯',
    focusChip: '檢核「生生不息」',
    prompt: '下面三個句子都出現了本課語詞，哪一句的使用「不恰當」？請幫海灣偵探找出來！',
    sampleSentence: '任務：檢查三個句子的意思和語詞是否搭配，抓出用錯的那一句！',
    options: [
      {
        id: 'wrong_endless',
        label: '這支鉛筆筆芯全部斷光又弄丟了，真是生生不息啊！',
        subLabel: '檢查「生生不息」與物品損毀是否搭配',
        wrongHint: '',
      },
      {
        id: 'ok_endless_1',
        label: '大家一起守護清澈海域不過度捕撈，就能讓魚群生生不息。',
        subLabel: '檢查「生生不息」的語境',
        wrongHint: '用「生生不息」形容海洋魚群代代延續非常正確喔！再找找哪一句意思怪怪的！',
      },
      {
        id: 'ok_share_1',
        label: '烤好熱騰騰的地瓜後，奶奶開心的招呼全家人一起共享。',
        subLabel: '檢查「共享」的語境',
        wrongHint: '全家一起分享美食用「共享」非常自然恰當，沒有誤用喔！',
      },
    ],
    correctOptionId: 'wrong_endless',
    explanation: '「生生不息」形容生命或精神不斷延續滋長，不能用來形容鉛筆斷光弄丟的狀況喔！',
    misconceptionTag: 'l04_vocab_misuse',
  },
  {
    id: 'l04-s2-mis-greedy',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯',
    focusChip: '檢核「不貪求、不剩餘」',
    prompt: '讀一讀下面三個句子，找出把本課語詞用反了的「誤用句」！',
    sampleSentence: '任務：核對行為描述與語詞理念是否一致，揪出互相矛盾的一句！',
    options: [
      {
        id: 'wrong_greedy',
        label: '自助餐他夾了滿滿五盤吃不完通通倒掉，真是做到不貪求、不剩餘。',
        subLabel: '檢查行為與「不貪求、不剩餘」是否矛盾',
        wrongHint: '',
      },
      {
        id: 'ok_greedy_1',
        label: '營養午餐我們盛自己吃得完的分量，在日常生活中實踐不貪求、不剩餘。',
        subLabel: '檢查「不貪求、不剩餘」的語境',
        wrongHint: '吃多少盛多少不浪費，這句用「不貪求、不剩餘」用得超級棒，沒有錯誤喔！',
      },
      {
        id: 'ok_grateful_1',
        label: '收到部落長輩親切的文化解說後，我們滿懷感激的道謝。',
        subLabel: '檢查「感激」的語境',
        wrongHint: '「滿懷感激的道謝」完全符合「感激」真心感謝的意思，沒有誤用喔！',
      },
    ],
    correctOptionId: 'wrong_greedy',
    explanation: '夾太多吃不完倒掉正好是「既貪求又剩餘」，和「不貪求、不剩餘」的精神完全相反！',
    misconceptionTag: 'l04_vocab_misuse',
  },
  {
    id: 'l04-s2-mis-share',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯',
    focusChip: '檢核「共享」',
    prompt: '請檢查下面三個句子，哪一句裡的語詞和前後文意思兜不起來？',
    sampleSentence: '任務：比對「共享」「保佑」「順利」是否都貼合句子表達的情境！',
    options: [
      {
        id: 'wrong_share',
        label: '弟弟把整盒餅乾藏進被窩不讓任何人碰，說這是全家共享。',
        subLabel: '檢查獨自藏起來與「共享」是否矛盾',
        wrongHint: '',
      },
      {
        id: 'ok_bless_1',
        label: '家人祈求大海平靜，保佑出海捕魚的船隊一路平安返航。',
        subLabel: '檢查「保佑」的語境',
        wrongHint: '祈求平安返航用「保佑」完全貼切，沒有誤用喔！再看另外兩句！',
      },
      {
        id: 'ok_smooth_1',
        label: '在大家分工合作下，班上的海洋永續海報順利完成了。',
        subLabel: '檢查「順利」的語境',
        wrongHint: '合作沒有阻礙地完成海報，用「順利」非常正確喔！',
      },
    ],
    correctOptionId: 'wrong_share',
    explanation: '「共享」是指大家共同分享；把東西藏起來不給別人碰是「獨占」，不是「共享」喔！',
    misconceptionTag: 'l04_vocab_misuse',
  },
  {
    id: 'l04-s2-mis-summon',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯',
    focusChip: '檢核「召喚」',
    prompt: '找出下面三個句子中，語詞使用「不恰當」的那一句！',
    sampleSentence: '任務：檢查「召喚」「剩餘」「賜予」的詞性與語意是否通順！',
    options: [
      {
        id: 'wrong_summon',
        label: '我把這碗熱湯小心翼翼的召喚在書桌上放涼。',
        subLabel: '檢查「召喚」是否適合擺放湯碗',
        wrongHint: '',
      },
      {
        id: 'ok_leftover_1',
        label: '媽媽把裁剪剩餘的碎布做成可愛的杯墊，一點都不浪費。',
        subLabel: '檢查「剩餘」的語境',
        wrongHint: '用「剩餘」指多出來的碎布並善加利用，非常正確喔！再找找哪一句怪怪的！',
      },
      {
        id: 'ok_bestow_1',
        label: '族人感恩大自然賜予潔淨的海洋與豐足的飛魚。',
        subLabel: '檢查「賜予」的語境',
        wrongHint: '大自然恩惠給人們豐足資源，用「賜予」非常優美且準確喔！',
      },
    ],
    correctOptionId: 'wrong_summon',
    explanation: '「召喚」是呼喚招來的動作（如召喚飛魚），不能當成「擺放」湯碗來使用喔！',
    misconceptionTag: 'l04_vocab_misuse',
  },
];

export function generateMandarin4bL04Stage2Round(
  rng: Mandarin4bL04RngFn = Math.random
): L04Stage2Task[] {
  const cultures = drawFreshItems({
    deckKey: 'mandarin-4b-l04-s2-cul',
    pool: STAGE2_CULTURE_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const idioms = drawFreshItems({
    deckKey: 'mandarin-4b-l04-s2-idi',
    pool: STAGE2_IDIOM_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const misuses = drawFreshItems({
    deckKey: 'mandarin-4b-l04-s2-mis',
    pool: STAGE2_MISUSE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });

  return [...cultures, ...idioms, ...misuses].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL04Stage2Answer(
  task: L04Stage2Task,
  selectedOptionId: string | null
): Mandarin4bL04EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張文化語詞卡片，再按下「送出檢核」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `文化詞彙達人！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '再細讀句子裡的文化情境與語意搭配，換一張試試看！',
    misconceptionTag: task.misconceptionTag,
  };
}

/* ============================================================================
 * 第 3 關｜呼告＆頂真修辭節奏台（題庫 8 題，每輪抽 3 題：修辭辨識 2 ＋ 頂真互動接龍 1）
 * ========================================================================== */

export interface L04Stage3IdentifyOption {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L04Stage3IdentifyTask {
  kind: 'rhetoric_identify';
  id: string;
  badgeLabel: string;
  verse: string;
  prompt: string;
  options: L04Stage3IdentifyOption[];
  correctOptionId: string;
  explanation: string;
}

export interface L04ChainTile {
  id: string;
  text: string;
}

export interface L04Stage3ChainTask {
  kind: 'dingzhen_chain';
  id: string;
  badgeLabel: string;
  prompt: string;
  firstHalf: string;
  /** 正確接龍的第 1 塊（重複尾詞）與第 2 塊（後半句） */
  correctPair: [string, string];
  /** 洗牌後的 4 張詞卡（2 張正解 ＋ 2 張干擾，作答前不標記角色） */
  tiles: [L04ChainTile, L04ChainTile, L04ChainTile, L04ChainTile];
  /** 答對後點亮顯示的銜接詞 */
  bridgeWord: string;
  explanation: string;
}

export type L04Stage3Task = L04Stage3IdentifyTask | L04Stage3ChainTask;

const STAGE3_IDENTIFY_POOL: readonly L04Stage3IdentifyTask[] = [
  {
    kind: 'rhetoric_identify',
    id: 'l04-s3-id-hugao',
    badgeLabel: '詩歌修辭辨識',
    verse: '「阿里棒棒！阿里棒棒！」',
    prompt: '詩人直接對著大海裡的飛魚高聲呼喚牠的名字，這句運用了哪一種修辭技巧？',
    options: [
      {
        id: 'hugao',
        label: '呼告',
        detail: '直接呼喊對象名字，強烈抒發熱切期盼之情',
        wrongHint: '',
      },
      {
        id: 'dingzhen',
        label: '頂真',
        detail: '以上一句結尾詞當作下一句開頭詞，首尾緊緊相連',
        wrongHint: '頂真是像接龍一樣用「上一句尾詞接下一句頭詞」喔！這句對著飛魚大喊名字，再想想是哪一種修辭！',
      },
      {
        id: 'shewen',
        label: '設問',
        detail: '故意提出問句引起讀者思考',
        wrongHint: '這裡後面是充滿熱情的驚嘆號「！」，不是提出問題的問號喔！想想直接呼喊對象的修辭名稱！',
      },
    ],
    correctOptionId: 'hugao',
    explanation: '直接向飛魚呼喊「阿里棒棒！」，正是極具感染力的「呼告」修辭，瞬間把大海的熱情喚醒！',
  },
  {
    kind: 'rhetoric_identify',
    id: 'l04-s3-id-dingzhen-wait',
    badgeLabel: '詩歌修辭辨識',
    verse: '「讓家人安心等待，等待我們捕魚回來。」',
    prompt: '讀一讀這兩行詩句的銜接節奏，它運用了本課哪一種核心修辭技巧？',
    options: [
      {
        id: 'dingzhen',
        label: '頂真',
        detail: '前句結尾詞「等待」緊接下句開頭「等待」，環環相扣',
        wrongHint: '',
      },
      {
        id: 'hugao',
        label: '呼告',
        detail: '突然改變口氣直接大聲呼喚特定對象',
        wrongHint: '這句並沒有直接對某個對象高聲呼喊名字喔！注意看看逗號前後重複接龍的兩個字！',
      },
      {
        id: 'piyu',
        label: '譬喻',
        detail: '用「像、彷彿」把甲事物比擬成乙事物',
        wrongHint: '句子裡沒有把某物比喻成另一樣東西喔！觀察逗號左邊結尾和右邊開頭的詞有什麼巧妙安排！',
      },
    ],
    correctOptionId: 'dingzhen',
    explanation: '「……等待，等待……」前尾接後頭像海浪一波連一波，就是節奏優美的「頂真」修辭！',
  },
  {
    kind: 'rhetoric_identify',
    id: 'l04-s3-id-dingzhen-grant',
    badgeLabel: '詩歌修辭辨識',
    verse: '「期待天神再賜予，賜予下一個豐收的捕魚季。」',
    prompt: '這兩句詩首尾緊扣、餘韻綿長，作者運用了哪一種修辭讓祈禱更有節奏感？',
    options: [
      {
        id: 'dingzhen',
        label: '頂真',
        detail: '上一句結尾詞「賜予」正是下一句開頭詞，緊密相承',
        wrongHint: '',
      },
      {
        id: 'hugao',
        label: '呼告',
        detail: '直接呼喚遠方名字加上驚嘆號',
        wrongHint: '這裡沒有大聲喊出名字喔！仔細看看逗號前後是不是有同一個詞像接力棒一樣緊接著傳下去！',
      },
      {
        id: 'kuashi',
        label: '誇飾',
        detail: '刻意誇大描寫超出常理的程度',
        wrongHint: '這句真誠表達對下一個豐收季節的期待，沒有誇張放大喔！再看看前後句銜接的詞！',
      },
    ],
    correctOptionId: 'dingzhen',
    explanation: '用「賜予，賜予」首尾銜接，就是標準的「頂真」修辭，讓收尾的祝福餘音繞樑！',
  },
  {
    kind: 'rhetoric_identify',
    id: 'l04-s3-id-effect',
    badgeLabel: '修辭效果品味',
    verse: '「一艘艘拼板舟並列海邊……阿里棒棒！阿里棒棒！……等待，等待我們捕魚回來。」',
    prompt: '這首詩大量運用呼告、頂真與類疊（「一艘艘」「一串串」），朗讀時會帶來什麼美感效果？',
    options: [
      {
        id: 'rhythm_emotion',
        label: '讓詩句像海浪與祭典歌謠般富有音樂節奏感，深刻傳達族人的熱切祈願與感恩',
        detail: '疊字描摹數量、呼告點燃情感、頂真串起綿長韻味',
        wrongHint: '',
      },
      {
        id: 'make_longer',
        label: '只是為了湊字數把短短的一句話故意重複寫兩次',
        detail: '把文學節奏誤解成無意義湊字',
        wrongHint: '詩歌最講究精鍊與音樂性！試著輕輕默念這幾句，是不是像海浪與歌聲一樣很有節奏感？',
      },
      {
        id: 'confuse_reader',
        label: '為了讓讀者忘記現在到底是三月還是八月',
        detail: '誤解詩歌情感與結構功能',
        wrongHint: '本課清楚寫出三月開季招魚祭與八月屋前共享，修辭是為了讓畫面與情感更動人喔！',
      },
    ],
    correctOptionId: 'rhythm_emotion',
    explanation: '呼告喚起熱情、頂真串聯節奏、類疊展現豐足畫面，三大修辭聯手譜出蘭嶼海灣之歌！',
  },
];

interface L04ChainTemplate {
  id: string;
  badgeLabel: string;
  prompt: string;
  firstHalf: string;
  bridgeWord: string;
  correctPair: [L04ChainTile, L04ChainTile];
  distractors: [L04ChainTile, L04ChainTile];
  explanation: string;
}

const STAGE3_CHAIN_TEMPLATES: readonly L04ChainTemplate[] = [
  {
    id: 'l04-s3-chain-wait',
    badgeLabel: '互動頂真接龍',
    prompt: '請依序點選 2 張詞卡，把課文這句詩首尾相連拼成完整的「頂真句」！',
    firstHalf: '讓家人安心等待，',
    bridgeWord: '等待',
    correctPair: [
      { id: 'c1-a', text: '等待' },
      { id: 'c1-b', text: '我們捕魚回來。' },
    ],
    distractors: [
      { id: 'c1-d1', text: '安心' },
      { id: 'c1-d2', text: '海邊並列著拼板舟。' },
    ],
    explanation: '「讓家人安心【等待】，【等待】我們捕魚回來。」前後以「等待」緊緊接龍，就是最美的頂真句！',
  },
  {
    id: 'l04-s3-chain-grant',
    badgeLabel: '互動頂真接龍',
    prompt: '依序點選 2 張詞卡接力銜接，完成課文結尾這句充滿祝福的「頂真句」！',
    firstHalf: '期待天神再賜予，',
    bridgeWord: '賜予',
    correctPair: [
      { id: 'c2-a', text: '賜予' },
      { id: 'c2-b', text: '下一個豐收的捕魚季。' },
    ],
    distractors: [
      { id: 'c2-d1', text: '期待' },
      { id: 'c2-d2', text: '三月的微風吹過山頭。' },
    ],
    explanation: '「期待天神再【賜予】，【賜予】下一個豐收的捕魚季。」以「賜予」承上啟下，餘韻無窮！',
  },
  {
    id: 'l04-s3-chain-ocean',
    badgeLabel: '互動頂真接龍',
    prompt: '運用剛學會的頂真接龍規則，依序點選 2 張詞卡完成這句蘭嶼晨曦詩句！',
    firstHalf: '晨曦輕輕照亮大海，',
    bridgeWord: '大海',
    correctPair: [
      { id: 'c3-a', text: '大海' },
      { id: 'c3-b', text: '迎來展翅躍動的飛魚。' },
    ],
    distractors: [
      { id: 'c3-d1', text: '晨曦' },
      { id: 'c3-d2', text: '把書包整理整齊出發。' },
    ],
    explanation: '「晨曦輕輕照亮【大海】，【大海】迎來展翅躍動的飛魚。」緊咬結尾詞「大海」再接下去，頂真成功！',
  },
  {
    id: 'l04-s3-chain-fish',
    badgeLabel: '互動頂真接龍',
    prompt: '請依序點選 2 張詞卡，接出首尾相扣的蘭嶼共享「頂真句」！',
    firstHalf: '屋前掛滿銀白飛魚，',
    bridgeWord: '飛魚',
    correctPair: [
      { id: 'c4-a', text: '飛魚' },
      { id: 'c4-b', text: '陪伴全家人歡聚共享。' },
    ],
    distractors: [
      { id: 'c4-d1', text: '屋前' },
      { id: 'c4-d2', text: '在高山樹洞裡睡覺。' },
    ],
    explanation: '「屋前掛滿銀白【飛魚】，【飛魚】陪伴全家人歡聚共享。」完美展現頂真首尾相連的韻律！',
  },
];

export function generateMandarin4bL04Stage3Round(
  rng: Mandarin4bL04RngFn = Math.random
): L04Stage3Task[] {
  const identifies = drawFreshItems({
    deckKey: 'mandarin-4b-l04-s3-id',
    pool: STAGE3_IDENTIFY_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER,
  }).map((t) => ({
    ...t,
    options: shuffleWithoutOriginalOrder(t.options, rng, (o) => o.id),
  }));

  const [chainTpl] = drawFreshItems({
    deckKey: 'mandarin-4b-l04-s3-chain',
    pool: STAGE3_CHAIN_TEMPLATES,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });

  const rawTiles = [...chainTpl.correctPair, ...chainTpl.distractors];
  const shuffledTiles = shuffleWithoutOriginalOrder(rawTiles, rng, (tile) => tile.id) as [
    L04ChainTile,
    L04ChainTile,
    L04ChainTile,
    L04ChainTile,
  ];

  const chainTask: L04Stage3ChainTask = {
    kind: 'dingzhen_chain',
    id: chainTpl.id,
    badgeLabel: chainTpl.badgeLabel,
    prompt: chainTpl.prompt,
    firstHalf: chainTpl.firstHalf,
    correctPair: [chainTpl.correctPair[0].id, chainTpl.correctPair[1].id],
    tiles: shuffledTiles,
    bridgeWord: chainTpl.bridgeWord,
    explanation: chainTpl.explanation,
  };

  return [...identifies, chainTask];
}

export function evaluateL04Stage3Identify(
  task: L04Stage3IdentifyTask,
  selectedOptionId: string | null
): Mandarin4bL04EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一個修辭卡片，再按下「送出辨識」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `修辭節奏滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '再默念一次詩句，觀察有沒有直接呼喚名字，或前尾接後頭的接龍詞！',
    misconceptionTag: 'l04_rhetoric_identify',
  };
}

export function evaluateL04Stage3Chain(
  task: L04Stage3ChainTask,
  slots: readonly [string | null, string | null]
): Mandarin4bL04EvalResult {
  if (!slots[0] || !slots[1]) {
    return {
      passed: false,
      feedback: '請先點選 2 張詞卡依序排入「銜接頭詞」與「後半句」兩個格子，再按送出喔！',
    };
  }
  if (slots[0] === task.correctPair[0] && slots[1] === task.correctPair[1]) {
    return {
      passed: true,
      feedback: `頂真接龍成功！${task.explanation}`,
    };
  }
  if (slots[0] !== task.correctPair[0]) {
    return {
      passed: false,
      feedback: '看看前半句最後面停在哪兩個字？頂真的第一格要緊接著「上一句結尾詞」喔！點格子可退回重排！',
      misconceptionTag: 'l04_dingzhen_chain',
    };
  }
  return {
    passed: false,
    feedback: '第一格的頂真銜接詞接對了！再檢查看看第二格的後半句有沒有符合這首飛魚詩的情境喔！',
    misconceptionTag: 'l04_dingzhen_chain',
  };
}

/* ============================================================================
 * 第 4 關｜三月招魚祭 ➔ 八月共享永續圖（題庫 8 題，每輪抽 3 題：時節對應 2 ＋ 海洋倫理 1）
 * ========================================================================== */

export type L04SeasonView = 'march' | 'august';

export type L04Stage4Kind = 'season_match' | 'ocean_ethics';

export interface L04Stage4Option {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L04Stage4Task {
  id: string;
  kind: L04Stage4Kind;
  badgeLabel: string;
  suggestedSeason: L04SeasonView;
  excerpt: string;
  prompt: string;
  options: L04Stage4Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: string;
}

const STAGE4_SEASON_POOL: readonly L04Stage4Task[] = [
  {
    id: 'l04-s4-sea-march-ritual',
    kind: 'season_match',
    badgeLabel: '蘭嶼時節儀式對照',
    suggestedSeason: 'march',
    excerpt: '一艘艘拼板舟並列海邊，達悟族勇士頭戴銀盔、朝向大海高舉雄雞，虔誠呼喊「阿里棒棒！」。',
    prompt: '這幅莊嚴熱烈的「招魚祭」開季景象，出現在蘭嶼的哪一個時節？代表什麼意義？',
    options: [
      {
        id: 'march_open',
        label: '三月的蘭嶼：飛魚季正式展開，舉行招魚祭召喚飛魚並祈求平安豐足',
        detail: '開季祈福・迎接隨黑潮到來的阿里棒棒',
        wrongHint: '',
      },
      {
        id: 'august_close',
        label: '八月的蘭嶼：飛魚季已結束，大家收船不再向大海召喚飛魚',
        detail: '季末團聚・停止捕撈飛魚',
        wrongHint: '高舉雄雞「召喚」飛魚、拼板舟並列準備出海，是捕魚季剛開始的儀式喔！再對照三月與八月！',
      },
      {
        id: 'december_snow',
        label: '十二月的蘭嶼：在冰天雪地裡舉辦溜冰比賽',
        detail: '寒冷冬季雪景活動',
        wrongHint: '蘭嶼位於溫暖的東南海域，本課描寫的是三月招魚祭到八月共享飛魚的時節變化喔！',
      },
    ],
    correctOptionId: 'march_open',
    explanation: '三月是飛魚季的起點！勇士頭戴銀盔高舉雄雞召喚飛魚，揭開一年一度神聖的飛魚季序幕！',
    misconceptionTag: 'l04_season_timeline',
  },
  {
    id: 'l04-s4-sea-august-share',
    kind: 'season_match',
    badgeLabel: '蘭嶼時節儀式對照',
    suggestedSeason: 'august',
    excerpt: '一串串銀白飛魚張掛在傳統屋前，全家人懷著感激之心歡聚一堂，共同品嘗大海的恩賜。',
    prompt: '這幅溫暖豐足的「屋前曬飛魚與全家共享」畫面，對應蘭嶼飛魚季的哪個階段？',
    options: [
      {
        id: 'august_share',
        label: '八月的蘭嶼：捕魚季尾聲，全家歡聚共享飛魚並守住保育約定',
        detail: '感恩收季・期待下一個豐收年',
        wrongHint: '',
      },
      {
        id: 'march_start',
        label: '三月的蘭嶼：剛準備推船出海，還沒開始捕撈飛魚',
        detail: '開季招魚祭階段',
        wrongHint: '既然屋前已經張掛「一串串飛魚」且全家人歡聚共享，代表已是豐收尾聲囉！想想是哪個月份！',
      },
      {
        id: 'january_empty',
        label: '一月的蘭嶼：飛魚還沒游來，海邊完全看不到飛魚',
        detail: '非飛魚季節',
        wrongHint: '課文以「三月開季」與「八月收季共享」前後呼應，屋前掛滿飛魚屬於收季時節喔！',
      },
    ],
    correctOptionId: 'august_share',
    explanation: '八月的蘭嶼洋溢豐收與感恩，一串串屋前飛魚見證了族人的辛勤，也提醒大家懂得適時收手！',
    misconceptionTag: 'l04_season_timeline',
  },
  {
    id: 'l04-s4-sea-march-prayer',
    kind: 'season_match',
    badgeLabel: '開季祈願重點',
    suggestedSeason: 'march',
    excerpt: '三月招魚祭中，達悟族人面向蔚藍大海向天神獻上雙重祈禱。',
    prompt: '課文裡三月開季時，族人向天神祈求哪兩件最重要的心願？',
    options: [
      {
        id: 'abundant_and_safe',
        label: '祈求賜予豐足的阿里棒棒，並且保佑勇士出海捕魚順利平安、讓家人安心等待',
        detail: '兼顧食物豐足與親人出海平安的雙重祝福',
        wrongHint: '',
      },
      {
        id: 'gold_and_cars',
        label: '祈求海浪沖上滿滿黃金寶箱和高級跑車',
        detail: '追求財富炫耀與現代交通工具',
        wrongHint: '達悟族的傳統祭典祈求的是大海賜予豐足飛魚與出海平安，並不是黃金跑車喔！',
      },
      {
        id: 'catch_all_year',
        label: '祈求讓飛魚永遠游不走，好讓大家一年十二個月每天抓不停',
        detail: '違背季節休漁與不貪求原則',
        wrongHint: '達悟族非常尊重季節更迭與海洋休養，絕不會祈求全年無休把飛魚抓光喔！',
      },
    ],
    correctOptionId: 'abundant_and_safe',
    explanation: '「豐足的阿里棒棒」與「出海順利平安」，道出海洋民族最真摯樸實的生存期盼！',
    misconceptionTag: 'l04_season_timeline',
  },
  {
    id: 'l04-s4-sea-compare',
    kind: 'season_match',
    badgeLabel: '三月與八月結構對照',
    suggestedSeason: 'august',
    excerpt: '整首《阿里棒棒》先寫三月的蘭嶼，再寫八月的蘭嶼，首尾彼此呼應。',
    prompt: '從三月到八月的兩段描寫中，最能看出達悟族對待大海的哪一種核心態度？',
    options: [
      {
        id: 'respect_and_cycle',
        label: '順應自然時節、對天神與大海心懷崇敬與感恩，懂得適時開季也懂得適時休漁',
        detail: '從三月召喚到八月感恩共享，完整循環',
        wrongHint: '',
      },
      {
        id: 'fear_ocean',
        label: '非常討厭大海，所以三月到八月完全不靠近海邊',
        detail: '與海洋民族親近大海的事實相反',
        wrongHint: '拼板舟並列海邊、高喊阿里棒棒出海捕魚，展現的是熱愛與敬畏大海，不是討厭喔！',
      },
      {
        id: 'only_festival',
        label: '只在乎熱鬧玩樂，完全不關心明年飛魚還會不會游回來',
        detail: '忽略結尾生生不息的永續祈願',
        wrongHint: '看看八月那段最後一句：「期待天神再賜予，賜予下一個豐收的捕魚季」，族人可是超關心永續喔！',
      },
    ],
    correctOptionId: 'respect_and_cycle',
    explanation: '三月順時迎接、八月感恩收手，兩段結構像海洋潮汐般自然呼應，充滿對自然的敬意！',
    misconceptionTag: 'l04_season_timeline',
  },
];

const STAGE4_ETHICS_POOL: readonly L04Stage4Task[] = [
  {
    id: 'l04-s4-eth-sustain',
    kind: 'ocean_ethics',
    badgeLabel: '海洋永續倫理判別',
    suggestedSeason: 'august',
    excerpt: '「我們不貪求、不剩餘，祈求生生不息。」這是本課最動人的海洋保育智慧。',
    prompt: '達悟族人堅持在飛魚季結束後停止捕抓飛魚、也不捕超過所需的量，背後最重要的生態理由是什麼？',
    options: [
      {
        id: 'let_fish_grow',
        label: '讓飛魚群有時間休養生息與繁殖下一代，維持海洋生態平衡，年年都有魚可捕',
        detail: '傳統禁忌正與現代永續漁業精神不謀而合',
        wrongHint: '',
      },
      {
        id: 'fish_disappear_forever',
        label: '因為八月以後所有魚都會變成石頭不能吃',
        detail: '不符合自然生態常識',
        wrongHint: '魚可不會變成石頭喔！想想如果不休漁、一直過度捕撈，對明年的飛魚數量會造成什麼影響！',
      },
      {
        id: 'boats_broken',
        label: '因為拼板舟到了八月全部都會自動沉沒',
        detail: '與傳統造船事實不符',
        wrongHint: '拼板舟保養妥當可以用很久喔！停捕飛魚是出於對海洋資源永續的珍貴智慧！',
      },
    ],
    correctOptionId: 'let_fish_grow',
    explanation: '適時休漁、只取所需，才能讓海洋魚群生生不息，這正是流傳百年的原民永續智慧！',
    misconceptionTag: 'l04_ocean_ethics',
  },
  {
    id: 'l04-s4-eth-overfish',
    kind: 'ocean_ethics',
    badgeLabel: '海洋永續倫理判別',
    suggestedSeason: 'march',
    excerpt: '如果外來大型拖網漁船想趁三月飛魚游來時，把整片海域的飛魚一次抓光光賣大錢……',
    prompt: '站在達悟族海洋倫理的角度，為什麼應該堅決反對這種「一網打盡」的捕撈方式？',
    options: [
      {
        id: 'break_sustainability',
        label: '過度貪求會破壞海洋食物鏈、讓飛魚難以繁衍，最終沒有下一個豐收的捕魚季',
        detail: '違背「不貪求、不剩餘、生生不息」的永續原則',
        wrongHint: '',
      },
      {
        id: 'too_fast',
        label: '只是因為拖網船開太快，海面上浪花不好看',
        detail: '未觸及過度捕撈的生態危機核心',
        wrongHint: '重點不只是浪花好不好看喔！想想如果把大小飛魚一次全部抓光，往後幾年大海會發生什麼事？',
      },
      {
        id: 'support_overfish',
        label: '不應該反對，抓越多代表海洋越熱鬧',
        detail: '把掠奪資源誤當成生態繁榮',
        wrongHint: '無節制抓光魚群只會讓大海變得死寂空蕩，和本課「不貪求、生生不息」背道而馳喔！',
      },
    ],
    correctOptionId: 'break_sustainability',
    explanation: '拒絕一網打盡的貪婪，守住永續捕撈的界線，才能讓阿里棒棒年年躍出蔚藍海面！',
    misconceptionTag: 'l04_ocean_ethics',
  },
  {
    id: 'l04-s4-eth-daily',
    kind: 'ocean_ethics',
    badgeLabel: '生活實踐永續倫理',
    suggestedSeason: 'august',
    excerpt: '讀完《阿里棒棒》後，四年級班上討論如何在平常生活裡響應達悟族「不貪求、不剩餘」的智慧。',
    prompt: '下面哪一位同學的做法，最能把本課的永續精神落實在日常生活中？',
    options: [
      {
        id: 'daily_cherish',
        label: '吃飯時依食量盛取不倒廚餘，並選擇永續海鮮、減少一次性塑膠流入大海',
        detail: '從餐桌惜食到減塑護海，身體力行不貪求不剩餘',
        wrongHint: '',
      },
      {
        id: 'daily_waste',
        label: '點滿滿一桌菜只各咬一口就全部丟掉，覺得這樣才大方',
        detail: '造成大量食物剩餘浪費',
        wrongHint: '這正好違反了「不貪求、不剩餘」的珍惜精神喔！想想哪個行動既惜食又護海！',
      },
      {
        id: 'daily_litter',
        label: '到海邊玩時順手把寶特瓶丟進海裡，覺得海水會把它變不見',
        detail: '塑膠海廢會威脅飛魚與海洋生物生命',
        wrongHint: '塑膠垃圾不會憑空消失，還會傷害海裡所有魚群和海龜喔！再選一個真正愛海的做法！',
      },
    ],
    correctOptionId: 'daily_cherish',
    explanation: '餐桌不剩飯菜＋日常減塑護海，我們在家裡也能每天實踐蘭嶼「不貪求、不剩餘」的大智慧！',
    misconceptionTag: 'l04_ocean_ethics',
  },
  {
    id: 'l04-s4-eth-taboo',
    kind: 'ocean_ethics',
    badgeLabel: '文化禁忌與海洋倫理',
    suggestedSeason: 'march',
    excerpt: '飛魚季期間，達悟族對拼板舟、捕魚方式與食用順序都有許多傳統規範與禁忌。',
    prompt: '我們應該用什麼態度看待達悟族在飛魚季的傳統禁忌與文化規範？',
    options: [
      {
        id: 'understand_respect',
        label: '理解背後蘊含著敬畏自然、保護海洋資源與凝聚部落的智慧，造訪時虛心遵守與尊重',
        detail: '多元文化尊重＋生態永續雙重素養',
        wrongHint: '',
      },
      {
        id: 'mock_ignore',
        label: '覺得那是老規矩不用理會，觀光客想怎麼碰船、怎麼拍照都可以',
        detail: '不尊重在地原住民族文化規範',
        wrongHint: '每一項傳統規範背後都藏著族人對大海與祖先的敬意，觀光客更應該先了解並真心尊重喔！',
      },
      {
        id: 'forbid_tradition',
        label: '要求部落取消所有招魚祭典，改用電動玩具船代替',
        detail: '抹滅珍貴的無形文化資產',
        wrongHint: '飛魚祭與拼板舟文化是台灣非常珍貴的多元文化資產，應該被珍惜傳承與尊重喔！',
      },
    ],
    correctOptionId: 'understand_respect',
    explanation: '看見禁忌背後的生態智慧與敬天之心，懂得虛心尊重，就是最棒的文化小公民！',
    misconceptionTag: 'l04_ocean_ethics',
  },
];

export function generateMandarin4bL04Stage4Round(
  rng: Mandarin4bL04RngFn = Math.random
): L04Stage4Task[] {
  const seasons = drawFreshItems({
    deckKey: 'mandarin-4b-l04-s4-sea',
    pool: STAGE4_SEASON_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const ethics = drawFreshItems({
    deckKey: 'mandarin-4b-l04-s4-eth',
    pool: STAGE4_ETHICS_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });

  return [...seasons, ...ethics].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL04Stage4Answer(
  task: L04Stage4Task,
  selectedOptionId: string | null
): Mandarin4bL04EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張時節或永續判別卡片，再按下「送出判別」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `海洋智慧滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '可以切換左側三月與八月的蘭嶼海灣圖再對照一次喔！',
    misconceptionTag: task.misconceptionTag,
  };
}

/* ============================================================================
 * 第 5 關｜蘭嶼永續邏輯挑戰室（動態 6 選 3：骨牌／矛盾法庭 ＋ 抓錯／推理 ＋ 文化永續思辨）
 * ========================================================================== */

interface L04DominoTemplate {
  templateId: string;
  chainBadge: string;
  chainTitle: string;
  orderedSteps: readonly [
    { id: string; text: string },
    { id: string; text: string },
    { id: string; text: string },
    { id: string; text: string },
  ];
  slotHints: [string, string, string, string];
  summaryText: string;
}

const STAGE5_DOMINO_TEMPLATES: readonly L04DominoTemplate[] = [
  {
    templateId: 'l04_flyingfish_cycle_chain',
    chainBadge: '蘭嶼飛魚季因果骨牌',
    chainTitle: '排出蘭嶼從三月開季到明年再次豐收的 4 步永續循環因果鏈！',
    orderedSteps: [
      { id: 'fc-1', text: '三月飛魚祭展開，勇士並列拼板舟、頭戴銀盔舉雄雞召喚飛魚並祈求平安' },
      { id: 'fc-2', text: '族人依循傳統規範節制捕撈，只取足夠享用的量，絕不貪求也不浪費' },
      { id: 'fc-3', text: '八月飛魚季結束，屋前掛滿飛魚全家共享，並停止捕飛魚讓海休養' },
      { id: 'fc-4', text: '海洋魚群得以安心繁衍生生不息，迎來下一個豐收的捕魚季' },
    ],
    slotHints: [
      '第 1 步是「三月開季」：飛魚季一開始，勇士在海邊舉行什麼祭典祈福？',
      '第 2 步是「節制捕撈」：捕魚期間族人秉持哪一項海洋倫理？',
      '第 3 步是「八月收季」：八月飛魚季尾聲，族人怎麼共享並讓海洋休息？',
      '第 4 步是「永續回報」：因為懂得休養生息，來年大海帶來什麼美好循環？',
    ],
    summaryText:
      '三月招魚祈福 ➔ 節制捕撈不貪求 ➔ 八月共享適時休漁 ➔ 魚群生生不息年年豐收，永續循環太美了！',
  },
  {
    templateId: 'l04_respect_traveler_chain',
    chainBadge: '友善旅人因果骨牌',
    chainTitle: '排出拜訪蘭嶼部落時，如何用尊重文化的態度守護珍貴傳統的 4 步因果鏈！',
    orderedSteps: [
      { id: 'rt-1', text: '出發蘭嶼前先認識達悟族飛魚季習俗，了解不可隨意碰觸拼板舟等規範' },
      { id: 'rt-2', text: '抵達海灣後保持適當距離靜靜欣賞，拍照前先禮貌詢問在地族人同意' },
      { id: 'rt-3', text: '傳統祭典不受干擾、拼板舟完好無損，旅人與部落居民彼此信任交流' },
      { id: 'rt-4', text: '把帶走垃圾與尊重多元文化的觀念分享給親友，讓蘭嶼山海與文化長久延續' },
    ],
    slotHints: [
      '第 1 步是「行前功課」：去拜訪不同文化的部落前，應該先做什麼準備？',
      '第 2 步是「現場禮儀」：到了海灣看到拼板舟與族人，應該怎麼展現尊重？',
      '第 3 步是「溫馨互動」：因為旅人守規矩有禮貌，部落與祭典呈現什麼樣貌？',
      '第 4 步是「長遠傳承」：離開後把這份尊重與減塑習慣傳開，帶來什麼結果？',
    ],
    summaryText:
      '行前認識規範 ➔ 現場禮貌不打擾 ➔ 傳統完整彼此信任 ➔ 分享觀念永續傳承，就是滿分文化旅人！',
  },
  {
    templateId: 'l04_ocean_clean_chain',
    chainBadge: '潔淨海灣因果骨牌',
    chainTitle: '排出日常減塑惜食如何幫助蘭嶼飛魚與海洋生生不息的 4 步因果鏈！',
    orderedSteps: [
      { id: 'oc-1', text: '在日常生活中實踐不貪求不剩餘，自備環保杯袋減少一次性塑膠垃圾' },
      { id: 'oc-2', text: '隨海流漂往離島與黑潮海域的塑膠微粒與廢棄物逐漸減少' },
      { id: 'oc-3', text: '飛魚與其他海洋生物在潔淨海域安心洄游覓食，不再誤食垃圾' },
      { id: 'oc-4', text: '健康豐沛的海洋生態得以代代延續，人類也能永續共享大海的恩賜' },
    ],
    slotHints: [
      '第 1 步是「日常起點」：我們每個人在日常生活裡可以先落實哪件事？',
      '第 2 步是「海流改變」：垃圾減少後，黑潮與離島海域環境出現什麼變化？',
      '第 3 步是「魚群受惠」：海水更潔淨安全後，飛魚群處在什麼狀態？',
      '第 4 步是「世代永續」：海洋恢復生機後，最終帶來什麼長遠祝福？',
    ],
    summaryText:
      '日常惜食減塑 ➔ 海域海廢減少 ➔ 飛魚安心洄游 ➔ 海洋生態代代永續，每個小行動都有大力量！',
  },
];

interface L04CourtRawClue {
  id: string;
  speaker: string;
  text: string;
  badgeText: string;
}

interface L04CourtTemplate {
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  rawClues: readonly [L04CourtRawClue, L04CourtRawClue, L04CourtRawClue, L04CourtRawClue];
  conflictPair: readonly [string, string];
  rawReasons: readonly [
    { id: string; text: string; isCorrect: boolean },
    { id: string; text: string; isCorrect: boolean },
    { id: string; text: string; isCorrect: boolean },
  ];
  resolutionSummary: string;
}

/**
 * 矛盾法庭題庫：嚴守完全中性標籤（絕不出現暗示破梗詞），並通過 verifyUniqueContradictionWitness 雙見證世界驗證
 */
const STAGE5_COURT_TEMPLATES: readonly L04CourtTemplate[] = [
  {
    templateId: 'l04_court_sustain_rule',
    caseBadge: '蘭嶼海灣矛盾法庭',
    caseTitle: '漁季規範檔案：達悟族對待飛魚捕撈究竟秉持什麼原則？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '部落文化誌',
        badgeText: '田野紀錄',
        text: '達悟族人堅守「不貪求、不剩餘」的海洋倫理，八月季末後停止捕飛魚，祈求魚群生生不息。',
      },
      {
        id: 'clue-b',
        speaker: '港灣訪客錄',
        badgeText: '遊記摘錄',
        text: '飛魚季應該一年到頭天天無限抓光光，抓越多剩越多才代表最懂海洋永續。',
      },
      {
        id: 'clue-c',
        speaker: '詩歌筆記組',
        badgeText: '修辭整理',
        text: '「讓家人安心等待，等待我們捕魚回來」運用了首尾相連的頂真修辭。',
      },
      {
        id: 'clue-d',
        speaker: '語文港灣站',
        badgeText: '字形筆記',
        text: '「一艘拼板舟」的「艘」是舟部，「頭戴銀盔」的「戴」是戈部。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張指出族人堅守不貪求、不剩餘並按季休漁，另一張卻主張全年無限抓光還越剩越好，兩張正面衝突！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為「等待，等待」不屬於頂真修辭，所以詩歌筆記組的紀錄互相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為「艘」字不是舟部，所以語文港灣站的筆記與其他卡片衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '部落文化誌記錄了「不貪求、不剩餘」與季節休漁，港灣訪客錄卻宣稱全年無限捕光，兩者截然對立！懂得節制才能讓大海生生不息！',
  },
  {
    templateId: 'l04_court_boat_etiquette',
    caseBadge: '蘭嶼海灣矛盾法庭',
    caseTitle: '海灘禮儀檔案：遊客在蘭嶼海邊看見傳統拼板舟時，可以怎麼做？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '海灣導覽員',
        badgeText: '文化須知',
        text: '拼板舟對達悟族人神聖而珍貴，旅人應保持距離靜靜欣賞，未經同意不可隨意碰觸或跨坐拍照。',
      },
      {
        id: 'clue-b',
        speaker: '旅行打卡記',
        badgeText: '心得筆記',
        text: '看到海邊停放的拼板舟，遊客不用詢問就可以直接爬進船裡站著跳躍拍照留念。',
      },
      {
        id: 'clue-c',
        speaker: '時節觀察卡',
        badgeText: '曆法資料',
        text: '三月的蘭嶼舉辦招魚祭迎接飛魚季，八月則是在屋前張掛一串串飛魚全家共享。',
      },
      {
        id: 'clue-d',
        speaker: '詞彙小檔案',
        badgeText: '族語整理',
        text: '「阿里棒棒」在達悟族語裡指的是隨黑潮游到蘭嶼海域的飛魚。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張說明未經同意不可隨意碰觸或跨坐拼板舟，另一張卻說不用詢問就能爬進船裡跳躍拍照，兩張直接對立！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為招魚祭不是在三月舉行，所以時節觀察卡和其他檔案打架。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為「阿里棒棒」不是飛魚，所以詞彙小檔案互相矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '海灣導覽員提醒保持距離不隨意碰船，旅行打卡記卻說可直接爬進去跳躍拍照，兩者直接衝突！尊重在地文化禁忌是最基本也最溫暖的旅遊禮貌！',
  },
  {
    templateId: 'l04_court_rhetoric',
    caseBadge: '蘭嶼海灣矛盾法庭',
    caseTitle: '詩歌節奏檔案：怎麼分辨《阿里棒棒》裡的「呼告」與「頂真」？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '朗讀欣賞組',
        badgeText: '課堂筆記',
        text: '「阿里棒棒！」直接向飛魚呼喊是呼告；「期待天神再賜予，賜予下一個豐收的捕魚季」前尾接後頭是頂真。',
      },
      {
        id: 'clue-b',
        speaker: '讀書交流卡',
        badgeText: '整理摘記',
        text: '這首詩完全沒有用到任何呼告或頂真修辭，也沒有任何重複銜接的句子。',
      },
      {
        id: 'clue-c',
        speaker: '祭典見聞錄',
        badgeText: '圖文摘要',
        text: '招魚祭時達悟族勇士頭戴銀盔，面向大海高舉雄雞祈求平安豐收。',
      },
      {
        id: 'clue-d',
        speaker: '海風環保組',
        badgeText: '行動紀錄',
        text: '旅人把隨身垃圾帶回處理、減少一次性塑膠，有助守護蘭嶼清澈海域。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張清楚列舉本課的呼告與頂真詩句，另一張卻斷言整首詩完全沒有呼告、頂真或重複銜接句，兩張互相矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為招魚祭不可能看到銀盔，所以祭典見聞錄和其他卡片打架。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為帶走垃圾無法保護海灣，所以海風環保組的紀錄互相矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '朗讀欣賞組舉出具體呼告與頂真詩句，讀書交流卡卻宣稱整首詩完全沒有這些修辭，兩者正面矛盾！呼告與頂真正是本課最迷人的兩大修辭！',
  },
];

export interface L04Stage5MythReason {
  id: string;
  text: string;
  wrongHint: string;
}

export interface L04Stage5MythTask {
  kind: 'culture_myth';
  id: string;
  badgeLabel: string;
  statementQuote: string;
  isStatementCorrect: boolean;
  reasons: L04Stage5MythReason[];
  correctReasonId: string;
  explanation: string;
}

const STAGE5_MYTH_POOL: readonly L04Stage5MythTask[] = [
  {
    kind: 'culture_myth',
    id: 'l04-s5-myth-dai',
    badgeLabel: '部件形近字抓錯',
    statementQuote:
      '「『帶銀盔』和『戴銀盔』寫哪一個字都可以，反正兩個字讀音一樣、部首也完全一樣！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'dai_diff',
        text: '穿戴在頭上要用戈部的「戴」（戴銀盔、戴帽子）；巾部的「帶」表示攜帶或帶領，兩字部首與意思都不同。',
        wrongHint: '',
      },
      {
        id: 'both_boat',
        text: '因為「戴」和「帶」都是舟部，專門用來算船的數量。',
        wrongHint: '舟部是「艘、舟」喔！「戴」是戈部、「帶」是巾部，都不是舟部！',
      },
      {
        id: 'no_helmet',
        text: '因為銀盔是拿在手上當船槳的，不能戴在頭上。',
        wrongHint: '銀盔是達悟族勇士在招魚祭配戴在頭上的傳統頭飾喔！再挑出正確區分部首與字義的理由！',
      },
    ],
    correctReasonId: 'dai_diff',
    explanation: '「戴」是戈部（戴銀盔），「帶」是巾部（攜帶），分清楚部首就永遠不寫錯別字！',
  },
  {
    kind: 'culture_myth',
    id: 'l04-s5-myth-dingzhen',
    badgeLabel: '詩歌修辭抓錯',
    statementQuote:
      '「『一艘艘拼板舟』重複了『艘』字，所以它和『讓家人安心等待，等待我們捕魚回來』一樣都是呼告修辭！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'rhetoric_exact',
        text: '「一艘艘」是類疊，「等待，等待……」前尾接後頭是頂真；直接向對象高喊「阿里棒棒！」才是呼告。',
        wrongHint: '',
      },
      {
        id: 'all_questions',
        text: '其實這兩句全部都是提出疑問的設問修辭。',
        wrongHint: '這兩句裡完全沒有問號也沒有提問喔！回想類疊、頂真和呼告各自的特色！',
      },
      {
        id: 'no_rhetoric_in_poem',
        text: '抒情詩歌裡本來就不能使用任何修辭技巧。',
        wrongHint: '詩歌最擅長運用呼告、頂真、類疊等修辭創造音樂節奏與情感共鳴喔！',
      },
    ],
    correctReasonId: 'rhetoric_exact',
    explanation: '呼告喊名字、頂真首尾接龍、類疊疊字詞，三種修辭分得一清二楚！',
  },
  {
    kind: 'culture_myth',
    id: 'l04-s5-myth-season',
    badgeLabel: '蘭嶼時節抓錯',
    statementQuote:
      '「蘭嶼達悟族是在八月舉行招魚祭開始捕飛魚，然後等到隔年三月再把飛魚掛在屋前結束飛魚季！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'march_to_aug',
        text: '時節寫反了！三月是招魚祭開季召喚飛魚與出海祈福，八月才是季末屋前掛滿飛魚、全家共享與休漁。',
        wrongHint: '',
      },
      {
        id: 'one_day_only',
        text: '飛魚季其實只有一天，早上開始晚上就全部結束了。',
        wrongHint: '課文橫跨三月的蘭嶼到八月的蘭嶼，並不是只有一天喔！再看看哪個理由點出真正的時節順序！',
      },
      {
        id: 'never_eat_fish',
        text: '因為達悟族人只觀賞飛魚，八月時並不會全家共享飛魚。',
        wrongHint: '課文寫八月屋前張掛一串串飛魚，全家懷著感激歡聚共享喔！',
      },
    ],
    correctReasonId: 'march_to_aug',
    explanation: '三月招魚開季 ➔ 八月共享收季，把時節順序記穩就能讀懂整首詩的結構！',
  },
  {
    kind: 'culture_myth',
    id: 'l04-s5-myth-overfish',
    badgeLabel: '海洋永續迷思抓錯',
    statementQuote:
      '「大海裡的飛魚多到抓不完，為了讓大家吃得更過癮，應該把所有大小飛魚全年捕光光才划算！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'sustain_balance',
        text: '海洋資源有限，唯有像達悟族一樣依季節捕撈、不貪求不剩餘，魚群才能繁衍達到生生不息。',
        wrongHint: '',
      },
      {
        id: 'fish_walk_land',
        text: '因為飛魚捕光之後會自動從山上的樹洞長出來，所以不必擔心。',
        wrongHint: '飛魚是海洋洄游生物，過度捕撈會讓族群銳減，絕不會從樹洞冒出來喔！',
      },
      {
        id: 'eat_plastic',
        text: '因為沒有飛魚吃的時候，可以改吃海面上的塑膠袋。',
        wrongHint: '塑膠袋會汙染海洋並危害生物健康，絕不能當食物喔！挑出真正符合永續倫理的理由！',
      },
    ],
    correctReasonId: 'sustain_balance',
    explanation: '大海的資源並不是取之不盡，唯有節制捕撈、不貪求不剩餘，才能年年遇見飛魚躍浪！',
  },
];

export interface L04Stage5DeductionCard {
  id: string;
  title: string;
  subtitle: string;
  wrongHint: string;
}

export interface L04Stage5DeductionTask {
  kind: 'culture_deduction';
  id: string;
  badgeLabel: string;
  prompt: string;
  clues: string[];
  cards: L04Stage5DeductionCard[];
  correctCardId: string;
  explanation: string;
}

const STAGE5_DEDUCTION_POOL: readonly L04Stage5DeductionTask[] = [
  {
    kind: 'culture_deduction',
    id: 'l04-s5-ded-boat',
    badgeLabel: '蘭嶼文化檔案推理',
    prompt: '逐條核對三條線索，鎖定唯一符合全部條件的蘭嶼文化代表物！',
    clues: [
      '線索 1：由多種天然木材精巧拼接而成，船身繪有紅、白、黑傳統紋飾。',
      '線索 2：搭配的量詞是「一艘艘」（舟部）。',
      '線索 3：三月飛魚祭並列在蘭嶼海邊，旅人未經同意不可任意碰觸或跨坐。',
    ],
    cards: [
      {
        id: 'tatala_boat',
        title: '拼板舟',
        subtitle: '一艘艘・紅白黑雕紋・傳統漁船',
        wrongHint: '',
      },
      {
        id: 'silver_helmet',
        title: '銀盔',
        subtitle: '一頂頂・祭典頭飾・配戴於頭頂',
        wrongHint: '銀盔搭配的量詞是「一頂」，不是「一艘艘」喔！再對照線索 1 與線索 2！',
      },
      {
        id: 'flying_fish',
        title: '阿里棒棒（飛魚）',
        subtitle: '一串串・春季隨黑潮洄游',
        wrongHint: '飛魚不是由木材拼接而成，也不是用「一艘艘」計算喔！',
      },
      {
        id: 'rooster',
        title: '雄雞',
        subtitle: '一隻隻・招魚祭時高舉祈福',
        wrongHint: '雄雞不是舟部量詞「一艘艘」搭配的傳統船隻喔！',
      },
    ],
    correctCardId: 'tatala_boat',
    explanation: '紅白黑木板拼接、量詞「一艘艘」、三月並列海邊且須尊重禁忌的，正是達悟族拼板舟！',
  },
  {
    kind: 'culture_deduction',
    id: 'l04-s5-ded-rhetoric',
    badgeLabel: '詩歌修辭檔案推理',
    prompt: '讀完三條修辭線索，鎖定唯一完全吻合的修辭名稱卡！',
    clues: [
      '線索 1：必須以上一句最結尾的詞語，緊接著當作下一句最開頭的詞語。',
      '線索 2：課文例句包括「讓家人安心等待，等待我們捕魚回來」。',
      '線索 3：不是直接高聲呼喊對象的名字，也不只是單純的疊字量詞。',
    ],
    cards: [
      {
        id: 'rhet_dingzhen',
        title: '頂真修辭',
        subtitle: '前尾接後頭・環環相扣',
        wrongHint: '',
      },
      {
        id: 'rhet_hugao',
        title: '呼告修辭',
        subtitle: '直接喊出對象名字如「阿里棒棒！」',
        wrongHint: '線索 3 說「不是直接高聲呼喊對象的名字」，所以排除呼告喔！',
      },
      {
        id: 'rhet_leidie',
        title: '類疊修辭',
        subtitle: '如「一艘艘」「一串串」疊字重複',
        wrongHint: '線索 3 排除了單純疊字量詞，而且線索 1 明確指向「前句尾詞接下句頭詞」喔！',
      },
      {
        id: 'rhet_shewen',
        title: '設問修辭',
        subtitle: '透過提問引導讀者思考',
        wrongHint: '「等待，等待我們捕魚回來」沒有問號也不是提問喔！再核對三條線索！',
      },
    ],
    correctCardId: 'rhet_dingzhen',
    explanation: '前句結尾詞緊接下句開頭詞，正是讓《阿里棒棒》節奏流暢動人的「頂真修辭」！',
  },
  {
    kind: 'culture_deduction',
    id: 'l04-s5-ded-word',
    badgeLabel: '部首與字形檔案推理',
    prompt: '比對三條漢字偵探線索，找出唯一符合所有條件的漢字卡！',
    clues: [
      '線索 1：部首是「戈」部，絕不是「巾」部或「舟」部。',
      '線索 2：意思是把帽子、眼鏡或傳統銀盔放上頭頂或身上。',
      '線索 3：常出現在「頭＿＿銀盔」這個詞組裡。',
    ],
    cards: [
      {
        id: 'char_dai_wear',
        title: '戴',
        subtitle: '戈部・頭戴銀盔',
        wrongHint: '',
      },
      {
        id: 'char_dai_bring',
        title: '帶',
        subtitle: '巾部・帶領攜帶',
        wrongHint: '線索 1 說「絕不是巾部」喔！「帶」正是巾部，用來表示攜帶帶領！',
      },
      {
        id: 'char_sou',
        title: '艘',
        subtitle: '舟部・一艘拼板舟',
        wrongHint: '線索 1 排除了舟部喔！「艘」是用來算船的量詞！',
      },
      {
        id: 'char_zhao',
        title: '召',
        subtitle: '口部・召喚飛魚',
        wrongHint: '「召」是口部，用在「召喚」，不是把銀盔放在頭上的動詞喔！',
      },
    ],
    correctCardId: 'char_dai_wear',
    explanation: '戈部、表示把頭盔戴在頭上的唯一目標字，就是「戴銀盔」的「戴」！',
  },
  {
    kind: 'culture_deduction',
    id: 'l04-s5-ded-month',
    badgeLabel: '蘭嶼漁季時節推理',
    prompt: '依據三條時節線索，鎖定唯一符合的飛魚季階段檔案！',
    clues: [
      '線索 1：屋前已經張掛著「一串串飛魚」，不再出海大規模追捕飛魚。',
      '線索 2：全家人歡聚一堂共享豐收，懷著感恩之心期待來年再賜予。',
      '線索 3：對應課文後半段「不貪求、不剩餘，祈求生生不息」的永續約定。',
    ],
    cards: [
      {
        id: 'phase_august',
        title: '八月共享收季',
        subtitle: '屋前掛飛魚・全家團聚・休漁永續',
        wrongHint: '',
      },
      {
        id: 'phase_march',
        title: '三月招魚開季',
        subtitle: '並列拼板舟・高舉雄雞召喚祈福',
        wrongHint: '三月是剛開季舉行招魚祭準備出海，還沒到屋前掛滿飛魚收季休漁的時候喔！',
      },
      {
        id: 'phase_january',
        title: '寒冬冰封期',
        subtitle: '非本課描寫之蘭嶼飛魚季階段',
        wrongHint: '蘭嶼並不會寒冬冰封，課文重點呈現三月與八月兩個核心階段喔！',
      },
      {
        id: 'phase_all_year',
        title: '全年無休狂捕期',
        subtitle: '違背不貪求不剩餘之永續規範',
        wrongHint: '線索 1 與線索 3 明確說停止捕飛魚並守住不貪求、不剩餘喔！',
      },
    ],
    correctCardId: 'phase_august',
    explanation: '屋前掛滿一串串飛魚、全家共享並適時休漁祈求生生不息的，正是「八月共享收季」！',
  },
];

export interface L04Stage5DecisionOption {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L04Stage5DecisionTask {
  id: string;
  badgeLabel: string;
  scenario: string;
  prompt: string;
  options: L04Stage5DecisionOption[];
  correctOptionId: string;
  explanation: string;
}

const STAGE5_DECISION_POOL: readonly L04Stage5DecisionTask[] = [
  {
    id: 'l04-s5-dec-boat',
    badgeLabel: '尊重原民文化＆永續思辨',
    scenario: '暑假全家到蘭嶼旅行，看見海灘上整齊停放著紅白黑雕紋的達悟族拼板舟，好想留念。',
    prompt: '哪一種做法最能展現對達悟族文化的真心尊重？',
    options: [
      {
        id: 'respect_distance',
        label: '站在適當距離靜靜欣賞拼板舟工藝，不隨意碰觸、不跨坐，拍照前也先禮貌徵詢在地居民意願',
        detail: '理解並遵守部落傳統規範，做有溫度的友善旅人',
        wrongHint: '',
      },
      {
        id: 'climb_boat',
        label: '趁海灘沒人注意時跳進拼板舟擺姿勢自拍，覺得不會弄壞就沒關係',
        detail: '違反達悟族重要傳統禁忌與基本禮貌',
        wrongHint: '拼板舟對達悟族人有深厚的文化意義與禁忌，未經同意碰觸或進入船內是非常失禮的喔！',
      },
      {
        id: 'scratch_name',
        label: '拿小石頭在船身木板上刻下自己的名字當成到此一遊紀念',
        detail: '破壞珍貴手工文化資產',
        wrongHint: '每艘拼板舟都是族人費心挑選木材手工拼製的寶藏，絕不可任意刻劃破壞喔！',
      },
    ],
    correctOptionId: 'respect_distance',
    explanation: '先懂規矩、不碰船、禮貌詢問，把尊重放進每一次微笑裡，就是最受歡迎的蘭嶼旅人！',
  },
  {
    id: 'l04-s5-dec-seafood',
    badgeLabel: '尊重原民文化＆永續思辨',
    scenario: '家人在海產市場選購海鮮時，攤位上有季節合宜的當令永續魚種，也有還沒長大的超小魚苗。',
    prompt: '運用課文「不貪求、不剩餘，祈求生生不息」的智慧，我們可以建議家人怎麼挑選？',
    options: [
      {
        id: 'choose_sustainable',
        label: '拒買體型過小的幼魚與瀕危魚種，只買家裡剛好夠吃的當令永續魚產，餐桌珍惜不剩餘',
        detail: '讓幼魚有機會長大繁衍，支持永續海洋循環',
        wrongHint: '',
      },
      {
        id: 'buy_tiny_fish',
        label: '專挑還沒長大的超小魚苗買一大袋，吃不完放壞了直接丟進垃圾桶',
        detail: '既消耗魚類下一代又造成食物浪費',
        wrongHint: '把還沒長大繁殖的幼魚抓光，又買太多吃不完丟掉，正好違背了「不貪求、不剩餘」喔！',
      },
      {
        id: 'never_care',
        label: '買魚只要看價格最便宜就好，完全不必管是否過度捕撈或會不會浪費',
        detail: '忽略消費者選擇對海洋生態的影響力',
        wrongHint: '其實每一次在市場與餐桌上的選擇，都在替海洋投下一張守護票喔！再選一次！',
      },
    ],
    correctOptionId: 'choose_sustainable',
    explanation: '不吃幼魚、不買過量、珍惜餐桌每一口，就是把達悟族海洋永續智慧帶回我們生活的最佳行動！',
  },
  {
    id: 'l04-s5-dec-culture-fair',
    badgeLabel: '尊重原民文化＆永續思辨',
    scenario: '學校舉辦多元文化園遊會，你們小組負責介紹蘭嶼達悟族的《阿里棒棒》飛魚季文化。',
    prompt: '哪一種展示企劃最能正確傳遞原民文化之美與永續價值？',
    options: [
      {
        id: 'accurate_exhibit',
        label: '用圖卡對照三月招魚祭與八月共享時節，朗讀呼告與頂真詩句，並介紹「不貪求、不剩餘」的海洋倫理與尊重禁忌',
        detail: '兼顧文化真實性、詩歌美感與永續精神',
        wrongHint: '',
      },
      {
        id: 'mock_costume',
        label: '隨便亂改傳統祭典儀式搞笑演出，把族人嚴肅的祈福當成笑話',
        detail: '戲謔原住民族神聖祭儀非常缺乏尊重',
        wrongHint: '招魚祭是族人對天神與大海最莊嚴的祈禱，介紹多元文化應該懷抱真誠欣賞與尊重喔！',
      },
      {
        id: 'plastic_giveaway',
        label: '發放大量用完就丟的一次性塑膠氣球與塑膠吸管，讓會場堆滿垃圾',
        detail: '大量一次性塑膠會威脅海洋永續環境',
        wrongHint: '製造大量一次性塑膠垃圾會背離愛護海洋的精神喔！找找最用心且尊重文化的企劃！',
      },
    ],
    correctOptionId: 'accurate_exhibit',
    explanation: '用心考據、真誠朗讀詩歌並傳遞尊重與永續精神，這場文化展一定會感動全校師生！',
  },
  {
    id: 'l04-s5-dec-beach',
    badgeLabel: '尊重原民文化＆永續思辨',
    scenario: '參觀完蘭嶼海灣準備離開時，發現礁岩縫裡卡了幾個被海浪沖上岸的寶特瓶和塑膠繩。',
    prompt: '身為守護「阿里棒棒」家園的小公民，哪一個行動最棒？',
    options: [
      {
        id: 'pick_and_reduce',
        label: '在大人陪同與安全前提下順手撿起人造海廢帶去妥善分類回收，並提醒自己平時少用一次性塑膠',
        detail: '行動減廢＋源頭減塑，守護潔淨黑潮海灣',
        wrongHint: '',
      },
      {
        id: 'kick_to_sea',
        label: '把寶特瓶用力踢回海裡，眼不見為淨就算海灘變乾淨了',
        detail: '把塑膠推回海中只會直接危害飛魚與海龜',
        wrongHint: '把塑膠踢回海裡會害魚群和海龜誤食或被纏住，這可不是清理海灘喔！',
      },
      {
        id: 'take_coral',
        label: '不理會垃圾，反而把海灘上的天然珊瑚碎塊和貝殼裝滿整袋帶回家',
        detail: '帶走天然海岸資源卻留下人造垃圾本末倒置',
        wrongHint: '應該帶走的是不屬於大海的人造垃圾，把天然貝殼珊瑚留給美麗的蘭嶼海灣喔！',
      },
    ],
    correctOptionId: 'pick_and_reduce',
    explanation: '安全順手帶走人造海廢＋日常源頭減塑，就能讓蘭嶼的飛魚星海灣永遠閃閃發亮！',
  },
];

export type L04Stage5NewTask = CausalDominoQuestion | ContradictionCourtQuestion;
export type L04Stage5ClassicTask = L04Stage5MythTask | L04Stage5DeductionTask;

export interface Mandarin4bL04Stage5DynamicRound {
  signature: string;
  newKind: CausalThinkingGameKind;
  newTask: L04Stage5NewTask;
  classicTask: L04Stage5ClassicTask;
  decisionTask: L04Stage5DecisionTask;
}

export function generateMandarin4bL04Stage5Round(
  rng: Mandarin4bL04RngFn = Math.random,
  options?: CausalStage5PoolOptions & { excludeSignatures?: ReadonlySet<string> }
): Mandarin4bL04Stage5DynamicRound {
  const { newKind, classicSlot } = pickNextCausalPoolKinds(rng, options);
  const excluded = options?.excludeSignatures ?? options?.prevSignatures;

  let newTask: L04Stage5NewTask;
  if (newKind === 'causal_domino') {
    const candidates = STAGE5_DOMINO_TEMPLATES.filter((t) => !excluded?.has(`cd:${t.templateId}`));
    const pool = candidates.length > 0 ? candidates : STAGE5_DOMINO_TEMPLATES;
    const [tpl] = drawFreshItems({
      deckKey: 'mandarin-4b-l04-s5-domino',
      pool,
      getId: (t) => t.templateId,
      count: 1,
      rng,
      semesterId: G4S2_SEMESTER,
    });
    newTask = buildShuffledCausalDominoQuestion({
      id: `md-4b-l04-cd-${tpl.templateId}`,
      signature: `cd:${tpl.templateId}`,
      templateId: tpl.templateId,
      chainBadge: tpl.chainBadge,
      chainTitle: tpl.chainTitle,
      orderedSteps: tpl.orderedSteps,
      slotHints: tpl.slotHints,
      summaryText: tpl.summaryText,
      rng,
    });
  } else {
    const candidates = STAGE5_COURT_TEMPLATES.filter((t) => !excluded?.has(`cc:${t.templateId}`));
    const pool = candidates.length > 0 ? candidates : STAGE5_COURT_TEMPLATES;
    const [tpl] = drawFreshItems({
      deckKey: 'mandarin-4b-l04-s5-court',
      pool,
      getId: (t) => t.templateId,
      count: 1,
      rng,
      semesterId: G4S2_SEMESTER,
    });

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

    newTask = buildShuffledContradictionQuestion({
      id: `md-4b-l04-cc-${tpl.templateId}`,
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
  }

  let classicTask: L04Stage5ClassicTask;
  if (classicSlot === 'detective') {
    const [raw] = drawFreshItems({
      deckKey: 'mandarin-4b-l04-s5-myth',
      pool: STAGE5_MYTH_POOL,
      getId: (t) => t.id,
      count: 1,
      rng,
      semesterId: G4S2_SEMESTER,
    });
    classicTask = {
      ...raw,
      reasons: shuffleWithoutOriginalOrder(raw.reasons, rng, (r) => r.id),
    };
  } else {
    const [raw] = drawFreshItems({
      deckKey: 'mandarin-4b-l04-s5-deduction',
      pool: STAGE5_DEDUCTION_POOL,
      getId: (t) => t.id,
      count: 1,
      rng,
      semesterId: G4S2_SEMESTER,
    });
    classicTask = {
      ...raw,
      cards: shuffleWithoutOriginalOrder(raw.cards, rng, (c) => c.id),
    };
  }

  const [rawDec] = drawFreshItems({
    deckKey: 'mandarin-4b-l04-s5-decision',
    pool: STAGE5_DECISION_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const decisionTask: L04Stage5DecisionTask = {
    ...rawDec,
    options: shuffleWithoutOriginalOrder(rawDec.options, rng, (o) => o.id),
  };

  return {
    signature: `${newTask.signature}|${classicTask.id}|${decisionTask.id}`,
    newKind,
    newTask,
    classicTask,
    decisionTask,
  };
}

export function evaluateL04Stage5Myth(
  task: L04Stage5MythTask,
  verdict: 'correct' | 'wrong' | null,
  selectedReasonId: string | null
): Mandarin4bL04EvalResult {
  if (!verdict) {
    return {
      passed: false,
      feedback: '請先判斷這段說法「正確」還是「有問題」，再挑出最合理的一句白話理由喔！',
    };
  }
  const expectedVerdict = task.isStatementCorrect ? 'correct' : 'wrong';
  if (verdict !== expectedVerdict) {
    return {
      passed: false,
      feedback:
        '停下來想想《阿里棒棒》的語文概念與蘭嶼海洋永續觀念——這段說法真的合理嗎？換另一個判斷再挑理由喔！',
      misconceptionTag: 'l04_s5_myth',
    };
  }
  if (!selectedReasonId) {
    return {
      passed: false,
      feedback: '判斷對方向了！請接著在下方點選最合理的一句白話理由！',
    };
  }
  if (selectedReasonId === task.correctReasonId) {
    return {
      passed: true,
      feedback: `抓錯精準！${task.explanation}`,
    };
  }
  const picked = task.reasons.find((r) => r.id === selectedReasonId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '這句理由有點偏離事實，再仔細讀一讀另外兩個理由喔！',
    misconceptionTag: 'l04_s5_myth',
  };
}

export function evaluateL04Stage5Deduction(
  task: L04Stage5DeductionTask,
  selectedCardId: string | null
): Mandarin4bL04EvalResult {
  if (!selectedCardId) {
    return {
      passed: false,
      feedback: '請先用「排除」或直接點選唯一符合全部線索的檔案卡，再按下送出！',
    };
  }
  if (selectedCardId === task.correctCardId) {
    return {
      passed: true,
      feedback: `鎖定目標！${task.explanation}`,
    };
  }
  const picked = task.cards.find((c) => c.id === selectedCardId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '這張檔案卡和其中一條線索對不上，逐條核對三條線索再選一次喔！',
    misconceptionTag: 'l04_s5_deduction',
  };
}

export function evaluateL04Stage5Decision(
  task: L04Stage5DecisionTask,
  selectedOptionId: string | null
): Mandarin4bL04EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一個最能展現尊重原民文化與海洋永續的行動方案喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `永續文化滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '想想看哪一個做法既尊重達悟族傳統，又能守護大海生生不息喔！',
    misconceptionTag: 'l04_s5_sustain',
  };
}

/** 匯出題庫常數供壓力測試、題庫倍數下限檢查與防破梗合規掃描 */
export const MANDARIN_4B_L04_STAGE5_COURT_TEMPLATES_FOR_AUDIT = STAGE5_COURT_TEMPLATES;
export const MANDARIN_4B_L04_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT = STAGE5_DOMINO_TEMPLATES;

export const MANDARIN_4B_L04_POOL_STATS = {
  stage1Total:
    STAGE1_SIMILAR_POOL.length + STAGE1_RADICAL_POOL.length + STAGE1_MEASURE_POOL.length,
  stage1RoundCount: 4,
  stage2Total: STAGE2_CULTURE_POOL.length + STAGE2_IDIOM_POOL.length + STAGE2_MISUSE_POOL.length,
  stage2RoundCount: 4,
  stage3Total: STAGE3_IDENTIFY_POOL.length + STAGE3_CHAIN_TEMPLATES.length,
  stage3RoundCount: 3,
  stage4Total: STAGE4_SEASON_POOL.length + STAGE4_ETHICS_POOL.length,
  stage4RoundCount: 3,
  stage5DominoCount: STAGE5_DOMINO_TEMPLATES.length,
  stage5CourtCount: STAGE5_COURT_TEMPLATES.length,
  stage5MythCount: STAGE5_MYTH_POOL.length,
  stage5DeductionCount: STAGE5_DEDUCTION_POOL.length,
  stage5DecisionCount: STAGE5_DECISION_POOL.length,
} as const;
