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
import { drawFreshItems } from '../../utils/antiRepeatDeck';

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
  const comp = drawFreshItems({
    deckKey: 'mandarin-l12-s1-comp',
    pool: STAGE1_COMPONENT_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
  });
  const poly = drawFreshItems({
    deckKey: 'mandarin-l12-s1-poly',
    pool: STAGE1_POLYPHONE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
  });
  const sim = drawFreshItems({
    deckKey: 'mandarin-l12-s1-sim',
    pool: STAGE1_SIMILAR_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
  });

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
  {
    id: 'l12-s2-jy-noun-tidepool',
    category: 'polysemy_jiaoyang',
    categoryBadge: '多義詞「教養」語境快篩',
    focusChip: '① 教育、撫養（動詞） vs. ② 禮貌與品德修養（名詞）',
    prompt: '讀一讀這句潮間帶觀察紀錄，句中的「教養」屬於哪一種意思與詞性？',
    sampleSentence: '導覽員稱讚我們班不抓寄居蟹也不留垃圾，展現出極佳的海洋【教養】。',
    options: [
      {
        id: 'noun_manners',
        label: '禮貌與品德修養（名詞）',
        subLabel: '形容懂得尊重自然與守規矩的良好品德素養',
        wrongHint: '',
      },
      {
        id: 'verb_raise',
        label: '教育、撫養（動詞）',
        subLabel: '表示長輩照顧並教導晚輩成長的動作',
        wrongHint: '看看句型「展現出極佳的海洋【教養】」，前面有「極佳的」修飾，這是用來形容品德修養的名詞喔！',
      },
      {
        id: 'noun_ticket',
        label: '參觀音樂會的入場券（名詞）',
        subLabel: '表示進入場館所需出示的票券',
        wrongHint: '「教養」和門票無關喔！這裡稱讚小朋友在海邊懂禮貌、不破壞生態的好修養！',
      },
    ],
    correctOptionId: 'noun_manners',
    explanation: '「展現出極佳的海洋教養」裡的「教養」是名詞，指尊重生命、愛護環境的良好品德修養！',
  },
  {
    id: 'l12-s2-jy-verb-teacher',
    category: 'polysemy_jiaoyang',
    categoryBadge: '多義詞「教養」語境快篩',
    focusChip: '① 教育、撫養（動詞） vs. ② 禮貌與品德修養（名詞）',
    prompt: '讀一讀這句校園故事，句中的「教養」屬於哪一種意思與詞性？',
    sampleSentence: '育幼院的院長多年來細心【教養】院童，陪著孩子們培養同理心與獨立生活能力。',
    options: [
      {
        id: 'verb_raise',
        label: '教育、撫養（動詞）',
        subLabel: '表示細心照顧生活並教導品德學識的動作',
        wrongHint: '',
      },
      {
        id: 'noun_manners',
        label: '禮貌與品德修養（名詞）',
        subLabel: '形容個人談吐有禮的內在素養',
        wrongHint: '留意句型：「細心【教養】院童」，後面直接接對象「院童」，這是在說照顧與教導的動作喔！',
      },
      {
        id: 'noun_song',
        label: '音樂會上的安可曲（名詞）',
        subLabel: '表示演出最後加碼演奏的歌曲',
        wrongHint: '「教養」和歌曲曲目無關喔！看到「細心＿＿院童」，就是教育與撫養的動詞用法！',
      },
    ],
    correctOptionId: 'verb_raise',
    explanation: '「細心教養院童」直接帶著對象「院童」，表示「教育與撫養」的動詞用法！',
  },
  {
    id: 'l12-s2-jy-noun-guest',
    category: 'polysemy_jiaoyang',
    categoryBadge: '多義詞「教養」語境快篩',
    focusChip: '① 教育、撫養（動詞） vs. ② 禮貌與品德修養（名詞）',
    prompt: '讀一讀這句讀詩心得，句中的「教養」屬於哪一種意思與詞性？',
    sampleSentence: '面對大自然的邀請，學會輕聲細語、不打擾魚群，就是一個人最美的【教養】。',
    options: [
      {
        id: 'noun_manners',
        label: '禮貌與品德修養（名詞）',
        subLabel: '形容人對待萬物溫柔有禮的內在素養',
        wrongHint: '',
      },
      {
        id: 'verb_raise',
        label: '教育、撫養（動詞）',
        subLabel: '表示父母長輩撫育孩子長大的動作',
        wrongHint: '「一個人最美的【教養】」前面接著形容詞「最美的」，不是「撫養誰」的動作，而是名詞喔！',
      },
      {
        id: 'verb_swim',
        label: '在海底自由潛水（動詞）',
        subLabel: '表示穿著裝備游進深海的動作',
        wrongHint: '這句在讚美對待大自然的溫柔禮貌與品德修養，不是在說潛水動作喔！',
      },
    ],
    correctOptionId: 'noun_manners',
    explanation: '「最美的教養」是名詞用法，呼應詩歌希望我們成為溫柔有禮、尊重萬物的海洋嘉賓！',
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
  {
    id: 'l12-s2-voc-heartvoice',
    category: 'vocab_context',
    categoryBadge: '詩歌詞彙情境活用',
    focusChip: '翻譯・嘉賓・寧靜・心聲・載歌載舞',
    prompt: '形容海洋生物埋藏在內心深處「最真誠的想法與期盼」，空格應該填入哪一個詞？',
    sampleSentence: '安靜凝望微笑的魚群與搖曳珊瑚，我們彷彿讀懂了大海盼望潔淨和平的【？】。',
    options: [
      {
        id: 'heart_voice',
        label: '心聲',
        subLabel: '內心真誠的情感、想法與期盼',
        wrongHint: '',
      },
      {
        id: 'guest',
        label: '嘉賓',
        subLabel: '受邀參與聚會的尊貴客人',
        wrongHint: '「讀懂大海盼望潔淨和平的嘉賓」語句不通喔！這裡要填表示「內心真誠話語」的語詞！',
      },
      {
        id: 'translate',
        label: '翻譯',
        subLabel: '轉換不同語言文字的動作',
        wrongHint: '「翻譯」是動詞或職業，不能接在「盼望潔淨和平的＿＿」後面代表內心的話喔！',
      },
    ],
    correctOptionId: 'heart_voice',
    explanation: '「心聲」指內心最真摯的情感與願望，用心傾聽才能聽見大海無聲卻動人的心聲！',
  },
  {
    id: 'l12-s2-voc-perfect',
    category: 'vocab_context',
    categoryBadge: '詩歌詞彙情境活用',
    focusChip: '完美・友愛・寧靜・心聲・載歌載舞',
    prompt: '形容魚兒微笑的嘴脣線條「優美得找不到一點缺點」，空格裡應填入哪一個詞？',
    sampleSentence: '在清澈海水裡悠游的魚兒，微微上揚的嘴脣勾勒出一道【？】的微笑弧線。',
    options: [
      {
        id: 'perfect',
        label: '完美',
        subLabel: '美好完整、毫無缺陷的樣子',
        wrongHint: '',
      },
      {
        id: 'guest',
        label: '嘉賓',
        subLabel: '受邀前來的尊貴客人',
        wrongHint: '「一道嘉賓的微笑弧線」唸起來不合理喔！找一個形容弧線「優美無缺」的形容詞！',
      },
      {
        id: 'dance_sing',
        label: '載歌載舞',
        subLabel: '一邊唱歌一邊跳舞的熱鬧動作',
        wrongHint: '「一道載歌載舞的微笑弧線」搭配起來很奇怪喔！想想詩句裡怎麼稱讚魚兒嘴脣的曲線！',
      },
    ],
    correctOptionId: 'perfect',
    explanation: '「完美」形容魚兒嘴脣自然勾勒出的動人弧線，展現詩人細膩觀察海洋之美的溫柔眼光！',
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
  {
    id: 'l12-s2-mis-singdance',
    category: 'misuse_detective',
    categoryBadge: '詩歌詞彙抓誤用句',
    focusChip: '找出 1 句詞彙使用「不恰當」的句子',
    prompt: '下面三句都用到了本課重要語詞，請揪出哪一句的語詞使用「最不合理」！',
    sampleSentence: '語詞檢驗任務：比對三句前後語境，找出用錯詞的那一句！',
    options: [
      {
        id: 'mis_singdance_sleep',
        label: '午休時間教室熄燈後，大家都安靜趴在桌上睡著了，全班顯得「載歌載舞」。',
        subLabel: '檢驗語詞：「載歌載舞」的語境搭配',
        wrongHint: '',
      },
      {
        id: 'ok_quiet',
        label: '傍晚微風拂過無人的海灣，整片沙灘顯得格外「寧靜」祥和。',
        subLabel: '檢驗語詞：「寧靜」的語境搭配',
        wrongHint: '形容無人微風的海灣非常安靜祥和，「寧靜」用得很正確喔！再看看哪一句把又唱又跳用在睡午覺上！',
      },
      {
        id: 'ok_love',
        label: '我們用溫柔不打擾的態度對待潮間帶生物，傳遞人類的「友愛」。',
        subLabel: '檢驗語詞：「友愛」的語境搭配',
        wrongHint: '「傳遞人類的友愛」語意溫暖又通順喔！再檢查另外兩句哪一句前後矛盾！',
      },
    ],
    correctOptionId: 'mis_singdance_sleep',
    explanation: '「載歌載舞」形容又唱又跳的歡樂場面，絕不能用來描寫大家熄燈趴著睡午覺的安靜教室！',
  },
  {
    id: 'l12-s2-mis-translate',
    category: 'misuse_detective',
    categoryBadge: '詩歌詞彙抓誤用句',
    focusChip: '找出 1 句詞彙使用「不恰當」的句子',
    prompt: '下面三句都用到了本課重要語詞，請揪出哪一句的語詞使用「最不合理」！',
    sampleSentence: '語詞檢驗任務：比對三句前後語境，找出用錯詞的那一句！',
    options: [
      {
        id: 'mis_translate_paint',
        label: '美術課時我把紅色和黃色水彩倒進調色盤裡攪勻，「翻譯」出一桶亮橘色顏料。',
        subLabel: '檢驗語詞：「翻譯」的語境搭配',
        wrongHint: '',
      },
      {
        id: 'ok_guest',
        label: '學校邀請海洋生態攝影師擔任演講「嘉賓」，分享深海魚群的故事。',
        subLabel: '檢驗語詞：「嘉賓」的語境搭配',
        wrongHint: '受邀來校演講的攝影師稱作「嘉賓」完全恰當喔！再找找哪一句把轉換語言的詞用在調水彩上了！',
      },
      {
        id: 'ok_heart',
        label: '寫在聯絡簿上的這段話，真誠表達了全班同學守護海洋的「心聲」。',
        subLabel: '檢驗語詞：「心聲」的語境搭配',
        wrongHint: '用「心聲」形容聯絡簿上表達的真誠想法非常貼切喔！看看哪一句動作詞用錯了！',
      },
    ],
    correctOptionId: 'mis_translate_paint',
    explanation: '「翻譯」是指轉換不同語言或文字，把兩種水彩顏料混合應該用「調配／調出」，絕不是「翻譯」！',
  },
  {
    id: 'l12-s2-mis-respond',
    category: 'misuse_detective',
    categoryBadge: '詩歌詞彙抓誤用句',
    focusChip: '找出 1 句詞彙使用「不恰當」的句子',
    prompt: '下面三句都用到了本課重要語詞，請揪出哪一句的語詞使用「最不合理」！',
    sampleSentence: '語詞檢驗任務：比對三句前後語境，找出用錯詞的那一句！',
    options: [
      {
        id: 'mis_respond_ignore',
        label: '同學揮手向他打招呼，他卻故意轉頭摀住耳朵完全不理睬，真是熱情「回應」。',
        subLabel: '檢驗語詞：「回應」的語境搭配',
        wrongHint: '',
      },
      {
        id: 'ok_raise',
        label: '爺爺奶奶在鄉下辛勤耕作，用心「教養」爸爸和姑姑長大。',
        subLabel: '檢驗語詞：「教養」的語境搭配',
        wrongHint: '「用心教養孩子長大」是正確的動詞用法喔！再檢查哪一句前後行為互相打架！',
      },
      {
        id: 'ok_perfect',
        label: '這場無聲的深海音樂會展現了自然萬物和諧共處的「完美」節奏。',
        subLabel: '檢驗語詞：「完美」的語境搭配',
        wrongHint: '用「完美」形容深海和諧的節奏非常合適喔！看看哪一句把完全不理人說成熱情「回應」！',
      },
    ],
    correctOptionId: 'mis_respond_ignore',
    explanation: '轉頭摀住耳朵完全不理睬是冷漠忽視，和給予答覆與回饋的「熱情回應」正好完全相反！',
  },
];

export function generateMandarinL12Stage2Round(
  rng: MandarinL12RngFn = Math.random
): L12Stage2Task[] {
  const polysemy = drawFreshItems({
    deckKey: 'mandarin-l12-s2-polysemy',
    pool: STAGE2_POLYSEMY_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
  });
  const vocab = drawFreshItems({
    deckKey: 'mandarin-l12-s2-vocab',
    pool: STAGE2_VOCAB_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
  });
  const misuse = drawFreshItems({
    deckKey: 'mandarin-l12-s2-misuse',
    pool: STAGE2_MISUSE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
  });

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
  {
    kind: 'rhetoric_match',
    id: 'l12-s3-rhet-coral-dance',
    badgeLabel: '詩歌修辭魔法配對',
    highlightPerformer: 'coral',
    poemExcerpt: '溫柔的海流輕輕拂過，繽紛的珊瑚舉起雙手隨著節拍搖擺起舞。',
    prompt: '這句描寫讓原本靜靜生長的珊瑚「舉起雙手搖擺起舞」，最主要運用了哪一種修辭？',
    options: [
      {
        id: 'personification',
        label: '擬人修辭',
        detail: '賦予珊瑚像人類舞者一樣舉手起舞的動作與神情',
        wrongHint: '',
      },
      {
        id: 'rhetorical_question',
        label: '疑問／設問修辭',
        detail: '透過發問句引導讀者動腦思考',
        wrongHint: '這句結尾是句號，並沒有提出問題喔！留意珊瑚「舉起雙手、起舞」是把牠寫得像誰一樣？',
      },
      {
        id: 'quoting',
        label: '引用修辭',
        detail: '直接引用古書名言或格言來佐證觀點',
        wrongHint: '句子裡沒有引用古人名言或諺語喔！看看珊瑚「舉手起舞」的生動動作屬於哪一種修辭魔法！',
      },
    ],
    correctOptionId: 'personification',
    explanation: '把隨海流擺動的珊瑚寫成會舉手起舞的舞者，就是讓自然景物活靈活現的「擬人修辭」！',
  },
  {
    kind: 'rhetoric_match',
    id: 'l12-s3-rhet-ocean-hall',
    badgeLabel: '詩歌修辭魔法配對',
    highlightPerformer: 'fish',
    poemExcerpt: '湛藍的深海，是一座鋪滿陽光碎金與細沙的天然音樂廳。',
    prompt: '句子把「湛藍的深海」比成「天然音樂廳」，主要運用了哪一種修辭手法？',
    options: [
      {
        id: 'metaphor',
        label: '譬喻修辭',
        detail: '用「是」把深海比喻成充滿美感的音樂廳',
        wrongHint: '',
      },
      {
        id: 'onomatopoeia',
        label: '摹聲修辭',
        detail: '用狀聲詞直接模仿物體碰撞或叫聲',
        wrongHint: '這句裡沒有「嘩啦啦、咚咚」之類的聲音詞喔！仔細看「深海是天然音樂廳」這個打比方的寫法！',
      },
      {
        id: 'question',
        label: '設問修辭',
        detail: '用問句引起讀者的好奇與共鳴',
        wrongHint: '這是一句優美的直述句，沒有問號或提問語氣喔！再找找哪一種修辭是用來打比方的！',
      },
    ],
    correctOptionId: 'metaphor',
    explanation: '用「是…」把深海比喻成「鋪滿陽光碎金的天然音樂廳」，讓畫面立刻在腦海亮起來，這就是「譬喻修辭」！',
  },
  {
    kind: 'rhetoric_match',
    id: 'l12-s3-rhet-starfish-listen',
    badgeLabel: '詩歌修辭魔法配對',
    highlightPerformer: 'starfish',
    poemExcerpt: '海星張開五隻小手，像專心聆聽演奏的小小觀眾般靜靜沉醉。',
    prompt: '這句話同時把海星比喻成「小小觀眾」，又讓牠「專心聆聽、靜靜沉醉」，其中包含哪種修辭效果？',
    options: [
      {
        id: 'metaphor_personify',
        label: '兼具譬喻與擬人修辭，讓海底生態畫面溫暖又富童趣',
        detail: '「像小小觀眾」是譬喻，「專心聆聽、沉醉」是擬人',
        wrongHint: '',
      },
      {
        id: 'pure_data',
        label: '純粹列舉科學測量數字的客觀統計寫法',
        detail: '用精準公分與重量數據記錄海洋生物',
        wrongHint: '這句詩沒有出現測量數字，而是充滿童趣的想像——看看「像小小觀眾」和「專心聆聽」用了哪些修辭！',
      },
      {
        id: 'irony_scold',
        label: '用反話諷刺海星都不愛聽音樂的嚴厲批評',
        detail: '刻意說反話來責怪海星不專心',
        wrongHint: '詩句溫暖地寫海星「專心聆聽、靜靜沉醉」，完全不是責怪或反諷喔！再找找描述生動想像的修辭！',
      },
    ],
    correctOptionId: 'metaphor_personify',
    explanation: '「像小小觀眾」用了譬喻，「專心聆聽、靜靜沉醉」用了擬人，兩者搭配讓整幅深海畫面洋溢幸福感！',
  },
  {
    kind: 'rhetoric_match',
    id: 'l12-s3-rhet-octopus-echo',
    badgeLabel: '詩歌修辭魔法配對',
    highlightPerformer: 'octopus',
    poemExcerpt: '我們能用同樣的溫柔，回應這份來自深海的邀請嗎？',
    prompt: '詩歌結尾或延伸讀後寫出這樣的提問句，主要運用了哪一種修辭與語氣力量？',
    options: [
      {
        id: 'question_reflect',
        label: '設問／疑問修辭，把溫柔的提醒留給每位讀者自我省思',
        detail: '不直接下命令，而是透過輕聲提問喚起內心的行動意願',
        wrongHint: '',
      },
      {
        id: 'exaggeration',
        label: '誇飾修辭，把章魚體型誇張形容得比整座島還大',
        detail: '大幅放大實際尺寸來製造驚訝效果',
        wrongHint: '這句沒有誇大章魚的大小，而是用問號向我們輕輕發問喔！想想哪一種修辭最擅長用提問引發思考！',
      },
      {
        id: 'onomatopoeia',
        label: '疊字摹聲修辭，反覆模仿海浪拍岸的轟隆聲響',
        detail: '靠重複聲音詞營造熱鬧節奏',
        wrongHint: '句中沒有模擬聲響的狀聲詞，最醒目的線索是句尾的「嗎？」喔！',
      },
    ],
    correctOptionId: 'question_reflect',
    explanation: '溫柔的提問句（設問／疑問）比生硬的口號更有力量，讓讀者在心裡悄悄回答「我願意守護海洋」！',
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
  {
    kind: 'poetry_meaning',
    id: 'l12-s3-mean-no-translate',
    badgeLabel: '深海詩意深度解讀',
    highlightPerformer: 'fish',
    poemExcerpt: '那是不用翻譯的甜美語言，只要敞開心就能聽懂海底萬物的問候。',
    prompt: '為什麼詩人說魚兒的歌聲是「不用翻譯的甜美語言」？這表達了什麼樣的感受？',
    options: [
      {
        id: 'heart_empathy',
        label: '愛、善意與和平超越物種與語言限制，只要懷著同理心就能彼此相通',
        detail: '不需要文字辭典，靠用心感受就能體會萬物自由快樂的心聲',
        wrongHint: '',
      },
      {
        id: 'fish_speak_mandarin',
        label: '因為海底每條魚都去補習班學過國語，所以可以直接朗讀課文',
        detail: '照字面以為魚兒真的會講人類語言',
        wrongHint: '詩歌是用溫柔想像來表達「心意相通」，並不是說魚兒真的會講人類的話喔！想想什麼能超越語言界線？',
      },
      {
        id: 'never_communicate',
        label: '表示人類永遠無法感受大自然的美，乾脆放棄觀察海洋',
        detail: '認為不同物種之間完全沒有任何情感共鳴',
        wrongHint: '「不用翻譯」正是因為能直接聽懂、直接感動，跟「無法感受」剛好相反喔！',
      },
    ],
    correctOptionId: 'heart_empathy',
    explanation: '善良與友愛是全宇宙共通的語言——不用字典翻譯，只要靜下心尊重生命，就能聽見海洋最甜美的心聲！',
  },
  {
    kind: 'poetry_meaning',
    id: 'l12-s3-mean-ripple-joy',
    badgeLabel: '深海詩意深度解讀',
    highlightPerformer: 'coral',
    poemExcerpt: '魚兒微笑著唱歌，感動了珊瑚、海星和章魚，也跟著一起唱歌跳舞。',
    prompt: '從魚兒唱歌「感動了珊瑚、海星和章魚」這段接力共舞，能看出深海世界怎樣的氛圍？',
    options: [
      {
        id: 'shared_harmony',
        label: '彼此欣賞、互相感染快樂，展現和諧共榮的海洋生命大家庭',
        detail: '從單一主角的微笑擴散到整個生態系共同歡慶的溫暖連結',
        wrongHint: '',
      },
      {
        id: 'forced_practice',
        label: '珊瑚和海星是被魚兒強迫排練，不跳就會被罰站',
        detail: '把自然共舞誤解成勉強受迫的表演',
        wrongHint: '詩句用的是「感動了」而不是「強迫」，是因為聽見甜美歌聲而發自內心一起歡樂起舞喔！',
      },
      {
        id: 'solo_contest',
        label: '大家正在互相比較誰跳得最厲害，要把輸的夥伴趕出深海',
        detail: '把和諧畫面解讀成彼此排擠的比賽',
        wrongHint: '牠們是「一起唱歌跳舞」，呈現的是和平共融而不是互相排擠喔！再感受詩句裡的溫暖詞彙！',
      },
    ],
    correctOptionId: 'shared_harmony',
    explanation: '一份微笑感動整個海底，珊瑚、海星與章魚接力共舞——這正是萬物彼此相依、和諧共榮的美好寫照！',
  },
];

export function generateMandarinL12Stage3Round(
  rng: MandarinL12RngFn = Math.random
): L12Stage3Task[] {
  const rhetorics = drawFreshItems({
    deckKey: 'mandarin-l12-s3-rhetoric',
    pool: STAGE3_RHETORIC_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
  }).map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
  const meanings = drawFreshItems({
    deckKey: 'mandarin-l12-s3-meaning',
    pool: STAGE3_MEANING_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
  }).map((task) => ({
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
  {
    kind: 'lesson_match',
    id: 'l12-s4-match-l11-dash',
    badgeLabel: '閱讀策略對應歸位',
    clueText:
      '運用破折號「——」與「大大小小、五顏六色」等疊字短語，先營造美味假象再峰迴路轉揭開海洋垃圾危機。',
    prompt: '這項語文與結構重點屬於第肆單元哪一課？點選對應的課文卡！',
    correctLessonId: 'l11',
    wrongHints: {
      l10: 'L10《海中的熱帶雨林》是客觀科普說明文，重點在長句縮寫和「息」字成語，不是先喜後憂的破折號反轉童話喔！',
      l11: '',
      l12: 'L12《寧靜的音樂會》是溫柔的抒情兒童詩歌，重點在多義詞「教養」和擬人修辭，不是揭開垃圾島真相喔！',
    },
    explanation: '善用破折號語氣轉折、疊字描繪再揭穿海洋塑膠陷阱，正是反諷童話 L11《美食島》的特色！',
  },
  {
    kind: 'lesson_match',
    id: 'l12-s4-match-l12-polysemy',
    badgeLabel: '閱讀策略對應歸位',
    clueText:
      '語文學習包含辨別「夂／夊」部件字形、多音字「載／曲」，並深入分辨多義詞「教養」作名詞與動詞的不同語境。',
    prompt: '這張語文學習筆記屬於第肆單元哪一課？點選對應的課文卡！',
    correctLessonId: 'l12',
    wrongHints: {
      l10: 'L10 的成語焦點在「息息相關／生生不息」，不是辨別「夂／夊」部件和多義詞「教養」喔！',
      l11: 'L11 的學習重點在破折號與反諷童話，辨別「教養」動名用法與「載歌載舞」讀音的是下一課喔！',
      l12: '',
    },
    explanation: '「夂／夊」辨字、「載／曲」多音字與「教養」多義詞，全都是壓軸詩歌 L12《寧靜的音樂會》的語文寶藏！',
  },
  {
    kind: 'lesson_match',
    id: 'l12-s4-match-l10-coral-home',
    badgeLabel: '課文知識對應歸位',
    clueText:
      '介紹珊瑚礁面積雖不到海洋總面積的百分之一，卻養活了超過百萬種海洋生物，宛如繽紛熱鬧的「海中熱帶雨林」。',
    prompt: '這段海洋生態數據出自第肆單元哪一課？點選對應的課文卡！',
    correctLessonId: 'l10',
    wrongHints: {
      l10: '',
      l11: 'L11《美食島》以翻車魚、白鯨、小燈籠魚與海龜誤食垃圾為主軸，並沒有科普珊瑚礁面積與共生海藻喔！',
      l12: 'L12《寧靜的音樂會》用詩歌想像深海共舞，客觀點出「海中熱帶雨林」與百萬種生物數據的是說明文那一課喔！',
    },
    explanation: '以清晰科普數據介紹珊瑚礁生態與共生奧祕，正是 L10《海中的熱帶雨林》的核心內容！',
  },
  {
    kind: 'lesson_match',
    id: 'l12-s4-match-l11-stars',
    badgeLabel: '結尾手法對應歸位',
    clueText:
      '故事結尾沒有直接說教，而是透過天上星星好奇發問「美食島是誰建的？為什麼大家逃走了？」留給讀者自己思考。',
    prompt: '這個「只問不答、留白省思」的精彩結尾出自第肆單元哪一課？點選對應的課文卡！',
    correctLessonId: 'l11',
    wrongHints: {
      l10: 'L10 結尾直接條列出四條清楚的海洋活動規範，而不是讓天上的星星提問留白喔！',
      l11: '',
      l12: 'L12 最後是問「這場深海裡寧靜的音樂會，每年都舉行嗎？」；讓星星提問「美食島是誰建的」的是前一課喔！',
    },
    explanation: '藉天上星星的純真提問收尾、把環保答案交給讀者思考，正是 L11《美食島》最動人的留白巧思！',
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
  {
    kind: 'unit_theme_synthesis',
    id: 'l12-s4-synth-ending-compare',
    badgeLabel: '統整活動四：結尾呼應比較',
    contextText:
      '比較 L11 結尾由星星提問「美食島是誰建的？」與 L12 結尾提問「這場深海音樂會，每年都舉行嗎？」——',
    prompt: '這兩課都選擇用「問句」作結，兩者共同想在讀者心中點燃什麼樣的力量？',
    options: [
      {
        id: 'awake_responsibility',
        label: '把答案交給每位讀者思考，喚起珍惜海洋並化為守護行動的責任感',
        detail: 'L11 反思垃圾來源、L12 期盼美好延續，共同指向人類的選擇與行動',
        wrongHint: '',
      },
      {
        id: 'author_forgot',
        label: '表示兩位作者寫到最後忘記答案是什麼，只好隨便加上問號交卷',
        detail: '誤以為提問結尾是作者沒有寫完',
        wrongHint: '這可是文學上超厲害的「留白設問」技巧！讓讀者自己停下來想一想，比直接說教更令人難忘喔！',
      },
      {
        id: 'exam_trick',
        label: '只是想考考大家記不記得星星和魚的總共有幾隻',
        detail: '把深刻主旨誤解成單純數數字的測驗',
        wrongHint: '兩個問句都在關心海洋的現在與未來，並不是在考數數字喔！想想它們共同想喚醒我們哪一份心意！',
      },
    ],
    correctOptionId: 'awake_responsibility',
    explanation: 'L11 問「誰造成危機」、L12 問「美好能否年年延續」，兩個問句一警示一期盼，把守護大海的鑰匙交到我們手上！',
  },
  {
    kind: 'unit_theme_synthesis',
    id: 'l12-s4-synth-coral-link',
    badgeLabel: '統整活動四：跨課角色串聯',
    contextText:
      '在 L10 我們讀到「珊瑚礁白化危機」，在 L12 我們看到「珊瑚跟著魚兒一起唱歌跳舞」。',
    prompt: '把這兩課裡的「珊瑚」放在一起思考，最能體會出哪一層深刻的跨課連結？',
    options: [
      {
        id: 'protect_stage',
        label: '唯有先解決暖化與汙染讓珊瑚礁維持健康（L10），深海裡珊瑚共舞的音樂會（L12）才不會消失',
        detail: '把科普危機感轉化為珍惜與守護生命舞台的溫柔動力',
        wrongHint: '',
      },
      {
        id: 'coral_unrelated',
        label: '說明文裡的珊瑚和詩歌裡的珊瑚完全無關，白化了也能開音樂會',
        detail: '忽略生態健康與生命活力之間的因果連結',
        wrongHint: '如果珊瑚白化死亡、失去繽紛家園，魚群和海星就無處可住，深海音樂會也會跟著黯淡喔！',
      },
      {
        id: 'coral_move_land',
        label: '只要把珊瑚搬到陸地公園裡種，就永遠不必擔心海洋環境問題',
        detail: '誤以為珊瑚可以離開海水在陸地存活',
        wrongHint: '珊瑚必須生活在潔淨合適溫度的海水中！想想 L10 的保護行動和 L12 的深海音樂會如何彼此相連！',
      },
    ],
    correctOptionId: 'protect_stage',
    explanation: '跨課對照太精彩了！L10 的科學守護，正是讓 L12 繽紛珊瑚與魚群年年開演的必要前提！',
  },
];

export function generateMandarinL12Stage4Round(
  rng: MandarinL12RngFn = Math.random
): L12Stage4Task[] {
  const matches = drawFreshItems({
    deckKey: 'mandarin-l12-s4-match',
    pool: STAGE4_MATCH_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
  });
  const synths = drawFreshItems({
    deckKey: 'mandarin-l12-s4-synth',
    pool: STAGE4_SYNTH_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
  }).map((t) => ({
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
  {
    templateId: 'l12_tidepool_guest_chain',
    chainBadge: '潮間帶嘉賓因果骨牌',
    chainTitle: '排出拜訪潮間帶時，如何用有教養的行動讓海洋生態保持生機的 4 步因果鏈！',
    orderedSteps: [
      {
        id: 'tg-1',
        text: '出發前先自備水壺與環保袋，並認識不踩踏、不翻石、不抓生物的禮儀',
      },
      {
        id: 'tg-2',
        text: '抵達礁岩區後放輕腳步、蹲下靜靜觀察，只用眼睛與鏡頭記錄小生命',
      },
      {
        id: 'tg-3',
        text: '寄居蟹、海星與潮池魚群不受驚嚇，家園也保持原貌完整無缺',
      },
      {
        id: 'tg-4',
        text: '離去時帶走所有隨身垃圾，留下一片能迎接下一批訪客的潔淨海洋',
      },
    ],
    slotHints: [
      '第 1 步是「行前準備」：出發去海邊前，有教養的嘉賓會先準備什麼與學習什麼？',
      '第 2 步是「現場觀察」：到達潮間帶時，應該用什麼輕柔的動作親近生物？',
      '第 3 步是「生態回應」：因為我們不打擾也不翻動石頭，潮間帶生物會處於什麼狀態？',
      '第 4 步是「完美收尾」：離開海邊時帶走垃圾，為大海留下什麼美好延續？',
    ],
    summaryText:
      '行前減塑懂禮儀 ➔ 現場輕聲靜靜看 ➔ 生物安心家園完整 ➔ 帶走垃圾守護潔淨，這就是滿分潮間帶嘉賓！',
  },
  {
    templateId: 'l12_empathy_action_chain',
    chainBadge: '詩歌共鳴因果骨牌',
    chainTitle: '排出閱讀《寧靜的音樂會》如何從「看見微笑」轉化為「護海行動」的 4 步因果鏈！',
    orderedSteps: [
      {
        id: 'ea-1',
        text: '靜下心細讀詩歌，想像魚兒嘴脣勾勒出微笑曲線並感動珊瑚與章魚共舞',
      },
      {
        id: 'ea-2',
        text: '透過擬人與譬喻產生深刻同理，聽懂海洋萬物期盼和平自由的甜美心聲',
      },
      {
        id: 'ea-3',
        text: '自我定位為謙虛受邀的「嘉賓」而非掠奪者，決定用同樣的友愛回應大海',
      },
      {
        id: 'ea-4',
        text: '在生活中減少一次性塑膠並提醒身邊親友愛海，讓深海音樂會年年延續',
      },
    ],
    slotHints: [
      '第 1 步是「細讀畫面」：先在詩句裡看見魚兒、珊瑚、海星與章魚的哪一幅深海景象？',
      '第 2 步是「心靈共鳴」：運用擬人與譬喻的想像，我們從中聽懂了什麼心聲？',
      '第 3 步是「角色體悟」：聽懂心聲後，我們怎麼定位自己與大海的關係？',
      '第 4 步是「日常實踐」：把有教養嘉賓的心意落實到日常生活，帶來什麼結果？',
    ],
    summaryText:
      '細讀深海畫面 ➔ 同理甜美心聲 ➔ 謙虛自許嘉賓 ➔ 日常減塑愛海，讓文學感動長出真實行動力！',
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
  {
    templateId: 'l12_court_souvenir_rule',
    caseBadge: '深海矛盾法庭',
    caseTitle: '海岸導覽檔案：參加潮間帶生態導覽時，能不能把珊瑚和海星帶回家？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '潮間帶志工隊',
        badgeText: '導覽守則',
        text: '愛護海洋就要遵守不採集原則，珊瑚、海星與活貝殼都應該留在原來的海裡生活。',
      },
      {
        id: 'clue-b',
        speaker: '濱海留言板',
        badgeText: '訪客心得',
        text: '每次逛潮間帶都應該多抓幾隻活海星和珊瑚裝進瓶子帶回家，才算真的愛大海。',
      },
      {
        id: 'clue-c',
        speaker: '閱讀共學組',
        badgeText: '課文整理',
        text: '第肆單元透過說明文、童話與詩歌三種不同文體，從不同角度傳達守護海洋的主旨。',
      },
      {
        id: 'clue-d',
        speaker: '字形研究站',
        badgeText: '部件筆記',
        text: '「冬、各、條」上半部是「夂」，而「夏、復、愛」字形中帶有「夊」部件。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張強調不採集、應讓珊瑚與海星留在海裡生活，另一張卻主張多抓活海星與珊瑚裝瓶帶回家，兩張直接矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為第肆單元三課全都屬於說明文，所以閱讀共學組的課文整理自相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為「冬」和「夏」字形部件完全無關季節，所以字形研究站的紀錄互相衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '不採集、不帶走才是真正尊重海洋生物的表現！潮間帶志工隊與濱海留言板對是否能抓走生物的說法正好相反！',
  },
  {
    templateId: 'l12_court_aquarium_flash',
    caseBadge: '深海矛盾法庭',
    caseTitle: '海洋館參觀紀錄：在水族館隧道拍照留念時，應該怎麼對待水裡的魚群？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '海洋館導覽員',
        badgeText: '館內說明',
        text: '進館欣賞海洋生物應先關閉相機閃光燈，避免突如其來的強光驚嚇對光線敏感的魚群。',
      },
      {
        id: 'clue-b',
        speaker: '旅遊攝影手札',
        badgeText: '拍照筆記',
        text: '在水族館拍照一定要把最亮的閃光燈緊貼玻璃連閃，魚群最喜歡被強光近距離照射。',
      },
      {
        id: 'clue-c',
        speaker: '多義詞筆記組',
        badgeText: '詞義紀錄',
        text: '「有教養的人」中的「教養」指品德與禮貌修養，而「教養子女」中的「教養」指教育撫養。',
      },
      {
        id: 'clue-d',
        speaker: '環境守護社',
        badgeText: '月刊摘錄',
        text: '減少一次性塑膠餐具與吸管，能降低塑膠微粒進入海洋生態鏈的風險。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張提醒必須關閉閃光燈以免強光驚嚇魚群，另一張卻堅持要貼玻璃連閃強光並稱魚群喜歡，兩張正面衝突！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為「教養」在國語裡只有一種固定用法，所以多義詞筆記組的紀錄有矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為塑膠微粒只會停留在教室裡不會入海，所以環境守護社的摘錄互相矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '海洋館導覽員明確提醒要關閉閃光燈保護魚群視覺，旅遊攝影手札卻主張開最強閃光燈貼玻璃連拍，一比對就看出矛盾！',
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
  {
    kind: 'poetry_myth',
    id: 'l12-s5-myth-sunscreen',
    badgeLabel: '海洋教養迷思抓錯',
    statementQuote:
      '有人準備去珊瑚礁海域浮潛時說：「不管擦哪一種防晒乳都無所謂，反正下水沖掉之後對海底珊瑚完全沒有影響！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！含特定化學成分的防晒乳溶入海水會傷害珊瑚共生海藻、加速白化，應選用海洋友善防晒或物理防晒！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為防晒乳只會讓海星變成螢光粉紅色，和珊瑚礁健康完全無關。',
        wrongHint: '重點不在海星變色，而是特定化學防晒成分會傷害珊瑚與共生海藻喔！再想想 L10 與 L12 的護海知識！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！大海面積那麼大，人類擦的化學防晒乳絕對不會對珊瑚礁造成任何影響。',
        wrongHint: '熱門浮潛海域累積的化學防晒成分已證實會傷害珊瑚幼蟲並加劇白化，選擇物理或海洋友善防晒才是好嘉賓喔！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '穿長袖水母衣物理防晒或選用海洋友善防晒，能保護珊瑚不受化學傷害，讓深海舞台永遠繽紛！',
  },
  {
    kind: 'poetry_myth',
    id: 'l12-s5-myth-theme-scope',
    badgeLabel: '統整活動迷思抓錯',
    statementQuote:
      '同學總結第肆單元時說：「統整文章主旨只要隨便抄下課文第一句就好，根本不必管後面有沒有轉折或結局！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！整合主旨必須串聯各段核心重點與轉折呼應，只抄開頭第一句很容易漏掉作者真正的中心思想！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為整合主旨應該只數整篇課文共有幾個驚嘆號，不必看句子內容。',
        wrongHint: '標點數量不是主旨喔！想想我們怎麼從各段重點與結尾呼應提煉作者真正想傳達的觀念！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！每一篇文章的第一句都已經把全部主旨寫完，後面的段落只是多餘的。',
        wrongHint: '像 L11《美食島》前半段先寫美味大拼盤、後半段才揭露垃圾真相，如果只看第一句就會完全誤解主旨喔！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '統整主旨要瞻前顧後、串起各段重點與作者心意，絕不能斷章取義只抄第一句！',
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
  {
    kind: 'unit4_deduction',
    id: 'l12-s5-ded-polysemy-card',
    badgeLabel: '深海詞庫檔案推理',
    prompt: '根據三條語文詞庫線索，逐一排除不合的詞語卡，找出本課最關鍵的多義詞！',
    clues: [
      '線索一：這個詞不是用來形容「又唱又跳」的四字成語。',
      '線索二：它也不是指「把一種語言轉換成另一種語言」的動詞。',
      '線索三：它既可當名詞指「禮貌品德修養」，又可當動詞指「教育撫養子女」。',
    ],
    cards: [
      {
        id: 'card-jiaoyang',
        title: '教養',
        subtitle: '多義詞：品德修養（名）與教育撫養（動）',
        wrongHint: '',
      },
      {
        id: 'card-singdance',
        title: '載歌載舞',
        subtitle: '四字成語：一邊唱歌一邊跳舞的歡樂場面',
        wrongHint: '線索一已經排除了形容又唱又跳的四字成語，把「載歌載舞」排除再比對吧！',
      },
      {
        id: 'card-translate',
        title: '翻譯',
        subtitle: '動詞：將某種語言文字轉換成另一種語言',
        wrongHint: '線索二排除了轉換語言的動詞，再看看線索三描述的名詞與動詞雙重用法！',
      },
      {
        id: 'card-guest',
        title: '嘉賓',
        subtitle: '名詞：受邀光臨的尊貴與受歡迎的客人',
        wrongHint: '「嘉賓」只指尊貴的客人，沒有「教育撫養子女」的動詞意思喔！對照線索三再挑一張！',
      },
    ],
    correctCardId: 'card-jiaoyang',
    explanation: '線索三直接鎖定多義詞「教養」——名詞指品德禮貌修養，動詞指教育撫養，一詞兩用超精彩！',
  },
  {
    kind: 'unit4_deduction',
    id: 'l12-s5-ded-rhetoric-card',
    badgeLabel: '詩歌魔法道具推理',
    prompt: '根據三條修辭線索，排除不合的魔法卡，找出讓「珊瑚、海星和章魚感動跳舞」的核心修辭！',
    clues: [
      '線索一：它不是在句尾用「嗎？」向讀者發問的提問語氣。',
      '線索二：它也不是用「像、彷彿、是」把深海比喻成音樂廳的寫法。',
      '線索三：它把海洋生物寫成會微笑、會感動、會一起唱歌跳舞的好朋友。',
    ],
    cards: [
      {
        id: 'card-personify',
        title: '擬人修辭',
        subtitle: '賦予動植物人類的表情、心情與動作',
        wrongHint: '',
      },
      {
        id: 'card-question',
        title: '設問／疑問修辭',
        subtitle: '透過提問句引發讀者思考與餘韻',
        wrongHint: '線索一已經排除了句尾用「嗎？」提問的語氣，先把設問卡排除吧！',
      },
      {
        id: 'card-metaphor',
        title: '譬喻修辭',
        subtitle: '借用另一種熟悉事物來打比方',
        wrongHint: '線索二排除了用「像、彷彿、是」打比方的修辭，再看線索三強調把動物寫得像人一樣！',
      },
      {
        id: 'card-onomatopoeia',
        title: '摹聲修辭',
        subtitle: '用狀聲詞直接模仿大自然或物體聲音',
        wrongHint: '線索三說的是讓珊瑚與章魚「微笑、感動、跳舞」，不是模仿「嘩啦、轟隆」的聲音喔！',
      },
    ],
    correctCardId: 'card-personify',
    explanation: '賦予海洋生物微笑、感動與共舞的人類情感與動作，正是讓《寧靜的音樂會》暖意滿滿的「擬人修辭」！',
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
  {
    id: 'l12-s5-dec-snorkel',
    badgeLabel: '海洋有教養嘉賓思辨',
    scenario: '暑假跟著合格教練到離島珊瑚礁海域浮潛，近距離看見成群熱帶魚穿梭在色彩繽紛的珊瑚間。',
    prompt: '下水親近這座「深海音樂廳」時，哪一種做法才是有教養的海洋嘉賓？',
    options: [
      {
        id: 'float_no_touch',
        label: '穿長袖水母衣物理防晒、保持浮力不踩踏珊瑚，也不伸手觸摸或追逐海龜與魚群',
        detail: '避免化學防晒與肢體碰撞傷害脆弱珊瑚礁，安心共享海底美景',
        wrongHint: '',
      },
      {
        id: 'stand_on_coral',
        label: '游累了就直接站到巨大的軸孔珊瑚上休息，順手折一小枝帶回岸上留念',
        detail: '踩踏與折斷會讓生長數十年的珊瑚礁瞬間受傷死亡',
        wrongHint: '珊瑚是非常脆弱的活體生物，踩踏或折斷會毀掉魚群的家園喔！想想該怎麼浮潛才零傷害！',
      },
      {
        id: 'feed_bread',
        label: '偷偷帶一大包吐司麵包下水亂灑餵魚，讓所有魚都衝過來搶食方便拍照',
        detail: '隨意餵食人類食物會破壞海洋生態平衡與水質',
        wrongHint: '人類麵包會讓魚兒生病、汙染水質並改變自然覓食習性，靜靜欣賞不餵食才是有教養的嘉賓喔！',
      },
    ],
    correctOptionId: 'float_no_touch',
    explanation: '物理防晒、不踩不摸不餵食，你把 L10 科學規範和 L12 嘉賓教養結合得無懈可擊！',
  },
  {
    id: 'l12-s5-dec-campus-fair',
    badgeLabel: '海洋有教養嘉賓思辨',
    scenario: '班上籌辦「海洋世界主題成果展」，要向全校同學分享第肆單元三課的收穫並準備現場小點心。',
    prompt: '身為策展小隊長，哪一個規劃最能貫徹《寧靜的音樂會》的護海與教養精神？',
    options: [
      {
        id: 'zero_waste_expo',
        label: '邀請參觀同學自備水壺與環保餐盒，用再生紙做三課跨文體導覽板並設計減塑承諾卡',
        detail: '從校園日常活動源頭減塑，並把三課護海精神分享給更多人',
        wrongHint: '',
      },
      {
        id: 'plastic_cups_galore',
        label: '大量採購五百個一次性塑膠杯與吸管裝飲料，用完直接堆成一座「塑膠山」當背景',
        detail: '在環保展覽中反而製造大量一次性塑膠垃圾',
        wrongHint: '製造五百個一次性塑膠杯和 L11、L12 減塑護海的精神互相矛盾喔！換一個言行一致的策展方案！',
      },
      {
        id: 'live_fish_bowls',
        label: '買二十隻野生熱帶珊瑚礁魚裝進極小塑膠袋送給猜謎答對的人',
        detail: '把海洋生物當作活動贈品容易造成動物緊迫與死亡',
        wrongHint: '尊重生命絕不把野生珊瑚礁魚裝進小袋子當獎品送人！想想怎麼用友善又環保的方式辦展覽！',
      },
    ],
    correctOptionId: 'zero_waste_expo',
    explanation: '言行一致從校園成果展落實減塑，把海洋三課的知識與溫暖傳遞給全校，太有小隊長風範了！',
  },
  {
    id: 'l12-s5-dec-beach-cleanup',
    badgeLabel: '海洋有教養嘉賓思辨',
    scenario: '週日全家一起報名參加海灘淨灘活動，在沙灘上發現許多被浪打上岸的寶特瓶蓋、吸管與斷裂漁網。',
    prompt: '完成淨灘並做好垃圾分類後，哪一個後續想法最能展現長遠的「海洋嘉賓」素養？',
    options: [
      {
        id: 'cleanup_plus_source',
        label: '除了把撿到的海廢分類交給回收單位，更在日常生活中落實減塑、從源頭減少垃圾入海',
        detail: '行動清理與源頭減量雙管齊下，才能真正守住潔淨海洋',
        wrongHint: '',
      },
      {
        id: 'dump_back_later',
        label: '覺得反正以後還會有人來淨灘，平常買飲料還是照常多拿塑膠袋和吸管沒關係',
        detail: '只靠事後撿拾卻不減少源頭塑膠消耗',
        wrongHint: '如果源頭不斷製造一次性塑膠，再怎麼淨灘也撿不完喔！想想怎樣才能從根本守護大海！',
      },
      {
        id: 'take_hermit_shells',
        label: '順手把沙灘上所有完整漂亮的天然空貝殼全部掃光裝袋帶回家做裝飾',
        detail: '把寄居蟹需要的天然空貝殼全部帶走',
        wrongHint: '沙灘上的空貝殼正是寄居蟹長大換殼時珍貴的新家！只帶走人造垃圾、把自然物留給大海才是有教養的嘉賓喔！',
      },
    ],
    correctOptionId: 'cleanup_plus_source',
    explanation: '淨灘清除人造海廢＋日常源頭減塑＋把天然貝殼留給寄居蟹，讓深海音樂會永遠純淨動人！',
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
    const [tpl] = drawFreshItems({
      deckKey: 'mandarin-l12-s5-domino',
      pool,
      getId: (t) => t.templateId,
      count: 1,
      rng,
    });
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
    const [tpl] = drawFreshItems({
      deckKey: 'mandarin-l12-s5-court',
      pool,
      getId: (t) => t.templateId,
      count: 1,
      rng,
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
    const [raw] = drawFreshItems({
      deckKey: 'mandarin-l12-s5-myth',
      pool: STAGE5_MYTH_POOL,
      getId: (t) => t.id,
      count: 1,
      rng,
    });
    classicTask = {
      ...raw,
      reasons: shuffleWithoutOriginalOrder(raw.reasons, rng, (r) => r.id),
    };
  } else {
    const [raw] = drawFreshItems({
      deckKey: 'mandarin-l12-s5-deduction',
      pool: STAGE5_DEDUCTION_POOL,
      getId: (t) => t.id,
      count: 1,
      rng,
    });
    classicTask = {
      ...raw,
      cards: shuffleWithoutOriginalOrder(raw.cards, rng, (c) => c.id),
    };
  }

  const [rawDec] = drawFreshItems({
    deckKey: 'mandarin-l12-s5-decision',
    pool: STAGE5_DECISION_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
  });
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
