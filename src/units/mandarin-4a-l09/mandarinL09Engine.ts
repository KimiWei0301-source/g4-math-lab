import {
  buildShuffledCausalDominoQuestion,
  buildShuffledContradictionQuestion,
  pickNextCausalPoolKinds,
  verifyUniqueContradictionWitness,
  type CausalDominoQuestion,
  type CausalStage5PoolOptions,
  type CausalThinkingGameKind,
  type ClassicLogicSlot,
  type ContradictionCourtQuestion,
} from '../../components/thinking/thinkingGamesEngine';
import { drawFreshItems, generateFreshProcedural, getDeckSnapshot } from '../../utils/antiRepeatDeck';

/**
 * 翰林四上國語第 9 課《王子折箭》（劇本）純邏輯引擎
 *
 * - 零 React 相依、零瀏覽器 API、零 TTS 語音依賴
 * - 全 5 關受控隨機出題、防原序洗牌與統一答錯診斷回饋：
 *   1. 第一次答錯絕不公布正確答案
 *   2. 保留孩子原本選擇以便對照修正
 *   3. 即時回傳對應選項的針對性部件／語氣／劇本／人物線索
 *   4. 零負面紅叉與零斜線分數寫法
 */

export type MandarinL09RngFn = () => number;

export function createSeededMandarinL09Rng(seed: number): MandarinL09RngFn {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleL09Items<T>(items: readonly T[], rng: MandarinL09RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 防原序洗牌：長度 >= 2 時保證結果嚴格不等於輸入順序；
 * 若退化 RNG 連續 24 次皆未變序，以確定性左旋 1 格保底。
 */
export function shuffleL09OptionsAntiOrigin<T extends { id: string }>(
  items: readonly T[],
  rng: MandarinL09RngFn
): T[] {
  if (items.length <= 1) return [...items];
  const origIds = items.map((item) => item.id);
  for (let attempt = 0; attempt < 24; attempt++) {
    const candidate = shuffleL09Items(items, rng);
    if (!candidate.every((item, idx) => item.id === origIds[idx])) {
      return candidate;
    }
  }
  return [...items.slice(1), items[0]];
}

export function pickDistinctL09<T>(
  build: () => T,
  getSignature: (item: T) => string,
  prevSignatures?: ReadonlySet<string>,
  maxAttempts: number = 28
): T {
  let candidate = build();
  if (!prevSignatures || prevSignatures.size === 0) return candidate;
  for (let i = 0; i < maxAttempts; i++) {
    if (!prevSignatures.has(getSignature(candidate))) {
      return candidate;
    }
    candidate = build();
  }
  return candidate;
}

/* ============================================================================
 * 第 1 關｜「囪／囟」辨字＆多音字弓箭庫（囪 vs. 囟、形近字、多音字 惡／散）
 * ========================================================================== */

export type L09Stage1Category = 'radical_cong_xin' | 'confusable' | 'polyphone';

export interface L09Stage1Option {
  readonly id: string;
  readonly label: string;
  readonly sublabel: string;
  readonly isCorrect: boolean;
  /** 答錯時給此選項的針對性線索（嚴禁洩露正確答案文字） */
  readonly wrongHint: string;
}

export interface L09Stage1Question {
  readonly id: string;
  readonly category: L09Stage1Category;
  readonly categoryLabel: string;
  readonly focusBadge: string;
  readonly sentence: string;
  readonly prompt: string;
  readonly options: readonly L09Stage1Option[];
  readonly explanation: string;
}

export interface L09Stage1Round {
  readonly signature: string;
  readonly questions: readonly L09Stage1Question[];
}

export interface L09Stage1EvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'empty' | 'wrong_option' | 'solved';
  readonly feedback: string;
}

const L09_STAGE1_RADICAL_BANK: readonly L09Stage1Question[] = [
  {
    id: 'l09-s1-rad-zong',
    category: 'radical_cong_xin',
    categoryLabel: '「囪／囟」部件辨識',
    focusBadge: '囪（總、窗）vs. 囟（腦、惱）',
    sentence: '經過折箭的考驗，四位王子【？】算領悟了「團結力量大」的深刻道理。',
    prompt: '表示「匯聚、終於」，右上方藏著「囪」部件的字是哪一個？',
    options: [
      {
        id: 'zong',
        label: '總',
        sublabel: '總算、總結（糸＋囪＋心）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'nao-mind',
        label: '腦',
        sublabel: '頭腦、動腦（肉月旁＋囟）',
        isCorrect: false,
        wrongHint: '「腦」是肉月旁配「囟」，跟身體器官頭腦有關；這裡要填「＿算明白」喔！',
      },
      {
        id: 'nao-worry',
        label: '惱',
        sublabel: '煩惱、苦惱（豎心旁＋囟）',
        isCorrect: false,
        wrongHint: '「惱」是豎心旁配「囟」，形容心情苦悶生氣，不是「終於、匯聚」的意思喔！',
      },
    ],
    explanation: '「總」右上方是「囪」（裡面像「夕」字），常組成總算、總結、總是！',
  },
  {
    id: 'l09-s1-rad-chuang',
    category: 'radical_cong_xin',
    categoryLabel: '「囪／囟」部件辨識',
    focusBadge: '穴 ＋ 囪',
    sentence: '清晨陽光穿過王宮雕刻精美的木頭【？】戶，照亮了牆上掛著的弓箭。',
    prompt: '表示「牆上通風透光的洞口」，由穴部與「囪」組成的字是哪一個？',
    options: [
      {
        id: 'chuang',
        label: '窗',
        sublabel: '窗戶、窗臺（穴部＋囪）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'zong',
        label: '總',
        sublabel: '總和、總是（糸部＋囪＋心）',
        isCorrect: false,
        wrongHint: '「總」雖然也有「囪」部件，但它指匯聚全部；牆上開洞透光要找上面有「穴」部的字！',
      },
      {
        id: 'nao-worry',
        label: '惱',
        sublabel: '惱怒、苦惱（豎心旁＋囟）',
        isCorrect: false,
        wrongHint: '「惱」左邊是豎心旁，表達內心煩悶，和建築物透光通風的開口無關喔！',
      },
    ],
    explanation: '「窗」上方是表示洞口的「穴」部，下方配「囪」部件，寫作窗戶的「窗」！',
  },
  {
    id: 'l09-s1-rad-brain',
    category: 'radical_cong_xin',
    categoryLabel: '「囪／囟」部件辨識',
    focusBadge: '肉月旁（月）＋ 囟',
    sentence: '國王躺在床上不斷動【？】筋思考，終於想到用折箭來點醒四位王子。',
    prompt: '表示「頭顱內思考的身體器官」，左邊是肉月旁、右上方含「囟」的是哪個字？',
    options: [
      {
        id: 'nao-mind',
        label: '腦',
        sublabel: '頭腦、動腦筋（月部＋囟，與身體器官有關）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'nao-worry',
        label: '惱',
        sublabel: '煩惱、懊惱（忄部＋囟，與心情感受有關）',
        isCorrect: false,
        wrongHint: '「惱」左邊是豎心旁（忄），用來描寫生氣或煩悶的情緒；身體器官要看哪個部首呢？',
      },
      {
        id: 'chuang',
        label: '窗',
        sublabel: '窗戶、天窗（穴部＋囪）',
        isCorrect: false,
        wrongHint: '「窗」是房屋透光的開口，不是動「＿筋」思考的器官喔！觀察各選項左邊部首！',
      },
    ],
    explanation: '漢字裡肉月旁（月）常與身體器官有關（如臉、腰、胸），配「囟」就是動腦筋的「腦」！',
  },
  {
    id: 'l09-s1-rad-worry',
    category: 'radical_cong_xin',
    categoryLabel: '「囪／囟」部件辨識',
    focusBadge: '豎心旁（忄）＋ 囟',
    sentence: '國王看著四位王子整天互不相讓，心裡既擔憂又苦【？】。',
    prompt: '形容「心裡煩悶、不安或生氣」，由豎心旁與「囟」組成的字是哪一個？',
    options: [
      {
        id: 'nao-worry',
        label: '惱',
        sublabel: '苦惱、煩惱（忄部＋囟，與內心情緒有關）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'nao-mind',
        label: '腦',
        sublabel: '大腦、頭腦（月部＋囟，指身體部位）',
        isCorrect: false,
        wrongHint: '「腦」是肉月旁，指身體裡負責思考的大腦；描寫「心裡苦悶煩憂」要找豎心旁喔！',
      },
      {
        id: 'zong',
        label: '總',
        sublabel: '總是、總計（糸部＋囪＋心）',
        isCorrect: false,
        wrongHint: '「總」是用在總是、總計；這裡要填「苦＿、煩＿」表達煩悶心情的字！',
      },
    ],
    explanation: '「苦惱、煩惱」都是內心感受，所以用豎心旁（忄）搭配含交叉筆畫的「囟」，寫作「惱」！',
  },
  {
    id: 'l09-s1-rad-group-check',
    category: 'radical_cong_xin',
    categoryLabel: '「囪／囟」結構觀察',
    focusBadge: '部件分類比一比',
    sentence: '仔細觀察漢字內部筆畫：「囪」裡面有「夕」字，而「囟」裡面是交叉的筆畫。',
    prompt: '下面哪一組兩個字，都藏著相同的「囪」部件？',
    options: [
      {
        id: 'pair-zong-chuang',
        label: '總、窗',
        sublabel: '兩字都含有「囪」部件',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'pair-brain-worry',
        label: '腦、惱',
        sublabel: '兩字右上方都是「囟」部件',
        isCorrect: false,
        wrongHint: '仔細瞧瞧這兩個字的右上方，裡面是交叉筆畫的「囟」，不是有「夕」的「囪」喔！',
      },
      {
        id: 'pair-mix',
        label: '窗、腦',
        sublabel: '一個含「囪」、一個含「囟」',
        isCorrect: false,
        wrongHint: '這兩個字其實屬於不同家族喔！前一個含「囪」，後一個右上方則是「囟」，再找找同一家族的字！',
      },
    ],
    explanation: '「總、窗」共用「囪」部件；「腦、惱」則共用「囟」部件，看清結構就不容易寫錯！',
  },
];

const L09_STAGE1_CONFUSABLE_BANK: readonly L09Stage1Question[] = [
  {
    id: 'l09-s1-conf-jian-arrow',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '箭 ／ 剪',
    sentence: '國王請王后從箭袋抽出十枝羽【？】，讓四位王子輪流試著折斷。',
    prompt: '古代用細長竹子削製而成的射擊武器，應該選哪一個部首？',
    options: [
      {
        id: 'jian-arrow',
        label: '箭',
        sublabel: '弓箭、折箭（竹部，古時以竹為桿）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'jian-scissor',
        label: '剪',
        sublabel: '剪刀、剪紙（刀部，裁切工具）',
        isCorrect: false,
        wrongHint: '「剪」下面是「刀」部，是拿來剪紙剪布的工具喔！想一想古代箭桿是用什麼植物做的！',
      },
      {
        id: 'jian-sword',
        label: '劍',
        sublabel: '寶劍、劍術（刀部，金屬兵器）',
        isCorrect: false,
        wrongHint: '「劍」是金屬長劍，這裡指的是搭配長弓射出、放在箭袋裡的竹製武器喔！',
      },
    ],
    explanation: '古代箭桿多用輕巧筆直的竹子做成，所以弓箭的「箭」是竹部；剪刀的「剪」才是刀部！',
  },
  {
    id: 'l09-s1-conf-bo-learn',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '博 ／ 搏',
    sentence: '四王子可智雖然【？】學多識、讀過許多典籍，卻總愛挑哥哥們的毛病。',
    prompt: '形容「學問廣大豐富、見聞淵博」，空格裡應該填哪一個字？',
    options: [
      {
        id: 'bo-wide',
        label: '博',
        sublabel: '廣大、豐富（十部，如博學多識、博物館）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'bo-fight',
        label: '搏',
        sublabel: '擊打、跳動（手部，如搏鬥、脈搏）',
        isCorrect: false,
        wrongHint: '「搏」左邊多了提手旁（扌），表示用手打鬥或跳動（如搏鬥）；形容學問廣博不用手部喔！',
      },
      {
        id: 'fu-mentor',
        label: '傅',
        sublabel: '師傅、教導（人部，如師傅）',
        isCorrect: false,
        wrongHint: '「傅」是人部，常用在師傅、太傅，不是「＿學多識」的用字喔！',
      },
    ],
    explanation: '「博學多識」指知識廣博淵深，寫作十部的「博」；「搏鬥」因為與手部動作有關才用手部！',
  },
  {
    id: 'l09-s1-conf-bo-fight',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '搏 ／ 博',
    sentence: '童話裡的騎士團結合作，才能與保護村莊的夥伴一起擊退敵人、勇敢拼【？】。',
    prompt: '表示「用力對抗、奮力爭取」，帶有手部動作意味的是哪一個字？',
    options: [
      {
        id: 'bo-fight',
        label: '搏',
        sublabel: '拼搏、搏鬥（手部，與動作出力有關）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'bo-wide',
        label: '博',
        sublabel: '博學、博大（十部，形容寬廣豐富）',
        isCorrect: false,
        wrongHint: '「博」是形容知識或空間廣大（如博物館、博學）；「拼＿、＿鬥」需要身體雙手出力喔！',
      },
      {
        id: 'bo-thin',
        label: '薄',
        sublabel: '輕薄、微薄（艸部，厚度小）',
        isCorrect: false,
        wrongHint: '「薄」是指厚度不厚（如薄紙），跟勇敢奮鬥出力無關喔！',
      },
    ],
    explanation: '「拼搏、搏鬥」與手部出力奮戰有關，所以左邊加上提手旁寫作「搏」！',
  },
  {
    id: 'l09-s1-conf-chao-argue',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '吵 ／ 抄',
    sentence: '四位王子站在國王房門外互相指責，為誰該繼承王位【？】得不可開交。',
    prompt: '表示「用嘴巴大聲爭執喧鬧」，應該選擇哪一個部首？',
    options: [
      {
        id: 'chao-argue',
        label: '吵',
        sublabel: '爭吵、吵鬧（口部，與嘴巴說話有關）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'chao-copy',
        label: '抄',
        sublabel: '抄寫、抄筆記（手部，用手謄寫文字）',
        isCorrect: false,
        wrongHint: '「抄」是提手旁，指用手照著寫下來；王子們是「動口爭執」，想想該配哪個部首！',
      },
      {
        id: 'chao-fry',
        label: '炒',
        sublabel: '炒菜、快炒（火部，用火翻煮食物）',
        isCorrect: false,
        wrongHint: '「炒」左邊是火部，用在廚房烹飪炒菜，不是門外大聲爭辯喔！',
      },
    ],
    explanation: '爭辯吵鬧是用嘴巴發出聲音，所以是口部的「吵」；「抄寫」用手部、「炒菜」用火部！',
  },
];

const L09_STAGE1_POLYPHONE_BANK: readonly L09Stage1Question[] = [
  {
    id: 'l09-s1-poly-e4',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '不分善「惡」',
    sentence: '二王子可忠雖然忠心不二，但有時盲目服從、不分善「惡」，也是需要改進的盲點。',
    prompt: '這裡的「惡」與「善」相對，表示「壞的、不良行為」，應該唸哪一個讀音？',
    options: [
      {
        id: 'e4',
        label: 'ㄜˋ',
        sublabel: '壞的、不良（善惡、惡劣、兇惡）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'wu4',
        label: 'ㄨˋ',
        sublabel: '討厭、憎恨（厭惡、可惡）',
        isCorrect: false,
        wrongHint: '「ㄨˋ」是表示心裡討厭、憎恨（如厭惡）；這裡跟「善」對比、指好壞是非，要唸哪個音？',
      },
      {
        id: 'e3',
        label: 'ㄜˇ',
        sublabel: '想吐不舒服（噁心，現多寫作噁）',
        isCorrect: false,
        wrongHint: '三聲多指身體反胃不舒服，不是「善＿是非」的讀音喔！',
      },
    ],
    explanation: '與「善」相對、表示壞或不良時，「惡」唸「ㄜˋ」（如不分善惡、惡劣）！',
  },
  {
    id: 'l09-s1-poly-wu4',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '令人厭「惡」',
    sentence: '如果兄弟之間整天勾心鬥角、互相說壞話，不只傷感情，還會讓旁人感到厭「惡」。',
    prompt: '這裡的「惡」表示「討厭、反感、憎恨」，應該唸哪一個讀音？',
    options: [
      {
        id: 'wu4',
        label: 'ㄨˋ',
        sublabel: '討厭、憎恨（厭惡、可惡、好逸惡勞）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'e4',
        label: 'ㄜˋ',
        sublabel: '壞的、兇狠（善惡、惡劣）',
        isCorrect: false,
        wrongHint: '「ㄜˋ」用於善惡、惡劣等形容好壞；表示心裡「討厭、反感」時讀音會變喔！',
      },
      {
        id: 'wu2',
        label: 'ㄨˊ',
        sublabel: '不是「惡」表示討厭時的聲調',
        isCorrect: false,
        wrongHint: '「惡」表示討厭時不是二聲喔！念念看「厭＿、可＿」感受一下四聲語氣！',
      },
    ],
    explanation: '表示心裡討厭、憎恨時，「惡」唸四聲「ㄨˋ」（如厭惡、可惡、深惡痛絕）！',
  },
  {
    id: 'l09-s1-poly-san3',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '一盤「散」沙',
    sentence: '國王最擔心的就是四位王子各懷鬼胎，彼此像一盤「散」沙一樣毫無向心力。',
    prompt: '這裡的「散」形容「鬆鬆垮垮、不聚集團結」，應該唸哪一個讀音？',
    options: [
      {
        id: 'san3',
        label: 'ㄙㄢˇ',
        sublabel: '鬆散、不集中（一盤散沙、懶散、散文）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'san4',
        label: 'ㄙㄢˋ',
        sublabel: '分開、悠閒走動（散步、解散、分散）',
        isCorrect: false,
        wrongHint: '四聲「ㄙㄢˋ」多當動詞，像散步、解散；形容沙子鬆散不團結或做事懶＿，要唸幾聲呢？',
      },
      {
        id: 'san1',
        label: 'ㄙㄢ',
        sublabel: '數字三（不是「散」的讀音）',
        isCorrect: false,
        wrongHint: '「散」沒有一聲讀音喔！在三聲（鬆散狀態）與四聲（分開動作）裡想想看！',
      },
    ],
    explanation: '形容鬆散、零碎或不振作時，「散」唸三聲「ㄙㄢˇ」（如一盤散沙、懶散、鬆散）！',
  },
  {
    id: 'l09-s1-poly-san4',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '傍晚「散」步',
    sentence: '國王康復之後，常常和王后以及團結的四位王子一起在王宮花園裡「散」步聊天。',
    prompt: '這裡的「散」表示「悠閒走動、舒展身心」，應該唸哪一個讀音？',
    options: [
      {
        id: 'san4',
        label: 'ㄙㄢˋ',
        sublabel: '走動、分開、散發（散步、解散、散會）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'san3',
        label: 'ㄙㄢˇ',
        sublabel: '鬆散、零碎（一盤散沙、懶散）',
        isCorrect: false,
        wrongHint: '三聲「ㄙㄢˇ」用來形容鬆散不集中（像一盤散沙、懶散）；出門走走「＿步」要唸幾聲呢？',
      },
      {
        id: 'san2',
        label: 'ㄙㄢˊ',
        sublabel: '不是「散」的標準讀音',
        isCorrect: false,
        wrongHint: '「散」只有三聲和四聲兩種讀音喔！想想平常說「去公園＿步、下課解＿」怎麼唸！',
      },
    ],
    explanation: '表示走動、分開或消散的動作時，「散」唸四聲「ㄙㄢˋ」（如散步、解散、分散）！',
  },
];

export const L09_STAGE1_QUESTION_BANK: readonly L09Stage1Question[] = [
  ...L09_STAGE1_RADICAL_BANK,
  ...L09_STAGE1_CONFUSABLE_BANK,
  ...L09_STAGE1_POLYPHONE_BANK,
];

/**
 * 產出第 1 關一輪 4 題（必涵蓋「囪／囟」部件、本課形近字、多音字三大類，加上第 4 題強化）
 */
export function generateL09Stage1Round(
  rng: MandarinL09RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): L09Stage1Round {
  return generateFreshProcedural<L09Stage1Round>({
    deckKey: 'mandarin-l09-s1-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    getSignature: (r) => r.signature,
    generator: () => {
      const prevRoundIds = new Set(
        (getDeckSnapshot('mandarin-l09-s1-round')?.lastRoundIds ?? []).flatMap((sig) =>
          sig.split('|')
        )
      );
      const freshRad = L09_STAGE1_RADICAL_BANK.filter((q) => !prevRoundIds.has(q.id));
      const freshConf = L09_STAGE1_CONFUSABLE_BANK.filter((q) => !prevRoundIds.has(q.id));
      const freshPoly = L09_STAGE1_POLYPHONE_BANK.filter((q) => !prevRoundIds.has(q.id));

      const [pRad] = drawFreshItems({
        deckKey: 'mandarin-l09-s1-rad',
        pool: freshRad.length > 0 ? freshRad : L09_STAGE1_RADICAL_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });
      const [pConf] = drawFreshItems({
        deckKey: 'mandarin-l09-s1-conf',
        pool: freshConf.length > 0 ? freshConf : L09_STAGE1_CONFUSABLE_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });
      const [pPoly] = drawFreshItems({
        deckKey: 'mandarin-l09-s1-poly',
        pool: freshPoly.length > 0 ? freshPoly : L09_STAGE1_POLYPHONE_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });

      const pickedIds = new Set([pRad.id, pConf.id, pPoly.id]);
      const extraPoolAll = L09_STAGE1_QUESTION_BANK.filter((q) => !pickedIds.has(q.id));
      const extraPoolFresh = extraPoolAll.filter((q) => !prevRoundIds.has(q.id));
      const [extra] = drawFreshItems({
        deckKey: 'mandarin-l09-s1-extra',
        pool: extraPoolFresh.length > 0 ? extraPoolFresh : extraPoolAll,
        getId: (q) => q.id,
        count: 1,
        rng,
      });

      const chosen = shuffleL09Items([pRad, pConf, pPoly, extra], rng).map((q) => ({
        ...q,
        options: shuffleL09OptionsAntiOrigin(q.options, rng),
      }));
      return {
        signature: chosen.map((q) => q.id).join('|'),
        questions: chosen,
      };
    },
  })[0];
}

export function evaluateL09Stage1Answer(
  question: L09Stage1Question,
  selectedOptionId: string | null
): L09Stage1EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先點選一張你推理出的字形或讀音卡片，再按「送出辨識」檢查喔！',
    };
  }
  const chosen = question.options.find((o) => o.id === selectedOptionId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請從畫面上點選一張卡片再送出喔！',
    };
  }
  if (chosen.isCorrect) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `箭無虛發！${question.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

/* ============================================================================
 * 第 2 關｜語氣溫度計＆「不分」成語靶場（猜測語氣量表 ＋ 不分／本課成語選詞與抓誤用）
 * ========================================================================== */

export type L09Stage2TaskKind = 'tone_meter' | 'idiom_context' | 'spot_misuse';
export type ToneWordId = 'kongpa' | 'dagai' | 'yinggai' | 'kending';

export interface ToneScaleMeta {
  readonly id: ToneWordId;
  readonly word: string;
  readonly level: 1 | 2 | 3 | 4;
  readonly moodTag: string;
}

export const TONE_SCALE_GUIDE: readonly ToneScaleMeta[] = [
  { id: 'kongpa', word: '恐怕', level: 1, moodTag: '擔心推測' },
  { id: 'dagai', word: '大概', level: 2, moodTag: '不確定猜測' },
  { id: 'yinggai', word: '應該', level: 3, moodTag: '較有把握推論' },
  { id: 'kending', word: '肯定', level: 4, moodTag: '非常有把握' },
];

export interface L09Stage2Option {
  readonly id: string;
  readonly label: string;
  readonly sublabel?: string;
  readonly toneLevel?: 1 | 2 | 3 | 4;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface L09Stage2Question {
  readonly id: string;
  readonly kind: L09Stage2TaskKind;
  readonly badgeLabel: string;
  readonly targetTag: string;
  readonly sceneText: string;
  readonly prompt: string;
  readonly options: readonly L09Stage2Option[];
  readonly explanation: string;
}

export interface L09Stage2Round {
  readonly signature: string;
  readonly questions: readonly L09Stage2Question[];
}

export interface L09Stage2EvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'empty' | 'wrong_option' | 'solved';
  readonly feedback: string;
}

const L09_STAGE2_TONE_BANK: readonly L09Stage2Question[] = [
  {
    id: 'l09-s2-tone-kongpa',
    kind: 'tone_meter',
    badgeLabel: '語氣溫度計・擔心推測',
    targetTag: 'kongpa',
    sceneText: '國王眉頭深鎖地嘆氣：「這四個孩子整天勾心鬥角，國家交給他們【？】很快就會四分五裂啊！」',
    prompt: '國王心裡非常「擔心」不好的結果發生，空格裡填入哪一個語氣詞最傳神？',
    options: [
      {
        id: 'kongpa',
        label: '恐怕',
        sublabel: '帶著擔憂與不安的推測',
        toneLevel: 1,
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kending',
        label: '肯定',
        sublabel: '語氣堅定、百分之百有把握',
        toneLevel: 4,
        isCorrect: false,
        wrongHint: '「肯定」聽起來太斬釘截鐵，缺少國王嘆氣時那種「憂心忡忡」的感覺喔！',
      },
      {
        id: 'yinggai',
        label: '應該',
        sublabel: '依據情理有把握地推論',
        toneLevel: 3,
        isCorrect: false,
        wrongHint: '「應該」偏向平靜理性的推論，沒有特別表達出「擔心壞事發生」的心情喔！',
      },
      {
        id: 'dagai',
        label: '大概',
        sublabel: '隨口約略估計、不太確定',
        toneLevel: 2,
        isCorrect: false,
        wrongHint: '「大概」只是普通猜測，不像某個詞專門用來表達「心裡擔憂怕會發生」喔！',
      },
    ],
    explanation: '「恐怕」專門用來表達帶著擔心、憂慮的推測，完美呈現病重國王的焦急心情！',
  },
  {
    id: 'l09-s2-tone-dagai',
    kind: 'tone_meter',
    badgeLabel: '語氣溫度計・約略猜測',
    targetTag: 'dagai',
    sceneText: '門外侍衛小聲嘀咕：「王后端著箭袋進去已經半小時了，父子五人【？】還在房間裡討論事情吧。」',
    prompt: '侍衛沒看到屋內情況、只是「不太確定的約略猜測」，填入哪個語氣詞最自然？',
    options: [
      {
        id: 'dagai',
        label: '大概',
        sublabel: '約略估計、不太確定的猜測',
        toneLevel: 2,
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kending',
        label: '肯定',
        sublabel: '非常有把握、毫無疑問',
        toneLevel: 4,
        isCorrect: false,
        wrongHint: '侍衛站在門外根本看不見裡面，用「肯定」把握度太高囉！找一個約略猜測的詞！',
      },
      {
        id: 'kongpa',
        label: '恐怕',
        sublabel: '帶著擔心發生壞事的推測',
        toneLevel: 1,
        isCorrect: false,
        wrongHint: '屋裡只是在討論事情，並沒有發生可怕壞事，用「恐怕」太緊張囉！',
      },
      {
        id: 'yinggai',
        label: '應該',
        sublabel: '依明確線索有較高把握的推論',
        toneLevel: 3,
        isCorrect: false,
        wrongHint: '「應該」把握度比較高；句尾還帶著「吧」，只是隨口約略估計時哪個詞最貼切？',
      },
    ],
    explanation: '「大概」表示約略估計、不太確定的推測語氣，和門外侍衛小聲猜測的情境最搭！',
  },
  {
    id: 'l09-s2-tone-yinggai',
    kind: 'tone_meter',
    badgeLabel: '語氣溫度計・合理推論',
    targetTag: 'yinggai',
    sceneText: '王后聽完國王的折箭計策後露出笑容：「這方法既生動又深刻，王子們試過之後【？】會明白您的苦心！」',
    prompt: '王后依據計策效果做「較有把握的合理推論」，填入哪一個語氣詞最恰當？',
    options: [
      {
        id: 'yinggai',
        label: '應該',
        sublabel: '依情理有較高把握的推論',
        toneLevel: 3,
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kongpa',
        label: '恐怕',
        sublabel: '擔心不好的事情發生',
        toneLevel: 1,
        isCorrect: false,
        wrongHint: '王后是微笑感到安心喔！「恐怕」多用在擔心壞事情，和這裡的鼓勵語氣相反！',
      },
      {
        id: 'dagai',
        label: '大概',
        sublabel: '模模糊糊不太確定',
        toneLevel: 2,
        isCorrect: false,
        wrongHint: '「大概」聽起來有點敷衍沒把握，王后對國王的妙計可是很有信心的合理推論喔！',
      },
      {
        id: 'kending',
        label: '肯定',
        sublabel: '語氣最滿、百分之百鐵口直斷',
        toneLevel: 4,
        isCorrect: false,
        wrongHint: '王子們還沒進門試折箭，王后溫和有把握地推論，語氣比百分之百鐵口直斷再柔一點喔！',
      },
    ],
    explanation: '「應該」比「大概」更有把握、又比「肯定」多了溫和推論的空間，最適合王后安慰國王！',
  },
  {
    id: 'l09-s2-tone-kending',
    kind: 'tone_meter',
    badgeLabel: '語氣溫度計・十足把握',
    targetTag: 'kending',
    sceneText: '力大無窮的大王子可強接過一枝細細的箭，拍胸脯得意地說：「只折一枝箭？我【？】一秒就折斷！」',
    prompt: '可強拍胸脯展現「非常有把握、百分之百做到」的語氣，空格裡應填入哪一個詞？',
    options: [
      {
        id: 'kending',
        label: '肯定',
        sublabel: '語氣最堅定、非常有把握',
        toneLevel: 4,
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kongpa',
        label: '恐怕',
        sublabel: '擔心做不到或會出事',
        toneLevel: 1,
        isCorrect: false,
        wrongHint: '可強正得意拍胸脯呢！用「恐怕」就變成擔心自己折不斷囉！',
      },
      {
        id: 'dagai',
        label: '大概',
        sublabel: '不確定、隨口猜猜',
        toneLevel: 2,
        isCorrect: false,
        wrongHint: '「大概」聽起來沒什麼自信，沒辦法展現可強滿滿的得意與十足把握喔！',
      },
      {
        id: 'yinggai',
        label: '應該',
        sublabel: '普通推論、保留餘地',
        toneLevel: 3,
        isCorrect: false,
        wrongHint: '「應該」還留了一點餘地；可強拍胸脯說一秒就折斷，需要把握度最高的那個詞！',
      },
    ],
    explanation: '「肯定」是語氣溫度計裡把握度最高的一格，精準傳達可強自信滿滿的模樣！',
  },
  {
    id: 'l09-s2-tone-kongpa-2',
    kind: 'tone_meter',
    badgeLabel: '語氣溫度計・擔心推測',
    targetTag: 'kongpa',
    sceneText: '大臣望著門外爭吵的四位王子，憂心地搖頭：「若敵國趁機來犯，王國【？】難以抵擋啊！」',
    prompt: '大臣帶著「深深的擔憂與不安」做推測，空格裡最適合填入哪一個語氣詞？',
    options: [
      {
        id: 'kongpa',
        label: '恐怕',
        sublabel: '帶著擔憂與不安的推測',
        toneLevel: 1,
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kending',
        label: '肯定',
        sublabel: '語氣堅定、百分之百有把握',
        toneLevel: 4,
        isCorrect: false,
        wrongHint: '「肯定」聽起來像在斬釘截鐵下判斷，少了大臣搖頭憂心的擔憂語氣喔！',
      },
      {
        id: 'dagai',
        label: '大概',
        sublabel: '隨口約略估計、不太確定',
        toneLevel: 2,
        isCorrect: false,
        wrongHint: '「大概」太輕描淡寫了，表現不出大臣擔心國家危難的焦急心情喔！',
      },
      {
        id: 'yinggai',
        label: '應該',
        sublabel: '依情理平靜推論',
        toneLevel: 3,
        isCorrect: false,
        wrongHint: '「應該」偏向理性推估，沒有特別強調「害怕不好結果發生」的擔憂感喔！',
      },
    ],
    explanation: '表達擔心不好的事情發生時，用「恐怕」最能呈現大臣憂國憂民的語氣！',
  },
  {
    id: 'l09-s2-tone-dagai-2',
    kind: 'tone_meter',
    badgeLabel: '語氣溫度計・約略猜測',
    targetTag: 'dagai',
    sceneText: '三王子可仁看著桌上那捆綁好的箭袋，隨口猜著：「裡面【？】裝了十來枝箭吧，我沒仔細數。」',
    prompt: '可仁沒仔細數、只是「約略估計猜猜看」，填入哪一個語氣詞最貼切？',
    options: [
      {
        id: 'dagai',
        label: '大概',
        sublabel: '約略估計、不太確定的猜測',
        toneLevel: 2,
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kending',
        label: '肯定',
        sublabel: '百分之百毫無疑問',
        toneLevel: 4,
        isCorrect: false,
        wrongHint: '都說「沒仔細數」了，怎麼能用把握度最高的「肯定」呢？找一個表示約略估計的詞！',
      },
      {
        id: 'kongpa',
        label: '恐怕',
        sublabel: '帶著擔憂怕出事的推測',
        toneLevel: 1,
        isCorrect: false,
        wrongHint: '只是數一數箭袋裡有幾枝箭，沒有什麼令人擔憂的壞事，不用選「恐怕」喔！',
      },
      {
        id: 'yinggai',
        label: '應該',
        sublabel: '依明確線索較有把握的推論',
        toneLevel: 3,
        isCorrect: false,
        wrongHint: '可仁完全是隨口猜數量，把握度比「應該」更低、更偏向約略估計喔！',
      },
    ],
    explanation: '約略估計數量又不太確定時，「大概」最符合隨口猜測的自然語氣！',
  },
  {
    id: 'l09-s2-tone-yinggai-2',
    kind: 'tone_meter',
    badgeLabel: '語氣溫度計・合理推論',
    targetTag: 'yinggai',
    sceneText: '四王子可智冷靜分析：「既然連力氣最大的大哥都折不斷這捆箭，我們輪流試【？】也很難折斷。」',
    prompt: '可智依據大哥試折的線索做「有根據、較有把握的推論」，填入哪一個語氣詞最合理？',
    options: [
      {
        id: 'yinggai',
        label: '應該',
        sublabel: '依線索情理較有把握地推論',
        toneLevel: 3,
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kongpa',
        label: '恐怕',
        sublabel: '充滿憂慮與不安的猜測',
        toneLevel: 1,
        isCorrect: false,
        wrongHint: '可智是在冷靜分析力氣與箭捆的線索，不是表現恐懼擔憂喔！',
      },
      {
        id: 'dagai',
        label: '大概',
        sublabel: '毫無根據的隨口猜想',
        toneLevel: 2,
        isCorrect: false,
        wrongHint: '可智已經看到力氣最大的大哥都折不斷了，這是有明確依據的推論，把握度比「大概」更高喔！',
      },
      {
        id: 'kending',
        label: '肯定',
        sublabel: '語氣完全不留餘地',
        toneLevel: 4,
        isCorrect: false,
        wrongHint: '其他弟弟還沒真正動手試過，可智冷靜推論並留了一點餘地，語氣比「肯定」略柔和喔！',
      },
    ],
    explanation: '根據明確線索做合理推論時，「應該」最能表現冷靜思考且有相當把握的語氣！',
  },
  {
    id: 'l09-s2-tone-kending-2',
    kind: 'tone_meter',
    badgeLabel: '語氣溫度計・十足把握',
    targetTag: 'kending',
    sceneText: '四位王子握手言和後齊聲發誓：「只要我們兄弟同心協力，王國【？】會比從前更加強盛！」',
    prompt: '四位王子信心十足、語氣最堅定地立下誓言，空格裡應填入哪一個語氣詞？',
    options: [
      {
        id: 'kending',
        label: '肯定',
        sublabel: '語氣堅定、百分之百有把握',
        toneLevel: 4,
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kongpa',
        label: '恐怕',
        sublabel: '擔心不好的事發生',
        toneLevel: 1,
        isCorrect: false,
        wrongHint: '王國變得更強盛是天大的好消息，絕不能用表示擔憂壞事的「恐怕」喔！',
      },
      {
        id: 'dagai',
        label: '大概',
        sublabel: '不太確定的模糊猜測',
        toneLevel: 2,
        isCorrect: false,
        wrongHint: '立下團結誓言時用「大概」顯得太沒信心啦！換上把握度最強的語氣詞！',
      },
      {
        id: 'yinggai',
        label: '應該',
        sublabel: '溫和推論、稍留餘地',
        toneLevel: 3,
        isCorrect: false,
        wrongHint: '「應該」語氣還是偏溫和；四兄弟齊聲立誓需要信心最飽滿、把握度最高的那個詞！',
      },
    ],
    explanation: '立下堅定承諾與滿滿信心時，用把握度最高的「肯定」最能展現決心！',
  },
];

const L09_STAGE2_IDIOM_CONTEXT_BANK: readonly L09Stage2Question[] = [
  {
    id: 'l09-s2-id-bufenbici',
    kind: 'idiom_context',
    badgeLabel: '「不分」四字語詞靶場',
    targetTag: '不分彼此',
    sceneText: '經歷折箭那一課後，四位王子感情融洽、有福同享，從此親密得【？】。',
    prompt: '形容「關係極為親密融洽、不分你我」，應選哪一個含「不分」的語詞？',
    options: [
      {
        id: 'bufenbici',
        label: '不分彼此',
        sublabel: '親密融洽、不計較你我',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'bufenshane',
        label: '不分善惡',
        sublabel: '不辨別是非好壞',
        isCorrect: false,
        wrongHint: '「不分善惡」是指連好壞對錯都不分，是缺點喔！這裡要誇獎兄弟感情親密！',
      },
      {
        id: 'bufengaoxia',
        label: '不分高下',
        sublabel: '實力相當、難分勝負',
        isCorrect: false,
        wrongHint: '「不分高下」是用來形容比賽雙方旗鼓相當，不是形容家人有福同享的親密感情喔！',
      },
      {
        id: 'bufenzhouye',
        label: '不分晝夜',
        sublabel: '白天黑夜不停歇',
        isCorrect: false,
        wrongHint: '「不分晝夜」指日以繼夜努力工作或讀書，和兄弟感情不分你我意思不同喔！',
      },
    ],
    explanation: '「彼此」就是你和我；「不分彼此」形容關係非常融洽親密，不再計較你我！',
  },
  {
    id: 'l09-s2-id-bufenshane',
    kind: 'idiom_context',
    badgeLabel: '「不分」四字語詞靶場',
    targetTag: '不分善惡',
    sceneText: '二王子可忠雖然對長輩忠心耿耿，但有時盲目聽從命令卻【？】，容易被壞主意利用。',
    prompt: '形容「缺乏是非判斷、好壞都分不清」，應填入哪一個四字語詞？',
    options: [
      {
        id: 'bufenshane',
        label: '不分善惡',
        sublabel: '不辨是非好壞',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'bufenbici',
        label: '不分彼此',
        sublabel: '感情親密、不分你我',
        isCorrect: false,
        wrongHint: '「不分彼此」是稱讚關係好，這裡在說二王子容易盲目聽從、看不清對錯的缺點喔！',
      },
      {
        id: 'bufenzhouye',
        label: '不分晝夜',
        sublabel: '白天晚上不停工作',
        isCorrect: false,
        wrongHint: '「不分晝夜」是指不分白天晚上都很拼命，和分辨是非對錯沒有關係喔！',
      },
      {
        id: 'bufengaoxia',
        label: '不分高下',
        sublabel: '兩方實力一樣強',
        isCorrect: false,
        wrongHint: '「不分高下」用來形容比賽難分勝負，這裡說的是辨別「對錯好壞」喔！',
      },
    ],
    explanation: '「善」是好、「惡」是壞，「不分善惡」正點出盲目服從、缺乏是非判斷的盲點！',
  },
  {
    id: 'l09-s2-id-bufengaoxia',
    kind: 'idiom_context',
    badgeLabel: '「不分」四字語詞靶場',
    targetTag: '不分高下',
    sceneText: '射箭友誼賽進入最後一輪，兩隊選手箭箭命中紅心，比分僵持得【？】。',
    prompt: '形容「雙方表現同樣精彩、難分勝負」，空格應填入哪一個語詞？',
    options: [
      {
        id: 'bufengaoxia',
        label: '不分高下',
        sublabel: '實力相當、難分勝負',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'bufenbici',
        label: '不分彼此',
        sublabel: '關係親密、不分你我',
        isCorrect: false,
        wrongHint: '「不分彼此」形容感情融洽；比分僵持難分勝負要用跟「勝負高低」有關的詞喔！',
      },
      {
        id: 'bufenshane',
        label: '不分善惡',
        sublabel: '不分辨好壞是非',
        isCorrect: false,
        wrongHint: '這是一場精彩的射箭友誼賽，不是在分好人壞人喔！再看看哪個詞跟比出高低有關！',
      },
      {
        id: 'bufenzhouye',
        label: '不分晝夜',
        sublabel: '日夜不停歇',
        isCorrect: false,
        wrongHint: '「不分晝夜」是指從白天忙到黑夜，不是形容比賽雙方實力相當喔！',
      },
    ],
    explanation: '「高下」指水準高低與勝負，「不分高下」用來形容雙方實力旗鼓相當、精彩拉鋸！',
  },
  {
    id: 'l09-s2-id-bufenzhouye',
    kind: 'idiom_context',
    badgeLabel: '「不分」四字語詞靶場',
    targetTag: '不分晝夜',
    sceneText: '國王生病期間，王后守在床邊【？】地悉心照料，連好好睡上一覺都顧不得。',
    prompt: '形容「白天晚上都不停歇、全心投入」，空格裡應填入哪一個四字語詞？',
    options: [
      {
        id: 'bufenzhouye',
        label: '不分晝夜',
        sublabel: '日以繼夜、白天黑夜不停歇',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'bufengaoxia',
        label: '不分高下',
        sublabel: '難分勝負高低',
        isCorrect: false,
        wrongHint: '王后是在照顧生病的國王，不是在跟誰比賽勝負喔！找跟「白天、夜晚」有關的詞！',
      },
      {
        id: 'bufenbici',
        label: '不分彼此',
        sublabel: '親密無間、不分你我',
        isCorrect: false,
        wrongHint: '句尾特別提到「連好好睡上一覺都顧不得」，這是在強調時間從早到晚沒停歇喔！',
      },
      {
        id: 'bufenshane',
        label: '不分善惡',
        sublabel: '不辨別是非好壞',
        isCorrect: false,
        wrongHint: '「不分善惡」是貶義詞指分不清對錯，絕不能用來形容王后辛苦照顧病人喔！',
      },
    ],
    explanation: '「晝」是白天、「夜」是黑夜，「不分晝夜」生動描寫王后日夜辛勞照料的深情！',
  },
  {
    id: 'l09-s2-id-yikoutongsheng',
    kind: 'idiom_context',
    badgeLabel: '本課核心成語靶場',
    targetTag: '異口同聲',
    sceneText: '國王問大家從十枝箭裡學到了什麼，四位王子望著彼此微笑，【？】地回答：「團結力量大！」',
    prompt: '形容「大家不約而同說出完全一樣的話」，應該填入哪一個成語？',
    options: [
      {
        id: 'yikoutongsheng',
        label: '異口同聲',
        sublabel: '不同的人說出一樣的話',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'gouxindoujiao',
        label: '勾心鬥角',
        sublabel: '彼此暗中算計、爭權奪利',
        isCorrect: false,
        wrongHint: '「勾心鬥角」是互相算計吵架，四位王子這時已經和好並齊聲回答囉！',
      },
      {
        id: 'yipansansha',
        label: '一盤散沙',
        sublabel: '鬆散不團結、毫無向心力',
        isCorrect: false,
        wrongHint: '「一盤散沙」形容不團結，和四個人齊心微笑說出同樣回答剛好相反！',
      },
      {
        id: 'geyuosuochang',
        label: '各有所長',
        sublabel: '每個人都有各自擅長的地方',
        isCorrect: false,
        wrongHint: '「各有所長」是強調大家有不同優點；這裡重點是四張嘴巴「同時說出一樣的答案」喔！',
      },
    ],
    explanation: '「異口同聲」指不同的人說出相同的話，展現四位王子終於心意相通！',
  },
  {
    id: 'l09-s2-id-geyuosuochang',
    kind: 'idiom_context',
    badgeLabel: '本課核心成語靶場',
    targetTag: '各有所長',
    sceneText: '可強有力氣、可忠重忠誠、可仁很善良、可智懂策略，兄弟四人【？】，合作起來就能守護王國！',
    prompt: '形容「每個人都有自己擅長的優點」，空格裡應選哪一個成語？',
    options: [
      {
        id: 'geyuosuochang',
        label: '各有所長',
        sublabel: '人人皆有自己擅長的長處',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'yipansansha',
        label: '一盤散沙',
        sublabel: '鬆散分裂不團結',
        isCorrect: false,
        wrongHint: '「一盤散沙」是形容不團結的缺點，前面正一一列舉四位王子的優點呢！',
      },
      {
        id: 'gouxindoujiao',
        label: '勾心鬥角',
        sublabel: '彼此猜忌算計',
        isCorrect: false,
        wrongHint: '「勾心鬥角」是指彼此明爭暗鬥，不是誇獎大家各自有不同的優點喔！',
      },
      {
        id: 'yikoutongsheng',
        label: '異口同聲',
        sublabel: '同時說出相同的話',
        isCorrect: false,
        wrongHint: '這句是在比較四個人不同的優點（力氣、忠誠、善良、策略），不是在描寫大家齊聲說話喔！',
      },
    ],
    explanation: '「長」在這裡指長處、優點，「各有所長」說明團隊裡每個人都能發揮自己的亮點！',
  },
];

const L09_STAGE2_MISUSE_BANK: readonly L09Stage2Question[] = [
  {
    id: 'l09-s2-mis-sansha',
    kind: 'spot_misuse',
    badgeLabel: '成語靶場・抓出誤用句',
    targetTag: '一盤散沙',
    sceneText: '下面 3 句話都用了本課的重點成語，但有 1 句把正反感情用反了！',
    prompt: '請當成語裁判，點出「把成語用錯情境」的那 1 句話：',
    options: [
      {
        id: 'mis-sansha-wrong',
        label: '我們班的大隊接力隊員默契十足、團結如「一盤散沙」，順利奪下全校第一名！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'mis-sansha-ok1',
        label: '園遊會籌備時大家發揮「各有所長」，會畫畫的做海報、會算數的管收銀。',
        isCorrect: false,
        wrongHint: '這一句用得很棒喔！把各自擅長的事分工做好正是「各有所長」，再細讀另外兩句！',
      },
      {
        id: 'mis-sansha-ok2',
        label: '老師問明天要不要去操場玩躲避球，全班同學「異口同聲」大喊：「要！」',
        isCorrect: false,
        wrongHint: '全班同時喊出同樣答案，用「異口同聲」非常恰當喔！看看哪一句前後褒貶互相矛盾！',
      },
    ],
    explanation: '「一盤散沙」是形容鬆散分裂、毫無向心力，絕不能用來稱讚默契十足的冠軍接力隊！',
  },
  {
    id: 'l09-s2-mis-gouxin',
    kind: 'spot_misuse',
    badgeLabel: '成語靶場・抓出誤用句',
    targetTag: '勾心鬥角',
    sceneText: '下面 3 句話都出現了本課成語，請找出哪 1 句把詞義整個用反了！',
    prompt: '仔細對照前後語境，點出用錯成語的那 1 句話：',
    options: [
      {
        id: 'mis-gouxin-wrong',
        label: '哥哥和妹妹從小相親相愛，總是一起「勾心鬥角」分享點心、互相幫忙。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'mis-gouxin-ok1',
        label: '如果球隊裡大家只顧自己搶風頭、不願傳球，就會像「一盤散沙」一樣輸球。',
        isCorrect: false,
        wrongHint: '只顧自己不合作導致鬆散輸球，用「一盤散沙」非常貼切喔！再檢查另外兩句！',
      },
      {
        id: 'mis-gouxin-ok2',
        label: '這兩位小鋼琴家彈奏得一樣動聽，評審討論半天還是覺得「不分高下」。',
        isCorrect: false,
        wrongHint: '兩人彈得一樣好難分勝負，「不分高下」完全正確喔！找找哪句把吵架算計當成相親相愛了！',
      },
    ],
    explanation: '「勾心鬥角」形容彼此暗中算計、爭奪利益，和相親相愛分享點心完全相反！',
  },
  {
    id: 'l09-s2-mis-shane',
    kind: 'spot_misuse',
    badgeLabel: '成語靶場・抓出誤用句',
    targetTag: '不分善惡',
    sceneText: '下面 3 句話都有「不分」四字語詞，其中有 1 句用錯意思囉！',
    prompt: '像語文小主編一樣，抓出把四字語詞用錯的那 1 句：',
    options: [
      {
        id: 'mis-shane-wrong',
        label: '這名公正清廉的大法官總是「不分善惡」地仔細查明真相，深受百姓敬佩。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'mis-shane-ok1',
        label: '小宇和阿哲是最好的死黨，文具和故事書總是「不分彼此」一起分享。',
        isCorrect: false,
        wrongHint: '好朋友大方分享不計較你我，「不分彼此」用得非常自然喔！再看看另外兩句！',
      },
      {
        id: 'mis-shane-ok2',
        label: '颱風過後救災人員「不分晝夜」搶修電力，終於讓社區重新亮起燈火。',
        isCorrect: false,
        wrongHint: '白天晚上不停歇搶修電力，「不分晝夜」完全正確喔！想想公正的法官應該明辨是非還是分不清好壞？',
      },
    ],
    explanation: '公正的法官應該是「明辨是非」，「不分善惡」反而是指是非好壞分不清，意思整個用反了！',
  },
  {
    id: 'l09-s2-mis-bici',
    kind: 'spot_misuse',
    badgeLabel: '成語靶場・抓出誤用句',
    targetTag: '不分彼此',
    sceneText: '下面 3 句話都運用了本課的成語，其中有 1 句把語詞放進完全矛盾的情境裡了！',
    prompt: '請當成語裁判，抓出「把語詞用錯情境」的那 1 句話：',
    options: [
      {
        id: 'mis-bici-wrong',
        label: '兩位吵翻天的同學在桌子中間畫了一條界線，互不借東西也不說話，真是「不分彼此」。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'mis-bici-ok1',
        label: '這兩支躲避球隊實力相當，打到延長賽最後一分鐘仍然「不分高下」。',
        isCorrect: false,
        wrongHint: '延長賽仍然難分勝負，用「不分高下」非常精準喔！再檢查看看另外兩句！',
      },
      {
        id: 'mis-bici-ok2',
        label: '大家在園遊會發揮「各有所長」，有人畫海報、有人叫賣，攤位生意好極了。',
        isCorrect: false,
        wrongHint: '每人拿出自己最擅長的本領分工合作，「各有所長」用得非常棒喔！',
      },
    ],
    explanation: '「不分彼此」形容親密融洽不計較你我，在桌上畫界線互不借東西正好是計較彼此，完全用反了！',
  },
  {
    id: 'l09-s2-mis-yikou',
    kind: 'spot_misuse',
    badgeLabel: '成語靶場・抓出誤用句',
    targetTag: '異口同聲',
    sceneText: '下面 3 句話都出現了本課重點成語，其中有 1 句前後意思完全打架囉！',
    prompt: '仔細核對每個成語的意思，點出用錯的那 1 句話：',
    options: [
      {
        id: 'mis-yikou-wrong',
        label: '討論班服顏色時，有人想選紅、有人堅持藍、有人要黃，大家意見分歧得「異口同聲」。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'mis-yikou-ok1',
        label: '醫護人員在病房裡「不分晝夜」照顧病患，大家都很感謝他們的付出。',
        isCorrect: false,
        wrongHint: '白天晚上輪班不停歇照顧病人，「不分晝夜」用得很恰當喔！再比對另外兩句！',
      },
      {
        id: 'mis-yikou-ok2',
        label: '四位王子原本為了爭王位「勾心鬥角」，幸好國王用十枝箭點醒了大家。',
        isCorrect: false,
        wrongHint: '形容彼此暗中較勁爭奪王位，「勾心鬥角」非常符合課文原意喔！',
      },
    ],
    explanation: '「異口同聲」指大家不約而同說出一樣的話，大家意見完全分歧絕不能用「異口同聲」！',
  },
  {
    id: 'l09-s2-mis-zhouye',
    kind: 'spot_misuse',
    badgeLabel: '成語靶場・抓出誤用句',
    targetTag: '不分晝夜',
    sceneText: '下面 3 句話都藏著一個四字語詞，但有 1 句把語詞放進完全不搭的場景了！',
    prompt: '請化身語文主編，點出把語詞用錯情境的那 1 句：',
    options: [
      {
        id: 'mis-zhouye-wrong',
        label: '小傑每天只寫五分鐘功課就跑去打電動、晚上九點準時呼呼大睡，真是「不分晝夜」地用功。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'mis-zhouye-ok1',
        label: '如果班上同學只顧自己不願合作，比賽時就會像「一盤散沙」一樣缺乏默契。',
        isCorrect: false,
        wrongHint: '形容缺乏團結默契像散開的沙子，「一盤散沙」用得很正確喔！再看看另外兩句！',
      },
      {
        id: 'mis-zhouye-ok2',
        label: '小晴和小芸從幼稚園就常一起分享點心和玩具，感情好得「不分彼此」。',
        isCorrect: false,
        wrongHint: '形容好朋友親密無間分享東西，「不分彼此」非常自然喔！',
      },
    ],
    explanation: '「不分晝夜」指白天黑夜不停歇地努力投入，只寫五分鐘功課就去玩可不能這樣形容喔！',
  },
];

/**
 * 產出第 2 關一輪 4 題（必含 2 題語氣溫度計 ＋ 1 題「不分」／本課成語選詞 ＋ 1 題抓誤用句）
 */
export function generateL09Stage2Round(
  rng: MandarinL09RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): L09Stage2Round {
  return generateFreshProcedural<L09Stage2Round>({
    deckKey: 'mandarin-l09-s2-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    getSignature: (r) => r.signature,
    generator: () => {
      const tones = drawFreshItems({
        deckKey: 'mandarin-l09-s2-tone',
        pool: L09_STAGE2_TONE_BANK,
        getId: (q) => q.id,
        count: 2,
        rng,
      });
      const [idiom] = drawFreshItems({
        deckKey: 'mandarin-l09-s2-idiom',
        pool: L09_STAGE2_IDIOM_CONTEXT_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });
      const [misuse] = drawFreshItems({
        deckKey: 'mandarin-l09-s2-misuse',
        pool: L09_STAGE2_MISUSE_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });

      const chosen = shuffleL09Items([tones[0], tones[1], idiom, misuse], rng).map((q) => ({
        ...q,
        options: shuffleL09OptionsAntiOrigin(q.options, rng),
      }));
      return {
        signature: chosen.map((q) => q.id).join('|'),
        questions: chosen,
      };
    },
  })[0];
}

export function evaluateL09Stage2Answer(
  question: L09Stage2Question,
  selectedId: string | null
): L09Stage2EvalResult {
  if (!selectedId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先點選一張最符合語氣或語境的卡片，再按「射出箭靶驗證」喔！',
    };
  }
  const chosen = question.options.find((o) => o.id === selectedId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請從畫面上點選一張卡片再送出喔！',
    };
  }
  if (chosen.isCorrect) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `正中紅心！${question.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

/* ============================================================================
 * 第 3 關｜讀懂劇本小導演（統整活動三：辨識劇本元件 ＋ 括號表演規則 ＋ 動作表情提示配對）
 * ========================================================================== */

export type ScriptBlockKind = 'act_header' | 'narrator' | 'stage_direction' | 'dialogue';

export interface ScriptBlockItem {
  readonly id: ScriptBlockKind;
  readonly displayLabel: string;
  readonly text: string;
}

export interface Stage3IdentifyTask {
  readonly id: string;
  readonly scriptTitle: string;
  readonly blocks: readonly [ScriptBlockItem, ScriptBlockItem, ScriptBlockItem, ScriptBlockItem];
  readonly targetBlockId: ScriptBlockKind;
  readonly prompt: string;
  readonly wrongHints: Record<ScriptBlockKind, string>;
  readonly explanation: string;
}

export interface Stage3RuleOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface Stage3BracketRuleTask {
  readonly id: string;
  readonly speaker: string;
  readonly bracketText: string;
  readonly dialogueText: string;
  readonly prompt: string;
  readonly options: readonly [Stage3RuleOption, Stage3RuleOption, Stage3RuleOption];
  readonly explanation: string;
}

export interface Stage3DirectionOption {
  readonly id: string;
  readonly bracketCue: string;
  readonly moodTag: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface Stage3DirectionTask {
  readonly id: string;
  readonly actLabel: string;
  readonly speaker: string;
  readonly situation: string;
  readonly dialogueLine: string;
  readonly prompt: string;
  readonly options: readonly [Stage3DirectionOption, Stage3DirectionOption, Stage3DirectionOption];
  readonly explanation: string;
}

export interface L09Stage3Round {
  readonly signature: string;
  readonly identifyTask: Stage3IdentifyTask;
  readonly bracketRuleTask: Stage3BracketRuleTask;
  readonly directionTasks: readonly [Stage3DirectionTask, Stage3DirectionTask];
}

const L09_STAGE3_IDENTIFY_BANK: readonly Stage3IdentifyTask[] = [
  {
    id: 'l09-s3-id-direction',
    scriptTitle: '王宮小劇場・《王子折箭》第一幕節錄',
    blocks: [
      {
        id: 'act_header',
        displayLabel: '區塊 A',
        text: '【第一幕】地點：國王的房間　人物：國王、王后',
      },
      {
        id: 'narrator',
        displayLabel: '區塊 B',
        text: '旁白：國王生了重病，躺在床上十分憂慮四位王子不團結。',
      },
      {
        id: 'stage_direction',
        displayLabel: '區塊 C',
        text: '（眼睛望著牆上的弓箭，靈機一動坐起身子，壓低聲音）',
      },
      {
        id: 'dialogue',
        displayLabel: '區塊 D',
        text: '國王：「王后，請您幫我把牆上那袋箭拿過來，我有個好辦法！」',
      },
    ],
    targetBlockId: 'stage_direction',
    prompt: '請直接點擊劇本頁裡，用來告訴演員「表情與動作怎麼演」的括號提示區塊！',
    wrongHints: {
      act_header: '區塊 A 寫的是「幕次、地點與登場人物表」，幫觀眾知道故事在哪裡發生喔！找找有括號（）描寫動作表情的那一段！',
      narrator: '區塊 B 是「旁白」，用來向觀眾交代背景故事，不是括號裡的演員動作提示喔！',
      stage_direction: '',
      dialogue: '區塊 D 是國王要開口講出來的「角色對白」，找找藏在括號（）裡提醒演員動作神情的區塊！',
    },
    explanation: '劇本裡放在括號（）中的文字是「表情與動作提示」，提醒演員用神情和肢體演出來！',
  },
  {
    id: 'l09-s3-id-narrator',
    scriptTitle: '王宮小劇場・《王子折箭》第三幕節錄',
    blocks: [
      {
        id: 'act_header',
        displayLabel: '區塊 A',
        text: '【第三幕】地點：國王的房間　人物：國王、王后、四位王子',
      },
      {
        id: 'narrator',
        displayLabel: '區塊 B',
        text: '旁白：四位王子依序走進房裡，看見桌上擺著一袋整齊的羽箭。',
      },
      {
        id: 'stage_direction',
        displayLabel: '區塊 C',
        text: '（雙手接過十枝箭，漲紅了臉使盡全力，箭卻紋絲不動）',
      },
      {
        id: 'dialogue',
        displayLabel: '區塊 D',
        text: '可強：「咦？怎麼十枝箭綁在一起，我用盡力氣也折不斷！」',
      },
    ],
    targetBlockId: 'narrator',
    prompt: '請直接點擊劇本頁裡，負責「在開演時向觀眾交代場景與背景」的旁白區塊！',
    wrongHints: {
      act_header: '區塊 A 是「幕次、地點與人物表」，用來標註換場資訊，不是向觀眾解說背景的「旁白」喔！',
      narrator: '',
      stage_direction: '區塊 C 是括號裡的「動作與表情提示」，用來提醒演員怎麼表演，不是交代劇情的旁白喔！',
      dialogue: '區塊 D 是大王子可強講的「角色對白」，再找找開頭標註「旁白：」的那一欄！',
    },
    explanation: '「旁白」負責在劇本中向觀眾補充背景與場景轉換，讓大家一眼就懂發生了什麼事！',
  },
  {
    id: 'l09-s3-id-header',
    scriptTitle: '王宮小劇場・《王子折箭》第二幕節錄',
    blocks: [
      {
        id: 'act_header',
        displayLabel: '區塊 A',
        text: '【第二幕】地點：國王房間外　人物：可強、可忠、可仁、可智、王后',
      },
      {
        id: 'narrator',
        displayLabel: '區塊 B',
        text: '旁白：國王召見之前，四位王子在門外等候，卻越說火氣越大。',
      },
      {
        id: 'stage_direction',
        displayLabel: '區塊 C',
        text: '（雙手插腰、昂起下巴，一臉不服氣地瞪著弟弟）',
      },
      {
        id: 'dialogue',
        displayLabel: '區塊 D',
        text: '可強：「我是大哥而且力氣最大，王位當然應該由我來繼承！」',
      },
    ],
    targetBlockId: 'act_header',
    prompt: '道具組想知道「換到第幾幕、在哪裡演、有哪些角色要上場」，應該點選哪個區塊？',
    wrongHints: {
      act_header: '',
      narrator: '區塊 B 是「旁白」，用來講解背景情緒；想一次看清幕次、地點和完整人物清單要找最上方那一欄！',
      stage_direction: '區塊 C 只有描寫單一角色的表情動作，沒有寫出完整地點與登場人物名單喔！',
      dialogue: '區塊 D 是可強說的「角色對白」，沒辦法看到整個場景的地點和全部登場角色喔！',
    },
    explanation: '劇本開頭的「幕次、地點與人物表」能幫助導演、演員和道具組快速準備佈景與走位！',
  },
  {
    id: 'l09-s3-id-dialogue',
    scriptTitle: '王宮小劇場・《王子折箭》第三幕節錄',
    blocks: [
      {
        id: 'act_header',
        displayLabel: '區塊 A',
        text: '【第三幕】地點：國王的房間　人物：國王、四位王子',
      },
      {
        id: 'narrator',
        displayLabel: '區塊 B',
        text: '旁白：四位王子輪流試折十枝綁在一起的箭，個個累得滿頭大汗。',
      },
      {
        id: 'stage_direction',
        displayLabel: '區塊 C',
        text: '（靠在枕頭上欣慰地微笑，伸手指了指桌上完好無缺的十枝箭）',
      },
      {
        id: 'dialogue',
        displayLabel: '區塊 D',
        text: '國王：「孩子們，你們現在明白一枝箭和十枝箭的差別了嗎？」',
      },
    ],
    targetBlockId: 'dialogue',
    prompt: '飾演國王的小演員要開口唸給觀眾聽的台詞在哪裡？請直接點擊「角色對白」區塊！',
    wrongHints: {
      act_header: '區塊 A 是「幕次、地點與人物表」，用來標註場景設定，不是國王要說出口的台詞喔！',
      narrator: '區塊 B 是「旁白」，由說故事的人向觀眾補充經過，不是國王親自開口的對白喔！',
      stage_direction: '區塊 C 在括號（）裡面，是提醒演員微笑與比手勢的動作提示，不能唸出口喔！',
      dialogue: '',
    },
    explanation: '寫在角色名稱與冒號後面、加上引號「」的句子，就是演員在舞台上要唸出來的「角色對白」！',
  },
  {
    id: 'l09-s3-id-direction-2',
    scriptTitle: '王宮小劇場・《王子折箭》第二幕節錄',
    blocks: [
      {
        id: 'act_header',
        displayLabel: '區塊 A',
        text: '【第二幕】地點：國王房間外走廊　人物：四位王子、王后',
      },
      {
        id: 'narrator',
        displayLabel: '區塊 B',
        text: '旁白：走廊上吵鬧聲越來越大，王后聽見動靜推開房門走了出來。',
      },
      {
        id: 'stage_direction',
        displayLabel: '區塊 C',
        text: '（雙手輕舉示意大家安靜，眼神溫和卻帶著威嚴）',
      },
      {
        id: 'dialogue',
        displayLabel: '區塊 D',
        text: '王后：「父王在房裡等你們許久了，快整齊走進去吧！」',
      },
    ],
    targetBlockId: 'stage_direction',
    prompt: '飾演王后的同學想知道「出場時雙手和眼神該怎麼做動作」，要看哪一個區塊？',
    wrongHints: {
      act_header: '區塊 A 標示的是幕次、地點與登場名單，沒有寫王后的手勢與眼神喔！',
      narrator: '區塊 B 是旁白交代故事推進，想看單一角色的表情與手勢提示要找括號（）喔！',
      stage_direction: '',
      dialogue: '區塊 D 是王后說出口的台詞，動作和眼神提示會寫在括號（）裡面喔！',
    },
    explanation: '劇本把角色的動作、眼神與手勢放進括號（）裡，讓演員知道怎麼用肢體把戲演活！',
  },
  {
    id: 'l09-s3-id-narrator-2',
    scriptTitle: '王宮小劇場・《王子折箭》尾聲節錄',
    blocks: [
      {
        id: 'act_header',
        displayLabel: '區塊 A',
        text: '【第三幕尾聲】地點：國王的房間　人物：國王、王后、四位王子',
      },
      {
        id: 'narrator',
        displayLabel: '區塊 B',
        text: '旁白：從那一天起，四位王子不再互相猜忌，一起把王國治理得繁榮富強。',
      },
      {
        id: 'stage_direction',
        displayLabel: '區塊 C',
        text: '（四兄弟齊聲向父王母后鞠躬，臉上洋溢著自信與笑容）',
      },
      {
        id: 'dialogue',
        displayLabel: '區塊 D',
        text: '四位王子：「請父王放心，我們絕不讓國家變成一盤散沙！」',
      },
    ],
    targetBlockId: 'narrator',
    prompt: '這段結尾裡，負責向觀眾總結「從那一天起王國後來的發展」的是哪一個區塊？',
    wrongHints: {
      act_header: '區塊 A 只有標註幕次、地點和人物表，沒有向觀眾交代故事後來的發展喔！',
      narrator: '',
      stage_direction: '區塊 C 是括號裡的鞠躬微笑動作提示，不是用來向觀眾總結結局的旁白喔！',
      dialogue: '區塊 D 是四位王子現場說的對白；交代「從那一天起」長遠結局的要找旁白區塊！',
    },
    explanation: '「旁白」不只可以開場鋪陳，也很適合在尾聲跨越時間，向觀眾交代故事溫馨的結局！',
  },
];

const L09_STAGE3_BRACKET_RULE_BANK: readonly Stage3BracketRuleTask[] = [
  {
    id: 'l09-s3-rule-actout',
    speaker: '可強',
    bracketText: '（雙手輕鬆折斷一枝箭，得意地哈哈大笑）',
    dialogueText: '「父王，這也太容易了吧！」',
    prompt: '上台演這段戲時，飾演可強的小演員看到括號（）裡的文字，應該怎麼做才正確？',
    options: [
      {
        id: 'act-only',
        label: '照括號指示做出「折箭與得意大笑」的表情動作，但不要把括號裡的字唸出來',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'read-aloud',
        label: '對著麥克風大聲唸出「括號、雙手輕鬆折斷一枝箭、括號」，再唸台詞',
        isCorrect: false,
        wrongHint: '如果把括號裡的動作說明也唸出來，觀眾會以為你在念說明書喔！括號是給演員做什麼用的呢？',
      },
      {
        id: 'ignore-all',
        label: '假裝沒看到括號，雙手垂在身體兩旁面無表情地唸完台詞就好',
        isCorrect: false,
        wrongHint: '如果面無表情站在原地，劇本就失去戲劇張力囉！括號裡正是在教你怎麼演出角色神情！',
      },
    ],
    explanation: '讀懂劇本最重要的一招：括號（）裡的提示是給演員「演出來」的，嘴巴只唸冒號後面的台詞！',
  },
  {
    id: 'l09-s3-rule-queen',
    speaker: '王后',
    bracketText: '（強忍擔憂，輕輕替國王蓋好被子，柔聲安慰）',
    dialogueText: '「陛下別太操勞，臣妾這就照您的意思去準備箭袋。」',
    prompt: '演戲彩排時，飾演王后的同學應該怎麼處理括號裡的動作與語氣提示？',
    options: [
      {
        id: 'act-only',
        label: '演出替國王蓋被子的動作並放柔語氣說話，括號裡的文字絕不唸出口',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'read-aloud',
        label: '請旁白站出來把「強忍擔憂、輕輕替國王蓋好被子」逐字唸給觀眾聽',
        isCorrect: false,
        wrongHint: '演戲講究畫面感！動作提示直接由演員演出來最自然，不需要唸成旁白喔！',
      },
      {
        id: 'skip-cue',
        label: '只管大聲快快唸完台詞，不用做蓋被子的動作也不用調整語氣',
        isCorrect: false,
        wrongHint: '忽略動作與語氣提示就演不出王后的溫柔關懷囉！括號裡的文字應該怎麼呈現呢？',
      },
    ],
    explanation: '括號內的動作與語氣提示要靠演員的「肢體＋表情＋聲音語調」演出來，不用唸出文字！',
  },
  {
    id: 'l09-s3-rule-king',
    speaker: '國王',
    bracketText: '（微微咳嗽兩聲，眼神慈祥卻語氣堅定地望著四個兒子）',
    dialogueText: '「把這十枝箭綁在一起，誰能折斷它呢？」',
    prompt: '彩排到國王這段戲時，飾演國王的小演員該怎麼運用括號（）裡的文字？',
    options: [
      {
        id: 'act-only',
        label: '輕咳兩聲並露出慈祥堅定的眼神再唸台詞，不要把括號裡的說明唸出來',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'read-aloud',
        label: '先把「微微咳嗽兩聲眼神慈祥」大聲唸出來，再咳嗽一次唸台詞',
        isCorrect: false,
        wrongHint: '括號裡是導演給你的表演指示，直接演動作和語氣就好，唸出來會讓觀眾出戲喔！',
      },
      {
        id: 'skip-cue',
        label: '活蹦亂跳地大喊台詞，不用理會括號裡提醒的生病神情與眼神',
        isCorrect: false,
        wrongHint: '劇中設定國王正生重病臥床呢！照著括號提示調整神情和語氣，演出才會逼真動人！',
      },
    ],
    explanation: '照著括號提示做出輕咳、慈祥與堅定語氣，就能讓生病國王的智慧形象栩栩如生！',
  },
  {
    id: 'l09-s3-rule-keren',
    speaker: '可仁',
    bracketText: '（接過十枝箭試折不成，搔搔頭不好意思地笑著遞給四弟）',
    dialogueText: '「哎呀，這捆箭真結實，還是換聰明的四弟來試試吧！」',
    prompt: '排練可仁這句戲時，看到括號（）裡的表演提示應該怎麼處理？',
    options: [
      {
        id: 'act-only',
        label: '演出使力折不斷、搔頭微笑再遞箭給弟弟的連貫動作，只把引號裡的台詞說出來',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'read-aloud',
        label: '站在原地不動，用平平的聲音把括號裡每個字都照唸一遍',
        isCorrect: false,
        wrongHint: '把動作提示照唸出來會變成念課文而不是演話劇喔！應該用身體和表情做出來！',
      },
      {
        id: 'skip-cue',
        label: '直接把箭丟在桌上生氣大吼，完全不管括號裡寫的溫和神情',
        isCorrect: false,
        wrongHint: '三王子可仁心地良善溫和，演戲要緊扣括號提示呈現角色性格喔！',
      },
    ],
    explanation: '跟著括號做出折箭、搔頭微笑與遞箭的動作，只唸出引號台詞，就是最專業的小演員！',
  },
];

const L09_STAGE3_DIRECTION_BANK: readonly Stage3DirectionTask[] = [
  {
    id: 'l09-s3-dir-keqiang',
    actLabel: '第三幕・折一枝箭',
    speaker: '可強',
    situation: '國王只遞給力氣最大的大王子一枝細細的箭，可強覺得這考驗太簡單了。',
    dialogueLine: '「父王，這太容易了！看我的！」',
    prompt: '請替可強這句台詞配上最符合他當下心情的（括號表情／動作提示）：',
    options: [
      {
        id: 'dir-proud',
        bracketCue: '（挺起胸膛、得意地微笑，喀擦一聲輕鬆折斷）',
        moodTag: '自信得意',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dir-cry',
        bracketCue: '（嚇得躲到王后身後，眼眶泛紅不斷發抖）',
        moodTag: '害怕發抖',
        isCorrect: false,
        wrongHint: '可強正覺得折一枝箭「太容易了」，怎麼會嚇得躲起來發抖呢？再對照台詞語氣！',
      },
      {
        id: 'dir-sleepy',
        bracketCue: '（連打三個大哈欠，懶洋洋趴在桌子上睡著）',
        moodTag: '愛睏懶散',
        isCorrect: false,
        wrongHint: '大王子正想在父王面前展現神力，趴著睡覺跟「看我的！」完全不搭喔！',
      },
    ],
    explanation: '「挺胸得意微笑、輕鬆折斷」完美呼應可強自豪的語氣，也能與等會折不斷十枝箭形成強烈對比！',
  },
  {
    id: 'l09-s3-dir-kezhong',
    actLabel: '第二幕・門外爭論',
    speaker: '可忠',
    situation: '四位王子在國王房門外爭誰最適合當國王，二王子可忠急著強調自己最忠心。',
    dialogueLine: '「我對父王忠心不二，什麼命令都照辦，才是最可靠的人！」',
    prompt: '替急著表現忠心的可忠，挑出最貼切的（括號表情／動作提示）：',
    options: [
      {
        id: 'dir-eager',
        bracketCue: '（立刻跨前一步，用力拍著胸口大聲表態）',
        moodTag: '急切表現',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dir-whisper',
        bracketCue: '（偷偷溜到花園角落抓蝴蝶，完全沒在聽哥哥說話）',
        moodTag: '分心偷溜',
        isCorrect: false,
        wrongHint: '台詞裡可忠正大聲搶著證明自己最可靠，偷偷去抓蝴蝶就不合理囉！',
      },
      {
        id: 'dir-apologize',
        bracketCue: '（低著頭小聲向兄弟們道歉，主動退讓出王位）',
        moodTag: '謙虛退讓',
        isCorrect: false,
        wrongHint: '在第二幕裡王子們正互不相讓爭王位呢！還沒到第三幕謙虛和好喔！',
      },
    ],
    explanation: '「跨前一步、拍胸大聲表態」把可忠急於表現忠心的模樣活靈活現演出來！',
  },
  {
    id: 'l09-s3-dir-kezhi',
    actLabel: '第二幕・門外爭論',
    speaker: '可智',
    situation: '四王子可智自認博學多識，聽見哥哥們爭論不休，忍不住站出來挑毛病。',
    dialogueLine: '「你們只會比力氣和發呆，治國靠的是頭腦與學問好嗎！」',
    prompt: '替聰明卻愛挑哥哥毛病的可智，挑出最貼合性格的（括號表情／動作提示）：',
    options: [
      {
        id: 'dir-smug',
        bracketCue: '（雙手抱胸、微微皺眉，帶著挑剔的眼神掃過三位哥哥）',
        moodTag: '愛挑毛病',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dir-cheer',
        bracketCue: '（開心地替大哥鼓掌歡呼，誇讚力氣大就夠了）',
        moodTag: '鼓掌贊同',
        isCorrect: false,
        wrongHint: '可智的台詞正是在反駁哥哥們只會比力氣，怎麼會開心鼓掌贊同呢？',
      },
      {
        id: 'dir-confused',
        bracketCue: '（抓著頭一臉茫然，說自己一個字也沒讀過）',
        moodTag: '茫然無知',
        isCorrect: false,
        wrongHint: '可智可是「博學多識」的四王子，說自己沒讀書跟角色設定相反喔！',
      },
    ],
    explanation: '「雙手抱胸、皺眉挑剔」精準刻畫四王子可智聰明自負、愛挑哥哥缺點的特質！',
  },
  {
    id: 'l09-s3-dir-unite',
    actLabel: '第三幕・折箭悟理',
    speaker: '四位王子',
    situation: '大家輪流挑戰十枝箭卻誰也折不斷，終於聽懂父王苦心，齊聲許下承諾。',
    dialogueLine: '「父王，我們明白了！今後我們一定團結一心、各有所長，共同守護國家！」',
    prompt: '劇本最溫暖的高潮結局！為四位王子挑出最感人的（括號表情／動作提示）：',
    options: [
      {
        id: 'dir-hands',
        bracketCue: '（彼此相視一笑，四雙手緊緊疊在一起，語氣堅定異口同聲）',
        moodTag: '團結感人',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dir-argue',
        bracketCue: '（互相推擠並轉過頭去，誰也不肯看對方一眼）',
        moodTag: '生氣推擠',
        isCorrect: false,
        wrongHint: '大家已經說出「團結一心」囉！如果還生氣轉頭不看彼此，動作和台詞就打架了！',
      },
      {
        id: 'dir-run',
        bracketCue: '（把箭全丟在地上，頭也不回地衝出王宮大門）',
        moodTag: '亂丟逃跑',
        isCorrect: false,
        wrongHint: '亂丟弓箭衝出大門完全不像恭敬領悟道理的樣子喔！再找找展現同心協力的動作！',
      },
    ],
    explanation: '「相視一笑、四手緊疊、異口同聲」讓舞台畫面瞬間點亮「團結一心」的劇本主題！',
  },
  {
    id: 'l09-s3-dir-keren',
    actLabel: '第二幕・門外爭論',
    speaker: '可仁',
    situation: '看見大哥、二哥吵個不停，心地良善卻有點懶散的三王子可仁慢悠悠勸和。',
    dialogueLine: '「哎呀別吵了嘛，治國最重要的是體恤百姓，讓我慢慢來管理就好……」',
    prompt: '替溫和卻慢吞吞的三王子可仁，挑出最符合性格的（括號表情／動作提示）：',
    options: [
      {
        id: 'dir-gentle',
        bracketCue: '（靠在廊柱旁輕輕伸個懶腰，語氣溫和慢條斯理地勸說）',
        moodTag: '溫和緩慢',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dir-fist',
        bracketCue: '（氣得漲紅臉大力拍打石桌，大吼要大家立刻去跑操場）',
        moodTag: '暴怒大吼',
        isCorrect: false,
        wrongHint: '可仁的特色是心地良善卻有些懶散，暴怒拍桌大吼跟他的溫和台詞完全不符喔！',
      },
      {
        id: 'dir-sprint',
        bracketCue: '（像閃電一樣在走廊來回百米衝刺，邊跑邊抄寫法條）',
        moodTag: '急速衝刺',
        isCorrect: false,
        wrongHint: '台詞裡可仁正說著「讓我慢慢來」，像閃電衝刺就不符合他的慢節奏性格囉！',
      },
    ],
    explanation: '「靠柱伸懶腰、語氣溫和慢條斯理」同時演活了可仁「心地良善」與「做事懶散」的雙面特質！',
  },
  {
    id: 'l09-s3-dir-king-plan',
    actLabel: '第一幕・床前定計',
    speaker: '國王',
    situation: '臥病在床的國王原本眉頭深鎖，突然望見牆上箭袋靈機一動想到好主意。',
    dialogueLine: '「王后，我有辦法讓那四個孩子親眼看懂什麼是團結了！」',
    prompt: '替剛想出折箭妙計的國王，挑出最貼切的（括號表情／動作提示）：',
    options: [
      {
        id: 'dir-spark',
        bracketCue: '（眼神突然一亮，微微抬手指向牆上箭袋，露出欣慰的微笑）',
        moodTag: '靈機一動',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dir-despair',
        bracketCue: '（把被子拉過頭頂蓋住整張臉，小聲哭著說完全沒救了）',
        moodTag: '絕望放棄',
        isCorrect: false,
        wrongHint: '國王台詞正開心地說「我有辦法了」，拉被子絕望哭泣和台詞心情正好相反喔！',
      },
      {
        id: 'dir-dance',
        bracketCue: '（從床上跳起來連翻三個跟斗，在房間裡大聲唱歌跳舞）',
        moodTag: '翻跟斗狂歡',
        isCorrect: false,
        wrongHint: '別忘了第一幕設定國王正「生重病臥床」喔！演戲動作一定要符合人物當下的身體狀態！',
      },
    ],
    explanation: '「眼神一亮、抬手指箭袋微笑」既符合生病臥床的設定，又生動傳達靈機一動的智慧感！',
  },
];

export function generateL09Stage3Round(
  rng: MandarinL09RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): L09Stage3Round {
  return generateFreshProcedural<L09Stage3Round>({
    deckKey: 'mandarin-l09-s3-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    getSignature: (r) => r.signature,
    generator: () => {
      const [identifyTask] = drawFreshItems({
        deckKey: 'mandarin-l09-s3-identify',
        pool: L09_STAGE3_IDENTIFY_BANK,
        getId: (t) => t.id,
        count: 1,
        rng,
      });
      const [rawRule] = drawFreshItems({
        deckKey: 'mandarin-l09-s3-rule',
        pool: L09_STAGE3_BRACKET_RULE_BANK,
        getId: (t) => t.id,
        count: 1,
        rng,
      });
      const bracketRuleTask: Stage3BracketRuleTask = {
        ...rawRule,
        options: shuffleL09OptionsAntiOrigin(rawRule.options, rng) as [
          Stage3RuleOption,
          Stage3RuleOption,
          Stage3RuleOption,
        ],
      };
      const drawnDirs = drawFreshItems({
        deckKey: 'mandarin-l09-s3-dir',
        pool: L09_STAGE3_DIRECTION_BANK,
        getId: (t) => t.id,
        count: 2,
        rng,
      });
      const directionTasks: readonly [Stage3DirectionTask, Stage3DirectionTask] = [
        {
          ...drawnDirs[0],
          options: shuffleL09OptionsAntiOrigin(drawnDirs[0].options, rng) as [
            Stage3DirectionOption,
            Stage3DirectionOption,
            Stage3DirectionOption,
          ],
        },
        {
          ...drawnDirs[1],
          options: shuffleL09OptionsAntiOrigin(drawnDirs[1].options, rng) as [
            Stage3DirectionOption,
            Stage3DirectionOption,
            Stage3DirectionOption,
          ],
        },
      ];
      return {
        signature: `${identifyTask.id}|${bracketRuleTask.id}|${directionTasks[0].id}|${directionTasks[1].id}`,
        identifyTask,
        bracketRuleTask,
        directionTasks,
      };
    },
  })[0];
}

export function evaluateL09Stage3Identify(
  task: Stage3IdentifyTask,
  selectedBlockId: ScriptBlockKind | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_block' | 'solved'; feedback: string } {
  if (!selectedBlockId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先直接點擊劇本頁裡的其中一個區塊（A～D），再按「導演確認！」喔！',
    };
  }
  if (selectedBlockId === task.targetBlockId) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `火眼金睛找對劇本元件！${task.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_block',
    feedback: task.wrongHints[selectedBlockId],
  };
}

export function evaluateL09Stage3Rule(
  task: Stage3BracketRuleTask,
  selectedOptionId: string | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_option' | 'solved'; feedback: string } {
  if (!selectedOptionId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先點選一種你認為最正確的劇本表演方式，再送出喔！',
    };
  }
  const chosen = task.options.find((o) => o.id === selectedOptionId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請從 3 張演出規則卡裡點選 1 張喔！',
    };
  }
  if (chosen.isCorrect) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `專業小導演就是你！${task.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

export function evaluateL09Stage3Direction(
  task: Stage3DirectionTask,
  selectedOptionId: string | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_option' | 'solved'; feedback: string } {
  if (!selectedOptionId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先為這句台詞挑 1 張最傳神的（括號動作／表情提示）卡片再送出喔！',
    };
  }
  const chosen = task.options.find((o) => o.id === selectedOptionId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請從 3 張括號提示卡中點選 1 張再送出喔！',
    };
  }
  if (chosen.isCorrect) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `戲劇張力滿分！${task.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

/* ============================================================================
 * 第 4 關｜四位王子特質檔案＆三幕劇場（長處 vs. 盲點配對 ＋ 三幕劇情與折箭示範推理）
 * ========================================================================== */

export type PrinceId = 'keqiang' | 'kezhong' | 'keren' | 'kezhi';
export type ActNumber = 1 | 2 | 3;

export interface PrinceProfileMeta {
  readonly id: PrinceId;
  readonly rankLabel: string;
  readonly name: string;
  readonly robeColor: string;
  readonly strength: string;
  readonly blindspot: string;
}

export const FOUR_PRINCES_META: readonly [
  PrinceProfileMeta,
  PrinceProfileMeta,
  PrinceProfileMeta,
  PrinceProfileMeta,
] = [
  {
    id: 'keqiang',
    rankLabel: '大王子',
    name: '可強',
    robeColor: '#2563EB',
    strength: '力氣大',
    blindspot: '心眼小',
  },
  {
    id: 'kezhong',
    rankLabel: '二王子',
    name: '可忠',
    robeColor: '#DC2626',
    strength: '忠心不二',
    blindspot: '不分善惡',
  },
  {
    id: 'keren',
    rankLabel: '三王子',
    name: '可仁',
    robeColor: '#16A34A',
    strength: '心地良善',
    blindspot: '做事懶散',
  },
  {
    id: 'kezhi',
    rankLabel: '四王子',
    name: '可智',
    robeColor: '#D97706',
    strength: '博學多識',
    blindspot: '愛挑哥哥毛病',
  },
];

export interface Stage4PrinceOption {
  readonly id: string;
  readonly strengthText: string;
  readonly blindspotText: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface Stage4PrinceTask {
  readonly id: string;
  readonly princeId: PrinceId;
  readonly clueQuote: string;
  readonly prompt: string;
  readonly options: readonly [Stage4PrinceOption, Stage4PrinceOption, Stage4PrinceOption];
  readonly explanation: string;
}

export interface Stage4ActTask {
  readonly id: string;
  readonly eventTitle: string;
  readonly eventDetail: string;
  readonly expectedAct: ActNumber;
  readonly wrongHints: Record<ActNumber, string>;
  readonly explanation: string;
}

export interface Stage4PurposeOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface Stage4PurposeTask {
  readonly id: string;
  readonly questionBadge: string;
  readonly prompt: string;
  readonly options: readonly [Stage4PurposeOption, Stage4PurposeOption, Stage4PurposeOption];
  readonly explanation: string;
}

export interface L09Stage4Round {
  readonly signature: string;
  readonly princeTasks: readonly [Stage4PrinceTask, Stage4PrinceTask];
  readonly actTask: Stage4ActTask;
  readonly purposeTask: Stage4PurposeTask;
}

export const THREE_ACTS_META: readonly [
  { readonly act: ActNumber; readonly title: string; readonly place: string; readonly role: string },
  { readonly act: ActNumber; readonly title: string; readonly place: string; readonly role: string },
  { readonly act: ActNumber; readonly title: string; readonly place: string; readonly role: string },
] = [
  { act: 1, title: '第一幕', place: '國王房間', role: '鋪陳憂慮・想出計策' },
  { act: 2, title: '第二幕', place: '國王房間外', role: '門外爭吵・衝突升高' },
  { act: 3, title: '第三幕', place: '國王房間', role: '折箭示範・團結解惑' },
];

const L09_STAGE4_PRINCE_BANK: readonly Stage4PrinceTask[] = [
  {
    id: 'l09-s4-pr-keqiang',
    princeId: 'keqiang',
    clueQuote: '課文線索：名字裡有個「強」字，喀擦一聲就輕鬆折斷一枝箭，但常容不下弟弟們表現。',
    prompt: '幫大王子【可強】建立特質檔案！哪一張卡同時寫對了他的「長處」與「盲點」？',
    options: [
      {
        id: 'kq-ok',
        strengthText: '力氣大',
        blindspotText: '心眼小',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kq-w1',
        strengthText: '博學多識',
        blindspotText: '愛挑哥哥毛病',
        isCorrect: false,
        wrongHint: '博學多識又愛挑哥哥毛病的是排行最小的弟弟喔！大王子名字裡有個「強」字！',
      },
      {
        id: 'kq-w2',
        strengthText: '心地良善',
        blindspotText: '做事懶散',
        isCorrect: false,
        wrongHint: '心地良善卻懶散的是三王子可仁喔！回想大王子輕鬆折斷一枝箭展現了什麼特質？',
      },
    ],
    explanation: '大王子可強的長處是「力氣大」，盲點是「心眼小」，從名字和折箭橋段就能記住！',
  },
  {
    id: 'l09-s4-pr-kezhong',
    princeId: 'kezhong',
    clueQuote: '課文線索：名字裡有個「忠」字，對國王非常忠誠，但只顧服從卻常忽略分辨對錯是非。',
    prompt: '幫二王子【可忠】建檔！哪一張卡準確配對出他的「長處」與「盲點」？',
    options: [
      {
        id: 'kz-ok',
        strengthText: '忠心不二',
        blindspotText: '不分善惡',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kz-w1',
        strengthText: '力氣大',
        blindspotText: '心眼小',
        isCorrect: false,
        wrongHint: '力氣大卻心眼小的是大王子可強喔！看看二王子名字裡的「忠」字提示！',
      },
      {
        id: 'kz-w2',
        strengthText: '博學多識',
        blindspotText: '愛挑哥哥毛病',
        isCorrect: false,
        wrongHint: '那是四王子可智的特質喔！二王子可忠雖然很忠誠，卻少了分辨是非好壞的判斷！',
      },
    ],
    explanation: '二王子可忠「忠心不二」卻「不分善惡」，提醒我們忠誠之餘也要明辨是非！',
  },
  {
    id: 'l09-s4-pr-keren',
    princeId: 'keren',
    clueQuote: '課文線索：名字裡有個「仁」字，個性仁慈溫和、不忍傷害別人，但辦事總是慢吞吞提不起勁。',
    prompt: '幫三王子【可仁】建檔！哪一張特質卡同時寫對了他的「長處」與「盲點」？',
    options: [
      {
        id: 'kr-ok',
        strengthText: '心地良善',
        blindspotText: '做事懶散',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kr-w1',
        strengthText: '忠心不二',
        blindspotText: '不分善惡',
        isCorrect: false,
        wrongHint: '忠心不二卻不分善惡的是二王子可忠喔！三王子名字裡的「仁」代表什麼美德呢？',
      },
      {
        id: 'kr-w2',
        strengthText: '力氣大',
        blindspotText: '心眼小',
        isCorrect: false,
        wrongHint: '力氣大卻心眼小的是大王子可強喔！再想想名字有「仁」字的三王子哪裡棒、哪裡要加油！',
      },
    ],
    explanation: '三王子可仁「心地良善」但「做事懶散」，仁慈若能加上積極行動就更棒了！',
  },
  {
    id: 'l09-s4-pr-kezhi',
    princeId: 'kezhi',
    clueQuote: '課文線索：名字裡有個「智」字，腦袋聰明讀過許多書，卻總忍不住當面數落三位哥哥的缺點。',
    prompt: '幫四王子【可智】建檔！哪一張特質卡同時符合他的「長處」與「盲點」？',
    options: [
      {
        id: 'kzh-ok',
        strengthText: '博學多識',
        blindspotText: '愛挑哥哥毛病',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kzh-w1',
        strengthText: '心地良善',
        blindspotText: '做事懶散',
        isCorrect: false,
        wrongHint: '心地良善卻懶散的是三王子可仁喔！看看四王子名字裡的「智」字代表什麼優勢！',
      },
      {
        id: 'kzh-w2',
        strengthText: '忠心不二',
        blindspotText: '不分善惡',
        isCorrect: false,
        wrongHint: '那是二王子可忠的檔案喔！四王子可智聰明有學問，但常常對哥哥們太愛挑剔！',
      },
    ],
    explanation: '四王子可智「博學多識」卻「愛挑哥哥毛病」，若把智慧用來協助兄弟就能發揮大作用！',
  },
  {
    id: 'l09-s4-pr-keqiang-2',
    princeId: 'keqiang',
    clueQuote: '課文線索：門外爭論時搶先強調自己「力氣最大」，卻見不得弟弟們出風頭，胸襟不夠寬廣。',
    prompt: '透過門外爭執表現幫大王子【可強】核對檔案！哪張卡同時對應他的優點與盲點？',
    options: [
      {
        id: 'kq2-ok',
        strengthText: '力氣大',
        blindspotText: '心眼小',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kq2-w1',
        strengthText: '忠心不二',
        blindspotText: '不分善惡',
        isCorrect: false,
        wrongHint: '忠心不二卻不分善惡是二王子可忠喔！想想搶著比誰力氣大的大哥是哪組特質！',
      },
      {
        id: 'kq2-w2',
        strengthText: '博學多識',
        blindspotText: '愛挑哥哥毛病',
        isCorrect: false,
        wrongHint: '那是排行第四的可智喔！大王子靠的是過人力氣，盲點則是容不下別人！',
      },
    ],
    explanation: '無論是折一枝箭還是門外爭王位，都能看出大王子可強「力氣大、心眼小」的特質！',
  },
  {
    id: 'l09-s4-pr-kezhong-2',
    princeId: 'kezhong',
    clueQuote: '課文線索：最引以為傲的是「凡是父王的命令全都照辦」，但沒思考對錯好壞就盲目執行。',
    prompt: '根據這段說話風格幫二王子【可忠】建檔！哪張卡寫對他的「長處」與「盲點」？',
    options: [
      {
        id: 'kz2-ok',
        strengthText: '忠心不二',
        blindspotText: '不分善惡',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kz2-w1',
        strengthText: '心地良善',
        blindspotText: '做事懶散',
        isCorrect: false,
        wrongHint: '心地良善卻懶散的是三王子可仁喔！可忠強調的是「什麼命令都照辦」的忠誠！',
      },
      {
        id: 'kz2-w2',
        strengthText: '力氣大',
        blindspotText: '心眼小',
        isCorrect: false,
        wrongHint: '力氣大卻心眼小是大王子可強喔！找找和「忠心」及「沒辨別對錯」對應的檔案！',
      },
    ],
    explanation: '凡事照辦展現了二王子可忠「忠心不二」的長處，但也暴露「不分善惡」的盲點！',
  },
  {
    id: 'l09-s4-pr-keren-2',
    princeId: 'keren',
    clueQuote: '課文線索：最關心百姓生活、心腸非常柔軟，卻總愛拖拖拉拉提不起勁辦事。',
    prompt: '從日常作風幫三王子【可仁】配對檔案！哪一張卡同時對準他的長處與盲點？',
    options: [
      {
        id: 'kr2-ok',
        strengthText: '心地良善',
        blindspotText: '做事懶散',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kr2-w1',
        strengthText: '博學多識',
        blindspotText: '愛挑哥哥毛病',
        isCorrect: false,
        wrongHint: '博學多識愛挑剔是四王子可智喔！三王子最突出的優點是體恤百姓的好心腸！',
      },
      {
        id: 'kr2-w2',
        strengthText: '忠心不二',
        blindspotText: '不分善惡',
        isCorrect: false,
        wrongHint: '忠心不二卻不分善惡是二王子可忠喔！三王子名字的「仁」代表善良，缺點則是拖拉！',
      },
    ],
    explanation: '三王子可仁擁有「心地良善」的好心腸，只要改掉「做事懶散」的習慣便能更出色！',
  },
  {
    id: 'l09-s4-pr-kezhi-2',
    princeId: 'kezhi',
    clueQuote: '課文線索：平時書卷不離手、腦袋動得最快，但每次開口總愛數落三位哥哥不夠聰明。',
    prompt: '從言行舉止幫四王子【可智】配對檔案！哪張卡準確寫出他的長處與盲點？',
    options: [
      {
        id: 'kzh2-ok',
        strengthText: '博學多識',
        blindspotText: '愛挑哥哥毛病',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kzh2-w1',
        strengthText: '力氣大',
        blindspotText: '心眼小',
        isCorrect: false,
        wrongHint: '力氣大卻心眼小是大王子可強喔！四王子可智擅長的是讀書動腦筋！',
      },
      {
        id: 'kzh2-w2',
        strengthText: '心地良善',
        blindspotText: '做事懶散',
        isCorrect: false,
        wrongHint: '心地良善卻做事懶散是三王子可仁喔！想想書卷不離手又愛數落哥哥的是哪張卡！',
      },
    ],
    explanation: '書卷不離手展現四王子可智「博學多識」，動輒數落哥哥則顯露「愛挑哥哥毛病」的盲點！',
  },
];

const L09_STAGE4_ACT_BANK: readonly Stage4ActTask[] = [
  {
    id: 'l09-s4-act-1',
    eventTitle: '國王盯著牆上弓箭想出妙計，悄悄請王后準備箭袋',
    eventDetail: '國王生重病擔心四個兒子像一盤散沙，看見牆上弓箭靈機一動，先讓王后做好準備。',
    expectedAct: 1,
    wrongHints: {
      1: '',
      2: '第二幕發生在「國王房間外」，四位王子正在門外爭吵喔！想計策準備箭袋是在哪一幕？',
      3: '第三幕已經開始讓王子們進房折箭了！國王想出點子、交代王后備箭是最先鋪陳的那一幕喔！',
    },
    explanation: '第一幕在國王房間內鋪陳病重憂慮並交代王后準備箭袋，為後續折箭埋下伏筆！',
  },
  {
    id: 'l09-s4-act-2',
    eventTitle: '四位王子在房門外爭奪王位吵成一團，王后出面宣旨晉見',
    eventDetail: '兄弟四人互揭短處、誰也不服誰，直到王后推開門才暫時安靜下來進房見父王。',
    expectedAct: 2,
    wrongHints: {
      1: '第一幕只有國王與王后在房間內商量，王子們還沒登場喔！門外大吵是在哪一幕？',
      2: '',
      3: '第三幕王子們已經走進房間開始折箭考驗了！在「房間外」爭吵衝突升高的是中段哪一幕？',
    },
    explanation: '第二幕把場景移到「國王房間外」，透過王子們爭吵讓「不團結」的衝突一眼可見！',
  },
  {
    id: 'l09-s4-act-3',
    eventTitle: '可強輕鬆折斷一枝箭，但四位王子輪流都折不斷十枝箭',
    eventDetail: '國王藉由「一枝箭易斷、十枝箭堅不可摧」的親身體驗，讓四兄弟豁然開朗決心團結。',
    expectedAct: 3,
    wrongHints: {
      1: '第一幕國王只是先想出點子請王后拿箭袋，還沒真正請王子動手折箭喔！',
      2: '第二幕四位王子還在房間外爭執不休呢！真正進房動手折箭解惑是最後哪一幕？',
      3: '',
    },
    explanation: '第三幕回到國王房間上演「折一枝箭 vs. 折十枝箭」高潮，圓滿化解兄弟心結！',
  },
  {
    id: 'l09-s4-act-1b',
    eventTitle: '病床前國王向王后傾訴煩惱：擔心國家交給不和的王子會四分五裂',
    eventDetail: '在召見王子之前，國王與王后在房裡談起四位王子的優缺點與未來隱憂。',
    expectedAct: 1,
    wrongHints: {
      1: '',
      2: '第二幕場景已經切換到房門外，主角是爭吵的四位王子喔！國王與王后單獨商量是在開場哪一幕？',
      3: '第三幕是王子們進房折箭悟理的高潮，鋪陳憂慮與談話是在最前面那一幕喔！',
    },
    explanation: '第一幕透過國王與王后在房間內的對話，清楚交代「病重＋擔心王子不和」的故事背景！',
  },
  {
    id: 'l09-s4-act-2b',
    eventTitle: '可智在走廊當面挑剔哥哥們只會比力氣，四兄弟各誇自己最適合繼位',
    eventDetail: '還沒踏進父王房間，四位王子就在門外各自吹噓長處、互相指責盲點。',
    expectedAct: 2,
    wrongHints: {
      1: '第一幕四位王子還沒出場呢！在房門外互相吹噓與挑毛病發生在哪一幕？',
      2: '',
      3: '第三幕王子們進房後專心接受父王的折箭考驗，在走廊門外吵架的是中段哪一幕？',
    },
    explanation: '第二幕就在「國王房間外」讓四位王子輪番登場爭執，一次呈現各自的長處與盲點！',
  },
  {
    id: 'l09-s4-act-3b',
    eventTitle: '四位王子緊握雙手異口同聲發誓，要像十枝箭一樣團結守護王國',
    eventDetail: '體會到單箭易折、十箭難斷之後，兄弟四人放下心結並向病床上的國王許下承諾。',
    expectedAct: 3,
    wrongHints: {
      1: '第一幕國王還在憂愁想辦法，兄弟們還沒進房和好喔！',
      2: '第二幕四位王子正在門外吵得不可開交呢！握手言和、圓滿解決衝突的是最後哪一幕？',
      3: '',
    },
    explanation: '第三幕不只演出折箭高潮，也以四兄弟團結立誓替整齣劇本畫下溫暖句點！',
  },
];

const L09_STAGE4_PURPOSE_BANK: readonly Stage4PurposeTask[] = [
  {
    id: 'l09-s4-purp-act2',
    questionBadge: '三幕劇本結構推理',
    prompt: '作者為什麼要特別安排「第二幕：四位王子在門外爭吵」，而不是第一幕結束就直接跳到第三幕折箭？',
    options: [
      {
        id: 'p-show-conflict',
        label: '讓觀眾親眼看見四位王子的長處與盲點，以及他們互不相讓的衝突，後面折箭解惑才更有說服力',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'p-pad-length',
        label: '只是為了湊滿三幕的頁數，就算把第二幕整段刪掉對故事也完全沒影響',
        isCorrect: false,
        wrongHint: '如果刪掉第二幕，觀眾就看不到兄弟為什麼像「一盤散沙」，第三幕的轉變就沒那麼感人囉！',
      },
      {
        id: 'p-pick-winner',
        label: '要讓觀眾投票選出吵架聲音最大聲的王子直接當國王',
        isCorrect: false,
        wrongHint: '這齣劇本想教大家的不是比誰吵架大聲，而是讓觀眾先看見「不團結的問題」喔！',
      },
    ],
    explanation: '第二幕透過生動爭吵展現人物性格與衝突，讓第三幕「折箭化干戈」的轉折更有感染力！',
  },
  {
    id: 'l09-s4-purp-compare',
    questionBadge: '折箭示範對比推理',
    prompt: '國王為什麼要先讓可強折「一枝箭」，再讓大家輪流折「十枝箭」，而不直接一開始就拿十枝箭？',
    options: [
      {
        id: 'p-contrast',
        label: '用「一枝輕鬆斷」對比「十枝折不斷」，讓王子們從強烈反差裡親身悟出團結的威力',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'p-save-arrows',
        label: '因為箭袋太重王后一次拿不動，只好先拿一枝試試看重量',
        isCorrect: false,
        wrongHint: '王后一開始就把整袋箭準備好了喔！想想「先易後難」的強烈對比有什麼教育效果！',
      },
      {
        id: 'p-test-strength',
        label: '國王想趁機測驗哪一位王子手臂肌肉最發達，頒發舉重獎牌',
        isCorrect: false,
        wrongHint: '國王並不是在辦力氣比賽喔！連力氣最大的可強都折不斷十枝箭，正是為了呈現哪種反差？',
      },
    ],
    explanation: '先輕易折斷一枝箭、再合力也折不斷十枝箭，鮮明對比讓道理不用說教就深深印在心裡！',
  },
  {
    id: 'l09-s4-purp-experience',
    questionBadge: '教育智慧深度推理',
    prompt: '國王為什麼不直接訓斥四位王子「以後不准吵架、一定要團結」，而要設計「親手折箭」的活動？',
    options: [
      {
        id: 'p-hands-on',
        label: '光用嘴巴說教容易左耳進右耳出，讓王子們親手體驗失敗再自己想通，印象會更深刻且心服口服',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'p-no-voice',
        label: '因為國王生病後完全不能開口說話，只好改用比手畫腳請大家折箭',
        isCorrect: false,
        wrongHint: '第一幕和第三幕國王都有清楚開口對話喔！想想「親自體驗」比「直接說教」好在哪裡！',
      },
      {
        id: 'p-old-arrows',
        label: '因為牆上那袋箭放太久生鏽了，想找四個兒子免費幫忙把舊箭折壞丟掉',
        isCorrect: false,
        wrongHint: '國王是為了教育王子如何守護國家才拿弓箭來當比喻，不是為了清理舊箭喔！',
      },
    ],
    explanation: '親身動手試折再自己領悟，遠比長篇大論的訓話更能讓四位王子心服口服！',
  },
  {
    id: 'l09-s4-purp-naming',
    questionBadge: '角色命名巧思推理',
    prompt: '劇本刻意把四位王子取名為「可強、可忠、可仁、可智」，作者這樣設計名字有什麼巧妙用意？',
    options: [
      {
        id: 'p-name-clue',
        label: '把每人最鮮明的長處藏進名字裡，讓觀眾一眼就記住角色個性，也突顯四人缺一不可、各有所長',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'p-random-name',
        label: '只是隨便從字典翻出四個筆畫一樣的字，跟王子的性格完全沒有任何關聯',
        isCorrect: false,
        wrongHint: '仔細看「強、忠、仁、智」四個字，正好分別對應力氣大、忠心、善良與聰明喔！',
      },
      {
        id: 'p-secret-code',
        label: '是為了幫王宮藏寶圖藏密碼，跟劇本裡的團結主題毫無關係',
        isCorrect: false,
        wrongHint: '這四個名字可是直接幫觀眾認識角色特質、呼應「各有所長」主題的大功臣喔！',
      },
    ],
    explanation: '「強、忠、仁、智」把四人的優點直接寫進名字裡，既好記又點出四人合體才最完整！',
  },
];

export function generateL09Stage4Round(
  rng: MandarinL09RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): L09Stage4Round {
  return generateFreshProcedural<L09Stage4Round>({
    deckKey: 'mandarin-l09-s4-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    getSignature: (r) => r.signature,
    generator: () => {
      const [firstPrince] = drawFreshItems({
        deckKey: 'mandarin-l09-s4-prince-a',
        pool: L09_STAGE4_PRINCE_BANK,
        getId: (t) => t.id,
        count: 1,
        rng,
      });
      const secondPool = L09_STAGE4_PRINCE_BANK.filter((t) => t.princeId !== firstPrince.princeId);
      const [secondPrince] = drawFreshItems({
        deckKey: 'mandarin-l09-s4-prince-b',
        pool: secondPool,
        getId: (t) => t.id,
        count: 1,
        rng,
      });
      const princeTasks: readonly [Stage4PrinceTask, Stage4PrinceTask] = [
        {
          ...firstPrince,
          options: shuffleL09OptionsAntiOrigin(firstPrince.options, rng) as [
            Stage4PrinceOption,
            Stage4PrinceOption,
            Stage4PrinceOption,
          ],
        },
        {
          ...secondPrince,
          options: shuffleL09OptionsAntiOrigin(secondPrince.options, rng) as [
            Stage4PrinceOption,
            Stage4PrinceOption,
            Stage4PrinceOption,
          ],
        },
      ];
      const [actTask] = drawFreshItems({
        deckKey: 'mandarin-l09-s4-act',
        pool: L09_STAGE4_ACT_BANK,
        getId: (a) => a.id,
        count: 1,
        rng,
      });
      const [rawPurpose] = drawFreshItems({
        deckKey: 'mandarin-l09-s4-purpose',
        pool: L09_STAGE4_PURPOSE_BANK,
        getId: (p) => p.id,
        count: 1,
        rng,
      });
      const purposeTask: Stage4PurposeTask = {
        ...rawPurpose,
        options: shuffleL09OptionsAntiOrigin(rawPurpose.options, rng) as [
          Stage4PurposeOption,
          Stage4PurposeOption,
          Stage4PurposeOption,
        ],
      };

      return {
        signature: `${princeTasks[0].id}|${princeTasks[1].id}|${actTask.id}|${purposeTask.id}`,
        princeTasks,
        actTask,
        purposeTask,
      };
    },
  })[0];
}

export function evaluateL09Stage4Prince(
  task: Stage4PrinceTask,
  selectedOptionId: string | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_option' | 'solved'; feedback: string } {
  if (!selectedOptionId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先點選一張符合這位王子「長處＋盲點」的檔案卡，再按「歸檔驗證」喔！',
    };
  }
  const chosen = task.options.find((o) => o.id === selectedOptionId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請從 3 張檔案卡中點選 1 張再送出喔！',
    };
  }
  if (chosen.isCorrect) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `人物檔案建檔成功！${task.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

export function evaluateL09Stage4Act(
  task: Stage4ActTask,
  selectedAct: ActNumber | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_act' | 'solved'; feedback: string } {
  if (!selectedAct) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先點選「第一幕」、「第二幕」或「第三幕」，再按「送出分幕判斷」喔！',
    };
  }
  if (selectedAct === task.expectedAct) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `三幕結構完全掌握！${task.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_act',
    feedback: task.wrongHints[selectedAct],
  };
}

export function evaluateL09Stage4Purpose(
  task: Stage4PurposeTask,
  selectedOptionId: string | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_option' | 'solved'; feedback: string } {
  if (!selectedOptionId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先點選 1 個最合理的劇本寫作安排用意，再送出喔！',
    };
  }
  const chosen = task.options.find((o) => o.id === selectedOptionId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請從 3 張推論卡中點選 1 張再送出喔！',
    };
  }
  if (chosen.isCorrect) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `劇本深層閱讀過關！${task.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

/* ============================================================================
 * 第 5 關｜王宮議事廳邏輯挑戰室（動態 5 選 3：因果骨牌 ↔ 矛盾法庭 ＋ 抓錯／排除 ＋ 各有所長思辨）
 * ========================================================================== */

export interface L09MythReason {
  readonly id: string;
  readonly text: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface L09MythTask {
  readonly id: string;
  readonly title: string;
  readonly reporterClaim: string;
  readonly expectedVerdict: 'correct' | 'wrong';
  readonly reasons: readonly [L09MythReason, L09MythReason, L09MythReason];
  readonly explanation: string;
}

export interface L09DeductionCard {
  readonly id: string;
  readonly name: string;
  readonly roleTag: string;
  readonly clueA: string;
  readonly clueB: string;
}

export interface L09DeductionTask {
  readonly id: string;
  readonly title: string;
  readonly story: string;
  readonly clues: readonly string[];
  readonly cards: readonly [L09DeductionCard, L09DeductionCard, L09DeductionCard, L09DeductionCard];
  readonly correctCardId: string;
  readonly explanation: string;
}

export interface L09TeamworkOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface L09TeamworkTask {
  readonly id: string;
  readonly title: string;
  readonly quoteBanner: string;
  readonly scenario: string;
  readonly options: readonly [L09TeamworkOption, L09TeamworkOption, L09TeamworkOption];
  readonly explanation: string;
}

export type L09Stage5ClassicTask =
  | { readonly kind: 'myth'; readonly task: L09MythTask }
  | { readonly kind: 'deduction'; readonly task: L09DeductionTask };

export interface MandarinL09Stage5DynamicRound {
  readonly signature: string;
  readonly newKind: CausalThinkingGameKind;
  readonly classicSlot: ClassicLogicSlot;
  readonly newTask: CausalDominoQuestion | ContradictionCourtQuestion;
  readonly classicTask: L09Stage5ClassicTask;
  readonly teamworkTask: L09TeamworkTask;
}

export function buildMandarinL09CausalDomino(
  rng: MandarinL09RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): CausalDominoQuestion {
  const templates = [
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l09-cd-arrows',
        signature: 'md-l09-cd-arrows',
        templateId: 'md-l09-cd-arrows',
        chainBadge: '故事因果骨牌',
        chainTitle: '國王如何用一袋弓箭化解四位王子的心結？',
        orderedSteps: [
          {
            id: 'ar-1',
            tag: '故事發展',
            text: '國王生重病擔憂四位王子如一盤散沙，請王后暗中準備箭袋',
          },
          {
            id: 'ar-2',
            tag: '故事發展',
            text: '四位王子在房門外爭奪王位吵鬧不休，直到王后宣旨才進房',
          },
          {
            id: 'ar-3',
            tag: '故事發展',
            text: '國王先讓可強輕鬆折斷一枝箭，再讓兄弟輪流折十枝箭卻折不斷',
          },
          {
            id: 'ar-4',
            tag: '故事發展',
            text: '四位王子親身領悟團結如十枝箭般堅不可摧，決心合力守護國家',
          },
        ],
        slotHints: [
          '第 1 步是整齣劇本的起因：第一幕國王生病擔心什麼，又請王后準備了什麼？',
          '第 2 步是第二幕衝突升高：進房間之前，四位王子在房門外發生了什麼事？',
          '第 3 步是第三幕關鍵轉折：國王用哪個「一枝 vs. 十枝」的考驗點醒大家？',
          '最後一步才是王子們悟出道理後，異口同聲做出的溫暖決定喔！',
        ],
        summaryText:
          '國王憂心備箭 ➔ 門外爭位衝突 ➔ 一枝易斷對比十枝難折 ➔ 領悟團結護國，因果脈絡環環相扣！',
        rng,
      }),
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l09-cd-drama',
        signature: 'md-l09-cd-drama',
        templateId: 'md-l09-cd-drama',
        chainBadge: '三幕劇本骨牌',
        chainTitle: '《王子折箭》三幕劇本如何一步步把道理演進人心？',
        orderedSteps: [
          {
            id: 'dr-1',
            tag: '劇本節奏',
            text: '第一幕透過國王與王后對話，交代兄弟不和的隱憂並埋下箭袋伏筆',
          },
          {
            id: 'dr-2',
            tag: '劇本節奏',
            text: '第二幕讓四位王子在門外各自表現優點與盲點，展現勾心鬥角的張力',
          },
          {
            id: 'dr-3',
            tag: '劇本節奏',
            text: '第三幕透過輪流折箭失敗的親身體驗，讓角色自己發現團結的重要',
          },
          {
            id: 'dr-4',
            tag: '劇本節奏',
            text: '四位王子握手言和並立誓各有所長、同心協力，讓全劇溫馨落幕',
          },
        ],
        slotHints: [
          '第 1 步是第一幕開場：先交代憂慮並埋下什麼關鍵道具伏筆？',
          '第 2 步是第二幕發展：透過哪一場門外衝突讓觀眾看見四兄弟的個性？',
          '第 3 步是第三幕高潮：怎麼讓王子們靠自己體會而非聽說教就懂道理？',
          '最後一步則是化解衝突後的溫馨收尾承諾喔！',
        ],
        summaryText: '第一幕埋伏筆 ➔ 第二幕演衝突 ➔ 第三幕親身折箭悟理 ➔ 同心協力圓滿落幕！',
        rng,
      }),
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l09-cd-rehearsal',
        signature: 'md-l09-cd-rehearsal',
        templateId: 'md-l09-cd-rehearsal',
        chainBadge: '劇本排練骨牌',
        chainTitle: '小演員拿到《王子折箭》劇本後，怎麼一步步把戲演活？',
        orderedSteps: [
          {
            id: 'rh-1',
            tag: '排練流程',
            text: '先看每幕開頭的地點與登場人物表，擺好病床與箭袋道具',
          },
          {
            id: 'rh-2',
            tag: '排練流程',
            text: '由旁白交代國王病重與王宮背景，帶領觀眾進入劇情',
          },
          {
            id: 'rh-3',
            tag: '排練流程',
            text: '演員照括號（）裡的表情與動作提示演出肢體戲，但不唸出括號字',
          },
          {
            id: 'rh-4',
            tag: '排練流程',
            text: '搭配角色個性唸出冒號後的台詞，讓四位王子形象躍然台上',
          },
        ],
        slotHints: [
          '第 1 步在開演之前要先把舞台、地點和登場人物都確認準備好喔！',
          '第 2 步開演時要先交代故事背景與前情提要，這是由誰負責的？',
          '第 3 步輪到角色登場演出動作神情時，要怎麼善用括號（）裡的文字？',
          '最後一步才是讓神情動作與角色台詞合而為一，把四位王子演活！',
        ],
        summaryText: '看幕次備道具 ➔ 旁白帶背景 ➔ 照括號演動作 ➔ 配台詞把角色演活！',
        rng,
      }),
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l09-cd-teamwork',
        signature: 'md-l09-cd-teamwork',
        templateId: 'md-l09-cd-teamwork',
        chainBadge: '合作轉折骨牌',
        chainTitle: '四位王子如何從「各吹各的調」轉變成「各有所長」的團隊？',
        orderedSteps: [
          {
            id: 'tm-1',
            tag: '團隊蛻變',
            text: '四兄弟原本只盯著彼此的盲點互挑毛病，像一盤散沙',
          },
          {
            id: 'tm-2',
            tag: '團隊蛻變',
            text: '進房後連力氣最大的可強也折不斷緊綁在一起的十枝箭',
          },
          {
            id: 'tm-3',
            tag: '團隊蛻變',
            text: '大家親眼看懂單打獨鬥容易折斷、緊密團結才堅不可摧',
          },
          {
            id: 'tm-4',
            tag: '團隊蛻變',
            text: '從此互相包容補位，把強、忠、仁、智四種長處合力守護國家',
          },
        ],
        slotHints: [
          '第 1 步先呈現轉變前的問題：四兄弟一開始為什麼像一盤散沙？',
          '第 2 步是扭轉觀念的震撼體驗：進房後發生了哪件出乎意料的事？',
          '第 3 步有了親身體驗，四兄弟才自己領悟了哪個道理？',
          '最後一步才是帶著領悟走向未來，把四種長處合在一起！',
        ],
        summaryText: '互挑盲點像散沙 ➔ 折不斷十枝箭 ➔ 親身悟出團結威力 ➔ 發揮四種長處合力護國！',
        rng,
      }),
  ];

  const entries = templates.map((build, idx) => ({ id: `l09-cd-${idx}`, build }));
  return generateFreshProcedural<CausalDominoQuestion>({
    deckKey: 'mandarin-l09-s5-cd-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 16,
    maxHistorySize: 6,
    getSignature: (q) => q.signature,
    generator: () => {
      const [picked] = drawFreshItems({
        deckKey: 'mandarin-l09-s5-cd-tpl',
        pool: entries,
        getId: (e) => e.id,
        count: 1,
        rng,
      });
      return picked.build();
    },
  })[0];
}

interface TenArrowsWorld {
  tenArrowsBroken: boolean;
  oneArrowBroken: boolean;
  queenBroughtQuiver: boolean;
}

interface OutsideHallWorld {
  brothersArguedOutside: boolean;
  kingWasIll: boolean;
  queenAnnouncedEntry: boolean;
}

export function buildMandarinL09ContradictionCourt(
  rng: MandarinL09RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): ContradictionCourtQuestion {
  const templates = [
    () => {
      const predicates = [
        { id: 'guard_log', satisfies: (w: TenArrowsWorld) => !w.tenArrowsBroken },
        { id: 'rumor_snap', satisfies: (w: TenArrowsWorld) => w.tenArrowsBroken },
        { id: 'keqiang_one', satisfies: (w: TenArrowsWorld) => w.oneArrowBroken },
        { id: 'queen_quiver', satisfies: (w: TenArrowsWorld) => w.queenBroughtQuiver },
      ];
      const allWorlds: TenArrowsWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ tenArrowsBroken: a, oneArrowBroken: b, queenBroughtQuiver: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['guard_log', 'rumor_snap'],
        { tenArrowsBroken: false, oneArrowBroken: true, queenBroughtQuiver: true },
        { tenArrowsBroken: true, oneArrowBroken: true, queenBroughtQuiver: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l09-cc-arrows',
        signature: 'md-l09-cc-arrows',
        templateId: 'md-l09-cc-arrows',
        caseBadge: '王宮矛盾法庭',
        caseTitle: '綁在一起的十枝箭到底有沒有被折斷？',
        rawClues: [
          {
            id: 'guard_log',
            speaker: '殿前侍衛紀錄',
            text: '四位王子輪流使盡全力挑戰綁在一起的十枝箭，結果沒有任何人能折斷它。',
            badgeText: '現場紀錄',
          },
          {
            id: 'rumor_snap',
            speaker: '城外來客見聞',
            text: '聽說大王子力氣超乎常人，輕輕鬆鬆一隻手就把那捆十枝箭全部折成兩半！',
            badgeText: '外殿紀錄',
          },
          {
            id: 'keqiang_one',
            speaker: '可強證詞',
            text: '父王一開始只給我一枝箭的時候，我喀擦一聲就輕鬆折斷了。',
            badgeText: '王子證詞',
          },
          {
            id: 'queen_quiver',
            speaker: '王后紀錄',
            text: '我照國王的吩咐，事先從牆上取下整袋羽箭準備在房間裡。',
            badgeText: '王后證詞',
          },
        ],
        conflictPair: ['guard_log', 'rumor_snap'],
        rawReasons: [
          {
            id: 'r-ok',
            text: '一張說四位王子輪流都折不斷那捆十枝箭，另一張卻說大王子單手輕鬆就把十枝箭全折成兩半，不可能同時為真！',
            isCorrect: true,
          },
          {
            id: 'r-w1',
            text: '因為可強連一枝箭也折不斷，所以可強的證詞一定是胡說八道。',
            isCorrect: false,
          },
          {
            id: 'r-w2',
            text: '因為王宮房間的牆上絕對不會掛著弓箭，所以王后不可能拿到箭袋。',
            isCorrect: false,
          },
        ],
        resolutionSummary: '大王子輕鬆折斷的只是「一枝箭」，綁在一起的「十枝箭」誰也折不斷，才點醒了團結力量大！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
    () => {
      const predicates = [
        { id: 'hall_guard', satisfies: (w: OutsideHallWorld) => w.brothersArguedOutside },
        { id: 'fake_report', satisfies: (w: OutsideHallWorld) => !w.brothersArguedOutside },
        { id: 'king_note', satisfies: (w: OutsideHallWorld) => w.kingWasIll },
        { id: 'queen_call', satisfies: (w: OutsideHallWorld) => w.queenAnnouncedEntry },
      ];
      const allWorlds: OutsideHallWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ brothersArguedOutside: a, kingWasIll: b, queenAnnouncedEntry: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['hall_guard', 'fake_report'],
        { brothersArguedOutside: true, kingWasIll: true, queenAnnouncedEntry: true },
        { brothersArguedOutside: false, kingWasIll: true, queenAnnouncedEntry: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l09-cc-brothers',
        signature: 'md-l09-cc-brothers',
        templateId: 'md-l09-cc-brothers',
        caseBadge: '王宮矛盾法庭',
        caseTitle: '四位王子在進房晉見國王前到底有沒有在門外爭吵？',
        rawClues: [
          {
            id: 'hall_guard',
            speaker: '門外侍衛目擊',
            text: '進房前，四位王子在國王房間外為了誰當國王吵得不可開交、互挑毛病。',
            badgeText: '目擊證詞',
          },
          {
            id: 'fake_report',
            speaker: '宮廷小報快訊',
            text: '四位王子在門外等候時安靜極了，從頭到尾謙讓有禮、連一句爭吵都沒有。',
            badgeText: '宮廷快報',
          },
          {
            id: 'king_note',
            speaker: '御醫診斷',
            text: '國王近期身染重病臥床休養，心裡最放不下的就是國家未來。',
            badgeText: '宮廷醫案',
          },
          {
            id: 'queen_call',
            speaker: '王后宣旨',
            text: '王后走出房門請四位王子安靜排隊入內，聆聽父王的重要交代。',
            badgeText: '王后紀錄',
          },
        ],
        conflictPair: ['hall_guard', 'fake_report'],
        rawReasons: [
          {
            id: 'r-ok',
            text: '一張說四位王子在門外為了王位吵得不可開交，另一張卻說他們安靜謙讓、連一句爭吵都沒有，兩張直接互相打架！',
            isCorrect: true,
          },
          {
            id: 'r-w1',
            text: '因為國王當時身體非常健康還去打獵，所以御醫的紀錄完全錯誤。',
            isCorrect: false,
          },
          {
            id: 'r-w2',
            text: '因為王后當天根本不在王宮裡，不可能出來請王子們進房間。',
            isCorrect: false,
          },
        ],
        resolutionSummary: '第二幕裡四位王子確實先在房門外爭論不休，直到第三幕親身經歷折箭才真正握手團結！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
    () => {
      interface BracketReadWorld {
        readBracketsAloud: boolean;
        narratorIntroduces: boolean;
        hasThreeActs: boolean;
      }
      const predicates = [
        { id: 'director_rule', satisfies: (w: BracketReadWorld) => !w.readBracketsAloud },
        { id: 'novice_note', satisfies: (w: BracketReadWorld) => w.readBracketsAloud },
        { id: 'narrator_job', satisfies: (w: BracketReadWorld) => w.narratorIntroduces },
        { id: 'act_count', satisfies: (w: BracketReadWorld) => w.hasThreeActs },
      ];
      const allWorlds: BracketReadWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ readBracketsAloud: a, narratorIntroduces: b, hasThreeActs: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['director_rule', 'novice_note'],
        { readBracketsAloud: false, narratorIntroduces: true, hasThreeActs: true },
        { readBracketsAloud: true, narratorIntroduces: true, hasThreeActs: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l09-cc-brackets',
        signature: 'md-l09-cc-brackets',
        templateId: 'md-l09-cc-brackets',
        caseBadge: '王宮矛盾法庭',
        caseTitle: '演劇本時括號（）裡的文字到底要不要唸出來？',
        rawClues: [
          {
            id: 'director_rule',
            speaker: '戲劇社導演',
            text: '上台演出《王子折箭》時，括號（）裡的表情與動作只要演出來，不可當台詞唸出口。',
            badgeText: '排練指南',
          },
          {
            id: 'novice_note',
            speaker: '排練筆記',
            text: '上台演出《王子折箭》時，所有演員都必須把括號（）裡每個字大聲唸給觀眾聽。',
            badgeText: '同學筆記',
          },
          {
            id: 'narrator_job',
            speaker: '旁白備忘',
            text: '旁白負責在幕次開始或轉場時，向觀眾交代國王生病與場景背景。',
            badgeText: '舞台分工',
          },
          {
            id: 'act_count',
            speaker: '節目單紀錄',
            text: '《王子折箭》全劇共分為三幕，場景依序在國王房間、房間外與國王房間。',
            badgeText: '節目單',
          },
        ],
        conflictPair: ['director_rule', 'novice_note'],
        rawReasons: [
          {
            id: 'r-ok',
            text: '一張指出括號裡的動作表情提示只能演出來不可唸出口，另一張卻說必須把括號裡每個字大聲唸給觀眾聽，兩者直接矛盾！',
            isCorrect: true,
          },
          {
            id: 'r-w1',
            text: '因為這齣劇本只有一幕沒有換場，所以節目單的紀錄不可能成立。',
            isCorrect: false,
          },
          {
            id: 'r-w2',
            text: '因為劇本裡不需要旁白交代背景，所以旁白備忘寫反了。',
            isCorrect: false,
          },
        ],
        resolutionSummary: '劇本括號（）裡的文字是給演員用肢體和表情「演出來」的提示，絕不是唸給觀眾聽的台詞！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
    () => {
      interface PrinceTraitWorld {
        kerenIsStrongest: boolean;
        kezhiIsLearned: boolean;
        kezhongIsLoyal: boolean;
      }
      const predicates = [
        { id: 'script_bio', satisfies: (w: PrinceTraitWorld) => !w.kerenIsStrongest },
        { id: 'guest_guess', satisfies: (w: PrinceTraitWorld) => w.kerenIsStrongest },
        { id: 'kezhi_bio', satisfies: (w: PrinceTraitWorld) => w.kezhiIsLearned },
        { id: 'kezhong_bio', satisfies: (w: PrinceTraitWorld) => w.kezhongIsLoyal },
      ];
      const allWorlds: PrinceTraitWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ kerenIsStrongest: a, kezhiIsLearned: b, kezhongIsLoyal: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['script_bio', 'guest_guess'],
        { kerenIsStrongest: false, kezhiIsLearned: true, kezhongIsLoyal: true },
        { kerenIsStrongest: true, kezhiIsLearned: true, kezhongIsLoyal: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l09-cc-traits',
        signature: 'md-l09-cc-traits',
        templateId: 'md-l09-cc-traits',
        caseBadge: '王宮矛盾法庭',
        caseTitle: '以力氣最大著稱的是大王子還是三王子？',
        rawClues: [
          {
            id: 'script_bio',
            speaker: '王室人物冊',
            text: '力氣最大的是大王子可強，三王子可仁的長處是心地良善而不是天生神力。',
            badgeText: '人物檔案',
          },
          {
            id: 'guest_guess',
            speaker: '宮外訪客筆記',
            text: '四位兄弟之中以三王子可仁力氣最大，天生神力無人能敵。',
            badgeText: '訪客紀錄',
          },
          {
            id: 'kezhi_bio',
            speaker: '藏書閣紀錄',
            text: '四王子可智博學多識，平時讀過許多治國典籍。',
            badgeText: '書閣資料',
          },
          {
            id: 'kezhong_bio',
            speaker: '侍衛長證詞',
            text: '二王子可忠對國王向來忠心不二，執行命令非常賣力。',
            badgeText: '侍衛紀錄',
          },
        ],
        conflictPair: ['script_bio', 'guest_guess'],
        rawReasons: [
          {
            id: 'r-ok',
            text: '一張指出三王子可仁的長處是心地良善而非力氣最大，另一張卻說三王子可仁是四兄弟裡力氣最大的人，兩張互相衝突！',
            isCorrect: true,
          },
          {
            id: 'r-w1',
            text: '因為四王子可智從來不讀書，所以藏書閣紀錄一定是偽造的。',
            isCorrect: false,
          },
          {
            id: 'r-w2',
            text: '因為二王子可忠一點也不忠心，所以侍衛長的證詞不可採信。',
            isCorrect: false,
          },
        ],
        resolutionSummary: '大王子可強「力氣大」、二王子可忠「忠心不二」、三王子可仁「心地良善」、四王子可智「博學多識」，各有所長！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
  ];

  const entries = templates.map((build, idx) => ({ id: `l09-cc-${idx}`, build }));
  return generateFreshProcedural<ContradictionCourtQuestion>({
    deckKey: 'mandarin-l09-s5-cc-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 16,
    maxHistorySize: 6,
    getSignature: (q) => q.signature,
    generator: () => {
      const [picked] = drawFreshItems({
        deckKey: 'mandarin-l09-s5-cc-tpl',
        pool: entries,
        getId: (e) => e.id,
        count: 1,
        rng,
      });
      return picked.build();
    },
  })[0];
}

const L09_STAGE5_MYTH_BANK: readonly L09MythTask[] = [
  {
    id: 'l09-s5-myth-script',
    title: '小劇場劇評抓錯偵探',
    reporterClaim:
      '糊塗小劇評寫道：「演《王子折箭》劇本時，括號（）裡的表情與動作提示非常重要，所以演員一定要對麥克風大聲把括號裡的字全部唸出來！」',
    expectedVerdict: 'wrong',
    reasons: [
      {
        id: 'ms-ok',
        text: '寫錯了！括號（）裡的文字是提醒演員用表情、動作和語氣「演出來」，絕不能當成台詞唸出來！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'ms-w1',
        text: '寫錯了！因為劇本裡完全不會出現任何括號提示，只要背台詞就好。',
        isCorrect: false,
        wrongHint: '劇本裡真的有很多括號提示喔！想想看演員應該「唸出來」還是「演出來」？',
      },
      {
        id: 'ms-w2',
        text: '寫對了！把括號逐字唸出來才能讓觀眾知道角色正在生氣或大笑。',
        isCorrect: false,
        wrongHint: '如果把「（得意地大笑）」唸出來就太奇怪啦！演戲應該怎麼呈現括號裡的內容？',
      },
    ],
    explanation: '劇本括號（）內的動作與神情提示是給演員表演參考的，要「演出來」而不是唸出口！',
  },
  {
    id: 'l09-s5-myth-onlyone',
    title: '王位思辨抓錯偵探',
    reporterClaim:
      '糊塗小劇評寫道：「國王折箭的目的是為了挑出一個十全十美的完美王子，把其他有缺點的王子全都趕出王宮！」',
    expectedVerdict: 'wrong',
    reasons: [
      {
        id: 'mo-ok',
        text: '寫錯了！國王知道沒有人十全十美，他用十枝箭教導四兄弟要互相包容缺點、發揮各有所長並團結護國！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'mo-w1',
        text: '寫錯了！因為四位王子其實全都沒有任何缺點，每個人都很完美。',
        isCorrect: false,
        wrongHint: '四位王子其實各自都有小盲點（心眼小、不分善惡、懶散、愛挑毛病）喔！國王真正希望他們怎麼做？',
      },
      {
        id: 'mo-w2',
        text: '寫對了！誰力氣最大折斷最多箭就可以獨自統治國家。',
        isCorrect: false,
        wrongHint: '連力氣最大的可強也折不斷十枝箭喔！再想想「十枝箭堅不可摧」想傳達的真正核心寓意！',
      },
    ],
    explanation: '沒有人是十全十美的，就像十枝箭合在一起才堅不可摧，兄弟各有所長、同心協力才最強大！',
  },
  {
    id: 'l09-s5-myth-tone',
    title: '語氣溫度計抓錯偵探',
    reporterClaim:
      '糊塗小劇評寫道：「國王生病嘆氣說國家交給不團結的王子『恐怕』會出事，這裡的『恐怕』跟『肯定』一樣，代表國王超開心又非常有把握！」',
    expectedVerdict: 'wrong',
    reasons: [
      {
        id: 'mt-ok',
        text: '寫錯了！「恐怕」表示帶著擔心與不安的推測，和把握度最高、語氣堅定的「肯定」完全不同！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'mt-w1',
        text: '寫錯了！因為「恐怕」是形容走路速度很快，跟語氣推測無關。',
        isCorrect: false,
        wrongHint: '「恐怕」確實是推測語氣詞喔！想想它在語氣溫度計裡表達的是「擔心」還是「十足把握」？',
      },
      {
        id: 'mt-w2',
        text: '寫對了！「恐怕、大概、應該、肯定」四個詞語氣強弱完全一模一樣。',
        isCorrect: false,
        wrongHint: '這四個詞從擔心推測到非常有把握是有明確溫差層次的喔！再想想「恐怕」真正的心情！',
      },
    ],
    explanation: '「恐怕」帶著擔憂不安的推測語氣，「肯定」則是把握度最高的堅定語氣，不能畫上等號喔！',
  },
  {
    id: 'l09-s5-myth-act2',
    title: '三幕結構抓錯偵探',
    reporterClaim:
      '糊塗小劇評寫道：「《王子折箭》第二幕裡，四位王子在國王房間外早就彼此謙讓、相親相愛，一點也沒有爭吵！」',
    expectedVerdict: 'wrong',
    reasons: [
      {
        id: 'ma-ok',
        text: '寫錯了！第二幕正是四位王子在房門外為王位互不相讓、互挑毛病的衝突高潮，到第三幕折箭後才握手言和！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'ma-w1',
        text: '寫錯了！因為整齣《王子折箭》根本沒有第二幕，演完第一幕就直接結束了。',
        isCorrect: false,
        wrongHint: '這齣劇本確實有完整三幕喔！想想第二幕在「國王房間外」發生了什麼戲劇衝突！',
      },
      {
        id: 'ma-w2',
        text: '寫對了！四位王子從故事第一秒到最後一秒感情都好得不分彼此。',
        isCorrect: false,
        wrongHint: '如果一開始就感情很好，國王就不需要生病還費心想出「折箭」妙計啦！再想想第二幕劇情！',
      },
    ],
    explanation: '第二幕刻意安排四兄弟在門外爭吵凸顯矛盾，才能襯托第三幕折箭後同心協力的感人轉變！',
  },
];

const L09_STAGE5_DEDUCTION_BANK: readonly L09DeductionTask[] = [
  {
    id: 'l09-s5-ded-kezhi',
    title: '王宮王子特質線索推理',
    story: '對照 3 條王宮觀察線索，先用「標記排除」灰化不符合的王子，再點「選為真身」鎖定人物！',
    clues: [
      '線索 1：這位王子並不是靠力氣大聞名的老大',
      '線索 2：他讀過非常多書，總愛提醒大家治國需要頭腦與策略',
      '線索 3：他的盲點是容易挑剔三位哥哥的毛病',
    ],
    cards: [
      {
        id: 'kezhi',
        name: '四王子可智',
        roleTag: '博學策略家',
        clueA: '博學多識、反應機靈',
        clueB: '盲點是愛挑哥哥們的毛病',
      },
      {
        id: 'keqiang',
        name: '大王子可強',
        roleTag: '天生神力',
        clueA: '力氣最大、輕鬆折斷一枝箭',
        clueB: '盲點是心眼小、容不下別人',
      },
      {
        id: 'kezhong',
        name: '二王子可忠',
        roleTag: '忠誠護衛',
        clueA: '對長輩忠心不二、服從命令',
        clueB: '盲點是有時不分善惡是非',
      },
      {
        id: 'keren',
        name: '三王子可仁',
        roleTag: '仁慈暖男',
        clueA: '心地良善、體恤百姓',
        clueB: '盲點是做事比較懶散',
      },
    ],
    correctCardId: 'kezhi',
    explanation: '不是老大、博學多識卻愛挑哥哥毛病的，正是四王子「可智」！',
  },
  {
    id: 'l09-s5-ded-keren',
    title: '王宮人物排除偵探',
    story: '國王正在整理四位王子的成長紀錄，請依 3 條線索排除不符的人選，鎖定這位王子！',
    clues: [
      '線索 1：他最讓人稱讚的美德是待人溫和、心地良善',
      '線索 2：他的盲點不是「不分善惡」，也不是「心眼小」',
      '線索 3：哥哥們常嫌他做事動作太慢、太懶散',
    ],
    cards: [
      {
        id: 'keren',
        name: '三王子可仁',
        roleTag: '心地良善',
        clueA: '仁慈溫和、關懷他人',
        clueB: '需要改進做事懶散的習慣',
      },
      {
        id: 'keqiang',
        name: '大王子可強',
        roleTag: '力氣最大',
        clueA: '勇猛有力、一秒折斷單箭',
        clueB: '需要改進心眼小的盲點',
      },
      {
        id: 'kezhong',
        name: '二王子可忠',
        roleTag: '忠心不二',
        clueA: '忠誠可靠、全力執行命令',
        clueB: '需要改進不分善惡的盲點',
      },
      {
        id: 'kezhi',
        name: '四王子可智',
        roleTag: '博學多識',
        clueA: '飽讀詩書、點子很多',
        clueB: '需要改進愛挑毛病的習慣',
      },
    ],
    correctCardId: 'keren',
    explanation: '心地良善、卻被點出做事懶散的正是三王子「可仁」！',
  },
  {
    id: 'l09-s5-ded-kezhong',
    title: '王宮侍衛檔案推理',
    story: '對照 3 條性格線索，先「標記排除」不吻合的人物卡，再「選為真身」找出這位王子！',
    clues: [
      '線索 1：他對父王的命令向來忠心不二、全力執行',
      '線索 2：他不是博學愛挑剔的四弟，也不是做事懶散的三弟',
      '線索 3：他最需要改進的盲點是容易盲目服從、不分善惡',
    ],
    cards: [
      {
        id: 'kezhong',
        name: '二王子可忠',
        roleTag: '忠心不二',
        clueA: '忠誠服從、絕不背叛父王',
        clueB: '盲點是有時不分善惡是非',
      },
      {
        id: 'keqiang',
        name: '大王子可強',
        roleTag: '天生神力',
        clueA: '力氣大、率先折斷一枝箭',
        clueB: '盲點是心眼小、愛計較',
      },
      {
        id: 'keren',
        name: '三王子可仁',
        roleTag: '仁慈溫和',
        clueA: '心地良善、照顧弱小',
        clueB: '盲點是做事拖拉懶散',
      },
      {
        id: 'kezhi',
        name: '四王子可智',
        roleTag: '博學多識',
        clueA: '讀書最多、點子靈活',
        clueB: '盲點是愛挑三位哥哥毛病',
      },
    ],
    correctCardId: 'kezhong',
    explanation: '忠心不二、卻容易盲目服從而不分善惡的正是二王子「可忠」！',
  },
  {
    id: 'l09-s5-ded-keqiang',
    title: '折箭考驗現場人物推理',
    story: '根據第三幕折箭現場的 3 條觀察線索，排除不符合的王子，找出真正的主角！',
    clues: [
      '線索 1：他是四位兄弟之中排行最大、力氣最強的一位',
      '線索 2：他第一個拍胸脯輕鬆把「一枝箭」喀擦折斷',
      '線索 3：他在門外爭執時顯露出心眼小、容不下弟弟的盲點',
    ],
    cards: [
      {
        id: 'keqiang',
        name: '大王子可強',
        roleTag: '力氣最大',
        clueA: '天生神力、一秒折斷單箭',
        clueB: '盲點是心眼小、愛計較',
      },
      {
        id: 'kezhong',
        name: '二王子可忠',
        roleTag: '忠心不二',
        clueA: '凡事聽從父王指令',
        clueB: '盲點是不分善惡',
      },
      {
        id: 'keren',
        name: '三王子可仁',
        roleTag: '心地良善',
        clueA: '心腸柔軟、待人親切',
        clueB: '盲點是做事懶散',
      },
      {
        id: 'kezhi',
        name: '四王子可智',
        roleTag: '博學多識',
        clueA: '博學聰明、重視頭腦策略',
        clueB: '盲點是愛挑哥哥毛病',
      },
    ],
    correctCardId: 'keqiang',
    explanation: '排行最大、力氣最強、輕鬆折斷一枝箭卻心眼小的正是大王子「可強」！',
  },
];

const L09_STAGE5_TEAMWORK_BANK: readonly L09TeamworkTask[] = [
  {
    id: 'l09-s5-team-fair',
    title: '各有所長思辨・班級園遊會篇',
    quoteBanner: '「一枝箭易斷，十枝箭堅不可摧——團結合作、各有所長！」',
    scenario:
      '班上要準備校慶園遊會攤位：小晴畫畫最棒、阿豪算數找錢最快、小安很會熱情招呼客人，但三人一開始搶著當「總店長」吵起來。哪種做法最符合《王子折箭》的精神？',
    options: [
      {
        id: 'tw-ok',
        label: '一起討論分工：請小晴畫招牌海報、阿豪負責收銀找零、小安當接待員，三人輪流互補合作',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'tw-w1',
        label: '比誰力氣最大或聲音最響，贏的人獨自把畫海報、找錢和顧攤全部包辦，不讓另外兩人碰',
        isCorrect: false,
        wrongHint: '一個人硬撐就像單獨的一枝箭容易累垮喔！想想怎麼把三個同學的優點全部發揮出來！',
      },
      {
        id: 'tw-w2',
        label: '三個人互相嫌棄對方的缺點，最後各自擺小攤位比誰賣得多、看對方笑話',
        isCorrect: false,
        wrongHint: '互相嫌棄各自為政就變成「一盤散沙、勾心鬥角」囉！試著找到團結共贏的做法！',
      },
    ],
    explanation: '把畫畫、算數與招呼客人的長處串在一起分工合作，就是最棒的「各有所長、團結一心」！',
  },
  {
    id: 'l09-s5-team-science',
    title: '各有所長思辨・自然科展海報篇',
    quoteBanner: '「欣賞別人的長處、互相補位，團隊力量大十倍！」',
    scenario:
      '自然小組要合作完成科展海報，組員裡有人字跡工整、有人實驗觀察最細心、有人上台口條流利，但其中一位同學不小心寫錯標題被大家抱怨。這時候怎麼處理最好？',
    options: [
      {
        id: 'tw-ok',
        label: '先安慰同學一起想辦法用紙卡美化補救標題，再依每人的專長分工完成實驗圖表與上台發表',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'tw-w1',
        label: '整節課一直指責寫錯字的組員害大家丟臉，氣到把海報揉成一團拒絕參加科展',
        isCorrect: false,
        wrongHint: '一直挑毛病指責只會傷感情又解決不了問題喔！想想四位王子最後怎麼彼此包容合作！',
      },
      {
        id: 'tw-w2',
        label: '大家乾脆把工作全推給字最漂亮的同學一個人熬夜做完，其他人都在旁邊玩遊戲',
        isCorrect: false,
        wrongHint: '把工作全推給一個人做既不公平，也失去了團隊合作「各有所長」的意義喔！',
      },
    ],
    explanation: '遇見失誤時互相補位、欣賞每個組員的專長分工，就能像十枝箭一樣牢不可破！',
  },
  {
    id: 'l09-s5-team-relay',
    title: '各有所長思辨・運動會大隊接力篇',
    quoteBanner: '「沒有誰十全十美，同心協力就能創造奇蹟！」',
    scenario:
      '運動會大隊接力練習時，跑得最快的幾位同學嫌棄傳棒較慢的組員拖累成績，導致全班士氣低落。如果請你當小隊長，哪個做法最有「十枝箭團結」的智慧？',
    options: [
      {
        id: 'tw-ok',
        label: '鼓勵大家別互相責怪，由跑得快與傳棒穩的同學陪組員練習默契交棒，一起找出最適合的棒次安排',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'tw-w1',
        label: '在班上公開列出「最慢名單」，要跑得慢的同學乾脆坐旁邊看不要參與練習',
        isCorrect: false,
        wrongHint: '排擠同學會讓全班變成一盤散沙！真正的隊長會幫助每個人找到位置並一起變強喔！',
      },
      {
        id: 'tw-w2',
        label: '告訴大家各跑各的就好，接力棒掉了就算了、反正不是自己掉的',
        isCorrect: false,
        wrongHint: '接力賽是全班共同完成的挑戰，如果各管各的就像單獨一枝箭一樣容易折斷喔！',
      },
    ],
    explanation: '彼此鼓勵、練習默契交棒並妥善安排棒次，全班才能像緊綁在一起的十枝箭一樣發揮最大力量！',
  },
  {
    id: 'l09-s5-team-drama',
    title: '各有所長思辨・班級話劇公演篇',
    quoteBanner: '「台前幕後缺一不可，團結合作讓整齣戲閃閃發亮！」',
    scenario:
      '班級要演出《王子折箭》話劇，大家全都搶著演戲份最多的國王和王子，沒人願意負責製作弓箭道具與操控燈光旁白。怎麼協調最恰當？',
    options: [
      {
        id: 'tw-ok',
        label: '肯定道具、旁白和燈光同樣是成功關鍵，依大家的手作、朗讀與表演專長公平分工並輪流彩排',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'tw-w1',
        label: '決定全部人都上台演國王，道具和旁白通通不要做，上台直接比誰大聲',
        isCorrect: false,
        wrongHint: '沒有旁白和弓箭道具，這齣戲就演不出完整劇情啦！想想怎麼讓每位組員發揮專長！',
      },
      {
        id: 'tw-w2',
        label: '嘲笑負責做道具和旁白的同學是「沒人要的小角色」，讓大家更不願分工',
        isCorrect: false,
        wrongHint: '每一個角色和幕後崗位都像十枝箭裡的其中一枝，缺一不可喔！',
      },
    ],
    explanation: '尊重並肯定台前與幕後每一種專長，像十枝箭般緊密合作，才能成就最棒的舞台演出！',
  },
  {
    id: 'l09-s5-team-cleanup',
    title: '各有所長思辨・教室大掃除篇',
    quoteBanner: '「分工合作效率高，眾志成城沒煩惱！」',
    scenario:
      '期末大掃除只剩二十分鐘，個子高的同學勾得到黑板上緣，細心的同學擅長分類回收物，力氣大的同學搬得動重桌椅，但大家站在原地互相推託。怎麼做最有效率？',
    options: [
      {
        id: 'tw-ok',
        label: '善用每人優勢立刻分工：高個子擦高處、力氣大搬桌椅、細心同學整理分類，掃完再互相支援',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'tw-w1',
        label: '各自把垃圾掃到鄰座同學的座位底下，假裝自己那塊地板最乾淨就好',
        isCorrect: false,
        wrongHint: '把垃圾掃到別人那裡只會越掃越亂，就像勾心鬥角一樣害全班無法準時完工喔！',
      },
      {
        id: 'tw-w2',
        label: '全部人同時擠在同一個講台旁發呆聊天，等到鐘響都沒動手',
        isCorrect: false,
        wrongHint: '不分工不合作就會變成一盤散沙喔！試著把大家的長處配對到最適合的工作上！',
      },
    ],
    explanation: '照著身高、力氣與細心程度靈活分工並彼此支援，正是「各有所長、同心協力」的最佳實踐！',
  },
  {
    id: 'l09-s5-team-choir',
    title: '各有所長思辨・校際合唱比賽篇',
    quoteBanner: '「傾聽彼此聲部、和諧配合，合聲才會最動聽！」',
    scenario:
      '合唱團練唱二部合聲時，高音部和低音部各自為了蓋過對方越唱越大聲，結果整首歌聽起來像在吵架。身為組員應該提出什麼建議？',
    options: [
      {
        id: 'tw-ok',
        label: '提醒大家合唱不是比誰大聲，兩聲部要互相傾聽音量與節拍，彼此襯托才能唱出動人和聲',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'tw-w1',
        label: '建議高音部乾脆把低音部趕下台，只留自己這一組單獨清唱就好',
        isCorrect: false,
        wrongHint: '只剩單一聲部就失去二部合唱豐富的層次感囉！想想怎麼讓不同特色彼此加分！',
      },
      {
        id: 'tw-w2',
        label: '叫自己這一組拿出更大力氣嘶吼，一定要把隔壁聲部完全壓過去',
        isCorrect: false,
        wrongHint: '互不相讓比大聲只會讓整首歌走音失控喔！想想《王子折箭》教我們的互補精神！',
      },
    ],
    explanation: '不同聲部彼此傾聽、相互襯托，就像四位王子互補長處一樣，合在一起最震撼動人！',
  },
];

export function generateMandarinL09Stage5Round(
  rng: MandarinL09RngFn = Math.random,
  options: CausalStage5PoolOptions = {}
): MandarinL09Stage5DynamicRound {
  const { newKind, classicSlot } = pickNextCausalPoolKinds(rng, options);

  const newTask =
    newKind === 'causal_domino'
      ? buildMandarinL09CausalDomino(rng, options.prevSignatures)
      : buildMandarinL09ContradictionCourt(rng, options.prevSignatures);

  const classicTask: L09Stage5ClassicTask =
    classicSlot === 'detective'
      ? (() => {
          const [picked] = drawFreshItems({
            deckKey: 'mandarin-l09-s5-myth',
            pool: L09_STAGE5_MYTH_BANK,
            getId: (m) => m.id,
            count: 1,
            rng,
          });
          return {
            kind: 'myth',
            task: {
              ...picked,
              reasons: shuffleL09OptionsAntiOrigin(picked.reasons, rng) as [
                L09MythReason,
                L09MythReason,
                L09MythReason,
              ],
            },
          };
        })()
      : (() => {
          const [picked] = drawFreshItems({
            deckKey: 'mandarin-l09-s5-deduction',
            pool: L09_STAGE5_DEDUCTION_BANK,
            getId: (d) => d.id,
            count: 1,
            rng,
          });
          return {
            kind: 'deduction',
            task: {
              ...picked,
              cards: shuffleL09OptionsAntiOrigin(picked.cards, rng) as [
                L09DeductionCard,
                L09DeductionCard,
                L09DeductionCard,
                L09DeductionCard,
              ],
            },
          };
        })();

  const [pickedTeamwork] = drawFreshItems({
    deckKey: 'mandarin-l09-s5-teamwork',
    pool: L09_STAGE5_TEAMWORK_BANK,
    getId: (t) => t.id,
    count: 1,
    rng,
  });
  const teamworkTask: L09TeamworkTask = {
    ...pickedTeamwork,
    options: shuffleL09OptionsAntiOrigin(pickedTeamwork.options, rng) as [
      L09TeamworkOption,
      L09TeamworkOption,
      L09TeamworkOption,
    ],
  };

  return {
    signature: `${newTask.signature}|${classicTask.task.id}|${teamworkTask.id}`,
    newKind,
    classicSlot,
    newTask,
    classicTask,
    teamworkTask,
  };
}

export function evaluateL09Stage5Myth(
  task: L09MythTask,
  verdict: 'correct' | 'wrong' | null,
  reasonId: string | null
): { passed: boolean; reasonKey: 'incomplete' | 'wrong_verdict' | 'wrong_reason' | 'solved'; feedback: string } {
  if (!verdict || !reasonId) {
    return {
      passed: false,
      reasonKey: 'incomplete',
      feedback: '請先判斷小劇評的說法「寫對了／寫錯了」，再點選 1 個理由送出喔！',
    };
  }
  if (verdict !== task.expectedVerdict) {
    return {
      passed: false,
      reasonKey: 'wrong_verdict',
      feedback: '再仔細讀一次小劇評的話！對照《王子折箭》劇本與課文，這句說法其實有破綻喔！',
    };
  }
  const chosen = task.reasons.find((r) => r.id === reasonId);
  if (!chosen || !chosen.isCorrect) {
    return {
      passed: false,
      reasonKey: 'wrong_reason',
      feedback:
        chosen?.wrongHint ||
        '你抓出劇評寫錯囉！再比對 3 個理由，選出真正符合劇本精神的那一句！',
    };
  }
  return {
    passed: true,
    reasonKey: 'solved',
    feedback: `劇評抓錯偵探大成功！${task.explanation}`,
  };
}

export function evaluateL09Stage5Deduction(
  task: L09DeductionTask,
  selectedCardId: string | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_card' | 'solved'; feedback: string } {
  if (!selectedCardId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先對照 3 條王宮線索（可用「標記排除」灰化不合人物），再點「選為真身」送出喔！',
    };
  }
  if (selectedCardId === task.correctCardId) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `人物線索推理滿分！${task.explanation}`,
    };
  }
  const picked = task.cards.find((c) => c.id === selectedCardId);
  return {
    passed: false,
    reasonKey: 'wrong_card',
    feedback: `「${picked?.name ?? '這位王子'}」沒有同時吻合上面 3 條線索喔！試著先把它「標記排除」，再檢查看看其他王子！`,
  };
}

export function evaluateL09Stage5Teamwork(
  task: L09TeamworkTask,
  selectedOptionId: string | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_option' | 'solved'; feedback: string } {
  if (!selectedOptionId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先讀完校園情境，點選最符合「各有所長、團結一心」的做法再送出喔！',
    };
  }
  const chosen = task.options.find((o) => o.id === selectedOptionId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請從下面 3 個做法裡點選 1 個再送出喔！',
    };
  }
  if (chosen.isCorrect) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `團結思辨滿分！${task.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}
