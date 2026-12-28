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
import type { Mandarin4bL05MisconceptionTag } from './data/misconceptions';

export type Mandarin4bL05RngFn = () => number;

export interface Mandarin4bL05DeckOptions {
  storage?: DeckStorageAdapter;
}

export interface Mandarin4bL05EvalResult {
  passed: boolean;
  feedback: string;
}

/**
 * 防原序洗牌：確保長度 >= 2 的陣列洗牌後不等於原序，避免固定首項洩答
 */
export function shuffleWithoutOriginalOrder<T>(
  items: readonly T[],
  rng: Mandarin4bL05RngFn = Math.random,
  getKey?: (item: T) => string
): T[] {
  const arr = [...items];
  if (arr.length <= 1) return arr;
  const keyFn = getKey ?? ((x: T) => String(x));
  const origKeys = items.map(keyFn);

  for (let attempt = 0; attempt < 24; attempt += 1) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const r = Math.min(0.999999, Math.max(0, rng()));
      const j = Math.floor(r * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    if (copy.some((item, idx) => keyFn(item) !== origKeys[idx])) {
      return copy;
    }
  }
  return [...items.slice(1), items[0]];
}

/* ============================================================================
 * 第 1 關｜形近字＆多音字世界站（14 題靜態題庫：部件 4 ＋ 多音字 4 ＋ 形近字 6，每輪抽 4 題）
 * ========================================================================== */

export type L05Stage1Category = 'component_radical' | 'polyphone' | 'similar_char';

export interface L05Stage1Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L05Stage1Task {
  id: string;
  category: L05Stage1Category;
  categoryBadge: string;
  pairChip: string;
  prompt: string;
  sentenceBefore: string;
  blankLabel: string;
  sentenceAfter: string;
  options: L05Stage1Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL05MisconceptionTag;
}

const STAGE1_COMPONENT_POOL: readonly L05Stage1Task[] = [
  {
    id: 'l05-s1-comp-li',
    category: 'component_radical',
    categoryBadge: '部件表意偵探',
    pairChip: '鯉（魚部）vs. 理（玉部）vs. 裡（衣部）',
    prompt: '讀一讀句子，從部首線索選出最適合填入空格的國字！',
    sentenceBefore: '藍天白雲下，一條條彩色的',
    blankLabel: '？',
    sentenceAfter: '魚旗隨著微風輕輕擺動，為孩子送上滿滿祝福。',
    options: [
      {
        id: 'opt-li-fish',
        label: '鯉',
        subLabel: '魚部・一種淡水魚類',
        wrongHint: '',
      },
      {
        id: 'opt-li-jade',
        label: '理',
        subLabel: '玉部・整理、道理',
        wrongHint: '這個字是玉部，常組成「道理、整理」；想想看空格裡是指哪一種水裡的魚喔！',
      },
      {
        id: 'opt-li-inside',
        label: '裡',
        subLabel: '衣部・內部、裡面',
        wrongHint: '這個字表示「裡面、內部」，和動物魚類無關喔！找找看有魚部的那張卡片！',
      },
    ],
    correctOptionId: 'opt-li-fish',
    explanation: '「鯉」是魚部，指鯉魚；日本五月五日掛上「鯉魚旗」，象徵期許孩子勇敢成長！',
    misconceptionTag: 'l05_s1_component_radical',
  },
  {
    id: 'l05-s1-comp-wa',
    category: 'component_radical',
    categoryBadge: '部件表意偵探',
    pairChip: '娃（女部）vs. 蛙（虫部）vs. 窪（穴部）',
    prompt: '觀察部首與句意，選出最適合填入空格的國字！',
    sentenceBefore: '三月三日女兒節時，家裡會小心擺放身穿華麗傳統服飾的雛人形',
    blankLabel: '？',
    sentenceAfter: '娃。',
    options: [
      {
        id: 'opt-wa-doll',
        label: '娃',
        subLabel: '女部・玩偶、孩童',
        wrongHint: '',
      },
      {
        id: 'opt-wa-frog',
        label: '蛙',
        subLabel: '虫部・青蛙、兩棲動物',
        wrongHint: '虫部多半和昆蟲或小動物有關，像「青蛙」；這裡說的是身穿傳統服飾的玩偶喔！',
      },
      {
        id: 'opt-wa-hollow',
        label: '窪',
        subLabel: '穴部・低陷積水的地方',
        wrongHint: '穴部與洞穴、低窪地形有關，不符合節慶擺設的精緻玩偶喔！再看部首線索！',
      },
    ],
    correctOptionId: 'opt-wa-doll',
    explanation: '「娃」是女部，組成「娃娃」指精緻可愛的玩偶或小女孩，女兒節擺放娃娃象徵平安祝福！',
    misconceptionTag: 'l05_s1_component_radical',
  },
  {
    id: 'l05-s1-comp-pan',
    category: 'component_radical',
    categoryBadge: '部件表意偵探',
    pairChip: '盼（目部）vs. 扮（手部）vs. 份（人部）',
    prompt: '觀察部首代表的意思，挑出最符合語境的國字！',
    sentenceBefore: '四月四日快到了，班上同學個個滿心',
    blankLabel: '？',
    sentenceAfter: '望著校園童玩園遊會到來。',
    options: [
      {
        id: 'opt-pan-hope',
        label: '盼',
        subLabel: '目部・殷切期待、遠望',
        wrongHint: '',
      },
      {
        id: 'opt-ban-dress',
        label: '扮',
        subLabel: '手部・裝扮、扮演',
        wrongHint: '手部的字常與動作裝扮有關（如打扮、扮演）；空格後面是「望」，想想用什麼器官遠望期待喔！',
      },
      {
        id: 'opt-fen-share',
        label: '份',
        subLabel: '人部・量詞、一份心意',
        wrongHint: '這個字常作量詞使用（如一份禮物），並不能和「望」組成期待的意思喔！',
      },
    ],
    correctOptionId: 'opt-pan-hope',
    explanation: '「盼」從目部，就像睜大眼睛朝遠方看，與「望」組成「盼望」，表達深切期待！',
    misconceptionTag: 'l05_s1_component_radical',
  },
  {
    id: 'l05-s1-comp-qi',
    category: 'component_radical',
    categoryBadge: '部件表意偵探',
    pairChip: '旗（方部）vs. 棋（木部）vs. 期（月部）',
    prompt: '根據部首線索與句子情境，選出最適合的國字！',
    sentenceBefore: '各國小朋友在世界兒童節廣場上高舉彩繪國',
    blankLabel: '？',
    sentenceAfter: '，彼此微笑問候。',
    options: [
      {
        id: 'opt-qi-flag',
        label: '旗',
        subLabel: '方部（㫃旁）・旗幟、標誌',
        wrongHint: '',
      },
      {
        id: 'opt-qi-chess',
        label: '棋',
        subLabel: '木部・棋子、下棋',
        wrongHint: '木部的字和木製棋盤、棋子有關（如象棋、圍棋），不是隨風飄揚的旗幟喔！',
      },
      {
        id: 'opt-qi-period',
        label: '期',
        subLabel: '月部・日期、期許',
        wrongHint: '月部與時間、日期相關（如日期、期待），想想看能拿在手上高舉飄揚的是哪個字！',
      },
    ],
    correctOptionId: 'opt-qi-flag',
    explanation: '「旗」帶有「㫃」部件（像飄揚的旗幟），可組成「國旗、鯉魚旗」，一看部首就明白！',
    misconceptionTag: 'l05_s1_component_radical',
  },
];

const STAGE1_POLYPHONE_POOL: readonly L05Stage1Task[] = [
  {
    id: 'l05-s1-poly-zhang-3',
    category: 'polyphone',
    categoryBadge: '多音字調音台',
    pairChip: '多音字「長」：ㄓㄤˇ vs. ㄔㄤˊ',
    prompt: '先理解「長」在這句話裡的意思，再選出正確注音！',
    sentenceBefore: '大人高掛鯉魚旗，期許孩子像鯉魚一樣勇敢健康成',
    blankLabel: '長',
    sentenceAfter: '。',
    options: [
      {
        id: 'opt-zhang3',
        label: 'ㄓㄤˇ',
        subLabel: '表長大、發育（如成長、長高）',
        wrongHint: '',
      },
      {
        id: 'opt-chang2',
        label: 'ㄔㄤˊ',
        subLabel: '表長度、距離（如長長、長短）',
        wrongHint: '這個讀音用來形容距離或時間很長；這句是祝福孩子平安長大，再想一想另一個讀音！',
      },
      {
        id: 'opt-zhang4',
        label: 'ㄓㄤˋ',
        subLabel: '易混淆聲調干擾項',
        wrongHint: '「長」在日常國語裡主要是二聲和三聲，沒有四聲「ㄓㄤˋ」的讀法喔！',
      },
    ],
    correctOptionId: 'opt-zhang3',
    explanation: '「成長」表示長大發育，所以「長」要唸三聲「ㄓㄤˇ」；形容線條很長才唸二聲「ㄔㄤˊ」！',
    misconceptionTag: 'l05_s1_polyphone_tone',
  },
  {
    id: 'l05-s1-poly-chang-2',
    category: 'polyphone',
    categoryBadge: '多音字調音台',
    pairChip: '多音字「長」：ㄔㄤˊ vs. ㄓㄤˇ',
    prompt: '細讀句子裡「長」的意思，選出正確讀音！',
    sentenceBefore: '微風一吹，彩色鯉魚旗拖著',
    blankLabel: '長',
    sentenceAfter: '長的尾巴在蔚藍天空中盡情飛舞。',
    options: [
      {
        id: 'opt-chang2',
        label: 'ㄔㄤˊ',
        subLabel: '表長度、延展（如長長、長度）',
        wrongHint: '',
      },
      {
        id: 'opt-zhang3',
        label: 'ㄓㄤˇ',
        subLabel: '表發育、年長（如成長、長輩）',
        wrongHint: '三聲多用於「成長、長輩、班長」；這裡是形容鯉魚旗尾巴的長度喔！',
      },
      {
        id: 'opt-chang3',
        label: 'ㄔㄤˇ',
        subLabel: '易混淆聲調干擾項',
        wrongHint: '再輕聲把「長長的尾巴」唸一遍，留意聲調是平順往上揚的喔！',
      },
    ],
    correctOptionId: 'opt-chang2',
    explanation: '形容旗幟尾巴的長度延展，所以「長長」的「長」要唸二聲「ㄔㄤˊ」！',
    misconceptionTag: 'l05_s1_polyphone_tone',
  },
  {
    id: 'l05-s1-poly-le-4',
    category: 'polyphone',
    categoryBadge: '多音字調音台',
    pairChip: '多音字「樂」：ㄌㄜˋ vs. ㄩㄝˋ',
    prompt: '依語境判斷「樂」代表歡喜還是音樂，選出正確讀音！',
    sentenceBefore: '四月四日這一天，校園草地上充滿了孩子快',
    blankLabel: '樂',
    sentenceAfter: '的笑聲與童玩遊戲。',
    options: [
      {
        id: 'opt-le4',
        label: 'ㄌㄜˋ',
        subLabel: '表歡喜、愉快（如快樂、歡樂）',
        wrongHint: '',
      },
      {
        id: 'opt-yue4',
        label: 'ㄩㄝˋ',
        subLabel: '表聲音旋律（如音樂、樂器）',
        wrongHint: '「ㄩㄝˋ」用在「音樂、樂隊、樂器」等和旋律相關的詞語；這裡形容心情開心喔！',
      },
      {
        id: 'opt-yao4',
        label: 'ㄧㄠˋ',
        subLabel: '古語用法（如仁者樂山）',
        wrongHint: '這個讀音只出現在少數古文詞語（如樂山樂水），生活中形容開心不是這個音喔！',
      },
    ],
    correctOptionId: 'opt-le4',
    explanation: '「快樂」形容歡喜愉快的心情，讀作「ㄌㄜˋ」；和旋律相關的「音樂」才唸「ㄩㄝˋ」！',
    misconceptionTag: 'l05_s1_polyphone_tone',
  },
  {
    id: 'l05-s1-poly-wei-4',
    category: 'polyphone',
    categoryBadge: '多音字調音台',
    pairChip: '多音字「為」：ㄨㄟˋ vs. ㄨㄟˊ',
    prompt: '讀句子判斷「為」表達的是目的對象還是變成，選出正確讀音！',
    sentenceBefore: '世界許多國家都專',
    blankLabel: '為',
    sentenceAfter: '兒童設立了專屬節日，提醒大家守護孩子的權利。',
    options: [
      {
        id: 'opt-wei4',
        label: 'ㄨㄟˋ',
        subLabel: '表替、給、目的（如專為、為了）',
        wrongHint: '',
      },
      {
        id: 'opt-wei2',
        label: 'ㄨㄟˊ',
        subLabel: '表變成、做（如成為、作為）',
        wrongHint: '二聲「ㄨㄟˊ」多用於「成為、行為、以為」；這句說的是「專門替兒童設立」，再聽聽聲調！',
      },
      {
        id: 'opt-wei3',
        label: 'ㄨㄟˇ',
        subLabel: '易混淆聲調干擾項',
        wrongHint: '「為」的多音只有二聲（ㄨㄟˊ）和四聲（ㄨㄟˋ），沒有三聲喔！',
      },
    ],
    correctOptionId: 'opt-wei4',
    explanation: '「專為、為了」表示「替某個對象、為了某個目的」，因此「為」要唸四聲「ㄨㄟˋ」！',
    misconceptionTag: 'l05_s1_polyphone_tone',
  },
];

const STAGE1_SIMILAR_POOL: readonly L05Stage1Task[] = [
  {
    id: 'l05-s1-sim-yue',
    category: 'similar_char',
    categoryBadge: '形近字比一比',
    pairChip: '躍（足部）vs. 耀（羽部）vs. 濯（水部）',
    prompt: '分辨形近字部首，選出正確填入成語空格的國字！',
    sentenceBefore: '爸媽看著迎風飛舞的鯉魚旗，祝福我們能像魚',
    blankLabel: '？',
    sentenceAfter: '龍門一樣勇敢克服難關。',
    options: [
      {
        id: 'opt-yue-jump',
        label: '躍',
        subLabel: '足部・跳躍、飛躍',
        wrongHint: '',
      },
      {
        id: 'opt-yao-shine',
        label: '耀',
        subLabel: '羽部・光亮、耀眼、榮耀',
        wrongHint: '「耀」帶有「光」，意思是閃耀照亮（如耀眼、榮耀）；鯉魚奮力往上跳過龍門要找跟跳躍動作有關的字喔！',
      },
      {
        id: 'opt-zhuo-wash',
        label: '濯',
        subLabel: '水部・洗滌、沖洗',
        wrongHint: '水部的「濯」指洗滌，不能和「魚、龍門」組成跳躍的成語喔！',
      },
    ],
    correctOptionId: 'opt-yue-jump',
    explanation: '「躍」從足部，表示用力往上跳；「魚躍龍門」正是鯉魚奮力躍過龍門的美好寓意！',
    misconceptionTag: 'l05_s1_similar_char',
  },
  {
    id: 'l05-s1-sim-piao',
    category: 'similar_char',
    categoryBadge: '形近字比一比',
    pairChip: '飄（風部）vs. 漂（水部）vs. 票（示部）',
    prompt: '看清字旁是風、水還是示，選出最符合天空畫面的國字！',
    sentenceBefore: '每到五月五日，五彩鯉魚旗便會在日本家家戶戶的空中隨風',
    blankLabel: '？',
    sentenceAfter: '揚。',
    options: [
      {
        id: 'opt-piao-wind',
        label: '飄',
        subLabel: '風部・隨風飛舞、飄揚',
        wrongHint: '',
      },
      {
        id: 'opt-piao-water',
        label: '漂',
        subLabel: '水部・浮在水面（漂流）或漂亮',
        wrongHint: '三點水旁的「漂」和水面浮動（漂流）或「漂亮」有關；旗子是被風吹起來飛舞的喔！',
      },
      {
        id: 'opt-piao-ticket',
        label: '票',
        subLabel: '示部・車票、門票',
        wrongHint: '「票」是指門票、車票或選票，沒有隨風飛揚的動作意思喔！',
      },
    ],
    correctOptionId: 'opt-piao-wind',
    explanation: '有風才會飛起來！「飄」帶風部，所以「飄揚、飄落」一律用風部的「飄」！',
    misconceptionTag: 'l05_s1_similar_char',
  },
  {
    id: 'l05-s1-sim-zhu',
    category: 'similar_char',
    categoryBadge: '形近字比一比',
    pairChip: '祝（示部）vs. 兄（儿部）vs. 況（水部）',
    prompt: '分辨右邊都是「兄」的形近字，選出正確國字！',
    sentenceBefore: '雖然各國慶祝兒童節的方式不同，卻同樣裝滿了大人對孩子的',
    blankLabel: '？',
    sentenceAfter: '福。',
    options: [
      {
        id: 'opt-zhu-bless',
        label: '祝',
        subLabel: '示部・祈福、祝賀',
        wrongHint: '',
      },
      {
        id: 'opt-kuang-state',
        label: '況',
        subLabel: '水部・情況、狀況',
        wrongHint: '水部「況」常用在「情況、何況」，不是送給別人的好心意喔！想想祈福和哪個部首有關！',
      },
      {
        id: 'opt-xiong-bro',
        label: '兄',
        subLabel: '儿部・哥哥、兄長',
        wrongHint: '「兄」指哥哥、兄長，少了左邊代表祭祀祈福的示部就無法組成祝賀詞喔！',
      },
    ],
    correctOptionId: 'opt-zhu-bless',
    explanation: '示部「礻」常與祭祀、祈求平安有關，因此「祝福、慶祝」都從示部！',
    misconceptionTag: 'l05_s1_similar_char',
  },
  {
    id: 'l05-s1-sim-qing',
    category: 'similar_char',
    categoryBadge: '形近字比一比',
    pairChip: '慶（心部）vs. 厭（厂部）vs. 塵（土部）',
    prompt: '仔細看字形結構，選出代表歡喜賀節的正確國字！',
    sentenceBefore: '為了',
    blankLabel: '？',
    sentenceAfter: '祝四月四日兒童節，學校特別安排了彩繪風車與翻轉上下課。',
    options: [
      {
        id: 'opt-qing-celebrate',
        label: '慶',
        subLabel: '心部・祝賀、慶典',
        wrongHint: '',
      },
      {
        id: 'opt-yan-dislike',
        label: '厭',
        subLabel: '厂部・討厭、厭倦',
        wrongHint: '這個字常用在「討厭、百看不厭」，字義和開開心心過節完全相反喔！',
      },
      {
        id: 'opt-chen-dust',
        label: '塵',
        subLabel: '土部・灰塵、塵土',
        wrongHint: '雖然上半部外觀有點像，但底下是「土」代表灰塵，不是祝賀喜事的字喔！',
      },
    ],
    correctOptionId: 'opt-qing-celebrate',
    explanation: '「慶」裡藏著一顆「心」，發自內心歡喜祝賀就是「慶祝、節慶」！',
    misconceptionTag: 'l05_s1_similar_char',
  },
  {
    id: 'l05-s1-sim-xu',
    category: 'similar_char',
    categoryBadge: '形近字比一比',
    pairChip: '許（言＋午）vs. 計（言＋十）vs. 討（言＋寸）',
    prompt: '這三個字都是言部，請依詞義選出最適合的一張字卡！',
    sentenceBefore: '師長在兒童節卡片上寫下滿滿的期',
    blankLabel: '？',
    sentenceAfter: '，勉勵我們保持好奇心與善良。',
    options: [
      {
        id: 'opt-xu-expect',
        label: '許',
        subLabel: '言部・期許、許願',
        wrongHint: '',
      },
      {
        id: 'opt-ji-plan',
        label: '計',
        subLabel: '言部・計算、計畫',
        wrongHint: '「計」多用於計算或計畫（如設計、統計），和「期」搭配成期望的詞語不是這個字喔！',
      },
      {
        id: 'opt-tao-discuss',
        label: '討',
        subLabel: '言部・討論、檢討',
        wrongHint: '「討」用於討論、探討，並不能和「期」組成期望與勉勵的意思喔！',
      },
    ],
    correctOptionId: 'opt-xu-expect',
    explanation: '「許」可組成「期許、許願」，表達對未來的美好期望與溫柔勉勵！',
    misconceptionTag: 'l05_s1_similar_char',
  },
  {
    id: 'l05-s1-sim-gua',
    category: 'similar_char',
    categoryBadge: '形近字比一比',
    pairChip: '掛（手部）vs. 桂（木部）vs. 佳（人部）',
    prompt: '從左邊部首判斷動作或植物，選出最貼切的國字！',
    sentenceBefore: '庭院裡高高懸',
    blankLabel: '？',
    sentenceAfter: '著紅、藍、黑三色鯉魚旗，遠遠就能看見節慶氣息。',
    options: [
      {
        id: 'opt-gua-hang',
        label: '掛',
        subLabel: '手部・懸掛、掛念',
        wrongHint: '',
      },
      {
        id: 'opt-gui-osmanthus',
        label: '桂',
        subLabel: '木部・桂花、桂圓',
        wrongHint: '木部「桂」是指香噴噴的桂花樹或桂圓，並不是把旗子吊起來的動作喔！',
      },
      {
        id: 'opt-jia-good',
        label: '佳',
        subLabel: '人部・美好、佳節',
        wrongHint: '人部「佳」意思是美好（如佳節、佳作）；這裡需要表示「用手把旗子吊高」的動詞喔！',
      },
    ],
    correctOptionId: 'opt-gua-hang',
    explanation: '把手舉高吊起旗幟需要用到手，所以「懸掛、高掛」從手部「扌」寫作「掛」！',
    misconceptionTag: 'l05_s1_similar_char',
  },
];

export function generateMandarin4bL05Stage1Round(
  rng: Mandarin4bL05RngFn = Math.random,
  options?: Mandarin4bL05DeckOptions
): L05Stage1Task[] {
  const comp = drawFreshItems({
    deckKey: 'mandarin-4b-l05-s1-comp',
    pool: STAGE1_COMPONENT_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });
  const poly = drawFreshItems({
    deckKey: 'mandarin-4b-l05-s1-poly',
    pool: STAGE1_POLYPHONE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });
  const sim = drawFreshItems({
    deckKey: 'mandarin-4b-l05-s1-sim',
    pool: STAGE1_SIMILAR_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });

  const combined = [...comp, ...poly, ...sim];
  return combined.map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL05Stage1Answer(
  task: L05Stage1Task,
  selectedOptionId: string | null
): Mandarin4bL05EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先從下方三張卡片中點選最符合語境的字或讀音，再按下送出！',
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
    feedback: picked?.wrongHint || '再仔細比對部首表意與句子語境，換一張卡片試試看！',
  };
}

/* ============================================================================
 * 第 2 關｜節慶祝賀語詞＆成語站（12 題靜態題庫：語境選詞 6 ＋ 誤用抓錯 6，每輪抽 4 題）
 * ========================================================================== */

export type L05Stage2Category = 'vocab_context' | 'misuse_detective';

export interface L05Stage2Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L05Stage2Task {
  id: string;
  category: L05Stage2Category;
  categoryBadge: string;
  prompt: string;
  sampleSentence: string;
  options: L05Stage2Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL05MisconceptionTag;
}

const STAGE2_CONTEXT_POOL: readonly L05Stage2Task[] = [
  {
    id: 'l05-s2-ctx-yuyue',
    category: 'vocab_context',
    categoryBadge: '節慶成語選詞',
    prompt: '讀一讀這句祝福語，選出最能表達「勇敢克服困難、邁向成功」的成語！',
    sampleSentence:
      '日本家庭在五月五日高掛逆風飛舞的鯉魚旗，象徵長輩祝福孩子能夠【　　】，勇敢迎向挑戰。',
    options: [
      {
        id: 'opt-yuyue',
        label: '魚躍龍門',
        subLabel: '比喻克服難關、突破成長、成就非凡',
        wrongHint: '',
      },
      {
        id: 'opt-shuishui',
        label: '水落石出',
        subLabel: '比喻事情的真相終於完全明朗',
        wrongHint: '「水落石出」是用來形容真相大白，和鯉魚逆流跳躍的成長祝福意思不同喔！',
      },
      {
        id: 'opt-zouma',
        label: '走馬看花',
        subLabel: '比喻粗略匆忙地瀏覽，沒有細看',
        wrongHint: '「走馬看花」表示看得很隨便、不仔細，並不是長輩送給孩子的正面祝福喔！',
      },
    ],
    correctOptionId: 'opt-yuyue',
    explanation: '相傳鯉魚奮力躍過龍門便能化身為龍，因此「魚躍龍門」常用來祝福孩子克服困難、展翅高飛！',
    misconceptionTag: 'l05_s2_idiom_context',
  },
  {
    id: 'l05-s2-ctx-qixu',
    category: 'vocab_context',
    categoryBadge: '祝福語詞選填',
    prompt: '讀句子感受長輩溫柔的勉勵，選出最貼切的語詞！',
    sampleSentence:
      '阿嬤摸著我的頭說：「這張卡片寫滿了我對你的【　　】，希望你平安健康、永遠保持探索世界的好奇心。」',
    options: [
      {
        id: 'opt-qixu',
        label: '期許',
        subLabel: '對未來懷抱的美好期望與勉勵',
        wrongHint: '',
      },
      {
        id: 'opt-mingling',
        label: '命令',
        subLabel: '上級要求下級必須服從的指示',
        wrongHint: '「命令」語氣嚴厲強制，不符合阿嬤溫柔寫卡片鼓勵孫子的溫暖情境喔！',
      },
      {
        id: 'opt-xunwen',
        label: '詢問',
        subLabel: '開口向別人打聽或提問事情',
        wrongHint: '阿嬤不是在向孩子打聽問題，而是在表達對未來的期望與鼓勵喔！',
      },
    ],
    correctOptionId: 'opt-qixu',
    explanation: '「期許」既有期待又有溫柔勉勵的溫度，非常適合用在長輩祝福孩子或自我勉勵！',
    misconceptionTag: 'l05_s2_idiom_context',
  },
  {
    id: 'l05-s2-ctx-qingzhu',
    category: 'vocab_context',
    categoryBadge: '祝福語詞選填',
    prompt: '根據節慶歡樂氣氛，選出最適合填入空格的動詞！',
    sampleSentence:
      '世界各國雖然挑選不同日期，但每到專屬兒童的日子，都會安排豐富活動來【　　】這個快樂的節日。',
    options: [
      {
        id: 'opt-qingzhu',
        label: '慶祝',
        subLabel: '歡喜地為值得紀念的節日或喜事祝賀',
        wrongHint: '',
      },
      {
        id: 'opt-jieshu',
        label: '結束',
        subLabel: '把事情停止、畫下句點',
        wrongHint: '安排豐富活動是為了開心地過節，而不是急著把節日停止喔！',
      },
      {
        id: 'opt-anwei',
        label: '安慰',
        subLabel: '撫慰難過或失落的人的心情',
        wrongHint: '「安慰」通常用在別人傷心或受挫的時候，和過快樂節慶的氣氛不太合喔！',
      },
    ],
    correctOptionId: 'opt-qingzhu',
    explanation: '「慶祝」專門用來表達對節日、生日或美好成就的歡喜祝賀，用在兒童節最貼切！',
    misconceptionTag: 'l05_s2_idiom_context',
  },
  {
    id: 'l05-s2-ctx-duyi',
    category: 'vocab_context',
    categoryBadge: '節慶成語選詞',
    prompt: '讀讀這句跨文化介紹，選出最能凸顯「各有特色、別處找不到第二個」的成語！',
    sampleSentence:
      '每一國的兒童節習俗都蘊含當地歷史故事，成為世界上【　　】的珍貴文化風景。',
    options: [
      {
        id: 'opt-duyi',
        label: '獨一無二',
        subLabel: '非常獨特珍貴，沒有第二個完全相同',
        wrongHint: '',
      },
      {
        id: 'opt-qianpian',
        label: '千篇一律',
        subLabel: '全部都一模一樣，單調缺乏變化',
        wrongHint: '「千篇一律」是指毫無特色、全都重複一樣，和各國豐富多樣的節慶習俗正好相反喔！',
      },
      {
        id: 'opt-banmen',
        label: '半途而廢',
        subLabel: '做事做到一半就放棄不繼續',
        wrongHint: '「半途而廢」形容做事缺乏毅力，並不是用來讚美文化獨特珍貴的成語喔！',
      },
    ],
    correctOptionId: 'opt-duyi',
    explanation: '「獨一無二」讚美每個文化的珍貴與不可取代，正呼應《快樂兒童日》欣賞多元的精神！',
    misconceptionTag: 'l05_s2_idiom_context',
  },
  {
    id: 'l05-s2-ctx-wucai',
    category: 'vocab_context',
    categoryBadge: '節慶成語選詞',
    prompt: '想像春日廣場掛滿各色鯉魚旗與紙風車的畫面，選出最生動的成語！',
    sampleSentence:
      '兒童節市集上，紅、黃、藍、綠的鯉魚旗與手工風車迎風轉動，把整個廣場妝點得【　　】。',
    options: [
      {
        id: 'opt-wucai',
        label: '五彩繽紛',
        subLabel: '形容色彩繁多鮮豔、十分熱鬧耀眼',
        wrongHint: '',
      },
      {
        id: 'opt-yaque',
        label: '鴉雀無聲',
        subLabel: '形容非常安靜，連一點聲音都沒有',
        wrongHint: '「鴉雀無聲」是形容環境安靜無聲，和句中紅黃藍綠繽紛色彩的視覺描寫不搭喔！',
      },
      {
        id: 'opt-bingtian',
        label: '冰天雪地',
        subLabel: '形容極度寒冷、到處結冰積雪的景象',
        wrongHint: '句子描繪的是春日色彩鮮豔的鯉魚旗與風車，不是寒冷下雪的冬天喔！',
      },
    ],
    correctOptionId: 'opt-wucai',
    explanation: '「五彩繽紛」精準描繪出紅黃藍綠各式鯉魚旗與風車交織的歡樂色彩！',
    misconceptionTag: 'l05_s2_idiom_context',
  },
  {
    id: 'l05-s2-ctx-daxian',
    category: 'vocab_context',
    categoryBadge: '節慶成語選詞',
    prompt: '讀讀園遊會闖關情境，選出最能形容小朋友盡情發揮才藝的成語！',
    sampleSentence:
      '兒童節才藝舞臺一開放，擅長摺紙、扯鈴和直笛的小朋友輪番上陣，個個【　　】，贏得滿堂喝采。',
    options: [
      {
        id: 'opt-daxian',
        label: '大顯身手',
        subLabel: '充分展現自己的高超本領與才藝',
        wrongHint: '',
      },
      {
        id: 'opt-shoushu',
        label: '束手無策',
        subLabel: '遇到難題毫無辦法解決',
        wrongHint: '「束手無策」是指完全沒辦法處理，和大家在舞臺上精彩表演贏得掌聲相反喔！',
      },
      {
        id: 'opt-jinggong',
        label: '驚弓之鳥',
        subLabel: '比喻受過驚嚇而膽小怕事的人',
        wrongHint: '小朋友們正開心地展示拿手才藝，並不是受到驚嚇喔！再找一個展現本領的成語！',
      },
    ],
    correctOptionId: 'opt-daxian',
    explanation: '「大顯身手」生動寫出孩子在兒童節舞臺上自信展現才藝與活力的模樣！',
    misconceptionTag: 'l05_s2_idiom_context',
  },
];

const STAGE2_MISUSE_POOL: readonly L05Stage2Task[] = [
  {
    id: 'l05-s2-mis-qingzhu',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯台',
    prompt: '下面三個句子都用到了「慶祝」，請抓出「用錯場合」的那一句！',
    sampleSentence: '任務：找出「慶祝」使用不恰當的句子（提醒：慶祝只能用在值得開心的喜事或節日）。',
    options: [
      {
        id: 'opt-mis-1',
        label: '小宇不小心把心愛的陶瓷杯摔破了，全家趕緊買蛋糕來慶祝這件事。',
        subLabel: '把令人惋惜的意外事件說成值得慶祝',
        wrongHint: '',
      },
      {
        id: 'opt-ok-1',
        label: '四月四日兒童節，學校舉辦跳蚤市場與童玩體驗來慶祝佳節。',
        subLabel: '用於歡喜的兒童節活動，語意自然恰當',
        wrongHint: '這一句用「慶祝」搭配兒童節活動非常恰當喔！請找出把不開心的事誤用「慶祝」的句子！',
      },
      {
        id: 'opt-ok-2',
        label: '班上接力賽勇奪第一名，同學們開心擊掌慶祝團隊合作成功。',
        subLabel: '用於值得開心的獲勝喜事，用法完全正確',
        wrongHint: '比賽拿第一名本來就值得歡喜慶祝喔！再讀讀另外兩句，看看哪一件根本不是喜事！',
      },
    ],
    correctOptionId: 'opt-mis-1',
    explanation: '摔破心愛杯子是令人惋惜的意外，絕不該用「慶祝」；「慶祝」只能用於喜事與節日！',
    misconceptionTag: 'l05_s2_vocab_misuse',
  },
  {
    id: 'l05-s2-mis-yuyue',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯台',
    prompt: '下面三句都用了「魚躍龍門」，請揪出「意思用錯」的那一句！',
    sampleSentence: '任務：找出把「魚躍龍門」意思用歪了的句子。',
    options: [
      {
        id: 'opt-mis-yuyue',
        label: '這盤紅燒魚味道非常鮮美，真是讓我吃得魚躍龍門、滿口生香。',
        subLabel: '把勉勵突破成長的成語誤拿來形容吃菜很香',
        wrongHint: '',
      },
      {
        id: 'opt-ok-yuyue-1',
        label: '五月五日高掛的鯉魚旗，寄託著父母希望孩子魚躍龍門、勇敢成長的心願。',
        subLabel: '符合課文原意與成語典故，用法正確',
        wrongHint: '這正是課文裡鯉魚旗的美好祝福用法喔！再檢查哪一句只是看到「魚」字就亂套成語！',
      },
      {
        id: 'opt-ok-yuyue-2',
        label: '經過一整年的刻苦練習，她終於突破瓶頸入選代表隊，可說是魚躍龍門。',
        subLabel: '用來形容努力突破難關、邁向新里程碑，十分恰當',
        wrongHint: '這句用來形容努力克服難關獲得突破很合理喔！看看哪一句把成語誤拿來形容吃魚菜色！',
      },
    ],
    correctOptionId: 'opt-mis-yuyue',
    explanation: '不能看到「魚」字就亂套成語！「魚躍龍門」用來勉勵勇敢突破與成長，不是形容食物美味！',
    misconceptionTag: 'l05_s2_vocab_misuse',
  },
  {
    id: 'l05-s2-mis-qixu',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯台',
    prompt: '下面三句都出現「期許」，請找出用法「最不合理」的那一句！',
    sampleSentence: '任務：辨別哪一句把「期許」（正面期望與勉勵）用錯了方向。',
    options: [
      {
        id: 'opt-mis-qixu',
        label: '昨天已經下過一場大雨，我今天真誠地期許昨天不要下雨。',
        subLabel: '「期許」面向未來，不能拿來期許已經過去的昨天',
        wrongHint: '',
      },
      {
        id: 'opt-ok-qixu-1',
        label: '新學期開始，我對自己的期許是每天多讀十五分鐘課外書。',
        subLabel: '自我勉勵面向未來目標，用法自然正確',
        wrongHint: '給自己訂下未來閱讀目標，用「期許」非常貼切喔！再找找哪一句時間方向完全矛盾！',
      },
      {
        id: 'opt-ok-qixu-2',
        label: '老師期許四年級的同學都能成為懂得尊重不同文化的小公民。',
        subLabel: '長輩對孩子未來的正向勉勵，完全正確',
        wrongHint: '老師勉勵學生未來成為好公民正是「期許」最標準的用法喔！檢查另外兩句吧！',
      },
    ],
    correctOptionId: 'opt-mis-qixu',
    explanation: '「期許」是對未來抱持期望與勉勵，不能拿來「期許已經發生的昨天」！',
    misconceptionTag: 'l05_s2_vocab_misuse',
  },
  {
    id: 'l05-s2-mis-zhufu',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯台',
    prompt: '下面三句都用了「祝福」，請揪出「語氣矛盾」的那一句！',
    sampleSentence: '任務：找出「祝福」與後文意思互相衝突的誤用句。',
    options: [
      {
        id: 'opt-mis-zhufu',
        label: '為了表達我的祝福，我偷偷把同學摺好的紙頭盔藏進書包裡不還給他。',
        subLabel: '藏起別人的作品是惡作劇，與誠心祝福完全相反',
        wrongHint: '',
      },
      {
        id: 'opt-ok-zhufu-1',
        label: '女兒節的雛人形寄託了家人祝福孩子平安順遂的心意。',
        subLabel: '表達家人祈求平安的溫暖祝願，正確無誤',
        wrongHint: '家人用雛人形祈求孩子平安，這句「祝福」用得很準確喔！找找看哪一句言行矛盾！',
      },
      {
        id: 'opt-ok-zhufu-2',
        label: '我們在卡片上寫下滿滿的祝福，送給即將轉學的好朋友。',
        subLabel: '離別前送上真誠祝福，語境自然溫暖',
        wrongHint: '寫卡片送祝福給朋友是很棒的用法喔！看看哪一句做的是搗蛋而不是祝福！',
      },
    ],
    correctOptionId: 'opt-mis-zhufu',
    explanation: '「祝福」是真心希望對方平安快樂，惡作劇藏起別人的作品和祝福完全背道而馳！',
    misconceptionTag: 'l05_s2_vocab_misuse',
  },
  {
    id: 'l05-s2-mis-wucai',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯台',
    prompt: '下面三句都用了「五彩繽紛」，請找出「情境不符」的誤用句！',
    sampleSentence: '任務：找出把「五彩繽紛」（色彩繁多鮮豔）用錯地方的句子。',
    options: [
      {
        id: 'opt-mis-wucai',
        label: '深夜停電後屋裡伸手不見五指，漆黑一片真是五彩繽紛極了。',
        subLabel: '漆黑一片完全沒有色彩，與五彩繽紛正好相反',
        wrongHint: '',
      },
      {
        id: 'opt-ok-wucai-1',
        label: '春天公園開滿各色鬱金香與玫瑰，整片花海顯得五彩繽紛。',
        subLabel: '形容花海色彩豐富鮮豔，十分恰當',
        wrongHint: '百花盛開本來就色彩豐富，這句用得很好喔！請找出完全看不到顏色的那一句！',
      },
      {
        id: 'opt-ok-wucai-2',
        label: '兒童日海報牆貼滿各國節慶插畫，讓走廊變得五彩繽紛。',
        subLabel: '形容豐富彩繪插畫的視覺效果，完全正確',
        wrongHint: '貼滿彩繪插畫的走廊確實色彩繽紛喔！再讀讀哪一句是在漆黑停電的房間裡！',
      },
    ],
    correctOptionId: 'opt-mis-wucai',
    explanation: '「五彩繽紛」形容色彩繽紛多樣，漆黑伸手不見五指的屋子完全相反，不能這樣用！',
    misconceptionTag: 'l05_s2_vocab_misuse',
  },
  {
    id: 'l05-s2-mis-daxian',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯台',
    prompt: '下面三句都用了「大顯身手」，請揪出「意思用錯」的那一句！',
    sampleSentence: '任務：找出「大顯身手」（充分展現好本領）用錯場合的句子。',
    options: [
      {
        id: 'opt-mis-daxian',
        label: '小豪整個下午躺在沙發上呼呼大睡，什麼也沒做，真是大顯身手。',
        subLabel: '呼呼大睡沒有展現任何才藝或本領，用法矛盾',
        wrongHint: '',
      },
      {
        id: 'opt-ok-daxian-1',
        label: '紙風車創作比賽開始了，參賽的小小設計師準備大顯身手。',
        subLabel: '在創作比賽中發揮設計本領，用法正確',
        wrongHint: '比賽時拿出創意本領正是「大顯身手」的好情境喔！找找看哪一句其實什麼都沒做！',
      },
      {
        id: 'opt-ok-daxian-2',
        label: '廚藝小達人在親子料理日大顯身手，做出造型可愛的兒童節飯糰。',
        subLabel: '展現好廚藝做出美味飯糰，十分恰當',
        wrongHint: '展現拿手廚藝做飯糰用「大顯身手」很棒喔！看看哪一句只是躺著睡覺！',
      },
    ],
    correctOptionId: 'opt-mis-daxian',
    explanation: '「大顯身手」要搭配展現才藝、技能或行動的場合，躺在沙發呼呼大睡可不算喔！',
    misconceptionTag: 'l05_s2_vocab_misuse',
  },
];

export function generateMandarin4bL05Stage2Round(
  rng: Mandarin4bL05RngFn = Math.random,
  options?: Mandarin4bL05DeckOptions
): L05Stage2Task[] {
  const ctx = drawFreshItems({
    deckKey: 'mandarin-4b-l05-s2-ctx',
    pool: STAGE2_CONTEXT_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });
  const mis = drawFreshItems({
    deckKey: 'mandarin-4b-l05-s2-mis',
    pool: STAGE2_MISUSE_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });

  return [...ctx, ...mis].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL05Stage2Answer(
  task: L05Stage2Task,
  selectedOptionId: string | null
): Mandarin4bL05EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張最符合語境或成功揪出誤用的卡片，再按下送出！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `語詞鑑賞滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '再細讀句子語氣與詞義搭配，換一張卡片想想看！',
  };
}

/* ============================================================================
 * 第 3 關｜世界兒童節文化對照盤（8 題靜態題庫，每輪抽 3 題，保證連玩 2 輪 0 重複）
 * 嚴格遵守：所有日期一律寫中文（五月五日、三月三日、四月四日、四月二十三日），零斜線數字！
 * ========================================================================== */

export type L05CultureRegionId = 'taiwan' | 'japan_boys' | 'japan_girls' | 'world_global';

export interface L05Stage3Option {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L05Stage3Task {
  id: string;
  focusRegion: L05CultureRegionId;
  badgeLabel: string;
  compareAxis: string;
  excerpt: string;
  prompt: string;
  options: L05Stage3Option[];
  correctOptionId: string;
  explanation: string;
  unlockedStamp: string;
  misconceptionTag: Mandarin4bL05MisconceptionTag;
}

const STAGE3_CULTURE_POOL: readonly L05Stage3Task[] = [
  {
    id: 'l05-s3-jp-boys-carp',
    focusRegion: 'japan_boys',
    badgeLabel: '祝福寓意解碼',
    compareAxis: '代表物品 ⇄ 背後祝福',
    excerpt: '日本五月五日兒童日（傳統男孩節）時，家家戶戶常在戶外高掛紅、藍、黑等各色鯉魚旗，也會摺紙頭盔陪伴孩子過節。',
    prompt: '日本在五月五日高掛「鯉魚旗」，最主要寄託了大人對孩子哪一種祝福？',
    options: [
      {
        id: 'opt-carp-brave',
        label: '期許孩子像「魚躍龍門」般勇敢克服困難、平安健康長大',
        detail: '以鯉魚逆流而上的生命力，象徵堅毅與美好前程',
        wrongHint: '',
      },
      {
        id: 'opt-carp-cook',
        label: '提醒大家這一天全鎮只能吃魚料理、不能吃其他食物',
        detail: '把節慶象徵物誤解成強制飲食規定',
        wrongHint: '鯉魚旗並不是飲食規定喔！想想鯉魚逆流跳躍的典故，大人想送給孩子什麼祝福？',
      },
      {
        id: 'opt-carp-weather',
        label: '純粹用來測量哪一家的屋頂風速最強，沒有任何祝福涵義',
        detail: '忽略了傳統節慶背後的文化寓意',
        wrongHint: '雖然鯉魚旗會迎風飄揚，但它可不是氣象測風儀喔！回想成語「魚躍龍門」代表的期許！',
      },
    ],
    correctOptionId: 'opt-carp-brave',
    explanation: '鯉魚旗象徵逆流而上、魚躍龍門的精神，寄託著長輩祝福孩子勇敢健壯成長的心意！',
    unlockedStamp: '日本五月五日・鯉魚旗祝福',
    misconceptionTag: 'l05_s3_culture_symbol',
  },
  {
    id: 'l05-s3-jp-girls-doll',
    focusRegion: 'japan_girls',
    badgeLabel: '習俗意象辨識',
    compareAxis: '三月三日 ⇄ 代表擺設',
    excerpt: '每年春暖桃花盛開的三月三日，日本有專屬女孩的「女兒節（雛祭）」，家中會佈置層層階梯並擺放精緻人偶。',
    prompt: '日本「三月三日女兒節」擺設精緻的「雛人形（娃娃）」，背後蘊含什麼祝福寓意？',
    options: [
      {
        id: 'opt-girls-safe',
        label: '祝福女孩遠離災厄、平安健康與幸福成長',
        detail: '透過細心擺設傳統娃娃與桃花，寄託滿滿守護心願',
        wrongHint: '',
      },
      {
        id: 'opt-girls-race',
        label: '用來比賽誰家能最快把娃娃丟出門外，越早丟完越幸運',
        detail: '與小心珍藏佈置雛人形的禮俗完全相反',
        wrongHint: '雛人形是家中細心珍藏、溫柔擺放的祝福象徵，絕不是比賽丟掉喔！再想想家人擺設它們的心意！',
      },
      {
        id: 'opt-girls-carp',
        label: '三月三日是以掛上巨大黑色鯉魚旗作為唯一慶祝習俗',
        detail: '把五月五日男孩節與三月三日女兒節的代表物混在一起',
        wrongHint: '掛鯉魚旗是五月五日兒童日（男孩節）的特色喔！留意題目問的是「三月三日女兒節」擺設雛人形的寓意！',
      },
    ],
    correctOptionId: 'opt-girls-safe',
    explanation: '三月三日女兒節擺放精緻雛人形並配以桃花裝飾，寄託著長輩祈求女孩平安幸福的心願！',
    unlockedStamp: '日本三月三日・雛人形祈福',
    misconceptionTag: 'l05_s3_culture_symbol',
  },
  {
    id: 'l05-s3-jp-compare-both',
    focusRegion: 'japan_girls',
    badgeLabel: '分類比較閱讀',
    compareAxis: '同國雙節慶・異同比較',
    excerpt: '整理說明文筆記時，我們把日本「三月三日女兒節」與「五月五日男孩節（兒童日）」並列在同一張比較表中觀察。',
    prompt: '運用「分類比較」閱讀法對照這兩個節日，哪一項歸納最精準？',
    options: [
      {
        id: 'opt-jp-same-heart',
        label: '兩者日期與代表物品不同（雛人形對照鯉魚旗），但同樣承載長輩對孩子的深切祝福',
        detail: '同時看見「相異點（形式與日期）」與「相同點（核心祝福）」',
        wrongHint: '',
      },
      {
        id: 'opt-jp-all-same',
        label: '兩者都在五月五日慶祝，且使用的代表物品完全一模一樣',
        detail: '忽略了三月三日與五月五日的日期及物品差異',
        wrongHint: '再核對一下日期和物品：女兒節在三月三日擺雛人形，男孩節在五月五日掛鯉魚旗，兩者形式不同喔！',
      },
      {
        id: 'opt-jp-no-relation',
        label: '兩者除了都在日本舉行之外，背後的意義與精神沒有任何共通點',
        detail: '只看見表面差異，漏看了共同愛護孩子的核心',
        wrongHint: '試著往深處想一想：不論擺放雛人形或高掛鯉魚旗，家人最想送給孩子的共同心意是什麼呢？',
      },
    ],
    correctOptionId: 'opt-jp-same-heart',
    explanation: '分類比較閱讀法最厲害的地方，就是既看清日期與物品的差異，也抓住「祝福孩子」的共同核心！',
    unlockedStamp: '分類比較・異中見同',
    misconceptionTag: 'l05_s3_compare_reading',
  },
  {
    id: 'l05-s3-tw-april4',
    focusRegion: 'taiwan',
    badgeLabel: '臺灣兒童節檔案',
    compareAxis: '臺灣四月四日 ⇄ 節慶精神',
    excerpt: '在臺灣，每年四月四日是專屬小朋友的兒童節，許多學校會舉辦童玩體驗、翻轉上下課或才藝舞臺，各地也有親子慶祝活動。',
    prompt: '從臺灣四月四日兒童節的多元慶祝活動中，最能體會到設立兒童節的哪一項核心精神？',
    options: [
      {
        id: 'opt-tw-care',
        label: '讓孩子在快樂體驗中感受被重視、被關愛，並守護兒童健康成長與遊戲的權利',
        detail: '兼具歡樂回憶與對兒童權益、身心成長的重視',
        wrongHint: '',
      },
      {
        id: 'opt-tw-homework',
        label: '專門規定這一天要寫比平常多三倍的評量考卷才能放假',
        detail: '與兒童節讓孩子快樂成長的精神背道而馳',
        wrongHint: '兒童節可不是用來加倍寫考卷的日子喔！回想學校辦童玩活動、翻轉上下課是為了帶給孩子什麼感受！',
      },
      {
        id: 'opt-tw-only-gift',
        label: '只要比誰收到的禮物價格最貴，其他親子陪伴都不重要',
        detail: '把節日簡化成物質比較，忽略背後關愛心意',
        wrongHint: '節日最珍貴的並不是禮物價錢高低，而是大人對孩子的關心、陪伴與祝福喔！',
      },
    ],
    correctOptionId: 'opt-tw-care',
    explanation: '臺灣四月四日兒童節不只是放假，更提醒全社會重視孩子快樂遊戲、健康成長的權利！',
    unlockedStamp: '臺灣四月四日・快樂童玩節',
    misconceptionTag: 'l05_s3_culture_symbol',
  },
  {
    id: 'l05-s3-world-turkey',
    focusRegion: 'world_global',
    badgeLabel: '世界兒童節探索',
    compareAxis: '國際視角 ⇄ 兒童參與權',
    excerpt: '放眼世界，許多國家都有特色兒童節：例如土耳其在四月二十三日慶祝「國家主權與兒童日」，邀請各國孩子交流表演，甚至讓孩子體驗擔任小小官員！',
    prompt: '土耳其兒童日讓孩子體驗參與公共事務並邀請各國兒童交流，展現了什麼樣的文化價值？',
    options: [
      {
        id: 'opt-world-future',
        label: '視兒童為國家與世界未來的希望，尊重孩子的聲音並促進跨國友誼和平',
        detail: '將兒童節與公民參與、世界和平交流緊密連結',
        wrongHint: '',
      },
      {
        id: 'opt-world-ban',
        label: '規定四月二十三日這一天只准大人參加慶典，小朋友只能待在室內',
        detail: '與邀請孩子上臺交流體驗的事實剛好相反',
        wrongHint: '剛好相反喔！土耳其兒童日正是把舞臺交給小朋友，邀請孩子交流互動！再選最貼切的一項！',
      },
      {
        id: 'opt-world-same-day',
        label: '證明全世界所有國家的兒童節都硬性規定在四月四日同一天舉行',
        detail: '忽略了四月二十三日、五月五日、六月一日等多元日期',
        wrongHint: '光看題目就出現了四月二十三日，還有臺灣四月四日、日本五月五日呢！各國日期並不相同喔！',
      },
    ],
    correctOptionId: 'opt-world-future',
    explanation: '各國用不同創意慶祝兒童節，像土耳其透過孩子交流與體驗公共事務，展現對未來主人翁的珍視！',
    unlockedStamp: '世界巡禮・兒童主權與友誼',
    misconceptionTag: 'l05_s3_culture_symbol',
  },
  {
    id: 'l05-s3-compare-table-cols',
    focusRegion: 'world_global',
    badgeLabel: '說明文分類策略',
    compareAxis: '設計「分類比較」對照表',
    excerpt: '讀完《快樂兒童日》介紹多國兒童節後，小琪想做一張「世界兒童節分類比較表」，讓同學一眼就能看懂各國異同。',
    prompt: '哪一組「比較欄位」最能抓住本課說明文的核心重點？',
    options: [
      {
        id: 'opt-cols-best',
        label: '國家名稱、節日日期、代表物品或活動、背後的祝福寓意',
        detail: '完整對齊說明文舉例比較的核心資訊維度',
        wrongHint: '',
      },
      {
        id: 'opt-cols-random',
        label: '當地最高大樓樓層數、計程車顏色、平均降雨毫米數',
        detail: '與兒童節文化習俗和祝福完全無關的地理雜訊',
        wrongHint: '這些資料和「各國怎麼慶祝兒童節」無關喔！想想看讀這課時我們最關心各國節日的哪些特色！',
      },
      {
        id: 'opt-cols-count',
        label: '每一段共有幾個句號、課文一共有幾個「的」字',
        detail: '只統計標點與字數，無法比較各國文化內涵',
        wrongHint: '數句號和字數無法幫助我們比較各國兒童節的習俗與祝福喔！換一組能呈現文化異同的欄位！',
      },
    ],
    correctOptionId: 'opt-cols-best',
    explanation: '用「國家、日期、代表物品／活動、祝福寓意」四欄分類比較，就能把說明文資訊整理得超清晰！',
    unlockedStamp: '說明文工具・分類比較表',
    misconceptionTag: 'l05_s3_compare_reading',
  },
  {
    id: 'l05-s3-why-different',
    focusRegion: 'taiwan',
    badgeLabel: '跨文化異同思辨',
    compareAxis: '多元形式 ⇄ 共通心意',
    excerpt: '臺灣在四月四日歡慶兒童節、日本有三月三日女兒節與五月五日兒童日、還有許多國家在六月一日或十一月二十日慶祝。',
    prompt: '為什麼世界各地兒童節的日期與慶祝物品都不太一樣？哪一句說明最合乎課文旨意？',
    options: [
      {
        id: 'opt-diff-culture',
        label: '因為各地擁有不同的歷史傳統與文化特色，但背後祝福孩子快樂成長的心意完全相通',
        detail: '理解「文化多元呈現，關愛核心一致」的課文主旨',
        wrongHint: '',
      },
      {
        id: 'opt-diff-mistake',
        label: '因為其他國家不小心把月曆印錯了，只有一個國家的日期才算正確',
        detail: '以單一視角否定其他國家的節慶傳統',
        wrongHint: '並不是月曆印錯喔！每個國家訂定兒童節都有自己的歷史與文化脈絡，彼此都值得尊重！',
      },
      {
        id: 'opt-diff-secret',
        label: '因為各國想故意保密不讓別國的小朋友知道自己的節日',
        detail: '與世界兒童日分享快樂、彼此交流的精神相反',
        wrongHint: '各國很樂意互相分享兒童節文化喔！再想想為什麼各地會有鯉魚旗、雛人形、童玩等不同特色！',
      },
    ],
    correctOptionId: 'opt-diff-culture',
    explanation: '日期與習俗的多元正是世界文化最迷人的地方，背後裝的卻是同樣一份愛護孩子的溫暖心意！',
    unlockedStamp: '多元文化・心意相通',
    misconceptionTag: 'l05_s3_compare_reading',
  },
  {
    id: 'l05-s3-carp-family',
    focusRegion: 'japan_boys',
    badgeLabel: '文化細節觀察',
    compareAxis: '鯉魚旗排列 ⇄ 親情象徵',
    excerpt: '仔細觀察五月五日高掛空中的一整串鯉魚旗，常由上而下排著大大小小不同顏色的鯉魚，一起在風中齊步前行。',
    prompt: '這一串大小與顏色各異的鯉魚旗排成一列迎風飛舞，展現了怎樣的家庭祝福意象？',
    options: [
      {
        id: 'opt-family-together',
        label: '象徵爸爸、媽媽與孩子一家人彼此陪伴、同心迎接人生風浪',
        detail: '從不同大小與顏色的鯉魚看見家庭凝聚與守護',
        wrongHint: '',
      },
      {
        id: 'opt-family-fishmarket',
        label: '代表這戶人家專門販賣海鮮魚貨，掛越高代表魚價越便宜',
        detail: '把家庭節慶旗幟誤認成魚市場招牌',
        wrongHint: '鯉魚旗可不是賣魚招牌喔！想想一大群大大小小的鯉魚在天空一起往前游，像不像一家人呢？',
      },
      {
        id: 'opt-family-solo',
        label: '提醒孩子長大後不可以和家人分享心情，只能獨自躲起來',
        detail: '與一家人攜手迎風的溫暖意象相反',
        wrongHint: '成串迎風的鯉魚旗是大家庭彼此陪伴前進的象徵，而不是孤單躲起來喔！再選一次！',
      },
    ],
    correctOptionId: 'opt-family-together',
    explanation: '大鯉魚領頭、小鯉魚緊跟在後迎風飛舞，就像全家人攜手陪伴孩子成長，畫面超溫暖！',
    unlockedStamp: '鯉魚成串・親情相伴',
    misconceptionTag: 'l05_s3_culture_symbol',
  },
];

export function generateMandarin4bL05Stage3Round(
  rng: Mandarin4bL05RngFn = Math.random,
  options?: Mandarin4bL05DeckOptions
): L05Stage3Task[] {
  const picked = drawFreshItems({
    deckKey: 'mandarin-4b-l05-s3-culture',
    pool: STAGE3_CULTURE_POOL,
    getId: (t) => t.id,
    count: 3,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });

  return picked.map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL05Stage3Answer(
  task: L05Stage3Task,
  selectedOptionId: string | null
): Mandarin4bL05EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先讀一讀說明摘錄與對照面向，點選最貼切的解讀卡片再送出！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `文化對照成功！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '再對照一下日期、代表物品與背後祝福，換一張卡片想想看！',
  };
}

/* ============================================================================
 * 第 4 關｜轉折句＆說明方式判別台（配合統整活動二：10 題靜態題庫，每輪抽 4 題）
 * ========================================================================== */

export type L05Stage4Category = 'turning_sentence' | 'expository_structure';

export interface L05Stage4Option {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L05Stage4Task {
  id: string;
  category: L05Stage4Category;
  categoryBadge: string;
  diagramMode: 'turning_bridge' | 'total_split_total';
  clauseLeft: string;
  clauseRight: string;
  prompt: string;
  options: L05Stage4Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL05MisconceptionTag;
}

const STAGE4_TURNING_POOL: readonly L05Stage4Task[] = [
  {
    id: 'l05-s4-turn-spot',
    category: 'turning_sentence',
    categoryBadge: '轉折句判別站（統整活動二）',
    diagramMode: 'turning_bridge',
    clauseLeft: '前句意思',
    clauseRight: '後句意思相反或相對',
    prompt: '下面三個句子中，哪一句屬於「前後意思相反或相對」的轉折句？',
    options: [
      {
        id: 'opt-turn-yes',
        label: '雖然各國慶祝兒童節的日期和習俗不同，但是祝福孩子的心意卻完全一樣。',
        detail: '前句說「不同」，後句轉折為「完全一樣」',
        wrongHint: '',
      },
      {
        id: 'opt-parallel',
        label: '廣場上既有彩色的鯉魚旗在空中飛舞，也有可愛的紙風車迎風旋轉。',
        detail: '「既……也……」是並列呈現兩件事，前後沒有轉折相反',
        wrongHint: '「既……也……」只是把兩件同時存在的美景並列在一起，前後意思沒有相反或大轉彎喔！',
      },
      {
        id: 'opt-causal',
        label: '因為今天是四月四日兒童節，所以學校特別舉辦了童玩園遊會。',
        detail: '「因為……所以……」是說明原因與結果的因果句',
        wrongHint: '「因為……所以……」表達的是原因和結果，不是前後意思相反或相對的轉折句喔！',
      },
    ],
    correctOptionId: 'opt-turn-yes',
    explanation: '前句寫習俗「不同」，後句用「但是……卻……」轉折為心意「完全一樣」，正是標準轉折句！',
    misconceptionTag: 'l05_s4_turning_sentence',
  },
  {
    id: 'l05-s4-turn-fill-pair',
    category: 'turning_sentence',
    categoryBadge: '轉折關聯詞裝配',
    diagramMode: 'turning_bridge',
    clauseLeft: '今天早上天空飄起細雨',
    clauseRight: '小朋友過兒童節的熱情絲毫未減',
    prompt: '讀一讀這兩段意思相對的分句，選出最恰當的轉折關聯詞！',
    options: [
      {
        id: 'opt-although-but',
        label: '「雖然」今天早上天空飄起細雨，「但是」小朋友過兒童節的熱情絲毫未減。',
        detail: '用「雖然……但是……」自然呈現前後相反的語意轉折',
        wrongHint: '',
      },
      {
        id: 'opt-notonly-also',
        label: '「不但」今天早上天空飄起細雨，「而且」小朋友過兒童節的熱情絲毫未減。',
        detail: '「不但……而且……」是層層加重，不適合接意思相對的兩句',
        wrongHint: '下雨天和熱情不減意思一正一反，用「不但……而且……」順接會覺得怪怪的喔！',
      },
      {
        id: 'opt-if-then',
        label: '「只要」今天早上天空飄起細雨，「就」小朋友過兒童節的熱情絲毫未減。',
        detail: '「只要……就……」是條件句，且語意與句型不通順',
        wrongHint: '下雨並不是「產生熱情的條件」喔！找一組專門連結「意思相反或相對」的關聯詞！',
      },
    ],
    correctOptionId: 'opt-although-but',
    explanation: '「雖然……但是……」能穩穩撐起「飄細雨」與「熱情未減」的語意大轉彎！',
    misconceptionTag: 'l05_s4_turning_sentence',
  },
  {
    id: 'l05-s4-turn-single-que',
    category: 'turning_sentence',
    categoryBadge: '隱藏轉折詞偵探',
    diagramMode: 'turning_bridge',
    clauseLeft: '鯉魚旗只是輕巧的布製旗幟',
    clauseRight: '【？】承載著長輩沉甸甸的愛與期許',
    prompt: '就算句首沒有「雖然」，單用一個轉折詞也能點出「輕巧 vs. 沉甸甸」的對比！該選哪個詞？',
    options: [
      {
        id: 'opt-que',
        label: '卻（布製旗幟雖輕巧，卻承載著沉甸甸的愛與期許）',
        detail: '「卻」字精簡有力，立刻拉出前後對比張力',
        wrongHint: '',
      },
      {
        id: 'opt-suoyi',
        label: '所以（因為布很輕巧，所以承載著沉甸甸的愛）',
        detail: '布輕巧並不是承載愛的原因，因果關係不成立',
        wrongHint: '「輕巧」和「沉甸甸」是相對的感受，兩者不是「因為……所以……」的因果關係喔！',
      },
      {
        id: 'opt-ranhou',
        label: '然後（布很輕巧，然後承載著沉甸甸的愛）',
        detail: '「然後」只表時間先後，無法凸顯前後對比',
        wrongHint: '「然後」是用來接動作先後順序的，沒辦法突顯「輕巧」與「沉甸甸」的轉折對比喔！',
      },
    ],
    correctOptionId: 'opt-que',
    explanation: '不一定每次都要寫滿「雖然……但是……」，靈活運用「卻」字同樣能寫出俐落動人的轉折句！',
    misconceptionTag: 'l05_s4_turning_sentence',
  },
  {
    id: 'l05-s4-turn-fix-misuse',
    category: 'turning_sentence',
    categoryBadge: '轉折句抓錯診所',
    diagramMode: 'turning_bridge',
    clauseLeft: '檢查前後句意思',
    clauseRight: '是否真的相反或相對',
    prompt: '以下三個句子都用了「雖然……但是……」，哪一句「前後意思根本沒相反」，用錯了轉折詞？',
    options: [
      {
        id: 'opt-misuse-same',
        label: '雖然這場兒童節表演非常精彩，但是臺下的觀眾都很喜歡。',
        detail: '「表演精彩」與「觀眾很喜歡」是順理成章的同方向，不能用轉折詞',
        wrongHint: '',
      },
      {
        id: 'opt-ok-turn-a',
        label: '雖然摺紙頭盔的步驟有點複雜，但是小恩耐心練習後還是成功完成了。',
        detail: '「步驟複雜」與「成功完成」意思相對，轉折運用正確',
        wrongHint: '「步驟複雜」對照「成功完成」正好是先難後成的大轉彎，這句轉折詞用得很正確喔！',
      },
      {
        id: 'opt-ok-turn-b',
        label: '雖然雛人形不能像機器人一樣走動，但是精緻的傳統工藝依然令人讚嘆。',
        detail: '「不能走動」對照「令人讚嘆」形成合理轉折',
        wrongHint: '「不能走動」和「依然令人讚嘆」意思相對，轉折很自然喔！找出那句順理成章卻硬塞「但是」的句子！',
      },
    ],
    correctOptionId: 'opt-misuse-same',
    explanation: '表演精彩讓觀眾喜歡是「順理成章」的因果關係，改成「因為……所以……」才通順，不能亂用轉折詞！',
    misconceptionTag: 'l05_s4_turning_sentence',
  },
  {
    id: 'l05-s4-turn-complete',
    category: 'turning_sentence',
    categoryBadge: '轉折後句接龍台',
    diagramMode: 'turning_bridge',
    clauseLeft: '雖然世界各地小朋友說著不同的語言',
    clauseRight: '但是＿＿＿＿＿＿',
    prompt: '請接出最符合「轉折句」語意相對、且呼應本課主旨的後半句！',
    options: [
      {
        id: 'opt-smile-same',
        label: '但是每個人在兒童節露出的燦爛笑容卻都能彼此相通。',
        detail: '前句「語言不同」轉折到後句「笑容彼此相通」，語意完美相對',
        wrongHint: '',
      },
      {
        id: 'opt-lang-diff-again',
        label: '但是大家講的話聽起來還是完全不一樣的語言。',
        detail: '後句只是重複前句意思，沒有形成語意轉折',
        wrongHint: '前句已經說「說著不同語言」，後句又重複「講的話不一樣」，就沒有出現意思轉彎囉！',
      },
      {
        id: 'opt-unrelated',
        label: '但是我昨天晚餐吃了兩碗白飯和一盤青菜。',
        detail: '後句離題且與前句缺乏語意關聯',
        wrongHint: '後半句要和前半句的「不同語言、世界小朋友」相關，並且意思相對才算漂亮轉折句喔！',
      },
    ],
    correctOptionId: 'opt-smile-same',
    explanation: '前句說「語言不同」，後句轉折為「笑容相通」，既合文法規則又洋溢跨文化暖意！',
    misconceptionTag: 'l05_s4_turning_sentence',
  },
];

const STAGE4_STRUCTURE_POOL: readonly L05Stage4Task[] = [
  {
    id: 'l05-s4-str-opening',
    category: 'expository_structure',
    categoryBadge: '總分總結構解析',
    diagramMode: 'total_split_total',
    clauseLeft: '文章開頭「總說段」',
    clauseRight: '全文架構第一站',
    prompt: '在「總—分—總」說明文結構裡，開頭的「總說段」扮演什麼關鍵角色？',
    options: [
      {
        id: 'opt-open-theme',
        label: '先點出全文核心主題（世界各國都有專屬兒童的節日），吸引讀者進入後續介紹',
        detail: '提綱挈領點題，為中間各國分說鋪好舞臺',
        wrongHint: '',
      },
      {
        id: 'opt-open-all-details',
        label: '把每一個國家的所有細碎細節全部塞在第一句，後面段落就不用再寫了',
        detail: '混淆了總說的簡明點題與分說的詳細介紹',
        wrongHint: '如果第一段就把全部細節塞滿，中間的「分說段」就沒事做啦！想想開頭段要怎麼先點出大主題！',
      },
      {
        id: 'opt-open-ending',
        label: '只用來向讀者說再見，完全不需要提到文章的主角或主題',
        detail: '顛倒了開頭與結尾的功能',
        wrongHint: '向讀者收尾道別是結尾段的事喔！開頭總說段最重要的是先讓讀者知道整篇要介紹什麼！',
      },
    ],
    correctOptionId: 'opt-open-theme',
    explanation: '總分總結構的開頭先「總說點題」，讓讀者一眼掌握文章核心方向！',
    misconceptionTag: 'l05_s4_expository_structure',
  },
  {
    id: 'l05-s4-str-middle',
    category: 'expository_structure',
    categoryBadge: '總分總結構解析',
    diagramMode: 'total_split_total',
    clauseLeft: '文章中段「分說段」',
    clauseRight: '舉例與比較展開',
    prompt: '讀到文章中段分別介紹臺灣、日本及其他國家的兒童節日期與習俗時，這屬於「總分總」的哪個部分？',
    options: [
      {
        id: 'opt-mid-split',
        label: '分說段：運用舉例與分類比較，逐一說明不同國家的兒童節特色',
        detail: '從不同例子具體支撐開頭點出的主題',
        wrongHint: '',
      },
      {
        id: 'opt-mid-title',
        label: '書名封面：只寫出作者姓名與出版社名稱，沒有正文內容',
        detail: '混淆了封面資訊與文章正文段落',
        wrongHint: '具體介紹臺灣、日本等各國習俗的是文章正文喔！想想它在「總—分—總」中是哪一塊！',
      },
      {
        id: 'opt-mid-summary',
        label: '總結段：只用一句話概括全文，絕不能舉出任何國家實例',
        detail: '把具體舉例的分說段和精簡收束的總結段搞反了',
        wrongHint: '既然正在「分別舉例」各國不同習俗，它正是把大主題拆開細說的那一段喔！',
      },
    ],
    correctOptionId: 'opt-mid-split',
    explanation: '中段「分說」透過各國真實例子分類比較，讓「世界都有快樂兒童日」這句話變得具體又精彩！',
    misconceptionTag: 'l05_s4_expository_structure',
  },
  {
    id: 'l05-s4-str-closing',
    category: 'expository_structure',
    categoryBadge: '總分總結構解析',
    diagramMode: 'total_split_total',
    clauseLeft: '文章結尾「總結段」',
    clauseRight: '首尾呼應收束',
    prompt: '在介紹完多國兒童節後，結尾寫道：「不論形式如何不同，都代表大人對孩子的愛與期許。」這段有什麼作用？',
    options: [
      {
        id: 'opt-close-wrap',
        label: '總結全文並呼應開頭，把各國多元習俗收束回「祝福孩子」的共同核心',
        detail: '完成「總—分—總」的圓滿結構與主旨昇華',
        wrongHint: '',
      },
      {
        id: 'opt-close-new',
        label: '臨時岔題改介紹外太空火箭構造，和前面兒童節毫無關係',
        detail: '違背了總結段應緊扣主題的原則',
        wrongHint: '這句結尾明明緊緊扣住「大人對孩子的愛與期許」，沒有岔題喔！再看看它怎麼呼應全文！',
      },
      {
        id: 'opt-close-cancel',
        label: '推翻前面介紹的所有國家例子，告訴讀者前面寫的都不算數',
        detail: '誤解了「不論形式如何不同」的包容收束語氣',
        wrongHint: '「不論形式如何不同」是把前面各國例子統統包容進來提煉共同點，並不是推翻它們喔！',
      },
    ],
    correctOptionId: 'opt-close-wrap',
    explanation: '結尾的「總結段」把前面分開介紹的各國特色重新收束在一起，首尾呼應更有說服力！',
    misconceptionTag: 'l05_s4_expository_structure',
  },
  {
    id: 'l05-s4-str-method-example',
    category: 'expository_structure',
    categoryBadge: '說明方式判別台',
    diagramMode: 'total_split_total',
    clauseLeft: '舉出具體國家與物品',
    clauseRight: '讓抽象概念變具體',
    prompt: '作者不只寫「各國兒童節很有趣」，還具體介紹日本五月五日掛鯉魚旗、三月三日擺雛人形。這主要運用了哪種說明方式？',
    options: [
      {
        id: 'opt-method-ex',
        label: '舉例說明（搭配分類比較，用具體實例讓讀者秒懂特色）',
        detail: '用真實節慶例子讓說明文生動有畫面',
        wrongHint: '',
      },
      {
        id: 'opt-method-riddle',
        label: '全程猜謎（完全不告訴讀者任何國家名稱和物品，只留空白）',
        detail: '與文章具體清楚介紹的寫法相反',
        wrongHint: '課文大方介紹了國家、日期和物品名稱，可不是賣關子猜謎喔！想想「拿出具體例子來說明」叫什麼方式！',
      },
      {
        id: 'opt-method-dialogue',
        label: '舞臺劇對話（全篇只用人物臺詞與舞臺指示，沒有說明段落）',
        detail: '混淆了劇本文體與說明文的說明方式',
        wrongHint: '《快樂兒童日》是介紹知識的說明文，不是人物輪流唸臺詞的舞臺劇喔！',
      },
    ],
    correctOptionId: 'opt-method-ex',
    explanation: '「舉例說明」能把抽象的「文化多元」化為看得到的鯉魚旗與雛人形，讓說明文既清楚又迷人！',
    misconceptionTag: 'l05_s4_expository_structure',
  },
  {
    id: 'l05-s4-str-compare-method',
    category: 'expository_structure',
    categoryBadge: '說明方式判別台',
    diagramMode: 'total_split_total',
    clauseLeft: '並排對照兩國或兩節日',
    clauseRight: '凸顯異同特色',
    prompt: '讀到「臺灣在四月四日慶祝兒童節，日本則有三月三日女兒節與五月五日兒童日」這段話，作者主要運用了哪種說明手法？',
    options: [
      {
        id: 'opt-method-cmp',
        label: '比較說明：並排對照兩地的日期與節慶形式，清楚呈現異同',
        detail: '透過兩相對照，讓讀者印象更深刻',
        wrongHint: '',
      },
      {
        id: 'opt-method-sound',
        label: '摹聲修辭：模仿海浪「嘩啦嘩啦」的聲音來描寫風景',
        detail: '句中完全沒有描寫聲音的狀聲詞',
        wrongHint: '這句話裡沒有模仿任何「嘩啦、叮噹」的聲音喔！看看作者把臺灣和日本放在一起做什麼！',
      },
      {
        id: 'opt-method-exaggerate',
        label: '誇飾修辭：把四月四日誇大成一千年才過一次的節日',
        detail: '說明文陳述的是真實日期事實，沒有誇張渲染',
        wrongHint: '說明文講求真實客觀，這裡如實把臺灣和日本的日期並列對照，並沒有誇大喔！',
      },
    ],
    correctOptionId: 'opt-method-cmp',
    explanation: '把臺灣與日本的日期和節慶並列對照，正是說明文超實用的「比較說明」手法！',
    misconceptionTag: 'l05_s4_expository_structure',
  },
];

export function generateMandarin4bL05Stage4Round(
  rng: Mandarin4bL05RngFn = Math.random,
  options?: Mandarin4bL05DeckOptions
): L05Stage4Task[] {
  const turning = drawFreshItems({
    deckKey: 'mandarin-4b-l05-s4-turn',
    pool: STAGE4_TURNING_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });
  const structure = drawFreshItems({
    deckKey: 'mandarin-4b-l05-s4-str',
    pool: STAGE4_STRUCTURE_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });

  return [...turning, ...structure].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL05Stage4Answer(
  task: L05Stage4Task,
  selectedOptionId: string | null
): Mandarin4bL05EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張最符合轉折句規律或說明文結構的選項卡，再按下送出！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `結構判別精準！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '再檢查看看前後語意是否相反相對，或段落扮演總說、分說還是總結喔！',
  };
}

/* ============================================================================
 * 第 5 關｜跨文化邏輯挑戰室（動態 6 選 3）
 * - Step 0：CausalDominoGame（3 模板）↔ ContradictionCourtGame（3 模板，雙見證驗證、純中性標籤）
 * - Step 1：經典槽（文化語文迷思抓錯 3 模板 ↔ 世界兒童節線索推理 3 模板）
 * - Step 2：壓軸「尊重多元節慶文化」思辨（4 模板）
 * ========================================================================== */

interface L05DominoTemplate {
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

const STAGE5_DOMINO_TEMPLATES: readonly L05DominoTemplate[] = [
  {
    templateId: 'l05_carp_streamer_chain',
    chainBadge: '鯉魚旗祝福因果骨牌',
    chainTitle: '排出日本五月五日如何從「準備鯉魚旗」到「傳遞魚躍龍門祝福」的 4 步因果鏈！',
    orderedSteps: [
      {
        id: 'cs-1',
        text: '五月五日兒童日前夕，家人先整理紅、藍、黑各色鯉魚旗並立好旗竿',
      },
      {
        id: 'cs-2',
        text: '春日微風吹拂庭院，成串鯉魚旗迎風鼓起、宛如在藍天中逆流游動',
      },
      {
        id: 'cs-3',
        text: '長輩向孩子講述「魚躍龍門」故事，期許孩子勇敢面對未來的挑戰',
      },
      {
        id: 'cs-4',
        text: '孩子帶著家人的溫暖祝福與勇氣，開開心心迎接新的成長階段',
      },
    ],
    slotHints: [
      '第 1 步是「行前準備」：在旗子飛舞前，家人要先做好哪一項準備動作？',
      '第 2 步是「迎風景象」：旗子掛好後，微風一吹會出現什麼生動畫面？',
      '第 3 步是「祝福講解」：看著飄揚的鯉魚旗，長輩接著會分享哪個故事與期許？',
      '第 4 步是「心靈收穫」：聽完祝福故事後，孩子帶著什麼樣的心情成長？',
    ],
    summaryText:
      '整理立旗 ➔ 鯉魚迎風游動 ➔ 講述魚躍龍門期許 ➔ 孩子帶著愛與勇氣成長，祝福骨牌完美相連！',
  },
  {
    templateId: 'l05_compare_reading_chain',
    chainBadge: '說明文閱讀因果骨牌',
    chainTitle: '排出閱讀《快樂兒童日》運用「分類比較」讀懂全文主旨的 4 步思考鏈！',
    orderedSteps: [
      {
        id: 'cr-1',
        text: '先讀開頭總說段，抓住文章主題是「世界各地都有專屬兒童的節日」',
      },
      {
        id: 'cr-2',
        text: '細讀中間分說段，依「日期、代表物品、祝福寓意」整理各國對照表',
      },
      {
        id: 'cr-3',
        text: '比較各國表格異同，發現習俗各異但疼愛與期許孩子的心意相通',
      },
      {
        id: 'cr-4',
        text: '把這份跨文化理解帶回生活，學會用好奇與尊重欣賞多元節慶',
      },
    ],
    slotHints: [
      '第 1 步是「總說定位」：打開說明文第一步，先從哪一段抓住全文主題？',
      '第 2 步是「分類整理」：接著讀中段分說時，要按哪三個面向整理對照表？',
      '第 3 步是「異中見同」：做好表格後進行比較，我們會發現什麼核心共通點？',
      '第 4 步是「生活實踐」：理解跨文化心意後，最終落實在日常的哪種態度？',
    ],
    summaryText:
      '讀總說抓主題 ➔ 讀分說做比較表 ➔ 發現心意相通 ➔ 生活落實尊重多元，說明文閱讀功力滿分！',
  },
  {
    templateId: 'l05_intl_fair_chain',
    chainBadge: '世界博覽會因果骨牌',
    chainTitle: '排出班級籌辦「世界兒童日博覽會」讓不同文化彼此欣賞的 4 步行動鏈！',
    orderedSteps: [
      {
        id: 'if-1',
        text: '全班分組蒐集臺灣、日本、土耳其等各國兒童節的真實習俗與故事',
      },
      {
        id: 'if-2',
        text: '各組手作鯉魚旗、紙風車與祝福介紹卡，用心佈置多元文化攤位',
      },
      {
        id: 'if-3',
        text: '參觀同學輪流體驗各國童玩並細讀祝福故事，不再把差異當成奇怪',
      },
      {
        id: 'if-4',
        text: '活動結束大家寫下跨文化祝福卡，在友善尊重中留下難忘兒童節回憶',
      },
    ],
    slotHints: [
      '第 1 步是「資料蒐集」：製作攤位道具前，各組必須先完成哪一步功課？',
      '第 2 步是「手作佈置」：查完資料後，接著要動手做出什麼來呈現各國特色？',
      '第 3 步是「交流體驗」：攤位開放後，參觀的同學透過體驗產生了什麼轉變？',
      '第 4 步是「溫暖收尾」：活動尾聲大家留下什麼美好的跨文化紀念？',
    ],
    summaryText:
      '先認識故事 ➔ 再手作分享 ➔ 體驗化解陌生 ➔ 在尊重中同樂，就是最棒的世界兒童日博覽會！',
  },
];

interface L05CourtRawClue {
  id: string;
  speaker: string;
  text: string;
  badgeText: string;
}

interface L05CourtTemplate {
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  rawClues: readonly [L05CourtRawClue, L05CourtRawClue, L05CourtRawClue, L05CourtRawClue];
  conflictPair: readonly [string, string];
  rawReasons: readonly [
    { id: string; text: string; isCorrect: boolean },
    { id: string; text: string; isCorrect: boolean },
    { id: string; text: string; isCorrect: boolean },
  ];
  resolutionSummary: string;
}

/**
 * 文化矛盾法庭題庫：嚴格中性標籤（零破梗詞彙）＋ 雙見證世界驗證唯一衝突對
 */
const STAGE5_COURT_TEMPLATES: readonly L05CourtTemplate[] = [
  {
    templateId: 'l05_court_world_dates',
    caseBadge: '文化矛盾法庭',
    caseTitle: '世界節慶檔案室：全球各國的兒童節，究竟是不是都在同一天慶祝？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '世界日曆館',
        badgeText: '節日紀錄',
        text: '各國依自身文化訂定兒童節日期，例如臺灣在四月四日、日本兒童日在五月五日、土耳其則在四月二十三日。',
      },
      {
        id: 'clue-b',
        speaker: '旅遊見聞錄',
        badgeText: '訪談筆記',
        text: '地球上所有國家都統一只在四月四日這一天慶祝兒童節，絕沒有任何國家在別的日子過兒童節。',
      },
      {
        id: 'clue-c',
        speaker: '成語故事組',
        badgeText: '閱讀手札',
        text: '日本五月五日高掛鯉魚旗，寄託著期許孩子像「魚躍龍門」般勇敢克服困難的祝福。',
      },
      {
        id: 'clue-d',
        speaker: '句型觀察站',
        badgeText: '語文筆記',
        text: '轉折句常用「雖然……但是……」或「卻……」來連結前後意思相反或相對的兩個分句。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張指出臺灣、日本、土耳其等各國兒童節日期各不相同，另一張卻斷言全世界統一只在四月四日過節，兩張直接衝突！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為鯉魚旗與魚躍龍門的祝福故事毫無關係，所以成語故事組的手札自相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為「雖然……但是……」只能用來寫因果句，所以句型觀察站的筆記互相衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '世界各國兒童節日期多元豐富（臺灣四月四日、日本五月五日、土耳其四月二十三日等），兩張日曆紀錄正面矛盾，一眼就能抓出！',
  },
  {
    templateId: 'l05_court_japan_festivals',
    caseBadge: '文化矛盾法庭',
    caseTitle: '東亞節慶展示櫃：日本「三月三日女兒節」的代表祝福擺設是什麼？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '文化導覽組',
        badgeText: '展區說明',
        text: '日本三月三日女兒節會細心擺設身穿傳統服飾的精緻雛人形娃娃，祝福女孩平安幸福長大。',
      },
      {
        id: 'clue-b',
        speaker: '民俗剪報站',
        badgeText: '資料摘錄',
        text: '日本三月三日女兒節從來不擺設任何雛人形娃娃，規定家家戶戶只能把娃娃全部收進倉庫藏起來。',
      },
      {
        id: 'clue-c',
        speaker: '部首辨字組',
        badgeText: '識字卡片',
        text: '「飄揚」的「飄」從風部表示隨風飛舞，「魚躍龍門」的「躍」從足部表示奮力跳躍。',
      },
      {
        id: 'clue-d',
        speaker: '結構分析組',
        badgeText: '課文圖表',
        text: '《快樂兒童日》採用「總說點題 ➔ 分說各國特色 ➔ 總結共同祝福」的總分總說明架構。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張說明三月三日女兒節會擺設雛人形娃娃祝福女孩平安，另一張卻說從來不擺設且規定全數收進倉庫，兩張正面矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為「飄揚」應該改用三點水的「漂」，所以部首辨字組的識字卡片互相衝突。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為說明文絕不可以使用總分總架構，所以結構分析組的課文圖表自相矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '文化導覽組清楚寫出三月三日擺設雛人形祝福平安，民俗剪報站卻稱從不擺設並全部鎖進倉庫，兩者完全對立！',
  },
  {
    templateId: 'l05_court_culture_attitude',
    caseBadge: '文化矛盾法庭',
    caseTitle: '博覽館交流守則：看到別國和自己不一樣的兒童節服飾與習俗時，該抱持什麼態度？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '國際交流社',
        badgeText: '參訪指南',
        text: '面對與自己成長經驗不同的異國節慶服飾與物品，應該先了解背後的祝福故事，並以尊重與欣賞相待。',
      },
      {
        id: 'clue-b',
        speaker: '校園留言牆',
        badgeText: '意見便條',
        text: '只要看到別國兒童節習俗和我們平常過的不一樣，就應該當場嘲笑奇怪並要求對方改成和我們完全相同。',
      },
      {
        id: 'clue-c',
        speaker: '多音詞庫站',
        badgeText: '語音整理',
        text: '「健康成長」的「長」唸三聲 ㄓㄤˇ，而「長長的鯉魚旗」的「長」唸二聲 ㄔㄤˊ。',
      },
      {
        id: 'clue-d',
        speaker: '臺灣童玩角',
        badgeText: '活動海報',
        text: '四月四日臺灣兒童節常透過紙風車、童玩體驗與親子互動，陪伴孩子留下快樂童年回憶。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張提倡了解異國習俗背後的祝福並尊重欣賞，另一張卻主張嘲笑差異並強迫改成完全相同，兩張直接衝突！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為「成長」和「長長」的讀音完全一樣，所以多音詞庫站的整理互相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為臺灣兒童節完全不能玩紙風車和童玩，所以臺灣童玩角的海報有衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '尊重多元文化的核心就是「理解差異、欣賞祝福」，國際交流社與校園留言牆對待差異的態度截然相反！',
  },
];

export interface L05Stage5MythTask {
  kind: 'culture_myth';
  id: string;
  badgeLabel: string;
  statementQuote: string;
  isStatementCorrect: boolean;
  reasons: { id: string; text: string; wrongHint: string }[];
  correctReasonId: string;
  explanation: string;
}

const STAGE5_MYTH_POOL: readonly L05Stage5MythTask[] = [
  {
    kind: 'culture_myth',
    id: 'l05-s5-myth-same-custom',
    badgeLabel: '跨文化迷思抓錯',
    statementQuote:
      '有人逛完世界兒童節特展後說：「別的國家兒童節不像我們在四月四日，還掛鯉魚旗或擺娃娃，好奇怪喔，全世界應該規定全部照同一種方式過節才對！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！不同日期與習俗源自各地珍貴的歷史文化，雖然形式各異，卻都藏著大人對孩子的深切祝福，值得尊重欣賞！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為全世界其實只有臺灣有兒童節，其他國家根本都沒有慶祝過。',
        wrongHint: '世界上有非常多國家都有專屬兒童的節日喔！想一想為什麼各國習俗雖然不同卻都值得尊重！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！只要跟自己平常過節方式不一樣的習俗，通通都很奇怪應該取消。',
        wrongHint: '用單一標準否定別人的文化，會錯過許多溫暖動人的祝福故事喔！再想想多元文化尊重的道理！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '習俗形式百花齊放，關愛孩子的真心卻彼此相通——學會欣賞差異才是世界小公民！',
  },
  {
    kind: 'culture_myth',
    id: 'l05-s5-myth-turning-rule',
    badgeLabel: '統整句型迷思抓錯',
    statementQuote:
      '同學寫讀書筆記時說：「只要句子裡沒有出現『雖然』兩個字，就絕對不可能是轉折句！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！判斷轉折句關鍵在前後意思相反或相對，單用「但是、不過、卻」等詞同樣能構成精鍊的轉折句！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為只要句子裡出現逗號，全天下每一個句子都自動變成轉折句。',
        wrongHint: '有逗號不代表就是轉折句喔！重點是前後分句的「意思有沒有相反或相對」以及轉折詞運用！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！國語課本規定轉折句一定要把『雖然』寫在第一個字才算數。',
        wrongHint: '像「鯉魚旗只是布做的，卻裝滿了祝福」沒有「雖然」，但「卻」字清楚帶出轉折喔！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '判斷轉折句要看語意是否相反相對，單用「卻、但是、可是」也能寫出精彩轉折句！',
  },
  {
    kind: 'culture_myth',
    id: 'l05-s5-myth-structure',
    badgeLabel: '說明文結構迷思抓錯',
    statementQuote:
      '同學準備整理《快樂兒童日》大意時說：「讀介紹多國文化的說明文，只要隨便背下一個國家的日期就好，開頭總說和結尾總結根本不必讀！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-true',
        text: '不對！總分總結構的開頭點出主題、結尾收束跨國共同心意，搭配中段分類比較才能完整讀懂作者主旨！',
        wrongHint: '',
      },
      {
        id: 'r-wrong-1',
        text: '不對！因為說明文只能讀標題四個字，整篇課文一段都不用看。',
        wrongHint: '只看標題沒辦法了解各國特色與祝福喔！想想「總說、分說、總結」三段怎麼互相搭配！',
      },
      {
        id: 'r-wrong-2',
        text: '沒錯！開頭和結尾只是裝飾字數用的，裡面絕對不會寫出文章主旨。',
        wrongHint: '在「總—分—總」說明文中，最重要的中心主旨往往就藏在開頭總起與結尾總結裡喔！',
      },
    ],
    correctReasonId: 'r-true',
    explanation: '讀「總分總」說明文要兼顧開頭總說、中段分類比較與結尾總結，才能完整抓住文章靈魂！',
  },
];

export interface L05Stage5DeductionCard {
  id: string;
  title: string;
  subtitle: string;
  wrongHint: string;
}

export interface L05Stage5DeductionTask {
  kind: 'culture_deduction';
  id: string;
  badgeLabel: string;
  prompt: string;
  clues: readonly string[];
  cards: L05Stage5DeductionCard[];
  correctCardId: string;
  explanation: string;
}

const STAGE5_DEDUCTION_POOL: readonly L05Stage5DeductionTask[] = [
  {
    kind: 'culture_deduction',
    id: 'l05-s5-ded-koinobori',
    badgeLabel: '世界展品線索推理',
    prompt: '根據三條博覽館導覽線索，逐一排除不合的展品卡，鎖定唯一正確的節慶展品！',
    clues: [
      '線索一：這項展品不是三月三日擺放在室內階梯上的人偶娃娃。',
      '線索二：它也不是臺灣四月四日童玩攤位常見的手持小風車。',
      '線索三：它在五月五日高掛於戶外藍天迎風飛舞，寄託「魚躍龍門」的成長祝福。',
    ],
    cards: [
      {
        id: 'card-carp',
        title: '日本鯉魚旗',
        subtitle: '五月五日高掛空中・期許孩子魚躍龍門',
        wrongHint: '',
      },
      {
        id: 'card-doll',
        title: '雛人形娃娃',
        subtitle: '三月三日女兒節室內擺設・祝福平安幸福',
        wrongHint: '線索一已經排除了「三月三日擺放在室內階梯上的人偶娃娃」，先把這張卡排除吧！',
      },
      {
        id: 'card-pinwheel',
        title: '彩繪紙風車',
        subtitle: '臺灣四月四日童玩攤位常見手作遊戲',
        wrongHint: '線索二排除了「臺灣四月四日童玩攤位常見的手持小風車」，再對照線索三！',
      },
      {
        id: 'card-lantern',
        title: '元宵彩燈籠',
        subtitle: '正月十五夜間提燈賞花燈猜燈謎',
        wrongHint: '元宵燈籠並不是五月五日高掛藍天象徵「魚躍龍門」的兒童節展品喔！再核對線索三！',
      },
    ],
    correctCardId: 'card-carp',
    explanation: '排除三月三日雛人形、紙風車與元宵燈籠，三條線索百分之百鎖定「日本鯉魚旗」！',
  },
  {
    kind: 'culture_deduction',
    id: 'l05-s5-ded-hina',
    badgeLabel: '世界節慶檔案推理',
    prompt: '根據三條文化檔案線索，排除不吻合的節慶卡，找出唯一目標！',
    clues: [
      '線索一：這個節日不是在四月四日慶祝，也不是在四月二十三日舉行。',
      '線索二：它的主要代表物品不是高掛空中的鯉魚旗。',
      '線索三：它在春暖桃花開的三月三日登場，家裡會細心佈置精緻人偶祝福女孩平安。',
    ],
    cards: [
      {
        id: 'card-girls-day',
        title: '日本女兒節（雛祭）',
        subtitle: '三月三日・擺設雛人形與桃花祈福',
        wrongHint: '',
      },
      {
        id: 'card-tw-day',
        title: '臺灣兒童節',
        subtitle: '四月四日・童玩體驗與親子歡聚',
        wrongHint: '線索一已經排除了四月四日慶祝的節日，先把臺灣兒童節排除掉吧！',
      },
      {
        id: 'card-turkey-day',
        title: '土耳其國家主權與兒童日',
        subtitle: '四月二十三日・國際兒童交流與體驗活動',
        wrongHint: '線索一同時排除了四月二十三日喔！再仔細看線索三說的日期和代表物品！',
      },
      {
        id: 'card-boys-day',
        title: '日本兒童日（男孩節）',
        subtitle: '五月五日・高掛鯉魚旗與紙頭盔',
        wrongHint: '線索二明確排除了高掛鯉魚旗的節日，看看線索三寫的是三月三日哪個節慶！',
      },
    ],
    correctCardId: 'card-girls-day',
    explanation: '精準排除另外三個節慶，三月三日與雛人形線索直指「日本女兒節（雛祭）」！',
  },
  {
    kind: 'culture_deduction',
    id: 'l05-s5-ded-turning-card',
    badgeLabel: '統整句型檔案推理',
    prompt: '根據三條統整活動二語文線索，逐一排除不符的句型卡，找出唯一答案！',
    clues: [
      '線索一：這種句型不是用來說明「原因造成結果」的因果句。',
      '線索二：它也不是把兩件同方向事情平擺在一起的並列句。',
      '線索三：它的前後分句意思相反或相對，常用「雖然……但是……」或「卻……」來連結。',
    ],
    cards: [
      {
        id: 'card-turning',
        title: '轉折句',
        subtitle: '前後意思相反或相對（雖然……但是……／卻……）',
        wrongHint: '',
      },
      {
        id: 'card-causal',
        title: '因果句',
        subtitle: '說明原因與結果（因為……所以……）',
        wrongHint: '線索一已經排除了說明原因與結果的因果句，先把因果句排除掉吧！',
      },
      {
        id: 'card-parallel',
        title: '並列句',
        subtitle: '平列兩件同方向事情（既……也……／一邊……一邊……）',
        wrongHint: '線索二排除了平擺兩件同方向事情的並列句，再看看線索三描述的關鍵特徵！',
      },
      {
        id: 'card-choice',
        title: '選擇句',
        subtitle: '在兩個選項中挑選其一（不是……就是……）',
        wrongHint: '選擇句是在幾個選項裡挑一個，不是用「雖然……但是……」表現前後意思相反相對喔！',
      },
    ],
    correctCardId: 'card-turning',
    explanation: '前後意思相反相對、搭配「雖然……但是……」或「卻……」正是統整活動二核心——「轉折句」！',
  },
];

export interface L05Stage5DecisionOption {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L05Stage5DecisionTask {
  id: string;
  badgeLabel: string;
  scenario: string;
  prompt: string;
  options: L05Stage5DecisionOption[];
  correctOptionId: string;
  explanation: string;
}

const STAGE5_DECISION_POOL: readonly L05Stage5DecisionTask[] = [
  {
    id: 'l05-s5-dec-new-classmate',
    badgeLabel: '尊重多元文化思辨',
    scenario: '班上新轉來一位曾在日本長大的同學，兒童節分享會上他帶來了自己手作的小鯉魚旗與紙頭盔介紹家鄉習俗。',
    prompt: '身為《快樂兒童日》的多元文化小主人，哪一種回應最友善又最有風度？',
    options: [
      {
        id: 'opt-welcome-learn',
        label: '專心聆聽他介紹鯉魚旗與「魚躍龍門」的祝福故事，並大方分享臺灣四月四日的童玩遊戲互相交流',
        detail: '用欣賞、傾聽與雙向分享建立跨文化友誼',
        wrongHint: '',
      },
      {
        id: 'opt-laugh-helmet',
        label: '指著紙頭盔大笑說「用報紙摺帽子好土氣」，要求他不要拿出來展示',
        detail: '嘲笑他人珍視的文化象徵，會傷害同學感情',
        wrongHint: '紙頭盔背後承載著長輩祝福孩子勇敢平安的心意，嘲笑別人的傳統很不禮貌喔！換一個友善的回應！',
      },
      {
        id: 'opt-ignore-all',
        label: '覺得反正自己只過四月四日，乾脆捂住耳朵聊天不聽他分享',
        detail: '封閉心門錯失認識世界多元文化的寶貴機會',
        wrongHint: '每個文化都藏著溫暖有趣的祝福故事，專心傾聽並互相分享才能交到更多好朋友喔！',
      },
    ],
    correctOptionId: 'opt-welcome-learn',
    explanation: '專心聆聽、欣賞背後祝福並大方分享臺灣特色，你就是最暖心的跨文化交流大使！',
  },
  {
    id: 'l05-s5-dec-exhibit-curator',
    badgeLabel: '尊重多元文化思辨',
    scenario: '學校圖書館邀請四年級設計「世界兒童日博覽牆」，希望讓低年級學弟妹一眼看懂各國節慶之美。',
    prompt: '身為小小策展長，哪一個展覽規劃最能呈現本課「分類比較＋多元尊重」精神？',
    options: [
      {
        id: 'opt-curator-compare',
        label: '用「日期、代表物品、祝福寓意」對照圖卡介紹多國兒童節，並設「世界祝福留言樹」邀請大家互相祝福',
        detail: '融合說明文分類比較策略與跨文化祝福溫度',
        wrongHint: '',
      },
      {
        id: 'opt-curator-rank',
        label: '舉辦「評分淘汰賽」，硬要投票選出哪一國的兒童節最差勁並貼上退場標籤',
        detail: '把平等多元的文化拿來貶低比較，違背尊重精神',
        wrongHint: '各國文化沒有高低優劣之分，不該用「最差勁」去貶低任何國家的傳統喔！想想更有溫度的策展方式！',
      },
      {
        id: 'opt-curator-blank',
        label: '只貼滿滿的商品廣告單，完全不介紹各國兒童節的日期、故事與祝福寓意',
        detail: '偏離博覽牆傳遞多元文化與關愛兒童的初衷',
        wrongHint: '博覽牆的目的是帶大家認識各國兒童節文化與背後心意，光貼廣告單就失去意義啦！',
      },
    ],
    correctOptionId: 'opt-curator-compare',
    explanation: '結合「分類比較對照表」與「世界祝福留言樹」，把課文閱讀策略和多元尊重完美融進校園！',
  },
  {
    id: 'l05-s5-dec-intl-penpal',
    badgeLabel: '尊重多元文化思辨',
    scenario: '班上和國外姊妹校四年級交換兒童節祝福明信片，對方來信好奇臺灣四月四日怎麼慶祝，並附上他們四月二十三日慶典照片。',
    prompt: '寫回信時，哪一種內容最能展現有禮貌又精彩的跨文化交流？',
    options: [
      {
        id: 'opt-penpal-warm',
        label: '先稱讚對方照片中充滿活力的慶典，再用轉折句寫出「雖然我們過節的日期不同，但是快樂成長的心願一樣」並介紹臺灣童玩',
        detail: '兼具真誠讚美、轉折句文采與大方文化介紹',
        wrongHint: '',
      },
      {
        id: 'opt-penpal-argue',
        label: '在信裡堅持對方四月二十三日一定記錯了，要求他們明年改成四月四日才願意當筆友',
        detail: '不尊重他國節慶傳統，強迫他人照自己習慣行事',
        wrongHint: '每個國家的兒童節日期都有自己的歷史由來，尊重差異才能讓跨國友誼長長久久喔！',
      },
      {
        id: 'opt-penpal-empty',
        label: '把對方寄來的照片揉皺丟掉，回信只寫「我不懂你們的節日」就寄出去',
        detail: '不珍惜對方心意，缺乏基本禮貌與好奇心',
        wrongHint: '姊妹校同學很用心分享他們的節日照片，我們也要用尊重與友善回信喔！',
      },
    ],
    correctOptionId: 'opt-penpal-warm',
    explanation: '先欣賞對方文化、再活學活用轉折句介紹臺灣兒童節，這封明信片滿分暖心！',
  },
  {
    id: 'l05-s5-dec-family-day',
    badgeLabel: '尊重多元文化思辨',
    scenario: '四月四日兒童節連假，爸媽問你想要怎麼度過一個既開心又有意義的「快樂兒童日」。',
    prompt: '哪一個過節計畫最呼應《快樂兒童日》「感恩陪伴、分享快樂、探索世界」的精神？',
    options: [
      {
        id: 'opt-family-meaningful',
        label: '和家人一起手作童玩或共讀世界繪本，寫一張感謝卡謝謝家人平時的關愛與期許',
        detail: '珍惜親子陪伴並回饋感恩，把祝福化作雙向暖意',
        wrongHint: '',
      },
      {
        id: 'opt-family-tantrum',
        label: '因為兒童節是我的節日，所以整天對爸媽發脾氣，堅持沒買昂貴玩具就不肯吃飯',
        detail: '把兒童節當成任性要脅的藉口，忘了節日背後的愛',
        wrongHint: '大人設立兒童節是因為疼愛並期許我們健康快樂成長，用發脾氣威脅會讓大家都不開心喔！',
      },
      {
        id: 'opt-family-screen',
        label: '把房門反鎖一整天只顧著滑手機，拒絕和家人說任何一句話',
        detail: '錯失兒童節溫馨親子互動與探索生活的樂趣',
        wrongHint: '偶爾放鬆沒關係，但把門反鎖完全不理家人就錯失了和親人共度兒童節的美好回憶喔！',
      },
    ],
    correctOptionId: 'opt-family-meaningful',
    explanation: '在快樂體驗中懂得感謝家人的愛與期許，這正是最動人的「快樂兒童日」！',
  },
];

export type L05Stage5NewTask = CausalDominoQuestion | ContradictionCourtQuestion;
export type L05Stage5ClassicTask = L05Stage5MythTask | L05Stage5DeductionTask;

export interface Mandarin4bL05Stage5DynamicRound {
  signature: string;
  newKind: CausalThinkingGameKind;
  newTask: L05Stage5NewTask;
  classicTask: L05Stage5ClassicTask;
  decisionTask: L05Stage5DecisionTask;
}

export function generateMandarin4bL05Stage5Round(
  rng: Mandarin4bL05RngFn = Math.random,
  options?: CausalStage5PoolOptions & {
    excludeSignatures?: ReadonlySet<string>;
    storage?: DeckStorageAdapter;
  }
): Mandarin4bL05Stage5DynamicRound {
  const { newKind, classicSlot } = pickNextCausalPoolKinds(rng, options);
  const excluded = options?.excludeSignatures ?? options?.prevSignatures;

  let newTask: L05Stage5NewTask;
  if (newKind === 'causal_domino') {
    const candidates = STAGE5_DOMINO_TEMPLATES.filter((t) => !excluded?.has(`cd:${t.templateId}`));
    const pool = candidates.length > 0 ? candidates : STAGE5_DOMINO_TEMPLATES;
    const [tpl] = drawFreshItems({
      deckKey: 'mandarin-4b-l05-s5-domino',
      pool,
      getId: (t) => t.templateId,
      count: 1,
      rng,
      storage: options?.storage,
      semesterId: 'g4s2',
    });
    newTask = buildShuffledCausalDominoQuestion({
      id: `md-4b-l05-cd-${tpl.templateId}`,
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
      deckKey: 'mandarin-4b-l05-s5-court',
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
      id: `md-4b-l05-cc-${tpl.templateId}`,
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

  let classicTask: L05Stage5ClassicTask;
  if (classicSlot === 'detective') {
    const [raw] = drawFreshItems({
      deckKey: 'mandarin-4b-l05-s5-myth',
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
      deckKey: 'mandarin-4b-l05-s5-deduction',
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
    deckKey: 'mandarin-4b-l05-s5-decision',
    pool: STAGE5_DECISION_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    storage: options?.storage,
    semesterId: 'g4s2',
  });
  const decisionTask: L05Stage5DecisionTask = {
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

export function evaluateL05Stage5Myth(
  task: L05Stage5MythTask,
  verdict: 'correct' | 'wrong' | null,
  selectedReasonId: string | null
): Mandarin4bL05EvalResult {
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
        '停下來想想《快樂兒童日》的多元文化與語文規律——這段說法真的合理嗎？換個判斷再挑理由喔！',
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
    feedback: picked?.wrongHint || '這句理由稍微偏離事實，再仔細讀讀另外兩個理由喔！',
  };
}

export function evaluateL05Stage5Deduction(
  task: L05Stage5DeductionTask,
  selectedCardId: string | null
): Mandarin4bL05EvalResult {
  if (!selectedCardId) {
    return {
      passed: false,
      feedback: '請先善用「排除」或直接點選唯一符合全部線索的檔案卡，再按下送出！',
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
  };
}

export function evaluateL05Stage5Decision(
  task: L05Stage5DecisionTask,
  selectedOptionId: string | null
): Mandarin4bL05EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一個最能展現尊重多元節慶文化精神的行動方案喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `交流滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '想想看哪一種做法能展現對不同文化的好奇、傾聽與尊重喔！',
  };
}

/** 匯出題庫常數供壓力測試、題庫倍率檢核與防破梗合規掃描 */
export const MANDARIN_4B_L05_STAGE5_COURT_TEMPLATES_FOR_AUDIT = STAGE5_COURT_TEMPLATES;
export const MANDARIN_4B_L05_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT = STAGE5_DOMINO_TEMPLATES;
export const MANDARIN_4B_L05_POOL_SIZES = {
  stage1: STAGE1_COMPONENT_POOL.length + STAGE1_POLYPHONE_POOL.length + STAGE1_SIMILAR_POOL.length,
  stage2: STAGE2_CONTEXT_POOL.length + STAGE2_MISUSE_POOL.length,
  stage3: STAGE3_CULTURE_POOL.length,
  stage4: STAGE4_TURNING_POOL.length + STAGE4_STRUCTURE_POOL.length,
  stage5Domino: STAGE5_DOMINO_TEMPLATES.length,
  stage5Court: STAGE5_COURT_TEMPLATES.length,
  stage5Myth: STAGE5_MYTH_POOL.length,
  stage5Deduction: STAGE5_DEDUCTION_POOL.length,
  stage5Decision: STAGE5_DECISION_POOL.length,
} as const;
