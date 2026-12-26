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
import { drawFreshItems } from '../../utils/antiRepeatDeck';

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
  const comp = drawFreshItems({
    deckKey: 'mandarin-l11-s1-comp',
    pool: STAGE1_COMPONENT_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
  });
  const poly = drawFreshItems({
    deckKey: 'mandarin-l11-s1-poly',
    pool: STAGE1_POLYPHONE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
  });
  const sim = drawFreshItems({
    deckKey: 'mandarin-l11-s1-sim',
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
  {
    id: 'l11-s2-dash-explain-2',
    category: 'dash_function',
    categoryBadge: '破折號（——）功能診斷',
    focusChip: '三大用法：聲音延長／補充說明／語意轉折',
    prompt: '讀一讀這句揭露塑膠真相的句子，句中的破折號「——」發揮什麼功能？',
    sampleSentence: '海鳥急忙叼回巢裡的「白色蝦子」——竟是一支人類外帶喝湯用過的塑膠湯匙。',
    options: [
      {
        id: 'supplement',
        label: '補充說明',
        subLabel: '緊接在「白色蝦子」後方，說明它的真實物品',
        wrongHint: '',
      },
      {
        id: 'sound_extend',
        label: '聲音延長',
        subLabel: '拉長叫喊或環境聲響',
        wrongHint: '「白色蝦子」是物品名詞而不是喊叫聲喔！看看破折號後面是不是立刻揭開了它的真面目？',
      },
      {
        id: 'list_omit',
        label: '列舉省略',
        subLabel: '省略沒寫完的其他食物名單',
        wrongHint: '列舉省略是刪節號「……」的任務；破折號後面直接說出「白色蝦子」其實是塑膠湯匙喔！',
      },
    ],
    correctOptionId: 'supplement',
    explanation: '破折號緊接在「白色蝦子」後面點破它其實是「塑膠湯匙」，正是清楚有力的「補充說明」用法！',
  },
  {
    id: 'l11-s2-dash-sound-2',
    category: 'dash_function',
    categoryBadge: '破折號（——）功能診斷',
    focusChip: '三大用法：聲音延長／補充說明／語意轉折',
    prompt: '讀一讀這句描寫海岸浪聲的句子，句中破折號「——」表達什麼效果？',
    sampleSentence: '夜深了，海風捲著浪花拍打岸邊：「嘩——嘩——」彷彿輕聲催促人類快快改變。',
    options: [
      {
        id: 'sound_extend',
        label: '聲音延長',
        subLabel: '把海浪拍岸的狀聲詞「嘩」自然拖長',
        wrongHint: '',
      },
      {
        id: 'turn',
        label: '語意轉折',
        subLabel: '前後想法突然來個大反轉',
        wrongHint: '「嘩」是海浪拍打的狀聲詞，這裡沒有前後相反的轉折喔！試著把「嘩——」唸出來感受聲音！',
      },
      {
        id: 'list_omit',
        label: '列舉省略',
        subLabel: '還有許多沒列完的動物名稱',
        wrongHint: '句子裡沒有在列舉多種動物或垃圾清單喔！觀察「嘩——」這個狀聲詞後面的長線！',
      },
    ],
    correctOptionId: 'sound_extend',
    explanation: '在海浪狀聲詞「嘩」後面加上破折號「——」，讓讀者聽見浪潮綿長悠遠的聲音延長感！',
  },
  {
    id: 'l11-s2-dash-turn-2',
    category: 'dash_function',
    categoryBadge: '破折號（——）功能診斷',
    focusChip: '三大用法：聲音延長／補充說明／語意轉折',
    prompt: '讀一讀海豚和海龜游進這片海域的經歷，句中的破折號「——」呈現什麼效果？',
    sampleSentence: '海豚和海龜以為發現了一大片柔美的新海藻——不料游進去卻被漁網死死纏住！',
    options: [
      {
        id: 'turn',
        label: '語意轉折與停頓',
        subLabel: '從原本以為發現海藻，瞬間急轉直下變成受困遇險',
        wrongHint: '',
      },
      {
        id: 'sound_extend',
        label: '聲音延長',
        subLabel: '把某個哭聲或風聲拖長',
        wrongHint: '破折號前面的「新海藻」不是聲音喔！看看前後兩半句是不是從期待一下子反轉成危機！',
      },
      {
        id: 'list_omit',
        label: '列舉省略',
        subLabel: '省略沒寫完的其他海藻種類',
        wrongHint: '句子後面並沒有說「還有好多海藻」，而是用「不料…」急轉成被漁網纏住的驚險真相喔！',
      },
    ],
    correctOptionId: 'turn',
    explanation: '前半句充滿新奇、後半句用「不料…」瞬間急轉為被漁網纏住，破折號成功放大了「語意轉折」張力！',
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
  {
    id: 'l11-s2-phrase-sort',
    category: 'phrase_pattern',
    categoryBadge: '課文短語結構拼裝',
    focusChip: '（疊字副詞）的＋（動詞）＋好多＋（名詞）',
    prompt: '淨灘活動結束前，志工把回收物分門別類排整齊，哪一句最符合課文短語結構？',
    sampleSentence: '結構提示：（AABB 疊字副詞）的 ＋ （動詞） ＋ 好多 ＋ （名詞）',
    options: [
      {
        id: 'careful_sort',
        label: '仔仔細細的分類好多寶特瓶',
        subLabel: '描寫志工細心分類海灘寶特瓶的短語',
        wrongHint: '',
      },
      {
        id: 'fast_sort',
        label: '快速整理整堆瓶子和罐子',
        subLabel: '描寫迅速收好瓶罐的短語',
        wrongHint: '「快速」不是 AABB 疊字副詞，後面也沒有「好多＋名詞」喔！再對照四格結構積木！',
      },
      {
        id: 'bottle_many',
        label: '好多寶特瓶整整齊齊排好',
        subLabel: '描寫寶特瓶排成一列的短語',
        wrongHint: '這張把「好多寶特瓶」移到最前面了！範例順序是先「AABB 疊字副詞＋的」，再「動詞＋好多＋名詞」喔！',
      },
    ],
    correctOptionId: 'careful_sort',
    explanation: '「仔仔細細的（疊字副詞）＋分類（動詞）＋好多＋寶特瓶（名詞）」完全合拍又充滿淨灘成就感！',
  },
  {
    id: 'l11-s2-phrase-poster',
    category: 'phrase_pattern',
    categoryBadge: '課文短語結構拼裝',
    focusChip: '（疊字副詞）的＋（動詞）＋好多＋（名詞）',
    prompt: '班上同學為了提醒全校減塑，合力彩繪海洋海報，哪一句最符合課文短語結構？',
    sampleSentence: '結構提示：（AABB 疊字副詞）的 ＋ （動詞） ＋ 好多 ＋ （名詞）',
    options: [
      {
        id: 'joy_draw',
        label: '高高興興的畫出好多海洋生物',
        subLabel: '描寫同學愉快彩繪海龜與小魚的短語',
        wrongHint: '',
      },
      {
        id: 'pretty_sea',
        label: '五彩繽紛的藍色海洋世界',
        subLabel: '描寫繽紛大海畫面的名詞短語',
        wrongHint: '這張卡少了「AABB 疊字副詞」和「動詞＋好多＋名詞」喔！找找有「畫出好多…」動作的句子！',
      },
      {
        id: 'many_draw',
        label: '畫出非常高興的許多魚兒',
        subLabel: '語序略顯生硬的描寫短語',
        wrongHint: '語序倒過來了！應該把「AABB 疊字副詞＋的」擺最前面，再接「動詞＋好多＋名詞」喔！',
      },
    ],
    correctOptionId: 'joy_draw',
    explanation: '「高高興興的（疊字副詞）＋畫出（動詞）＋好多＋海洋生物（名詞）」結構完整又洋溢溫馨活力！',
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
  {
    id: 'l11-s2-voc-entangle',
    category: 'vocab_context',
    categoryBadge: '課文語詞情境活用',
    focusChip: '紅白相間・異口同聲・輕飄飄・不知情・纏住',
    prompt: '形容廢棄漁網與塑膠繩一圈圈繞緊身體讓海龜動彈不得，空格該填入哪個詞？',
    sampleSentence: '海豚和海龜游進像特別海藻的漂浮團塊，鰭腳卻被破漁網緊緊【？】，怎麼掙扎都逃不出來。',
    options: [
      {
        id: 'entangle',
        label: '纏住',
        subLabel: '被繩網繞緊束縛而無法脫身',
        wrongHint: '',
      },
      {
        id: 'try_fresh',
        label: '嘗鮮',
        subLabel: '品嚐新奇美味的食物',
        wrongHint: '「被破漁網緊緊嘗鮮」完全不合理喔！想想繩子和漁網把鰭腳一圈圈綁緊的動詞！',
      },
      {
        id: 'unanimous',
        label: '異口同聲',
        subLabel: '大家同時說出一樣的話',
        wrongHint: '「異口同聲」是描寫說話一致，不是描寫破漁網把鰭腳繞緊束縛的動作喔！',
      },
    ],
    correctOptionId: 'entangle',
    explanation: '「纏住」精準描寫廢棄漁網與塑膠繩繞緊海洋動物鰭翼的危險處境，提醒我們重視廢棄漁具汙染！',
  },
];

export function generateMandarinL11Stage2Round(
  rng: MandarinL11RngFn = Math.random
): L11Stage2Task[] {
  const dashes = drawFreshItems({
    deckKey: 'mandarin-l11-s2-dash',
    pool: STAGE2_DASH_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
  });
  const phrase = drawFreshItems({
    deckKey: 'mandarin-l11-s2-phrase',
    pool: STAGE2_PHRASE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
  });
  const vocab = drawFreshItems({
    deckKey: 'mandarin-l11-s2-vocab',
    pool: STAGE2_VOCAB_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
  });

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
  {
    kind: 'xray_scan',
    id: 'l11-s3-xray-sunfish-harm',
    animalId: 'sunfish',
    animalName: '翻車魚',
    perceivedFood: '漂在海面上的紅白大水母',
    actualTrash: '紅白條紋塑膠袋',
    harmSummary: '塑膠袋卡在腸胃無法消化，讓翻車魚誤以為吃飽卻漸漸失去體力',
    prompt: '透視鏡進一步掃描翻車魚的肚子！為什麼吞下這種「紅白水母」會讓牠陷入致命危機？',
    options: [
      {
        id: 'clog_stomach',
        label: '塑膠袋無法消化會塞住腸胃，導致翻車魚吃不下真正食物而虛弱',
        detail: '紅白條紋提袋在肚子裡占滿空間又無法分解',
        wrongHint: '',
      },
      {
        id: 'too_spicy',
        label: '因為紅白水母口味太辣，害翻車魚必須一直喝海水解辣',
        detail: '把塑膠垃圾誤當成真的調味食物',
        wrongHint: '這不是真的水母，而是人類市場的塑膠袋！想想塑膠吞進肚子裡能不能被消化？',
      },
      {
        id: 'fly_sky',
        label: '因為吞下後翻車魚會長出翅膀飛上天空',
        detail: '不符合海洋生態與課文真相',
        wrongHint: '塑膠袋可不會讓魚長出翅膀喔！想想看腸胃被無法消化的塑膠袋塞滿會怎樣？',
      },
    ],
    correctOptionId: 'clog_stomach',
    explanation: '紅白塑膠袋進到胃裡完全無法消化，會堵住消化道並害翻車魚吃不下真正營養！',
  },
  {
    kind: 'xray_scan',
    id: 'l11-s3-xray-seabird-chick',
    animalId: 'seabird',
    animalName: '海鳥',
    perceivedFood: '閃著白光的「白色蝦子」',
    actualTrash: '白色塑膠湯匙',
    harmSummary: '鳥媽媽不知情把免洗湯匙餵給雛鳥，造成小鳥胃部塞滿硬塑膠',
    prompt: '透過透視鏡追蹤海鳥媽媽飛回鳥巢！把這支「白色蝦子」餵給雛鳥會造成什麼後果？',
    options: [
      {
        id: 'harm_chicks',
        label: '堅硬的白色塑膠湯匙會塞住雛鳥腸胃，讓小鳥得不到營養甚至受傷',
        detail: '海鳥媽媽一片愛心卻因人類免洗餐具害了寶寶',
        wrongHint: '',
      },
      {
        id: 'grow_faster',
        label: '雛鳥吃下白色湯匙後會獲得滿滿鈣質，三天就學會長途飛行',
        detail: '塑膠沒有任何營養價值，絕不能幫助成長',
        wrongHint: '白色塑膠湯匙是人類外帶免洗餐具，沒有任何營養，反而會傷害脆弱的雛鳥腸胃喔！',
      },
      {
        id: 'build_nest',
        label: '雛鳥會拿這支湯匙自己挖沙子建造海邊沙堡',
        detail: '忽略海鳥是把湯匙誤認成「蝦子」拿來餵食',
        wrongHint: '海鳥把白色塑膠湯匙當成了「白色蝦子」想餵寶寶吃下去喔！想想小鳥吞進硬塑膠會發生什麼事！',
      },
    ],
    correctOptionId: 'harm_chicks',
    explanation: '海鳥媽媽滿懷愛心想餵飽寶寶，卻把外帶白色塑膠湯匙當成蝦子，害雛鳥胃裡塞滿無法消化的塑膠！',
  },
  {
    kind: 'xray_scan',
    id: 'l11-s3-xray-lanternfish-buoyancy',
    animalId: 'lanternfish',
    animalName: '小燈籠魚',
    perceivedFood: '水面漂浮的「好多浮游生物」',
    actualTrash: '塑膠微粒／細碎塑膠',
    harmSummary: '細碎塑膠密度比海水小，吃滿肚子讓牠輕飄飄無法潛回深海',
    prompt: '透視鏡放大觀察小燈籠魚的肚子！為什麼吃下這些「浮游生物」後，牠會哭喊著回不了海底的家？',
    options: [
      {
        id: 'cant_sink',
        label: '肚子裝滿比海水輕的塑膠微粒，讓身體輕飄飄怎麼游都沉不下去',
        detail: '失去下潛能力，被迫困在海面遠離原本的深海棲地',
        wrongHint: '',
      },
      {
        id: 'forgot_way',
        label: '因為吃得太飽不小心忘記回深海的路牌方向',
        detail: '忽略課文關鍵詞「輕飄飄」的物理原因',
        wrongHint: '回想課文描寫：小燈籠魚不是迷路，而是身體變得「輕飄飄」沉不下去喔！為什麼會變輕飄飄呢？',
      },
      {
        id: 'too_heavy',
        label: '因為塑膠微粒像大鐵塊一樣太重，把牠壓在海底動彈不得',
        detail: '與「輕飄飄浮在水面」的現象剛好相反',
        wrongHint: '剛好講反囉！小燈籠魚是浮在水面「沉不下去」才喊想回海底的家喔！',
      },
    ],
    correctOptionId: 'cant_sink',
    explanation: '塑膠微粒比海水輕，塞滿肚子後小燈籠魚變得輕飄飄沉不下去，只能焦急喊著「嗚——我想回家」！',
  },
  {
    kind: 'xray_scan',
    id: 'l11-s3-xray-dolphin-trap',
    animalId: 'dolphin_turtle',
    animalName: '海豚、海龜、海鳥',
    perceivedFood: '飄在海面上的「特別海藻」',
    actualTrash: '廢棄漁網／塑膠繩',
    harmSummary: '廢棄漁網宛如水下隱形陷阱，纏住鰭翼讓動物無法游動與浮出水面換氣',
    prompt: '啟動透視鏡檢查那團「特別海藻」！一旦被它纏住，海豚、海龜與海鳥最迫切的危機是什麼？',
    options: [
      {
        id: 'cannot_breathe',
        label: '身體與鰭翼被繩網緊緊束縛，無法自由游動覓食，甚至難以浮出水面換氣',
        detail: '海豚和海龜都需要浮上海面呼吸空氣，被纏住極度危險',
        wrongHint: '',
      },
      {
        id: 'warm_blanket',
        label: '像披上溫暖的圍巾一樣舒服，剛好幫牠們在冬天保暖',
        detail: '與廢棄漁網緊緊纏住造成勒傷受困的事實完全相反',
        wrongHint: '尼龍漁網越掙扎會勒得越緊，絕不是溫暖圍巾，而是危及性命的危險陷阱喔！',
      },
      {
        id: 'swim_faster',
        label: '能像推進器一樣讓海龜和海豚游得比平常快兩倍',
        detail: '被繩網纏住只會失去游動能力，絕不會游得更快',
        wrongHint: '鰭翼被糾結的漁網綁住會動彈不得喔！想想海豚與海龜沒辦法游動和換氣有多危險！',
      },
    ],
    correctOptionId: 'cannot_breathe',
    explanation: '海豚與海龜需要浮出水面呼吸，被廢棄漁網纏住會無法游動、覓食與換氣，對海洋生物威脅極大！',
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
  {
    kind: 'irony_ending',
    id: 'l11-s3-irony-platter',
    badgeLabel: '反諷比喻解碼',
    quoteText: '不知情的海洋動物遠遠看見海上漂浮著五顏六色的東西，開心以為是一份免費的「美食大拼盤」。',
    prompt: '把五彩塑膠垃圾比喻成「美食大拼盤」，這個反諷描寫最主要想突顯什麼？',
    options: [
      {
        id: 'bright_deadly',
        label: '塑膠垃圾色彩越鮮豔誘人，對分辨不出的海洋動物就越像致命陷阱',
        detail: '反差讓讀者驚覺人類日常五顏六色的包裝在海中多危險',
        wrongHint: '',
      },
      {
        id: 'ocean_buffet',
        label: '說明海洋裡每天都會免費舉辦熱鬧的自助餐派對',
        detail: '把動物的誤認當成了真實美食派對',
        wrongHint: '那片五顏六色其實全是塑膠袋、瓶蓋和免洗湯匙喔！想想色彩鮮豔卻有毒害的反差！',
      },
      {
        id: 'art_island',
        label: '誇讚人類把塑膠垃圾排成很漂亮的海上拼貼藝術品',
        detail: '忽略垃圾對海洋生物造成的傷害',
        wrongHint: '這座島害翻車魚吞袋、小燈籠魚沉不下去，作者可不是在誇讚它是藝術品喔！',
      },
    ],
    correctOptionId: 'bright_deadly',
    explanation: '「美食大拼盤」聽起來越誘人，揭開全是塑膠垃圾的真相時就越令人心疼，反諷力道十足！',
  },
  {
    kind: 'irony_ending',
    id: 'l11-s3-irony-cry',
    badgeLabel: '反諷對比解讀',
    quoteText: '前半段大家異口同聲歡呼「美食島」，後半段小燈籠魚卻哭喊：「嗚——我想回家，回海底的家！」',
    prompt: '把前半段的「歡呼嘗鮮」和後半段的「哭喊想回家」排在一起對照，作者想帶給讀者什麼體會？',
    options: [
      {
        id: 'joy_to_pain',
        label: '用先喜後憂的巨大落差，讓讀者真切感受動物誤食塑膠後的無助與痛心',
        detail: '比起直接責罵人類，動物的眼淚更能喚起大家守護海洋的決心',
        wrongHint: '',
      },
      {
        id: 'fish_homesick',
        label: '只是因為小燈籠魚出來旅遊太久，單純想早點回家睡午覺',
        detail: '忽略牠是因為肚子塞滿塑膠微粒「沉不下去」才焦急哭喊',
        wrongHint: '小燈籠魚不是玩累了想回家，而是誤食塑膠微粒變得輕飄飄、再也沉不回海底的家才焦急大哭喔！',
      },
      {
        id: 'island_fun',
        label: '表示小燈籠魚吃太撐了，開心到唱起歌來',
        detail: '「嗚——」搭配哭喊求救與開心唱歌完全相反',
        wrongHint: '「嗚——我想回家！」是充滿無助的哭喊聲，和前半段歡呼嘗鮮形成強烈的先喜後憂對比喔！',
      },
    ],
    correctOptionId: 'joy_to_pain',
    explanation: '從興奮歡呼到哭喊回家，強烈的「先喜後憂」對比讓讀者感同身受，真正把減塑護海放進心裡！',
  },
];

export function generateMandarinL11Stage3Round(
  rng: MandarinL11RngFn = Math.random
): L11Stage3Task[] {
  const xrays = drawFreshItems({
    deckKey: 'mandarin-l11-s3-xray',
    pool: STAGE3_XRAY_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
  }).map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
  const ironies = drawFreshItems({
    deckKey: 'mandarin-l11-s3-irony',
    pool: STAGE3_IRONY_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
  }).map((task) => ({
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
  {
    kind: 'wave_position',
    id: 'l11-s4-pos-start-2',
    badgeLabel: '順敘法波浪歸位',
    excerptText: '遠遠望去，蔚藍海面上不知何時飄來一座色彩繽紛的大島，吸引好奇的海洋動物紛紛游過來打量。',
    prompt: '這段描寫神祕大島初次現身、引起動物好奇的段落，位在波浪線的哪一個階段？',
    correctNodeId: 'start',
    wrongNodeHints: {
      start: '',
      peak: '這時動物才剛遠遠看見島嶼感到好奇，還沒真正張口大吃特吃喔！找找最起頭的那一站！',
      drop: '此刻還充滿新奇好奇，沒有任何動物誤食或被纏住喔！再看看波浪線最左邊！',
      ending: '星星與浪潮的深沉反思是在全篇最後，島嶼初次現身發生在最開場喔！',
    },
    explanation: '這是第 1 站「開端・驚喜發現」，先讓神秘彩色島登場，勾起動物與讀者的好奇心！',
  },
  {
    kind: 'wave_position',
    id: 'l11-s4-pos-peak-2',
    badgeLabel: '順敘法波浪歸位',
    excerptText: '大家爭先恐後趕來「美食島」嘗鮮，以為這是一場從天而降的免費海味派對，歡樂氣氛到達頂點！',
    prompt: '這段呈現動物們歡呼嘗鮮、情緒達到最高點的橋段，屬於波浪線的哪一個階段？',
    correctNodeId: 'peak',
    wrongNodeHints: {
      start: '「開端」是初見並取名；這裡大家已經湧上前爭先恐後嘗鮮，把歡樂推上高峰囉！',
      peak: '',
      drop: '這時大家還沉浸在「以為是免費派對」的喜悅中，危機還沒爆發喔！找情緒最高點！',
      ending: '結尾是安靜沉思的提問，跟這裡熱鬧嘗鮮的氣氛完全不同喔！',
    },
    explanation: '這是第 2 站「發展・興奮嘗鮮」，刻意把動物的快樂推到最高峰，才能放大後段的衝擊反差！',
  },
  {
    kind: 'wave_position',
    id: 'l11-s4-pos-drop-2',
    badgeLabel: '順敘法波浪歸位',
    excerptText: '歡樂的氣氛突然變調：吃進肚子的竟然消化不了，原以為是海藻的繩網也越纏越緊，動物們驚慌求救！',
    prompt: '原本歡樂的氣氛急轉為驚慌遇險，這段情節位在故事波浪線的哪一個階段？',
    correctNodeId: 'drop',
    wrongNodeHints: {
      start: '開端時大家還興高采烈幫島命名呢！氣氛急轉直下發生在後半段哪一站？',
      peak: '情緒已經從高點往下急墜變成求救遇險，不再是興奮嘗鮮囉！',
      drop: '',
      ending: '動物遇險求救發生在結尾星空反思之前，看看浪線急遽往下降的那個節點！',
    },
    explanation: '這是第 3 站「轉折・誤食遇險」，一口氣戳破「美食島」假象，讓故事由喜轉憂！',
  },
  {
    kind: 'wave_position',
    id: 'l11-s4-pos-ending-2',
    badgeLabel: '順敘法波浪歸位',
    excerptText: '夜幕低垂，海面上依然飄著這座塑膠島，大自然沒有責罵人類，只透過星光與海浪靜靜拋出一個等待解答的問題。',
    prompt: '這段收束全篇、以靜謐提問邀請讀者反思的段落，位在波浪線的哪一個階段？',
    correctNodeId: 'ending',
    wrongNodeHints: {
      start: '開端是白天驚喜發現五彩島，這段已經來到夜晚並拋出留白問題收尾囉！',
      peak: '這裡既沒有大快朵頤也沒有熱鬧歡呼，而是沉靜的結尾反思喔！',
      drop: '動物驚慌掙扎是第 3 站的危機爆發；危機過後由星光與海浪提出反思的是最後一站！',
      ending: '',
    },
    explanation: '這是第 4 站「結尾・留白沉思」，不直接說教，而是讓星光與海浪把思考交給讀者！',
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
  {
    kind: 'turning_point',
    id: 'l11-s4-turn-why-high',
    badgeLabel: '波浪曲線設計巧思',
    highlightNodeId: 'peak',
    contextText: '注意上方波浪線：作者先在第 2 站把動物們的喜悅墊到最高點，第 3 站再一口氣摔落低谷。',
    prompt: '為什麼作者不一開始就直接寫「動物們全都生病受傷」，而要先安排一段「興奮嘗鮮」的高點？',
    options: [
      {
        id: 'amplifies_shock',
        label: '前面描寫越歡樂天真，後面揭開塑膠陷阱時的落差越震撼、越令人心疼',
        detail: '善用「先揚後抑／先喜後憂」讓環保議題深印人心',
        wrongHint: '',
      },
      {
        id: 'more_words',
        label: '只是為了多寫兩頁故事，前半段開心的橋段刪掉也毫無差別',
        detail: '忽略情感鋪陳對故事感染力的重要性',
        wrongHint: '前半段讓讀者看見動物多麼天真不知情，刪掉就會大大減弱後段的震撼與心疼喔！',
      },
      {
        id: 'teach_cooking',
        label: '因為作者想先教大家怎麼料理水母和白蝦',
        detail: '偏離童話反諷環保的寫作核心',
        wrongHint: '這是一篇呼籲減塑護海的反諷童話，絕不是食譜教學喔！想想情緒高低落差的效果！',
      },
    ],
    correctOptionId: 'amplifies_shock',
    explanation: '先將天真喜悅推上波峰，再墜入誤食塑膠的波谷，這種先喜後憂的反差能讓讀者久久難忘！',
  },
  {
    kind: 'turning_point',
    id: 'l11-s4-turn-clues',
    badgeLabel: '線索層層推進',
    highlightNodeId: 'drop',
    contextText: '從翻車魚吞袋、海鳥叼湯匙，到小燈籠魚哭喊、海豚海龜被漁網纏住，受害動物越來越多。',
    prompt: '作者依序寫出四種不同海洋生物的遭遇，這樣層層推進的寫法有什麼效果？',
    options: [
      {
        id: 'wide_impact',
        label: '呈現從天空海鳥、海面海龜到深海魚全都受害，說明海洋塑膠危機影響範圍極廣',
        detail: '多視角串聯，讓讀者看清這不是單一動物的意外而是整個大海的危機',
        wrongHint: '',
      },
      {
        id: 'animal_zoo',
        label: '只是想背誦一份海洋生物點名表，跟塑膠垃圾沒有關聯',
        detail: '忽略每種動物都對應一種常見的人類塑膠垃圾',
        wrongHint: '仔細對照：每種動物都遇上不同的人類垃圾（塑膠袋、湯匙、微粒、漁網），這是在突顯什麼呢？',
      },
      {
        id: 'only_fish',
        label: '證明只有小燈籠魚會受到塑膠影響，其他動物都安然無恙',
        detail: '與翻車魚、海鳥、海豚和海龜全都遇險的情節矛盾',
        wrongHint: '不只是小燈籠魚，翻車魚、海鳥、海豚與海龜全都受害了！作者正是要呈現影響有多全面喔！',
      },
    ],
    correctOptionId: 'wide_impact',
    explanation: '從海面到深海、從魚類到海鳥海龜，層層展現塑膠垃圾對整個海洋生態系的廣泛衝擊！',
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
  {
    kind: 'genre_compare',
    id: 'l11-s4-cmp-threat',
    badgeLabel: 'L10 vs. L11 海洋危機對照',
    highlightNodeId: 'drop',
    contextText: 'L10 聚焦於珊瑚礁面臨的危機，L11 則聚焦於海上「美食島」帶來的威脅。',
    prompt: '比較兩課描寫的海洋危機焦點，哪一項整理最準確？',
    options: [
      {
        id: 'bleach_vs_plastic',
        label: 'L10 聚焦海溫過高造成的珊瑚白化與過度捕撈；L11 聚焦一次性塑膠垃圾與廢棄漁網造成的誤食纏繞',
        detail: '兩課合起來讓我們更全面看見大海正承受的多重威脅',
        wrongHint: '',
      },
      {
        id: 'both_volcano',
        label: 'L10 與 L11 都是在介紹海底火山爆發和海嘯怎麼形成',
        detail: '兩課皆未以火山爆發為主題',
        wrongHint: '回憶兩課內容：L10 講珊瑚白化與四條規範，L11 講塑膠袋、湯匙、微粒與漁網喔！',
      },
      {
        id: 'no_human_role',
        label: '兩課都指出海洋危機純粹是魚類自己造成，跟人類行為完全無關',
        detail: '與兩課呼籲人類改變習慣的主旨相反',
        wrongHint: '不論是全球暖化、化學防晒還是塑膠袋與湯匙，背後都與人類活動息息相關喔！',
      },
    ],
    correctOptionId: 'bleach_vs_plastic',
    explanation: 'L10 談珊瑚白化與護海守則，L11 談海洋塑膠垃圾與源頭減塑，兩課聯手拼出完整的護海拼圖！',
  },
  {
    kind: 'genre_compare',
    id: 'l11-s4-cmp-narrator',
    badgeLabel: 'L10 vs. L11 敘述視角對照',
    highlightNodeId: 'start',
    contextText: '讀 L10 時感覺像聽自然老師娓娓解說；讀 L11 時卻像跟著翻車魚、小燈籠魚一起在海裡游泳！',
    prompt: '造成這種閱讀感受大不同的關鍵原因，是因為兩課使用了哪種不同的敘述視角？',
    options: [
      {
        id: 'objective_vs_animal',
        label: 'L10 用客觀冷靜的科普解說視角；L11 用擬人化的海洋動物視角講故事',
        detail: '前者幫助讀者快速吸收知識，後者帶領讀者走進動物內心產生共鳴',
        wrongHint: '',
      },
      {
        id: 'both_first_person_kid',
        label: 'L10 和 L11 都是用「我放學忘記帶傘」的小學生第一人稱寫成',
        detail: '那是 L8《平凡的大俠》的敘述視角',
        wrongHint: '忘記帶傘躲在騎樓是 L8 喔！回想 L10 客觀介紹珊瑚蟲，L11 讓小燈籠魚和星星開口說話！',
      },
      {
        id: 'l11_dictionary',
        label: 'L11 像字典一樣一條條列出定義，完全沒有任何故事情節或對話',
        detail: 'L11 有生動的角色對話「嗚——我想回家！」與完整故事波浪線',
        wrongHint: 'L11 可是有翻車魚、海鳥、小燈籠魚哭喊與星星提問的生動故事喔！再對照看看哪個說法才正確！',
      },
    ],
    correctOptionId: 'objective_vs_animal',
    explanation: '客觀科普（L10）讓人懂知識，擬人動物故事（L11）讓人動真情，兩者互補效果加倍！',
  },
  {
    kind: 'genre_compare',
    id: 'l11-s4-cmp-action',
    badgeLabel: 'L10 vs. L11 行動實踐串聯',
    highlightNodeId: 'ending',
    contextText: '如果把 L10 的「四條海洋活動規範」和 L11 的「源頭減塑」合併成一份班級護海公約，應該怎麼寫？',
    prompt: '下列哪一份合併公約同時照顧到 L10 珊瑚礁與 L11 美食島兩大課題？',
    options: [
      {
        id: 'combined_pact',
        label: '日常自備環保杯袋餐具減塑、去海邊擦海洋友善防晒且不採集不留垃圾',
        detail: '從陸地減塑到海邊規範全面守護珊瑚礁與海洋動物',
        wrongHint: '',
      },
      {
        id: 'only_buy_fish',
        label: '去海邊時多買珊瑚飾品回家，並天天拿新的紅白塑膠袋裝早餐',
        detail: '同時違反了 L10 規範與 L11 減塑精神',
        wrongHint: '買珊瑚飾品違反 L10 第 2 條規範，多拿紅白塑膠袋又會助長 L11 的美食島危機喔！',
      },
      {
        id: 'ignore_land',
        label: '只要出國浮潛才要管環保，平常在學校可以隨意浪費免洗湯匙',
        detail: '忽略了 L11 白色塑膠湯匙正是從日常流向大海的',
        wrongHint: '平常少用一支免洗湯匙、自備環保袋，就是兩課共同強調的日常護海力量喔！',
      },
    ],
    correctOptionId: 'combined_pact',
    explanation: '把日常源頭減塑（L11）和海邊四條規範（L10）合體落實，就是最全能的四年級海洋守護隊！',
  },
];

export function generateMandarinL11Stage4Round(
  rng: MandarinL11RngFn = Math.random
): L11Stage4Task[] {
  const wavePositions = drawFreshItems({
    deckKey: 'mandarin-l11-s4-wave',
    pool: STAGE4_WAVE_POS_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
  });
  const turning = drawFreshItems({
    deckKey: 'mandarin-l11-s4-turning',
    pool: STAGE4_TURNING_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
  }).map((t) => ({
    ...t,
    options: shuffleWithoutOriginalOrder(t.options, rng, (o) => o.id),
  }));
  const compare = drawFreshItems({
    deckKey: 'mandarin-l11-s4-compare',
    pool: STAGE4_COMPARE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
  }).map((t) => ({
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
  {
    templateId: 'l11_seabird_spoon_chain',
    chainBadge: '海鳥育雛骨牌',
    chainTitle: '排出外帶白色湯匙如何危害海鳥寶寶，以及自備餐具如何改寫結局的 4 步因果鏈！',
    orderedSteps: [
      {
        id: 'sb-1',
        text: '外帶飲料與點心附贈的白色塑膠湯匙隨手丟棄，隨雨水與河川漂流至海面',
      },
      {
        id: 'sb-2',
        text: '飛過海面的海鳥媽媽誤把白色塑膠湯匙看成美味白蝦，開心地叼回鳥巢',
      },
      {
        id: 'sb-3',
        text: '海鳥寶寶吞下堅硬的塑膠湯匙後無法消化，腸胃塞滿卻得不到任何營養',
      },
      {
        id: 'sb-4',
        text: '人類養成自備環保餐具、婉拒免洗湯匙的習慣，讓海鳥安心叼回真正的小魚蝦',
      },
    ],
    slotHints: [
      '第 1 步是「陸地起點」：先想想那支白色塑膠湯匙是怎麼進入大海的？',
      '第 2 步是「空中誤認」：海鳥媽媽飛過海面時把白色湯匙誤認成什麼而叼回巢？',
      '第 3 步是「雛鳥遇險」：小寶寶吃進塑膠湯匙後身體發生了什麼問題？',
      '第 4 步是「源頭改變」：我們平常少拿免洗湯匙能帶來什麼溫暖結局？',
    ],
    summaryText:
      '免洗湯匙流入大海 ➔ 海鳥誤當白蝦叼回巢 ➔ 雛鳥誤食無法消化 ➔ 自備餐具減塑守護海鳥家園！',
  },
  {
    templateId: 'l11_sunfish_bag_chain',
    chainBadge: '翻車魚減袋骨牌',
    chainTitle: '排出紅白塑膠袋如何成為翻車魚的致命陷阱，以及自備環保袋如何扭轉危機的 4 步因果鏈！',
    orderedSteps: [
      {
        id: 'sf-1',
        text: '市場常見的紅白條紋塑膠袋未回收妥善處理，被強風吹入水溝漂進大海',
      },
      {
        id: 'sf-2',
        text: '塑膠袋隨海流鼓起飄浮，外型神似紅白相間的大水母，吸引翻車魚游近',
      },
      {
        id: 'sf-3',
        text: '翻車魚張口吞下後塑膠袋卡住消化道無法分解，導致體力日漸虛弱',
      },
      {
        id: 'sf-4',
        text: '大家買菜購物自備布袋與提籃，大海少了漂浮塑膠袋、翻車魚安心覓食',
      },
    ],
    slotHints: [
      '第 1 步是「塑膠入海」：紅白塑膠袋一開始是怎麼離開陸地進到大海的？',
      '第 2 步是「水中偽裝」：塑膠袋在海流中漂浮起來像什麼，吸引翻車魚靠近？',
      '第 3 步是「誤食受困」：翻車魚吞下這個假水母後造成什麼傷害？',
      '第 4 步是「源頭解方」：大家購物自備環保袋後，海洋恢復了什麼模樣？',
    ],
    summaryText:
      '紅白塑膠袋吹入大海 ➔ 水中飄浮酷似水母 ➔ 翻車魚誤吞堵住腸胃 ➔ 自備環保袋守護海洋生命！',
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
  {
    templateId: 'l11_court_microplastic_dissolve',
    caseBadge: '海域矛盾法庭',
    caseTitle: '海洋科學小組：塑膠漂進大海後，幾天內到底會不會自然溶化消失？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '海洋化驗室',
        badgeText: '檢驗紀錄',
        text: '塑膠在海水中極難自然分解，日晒海浪只會讓它碎裂成大量細小塑膠微粒並長期漂浮。',
      },
      {
        id: 'clue-b',
        speaker: '碼頭茶座筆記',
        badgeText: '見聞摘要',
        text: '塑膠泡進含鹽海水裡只要短短幾天就會像餅乾一樣徹底溶化消失，不會留下任何碎片。',
      },
      {
        id: 'clue-c',
        speaker: '海鳥觀測站',
        badgeText: '巢區紀錄',
        text: '研究人員在海鳥巢穴附近發現數支被叼回的白色免洗塑膠湯匙。',
      },
      {
        id: 'clue-d',
        speaker: '沿岸巡守組',
        badgeText: '巡邏日誌',
        text: '洋流容易將漂浮在海面的各類塑膠集中帶往特定海域匯聚。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張指出塑膠在海中極難分解只會碎成微粒長期漂浮，另一張卻說泡海水幾天就會徹底溶化不留碎片，兩張直接衝突！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為洋流絕對不會搬運海面漂浮物，所以沿岸巡守組的日誌不成立。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為海鳥從來不會在海面覓食，所以海鳥觀測站寫反了。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '檢驗紀錄證實塑膠在海中極難自然分解並會碎裂成塑膠微粒，不可能短短幾天就在海水裡溶化消失！',
  },
  {
    templateId: 'l11_court_lanternfish_return',
    caseBadge: '海域矛盾法庭',
    caseTitle: '深海追蹤站：誤食塑膠微粒的小燈籠魚，到底能不能輕鬆游回深海？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '深海潛艇日誌',
        badgeText: '水下紀錄',
        text: '小燈籠魚肚子塞滿比海水輕的塑膠微粒後，整條魚輕飄飄浮在水面，怎麼努力都沉不回深海。',
      },
      {
        id: 'clue-b',
        speaker: '海面航行筆記',
        badgeText: '航海摘要',
        text: '小燈籠魚吃下大量塑膠微粒後身體變得格外沉重，立刻一頭潛回最深的海底安穩睡覺。',
      },
      {
        id: 'clue-c',
        speaker: '漁港回收站',
        badgeText: '清運紀錄',
        text: '本季推動廢棄漁網集中回收再利用，減少海龜與海豚在水下被纏繞的風險。',
      },
      {
        id: 'clue-d',
        speaker: '學校故事社',
        badgeText: '閱讀筆記',
        text: '《美食島》在故事結尾安排星星閃爍發問、浪潮拍打海岸，邀請讀者反思減塑行動。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張記錄小燈籠魚吃滿塑膠微粒後輕飄飄沉不回深海，另一張卻說牠變得很重且立刻潛回海底，兩張互相矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為回收廢棄漁網會讓海龜更容易被纏住，所以漁港回收站紀錄有矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為《美食島》的結局沒有出現星星和浪潮，所以閱讀筆記不正確。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '塑膠微粒比海水輕，誤食後會讓小燈籠魚輕飄飄浮在水面沉不下去，因此才焦急哭喊「嗚——我想回家」！',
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
  {
    kind: 'ocean_myth',
    id: 'l11-s5-myth-smart-animals',
    badgeLabel: '海洋減塑迷思抓錯',
    statementQuote:
      '有人說：「海洋動物眼睛很雪亮，牠們天生就能分辨塑膠袋和真水母，所以海裡有垃圾也不會誤食！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！紅白塑膠袋漂在水中酷似水母、微粒像浮游生物，不知情的動物根本難以分辨才頻頻誤食！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為所有海洋動物全都閉著眼睛游泳，什麼東西都看不到。',
        wrongHint: '海洋動物看得到形狀與顏色，只是塑膠在水中太像水母、白蝦和浮游生物了喔！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！翻車魚和海鳥從來不會吃錯任何人類丟掉的塑膠用品。',
        wrongHint: '回想《美食島》裡的翻車魚、海鳥與小燈籠魚，牠們全都誤把塑膠當成美味食物喔！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '塑膠在海中漂浮時與天然食物極為相似，海洋動物無辜又不知情，唯有減少垃圾入海才能保護牠們！',
  },
  {
    kind: 'ocean_myth',
    id: 'l11-s5-myth-title-real',
    badgeLabel: '海洋減塑迷思抓錯',
    statementQuote:
      '有人讀完標題就說：「這課取名叫《美食島》，代表大海裡真的誕生了一座營養豐富的新島嶼，動物住得很幸福！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！作者運用「反諷」寫法，用甜美的《美食島》名稱反襯它其實是危害海洋生物的致命垃圾島！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為課文講的是陸地上的水果島，跟海洋一點關係都沒有。',
        wrongHint: '課文確實寫的是海上的島嶼，但這座島其實是由塑膠垃圾聚集成的喔！想想「反諷」的用意！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！小燈籠魚吃完島上的食物後開心到唱起歌來不想回家。',
        wrongHint: '小燈籠魚是吃滿塑膠微粒輕飄飄沉不下去，急得大喊「嗚——我想回家！」喔！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '《美食島》是高度反諷的標題，用先喜後憂的反差揭開海洋塑膠垃圾危機的殘酷真相！',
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
  {
    kind: 'evidence_deduction',
    id: 'l11-s5-ded-sunfish',
    badgeLabel: '海底檔案線索推理',
    prompt: '根據三條水下巡檢線索，排除不吻合的卡片，找出唯一對應的海洋危機檔案！',
    clues: [
      '線索一：這項人類垃圾有著鮮明的「紅白相間」條紋外觀。',
      '線索二：它不是細碎的塑膠微粒，也不是會纏住鰭腳的成團漁網。',
      '線索三：它在海流裡鼓起飄動像極了大水母，被這種大型海魚一口吞下。',
    ],
    cards: [
      {
        id: 'c-sunfish',
        title: '翻車魚 × 紅白塑膠袋',
        subtitle: '誤把水中飄動的紅白條紋塑膠袋當大水母吞下',
        wrongHint: '',
      },
      {
        id: 'c-lantern',
        title: '小燈籠魚 × 塑膠微粒',
        subtitle: '誤食細碎塑膠微粒變得輕飄飄',
        wrongHint: '線索二排除了細碎塑膠微粒，線索一也點名「紅白相間」條紋外觀喔！',
      },
      {
        id: 'c-seabird',
        title: '海鳥 × 白色塑膠湯匙',
        subtitle: '叼走純白免洗湯匙當白蝦',
        wrongHint: '白色湯匙沒有紅白條紋，而且海鳥不是大型海魚喔！再對照三條線索！',
      },
      {
        id: 'c-turtle',
        title: '海龜 × 廢棄漁網',
        subtitle: '被水中成團廢棄漁網纏住',
        wrongHint: '線索二明確排除了成團廢棄漁網喔！找找有著「紅白相間」條紋像水母的檔案！',
      },
    ],
    correctCardId: 'c-sunfish',
    explanation: '紅白相間條紋＋水中像大水母＋大型海魚誤吞，三條線索完美指向「翻車魚 × 紅白塑膠袋」！',
  },
  {
    kind: 'evidence_deduction',
    id: 'l11-s5-ded-entangle',
    badgeLabel: '海底檔案線索推理',
    prompt: '對照三條海域救援線索，先排除不合的卡片，鎖定唯一吻合的檔案卡！',
    clues: [
      '線索一：這項垃圾既不是市場提袋，也不是外帶免洗湯匙。',
      '線索二：它糾結成團漂在水中，被動物誤以為是一大片「特別的海藻」。',
      '線索三：它不是靠被吃進肚子害人，而是靠緊緊「纏住」海豚與海龜的身體造成危險。',
    ],
    cards: [
      {
        id: 'c-dolphin-turtle',
        title: '海豚、海龜 × 廢棄漁網',
        subtitle: '游進酷似特別海藻的廢棄漁網與塑膠繩而被緊緊纏住',
        wrongHint: '',
      },
      {
        id: 'c-sunfish',
        title: '翻車魚 × 紅白塑膠袋',
        subtitle: '吞下貌似紅白水母的市場塑膠提袋',
        wrongHint: '線索一排除了市場提袋，線索三也強調是「纏住」而非吃進肚子喔！',
      },
      {
        id: 'c-seabird',
        title: '海鳥 × 白色塑膠湯匙',
        subtitle: '誤叼白色免洗湯匙回巢餵寶寶',
        wrongHint: '線索一已經排除了外帶免洗湯匙，看看哪張卡寫著像海藻又會纏住身體！',
      },
      {
        id: 'c-lantern',
        title: '小燈籠魚 × 塑膠微粒',
        subtitle: '吃進細碎塑膠微粒而沉不回深海',
        wrongHint: '小燈籠魚是吃進塑膠微粒才沉不下去，不是被像海藻的繩網纏住喔！',
      },
    ],
    correctCardId: 'c-dolphin-turtle',
    explanation: '像特別海藻＋非提袋湯匙＋緊緊纏住海豚與海龜，三條線索精準鎖定「海豚、海龜 × 廢棄漁網」！',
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
  {
    id: 'l11-s5-dec-market',
    badgeLabel: '源頭減塑行動思辨',
    scenario: '陪阿嬤去傳統市場買菜，攤販阿姨熱心地每樣青菜、水果都套上一個紅白條紋塑膠袋。',
    prompt: '你想用溫柔有禮貌的方式幫翻車魚少一個「紅白水母」陷阱，怎麼做最合適？',
    options: [
      {
        id: 'bring_basket',
        label: '主動遞出和阿嬤帶來的菜籃與布袋，笑著說「阿姨謝謝，我們放進同一個環保袋就好！」',
        detail: '禮貌溝通又能一次省下五六個紅白條紋塑膠袋',
        wrongHint: '',
      },
      {
        id: 'take_all_bags',
        label: '覺得不要白不要，還多討十個空紅白塑膠袋回家揉一揉丟垃圾桶',
        detail: '浪費資源並增加紅白塑膠袋流向環境的機會',
        wrongHint: '紅白條紋塑膠袋最容易被翻車魚誤認成水母喔！主動使用菜籃和布袋就能從源頭減量！',
      },
      {
        id: 'drop_on_street',
        label: '提不動就把其中兩袋裝滿蔬果的塑膠袋直接留在市場水溝蓋旁',
        detail: '塑膠袋卡在水溝旁遇到大雨就會被沖入河川大海',
        wrongHint: '水溝是通往河川與大海的捷徑，千萬不能把塑膠袋留在水溝旁喔！',
      },
    ],
    correctOptionId: 'bring_basket',
    explanation: '逛市場帶上菜籃與布袋、禮貌請攤販少套幾個紅白塑膠袋，一趟買菜就能替大海省下好多塑膠！',
  },
  {
    id: 'l11-s5-dec-party',
    badgeLabel: '源頭減塑行動思辨',
    scenario: '學期末班上要舉辦同樂會吃點心喝果汁，同學提議去大賣場買整箱免洗塑膠杯和塑膠湯匙。',
    prompt: '身為讀完《美食島》的減塑小隊長，你會提出哪一項更好的點子？',
    options: [
      {
        id: 'class_reusable',
        label: '邀請全班同學用自己每天帶來學校的餐碗、水壺和環保湯匙，享受零免洗垃圾的同樂會',
        detail: '不花多餘的錢又能直接省下幾十套免洗杯具與湯匙',
        wrongHint: '',
      },
      {
        id: 'buy_more_spoons',
        label: '提議每人發三支白色塑膠湯匙，吃一口布丁就換一支新的比較氣派',
        detail: '一次製造近百支廢棄白色塑膠湯匙',
        wrongHint: '想想海鳥媽媽叼回巢的「白色蝦子」就是免洗湯匙喔！全班用自己的餐具就能省下近百支塑膠湯匙！',
      },
      {
        id: 'cancel_fun',
        label: '要求老師永遠取消所有同樂會，大家只能面壁看海報',
        detail: '環保不代表不能開心生活，善用重複使用餐具就能兼顧樂趣',
        wrongHint: '其實只要大家帶自己的水壺和餐碗，就能既開開心心辦同樂會，又完全不製造免洗塑膠垃圾喔！',
      },
    ],
    correctOptionId: 'class_reusable',
    explanation: '善用同學本來就有的餐碗、水壺與環保湯匙，同樂會一樣熱鬧好玩，還能真正落實無塑校園！',
  },
  {
    id: 'l11-s5-dec-stars-answer',
    badgeLabel: '回答星星的提問',
    scenario: '課文結尾星星問：「這座島，什麼時候才會消失呢？」老師請大家寫下屬於四年級小學生的「真實答案」。',
    prompt: '哪一份承諾既務實可行，又最能回應星星與浪潮的溫柔期盼？',
    options: [
      {
        id: 'daily_habit',
        label: '從今天起自備水壺餐具、做好分類回收，並把《美食島》的故事分享給家人朋友一起減塑',
        detail: '先從自己日常做起，再把減塑理念擴散給身邊的人',
        wrongHint: '',
      },
      {
        id: 'wait_magic',
        label: '什麼都不用改，每天對著天空許願等外星人來把垃圾島變不見',
        detail: '把責任交給幻想而沒有實際行動',
        wrongHint: '星星把問題留給了現實世界的我們！垃圾島不會靠魔法消失，必須靠人類一步步減塑改變喔！',
      },
      {
        id: 'blame_animals',
        label: '寫信叫海裡的魚和海鳥以後張大眼睛看清楚，不要自己亂吃塑膠',
        detail: '海洋動物本就不認識人類塑膠，源頭責任在人類自己',
        wrongHint: '動物看不懂人類發明的塑膠垃圾，真正該改變習慣減少塑膠入海的是我們人類自己喔！',
      },
    ],
    correctOptionId: 'daily_habit',
    explanation: '從自身減塑做起、再邀家人朋友一起行動，當越來越多人響應，這座海上垃圾島終有一天會真正消失！',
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
    const [tpl] = drawFreshItems({
      deckKey: 'mandarin-l11-s5-cd',
      pool,
      getId: (t) => t.templateId,
      count: 1,
      rng,
    });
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
    const [tpl] = drawFreshItems({
      deckKey: 'mandarin-l11-s5-cc',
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
    const [raw] = drawFreshItems({
      deckKey: 'mandarin-l11-s5-myth',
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
      deckKey: 'mandarin-l11-s5-deduction',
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

  // Step 2: 日常源頭減塑行動思辨
  const [rawDec] = drawFreshItems({
    deckKey: 'mandarin-l11-s5-decision',
    pool: STAGE5_DECISION_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
  });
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
