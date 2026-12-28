/**
 * 翰林四下國語第 2 課《綠色魔法學校》（作者：黃惠鈴・記敘與說明導覽，配合統整活動一）純邏輯引擎
 * - 零 React 依賴、零語音朗讀依賴、零紅叉、零斜線分數
 * - 所有 drawFreshItems 皆指定 semesterId: 'g4s2'，且每一抽題子池皆滿足 pool.length >= count * 2，
 *   數學保證相鄰兩輪 0 重複
 * - 第 5 關直接輸出共用思維元件（CausalDominoGame 因果骨牌 ＋ ContradictionCourtGame 矛盾法庭）題型資料，
 *   所有矛盾法庭標籤完全中性不破梗，並通過 verifyUniqueContradictionWitness 雙見證世界唯一衝突對驗證
 */

import {
  buildShuffledCausalDominoQuestion,
  buildShuffledContradictionQuestion,
  pickNextCausalPoolKinds,
  shuffleNotMatchingOrder,
  verifyUniqueContradictionWitness,
  type CausalDominoQuestion,
  type CausalStage5PoolOptions,
  type CausalThinkingGameKind,
  type ClueLetterCode,
  type ContradictionCourtQuestion,
} from '../../components/thinking/thinkingGamesEngine';
import { drawFreshItems } from '../../utils/antiRepeatDeck';
import type { Mandarin4bL02MisconceptionTag } from './data/misconceptions';

export type Mandarin4bL02RngFn = () => number;

const G4S2_SEMESTER = 'g4s2' as const;

/* ============================================================================
 * 通用工具：受控防原序洗牌與作答回饋型別
 * ========================================================================== */

export function shuffleWithoutOriginalOrder<T>(
  items: readonly T[],
  rng: Mandarin4bL02RngFn = Math.random,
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

export interface Mandarin4bL02EvalResult {
  passed: boolean;
  feedback: string;
}

/* ============================================================================
 * 第 1 關｜形近字＆多音字建築師站（3 子池各 4 題＝12 題，每輪抽 4 題）
 * ========================================================================== */

export type L02Stage1Category = 'similar_char' | 'component_form' | 'polyphone';

export interface L02Stage1Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L02Stage1Task {
  id: string;
  category: L02Stage1Category;
  categoryBadge: string;
  pairChip: string;
  prompt: string;
  sentenceBefore: string;
  blankLabel: string;
  sentenceAfter: string;
  options: L02Stage1Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL02MisconceptionTag;
}

const STAGE1_SIMILAR_CHAR_POOL: readonly L02Stage1Task[] = [
  {
    id: 'l02-s1-sim-ting',
    category: 'similar_char',
    categoryBadge: '形近字部首辨析',
    pairChip: '廳 vs. 聽 vs. 廷',
    prompt: '形容綠色魔法學校裡寬敞、可容納許多人集會的室內大空間，空格該選哪個字？',
    sentenceBefore: '走進綠色魔法學校寬敞的會議大',
    blankLabel: '？',
    sentenceAfter: '，沒開冷氣竟然也覺得清涼舒爽。',
    options: [
      {
        id: 'ting-hall',
        label: '廳',
        subLabel: '广部・半包圍結構',
        wrongHint: '',
      },
      {
        id: 'ting-listen',
        label: '聽',
        subLabel: '耳部・左右結構',
        wrongHint: '這個字是耳部，用來表示用耳朵接收聲音；句子形容寬敞的室內大空間，要找與房屋有關的部首喔！',
      },
      {
        id: 'ting-court',
        label: '廷',
        subLabel: '廴部・半包圍結構',
        wrongHint: '「廷」多用在「朝廷、宮廷」，現代建築裡的寬敞會議空間要用广部那一字喔！',
      },
    ],
    correctOptionId: 'ting-hall',
    explanation: '「廳」是广部，指寬敞的房屋空間（如大廳、會議廳）；「聽」是耳部，指聆聽導覽！',
    misconceptionTag: 'md_4b_l02_similar_char',
  },
  {
    id: 'l02-s1-sim-zhu',
    category: 'similar_char',
    categoryBadge: '形近字部首辨析',
    pairChip: '築 vs. 筑 vs. 笛',
    prompt: '稱讚綠色魔法學校是一座結合自然與科技的綠建「？」，空格該填入哪個字？',
    sentenceBefore: '這座藏身在茂密樹林間的綠建',
    blankLabel: '？',
    sentenceAfter: '，處處展現節約能源的巧思。',
    options: [
      {
        id: 'zhu-build',
        label: '築',
        subLabel: '竹部・下方為「木」',
        wrongHint: '',
      },
      {
        id: 'zhu-instrument',
        label: '筑',
        subLabel: '竹部・下方為「巩」',
        wrongHint: '「筑」指古代弦樂器或地名簡稱；表示興建房屋的「建＿＿」，下方要有表示建材的「木」喔！',
      },
      {
        id: 'di-flute',
        label: '笛',
        subLabel: '竹部・下方為「由」',
        wrongHint: '「笛」是吹奏樂器（如長笛），和房屋興造無關喔！找找下方帶有「木」的建造用字！',
      },
    ],
    correctOptionId: 'zhu-build',
    explanation: '「築」下方有「木」，古代蓋房子需要木料與夯土，因此「建築、構築」都寫作「築」！',
    misconceptionTag: 'md_4b_l02_similar_char',
  },
  {
    id: 'l02-s1-sim-ye',
    category: 'similar_char',
    categoryBadge: '形近字部首辨析',
    pairChip: '葉 vs. 業 vs. 頁',
    prompt: '形容室內低處由多片薄板排列而成、能讓涼風吹進來的百「？」通風門，該選哪個字？',
    sentenceBefore: '戶外的清涼微風正透過低處的百',
    blankLabel: '？',
    sentenceAfter: '通風門，源源不絕地吹進室內。',
    options: [
      {
        id: 'ye-leaf',
        label: '葉',
        subLabel: '艸部・上下結構',
        wrongHint: '',
      },
      {
        id: 'ye-work',
        label: '業',
        subLabel: '木部・上下結構',
        wrongHint: '「業」用在「作業、事業」，不是形容像樹葉般一片片排列的通風門喔！看看艸部那一張！',
      },
      {
        id: 'ye-page',
        label: '頁',
        subLabel: '頁部・上下結構',
        wrongHint: '「頁」指書本紙張的一面（如一頁書），像樹葉般層疊可調角度的窗門要用艸部字喔！',
      },
    ],
    correctOptionId: 'ye-leaf',
    explanation: '「百葉通風門、百葉窗」因構造像一片片整齊排列的葉片而得名，所以要用艸部的「葉」！',
    misconceptionTag: 'md_4b_l02_similar_char',
  },
  {
    id: 'l02-s1-sim-xuan',
    category: 'similar_char',
    categoryBadge: '形近字部首辨析',
    pairChip: '炫 vs. 眩 vs. 弦',
    prompt: '形容陽光灑在五彩繽紛的空中花園與屋頂構造上，光彩「？」麗耀眼，該選哪個字？',
    sentenceBefore: '屋頂空中花園在藍天下綻放',
    blankLabel: '？',
    sentenceAfter: '麗光彩，讓人忍不住連聲讚嘆。',
    options: [
      {
        id: 'xuan-fire',
        label: '炫',
        subLabel: '火部・左右結構',
        wrongHint: '',
      },
      {
        id: 'xuan-eye',
        label: '眩',
        subLabel: '目部・左右結構',
        wrongHint: '這個字是目部，用在「頭昏目眩、暈眩」形容眼睛發暈；形容光彩耀眼要選火部喔！',
      },
      {
        id: 'xian-bow',
        label: '弦',
        subLabel: '弓部・左右結構',
        wrongHint: '「弦」是弓部，指琴弦或弓弦，讀音和字義都與光彩耀眼不同喔！再看部首線索！',
      },
    ],
    correctOptionId: 'xuan-fire',
    explanation: '「炫」從火部，與火光耀眼有關（如炫麗、炫目）；「眩」從目部，才是指眼睛昏花（暈眩）！',
    misconceptionTag: 'md_4b_l02_similar_char',
  },
];

const STAGE1_COMPONENT_POOL: readonly L02Stage1Task[] = [
  {
    id: 'l02-s1-comp-shan',
    category: 'component_form',
    categoryBadge: '相近部件字形辨識',
    pairChip: '扇（戶＋羽）vs. 扁（戶＋冊）',
    prompt: '量詞「一『？』通風門」用來計算門窗數量，空格應填入哪一個字形？',
    sentenceBefore: '導覽員輕輕推開這',
    blankLabel: '？',
    sentenceAfter: '百葉通風門，請大家伸手感受自然涼風。',
    options: [
      {
        id: 'shan-door',
        label: '扇',
        subLabel: '戶部・內部為「羽」',
        wrongHint: '',
      },
      {
        id: 'bian-flat',
        label: '扁',
        subLabel: '戶部・內部為「冊」',
        wrongHint: '「扁」裡面是「冊」，形容物體又平又薄（如扁平），不是計算門窗的量詞喔！再看裡面的部件！',
      },
      {
        id: 'pian-lean',
        label: '偏',
        subLabel: '人部・右側為「扁」',
        wrongHint: '「偏」是人部，表示傾斜或偏向（如偏心），不能用來計算一「＿＿」門喔！',
      },
    ],
    correctOptionId: 'shan-door',
    explanation: '「扇」由「戶（門戶）」與「羽」組成，既可當門窗量詞（一扇門），也指風扇、扇葉！',
    misconceptionTag: 'md_4b_l02_component_form',
  },
  {
    id: 'l02-s1-comp-liang',
    category: 'component_form',
    categoryBadge: '相近部件字形辨識',
    pairChip: '涼（冫部）vs. 諒（言部）vs. 晾（日部）',
    prompt: '描寫走進綠色魔法學校時，微風徐徐吹來讓人倍感清「？」，空格該選哪個字？',
    sentenceBefore: '盛夏走進會呼吸的教室，自然對流帶來陣陣清',
    blankLabel: '？',
    sentenceAfter: '，完全不覺得悶熱。',
    options: [
      {
        id: 'liang-cool',
        label: '涼',
        subLabel: '冫部・右側為「京」',
        wrongHint: '',
      },
      {
        id: 'liang-forgive',
        label: '諒',
        subLabel: '言部・右側為「京」',
        wrongHint: '這個字是言字旁，用來表示寬容體諒（如原諒）；描寫氣溫舒爽要找與冰冷有關的部首喔！',
      },
      {
        id: 'liang-dry',
        label: '晾',
        subLabel: '日部・右側為「京」',
        wrongHint: '「晾」是日部，指在陽光通風處晒乾衣物（如晾衣服），不是形容溫度清爽喔！',
      },
    ],
    correctOptionId: 'liang-cool',
    explanation: '「涼」原本與冰水涼意相通，搭配「清涼、涼爽」，與言部的「原諒」、日部的「晾乾」截然不同！',
    misconceptionTag: 'md_4b_l02_component_form',
  },
  {
    id: 'l02-s1-comp-tan',
    category: 'component_form',
    categoryBadge: '相近部件字形辨識',
    pairChip: '探（手部）vs. 深（水部）vs. 採（手部）',
    prompt: '形容大家對綠建築充滿好奇，忍不住想走進去一「？」究竟，該選哪個字？',
    sentenceBefore: '聽到這棟房子會自己呼吸，同學們迫不及待想進去一',
    blankLabel: '？',
    sentenceAfter: '究竟。',
    options: [
      {
        id: 'tan-explore',
        label: '探',
        subLabel: '手部・右側為「罙」',
        wrongHint: '',
      },
      {
        id: 'shen-deep',
        label: '深',
        subLabel: '水部・右側為「罙」',
        wrongHint: '這個字是三點水，表示水深或程度重（如深入）；表示主動查訪尋求奧祕，要用提手旁喔！',
      },
      {
        id: 'cai-pick',
        label: '採',
        subLabel: '手部・右側為「采」',
        wrongHint: '「採」多指摘取或選用（如採用、採花），成語「一＿＿究竟」要找右側為「罙」的字喔！',
      },
    ],
    correctOptionId: 'tan-explore',
    explanation: '「探」是提手旁，有伸手尋求、查訪的意思，用在「探索、一探究竟」最準確！',
    misconceptionTag: 'md_4b_l02_component_form',
  },
  {
    id: 'l02-s1-comp-lian',
    category: 'component_form',
    categoryBadge: '相近部件字形辨識',
    pairChip: '簾（竹部）vs. 廉（广部）vs. 鐮（金部）',
    prompt: '登上屋頂時，繽紛花草與太陽能板立刻映入眼「？」，空格該填入哪個字？',
    sentenceBefore: '推開通往頂樓的門，整片空中花園頓時映入眼',
    blankLabel: '？',
    sentenceAfter: '。',
    options: [
      {
        id: 'lian-curtain',
        label: '簾',
        subLabel: '竹部・下方為「廉」',
        wrongHint: '',
      },
      {
        id: 'lian-honest',
        label: '廉',
        subLabel: '广部・半包圍結構',
        wrongHint: '「廉」多用在「清廉、物美價廉」；成語「映入眼＿＿」把眼皮比喻成竹簾，上方要有竹字頭喔！',
      },
      {
        id: 'lian-sickle',
        label: '鐮',
        subLabel: '金部・右側為「廉」',
        wrongHint: '「鐮」是金部，指收割農作物的鐮刀，跟目光所見的「眼＿＿」完全無關喔！',
      },
    ],
    correctOptionId: 'lian-curtain',
    explanation: '「簾」是竹部，原指竹子編的簾幕，「眼簾」即眼皮、視線範圍，因此寫作「映入眼簾」！',
    misconceptionTag: 'md_4b_l02_component_form',
  },
];

const STAGE1_POLYPHONE_POOL: readonly L02Stage1Task[] = [
  {
    id: 'l02-s1-poly-shan',
    category: 'polyphone',
    categoryBadge: '多音字語境讀音',
    pairChip: '扇（ㄕㄢˋ vs. ㄕㄢ）',
    prompt: '讀一讀句子，判斷括號前「扇」字在這裡表示「搖動送風的動作」時該怎麼唸？',
    sentenceBefore: '走進清涼的綠建築，不必拿著紙扇不停地',
    blankLabel: '扇',
    sentenceAfter: '風，自然微風就會迎面拂來。',
    options: [
      {
        id: 'shan-1',
        label: 'ㄕㄢ',
        subLabel: '第一聲（陰平）',
        wrongHint: '',
      },
      {
        id: 'shan-4',
        label: 'ㄕㄢˋ',
        subLabel: '第四聲（去聲）',
        wrongHint: '四聲 ㄕㄢˋ 多用在「紙扇、一扇門」這類名詞或量詞；這裡是「拿扇子＿＿風」的動作喔！',
      },
      {
        id: 'shan-3',
        label: 'ㄕㄢˇ',
        subLabel: '第三聲（上聲）',
        wrongHint: '「扇」在國語裡主要有四聲 ㄕㄢˋ 與一聲 ㄕㄢ 兩種讀音，沒有三聲喔！想想動作時唸幾聲！',
      },
    ],
    correctOptionId: 'shan-1',
    explanation: '「扇」當名詞或量詞（紙扇、一扇門）唸 ㄕㄢˋ；當動詞表示搖動生風（扇風、扇涼）時唸 ㄕㄢ！',
    misconceptionTag: 'md_4b_l02_polyphone_reading',
  },
  {
    id: 'l02-s1-poly-zhuan',
    category: 'polyphone',
    categoryBadge: '多音字語境讀音',
    pairChip: '轉（ㄓㄨㄢˇ vs. ㄓㄨㄢˋ）',
    prompt: '句子中的「轉」表示「改變面對的方向與角度」，應該讀作哪一個音？',
    sentenceBefore: '屋頂上的太陽能板會隨著四季陽光位置',
    blankLabel: '轉',
    sentenceAfter: '動角度，讓發電與遮陽效果更理想。',
    options: [
      {
        id: 'zhuan-3',
        label: 'ㄓㄨㄢˇ',
        subLabel: '第三聲（上聲）',
        wrongHint: '',
      },
      {
        id: 'zhuan-4',
        label: 'ㄓㄨㄢˋ',
        subLabel: '第四聲（去聲）',
        wrongHint: '四聲 ㄓㄨㄢˋ 多指繞著中心打轉（如旋轉、轉圈圈）；這裡是指調整改變方向與角度喔！',
      },
      {
        id: 'zhuan-1',
        label: 'ㄓㄨㄢ',
        subLabel: '第一聲（陰平）',
        wrongHint: '「轉」沒有第一聲讀音喔！想想「轉彎、轉動角度」和「旋轉」分別是三聲還是四聲！',
      },
    ],
    correctOptionId: 'zhuan-3',
    explanation: '「轉」表示改變方向、位置或角度（轉動、轉彎）唸 ㄓㄨㄢˇ；繞著軸心旋轉（旋轉、轉圈）才唸 ㄓㄨㄢˋ！',
    misconceptionTag: 'md_4b_l02_polyphone_reading',
  },
  {
    id: 'l02-s1-poly-kong',
    category: 'polyphone',
    categoryBadge: '多音字語境讀音',
    pairChip: '空（ㄎㄨㄥ vs. ㄎㄨㄥˋ）',
    prompt: '讀一讀句子，判斷「空」在這裡表示「空閒、騰出來的時間」時該唸哪個音？',
    sentenceBefore: '導覽員笑著說：「大家假日有',
    blankLabel: '空',
    sentenceAfter: '時，歡迎再帶家人一起來參觀綠建築！」',
    options: [
      {
        id: 'kong-4',
        label: 'ㄎㄨㄥˋ',
        subLabel: '第四聲（去聲）',
        wrongHint: '',
      },
      {
        id: 'kong-1',
        label: 'ㄎㄨㄥ',
        subLabel: '第一聲（陰平）',
        wrongHint: '一聲 ㄎㄨㄥ 用在「空氣、空中花園、天空」；這裡指騰出來的閒暇時間（有＿＿），聲調不一樣喔！',
      },
      {
        id: 'kong-3',
        label: 'ㄎㄨㄥˇ',
        subLabel: '第三聲（上聲）',
        wrongHint: '「空」在國語裡只有一聲 ㄎㄨㄥ 和四聲 ㄎㄨㄥˋ，想想「有空、空地」要讀幾聲！',
      },
    ],
    correctOptionId: 'kong-4',
    explanation: '「空」指天空、空氣、空中花園時唸 ㄎㄨㄥ；指空閒、空地、留白時則唸 ㄎㄨㄥˋ！',
    misconceptionTag: 'md_4b_l02_polyphone_reading',
  },
  {
    id: 'l02-s1-poly-luo',
    category: 'polyphone',
    categoryBadge: '多音字語境讀音',
    pairChip: '落（ㄌㄨㄛˋ vs. ㄌㄠˋ）',
    prompt: '讀一讀句子，判斷「落」在「落實節能減碳」一詞中的正確讀音！',
    sentenceBefore: '參觀完綠色魔法學校，我決定把節能減碳',
    blankLabel: '落',
    sentenceAfter: '實在每一天的生活中。',
    options: [
      {
        id: 'luo-4',
        label: 'ㄌㄨㄛˋ',
        subLabel: '第四聲（ㄌㄨㄛˋ）',
        wrongHint: '',
      },
      {
        id: 'lao-4',
        label: 'ㄌㄠˋ',
        subLabel: '第四聲（ㄌㄠˋ）',
        wrongHint: '「ㄌㄠˋ」多用在口語「落枕、丟三落四」；表示確實執行達成（＿＿實、座＿＿）時不唸 ㄌㄠˋ 喔！',
      },
      {
        id: 'luo-2',
        label: 'ㄌㄨㄛˊ',
        subLabel: '第二聲（ㄌㄨㄛˊ）',
        wrongHint: '「落」不唸二聲 ㄌㄨㄛˊ 喔！試著把「＿＿實」大聲默唸一遍感受一下！',
      },
    ],
    correctOptionId: 'luo-4',
    explanation: '「落實、座落、降落」中的「落」讀 ㄌㄨㄛˋ；口語「落枕、丟三落四」才讀 ㄌㄠˋ！',
    misconceptionTag: 'md_4b_l02_polyphone_reading',
  },
];

export function generateMandarin4bL02Stage1Round(
  rng: Mandarin4bL02RngFn = Math.random
): L02Stage1Task[] {
  const similars = drawFreshItems({
    deckKey: 'mandarin-4b-l02-s1-similar',
    pool: STAGE1_SIMILAR_CHAR_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const components = drawFreshItems({
    deckKey: 'mandarin-4b-l02-s1-component',
    pool: STAGE1_COMPONENT_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const polyphones = drawFreshItems({
    deckKey: 'mandarin-4b-l02-s1-polyphone',
    pool: STAGE1_POLYPHONE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });

  return [...similars, ...components, ...polyphones].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL02Stage1Answer(
  task: L02Stage1Task,
  selectedOptionId: string | null
): Mandarin4bL02EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張字音或字形卡片，再按下「送出辨識」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `建築師辨識成功！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint || '再仔細對照前後句意與部首結構，換一張卡片試試看！',
  };
}

/* ============================================================================
 * 第 2 關｜綠建築語詞＆成語活用台（2 子池各 6 題＝12 題，每輪抽 4 題）
 * ========================================================================== */

export type L02Stage2Category = 'idiom_context' | 'misuse_detective';

export interface L02Stage2Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L02Stage2Task {
  id: string;
  category: L02Stage2Category;
  categoryBadge: string;
  focusChip: string;
  prompt: string;
  sampleSentence: string;
  options: L02Stage2Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL02MisconceptionTag;
}

const STAGE2_CONTEXT_POOL: readonly L02Stage2Task[] = [
  {
    id: 'l02-s2-ctx-xingzhi',
    category: 'idiom_context',
    categoryBadge: '情境選詞挑戰',
    focusChip: '課文核心成語填空',
    prompt: '讀一讀上方參觀出發情境，空格最適合填入哪一個本課成語？',
    sampleSentence: '一聽到校外教學要拜訪會呼吸的綠色魔法學校，全班同學都（　　　　），一路上開心討論個不停。',
    options: [
      {
        id: 'xingzhi',
        label: '興致高昂',
        subLabel: '本課核心語詞卡',
        wrongHint: '',
      },
      {
        id: 'wucai',
        label: '五彩繽紛',
        subLabel: '本課核心語詞卡',
        wrongHint: '「五彩繽紛」是用來形容花朵或景物色彩繁多，不能用來形容同學出發前高漲的心情喔！',
      },
      {
        id: 'yingru',
        label: '映入眼簾',
        subLabel: '本課核心語詞卡',
        wrongHint: '「映入眼簾」形容風景呈現在眼前，句子描述的是全班興奮期待的情緒喔！',
      },
    ],
    correctOptionId: 'xingzhi',
    explanation: '「興致高昂」形容興趣濃厚、情緒振奮高漲，放在期待校外教學的情境最傳神！',
    misconceptionTag: 'md_4b_l02_idiom_context',
  },
  {
    id: 'l02-s2-ctx-yitan',
    category: 'idiom_context',
    categoryBadge: '情境選詞挑戰',
    focusChip: '課文核心成語填空',
    prompt: '讀一讀上方進屋探索情境，空格最適合填入哪一個本課成語？',
    sampleSentence: '這棟房子沒開冷氣卻如此涼爽，究竟藏著什麼秘密？我們緊跟著導覽員走進屋內（　　　　）。',
    options: [
      {
        id: 'yitan',
        label: '一探究竟',
        subLabel: '本課核心語詞卡',
        wrongHint: '',
      },
      {
        id: 'jieneng',
        label: '節能減碳',
        subLabel: '本課核心語詞卡',
        wrongHint: '句子前面問「究竟藏著什麼秘密」，強調走進去查清楚真相，再找找表示深入探索的成語喔！',
      },
      {
        id: 'wucai',
        label: '五彩繽紛',
        subLabel: '本課核心語詞卡',
        wrongHint: '「五彩繽紛」形容顏色鮮豔豐富，和「把秘密查清楚」的語意對不上喔！',
      },
    ],
    correctOptionId: 'yitan',
    explanation: '「一探究竟」就是深入探索、查明到底，正好呼應前句的「究竟藏著什麼秘密」！',
    misconceptionTag: 'md_4b_l02_idiom_context',
  },
  {
    id: 'l02-s2-ctx-yingru',
    category: 'idiom_context',
    categoryBadge: '情境選詞挑戰',
    focusChip: '課文核心成語填空',
    prompt: '讀一讀上方登上頂樓情境，空格最適合填入哪一個本課成語？',
    sampleSentence: '剛步出頂樓樓梯口，一片生機盎然的空中花園與整排太陽能板立刻（　　　　）。',
    options: [
      {
        id: 'yingru',
        label: '映入眼簾',
        subLabel: '本課核心語詞卡',
        wrongHint: '',
      },
      {
        id: 'xingzhi',
        label: '興致高昂',
        subLabel: '本課核心語詞卡',
        wrongHint: '空中花園和太陽能板是眼前的景物，不會自己覺得「興致高昂」喔！找找形容景色進到視線的成語！',
      },
      {
        id: 'yitan',
        label: '一探究竟',
        subLabel: '本課核心語詞卡',
        wrongHint: '句子的主語是「空中花園與太陽能板」，它們不會主動去查訪，而是立刻呈現在我們眼前喔！',
      },
    ],
    correctOptionId: 'yingru',
    explanation: '「映入眼簾」指景物自然呈現在視線之中，用來描寫踏上屋頂瞬間看到的美景非常貼切！',
    misconceptionTag: 'md_4b_l02_idiom_context',
  },
  {
    id: 'l02-s2-ctx-wucai',
    category: 'idiom_context',
    categoryBadge: '情境選詞挑戰',
    focusChip: '課文核心成語填空',
    prompt: '讀一讀上方屋頂花園情境，空格最適合填入哪一個本課成語？',
    sampleSentence: '屋頂花園種滿紅、黃、紫、白各色耐旱花卉，微風拂過時顯得（　　　　），美不勝收。',
    options: [
      {
        id: 'wucai',
        label: '五彩繽紛',
        subLabel: '本課核心語詞卡',
        wrongHint: '',
      },
      {
        id: 'jieneng',
        label: '節能減碳',
        subLabel: '本課核心語詞卡',
        wrongHint: '句子特別列舉了「紅、黃、紫、白各色花卉」，這裡是在描寫色彩豐富美麗，不是講省電行動喔！',
      },
      {
        id: 'xingzhi',
        label: '興致高昂',
        subLabel: '本課核心語詞卡',
        wrongHint: '「興致高昂」用來形容人的心情與精神狀態，不適合用來形容各色花朵呈現的視覺色彩喔！',
      },
    ],
    correctOptionId: 'wucai',
    explanation: '「五彩繽紛」形容色彩繁多而豔麗，與句中的「紅、黃、紫、白各色花卉」完美呼應！',
    misconceptionTag: 'md_4b_l02_idiom_context',
  },
  {
    id: 'l02-s2-ctx-jieneng',
    category: 'idiom_context',
    categoryBadge: '情境選詞挑戰',
    focusChip: '課文核心成語填空',
    prompt: '讀一讀上方生活實踐情境，空格最適合填入哪一個本課重點語詞？',
    sampleSentence: '導覽結束後，大家約定平時多走樓梯、隨手關燈並打開窗戶通風，以實際行動響應（　　　　）。',
    options: [
      {
        id: 'jieneng',
        label: '節能減碳',
        subLabel: '本課核心語詞卡',
        wrongHint: '',
      },
      {
        id: 'yingru',
        label: '映入眼簾',
        subLabel: '本課核心語詞卡',
        wrongHint: '「多走樓梯、隨手關燈、開窗通風」是節約能源的環保行動，不是眼前的風景畫面喔！',
      },
      {
        id: 'yitan',
        label: '一探究竟',
        subLabel: '本課核心語詞卡',
        wrongHint: '這裡已經結束參觀、準備在生活中落實環保省電，不是要再去追查秘密喔！',
      },
    ],
    correctOptionId: 'jieneng',
    explanation: '「節能減碳」就是節約能源、減少二氧化碳排放，正是《綠色魔法學校》最核心的環保理念！',
    misconceptionTag: 'md_4b_l02_idiom_context',
  },
  {
    id: 'l02-s2-ctx-shipview',
    category: 'idiom_context',
    categoryBadge: '情境選詞挑戰',
    focusChip: '移步換景語境搭配',
    prompt: '讀一讀上方遠望建築情境，空格最適合填入哪一個本課成語？',
    sampleSentence: '沿著林蔭步道轉過一個彎，一座宛如白色大船般的綠色魔法學校赫然（　　　　）。',
    options: [
      {
        id: 'yingru',
        label: '映入眼簾',
        subLabel: '本課核心語詞卡',
        wrongHint: '',
      },
      {
        id: 'wucai',
        label: '五彩繽紛',
        subLabel: '本課核心語詞卡',
        wrongHint: '句子描寫的是「白色大船般的建築」出現在轉彎後的視線中，並沒有強調色彩五顏六色喔！',
      },
      {
        id: 'jieneng',
        label: '節能減碳',
        subLabel: '本課核心語詞卡',
        wrongHint: '前面寫「轉過一個彎，建築赫然＿＿」，這裡需要一個表示景物進入眼中的動詞性成語喔！',
      },
    ],
    correctOptionId: 'yingru',
    explanation: '轉彎後建築赫然「映入眼簾」，精準描繪了移步換景、眼前一亮的參觀驚喜！',
    misconceptionTag: 'md_4b_l02_idiom_context',
  },
];

const STAGE2_MISUSE_POOL: readonly L02Stage2Task[] = [
  {
    id: 'l02-s2-mis-xingzhi',
    category: 'misuse_detective',
    categoryBadge: '成語誤用抓錯台',
    focusChip: '找出「興致高昂」誤用句',
    prompt: '下面三個句子都用了「興致高昂」，請揪出【唯一用錯語境】的那一句！',
    sampleSentence: '提示：想想「興致高昂」形容的是高漲的興致，還是疲累沮喪的狀態？',
    options: [
      {
        id: 'wrong-tired',
        label: '他跑完大隊接力累得滿頭大汗、無精打采趴在桌上，看起來興致高昂。',
        subLabel: '人物神情描寫句',
        wrongHint: '',
      },
      {
        id: 'ok-tour',
        label: '聽到老師要帶大家去參觀綠建築，同學們個個興致高昂，紛紛舉手發問。',
        subLabel: '參觀預告情境句',
        wrongHint: '這句描寫同學期待參觀、踴躍發問，用「興致高昂」完全正確！要找的是【用錯】的那一句喔！',
      },
      {
        id: 'ok-club',
        label: '科學社團今天要做太陽能小車實驗，每個組員都興致高昂地投入討論。',
        subLabel: '社團實驗情境句',
        wrongHint: '組員對實驗充滿熱情、積極討論，「興致高昂」用得很恰當！再檢查另外兩句哪裡矛盾！',
      },
    ],
    correctOptionId: 'wrong-tired',
    explanation: '「無精打采趴在桌上」與「興致高昂」意思完全相反，一讀就能抓出語境矛盾！',
    misconceptionTag: 'md_4b_l02_idiom_misuse',
  },
  {
    id: 'l02-s2-mis-yitan',
    category: 'misuse_detective',
    categoryBadge: '成語誤用抓錯台',
    focusChip: '找出「一探究竟」誤用句',
    prompt: '下面三個句子都用了「一探究竟」，哪一句把成語用錯了地方？',
    sampleSentence: '提示：「一探究竟」指深入查訪弄清真相，檢查每句是否真有探索或查明的意思！',
    options: [
      {
        id: 'wrong-sleep',
        label: '我昨晚實在太睏了，一躺上枕頭就立刻呼呼大睡一探究竟。',
        subLabel: '生活作息情境句',
        wrongHint: '',
      },
      {
        id: 'ok-house',
        label: '遠看這棟船形校舍非常特別，我們忍不住加快腳步想進屋一探究竟。',
        subLabel: '校舍參觀情境句',
        wrongHint: '對特別校舍充滿好奇、想進屋了解秘密，用「一探究竟」非常合適！找找用錯的那一句吧！',
      },
      {
        id: 'ok-science',
        label: '為了知道百葉通風門為何能降溫，我們跟著導覽員到剖面模型前一探究竟。',
        subLabel: '科學探索情境句',
        wrongHint: '到模型前查明通風降溫的原理，正是「一探究竟」最正確的用法喔！再比對另一句！',
      },
    ],
    correctOptionId: 'wrong-sleep',
    explanation: '「呼呼大睡」只是睡覺休息，並沒有任何探索查訪的意思，不能接「一探究竟」！',
    misconceptionTag: 'md_4b_l02_idiom_misuse',
  },
  {
    id: 'l02-s2-mis-yingru',
    category: 'misuse_detective',
    categoryBadge: '成語誤用抓錯台',
    focusChip: '找出「映入眼簾」誤用句',
    prompt: '下面三個句子都用了「映入眼簾」，請找出【唯一誤用感官】的那一句！',
    sampleSentence: '提示：留意「眼簾」與哪一種感官有關，再逐句比對！',
    options: [
      {
        id: 'wrong-sound',
        label: '我閉上雙眼戴著耳機，走廊上傳來一陣清脆的下課鐘聲映入眼簾。',
        subLabel: '感官經驗描寫句',
        wrongHint: '',
      },
      {
        id: 'ok-garden',
        label: '推開頂樓玻璃門，整片綠意盎然的空中花園瞬間映入眼簾。',
        subLabel: '屋頂景觀描寫句',
        wrongHint: '推開門看見屋頂空中花園，屬於視覺景象，「映入眼簾」完全正確！找找用錯的那一句喔！',
      },
      {
        id: 'ok-sunrise',
        label: '清晨拉開窗簾，遠方山頭柔和的朝陽與雲海立刻映入眼簾。',
        subLabel: '清晨風景描寫句',
        wrongHint: '拉開窗簾看見朝陽與雲海，用「映入眼簾」很生動！再仔細讀讀另一句的感官！',
      },
    ],
    correctOptionId: 'wrong-sound',
    explanation: '「映入眼簾」只能用來描寫眼睛看見的景物，閉上眼睛聽到的鐘聲是聽覺，不能說「映入眼簾」！',
    misconceptionTag: 'md_4b_l02_idiom_misuse',
  },
  {
    id: 'l02-s2-mis-wucai',
    category: 'misuse_detective',
    categoryBadge: '成語誤用抓錯台',
    focusChip: '找出「五彩繽紛」誤用句',
    prompt: '下面三個句子都用了「五彩繽紛」，哪一句的搭配前後矛盾、用錯了成語？',
    sampleSentence: '提示：比對句子描述的顏色是不是真的豐富多元！',
    options: [
      {
        id: 'wrong-bw',
        label: '這張黑白影印的建築設計圖只有黑色線條和白紙，看起來五彩繽紛。',
        subLabel: '圖紙外觀描寫句',
        wrongHint: '',
      },
      {
        id: 'ok-flowers',
        label: '春天來臨時，空中花園裡百花齊放，把屋頂點綴得五彩繽紛。',
        subLabel: '花園景觀描寫句',
        wrongHint: '百花齊放色彩豐富，用「五彩繽紛」非常恰當！題目要請你抓出【用錯】的那一句喔！',
      },
      {
        id: 'ok-lantern',
        label: '元宵節公園裡掛滿各色環保創意花燈，夜晚閃耀得五彩繽紛。',
        subLabel: '節慶場景描寫句',
        wrongHint: '各色花燈在夜晚閃耀，「五彩繽紛」用得很準確！再找找顏色單調卻硬用成語的那句！',
      },
    ],
    correctOptionId: 'wrong-bw',
    explanation: '只有黑線與白紙的黑白影印圖色彩單一，不能用形容色彩繁多豔麗的「五彩繽紛」！',
    misconceptionTag: 'md_4b_l02_idiom_misuse',
  },
  {
    id: 'l02-s2-mis-jieneng',
    category: 'misuse_detective',
    categoryBadge: '成語誤用抓錯台',
    focusChip: '找出「節能減碳」誤用句',
    prompt: '下面三個句子都出現了「節能減碳」，哪一句的行為其實跟這個詞完全背道而馳？',
    sampleSentence: '提示：檢視每句裡的做法到底是在省電環保，還是在浪費能源！',
    options: [
      {
        id: 'wrong-waste',
        label: '弟弟沒人在房間時故意把冷氣和全部電燈開一整天，說這就是在節能減碳。',
        subLabel: '居家用電情境句',
        wrongHint: '',
      },
      {
        id: 'ok-transit',
        label: '週末出門逛展時，全家改搭公車與捷運取代開車，一起實踐節能減碳。',
        subLabel: '交通出行情境句',
        wrongHint: '多搭乘大眾運輸減少廢氣排放，正是「節能減碳」的好榜樣！請找出【用錯】的那一句！',
      },
      {
        id: 'ok-window',
        label: '天氣涼爽時打開教室前後窗戶讓空氣對流、暫時不開冷氣，有助於節能減碳。',
        subLabel: '教室通風情境句',
        wrongHint: '利用自然通風減少冷氣耗電，完全符合「節能減碳」！再看哪一句其實在浪費電！',
      },
    ],
    correctOptionId: 'wrong-waste',
    explanation: '沒人卻開整天冷氣和電燈是嚴重的浪費能源，與「節能減碳」的精神完全相反！',
    misconceptionTag: 'md_4b_l02_idiom_misuse',
  },
  {
    id: 'l02-s2-mis-mix',
    category: 'misuse_detective',
    categoryBadge: '綜合語詞抓錯台',
    focusChip: '五大成語綜合檢核',
    prompt: '下面三句各用了一個本課重點成語，請抓出【唯一語意搭配不合理】的那一句！',
    sampleSentence: '提示：把每個成語換成白話意思放回句中默念，立刻能發現違和之處！',
    options: [
      {
        id: 'wrong-mix',
        label: '這條巷子裡烏漆抹黑伸手不見五指，滿眼都是五彩繽紛的景象。',
        subLabel: '巷道景象描寫句',
        wrongHint: '',
      },
      {
        id: 'ok-mix-1',
        label: '走進綠建築大廳前，同學們興致高昂地討論著通風塔是如何運作的。',
        subLabel: '參觀前討論句',
        wrongHint: '同學熱烈討論通風塔，用「興致高昂」非常自然！請找另一句前後意思打架的句子！',
      },
      {
        id: 'ok-mix-2',
        label: '為了弄懂船形控制臺怎麼隨季節調整角度，她仔細閱讀說明牌一探究竟。',
        subLabel: '展板閱讀情境句',
        wrongHint: '仔細閱讀說明牌弄懂構造原理，「一探究竟」用得非常貼切！再檢查看看不見色彩的那句！',
      },
    ],
    correctOptionId: 'wrong-mix',
    explanation: '既然「烏漆抹黑伸手不見五指」，就不可能同時看到「五彩繽紛」的景象，前後矛盾喔！',
    misconceptionTag: 'md_4b_l02_idiom_misuse',
  },
];

export function generateMandarin4bL02Stage2Round(
  rng: Mandarin4bL02RngFn = Math.random
): L02Stage2Task[] {
  const contexts = drawFreshItems({
    deckKey: 'mandarin-4b-l02-s2-context',
    pool: STAGE2_CONTEXT_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const misuses = drawFreshItems({
    deckKey: 'mandarin-4b-l02-s2-misuse',
    pool: STAGE2_MISUSE_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER,
  });

  return [...contexts, ...misuses].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL02Stage2Answer(
  task: L02Stage2Task,
  selectedOptionId: string | null
): Mandarin4bL02EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張語詞或例句卡片，再按下「送出驗證」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `語彙活用滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint || '再把語詞的白話意思放進句子讀一遍，換一張卡片試試看！',
  };
}

/* ============================================================================
 * 第 3 關｜會呼吸的房子 SVG 剖面實驗室（2 子池各 4 題＝8 題，每輪抽 3 題）
 * ========================================================================== */

export type L02Stage3LabMode = 'ventilation' | 'solar';
export type L02Stage3ZoneId = 'tower' | 'louvers' | 'hall' | 'solar' | 'console' | 'garden';

export interface L02Stage3Option {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L02Stage3Task {
  id: string;
  category: 'ventilation' | 'solar_roof';
  badgeLabel: string;
  recommendedMode: L02Stage3LabMode;
  highlightZone: L02Stage3ZoneId;
  prompt: string;
  contextNote: string;
  options: L02Stage3Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL02MisconceptionTag;
}

const STAGE3_VENTILATION_POOL: readonly L02Stage3Task[] = [
  {
    id: 'l02-s3-vent-tower',
    category: 'ventilation',
    badgeLabel: '自然通風對流檢核',
    recommendedMode: 'ventilation',
    highlightZone: 'tower',
    prompt: '觀察剖面圖中的「屋頂通風塔」，為什麼建築師要把它設計在整棟房子的最高處？',
    contextNote: '試著切換左側「自然通風對流」觀察氣流走向，想想熱空氣的物理特性！',
    options: [
      {
        id: 'hot-rises-out',
        label: '因為室內熱空氣受熱變輕會往上升，設在高處才能順利把熱氣排出屋外',
        detail: '順應熱空氣上升原理，像房子高處的呼氣口',
        wrongHint: '',
      },
      {
        id: 'catch-rain',
        label: '為了把下大雨時的雨水全部直接灌進會議廳裡降溫',
        detail: '把雨水直接引進室內地面',
        wrongHint: '通風塔不是拿來讓雨水灌進室內的喔！仔細看看剖面圖裡往上升的橘色氣流往哪裡去！',
      },
      {
        id: 'block-wind',
        label: '因為熱空氣很重會沉在地板上，高處通風塔只是用來掛旗子裝飾',
        detail: '認為熱空氣會下沉而通風塔無氣流作用',
        wrongHint: '想想煮熱湯時冒出的熱氣是往上飄還是往下沉？再觀察一次剖面裡的氣流方向喔！',
      },
    ],
    correctOptionId: 'hot-rises-out',
    explanation: '熱空氣變輕會不斷往上升，高處的「屋頂通風塔」就像排氣通道，把室內悶熱氣體送出屋外！',
    misconceptionTag: 'md_4b_l02_ventilation_principle',
  },
  {
    id: 'l02-s3-vent-louvers',
    category: 'ventilation',
    badgeLabel: '自然通風對流檢核',
    recommendedMode: 'ventilation',
    highlightZone: 'louvers',
    prompt: '當室內熱空氣從高處通風塔排出時，低處的「百葉通風門」扮演什麼關鍵角色？',
    contextNote: '觀察剖面圖左側低處構造與藍色氣流箭頭，想想空氣如何循環補位！',
    options: [
      {
        id: 'cool-air-in',
        label: '引導戶外較涼爽的空氣從低處流入室內，與高處排氣形成自然對流',
        detail: '低進高出讓新鮮涼風源源不絕補進室內',
        wrongHint: '',
      },
      {
        id: 'blow-hot-down',
        label: '把屋頂上的滾燙熱空氣往下吹回地板讓人取暖',
        detail: '將高溫熱氣強壓回室內低處',
        wrongHint: '這棟綠建築的目標是讓夏天室內清涼舒爽，不會把熱空氣往下吹回地板喔！看看藍色箭頭從哪裡進來！',
      },
      {
        id: 'seal-tight',
        label: '全年用鐵板完全封死，防止任何一絲戶外微風吹進室內',
        detail: '阻斷室外與室內之間的空氣交換',
        wrongHint: '如果把低處入口封死，屋外涼風進不來就無法形成循環對流囉！想想「百葉」能調節進風的作用！',
      },
    ],
    correctOptionId: 'cool-air-in',
    explanation: '低處「百葉通風門」引進戶外涼風、高處「屋頂通風塔」排出熱氣，一進一出讓房子自然「深呼吸」！',
    misconceptionTag: 'md_4b_l02_ventilation_principle',
  },
  {
    id: 'l02-s3-vent-no-ac',
    category: 'ventilation',
    badgeLabel: '自然通風對流檢核',
    recommendedMode: 'ventilation',
    highlightZone: 'hall',
    prompt: '為什麼作者走進綠色魔法學校時，發現沒開冷氣室內卻依然清涼，稱它為「會呼吸的房子」？',
    contextNote: '綜合觀察剖面圖中的低處進風、室內空間與高處排氣，選出最完整的說明！',
    options: [
      {
        id: 'natural-convection',
        label: '運用冷空氣低處流入、熱空氣高處排出的自然對流，自動帶走悶熱並換進新鮮空氣',
        detail: '不靠大量冷氣耗電也能持續換氣降溫',
        wrongHint: '',
      },
      {
        id: 'hidden-ice',
        label: '因為地板底下每天都偷偷埋了上千塊工廠運來的大冰塊',
        detail: '依賴人工搬運冰塊降溫',
        wrongHint: '每天運大冰塊既耗能又不環保，這不是綠建築「會呼吸」的秘密喔！想想空氣進出循環的原理！',
      },
      {
        id: 'giant-fan-only',
        label: '因為每面牆都塞滿耗電量最高的超大型工業冷氣機全天運轉',
        detail: '靠大量高耗電冷氣強制吹冷',
        wrongHint: '課文明確提到室內「沒開冷氣卻很涼爽」，靠的不是耗電冷氣，而是建築構造引導的自然對流喔！',
      },
    ],
    correctOptionId: 'natural-convection',
    explanation: '冷進熱出的自然通風對流就像房子在吸氣與呼氣，既清涼舒適又能大幅省下冷氣用電！',
    misconceptionTag: 'md_4b_l02_ventilation_principle',
  },
  {
    id: 'l02-s3-vent-blocked',
    category: 'ventilation',
    badgeLabel: '自然通風對流實驗推論',
    recommendedMode: 'ventilation',
    highlightZone: 'louvers',
    prompt: '假設進行剖面實驗時，同時把低處「百葉通風門」與高處「通風塔」出口都緊閉，室內會發生什麼現象？',
    contextNote: '想像空氣進出通道被阻斷後，室內對流與溫度的變化！',
    options: [
      {
        id: 'stagnant-warm',
        label: '室內熱空氣排不出去、戶外涼風進不來，自然對流受阻而變得悶熱',
        detail: '缺少進出口就無法維持「會呼吸」的循環降溫',
        wrongHint: '',
      },
      {
        id: 'colder-faster',
        label: '空氣完全不動之後，室內溫度會立刻下降到零度結冰',
        detail: '誤以為密閉不通風會自動結冰',
        wrongHint: '空氣滯留排不出熱氣只會越來越悶熱，絕不會自動結冰喔！想想「進氣」和「排氣」缺一不可！',
      },
      {
        id: 'no-change',
        label: '對流速度完全不受影響，室內依然會有強勁涼風不斷吹過',
        detail: '認為進出口關閉不影響空氣循環',
        wrongHint: '沒有低處進風與高處排氣的通道，氣流就沒有路徑可走，自然對流一定會受阻喔！',
      },
    ],
    correctOptionId: 'stagnant-warm',
    explanation: '自然對流需要低處進氣與高處排氣相輔相成，缺了任何一端都會讓熱氣滯留、無法呼吸！',
    misconceptionTag: 'md_4b_l02_ventilation_principle',
  },
];

const STAGE3_SOLAR_ROOF_POOL: readonly L02Stage3Task[] = [
  {
    id: 'l02-s3-solar-dual',
    category: 'solar_roof',
    badgeLabel: '屋頂太陽能設施檢核',
    recommendedMode: 'solar',
    highlightZone: 'solar',
    prompt: '切換到「屋頂太陽能與船形控制臺」觀察，屋頂架設整排太陽能光電板能帶來哪兩項好處？',
    contextNote: '看看陽光灑落在屋頂太陽能板上的樣子，思考光線與能量的雙重變化！',
    options: [
      {
        id: 'shade-and-power',
        label: '一方面替屋頂遮陽隔熱降低日曬，另一方面把陽光轉化為潔淨電力供校舍使用',
        detail: '同時兼顧隔熱降溫與再生能源發電',
        wrongHint: '',
      },
      {
        id: 'heat-roof',
        label: '專門把陽光集中在天花板上加熱，讓教室冬天不必開窗',
        detail: '把光電板當成加熱屋頂的裝置',
        wrongHint: '太陽能板架在屋頂上可以幫樓板擋掉烈日直射，更能把光能變成電力喔！再看一次選項！',
      },
      {
        id: 'decoration-only',
        label: '只是用來模仿船帆外觀的金屬裝飾，完全沒有遮陽或發電功能',
        detail: '忽略太陽能光電板的實質節能效益',
        wrongHint: '太陽能光電板可不只是裝飾！它既能替屋頂遮陽，又能吸收陽光產生潔淨電力喔！',
      },
    ],
    correctOptionId: 'shade-and-power',
    explanation: '屋頂太陽能光電板一舉兩得：既幫屋頂撐起遮陽傘減少吸熱，又把烈日化作綠電！',
    misconceptionTag: 'md_4b_l02_solar_roof_function',
  },
  {
    id: 'l02-s3-solar-console',
    category: 'solar_roof',
    badgeLabel: '屋頂船形控制臺檢核',
    recommendedMode: 'solar',
    highlightZone: 'console',
    prompt: '屋頂上的「船形控制臺」搭配角度調節設計，為什麼要隨著不同季節調整角度？',
    contextNote: '試著點選「屋頂太陽能與船形控制臺」下的季節角度切換，觀察陽光仰角差異！',
    options: [
      {
        id: 'match-season-sun',
        label: '配合夏冬兩季太陽照射角度與風向變化，維持最佳的採光發電與遮陽節能效益',
        detail: '順應四季自然條件靈活調控角度',
        wrongHint: '',
      },
      {
        id: 'shake-birds',
        label: '每天不停快速左右甩動，只為了把飛過屋頂的雲朵吹散',
        detail: '將季節角度調節誤解成吹雲機器',
        wrongHint: '季節角度調整是為了配合夏冬太陽高低不同，讓受光與遮陽效果更好，不是為了吹散雲朵喔！',
      },
      {
        id: 'sail-on-road',
        label: '準備在大雨來臨時讓整棟學校開到馬路上航行',
        detail: '把船形造型當成真的移動船隻',
        wrongHint: '綠色魔法學校是像白色大船的造型建築，不會真的開上馬路航行喔！想想四季陽光角度的差別！',
      },
    ],
    correctOptionId: 'match-season-sun',
    explanation: '夏天與冬天太陽在天空的仰角不同，船形控制臺隨季節調整角度，讓遮陽與收光發電都更有效率！',
    misconceptionTag: 'md_4b_l02_solar_roof_function',
  },
  {
    id: 'l02-s3-solar-garden',
    category: 'solar_roof',
    badgeLabel: '屋頂空中花園檢核',
    recommendedMode: 'solar',
    highlightZone: 'garden',
    prompt: '綠色魔法學校在屋頂打造「五彩繽紛的空中花園」並種植耐旱原生植物，除了賞心悅目外還有什麼綠建築功用？',
    contextNote: '觀察剖面圖屋頂上的空中花園位置，想想植物與土壤對屋頂溫度的影響！',
    options: [
      {
        id: 'insulate-cool',
        label: '利用植栽與覆土隔熱降溫、涵養雨水，減少屋頂直接曝晒並降低室內空調負擔',
        detail: '幫屋頂鋪上一層天然涼爽的綠色隔熱毯',
        wrongHint: '',
      },
      {
        id: 'waste-water',
        label: '刻意挑選每天要澆十次大量自來水的植物，好把水庫的水用完',
        detail: '誤以為屋頂花園需要大量浪費水資源',
        wrongHint: '綠建築特別挑選「耐旱原生植物」，就是為了省水好照顧又能幫屋頂隔熱降溫喔！',
      },
      {
        id: 'block-tower',
        label: '把高處通風塔的排氣口全部用泥土和花盆堵住不讓空氣流通',
        detail: '誤以為花園會阻塞通風塔排氣',
        wrongHint: '空中花園和通風塔各自發揮功用、互不干擾，想想植物覆土對炎熱太陽曝晒屋頂有什麼幫助！',
      },
    ],
    correctOptionId: 'insulate-cool',
    explanation: '耐旱原生植物與土壤組成的空中花園，就像屋頂的天然隔熱層，既美觀又省水降溫！',
    misconceptionTag: 'md_4b_l02_solar_roof_function',
  },
  {
    id: 'l02-s3-solar-eco-whole',
    category: 'solar_roof',
    badgeLabel: '綠建築整體設計檢核',
    recommendedMode: 'solar',
    highlightZone: 'hall',
    prompt: '把「樹林綠蔭遮蔽＋自然通風對流＋屋頂太陽能與空中花園＋環保再生建材」合起來看，這座學校體現了什麼核心精神？',
    contextNote: '綜觀整張剖面實驗圖的各項構造，選出最貼切的設計理念！',
    options: [
      {
        id: 'harmony-low-carbon',
        label: '順應自然光影、風向與環保資源，打造舒適健康又大幅節能減碳的永續建築',
        detail: '借大自然的力量減輕耗電與環境負擔',
        wrongHint: '',
      },
      {
        id: 'green-paint-only',
        label: '只要把外牆全部塗成綠色油漆、再買幾盆塑膠假花就是零碳綠建築',
        detail: '把綠建築簡化成表面的綠色外觀',
        wrongHint: '綠建築的「綠」指的是友善環境、節能減碳與自然通風，不是單純把牆壁漆成綠色喔！',
      },
      {
        id: 'no-sun-no-wind',
        label: '把建築蓋成完全密閉、隔絕陽光與微風的水泥盒子，全靠電燈冷氣運作',
        detail: '與自然採光通風完全相反的耗能建築',
        wrongHint: '綠色魔法學校正好相反——它善用自然風、陽光與植物，讓房子舒適又省電喔！',
      },
    ],
    correctOptionId: 'harmony-low-carbon',
    explanation: '從樹蔭、自然通風、太陽能板、空中花園到環保建材，處處都展現與自然共好、節能減碳的建築智慧！',
    misconceptionTag: 'md_4b_l02_solar_roof_function',
  },
];

export function generateMandarin4bL02Stage3Round(
  rng: Mandarin4bL02RngFn = Math.random
): L02Stage3Task[] {
  const ventTasks = drawFreshItems({
    deckKey: 'mandarin-4b-l02-s3-vent',
    pool: STAGE3_VENTILATION_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const solarTasks = drawFreshItems({
    deckKey: 'mandarin-4b-l02-s3-solar',
    pool: STAGE3_SOLAR_ROOF_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });

  return [...ventTasks, ...solarTasks].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL02Stage3Answer(
  task: L02Stage3Task,
  selectedOptionId: string | null
): Mandarin4bL02EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張實驗推論卡片，再按下「送出檢核」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `剖面實驗驗證成功！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint || '再切換左側剖面圖觀察構造與氣流方向，換一張推論卡試試看！',
  };
}

/* ============================================================================
 * 第 4 關｜遊記順序與說明手法偵探（4 題排序抽 1 ＋ 6 題說明手法抽 2 ＝ 每輪 3 題）
 * ========================================================================== */

export type L02Stage4Slots = [string | null, string | null, string | null, string | null];

export interface L02Stage4StepCard {
  id: string;
  code: ClueLetterCode;
  text: string;
}

export interface L02Stage4SequenceTask {
  kind: 'tour_sequence';
  id: string;
  badgeLabel: string;
  prompt: string;
  sceneHint: string;
  shuffledSteps: [L02Stage4StepCard, L02Stage4StepCard, L02Stage4StepCard, L02Stage4StepCard];
  correctOrder: [string, string, string, string];
  slotHints: [string, string, string, string];
  explanation: string;
  misconceptionTag: Mandarin4bL02MisconceptionTag;
}

export interface L02Stage4MethodOption {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L02Stage4MethodTask {
  kind: 'explanation_method';
  id: string;
  badgeLabel: string;
  focusChip: string;
  excerpt: string;
  prompt: string;
  options: L02Stage4MethodOption[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL02MisconceptionTag;
}

export type L02Stage4Task = L02Stage4SequenceTask | L02Stage4MethodTask;

interface RawStage4SequenceTemplate {
  id: string;
  badgeLabel: string;
  prompt: string;
  sceneHint: string;
  orderedSteps: readonly [
    { id: string; text: string },
    { id: string; text: string },
    { id: string; text: string },
    { id: string; text: string },
  ];
  slotHints: [string, string, string, string];
  explanation: string;
}

const STAGE4_SEQUENCE_TEMPLATES: readonly RawStage4SequenceTemplate[] = [
  {
    id: 'l02-s4-seq-main-route',
    badgeLabel: '移步換景參觀路線排序',
    prompt: '依照課文「移步換景」的參觀順序，把四個場景卡片依序排進 1 到 4 號位置！',
    sceneHint: '先點下方卡片填入空位，若要調整可點已放入的格子單格退回，全部排完再送出驗證！',
    orderedSteps: [
      {
        id: 'route-1',
        text: '從茂密樹林間遠望白色大船般的綠建築外觀',
      },
      {
        id: 'route-2',
        text: '走進室內感受自然清涼，聽導覽員解說通風對流原理',
      },
      {
        id: 'route-3',
        text: '登上屋頂空中花園，發現太陽能板與船形控制臺',
      },
      {
        id: 'route-4',
        text: '結束參觀離開校舍，回頭望向建築滿懷讚嘆',
      },
    ],
    slotHints: [
      '第 1 步是「初抵遠望」：還沒踏進室內前，作者先從哪裡看見建築的整體外觀？',
      '第 2 步是「進入室內」：遠望完外觀後，大家先走進哪裡感受清涼並聽導覽？',
      '第 3 步是「登上屋頂」：聽完室內通風介紹後，順著路線往上來到哪裡看見花園與太陽能板？',
      '第 4 步是「離開回望」：參觀全部結束準備離開時，作者做了什麼收尾動作？',
    ],
    explanation: '樹林遠望 ➔ 室內感受清涼聽導覽 ➔ 屋頂空中花園發現太陽能板 ➔ 離開回望讚嘆，這就是清楚流暢的「移步換景」！',
  },
  {
    id: 'l02-s4-seq-space-shift',
    badgeLabel: '移步換景空間視角排序',
    prompt: '跟著作者的視線由外而內、由下而上再回望，排出四個空間的先後順序！',
    sceneHint: '觀察每張卡片提到的地點位置變化，點選排入 1 到 4 號空間站！',
    orderedSteps: [
      {
        id: 'space-1',
        text: '戶外林蔭步道：看見藏身綠樹中的船首造型外觀',
      },
      {
        id: 'space-2',
        text: '一樓室內大廳：體驗百葉通風門與不開冷氣的涼意',
      },
      {
        id: 'space-3',
        text: '頂樓空中花園：欣賞五彩繽紛耐旱花卉與光電板',
      },
      {
        id: 'space-4',
        text: '校舍大門外：回望會呼吸的房子並立下節能心願',
      },
    ],
    slotHints: [
      '第 1 步在最外面：還沒進門之前，作者是從哪個戶外位置遠遠看到外觀的？',
      '第 2 步是進到建築低層：走進校舍後先在一樓體驗什麼通風設計？',
      '第 3 步往上移動到最高處：接著來到哪裡欣賞花朵與光電板？',
      '第 4 步是走出建築回首收尾：離開校舍後在哪裡回望並產生感悟？',
    ],
    explanation: '戶外林蔭 ➔ 一樓大廳 ➔ 頂樓花園 ➔ 大門外回望，空間路線一層一層井然有序！',
  },
  {
    id: 'l02-s4-seq-discovery',
    badgeLabel: '導覽探索體驗順序排序',
    prompt: '還原同學們走訪綠色魔法學校時「好奇 ➔ 探究 ➔ 驚喜 ➔ 啟發」的四段體驗順序！',
    sceneHint: '想想出發、走進室內、登上頂樓到離開的心情轉折，依序排入軌道！',
    orderedSteps: [
      {
        id: 'disc-1',
        text: '遠遠看見樹林裡的船形校舍，大家興致高昂準備出發',
      },
      {
        id: 'disc-2',
        text: '進屋驚訝沒開冷氣也涼爽，跟著導覽一探究竟通風秘密',
      },
      {
        id: 'disc-3',
        text: '來到屋頂看見五彩繽紛的花園與太陽能板映入眼簾',
      },
      {
        id: 'disc-4',
        text: '臨別回望這座魔法學校，決定在生活中落實節能減碳',
      },
    ],
    slotHints: [
      '第 1 步是「剛抵達遠望」：一開始遠看建築外觀時，大家心情如何？',
      '第 2 步是「入室聽解說」：走進室內感到清涼後，大家想弄懂什麼秘密？',
      '第 3 步是「登頂大開眼界」：上到屋頂時，哪幅美景立刻映入眼簾？',
      '第 4 步是「臨別立志」：參觀完準備離開回望時，大家獲得了什麼生活啟發？',
    ],
    explanation: '興致高昂遠望 ➔ 入室一探究竟 ➔ 登頂花海映入眼簾 ➔ 臨別立志節能減碳，路線與心情完全同步！',
  },
  {
    id: 'l02-s4-seq-writing-blueprint',
    badgeLabel: '遊記寫作結構藍圖排序',
    prompt: '如果你要仿照本課寫一篇「綠建築參觀遊記」，請依移步換景架構排好四段大綱！',
    sceneHint: '依「遠看外觀 ➔ 室內體驗 ➔ 高處亮點 ➔ 回望結尾」的寫作脈絡排列！',
    orderedSteps: [
      {
        id: 'plan-1',
        text: '第一段（由遠而近）：描寫從樹林外遠望建築的獨特外型',
      },
      {
        id: 'plan-2',
        text: '第二段（步入室內）：記錄沒開冷氣的清涼體感與通風導覽',
      },
      {
        id: 'plan-3',
        text: '第三段（登上頂樓）：介紹屋頂空中花園、太陽能板與控制臺',
      },
      {
        id: 'plan-4',
        text: '第四段（離開回望）：抒發讚嘆心情並寫出自己的節能行動',
      },
    ],
    slotHints: [
      '第 1 步是文章開頭：寫參觀遊記時，通常先從哪個遠景描寫建築外觀？',
      '第 2 步是進屋之後：開頭看完外觀，接著應該先寫哪一段室內體驗與解說？',
      '第 3 步是參觀高潮：寫完室內後，再順著動線往上寫哪一段頂樓亮點？',
      '第 4 步是全篇結尾：參觀結束離開時，要用哪一段來抒發讚嘆與啟發？',
    ],
    explanation: '掌握「遠望外觀 ➔ 室內體驗 ➔ 登頂亮點 ➔ 回望收尾」四段法，寫參觀遊記就能條理分明！',
  },
];

const STAGE4_METHOD_POOL: readonly L02Stage4MethodTask[] = [
  {
    id: 'l02-s4-method-metaphor',
    kind: 'explanation_method',
    badgeLabel: '統整活動一：說明手法偵探',
    focusChip: '舉例・比較・數字・譬喻',
    excerpt: '綠色魔法學校就像一棟「會呼吸的房子」，外觀彷彿一艘停泊在樹林間準備啟航的白色大船。',
    prompt: '這段句子借用「會呼吸的房子」和「白色大船」打比方介紹建築特色，運用了哪一種說明手法？',
    options: [
      {
        id: 'metaphor',
        label: '譬喻說明',
        detail: '用熟悉具體的事物打比方，讓抽象特色更生動',
        wrongHint: '',
      },
      {
        id: 'number',
        label: '數字說明',
        detail: '用具體數據、比例或度數客觀呈現成效',
        wrongHint: '這句裡面完全沒有出現任何數字、百分比或溫度數據喔！看看句中「就像、彷彿」是在做什麼！',
      },
      {
        id: 'example',
        label: '舉例說明',
        detail: '列舉出一個或多個具體實例來佐證概念',
        wrongHint: '這裡不是列舉「像是寶特瓶地毯、淤泥磚」這類實際例子，而是把建築比喻成大船與會呼吸的房子喔！',
      },
    ],
    correctOptionId: 'metaphor',
    explanation: '用「就像、彷彿」把綠建築比喻成會呼吸的房子與白色大船，讓讀者一秒浮現畫面，正是「譬喻說明」！',
    misconceptionTag: 'md_4b_l02_explanation_method',
  },
  {
    id: 'l02-s4-method-number',
    kind: 'explanation_method',
    badgeLabel: '統整活動一：說明手法偵探',
    focusChip: '舉例・比較・數字・譬喻',
    excerpt: '透過自然通風、遮陽設計與太陽能發電，這座綠建築全年可省下超過百分之六十五的用電量，室內也能自然降溫約三到五度。',
    prompt: '這段說明特別寫出「百分之六十五」與「三到五度」，主要運用了哪一種說明手法？',
    options: [
      {
        id: 'number',
        label: '數字說明',
        detail: '以具體數據與量化比例讓說明更客觀精準',
        wrongHint: '',
      },
      {
        id: 'metaphor',
        label: '譬喻說明',
        detail: '借用另一種熟悉事物來打比方',
        wrongHint: '句子沒有把綠建築比喻成大船或動物，而是直接給出省電比例與降溫的具體數值喔！',
      },
      {
        id: 'example',
        label: '舉例說明',
        detail: '列舉具體物品實例來補充說明',
        wrongHint: '這裡最鮮明的特色是「百分之六十五、三到五度」這些精確數據，找找對應數據的說明手法！',
      },
    ],
    correctOptionId: 'number',
    explanation: '引用「百分之六十五」「三到五度」這類精準數據，能讓讀者清楚感受到節能效果，這就是「數字說明」！',
    misconceptionTag: 'md_4b_l02_explanation_method',
  },
  {
    id: 'l02-s4-method-example',
    kind: 'explanation_method',
    badgeLabel: '統整活動一：說明手法偵探',
    focusChip: '舉例・比較・數字・譬喻',
    excerpt: '綠色魔法學校處處運用環保再生建材，例如用回收寶特瓶抽絲編織的地毯，以及用水庫淤泥燒製而成的環保磚。',
    prompt: '這段介紹環保建材時，特別舉出「回收寶特瓶地毯」與「水庫淤泥環保磚」，運用了哪一種說明手法？',
    options: [
      {
        id: 'example',
        label: '舉例說明',
        detail: '舉出具體真實的事例讓抽象名詞變得好懂',
        wrongHint: '',
      },
      {
        id: 'compare',
        label: '比較說明',
        detail: '把兩種不同事物並排對照突顯差異',
        wrongHint: '這裡並沒有拿兩棟房子或兩種建材互相比較高低優劣，而是用「例如」列舉具體實例喔！',
      },
      {
        id: 'number',
        label: '數字說明',
        detail: '列出精確數據、百分比或重量長度',
        wrongHint: '句中沒有出現具體數量或百分比，關鍵詞是「例如……」後面列出的兩種真實建材喔！',
      },
    ],
    correctOptionId: 'example',
    explanation: '用「例如」舉出寶特瓶地毯、水庫淤泥磚等真實案例，讓「環保再生建材」立刻具體有感，就是「舉例說明」！',
    misconceptionTag: 'md_4b_l02_explanation_method',
  },
  {
    id: 'l02-s4-method-compare',
    kind: 'explanation_method',
    badgeLabel: '統整活動一：說明手法偵探',
    focusChip: '舉例・比較・數字・譬喻',
    excerpt: '一般傳統辦公大樓夏天往往需要長時間緊閉窗戶狂吹冷氣；相反的，綠色魔法學校靠自然通風對流就能保持清涼舒爽，耗電量遠低於傳統大樓。',
    prompt: '這段文字把「一般傳統辦公大樓」和「綠色魔法學校」放在一起對照，運用了哪一種說明手法？',
    options: [
      {
        id: 'compare',
        label: '比較說明',
        detail: '將兩種事物並排對照，突顯主角的獨特優點',
        wrongHint: '',
      },
      {
        id: 'metaphor',
        label: '譬喻說明',
        detail: '用比喻把建築想像成另一種形象',
        wrongHint: '句子裡沒有「像、彷彿」打比方，而是用「相反的、遠低於」將兩類建築互相對照喔！',
      },
      {
        id: 'number',
        label: '數字說明',
        detail: '運用具體數字或百分比數據客觀呈現',
        wrongHint: '這裡沒有寫出任何具體數字，重點是把「傳統大樓」和「綠色魔法學校」的差異擺在一起看喔！',
      },
    ],
    correctOptionId: 'compare',
    explanation: '把傳統大樓與綠色魔法學校並排對照，讓綠建築的省電與通風優勢一目了然，正是「比較說明」！',
    misconceptionTag: 'md_4b_l02_explanation_method',
  },
  {
    id: 'l02-s4-method-route-skill',
    kind: 'explanation_method',
    badgeLabel: '遊記寫作手法偵探',
    focusChip: '移步換景寫作特色',
    excerpt: '作者先寫從樹林外遠望建築外觀，接著走進室內體驗清涼、再搭上屋頂看空中花園與太陽能板，最後離開時回望讚嘆。',
    prompt: '這種「隨著腳步移動變換地點，逐一描寫眼前所見景物」的寫作手法，稱為什麼？',
    options: [
      {
        id: 'moving-view',
        label: '移步換景（空間參觀順序）',
        detail: '跟著參觀動線一步步切換場景，讓讀者宛如親臨現場',
        wrongHint: '',
      },
      {
        id: 'flashback',
        label: '倒敘回憶法',
        detail: '先寫多年後的結局，再倒回童年往事',
        wrongHint: '倒敘法是把時間順序倒過來寫；本課是順著腳步從外到內、再到屋頂，按空間動線一路寫下去喔！',
      },
      {
        id: 'number-list',
        label: '純數字統計表',
        detail: '只羅列冰冷數字而不描寫參觀動線',
        wrongHint: '本課生動描繪了遠望、進屋、登頂、回望的每一步風景，絕不只是純數字表格喔！',
      },
    ],
    correctOptionId: 'moving-view',
    explanation: '隨著腳步移動依序切換描寫不同場景，讓讀者像跟著導覽員一起走遍校舍，這就是「移步換景」！',
    misconceptionTag: 'md_4b_l02_explanation_method',
  },
  {
    id: 'l02-s4-method-contrast-pair',
    kind: 'explanation_method',
    badgeLabel: '統整活動一：手法辨別進階',
    focusChip: '譬喻 vs. 舉例 vs. 比較',
    excerpt: '導覽員介紹太陽能板時說：「它就像幫屋頂撐起一把會發電的大陽傘！」',
    prompt: '導覽員這句話巧妙運用了統整活動一的哪一種說明手法，幫助大家馬上聽懂太陽能板的雙重功用？',
    options: [
      {
        id: 'metaphor',
        label: '譬喻說明',
        detail: '把太陽能板比作「會發電的大陽傘」，生動呈現遮陽兼發電',
        wrongHint: '',
      },
      {
        id: 'example',
        label: '舉例說明',
        detail: '列舉多種不同的發電廠實例來介紹',
        wrongHint: '導覽員沒有列舉其他電廠或多種產品例子，而是用「就像……大陽傘」來打比方喔！',
      },
      {
        id: 'compare',
        label: '比較說明',
        detail: '比較兩款不同牌子太陽能板的價格高低',
        wrongHint: '這句沒有拿兩種東西互比高下，而是把太陽能板比喻成生活中常見的「大陽傘」喔！',
      },
    ],
    correctOptionId: 'metaphor',
    explanation: '把太陽能板比喻成「會發電的大陽傘」，一句「譬喻說明」就把遮陽與發電兩個功能講得超傳神！',
    misconceptionTag: 'md_4b_l02_explanation_method',
  },
];

export function createEmptyL02Stage4Slots(): L02Stage4Slots {
  return [null, null, null, null];
}

export function placeL02Stage4Slot(slots: L02Stage4Slots, stepId: string): L02Stage4Slots {
  if (slots.includes(stepId)) return slots;
  const emptyIdx = slots.indexOf(null);
  if (emptyIdx < 0) return slots;
  const next: L02Stage4Slots = [...slots] as L02Stage4Slots;
  next[emptyIdx] = stepId;
  return next;
}

export function removeL02Stage4Slot(slots: L02Stage4Slots, slotIndex: number): L02Stage4Slots {
  if (slotIndex < 0 || slotIndex >= 4 || slots[slotIndex] === null) return slots;
  const next: L02Stage4Slots = [...slots] as L02Stage4Slots;
  next[slotIndex] = null;
  return next;
}

export function generateMandarin4bL02Stage4Round(
  rng: Mandarin4bL02RngFn = Math.random
): L02Stage4Task[] {
  const [seqTpl] = drawFreshItems({
    deckKey: 'mandarin-4b-l02-s4-sequence',
    pool: STAGE4_SEQUENCE_TEMPLATES,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });

  const letters: readonly ClueLetterCode[] = ['A', 'B', 'C', 'D'];
  const shuffledRaw = shuffleNotMatchingOrder(seqTpl.orderedSteps, (s) => s.id, rng);
  const shuffledSteps = shuffledRaw.map((step, idx) => ({
    id: step.id,
    code: letters[idx],
    text: step.text,
  })) as [L02Stage4StepCard, L02Stage4StepCard, L02Stage4StepCard, L02Stage4StepCard];

  const seqTask: L02Stage4SequenceTask = {
    kind: 'tour_sequence',
    id: seqTpl.id,
    badgeLabel: seqTpl.badgeLabel,
    prompt: seqTpl.prompt,
    sceneHint: seqTpl.sceneHint,
    shuffledSteps,
    correctOrder: seqTpl.orderedSteps.map((s) => s.id) as [string, string, string, string],
    slotHints: seqTpl.slotHints,
    explanation: seqTpl.explanation,
    misconceptionTag: 'md_4b_l02_tour_sequence',
  };

  const methodTasks = drawFreshItems({
    deckKey: 'mandarin-4b-l02-s4-method',
    pool: STAGE4_METHOD_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER,
  }).map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));

  return [seqTask, ...methodTasks];
}

export interface L02Stage4SequenceEvalResult extends Mandarin4bL02EvalResult {
  reasonKey: 'solved' | 'incomplete' | 'wrong_order';
  firstWrongIndex: number | null;
}

export function evaluateL02Stage4Sequence(
  task: L02Stage4SequenceTask,
  slots: readonly (string | null)[]
): L02Stage4SequenceEvalResult {
  const normalized = [0, 1, 2, 3].map((i) => slots[i] ?? null);
  const missingCount = normalized.filter((v) => v === null).length;
  if (missingCount > 0) {
    return {
      passed: false,
      reasonKey: 'incomplete',
      firstWrongIndex: null,
      feedback: `還有 ${missingCount} 張路線卡片還沒放進順序格中，先全部排滿再按下送出喔！`,
    };
  }

  for (let i = 0; i < 4; i += 1) {
    if (normalized[i] !== task.correctOrder[i]) {
      return {
        passed: false,
        reasonKey: 'wrong_order',
        firstWrongIndex: i,
        feedback: `第 ${i + 1} 站順序再檢查看看！${task.slotHints[i]}（點一下該格即可單格退回調整！）`,
      };
    }
  }

  return {
    passed: true,
    reasonKey: 'solved',
    firstWrongIndex: null,
    feedback: `移步換景路線完全正確！${task.explanation}`,
  };
}

export function evaluateL02Stage4Method(
  task: L02Stage4MethodTask,
  selectedOptionId: string | null
): Mandarin4bL02EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一種說明或寫作手法卡片，再按下「送出判斷」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `說明手法偵探破案成功！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint || '再重讀一次摘錄句裡的關鍵訊號（例如、比較、數據或比喻），換一張卡片試試！',
  };
}

/* ============================================================================
 * 第 5 關｜節能減碳邏輯挑戰室（動態 6 選 3）
 * - Step 0：CausalDominoGame（3 模板）↔ ContradictionCourtGame（3 模板）
 * - Step 1：迷思抓錯（4 題）↔ 線索推理（4 題）
 * - Step 2：居家節能設計壓軸思辨（4 題）
 * ========================================================================== */

interface L02DominoTemplate {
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

const STAGE5_DOMINO_TEMPLATES: readonly L02DominoTemplate[] = [
  {
    templateId: 'l02_airflow_cooling_chain',
    chainBadge: '會呼吸的房子因果骨牌',
    chainTitle: '排出綠色魔法學校如何靠「自然通風對流」讓室內清涼又省電的 4 步因果鏈！',
    orderedSteps: [
      {
        id: 'af-1',
        text: '同學走進室內參觀活動，空間裡逐漸累積較溫暖的熱空氣',
      },
      {
        id: 'af-2',
        text: '熱空氣變輕不斷往上升，順著屋頂高處的通風塔排出屋外',
      },
      {
        id: 'af-3',
        text: '戶外樹蔭下的涼爽空氣透過低處百葉通風門源源不絕流入補位',
      },
      {
        id: 'af-4',
        text: '室內形成自然循環對流，不必整天開冷氣也能清涼舒爽並大幅省電',
      },
    ],
    slotHints: [
      '第 1 步是「熱氣來源」：大家在室內空間活動時，空氣溫度先產生什麼變化？',
      '第 2 步是「熱升排氣」：變輕的熱空氣會往哪裡飄、從建築的哪個高處排出？',
      '第 3 步是「冷風補位」：熱空氣排出後，戶外涼爽空氣從哪裡流進室內？',
      '第 4 步是「節能成效」：低進高出形成自然對流後，帶來什麼涼爽又省電的結果？',
    ],
    summaryText:
      '室內累積熱空氣 ➔ 熱氣上升由通風塔排出 ➔ 涼風經百葉通風門流入 ➔ 自然對流清涼又節能，這就是會呼吸的房子！',
  },
  {
    templateId: 'l02_solar_roof_chain',
    chainBadge: '屋頂綠能魔法因果骨牌',
    chainTitle: '排出屋頂「太陽能板、船形控制臺與空中花園」如何把烈日化為節能魔法的 4 步因果鏈！',
    orderedSteps: [
      {
        id: 'sr-1',
        text: '晴朗白天強烈陽光直射綠色魔法學校寬廣的建築屋頂',
      },
      {
        id: 'sr-2',
        text: '屋頂太陽能光電板與空中花園耐旱植栽一起遮擋日曬、隔絕高溫',
      },
      {
        id: 'sr-3',
        text: '搭配船形控制臺隨季節調整角度，太陽能板將吸收的光能轉為潔淨電力',
      },
      {
        id: 'sr-4',
        text: '頂樓有效降溫又能自給再生綠電，實踐零碳排的綠建築目標',
      },
    ],
    slotHints: [
      '第 1 步是「自然能源登場」：晴朗白天時，是什麼自然力量先照射到屋頂上？',
      '第 2 步是「屋頂遮陽隔熱」：面對烈日直射，太陽能板和空中花園先發揮什麼保護作用？',
      '第 3 步是「調角收光發電」：船形控制臺隨季節調好角度後，太陽能板把陽光轉變成什麼？',
      '第 4 步是「雙重綠能成果」：既降溫又發電，最後達成什麼零碳建築成效？',
    ],
    summaryText:
      '陽光直射屋頂 ➔ 光電板與空中花園遮陽隔熱 ➔ 船形控制臺調角高效發電 ➔ 降溫與綠電雙贏，超厲害的屋頂魔法！',
  },
  {
    templateId: 'l02_home_eco_chain',
    chainBadge: '節能減碳生活因果骨牌',
    chainTitle: '排出從「走訪綠色魔法學校」到「在家落實節能減碳」的 4 步行動因果鏈！',
    orderedSteps: [
      {
        id: 'he-1',
        text: '興致高昂走進綠色魔法學校，聽導覽員解說並親身體驗綠建築原理',
      },
      {
        id: 'he-2',
        text: '學會自然通風、遮陽隔熱與善用環保再生資源等節能減碳巧思',
      },
      {
        id: 'he-3',
        text: '回家與家人一起落實開窗對流、西曬遮陽、隨手關燈與重複使用物品',
      },
      {
        id: 'he-4',
        text: '家庭日常用電量與碳排放明顯減少，用雙手守護涼爽潔淨的地球',
      },
    ],
    slotHints: [
      '第 1 步是「實地參訪」：這段轉變一開始是從哪一場校外參觀體驗展開的？',
      '第 2 步是「掌握原理」：聽完導覽並一探究竟後，我們學到了哪些綠建築巧思？',
      '第 3 步是「居家實踐」：把學到的知識帶回家後，全家在生活中採取了哪些具體行動？',
      '第 4 步是「守護地球」：長期落實居家節能行動，最後為環境帶來什麼正向改變？',
    ],
    summaryText:
      '實地參訪體驗 ➔ 理解綠建築原理 ➔ 居家落實通風省電 ➔ 減少碳排守護地球，魔法其實就握在我們手中！',
  },
];

interface L02CourtRawClue {
  id: string;
  speaker: string;
  text: string;
  badgeText: string;
}

interface L02CourtTemplate {
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  rawClues: readonly [L02CourtRawClue, L02CourtRawClue, L02CourtRawClue, L02CourtRawClue];
  conflictPair: readonly [string, string];
  rawReasons: readonly [
    { id: string; text: string; isCorrect: boolean },
    { id: string; text: string; isCorrect: boolean },
    { id: string; text: string; isCorrect: boolean },
  ];
  resolutionSummary: string;
}

/**
 * 矛盾法庭題庫：嚴守完全中性標籤（絕不使用任何暗示破梗詞）
 * 且每題皆通過 verifyUniqueContradictionWitness 驗證唯一衝突對
 */
const STAGE5_COURT_TEMPLATES: readonly L02CourtTemplate[] = [
  {
    templateId: 'l02_court_airflow_direction',
    caseBadge: '綠建築矛盾法庭',
    caseTitle: '通風系統觀測案：綠色魔法學校如何讓室內不開冷氣也涼爽？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '建築導覽小組',
        badgeText: '導覽筆記',
        text: '室內熱空氣往上升從屋頂高處通風塔排出，戶外冷空氣再從低處百葉通風門流入形成自然對流。',
      },
      {
        id: 'clue-b',
        speaker: '校園見聞紀錄',
        badgeText: '觀察手記',
        text: '這棟房子必須把低處百葉通風門與高處通風塔全年完全封死不通風，室內才能產生自然對流降溫。',
      },
      {
        id: 'clue-c',
        speaker: '屋頂植栽隊',
        badgeText: '園藝紀錄',
        text: '屋頂空中花園種植了五彩繽紛的耐旱原生植物，可協助屋頂隔熱並美化環境。',
      },
      {
        id: 'clue-d',
        speaker: '語文筆記組',
        badgeText: '詞彙整理',
        text: '「一探究竟」用來形容充滿好奇，想深入查訪把事情原理徹底弄清楚。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張指出靠高處通風塔排熱氣、低處百葉通風門引涼風形成對流，另一張卻稱要全部封死不通風才能對流，兩張正面矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為屋頂空中花園絕不能種耐旱植物，所以園藝紀錄互相衝突。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為「一探究竟」是形容色彩很多，所以語文筆記組的整理自相矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '建築導覽小組說明「低處進冷風、高處排熱氣」形成自然對流，校園見聞紀錄卻說要把出入口完全封死，兩張筆記直接衝突！',
  },
  {
    templateId: 'l02_court_solar_console',
    caseBadge: '綠建築矛盾法庭',
    caseTitle: '屋頂光電觀測案：屋頂太陽能板與船形控制臺有什麼功能？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '綠能觀察隊',
        badgeText: '屋頂紀錄',
        text: '屋頂太陽能板能同時替校舍遮陽隔熱並發電，搭配船形控制臺可隨季節調整角度提升效率。',
      },
      {
        id: 'clue-b',
        speaker: '設施抄錄本',
        badgeText: '手記摘要',
        text: '屋頂上的太陽能板只是裝飾用鐵片，既無法遮陽也不能發電，且角度全年固定鎖死絕不調整。',
      },
      {
        id: 'clue-c',
        speaker: '遊記導覽組',
        badgeText: '路線摘要',
        text: '課文採用移步換景順序：先由樹林遠望外觀，再進室內體驗清涼，接著登頂參觀最後回望讚嘆。',
      },
      {
        id: 'clue-d',
        speaker: '字形研究站',
        badgeText: '部首筆記',
        text: '「大廳」是广部指寬敞室內空間，「聽講」是耳部指用耳朵聆聽。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張記錄太陽能板可遮陽發電並隨季節調角度，另一張卻稱只是裝飾鐵片不能遮陽發電且角度鎖死，兩張完全衝突！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為參觀遊記只能寫屋頂不能寫樹林遠望，所以路線摘要互相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為「大廳」和「聽講」兩個字的部首一模一樣，所以部首筆記不成立。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '綠能觀察隊證實屋頂太陽能板兼顧遮陽發電且可隨季調角，設施抄錄本卻說純屬無功能鎖死鐵片，一對照馬上破案！',
  },
  {
    templateId: 'l02_court_eco_materials',
    caseBadge: '綠建築矛盾法庭',
    caseTitle: '環保建材審查案：綠色魔法學校如何選擇建材與節能方式？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '建材研究組',
        badgeText: '建材清單',
        text: '這棟綠建築善用回收寶特瓶地毯與水庫淤泥環保磚等再生建材，從建材到日常都貫徹節能減碳。',
      },
      {
        id: 'clue-b',
        speaker: '訪客備忘錄',
        badgeText: '隨手筆記',
        text: '為了顯得豪華氣派，綠色魔法學校完全禁止使用任何回收再生建材，並且堅持全天最高耗電運轉冷氣。',
      },
      {
        id: 'clue-c',
        speaker: '閱讀探索社',
        badgeText: '統整筆記',
        text: '統整活動一介紹了舉例、比較、數字與譬喻四種常見說明方式，能讓說明文更清楚生動。',
      },
      {
        id: 'clue-d',
        speaker: '讀音小站',
        badgeText: '字音紀錄',
        text: '「轉動角度」的「轉」讀作三聲 ㄓㄨㄢˇ，而「旋轉」的「轉」讀作四聲 ㄓㄨㄢˋ。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張指出校舍善用回收再生建材並貫徹節能減碳，另一張卻稱禁止使用再生建材並全天最高耗電開冷氣，兩張正面打架！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為說明文只能用數字不能用譬喻或舉例，所以統整筆記互相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為「轉動」和「旋轉」讀音完全相同，所以字音紀錄有衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '建材研究組記錄了回收寶特瓶地毯與淤泥磚等節能設計，訪客備忘錄卻稱全面禁用再生建材並全天高耗電，矛盾立現！',
  },
];

export interface L02Stage5MythTask {
  kind: 'green_myth';
  id: string;
  badgeLabel: string;
  statementQuote: string;
  isStatementCorrect: boolean;
  reasons: { id: string; text: string; wrongHint: string }[];
  correctReasonId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL02MisconceptionTag;
}

const STAGE5_MYTH_POOL: readonly L02Stage5MythTask[] = [
  {
    kind: 'green_myth',
    id: 'l02-s5-myth-green-paint',
    badgeLabel: '綠建築觀念迷思抓錯',
    statementQuote:
      '有人經過校門口時說：「只要把大樓外牆全部漆成綠色油漆，就算裡面全天緊閉窗戶狂開冷氣，也能稱作綠建築！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！綠建築的核心是自然通風、節能省電、環保建材與友善環境，不是看外牆油漆顏色！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為綠建築規定屋頂一定要裝滿藍色燈泡，和節能通風完全無關。',
        wrongHint: '重點不在燈泡顏色，而在建築是否做到自然通風、遮陽隔熱、環保建材與節能減碳喔！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！只要外牆刷上翠綠色油漆，大樓就會自動產生太陽能電力。',
        wrongHint: '綠色油漆並不能讓大樓自動發電或通風降溫喔！想想《綠色魔法學校》真正的綠建築魔法是什麼！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '綠建築的「綠」象徵環保與永續——自然通風、遮陽發電、再生建材與節能減碳才是真本事！',
    misconceptionTag: 'md_4b_l02_green_myth',
  },
  {
    kind: 'green_myth',
    id: 'l02-s5-myth-closed-vent',
    badgeLabel: '自然對流迷思抓錯',
    statementQuote:
      '同學猜測通風原理時說：「只要把室內高處通風塔打開，低處所有百葉通風門和窗戶全部封死，室內就會吹起最強的自然對流！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！自然對流需要高處排熱氣、低處引進戶外涼風形成循環，封死進風口氣流會停滯！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為熱空氣其實非常重，只會從地板縫隙鑽進地底下不會往上升。',
        wrongHint: '熱空氣受熱會變輕往上升喔！封死低處進風口真正的問題是沒有涼風進來補位形成對流！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！門窗越密閉不透風，室內自然對流速度就會越快。',
        wrongHint: '進風口被封死時空氣沒有路徑流入，反而會讓室內悶熱不流通喔！想想一進一出的對流原理！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '高處通風塔排出熱氣、低處百葉通風門引進涼風，進出口通暢才能讓房子自在呼吸！',
    misconceptionTag: 'md_4b_l02_green_myth',
  },
  {
    kind: 'green_myth',
    id: 'l02-s5-myth-polyphone',
    badgeLabel: '語文讀音迷思抓錯',
    statementQuote:
      '同學複習多音字時說：「『一扇百葉門』和『拿蒲扇輕輕扇風』裡的『扇』，還有『轉動角度』和『快速旋轉』裡的『轉』，讀音全都一模一樣！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！「一扇門」唸 ㄕㄢˋ、「扇風」唸 ㄕㄢ；「轉動角度」唸 ㄓㄨㄢˇ、「旋轉」唸 ㄓㄨㄢˋ，依詞性語境各有讀音！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為國語裡「扇」和「轉」根本沒有任何其他讀音，全部都要唸輕聲。',
        wrongHint: '「扇」和「轉」可不是唸輕聲喔！比比看名詞／量詞和動詞、改變方向和繞圈旋轉的聲調差別！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！只要是同一個國字，不管放在什麼詞語裡面讀音都絕對不會改變。',
        wrongHint: '國語有許多多音字，像本課的「扇、轉、空、落」都會隨著詞義與詞性切換讀音喔！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '掌握多音字隨語境切換讀音的規律，朗讀課文和造詞都能又準又流利！',
    misconceptionTag: 'md_4b_l02_green_myth',
  },
  {
    kind: 'green_myth',
    id: 'l02-s5-myth-writing',
    badgeLabel: '說明手法迷思抓錯',
    statementQuote:
      '有人寫綠建築介紹文時說：「說明文只能照抄枯燥的專有名詞，絕對不可以用譬喻、舉例或比較來幫助讀者理解！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！善用譬喻、舉例、比較與數字四種說明手法，能讓抽象的建築原理變得既客觀又生動好懂！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為說明文只能畫漫畫，一個字都不能寫。',
        wrongHint: '說明文當然需要清楚的文字介紹，搭配統整活動一教的四種說明手法更能讓讀者輕鬆秒懂喔！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！把綠建築比喻成「會呼吸的房子」會讓說明文完全失去正確性。',
        wrongHint: '恰當的譬喻說明（像「會呼吸的房子」）能幫讀者秒懂自然通風對流，讓知識更有畫面感喔！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '統整活動一的「舉例、比較、數字、譬喻」四招並用，就是寫出高分知識介紹文的秘密武器！',
    misconceptionTag: 'md_4b_l02_green_myth',
  },
];

export interface L02Stage5DeductionCard {
  id: string;
  title: string;
  subtitle: string;
  wrongHint: string;
}

export interface L02Stage5DeductionTask {
  kind: 'green_deduction';
  id: string;
  badgeLabel: string;
  prompt: string;
  clues: readonly string[];
  cards: L02Stage5DeductionCard[];
  correctCardId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL02MisconceptionTag;
}

const STAGE5_DEDUCTION_POOL: readonly L02Stage5DeductionTask[] = [
  {
    kind: 'green_deduction',
    id: 'l02-s5-ded-tower',
    badgeLabel: '綠建築構造檔案推理',
    prompt: '根據三條建築線索，逐一排除不合的構造卡，鎖定唯一吻合的設備！',
    clues: [
      '線索一：它不是種植五彩繽紛耐旱花草的屋頂庭園。',
      '線索二：它也不是裝在室內低處負責引進戶外涼風的門窗。',
      '線索三：它矗立在屋頂高處，專門將室內受熱上升的熱空氣排出屋外。',
    ],
    cards: [
      {
        id: 'card-tower',
        title: '屋頂通風塔',
        subtitle: '高處排氣構造・協助上升熱空氣排出屋外',
        wrongHint: '',
      },
      {
        id: 'card-garden',
        title: '屋頂空中花園',
        subtitle: '覆土植栽隔熱・種滿耐旱原生花卉',
        wrongHint: '線索一已經排除了種植耐旱花草的庭園，先把空中花園排除再比對吧！',
      },
      {
        id: 'card-louvers',
        title: '低處百葉通風門',
        subtitle: '低處進風構造・引導戶外清涼空氣流入室內',
        wrongHint: '線索二排除了裝在低處引進涼風的門窗，看看線索三指的高處排氣構造是哪一個！',
      },
      {
        id: 'card-carpet',
        title: '回收寶特瓶地毯',
        subtitle: '室內環保建材・由廢棄寶特瓶再生編織而成',
        wrongHint: '地毯鋪在室內地板上，並不是矗立在屋頂高處排出熱空氣的構造喔！對照線索三再選一張！',
      },
    ],
    correctCardId: 'card-tower',
    explanation: '排除空中花園、低處百葉門與地板建材，三條線索百分百鎖定「屋頂通風塔」！',
    misconceptionTag: 'md_4b_l02_clue_deduction',
  },
  {
    kind: 'green_deduction',
    id: 'l02-s5-ded-metaphor',
    badgeLabel: '統整活動一手法推理',
    prompt: '根據三條閱讀線索，排除不合的卡片，找出課文形容「會呼吸的房子」所用的說明手法！',
    clues: [
      '線索一：它不是用「百分之六十五、三到五度」這類精確數據來呈現成效。',
      '線索二：它也不是把傳統大樓與綠建築並列對照優缺點。',
      '線索三：它借用大家熟悉的「大船」與「會呼吸的生命」打比方，讓建築形象鮮明。',
    ],
    cards: [
      {
        id: 'card-metaphor',
        title: '譬喻說明',
        subtitle: '以熟悉事物打比方，讓抽象原理生動有畫面',
        wrongHint: '',
      },
      {
        id: 'card-number',
        title: '數字說明',
        subtitle: '列出具體比例、溫度或數量讓說明客觀精準',
        wrongHint: '線索一明確排除了具體數據與百分比，先把數字說明排除掉吧！',
      },
      {
        id: 'card-compare',
        title: '比較說明',
        subtitle: '將兩種事物並排對照突顯彼此差異',
        wrongHint: '線索二已經排除了並排對照兩棟建築的寫法，再對照線索三的關鍵詞「打比方」！',
      },
      {
        id: 'card-example',
        title: '舉例說明',
        subtitle: '用「例如……」列舉寶特瓶地毯等具體實例',
        wrongHint: '線索三說的是借用「大船、會呼吸」來打比方，而不是列舉真實物品例子喔！',
      },
    ],
    correctCardId: 'card-metaphor',
    explanation: '排除數字、比較與舉例，借熟悉事物打比方的手法正是「譬喻說明」！',
    misconceptionTag: 'md_4b_l02_clue_deduction',
  },
  {
    kind: 'green_deduction',
    id: 'l02-s5-ded-idiom',
    badgeLabel: '綠建築詞庫檔案推理',
    prompt: '根據三條成語線索，排除不合的成語卡，找出最符合描述的本課成語！',
    clues: [
      '線索一：這個成語不是用來形容花朵或燈飾「色彩繁多豔麗」。',
      '線索二：它也不是用來描寫風景突然「呈現在視線眼前」。',
      '線索三：它用來表達對未知事物充滿好奇，想深入觀察查清其中奧祕。',
    ],
    cards: [
      {
        id: 'card-yitan',
        title: '一探究竟',
        subtitle: '深入探索查訪，把事情真相與原理弄清楚',
        wrongHint: '',
      },
      {
        id: 'card-wucai',
        title: '五彩繽紛',
        subtitle: '形容顏色繁多而鮮豔美麗',
        wrongHint: '線索一已經排除了形容色彩繁多的成語，先把「五彩繽紛」排除吧！',
      },
      {
        id: 'card-yingru',
        title: '映入眼簾',
        subtitle: '形容景物自然進入視線、呈現在眼前',
        wrongHint: '線索二排除了描寫風景進入視線的成語，看看線索三強調的「深入查清奧祕」！',
      },
      {
        id: 'card-jieneng',
        title: '節能減碳',
        subtitle: '節約能源並減少二氧化碳排放的環保行動',
        wrongHint: '「節能減碳」是環保省電的做法，不是表達「好奇想深入查清奧祕」喔！再對照線索三！',
      },
    ],
    correctCardId: 'card-yitan',
    explanation: '線索三明確指向深入查訪原理的「一探究竟」，排除干擾項後一眼就鎖定！',
    misconceptionTag: 'md_4b_l02_clue_deduction',
  },
  {
    kind: 'green_deduction',
    id: 'l02-s5-ded-solar',
    badgeLabel: '屋頂魔法設施推理',
    prompt: '根據三條屋頂線索，排除不合的設備卡，找出兼具遮陽發電與季節調角的組合！',
    clues: [
      '線索一：它不鋪在室內地面，也不是用寶特瓶製成的地毯。',
      '線索二：它不裝在一樓牆面低處，不是用來進風的百葉門。',
      '線索三：它架設在建築屋頂，既能遮陽發電，還能配合船形控制臺隨季節調整角度。',
    ],
    cards: [
      {
        id: 'card-solar-console',
        title: '屋頂太陽能板＆船形控制臺',
        subtitle: '遮陽兼發電・隨四季日照調整最佳角度',
        wrongHint: '',
      },
      {
        id: 'card-pet-carpet',
        title: '再生寶特瓶地毯',
        subtitle: '室內環保地坪・廢棄塑膠瓶循環再利用',
        wrongHint: '線索一已經排除了鋪在室內的寶特瓶地毯，先把這張卡排除吧！',
      },
      {
        id: 'card-louver-door',
        title: '一樓百葉通風門',
        subtitle: '低處通風入口・引進樹林間的涼爽微風',
        wrongHint: '線索二明確排除了裝在一樓低處的百葉門，再看線索三提到的屋頂發電與調角構造！',
      },
      {
        id: 'card-mud-brick',
        title: '水庫淤泥環保磚',
        subtitle: '環保建築牆磚・善用清淤泥土燒製減廢',
        wrongHint: '環保磚屬於牆面或步道建材，不會發電也不能隨季節調整日照角度喔！',
      },
    ],
    correctCardId: 'card-solar-console',
    explanation: '設在屋頂、兼顧遮陽發電與隨季節調整角度的正是「屋頂太陽能板＆船形控制臺」！',
    misconceptionTag: 'md_4b_l02_clue_deduction',
  },
];

export interface L02Stage5DecisionOption {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L02Stage5DecisionTask {
  id: string;
  badgeLabel: string;
  scenario: string;
  prompt: string;
  options: L02Stage5DecisionOption[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL02MisconceptionTag;
}

const STAGE5_DECISION_POOL: readonly L02Stage5DecisionTask[] = [
  {
    id: 'l02-s5-dec-summer-home',
    badgeLabel: '居家節能設計思辨',
    scenario: '週六下午太陽正大，客廳感覺有點悶熱，你想效法綠色魔法學校打造「會呼吸的客廳」。',
    prompt: '身為小小綠建築設計師，哪一種居家降溫方案最兼顧舒適與節能減碳？',
    options: [
      {
        id: 'cross-breeze-shade',
        label: '先拉上西曬窗的隔熱窗簾遮陽、打開對角窗戶促進自然對流，必要時冷氣設 26 到 28 度搭電扇循環',
        detail: '結合遮陽隔熱、自然對流與適溫省電的滿分居家綠建築策略',
        wrongHint: '',
      },
      {
        id: 'max-ac-open-door',
        label: '把客廳冷氣直接調到最低 16 度，同時把大門和所有窗戶大開吹涼風',
        detail: '冷氣外洩且壓縮機全速高耗電運轉',
        wrongHint: '開著門窗吹 16 度超強冷氣會讓冷氣不斷外洩、浪費大量電力，背離節能減碳精神喔！',
      },
      {
        id: 'seal-all-no-shade',
        label: '拉開所有窗簾讓烈日直射客廳，同時把全屋窗戶緊閉不讓空氣流通',
        detail: '既無遮陽又無通風，會讓室內越曬越悶熱',
        wrongHint: '讓烈日直射又緊閉窗戶只會把客廳變成大烤箱喔！想想遮陽與對流怎麼互相配合！',
      },
    ],
    correctOptionId: 'cross-breeze-shade',
    explanation: '遮陽隔熱＋開窗對流＋冷氣適溫搭電扇，不用大興土木也能把客廳變成清涼省電的魔法空間！',
    misconceptionTag: 'md_4b_l02_home_energy_design',
  },
  {
    id: 'l02-s5-dec-classroom-pact',
    badgeLabel: '校園綠魔法設計思辨',
    scenario: '班上決定把教室改造成「四年級綠色魔法教室」，老師邀請大家投票訂定班級節能公約。',
    prompt: '哪一份「綠色魔法教室公約」最完整呼應《綠色魔法學校》的精神？',
    options: [
      {
        id: 'smart-classroom',
        label: '善用自然採光與前後開窗對流、離開教室隨手關燈關電扇、窗邊適度植栽遮陽並做好資源回收',
        detail: '融合自然採光通風、隨手節電與環保減廢的全方位實踐',
        wrongHint: '',
      },
      {
        id: 'lights-on-all-day',
        label: '不管天氣多晴朗都拉上黑布遮光、全天開滿所有日光燈，上體育課也不用關電扇',
        detail: '放著自然採光不用又讓無人教室持續空轉耗電',
        wrongHint: '白天晴朗卻拉黑布開滿燈、上體育課不關電扇會浪費好多電喔！想想怎麼借用自然光和隨手省電！',
      },
      {
        id: 'paint-desks-green',
        label: '只要把每張課桌椅貼上綠色色紙，平常冷氣怎麼浪費電都不必管',
        detail: '只做綠色表面裝飾卻忽略真正的節能減碳行動',
        wrongHint: '貼綠色色紙不能減少耗電喔！真正的綠魔法在於通風採光與隨手節能！',
      },
    ],
    correctOptionId: 'smart-classroom',
    explanation: '善用自然採光通風、人離隨手關電源與資源回收，全班一起動手就能讓教室天天節能減碳！',
    misconceptionTag: 'md_4b_l02_home_energy_design',
  },
  {
    id: 'l02-s5-dec-balcony-upgrade',
    badgeLabel: '居家節能設計思辨',
    scenario: '爸爸媽媽打算整理家裡西曬的陽臺與書房窗戶，減少夏天房間發燙與冷氣電費。',
    prompt: '參考綠色魔法學校的屋頂與百葉設計，哪一個陽臺改造點子最科學又實用？',
    options: [
      {
        id: 'balcony-garden-louver',
        label: '在西曬面加裝可調角度的遮陽百葉簾，並在陽臺安全區域種植耐旱小植栽幫助降溫隔熱',
        detail: '活用遮陽調角與耐旱植栽隔熱，兼顧通風採光與省水降溫',
        wrongHint: '',
      },
      {
        id: 'seal-brick-wall',
        label: '把整面陽臺窗戶全用水泥磚頭封死，從此書房白天晚上都開三盞高瓦數電燈',
        detail: '放棄自然採光與通風，大幅增加照明與空調用電',
        wrongHint: '把窗戶封死就失去自然採光和對流通風，反而更耗電喔！想想百葉簾和耐旱植物怎麼幫忙隔熱！',
      },
      {
        id: 'heat-mirror',
        label: '在陽臺鋪滿吸熱的深黑色鐵板，再放一台大暖爐對著書房吹風',
        detail: '會讓西曬陽臺蓄熱更嚴重，增加室內高溫負擔',
        wrongHint: '深黑色鐵板吸熱又開暖爐會讓夏天更熱更耗電喔！選一個能遮陽隔熱又友善環境的做法吧！',
      },
    ],
    correctOptionId: 'balcony-garden-louver',
    explanation: '可調角度百葉遮陽搭配耐旱小植栽，簡直是縮小版「空中花園＋百葉通風門」，實用又環保！',
    misconceptionTag: 'md_4b_l02_home_energy_design',
  },
  {
    id: 'l02-s5-dec-eco-fair',
    badgeLabel: '節能行動策展思辨',
    scenario: '學校舉辦「綠色魔法體驗日」邀請家長來參加，你要負責規劃攤位展示與日常節能倡議。',
    prompt: '哪一種攤位規劃最能把本課的「綠建築知識」化為人人做得到的「節能減碳行動」？',
    options: [
      {
        id: 'interactive-eco-booth',
        label: '用回收紙箱製作自然對流示範模型，邀請家長孩子一起簽署居家省電與自備環保餐具承諾卡',
        detail: '落實環保再生材料、動手科普對流原理並帶動日常減碳行動',
        wrongHint: '',
      },
      {
        id: 'disposable-giveaway',
        label: '印製上千張無法回收的亮面塑膠海報，並發送一次性電池閃光棒當贈品',
        detail: '為了辦環保活動反而製造大量塑膠廢棄物與電池垃圾',
        wrongHint: '製造大量一次性塑膠與電池垃圾跟節能減碳的精神正好相反喔！換一個言行一致的環保企劃！',
      },
      {
        id: 'idle-machines',
        label: '把十台電暖氣和十台冷氣同時開到最強放在操場上當背景展示',
        detail: '在戶外空轉高耗能家電造成嚴重能源浪費',
        wrongHint: '在戶外同時開冷氣與電暖氣會白白浪費驚人電力喔！想想怎麼用再生材料與互動體驗推廣節能！',
      },
    ],
    correctOptionId: 'interactive-eco-booth',
    explanation: '回收紙箱動手做對流模型＋居家節能承諾卡，既省資源又把《綠色魔法學校》的理念傳遞給每個家庭！',
    misconceptionTag: 'md_4b_l02_home_energy_design',
  },
];

export type L02Stage5NewTask = CausalDominoQuestion | ContradictionCourtQuestion;
export type L02Stage5ClassicTask = L02Stage5MythTask | L02Stage5DeductionTask;

export interface Mandarin4bL02Stage5DynamicRound {
  signature: string;
  newKind: CausalThinkingGameKind;
  newTask: L02Stage5NewTask;
  classicTask: L02Stage5ClassicTask;
  decisionTask: L02Stage5DecisionTask;
}

export function verifyL02CourtTemplateWitness(tpl: L02CourtTemplate) {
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
  return verifyUniqueContradictionWitness(
    predicates,
    tpl.conflictPair,
    { claimA: true, factC: true, factD: true },
    { claimA: false, factC: true, factD: true },
    allWorlds
  );
}

export function generateMandarin4bL02Stage5Round(
  rng: Mandarin4bL02RngFn = Math.random,
  options?: CausalStage5PoolOptions & { excludeSignatures?: ReadonlySet<string> }
): Mandarin4bL02Stage5DynamicRound {
  const { newKind, classicSlot } = pickNextCausalPoolKinds(rng, options);
  const excluded = options?.excludeSignatures ?? options?.prevSignatures;

  let newTask: L02Stage5NewTask;
  if (newKind === 'causal_domino') {
    const candidates = STAGE5_DOMINO_TEMPLATES.filter((t) => !excluded?.has(`cd:${t.templateId}`));
    const pool = candidates.length > 0 ? candidates : STAGE5_DOMINO_TEMPLATES;
    const [tpl] = drawFreshItems({
      deckKey: 'mandarin-4b-l02-s5-domino',
      pool,
      getId: (t) => t.templateId,
      count: 1,
      rng,
      semesterId: G4S2_SEMESTER,
    });
    newTask = buildShuffledCausalDominoQuestion({
      id: `md-4b-l02-cd-${tpl.templateId}`,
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
      deckKey: 'mandarin-4b-l02-s5-court',
      pool,
      getId: (t) => t.templateId,
      count: 1,
      rng,
      semesterId: G4S2_SEMESTER,
    });

    const witnessCheck = verifyL02CourtTemplateWitness(tpl);

    newTask = buildShuffledContradictionQuestion({
      id: `md-4b-l02-cc-${tpl.templateId}`,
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

  let classicTask: L02Stage5ClassicTask;
  if (classicSlot === 'detective') {
    const [raw] = drawFreshItems({
      deckKey: 'mandarin-4b-l02-s5-myth',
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
      deckKey: 'mandarin-4b-l02-s5-deduction',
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
    deckKey: 'mandarin-4b-l02-s5-decision',
    pool: STAGE5_DECISION_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const decisionTask: L02Stage5DecisionTask = {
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

export function evaluateL02Stage5Myth(
  task: L02Stage5MythTask,
  verdict: 'correct' | 'wrong' | null,
  selectedReasonId: string | null
): Mandarin4bL02EvalResult {
  if (!verdict) {
    return {
      passed: false,
      feedback: '請先判斷這段說法「完全正確」還是「有問題」，再選擇一句白話理由喔！',
    };
  }
  const expectedVerdict = task.isStatementCorrect ? 'correct' : 'wrong';
  if (verdict !== expectedVerdict) {
    return {
      passed: false,
      feedback:
        '停下來想想《綠色魔法學校》的綠建築原理與語文重點——這段說法真的正確嗎？換另一個判斷再試試！',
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
      picked?.wrongHint || '這句理由和綠建築或語文事實有點落差，再細讀另外兩個選項試試看！',
  };
}

export function evaluateL02Stage5Deduction(
  task: L02Stage5DeductionTask,
  selectedCardId: string | null
): Mandarin4bL02EvalResult {
  if (!selectedCardId) {
    return {
      passed: false,
      feedback: '請先用「排除」或直接點選唯一符合全部線索的檔案卡，再按下送出喔！',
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
      picked?.wrongHint || '這張檔案卡和其中一條線索對不上，逐條核對三條線索再選一次喔！',
  };
}

export function evaluateL02Stage5Decision(
  task: L02Stage5DecisionTask,
  selectedOptionId: string | null
): Mandarin4bL02EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一個最能兼顧舒適與節能減碳的設計方案喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `綠建築設計師滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint || '想想哪一個方案最能善用自然通風、遮陽隔熱並落實節能減碳喔！',
  };
}

/** 匯出題庫常數供壓力測試、2× 題庫查核與防破梗合規掃描 */
export const MANDARIN_4B_L02_STAGE5_COURT_TEMPLATES_FOR_AUDIT = STAGE5_COURT_TEMPLATES;
export const MANDARIN_4B_L02_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT = STAGE5_DOMINO_TEMPLATES;

export const MANDARIN_4B_L02_POOL_AUDIT = {
  stage1Similar: { pool: STAGE1_SIMILAR_CHAR_POOL, drawCount: 2 },
  stage1Component: { pool: STAGE1_COMPONENT_POOL, drawCount: 1 },
  stage1Polyphone: { pool: STAGE1_POLYPHONE_POOL, drawCount: 1 },
  stage2Context: { pool: STAGE2_CONTEXT_POOL, drawCount: 2 },
  stage2Misuse: { pool: STAGE2_MISUSE_POOL, drawCount: 2 },
  stage3Ventilation: { pool: STAGE3_VENTILATION_POOL, drawCount: 2 },
  stage3SolarRoof: { pool: STAGE3_SOLAR_ROOF_POOL, drawCount: 1 },
  stage4Sequence: { pool: STAGE4_SEQUENCE_TEMPLATES, drawCount: 1 },
  stage4Method: { pool: STAGE4_METHOD_POOL, drawCount: 2 },
  stage5Domino: { pool: STAGE5_DOMINO_TEMPLATES, drawCount: 1 },
  stage5Court: { pool: STAGE5_COURT_TEMPLATES, drawCount: 1 },
  stage5Myth: { pool: STAGE5_MYTH_POOL, drawCount: 1 },
  stage5Deduction: { pool: STAGE5_DEDUCTION_POOL, drawCount: 1 },
  stage5Decision: { pool: STAGE5_DECISION_POOL, drawCount: 1 },
} as const;
