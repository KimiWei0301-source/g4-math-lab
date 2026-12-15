/**
 * 翰林四上國語第 12 課《寧靜的音樂會》（作者：林煥彰・兒童詩歌 ＋ 統整活動四）純邏輯引擎
 * - 零 React 依賴、零語音 TTS 依賴、零紅叉、零斜線分數
 * - 涵蓋全 5 關受控隨機出題、防原序洗牌（附確定性回退）與「統一答錯回饋」純函式驗證：
 *   第一次答錯絕不洩漏答案、保留作答並即時提供針對性線索；所有選項副標皆保持中性不提前破梗
 * - 第 5 關直接輸出共用思維元件（CausalDominoGame 因果骨牌 ＋ ContradictionCourtGame 矛盾法庭）題型資料，
 *   並通過雙見證世界唯一衝突對驗證與完全中性標籤防破梗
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

export type MandarinL12RngFn = () => number;

/* ============================================================================
 * 通用工具：受控隨機抽樣與防原序洗牌
 * ========================================================================== */

export function shuffleWithoutOriginalOrder<T>(
  items: readonly T[],
  rng: MandarinL12RngFn = Math.random,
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

  // 確定性防呆回退：左旋 1 格確保永不維持原序
  return [...items.slice(1), items[0]];
}

function pickUniqueSubset<T>(
  pool: readonly T[],
  count: number,
  rng: MandarinL12RngFn
): T[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export interface MandarinL12EvalResult {
  passed: boolean;
  feedback: string;
}

/* ============================================================================
 * 第 1 關｜「夂／夊」辨字音符站（部件 夂 vs. 夊、多音字 載／曲、形近字）
 * ========================================================================== */

export type L12Stage1Category = 'component_sui' | 'polyphone' | 'similar_char';

export interface L12Stage1Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L12Stage1Task {
  id: string;
  category: L12Stage1Category;
  categoryBadge: string;
  pairChip: string;
  prompt: string;
  sentenceBefore: string;
  blankLabel: string;
  sentenceAfter: string;
  options: L12Stage1Option[];
  correctOptionId: string;
  explanation: string;
}

const STAGE1_COMPONENT_POOL: readonly L12Stage1Task[] = [
  {
    id: 'l12-s1-comp-ge',
    category: 'component_sui',
    categoryBadge: '部件「夂／夊」辨識',
    pairChip: '夂（各、冬）vs. 夊（夏、優）',
    prompt: '形容海底珊瑚、海星和章魚「每一個自己」展開舞姿，空格該選哪一個字？',
    sentenceBefore: '在深海音樂廳裡，珊瑚、海星與章魚',
    blankLabel: '？',
    sentenceAfter: '自舒展身軀，彷彿一起翩翩起舞。',
    options: [
      {
        id: 'ge',
        label: '各',
        subLabel: '上方為「夂」部件・下方為「口」',
        wrongHint: '',
      },
      {
        id: 'dong',
        label: '冬',
        subLabel: '上方為「夂」部件・下方為兩點',
        wrongHint: '「冬」下方兩點代表冰霜，指的是「冬天」；表達每一個自己「＿＿自」，下方應該是「口」喔！',
      },
      {
        id: 'xia',
        label: '夏',
        subLabel: '下方為「夊」部件',
        wrongHint: '「夏」下方是「夊」，用來表示季節「夏天」；這裡要填表示每一位的「＿＿自」，上方是「夂」喔！',
      },
    ],
    correctOptionId: 'ge',
    explanation: '「各」上方是「夂」部件、下方是「口」，用在「各自、各種」，跟「冬」同樣都有「夂」部件！',
  },
  {
    id: 'l12-s1-comp-dong',
    category: 'component_sui',
    categoryBadge: '部件「夂／夊」辨識',
    pairChip: '夂（各、冬）vs. 夊（夏、優）',
    prompt: '描寫一年四季裡最寒冷的季節，空格該填入哪一個含「夂」部件的字？',
    sentenceBefore: '就算來到寒風吹拂的',
    blankLabel: '？',
    sentenceAfter: '天，深海裡依然流淌著友愛溫暖的心聲。',
    options: [
      {
        id: 'dong',
        label: '冬',
        subLabel: '上方為「夂」部件・下方為兩點',
        wrongHint: '',
      },
      {
        id: 'xia',
        label: '夏',
        subLabel: '下方為「夊」部件',
        wrongHint: '「夏」是指炎熱的「夏天」，這句前面提示了「寒風吹拂」，要找上面是「夂」、下面有兩點冰霜的字喔！',
      },
      {
        id: 'you',
        label: '優',
        subLabel: '人部・右下為「夊」部件',
        wrongHint: '「優」是形容美好出色（如優美），不是四季名稱喔！找找描寫寒冷季節的「夂」部件字！',
      },
    ],
    correctOptionId: 'dong',
    explanation: '「冬」上方是「夂」、下方兩點像冬日寒冰，正與含「夊」部件的「夏」形成有趣對比！',
  },
  {
    id: 'l12-s1-comp-xia',
    category: 'component_sui',
    categoryBadge: '部件「夂／夊」辨識',
    pairChip: '夊（夏、優）vs. 夂（各、冬）',
    prompt: '形容陽光燦爛、天氣炎熱的季節，空格該選哪一個含「夊」部件的字？',
    sentenceBefore: '炎熱的',
    blankLabel: '？',
    sentenceAfter: '天潛進清澈大海，宛如受邀步入沁涼的深海音樂廳。',
    options: [
      {
        id: 'xia',
        label: '夏',
        subLabel: '下方為「夊」部件',
        wrongHint: '',
      },
      {
        id: 'dong',
        label: '冬',
        subLabel: '上方為「夂」部件・下方為兩點',
        wrongHint: '句子開頭寫著「炎熱的＿＿天」，不是寒冷的冬天喔！要選下方為「夊」部件的季節字！',
      },
      {
        id: 'ge',
        label: '各',
        subLabel: '上方為「夂」部件・下方為「口」',
        wrongHint: '「各」表示每一個（如各位嘉賓），並不是炎熱的季節名稱喔！找找下方有「夊」的字！',
      },
    ],
    correctOptionId: 'xia',
    explanation: '「夏」下方是「夊」部件，表示陽光炙熱的夏天，和「優」一樣都藏著「夊」部件！',
  },
  {
    id: 'l12-s1-comp-you',
    category: 'component_sui',
    categoryBadge: '部件「夂／夊」辨識',
    pairChip: '夊（夏、優）vs. 夂（各、冬）',
    prompt: '形容魚兒游動的姿態與嘴脣曲線「美好出色」，空格該選哪一個含「夊」部件的字？',
    sentenceBefore: '小魚微笑的嘴脣勾勒出',
    blankLabel: '？',
    sentenceAfter: '美曲線，彷彿正在無聲哼唱甜美歌曲。',
    options: [
      {
        id: 'you',
        label: '優',
        subLabel: '人部・右下為「夊」部件',
        wrongHint: '',
      },
      {
        id: 'ge',
        label: '各',
        subLabel: '上方為「夂」部件・下方為「口」',
        wrongHint: '「各美曲線」語意不通喔！形容線條姿態十分美好的「＿＿美」，要找人部、右下為「夊」的字！',
      },
      {
        id: 'xia',
        label: '夏',
        subLabel: '下方為「夊」部件',
        wrongHint: '「夏」是季節名稱，無法組成「＿＿美曲線」喔！找找同樣帶有「夊」部件、形容美好的字！',
      },
    ],
    correctOptionId: 'you',
    explanation: '「優」的右下方是「夊」部件，用在「優美、優雅、優秀」，和「夏」都是「夊」部件家族！',
  },
];

const STAGE1_POLYPHONE_POOL: readonly L12Stage1Task[] = [
  {
    id: 'l12-s1-poly-zai-4',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '載：ㄗㄞˋ vs. ㄗㄞˇ',
    prompt: '讀一讀海底生物歡樂起舞的句子，引號裡的「載」該怎麼唸？',
    sentenceBefore: '魚兒甜美的心聲感動了珊瑚、海星和章魚，大家彷彿一起「',
    blankLabel: '載',
    sentenceAfter: '」歌載舞。',
    options: [
      {
        id: 'zai4',
        label: 'ㄗㄞˋ',
        subLabel: '四聲讀音',
        wrongHint: '',
      },
      {
        id: 'zai3',
        label: 'ㄗㄞˇ',
        subLabel: '三聲讀音',
        wrongHint: '三聲 ㄗㄞˇ 用在「記載（紀錄）」或「一年半載（年）」；「載歌載舞」表示一邊唱歌一邊跳舞，要唸四聲喔！',
      },
      {
        id: 'zai1',
        label: 'ㄗㄞ',
        subLabel: '一聲讀音',
        wrongHint: '多音字「載」只有三聲（記載、年載）與四聲（載歌載舞、裝載）兩種讀音喔！再選一次！',
      },
    ],
    correctOptionId: 'zai4',
    explanation: '「載歌載舞」的「載」表示一邊…一邊…，與「裝載、滿載而歸」一樣都唸四聲 ㄗㄞˋ！',
  },
  {
    id: 'l12-s1-poly-zai-3',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '載：ㄗㄞˇ vs. ㄗㄞˋ',
    prompt: '讀一讀海洋生態觀察筆記這句話，引號裡的「載」該怎麼唸？',
    sentenceBefore: '這本自然圖鑑詳細記「',
    blankLabel: '載',
    sentenceAfter: '」了臺灣沿岸珊瑚礁與魚群的珍貴故事。',
    options: [
      {
        id: 'zai3',
        label: 'ㄗㄞˇ',
        subLabel: '三聲讀音',
        wrongHint: '',
      },
      {
        id: 'zai4',
        label: 'ㄗㄞˋ',
        subLabel: '四聲讀音',
        wrongHint: '四聲 ㄗㄞˋ 用在「承載、裝載」或「載歌載舞」；這裡是寫在書上的「記＿＿（紀錄）」，要唸三聲喔！',
      },
      {
        id: 'zai1',
        label: 'ㄗㄞ',
        subLabel: '一聲讀音',
        wrongHint: '「載」沒有一聲讀音！只要意思是「紀錄（記載）」或「年（一年半載）」，一律唸三聲喔！',
      },
    ],
    correctOptionId: 'zai3',
    explanation: '表示「紀錄」（記載、刊載）或「年」（一年半載、千載難逢）時，「載」要唸三聲 ㄗㄞˇ！',
  },
  {
    id: 'l12-s1-poly-qu-1',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '曲：ㄑㄩ vs. ㄑㄩˇ',
    prompt: '讀一讀詩人描寫魚兒微笑嘴脣的這句話，引號裡的「曲」該怎麼唸？',
    sentenceBefore: '魚兒微笑的嘴脣像一道完美的「',
    blankLabel: '曲',
    sentenceAfter: '」線，洋溢著友愛與快樂。',
    options: [
      {
        id: 'qu1',
        label: 'ㄑㄩ',
        subLabel: '一聲讀音',
        wrongHint: '',
      },
      {
        id: 'qu3',
        label: 'ㄑㄩˇ',
        subLabel: '三聲讀音',
        wrongHint: '三聲 ㄑㄩˇ 用在音樂「歌曲、樂曲」；這裡形容嘴脣彎彎的「＿＿線（弧形線條）」，要唸一聲喔！',
      },
      {
        id: 'qu4',
        label: 'ㄑㄩˋ',
        subLabel: '四聲讀音',
        wrongHint: '多音字「曲」只有一聲（彎曲、曲線）和三聲（歌曲、樂曲）兩種讀音喔！想想「曲線」指的是形狀！',
      },
    ],
    correctOptionId: 'qu1',
    explanation: '形容彎折的線條或形狀（曲線、彎曲、曲折）時，「曲」要唸一聲 ㄑㄩ！',
  },
  {
    id: 'l12-s1-poly-qu-3',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '曲：ㄑㄩˇ vs. ㄑㄩ',
    prompt: '讀一讀描寫深海音樂會旋律的句子，引號裡的「曲」該怎麼唸？',
    sentenceBefore: '這場寧靜的深海音樂會，演奏出一首首最甜美的歌「',
    blankLabel: '曲',
    sentenceAfter: '」。',
    options: [
      {
        id: 'qu3',
        label: 'ㄑㄩˇ',
        subLabel: '三聲讀音',
        wrongHint: '',
      },
      {
        id: 'qu1',
        label: 'ㄑㄩ',
        subLabel: '一聲讀音',
        wrongHint: '一聲 ㄑㄩ 指的是彎曲形狀（像曲線）；這裡指音樂會演奏的「歌＿＿」，要唸三聲喔！',
      },
      {
        id: 'qu4',
        label: 'ㄑㄩˋ',
        subLabel: '四聲讀音',
        wrongHint: '「曲」沒有四聲讀音！凡是跟音樂旋律有關（歌曲、樂曲），一律唸三聲喔！',
      },
    ],
    correctOptionId: 'qu3',
    explanation: '凡是與音樂、歌唱旋律有關（歌曲、樂曲、作曲），「曲」一律唸三聲 ㄑㄩˇ！',
  },
];

const STAGE1_SIMILAR_POOL: readonly L12Stage1Task[] = [
  {
    id: 'l12-s1-sim-yi',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '譯 vs. 擇',
    prompt: '形容把一種語言轉換成另一種語言讓別人聽懂的「翻＿＿」，空格該選哪一個字？',
    sentenceBefore: '魚兒微笑的歌聲是最甜美的語言，完全不用翻',
    blankLabel: '？',
    sentenceAfter: '就能感受到牠們的快樂。',
    options: [
      {
        id: 'yi',
        label: '譯',
        subLabel: '左部為「言」部',
        wrongHint: '',
      },
      {
        id: 'ze_hand',
        label: '擇',
        subLabel: '左部為「扌（手）」部',
        wrongHint: '「擇」是提手旁「扌」，用在挑選的「選擇」；轉換語言意思的「翻＿＿」，左邊一定是跟說話有關的「言」部喔！',
      },
      {
        id: 'ze_water',
        label: '澤',
        subLabel: '左部為「氵（水）」部',
        wrongHint: '「澤」是三點水「氵」，用在「光澤、沼澤」；要轉換語言的「翻＿＿」，左邊要找「言」部喔！',
      },
    ],
    correctOptionId: 'yi',
    explanation: '「譯」左邊是言字旁「言」，表示語言之間的轉述（翻譯）；「擇」是手部「扌」，表示挑選（選擇）！',
  },
  {
    id: 'l12-s1-sim-ze',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '擇 vs. 譯',
    prompt: '形容仔細思考後「挑選決定」做對海洋友善的事，空格該填入哪一個字？',
    sentenceBefore: '在海邊旅遊時，有教養的嘉賓會選',
    blankLabel: '？',
    sentenceAfter: '靜靜欣賞，絕不隨手抓走潮間帶生物。',
    options: [
      {
        id: 'ze_hand',
        label: '擇',
        subLabel: '左部為「扌（手）」部',
        wrongHint: '',
      },
      {
        id: 'yi',
        label: '譯',
        subLabel: '左部為「言」部',
        wrongHint: '「譯」是言部，用在語言「翻譯」；做出挑選決定的「選＿＿」，左邊要找提手旁「扌」喔！',
      },
      {
        id: 'ze_water',
        label: '澤',
        subLabel: '左部為「氵（水）」部',
        wrongHint: '「澤」是水部，形容濕潤或光彩；這裡要填「選＿＿」，記得找提手旁「扌」的字！',
      },
    ],
    correctOptionId: 'ze_hand',
    explanation: '用手去挑出最適合的決定就是「選擇（扌＋睪）」，記住部首就絕不會跟「翻譯（言＋睪）」搞混！',
  },
  {
    id: 'l12-s1-sim-bin-guest',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '賓 vs. 濱',
    prompt: '形容受邀參加深海音樂會的尊貴客人「嘉＿＿」，空格該選哪一個字？',
    sentenceBefore: '詩人受邀成為深海音樂會的嘉',
    blankLabel: '？',
    sentenceAfter: '，立志以友愛與禮貌回應大海。',
    options: [
      {
        id: 'bin_guest',
        label: '賓',
        subLabel: '部首為「貝」部',
        wrongHint: '',
      },
      {
        id: 'bin_shore',
        label: '濱',
        subLabel: '左部為「氵（水）」部',
        wrongHint: '「濱」多了一個三點水「氵」，是指靠海靠河的岸邊（如海濱步道）；指尊貴客人「嘉＿＿」不需要水部喔！',
      },
      {
        id: 'bin_color',
        label: '繽',
        subLabel: '左部為「糸」部',
        wrongHint: '「繽」是絲字旁「糸」，用在「色彩繽紛」；形容受邀貴客的「嘉＿＿」沒有絲字旁喔！',
      },
    ],
    correctOptionId: 'bin_guest',
    explanation: '「嘉賓、貴賓」是指受邀前來的尊貴客人，用貝部的「賓」；靠海的水岸才加三點水寫成「海濱」！',
  },
  {
    id: 'l12-s1-sim-bin-shore',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '濱 vs. 賓',
    prompt: '形容靠近大海邊緣的海岸步道「海＿＿」，空格該選哪一個字？',
    sentenceBefore: '傍晚時我們全家在海',
    blankLabel: '？',
    sentenceAfter: '步道吹海風，靜靜聆聽溫柔的浪潮聲。',
    options: [
      {
        id: 'bin_shore',
        label: '濱',
        subLabel: '左部為「氵（水）」部',
        wrongHint: '',
      },
      {
        id: 'bin_guest',
        label: '賓',
        subLabel: '部首為「貝」部',
        wrongHint: '「賓」是指受邀的客人（如嘉賓）；靠海靠水邊的「海＿＿步道」，左邊一定要加上三點水「氵」喔！',
      },
      {
        id: 'bin_color',
        label: '繽',
        subLabel: '左部為「糸」部',
        wrongHint: '「繽」是糸部，用在「色彩繽紛」；描寫水邊岸際的「海＿＿」，要找跟水有關的三點水「氵」喔！',
      },
    ],
    correctOptionId: 'bin_shore',
    explanation: '「海濱、河濱」都在水邊，所以加上三點水寫成「濱」；「嘉賓」則是受邀的客人！',
  },
  {
    id: 'l12-s1-sim-ning',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '寧 vs. 擰',
    prompt: '形容深海裡安祥和平、沒有喧鬧聲的「＿＿靜」，空格該選哪一個字？',
    sentenceBefore: '歡迎走進這場',
    blankLabel: '？',
    sentenceAfter: '靜的深海音樂會，用心傾聽魚兒的快樂心聲。',
    options: [
      {
        id: 'ning_peace',
        label: '寧',
        subLabel: '上部為「宀」部',
        wrongHint: '',
      },
      {
        id: 'ning_twist',
        label: '擰',
        subLabel: '左部為「扌（手）」部',
        wrongHint: '「擰」左邊多了提手旁「扌」，是用手用力扭轉的動作（如擰毛巾）；形容安靜祥和的「＿＿靜」沒有手部喔！',
      },
      {
        id: 'ning_lemon',
        label: '檸',
        subLabel: '左部為「木」部',
        wrongHint: '「檸」左邊是木部，用在水果「檸檬」；形容環境和平安祥的「＿＿靜」，要找寶蓋頭「宀」的字！',
      },
    ],
    correctOptionId: 'ning_peace',
    explanation: '「寧」上面是屋簷「宀」、中間有「心」，代表屋內心安平靜（寧靜、安寧）；加上提手旁「扌」才變成「擰毛巾」！',
  },
  {
    id: 'l12-s1-sim-twist',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '擰 vs. 寧',
    prompt: '形容從海邊玩水回來後，雙手「扭轉擠乾」毛巾的動作，空格該選哪一個字？',
    sentenceBefore: '在岸邊沖洗完雙腳後，弟弟雙手用力把濕毛巾',
    blankLabel: '？',
    sentenceAfter: '乾再收進背包裡。',
    options: [
      {
        id: 'ning_twist',
        label: '擰',
        subLabel: '左部為「扌（手）」部',
        wrongHint: '',
      },
      {
        id: 'ning_peace',
        label: '寧',
        subLabel: '上部為「宀」部',
        wrongHint: '「寧」表示安靜祥和（如寧靜）；這裡是「雙手用力扭轉」把水擠出來，左邊要加上提手旁「扌」喔！',
      },
      {
        id: 'ning_lemon',
        label: '檸',
        subLabel: '左部為「木」部',
        wrongHint: '「檸」是木部水果「檸檬」；形容雙手扭乾毛巾的動作，左邊要找提手旁「扌」！',
      },
    ],
    correctOptionId: 'ning_twist',
    explanation: '用雙手扭轉擠水一定要加上提手旁「扌」寫成「擰（ㄋㄧㄥˊ／ㄋㄧㄥˇ）」乾毛巾！',
  },
];

export function generateMandarinL12Stage1Round(
  rng: MandarinL12RngFn = Math.random
): L12Stage1Task[] {
  const comp = pickUniqueSubset(STAGE1_COMPONENT_POOL, 1, rng);
  const poly = pickUniqueSubset(STAGE1_POLYPHONE_POOL, 1, rng);
  const sim = pickUniqueSubset(STAGE1_SIMILAR_POOL, 2, rng);

  const combined = [...comp, ...poly, ...sim].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));

  return shuffleWithoutOriginalOrder(combined, rng, (t) => t.id);
}

export function evaluateL12Stage1Answer(
  task: L12Stage1Task,
  selectedOptionId: string | null
): MandarinL12EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張辨識卡片，再按下「送出辨識」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `音符解鎖成功！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint ||
      '再讀一次前後語境與部首意義，換一張卡片試試看！',
  };
}

/* ============================================================================
 * 第 2 關｜「教養」多義詞語彙館（多義詞「教養」動／名辨析、詩歌詞彙與抓誤用）
 * ========================================================================== */

export type L12Stage2Category = 'polysemy_jiaoyang' | 'vocab_context' | 'misuse_detective';

export interface L12Stage2Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L12Stage2Task {
  id: string;
  category: L12Stage2Category;
  categoryBadge: string;
  focusChip: string;
  prompt: string;
  sampleSentence: string;
  options: L12Stage2Option[];
  correctOptionId: string;
  explanation: string;
}

const STAGE2_POLYSEMY_POOL: readonly L12Stage2Task[] = [
  {
    id: 'l12-s2-jy-noun-poem',
    category: 'polysemy_jiaoyang',
    categoryBadge: '多義詞「教養」語境快篩',
    focusChip: '① 教育、撫養（動詞） vs. ② 禮貌與品德修養（名詞）',
    prompt: '讀一讀詩中這句話，句中的「教養」屬於哪一種意思與詞性？',
    sampleSentence: '受邀走進深海音樂會，我要「做一個有【教養】的人」，溫柔尊重每一條生命。',
    options: [
      {
        id: 'noun_manners',
        label: '禮貌與品德修養（名詞）',
        subLabel: '形容人待人處事有禮貌、懂得尊重他人的良好素養',
        wrongHint: '',
      },
      {
        id: 'verb_raise',
        label: '教育、撫養（動詞）',
        subLabel: '表示長輩照顧、教導孩子長大的動作',
        wrongHint: '看看「教養」前面接著「一個有＿＿的人」，它不是「教養子女」的動作，而是在形容人的良好品格與禮貌喔！',
      },
      {
        id: 'verb_feed_fish',
        label: '在魚缸裡餵養魚苗（動詞）',
        subLabel: '表示餵食飼料、飼養觀賞魚類的動作',
        wrongHint: '詩人並沒有把深海魚抓回家飼養喔！「有教養的人」是在形容一個人懂得禮貌、尊重生命的好修養！',
      },
    ],
    correctOptionId: 'noun_manners',
    explanation: '在「做一個有教養的人」中，「教養」是名詞，指一個人有禮貌、有品德、懂得尊重與愛護海洋生命的修養！',
  },
  {
    id: 'l12-s2-jy-verb-parents',
    category: 'polysemy_jiaoyang',
    categoryBadge: '多義詞「教養」語境快篩',
    focusChip: '① 教育、撫養（動詞） vs. ② 禮貌與品德修養（名詞）',
    prompt: '讀一讀這句家庭生活例句，句中的「教養」屬於哪一種意思與詞性？',
    sampleSentence: '爸爸媽媽辛苦工作並用心【教養】子女，從小就帶我們學習珍惜自然資源。',
    options: [
      {
        id: 'verb_raise',
        label: '教育、撫養（動詞）',
        subLabel: '表示父母長輩照顧並教導孩子成長的動作',
        wrongHint: '',
      },
      {
        id: 'noun_manners',
        label: '禮貌與品德修養（名詞）',
        subLabel: '形容一個人有禮貌的良好品德素養',
        wrongHint: '留意句型：「爸爸媽媽用心【教養】子女」，「教養」後面直接接對象「子女」，表示「教育與撫養」的動作喔！',
      },
      {
        id: 'noun_music',
        label: '音樂會的演奏曲目（名詞）',
        subLabel: '表示音樂廳裡安排演出的歌曲清單',
        wrongHint: '「教養」跟演出曲目無關喔！看看「爸爸媽媽用心＿＿子女」，這是在說長輩撫養和教導孩子的動作！',
      },
    ],
    correctOptionId: 'verb_raise',
    explanation: '「教養子女」的「教養」是動詞，意思是「教育並撫養」，和「有教養的人（名詞）」在語境中用法大不同！',
  },
  {
    id: 'l12-s2-jy-noun-aquarium',
    category: 'polysemy_jiaoyang',
    categoryBadge: '多義詞「教養」語境快篩',
    focusChip: '① 教育、撫養（動詞） vs. ② 禮貌與品德修養（名詞）',
    prompt: '讀一讀參觀海洋館的這句話，句中的「教養」屬於哪一種意思與詞性？',
    sampleSentence: '在水族館裡放低音量、不拍打玻璃也不開閃光燈，真是非常有【教養】的舉動。',
    options: [
      {
        id: 'noun_manners',
        label: '禮貌與品德修養（名詞）',
        subLabel: '形容人懂得體貼尊重、舉止得體的良好修養',
        wrongHint: '',
      },
      {
        id: 'verb_raise',
        label: '教育、撫養（動詞）',
        subLabel: '表示長輩照顧並教導晚輩的動作',
        wrongHint: '這裡寫的是「非常有【教養】的舉動」，後面並沒有接「子女」當受詞，而是在讚美尊重海洋生物的好禮貌喔！',
      },
      {
        id: 'verb_translate',
        label: '翻譯外國語言（動詞）',
        subLabel: '表示把不同語言轉換說明的動作',
        wrongHint: '轉換語言是「翻譯」，不是「教養」喔！想想在水族館不拍打玻璃展現了什麼好素養？',
      },
    ],
    correctOptionId: 'noun_manners',
    explanation: '「有教養的舉動」裡的「教養」是名詞，指懂得尊重他者與海洋生物的禮貌與品德修養！',
  },
  {
    id: 'l12-s2-jy-verb-grandma',
    category: 'polysemy_jiaoyang',
    categoryBadge: '多義詞「教養」語境快篩',
    focusChip: '① 教育、撫養（動詞） vs. ② 禮貌與品德修養（名詞）',
    prompt: '讀一讀這句敘述阿公阿嬤辛勞的話，句中的「教養」屬於哪一種意思？',
    sampleSentence: '阿公和阿嬤在漁村辛勤打拚，一手【教養】三個孫子長大成人。',
    options: [
      {
        id: 'verb_raise',
        label: '教育、撫養（動詞）',
        subLabel: '表示照顧生活並教導做人道理的撫育動作',
        wrongHint: '',
      },
      {
        id: 'noun_manners',
        label: '禮貌與品德修養（名詞）',
        subLabel: '形容一個人談吐有禮的修養特質',
        wrongHint: '「一手【教養】三個孫子長大成人」明顯在描述長輩撫育、教導孫子的動作，不是當名詞用喔！',
      },
      {
        id: 'noun_guest',
        label: '受邀來訪的貴賓（名詞）',
        subLabel: '表示受邀參與盛會的尊貴客人',
        wrongHint: '受邀的客人是「嘉賓」；看看句中「一手＿＿三個孫子長大」，是在表達長輩教育與撫養晚輩喔！',
      },
    ],
    correctOptionId: 'verb_raise',
    explanation: '「一手教養三個孫子」表示撫養加上教導，屬於動詞用法！透過前後詞語就能一秒分辨多義詞！',
  },
  {
    id: 'l12-s2-jy-respond',
    category: 'polysemy_jiaoyang',
    categoryBadge: '詩歌詞彙深意辨析',
    focusChip: '心聲・回應・友愛',
    prompt: '詩人說「我會用同樣的友愛【回應】牠們」，句中的「回應」最貼近哪一種含意？',
    sampleSentence: '魚兒用微笑傳遞快樂心聲，詩人決定用同樣的友愛與尊重來【回應】牠們。',
    options: [
      {
        id: 'reply_action',
        label: '以友善的態度與守護行動回報海洋生物',
        subLabel: '用心感受牠們的心聲，並用尊重與愛護的行動做出答覆',
        wrongHint: '',
      },
      {
        id: 'echo_loud',
        label: '對著海面用力大吼大叫製造回音',
        subLabel: '發出響亮吵雜的叫聲讓海面產生迴響',
        wrongHint: '這是一場「寧靜的音樂會」，對大海喧嘩會嚇跑魚群！詩人說要用「同樣的友愛」去回應喔！',
      },
      {
        id: 'turn_back',
        label: '立刻轉身回家再也不關心大海',
        subLabel: '離開現場且不再與海洋有任何連結',
        wrongHint: '「回應」是給予回答與回饋，不是冷漠轉身離開喔！想想詩人如何用友愛回報魚群？',
      },
    ],
    correctOptionId: 'reply_action',
    explanation: '詩中的「回應」不只是嘴上答話，更是人類以「有教養、友愛護海」的行動溫暖回報深海萬物！',
  },
];

const STAGE2_VOCAB_POOL: readonly L12Stage2Task[] = [
  {
    id: 'l12-s2-voc-translate',
    category: 'vocab_context',
    categoryBadge: '詩歌詞彙情境活用',
    focusChip: '翻譯・嘉賓・寧靜・心聲・載歌載舞',
    prompt: '形容「不需要把語言轉換解釋」就能互相懂得的甜美微笑，空格該填哪個詞？',
    sampleSentence: '魚兒微笑的嘴脣就像最動人的歌聲，是不用【？】就能讀懂的甜美語言。',
    options: [
      {
        id: 'translate',
        label: '翻譯',
        subLabel: '把一種語言或文字轉成另一種語言讓對方理解',
        wrongHint: '',
      },
      {
        id: 'guest',
        label: '嘉賓',
        subLabel: '受邀參與聚會或典禮的尊貴客人',
        wrongHint: '「嘉賓」指的是客人（如音樂會嘉賓），不能說「不用嘉賓的語言」喔！找跟語言轉換有關的詞！',
      },
      {
        id: 'quiet',
        label: '寧靜',
        subLabel: '安詳平靜、沒有嘈雜吵鬧聲',
        wrongHint: '「不用寧靜就能讀懂」和詩意相反了！深海很寧靜，這句是在說魚兒的微笑「不用轉換語言」就懂喔！',
      },
    ],
    correctOptionId: 'translate',
    explanation: '微笑與友愛超越文字隔閡，連「翻譯」都不需要就能直達心底！',
  },
  {
    id: 'l12-s2-voc-guest',
    category: 'vocab_context',
    categoryBadge: '詩歌詞彙情境活用',
    focusChip: '翻譯・嘉賓・寧靜・心聲・載歌載舞',
    prompt: '詩人想像自己受邀走進深海音樂廳，成為這場音樂會尊貴的客人，空格該選哪個詞？',
    sampleSentence: '身為這場深海音樂會的【？】，我們要保持安靜與禮貌，用心欣賞萬物的舞姿。',
    options: [
      {
        id: 'guest',
        label: '嘉賓',
        subLabel: '受邀出席活動的尊貴客人',
        wrongHint: '',
      },
      {
        id: 'heart_voice',
        label: '心聲',
        subLabel: '內心最真誠的想法與感受',
        wrongHint: '「心聲」是指心裡的話，不能說自己「身為音樂會的心聲」喔！找稱呼受邀貴客的詞！',
      },
      {
        id: 'dance_sing',
        label: '載歌載舞',
        subLabel: '一邊唱歌、一邊跳舞的歡樂景象',
        wrongHint: '「載歌載舞」是形容唱歌跳舞的歡樂動作，不能接在「身為這場音樂會的＿＿」當身分名稱喔！',
      },
    ],
    correctOptionId: 'guest',
    explanation: '人類只是大自然海洋的「嘉賓」而非主人，懂得這個身分就會自然展現尊重與教養！',
  },
  {
    id: 'l12-s2-voc-quiet',
    category: 'vocab_context',
    categoryBadge: '詩歌詞彙情境活用',
    focusChip: '翻譯・嘉賓・寧靜・心聲・載歌載舞',
    prompt: '形容海面下沒有塵囂吵鬧、洋溢和平與祥和的氛圍，空格該選哪個語詞？',
    sampleSentence: '光束穿透清澈海水，照亮這座【？】而美麗的深海舞台，連氣泡都輕輕上升。',
    options: [
      {
        id: 'quiet',
        label: '寧靜',
        subLabel: '安靜祥和、沒有喧嘩吵鬧',
        wrongHint: '',
      },
      {
        id: 'translate',
        label: '翻譯',
        subLabel: '將一種語言文字轉換成另一種語言',
        wrongHint: '「翻譯」是轉換語言的動作，不能用來形容深海舞台安靜祥和的氣氛喔！',
      },
      {
        id: 'guest',
        label: '嘉賓',
        subLabel: '受邀前來的尊貴客人',
        wrongHint: '「嘉賓」用來稱呼客人，不能放進「這座＿＿而美麗的深海舞台」形容氣氛喔！',
      },
    ],
    correctOptionId: 'quiet',
    explanation: '「寧靜」精準點出深海安詳、不受干擾的氛圍，也呼應本課詩題《寧靜的音樂會》！',
  },
  {
    id: 'l12-s2-voc-singdance',
    category: 'vocab_context',
    categoryBadge: '詩歌詞彙情境活用',
    focusChip: '翻譯・嘉賓・寧靜・心聲・載歌載舞',
    prompt: '形容魚群、珊瑚、海星和章魚深受感動，彷彿一邊唱歌、一邊開心起舞的模樣，該選哪個成語？',
    sampleSentence: '受魚兒快樂心聲的感染，珊瑚、海星與章魚彷彿在深海舞台上【？】。',
    options: [
      {
        id: 'dance_sing',
        label: '載歌載舞',
        subLabel: '一邊唱歌、一邊跳舞，形容歡樂熱鬧的景象',
        wrongHint: '',
      },
      {
        id: 'quiet',
        label: '寧靜',
        subLabel: '安靜和平、沒有吵雜聲',
        wrongHint: '「在舞台上寧靜」少了唱歌跳舞的動作畫面喔！找一個同時包含「歌」與「舞」的四字成語！',
      },
      {
        id: 'translate',
        label: '翻譯',
        subLabel: '把甲語言轉換成乙語言',
        wrongHint: '珊瑚和章魚不是在「翻譯」文章，而是在快樂地唱歌跳舞喔！找找描寫又唱又跳的成語！',
      },
    ],
    correctOptionId: 'dance_sing',
    explanation: '「載歌載舞」生動勾勒出珊瑚、海星與章魚在深海無聲舞台上盡情歡舞的詩意畫面！',
  },
];

const STAGE2_MISUSE_POOL: readonly L12Stage2Task[] = [
  {
    id: 'l12-s2-mis-quiet',
    category: 'misuse_detective',
    categoryBadge: '詩歌詞彙抓誤用句',
    focusChip: '找出 1 句詞彙使用「不恰當」的句子',
    prompt: '下面三句都用到了本課重要語詞，請揪出哪一句的語詞使用「最不合理」！',
    sampleSentence: '語詞檢驗任務：比對三句前後語境，找出用錯詞的那一句！',
    options: [
      {
        id: 'mis_quiet_market',
        label: '跨年煙火轟隆隆作響、全場觀眾尖叫歡呼，廣場上顯得十分「寧靜」。',
        subLabel: '檢驗語詞：「寧靜」的語境搭配',
        wrongHint: '',
      },
      {
        id: 'ok_guest',
        label: '我們受邀參加這場海洋繪本展，每位小朋友都是最受歡迎的小「嘉賓」。',
        subLabel: '檢驗語詞：「嘉賓」的語境搭配',
        wrongHint: '受邀參加展覽的小朋友稱作「嘉賓」完全正確喔！再找找哪一句前後意思互相矛盾！',
      },
      {
        id: 'ok_translate',
        label: '這本海洋故事書已經「翻譯」成多國語言，讓世界各地的孩子都能閱讀。',
        subLabel: '檢驗語詞：「翻譯」的語境搭配',
        wrongHint: '把書轉換成多國語言就是「翻譯」，這句非常通順喔！看看哪一句把「安靜」用在吵雜煙火場面上！',
      },
    ],
    correctOptionId: 'mis_quiet_market',
    explanation: '煙火轟隆作響、觀眾尖叫歡呼是非常熱鬧吵雜的場面，絕不能用表示安靜祥和的「寧靜」來形容！',
  },
  {
    id: 'l12-s2-mis-guest',
    category: 'misuse_detective',
    categoryBadge: '詩歌詞彙抓誤用句',
    focusChip: '找出 1 句詞彙使用「不恰當」的句子',
    prompt: '下面三句都用到了本課重要語詞，請揪出哪一句的語詞使用「最不合理」！',
    sampleSentence: '語詞檢驗任務：比對三句前後語境，找出用錯詞的那一句！',
    options: [
      {
        id: 'mis_guest_litter',
        label: '那個人偷偷把一大袋塑膠垃圾倒進海裡破壞生態，真是大海最棒的「嘉賓」。',
        subLabel: '檢驗語詞：「嘉賓」的語境搭配',
        wrongHint: '',
      },
      {
        id: 'ok_heartvoice',
        label: '讀完這首詩後，我好像聽見了海底魚群盼望潔淨家園的「心聲」。',
        subLabel: '檢驗語詞：「心聲」的語境搭配',
        wrongHint: '「聽見魚群盼望潔淨家園的心聲」非常自然貼切喔！再找找哪一句把正面稱呼用錯對象了！',
      },
      {
        id: 'ok_respond',
        label: '大家用減少塑膠、隨手帶走垃圾的行動，溫柔「回應」大自然的呼喚。',
        subLabel: '檢驗語詞：「回應」的語境搭配',
        wrongHint: '用護海行動「回應」大自然的呼喚完全正確喔！看看哪一句竟然把亂倒垃圾的人稱讚成尊貴客人！',
      },
    ],
    correctOptionId: 'mis_guest_litter',
    explanation: '「嘉賓」是尊貴、受歡迎的客人，絕不會用來稱讚亂倒垃圾破壞海洋生態的行為！',
  },
  {
    id: 'l12-s2-mis-jiaoyang',
    category: 'misuse_detective',
    categoryBadge: '詩歌詞彙抓誤用句',
    focusChip: '找出 1 句詞彙使用「不恰當」的句子',
    prompt: '下面三句都用到了本課重要語詞，請揪出哪一句的語詞使用「最不合理」！',
    sampleSentence: '語詞檢驗任務：比對三句前後語境，找出用錯詞的那一句！',
    options: [
      {
        id: 'mis_jiaoyang_rude',
        label: '他在圖書館裡大聲喧嘩、亂丟書本還插隊搶位子，大家誇他真有「教養」。',
        subLabel: '檢驗語詞：「教養」的語境搭配',
        wrongHint: '',
      },
      {
        id: 'ok_singdance',
        label: '慶祝淨灘圓滿成功的同樂會上，大家開心地「載歌載舞」。',
        subLabel: '檢驗語詞：「載歌載舞」的語境搭配',
        wrongHint: '同樂會上開心「載歌載舞」非常合理喔！再看看哪一句把「有教養」用在不守規矩的行為上！',
      },
      {
        id: 'ok_perfect',
        label: '清晨陽光灑在平靜海面上，倒映出一道「完美」的金色弧線。',
        subLabel: '檢驗語詞：「完美」的語境搭配',
        wrongHint: '用「完美」形容金色弧線非常自然通順喔！找找哪一句與「有禮貌、有修養」完全相反！',
      },
    ],
    correctOptionId: 'mis_jiaoyang_rude',
    explanation: '在圖書館大聲喧嘩又插隊正是缺少公德與禮貌的表現，與形容品德修養的「有教養」完全背道而馳！',
  },
];

export function generateMandarinL12Stage2Round(
  rng: MandarinL12RngFn = Math.random
): L12Stage2Task[] {
  const polysemy = pickUniqueSubset(STAGE2_POLYSEMY_POOL, 2, rng);
  const vocab = pickUniqueSubset(STAGE2_VOCAB_POOL, 1, rng);
  const misuse = pickUniqueSubset(STAGE2_MISUSE_POOL, 1, rng);

  const combined = [...polysemy, ...vocab, ...misuse].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));

  return shuffleWithoutOriginalOrder(combined, rng, (t) => t.id);
}

export function evaluateL12Stage2Answer(
  task: L12Stage2Task,
  selectedOptionId: string | null
): MandarinL12EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張語詞卡片，再按下「送出驗證」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `品味精準！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint ||
      '再仔細讀一讀前後語境與詞性線索，換一張卡片試試看！',
  };
}

/* ============================================================================
 * 第 3 關｜深海詩歌意象共鳴台（修辭魔法配對 ＋ 解讀「寧靜的音樂會」）
 * ========================================================================== */

export type L12StagePerformerId = 'fish' | 'coral' | 'starfish' | 'octopus';

export interface L12Stage3Option {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L12Stage3Task {
  kind: 'rhetoric_match' | 'poetry_meaning';
  id: string;
  badgeLabel: string;
  highlightPerformer: L12StagePerformerId;
  poemExcerpt: string;
  prompt: string;
  options: L12Stage3Option[];
  correctOptionId: string;
  explanation: string;
}

const STAGE3_RHETORIC_POOL: readonly L12Stage3Task[] = [
  {
    kind: 'rhetoric_match',
    id: 'l12-s3-rhet-personify',
    badgeLabel: '詩歌修辭魔法配對',
    highlightPerformer: 'octopus',
    poemExcerpt: '魚兒微笑著唱歌，感動了珊瑚、海星和章魚，也跟著一起唱歌跳舞。',
    prompt: '這段詩句讓魚兒微笑唱歌、讓珊瑚和章魚「感動、跳舞」，主要運用了哪一種修辭魔法？',
    options: [
      {
        id: 'personification',
        label: '擬人修辭',
        detail: '賦予動植物人類的表情、心情與動作',
        wrongHint: '',
      },
      {
        id: 'rhetorical_question',
        label: '設問／疑問修辭',
        detail: '用提問句引起讀者的好奇與思考',
        wrongHint: '這段詩句沒有提問句喔！看看魚兒「微笑、唱歌」、珊瑚章魚「感動、跳舞」，是把牠們當作什麼來寫？',
      },
      {
        id: 'exaggeration',
        label: '誇飾修辭',
        detail: '刻意放大縮小到超出常理的誇張寫法',
        wrongHint: '詩句溫柔地讓海洋生物像朋友一樣微笑、感動與跳舞，不是誇張放大尺寸喔！想想哪種修辭是把事物寫得像人一樣？',
      },
    ],
    correctOptionId: 'personification',
    explanation: '把魚兒、珊瑚、海星與章魚寫成會微笑、會感動、會唱歌跳舞的好朋友，就是充滿童趣與溫度的「擬人修辭」！',
  },
  {
    kind: 'rhetoric_match',
    id: 'l12-s3-rhet-metaphor',
    badgeLabel: '詩歌修辭魔法配對',
    highlightPerformer: 'fish',
    poemExcerpt: '魚兒嘴脣勾勒出完美曲線，牠們的歌聲是不用翻譯的甜美語言。',
    prompt: '詩人把「魚的歌聲」比成「甜美的語言」，主要運用了哪一種修辭手法？',
    options: [
      {
        id: 'metaphor',
        label: '譬喻修辭',
        detail: '借用熟悉事物來比喻另一種感受或景象',
        wrongHint: '',
      },
      {
        id: 'question',
        label: '疑問／設問修辭',
        detail: '透過問句留住讀者的想像空間',
        wrongHint: '這句是直述肯定句「是不用翻譯的甜美語言」，沒有發問喔！留意「把歌聲比喻成甜美語言」的寫法！',
      },
      {
        id: 'echo_repeat',
        label: '排比修辭',
        detail: '連續並列三個以上結構相同的長句子',
        wrongHint: '這裡沒有連續排三個結構相同的分句，而是用「是…」把魚的歌聲比成甜美的語言喔！',
      },
    ],
    correctOptionId: 'metaphor',
    explanation: '用「是…」把無聲的魚兒歌聲比喻成「不用翻譯的甜美語言」，正是溫柔又清晰的「譬喻修辭（隱喻）」！',
  },
  {
    kind: 'rhetoric_match',
    id: 'l12-s3-rhet-question',
    badgeLabel: '詩歌修辭魔法配對',
    highlightPerformer: 'starfish',
    poemExcerpt: '這場深海裡寧靜的音樂會，每年都舉行嗎？',
    prompt: '詩句以「每年都舉行嗎？」輕輕提問，這運用了哪一種修辭與語氣效果？',
    options: [
      {
        id: 'question',
        label: '設問／疑問修辭',
        detail: '以溫柔提問引發想像並寄託年年延續的期盼',
        wrongHint: '',
      },
      {
        id: 'metaphor',
        label: '譬喻修辭',
        detail: '用「像、彷彿、是」拿別的事物來打比方',
        wrongHint: '句尾有個「嗎？」在輕輕發問，並沒有拿另一個事物來打比方喔！',
      },
      {
        id: 'contrast_pair',
        label: '疊字摹聲修辭',
        detail: '重複聲音詞來模仿吵雜的音響',
        wrongHint: '這句裡沒有「轟隆隆、叮咚」等狀聲疊字，而是用問號輕聲詢問深海音樂會能不能年年開演喔！',
      },
    ],
    correctOptionId: 'question',
    explanation: '一句輕柔的「每年都舉行嗎？」運用疑問／設問語氣，既保留詩歌餘韻，也悄悄問進每位讀者的心裡！',
  },
  {
    kind: 'rhetoric_match',
    id: 'l12-s3-rhet-contrast',
    badgeLabel: '詩題意象對比品味',
    highlightPerformer: 'coral',
    poemExcerpt: '詩題：《寧靜的音樂會》——無聲深海與熱鬧音樂會的相遇。',
    prompt: '平時音樂會總充滿響亮演奏聲，詩人卻把「寧靜」和「音樂會」放在一起，產生什麼詩意效果？',
    options: [
      {
        id: 'poetic_contrast',
        label: '運用「無聲 vs. 音樂」的反差對比，凸顯用心傾聽就能感受海底和諧旋律',
        detail: '結合視覺與想像感官，讓寂靜海底化作最動人的生命交響樂',
        wrongHint: '',
      },
      {
        id: 'broken_speaker',
        label: '表示海底音樂廳的音響剛好故障了，所以大家只好發呆不演出',
        detail: '照字面推論演出設備發生技術問題',
        wrongHint: '詩中珊瑚、海星和章魚正快樂地唱歌跳舞呢！想想為什麼「沒有吵鬧聲音」反而能成為最美的音樂會？',
      },
      {
        id: 'nobody_came',
        label: '代表這場音樂會完全沒有任何動物參加，整片海洋空無一物',
        detail: '把寧靜解讀成缺乏生命的荒涼海域',
        wrongHint: '這片深海裡有微笑的魚兒、珊瑚、海星和章魚共舞，一點也不荒涼喔！再品味「無聲卻充滿心聲」的對比！',
      },
    ],
    correctOptionId: 'poetic_contrast',
    explanation: '「寧靜」與「音樂會」看似相反卻在深海完美融合——當人們安靜下來用心看、用心聽，萬物自在悠游本身就是最甜美的音樂！',
  },
];

const STAGE3_MEANING_POOL: readonly L12Stage3Task[] = [
  {
    kind: 'poetry_meaning',
    id: 'l12-s3-mean-lipcurve',
    badgeLabel: '深海詩意深度解讀',
    highlightPerformer: 'fish',
    poemExcerpt: '魚兒微笑的嘴脣曲線，是不用翻譯的甜美語言與歌聲。',
    prompt: '詩人望著魚兒微微上揚的嘴脣曲線，從中讀出了海洋生物什麼樣的「心聲」？',
    options: [
      {
        id: 'friendly_joy',
        label: '自由自在、充滿友愛與快樂的生命心聲',
        detail: '展現對和平潔淨家園的喜悅，以及與萬物和諧相處的善意',
        wrongHint: '',
      },
      {
        id: 'angry_scold',
        label: '生氣吵架、互相爭搶地盤的抱怨聲',
        detail: '描寫海底動物彼此衝突不合的情緒',
        wrongHint: '詩人說那是「微笑的嘴脣」、「甜美的語言」，還感動了珊瑚和海星共舞，怎麼會是生氣吵架呢？',
      },
      {
        id: 'ask_for_plastic',
        label: '希望人類把更多塑膠用品丟進大海當裝飾',
        detail: '盼望海裡出現更多人類製造的漂浮物',
        wrongHint: '塑膠垃圾會威脅海洋生命，絕不是魚兒盼望的事喔！再回味「微笑、甜美、友愛」這幾個關鍵詞！',
      },
    ],
    correctOptionId: 'friendly_joy',
    explanation: '詩人用溫柔的眼睛把魚兒嘴脣曲線讀成「友愛與快樂」的心聲，讓我們學會以善意看待每一條海洋生命！',
  },
  {
    kind: 'poetry_meaning',
    id: 'l12-s3-mean-educated',
    badgeLabel: '深海詩意深度解讀',
    highlightPerformer: 'coral',
    poemExcerpt: '成為深海音樂會的嘉賓，我要用同樣的友愛回應牠們，做一個有教養的人。',
    prompt: '在這首詩裡，詩人立志「做一個有教養的人」，面對海洋時真正指的是什麼行動態度？',
    options: [
      {
        id: 'respect_protect',
        label: '懂得尊重、不打擾、不破壞，並以友愛行動守護海洋生態',
        detail: '把海洋視為珍貴朋友的家園，做個溫柔有禮的大自然訪客',
        wrongHint: '',
      },
      {
        id: 'wear_tuxedo',
        label: '只要穿上正式西裝打領帶去海邊，不用管有沒有亂丟垃圾',
        detail: '只重視外在服裝打扮而忽略環境責任',
        wrongHint: '外在服裝不是詩人說的「有教養」喔！對待大海的真正教養，藏在怎麼對待海洋生物與環境的態度裡！',
      },
      {
        id: 'catch_souvenir',
        label: '把最會跳舞的海星和珊瑚抓進瓶子帶回家當作紀念品',
        detail: '把深海演出者帶離原本棲息的家園',
        wrongHint: '把珊瑚和海星抓走會破壞牠們的家園，這就不是「用同樣的友愛回應牠們」了喔！',
      },
    ],
    correctOptionId: 'respect_protect',
    explanation: '做海洋「有教養的嘉賓」，就是像走進珍貴音樂廳一樣：保持敬意、安靜欣賞、絕不破壞，把潔淨與平靜留給大海！',
  },
  {
    kind: 'poetry_meaning',
    id: 'l12-s3-mean-annual',
    badgeLabel: '深海詩意深度解讀',
    highlightPerformer: 'octopus',
    poemExcerpt: '期盼這份美好甜蜜的心聲，能在寧靜的深海裡年年延續下去。',
    prompt: '詩人盼望深海音樂會「年年延續」，這句話寄託了作者什麼最深切的願望？',
    options: [
      {
        id: 'sustainable_ocean',
        label: '希望人類長久守護潔淨寧靜的海洋，讓所有海洋生物世代安心繁衍',
        detail: '唯有大海不受汙染與過度干擾，這場生命音樂會才能每年如期上演',
        wrongHint: '',
      },
      {
        id: 'build_stage',
        label: '希望在深海蓋一座大型水泥音樂廳並販售門票賺錢',
        detail: '在海底興建人造大型場館開發觀光',
        wrongHint: '在深海蓋水泥場館反而會破壞寧靜生態！這座音樂會最美的舞台就是原本天然潔淨的大海喔！',
      },
      {
        id: 'once_is_enough',
        label: '覺得這場音樂會今年看過一次就夠了，明年消不消失都無所謂',
        detail: '認為海洋生命只要短暫欣賞一次即可',
        wrongHint: '詩人說的是「年年延續」，代表他希望這份美好世世代代永遠保存下來喔！',
      },
    ],
    correctOptionId: 'sustainable_ocean',
    explanation: '「年年延續」正是人類與海洋永續共生的心願——只要我們守住海洋的寧靜與潔淨，深海音樂會就能永遠安可！',
  },
  {
    kind: 'poetry_meaning',
    id: 'l12-s3-mean-guest-role',
    badgeLabel: '深海詩意深度解讀',
    highlightPerformer: 'starfish',
    poemExcerpt: '詩人沒有說自己是海洋的「主人」，而是自許為受邀參加音樂會的「嘉賓」。',
    prompt: '作者刻意稱自己為深海的「嘉賓」而不是「主人」，這透露出怎樣的自然觀？',
    options: [
      {
        id: 'humble_coexist',
        label: '謙虛尊重海洋才是魚兒與珊瑚的家園，人類應以禮相待、和平共生',
        detail: '體現不掠奪、不喧賓奪主的生態倫理與溫柔同理心',
        wrongHint: '',
      },
      {
        id: 'command_ocean',
        label: '代表人類可以隨意指揮海洋生物何時該上班演出',
        detail: '認為海洋萬物應該聽從人類的命令',
        wrongHint: '「嘉賓」是作客的客人，客人到別人家作客不會反過來對主人發號施令喔！想想作客應有的謙虛與禮貌！',
      },
      {
        id: 'stay_away',
        label: '代表人類和海洋完全沒有任何關係，彼此不用互相了解',
        detail: '主張人類完全不必認識或關心海洋生態',
        wrongHint: '受邀當「嘉賓」還「用同樣的友愛回應牠們」，代表人類與海洋之間有著溫暖深厚的連結喔！',
      },
    ],
    correctOptionId: 'humble_coexist',
    explanation: '把自己定位成大自然的「嘉賓」而非高高在上的主人，正是學會謙遜、懂得尊重生命的第一步！',
  },
];

export function generateMandarinL12Stage3Round(
  rng: MandarinL12RngFn = Math.random
): L12Stage3Task[] {
  const rhetorics = pickUniqueSubset(STAGE3_RHETORIC_POOL, 2, rng).map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
  const meanings = pickUniqueSubset(STAGE3_MEANING_POOL, 2, rng).map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
  return [...rhetorics, ...meanings];
}

export function evaluateL12Stage3Answer(
  task: L12Stage3Task,
  selectedOptionId: string | null
): MandarinL12EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張詩意解讀卡片，再按下「送出共鳴」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `深海共鳴成功！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint ||
      '再重讀一次詩句意象與關鍵詞，換一個選項試試看！',
  };
}

/* ============================================================================
 * 第 4 關｜海洋三課主旨整合台（配合統整活動四：L10 × L11 × L12 跨文體與主旨整合）
 * ========================================================================== */

export type L12Unit4LessonId = 'l10' | 'l11' | 'l12';

export interface L12Unit4LessonCardMeta {
  id: L12Unit4LessonId;
  code: string;
  title: string;
  genre: string;
  keyFeature: string;
  accentHex: string;
}

export const UNIT4_OCEAN_LESSONS: readonly L12Unit4LessonCardMeta[] = [
  {
    id: 'l10',
    code: '第 10 課',
    title: '《海中的熱帶雨林》',
    genre: '報導說明文',
    keyFeature: '科普珊瑚共生與白化、條列四條海洋活動規範',
    accentHex: '#0e7490',
  },
  {
    id: 'l11',
    code: '第 11 課',
    title: '《美食島》',
    genre: '反諷童話',
    keyFeature: '動物視角揭露塑膠垃圾真相、結尾只問不答留白',
    accentHex: '#1d4ed8',
  },
  {
    id: 'l12',
    code: '第 12 課',
    title: '《寧靜的音樂會》',
    genre: '兒童詩歌',
    keyFeature: '擬人與譬喻想像深海音樂會、呼喚做有教養嘉賓',
    accentHex: '#6d28d9',
  },
];

export interface L12Stage4LessonMatchTask {
  kind: 'lesson_match';
  id: string;
  badgeLabel: string;
  clueText: string;
  prompt: string;
  correctLessonId: L12Unit4LessonId;
  wrongHints: Record<L12Unit4LessonId, string>;
  explanation: string;
}

export interface L12Stage4SynthOption {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L12Stage4SynthesisTask {
  kind: 'unit_theme_synthesis';
  id: string;
  badgeLabel: string;
  contextText: string;
  prompt: string;
  options: L12Stage4SynthOption[];
  correctOptionId: string;
  explanation: string;
}

export type L12Stage4Task = L12Stage4LessonMatchTask | L12Stage4SynthesisTask;

const STAGE4_MATCH_POOL: readonly L12Stage4LessonMatchTask[] = [
  {
    kind: 'lesson_match',
    id: 'l12-s4-match-l10',
    badgeLabel: '文體與手法歸位',
    clueText:
      '採用客觀清楚的「說明文」寫法，先科普珊瑚蟲與共生海藻的祕密、解釋全球暖化造成珊瑚白化，再直接條列 4 條「海洋活動規範」。',
    prompt: '這張寫作特色卡描述的是第肆單元哪一課？點選對應的課文卡！',
    correctLessonId: 'l10',
    wrongHints: {
      l10: '',
      l11: 'L11《美食島》是用翻車魚和小燈籠魚故事寫成的「反諷童話」，沒有條列 4 條規範喔！看看客觀科普珊瑚礁的是哪一課！',
      l12: 'L12《寧靜的音樂會》是用詩歌想像魚兒微笑唱歌，不是條列科普數據與規範的說明文喔！',
    },
    explanation: '客觀科普珊瑚白化＋直接條列 4 條海洋活動規範，正是 L10《海中的熱帶雨林》（報導說明文）！',
  },
  {
    kind: 'lesson_match',
    id: 'l12-s4-match-l11',
    badgeLabel: '文體與手法歸位',
    clueText:
      '採用「動物視角＋反諷童話」寫法，先喜後憂揭穿塑膠袋、湯匙、微粒與漁網的陷阱，結尾由星星「只問不答」留下深長反思。',
    prompt: '這張寫作特色卡描述的是第肆單元哪一課？點選對應的課文卡！',
    correctLessonId: 'l11',
    wrongHints: {
      l10: 'L10《海中的熱帶雨林》是直接說明珊瑚礁知識的說明文，沒有用童話角色和星星留白提問喔！',
      l11: '',
      l12: 'L12《寧靜的音樂會》是抒情兒童詩歌，呈現溫柔愉悅的深海共舞，不是先喜後憂揭露塑膠島的童話喔！',
    },
    explanation: '動物視角反諷童話＋揭露塑膠垃圾陷阱＋星星留白提問，正是 L11《美食島》！',
  },
  {
    kind: 'lesson_match',
    id: 'l12-s4-match-l12',
    badgeLabel: '文體與手法歸位',
    clueText:
      '採用「抒情兒童詩歌」寫法，運用擬人與譬喻把魚兒微笑嘴脣化作不用翻譯的甜美歌聲，溫柔呼喚人類做「有教養的深海嘉賓」。',
    prompt: '這張寫作特色卡描述的是第肆單元哪一課？點選對應的課文卡！',
    correctLessonId: 'l12',
    wrongHints: {
      l10: 'L10《海中的熱帶雨林》屬於科普說明文，並不是用詩行和擬人寫深海音樂會喔！',
      l11: 'L11《美食島》是講述海洋垃圾危機的反諷童話，寫詩稱自己為深海音樂會嘉賓的是壓軸那一課喔！',
      l12: '',
    },
    explanation: '兒童詩歌＋擬人譬喻意象＋做有教養的深海嘉賓，正是壓軸 L12《寧靜的音樂會》！',
  },
  {
    kind: 'lesson_match',
    id: 'l12-s4-match-strategy',
    badgeLabel: '閱讀策略對應歸位',
    clueText:
      '學習重點包含「剪掉原因與舉例來縮寫長說明句」，並分清楚「息息相關」與「生生不息」兩個「息」字成語的差異。',
    prompt: '這項語文閱讀重點屬於第肆單元哪一課？點選對應的課文卡！',
    correctLessonId: 'l10',
    wrongHints: {
      l10: '',
      l11: 'L11《美食島》的語文重點是「破折號（——）」和疊字短語；教「長句縮寫」與「息息相關／生生不息」的是前一課喔！',
      l12: 'L12《寧靜的音樂會》的語文重點是多義詞「教養」與詩歌修辭；教「長句縮寫」的是說明文那一課喔！',
    },
    explanation: '長句縮寫與「息息相關 vs. 生生不息」正是說明文 L10《海中的熱帶雨林》的招牌語文重點！',
  },
];

const STAGE4_SYNTH_POOL: readonly L12Stage4SynthesisTask[] = [
  {
    kind: 'unit_theme_synthesis',
    id: 'l12-s4-synth-core',
    badgeLabel: '統整活動四：整合單元主旨',
    contextText:
      '把 L10（認識珊瑚礁與規範）、L11（看見海洋塑膠傷害）、L12（以有教養嘉賓之心溫柔守護）三課串起來看！',
    prompt: '運用「整合文章主旨」策略，哪一句最完整、不偏頗地概括了第肆單元《海洋世界》的共同主旨？',
    options: [
      {
        id: 'complete_theme',
        label: '透過認識海洋生態、同理生物面臨的危機，培養尊重生命並落實減塑護海的行動力',
        detail: '完整串聯 L10 科學認知、L11 減塑同理與 L12 溫柔教養三大面向',
        wrongHint: '',
      },
      {
        id: 'too_narrow',
        label: '本單元只是在教大家如何分辨紅白塑膠袋和白色湯匙的顏色差異',
        detail: '只抓住其中一課的局部情節細節',
        wrongHint: '分辨塑膠袋和湯匙只是 L11 裡的一個小細節，沒有涵蓋 L10 的珊瑚生態與 L12 的溫柔尊重喔！要找能串起三課的完整主旨！',
      },
      {
        id: 'distorted',
        label: '告訴大家海洋非常危險可怕，人類以後再也不要認識或接近大海',
        detail: '主張遠離與放棄關心海洋',
        wrongHint: '三課都深愛海洋、期盼人與海和平共生（L10 生生不息、L12 友愛回應），絕不是叫人害怕遠離大海喔！',
      },
    ],
    correctOptionId: 'complete_theme',
    explanation: '太棒了！整合三課主旨時，要兼顧「認識（L10）＋同理減塑（L11）＋尊重護海（L12）」，才不會只見樹木不見森林！',
  },
  {
    kind: 'unit_theme_synthesis',
    id: 'l12-s4-synth-style',
    badgeLabel: '統整活動四：跨文體比較',
    contextText:
      '同樣在講「守護海洋」，翰林四上第肆單元特別安排了「說明文（L10）＋童話（L11）＋詩歌（L12）」三種不同文體！',
    prompt: '為什麼一個單元要安排三種截然不同的文體來寫同一個海洋主題？哪一項理解最精準？',
    options: [
      {
        id: 'multi_lens',
        label: '分別用知識說理、故事反諷與詩意情感切入，讓讀者既懂科學道理又打從心底珍惜海洋',
        detail: '理性認知與感性共鳴並進，讓護海觀念更立體深刻',
        wrongHint: '',
      },
      {
        id: 'same_way',
        label: '其實三課寫法都一模一樣，只是課文標題字數剛好長短不同',
        detail: '認為說明文、童話與詩歌在表達效果上沒有差別',
        wrongHint: '說明文講數據規範、童話講動物反差故事、詩歌講意象情感，三種文體打動讀者的方式很不一樣喔！',
      },
      {
        id: 'only_l10_matters',
        label: '只有說明文才對保護海洋有用，童話和詩歌只是好玩而已沒有核心主旨',
        detail: '忽略文學故事與詩歌帶來的同理心力量',
        wrongHint: 'L11 小燈籠魚的哭喊和 L12 做有教養嘉賓的溫柔呼喚，都能讓護海精神深深住進心裡，三種文體缺一不可喔！',
      },
    ],
    correctOptionId: 'multi_lens',
    explanation: '說明文給知識、童話給同理反思、詩歌給溫柔美感——三種文體就像三把鑰匙，共同打開我們守護海洋的心門！',
  },
  {
    kind: 'unit_theme_synthesis',
    id: 'l12-s4-synth-method',
    badgeLabel: '統整活動四：提煉主旨祕訣',
    contextText:
      '讀完一篇新文章或一整個單元，想用「統整活動四」學到的策略找出真正的核心主旨時——',
    prompt: '下列哪一種整理方式，最能幫我們精準歸納出完整又不偏頗的文章主旨？',
    options: [
      {
        id: 'combine_sections',
        label: '先抓出各段（或各課）核心重點，再找出共同指向的中心思想並用完整一句話整合',
        detail: '從局部重點往上串聯成涵蓋全篇的中心概念',
        wrongHint: '',
      },
      {
        id: 'copy_first_line',
        label: '完全不用讀完整篇文章，只抄第一句話當成全篇主旨就好',
        detail: '只看開頭一句而不理會中段轉折與結尾呼應',
        wrongHint: '像 L11《美食島》開頭大家以為是美食大拼盤，如果只抄開頭就完全漏掉後半段反諷與環保主旨囉！',
      },
      {
        id: 'pick_one_word',
        label: '隨便挑文章裡出現最多次的一個動物名字，不必管作者想傳達什麼想法',
        detail: '只看單一詞彙頻率而忽略作者寫作意圖',
        wrongHint: '知道主角名字還不夠，真正的主旨要說出「作者透過這些內容最想傳達什麼觀念或情感」喔！',
      },
    ],
    correctOptionId: 'combine_sections',
    explanation: '抓各段重點 ➔ 找共同核心 ➔ 整合成完整一句，這就是受用一輩子的「統整文章主旨」超能力！',
  },
  {
    kind: 'unit_theme_synthesis',
    id: 'l12-s4-synth-action',
    badgeLabel: '統整活動四：跨課行動連結',
    contextText:
      'L10 教我們四條海洋活動規範、L11 提醒我們減少一次性塑膠、L12 邀請我們做有教養的海洋嘉賓。',
    prompt: '把這三課的行動叮嚀整合成「小四護海公約」，哪一條最能一次涵蓋三課精神？',
    options: [
      {
        id: 'tri_pact',
        label: '日常減塑少汙染、親近海邊不採集不干擾，以溫柔有禮的態度與海洋生命和平共生',
        detail: '把科學規範、源頭減塑與有教養嘉賓態度融為一體',
        wrongHint: '',
      },
      {
        id: 'only_sing',
        label: '只要每天在家裡對著魚缸唱歌，平常出門就可以無限量使用塑膠袋',
        detail: '只做表面儀式而忽略日常減塑與生態規範',
        wrongHint: '沒有落實減塑和遵守海洋規範，再怎麼唱歌也無法讓海上垃圾島消失、讓珊瑚礁恢復健康喔！',
      },
      {
        id: 'collect_shells',
        label: '每次去海邊都要多撿幾塊珊瑚和海星帶回家做紀錄，才代表熱愛海洋',
        detail: '把帶走自然生物誤當作愛護海洋',
        wrongHint: '不傷害、不破壞、不採集才是尊重海洋生命的表現，把貝殼珊瑚留在海邊才是有教養的嘉賓喔！',
      },
    ],
    correctOptionId: 'tri_pact',
    explanation: '日常減塑＋遵守海洋規範＋溫柔有禮共生，你已經把第肆單元三課的精華融會貫通成行動力了！',
  },
];

export function generateMandarinL12Stage4Round(
  rng: MandarinL12RngFn = Math.random
): L12Stage4Task[] {
  const matches = pickUniqueSubset(STAGE4_MATCH_POOL, 2, rng);
  const synths = pickUniqueSubset(STAGE4_SYNTH_POOL, 2, rng).map((t) => ({
    ...t,
    options: shuffleWithoutOriginalOrder(t.options, rng, (o) => o.id),
  }));
  return [...matches, ...synths];
}

export function evaluateL12Stage4MatchAnswer(
  task: L12Stage4LessonMatchTask,
  selectedLessonId: L12Unit4LessonId | null
): MandarinL12EvalResult {
  if (!selectedLessonId) {
    return {
      passed: false,
      feedback: '請先點選 L10、L11 或 L12 其中一張課文卡，再按下「送出歸位」喔！',
    };
  }
  if (selectedLessonId === task.correctLessonId) {
    return {
      passed: true,
      feedback: `跨課歸位正確！${task.explanation}`,
    };
  }
  return {
    passed: false,
    feedback:
      task.wrongHints[selectedLessonId] ||
      '再對照一下三課的文體與寫作特色，換一課試試看！',
  };
}

export function evaluateL12Stage4SynthAnswer(
  task: L12Stage4SynthesisTask,
  selectedOptionId: string | null
): MandarinL12EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張整合主旨卡片，再按下「送出整合」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `主旨整合滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint ||
      '想想這句是否同時涵蓋了三課共同守護海洋的精神，換一張卡片試試看！',
  };
}

/* ============================================================================
 * 第 5 關｜深海嘉賓邏輯挑戰室（動態 5 選 3：因果骨牌／矛盾法庭 ＋ 抓錯／推理 ＋ 有教養嘉賓思辨）
 * ========================================================================== */

interface L12DominoTemplate {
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

const STAGE5_DOMINO_TEMPLATES: readonly L12DominoTemplate[] = [
  {
    templateId: 'l12_quiet_concert_chain',
    chainBadge: '深海音樂會因果骨牌',
    chainTitle: '排出深海音樂會如何響起，又如何能年年延續下去的 4 步因果鏈！',
    orderedSteps: [
      {
        id: 'qc-1',
        text: '深海保持寧靜潔淨，沒有吵雜干擾與垃圾威脅，成為安心棲息地',
      },
      {
        id: 'qc-2',
        text: '魚兒嘴脣勾起微笑曲線，感動珊瑚、海星與章魚彷彿一起載歌載舞',
      },
      {
        id: 'qc-3',
        text: '受邀的詩人用心讀懂友愛快樂的心聲，立志做尊重海洋的有教養嘉賓',
      },
      {
        id: 'qc-4',
        text: '人類以同樣的友愛持續守護大海，讓這場甜蜜的深海音樂會年年延續',
      },
    ],
    slotHints: [
      '第 1 步是「環境基礎」：深海音樂會需要什麼樣的海洋環境才能開場？',
      '第 2 步是「深海演出」：在寧靜潔淨的海底，魚兒、珊瑚、海星與章魚展現什麼畫面？',
      '第 3 步是「嘉賓體悟」：詩人用心感受這份心聲後，立下什麼承諾？',
      '第 4 步是「永續延續」：人類用友愛與教養守護海洋，最終帶來什麼美好結果？',
    ],
    summaryText:
      '深海寧靜潔淨 ➔ 萬物微笑共舞 ➔ 詩人讀懂心聲做有教養嘉賓 ➔ 美好深海音樂會年年延續，層層呼應超動人！',
  },
  {
    templateId: 'l12_unit4_guardian_chain',
    chainBadge: '海洋三課統整因果骨牌',
    chainTitle: '串聯 L10、L11 與 L12 三課學習歷程，排出成為海洋守護者的 4 步因果鏈！',
    orderedSteps: [
      {
        id: 'u4-1',
        text: '讀懂 L10 說明文：認識珊瑚礁孕育百萬種生物的珍貴價值與白化警訊',
      },
      {
        id: 'u4-2',
        text: '讀懂 L11 反諷童話：透視海上垃圾島對動物的傷害，決心從源頭減塑',
      },
      {
        id: 'u4-3',
        text: '讀懂 L12 抒情詩歌：體會海底無聲心聲，期許自己做有教養的海洋嘉賓',
      },
      {
        id: 'u4-4',
        text: '把科學知識、減塑習慣與溫柔教養化為日常行動，守護蔚藍海洋生生不息',
      },
    ],
    slotHints: [
      '第 1 步是「L10 科學認識」：先從第 10 課認識珊瑚礁與海洋生態價值！',
      '第 2 步是「L11 同理減塑」：接著從第 11 課《美食島》看見塑膠垃圾危害！',
      '第 3 步是「L12 詩意教養」：再從第 12 課《寧靜的音樂會》學會做有教養嘉賓！',
      '第 4 步是「統整實踐」：把三課學到的知、情、意合而為一落實日常護海！',
    ],
    summaryText:
      'L10 懂生態 ➔ L11 知減塑 ➔ L12 懷教養 ➔ 日常實踐守護大海生生不息，完美收官第肆單元！',
  },
];

interface L12CourtRawClue {
  id: string;
  speaker: string;
  text: string;
  badgeText: string;
}

interface L12CourtTemplate {
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  rawClues: readonly [L12CourtRawClue, L12CourtRawClue, L12CourtRawClue, L12CourtRawClue];
  conflictPair: readonly [string, string];
  rawReasons: readonly [
    { id: string; text: string; isCorrect: boolean },
    { id: string; text: string; isCorrect: boolean },
    { id: string; text: string; isCorrect: boolean },
  ];
  resolutionSummary: string;
}

/**
 * 矛盾法庭題庫：嚴守完全中性標籤（絕不使用「糊塗／失實／造假／胡說」等破梗詞）
 * 且每題皆經 verifyUniqueContradictionWitness 驗證唯一衝突對
 */
const STAGE5_COURT_TEMPLATES: readonly L12CourtTemplate[] = [
  {
    templateId: 'l12_court_guest_etiquette',
    caseBadge: '深海矛盾法庭',
    caseTitle: '深海觀察筆記：拜訪海洋世界時，怎樣的舉動才算有教養的嘉賓？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '潛水觀察隊',
        badgeText: '觀察筆記',
        text: '有教養的海洋嘉賓會保持安靜與適當距離，絕不伸手拍打或追逐魚群與珊瑚。',
      },
      {
        id: 'clue-b',
        speaker: '海岸訪客紀錄',
        badgeText: '遊記摘要',
        text: '想當最有教養的海洋嘉賓，下水時必須大聲拍打珊瑚並追逐小魚合照留念。',
      },
      {
        id: 'clue-c',
        speaker: '海洋詩社札記',
        badgeText: '共讀紀錄',
        text: '林煥彰在詩中將魚兒微笑的嘴脣曲線想像成不用翻譯的甜美語言與歌聲。',
      },
      {
        id: 'clue-d',
        speaker: '生態解說站',
        badgeText: '導覽資料',
        text: '清澈潔淨且不受汙染的海域，能讓珊瑚、海星、章魚與魚群安心繁衍。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張主張有教養的嘉賓應安靜保持距離、不拍打追逐生物，另一張卻說必須拍打珊瑚並追逐魚群，兩張正面衝突！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為海裡不可能有海星和章魚生活，所以生態解說站的導覽資料互相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為詩歌完全不能使用想像和擬人手法，所以海洋詩社札記一定有衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '潛水觀察隊主張安靜保持距離不干擾，海岸訪客紀錄卻主張拍打珊瑚與追逐魚群，兩者截然對立！真正的教養是尊重與不打擾！',
  },
  {
    templateId: 'l12_court_silent_music',
    caseBadge: '深海矛盾法庭',
    caseTitle: '深海音樂廳檔案：這場深海音樂會，究竟靠什麼傳達動人心聲？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '詩歌賞析組',
        badgeText: '賞析筆記',
        text: '《寧靜的音樂會》海裡並無巨型音響喧嘩，而是靠魚兒微笑與萬物和諧舞姿傳遞無聲的甜美心聲。',
      },
      {
        id: 'clue-b',
        speaker: '港灣傳聞集',
        badgeText: '見聞筆記',
        text: '這場深海音樂會其實裝滿了震耳欲聾的巨型搖滾喇叭，一定要開到最大聲魚群才會跳舞。',
      },
      {
        id: 'clue-c',
        speaker: '語文學習站',
        badgeText: '詞彙紀錄',
        text: '「載歌載舞」的「載」唸四聲 ㄗㄞˋ，而「記載」的「載」唸三聲 ㄗㄞˇ。',
      },
      {
        id: 'clue-d',
        speaker: '減塑行動組',
        badgeText: '活動日誌',
        text: '平時自備水壺與環保餐具減少塑膠垃圾，能協助保護深海生物的潔淨家園。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張指出深海音樂會並無吵雜音響、而是無聲的和諧心聲，另一張卻稱裝滿震耳搖滾喇叭要開最大聲，兩張互相矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為自備環保水壺一定會讓海底變吵，所以減塑行動組的紀錄互相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為「載歌載舞」和「記載」讀音完全相同，所以語文學習站紀錄不成立。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '深海音樂會最迷人的正是「寧靜」中的生命和諧，而非吵雜的搖滾喇叭！兩張筆記正面衝突，一對照就水落石出！',
  },
];

export interface L12Stage5MythTask {
  kind: 'poetry_myth';
  id: string;
  badgeLabel: string;
  statementQuote: string;
  isStatementCorrect: boolean;
  reasons: { id: string; text: string; wrongHint: string }[];
  correctReasonId: string;
  explanation: string;
}

const STAGE5_MYTH_POOL: readonly L12Stage5MythTask[] = [
  {
    kind: 'poetry_myth',
    id: 'l12-s5-myth-noise',
    badgeLabel: '海洋教養迷思抓錯',
    statementQuote:
      '有人逛水族館時說：「魚兒在水裡聽不到外面的聲音，所以我用力拍打玻璃、開閃光燈拍照，牠們完全不會害怕！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！震動、巨大聲響與突來的閃光都會讓魚群驚嚇緊迫，輕聲靜靜欣賞才是有教養的表現！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為拍打玻璃會讓魚兒立刻開口用人類語言大聲抗議。',
        wrongHint: '魚兒不會開口講人類的話，但水會傳遞拍打的震動與聲波，強光更會嚇壞魚群喔！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！玻璃非常厚實，怎麼用力敲打都不會傳進水裡影響海洋生物。',
        wrongHint: '敲打玻璃的震動會直接在水裡放大傳開，造成魚兒極大驚嚇，絕不是有教養嘉賓該做的事喔！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '聲音與震動在水中傳遞得既快又遠，不敲打玻璃、不開閃光燈，正是守護海洋生物安寧的好教養！',
  },
  {
    kind: 'poetry_myth',
    id: 'l12-s5-myth-polysemy',
    badgeLabel: '語文觀念迷思抓錯',
    statementQuote:
      '同學整理筆記時寫道：「『做一個有教養的人』和『父母用心教養子女』，這兩句裡的『教養』意思和詞性完全一模一樣！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！「有教養的人」是指禮貌與品德修養（名詞），「教養子女」是指教育與撫養（動詞），兩者不同！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為這兩句裡的「教養」指的都是去海邊學游泳。',
        wrongHint: '「教養」和學游泳無關喔！仔細比一比「有教養（品德禮貌）」和「教養子女（教育撫養）」的差別！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！國語裡只要長得一樣的詞語，在任何句子裡的意思都絕對不會改變。',
        wrongHint: '國語裡有許多「多義詞」，同一個詞在不同語境常有不同意思與詞性，像「教養」正是本課代表喔！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '懂得依上下文判斷多義詞「教養」的名詞與動詞用法，閱讀理解功力就更上一層樓！',
  },
];

export interface L12Stage5DeductionCard {
  id: string;
  title: string;
  subtitle: string;
  wrongHint: string;
}

export interface L12Stage5DeductionTask {
  kind: 'unit4_deduction';
  id: string;
  badgeLabel: string;
  prompt: string;
  clues: readonly string[];
  cards: L12Stage5DeductionCard[];
  correctCardId: string;
  explanation: string;
}

const STAGE5_DEDUCTION_POOL: readonly L12Stage5DeductionTask[] = [
  {
    kind: 'unit4_deduction',
    id: 'l12-s5-ded-l12',
    badgeLabel: '海洋圖書館檔案推理',
    prompt: '根據三條圖書分類線索，逐一排除不合的檔案卡，鎖定唯一吻合的課文！',
    clues: [
      '線索一：這課不是以條列科學規範為主的報導說明文，也不是三幕舞台劇本。',
      '線索二：這課裡沒有小燈籠魚吃塑膠微粒沉不下去的情節。',
      '線索三：作者用詩歌把魚兒微笑比成不用翻譯的歌聲，邀請大家做有教養的嘉賓。',
    ],
    cards: [
      {
        id: 'card-l12',
        title: 'L12《寧靜的音樂會》',
        subtitle: '林煥彰・兒童詩歌・擬人譬喻與深海嘉賓教養',
        wrongHint: '',
      },
      {
        id: 'card-l10',
        title: 'L10《海中的熱帶雨林》',
        subtitle: '林瑋・報導說明文・珊瑚白化與四條海洋規範',
        wrongHint: '線索一已經排除了「報導說明文」，先把 L10 排除掉再比對剩下的檔案吧！',
      },
      {
        id: 'card-l11',
        title: 'L11《美食島》',
        subtitle: '林世仁・反諷童話・動物誤食垃圾與星星留白',
        wrongHint: '線索二排除了「小燈籠魚吃塑膠微粒」的情節，再看看線索三描述的是哪一首詩！',
      },
      {
        id: 'card-l09',
        title: 'L9《王子折箭》',
        subtitle: '三幕舞台劇本・四位王子團結折斷十枝箭',
        wrongHint: '線索一明確排除了「三幕舞台劇本」，把 L9 排除後就能更靠近真相！',
      },
    ],
    correctCardId: 'card-l12',
    explanation: '排除說明文、劇本與反諷童話，三條線索百分百鎖定 L12《寧靜的音樂會》！',
  },
  {
    kind: 'unit4_deduction',
    id: 'l12-s5-ded-performer',
    badgeLabel: '深海舞台主角推理',
    prompt: '根據三條深海觀察線索，排除不合的主角卡，找出詩句裡最先引爆感動的核心主角！',
    clues: [
      '線索一：這項主角不是固著在礁岩上不動的珊瑚蟲群體。',
      '線索二：牠也不是靠五隻腕足在海底緩慢爬行的海星。',
      '線索三：詩人看見牠微笑的嘴脣勾勒出完美曲線，稱讚那是不用翻譯的甜美歌聲。',
    ],
    cards: [
      {
        id: 'card-fish',
        title: '微笑的魚兒',
        subtitle: '嘴脣勾出完美曲線，用甜美歌聲感動整片深海',
        wrongHint: '',
      },
      {
        id: 'card-coral',
        title: '繽紛的珊瑚',
        subtitle: '由珊瑚蟲聚集組成，隨水流輕輕搖擺呼應',
        wrongHint: '線索一直接排除了「固著在礁岩上的珊瑚蟲群體」，先把珊瑚卡排除吧！',
      },
      {
        id: 'card-starfish',
        title: '可愛的海星',
        subtitle: '在海底礁石上隨著節奏感受音樂會的歡樂',
        wrongHint: '線索二排除了「靠五隻腕足爬行的海星」，看看線索三寫的是誰的微笑嘴脣！',
      },
      {
        id: 'card-octopus',
        title: '舞動的章魚',
        subtitle: '受甜美歌聲感動，伸展觸腕加入深海共舞',
        wrongHint: '章魚是被歌聲「感動」才一起跳舞的夥伴；線索三指的是一開始嘴脣勾出微笑曲線的主角喔！',
      },
    ],
    correctCardId: 'card-fish',
    explanation: '正是「微笑的魚兒」！牠嘴脣的完美曲線奏響了不用翻譯的甜美歌聲，感動整座深海一起共舞！',
  },
];

export interface L12Stage5DecisionOption {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L12Stage5DecisionTask {
  id: string;
  badgeLabel: string;
  scenario: string;
  prompt: string;
  options: L12Stage5DecisionOption[];
  correctOptionId: string;
  explanation: string;
}

const STAGE5_DECISION_POOL: readonly L12Stage5DecisionTask[] = [
  {
    id: 'l12-s5-dec-tidepool',
    badgeLabel: '海洋有教養嘉賓思辨',
    scenario: '校外教學來到生態豐富的潮間帶，清澈淺水裡看得到小寄居蟹、海星與小魚。',
    prompt: '身為《寧靜的音樂會》的「有教養嘉賓」，哪一種觀察方式最恰當？',
    options: [
      {
        id: 'observe_gently',
        label: '放輕腳步蹲在礁石旁靜靜觀察並拍照紀錄，絕不伸手抓起生物也不翻動牠們的家',
        detail: '用安靜、尊重與不打擾的方式回應海洋生物',
        wrongHint: '',
      },
      {
        id: 'scoop_bucket',
        label: '拿水桶把小魚、海星和寄居蟹通通撈起來晒太陽，玩到回家前再隨便倒回水裡',
        detail: '撈捕與高溫曝晒會讓潮間帶生物缺氧受傷',
        wrongHint: '把生物撈進水桶曝晒會讓牠們受驚甚至喪命，這可不是用友愛回應牠們喔！想想怎麼安靜又溫柔地觀察！',
      },
      {
        id: 'flip_rocks',
        label: '把潮間帶大大小小的石頭全部翻面堆成高塔打卡拍照',
        detail: '破壞躲藏在石頭底下的潮間帶微棲地',
        wrongHint: '潮間帶石頭底下藏著許多躲避烈日的小生命，隨意翻動疊石會毀掉牠們的家園喔！',
      },
    ],
    correctOptionId: 'observe_gently',
    explanation: '放輕腳步、只用眼睛與鏡頭紀錄而不打擾，就是最優雅、最有教養的潮間帶嘉賓！',
  },
  {
    id: 'l12-s5-dec-aquarium',
    badgeLabel: '海洋有教養嘉賓思辨',
    scenario: '週末全家到大型海洋生物水族館參觀，海底隧道裡游過成群微笑的魟魚與熱帶魚。',
    prompt: '怎麼做最能展現詩中「做一個有教養的人」的海洋禮儀？',
    options: [
      {
        id: 'quiet_no_flash',
        label: '保持輕聲細語、先關閉相機閃光燈，欣賞完帶走隨身物品並遵守館內導覽規範',
        detail: '保護對強光與震動敏感的水中生物，共享寧靜美好的欣賞空間',
        wrongHint: '',
      },
      {
        id: 'tap_glass',
        label: '貼在透明玻璃上用力拍打叫喊，想把睡著的小魚和海龜吵醒過來互動',
        detail: '敲打玻璃產生的水下噪音與震動會嚇壞動物',
        wrongHint: '水下震動會讓魚群驚慌撞缸受傷！尊重牠們的休息空間、輕聲欣賞才是有教養的舉動喔！',
      },
      {
        id: 'bright_flash',
        label: '把手機閃光燈開到最亮，緊貼魚的眼睛連續狂拍五十張照片',
        detail: '強烈閃光會刺激深海與夜行性魚類脆弱的視覺',
        wrongHint: '突來的強光會嚴重刺激魚類眼睛讓牠們驚嚇逃竄，關閉閃光燈才能拍得既清晰又友善喔！',
      },
    ],
    correctOptionId: 'quiet_no_flash',
    explanation: '輕聲細語、關閉閃光燈、不敲打玻璃，讓水族館裡也流動著一場「寧靜的音樂會」！',
  },
  {
    id: 'l12-s5-dec-beach',
    badgeLabel: '海洋有教養嘉賓思辨',
    scenario: '暑假到海岸公園看海吹風，同學提議一起響應第肆單元學到的守護海洋行動。',
    prompt: '哪一份「海洋嘉賓行動清單」最完整展現了 L10、L11 與 L12 的綜合素養？',
    options: [
      {
        id: 'full_guardian',
        label: '自備水壺環保餐具、選用海洋友善防晒、不採集珊瑚貝殼，離開時帶走垃圾並安靜欣賞海景',
        detail: '一次結合海洋規範、源頭減塑與溫柔教養的滿分守護行動',
        wrongHint: '',
      },
      {
        id: 'loud_speaker',
        label: '帶超大型音響在潮間帶開最大聲放音樂，順便把用完的免洗餐具留在礁岩縫裡',
        detail: '同時製造噪音干擾與海洋塑膠垃圾汙染',
        wrongHint: '噪音會驚擾海岸生物，免洗餐具漂進海裡更會變成《美食島》的垃圾陷阱喔！再選一份溫柔護海的清單！',
      },
      {
        id: 'buy_coral_gift',
        label: '去岸邊攤販買一串真的珊瑚骨骼和海星標本當紀念品，覺得這樣才算支持海洋',
        detail: '購買珊瑚礁生物製品會鼓勵非法採集破壞生態',
        wrongHint: 'L10 海洋活動規範提醒我們「不飼養、不購買、不食用」珊瑚礁生物，把美留在大海才是有教養的愛海方式喔！',
      },
    ],
    correctOptionId: 'full_guardian',
    explanation: '恭喜你成為滿分海洋嘉賓！把 L10 規範、L11 減塑與 L12 教養融進日常，深海音樂會一定年年精彩上演！',
  },
];

export type L12Stage5NewTask = CausalDominoQuestion | ContradictionCourtQuestion;
export type L12Stage5ClassicTask = L12Stage5MythTask | L12Stage5DeductionTask;

export interface MandarinL12Stage5DynamicRound {
  signature: string;
  newKind: CausalThinkingGameKind;
  newTask: L12Stage5NewTask;
  classicTask: L12Stage5ClassicTask;
  decisionTask: L12Stage5DecisionTask;
}

export function generateMandarinL12Stage5Round(
  rng: MandarinL12RngFn = Math.random,
  options?: CausalStage5PoolOptions & { excludeSignatures?: ReadonlySet<string> }
): MandarinL12Stage5DynamicRound {
  const { newKind, classicSlot } = pickNextCausalPoolKinds(rng, options);
  const excluded = options?.excludeSignatures ?? options?.prevSignatures;

  let newTask: L12Stage5NewTask;
  if (newKind === 'causal_domino') {
    const candidates = STAGE5_DOMINO_TEMPLATES.filter((t) => !excluded?.has(`cd:${t.templateId}`));
    const pool = candidates.length > 0 ? candidates : STAGE5_DOMINO_TEMPLATES;
    const tpl = pool[Math.floor(rng() * pool.length)];
    newTask = buildShuffledCausalDominoQuestion({
      id: `md-l12-cd-${tpl.templateId}`,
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
    const tpl = pool[Math.floor(rng() * pool.length)];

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
      id: `md-l12-cc-${tpl.templateId}`,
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

  let classicTask: L12Stage5ClassicTask;
  if (classicSlot === 'detective') {
    const raw = STAGE5_MYTH_POOL[Math.floor(rng() * STAGE5_MYTH_POOL.length)];
    classicTask = {
      ...raw,
      reasons: shuffleWithoutOriginalOrder(raw.reasons, rng, (r) => r.id),
    };
  } else {
    const raw = STAGE5_DEDUCTION_POOL[Math.floor(rng() * STAGE5_DEDUCTION_POOL.length)];
    classicTask = {
      ...raw,
      cards: shuffleWithoutOriginalOrder(raw.cards, rng, (c) => c.id),
    };
  }

  const rawDec = STAGE5_DECISION_POOL[Math.floor(rng() * STAGE5_DECISION_POOL.length)];
  const decisionTask: L12Stage5DecisionTask = {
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

export function evaluateL12Stage5Myth(
  task: L12Stage5MythTask,
  verdict: 'correct' | 'wrong' | null,
  selectedReasonId: string | null
): MandarinL12EvalResult {
  if (!verdict) {
    return {
      passed: false,
      feedback: '請先判斷這段說法「正確」還是「有問題」，再選擇白話理由喔！',
    };
  }
  const expectedVerdict = task.isStatementCorrect ? 'correct' : 'wrong';
  if (verdict !== expectedVerdict) {
    return {
      passed: false,
      feedback:
        '停下來想想《寧靜的音樂會》的語文概念與海洋教養——這段說法真的正確嗎？換另一個判斷再挑理由喔！',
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
    feedback:
      picked?.wrongHint ||
      '這句理由有點偏離事實，再仔細讀一讀另外兩個理由喔！',
  };
}

export function evaluateL12Stage5Deduction(
  task: L12Stage5DeductionTask,
  selectedCardId: string | null
): MandarinL12EvalResult {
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
    feedback:
      picked?.wrongHint ||
      '這張檔案卡和其中一條線索對不上，逐條核對三條線索再選一次喔！',
  };
}

export function evaluateL12Stage5Decision(
  task: L12Stage5DecisionTask,
  selectedOptionId: string | null
): MandarinL12EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一個最能展現海洋有教養嘉賓精神的行動方案喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `嘉賓滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint ||
      '想想看哪一個做法既不打擾生命、又能守護潔淨寧靜的大海喔！',
  };
}

/** 匯出題庫常數供壓力測試與防破梗合規掃描 */
export const MANDARIN_L12_STAGE5_COURT_TEMPLATES_FOR_AUDIT = STAGE5_COURT_TEMPLATES;
export const MANDARIN_L12_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT = STAGE5_DOMINO_TEMPLATES;
