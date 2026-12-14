/**
 * 翰林四上國語第 11 課《美食島》（作者：林世仁・動物視角反諷童話）純邏輯引擎
 * - 零 React 依賴、零語音 TTS 依賴、零紅叉、零斜線分數
 * - 涵蓋全 5 關受控隨機出題、防原序洗牌（附確定性回退）與「統一答錯回饋」純函式驗證：
 *   第一次答錯絕不洩漏答案、保留作答並即時提供針對性語境或結構線索
 * - 第 5 關直接輸出共用思維元件（CausalDominoGame 因果骨牌 ＋ ContradictionCourtGame 矛盾法庭）題型資料，
 *   並嚴守雙見證世界唯一衝突對與完全中性標籤防破梗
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

export type MandarinL11RngFn = () => number;

/* ============================================================================
 * 通用工具：確定性／受控隨機抽樣與防原序洗牌
 * ========================================================================== */

export function shuffleWithoutOriginalOrder<T>(
  items: readonly T[],
  rng: MandarinL11RngFn = Math.random,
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

  // 確定性防呆回退：左旋 1 格確保永不與原序相同
  return [...items.slice(1), items[0]];
}

function pickUniqueSubset<T>(
  pool: readonly T[],
  count: number,
  rng: MandarinL11RngFn
): T[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export interface MandarinL11EvalResult {
  passed: boolean;
  feedback: string;
}

/* ============================================================================
 * 第 1 關｜「刀／刁」辨字探測站（部件 刀 vs. 刁、多音字 間／鑽、形近字）
 * ========================================================================== */

export type L11Stage1Category = 'component_knife' | 'polyphone' | 'similar_char';

export interface L11Stage1Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L11Stage1Task {
  id: string;
  category: L11Stage1Category;
  categoryBadge: string;
  pairChip: string;
  prompt: string;
  sentenceBefore: string;
  blankLabel: string;
  sentenceAfter: string;
  options: L11Stage1Option[];
  correctOptionId: string;
  explanation: string;
}

const STAGE1_COMPONENT_POOL: readonly L11Stage1Task[] = [
  {
    id: 'l11-s1-comp-diao',
    category: 'component_knife',
    categoryBadge: '部件「刀／刁」推理',
    pairChip: '叼（刁不出頭）vs. 叨（刀撇出頭）',
    prompt: '海鳥用嘴含起白色「蝦子」準備飛回巢裡，空格該填入哪一個字？',
    sentenceBefore: '不知情的海鳥俯衝下海，用嘴',
    blankLabel: '？',
    sentenceAfter: '走一支白色的「蝦子」要餵小寶寶。',
    options: [
      {
        id: 'diao',
        label: '叼',
        subLabel: '口部＋刁（第二筆「提」不出頭，用嘴銜住）',
        wrongHint: '',
      },
      {
        id: 'dao',
        label: '叨',
        subLabel: '口部＋刀（第二筆「撇」出頭，如嘮叨、叨擾）',
        wrongHint: '「叨」右邊是出頭的「刀」，用在說話囉嗦的「嘮叨」；形容海鳥用嘴含住食物，要找右邊是「刁」的字喔！',
      },
      {
        id: 'zhao',
        label: '召',
        subLabel: '刀在上方＋口（召集、號召）',
        wrongHint: '「召」是上下結構，表示呼喚聚在一起（如號召）；用嘴巴銜起東西是左右結構、口在左邊喔！',
      },
    ],
    correctOptionId: 'diao',
    explanation: '「叼」右邊是第二筆提不出頭的「刁」，意思是「用嘴銜住」，海鳥正是用嘴叼起塑膠湯匙當成蝦子！',
  },
  {
    id: 'l11-s1-comp-dao',
    category: 'component_knife',
    categoryBadge: '部件「刀／刁」推理',
    pairChip: '叨（刀撇出頭）vs. 叼（刁不出頭）',
    prompt: '形容大人反覆叮嚀關心、不是愛囉嗦，空格該選哪一個字？',
    sentenceBefore: '爸爸提醒出門記得帶環保杯袋，不是愛嘮',
    blankLabel: '？',
    sentenceAfter: '，而是希望減少海洋垃圾。',
    options: [
      {
        id: 'dao',
        label: '叨',
        subLabel: '口部＋刀（第二筆「撇」出頭：嘮叨、叨念）',
        wrongHint: '',
      },
      {
        id: 'diao',
        label: '叼',
        subLabel: '口部＋刁（第二筆「提」不出頭：叼走）',
        wrongHint: '「叼」是指用嘴咬住銜起東西（像小鳥叼蟲）；形容一直碎念叮嚀的「嘮＿＿」，右邊是撇出頭的「刀」喔！',
      },
      {
        id: 'diao_raw',
        label: '刁',
        subLabel: '刀部變化（刁難、刁鑽）',
        wrongHint: '「刁」單獨用常組成「刁難、刁鑽」；表示用嘴巴反覆念叨的「嘮＿＿」，左邊需要加上「口」部喔！',
      },
    ],
    correctOptionId: 'dao',
    explanation: '「嘮叨」的「叨」右邊是第二筆撇出頭的「刀」，用來形容反覆叮嚀說話，和「叼走」的「刁」正好一筆之差！',
  },
  {
    id: 'l11-s1-comp-zhao',
    category: 'component_knife',
    categoryBadge: '部件「刀／刁」推理',
    pairChip: '召（刀撇出頭）vs. 刁（不出頭）',
    prompt: '形容呼喚全班同學一起響應淨灘與減塑，空格該填入哪一個字？',
    sentenceBefore: '班長在朝會上號',
    blankLabel: '？',
    sentenceAfter: '全校同學自備水壺與環保餐具，守護大海。',
    options: [
      {
        id: 'zhao',
        label: '召',
        subLabel: '上方為「刀」撇出頭＋下方「口」（號召、召集）',
        wrongHint: '',
      },
      {
        id: 'diao',
        label: '叼',
        subLabel: '口部＋刁（用嘴含住物品）',
        wrongHint: '「叼」是用嘴巴咬住銜著東西；「號＿＿」是呼喚大家一起響應行動，上方要有「刀」、下方是「口」喔！',
      },
      {
        id: 'chu',
        label: '初',
        subLabel: '衤部＋刀（起初、當初，裁衣之始）',
        wrongHint: '「初」是衣字旁加刀，表示最開始（如當初）；公開呼喚大家一起參加的「號＿＿」，要找跟嘴巴呼喊有關的字！',
      },
    ],
    correctOptionId: 'zhao',
    explanation: '「召」上方是撇出頭的「刀」、下方是「口」，代表大聲呼喚眾人聚集響應，用在「號召、召集」！',
  },
  {
    id: 'l11-s1-comp-chu',
    category: 'component_knife',
    categoryBadge: '部件「刀／刁」推理',
    pairChip: '初（衤＋刀）vs. 刁／叼',
    prompt: '原本的意思是「拿剪刀裁剪布料做衣服的第一步」，引申為「起先」，空格該選哪個字？',
    sentenceBefore: '動物們當',
    blankLabel: '？',
    sentenceAfter: '以為海面出現了美味大拼盤，沒想到竟是垃圾島。',
    options: [
      {
        id: 'chu',
        label: '初',
        subLabel: '衤部＋刀（起初、當初，表示最開始）',
        wrongHint: '',
      },
      {
        id: 'diao',
        label: '叼',
        subLabel: '口部＋刁（用嘴銜住）',
        wrongHint: '「叼」是口部加刁，形容用嘴巴銜著食物；表達「起先、原本」的「當＿＿」，左邊是衣字旁「衤」喔！',
      },
      {
        id: 'dao',
        label: '叨',
        subLabel: '口部＋刀（嘮叨、叨念）',
        wrongHint: '「叨」是說話反覆不停的「嘮叨」；回想最一開始的「當＿＿」，要找用刀裁衣作開端的「衤＋刀」！',
      },
    ],
    correctOptionId: 'chu',
    explanation: '「初」由衣字旁「衤」與撇出頭的「刀」組成，原本表示拿刀裁衣的起點，因此「當初、起初」都用「初」！',
  },
];

const STAGE1_POLYPHONE_POOL: readonly L11Stage1Task[] = [
  {
    id: 'l11-s1-poly-jian-4',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '間：ㄐㄧㄢˋ vs. ㄐㄧㄢ',
    prompt: '讀一讀翻車魚看見「水母」的這句話，引號裡的「間」該怎麼唸？',
    sentenceBefore: '翻車魚看到一只紅白相「',
    blankLabel: '間',
    sentenceAfter: '」的水母，以為是難得的大餐。',
    options: [
      {
        id: 'jian4',
        label: 'ㄐㄧㄢˋ',
        subLabel: '四聲：紅白相間、間隔（紅與白交錯隔開）',
        wrongHint: '',
      },
      {
        id: 'jian1',
        label: 'ㄐㄧㄢ',
        subLabel: '一聲：房間、中間（空間或裡面）',
        wrongHint: '「紅白相間」是形容紅色與白色彼此交錯隔開，不是指一個「房間」裡，這裡要唸四聲喔！',
      },
      {
        id: 'jian3',
        label: 'ㄐㄧㄢˇ',
        subLabel: '三聲（國語中「間」沒有三聲讀音）',
        wrongHint: '多音字「間」只有一聲「房間」與四聲「間隔」兩種常見讀音，形容紅白交錯隔開要選四聲！',
      },
    ],
    correctOptionId: 'jian4',
    explanation: '「紅白相間」表示紅色和白色交錯隔開，凡是表示「隔開、空隙」（間隔、間斷）都唸四聲 ㄐㄧㄢˋ！',
  },
  {
    id: 'l11-s1-poly-jian-1',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '間：ㄐㄧㄢ vs. ㄐㄧㄢˋ',
    prompt: '讀一讀這句關於海洋位置的話，引號裡的「間」該怎麼唸？',
    sentenceBefore: '海鳥從天空望見大海中「',
    blankLabel: '間',
    sentenceAfter: '」竟然突然多出一座五顏六色的島嶼。',
    options: [
      {
        id: 'jian1',
        label: 'ㄐㄧㄢ',
        subLabel: '一聲：中間、房間、時間（位置或空間）',
        wrongHint: '',
      },
      {
        id: 'jian4',
        label: 'ㄐㄧㄢˋ',
        subLabel: '四聲：紅白相間、間隔（交錯隔開）',
        wrongHint: '四聲 ㄐㄧㄢˋ 用在「交錯隔開」（像紅白相間）；這裡是指大海的中央位置「中＿＿」，要唸一聲喔！',
      },
      {
        id: 'jian3',
        label: 'ㄐㄧㄢˇ',
        subLabel: '三聲（非「間」的標準讀音）',
        wrongHint: '「間」沒有三聲讀音！形容空間位置的「中間、房間」要唸平穩的一聲！',
      },
    ],
    correctOptionId: 'jian1',
    explanation: '表示位置、空間或一段時期（中間、房間、時間）的「間」，一律唸一聲 ㄐㄧㄢ！',
  },
  {
    id: 'l11-s1-poly-zuan-1',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '鑽：ㄗㄨㄢ vs. ㄗㄨㄢˋ',
    prompt: '讀一讀海龜游進海藻裡的動作，引號裡的「鑽」該怎麼唸？',
    sentenceBefore: '貪玩的海龜往這團特別的海藻裡「',
    blankLabel: '鑽',
    sentenceAfter: '」，沒想到卻被廢棄漁網緊緊纏住。',
    options: [
      {
        id: 'zuan1',
        label: 'ㄗㄨㄢ',
        subLabel: '一聲：鑽進去、鑽研（穿入裡面的動作）',
        wrongHint: '',
      },
      {
        id: 'zuan4',
        label: 'ㄗㄨㄢˋ',
        subLabel: '四聲：鑽石、電鑽（寶石或打洞工具，名詞）',
        wrongHint: '四聲 ㄗㄨㄢˋ 是名詞「鑽石、電鑽」；這裡是海龜把身體「穿進去」的動作，要唸一聲喔！',
      },
      {
        id: 'zuan3',
        label: 'ㄗㄨㄢˇ',
        subLabel: '三聲（非「鑽」的標準讀音）',
        wrongHint: '多音字「鑽」只有一聲（動詞穿入）和四聲（名詞鑽石），這句描述海龜穿進去的動作喔！',
      },
    ],
    correctOptionId: 'zuan1',
    explanation: '當「鑽」表示穿進去、深入研究等動作（鑽進去、鑽洞、鑽研）時唸一聲 ㄗㄨㄢ！',
  },
  {
    id: 'l11-s1-poly-zuan-4',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '鑽：ㄗㄨㄢˋ vs. ㄗㄨㄢ',
    prompt: '讀一讀描寫星空閃耀的這句話，引號裡的「鑽」該怎麼唸？',
    sentenceBefore: '夜晚天上的星星像閃亮的小「',
    blankLabel: '鑽',
    sentenceAfter: '」石，彷彿輕輕問著美食島何時才會消失。',
    options: [
      {
        id: 'zuan4',
        label: 'ㄗㄨㄢˋ',
        subLabel: '四聲：鑽石、電鑽（珍貴寶石或工具）',
        wrongHint: '',
      },
      {
        id: 'zuan1',
        label: 'ㄗㄨㄢ',
        subLabel: '一聲：鑽進去、鑽研（穿進裡面的動作）',
        wrongHint: '一聲 ㄗㄨㄢ 是「往洞裡鑽」的動作；這裡是指閃閃發光的寶石「＿＿石」，要唸四聲喔！',
      },
      {
        id: 'zuan3',
        label: 'ㄗㄨㄢˇ',
        subLabel: '三聲（非「鑽」的標準讀音）',
        wrongHint: '「鑽」沒有三聲讀音！表示堅硬寶石或鑽孔工具的名詞（鑽石、電鑽）要唸四聲！',
      },
    ],
    correctOptionId: 'zuan4',
    explanation: '當「鑽」指堅硬寶石（鑽石）或打洞器物（電鑽、金剛鑽）等名詞時，要唸四聲 ㄗㄨㄢˋ！',
  },
];

const STAGE1_SIMILAR_POOL: readonly L11Stage1Task[] = [
  {
    id: 'l11-s1-sim-chen',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '沉 vs. 沈',
    prompt: '形容小燈籠魚吃進塑膠微粒後「無法往下墜落海底」，空格該選哪一個字？',
    sentenceBefore: '小燈籠魚的身體變得輕飄飄，怎麼用力也',
    blankLabel: '？',
    sentenceAfter: '不回原本棲息的海底家園。',
    options: [
      {
        id: 'chen',
        label: '沉',
        subLabel: '下沉、沉沒（物體往水底落下）',
        wrongHint: '',
      },
      {
        id: 'shen',
        label: '沈',
        subLabel: '姓氏專用（沈老師、沈同學）',
        wrongHint: '現代臺灣國語中，「沈」主要當作姓氏使用（例如沈老師）；表示物體往水底下去，要選右邊是「冗」的字喔！',
      },
      {
        id: 'rong',
        label: '冗',
        subLabel: '冗長、繁冗（多餘累贅，缺水部）',
        wrongHint: '「冗」少掉左邊的三點水「氵」，意思是多餘累贅；往水底下去一定要加上跟水有關的「氵」部！',
      },
    ],
    correctOptionId: 'chen',
    explanation: '「沉」用來表示往水底落下或程度深（下沉、沉重）；「沈」則主要作姓氏用（唸 ㄕㄣˇ）！',
  },
  {
    id: 'l11-s1-sim-chao',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '潮 vs. 朝',
    prompt: '形容海水定時漲落拍打岸邊的「浪＿＿」，空格該選哪一個字？',
    sentenceBefore: '故事結尾，浪',
    blankLabel: '？',
    sentenceAfter: '輕輕拍打著海岸，彷彿正靜靜等待人類的答案。',
    options: [
      {
        id: 'chao_water',
        label: '潮',
        subLabel: '水部：浪潮、潮汐、漲潮（與海水有關）',
        wrongHint: '',
      },
      {
        id: 'chao_morning',
        label: '朝',
        subLabel: '月部：朝陽、朝向（早晨或面向）',
        wrongHint: '「朝」沒有水部，用來表示早晨（朝陽）或方向（朝向）；拍打海岸的「浪＿＿」是海水，要找三點水「氵」喔！',
      },
      {
        id: 'chao_mock',
        label: '嘲',
        subLabel: '口部：嘲笑（用嘴巴取笑別人）',
        wrongHint: '「嘲」是口部，意思是「嘲笑」；形容海浪起伏的「浪＿＿」，部首一定是跟海水有關的三點水！',
      },
    ],
    correctOptionId: 'chao_water',
    explanation: '「潮」左邊有三點水「氵」，代表海水漲落（浪潮、漲潮、潮間帶）；「朝」沒有水部，代表早晨或朝向！',
  },
  {
    id: 'l11-s1-sim-chan',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '纏 vs. 蟬',
    prompt: '形容海豚和海龜被廢棄漁網一圈圈「繞緊困住」，空格該選哪一個字？',
    sentenceBefore: '海豚、海龜游進「特別的海藻」，結果被廢棄漁網緊緊',
    blankLabel: '？',
    sentenceAfter: '住動彈不得。',
    options: [
      {
        id: 'chan_silk',
        label: '纏',
        subLabel: '糸部：纏住、糾纏（像繩線般繞緊）',
        wrongHint: '',
      },
      {
        id: 'chan_insect',
        label: '蟬',
        subLabel: '虫部：鳴蟬、知了（夏天樹上鳴叫的昆蟲）',
        wrongHint: '「蟬」左邊是虫部，是指夏天在樹上叫的昆蟲；漁網和塑膠繩像絲線一樣把動物繞住，要找「糸」部喔！',
      },
      {
        id: 'tan',
        label: '彈',
        subLabel: '弓部：彈跳、動彈（彈力或發射）',
        wrongHint: '「彈」是弓部，用在「動彈不得、彈跳」；被繩網一圈圈捆綁住，要找跟絲線有關的「糸」部！',
      },
    ],
    correctOptionId: 'chan_silk',
    explanation: '「纏」是絲字旁「糸」，表示像繩線一樣繞住綁緊（纏住、纏繞）；「蟬」是虫部，代表昆蟲鳴蟬！',
  },
  {
    id: 'l11-s1-sim-chang',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '嘗 vs. 常',
    prompt: '形容海洋動物好奇游來「品嚐新鮮滋味」，空格該選哪一個字？',
    sentenceBefore: '看見滿海繽紛的漂浮物，不知情的動物們都興奮地游過來',
    blankLabel: '？',
    sentenceAfter: '鮮。',
    options: [
      {
        id: 'chang_taste',
        label: '嘗',
        subLabel: '嘗鮮、品嘗（辨別味道、試試看）',
        wrongHint: '',
      },
      {
        id: 'chang_often',
        label: '常',
        subLabel: '巾部：平常、常常（經常、普通）',
        wrongHint: '「常」下面是一塊布巾的「巾」，用在「平常、經常」；要品試新鮮味道的「＿＿鮮」，下面要找「旨」（美味）喔！',
      },
      {
        id: 'shang',
        label: '賞',
        subLabel: '貝部：欣賞、觀賞（用眼睛看或獎勵）',
        wrongHint: '「賞」下面是貝部，代表觀賞或獎賞；動物以為這是大餐想吃吃看「＿＿鮮」，要找跟美味「旨」有關的字！',
      },
    ],
    correctOptionId: 'chang_taste',
    explanation: '「嘗」下方是「旨」（美味），所以「嘗鮮、品嘗」都用「嘗」；「常」下方是「巾」，用在「平常、常常」！',
  },
  {
    id: 'l11-s1-sim-piao',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '飄 vs. 漂',
    prompt: '形容小燈籠魚吃進塑膠微粒後，身體像氣球一樣「輕＿＿＿的」浮著，空格該選哪個字？',
    sentenceBefore: '小燈籠魚的肚子裡全是塑膠微粒，整條魚輕',
    blankLabel: '？',
    sentenceAfter: '飄的，怎麼游也下不去。',
    options: [
      {
        id: 'piao_wind',
        label: '飄',
        subLabel: '風部：輕飄飄、飄揚（輕盈隨風或懸浮不沉）',
        wrongHint: '',
      },
      {
        id: 'piao_water',
        label: '漂',
        subLabel: '水部：漂流、漂浮（隨水流移動或漂亮）',
        wrongHint: '「漂」是水部，用在「漂流、漂浮」；疊字詞「輕＿＿飄」是形容像羽毛隨風輕盈懸浮的感覺，要找「風」部喔！',
      },
      {
        id: 'piao_ticket',
        label: '票',
        subLabel: '示部：車票、投票（憑證紙張）',
        wrongHint: '「票」是門票、船票的票；形容身體輕得像被風吹起、沉不下去的「輕＿＿飄」，右邊要有「風」部！',
      },
    ],
    correctOptionId: 'piao_wind',
    explanation: '「輕飄飄」用風部的「飄」，生動描繪小燈籠魚誤食塑膠微粒後輕盈懸浮、再也沉不回深海的無助感！',
  },
  {
    id: 'l11-s1-sim-shen',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '沈（姓氏）vs. 沉（下沉）',
    prompt: '寫到帶隊去淨灘的自然科老師姓氏時，空格該選哪一個字？',
    sentenceBefore: '週末的海岸淨灘活動，由熱愛海洋的自然科',
    blankLabel: '？',
    sentenceAfter: '老師帶領全班認識海洋廢棄物。',
    options: [
      {
        id: 'shen',
        label: '沈',
        subLabel: '姓氏專用（唸 ㄕㄣˇ：沈老師、沈同學）',
        wrongHint: '',
      },
      {
        id: 'chen',
        label: '沉',
        subLabel: '下沉、沉沒（唸 ㄔㄣˊ：往水底落下去）',
        wrongHint: '「沉」唸 ㄔㄣˊ，用來表示往水底落下（如沉不下去）；人名姓氏的「＿＿老師（ㄕㄣˇ）」要選右邊是「冘」的字喔！',
      },
      {
        id: 'xi',
        label: '洗',
        subLabel: '水部：清洗、洗手（用水弄乾淨）',
        wrongHint: '「洗」是用清水洗淨物品；這裡要填的是老師的常見姓氏「ㄕㄣˇ」喔！',
      },
    ],
    correctOptionId: 'shen',
    explanation: '人名姓氏專用「沈（ㄕㄣˇ）」，而「下沉、沉重」則用「沉（ㄔㄣˊ）」，兩字字形極近但讀音與用法不同！',
  },
];

export function generateMandarinL11Stage1Round(
  rng: MandarinL11RngFn = Math.random
): L11Stage1Task[] {
  const comp = pickUniqueSubset(STAGE1_COMPONENT_POOL, 1, rng);
  const poly = pickUniqueSubset(STAGE1_POLYPHONE_POOL, 1, rng);
  const sim = pickUniqueSubset(STAGE1_SIMILAR_POOL, 2, rng);

  const combined = [...comp, ...poly, ...sim].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));

  return shuffleWithoutOriginalOrder(combined, rng, (t) => t.id);
}

export function evaluateL11Stage1Answer(
  task: L11Stage1Task,
  selectedOptionId: string | null
): MandarinL11EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張辨識卡片，再按下「送出辨識」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `探測成功！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint ||
      '再仔細讀一讀前後語境與部件意思，換一張最契合的卡片試試看！',
  };
}

/* ============================================================================
 * 第 2 關｜破折號＆短語拼裝台（破折號三大用法 vs. 刪節號、短語結構與詞彙）
 * ========================================================================== */

export type L11Stage2Category = 'dash_function' | 'phrase_pattern' | 'vocab_context';

export interface L11Stage2Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L11Stage2Task {
  id: string;
  category: L11Stage2Category;
  categoryBadge: string;
  focusChip: string;
  prompt: string;
  /** 呈現於黑板卡片的課文例句（可含標點或空格） */
  sampleSentence: string;
  options: L11Stage2Option[];
  correctOptionId: string;
  explanation: string;
}

const STAGE2_DASH_POOL: readonly L11Stage2Task[] = [
  {
    id: 'l11-s2-dash-sound',
    category: 'dash_function',
    categoryBadge: '破折號（——）功能診斷',
    focusChip: '三大用法：聲音延長／補充說明／語意轉折',
    prompt: '讀一讀小燈籠魚哭喊的這句話，這裡的破折號「——」主要表達什麼作用？',
    sampleSentence: '小燈籠魚輕飄飄沉不下去，急得大喊：「嗚——我想回家，回海底的家！」',
    options: [
      {
        id: 'sound_extend',
        label: '聲音延長',
        subLabel: '把哭喊聲「嗚」拖長，表現焦急與無助',
        wrongHint: '',
      },
      {
        id: 'supplement',
        label: '補充說明',
        subLabel: '解釋前面某個詞語的真正意思',
        wrongHint: '破折號前面是哭喊的狀聲詞「嗚」，後面直接接「我想回家」，不是在解釋名詞意思，想想唸出來時聲音怎麼變化！',
      },
      {
        id: 'list_omit',
        label: '列舉省略',
        subLabel: '還有很多項目沒有全部列出來',
        wrongHint: '表示列舉未完、還有好多項目的是刪節號「……」，不是破折號「——」喔！再唸一次「嗚——」聽聽聲音！',
      },
    ],
    correctOptionId: 'sound_extend',
    explanation: '在狀聲詞「嗚」後面加上破折號「——」，能把哭喊的聲音自然拉長，讓讀者立刻感受到小燈籠魚回不了家的焦急！',
  },
  {
    id: 'l11-s2-dash-explain',
    category: 'dash_function',
    categoryBadge: '破折號（——）功能診斷',
    focusChip: '三大用法：聲音延長／補充說明／語意轉折',
    prompt: '讀一讀這句揭曉真相的句子，句中的破折號「——」主要發揮什麼作用？',
    sampleSentence: '動物們口中的「美食島」——其實是一座由人類垃圾聚集而成的塑膠島。',
    options: [
      {
        id: 'supplement',
        label: '補充說明',
        subLabel: '緊接在「美食島」後方，補充點破它的真實身分',
        wrongHint: '',
      },
      {
        id: 'sound_extend',
        label: '聲音延長',
        subLabel: '把說話或哭喊的尾音拉長',
        wrongHint: '「美食島」是一個名稱而不是喊叫聲；看看破折號後面寫了「其實是一座…塑膠島」，這是在做什麼呢？',
      },
      {
        id: 'question_pause',
        label: '語氣斷續結巴',
        subLabel: '說話緊張到講不下去、斷斷續續',
        wrongHint: '說話斷斷續續通常用刪節號「……」；這裡是把「美食島」的真實身分一口氣解釋清楚喔！',
      },
    ],
    correctOptionId: 'supplement',
    explanation: '破折號後面直接說出「其實是一座塑膠島」，清楚補充說明前面「美食島」的真面目，這是破折號最常見的「補充說明」用法！',
  },
  {
    id: 'l11-s2-dash-turn',
    category: 'dash_function',
    categoryBadge: '破折號（——）功能診斷',
    focusChip: '三大用法：聲音延長／補充說明／語意轉折',
    prompt: '讀一讀翻車魚遇險的這句話，句中的破折號「——」主要呈現什麼效果？',
    sampleSentence: '翻車魚滿心歡喜張口吞下紅白水母——沒想到竟是嚼不爛的塑膠袋！',
    options: [
      {
        id: 'turn',
        label: '語意轉折與停頓',
        subLabel: '從前面滿心歡喜，突然急轉直下變成驚訝真相',
        wrongHint: '',
      },
      {
        id: 'sound_extend',
        label: '聲音延長',
        subLabel: '拉長某個狀聲詞或呼喊聲',
        wrongHint: '前面「紅白水母」不是聲音喔！看看前半句「滿心歡喜」和後半句「沒想到竟是塑膠袋」的氣氛變化！',
      },
      {
        id: 'list_omit',
        label: '省略重複舉例',
        subLabel: '省去後面沒列完的同類物品',
        wrongHint: '省略沒列完的例子用的是刪節號「……」，不是破折號！觀察前後兩半句的情緒是不是突然反轉了？',
      },
    ],
    correctOptionId: 'turn',
    explanation: '前半句充滿期待、後半句用「沒想到竟是…」反轉氣氛，破折號在這裡製造戲劇性的「語意轉折與停頓」！',
  },
  {
    id: 'l11-s2-dash-vs-ellipsis-dash',
    category: 'dash_function',
    categoryBadge: '破折號 vs. 刪節號辨析',
    focusChip: '破折號（——）vs. 刪節號（……）',
    prompt: '要把小燈籠魚拉長的哭喊聲「嗚」寫進文章裡，【？】處應該放入哪一個標點符號？',
    sampleSentence: '小燈籠魚浮在水面下不去，傷心地喊：「嗚【？】誰能幫我回到深海的家？」',
    options: [
      {
        id: 'dash',
        label: '破折號（——）',
        subLabel: '占兩格橫線，用來表現聲音延長、補充說明或語意轉折',
        wrongHint: '',
      },
      {
        id: 'ellipsis',
        label: '刪節號（……）',
        subLabel: '六個點，用來表現語氣斷續、猶豫或列舉未完',
        wrongHint: '刪節號「……」適合用在語氣斷斷續續或列舉沒寫完；這裡要把「嗚」的聲音一路拖長，要用一條長長的線喔！',
      },
      {
        id: 'pause_comma',
        label: '頓號（、）',
        subLabel: '用來隔開並列的人事物（如：海鳥、海龜）',
        wrongHint: '頓號只用來分開並列的詞語，無法把哭喊的聲音拉長！想想哪個標點像拉長音的橫線？',
      },
    ],
    correctOptionId: 'dash',
    explanation: '想把聲音拉長（嗚——、轟——）或緊接補充說明，就要請出占兩格的「破折號（——）」！',
  },
  {
    id: 'l11-s2-dash-vs-ellipsis-dots',
    category: 'dash_function',
    categoryBadge: '破折號 vs. 刪節號辨析',
    focusChip: '破折號（——）vs. 刪節號（……）',
    prompt: '想表達海上漂浮著「舉也舉不完的各種垃圾」，【？】處應該選哪一個標點符號？',
    sampleSentence: '淨灘時我們撿起紅白塑膠袋、白色湯匙、寶特瓶、破漁網【？】真是數也數不清！',
    options: [
      {
        id: 'ellipsis',
        label: '刪節號（……）',
        subLabel: '六個點，表示列舉未完、還有許多同類物品',
        wrongHint: '',
      },
      {
        id: 'dash',
        label: '破折號（——）',
        subLabel: '占兩格橫線，表示聲音延長、補充說明或語意轉折',
        wrongHint: '前面一口氣列了塑膠袋、湯匙、寶特瓶、破漁網，接著寫「數也數不清」，這代表還有很多沒列完的垃圾，要用表示省略的符號喔！',
      },
      {
        id: 'exclamation',
        label: '驚嘆號（！）',
        subLabel: '放在感嘆句尾表示強烈情緒',
        wrongHint: '句子還沒結束，後面還接著「真是數也數不清！」；這裡需要表示「列舉省略」的標點符號喔！',
      },
    ],
    correctOptionId: 'ellipsis',
    explanation: '前面列舉多種垃圾、後面說數也數不清，用「刪節號（……）」才能準確呈現「還有很多未列出」的省略感！',
  },
];

const STAGE2_PHRASE_POOL: readonly L11Stage2Task[] = [
  {
    id: 'l11-s2-phrase-match',
    category: 'phrase_pattern',
    categoryBadge: '課文短語結構拼裝',
    focusChip: '（疊字副詞）的＋（動詞）＋好多＋（名詞）',
    prompt: '照著課文短語「痛痛快快的吃下好多浮游生物」的結構，哪一組完全符合規律？',
    sampleSentence: '範例結構：【痛痛快快的】（疊字副詞）＋【吃下】（動詞）＋好多＋【浮游生物】（名詞）',
    options: [
      {
        id: 'clean_beach',
        label: '開開心心的撿起好多海灘垃圾',
        subLabel: '描寫同學參與淨灘、清理岸邊廢棄物的行動短語',
        wrongHint: '',
      },
      {
        id: 'no_redup',
        label: '痛快吃下非常多美味食物',
        subLabel: '描寫大口享受美食的動作短語',
        wrongHint: '仔細對照範例：「痛痛快快的」是 AABB 疊字副詞，後面還要有「好多＋名詞」喔！再比一比三張卡的結構！',
      },
      {
        id: 'wrong_order',
        label: '好多魚兒輕輕的游來游去',
        subLabel: '描寫魚群在清澈海水中悠游的短語',
        wrongHint: '這張卡把「好多魚兒」放到最前面了！範例是先放「AABB 疊字副詞＋的」，再接「動詞＋好多＋名詞」喔！',
      },
    ],
    correctOptionId: 'clean_beach',
    explanation: '「開開心心的（疊字副詞）＋撿起（動詞）＋好多＋海灘垃圾（名詞）」跟課文範例結構一一對應、節奏生動！',
  },
  {
    id: 'l11-s2-phrase-fill',
    category: 'phrase_pattern',
    categoryBadge: '課文短語結構拼裝',
    focusChip: '（疊字副詞）的＋（動詞）＋好多＋（名詞）',
    prompt: '要完成符合課文短語節奏的句子，【？】處填入哪一段最生動又合結構？',
    sampleSentence: '回到潔淨海域後，小海龜【？】好多翠綠海草，開心地擺動鰭腳。',
    options: [
      {
        id: 'happy_eat',
        label: '痛痛快快的吃下',
        subLabel: '形容盡情大口享用食物的動作',
        wrongHint: '',
      },
      {
        id: 'red_white',
        label: '紅白相間的飄浮',
        subLabel: '形容紅白條紋隨海面漂移的樣子',
        wrongHint: '「紅白相間」是四字成語、不是 AABB 疊字副詞，而且海龜不能「飄浮好多海草」喔！找「疊字副詞＋吃的動作」！',
      },
      {
        id: 'many_fast',
        label: '很快去吃',
        subLabel: '形容動作迅速地吃東西',
        wrongHint: '雖然意思通順，但缺少「（AABB 疊字副詞）的」結構喔！再找找哪張卡有生動的疊字副詞！',
      },
    ],
    correctOptionId: 'happy_eat',
    explanation: '「痛痛快快的吃下好多翠綠海草」完整套用課文「（疊字副詞）的＋（動詞）＋好多＋（名詞）」結構，畫面感十足！',
  },
  {
    id: 'l11-s2-phrase-write',
    category: 'phrase_pattern',
    categoryBadge: '課文短語結構拼裝',
    focusChip: '（疊字副詞）的＋（動詞）＋好多＋（名詞）',
    prompt: '班上討論完《美食島》後大家動筆發想護海行動，哪一句最符合本課短語結構？',
    sampleSentence: '結構提示：（AABB 疊字副詞）的 ＋ （動詞） ＋ 好多 ＋ （名詞）',
    options: [
      {
        id: 'write_ideas',
        label: '認認真真的寫下好多減塑點子',
        subLabel: '描寫同學專注記錄各種減塑方法的短語',
        wrongHint: '',
      },
      {
        id: 'blue_sea',
        label: '輕飄飄的藍色大海波浪',
        subLabel: '描寫海面輕盈浪花與景色的短語',
        wrongHint: '這張卡少了關鍵的「動詞」和「好多＋名詞」喔！再檢查哪一張四個積木通通齊全！',
      },
      {
        id: 'unanimous',
        label: '異口同聲的喊出美食島',
        subLabel: '描寫大家齊聲說出島嶼名字的短語',
        wrongHint: '「異口同聲」是四字成語，這裡需要像「痛痛快快的」那樣的疊字副詞，而且後面要有「好多＋名詞」喔！',
      },
    ],
    correctOptionId: 'write_ideas',
    explanation: '「認認真真的（疊字副詞）＋寫下（動詞）＋好多＋減塑點子（名詞）」四個結構積木全都精準到位！',
  },
  {
    id: 'l11-s2-phrase-bird',
    category: 'phrase_pattern',
    categoryBadge: '課文短語結構拼裝',
    focusChip: '（疊字副詞）的＋（動詞）＋好多＋（名詞）',
    prompt: '想用課文短語結構描寫「乾淨大海裡，海鳥忙著帶真正的小魚回巢」，哪一句最合適？',
    sampleSentence: '結構提示：（AABB 疊字副詞）的 ＋ （動詞） ＋ 好多 ＋ （名詞）',
    options: [
      {
        id: 'busy_bring',
        label: '急急忙忙的帶回好多小銀魚',
        subLabel: '描寫海鳥匆忙叼回小魚餵雛鳥的短語',
        wrongHint: '',
      },
      {
        id: 'pretty_color',
        label: '漂漂亮亮的浮著好多顏色',
        subLabel: '描寫海面呈現多樣色彩的短語',
        wrongHint: '「浮著好多顏色」唸起來怪怪的，也跟海鳥忙著帶魚回巢的意思對不上喔！找找描寫海鳥動作的句子！',
      },
      {
        id: 'fly_cloud',
        label: '輕輕的飛過好多白雲上面',
        subLabel: '描寫海鳥在天空雲朵間盤旋的短語',
        wrongHint: '這張卡寫的是飛過白雲，而且結尾多了「上面」；找找用 AABB 疊字副詞、精準接上「動詞＋好多＋小銀魚」的句子！',
      },
    ],
    correctOptionId: 'busy_bring',
    explanation: '「急急忙忙的（疊字副詞）＋帶回（動詞）＋好多＋小銀魚（名詞）」既自然又完全符合課文短語結構！',
  },
];

const STAGE2_VOCAB_POOL: readonly L11Stage2Task[] = [
  {
    id: 'l11-s2-voc-unanimous',
    category: 'vocab_context',
    categoryBadge: '課文語詞情境活用',
    focusChip: '紅白相間・異口同聲・輕飄飄・不知情・嘗鮮',
    prompt: '形容好多動物「大家的說法完全一致，同時說出同一個名字」，空格該填哪個詞？',
    sampleSentence: '看到海面漂著五顏六色的「大拼盤」，海鳥、小鯊魚和海龜【？】地稱它為「美食島」。',
    options: [
      {
        id: 'unanimous',
        label: '異口同聲',
        subLabel: '不同人的嘴說出同樣的話，形容意見完全一致',
        wrongHint: '',
      },
      {
        id: 'red_white',
        label: '紅白相間',
        subLabel: '紅色與白色交錯排列的樣子',
        wrongHint: '「紅白相間」是用來形容顏色條紋（像塑膠袋），不能形容大家說出同樣的話喔！',
      },
      {
        id: 'floaty',
        label: '輕飄飄',
        subLabel: '輕盈漂浮、沉不下去的樣子',
        wrongHint: '「輕飄飄」形容重量很輕、浮在半空或水面；這裡描述大家「說出同樣的名字」，要找跟「口、聲」有關的成語！',
      },
    ],
    correctOptionId: 'unanimous',
    explanation: '「異口同聲」指不同張嘴說出同樣的話，生動表現出海洋動物一開始全都誤以為這座島是美味天堂！',
  },
  {
    id: 'l11-s2-voc-redwhite',
    category: 'vocab_context',
    categoryBadge: '課文語詞情境活用',
    focusChip: '紅白相間・異口同聲・輕飄飄・不知情・嘗鮮',
    prompt: '形容市場塑膠袋一條紅、一條白交錯排列的外觀，空格該選哪一個詞？',
    sampleSentence: '翻車魚遠遠望見一只【？】的「大水母」，吞下才驚覺竟是人類的塑膠袋！',
    options: [
      {
        id: 'red_white',
        label: '紅白相間',
        subLabel: '紅色和白色互相交錯隔開的條紋外觀',
        wrongHint: '',
      },
      {
        id: 'unaware',
        label: '不知情',
        subLabel: '不知道事情真正的內幕與真相',
        wrongHint: '「不知情」是用來形容動物「不知道真相」，不能用來形容水母身上的顏色花紋喔！',
      },
      {
        id: 'try_fresh',
        label: '嘗鮮',
        subLabel: '品嚐以前沒吃過的新奇食物',
        wrongHint: '「嘗鮮」是動詞「吃吃看新東西」，這裡要填形容「大水母」顏色條紋的詞語喔！',
      },
    ],
    correctOptionId: 'red_white',
    explanation: '「紅白相間」精準描寫出臺灣常見紅白條紋塑膠袋的外型，難怪翻車魚會誤認成美麗水母！',
  },
  {
    id: 'l11-s2-voc-floaty',
    category: 'vocab_context',
    categoryBadge: '課文語詞情境活用',
    focusChip: '紅白相間・異口同聲・輕飄飄・不知情・嘗鮮',
    prompt: '形容小燈籠魚吃進塑膠微粒後「身體變輕浮著、怎麼游都沉不下去」，空格該填哪個詞？',
    sampleSentence: '小燈籠魚的肚子塞滿塑膠微粒，整條魚變得【？】的，再也回不去深海的家。',
    options: [
      {
        id: 'floaty',
        label: '輕飄飄',
        subLabel: '輕盈懸浮、沉不下去的狀態',
        wrongHint: '',
      },
      {
        id: 'unanimous',
        label: '異口同聲',
        subLabel: '大家一致說出同樣的話',
        wrongHint: '「異口同聲」是用在好幾個角色說出一樣的話，這裡只有小燈籠魚一條魚浮在水面喔！',
      },
      {
        id: 'try_fresh',
        label: '嘗鮮',
        subLabel: '試吃新鮮或沒吃過的食物',
        wrongHint: '「嘗鮮」是吃東西的動作，不能接在「變得＿＿的」後面形容浮在水面上的感覺喔！',
      },
    ],
    correctOptionId: 'floaty',
    explanation: '「輕飄飄」三個字把小燈籠魚誤食塑膠微粒後浮在水面、沉不回深海家園的焦急處境刻畫得超立體！',
  },
  {
    id: 'l11-s2-voc-unaware',
    category: 'vocab_context',
    categoryBadge: '課文語詞情境活用',
    focusChip: '紅白相間・異口同聲・輕飄飄・不知情・嘗鮮',
    prompt: '形容海洋動物「完全不知道這座島其實是人類垃圾」，空格該填入哪個語詞？',
    sampleSentence: '許多【？】的海洋生物把垃圾當成免費大餐，開心地游進這場危險陷阱。',
    options: [
      {
        id: 'unaware',
        label: '不知情',
        subLabel: '不知道背後的真實情況',
        wrongHint: '',
      },
      {
        id: 'red_white',
        label: '紅白相間',
        subLabel: '紅與白交錯的色彩花紋',
        wrongHint: '海龜、海鳥、小燈籠魚各有不同顏色，不是全部都「紅白相間」喔！想想形容「不知道真相」的語詞！',
      },
      {
        id: 'floaty',
        label: '輕飄飄',
        subLabel: '輕盈浮著不沉的樣子',
        wrongHint: '這裡是在說動物「還沒發現是垃圾就游進陷阱」，不是在形容身體輕浮喔！',
      },
    ],
    correctOptionId: 'unaware',
    explanation: '「不知情」點出海洋動物的天真與無辜——牠們根本無法分辨人類塑膠與天然食物的差別！',
  },
  {
    id: 'l11-s2-voc-tryfresh',
    category: 'vocab_context',
    categoryBadge: '課文語詞情境活用',
    focusChip: '紅白相間・異口同聲・輕飄飄・不知情・嘗鮮',
    prompt: '形容魚群與海鳥好奇地想「品嚐看看新奇大餐」，空格該選哪個詞？',
    sampleSentence: '大海裡突然出現五彩繽紛的美食島，吸引眾多海洋動物爭先恐後來【？】。',
    options: [
      {
        id: 'try_fresh',
        label: '嘗鮮',
        subLabel: '品嚐新奇、沒吃過的美食',
        wrongHint: '',
      },
      {
        id: 'unaware',
        label: '不知情',
        subLabel: '不了解事情的真相',
        wrongHint: '「爭先恐後來不知情」語句不通喔！這裡要填一個「來做什麼」的動詞——動物們跑來吃新奇大餐！',
      },
      {
        id: 'unanimous',
        label: '異口同聲',
        subLabel: '大家一致說出同樣的話',
        wrongHint: '「來異口同聲」唸起來怪怪的！動物們看到以為是美食拼盤的島，趕快跑來做什麼呢？',
      },
    ],
    correctOptionId: 'try_fresh',
    explanation: '「嘗鮮」就是試吃新奇的美味，正好襯托出前半段動物滿懷期待、後半段發現是垃圾的強烈反諷！',
  },
];

export function generateMandarinL11Stage2Round(
  rng: MandarinL11RngFn = Math.random
): L11Stage2Task[] {
  const dashes = pickUniqueSubset(STAGE2_DASH_POOL, 2, rng);
  const phrase = pickUniqueSubset(STAGE2_PHRASE_POOL, 1, rng);
  const vocab = pickUniqueSubset(STAGE2_VOCAB_POOL, 1, rng);

  const combined = [...dashes, ...phrase, ...vocab].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));

  return shuffleWithoutOriginalOrder(combined, rng, (t) => t.id);
}

export function evaluateL11Stage2Answer(
  task: L11Stage2Task,
  selectedOptionId: string | null
): MandarinL11EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一個答案卡片，再按下「送出驗證」喔！',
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
    feedback:
      picked?.wrongHint ||
      '再比對一次破折號功能或短語結構提示，換一張卡片試試看！',
  };
}

/* ============================================================================
 * 第 3 關｜美食島真相透視鏡（動物眼中的「美食」vs. 人類垃圾真相 ＋ 反諷與留白）
 * ========================================================================== */

export type L11AnimalSceneId = 'sunfish' | 'seabird' | 'lanternfish' | 'dolphin_turtle';

export interface L11Stage3Option {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L11Stage3XrayTask {
  kind: 'xray_scan';
  id: string;
  animalId: L11AnimalSceneId;
  animalName: string;
  perceivedFood: string;
  actualTrash: string;
  harmSummary: string;
  prompt: string;
  options: L11Stage3Option[];
  correctOptionId: string;
  explanation: string;
}

export interface L11Stage3IronyTask {
  kind: 'irony_ending';
  id: string;
  badgeLabel: string;
  quoteText: string;
  prompt: string;
  options: L11Stage3Option[];
  correctOptionId: string;
  explanation: string;
}

export type L11Stage3Task = L11Stage3XrayTask | L11Stage3IronyTask;

const STAGE3_XRAY_POOL: readonly L11Stage3XrayTask[] = [
  {
    kind: 'xray_scan',
    id: 'l11-s3-xray-sunfish',
    animalId: 'sunfish',
    animalName: '翻車魚',
    perceivedFood: '紅白相間的大水母',
    actualTrash: '紅白條紋塑膠袋',
    harmSummary: '吞進肚子無法消化，容易堵住消化道危及生命',
    prompt: '啟動透視鏡掃描！翻車魚吞下的「紅白相間水母」，其實是哪一種人類垃圾？',
    options: [
      {
        id: 'plastic_bag',
        label: '紅白條紋塑膠袋',
        detail: '市場常見的紅白條紋塑膠提袋，入水會隨海流張開漂浮',
        wrongHint: '',
      },
      {
        id: 'plastic_spoon',
        label: '白色一次性塑膠湯匙',
        detail: '外帶餐飲常見的白色微彎一次性塑膠餐具',
        wrongHint: '白色塑膠湯匙沒有「紅白相間」的條紋，那是海鳥誤認成白色蝦子叼回巢裡的垃圾喔！',
      },
      {
        id: 'fishing_net',
        label: '廢棄漁網與塑膠繩',
        detail: '成團糾結漂浮在海面與水中的尼龍網線與繩索',
        wrongHint: '廢棄漁網像一整團海藻會纏住海豚和海龜；想想哪一種常見市場提袋有著「紅白相間」條紋、漂在水中像水母？',
      },
    ],
    correctOptionId: 'plastic_bag',
    explanation: '透視鏡還原真相：翻車魚眼中的「紅白相間水母」其實是紅白塑膠袋，吞下後無法消化，會塞住腸胃造成致命傷害！',
  },
  {
    kind: 'xray_scan',
    id: 'l11-s3-xray-seabird',
    animalId: 'seabird',
    animalName: '海鳥',
    perceivedFood: '白色的蝦子',
    actualTrash: '白色塑膠湯匙',
    harmSummary: '海鳥誤叼回巢餵小寶寶，讓雛鳥腸胃堵塞、吃不進真正營養',
    prompt: '啟動透視鏡掃描！海鳥叼回巢裡準備餵寶寶的「白色蝦子」，其實是哪一種人類垃圾？',
    options: [
      {
        id: 'plastic_spoon',
        label: '白色塑膠湯匙',
        detail: '外帶餐飲常見的白色微彎一次性塑膠餐具',
        wrongHint: '',
      },
      {
        id: 'microplastic',
        label: '細碎的塑膠微粒',
        detail: '塑膠垃圾經日晒海浪碎裂成的細小漂浮顆粒',
        wrongHint: '塑膠微粒非常細小，是小燈籠魚誤認成浮游生物吃進肚子的；海鳥用嘴「叼」走一支白色的東西，想想外帶常附的餐具！',
      },
      {
        id: 'plastic_bag',
        label: '紅白條紋塑膠袋',
        detail: '市場常見的紅白條紋塑膠提袋，入水會隨海流張開漂浮',
        wrongHint: '紅白塑膠袋是翻車魚誤吞的「水母」；海鳥叼起的「白色蝦子」是全白、小小一支的外帶餐具喔！',
      },
    ],
    correctOptionId: 'plastic_spoon',
    explanation: '透視鏡還原真相：海鳥叼給寶寶的「白色蝦子」其實是白色塑膠湯匙，雛鳥吃下後根本無法消化！',
  },
  {
    kind: 'xray_scan',
    id: 'l11-s3-xray-lanternfish',
    animalId: 'lanternfish',
    animalName: '小燈籠魚',
    perceivedFood: '好多浮游生物',
    actualTrash: '塑膠微粒／細碎塑膠',
    harmSummary: '塑膠比海水輕，吃滿肚子後身體輕飄飄，再也沉不回深海家園',
    prompt: '啟動透視鏡掃描！小燈籠魚痛痛快快吃下卻讓牠「輕飄飄沉不下去」的「浮游生物」，其實是什麼？',
    options: [
      {
        id: 'microplastic',
        label: '塑膠微粒／細碎塑膠',
        detail: '塑膠垃圾經日晒海浪碎裂成的細小漂浮顆粒',
        wrongHint: '',
      },
      {
        id: 'fishing_net',
        label: '廢棄漁網與塑膠繩',
        detail: '成團糾結漂浮在海面與水中的尼龍網線與繩索',
        wrongHint: '廢棄漁網會纏住海豚和海龜的身體，並不是讓小燈籠魚以為是「好多浮游生物」一口口吞下去的小顆粒喔！',
      },
      {
        id: 'plastic_spoon',
        label: '白色塑膠湯匙',
        detail: '外帶餐飲常見的白色微彎一次性塑膠餐具',
        wrongHint: '整支白色湯匙對小小燈籠魚來說太大了，那是海鳥誤當成蝦子的物品！想想碎裂成小小顆粒漂在水面的塑膠！',
      },
    ],
    correctOptionId: 'microplastic',
    explanation: '透視鏡還原真相：小燈籠魚誤把碎裂漂浮的「塑膠微粒」當成浮游生物吃下肚，結果身體輕飄飄、哭喊著回不了海底的家！',
  },
  {
    kind: 'xray_scan',
    id: 'l11-s3-xray-dolphin',
    animalId: 'dolphin_turtle',
    animalName: '海豚、海龜、海鳥',
    perceivedFood: '特別的海藻',
    actualTrash: '廢棄漁網／塑膠繩',
    harmSummary: '緊緊纏住海豚、海龜與海鳥的身體和鰭翼，讓牠們無法游動與換氣',
    prompt: '啟動透視鏡掃描！把海豚、海龜和海鳥緊緊纏住的「特別海藻」，其實是哪一種人類垃圾？',
    options: [
      {
        id: 'fishing_net',
        label: '廢棄漁網／塑膠繩',
        detail: '成團糾結漂浮在海面與水中的尼龍網線與繩索',
        wrongHint: '',
      },
      {
        id: 'microplastic',
        label: '塑膠微粒／細碎塑膠',
        detail: '塑膠垃圾經日晒海浪碎裂成的細小漂浮顆粒',
        wrongHint: '細碎的塑膠微粒是讓小燈籠魚吃下後沉不下去，並不會把海豚和海龜「纏住」喔！想想哪種網狀垃圾像海藻？',
      },
      {
        id: 'plastic_bag',
        label: '紅白條紋塑膠袋',
        detail: '市場常見的紅白條紋塑膠提袋，入水會隨海流張開漂浮',
        wrongHint: '紅白塑膠袋是翻車魚誤吞的水母；把海豚、海龜、海鳥通通纏成一團的「特別海藻」，是長長糾結的網子和繩索喔！',
      },
    ],
    correctOptionId: 'fishing_net',
    explanation: '透視鏡還原真相：看似特別海藻的漂浮團塊其實是廢棄漁網與塑膠繩，一旦被纏住，海豚、海龜與海鳥都會面臨生命危險！',
  },
];

const STAGE3_IRONY_POOL: readonly L11Stage3IronyTask[] = [
  {
    kind: 'irony_ending',
    id: 'l11-s3-irony-title',
    badgeLabel: '反諷寫作手法解碼',
    quoteText: '這座漂滿塑膠袋、湯匙、微粒與廢棄漁網的海上垃圾山，作者卻把課文取名為《美食島》。',
    prompt: '為什麼明明是一座致命的垃圾島，作者林世仁卻故意取名為《美食島》？',
    options: [
      {
        id: 'irony_contrast',
        label: '運用「反諷」製造強烈反差，凸顯動物誤把垃圾當美食的悲傷真相',
        detail: '名稱越美味、真相越心痛，讓讀者深刻記住海洋塑膠汙染的嚴重性',
        wrongHint: '',
      },
      {
        id: 'really_tasty',
        label: '因為這座島上真的長滿美味的紅白水母和白色大蝦',
        detail: '把課文動物的誤解當成事實',
        wrongHint: '透視鏡已經揭曉答案了——水母是塑膠袋、蝦子是塑膠湯匙，根本不是真美食！作者故意說反話是想製造什麼效果？',
      },
      {
        id: 'advertise_island',
        label: '為了吸引觀光客坐船到垃圾島上舉辦野餐派對',
        detail: '誤解文章為旅遊宣傳',
        wrongHint: '課文後半段小燈籠魚哭著想回家、海龜被漁網纏住，氣氛充滿憂慮，絕不是旅遊廣告喔！想想「反諷」的效果！',
      },
    ],
    correctOptionId: 'irony_contrast',
    explanation: '這就是「反諷」寫作的威力！用歡樂的《美食島》當標題，揭曉卻是致命垃圾島，強烈對比讓讀者的心深深一震！',
  },
  {
    kind: 'irony_ending',
    id: 'l11-s3-irony-stars',
    badgeLabel: '結尾留白深度解讀',
    quoteText: '星星在天上閃哪閃，好像在問：「這座島，什麼時候才會消失呢？」',
    prompt: '故事結尾讓星星提出這個問題卻「只問不答」，作者最想傳達什麼用意？',
    options: [
      {
        id: 'leave_to_readers',
        label: '把問題留給現實世界的人類讀者，邀請大家反思並用行動改變',
        detail: '因為垃圾島會不會消失，答案掌握在每個願意減塑護海的人手中',
        wrongHint: '',
      },
      {
        id: 'author_forgot',
        label: '因為作者寫到最後忘記自己設定的結局，所以隨便提一個問題',
        detail: '忽略文學中刻意留白的技巧',
        wrongHint: '這正是作者最巧妙的「留白」設計！垃圾島明天不會自動不見，想想誰才能決定它什麼時候消失？',
      },
      {
        id: 'stars_eat_island',
        label: '暗示天上的星星會飛下來把垃圾島全部吃掉',
        detail: '把擬人化問句過度照字面解讀',
        wrongHint: '星星閃爍發問是擬人化寫法，垃圾島不會靠星星變魔術消失，真正能給出答案的其實是讀故事的我們喔！',
      },
    ],
    correctOptionId: 'leave_to_readers',
    explanation: '「只問不答」的留白結尾，把思考與行動的接力棒交給讀者——唯有我們從生活減少塑膠，這座島才會真正消失！',
  },
  {
    kind: 'irony_ending',
    id: 'l11-s3-irony-waves',
    badgeLabel: '結尾留白深度解讀',
    quoteText: '浪潮輕輕拍打著海岸，彷彿等待著答案。',
    prompt: '讀到課文最後這一句，作者讓「浪潮拍打海岸」好像在等答案，想營造什麼感受？',
    options: [
      {
        id: 'nature_waiting',
        label: '象徵大海與自然萬物靜靜期盼人類覺醒，守護蔚藍海洋',
        detail: '溫柔卻有力量地提醒：每一次浪潮都在等待我們給出護海行動',
        wrongHint: '',
      },
      {
        id: 'waves_want_more',
        label: '表示海浪很喜歡塑膠島，希望海岸再送來更多寶特瓶',
        detail: '與課文環保主題完全相反',
        wrongHint: '塑膠垃圾正在傷害翻車魚、海鳥和小燈籠魚，大海怎麼會希望更多垃圾呢？再感受一下「輕輕拍打、等待答案」的心情！',
      },
      {
        id: 'weather_report',
        label: '只是單純播報當天海邊風浪不大、適合去游泳',
        detail: '忽略結尾呼應星星提問的象徵意義',
        wrongHint: '這句緊接在星星問「這座島，什麼時候才會消失呢？」之後，兩句是互相呼應的喔！想想大海在等誰回答？',
      },
    ],
    correctOptionId: 'nature_waiting',
    explanation: '前一句星星發問、這一句浪潮等待答案，用溫柔又悠遠的畫面留住餘韻，讓孩子把守護海洋的承諾放在心上！',
  },
  {
    kind: 'irony_ending',
    id: 'l11-s3-irony-pov',
    badgeLabel: '動物視角反諷巧思',
    quoteText: '海鳥、小鯊魚、海龜以為是「美食大拼盤」，大家異口同聲稱它「美食島」。',
    prompt: '作者一開始不直接說「海上有垃圾」，而是先從動物天真的視角寫起，這樣寫有什麼好處？',
    options: [
      {
        id: 'empathy_shift',
        label: '讓讀者先同理動物的驚喜，揭開垃圾真相時更有衝擊力與同理心',
        detail: '從動物眼睛看人類塑膠，更能體會牠們誤食時的無辜與痛苦',
        wrongHint: '',
      },
      {
        id: 'animals_smart',
        label: '為了證明海洋動物比人類更懂得挑選出高級餐廳',
        detail: '忽略動物其實是被塑膠外型騙了',
        wrongHint: '動物其實分辨不出塑膠袋與真水母才誤食的！想想作者先讓我們跟著動物開心，再揭曉危險，心情會有什麼變化？',
      },
      {
        id: 'hide_forever',
        label: '希望讀者讀完這課都不要發現島上是人類丟的垃圾',
        detail: '與後半段揭曉塑膠真相矛盾',
        wrongHint: '課文後半段清楚寫出了小燈籠魚沉不下去與海龜被纏住的危機，作者其實是用「先喜後憂」讓我們印象更深刻喔！',
      },
    ],
    correctOptionId: 'empathy_shift',
    explanation: '透過動物視角開場，讓我們先替牠們開心，接著目睹誤食塑膠的危機，同理心與環保意識自然油然而生！',
  },
];

export function generateMandarinL11Stage3Round(
  rng: MandarinL11RngFn = Math.random
): L11Stage3Task[] {
  const xrays = pickUniqueSubset(STAGE3_XRAY_POOL, 2, rng).map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
  const ironies = pickUniqueSubset(STAGE3_IRONY_POOL, 2, rng).map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
  // 固定前兩題先玩透視鏡掃描，後兩題進入反諷與留白解讀（符合先具體觀察、後抽象反思的鷹架順序）
  return [...xrays, ...ironies];
}

export function evaluateL11Stage3Answer(
  task: L11Stage3Task,
  selectedOptionId: string | null
): MandarinL11EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback:
        task.kind === 'xray_scan'
          ? '請先點選一張垃圾真相卡片，啟動透視掃描確認喔！'
          : '請先點選一個解讀觀點，再按下「送出分析」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: task.explanation,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint ||
      '再對照一下動物看到的形狀與課文線索，換一個選項試試看！',
  };
}

/* ============================================================================
 * 第 4 關｜先喜後憂故事波浪線（順敘法四階段歸位 ＋ 轉折點 ＋ L10 vs. L11 文體對照）
 * ========================================================================== */

export type L11WaveNodeId = 'start' | 'peak' | 'drop' | 'ending';

export interface L11WaveNodeInfo {
  id: L11WaveNodeId;
  order: number;
  label: string;
  moodTag: string;
  summary: string;
  x: number;
  y: number;
}

export const L11_STORY_WAVE_NODES: readonly L11WaveNodeInfo[] = [
  {
    id: 'start',
    order: 1,
    label: '開端・驚喜發現',
    moodTag: '好奇期待',
    summary: '大海忽然出現廣闊五彩島，動物異口同聲稱它「美食島」',
    x: 115,
    y: 92,
  },
  {
    id: 'peak',
    order: 2,
    label: '發展・興奮嘗鮮',
    moodTag: '先喜高點',
    summary: '翻車魚吞紅白「水母」、海鳥叼白「蝦子」開懷大啖',
    x: 315,
    y: 38,
  },
  {
    id: 'drop',
    order: 3,
    label: '轉折・誤食遇險',
    moodTag: '由喜轉憂',
    summary: '小燈籠魚吃微粒沉不下去喊想回家，海豚海龜被漁網纏住',
    x: 525,
    y: 122,
  },
  {
    id: 'ending',
    order: 4,
    label: '結尾・留白沉思',
    moodTag: '餘韻反思',
    summary: '星星閃爍提問「這座島何時消失」，浪潮拍岸等待答案',
    x: 725,
    y: 96,
  },
];

export interface L11Stage4Option {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L11Stage4WaveTask {
  kind: 'wave_position';
  id: string;
  badgeLabel: string;
  excerptText: string;
  prompt: string;
  correctNodeId: L11WaveNodeId;
  wrongNodeHints: Record<L11WaveNodeId, string>;
  explanation: string;
}

export interface L11Stage4ChoiceTask {
  kind: 'turning_point' | 'genre_compare';
  id: string;
  badgeLabel: string;
  highlightNodeId: L11WaveNodeId;
  contextText: string;
  prompt: string;
  options: L11Stage4Option[];
  correctOptionId: string;
  explanation: string;
}

export type L11Stage4Task = L11Stage4WaveTask | L11Stage4ChoiceTask;

const STAGE4_WAVE_POS_POOL: readonly L11Stage4WaveTask[] = [
  {
    kind: 'wave_position',
    id: 'l11-s4-pos-start',
    badgeLabel: '順敘法波浪歸位',
    excerptText: '大海裡忽然出現一座廣闊的島，海鳥、小鯊魚與海龜以為是美食大拼盤，大家異口同聲稱它「美食島」。',
    prompt: '這段情節發生在故事波浪線的哪一個階段？點選上方或下方對應的波浪節點！',
    correctNodeId: 'start',
    wrongNodeHints: {
      start: '',
      peak: '這裡大家還在遠遠發現並幫島取名字，還沒展開一隻隻動物去品嚐的橋段喔！看看更前面的起點！',
      drop: '這段氣氛還很新奇熱鬧，怪事和危險都還沒發生喔！找找故事最開始發現島嶼的那一點！',
      ending: '星星提問與浪潮等待才是故事的結尾；發現「美食島」並命名的橋段在最前面喔！',
    },
    explanation: '這正是第 1 站「開端・驚喜發現」，先介紹神秘島嶼出現並點出動物們給它取名「美食島」！',
  },
  {
    kind: 'wave_position',
    id: 'l11-s4-pos-peak',
    badgeLabel: '順敘法波浪歸位',
    excerptText: '翻車魚張口吞下「紅白相間的水母」，海鳥也開心叼走「白色的蝦子」要飛回巢裡餵小寶寶。',
    prompt: '動物們興沖沖開始品嚐「美食」的這段情節，屬於波浪線的哪一個階段？',
    correctNodeId: 'peak',
    wrongNodeHints: {
      start: '「開端」是剛剛發現並幫島命名；這裡動物已經興奮動口去吃「美食」了，情緒正爬到最高點喔！',
      peak: '',
      drop: '這時翻車魚和海鳥還以為自己吃到好料，危機尚未爆發喔！找找情緒「先喜」達到高點的那一站！',
      ending: '這段還在故事中段熱鬧進行中，離最後星星提問的沉思結尾還有一段路喔！',
    },
    explanation: '這正是第 2 站「發展・興奮嘗鮮」，把不知情動物的喜悅推到「先喜」的高峰，為接下來的轉折鋪墊反差！',
  },
  {
    kind: 'wave_position',
    id: 'l11-s4-pos-drop',
    badgeLabel: '順敘法波浪歸位',
    excerptText: '小燈籠魚吃下「浮游生物」卻輕飄飄沉不下去，喊著「嗚——我想回家！」海豚與海龜也被「特別海藻」纏住。',
    prompt: '氣氛瞬間急轉直下、揭開危險真相的這段情節，位在波浪線的哪一個階段？',
    correctNodeId: 'drop',
    wrongNodeHints: {
      start: '這時早已過了剛發現島嶼的開端，而是整篇故事由喜轉憂的關鍵危機爆發點喔！',
      peak: '小燈籠魚哭喊想回家、海龜被漁網纏住，情緒已經從高點急速下墜，不再是興奮嘗鮮喔！',
      drop: '',
      ending: '危機爆發後才輪到夜晚星星與浪潮的沉思結尾；看看浪線往下急墜的那一站！',
    },
    explanation: '這正是第 3 站「轉折・誤食遇險」，波浪線從興奮高點驟降，正式翻轉成令人揪心的海洋垃圾真相！',
  },
  {
    kind: 'wave_position',
    id: 'l11-s4-pos-ending',
    badgeLabel: '順敘法波浪歸位',
    excerptText: '星星在天上閃哪閃，好像在問：「這座島，什麼時候才會消失呢？」浪潮輕輕拍打著海岸，彷彿等待著答案。',
    prompt: '這段安靜卻發人深省的「只問不答」畫面，位在故事波浪線的哪一個階段？',
    correctNodeId: 'ending',
    wrongNodeHints: {
      start: '故事開頭是海面突然出現美食島；出現夜晚星星與浪潮等待答案，是整篇課文的壓軸收尾喔！',
      peak: '這裡已經沒有動物興奮嘗鮮的歡樂，而是靜謐深沉的反思提問，找找波浪線的最後一站！',
      drop: '動物遇險掙扎是第 3 站的危機轉折；危機過後仰望星空、留下提問的是最後一站喔！',
      ending: '',
    },
    explanation: '這正是第 4 站「結尾・留白沉思」，用星星提問與浪潮拍岸畫下餘韻無窮的休止符！',
  },
];

const STAGE4_TURNING_POOL: readonly L11Stage4ChoiceTask[] = [
  {
    kind: 'turning_point',
    id: 'l11-s4-turn-event',
    badgeLabel: '由喜轉憂轉折點',
    highlightNodeId: 'drop',
    contextText: '觀察上方波浪線：第 2 站還在「興奮嘗鮮」，來到第 3 站突然急轉直下變成憂心！',
    prompt: '哪一個關鍵事件，正式讓《美食島》的故事氣氛「由喜轉憂」？',
    options: [
      {
        id: 'lanternfish_float',
        label: '小燈籠魚吃下「浮游生物」卻輕飄飄沉不下去，哭喊「嗚——我想回家！」',
        detail: '第一次讓讀者聽見動物的恐慌求救，揭開「美食」其實是塑膠微粒的殘酷真相',
        wrongHint: '',
      },
      {
        id: 'animals_name_island',
        label: '海鳥、小鯊魚與海龜剛看見這座島，異口同聲叫它「美食島」',
        detail: '這時大家仍滿懷興奮，氣氛還在開心的前半段',
        wrongHint: '大家異口同聲取名「美食島」時還非常高興喔！想想是哪一隻小魚吃了東西後突然發現不對勁、哭著想回家？',
      },
      {
        id: 'stars_twinkle',
        label: '故事最後星星在天上閃哪閃、浪潮輕輕拍打海岸',
        detail: '這是危機發生完之後的結尾留白，並非最初由喜轉憂的轉折事件',
        wrongHint: '星星提問已經到了結尾沉思期；早在那之前，有一隻小魚誤食後發生怪事，才讓歡樂派對突然變調喔！',
      },
    ],
    correctOptionId: 'lanternfish_float',
    explanation: '小燈籠魚痛快吃下塑膠微粒卻再也沉不回深海，一聲「嗚——我想回家！」瞬間戳破美食假象，成為全篇由喜轉憂的關鍵轉折！',
  },
  {
    kind: 'turning_point',
    id: 'l11-s4-turn-structure',
    badgeLabel: '敘事順序與節奏',
    highlightNodeId: 'peak',
    contextText: '回想整篇《美食島》：開端發現島 ➔ 動物嘗鮮 ➔ 怪事遇險 ➔ 星星提問。',
    prompt: '《美食島》是依照時間先後把事件一步步說清楚，這種記敘方式與情緒節奏稱為什麼？',
    options: [
      {
        id: 'chrono_joy_to_sorrow',
        label: '順敘法，搭配「先喜後憂」的情緒反差節奏',
        detail: '依事情發生順序推進，由驚喜期待急轉為心痛反思',
        wrongHint: '',
      },
      {
        id: 'flashback_all_happy',
        label: '倒敘法，整篇從頭到尾都是開心吃大餐的歡樂氣氛',
        detail: '與本課先發現再遇險的順序及後半段憂慮氣氛不符',
        wrongHint: '倒敘法會先從結局或回憶切入（像 L8《平凡的大俠》）；這課照時間順著寫，而且後半段一點都不歡樂喔！',
      },
      {
        id: 'script_three_acts',
        label: '三幕舞台劇本，靠角色名字冒號與括號動作提示演出',
        detail: '那是 L9《王子折箭》的劇本文體',
        wrongHint: '角色冒號加括號動作是 L9《王子折箭》的劇本寫法；這課是按照事情發生順序鋪陳的童話故事喔！',
      },
    ],
    correctOptionId: 'chrono_joy_to_sorrow',
    explanation: '《美食島》採用流暢的「順敘法」搭配「先喜後憂」波浪曲線，讓讀者在開心與震撼的落差中體會環保急迫性！',
  },
];

const STAGE4_COMPARE_POOL: readonly L11Stage4ChoiceTask[] = [
  {
    kind: 'genre_compare',
    id: 'l11-s4-cmp-genre',
    badgeLabel: 'L10 vs. L11 跨課文體對照',
    highlightNodeId: 'ending',
    contextText: '第 10 課《海中的熱帶雨林》與第 11 課《美食島》同屬第肆單元《海洋世界》，都在談守護海洋，但寫作風格大不相同！',
    prompt: '比較 L10 與 L11 的文體與寫作方式，哪一項說明完全正確？',
    options: [
      {
        id: 'info_vs_fable',
        label: 'L10 是客觀介紹知識的「說明文」；L11 是動物視角的「反諷童話」',
        detail: '前者條列珊瑚白化原因與四條規範，後者藉故事反差與留白喚起同理心',
        wrongHint: '',
      },
      {
        id: 'both_playscript',
        label: 'L10 和 L11 兩課都是沒有旁白的三幕舞台劇本',
        detail: '劇本是 L9《王子折箭》，不是海洋單元這兩課',
        wrongHint: '回憶一下：L10 像海洋小百科一樣科普珊瑚礁，L11 則是講述翻車魚和小燈籠魚遇險的故事，都不是劇本喔！',
      },
      {
        id: 'swapped_genres',
        label: 'L10 是虛構的海洋童話故事；L11 則是一條一條列舉規範的說明文',
        detail: '把兩課的文體特色完全顛倒了',
        wrongHint: '剛好講反囉！條列四條海洋活動規範的是 L10《海中的熱帶雨林》，寫小燈籠魚與星星說話的是 L11《美食島》！',
      },
    ],
    correctOptionId: 'info_vs_fable',
    explanation: '跨課對照超清楚：L10 用客觀說明文教我們海洋科學與規範，L11 用反諷童話打動人心，兩課攜手守護蔚藍海洋！',
  },
  {
    kind: 'genre_compare',
    id: 'l11-s4-cmp-ending',
    badgeLabel: 'L10 vs. L11 結尾寫法對照',
    highlightNodeId: 'ending',
    contextText: 'L10 最後直接列舉 4 條海洋活動規範提醒讀者；L11 最後卻寫星星發問、浪潮等待答案。',
    prompt: '比較這兩種守護海洋的結尾方式，哪一項理解最貼切？',
    options: [
      {
        id: 'direct_vs_open',
        label: 'L10 直接提供具體行動指南；L11 用留白提問讓讀者自己思考怎麼做',
        detail: '說明文講求清楚明確，反諷童話講求餘韻與自我反思',
        wrongHint: '',
      },
      {
        id: 'l11_no_care',
        label: '因為 L11 沒有列出 4 條規範，所以 L11 不在乎海洋垃圾問題',
        detail: '誤以為沒有條列規則就沒有環保訴求',
        wrongHint: 'L11 讓動物誤食塑膠、最後由星星提問「這座島何時消失」，正是用更溫柔而深刻的方式提醒大家守護海洋喔！',
      },
      {
        id: 'l10_only_riddle',
        label: 'L10 全篇都在猜謎不講原因，只有 L11 才提到海洋生物',
        detail: '與 L10 介紹百萬種海洋生物與珊瑚白化原因的事實不符',
        wrongHint: 'L10 清楚說明了珊瑚蟲、海藻共生與四條護海規範，不是猜謎喔！比比看「直接條列」和「留白提問」的差別！',
      },
    ],
    correctOptionId: 'direct_vs_open',
    explanation: '說明文（L10）直接條列明確守則、童話（L11）用留白提問引發內心共鳴，兩種寫法各有精彩魅力！',
  },
  {
    kind: 'genre_compare',
    id: 'l11-s4-cmp-theme',
    badgeLabel: '第肆單元跨課大串聯',
    highlightNodeId: 'drop',
    contextText: '讀完 L10《海中的熱帶雨林》與 L11《美食島》後，兩課之間藏著什麼共同核心訊息？',
    prompt: '把兩課的海洋故事合在一起看，它們共同提醒我們一件什麼重要大事？',
    options: [
      {
        id: 'human_ocean_linked',
        label: '人類日常習慣與海洋生命息息相關，少用塑膠、減少汙染才能守護大海',
        detail: '從 L10 珊瑚礁到 L11 美食島，陸地上的選擇都會直接影響海洋生物',
        wrongHint: '',
      },
      {
        id: 'ocean_fixes_self',
        label: '大海非常寬廣，人類丟進海裡的垃圾和廢水都會立刻自動消失',
        detail: '與兩課揭示的白化與塑膠島危機完全相反',
        wrongHint: '如果垃圾會自動消失，海面上就不會聚集成「美食島」、珊瑚也不會因汙染白化了喔！想想兩課共同的護海提醒！',
      },
      {
        id: 'only_divers_care',
        label: '只有會浮潛或當船長的人需要保護海洋，小學生在陸地上幫不上忙',
        detail: '忽略源頭減塑人人都能從日常做起',
        wrongHint: '塑膠袋和湯匙都是從陸地日常生活漂進大海的！就算我們在教室或家裡，少用一個塑膠袋就能幫大海大忙喔！',
      },
    ],
    correctOptionId: 'human_ocean_linked',
    explanation: '沒錯！L10 的「息息相關」遇上 L11 的「美食島」，讓我們明白：陸地上的每一次減塑選擇，都是在幫海洋動物守住家園！',
  },
];

export function generateMandarinL11Stage4Round(
  rng: MandarinL11RngFn = Math.random
): L11Stage4Task[] {
  const wavePositions = pickUniqueSubset(STAGE4_WAVE_POS_POOL, 2, rng);
  const turning = pickUniqueSubset(STAGE4_TURNING_POOL, 1, rng).map((t) => ({
    ...t,
    options: shuffleWithoutOriginalOrder(t.options, rng, (o) => o.id),
  }));
  const compare = pickUniqueSubset(STAGE4_COMPARE_POOL, 1, rng).map((t) => ({
    ...t,
    options: shuffleWithoutOriginalOrder(t.options, rng, (o) => o.id),
  }));

  return [...wavePositions, ...turning, ...compare];
}

export function evaluateL11Stage4WaveAnswer(
  task: L11Stage4WaveTask,
  selectedNodeId: L11WaveNodeId | null
): MandarinL11EvalResult {
  if (!selectedNodeId) {
    return {
      passed: false,
      feedback: '請先點選波浪線上的其中一個故事階段節點，再按下「送出歸位」喔！',
    };
  }
  if (selectedNodeId === task.correctNodeId) {
    return {
      passed: true,
      feedback: `定位精準！${task.explanation}`,
    };
  }
  return {
    passed: false,
    feedback:
      task.wrongNodeHints[selectedNodeId] ||
      '再讀一次這段情節的氣氛是開心還是轉憂，換一個波浪節點試試看！',
  };
}

export function evaluateL11Stage4ChoiceAnswer(
  task: L11Stage4ChoiceTask,
  selectedOptionId: string | null
): MandarinL11EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張分析卡片，再按下「送出判斷」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `分析到位！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint ||
      '再對照一下波浪線結構與課文文體特色，換一個選項試試看！',
  };
}

/* ============================================================================
 * 第 5 關｜守護蔚藍邏輯挑戰室（動態 5 選 3：因果骨牌／矛盾法庭 ＋ 迷思／推理 ＋ 源頭減塑決策）
 * ========================================================================== */

interface L11DominoTemplate {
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

const STAGE5_DOMINO_TEMPLATES: readonly L11DominoTemplate[] = [
  {
    templateId: 'l11_plastic_island_chain',
    chainBadge: '海洋減塑因果骨牌',
    chainTitle: '排出「美食島」如何從陸地形成，又如何因源頭減塑逐漸消失的 4 步因果鏈！',
    orderedSteps: [
      {
        id: 'step-1',
        text: '陸地塑膠袋與湯匙隨手丟棄，經風雨河流漂入大海、被洋流聚集成「美食島」',
      },
      {
        id: 'step-2',
        text: '不知情的翻車魚、海鳥與小燈籠魚誤把塑膠當美食吞食，或被廢棄漁網纏住',
      },
      {
        id: 'step-3',
        text: '海洋動物受傷受困且塑膠微粒進入食物鏈，星星與浪潮靜靜等待人類給出答案',
      },
      {
        id: 'step-4',
        text: '人類從日常源頭減塑、自備環保餐具並積極淨灘，讓海上垃圾島逐漸消失',
      },
    ],
    slotHints: [
      '第 1 步是「陸地入海」：想想海上那座塑膠島最初是怎麼從陸地聚集而成的？',
      '第 2 步是「動物誤食」：島形成後，不知情的翻車魚、海鳥與小燈籠魚發生了什麼事？',
      '第 3 步是「生態危機」：動物誤食與被纏住後，造成什麼更深遠的海洋危機？',
      '第 4 步是「源頭解方」：人類怎麼用具體行動回答星星的提問，讓垃圾島消失？',
    ],
    summaryText:
      '陸地塑膠漂流成島 ➔ 動物誤食與被漁網纏住 ➔ 生態受創引發反思 ➔ 人類從源頭減塑讓垃圾島逐漸消失，因果環環相扣！',
  },
  {
    templateId: 'l11_lanternfish_crisis_chain',
    chainBadge: '小燈籠魚回家骨牌',
    chainTitle: '排出小燈籠魚為什麼回不了海底家園，以及我們如何幫牠回家的 4 步因果鏈！',
    orderedSteps: [
      {
        id: 'lf-1',
        text: '一次性塑膠垃圾漂浮海面，經日晒與海浪不斷碎裂成細小的塑膠微粒',
      },
      {
        id: 'lf-2',
        text: '不知情的小燈籠魚把漂浮的塑膠微粒誤當成浮游生物，痛痛快快的吃下好多顆',
      },
      {
        id: 'lf-3',
        text: '肚子塞滿輕浮塑膠的小燈籠魚輕飄飄沉不下去，急得哭喊「嗚——我想回家！」',
      },
      {
        id: 'lf-4',
        text: '人類從日常減少一次性塑膠並確實回收，讓小燈籠魚能安心游回深海家園',
      },
    ],
    slotHints: [
      '第 1 步是「塑膠碎裂」：細小塑膠微粒最初是從哪裡變出來的？',
      '第 2 步是「誤食經過」：小燈籠魚看見水面上的塑膠微粒時以為是什麼而吃了？',
      '第 3 步是「直接後果」：吃滿輕浮塑膠的小燈籠魚身體出現什麼異狀？',
      '第 4 步是「護海行動」：我們怎麼做才能不再讓小燈籠魚遇險、安心回家？',
    ],
    summaryText:
      '塑膠碎裂成微粒 ➔ 小燈籠魚誤當浮游生物吃下 ➔ 輕飄飄沉不回深海 ➔ 人類源頭減塑守護小魚回家，因果清清楚楚！',
  },
];

interface L11CourtRawClue {
  id: string;
  speaker: string;
  text: string;
  badgeText: string;
}

interface L11CourtTemplate {
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  rawClues: readonly [L11CourtRawClue, L11CourtRawClue, L11CourtRawClue, L11CourtRawClue];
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
 * 且每題均通過雙見證世界唯一衝突對驗證
 */
const STAGE5_COURT_TEMPLATES: readonly L11CourtTemplate[] = [
  {
    templateId: 'l11_court_food_vs_plastic',
    caseBadge: '海域矛盾法庭',
    caseTitle: '海域巡查紀錄：翻車魚與海鳥遇到的「美食」，究竟是天然生物還是人類塑膠？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '海面巡查組',
        badgeText: '巡查日誌',
        text: '近距離打撈檢驗顯示，翻車魚誤吞的紅白漂浮物其實是人類丟棄的紅白塑膠袋，而非天然水母。',
      },
      {
        id: 'clue-b',
        speaker: '遠岸望哨站',
        badgeText: '觀測筆記',
        text: '這片海域裡完全沒有任何人類塑膠垃圾，翻車魚吞下的全都是天然無害的紅白水母。',
      },
      {
        id: 'clue-c',
        speaker: '深海生態站',
        badgeText: '生態紀錄',
        text: '小燈籠魚因誤食水面漂浮的塑膠微粒，身體變得輕飄飄而難以游回深海。',
      },
      {
        id: 'clue-d',
        speaker: '海岸淨灘隊',
        badgeText: '環境報告',
        text: '本週在沿岸沙灘清理出許多白色塑膠湯匙與纏成一團的廢棄漁網。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張記錄翻車魚吞下的是人類紅白塑膠袋，另一張卻斷言海域完全沒有塑膠、全是天然水母，兩張直接互相矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為海灘上絕對不可能撿到廢棄漁網，所以海岸淨灘隊的報告一定不成立。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為小燈籠魚原本就只住在沙灘上，所以深海生態站的紀錄互相衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '交叉比對發現矛盾：巡查日誌證實是人類紅白塑膠袋，觀測筆記卻稱海域毫無塑膠、全是天然水母，兩張不可能同時為真！',
  },
  {
    templateId: 'l11_court_source_vs_ocean',
    caseBadge: '海域矛盾法庭',
    caseTitle: '海域減塑會議：海上的垃圾島，究竟跟陸地上的日常生活有沒有關係？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '河川入海監測站',
        badgeText: '水文紀錄',
        text: '追蹤顯示，陸地隨手丟棄的塑膠袋與免洗湯匙會經風雨與河川流入大海，被洋流聚集成漂浮塑膠垃圾島。',
      },
      {
        id: 'clue-b',
        speaker: '街區訪問摘要',
        badgeText: '訪談筆記',
        text: '陸地日常生活丟棄的塑膠用品絕對不會漂進大海，和海上垃圾島完全沒有任何關聯。',
      },
      {
        id: 'clue-c',
        speaker: '港灣生態站',
        badgeText: '觀察日誌',
        text: '巡守人員曾協助解開纏住海龜鰭腳的廢棄漁網與塑膠繩。',
      },
      {
        id: 'clue-d',
        speaker: '校園環保社',
        badgeText: '活動紀錄',
        text: '同學出門自備環保杯袋與可重複使用餐具，成功大幅減少一次性塑膠用量。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張證實陸地塑膠垃圾會經風雨河川入海聚集成島，另一張卻說陸地塑膠絕不會入海且毫無關聯，兩張正面衝突！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為自備環保杯袋一定會增加塑膠垃圾，所以校園環保社的紀錄有問題。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為海龜非常喜歡被廢棄漁網纏住，所以港灣生態站的觀察不可信。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '水文紀錄證明陸地塑膠會經河川匯入海洋垃圾島，訪談筆記卻說兩者完全無關，這正是守護海洋必須從陸地源頭減塑的關鍵！',
  },
];

export interface L11Stage5MythTask {
  kind: 'ocean_myth';
  id: string;
  badgeLabel: string;
  statementQuote: string;
  isStatementCorrect: boolean;
  reasons: { id: string; text: string; wrongHint: string }[];
  correctReasonId: string;
  explanation: string;
}

const STAGE5_MYTH_POOL: readonly L11Stage5MythTask[] = [
  {
    kind: 'ocean_myth',
    id: 'l11-s5-myth-dissolve',
    badgeLabel: '海洋減塑迷思抓錯',
    statementQuote:
      '網路流言說：「塑膠袋和塑膠湯匙漂進大海後，只要泡海水幾天就會像餅乾一樣自然溶化消失，不用擔心！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！塑膠很難自然分解，只會碎裂成塑膠微粒漂浮在海中，害小燈籠魚等生物誤食！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為塑膠泡進海水會立刻長出珊瑚蟲變成真的珊瑚礁。',
        wrongHint: '塑膠絕不會變成珊瑚蟲！想想《美食島》裡小燈籠魚吃進肚子的「浮游生物」其實是什麼變成的？',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！大海鹽分很高，幾天內就能把所有寶特瓶與湯匙溶化乾淨。',
        wrongHint: '如果幾天就會溶化，海面上就不會聚集成一座廣闊的「美食島」了喔！塑膠在海中會留存非常久並碎成微粒！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '塑膠在海中極難自然分解，日晒海浪只會讓它碎成更多「塑膠微粒」，危害海洋生物與整個食物鏈！',
  },
  {
    kind: 'ocean_myth',
    id: 'l11-s5-myth-source',
    badgeLabel: '海洋減塑迷思抓錯',
    statementQuote:
      '有人說：「只要偶爾派船去海上撈垃圾就好，我們平常買早餐、喝飲料繼續天天拿免洗塑膠袋和湯匙也沒關係！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！如果不從日常「源頭減塑」減少一次性塑膠，垃圾只會源源不斷漂入大海、永遠撈不完！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為去海邊淨灘完全沒有任何幫助，應該把海邊封閉起來。',
        wrongHint: '淨灘當然有幫助，只是光靠事後撈撿還不夠，還必須從「源頭」減少製造一次性塑膠垃圾喔！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！只要漁船每天出海撈垃圾，每個人天天用十個塑膠袋也沒影響。',
        wrongHint: '邊撈邊大量製造，垃圾島永遠不會消失！想回答星星「這座島何時消失」的提問，必須從源頭減量做起！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '「事後清理」加上「日常源頭減塑」雙管齊下，才能真正阻止海上垃圾島越變越大！',
  },
];

export interface L11Stage5DeductionCard {
  id: string;
  title: string;
  subtitle: string;
  wrongHint: string;
}

export interface L11Stage5DeductionTask {
  kind: 'evidence_deduction';
  id: string;
  badgeLabel: string;
  prompt: string;
  clues: readonly string[];
  cards: L11Stage5DeductionCard[];
  correctCardId: string;
  explanation: string;
}

const STAGE5_DEDUCTION_POOL: readonly L11Stage5DeductionTask[] = [
  {
    kind: 'evidence_deduction',
    id: 'l11-s5-ded-lantern',
    badgeLabel: '海底檔案線索推理',
    prompt: '根據三條海底探勘線索，逐一排除不合的卡片，選出唯一吻合的主角檔案！',
    clues: [
      '線索一：牠原本棲息在較深的海底家園，並不是飛在天空的鳥類。',
      '線索二：牠誤食的不是整支湯匙，也不是一整團纏繞的漁網。',
      '線索三：吃下細碎塑膠微粒後，牠的身體變得輕飄飄，急喊「嗚——我想回家！」',
    ],
    cards: [
      {
        id: 'c-lantern',
        title: '小燈籠魚 × 塑膠微粒',
        subtitle: '誤把細碎塑膠當浮游生物，輕飄飄沉不回海底',
        wrongHint: '',
      },
      {
        id: 'c-seabird',
        title: '海鳥 × 白色塑膠湯匙',
        subtitle: '從空中俯衝叼起「白色蝦子」準備餵寶寶',
        wrongHint: '線索一說「不是飛在天空的鳥類」，線索二也排除了整支湯匙，先把海鳥這張卡排除掉吧！',
      },
      {
        id: 'c-sunfish',
        title: '翻車魚 × 紅白塑膠袋',
        subtitle: '吞下貌似紅白相間水母的條紋塑膠袋',
        wrongHint: '線索三提到「吃下細碎塑膠微粒、輕飄飄哭喊我想回家」，再比對一下哪一位主角符合全部三條線索！',
      },
      {
        id: 'c-turtle',
        title: '海龜 × 廢棄漁網',
        subtitle: '游進特別海藻裡被繩網緊緊纏住',
        wrongHint: '線索二明確排除了「一整團纏繞的漁網」，把海龜與漁網這張卡排除再看剩下的檔案吧！',
      },
    ],
    correctCardId: 'c-lantern',
    explanation: '三條線索全部指向「小燈籠魚 × 塑膠微粒」！懂得交叉排除，推理邏輯滿分！',
  },
  {
    kind: 'evidence_deduction',
    id: 'l11-s5-ded-seabird',
    badgeLabel: '海底檔案線索推理',
    prompt: '根據三條海岸觀察線索，排除不合的檔案卡，鎖定唯一吻合的目標！',
    clues: [
      '線索一：這項垃圾並不是紅白相間的條紋提袋，外觀是純白色的。',
      '線索二：遇害的動物不是魚類，牠打算把這份「食物」帶回巢裡餵小寶寶。',
      '線索三：這項外帶常見餐具因形狀細長微彎，在海面上被誤認成「白色的蝦子」。',
    ],
    cards: [
      {
        id: 'c-seabird',
        title: '海鳥 × 白色塑膠湯匙',
        subtitle: '把白色外帶湯匙誤認成蝦子，叼回巢裡餵雛鳥',
        wrongHint: '',
      },
      {
        id: 'c-sunfish',
        title: '翻車魚 × 紅白塑膠袋',
        subtitle: '誤把紅白相間塑膠袋當水母吞下',
        wrongHint: '線索一說「不是紅白相間」，線索二也排除了魚類，先排除翻車魚再看看其他卡片喔！',
      },
      {
        id: 'c-lantern',
        title: '小燈籠魚 × 塑膠微粒',
        subtitle: '誤食細碎微粒後輕飄飄沉不下去',
        wrongHint: '線索二說「不是魚類，而且要帶回巢餵小寶寶」，線索三也指明是外帶餐具喔！',
      },
      {
        id: 'c-dolphin',
        title: '海豚 × 廢棄漁網',
        subtitle: '被水面像海藻的廢棄漁網纏住',
        wrongHint: '線索三點名「純白、細長微彎的外帶餐具，像白色蝦子」，這不是一整團廢棄漁網喔！',
      },
    ],
    correctCardId: 'c-seabird',
    explanation: '純白色外帶餐具＋非魚類＋叼回巢餵寶寶，三條線索完全鎖定「海鳥 × 白色塑膠湯匙」！',
  },
];

export interface L11Stage5DecisionOption {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L11Stage5DecisionTask {
  id: string;
  badgeLabel: string;
  scenario: string;
  prompt: string;
  options: L11Stage5DecisionOption[];
  correctOptionId: string;
  explanation: string;
}

const STAGE5_DECISION_POOL: readonly L11Stage5DecisionTask[] = [
  {
    id: 'l11-s5-dec-breakfast',
    badgeLabel: '源頭減塑行動思辨',
    scenario: '週末早上和家人到巷口早餐店外帶熱呼呼的蛋餅、飯糰與豆漿回家吃。',
    prompt: '哪一個行動最能從「源頭」減少紅白塑膠袋與免洗餐具流向海洋？',
    options: [
      {
        id: 'bring_reusable',
        label: '自備可重複使用的環保餐盒與提袋，主動向老闆說「不用塑膠袋與免洗湯匙」',
        detail: '從源頭直接省下紅白提袋、紙盒淋膜與免洗餐具',
        wrongHint: '',
      },
      {
        id: 'double_bags',
        label: '請老闆多套兩層紅白塑膠袋防燙，再多抓幾支白色塑膠湯匙備用',
        detail: '會製造大量不必要的一次性塑膠垃圾',
        wrongHint: '紅白塑膠袋和白色塑膠湯匙正是《美食島》害翻車魚和海鳥誤食的頭號主角！想想怎麼從源頭少拿它們？',
      },
      {
        id: 'buy_anyway',
        label: '反正早餐店離海邊很遠，拿再多塑膠袋和吸管也不可能影響大海',
        detail: '忽略陸地垃圾可能隨風雨與回收逸散進入河川大海',
        wrongHint: '陸地上的一次性塑膠若未減量，容易在清運或風雨中逸散入河再漂入海洋，源頭減塑要從離海很遠的家門口就開始喔！',
      },
    ],
    correctOptionId: 'bring_reusable',
    explanation: '少拿一個紅白塑膠袋與一支免洗湯匙，就替翻車魚和海鳥少留一份陷阱——這就是我們給星星最棒的回答！',
  },
  {
    id: 'l11-s5-dec-drink',
    badgeLabel: '源頭減塑行動思辨',
    scenario: '炎熱夏天參加社團活動後，大家想買冰涼飲料或仙草凍解渴。',
    prompt: '怎麼做最能呼應《美食島》的反思，用日常行動守護小燈籠魚的家？',
    options: [
      {
        id: 'reusable_cup',
        label: '拿出自備水壺或環保杯盛裝，並用自己的可重複使用湯匙，不拿一次性塑膠杯袋',
        detail: '既能開心解渴，又能零一次性塑膠垃圾',
        wrongHint: '',
      },
      {
        id: 'throw_park',
        label: '喝完塑膠杯直接塞在路邊花圃裡，心想風一吹就會不見了',
        detail: '隨手亂丟的塑膠會被風雨沖進水溝河流，最終漂向海洋',
        wrongHint: '塑膠杯不會自己消失，被風吹進水溝和河流後就會一路漂向大海變成「美食島」喔！想想既解渴又減塑的做法！',
      },
      {
        id: 'extra_spoons',
        label: '買一杯飲料順便多拿五支白色塑膠湯匙和塑膠提袋當玩具玩完就丟',
        detail: '製造多餘一次性塑膠廢棄物',
        wrongHint: '多拿玩完就丟的白色塑膠湯匙會大幅增加海洋微粒與海鳥誤食風險喔！從自備環保用品做起最有效！',
      },
    ],
    correctOptionId: 'reusable_cup',
    explanation: '自備環保杯與餐具酷又方便，少製造一件一次性塑膠，就是幫小燈籠魚與海洋動物多留一片清澈大海！',
  },
  {
    id: 'l11-s5-dec-picnic',
    badgeLabel: '源頭減塑行動思辨',
    scenario: '連假全家規劃到海岸公園野餐看夕陽，準備了水果、點心和飲用水。',
    prompt: '哪一份「無塑野餐計畫」最能落實守護蔚藍海洋的精神？',
    options: [
      {
        id: 'zero_waste_picnic',
        label: '用保鮮盒與水壺帶點心、離開時把所有物品帶回家，還順手帶走岸邊飄來的塑膠垃圾',
        detail: '零一次性包裝＋無痕海岸＋順手淨灘，滿分護海行動',
        wrongHint: '',
      },
      {
        id: 'bury_sand',
        label: '全部用免洗餐具吃完後，把塑膠袋和免洗杯就地埋進沙灘裡藏起來',
        detail: '漲潮時海浪會立刻把埋在沙裡的塑膠沖入大海',
        wrongHint: '埋在沙灘裡的塑膠一漲潮就會被浪潮全部捲進海裡！怎麼準備餐具才能真正「零垃圾」又護海？',
      },
      {
        id: 'leave_by_bin',
        label: '看到垃圾桶已經滿出來，就把輕飄飄的塑膠袋疊在最上面任憑海風吹跑',
        detail: '海邊風大，滿溢垃圾桶上的塑膠袋會直接飛進海裡',
        wrongHint: '海風一吹，疊在滿溢垃圾桶上的塑膠袋立刻就飛進海裡變成「紅白水母」了！把物品帶回家並改用環保盒最安心！',
      },
    ],
    correctOptionId: 'zero_waste_picnic',
    explanation: '用環保盒水壺野餐、不留一絲垃圾還順手撿起漂流塑膠，星星與浪潮一定會為你們的守護行動鼓掌！',
  },
];

export type L11Stage5NewTask = CausalDominoQuestion | ContradictionCourtQuestion;
export type L11Stage5ClassicTask = L11Stage5MythTask | L11Stage5DeductionTask;

export interface MandarinL11Stage5DynamicRound {
  signature: string;
  newKind: CausalThinkingGameKind;
  newTask: L11Stage5NewTask;
  classicTask: L11Stage5ClassicTask;
  decisionTask: L11Stage5DecisionTask;
}

export function generateMandarinL11Stage5Round(
  rng: MandarinL11RngFn = Math.random,
  options?: CausalStage5PoolOptions & { excludeSignatures?: ReadonlySet<string> }
): MandarinL11Stage5DynamicRound {
  const { newKind, classicSlot } = pickNextCausalPoolKinds(rng, options);
  const excluded = options?.excludeSignatures ?? options?.prevSignatures;

  let newTask: L11Stage5NewTask;
  if (newKind === 'causal_domino') {
    const candidates = STAGE5_DOMINO_TEMPLATES.filter((t) => !excluded?.has(`cd:${t.templateId}`));
    const pool = candidates.length > 0 ? candidates : STAGE5_DOMINO_TEMPLATES;
    const tpl = pool[Math.floor(rng() * pool.length)];
    newTask = buildShuffledCausalDominoQuestion({
      id: `md-l11-cd-${tpl.templateId}`,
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
      id: `md-l11-cc-${tpl.templateId}`,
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

  // Step 1: 依 classicSlot 抽 1 題（迷思抓錯 或 檔案線索推理）
  let classicTask: L11Stage5ClassicTask;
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

  // Step 2: 日常源頭減塑行動思辨
  const rawDec = STAGE5_DECISION_POOL[Math.floor(rng() * STAGE5_DECISION_POOL.length)];
  const decisionTask: L11Stage5DecisionTask = {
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

export function evaluateL11Stage5Myth(
  task: L11Stage5MythTask,
  verdict: 'correct' | 'wrong' | null,
  selectedReasonId: string | null
): MandarinL11EvalResult {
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
        '先停下來想想課文裡海面聚集的垃圾島與誤食危機——這段說法真的合理嗎？換另一個判斷再挑理由喔！',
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
      '這句理由與課文環保事實有點出入，再仔細讀一讀另外兩個理由喔！',
  };
}

export function evaluateL11Stage5Deduction(
  task: L11Stage5DeductionTask,
  selectedCardId: string | null
): MandarinL11EvalResult {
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

export function evaluateL11Stage5Decision(
  task: L11Stage5DecisionTask,
  selectedOptionId: string | null
): MandarinL11EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一個最能從源頭減塑守護大海的行動方案喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `護海滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint ||
      '想想看哪一個做法能從一開始就少用一次性塑膠，讓「美食島」慢慢變小！',
  };
}

/** 匯出題庫常數供壓力測試與防破梗合規掃描 */
export const MANDARIN_L11_STAGE5_COURT_TEMPLATES_FOR_AUDIT = STAGE5_COURT_TEMPLATES;
export const MANDARIN_L11_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT = STAGE5_DOMINO_TEMPLATES;
