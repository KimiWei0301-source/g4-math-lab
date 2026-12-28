/**
 * 翰林四下國語第 1 課《稻間鴨》（作者：林世仁・圖像詩與自然農法）純邏輯引擎
 * - 零 React 依賴、零語音依賴、零紅叉、零斜線分數
 * - 全數 drawFreshItems 皆傳入 semesterId: 'g4s2'，每個抽題子池皆滿足 pool.length >= count * 2，保證相鄰兩輪 0 重複
 * - 統一答錯回饋：首錯絕不洩漏答案、保留作答並提供針對性線索；所有 misconceptionTag 皆精確對齊 MANDARIN_4B_L01_MISCONCEPTION_TAGS
 * - 第 5 關輸出 CausalDominoGame 與 ContradictionCourtGame 題型資料，通過雙見證世界唯一衝突對驗證與完全中性標籤防破梗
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
import { drawFreshItems, type DeckStorageAdapter } from '../../utils/antiRepeatDeck';

export type Mandarin4bL01RngFn = () => number;

export interface Mandarin4bL01DrawOptions {
  storage?: DeckStorageAdapter;
}

export interface Mandarin4bL01EvalResult {
  passed: boolean;
  feedback: string;
}

export function shuffleWithoutOriginalOrder<T>(
  items: readonly T[],
  rng: Mandarin4bL01RngFn = Math.random,
  getKey?: (item: T) => string
): T[] {
  if (items.length <= 1) return [...items];
  const keyOf = getKey ?? ((x: T) => String(x));
  const origKeys = items.map(keyOf);

  for (let attempt = 0; attempt < 16; attempt += 1) {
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

/* ============================================================================
 * 第 1 關｜「甲／申」辨字＆多音字稻田站（部件 甲 vs. 申、多音字、形近字）
 * ========================================================================== */

export type L01Stage1Category = 'component_jia_shen' | 'polyphone' | 'similar_char';

export interface L01Stage1Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L01Stage1Task {
  id: string;
  category: L01Stage1Category;
  misconceptionTag: string;
  categoryBadge: string;
  pairChip: string;
  prompt: string;
  sentenceBefore: string;
  blankLabel: string;
  sentenceAfter: string;
  options: L01Stage1Option[];
  correctOptionId: string;
  explanation: string;
}

const STAGE1_COMPONENT_POOL: readonly L01Stage1Task[] = [
  {
    id: 'l01-s1-comp-ya',
    category: 'component_jia_shen',
    misconceptionTag: 'l01_component_jia_shen',
    categoryBadge: '部件「甲／申」辨識',
    pairChip: '甲 vs. 申',
    prompt: '讀一讀清晨水田的句子，空格裡指的穿梭巡田小水鳥，該選哪一個字？',
    sentenceBefore: '清晨微風輕拂水田，一群白白黃黃的稻間',
    blankLabel: '？',
    sentenceAfter: '已經出發巡邏了。',
    options: [
      {
        id: 'ya',
        label: '鴨',
        subLabel: '鳥部漢字',
        wrongHint: '',
      },
      {
        id: 'shen-stretch',
        label: '伸',
        subLabel: '人部漢字',
        wrongHint: '「伸」含有「申」部件與人部，表示把肢體拉長（伸展），這裡要填的是水鳥名稱喔！',
      },
      {
        id: 'shen-spirit',
        label: '神',
        subLabel: '示部漢字',
        wrongHint: '「神」含有「申」部件與示部，用來形容精神或神氣，不是在水田裡巡邏的小鳥喔！',
      },
    ],
    correctOptionId: 'ya',
    explanation: '「鴨」左邊是上平不出頭的「甲」部件、右邊是「鳥」部，正是本課主角「稻間鴨」！',
  },
  {
    id: 'l01-s1-comp-xia',
    category: 'component_jia_shen',
    misconceptionTag: 'l01_component_jia_shen',
    categoryBadge: '部件「甲／申」辨識',
    pairChip: '甲 vs. 申',
    prompt: '農夫把記錄稻田成長的珍貴相片收進精緻木盒裡，空格應填入哪一個字？',
    sentenceBefore: '阿公打開收藏舊照片的木',
    blankLabel: '？',
    sentenceAfter: '，拿出一張當年稻田大豐收的合影。',
    options: [
      {
        id: 'xia',
        label: '匣',
        subLabel: '匚部漢字',
        wrongHint: '',
      },
      {
        id: 'shen-gent',
        label: '紳',
        subLabel: '糸部漢字',
        wrongHint: '「紳」含有「申」部件，常用在「紳士」指有禮貌的人，並不是裝東西的盒子喔！',
      },
      {
        id: 'shen-stretch',
        label: '伸',
        subLabel: '人部漢字',
        wrongHint: '「伸」是拉長、展開的動作，無法搭配「木＿＿」表示盛裝物品的小盒子喔！',
      },
    ],
    correctOptionId: 'xia',
    explanation: '「匣」外面是代表容器的「匚」部、裡面藏著「甲」部件，指裝小物的小盒子（如木匣、寶匣）！',
  },
  {
    id: 'l01-s1-comp-shen-stretch',
    category: 'component_jia_shen',
    misconceptionTag: 'l01_component_jia_shen',
    categoryBadge: '部件「甲／申」辨識',
    pairChip: '申 vs. 甲',
    prompt: '形容小鴨發現稻葉上的害蟲時，立刻把脖子「拉長」去啄，空格應選哪個字？',
    sentenceBefore: '白鴨看見葉尖停著一隻害蟲，立刻',
    blankLabel: '？',
    sentenceAfter: '長脖子敏捷的一口啄走。',
    options: [
      {
        id: 'shen-stretch',
        label: '伸',
        subLabel: '人部漢字',
        wrongHint: '',
      },
      {
        id: 'ya-rhyme',
        label: '押',
        subLabel: '手部漢字',
        wrongHint: '「押」含「甲」部件，常用在「押韻、押送」，不是把脖子拉長舒展的動作喔！',
      },
      {
        id: 'xia',
        label: '匣',
        subLabel: '匚部漢字',
        wrongHint: '「匣」是名詞，指裝物品的小盒子，句子裡需要表示拉長脖子的動作喔！',
      },
    ],
    correctOptionId: 'shen-stretch',
    explanation: '「伸」由人部與上下出頭的「申」部件組成，表示伸展、伸長，和「神、紳」同屬「申」部件家族！',
  },
  {
    id: 'l01-s1-comp-shen-spirit',
    category: 'component_jia_shen',
    misconceptionTag: 'l01_component_jia_shen',
    categoryBadge: '部件「甲／申」辨識',
    pairChip: '申 vs. 甲',
    prompt: '形容小鴨列隊昂首巡邏時，看起來特別「威風有活力」，空格應選哪一個字？',
    sentenceBefore: '戴著陽光光暈的小鴨巡邏隊踏步前進，模樣真是',
    blankLabel: '？',
    sentenceAfter: '氣十足。',
    options: [
      {
        id: 'shen-spirit',
        label: '神',
        subLabel: '示部漢字',
        wrongHint: '',
      },
      {
        id: 'ya-rhyme',
        label: '押',
        subLabel: '手部漢字',
        wrongHint: '「押氣十足」詞義不通喔！再找找帶有「申」部件、可組成「＿＿氣」與「精＿＿」的字！',
      },
      {
        id: 'zha',
        label: '閘',
        subLabel: '門部漢字',
        wrongHint: '「閘」含「甲」部件與門部，指控制水流的「水閘門」，不是形容威風活力的詞語喔！',
      },
    ],
    correctOptionId: 'shen-spirit',
    explanation: '「神」由示部與上下出頭的「申」部件組成，可用在「神氣、精神抖擻」，展現巡田小鴨的活力！',
  },
];

const STAGE1_POLYPHONE_POOL: readonly L01Stage1Task[] = [
  {
    id: 'l01-s1-poly-jian-1',
    category: 'polyphone',
    misconceptionTag: 'l01_polyphone_context',
    categoryBadge: '多音字語境選音',
    pairChip: '間：ㄐㄧㄢ vs. ㄐㄧㄢˋ',
    prompt: '讀一讀課文題目相關例句，引號裡的「間」表示在稻田裡穿梭，該怎麼唸？',
    sentenceBefore: '農夫運用自然農法，讓可愛的稻「',
    blankLabel: '間',
    sentenceAfter: '」鴨在成排秧苗裡幫忙除草抓蟲。',
    options: [
      {
        id: 'jian1',
        label: 'ㄐㄧㄢ',
        subLabel: '一聲讀音',
        wrongHint: '',
      },
      {
        id: 'jian4',
        label: 'ㄐㄧㄢˋ',
        subLabel: '四聲讀音',
        wrongHint: '四聲 ㄐㄧㄢˋ 用在「間隔、間斷、離間」表示隔開；「稻間、田間」指在稻苗之中，要唸一聲喔！',
      },
      {
        id: 'jian3',
        label: 'ㄐㄧㄢˇ',
        subLabel: '三聲讀音',
        wrongHint: '多音字「間」常用讀音是一聲（田間、中間）與四聲（間隔、間斷），沒有三聲讀音喔！',
      },
    ],
    correctOptionId: 'jian1',
    explanation: '「稻間鴨」的「間」表示處於其中、空間之內，和「田間、林間」一樣都唸一聲 ㄐㄧㄢ！',
  },
  {
    id: 'l01-s1-poly-jian-4',
    category: 'polyphone',
    misconceptionTag: 'l01_polyphone_context',
    categoryBadge: '多音字語境選音',
    pairChip: '間：ㄐㄧㄢˋ vs. ㄐㄧㄢ',
    prompt: '描寫秧苗與秧苗彼此「隔開適當距離」方便小鴨通過，引號裡的「間」該怎麼唸？',
    sentenceBefore: '插秧時留出整齊的「',
    blankLabel: '間',
    sentenceAfter: '」隔距離，讓陽光、微風與稻間鴨都能自由穿梭。',
    options: [
      {
        id: 'jian4',
        label: 'ㄐㄧㄢˋ',
        subLabel: '四聲讀音',
        wrongHint: '',
      },
      {
        id: 'jian1',
        label: 'ㄐㄧㄢ',
        subLabel: '一聲讀音',
        wrongHint: '一聲 ㄐㄧㄢ 用在「房間、田間」指空間內部；「＿＿隔」表示彼此隔開的空隙，要唸四聲喔！',
      },
      {
        id: 'jian2',
        label: 'ㄐㄧㄢˊ',
        subLabel: '二聲讀音',
        wrongHint: '「間」字沒有二聲讀音喔！想想「間隔、間斷」表示隔開時要唸哪一個聲調！',
      },
    ],
    correctOptionId: 'jian4',
    explanation: '「間隔」表示事物之間隔開的距離，和「間斷、相間」一樣，「間」都要唸四聲 ㄐㄧㄢˋ！',
  },
  {
    id: 'l01-s1-poly-zhong-4',
    category: 'polyphone',
    misconceptionTag: 'l01_polyphone_context',
    categoryBadge: '多音字語境選音',
    pairChip: '種：ㄓㄨㄥˋ vs. ㄓㄨㄥˇ',
    prompt: '讀一讀農夫辛勤栽培稻米的句子，引號裡的「種」表示栽植動作，該怎麼唸？',
    sentenceBefore: '友善農夫用心耕「',
    blankLabel: '種',
    sentenceAfter: '」每一塊水田，期盼秋天迎來滿滿甲等好米。',
    options: [
      {
        id: 'zhong4',
        label: 'ㄓㄨㄥˋ',
        subLabel: '四聲讀音',
        wrongHint: '',
      },
      {
        id: 'zhong3',
        label: 'ㄓㄨㄥˇ',
        subLabel: '三聲讀音',
        wrongHint: '三聲 ㄓㄨㄥˇ 是名詞，指「種子、品種、稻種」；這裡「耕＿＿」是栽種的動作，要唸四聲喔！',
      },
      {
        id: 'zhong1',
        label: 'ㄓㄨㄥ',
        subLabel: '一聲讀音',
        wrongHint: '多音字「種」常區分三聲（品種、種子）與四聲（種田、耕種），沒有一聲讀音喔！',
      },
    ],
    correctOptionId: 'zhong4',
    explanation: '表示栽植農作物的動作（如耕種、種稻、種菜），「種」要唸四聲 ㄓㄨㄥˋ！',
  },
  {
    id: 'l01-s1-poly-zhang-3',
    category: 'polyphone',
    misconceptionTag: 'l01_polyphone_context',
    categoryBadge: '多音字語境選音',
    pairChip: '長：ㄓㄤˇ vs. ㄔㄤˊ',
    prompt: '描寫嫩綠秧苗在陽光與小鴨陪伴下日漸「生長茁壯」，引號裡的「長」該怎麼唸？',
    sentenceBefore: '在稻間鴨細心守護下，水田裡一排排青綠稻苗「',
    blankLabel: '長',
    sentenceAfter: '」得又高又壯。',
    options: [
      {
        id: 'zhang3',
        label: 'ㄓㄤˇ',
        subLabel: '三聲讀音',
        wrongHint: '',
      },
      {
        id: 'chang2',
        label: 'ㄔㄤˊ',
        subLabel: '二聲讀音',
        wrongHint: '二聲 ㄔㄤˊ 形容長度距離（如長短、伸長脖子）；這裡指稻苗一天天生長，要唸 ㄓㄤˇ 喔！',
      },
      {
        id: 'zhang4',
        label: 'ㄓㄤˋ',
        subLabel: '四聲讀音',
        wrongHint: '這裡形容稻苗「成長、長高」，不是多餘的意思，再仔細唸唸看日常怎麼說「長高」！',
      },
    ],
    correctOptionId: 'zhang3',
    explanation: '表示動植物發育成長（如長高、長大、成長）時，「長」唸三聲 ㄓㄤˇ；形容長度才唸 ㄔㄤˊ！',
  },
];

const STAGE1_SIMILAR_POOL: readonly L01Stage1Task[] = [
  {
    id: 'l01-s1-sim-sui',
    category: 'similar_char',
    misconceptionTag: 'l01_similar_char',
    categoryBadge: '形近字部首辨識',
    pairChip: '穗 vs. 惠 vs. 慧',
    prompt: '到了秋天，飽滿垂頭的金黃稻穀開滿整片農田，空格該選哪一個字？',
    sentenceBefore: '秋風吹過金黃飽滿的稻',
    blankLabel: '？',
    sentenceAfter: '，整片稻田翻起閃亮的金色波浪。',
    options: [
      {
        id: 'sui',
        label: '穗',
        subLabel: '禾部漢字',
        wrongHint: '',
      },
      {
        id: 'hui-benefit',
        label: '惠',
        subLabel: '心部漢字',
        wrongHint: '「惠」是心部，指恩惠或實惠（如優惠、恩惠）；描寫穀物果實串要找「禾部」的字喔！',
      },
      {
        id: 'hui-wise',
        label: '慧',
        subLabel: '心部漢字',
        wrongHint: '「慧」是心部，用來形容聰明才智（如智慧），和農田裡結出的穀物無關喔！',
      },
    ],
    correctOptionId: 'sui',
    explanation: '「穗」從「禾」部，指稻麥等禾本科植物開花結實聚成的部分（如稻穗、麥穗）！',
  },
  {
    id: 'l01-s1-sim-he',
    category: 'similar_char',
    misconceptionTag: 'l01_similar_char',
    categoryBadge: '形近字部首辨識',
    pairChip: '禾 vs. 木 vs. 未',
    prompt: '圖像詩第二階段，青綠的稻株長高抽葉了，空格該選哪一個像稻穗微垂的字？',
    sentenceBefore: '小鴨在青翠茂密的稻',
    blankLabel: '？',
    sentenceAfter: '之間忙著啄食雜草與害蟲。',
    options: [
      {
        id: 'he',
        label: '禾',
        subLabel: '五畫象形字',
        wrongHint: '',
      },
      {
        id: 'mu',
        label: '木',
        subLabel: '四畫象形字',
        wrongHint: '「木」代表樹木與木材，少了一撇垂下的稻穗形狀喔！找找代表穀物農作的字！',
      },
      {
        id: 'wei',
        label: '未',
        subLabel: '五畫漢字',
        wrongHint: '「未」常用在「未來、尚未」，上面是兩橫而不是斜撇，不是水田裡的穀物喔！',
      },
    ],
    correctOptionId: 'he',
    explanation: '「禾」比「木」頂端多了一撇，就像穀物沉甸甸垂頭的模樣，專指稻穀等莊稼（如禾苗、稻禾）！',
  },
  {
    id: 'l01-s1-sim-xu',
    category: 'similar_char',
    misconceptionTag: 'l01_similar_char',
    categoryBadge: '形近字部首辨識',
    pairChip: '續 vs. 讀 vs. 賣',
    prompt: '形容稻間鴨巡完一排稻田，毫不鬆懈「接連不斷」往前巡邏，空格該選哪個字？',
    sentenceBefore: '小鴨們喝了口田水，又精神奕奕地繼',
    blankLabel: '？',
    sentenceAfter: '往下一排稻苗前進。',
    options: [
      {
        id: 'xu',
        label: '續',
        subLabel: '糸部漢字',
        wrongHint: '',
      },
      {
        id: 'du',
        label: '讀',
        subLabel: '言部漢字',
        wrongHint: '「讀」是言字旁，和唸書閱讀有關（如閱讀、朗讀）；表示像絲線連綿不斷要選「糸部」喔！',
      },
      {
        id: 'mai',
        label: '賣',
        subLabel: '貝部漢字',
        wrongHint: '「賣」是貝部，指買賣交易，和「繼＿＿」表示連接下去的意思不同喔！',
      },
    ],
    correctOptionId: 'xu',
    explanation: '「續」從「糸」部，像絲線接連不斷，組成「繼續、連續、持續」，與言部的「讀」很好區分！',
  },
  {
    id: 'l01-s1-sim-ji',
    category: 'similar_char',
    misconceptionTag: 'l01_similar_char',
    categoryBadge: '形近字部首辨識',
    pairChip: '季 vs. 李 vs. 秀',
    prompt: '春夏秋冬更替，描寫一年裡不同的農耕時令，空格該選哪一個「禾」開頭的字？',
    sentenceBefore: '隨著',
    blankLabel: '？',
    sentenceAfter: '節由春入秋，水田慢慢從翠綠染成耀眼的金黃。',
    options: [
      {
        id: 'ji',
        label: '季',
        subLabel: '子部漢字',
        wrongHint: '',
      },
      {
        id: 'li',
        label: '李',
        subLabel: '木部漢字',
        wrongHint: '「李」上面是「木」，指果樹「李子」或姓氏；表示四季時節上面是跟農作有關的「禾」喔！',
      },
      {
        id: 'xiu',
        label: '秀',
        subLabel: '禾部漢字',
        wrongHint: '「秀」常用在「優秀、秀麗」，無法和「節」組成表示春夏秋冬的詞語喔！',
      },
    ],
    correctOptionId: 'ji',
    explanation: '「季」上面是「禾」下面是「子」，原指農作時令，組成「季節、四季、稻作季」！',
  },
  {
    id: 'l01-s1-sim-ang',
    category: 'similar_char',
    misconceptionTag: 'l01_similar_char',
    categoryBadge: '形近字部首辨識',
    pairChip: '昂 vs. 迎 vs. 印',
    prompt: '形容稻間鴨抬頭挺胸、意氣風發巡田的模樣，空格該選哪一個字？',
    sentenceBefore: '每一隻稻間鴨都雄赳赳、氣',
    blankLabel: '？',
    sentenceAfter: '昂地大步走進水田裡。',
    options: [
      {
        id: 'ang',
        label: '昂',
        subLabel: '日部漢字',
        wrongHint: '',
      },
      {
        id: 'ying',
        label: '迎',
        subLabel: '辵部漢字',
        wrongHint: '「迎」是辵部，指向前迎接（如歡迎、迎接）；形容抬頭高舉的「氣＿＿昂」上面是「日」喔！',
      },
      {
        id: 'yin',
        label: '印',
        subLabel: '卩部漢字',
        wrongHint: '「印」指蓋章或痕跡（如腳印、印章），不是形容抬頭高昂氣勢的字喔！',
      },
    ],
    correctOptionId: 'ang',
    explanation: '「昂」上面是「日」，像太陽升起般高舉抬頭，用在「雄赳赳氣昂昂、昂首闊步」！',
  },
  {
    id: 'l01-s1-sim-ya-press',
    category: 'similar_char',
    misconceptionTag: 'l01_similar_char',
    categoryBadge: '同音形近字辨識',
    pairChip: '壓 vs. 押 vs. 鴨',
    prompt: '小鴨在水田裡來回踩踏，把鬆軟泥土往下「按緊踏實」幫助稻根抓牢，空格應選哪個字？',
    sentenceBefore: '小鴨的腳掌輕輕踩',
    blankLabel: '？',
    sentenceAfter: '稻根旁的泥土，讓稻株在風裡站得更穩固。',
    options: [
      {
        id: 'ya-press',
        label: '壓',
        subLabel: '土部漢字',
        wrongHint: '',
      },
      {
        id: 'ya-rhyme',
        label: '押',
        subLabel: '手部漢字',
        wrongHint: '「押」含「甲」部件與手部，常用在「押韻、押送」；向下用力按實泥土要找「土部」的字喔！',
      },
      {
        id: 'ya-duck',
        label: '鴨',
        subLabel: '鳥部漢字',
        wrongHint: '「鴨」是指動物本身，這裡「踩＿＿」需要表示向下按實泥土的動詞喔！',
      },
    ],
    correctOptionId: 'ya-press',
    explanation: '「壓」下方是「土」部，表示從上往下按緊（如踩壓、壓實）；「押」與「鴨」則帶有「甲」部件，三個同音字各司其職！',
  },
];

export function generateMandarin4bL01Stage1Round(
  rng: Mandarin4bL01RngFn = Math.random,
  options?: Mandarin4bL01DrawOptions
): L01Stage1Task[] {
  const comp = drawFreshItems({
    deckKey: 'mandarin-4b-l01-s1-comp',
    pool: STAGE1_COMPONENT_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });
  const poly = drawFreshItems({
    deckKey: 'mandarin-4b-l01-s1-poly',
    pool: STAGE1_POLYPHONE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });
  const sim = drawFreshItems({
    deckKey: 'mandarin-4b-l01-s1-sim',
    pool: STAGE1_SIMILAR_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });

  const combined = [...comp, ...poly, ...sim].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));

  return shuffleWithoutOriginalOrder(combined, rng, (t) => t.id);
}

export function evaluateL01Stage1Answer(
  task: L01Stage1Task,
  selectedOptionId: string | null
): Mandarin4bL01EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張辨字或讀音卡片，再按下「送出辨識」喔！',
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
    feedback: picked?.wrongHint || '再仔細比對部首結構與前後句意，換一張卡片試試看！',
  };
}

/* ============================================================================
 * 第 2 關｜語詞與「甲甲甲」雙關解碼（雙關、成語、語詞情境與抓誤用）
 * ========================================================================== */

export type L01Stage2Category = 'pun_and_idiom' | 'vocab_context' | 'misuse_detective';

export interface L01Stage2Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L01Stage2Task {
  id: string;
  category: L01Stage2Category;
  misconceptionTag: string;
  categoryBadge: string;
  focusChip: string;
  prompt: string;
  sampleSentence: string;
  options: L01Stage2Option[];
  correctOptionId: string;
  explanation: string;
}

const STAGE2_PUN_IDIOM_POOL: readonly L01Stage2Task[] = [
  {
    id: 'l01-s2-pun-meaning',
    category: 'pun_and_idiom',
    misconceptionTag: 'l01_pun_and_idiom',
    categoryBadge: '「甲甲甲」雙關解碼',
    focusChip: '一語雙關巧思',
    prompt: '讀一讀課文裡小鴨巡田時的叫聲「甲甲甲」，作者巧妙藏了哪兩層意思？',
    sampleSentence: '小鴨開心地在稻田裡喊著「甲、甲、甲」，把整片水田照顧得生機盎然。',
    options: [
      {
        id: 'sound-and-grade-a',
        label: '既模仿鴨子「呷呷呷」的叫聲，又誇讚種出特優「甲等」好米',
        subLabel: '聲音與品質雙關',
        wrongHint: '',
      },
      {
        id: 'armor-only',
        label: '只用來形容小鴨身上穿著厚重的鐵甲戰衣在泥巴裡打仗',
        subLabel: '單一字面解釋',
        wrongHint: '小鴨並沒有穿鐵甲戰衣喔！把「甲甲甲」唸出來聽聽聲音，再想想「甲等」代表什麼品質！',
      },
      {
        id: 'count-three',
        label: '只表示整塊水田裡一共只能放三隻小鴨一起工作',
        subLabel: '數量字面解釋',
        wrongHint: '連寫三個「甲」不是在規定鴨子數量，而是疊音模擬叫聲並呼應最高等級的好米喔！',
      },
    ],
    correctOptionId: 'sound-and-grade-a',
    explanation: '「甲甲甲」運用諧音與詞義雙關：聽起來像小鴨歡樂的「呷呷」叫聲，又暗讚自然農法種出特優甲等米！',
  },
  {
    id: 'l01-s2-pun-why-choose',
    category: 'pun_and_idiom',
    misconceptionTag: 'l01_pun_and_idiom',
    categoryBadge: '「甲甲甲」雙關解碼',
    focusChip: '選字品味',
    prompt: '為什麼詩人故意把鴨叫聲寫成「甲甲甲」，而不用常見的「嘎嘎嘎」？',
    sampleSentence: '如果把詩句裡的「甲甲甲」改成「嘎嘎嘎」，你覺得會少了哪一份趣味？',
    options: [
      {
        id: 'keep-grade-a-praise',
        label: '「甲」能順便點出稻米品質特優甲等，比單純狀聲詞更有雙重讚美效果',
        subLabel: '修辭效果比較',
        wrongHint: '',
      },
      {
        id: 'because-ducks-spell',
        label: '因為稻田裡的白鴨真的會拿起毛筆在稻葉上寫出「甲」字',
        subLabel: '字面想像推測',
        wrongHint: '小鴨不會拿毛筆寫字喔！想想「甲」字除了聲音接近鴨叫，在評分等級裡還代表什麼意思？',
      },
      {
        id: 'ga-too-long',
        label: '因為「嘎」字筆畫太少，排進句子裡不好看',
        subLabel: '筆畫外觀推測',
        wrongHint: '「嘎」的筆畫其實比「甲」更多呢！詩人挑字看重的是能不能同時傳達「叫聲＋甲等好米」的巧妙意思！',
      },
    ],
    correctOptionId: 'keep-grade-a-praise',
    explanation: '改寫成「甲甲甲」同時保留活潑鴨鳴與「甲等特優米」的好口碑，讓詩句讀起來既生動又幽默！',
  },
  {
    id: 'l01-s2-idiom-proud',
    category: 'pun_and_idiom',
    misconceptionTag: 'l01_pun_and_idiom',
    categoryBadge: '成語情境活用',
    focusChip: '雄赳赳，氣昂昂',
    prompt: '想形容小鴨排成一列、抬頭挺胸威武巡田的模樣，空格裡填哪個語詞最傳神？',
    sampleSentence: '天一亮，稻間鴨巡邏隊【 ？ 】地走進水田，展開一天的護稻任務。',
    options: [
      {
        id: 'proud-marching',
        label: '雄赳赳，氣昂昂',
        subLabel: '描寫氣勢神態',
        wrongHint: '',
      },
      {
        id: 'sleepy-dazed',
        label: '無精打采',
        subLabel: '描寫精神狀態',
        wrongHint: '「無精打采」形容疲倦提不起勁，和小鴨抬頭挺胸威武巡田的畫面正好相反喔！',
      },
      {
        id: 'panicked-rush',
        label: '慌慌張張',
        subLabel: '描寫行動模樣',
        wrongHint: '「慌慌張張」表示緊張手忙腳亂，無法展現小鴨整齊有精神地出發巡邏喔！',
      },
    ],
    correctOptionId: 'proud-marching',
    explanation: '「雄赳赳，氣昂昂」形容氣勢威武、精神飽滿的樣子，把稻間鴨巡田的可愛神氣寫得活靈活現！',
  },
  {
    id: 'l01-s2-idiom-scenario',
    category: 'pun_and_idiom',
    misconceptionTag: 'l01_pun_and_idiom',
    categoryBadge: '成語情境活用',
    focusChip: '雄赳赳，氣昂昂',
    prompt: '下面哪一個生活場景，最適合用「雄赳赳，氣昂昂」來形容？',
    sampleSentence: '請挑選最能展現「抬頭挺胸、精神威武」畫面的生活情境！',
    options: [
      {
        id: 'sports-parade',
        label: '運動會開幕時，四年級選手高舉班旗、步伐整齊、抬頭挺胸走過司令臺',
        subLabel: '校園生活場景',
        wrongHint: '',
      },
      {
        id: 'sick-in-bed',
        label: '弟弟重感冒發燒，全身軟綿綿地窩在棉被裡小聲咳嗽休息',
        subLabel: '居家生活場景',
        wrongHint: '生病虛弱臥床休息不是氣勢威武的模樣喔！再找找精神抖擻、抬頭挺胸出場的場景！',
      },
      {
        id: 'hiding-shy',
        label: '害羞的小貓聽到雷聲，縮成一團躲在沙發最深處不敢露臉',
        subLabel: '動物觀察場景',
        wrongHint: '嚇得躲起來縮成一團和「雄赳赳，氣昂昂」的威武氣勢剛好相反喔！',
      },
    ],
    correctOptionId: 'sports-parade',
    explanation: '運動會選手高舉班旗、步伐整齊昂首進場，最貼合「雄赳赳，氣昂昂」的飽滿氣勢！',
  },
];

const STAGE2_VOCAB_POOL: readonly L01Stage2Task[] = [
  {
    id: 'l01-s2-voc-continue',
    category: 'vocab_context',
    misconceptionTag: 'l01_vocab_context',
    categoryBadge: '語詞情境選填',
    focusChip: '繼續・停歇・放棄',
    prompt: '小鴨抓完第一排稻苗的福壽螺後沒有偷懶，而是接著巡下一排，空格最適合填哪個詞？',
    sampleSentence: '清理完田邊的雜草後，白鴨隊伍沒有停下來，立刻【 ？ 】往水田中央巡邏。',
    options: [
      {
        id: 'continue',
        label: '繼續',
        subLabel: '雙字動詞',
        wrongHint: '',
      },
      {
        id: 'stop',
        label: '中止',
        subLabel: '雙字動詞',
        wrongHint: '句子前面說「沒有停下來」，如果填入「中止」就和前後文互相打架囉！',
      },
      {
        id: 'season',
        label: '季節',
        subLabel: '雙字名詞',
        wrongHint: '「季節」是表示春夏秋冬的名詞，不能用來接在「立刻＿＿往水田中央巡邏」當動作喔！',
      },
    ],
    correctOptionId: 'continue',
    explanation: '「繼續」表示接連下去不中斷，完美表現稻間鴨日復一日認真巡田的敬業精神！',
  },
  {
    id: 'l01-s2-voc-season',
    category: 'vocab_context',
    misconceptionTag: 'l01_vocab_context',
    categoryBadge: '語詞情境選填',
    focusChip: '季節・風景・工具',
    prompt: '描寫稻田隨著春、夏、秋的時令推移展現不同色彩，空格應選哪一個詞語？',
    sampleSentence: '隨著【 ？ 】悄悄更替，稻田從春天的嫩綠秧苗一路變成秋天的金黃稻浪。',
    options: [
      {
        id: 'season',
        label: '季節',
        subLabel: '時間類名詞',
        wrongHint: '',
      },
      {
        id: 'continue',
        label: '繼續',
        subLabel: '動作類動詞',
        wrongHint: '「隨著繼續悄悄更替」不通順喔！後面提到了春天和秋天，要找表示春夏秋冬時令的名詞！',
      },
      {
        id: 'fertilizer',
        label: '肥料',
        subLabel: '物質類名詞',
        wrongHint: '「肥料」無法「悄悄更替」出春天與秋天喔！再看看句子裡藏著哪兩個時節關鍵字！',
      },
    ],
    correctOptionId: 'season',
    explanation: '「季節」指一年中的春夏秋冬四個時令，正好串起稻子從嫩苗到金穗的成長變化！',
  },
  {
    id: 'l01-s2-voc-natural-farming',
    category: 'vocab_context',
    misconceptionTag: 'l01_vocab_context',
    categoryBadge: '語詞情境選填',
    focusChip: '自然農法',
    prompt: '農夫不噴灑化學農藥，改讓鴨子與稻禾互助共生來守護田地，這種耕作方式稱為什麼？',
    sampleSentence: '為了讓土地健康又讓大家吃得安心，叔叔決定採用【 ？ 】，邀請小鴨進田幫忙。',
    options: [
      {
        id: 'natural-farming',
        label: '自然農法',
        subLabel: '耕作方式名詞',
        wrongHint: '',
      },
      {
        id: 'pesticide-spray',
        label: '化學噴藥',
        subLabel: '耕作方式名詞',
        wrongHint: '如果噴灑化學農藥會傷害水田生態與小鴨健康，這和邀請小鴨互助守護的做法相反喔！',
      },
      {
        id: 'concrete-poem',
        label: '圖像詩歌',
        subLabel: '文學體裁名詞',
        wrongHint: '「圖像詩歌」是文學創作的形式，不是農夫在農田裡實際種植稻米的耕作方法喔！',
      },
    ],
    correctOptionId: 'natural-farming',
    explanation: '「自然農法」尊重生態循環，減少人為化學藥劑干預，像稻鴨共作正是台灣知名的友善農法！',
  },
  {
    id: 'l01-s2-voc-shuttle',
    category: 'vocab_context',
    misconceptionTag: 'l01_vocab_context',
    categoryBadge: '語詞情境選填',
    focusChip: '穿梭・停泊・堆積',
    prompt: '形容小鴨靈巧地在成排稻苗之間來來回回游動巡視，空格填哪個動詞最有畫面感？',
    sampleSentence: '十幾隻小黃鴨在成排綠油油的稻苗之間靈巧【 ？ 】，忙著尋找躲藏的福壽螺。',
    options: [
      {
        id: 'shuttle',
        label: '穿梭',
        subLabel: '雙字動詞',
        wrongHint: '',
      },
      {
        id: 'parked',
        label: '停靠',
        subLabel: '雙字動詞',
        wrongHint: '「停靠」多用於船隻或車輛停下來不動，無法呈現小鴨在稻苗間來回忙碌的動態喔！',
      },
      {
        id: 'pile-up',
        label: '堆積',
        subLabel: '雙字動詞',
        wrongHint: '「堆積」是指物品一層層疊高，不能用來形容活潑的小鴨在稻田裡游動巡邏喔！',
      },
    ],
    correctOptionId: 'shuttle',
    explanation: '「穿梭」形容像織布梭子般來回自由移動，正好描繪出稻間鴨在 5×5 稻陣裡靈巧巡田的畫面！',
  },
  {
    id: 'l01-s2-voc-fertile',
    category: 'vocab_context',
    misconceptionTag: 'l01_vocab_context',
    categoryBadge: '語詞情境選填',
    focusChip: '肥沃・乾燥・崎嶇',
    prompt: '形容有了鴨糞當天然養分後，水田裡的泥土養分充足、適合稻苗生長，空格應填哪個詞？',
    sampleSentence: '小鴨留下的天然養分讓水田泥土變得更加【 ？ 】，稻苗一天比一天翠綠茁壯。',
    options: [
      {
        id: 'fertile',
        label: '肥沃',
        subLabel: '形容詞',
        wrongHint: '',
      },
      {
        id: 'arid',
        label: '乾旱',
        subLabel: '形容詞',
        wrongHint: '「乾旱」是指缺水乾裂，不利於水田稻苗長得翠綠茁壯喔！找找形容土地充滿養分的詞！',
      },
      {
        id: 'noisy',
        label: '吵雜',
        subLabel: '形容詞',
        wrongHint: '「吵雜」用來形容聲音太大太亂，不能用來形容土壤富含養分的狀態喔！',
      },
    ],
    correctOptionId: 'fertile',
    explanation: '「肥沃」形容土地養分充足、利於農作物生長，正好呼應鴨糞化作天然肥料滋養稻田的過程！',
  },
  {
    id: 'l01-s2-voc-harvest',
    category: 'vocab_context',
    misconceptionTag: 'l01_vocab_context',
    categoryBadge: '語詞情境選填',
    focusChip: '豐收・荒廢・遺失',
    prompt: '秋天稻穗沉甸甸垂下金黃穀粒，農夫開懷收割的喜悅景象，最適合用哪個語詞？',
    sampleSentence: '看著滿田閃耀金光的飽滿稻穗，辛勤的農夫忍不住露出迎接【 ？ 】的燦爛笑容。',
    options: [
      {
        id: 'harvest',
        label: '豐收',
        subLabel: '農事結果名詞',
        wrongHint: '',
      },
      {
        id: 'barren',
        label: '荒廢',
        subLabel: '農事狀態動詞',
        wrongHint: '「荒廢」指放著不耕作長滿雜草，和滿田金黃飽滿稻穗的喜悅正好相反喔！',
      },
      {
        id: 'delay',
        label: '延誤',
        subLabel: '時間狀態動詞',
        wrongHint: '「延誤」指耽擱錯過時間，不是形容農作物結實纍纍大收成的喜悅語詞喔！',
      },
    ],
    correctOptionId: 'harvest',
    explanation: '「豐收」形容農作物收成十分豐富，完美映照第四階段滿格金黃「穗」字的喜悅！',
  },
];

const STAGE2_MISUSE_POOL: readonly L01Stage2Task[] = [
  {
    id: 'l01-s2-mis-proud',
    category: 'misuse_detective',
    misconceptionTag: 'l01_misuse_detect',
    categoryBadge: '語詞誤用抓錯站',
    focusChip: '找出用法有誤的句子',
    prompt: '當個語文小偵探：下面三個句子中，哪一句把「雄赳赳，氣昂昂」用錯地方了？',
    sampleSentence: '請仔細比對三句的語境畫面，揪出「雄赳赳，氣昂昂」用得不合理的那一句！',
    options: [
      {
        id: 'wrong-sleepy',
        label: '小狗跑完操場累得趴在樹蔭下呼呼大睡，模樣真是雄赳赳、氣昂昂。',
        subLabel: '句子甲',
        wrongHint: '',
      },
      {
        id: 'ok-ducks',
        label: '一群稻間鴨在晨光中雄赳赳、氣昂昂地排隊走進水田裡巡邏。',
        subLabel: '句子乙',
        wrongHint: '這一句描寫小鴨排隊精神抖擻地出發巡田，用「雄赳赳，氣昂昂」完全正確喔！再找找哪一句畫面不對勁！',
      },
      {
        id: 'ok-band',
        label: '樂隊隊員挺直腰桿、雄赳赳氣昂昂地吹奏樂曲通過校門。',
        subLabel: '句子丙',
        wrongHint: '樂隊隊員挺直腰桿吹奏前進非常有精神，這句用法正確喔！去找找哪一句其實在寫「累到睡著」！',
      },
    ],
    correctOptionId: 'wrong-sleepy',
    explanation: '抓錯成功！「呼呼大睡」是疲倦放鬆的樣子，和「雄赳赳，氣昂昂」威武抖擻的精神正好衝突！',
  },
  {
    id: 'l01-s2-mis-natural',
    category: 'misuse_detective',
    misconceptionTag: 'l01_misuse_detect',
    categoryBadge: '語詞誤用抓錯站',
    focusChip: '找出用法有誤的句子',
    prompt: '下面三個句子中，哪一句對「自然農法」的用法與意思互相矛盾？',
    sampleSentence: '回想《稻間鴨》的自然農法精神，揪出哪一句用錯了「自然農法」！',
    options: [
      {
        id: 'wrong-chemical',
        label: '為了落實自然農法，農夫每天早晚都往稻田大量噴灑強力化學殺蟲劑。',
        subLabel: '句子甲',
        wrongHint: '',
      },
      {
        id: 'ok-duck-rice',
        label: '阿伯採用稻鴨共作的自然農法，讓小鴨幫忙除草捉蟲，種出安心好米。',
        subLabel: '句子乙',
        wrongHint: '讓小鴨幫忙除草捉蟲、不噴化學藥劑，正是道地的自然農法，這句完全正確喔！',
      },
      {
        id: 'ok-visit',
        label: '校外教學參觀自然農法農場時，我們在水田邊看見了青蛙與蜻蜓。',
        subLabel: '句子丙',
        wrongHint: '採用自然農法的無毒農田能吸引青蛙與蜻蜓回來棲息，這句很合理喔！再找找互相矛盾的那句！',
      },
    ],
    correctOptionId: 'wrong-chemical',
    explanation: '眼力超準！自然農法的核心就是減少或停用化學農藥，每天大量噴灑化學殺蟲劑與它完全背道而馳！',
  },
  {
    id: 'l01-s2-mis-continue',
    category: 'misuse_detective',
    misconceptionTag: 'l01_misuse_detect',
    categoryBadge: '語詞誤用抓錯站',
    focusChip: '找出用法有誤的句子',
    prompt: '下面三個句子中，哪一句把「繼續」用得前後邏輯互相打架？',
    sampleSentence: '注意「繼續」表示原本的事情接連下去，揪出不合理的那一句！',
    options: [
      {
        id: 'wrong-empty-bowl',
        label: '哥哥早已把整碗紅豆湯喝得一滴不剩，卻說他要繼續喝掉碗裡剩下的湯。',
        subLabel: '句子甲',
        wrongHint: '',
      },
      {
        id: 'ok-read',
        label: '下課鐘響我先把書籤夾好，準備回家後再繼續把這本圖像詩看完。',
        subLabel: '句子乙',
        wrongHint: '先夾書籤、回家接續把書看完，非常符合「繼續」的語意喔！再檢查看看另外兩句！',
      },
      {
        id: 'ok-patrol',
        label: '小鴨休息一下喝完水，便繼續沿著稻田邊緣尋找躲起來的福壽螺。',
        subLabel: '句子丙',
        wrongHint: '休息後接著往前巡田，用「繼續」完全貼切喔！去找出哪一句早就「一滴不剩」了！',
      },
    ],
    correctOptionId: 'wrong-empty-bowl',
    explanation: '邏輯滿分！紅豆湯既然已經「一滴不剩」，就沒有剩下的湯可以「繼續」喝了，前後文互相矛盾！',
  },
  {
    id: 'l01-s2-mis-season',
    category: 'misuse_detective',
    misconceptionTag: 'l01_misuse_detect',
    categoryBadge: '語詞誤用抓錯站',
    focusChip: '找出用法有誤的句子',
    prompt: '下面三個句子中，哪一句把「季節」這個語詞放錯了位置？',
    sampleSentence: '「季節」指春夏秋冬的時令，請揪出用錯「季節」的那一句！',
    options: [
      {
        id: 'wrong-ruler',
        label: '這把三十公分的塑膠長尺非常準確，可以用來測量課桌的季節有多長。',
        subLabel: '句子甲',
        wrongHint: '',
      },
      {
        id: 'ok-autumn',
        label: '秋天是金黃稻穗成熟豐收的季節，田間處處飄散著淡淡稻香。',
        subLabel: '句子乙',
        wrongHint: '用「季節」說明秋天是稻穗豐收的時令非常正確喔！再找找哪一句硬套進不搭的東西！',
      },
      {
        id: 'ok-clothes',
        label: '季節交替早晚溫差變大，出門上學別忘了多帶一件薄外套。',
        subLabel: '句子丙',
        wrongHint: '「季節交替」形容換季氣溫變化完全自然正確喔！再看看哪一句拿尺去量「季節」！',
      },
    ],
    correctOptionId: 'wrong-ruler',
    explanation: '一下就抓出來了！用長尺測量的應該是課桌的「長度」而非「季節」，語詞搭配必須看清意思！',
  },
];

export function generateMandarin4bL01Stage2Round(
  rng: Mandarin4bL01RngFn = Math.random,
  options?: Mandarin4bL01DrawOptions
): L01Stage2Task[] {
  const punIdiom = drawFreshItems({
    deckKey: 'mandarin-4b-l01-s2-pun',
    pool: STAGE2_PUN_IDIOM_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });
  const vocab = drawFreshItems({
    deckKey: 'mandarin-4b-l01-s2-vocab',
    pool: STAGE2_VOCAB_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });
  const misuse = drawFreshItems({
    deckKey: 'mandarin-4b-l01-s2-misuse',
    pool: STAGE2_MISUSE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });

  const combined = [...punIdiom, ...vocab, ...misuse].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));

  return shuffleWithoutOriginalOrder(combined, rng, (t) => t.id);
}

export function evaluateL01Stage2Answer(
  task: L01Stage2Task,
  selectedOptionId: string | null
): Mandarin4bL01EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張語詞卡片，再按下「送出驗證」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `解碼成功！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '再細讀一次例句前後文的畫面，挑出最合理的那一張卡片喔！',
  };
}

/* ============================================================================
 * 第 3 關｜互動 5×5 圖像詩動畫台（四階段 5×5 演變觀察 ＋ 詩人巧思推論）
 * ========================================================================== */

export type L01PoemStageIndex = 0 | 1 | 2 | 3;

export interface L01PoemStageGrid {
  readonly stageIndex: L01PoemStageIndex;
  readonly buttonLabel: string;
  readonly baseChar: '苗' | '禾' | '稻' | '穗';
  readonly duckCount: number;
  readonly grid: readonly (readonly string[])[];
  readonly tileColors: readonly (readonly ('emerald' | 'green' | 'lime' | 'gold' | 'duck')[])[];
}

/**
 * 課文四階段 5×5 圖像詩矩陣（按鈕標籤與圖面僅呈現中性視覺畫面，作答前絕不文字劇透推論結論）
 */
export const L01_CONCRETE_POEM_STAGES: readonly L01PoemStageGrid[] = [
  {
    stageIndex: 0,
    buttonLabel: '階段一',
    baseChar: '苗',
    duckCount: 2,
    grid: [
      ['苗', '苗', '苗', '苗', '苗'],
      ['苗', '鴨', '苗', '苗', '苗'],
      ['苗', '苗', '苗', '苗', '苗'],
      ['苗', '苗', '苗', '鴨', '苗'],
      ['苗', '苗', '苗', '苗', '苗'],
    ],
    tileColors: [
      ['lime', 'lime', 'lime', 'lime', 'lime'],
      ['lime', 'duck', 'lime', 'lime', 'lime'],
      ['lime', 'lime', 'lime', 'lime', 'lime'],
      ['lime', 'lime', 'lime', 'duck', 'lime'],
      ['lime', 'lime', 'lime', 'lime', 'lime'],
    ],
  },
  {
    stageIndex: 1,
    buttonLabel: '階段二',
    baseChar: '禾',
    duckCount: 2,
    grid: [
      ['禾', '禾', '禾', '禾', '禾'],
      ['禾', '禾', '禾', '鴨', '禾'],
      ['禾', '禾', '禾', '禾', '禾'],
      ['禾', '鴨', '禾', '禾', '禾'],
      ['禾', '禾', '禾', '禾', '禾'],
    ],
    tileColors: [
      ['emerald', 'emerald', 'emerald', 'emerald', 'emerald'],
      ['emerald', 'emerald', 'emerald', 'duck', 'emerald'],
      ['emerald', 'emerald', 'emerald', 'emerald', 'emerald'],
      ['emerald', 'duck', 'emerald', 'emerald', 'emerald'],
      ['emerald', 'emerald', 'emerald', 'emerald', 'emerald'],
    ],
  },
  {
    stageIndex: 2,
    buttonLabel: '階段三',
    baseChar: '稻',
    duckCount: 1,
    grid: [
      ['稻', '稻', '稻', '稻', '稻'],
      ['稻', '稻', '稻', '稻', '稻'],
      ['稻', '稻', '稻', '稻', '鴨'],
      ['稻', '稻', '稻', '稻', '稻'],
      ['稻', '稻', '稻', '稻', '稻'],
    ],
    tileColors: [
      ['green', 'gold', 'green', 'gold', 'green'],
      ['gold', 'green', 'gold', 'green', 'gold'],
      ['green', 'gold', 'green', 'gold', 'duck'],
      ['gold', 'green', 'gold', 'green', 'gold'],
      ['green', 'gold', 'green', 'gold', 'green'],
    ],
  },
  {
    stageIndex: 3,
    buttonLabel: '階段四',
    baseChar: '穗',
    duckCount: 0,
    grid: [
      ['穗', '穗', '穗', '穗', '穗'],
      ['穗', '穗', '穗', '穗', '穗'],
      ['穗', '穗', '穗', '穗', '穗'],
      ['穗', '穗', '穗', '穗', '穗'],
      ['穗', '穗', '穗', '穗', '穗'],
    ],
    tileColors: [
      ['gold', 'gold', 'gold', 'gold', 'gold'],
      ['gold', 'gold', 'gold', 'gold', 'gold'],
      ['gold', 'gold', 'gold', 'gold', 'gold'],
      ['gold', 'gold', 'gold', 'gold', 'gold'],
      ['gold', 'gold', 'gold', 'gold', 'gold'],
    ],
  },
];

export type L01Stage3Kind = 'grid_observation' | 'poetic_craft';

export interface L01Stage3Option {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L01Stage3Task {
  id: string;
  kind: L01Stage3Kind;
  misconceptionTag: string;
  badgeLabel: string;
  initialViewStage: L01PoemStageIndex;
  prompt: string;
  guideHintText: string;
  options: L01Stage3Option[];
  correctOptionId: string;
  explanation: string;
}

const STAGE3_OBSERVATION_POOL: readonly L01Stage3Task[] = [
  {
    id: 'l01-s3-obs-order',
    kind: 'grid_observation',
    misconceptionTag: 'l01_poem_stage_observe',
    badgeLabel: '5×5 成長順序觀察',
    initialViewStage: 0,
    prompt: '點擊左側「階段一」到「階段四」觀察 5×5 方陣，稻子依序出現了哪四個國字？',
    guideHintText: '可自由切換左側四個階段按鈕，逐一對照方陣裡的主角字形！',
    options: [
      {
        id: 'miao-he-dao-sui',
        label: '苗 ➔ 禾 ➔ 稻 ➔ 穗',
        detail: '從剛插下的嫩苗一路長成飽滿結穗',
        wrongHint: '',
      },
      {
        id: 'sui-dao-he-miao',
        label: '穗 ➔ 稻 ➔ 禾 ➔ 苗',
        detail: '順序由結穗一路縮回嫩苗',
        wrongHint: '方向倒過來囉！請點開「階段一」看看最開始出現的是哪一個字，再一路點到「階段四」！',
      },
      {
        id: 'he-miao-sui-dao',
        label: '禾 ➔ 苗 ➔ 穗 ➔ 稻',
        detail: '先禾再苗、先穗再稻',
        wrongHint: '再按順序點一次左側的「階段一、二、三、四」按鈕，核對每一格的國字順序喔！',
      },
    ],
    correctOptionId: 'miao-he-dao-sui',
    explanation: '完全正確！從嫩綠「苗」、青綠「禾」、漸黃「稻」到金黃「穗」，四個字精準記錄水稻的一生！',
  },
  {
    id: 'l01-s3-obs-duck-move',
    kind: 'grid_observation',
    misconceptionTag: 'l01_poem_stage_observe',
    badgeLabel: '小鴨巡田動態觀察',
    initialViewStage: 0,
    prompt: '來回切換「階段一」到「階段三」，方陣裡的「鴨」字位置不斷變換，想表現什麼畫面？',
    guideHintText: '對比階段一、二、三裡白色「鴨」字出現的座標位置變化！',
    options: [
      {
        id: 'patrol-moving',
        label: '小鴨在成排稻苗之間四處穿梭游動、勤勞巡田的動態感',
        detail: '文字座標移動化作視覺小動畫',
        wrongHint: '',
      },
      {
        id: 'print-typo',
        label: '印刷廠不小心把「鴨」字放錯格子，所以每一段位置都不同',
        detail: '排版疏忽的推測',
        wrongHint: '這可不是印刷出錯喔！詩人刻意移動「鴨」字的位置，讓靜態文字像連環動畫一樣動起來！',
      },
      {
        id: 'duck-sleeping',
        label: '小鴨從頭到尾都固定趴在田中央睡午覺完全沒動',
        detail: '靜止不動的推測',
        wrongHint: '點點看「階段一」與「階段二」，「鴨」字的位置明明換邊跑囉！這表現了什麼生動畫面？',
      },
    ],
    correctOptionId: 'patrol-moving',
    explanation: '觀察超敏銳！詩人讓「鴨」字在 5×5 田陣裡不斷換位，讀者眼珠跟著轉動，就像親眼看見小鴨穿梭巡田！',
  },
  {
    id: 'l01-s3-obs-color-shift',
    kind: 'grid_observation',
    misconceptionTag: 'l01_poem_stage_observe',
    badgeLabel: '四季色彩演變觀察',
    initialViewStage: 1,
    prompt: '從「階段一」一路切到「階段四」，整塊 5×5 水田方陣的色彩如何推移？',
    guideHintText: '仔細對照四個階段的格子底色變化，想想代表什麼季節與生長進度！',
    options: [
      {
        id: 'green-to-gold',
        label: '由嫩綠、青綠漸變為綠黃交錯，最後化作滿田金黃，象徵稻穀成熟豐收',
        detail: '色彩推移呼應成長成熟',
        wrongHint: '',
      },
      {
        id: 'gold-to-white',
        label: '從金黃慢慢退成雪白，表示稻田準備蓋上白雪休眠',
        detail: '色彩方向相反',
        wrongHint: '點點看「階段一」到「階段四」的底色，最後一格並不是白色，而是閃亮的金黃色喔！',
      },
      {
        id: 'always-same-green',
        label: '四個階段從頭到尾都維持完全一樣的深綠色，沒有任何變化',
        detail: '無色彩變化推測',
        wrongHint: '請點開「階段三」與「階段四」看看，田裡的顏色是不是慢慢轉成金黃色了呢？',
      },
    ],
    correctOptionId: 'green-to-gold',
    explanation: '正是如此！由嫩綠「苗」到青綠「禾」、綠黃交錯「稻」，最終化作滿格金黃「穗」，視覺節奏美極了！',
  },
  {
    id: 'l01-s3-obs-stage4-change',
    kind: 'grid_observation',
    misconceptionTag: 'l01_poem_stage_observe',
    badgeLabel: '階段四關鍵變化觀察',
    initialViewStage: 2,
    prompt: '比較「階段三」與「階段四」的 5×5 方陣，到了階段四發生了哪一個最顯著的變化？',
    guideHintText: '把左側畫面從「階段三」切換到「階段四」，仔細數數看格子裡的字！',
    options: [
      {
        id: 'duck-gone-full-sui',
        label: '二十五格全都變成金黃「穗」字，原本穿梭其中的「鴨」字完全消失了',
        detail: '滿格結穗且無鴨字',
        wrongHint: '',
      },
      {
        id: 'more-ducks',
        label: '方陣裡一次擠進了十隻「鴨」字，把所有的稻子都遮住了',
        detail: '鴨字暴增推測',
        wrongHint: '點開左側「階段四」數一數，格子裡還有「鴨」字嗎？仔細確認後再選一次喔！',
      },
      {
        id: 'back-to-miao',
        label: '金黃稻子突然全部變回階段一剛插下的嫩綠「苗」字',
        detail: '回到秧苗推測',
        wrongHint: '階段四的格子裡寫的是「穗」而不是「苗」喔！再觀察一下「鴨」字是不是也不見了！',
      },
    ],
    correctOptionId: 'duck-gone-full-sui',
    explanation: '火眼金睛！到了階段四，滿格 25 字全是金黃「穗」，一隻「鴨」也沒有，這正是全詩最耐人尋味的伏筆！',
  },
];

const STAGE3_CRAFT_POOL: readonly L01Stage3Task[] = [
  {
    id: 'l01-s3-craft-duck-vanish',
    kind: 'poetic_craft',
    misconceptionTag: 'l01_poem_craft_infer',
    badgeLabel: '詩人巧思深度推論',
    initialViewStage: 3,
    prompt: '為什麼到了階段四滿田金黃「穗」時，詩人要讓方陣裡的「鴨」字完全消失？',
    guideHintText: '結合稻鴨自然農法的實際農事，推想稻穀成熟時小鴨該去哪裡！',
    options: [
      {
        id: 'mission-done-protect-grain',
        label: '小鴨已完成除蟲除草的護稻任務功成身退，離田才不會啄食成熟的稻穀',
        detail: '結合農事與詩意巧思',
        wrongHint: '',
      },
      {
        id: 'ducks-lazy-fled',
        label: '因為小鴨工作到一半偷懶逃跑，農夫只好自己把稻子種完',
        detail: '負面誤讀推測',
        wrongHint: '小鴨在前三個階段都非常勤勞護稻呢！想想稻穗成熟變香甜時，如果鴨子還留在田裡會發生什麼事？',
      },
      {
        id: 'forgot-to-write',
        label: '詩人寫到最後一段時忘記把「鴨」字加進方陣裡',
        detail: '偶然疏忽推測',
        wrongHint: '這絕不是忘記寫喔！這正是林世仁呼應真實「稻鴨共作」在抽穗轉黃後把鴨趕出田外的神來之筆！',
      },
    ],
    correctOptionId: 'mission-done-protect-grain',
    explanation: '推論太精采了！稻穗成熟後小鴨功成身退離開稻田，既不會吃掉熟米，也像英雄謝幕般充滿詩意！',
  },
  {
    id: 'l01-s3-craft-genre',
    kind: 'poetic_craft',
    misconceptionTag: 'l01_poem_craft_infer',
    badgeLabel: '圖像詩特色解碼',
    initialViewStage: 0,
    prompt: '林世仁將「苗、禾、稻、穗」與「鴨」排成整齊的 5×5 方陣，這種寫法屬於哪一種詩歌創意？',
    guideHintText: '觀察左方 5×5 方陣的排列外觀，想想文字除了能讀出聲音，還能呈現什麼？',
    options: [
      {
        id: 'concrete-poem-visual',
        label: '圖像詩：運用文字排列構成一塊塊水田畫面，讓讀者邊讀邊看見田間風景',
        detail: '文字排版與視覺意象合一',
        wrongHint: '',
      },
      {
        id: 'shopping-list',
        label: '菜市場購物清單：只是為了數清楚買了幾斤白米和幾隻鴨',
        detail: '日常清單推測',
        wrongHint: '這不是購物清單喔！看看方陣排得像不像一塊方方正正的水田，讓文字直接變成一幅畫！',
      },
      {
        id: 'multiplication-table',
        label: '數學九九乘法表：要考讀者五乘以五等於多少',
        detail: '純數學表格推測',
        wrongHint: '雖然排成 5×5 格子，但詩人的目的不是考乘法，而是用方陣視覺化一塊水田的四季演變喔！',
      },
    ],
    correctOptionId: 'concrete-poem-visual',
    explanation: '答對了！圖像詩把文字的排列造型變成圖畫，讓 5×5 方陣一眼就化作綠意轉金黃的真實稻田！',
  },
  {
    id: 'l01-s3-craft-timing',
    kind: 'poetic_craft',
    misconceptionTag: 'l01_poem_craft_infer',
    badgeLabel: '農事時機推論',
    initialViewStage: 1,
    prompt: '在階段一「苗」與階段二「禾」時期，小鴨每天穿梭田間，為什麼反而讓稻子長得更好？',
    guideHintText: '想想在結穗之前，小鴨在田間活動對稻株的葉、草與根有什麼幫助！',
    options: [
      {
        id: 'help-before-grain',
        label: '此時尚未結出成熟稻穀，小鴨專心吃蟲除草、踩實稻根並提供天然肥料',
        detail: '生長期互助共生關係',
        wrongHint: '',
      },
      {
        id: 'ducks-water-field',
        label: '因為小鴨會自己打開遠方的水庫閘門幫整座村莊灌溉',
        detail: '超現實推測',
        wrongHint: '開水閘門是農夫的工作喔！想想小鴨在田裡用嘴巴、腳掌和糞便幫稻苗做了哪些好事！',
      },
      {
        id: 'ducks-paint-leaves',
        label: '因為小鴨羽毛會褪色，幫稻葉塗上綠色顏料',
        detail: '字面想像推測',
        wrongHint: '稻葉變翠綠是因為陽光、水分與充足養分，不是羽毛褪色喔！想想小鴨怎麼幫稻苗除害與施肥！',
      },
    ],
    correctOptionId: 'help-before-grain',
    explanation: '觀念超清楚！秧苗與禾株期還沒長出熟稻穀，小鴨在田裡除害、踩土又施肥，是稻子最棒的成長保母！',
  },
  {
    id: 'l01-s3-craft-emotion',
    kind: 'poetic_craft',
    misconceptionTag: 'l01_poem_craft_infer',
    badgeLabel: '詩歌情感體會',
    initialViewStage: 3,
    prompt: '合上這首四階段 5×5 圖像詩，詩人最想透過「稻間鴨」傳達哪一種情感與價值？',
    guideHintText: '回想整首詩從小鴨辛勤巡田到滿田金黃豐收的溫暖氛圍！',
    options: [
      {
        id: 'gratitude-harmony',
        label: '讚嘆人、動物與土地互助共生的自然智慧，並感謝小鴨守護出豐收好米',
        detail: '友善土地與感恩情懷',
        wrongHint: '',
      },
      {
        id: 'complain-hard-work',
        label: '抱怨種田又累又無聊，以後最好改用機器人把所有動物趕出農田',
        detail: '疏離自然推測',
        wrongHint: '課文充滿輕快幽默的童趣（像「甲甲甲」與雄赳赳巡田），詩人非常喜愛小鴨與稻田共存的畫面喔！',
      },
      {
        id: 'fear-ducks',
        label: '提醒大家看到水田裡的小鴨要趕快大聲驅趕，免得踩壞農田',
        detail: '相反立場推測',
        wrongHint: '小鴨可是自然農法的得力助手，踩土反而幫助稻根長更穩呢！再體會詩人字裡行間的讚美與感謝！',
      },
    ],
    correctOptionId: 'gratitude-harmony',
    explanation: '體會得真深！這首圖像詩不只可愛有趣，更讓我們看見「人與自然萬物合作共生」的溫柔與豐盛！',
  },
];

export function generateMandarin4bL01Stage3Round(
  rng: Mandarin4bL01RngFn = Math.random,
  options?: Mandarin4bL01DrawOptions
): L01Stage3Task[] {
  const obs = drawFreshItems({
    deckKey: 'mandarin-4b-l01-s3-obs',
    pool: STAGE3_OBSERVATION_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });
  const craft = drawFreshItems({
    deckKey: 'mandarin-4b-l01-s3-craft',
    pool: STAGE3_CRAFT_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });

  return [...obs, ...craft].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL01Stage3Answer(
  task: L01Stage3Task,
  selectedOptionId: string | null
): Mandarin4bL01EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先切換觀察左側 5×5 圖像詩，再從右側點選一張解讀卡片喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `詩意解鎖！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '再切切看左側四個階段的 5×5 方陣，比對字形、顏色和鴨字變化喔！',
  };
}

/* ============================================================================
 * 第 4 關｜稻間鴨自然農法分工板（四大任務配對 ＋ 自然農法 vs. 噴農藥辨析）
 * ========================================================================== */

export type L01DuckDutyId =
  | 'pest_control'
  | 'weeding'
  | 'root_treading'
  | 'natural_fertilizer';

export interface L01DuckDutyMeta {
  readonly id: L01DuckDutyId;
  readonly title: string;
  readonly shortTag: string;
}

/** 稻間鴨四大田間任務卡（作答前僅顯示精簡職稱與圖示，不預先劇透對應情境） */
export const L01_DUCK_DUTIES: readonly L01DuckDutyMeta[] = [
  { id: 'pest_control', title: '吃害蟲與福壽螺', shortTag: '除害組' },
  { id: 'weeding', title: '除掉田間雜草', shortTag: '除草組' },
  { id: 'root_treading', title: '踩實鬆軟稻根', shortTag: '護根組' },
  { id: 'natural_fertilizer', title: '鴨糞當天然肥料', shortTag: '滋養組' },
];

export interface L01Stage4DutyMatchTask {
  kind: 'duty_match';
  id: string;
  misconceptionTag: string;
  badgeLabel: string;
  prompt: string;
  fieldScenario: string;
  correctDutyId: L01DuckDutyId;
  wrongHints: Record<L01DuckDutyId, string>;
  explanation: string;
}

export interface L01Stage4CompareOption {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L01Stage4CompareTask {
  kind: 'farming_compare';
  id: string;
  misconceptionTag: string;
  badgeLabel: string;
  prompt: string;
  scenarioText: string;
  options: L01Stage4CompareOption[];
  correctOptionId: string;
  explanation: string;
}

export type L01Stage4Task = L01Stage4DutyMatchTask | L01Stage4CompareTask;

const STAGE4_DUTY_MATCH_POOL: readonly L01Stage4DutyMatchTask[] = [
  {
    kind: 'duty_match',
    id: 'l01-s4-duty-pest-1',
    misconceptionTag: 'l01_duck_duty_match',
    badgeLabel: '稻間鴨任務分工板',
    prompt: '讀一讀這則水田狀況回報，小鴨正在執行四大任務中的哪一項？',
    fieldScenario:
      '插秧沒多久，水裡冒出許多愛啃食嫩秧苗的福壽螺，稻葉上也有害蟲躲藏；小鴨排隊游過去，張嘴一一啄進肚子裡！',
    correctDutyId: 'pest_control',
    wrongHints: {
      pest_control: '',
      weeding: '這則回報提到的主角是啃食秧苗的「福壽螺與害蟲」，不是搶奪空間的雜草喔！再選一次！',
      root_treading: '小鴨這裡用的是「張嘴啄進肚子」對付福壽螺和害蟲，不是用腳掌踩泥土喔！',
      natural_fertilizer: '這題描述的是小鴨吃掉危害秧苗的福壽螺與害蟲，不是排泄物提供養分喔！',
    },
    explanation: '正是「吃害蟲與福壽螺」！小鴨把田裡討厭的害蟲當成美味點心，讓農夫免噴殺蟲劑！',
  },
  {
    kind: 'duty_match',
    id: 'l01-s4-duty-pest-2',
    misconceptionTag: 'l01_duck_duty_match',
    badgeLabel: '稻間鴨任務分工板',
    prompt: '根據這段巡田觀察，小鴨幫農夫省下噴灑殺蟲藥水，靠的是哪一項分工？',
    fieldScenario:
      '巡邏時只要看到稻莖旁有飛蝨或小蟲跳動，稻間鴨立刻伸長脖子敏捷捕食，守住整排綠葉不被咬破洞。',
    correctDutyId: 'pest_control',
    wrongHints: {
      pest_control: '',
      weeding: '這段觀察的主角是「飛蝨與小蟲」而不是田間雜草喔！對照任務卡再挑一次！',
      root_treading: '伸長脖子捕食小蟲是在保護稻葉不被啃咬，不是用鴨掌踩實泥土喔！',
      natural_fertilizer: '敏捷捕食害蟲屬於生物防治除害任務，和提供土壤肥料的任務不同喔！',
    },
    explanation: '沒錯！稻間鴨擔任天然捕蟲大隊，讓害蟲無處可逃，稻葉自然長得完好翠綠！',
  },
  {
    kind: 'duty_match',
    id: 'l01-s4-duty-weed-1',
    misconceptionTag: 'l01_duck_duty_match',
    badgeLabel: '稻間鴨任務分工板',
    prompt: '讀一讀這則田間紀錄，小鴨這回替農夫解決了哪一項麻煩？',
    fieldScenario:
      '水田隙縫裡冒出許多想跟稻苗搶陽光和養分的野草嫩芽，小鴨邊走邊啄食，同時把濁水攪混讓草籽不易發芽！',
    correctDutyId: 'weeding',
    wrongHints: {
      pest_control: '這裡處理的是跟稻苗搶養分的「野草嫩芽與草籽」，不是蟲害或福壽螺喔！',
      weeding: '',
      root_treading: '這段重點在於清除搶陽光的野草與抑制草籽發芽，再看看哪一張任務卡最吻合！',
      natural_fertilizer: '啄食野草嫩芽是幫忙清理雜草，不是提供排泄物當肥料喔！',
    },
    explanation: '答對了！小鴨「除掉田間雜草」讓農夫不必噴除草劑，稻苗就能獨享充足陽光與空間！',
  },
  {
    kind: 'duty_match',
    id: 'l01-s4-duty-weed-2',
    misconceptionTag: 'l01_duck_duty_match',
    badgeLabel: '稻間鴨任務分工板',
    prompt: '農夫彎腰拔草常腰痠背痛，這回小鴨怎麼幫他分擔田間工作？',
    fieldScenario:
      '成群小鴨每天在稻列間來回覓食，專挑剛長出來的細小雜草吃個精光，讓水田保持清爽不長草海。',
    correctDutyId: 'weeding',
    wrongHints: {
      pest_control: '這回小鴨專挑剛冒頭的「細小雜草」吃光，不是在抓害蟲或福壽螺喔！',
      weeding: '',
      root_treading: '把水田清理得清爽不長草海，對應的是清除雜草任務喔！',
      natural_fertilizer: '清理細小雜草讓田面清爽，屬於除草分工而非施肥分工喔！',
    },
    explanation: '準確歸位！每天巡田啄草的小鴨就像活生生的天然除草機，既省力又友善土地！',
  },
  {
    kind: 'duty_match',
    id: 'l01-s4-duty-root-1',
    misconceptionTag: 'l01_duck_duty_match',
    badgeLabel: '稻間鴨任務分工板',
    prompt: '小鴨的腳掌在泥巴裡不停踩踏，其實正在幫稻株完成哪一項重要任務？',
    fieldScenario:
      '小鴨穿著蹼足在水田裡跑來跑去，一腳一腳把稻子根部旁的鬆軟泥土壓緊並攪動通氣，刺激稻根扎得更深更穩！',
    correctDutyId: 'root_treading',
    wrongHints: {
      pest_control: '這段描寫的是蹼足踩踏泥土讓稻根更穩固，沒有提到抓蟲或吃福壽螺喔！',
      weeding: '這段強調的是幫稻子根部把鬆軟泥土壓緊、刺激稻根更強壯，不是在拔草喔！',
      root_treading: '',
      natural_fertilizer: '用蹼足把根部泥土壓緊並攪動通氣，屬於「護根」分工而非施肥喔！',
    },
    explanation: '完全命中！「踩實鬆軟稻根」並適度攪動泥水增加氧氣，能讓稻株不怕強風、頭好壯壯！',
  },
  {
    kind: 'duty_match',
    id: 'l01-s4-duty-root-2',
    misconceptionTag: 'l01_duck_duty_match',
    badgeLabel: '稻間鴨任務分工板',
    prompt: '颱風前農夫發現稻鴨田裡的稻子特別耐風不倒伏，這多虧了小鴨平時哪項貢獻？',
    fieldScenario:
      '因為小鴨日復一日在稻叢間踩踏泥土、磨練稻莖與根系，使每株稻禾的根抓土特別牢靠！',
    correctDutyId: 'root_treading',
    wrongHints: {
      pest_control: '稻子耐風不倒伏靠的是根抓土抓得牢，和吃害蟲不是同一項作用喔！',
      weeding: '讓根系抓土牢靠、莖部強健的關鍵在於腳掌踩踏磨練，不是除草喔！',
      root_treading: '',
      natural_fertilizer: '這裡直接點出「踩踏泥土、讓根抓土特別牢靠」，找找對應的護根任務卡！',
    },
    explanation: '太棒了！小鴨天天當稻株的健身教練，踩實泥土讓稻根向下扎牢，稻子自然挺拔耐風！',
  },
  {
    kind: 'duty_match',
    id: 'l01-s4-duty-fert-1',
    misconceptionTag: 'l01_duck_duty_match',
    badgeLabel: '稻間鴨任務分工板',
    prompt: '自然農法講究「零浪費循環」，讀一讀這段紀錄，對應小鴨哪一項分工？',
    fieldScenario:
      '吃飽喝足的小鴨在田間留下排泄物，經過水中微生物分解後，化為源源不絕的天然有機養分滋養稻苗！',
    correctDutyId: 'natural_fertilizer',
    wrongHints: {
      pest_control: '這裡描述的是排泄物轉化為土壤有機養分，不是吃害蟲與福壽螺喔！',
      weeding: '滋養稻苗的天然有機養分來自小鴨排泄物，不是啄除雜草喔！',
      root_treading: '這段重點在於提供天然有機養分，而非用蹼足踩實泥土喔！',
      natural_fertilizer: '',
    },
    explanation: '正是「鴨糞當天然肥料」！小鴨的排泄物不造成浪費，反而讓水田土壤越種越肥沃！',
  },
  {
    kind: 'duty_match',
    id: 'l01-s4-duty-fert-2',
    misconceptionTag: 'l01_duck_duty_match',
    badgeLabel: '稻間鴨任務分工板',
    prompt: '農夫不必大量購買化學肥料，稻苗卻依然綠油油的，全靠小鴨幫了什麼大忙？',
    fieldScenario:
      '小鴨邊巡田邊把吃進去的害蟲與雜草消化，最後把富含養分的糞便均勻還給整片稻田！',
    correctDutyId: 'natural_fertilizer',
    wrongHints: {
      pest_control: '前半句提到消化害蟲雜草，但最後「把富含養分的糞便還給稻田、省下化肥」指向哪一項任務呢？',
      weeding: '重點在於省下化學肥料、讓糞便變成養分滋養稻田喔！再看看第四張任務卡！',
      root_treading: '把富含養分的糞便還給泥土，和用腳掌踩實稻根是不同的任務喔！',
      natural_fertilizer: '',
    },
    explanation: '完美解讀！害蟲雜草進鴨肚、鴨糞化肥回泥土，這就是稻間鴨最神奇的生態循環！',
  },
];

const STAGE4_COMPARE_POOL: readonly L01Stage4CompareTask[] = [
  {
    kind: 'farming_compare',
    id: 'l01-s4-cmp-biodiversity',
    misconceptionTag: 'l01_farming_compare',
    badgeLabel: '自然農法 vs. 噴農藥辨析',
    prompt: '比較「稻間鴨自然農法」與「大量噴灑化學農藥」，對水田生態有哪一項顯著差別？',
    scenarioText: '暑假生態調查隊分別走訪兩塊稻田，記錄田水裡的青蛙、蜻蜓與泥鰍數量。',
    options: [
      {
        id: 'natural-rich-life',
        label: '稻間鴨自然農法不殘留毒物，能讓青蛙、蜻蜓等有益生物安心共存於水田',
        detail: '守護水田生物多樣性',
        wrongHint: '',
      },
      {
        id: 'pesticide-more-frogs',
        label: '大量噴灑化學農藥會讓青蛙和泥鰍長得比原來更大隻、數量更多',
        detail: '與生態事實相反',
        wrongHint: '化學農藥會汙染田水並傷害對水質敏感的青蛙與泥鰍喔！想想哪種農法才友善各種小生命！',
      },
      {
        id: 'both-no-difference',
        label: '兩種做法對水田裡的動物、土壤和地下水完全沒有任何差別',
        detail: '忽略化學殘留影響',
        wrongHint: '化學農藥會隨著灌溉水滲入土壤與溝渠，和無毒的稻鴨共作對環境影響差非常多喔！',
      },
    ],
    correctOptionId: 'natural-rich-life',
    explanation: '完全正確！不噴化學農藥的自然農法守住乾淨田水，讓水田成為青蛙、蜻蜓與稻間鴨共享的樂園！',
  },
  {
    kind: 'farming_compare',
    id: 'l01-s4-cmp-food-safety',
    misconceptionTag: 'l01_farming_compare',
    badgeLabel: '自然農法 vs. 噴農藥辨析',
    prompt: '從「農夫健康與餐桌食安」的角度來看，採用稻間鴨自然農法有什麼可貴之處？',
    scenarioText: '農夫伯伯準備替社區營養午餐供應新收成的白米，正比較兩種耕作方式。',
    options: [
      {
        id: 'safe-farmer-eater',
        label: '農夫下田不必吸入刺鼻農藥，收成的稻米也沒有農藥殘留疑慮，吃得更安心',
        detail: '同時守護生產者與食用者',
        wrongHint: '',
      },
      {
        id: 'pesticide-sweeter',
        label: '噴越多次強力化學農藥，煮出來的白飯一定會越香甜越營養',
        detail: '誤解農藥作用',
        wrongHint: '化學農藥是用來殺蟲殺草的藥劑，絕不會讓白飯更營養，殘留過多還會危害健康喔！',
      },
      {
        id: 'natural-inedible',
        label: '自然農法種出來的稻米因為有小鴨巡過，人類完全不能食用',
        detail: '誤解自然農法收成',
        wrongHint: '稻穀有厚實稻殼保護且小鴨會在結穗前離田，自然農法種出的可是安心「甲等」好米喔！',
      },
    ],
    correctOptionId: 'safe-farmer-eater',
    explanation: '說得真好！自然農法保護的不只是土地與小鴨，更保護彎腰耕作的農夫與餐桌上的每一個人！',
  },
  {
    kind: 'farming_compare',
    id: 'l01-s4-cmp-soil-water',
    misconceptionTag: 'l01_farming_compare',
    badgeLabel: '自然農法 vs. 噴農藥辨析',
    prompt: '長時間連續耕作數年後，自然農法水田與長期噴灑化學藥劑的農田，土地會有什麼不同？',
    scenarioText: '鄉下阿公回顧這十年改用稻鴨共作後，家鄉灌溉水圳與泥土的變化。',
    options: [
      {
        id: 'soil-alive-water-clean',
        label: '自然農法靠鴨糞與生態循環讓土壤鬆軟有生機，也減少化學藥劑流入河川',
        detail: '土地永續循環健康',
        wrongHint: '',
      },
      {
        id: 'chemical-cleans-river',
        label: '大量化學農藥與化肥排進水圳後，能幫忙把整條溪流洗得像山泉一樣乾淨',
        detail: '與水質科學相反',
        wrongHint: '化學藥劑與過量農藥流進水圳會造成水質汙染，並不會把溪流洗乾淨喔！',
      },
      {
        id: 'ducks-turn-soil-rock',
        label: '小鴨踩過的水田泥土隔年就會全部硬化成水泥地，再也長不出植物',
        detail: '誇大誤解踩土作用',
        wrongHint: '小鴨踩踏反而能攪動泥土增加透氣性，加上鴨糞有機質，會讓土壤更肥沃鬆軟喔！',
      },
    ],
    correctOptionId: 'soil-alive-water-clean',
    explanation: '很有遠見！友善土地的農法讓泥土越種越健康、水圳保持清澈，把美麗家鄉留給下一代！',
  },
  {
    kind: 'farming_compare',
    id: 'l01-s4-cmp-effort-value',
    misconceptionTag: 'l01_farming_compare',
    badgeLabel: '自然農法 vs. 噴農藥辨析',
    prompt: '既然噴農藥省時又快速，為什麼還是有許多農夫願意費心照顧小鴨、堅持自然農法？',
    scenarioText: '小記者採訪合鴨米農夫：「照顧小鴨加上細心巡田比較費工夫，為什麼您還是堅持這麼做？」',
    options: [
      {
        id: 'long-term-earth-value',
        label: '雖然前期照顧更費心，但能換來健康的土壤、安心的甲等好米與永續的自然生態',
        detail: '兼顧生態、健康與長遠價值',
        wrongHint: '',
      },
      {
        id: 'no-store-sells',
        label: '因為市面上已經完全買不到任何農具，農夫只好隨便找鴨子來玩',
        detail: '偏離農法初衷',
        wrongHint: '友善農夫是有意識地選擇與大自然合作，絕不是因為買不到農具才隨便找鴨子喔！',
      },
      {
        id: 'ducks-harvest-rice',
        label: '因為秋天收割時，小鴨會自己開割稻機把白米打包裝箱',
        detail: '不合常理推測',
        wrongHint: '小鴨不會開割稻機喔！想想農夫多花的心力，為這片土地和吃米的人換來哪些珍貴價值！',
      },
    ],
    correctOptionId: 'long-term-earth-value',
    explanation: '答得太貼切了！友善耕作雖然需要更多耐心與細心，卻換來人、動物與土地三贏的珍貴收穫！',
  },
];

export function generateMandarin4bL01Stage4Round(
  rng: Mandarin4bL01RngFn = Math.random,
  options?: Mandarin4bL01DrawOptions
): L01Stage4Task[] {
  const duties = drawFreshItems({
    deckKey: 'mandarin-4b-l01-s4-duty',
    pool: STAGE4_DUTY_MATCH_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });
  const compares = drawFreshItems({
    deckKey: 'mandarin-4b-l01-s4-compare',
    pool: STAGE4_COMPARE_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  }).map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));

  return [...duties, ...compares];
}

export function evaluateL01Stage4DutyMatch(
  task: L01Stage4DutyMatchTask,
  selectedDutyId: L01DuckDutyId | null
): Mandarin4bL01EvalResult {
  if (!selectedDutyId) {
    return {
      passed: false,
      feedback: '請先在下方分工板點選小鴨正在執行的任務卡，再按下「確認分工」喔！',
    };
  }
  if (selectedDutyId === task.correctDutyId) {
    return {
      passed: true,
      feedback: `分工命中！${task.explanation}`,
    };
  }
  return {
    passed: false,
    feedback:
      task.wrongHints[selectedDutyId] ||
      '再讀一次水田回報裡的關鍵動作，比對四張任務卡再選一次喔！',
  };
}

export function evaluateL01Stage4Compare(
  task: L01Stage4CompareTask,
  selectedOptionId: string | null
): Mandarin4bL01EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張最符合自然農法精神的辨析卡片，再按下「送出辨析」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `觀念通透！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint || '從土壤、水源、生態與吃米安全重新想一想，再換一張卡片試試！',
  };
}

/* ============================================================================
 * 第 5 關｜稻田生態邏輯挑戰室（動態 6 選 3）
 * - Step 0：CausalDominoGame（3 模板）↔ ContradictionCourtGame（3 模板，中性防破梗＋雙見證驗證）
 * - Step 1：迷思抓錯（4 題）↔ 稻田檔案線索推理（4 題）
 * - Step 2：壓軸生態農法思辨（4 題）
 * ========================================================================== */

interface L01DominoTemplate {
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

const STAGE5_DOMINO_TEMPLATES: readonly L01DominoTemplate[] = [
  {
    templateId: 'l01_duck_cycle_chain',
    chainBadge: '稻鴨共生因果骨牌',
    chainTitle: '排出春天插秧到秋天豐收，稻間鴨守護稻田的 4 步生態因果鏈！',
    orderedSteps: [
      {
        id: 'dc-1',
        text: '春天插好翠綠秧苗後，農夫放進活潑小鴨展開自然農法巡田',
      },
      {
        id: 'dc-2',
        text: '小鴨穿梭田間吃掉福壽螺與雜草，並用腳掌踩實泥土讓稻根更穩固',
      },
      {
        id: 'dc-3',
        text: '鴨糞化作天然有機肥料滋養土壤，使稻株頭好壯壯並逐漸抽穗轉黃',
      },
      {
        id: 'dc-4',
        text: '稻穗成熟滿田金黃時，小鴨功成身退離開稻田，農夫喜迎甲等好米豐收',
      },
    ],
    slotHints: [
      '第 1 步是「開工起點」：剛插完嫩綠秧苗時，農夫先邀請誰進田展開自然農法？',
      '第 2 步是「田間任務」：小鴨進田後，靠嘴巴和腳掌替稻苗做了哪些保護工作？',
      '第 3 步是「滋養抽穗」：有了天然肥料與細心照護，稻株出現了什麼成長變化？',
      '第 4 步是「圓滿收成」：等到稻穗成熟變成金黃色，小鴨和農夫迎來什麼結局？',
    ],
    summaryText:
      '放鴨巡田 ➔ 除害護根 ➔ 鴨糞滋養抽穗 ➔ 金黃豐收小鴨退場，這就是完整的稻鴨共生循環！',
  },
  {
    templateId: 'l01_natural_farming_chain',
    chainBadge: '友善土地因果骨牌',
    chainTitle: '排出農夫停噴化學農藥、改採稻鴨共作後，家鄉水田復甦的 4 步因果鏈！',
    orderedSteps: [
      {
        id: 'nf-1',
        text: '農夫決定停噴化學殺蟲劑與除草劑，改以稻間鴨自然農法耕作',
      },
      {
        id: 'nf-2',
        text: '灌溉田水與泥土不再累積化學毒物，水質與土壤逐漸恢復純淨健康',
      },
      {
        id: 'nf-3',
        text: '青蛙、蜻蜓與有益小生物重回水田棲息，形成生意盎然的自然生態網',
      },
      {
        id: 'nf-4',
        text: '秋天收成零農藥殘留的安心甲等好米，同時守護家鄉土地與餐桌健康',
      },
    ],
    slotHints: [
      '第 1 步是「改變源頭」：農夫一開始先做出什麼友善土地的耕作決定？',
      '第 2 步是「環境改善」：停止噴灑化學藥劑之後，田水與泥土最先發生什麼變化？',
      '第 3 步是「生機再現」：水質與泥土變乾淨後，誰會跟著重回稻田棲息？',
      '第 4 步是「共享成果」：健康的生態田最後為人們帶來什麼珍貴收穫？',
    ],
    summaryText:
      '停噴農藥 ➔ 水土潔淨 ➔ 生物重返水田 ➔ 收成安心好米，友善農法讓土地和人類雙贏！',
  },
  {
    templateId: 'l01_concrete_poem_chain',
    chainBadge: '圖像詩演變因果骨牌',
    chainTitle: '依序排好閱讀《稻間鴨》四階段 5×5 圖像詩的 4 步觀察推論鏈！',
    orderedSteps: [
      {
        id: 'cp-1',
        text: '先看階段一嫩綠「苗」字方陣，發現小鴨已經在剛插好的秧苗間巡邏',
      },
      {
        id: 'cp-2',
        text: '接著讀階段二青綠「禾」字方陣，看見「鴨」字換到不同角落持續巡田',
      },
      {
        id: 'cp-3',
        text: '再對照階段三綠黃交錯的「稻」字方陣，察覺稻株漸熟且「鴨」字變少',
      },
      {
        id: 'cp-4',
        text: '最後看見階段四滿格金黃「穗」與鴨字退場，讀懂小鴨護稻功成身退的巧思',
      },
    ],
    slotHints: [
      '第 1 步對應「階段一」：最一開始的水田 5×5 方陣裡是哪一個嫩綠國字？',
      '第 2 步對應「階段二」：秧苗長成青綠「禾」株時，方陣裡的「鴨」字怎麼變化？',
      '第 3 步對應「階段三」：稻子變成綠黃交錯的「稻」字時，畫面透露什麼變化？',
      '第 4 步對應「階段四」：看到滿格金黃「穗」與鴨字消失，我們體會了哪份詩意？',
    ],
    summaryText:
      '嫩綠苗 ➔ 青綠禾 ➔ 綠黃稻 ➔ 金黃穗與鴨退場，跟著 5×5 圖像詩一步步看見豐收故事！',
  },
];

interface L01CourtRawClue {
  id: string;
  speaker: string;
  text: string;
  badgeText: string;
}

interface L01CourtTemplate {
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  rawClues: readonly [L01CourtRawClue, L01CourtRawClue, L01CourtRawClue, L01CourtRawClue];
  conflictPair: readonly [string, string];
  rawReasons: readonly [
    { id: string; text: string; isCorrect: boolean },
    { id: string; text: string; isCorrect: boolean },
    { id: string; text: string; isCorrect: boolean },
  ];
  resolutionSummary: string;
}

/**
 * 稻田矛盾法庭題庫：所有 speaker 與 badgeText 嚴守完全中性，絕無破梗字眼，
 * 並逐題通過 verifyUniqueContradictionWitness 雙見證世界驗證。
 */
const STAGE5_COURT_TEMPLATES: readonly L01CourtTemplate[] = [
  {
    templateId: 'l01_court_pesticide_use',
    caseBadge: '稻田矛盾法庭',
    caseTitle: '水田日誌比對：採行稻鴨共作自然農法的水田，要不要同時噴灑強力化學殺蟲劑？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '自然農法班',
        badgeText: '田間筆記',
        text: '採行稻鴨共作的水田不噴灑化學殺蟲劑，改靠小鴨穿梭吃掉福壽螺與田間害蟲。',
      },
      {
        id: 'clue-b',
        speaker: '農事見聞集',
        badgeText: '訪談摘要',
        text: '為了讓稻間鴨幫忙捉蟲，農夫每天清晨都要對著田裡和小鴨大量噴灑強力化學農藥。',
      },
      {
        id: 'clue-c',
        speaker: '詩歌讀書會',
        badgeText: '共讀紀錄',
        text: '林世仁在《稻間鴨》裡運用 5×5 圖像詩方陣，呈現稻子從「苗」長成「穗」的歷程。',
      },
      {
        id: 'clue-d',
        speaker: '部件研究組',
        badgeText: '字形筆記',
        text: '「鴨、押、匣」都帶有「甲」部件，而「伸、神、紳」都帶有「申」部件。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張指出稻鴨共作水田不噴化學殺蟲劑、改靠小鴨除蟲，另一張卻主張每天大量噴灑強力化學農藥，兩張正面衝突！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為《稻間鴨》沒有使用任何文字排列，所以詩歌讀書會的共讀紀錄自相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為「鴨」和「伸」兩字的部件完全相同，所以部件研究組的筆記互相衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '稻鴨自然農法的核心就是停噴化學殺蟲劑、讓小鴨安心巡田捉蟲，自然農法班與農事見聞集的說法截然相反！',
  },
  {
    templateId: 'l01_court_harvest_ducks',
    caseBadge: '稻田矛盾法庭',
    caseTitle: '秋收觀察檔案：當稻穗全部成熟變成金黃色時，小鴨應該功成身退還是留在田裡吃稻穗？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '水田生態組',
        badgeText: '觀察日誌',
        text: '當稻穗轉為金黃飽滿準備收割時，農夫會先把鴨群帶離稻田，避免小鴨啄食成熟稻穀。',
      },
      {
        id: 'clue-b',
        speaker: '秋收訪客記',
        badgeText: '田埂筆記',
        text: '稻穗全部成熟變金黃時，應該把更多鴨群放進田裡把飽滿稻穗全部啃光才能大豐收。',
      },
      {
        id: 'clue-c',
        speaker: '語詞探索組',
        badgeText: '詞義筆記',
        text: '課文裡的「甲甲甲」運用雙關巧思，既像鴨叫聲又讚美自然農法種出特優甲等好米。',
      },
      {
        id: 'clue-d',
        speaker: '土壤小尖兵',
        badgeText: '調查紀錄',
        text: '小鴨在生長期踩踏水田泥土能幫助稻根扎穩，排泄物也能化作天然有機肥料。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張說明稻穗成熟轉黃時須把鴨群帶離以免啄食熟穀，另一張卻說要放更多鴨群啃光所有成熟稻穗，兩張直接矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為「甲甲甲」與稻米品質完全無關，所以語詞探索組的筆記互相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為小鴨的排泄物絕不能當成天然肥料，所以土壤小尖兵的調查紀錄不成立。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '稻穗成熟轉黃後小鴨必須功成身退離田，才能守住辛辛苦苦種出的金黃穀粒，兩張秋收筆記正好互相打架！',
  },
  {
    templateId: 'l01_court_duck_duties',
    caseBadge: '稻田矛盾法庭',
    caseTitle: '巡田分工檔案：小鴨在翠綠秧苗期走進水田，究竟是農夫的好幫手還是拔光秧苗的搗蛋鬼？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '農會解說員',
        badgeText: '導覽紀錄',
        text: '小鴨在秧苗與禾株期穿梭水田，會吃掉福壽螺與田間雜草，是農夫得力的護稻幫手。',
      },
      {
        id: 'clue-b',
        speaker: '村口留言板',
        badgeText: '見聞摘要',
        text: '小鴨進到稻田裡完全不吃害蟲也不除雜草，每天只會把整片剛插好的嫩秧苗全部拔光。',
      },
      {
        id: 'clue-c',
        speaker: '閱讀筆記組',
        badgeText: '課文整理',
        text: '課文用「雄赳赳，氣昂昂」描寫稻間鴨精神抖擻巡田的威武模樣。',
      },
      {
        id: 'clue-d',
        speaker: '四季觀察社',
        badgeText: '節氣資料',
        text: '水稻成長需要合適的季節、充足陽光與潔淨水源，才能結出飽滿稻穗。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張指出小鴨進田吃福壽螺與雜草是護稻幫手，另一張卻稱牠們完全不除害只會拔光所有秧苗，兩張完全對立！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為「雄赳赳，氣昂昂」只能用來形容睡覺，所以閱讀筆記組的整理有矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為水稻完全不需要陽光和水就能長大，所以四季觀察社的節氣資料不成立。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '農會解說員肯定小鴨幫忙吃害蟲除雜草，村口留言板卻說牠們完全不除害還拔光秧苗，一交叉比對就抓到衝突！',
  },
];

export interface L01Stage5MythTask {
  kind: 'paddy_myth';
  id: string;
  misconceptionTag: string;
  badgeLabel: string;
  statementQuote: string;
  isStatementCorrect: boolean;
  reasons: { id: string; text: string; wrongHint: string }[];
  correctReasonId: string;
  explanation: string;
}

const STAGE5_MYTH_POOL: readonly L01Stage5MythTask[] = [
  {
    kind: 'paddy_myth',
    id: 'l01-s5-myth-pun',
    misconceptionTag: 'l01_s5_myth_error',
    badgeLabel: '雙關語意迷思抓錯',
    statementQuote:
      '同學讀完課文說：「『甲甲甲』就只是單純模仿鴨子叫的狀聲詞，跟這塊稻田種出的米好不好吃完全沒有關係！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！「甲甲甲」運用雙關巧思，同時模仿鴨叫聲又暗讚自然農法種出特優「甲等」好米！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為「甲甲甲」其實是在教小鴨練習背誦天干地支表。',
        wrongHint: '詩人不是在教鴨子背表，而是借「甲」字諧音鴨叫並代表品質最高等的「甲等」喔！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！詩歌裡的字都只能有一個字面意思，不可能同時藏著雙重聯想。',
        wrongHint: '雙關正是詩歌迷人的魔力之一，「甲甲甲」就巧妙結合了鴨鳴聲和甲等好米的雙重意味喔！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '讀懂「甲甲甲」的雙關妙趣，就抓住了林世仁這首圖像詩最畫龍點睛的幽默感！',
  },
  {
    kind: 'paddy_myth',
    id: 'l01-s5-myth-manure',
    misconceptionTag: 'l01_s5_myth_error',
    badgeLabel: '自然農法迷思抓錯',
    statementQuote:
      '有人參觀稻鴨田時擔心說：「小鴨在水田裡排便太髒了，鴨糞一定會毒死嫩綠稻苗，農夫應該每天全部撈走！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！小鴨的糞便在田間分解後正好化為天然有機肥料，能滋養土壤讓稻苗更茁壯！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為小鴨進到水田工作時從來不會吃東西也不會排便。',
        wrongHint: '小鴨可是吃蟲吃草的小吃貨呢！牠們排出的糞便在自然農法裡其實是超珍貴的天然肥料喔！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！稻田只能用工廠製造的化學肥料，任何天然有機物都會害稻子枯死。',
        wrongHint: '剛好相反！適當的天然有機鴨糞能讓土壤更有生機，還幫農夫省下大量化學肥料喔！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '鴨糞化作天然肥料正是稻鴨共作四大核心分工之一，大自然裡沒有多餘的浪費！',
  },
  {
    kind: 'paddy_myth',
    id: 'l01-s5-myth-component',
    misconceptionTag: 'l01_s5_myth_error',
    badgeLabel: '字形部件迷思抓錯',
    statementQuote:
      '同學寫生字作業時說：「『鴨』裡面的『甲』和『伸』裡面的『申』長得差不多，中間那豎要不要凸出上面都沒關係！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！「甲」豎筆不出上頭（鴨、押、匣），「申」豎筆上下都出頭（伸、神、紳），寫錯就變錯別字！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為「鴨」和「伸」兩個字的部首都是鳥部，只差在顏色不同。',
        wrongHint: '「鴨」是鳥部、「伸」是人部，最重要的是「甲」和「申」的豎筆出頭位置截然不同喔！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！寫國字只要旁邊部首寫對，裡面部件多一截或少一截完全一樣。',
        wrongHint: '字形差一截就會改變整個部件結構喔！牢記「甲上平、申出頭」才不會寫成錯別字！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '「甲上平、申上下出頭」是最實用的辨字口訣，記住它就能一次搞定兩大家族漢字！',
  },
  {
    kind: 'paddy_myth',
    id: 'l01-s5-myth-disappear',
    misconceptionTag: 'l01_s5_myth_error',
    badgeLabel: '圖像詩推論迷思抓錯',
    statementQuote:
      '有人看第四階段 5×5 圖像詩說：「滿格都是『穗』字卻不見『鴨』字，一定是小鴨工作到一半偷懶逃跑了！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！稻穗成熟轉黃後小鴨已完成護稻任務功成身退，離田才不會啄食成熟稻穀！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為第四階段的「穗」字其實就是由好幾隻鴨子變身而成的。',
        wrongHint: '稻穗是由稻苗一路長大結成的穀實，小鴨可沒有變身成稻穗喔！想想抽穗後為什麼農夫要請小鴨先退場！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！小鴨看到稻穗變黃覺得太無聊，所以全部趁半夜溜走了。',
        wrongHint: '小鴨是因為順利完成護稻使命才在結穗期退場，避免吃掉辛苦種出的成熟好米喔！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '從真實農事回頭看圖像詩，才更能體會「鴨字消失＝圓滿謝幕」這份溫暖巧思！',
  },
];

export interface L01Stage5DeductionCard {
  id: string;
  title: string;
  subtitle: string;
  wrongHint: string;
}

export interface L01Stage5DeductionTask {
  kind: 'paddy_deduction';
  id: string;
  misconceptionTag: string;
  badgeLabel: string;
  prompt: string;
  clues: readonly string[];
  cards: L01Stage5DeductionCard[];
  correctCardId: string;
  explanation: string;
}

const STAGE5_DEDUCTION_POOL: readonly L01Stage5DeductionTask[] = [
  {
    kind: 'paddy_deduction',
    id: 'l01-s5-ded-root',
    misconceptionTag: 'l01_s5_deduction_clue',
    badgeLabel: '稻田分工檔案推理',
    prompt: '根據三條水田調查線索，逐一排除不合的檔案卡，鎖定唯一吻合的小鴨任務！',
    clues: [
      '線索一：這項任務不是用鴨嘴把福壽螺或害蟲吃進肚子裡。',
      '線索二：這項任務也不是靠小鴨排泄物提供天然有機肥料。',
      '線索三：小鴨用蹼足反覆踩緊稻株旁的鬆軟泥土，讓稻根抓地更牢靠。',
    ],
    cards: [
      {
        id: 'card-root',
        title: '踩實鬆軟稻根',
        subtitle: '鴨掌踩踏壓緊泥土並增加透氣，鍛鍊稻株根系',
        wrongHint: '',
      },
      {
        id: 'card-pest',
        title: '吃害蟲與福壽螺',
        subtitle: '穿梭稻叢敏捷捕食啃葉害蟲與福壽螺',
        wrongHint: '線索一已經明確排除「吃福壽螺與害蟲」囉！先把這張排除再比對剩下檔案！',
      },
      {
        id: 'card-fert',
        title: '鴨糞當天然肥料',
        subtitle: '排泄物分解後轉成土壤有機養分',
        wrongHint: '線索二已經排除了「排泄物提供天然肥料」，再看看線索三提到用腳掌踩土的是哪一張！',
      },
      {
        id: 'card-weed',
        title: '除掉田間雜草',
        subtitle: '啄食剛長出的細小野草、保持水田清爽',
        wrongHint: '線索三說的是用蹼足踩緊泥土幫稻根抓地牢靠，不是啄食野草喔！',
      },
    ],
    correctCardId: 'card-root',
    explanation: '逐條排除後百分之百鎖定「踩實鬆軟稻根」！這正是小鴨讓稻禾不怕強風的祕密絕招！',
  },
  {
    kind: 'paddy_deduction',
    id: 'l01-s5-ded-stage4',
    misconceptionTag: 'l01_s5_deduction_clue',
    badgeLabel: '圖像詩章節檔案推理',
    prompt: '根據三條圖像詩結構線索，排除不合的階段卡，找出正確的 5×5 方陣階段！',
    clues: [
      '線索一：這個階段不是剛插完秧、滿眼嫩綠「苗」字的起步期。',
      '線索二：這個階段的方陣裡，找不到任何一個正在巡田的「鴨」字。',
      '線索三：二十五格全數化作飽滿垂頭的金黃「穗」字，宣告豐收來臨。',
    ],
    cards: [
      {
        id: 'card-s4',
        title: '階段四（金黃「穗」方陣）',
        subtitle: '滿格飽滿金黃稻穗，小鴨完成護稻任務功成身退',
        wrongHint: '',
      },
      {
        id: 'card-s1',
        title: '階段一（嫩綠「苗」方陣）',
        subtitle: '春日剛插下嫩苗，小鴨展開初次巡田',
        wrongHint: '線索一直接排除了滿眼嫩綠「苗」字的階段一，先把這張標記排除吧！',
      },
      {
        id: 'card-s2',
        title: '階段二（青綠「禾」方陣）',
        subtitle: '稻株長成青綠稻禾，小鴨持續變換位置巡邏',
        wrongHint: '階段二裡還有兩隻正在巡田的「鴨」字，和線索二不合喔！再看線索三！',
      },
      {
        id: 'card-s3',
        title: '階段三（綠黃「稻」方陣）',
        subtitle: '稻田由綠轉黃交錯，邊緣仍有小鴨巡守最後一圈',
        wrongHint: '階段三是綠黃交錯的「稻」字且仍有「鴨」字，線索三描述的是全數金黃「穗」字的那一階喔！',
      },
    ],
    correctCardId: 'card-s4',
    explanation: '精準破案！滿格金黃「穗」且不見「鴨」字的，正是宣告豐收與謝幕的階段四！',
  },
  {
    kind: 'paddy_deduction',
    id: 'l01-s5-ded-pun',
    misconceptionTag: 'l01_s5_deduction_clue',
    badgeLabel: '課文詞庫檔案推理',
    prompt: '根據三條詞彙特色線索，排除不合的卡片，鎖定本課最幽默的關鍵表達！',
    clues: [
      '線索一：它不是用來形容小鴨抬頭挺胸威武巡田的四字＋三字形容語。',
      '線索二：它也不是指不噴農藥、讓動物與作物共生的耕作方式名稱。',
      '線索三：它一語雙關，既像鴨子的叫聲，又誇讚種出特優甲等好米。',
    ],
    cards: [
      {
        id: 'card-jia3',
        title: '「甲甲甲」',
        subtitle: '雙關巧思：模擬鴨鳴聲＋讚美特優甲等好米',
        wrongHint: '',
      },
      {
        id: 'card-proud',
        title: '雄赳赳，氣昂昂',
        subtitle: '描寫隊伍精神抖擻、威武有活力的神態',
        wrongHint: '線索一已經排除了形容威武巡田神態的詞語，先把這張排除吧！',
      },
      {
        id: 'card-farming',
        title: '自然農法',
        subtitle: '友善土地、不施化學農藥的生態耕作方式',
        wrongHint: '線索二明確排除了耕作方式名稱，快看線索三說的「雙關叫聲與甲等好米」！',
      },
      {
        id: 'card-season',
        title: '季節',
        subtitle: '一年當中春夏秋冬四個時令更替',
        wrongHint: '「季節」沒有模擬鴨叫聲的雙關趣味喔！對照線索三再挑一張！',
      },
    ],
    correctCardId: 'card-jia3',
    explanation: '答對了！三條線索毫無疑問鎖定兼具聲音趣味與品質讚美的雙關詞「甲甲甲」！',
  },
  {
    kind: 'paddy_deduction',
    id: 'l01-s5-ded-shen',
    misconceptionTag: 'l01_s5_deduction_clue',
    badgeLabel: '字形部件檔案推理',
    prompt: '根據三條部首與部件線索，排除不合的字卡，鎖定唯一吻合的目標漢字！',
    clues: [
      '線索一：這個字裡藏的不是上平不出頭的「甲」部件。',
      '線索二：這個字的部首不是「示部」，也不是「糸部」。',
      '線索三：它是人部搭配上下出頭的「申」部件，可用來形容小鴨「＿＿長脖子」。',
    ],
    cards: [
      {
        id: 'card-shen',
        title: '「伸」',
        subtitle: '人部＋「申」部件・表示拉長舒展',
        wrongHint: '',
      },
      {
        id: 'card-ya',
        title: '「鴨」',
        subtitle: '鳥部＋「甲」部件・水田巡邏小水鳥',
        wrongHint: '線索一排除了藏有「甲」部件的字，「鴨」可以先排除掉喔！',
      },
      {
        id: 'card-spirit',
        title: '「神」',
        subtitle: '示部＋「申」部件・神氣十足',
        wrongHint: '線索二已經排除了「示部」，再核對線索三要找的是「人部」的哪一個字！',
      },
      {
        id: 'card-gent',
        title: '「紳」',
        subtitle: '糸部＋「申」部件・有禮貌的紳士',
        wrongHint: '線索二排除了「糸部」，剩下唯一符合「人部＋申部件」的就在眼前囉！',
      },
    ],
    correctCardId: 'card-shen',
    explanation: '推理神準！人部加「申」部件的「伸」，完美符合全部三條線索！',
  },
];

export interface L01Stage5DecisionOption {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L01Stage5DecisionTask {
  id: string;
  misconceptionTag: string;
  badgeLabel: string;
  scenario: string;
  prompt: string;
  options: L01Stage5DecisionOption[];
  correctOptionId: string;
  explanation: string;
}

const STAGE5_DECISION_POOL: readonly L01Stage5DecisionTask[] = [
  {
    id: 'l01-s5-dec-pests',
    misconceptionTag: 'l01_s5_eco_decision',
    badgeLabel: '生態農法壓軸思辨',
    scenario: '春天剛插完秧，友善農夫發現水田裡出現了不少福壽螺與剛冒芽的小雜草。',
    prompt: '如果想兼顧稻苗成長、田水潔淨與餐桌食安，哪一個處理方案最符合《稻間鴨》的自然農法精神？',
    options: [
      {
        id: 'invite-ducks',
        label: '放進合適數量的稻間鴨巡田吃福壽螺與雜草，並定期觀察鴨群與水位健康',
        detail: '以生物互助取代化學藥劑，兼顧土地、水質與安心收成',
        wrongHint: '',
      },
      {
        id: 'double-pesticide',
        label: '一次噴灑雙倍濃度的強力化學殺蟲劑和除草劑，圖省事最快見效',
        detail: '會汙染田水土壤並傷害青蛙等有益生物',
        wrongHint: '雙倍化學藥劑會殘留在土壤與水圳裡，連青蛙與好菌都會受傷，違反自然農法精神喔！',
      },
      {
        id: 'abandon-field',
        label: '乾脆什麼都不管也不巡田，任由福壽螺把整片剛插好的秧苗全部吃光',
        detail: '放棄照護會導致整季耕作心血泡湯',
        wrongHint: '自然農法並不是放任不管，而是順應自然找生態夥伴一起細心照護稻田喔！',
      },
    ],
    correctOptionId: 'invite-ducks',
    explanation: '這正是滿分友善農夫的智慧！讓稻間鴨幫忙除害除草、細心巡田，換來無毒又生機滿滿的稻田！',
  },
  {
    id: 'l01-s5-dec-golden-harvest',
    misconceptionTag: 'l01_s5_eco_decision',
    badgeLabel: '生態農法壓軸思辨',
    scenario: '經過幾個月細心照料，稻田由綠轉黃，沉甸甸的金黃稻穗即將迎來收割季。',
    prompt: '這時候農夫應該如何安排田裡辛勞許久的稻間鴨，才是最周全又貼心的做法？',
    options: [
      {
        id: 'retire-ducks-gently',
        label: '在抽穗轉黃時溫柔引導鴨群退場到專屬鴨舍休息，既照顧小鴨也守住成熟稻穀',
        detail: '呼應圖像詩第四階段巧思，人與動物皆平安豐收',
        wrongHint: '',
      },
      {
        id: 'keep-ducks-until-end',
        label: '把鴨群一直關在滿是金黃稻穗的田裡直到收割當天，讓牠們吃光所有稻穀',
        detail: '成熟稻穀會被啄食殆盡，也增加收割機作業危險',
        wrongHint: '稻穗成熟後小鴨會忍不住大啖香甜稻穀，收割時留在田裡也不安全喔！想想該怎麼溫柔安排退場！',
      },
      {
        id: 'chase-wild',
        label: '直接把小鴨趕到車水馬龍的大馬路旁自生自滅，省得準備鴨舍',
        detail: '不負責任地棄養守護稻田的小動物夥伴',
        wrongHint: '小鴨辛苦守護稻田好幾個月，我們要尊重生命、妥善照顧牠們，絕不能隨意驅趕棄養喔！',
      },
    ],
    correctOptionId: 'retire-ducks-gently',
    explanation: '溫柔周全的滿分安排！你把課文圖像詩「鴨字功成身退」的巧思落實到真實生命關懷裡了！',
  },
  {
    id: 'l01-s5-dec-rice-fair',
    misconceptionTag: 'l01_s5_eco_decision',
    badgeLabel: '生態農法壓軸思辨',
    scenario: '班上決定舉辦「友善土地米食分享會」，要向家長介紹《稻間鴨》的自然農法與台灣好米。',
    prompt: '身為活動小企劃，哪一份規劃最能把《稻間鴨》珍惜食物與愛護土地的精神傳遞給大家？',
    options: [
      {
        id: 'eco-rice-expo',
        label: '選用在地友善合鴨米製作適量飯糰、請大家自備環保餐盒並展出 5×5 圖像詩海報',
        detail: '支持友善農夫、源頭減塑又不浪費糧食',
        wrongHint: '',
      },
      {
        id: 'overorder-waste',
        label: '故意多煮十倍白飯堆成高山拍照，拍完照吃不完直接整桶倒進廚餘桶',
        detail: '嚴重浪費農夫與小鴨辛苦守護的糧食',
        wrongHint: '每一粒白米都是陽光、泥土、農夫與小鴨共同的結晶，多煮浪費倒掉太可惜囉！換一個珍惜食物的方案！',
      },
      {
        id: 'foam-boxes',
        label: '買兩百個一次性保麗龍盒裝白飯，吃完隨手丟在校園花圃旁不分類',
        detail: '製造大量難分解垃圾汙染校園土地',
        wrongHint: '愛護土地要言行一致，用免洗保麗龍盒又亂丟垃圾和友善環境的精神互相衝突喔！',
      },
    ],
    correctOptionId: 'eco-rice-expo',
    explanation: '太棒的小企劃了！支持在地友善好米、適量不浪費又自備餐盒，讓愛土地的種子在班上發芽！',
  },
  {
    id: 'l01-s5-dec-field-trip',
    misconceptionTag: 'l01_s5_eco_decision',
    badgeLabel: '生態農法壓軸思辨',
    scenario: '週末全班到鄉間農場參加「稻間鴨食農教育體驗」，站在翠綠田埂旁近距離觀察小鴨巡田。',
    prompt: '身為友善土地的小訪客，下面哪一種行為最值得稱讚？',
    options: [
      {
        id: 'respectful-visit',
        label: '遵守導覽員路線輕聲觀察、不追趕驚嚇鴨群，並把隨身水壺與垃圾全部帶離農田',
        detail: '尊重農夫心血、保護小鴨安心工作、留給土地潔淨',
        wrongHint: '',
      },
      {
        id: 'chase-throw-snacks',
        label: '跳進田裡大叫追逐小鴨，還把洋芋片和糖果包裝紙隨手丟進灌溉水溝',
        detail: '會踩壞秧苗、嚇壞小鴨並汙染乾淨田水',
        wrongHint: '追逐小鴨會讓牠們受驚亂撞踩傷秧苗，零食垃圾掉進田水更會破壞無毒水質喔！',
      },
      {
        id: 'pull-seedlings',
        label: '趁沒人注意連根拔起好幾叢翠綠稻苗塞進書包當成免費紀念品',
        detail: '傷害農夫辛勤栽培的農作物',
        wrongHint: '田裡的每一叢稻苗都是農夫的心血結晶，用眼睛欣賞和相機記錄才是有禮貌的好訪客喔！',
      },
    ],
    correctOptionId: 'respectful-visit',
    explanation: '滿分食農小達人！放輕腳步、不驚擾小鴨、不留垃圾，你用行動守護了這片美麗的稻間鴨樂園！',
  },
];

export type L01Stage5NewTask = CausalDominoQuestion | ContradictionCourtQuestion;
export type L01Stage5ClassicTask = L01Stage5MythTask | L01Stage5DeductionTask;

export interface Mandarin4bL01Stage5DynamicRound {
  signature: string;
  newKind: CausalThinkingGameKind;
  newTask: L01Stage5NewTask;
  classicTask: L01Stage5ClassicTask;
  decisionTask: L01Stage5DecisionTask;
}

export function generateMandarin4bL01Stage5Round(
  rng: Mandarin4bL01RngFn = Math.random,
  options?: CausalStage5PoolOptions & {
    excludeSignatures?: ReadonlySet<string>;
    storage?: DeckStorageAdapter;
  }
): Mandarin4bL01Stage5DynamicRound {
  const { newKind, classicSlot } = pickNextCausalPoolKinds(rng, options);
  const excluded = options?.excludeSignatures ?? options?.prevSignatures;

  let newTask: L01Stage5NewTask;
  if (newKind === 'causal_domino') {
    const candidates = STAGE5_DOMINO_TEMPLATES.filter((t) => !excluded?.has(`cd:${t.templateId}`));
    const pool = candidates.length > 0 ? candidates : STAGE5_DOMINO_TEMPLATES;
    const [tpl] = drawFreshItems({
      deckKey: 'mandarin-4b-l01-s5-domino',
      pool,
      getId: (t) => t.templateId,
      count: 1,
      rng,
      storage: options?.storage,
      semesterId: 'g4s2',
    });
    newTask = buildShuffledCausalDominoQuestion({
      id: `md-4b-l01-cd-${tpl.templateId}`,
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
      deckKey: 'mandarin-4b-l01-s5-court',
      pool,
      getId: (t) => t.templateId,
      count: 1,
      rng,
      storage: options?.storage,
      semesterId: 'g4s2',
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
      id: `md-4b-l01-cc-${tpl.templateId}`,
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

  let classicTask: L01Stage5ClassicTask;
  if (classicSlot === 'detective') {
    const [raw] = drawFreshItems({
      deckKey: 'mandarin-4b-l01-s5-myth',
      pool: STAGE5_MYTH_POOL,
      getId: (t) => t.id,
      count: 1,
      rng,
      storage: options?.storage,
      semesterId: 'g4s2',
    });
    classicTask = {
      ...raw,
      reasons: shuffleWithoutOriginalOrder(raw.reasons, rng, (r) => r.id),
    };
  } else {
    const [raw] = drawFreshItems({
      deckKey: 'mandarin-4b-l01-s5-deduction',
      pool: STAGE5_DEDUCTION_POOL,
      getId: (t) => t.id,
      count: 1,
      rng,
      storage: options?.storage,
      semesterId: 'g4s2',
    });
    classicTask = {
      ...raw,
      cards: shuffleWithoutOriginalOrder(raw.cards, rng, (c) => c.id),
    };
  }

  const [rawDec] = drawFreshItems({
    deckKey: 'mandarin-4b-l01-s5-decision',
    pool: STAGE5_DECISION_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });
  const decisionTask: L01Stage5DecisionTask = {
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

export function evaluateL01Stage5Myth(
  task: L01Stage5MythTask,
  verdict: 'correct' | 'wrong' | null,
  selectedReasonId: string | null
): Mandarin4bL01EvalResult {
  if (!verdict) {
    return {
      passed: false,
      feedback: '請先判斷這段說法「正確」還是「有問題」，再選出白話理由喔！',
    };
  }
  const expectedVerdict = task.isStatementCorrect ? 'correct' : 'wrong';
  if (verdict !== expectedVerdict) {
    return {
      passed: false,
      feedback:
        '停下來回想《稻間鴨》的語文概念與自然農法原理——這段說法真的合理嗎？換另一個判斷再挑理由喔！',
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
    feedback: picked?.wrongHint || '這句理由和自然農法或課文原意對不上，再細讀另外兩句喔！',
  };
}

export function evaluateL01Stage5Deduction(
  task: L01Stage5DeductionTask,
  selectedCardId: string | null
): Mandarin4bL01EvalResult {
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
    feedback: picked?.wrongHint || '這張檔案卡和其中一條線索不合，逐條核對三條線索再選一次喔！',
  };
}

export function evaluateL01Stage5Decision(
  task: L01Stage5DecisionTask,
  selectedOptionId: string | null
): Mandarin4bL01EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一個最能展現稻間鴨友善土地精神的行動方案喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `農法滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '想想看哪一種做法同時照顧到稻田生態、小鴨安全與安心糧食喔！',
  };
}

/** 匯出題庫稽核常數供壓力測試、2 倍題庫檢查與防破梗合規掃描 */
export const MANDARIN_4B_L01_STAGE5_COURT_TEMPLATES_FOR_AUDIT = STAGE5_COURT_TEMPLATES;
export const MANDARIN_4B_L01_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT = STAGE5_DOMINO_TEMPLATES;
export const MANDARIN_4B_L01_POOL_AUDIT = {
  stage1Total:
    STAGE1_COMPONENT_POOL.length + STAGE1_POLYPHONE_POOL.length + STAGE1_SIMILAR_POOL.length,
  stage1DrawCount: 4,
  stage2Total: STAGE2_PUN_IDIOM_POOL.length + STAGE2_VOCAB_POOL.length + STAGE2_MISUSE_POOL.length,
  stage2DrawCount: 4,
  stage3Total: STAGE3_OBSERVATION_POOL.length + STAGE3_CRAFT_POOL.length,
  stage3DrawCount: 3,
  stage4Total: STAGE4_DUTY_MATCH_POOL.length + STAGE4_COMPARE_POOL.length,
  stage4DrawCount: 4,
  stage5DominoCount: STAGE5_DOMINO_TEMPLATES.length,
  stage5CourtCount: STAGE5_COURT_TEMPLATES.length,
  stage5MythCount: STAGE5_MYTH_POOL.length,
  stage5DeductionCount: STAGE5_DEDUCTION_POOL.length,
  stage5DecisionCount: STAGE5_DECISION_POOL.length,
  allMisconceptionTagsUsed: Array.from(
    new Set([
      ...STAGE1_COMPONENT_POOL.map((t) => t.misconceptionTag),
      ...STAGE1_POLYPHONE_POOL.map((t) => t.misconceptionTag),
      ...STAGE1_SIMILAR_POOL.map((t) => t.misconceptionTag),
      ...STAGE2_PUN_IDIOM_POOL.map((t) => t.misconceptionTag),
      ...STAGE2_VOCAB_POOL.map((t) => t.misconceptionTag),
      ...STAGE2_MISUSE_POOL.map((t) => t.misconceptionTag),
      ...STAGE3_OBSERVATION_POOL.map((t) => t.misconceptionTag),
      ...STAGE3_CRAFT_POOL.map((t) => t.misconceptionTag),
      ...STAGE4_DUTY_MATCH_POOL.map((t) => t.misconceptionTag),
      ...STAGE4_COMPARE_POOL.map((t) => t.misconceptionTag),
      ...STAGE5_MYTH_POOL.map((t) => t.misconceptionTag),
      ...STAGE5_DEDUCTION_POOL.map((t) => t.misconceptionTag),
      ...STAGE5_DECISION_POOL.map((t) => t.misconceptionTag),
      'l01_s5_domino_order',
      'l01_s5_court_conflict',
    ])
  ),
} as const;
