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
 * 翰林四上國語第 7 課《松鼠先生的麵包》（作者：林哲璋）純邏輯引擎
 *
 * - 零 React 相依、零瀏覽器 API、零 TTS 語音依賴
 * - 全 5 關受控隨機出題、防原序洗牌與統一答錯診斷回饋：
 *   1. 第一次答錯絕不公布正確答案
 *   2. 保留孩子原本選擇以便對照修正
 *   3. 即時回傳對應選項的針對性語文／部件／脈絡線索
 *   4. 零負面紅叉與零斜線分數寫法
 */

export type MandarinRngFn = () => number;

export function createSeededMandarinRng(seed: number): MandarinRngFn {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleMandarinItems<T>(items: readonly T[], rng: MandarinRngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 防原序洗牌：長度 >= 2 時保證結果順序嚴格不等於輸入順序；
 * 若極端 RNG 連續 24 次皆回到原序，則採確定性左旋 1 格保底。
 */
export function shuffleOptionsAntiOrigin<T extends { id: string }>(
  items: readonly T[],
  rng: MandarinRngFn
): T[] {
  if (items.length <= 1) return [...items];
  const origIds = items.map((item) => item.id);
  for (let attempt = 0; attempt < 24; attempt++) {
    const candidate = shuffleMandarinItems(items, rng);
    const sameAsOriginal = candidate.every((item, idx) => item.id === origIds[idx]);
    if (!sameAsOriginal) {
      return candidate;
    }
  }
  return [...items.slice(1), items[0]];
}

export function pickDistinctBySignature<T>(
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
 * 第 1 關｜部件＆多音字烘焙坊（欠／攵 造字推理、形近字、多音字）
 * ========================================================================== */

export type Stage1Category = 'radical' | 'confusable' | 'polyphone';

export interface Stage1Option {
  readonly id: string;
  readonly label: string;
  readonly sublabel: string;
  readonly isCorrect: boolean;
  /** 答錯時給此選項的針對性線索（嚴禁洩露正確選項文字或 ID） */
  readonly wrongHint: string;
}

export interface Stage1Question {
  readonly id: string;
  readonly category: Stage1Category;
  readonly categoryLabel: string;
  /** 醒目標記焦點字或語詞（例如「吹」「度」「禁」） */
  readonly focusBadge: string;
  /** 帶空格或強調字的生活例句 */
  readonly sentence: string;
  /** 簡短提問 */
  readonly prompt: string;
  readonly options: readonly Stage1Option[];
  readonly explanation: string;
}

export interface Stage1Round {
  readonly signature: string;
  readonly questions: readonly Stage1Question[];
}

export interface Stage1EvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'empty' | 'wrong_option' | 'solved';
  readonly feedback: string;
}

const STAGE1_RADICAL_BANK: readonly Stage1Question[] = [
  {
    id: 's1-rad-chui',
    category: 'radical',
    categoryLabel: '部件造字推理',
    focusBadge: '口 ＋ 【？】 ＝ 吹',
    sentence: '剛出爐的麵包熱騰騰的，狗先生張開嘴巴輕輕「吹」涼它。',
    prompt: '想想看「吹」字跟哪一種身體動作有關？右邊應該拼上哪個部件？',
    options: [
      {
        id: 'qian',
        label: '欠',
        sublabel: '張口出氣（嘴巴動作）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'pu',
        label: '攵',
        sublabel: '手持器物（手部動作）',
        isCorrect: false,
        wrongHint: '想想看「吹」是用嘴巴吐氣，還是用手拿工具敲打動作呢？',
      },
      {
        id: 'jian',
        label: '見',
        sublabel: '睜眼觀看（眼睛動作）',
        isCorrect: false,
        wrongHint: '「見」和眼睛看東西有關喔！再讀一次例句，狗先生是用哪個部位把麵包弄涼的？',
      },
    ],
    explanation: '「吹」是用嘴巴張口吐氣，所以右邊搭配表示張口出氣的部件「欠」！',
  },
  {
    id: 's1-rad-ge',
    category: 'radical',
    categoryLabel: '部件造字推理',
    focusBadge: '哥 ＋ 【？】 ＝ 歌',
    sentence: '海鹽麵包大獲好評，森林裡的動物開心地唱「歌」慶祝。',
    prompt: '「歌」和張大嘴巴唱出聲音有關，右邊應該搭配哪個部件？',
    options: [
      {
        id: 'qian',
        label: '欠',
        sublabel: '張口出氣（發聲動作）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'pu',
        label: '攵',
        sublabel: '手持器物（手部動作）',
        isCorrect: false,
        wrongHint: '「攵」代表手裡拿著工具做動作；「唱歌」主要是用嘴巴發聲，再想一想！',
      },
      {
        id: 'ye',
        label: '頁',
        sublabel: '人頭面貌（頭部部位）',
        isCorrect: false,
        wrongHint: '「頁」常出現在跟頭或臉有關的字（如顏、頂），「唱歌」主要是張口出聲喔！',
      },
    ],
    explanation: '「歌」是張開嘴巴吐氣發聲，因此右邊是代表張口出氣的「欠」！',
  },
  {
    id: 's1-rad-huan',
    category: 'radical',
    categoryLabel: '部件造字推理',
    focusBadge: '雚 ＋ 【？】 ＝ 歡',
    sentence: '大家品嘗到鹹甜適中的麵包，忍不住開心「歡」呼起來。',
    prompt: '「歡」原本描繪開懷張嘴大笑的模樣，右邊是哪個部件？',
    options: [
      {
        id: 'qian',
        label: '欠',
        sublabel: '張口出氣（喜悅發聲）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'pu',
        label: '攵',
        sublabel: '手持器物（手部動作）',
        isCorrect: false,
        wrongHint: '「攵」跟手拿器物整理或敲打有關，歡呼大笑可是跟張開嘴巴有關喔！',
      },
      {
        id: 'li',
        label: '力',
        sublabel: '使出力氣（肌肉施力）',
        isCorrect: false,
        wrongHint: '「力」強調用力搬運或勞動，想想看開懷歡笑時嘴巴會做什麼動作？',
      },
    ],
    explanation: '「歡」描繪人高興得張口呼喊大笑，所以右邊配的是「欠」！',
  },
  {
    id: 's1-rad-ou',
    category: 'radical',
    categoryLabel: '部件造字推理',
    focusBadge: '區 ＋ 【？】 ＝ 歐',
    sentence: '松鼠先生把香氣撲鼻的招牌吐司取名為「歐」式森林麵包。',
    prompt: '「歐」字古時候與張口吟唱有關，它的右邊部件是哪一個？',
    options: [
      {
        id: 'qian',
        label: '欠',
        sublabel: '張口出氣（嘴巴發聲）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'pu',
        label: '攵',
        sublabel: '手持器物（手部動作）',
        isCorrect: false,
        wrongHint: '「歐」原本和張開嘴巴吟唱有關，不是用手拿工具的「攵」喔！',
      },
      {
        id: 'dao',
        label: '刂',
        sublabel: '刀刃切割（刀具動作）',
        isCorrect: false,
        wrongHint: '「刂」與刀子切割有關，題目已經提示跟「張口吟唱」有關囉！',
      },
    ],
    explanation: '「歐」本義與張口吟唱有關，和「歌、吹、歡」一樣右邊都是「欠」部！',
  },
  {
    id: 's1-rad-shou',
    category: 'radical',
    categoryLabel: '部件造字推理',
    focusBadge: '丩 ＋ 【？】 ＝ 收',
    sentence: '烘焙屋打烊前，松鼠先生動手把烤盤和麵粉袋「收」拾整齊。',
    prompt: '「收」是用手拿工具整理歸位，右邊應該是哪一個部件？',
    options: [
      {
        id: 'pu',
        label: '攵',
        sublabel: '手持器物（手部動作）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'qian',
        label: '欠',
        sublabel: '張口出氣（嘴巴動作）',
        isCorrect: false,
        wrongHint: '收拾烤盤是用「手」動作，不是用嘴巴吹氣喔！看看哪個部件代表手持器物！',
      },
      {
        id: 'jian',
        label: '見',
        sublabel: '睜眼觀看（眼睛動作）',
        isCorrect: false,
        wrongHint: '只有眼睛看沒辦法把烤盤收進櫃子喔！再找找代表「手部動作」的部件！',
      },
    ],
    explanation: '「收」代表動手整理、取回，因此右邊是表示手持器物動作的「攵」！',
  },
  {
    id: 's1-rad-qi',
    category: 'radical',
    categoryLabel: '部件造字推理',
    focusBadge: '戶口 ＋ 【？】 ＝ 啟',
    sentence: '松鼠先生在樹幹貼出試吃「啟」事，也推開門迎接第一批客人。',
    prompt: '「啟」本義是用手推開門戶（戶），右邊搭配哪一個部件？',
    options: [
      {
        id: 'pu',
        label: '攵',
        sublabel: '手持器物（手部動作）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'qian',
        label: '欠',
        sublabel: '張口出氣（嘴巴動作）',
        isCorrect: false,
        wrongHint: '「欠」是張口吐氣；「啟」字描繪用手開啟門戶，再對照一下各部件的意思！',
      },
      {
        id: 'ye',
        label: '頁',
        sublabel: '人頭面貌（頭部部位）',
        isCorrect: false,
        wrongHint: '「頁」和頭部有關，不是推開門的手部動作喔！再看一次另外兩個選項！',
      },
    ],
    explanation: '「啟」左有門戶、右配表示手部動作的「攵」，合起來就是開啟、公告的意思！',
  },
  {
    id: 's1-rad-jiao',
    category: 'radical',
    categoryLabel: '部件造字推理',
    focusBadge: '孝 ＋ 【？】 ＝ 教',
    sentence: '貓小姐耐心「教」松鼠先生把麵團揉得既均勻又香軟。',
    prompt: '「教」古字描繪老師手持教具指導學生，右邊是哪一個部件？',
    options: [
      {
        id: 'pu',
        label: '攵',
        sublabel: '手持器物（引導動作）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'qian',
        label: '欠',
        sublabel: '張口出氣（嘴巴動作）',
        isCorrect: false,
        wrongHint: '雖然教學會說話，但「教」的造字本義是「手拿教具引導」喔！再挑挑看！',
      },
      {
        id: 'li',
        label: '力',
        sublabel: '使出力氣（肌肉施力）',
        isCorrect: false,
        wrongHint: '教導不是單純比力氣，而是手持教具耐心地引導示範喔！',
      },
    ],
    explanation: '「教」右邊的「攵」代表手拿器物引導示範，和「收、啟、改」屬於同一組部件！',
  },
  {
    id: 's1-rad-gai',
    category: 'radical',
    categoryLabel: '部件造字推理',
    focusBadge: '己 ＋ 【？】 ＝ 改',
    sentence: '松鼠先生從失敗中學習，動手「改」良食譜加入一點鹽巴。',
    prompt: '「改」本義是用手拿工具修正調整，右邊應該是哪個部件？',
    options: [
      {
        id: 'pu',
        label: '攵',
        sublabel: '手持器物（修正動作）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'qian',
        label: '欠',
        sublabel: '張口出氣（嘴巴動作）',
        isCorrect: false,
        wrongHint: '改良配方需要動手修正調整，不是張嘴吹氣的「欠」喔！',
      },
      {
        id: 'jian',
        label: '見',
        sublabel: '睜眼觀看（眼睛動作）',
        isCorrect: false,
        wrongHint: '「見」只表示看見，還沒有動手修正調整，再看看哪個部件代表手部動作！',
      },
    ],
    explanation: '「改」代表動手修正使之更好，所以右邊使用代表手持器物動作的「攵」！',
  },
];

const STAGE1_CONFUSABLE_BANK: readonly Stage1Question[] = [
  {
    id: 's1-conf-du-temp',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '度 ／ 渡',
    sentence: '烤爐的溫【？】太高，才讓松鼠先生第一盤麵包烤得焦黑。',
    prompt: '依照句子的意思，空格裡應該填入哪一個字？',
    options: [
      {
        id: 'du-degree',
        label: '度',
        sublabel: '程度、標準（如溫度、態度）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'du-ferry',
        label: '渡',
        sublabel: '過河、越過水面（氵部）',
        isCorrect: false,
        wrongHint: '「渡」左邊有三點水（氵），通常跟乘船過河有關喔！這裡講的是烤爐冷熱程度！',
      },
      {
        id: 'xi-seat',
        label: '席',
        sublabel: '座位、草蓆（巾部）',
        isCorrect: false,
        wrongHint: '「席」跟座位或草蓆有關（如出席、草蓆），想想看「溫＿」是指冷熱標準喔！',
      },
    ],
    explanation: '「溫度」表示冷熱的程度，不涉及過河涉水，所以不加三點水，寫作「度」！',
  },
  {
    id: 's1-conf-du-river',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '度 ／ 渡',
    sentence: '小動物們搭著木筏【？】過清澈的小河，趕來買熱騰騰的麵包。',
    prompt: '句子裡「搭木筏過河」跟水有關，空格裡應該選哪一個字？',
    options: [
      {
        id: 'du-ferry',
        label: '渡',
        sublabel: '過河、乘船越水（氵部）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'du-degree',
        label: '度',
        sublabel: '程度、經過時間（广部）',
        isCorrect: false,
        wrongHint: '「搭木筏過小河」和「水」緊密相關！找找看哪一個字旁邊有三點水（氵）！',
      },
      {
        id: 'bo-wave',
        label: '波',
        sublabel: '水波、浪花（如波浪）',
        isCorrect: false,
        wrongHint: '「波」雖然也有三點水，但指的是水波浪花，沒有「橫越過河」的意思喔！',
      },
    ],
    explanation: '搭船或木筏橫越河川和水有關，所以「渡過小河、渡船」要有三點水「渡」！',
  },
  {
    id: 's1-conf-zheng-recruit',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '徵 ／ 微',
    sentence: '麵包店貼出【？】求學徒的啟事，想找一位熱愛烘焙的幫手。',
    prompt: '要「公開召募」新夥伴，空格裡應該選哪一個字？',
    options: [
      {
        id: 'zheng',
        label: '徵',
        sublabel: '召募、尋求（如徵才、特徵）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'wei',
        label: '微',
        sublabel: '細小、輕輕的（如微風、微笑）',
        isCorrect: false,
        wrongHint: '「微」是細小、輕微的意思（像微風、微笑）；這裡是要公開「召募」學徒喔！',
      },
      {
        id: 'hui',
        label: '徽',
        sublabel: '標誌、榮譽章（如校徽、徽章）',
        isCorrect: false,
        wrongHint: '「徽」是代表標誌的徽章，不是公開召募人手的意思喔！再比較字形中間！',
      },
    ],
    explanation: '「徵求、徵才」中間是「山＋一＋王」，代表公開召募或顯露的跡象！',
  },
  {
    id: 's1-conf-wei-breeze',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '徵 ／ 微',
    sentence: '清晨的【？】風吹過麵包樹，把剛出爐的麵包香氣送到森林各處。',
    prompt: '形容「輕輕吹拂、細小柔和」的風，應該選哪一個字？',
    options: [
      {
        id: 'wei',
        label: '微',
        sublabel: '細小、柔和（如微風、微笑）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'zheng',
        label: '徵',
        sublabel: '召募、跡象（如徵求、特徵）',
        isCorrect: false,
        wrongHint: '「徵」常用於徵才、特徵；形容輕柔細小的風要找中間有「山＋一＋几」的那個字喔！',
      },
      {
        id: 'hui',
        label: '徽',
        sublabel: '標誌、榮譽章（如徽章）',
        isCorrect: false,
        wrongHint: '「徽」是用在徽章、國徽的字，不是用來形容輕輕吹的風喔！',
      },
    ],
    explanation: '「微風、微笑」的「微」表示細小輕柔，字形中間是「山＋一＋几」，別和「徵」搞混！',
  },
  {
    id: 's1-conf-ji-tap',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '擊 ／ 繫',
    sentence: '狗先生拿木杓輕輕敲【？】烤盤邊緣，提醒大家試吃時間到了。',
    prompt: '表示「用手敲打、拍打」的動作，應該填入哪一個字？',
    options: [
      {
        id: 'ji',
        label: '擊',
        sublabel: '敲打、碰撞（下面有「手」）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'xi',
        label: '繫',
        sublabel: '綁住、連結（下面有「糸」）',
        isCorrect: false,
        wrongHint: '「繫」下面有絲線的「糸」部，跟綁帶子或聯繫有關；這裡是「敲打」的動作喔！',
      },
      {
        id: 'fan',
        label: '繁',
        sublabel: '眾多、複雜（如繁星）',
        isCorrect: false,
        wrongHint: '「繁」是指多而茂盛（如繁花、繁多），不是敲打烤盤的動作喔！',
      },
    ],
    explanation: '「敲擊、打擊」是手部敲打碰撞的動作，所以字形下方是「手」部的「擊」！',
  },
  {
    id: 's1-conf-xi-tie',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '擊 ／ 繫',
    sentence: '揉麵團前，松鼠先生仔細把廚師圍裙的帶子【？】緊，免得滑落。',
    prompt: '表示「用線繩綁住、連結起來」，應該選哪一個字？',
    options: [
      {
        id: 'xi',
        label: '繫',
        sublabel: '綁住、連結（下面有「糸」）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'ji',
        label: '擊',
        sublabel: '敲打、碰撞（下面有「手」）',
        isCorrect: false,
        wrongHint: '「擊」是敲打的意思，圍裙帶子是用「繩線」綁緊，找找下方有絲線（糸部）的字！',
      },
      {
        id: 'fan',
        label: '繁',
        sublabel: '眾多、複雜（如繁忙）',
        isCorrect: false,
        wrongHint: '「繁」雖然下方也有「糸」，但意思是數量眾多，不是把帶子綁起來喔！',
      },
    ],
    explanation: '把帶子或鞋帶綁起來和繩線有關，所以「繫圍裙、聯繫」下方是絲線部首「糸」的「繫」！',
  },
  {
    id: 's1-conf-kao-bake',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '烤 ／ 考',
    sentence: '松鼠先生每天清晨準時點燃紅磚爐火烘【？】麵包，讓整棵大樹飄滿香氣。',
    prompt: '表示「用火加熱把食物弄熟」，空格裡應該填入哪一個字？',
    options: [
      {
        id: 'kao-bake',
        label: '烤',
        sublabel: '用火烘熟（火部，如烤麵包、烤爐）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kao-test',
        label: '考',
        sublabel: '測驗、查核（老部，如考試、考驗）',
        isCorrect: false,
        wrongHint: '「考」是用在考試、思考的字，沒有「火」部喔！把生麵團加熱變熟需要哪個部首？',
      },
      {
        id: 'kao-cuff',
        label: '拷',
        sublabel: '拍打、拷貝（手部，如拷打、拷貝）',
        isCorrect: false,
        wrongHint: '「拷」左邊是提手旁（扌），和紅磚爐裡用火加熱烘熟食物無關喔！',
      },
    ],
    explanation: '烘熟麵包需要用到爐火，所以「烘烤、烤爐」左邊必須加上火部，寫作「烤」！',
  },
  {
    id: 's1-conf-kao-test',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '烤 ／ 考',
    sentence: '面對一次次失敗與朋友的真實建議，松鼠先生勇敢通過了烘焙路上的【？】驗。',
    prompt: '表示「檢驗、測試能力與毅力」，應該填入哪一個字？',
    options: [
      {
        id: 'kao-test',
        label: '考',
        sublabel: '檢驗、思考（如考驗、考試、思考）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'kao-bake',
        label: '烤',
        sublabel: '用火烘熟（火部，如烤麵包、烘烤）',
        isCorrect: false,
        wrongHint: '「烤」左邊有火部，專門用來烘食物喔！這裡說的是面對困難的測驗與磨練！',
      },
      {
        id: 'kao-cuff',
        label: '拷',
        sublabel: '拷問、拷貝（手部）',
        isCorrect: false,
        wrongHint: '「拷」是手部，常用於拷問或拷貝，和「測驗、磨練」的意思不同喔！',
      },
    ],
    explanation: '「考驗、思考」表示查核與測驗，不涉及用火烘熟食物，所以不加火部，寫作「考」！',
  },
];

const STAGE1_POLYPHONE_BANK: readonly Stage1Question[] = [
  {
    id: 's1-poly-jin1',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '情不自「禁」',
    sentence: '第一批沒烤焦的麵包終於出爐，松鼠先生情不自「禁」流下眼淚。',
    prompt: '在這裡「禁」表示「忍不住、承受」，應該唸哪一個讀音？',
    options: [
      {
        id: 'jin1',
        label: 'ㄐㄧㄣ',
        sublabel: '忍住、承受（情不自禁、禁得起）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'jin4',
        label: 'ㄐㄧㄣˋ',
        sublabel: '不准、阻止（禁止、嚴禁）',
        isCorrect: false,
        wrongHint: '唸四聲「ㄐㄧㄣˋ」通常是「不准、禁止」喔！這裡是控制不住、忍不住流淚，再讀讀看！',
      },
      {
        id: 'jing1',
        label: 'ㄐㄧㄥ',
        sublabel: '驚訝（不是「禁」的讀音）',
        isCorrect: false,
        wrongHint: '「禁」的韻母是「ㄣ」不是「ㄥ」喔！再從「忍住」和「不准」兩個意思裡推理！',
      },
    ],
    explanation: '「禁」表示忍受、承受時唸一聲「ㄐㄧㄣ」，例如情不自禁、禁得起考驗！',
  },
  {
    id: 's1-poly-jin4',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '「禁」止觸碰',
    sentence: '剛熄火的紅磚烤爐非常燙，旁邊掛著「『禁』止徒手觸碰」的木牌。',
    prompt: '在這裡「禁」表示「不准、阻止」，應該唸哪一個讀音？',
    options: [
      {
        id: 'jin4',
        label: 'ㄐㄧㄣˋ',
        sublabel: '不准、阻止（禁止、禁區）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'jin1',
        label: 'ㄐㄧㄣ',
        sublabel: '忍住、承受（情不自禁）',
        isCorrect: false,
        wrongHint: '一聲「ㄐㄧㄣ」是「承受、忍不住」的意思；木牌是要「不准大家亂摸」喔！',
      },
      {
        id: 'jing4',
        label: 'ㄐㄧㄥˋ',
        sublabel: '安靜（不是「禁」的讀音）',
        isCorrect: false,
        wrongHint: '小心韻母別看錯！「禁」不唸「ㄐㄧㄥˋ」，想想看「不准觸碰」該唸一聲還是四聲？',
      },
    ],
    explanation: '「禁」表示制止、不准許時唸四聲「ㄐㄧㄣˋ」，例如禁止、嚴禁、禁區！',
  },
  {
    id: 's1-poly-jiao1',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '「教」揉麵團',
    sentence: '熱心的貓小姐站在木桌旁，一步一步「教」松鼠先生揉麵團。',
    prompt: '這裡的「教」表示「把技巧親手傳授給別人」，應該唸哪一個讀音？',
    options: [
      {
        id: 'jiao1',
        label: 'ㄐㄧㄠ',
        sublabel: '傳授技能（教揉麵、教書）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'jiao4',
        label: 'ㄐㄧㄠˋ',
        sublabel: '教育場所或詞彙（教室、請教）',
        isCorrect: false,
        wrongHint: '唸四聲「ㄐㄧㄠˋ」多用在「教室、教育、請教」等詞；單獨當動詞「傳授技巧」時唸幾聲呢？',
      },
      {
        id: 'jiao3',
        label: 'ㄐㄧㄠˇ',
        sublabel: '攪拌（不是「教」的讀音）',
        isCorrect: false,
        wrongHint: '「教」沒有三聲讀音喔！回想平常說「老師＿我們畫畫」怎麼唸？',
      },
    ],
    explanation: '當動詞表示把技能知識傳授給別人（如教揉麵、教游泳）時，「教」唸一聲「ㄐㄧㄠ」！',
  },
  {
    id: 's1-poly-jiao4',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '虛心請「教」',
    sentence: '烤焦麵包後，松鼠先生沒有生氣，反而虛心向森林朋友請「教」。',
    prompt: '在「請教、教室、教訓」這類語詞裡，「教」應該唸哪一個讀音？',
    options: [
      {
        id: 'jiao4',
        label: 'ㄐㄧㄠˋ',
        sublabel: '指導、教育（請教、教室、教導）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'jiao1',
        label: 'ㄐㄧㄠ',
        sublabel: '親手傳授動作（教唱歌、教書）',
        isCorrect: false,
        wrongHint: '「一聲 ㄐㄧㄠ」是動詞「教導某件事」；試著把「請教」唸出來，感受尾音是幾聲！',
      },
      {
        id: 'jiao3',
        label: 'ㄐㄧㄠˇ',
        sublabel: '比較（不是「教」的讀音）',
        isCorrect: false,
        wrongHint: '「教」沒有三聲讀音喔！再唸一次「請教、教室」，從一聲與四聲中判斷！',
      },
    ],
    explanation: '在「請教、教導、教室」等詞彙中，「教」唸四聲「ㄐㄧㄠˋ」！',
  },
  {
    id: 's1-poly-tiao2',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '必要的「調」味',
    sentence: '松鼠先生在筆記寫下感悟：原來失敗也是讓麵包更美味的必要「調」味。',
    prompt: '這裡的「調」表示「搭配調和滋味」，應該唸哪一個讀音？',
    options: [
      {
        id: 'tiao2',
        label: 'ㄊㄧㄠˊ',
        sublabel: '搭配調和、調整（調味、調和、調整）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'diao4',
        label: 'ㄉㄧㄠˋ',
        sublabel: '曲調、語調或調動（曲調、調查）',
        isCorrect: false,
        wrongHint: '四聲「ㄉㄧㄠˋ」常用在曲調、語調或調查；把鹹甜滋味均勻混合搭配時唸哪個音呢？',
      },
      {
        id: 'tiao3',
        label: 'ㄊㄧㄠˇ',
        sublabel: '挑選（不是「調」的讀音）',
        isCorrect: false,
        wrongHint: '「調」沒有三聲讀音喔！想想平常說「＿味料、＿整火候」時怎麼唸！',
      },
    ],
    explanation: '表示混合搭配或使之適中時，「調」唸二聲「ㄊㄧㄠˊ」（如調味、調整、調和）！',
  },
  {
    id: 's1-poly-diao4',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '輕快曲「調」',
    sentence: '海鹽麵包大賣後，森林動物排隊買麵包時，口中哼著輕快的曲「調」。',
    prompt: '這裡的「調」表示「音樂旋律或說話腔調」，應該唸哪一個讀音？',
    options: [
      {
        id: 'diao4',
        label: 'ㄉㄧㄠˋ',
        sublabel: '旋律、語氣、查核（曲調、語調、調查）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'tiao2',
        label: 'ㄊㄧㄠˊ',
        sublabel: '混合調整（調味、調和、調整）',
        isCorrect: false,
        wrongHint: '二聲「ㄊㄧㄠˊ」多用於調味、調整；形容唱歌的旋律或說話腔＿要唸哪個音？',
      },
      {
        id: 'diao3',
        label: 'ㄉㄧㄠˇ',
        sublabel: '不是「調」的標準讀音',
        isCorrect: false,
        wrongHint: '「調」只有二聲和四聲兩種讀音喔！念念看「曲＿、語＿」感受聲母與聲調！',
      },
    ],
    explanation: '表示音樂旋律、說話腔調或查核調動時，「調」唸四聲「ㄉㄧㄠˋ」（如曲調、語調、調查）！',
  },
];

export const STAGE1_QUESTION_BANK: readonly Stage1Question[] = [
  ...STAGE1_RADICAL_BANK,
  ...STAGE1_CONFUSABLE_BANK,
  ...STAGE1_POLYPHONE_BANK,
];

/**
 * 產出第 1 關一輪 4 題（必涵蓋欠／攵部件、形近字、多音字三大類，加上第 4 題多元強化）
 */
export function generateStage1Round(
  rng: MandarinRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): Stage1Round {
  return generateFreshProcedural<Stage1Round>({
    deckKey: 'mandarin-4a-l07:stage1:round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    getSignature: (round) => round.signature,
    generator: () => {
      const prevRoundIds = new Set(
        (getDeckSnapshot('mandarin-4a-l07:stage1:round')?.lastRoundIds ?? []).flatMap((sig) =>
          sig.split('|')
        )
      );
      const freshRad = STAGE1_RADICAL_BANK.filter((q) => !prevRoundIds.has(q.id));
      const freshConf = STAGE1_CONFUSABLE_BANK.filter((q) => !prevRoundIds.has(q.id));
      const freshPoly = STAGE1_POLYPHONE_BANK.filter((q) => !prevRoundIds.has(q.id));

      const [pickedRadical] = drawFreshItems({
        deckKey: 'mandarin-4a-l07:stage1:radical',
        pool: freshRad.length > 0 ? freshRad : STAGE1_RADICAL_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });
      const [pickedConfusable] = drawFreshItems({
        deckKey: 'mandarin-4a-l07:stage1:confusable',
        pool: freshConf.length > 0 ? freshConf : STAGE1_CONFUSABLE_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });
      const [pickedPolyphone] = drawFreshItems({
        deckKey: 'mandarin-4a-l07:stage1:polyphone',
        pool: freshPoly.length > 0 ? freshPoly : STAGE1_POLYPHONE_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });

      const pickedRadAns = pickedRadical.options.find((o) => o.isCorrect)?.id;
      const extraPoolAll = [
        ...STAGE1_RADICAL_BANK.filter((q) => {
          if (q.id === pickedRadical.id) return false;
          const curAns = q.options.find((o) => o.isCorrect)?.id;
          return curAns !== pickedRadAns;
        }),
        ...STAGE1_CONFUSABLE_BANK.filter(
          (q) => q.id !== pickedConfusable.id && q.focusBadge !== pickedConfusable.focusBadge
        ),
        ...STAGE1_POLYPHONE_BANK.filter(
          (q) => q.id !== pickedPolyphone.id && q.focusBadge !== pickedPolyphone.focusBadge
        ),
      ];
      const extraPoolFresh = extraPoolAll.filter((q) => !prevRoundIds.has(q.id));
      const [extra] = drawFreshItems({
        deckKey: 'mandarin-4a-l07:stage1:extra',
        pool: extraPoolFresh.length > 0 ? extraPoolFresh : extraPoolAll,
        getId: (q) => q.id,
        count: 1,
        rng,
      });

      const chosen = shuffleMandarinItems(
        [pickedRadical, pickedConfusable, pickedPolyphone, extra ?? STAGE1_RADICAL_BANK[1]],
        rng
      ).map((q) => ({
        ...q,
        options: shuffleOptionsAntiOrigin(q.options, rng),
      }));

      const signature = chosen.map((q) => q.id).join('|');
      return { signature, questions: chosen };
    },
  })[0];
}

export function evaluateStage1Answer(
  question: Stage1Question,
  selectedOptionId: string | null
): Stage1EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先點選一張你推理出的選項卡，再按「送出推理」檢查喔！',
    };
  }
  const chosen = question.options.find((o) => o.id === selectedOptionId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請從畫面上點選一張選項卡再送出喔！',
    };
  }
  if (chosen.isCorrect) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `推理成功！${question.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

/* ============================================================================
 * 第 2 關｜「如」字成語調味台（情境選詞 ＋ 抓誤用句，完整 8 組語詞）
 * ========================================================================== */

export type IdiomId =
  | 'lei_ru_yu_xia'
  | 'dui_ji_ru_shan'
  | 'hui_han_ru_yu'
  | 'qi_chuan_ru_niu'
  | 'dan_xiao_ru_shu'
  | 'dao_bei_ru_liu'
  | 'yi_ru_fan_zhang'
  | 'bao_tiao_ru_lei';

export interface IdiomEntry {
  readonly id: IdiomId;
  readonly text: string;
  readonly meaning: string;
  readonly jarColor: string;
}

export const IDIOM_DICTIONARY: Record<IdiomId, IdiomEntry> = {
  lei_ru_yu_xia: {
    id: 'lei_ru_yu_xia',
    text: '淚如雨下',
    meaning: '眼淚像大雨般流個不停，形容非常感動或傷心',
    jarColor: '#0284c7',
  },
  dui_ji_ru_shan: {
    id: 'dui_ji_ru_shan',
    text: '堆積如山',
    meaning: '東西堆疊得像山一樣高，形容數量非常多',
    jarColor: '#b45309',
  },
  hui_han_ru_yu: {
    id: 'hui_han_ru_yu',
    text: '揮汗如雨',
    meaning: '汗水灑落像下雨一樣，形容工作或運動非常炎熱辛勞',
    jarColor: '#ea580c',
  },
  qi_chuan_ru_niu: {
    id: 'qi_chuan_ru_niu',
    text: '氣喘如牛',
    meaning: '呼吸急促沉重像耕牛一樣，形容跑累或費力後喘不過氣',
    jarColor: '#0f766e',
  },
  dan_xiao_ru_shu: {
    id: 'dan_xiao_ru_shu',
    text: '膽小如鼠',
    meaning: '膽子像小老鼠一樣小，形容非常膽怯怕事',
    jarColor: '#6d28d9',
  },
  dao_bei_ru_liu: {
    id: 'dao_bei_ru_liu',
    text: '倒背如流',
    meaning: '連倒過來背都很流暢，形容對文章內容記背得非常熟練',
    jarColor: '#2563eb',
  },
  yi_ru_fan_zhang: {
    id: 'yi_ru_fan_zhang',
    text: '易如反掌',
    meaning: '像翻轉手掌一樣輕鬆，形容事情非常容易做到',
    jarColor: '#15803d',
  },
  bao_tiao_ru_lei: {
    id: 'bao_tiao_ru_lei',
    text: '暴跳如雷',
    meaning: '生氣得像打雷般大發脾氣，形容非常憤怒',
    jarColor: '#be123c',
  },
};

export interface Stage2ChoiceOption {
  readonly id: string;
  readonly idiomId: IdiomId;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface Stage2FillQuestion {
  readonly kind: 'fill_context';
  readonly id: string;
  readonly targetIdiomId: IdiomId;
  readonly scenario: string;
  readonly options: readonly Stage2ChoiceOption[];
  readonly explanation: string;
}

export interface Stage2MisuseSentence {
  readonly id: string;
  readonly idiomId: IdiomId;
  readonly text: string;
  readonly isMisused: boolean;
  /** 當孩子點到「正確用法的句子」時給的提示（絕不洩漏誤用句） */
  readonly wrongHint: string;
}

export interface Stage2MisuseQuestion {
  readonly kind: 'spot_misuse';
  readonly id: string;
  readonly targetIdiomId: IdiomId;
  readonly prompt: string;
  readonly sentences: readonly Stage2MisuseSentence[];
  readonly explanation: string;
}

export type Stage2Question = Stage2FillQuestion | Stage2MisuseQuestion;

export interface Stage2Round {
  readonly signature: string;
  readonly questions: readonly Stage2Question[];
}

export interface Stage2EvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'empty' | 'wrong_option' | 'solved';
  readonly feedback: string;
}

interface RawFillSpec {
  readonly id: string;
  readonly target: IdiomId;
  readonly distractors: readonly [IdiomId, IdiomId, IdiomId];
  readonly scenario: string;
  readonly explanation: string;
}

const STAGE2_FILL_SPECS: readonly RawFillSpec[] = [
  {
    id: 's2-fill-lei',
    target: 'lei_ru_yu_xia',
    distractors: ['hui_han_ru_yu', 'bao_tiao_ru_lei', 'dui_ji_ru_shan'],
    scenario: '好不容易第一批沒烤焦的金黃麵包出爐，松鼠先生感動得【？】，眼淚一滴滴掉在麵包上。',
    explanation: '「淚如雨下」形容眼淚像雨水般不停流下來，最貼切松鼠先生感動落淚的畫面！',
  },
  {
    id: 's2-fill-dui',
    target: 'dui_ji_ru_shan',
    distractors: ['yi_ru_fan_zhang', 'qi_chuan_ru_niu', 'dao_bei_ru_liu'],
    scenario: '松鼠先生一連失敗好多次，烤焦的黑麵包在木桌旁越疊越高，簡直【？】。',
    explanation: '「堆積如山」形容物品堆得像山一樣多，正好描寫烤焦麵包堆滿滿的樣子！',
  },
  {
    id: 's2-fill-hui',
    target: 'hui_han_ru_yu',
    distractors: ['lei_ru_yu_xia', 'dan_xiao_ru_shu', 'dao_bei_ru_liu'],
    scenario: '烈日當頭，狗先生在炙熱的紅磚烤爐前不停搧火，熱得【？】，卻還是堅持幫忙。',
    explanation: '「揮汗如雨」形容流汗多得像下雨一樣，展現烤爐前辛勞工作的模樣！',
  },
  {
    id: 's2-fill-qi',
    target: 'qi_chuan_ru_niu',
    distractors: ['bao_tiao_ru_lei', 'yi_ru_fan_zhang', 'dan_xiao_ru_shu'],
    scenario: '小兔子為了搶到限量海鹽麵包，一口氣衝上麵包樹的長樓梯，累得【？】。',
    explanation: '「氣喘如牛」形容跑累或費力後大口喘氣的樣子，非常生動！',
  },
  {
    id: 's2-fill-dan',
    target: 'dan_xiao_ru_shu',
    distractors: ['bao_tiao_ru_lei', 'hui_han_ru_yu', 'qi_chuan_ru_niu'],
    scenario: '樹梢吹過一陣微風，平常【？】的小倉鼠立刻嚇得躲進麵包籃後面發抖。',
    explanation: '「膽小如鼠」形容非常膽怯害怕，只要一點小動靜就緊張起來！',
  },
  {
    id: 's2-fill-dao',
    target: 'dao_bei_ru_liu',
    distractors: ['dui_ji_ru_shan', 'lei_ru_yu_xia', 'yi_ru_fan_zhang'],
    scenario: '經過一個月苦練，松鼠先生對十幾種麵包食譜都記得滾瓜爛熟，甚至能【？】。',
    explanation: '「倒背如流」形容對內容背得非常熟練流暢，就像水一樣順口！',
  },
  {
    id: 's2-fill-yi',
    target: 'yi_ru_fan_zhang',
    distractors: ['qi_chuan_ru_niu', 'dui_ji_ru_shan', 'dan_xiao_ru_shu'],
    scenario: '貓小姐揉麵團已經有十年經驗，要把麵團揉得光滑有彈性，對她來說簡直【？】。',
    explanation: '「易如反掌」形容事情像翻個手掌一樣簡單輕鬆，展現貓小姐的純熟功夫！',
  },
  {
    id: 's2-fill-bao',
    target: 'bao_tiao_ru_lei',
    distractors: ['lei_ru_yu_xia', 'dan_xiao_ru_shu', 'hui_han_ru_yu'],
    scenario: '野豬看見有人亂插隊還打翻麵包籃，氣得【？】，大聲要求對方立刻道歉。',
    explanation: '「暴跳如雷」形容生氣得像雷聲轟隆般大發脾氣，非常傳神！',
  },
];

const STAGE2_MISUSE_BANK: readonly Stage2MisuseQuestion[] = [
  {
    kind: 'spot_misuse',
    id: 's2-misuse-dan',
    targetIdiomId: 'dan_xiao_ru_shu',
    prompt: '下面 3 句話裡，有 1 句把「如」字語詞用錯情境了！請點出誤用的那一句：',
    sentences: [
      {
        id: 'm1-wrong',
        idiomId: 'dan_xiao_ru_shu',
        text: '小晴勇敢走上大舞台朗讀故事，大方又不怯場，真是「膽小如鼠」。',
        isMisused: true,
        wrongHint: '',
      },
      {
        id: 'm1-ok1',
        idiomId: 'lei_ru_yu_xia',
        text: '看見走失的小狗平安回家，妹妹感動得「淚如雨下」。',
        isMisused: false,
        wrongHint: '這一句用得很恰當喔！「淚如雨下」正好形容感動流淚的樣子，再檢查看看另外兩句！',
      },
      {
        id: 'm1-ok2',
        idiomId: 'dui_ji_ru_shan',
        text: '園遊會結束後，回收區裡的空紙箱「堆積如山」。',
        isMisused: false,
        wrongHint: '「堆積如山」用來形容紙箱堆得很高非常合理！找找哪一句成語跟行為完全相反！',
      },
    ],
    explanation: '「膽小如鼠」是形容非常膽小怕事，不能用來稱讚「勇敢上台大方朗讀」的人！',
  },
  {
    kind: 'spot_misuse',
    id: 's2-misuse-yi',
    targetIdiomId: 'yi_ru_fan_zhang',
    prompt: '下面 3 句話裡，有 1 句把「如」字語詞用錯情境了！請點出誤用的那一句：',
    sentences: [
      {
        id: 'm2-wrong',
        idiomId: 'yi_ru_fan_zhang',
        text: '松鼠先生反覆烤焦十幾盤，費盡千辛萬苦才成功，真是「易如反掌」。',
        isMisused: true,
        wrongHint: '',
      },
      {
        id: 'm2-ok1',
        idiomId: 'hui_han_ru_yu',
        text: '正午在操場練習大隊接力，大家跑得「揮汗如雨」。',
        isMisused: false,
        wrongHint: '大太陽下跑步流很多汗，用「揮汗如雨」很正確喔！再細讀另外兩句的意思！',
      },
      {
        id: 'm2-ok2',
        idiomId: 'qi_chuan_ru_niu',
        text: '爸爸背著重行李一口氣爬上五樓，累得「氣喘如牛」。',
        isMisused: false,
        wrongHint: '爬五樓喘不過氣用「氣喘如牛」很貼切喔！看看哪一句說「費盡千辛萬苦」卻配了相反的詞！',
      },
    ],
    explanation: '「易如反掌」表示事情非常輕鬆容易，和「費盡千辛萬苦才成功」正好互相矛盾！',
  },
  {
    kind: 'spot_misuse',
    id: 's2-misuse-bao',
    targetIdiomId: 'bao_tiao_ru_lei',
    prompt: '下面 3 句話裡，有 1 句把「如」字語詞用錯情境了！請點出誤用的那一句：',
    sentences: [
      {
        id: 'm3-wrong',
        idiomId: 'bao_tiao_ru_lei',
        text: '收到朋友親手烤的香甜麵包，小狗開心地搖著尾巴，高興得「暴跳如雷」。',
        isMisused: true,
        wrongHint: '',
      },
      {
        id: 'm3-ok1',
        idiomId: 'dao_bei_ru_liu',
        text: '這首短詩阿傑每天朗讀，現在已經熟到可以「倒背如流」。',
        isMisused: false,
        wrongHint: '天天朗讀到很熟練，用「倒背如流」非常正確喔！再找找哪一句的情緒跟語詞對不上！',
      },
      {
        id: 'm3-ok2',
        idiomId: 'yi_ru_fan_zhang',
        text: '這道簡單的加減算式，對勤加練習的小安來說「易如反掌」。',
        isMisused: false,
        wrongHint: '形容簡單題目輕鬆辦到，用「易如反掌」沒有錯喔！仔細看看另外兩句的心情！',
      },
    ],
    explanation: '「暴跳如雷」是形容大發雷霆、非常生氣，不能用來形容收到禮物的開心心情！',
  },
  {
    kind: 'spot_misuse',
    id: 's2-misuse-dao',
    targetIdiomId: 'dao_bei_ru_liu',
    prompt: '下面 3 句話裡，有 1 句把「如」字語詞用錯情境了！請點出誤用的那一句：',
    sentences: [
      {
        id: 'm4-wrong',
        idiomId: 'dao_bei_ru_liu',
        text: '這本新書我連翻開都還沒翻過，裡面每一頁早就「倒背如流」了。',
        isMisused: true,
        wrongHint: '',
      },
      {
        id: 'm4-ok1',
        idiomId: 'bao_tiao_ru_lei',
        text: '心愛的模型被弄壞又沒人承認，哥哥氣得「暴跳如雷」。',
        isMisused: false,
        wrongHint: '很生氣發脾氣用「暴跳如雷」是對的喔！再檢查哪一句的內容不合邏輯！',
      },
      {
        id: 'm4-ok2',
        idiomId: 'lei_ru_yu_xia',
        text: '畢業典禮唱起驪歌時，好多同學捨不得分開，紛紛「淚如雨下」。',
        isMisused: false,
        wrongHint: '畢業捨不得而哭泣，用「淚如雨下」很合適喔！再讀讀其他句子哪裡怪怪的！',
      },
    ],
    explanation: '「倒背如流」代表對內容極度熟練，連書都沒翻開過當然不可能倒背如流！',
  },
  {
    kind: 'spot_misuse',
    id: 's2-misuse-qi',
    targetIdiomId: 'qi_chuan_ru_niu',
    prompt: '下面 3 句話裡，有 1 句把「如」字語詞用錯情境了！請點出誤用的那一句：',
    sentences: [
      {
        id: 'm5-wrong',
        idiomId: 'qi_chuan_ru_niu',
        text: '貓小姐安靜坐在樹蔭下慢慢喝茶吹涼風，悠閒舒服得「氣喘如牛」。',
        isMisused: true,
        wrongHint: '',
      },
      {
        id: 'm5-ok1',
        idiomId: 'dan_xiao_ru_shu',
        text: '才聽到窗外一聲小雷響，平常「膽小如鼠」的弟弟就躲進棉被裡。',
        isMisused: false,
        wrongHint: '一點雷聲就嚇躲起來，用「膽小如鼠」很貼切喔！再找找哪一句前後矛盾！',
      },
      {
        id: 'm5-ok2',
        idiomId: 'hui_han_ru_yu',
        text: '農夫伯伯頂著烈日在稻田裡忙著收割，辛苦得「揮汗如雨」。',
        isMisused: false,
        wrongHint: '大太陽下辛勤收割流滿身汗，「揮汗如雨」用得很對喔！再看看另一句！',
      },
    ],
    explanation: '「氣喘如牛」是形容劇烈運動或費力後喘不過氣，悠閒喝茶不會氣喘如牛！',
  },
  {
    kind: 'spot_misuse',
    id: 's2-misuse-dui',
    targetIdiomId: 'dui_ji_ru_shan',
    prompt: '下面 3 句話裡，有 1 句把「如」字語詞用錯情境了！請點出誤用的那一句：',
    sentences: [
      {
        id: 'm6-wrong',
        idiomId: 'dui_ji_ru_shan',
        text: '空蕩蕩的木桌上孤零零只放著一塊小餅乾，多得簡直「堆積如山」。',
        isMisused: true,
        wrongHint: '',
      },
      {
        id: 'm6-ok1',
        idiomId: 'qi_chuan_ru_niu',
        text: '跑完八百公尺測驗後，我雙手扶著膝蓋，累得「氣喘如牛」。',
        isMisused: false,
        wrongHint: '長跑完喘不過氣，用「氣喘如牛」非常恰當喔！再檢查看看哪一句數量跟語詞相反！',
      },
      {
        id: 'm6-ok2',
        idiomId: 'dao_bei_ru_liu',
        text: '因為每天睡前複習，小宇對這段古詩已經能「倒背如流」。',
        isMisused: false,
        wrongHint: '每天複習記得很熟，用「倒背如流」沒問題喔！再細看剩下一句！',
      },
    ],
    explanation: '「堆積如山」是形容數量極多堆成山，只有孤零零一塊餅乾絕不能這樣用！',
  },
  {
    kind: 'spot_misuse',
    id: 's2-misuse-lei',
    targetIdiomId: 'lei_ru_yu_xia',
    prompt: '請找出下面 3 句話裡，哪 1 句把「如」字成語用錯了情境：',
    sentences: [
      {
        id: 'm7-bad',
        idiomId: 'lei_ru_yu_xia',
        text: '星期天在家裡輕鬆吃著餅乾看漫畫，小凱開心得哈哈大笑、一滴淚也沒流，簡直「淚如雨下」。',
        isMisused: true,
        wrongHint: '',
      },
      {
        id: 'm7-ok1',
        idiomId: 'hui_han_ru_yu',
        text: '大太陽下幫忙搬運麵粉和柴火，狗先生熱得「揮汗如雨」。',
        isMisused: false,
        wrongHint: '大熱天搬重物滿頭大汗，用「揮汗如雨」很合適喔！找找看哪一句根本沒有流眼淚！',
      },
      {
        id: 'm7-ok2',
        idiomId: 'yi_ru_fan_zhang',
        text: '這道二位數加法對已經熟練的小晴來說，算起來「易如反掌」。',
        isMisused: false,
        wrongHint: '非常熟練輕鬆算出來，用「易如反掌」完全正確喔！再看看剩下哪一句前後矛盾！',
      },
    ],
    explanation: '「淚如雨下」形容眼淚像大雨般止不住，哈哈大笑又一滴淚也沒流的情境完全不能這樣用！',
  },
  {
    kind: 'spot_misuse',
    id: 's2-misuse-hui',
    targetIdiomId: 'hui_han_ru_yu',
    prompt: '請找出下面 3 句話裡，哪 1 句把「如」字成語用錯了情境：',
    sentences: [
      {
        id: 'm8-bad',
        idiomId: 'hui_han_ru_yu',
        text: '寒流來襲的清晨，小兔子裹著厚毛毯坐在冷風裡發抖，冷得「揮汗如雨」。',
        isMisused: true,
        wrongHint: '',
      },
      {
        id: 'm8-ok1',
        idiomId: 'lei_ru_yu_xia',
        text: '松鼠先生看到第一批金黃麵包出爐，感動得「淚如雨下」。',
        isMisused: false,
        wrongHint: '辛苦許久終於成功而感動落淚，用「淚如雨下」非常貼切喔！再看哪一句冷熱顛倒了！',
      },
      {
        id: 'm8-ok2',
        idiomId: 'dan_xiao_ru_shu',
        text: '那隻小貓只要聽到一點門鈴聲就躲進床底，真是「膽小如鼠」。',
        isMisused: false,
        wrongHint: '聽到一點動靜就害怕躲起來，用「膽小如鼠」很正確喔！看看哪一句寒流發抖卻在流汗！',
      },
    ],
    explanation: '「揮汗如雨」形容天氣炎熱或辛勤勞動而滿身大汗，在寒流裡發抖絕不能這樣用！',
  },
];

function buildStage2FillQuestion(spec: RawFillSpec, rng: MandarinRngFn): Stage2FillQuestion {
  const targetEntry = IDIOM_DICTIONARY[spec.target];
  const rawOptions: Stage2ChoiceOption[] = [
    {
      id: targetEntry.id,
      idiomId: targetEntry.id,
      label: targetEntry.text,
      isCorrect: true,
      wrongHint: '',
    },
    ...spec.distractors.map((distId) => {
      const dist = IDIOM_DICTIONARY[distId];
      return {
        id: dist.id,
        idiomId: dist.id,
        label: dist.text,
        isCorrect: false,
        wrongHint: `「${dist.text}」的意思是「${dist.meaning}」，和這段烘焙情境不太搭喔！再挑挑別罐調味料！`,
      };
    }),
  ];

  return {
    kind: 'fill_context',
    id: spec.id,
    targetIdiomId: spec.target,
    scenario: spec.scenario,
    options: shuffleOptionsAntiOrigin(rawOptions, rng),
    explanation: spec.explanation,
  };
}

/**
 * 產出第 2 關一輪 4 題（固定混合 2 題情境選詞 ＋ 2 題抓出誤用句，且不重複目標語詞）
 */
export function generateStage2Round(
  rng: MandarinRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): Stage2Round {
  const [picked] = generateFreshProcedural<Stage2Round>({
    deckKey: 'mandarin-4a-l07:stage2:round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    generator: () => {
      const pickedFills = drawFreshItems({
        deckKey: 'mandarin-4a-l07:stage2:fill',
        pool: STAGE2_FILL_SPECS,
        getId: (f) => f.id,
        count: 2,
        rng,
      });
      const usedTargets = new Set<IdiomId>(pickedFills.map((f) => f.target));

      const nonOverlappingMisuse = STAGE2_MISUSE_BANK.filter(
        (m) => !usedTargets.has(m.targetIdiomId)
      );
      const misusePool =
        nonOverlappingMisuse.length >= 2 ? nonOverlappingMisuse : STAGE2_MISUSE_BANK;
      const pickedMisuses = drawFreshItems({
        deckKey: 'mandarin-4a-l07:stage2:misuse',
        pool: misusePool,
        getId: (m) => m.id,
        count: 2,
        rng,
      }).map((m) => ({
        ...m,
        sentences: shuffleOptionsAntiOrigin(m.sentences, rng),
      }));

      const builtFills = pickedFills.map((spec) => buildStage2FillQuestion(spec, rng));
      const questions: Stage2Question[] = shuffleMandarinItems(
        [builtFills[0], pickedMisuses[0], builtFills[1], pickedMisuses[1]],
        rng
      );
      const signature = questions.map((q) => q.id).join('|');
      return { signature, questions };
    },
    getSignature: (round) => round.signature,
  });
  return picked;
}

export function evaluateStage2Answer(
  question: Stage2Question,
  selectedId: string | null
): Stage2EvalResult {
  if (!selectedId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback:
        question.kind === 'fill_context'
          ? '先點選一罐最貼切的「如」字調味罐，再按「確認調味」喔！'
          : '先點選你覺得把成語用錯情境的那 1 句話，再按「確認抓錯」喔！',
    };
  }

  if (question.kind === 'fill_context') {
    const picked = question.options.find((o) => o.id === selectedId);
    if (!picked) {
      return {
        passed: false,
        reasonKey: 'empty',
        feedback: '請點選畫面上的調味罐再送出喔！',
      };
    }
    if (picked.isCorrect) {
      return {
        passed: true,
        reasonKey: 'solved',
        feedback: `調味超精準！${question.explanation}`,
      };
    }
    return {
      passed: false,
      reasonKey: 'wrong_option',
      feedback: picked.wrongHint,
    };
  }

  const pickedSent = question.sentences.find((s) => s.id === selectedId);
  if (!pickedSent) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請從 3 句話裡點選 1 句再送出喔！',
    };
  }
  if (pickedSent.isMisused) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `火眼金睛抓到了！${question.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: pickedSent.wrongHint,
  };
}

/* ============================================================================
 * 第 3 關｜松鼠先生情緒曲線圖（互動 SVG 情緒折線圖 ＋ 映襯修辭 ＋ 刪節號）
 * ========================================================================== */

/** 1 = 低落、2 = 平靜、3 = 高興／感動 */
export type EmotionLevel = 1 | 2 | 3;

export const EMOTION_LEVEL_LABELS: Record<EmotionLevel, string> = {
  1: '低落',
  2: '平靜',
  3: '高興／感動',
};

export interface EmotionCurveNode {
  readonly id: string;
  readonly shortLabel: string;
  readonly eventDesc: string;
  readonly expectedLevel: EmotionLevel;
  /** 答錯時給該節點的溫和故事提示（不直接講出數字或答案） */
  readonly wrongHint: string;
}

export interface Stage3CurveTask {
  readonly id: string;
  readonly title: string;
  readonly storyPrompt: string;
  readonly nodes: readonly EmotionCurveNode[];
  readonly summaryText: string;
}

export interface Stage3ContrastChip {
  readonly id: string;
  readonly text: string;
  readonly isContrastPair: boolean;
}

export interface Stage3ContrastTask {
  readonly id: string;
  readonly sentence: string;
  readonly prompt: string;
  readonly chips: readonly Stage3ContrastChip[];
  readonly explanation: string;
}

export interface Stage3EllipsisOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface Stage3EllipsisTask {
  readonly id: string;
  readonly speaker: string;
  readonly dialogue: string;
  readonly prompt: string;
  readonly options: readonly Stage3EllipsisOption[];
  readonly explanation: string;
}

export interface Stage3Round {
  readonly signature: string;
  readonly curveTask: Stage3CurveTask;
  readonly contrastTask: Stage3ContrastTask;
  readonly ellipsisTask: Stage3EllipsisTask;
}

export interface Stage3CurveEvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'incomplete' | 'mismatch' | 'solved';
  readonly firstWrongIndex: number | null;
  readonly feedback: string;
}

export interface Stage3ContrastEvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'incomplete' | 'zero_match' | 'one_match' | 'solved';
  readonly feedback: string;
}

export interface Stage3EllipsisEvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'empty' | 'wrong_option' | 'solved';
  readonly feedback: string;
}

const STAGE3_CURVE_TEMPLATES: readonly Stage3CurveTask[] = [
  {
    id: 's3-curve-full-arc',
    title: '畫出松鼠先生的烘焙心情折線圖',
    storyPrompt: '依故事發生的 5 個關鍵時刻，點選每個時刻松鼠先生的心情高度（低落／平靜／高興感動），連成完整情緒曲線！',
    nodes: [
      {
        id: 'n1-start',
        shortLabel: '1. 信心開烤',
        eventDesc: '決定在麵包樹開麵包店，滿懷期待、信心滿滿準備開烤！',
        expectedLevel: 3,
        wrongHint: '讀讀第 1 站：松鼠先生一開始「滿懷期待、信心滿滿」，心情應該在高處還是低處呢？',
      },
      {
        id: 'n2-burnt',
        shortLabel: '2. 烤焦如山',
        eventDesc: '一連烤焦好多盤，黑麵包堆積如山，他變得垂頭喪氣。',
        expectedLevel: 1,
        wrongHint: '看看第 2 站：烤焦麵包堆成山讓他「垂頭喪氣」，這時心情掉到哪一層呢？',
      },
      {
        id: 'n3-learn',
        shortLabel: '3. 專心請教',
        eventDesc: '靜下心來不慌張，安靜專心地向貓小姐學揉麵、跟狗先生學搧火。',
        expectedLevel: 2,
        wrongHint: '看看第 3 站：他「靜下心來、安靜專心」跟著朋友學功夫，心情既不崩潰也不狂喜，在哪一層？',
      },
      {
        id: 'n4-sweet',
        shortLabel: '4. 嫌太甜受挫',
        eventDesc: '好不容易烤出麵包，動物朋友試吃卻說太甜，心裡又一沉好失落。',
        expectedLevel: 1,
        wrongHint: '看看第 4 站：努力烤好的麵包被說太甜，「心裡又一沉好失落」，心情應該往哪裡降呢？',
      },
      {
        id: 'n5-salt',
        shortLabel: '5. 加鹽大讚賞',
        eventDesc: '悟出眼淚鹹味祕訣、加鹽改良後大獲讚賞，開心又感動！',
        expectedLevel: 3,
        wrongHint: '看看第 5 站：找到祕訣並「大獲讚賞、開心又感動」，心情衝到最高峰囉！',
      },
    ],
    summaryText: '心情折線先高、再跌落、靜心學習後又歷經小低谷，最後衝上最高峰，正是「從失敗中成長」的節奏！',
  },
  {
    id: 's3-curve-turning-point',
    title: '追蹤麵包出爐前後的心情起伏',
    storyPrompt: '從清晨安靜備料到改良成功，請為 5 個故事節點點出正確情緒高度，觀察折線的高低轉折！',
    nodes: [
      {
        id: 't1-prep',
        shortLabel: '1. 清晨備料',
        eventDesc: '清晨在麵包樹下安靜整理麵粉與烤盤，平靜準備今天的工作。',
        expectedLevel: 2,
        wrongHint: '看看第 1 站：清晨「安靜整理、平靜準備」，心情穩穩在中間那一層喔！',
      },
      {
        id: 't2-burnt',
        shortLabel: '2. 連連烤焦',
        eventDesc: '火候沒抓準，麵包一盤盤烤得焦黑，松鼠先生沮喪得垂頭喪氣。',
        expectedLevel: 1,
        wrongHint: '看看第 2 站：烤焦讓他「沮喪得垂頭喪氣」，心情往下掉到哪一層呢？',
      },
      {
        id: 't3-first-batch',
        shortLabel: '3. 第一批出爐',
        eventDesc: '虛心請教後終於烤出第一批金黃麵包，高興又感動得淚如雨下！',
        expectedLevel: 3,
        wrongHint: '看看第 3 站：終於成功出爐「高興又感動得淚如雨下」，心情應該躍到哪一層？',
      },
      {
        id: 't4-too-sweet',
        shortLabel: '4. 朋友嫌太甜',
        eventDesc: '端給朋友試吃卻被說太甜不好吃，松鼠先生頓時好失落。',
        expectedLevel: 1,
        wrongHint: '看看第 4 站：原本得意卻被說不好吃、「頓時好失落」，心情又往低谷滑落囉！',
      },
      {
        id: 't5-cheers',
        shortLabel: '5. 海鹽大成功',
        eventDesc: '加了一點鹽巴重烤，森林動物一致稱讚太美味，松鼠先生樂開懷！',
        expectedLevel: 3,
        wrongHint: '看看第 5 站：大家一致稱讚美味、松鼠先生「樂開懷」，心情應該停在最高處喔！',
      },
    ],
    summaryText: '跟著事件把情緒畫成折線圖，就能一眼看懂主角怎麼從挫折走進轉機、迎來喜悅！',
  },
  {
    id: 's3-curve-helper-journey',
    title: '追蹤請教好幫手前後的心情變化',
    storyPrompt: '從面對黑麵包發愁、請教貓小姐與狗先生，到終於品嘗成功滋味，點出 5 個節點的心情高度！',
    nodes: [
      {
        id: 'h1-burnt-pile',
        shortLabel: '1. 焦黑堆積',
        eventDesc: '看著桌上堆積如山的焦黑麵包，松鼠先生覺得很洩氣。',
        expectedLevel: 1,
        wrongHint: '第 1 站面對焦黑麵包「覺得很洩氣」，心情是在最底層喔！',
      },
      {
        id: 'h2-ask-cat',
        shortLabel: '2. 靜心揉麵',
        eventDesc: '收起沮喪，專心觀察貓小姐示範揉麵折疊的步驟。',
        expectedLevel: 2,
        wrongHint: '第 2 站他「收起沮喪、專心觀察」學習揉麵，心情已經平穩下來了！',
      },
      {
        id: 'h3-ask-dog',
        shortLabel: '3. 專注控火',
        eventDesc: '接著跟著狗先生耐心學習搧火與觀察爐溫變化。',
        expectedLevel: 2,
        wrongHint: '第 3 站持續「耐心學習控火」，保持穩定專心的狀態喔！',
      },
      {
        id: 'h4-golden-out',
        shortLabel: '4. 金黃出爐',
        eventDesc: '終於烤出鬆軟香噴噴的金黃麵包，高興得眼淚直流！',
        expectedLevel: 3,
        wrongHint: '第 4 站終於成功烤出金黃麵包「高興得眼淚直流」，心情躍上高點囉！',
      },
      {
        id: 'h5-share-joy',
        shortLabel: '5. 海鹽分享',
        eventDesc: '加鹽改良後舉辦試吃會，聽見森林朋友讚不絕口，滿心歡喜！',
        expectedLevel: 3,
        wrongHint: '第 5 站大家讚不絕口讓他「滿心歡喜」，心情同樣停在最高點喔！',
      },
    ],
    summaryText: '從洩氣 ➔ 靜心請教揉麵與控火 ➔ 成功感動與分享喜悅，一步步穩扎穩打就能逆轉挫折！',
  },
  {
    id: 's3-curve-notice-story',
    title: '追蹤布告欄試吃會籌備心情曲線',
    storyPrompt: '海鹽麵包研發成功後，松鼠先生籌辦試吃會的 5 個時刻心情如何起伏？一起畫出折線圖！',
    nodes: [
      {
        id: 'c1-plan',
        shortLabel: '1. 寫好啟事',
        eventDesc: '平靜仔細地核對試吃啟事的時間、地點與聯絡人。',
        expectedLevel: 2,
        wrongHint: '第 1 站「平靜仔細核對」布告欄要素，心情在平穩的中間層喔！',
      },
      {
        id: 'c2-rain-worry',
        shortLabel: '2. 烏雲密布',
        eventDesc: '清晨突然飄起小雨，擔心動物朋友不來參加，心裡有點低落。',
        expectedLevel: 1,
        wrongHint: '第 2 站看到下雨擔心沒人來「心裡有點低落」，往低處點選喔！',
      },
      {
        id: 'c3-sky-clear',
        shortLabel: '3. 雨停放晴',
        eventDesc: '快到十點時雨停了，松鼠先生冷靜把試吃麵包擺上木桌。',
        expectedLevel: 2,
        wrongHint: '第 3 站雨停後他「冷靜把麵包擺上桌」，心情恢復平靜囉！',
      },
      {
        id: 'c4-friends-come',
        shortLabel: '4. 朋友到齊',
        eventDesc: '看見貓小姐、狗先生與許多森林動物依約前來，開心揮手迎接！',
        expectedLevel: 3,
        wrongHint: '第 4 站大家依約出現讓他「開心揮手迎接」，心情衝上最高峰啦！',
      },
      {
        id: 'c5-praise',
        shortLabel: '5. 齊聲稱讚',
        eventDesc: '試吃一口鹹甜交織的海鹽麵包，大家齊聲鼓掌，松鼠先生感動不已！',
        expectedLevel: 3,
        wrongHint: '第 5 站獲得全場鼓掌「感動不已」，心情持續停在最高點！',
      },
    ],
    summaryText: '遇到突發小狀況先冷靜準備，誠意滿滿的好作品與清楚啟事最終迎來熱烈迴響！',
  },
];

const STAGE3_CONTRAST_BANK: readonly Stage3ContrastTask[] = [
  {
    id: 's3-contrast-confidence',
    sentence: '松鼠先生原本「信心滿滿」，接連烤焦後卻變得「垂頭喪氣」。',
    prompt: '「映襯修辭」會把兩種相反的感覺放在一起做強烈對比！請點出這句話裡互相對比的 2 個詞語：',
    chips: [
      { id: 'c1', text: '信心滿滿', isContrastPair: true },
      { id: 'c2', text: '垂頭喪氣', isContrastPair: true },
      { id: 'c3', text: '松鼠先生', isContrastPair: false },
      { id: 'c4', text: '接連烤焦', isContrastPair: false },
    ],
    explanation: '「信心滿滿」和「垂頭喪氣」一高一低強烈對比，清楚襯托出烤焦帶來的巨大挫折！',
  },
  {
    id: 's3-contrast-success-fail',
    sentence: '松鼠先生明白，原來「成功」是美妙的滋味，而「失敗」是必要的調味！',
    prompt: '請從下面 4 張詞卡裡，點出構成「映襯」強烈對比的 2 個相反詞語：',
    chips: [
      { id: 'c1', text: '成功', isContrastPair: true },
      { id: 'c2', text: '失敗', isContrastPair: true },
      { id: 'c3', text: '松鼠先生', isContrastPair: false },
      { id: 'c4', text: '原來', isContrastPair: false },
    ],
    explanation: '把「成功」與「失敗」並列對照，讓讀者體會失敗其實也是成就美味的重要養分！',
  },
  {
    id: 's3-contrast-cold-warm',
    sentence: '冬天的麵包樹下，外面「冷冰冰」的，紅磚烤爐旁卻「熱呼呼」的。',
    prompt: '請找出這句話裡，用溫度相反形成「映襯對比」的 2 個詞語：',
    chips: [
      { id: 'c1', text: '冷冰冰', isContrastPair: true },
      { id: 'c2', text: '熱呼呼', isContrastPair: true },
      { id: 'c3', text: '麵包樹下', isContrastPair: false },
      { id: 'c4', text: '紅磚烤爐', isContrastPair: false },
    ],
    explanation: '用外頭的「冷冰冰」反襯烤爐旁的「熱呼呼」，讓烘焙屋顯得特別溫暖！',
  },
  {
    id: 's3-contrast-quiet-loud',
    sentence: '貓小姐提醒訣竅時「輕聲細語」，狗先生在出爐時卻「大聲歡呼」。',
    prompt: '請點出這句話中，聲音大小強烈相反、形成「映襯」的 2 個詞語：',
    chips: [
      { id: 'c1', text: '輕聲細語', isContrastPair: true },
      { id: 'c2', text: '大聲歡呼', isContrastPair: true },
      { id: 'c3', text: '貓小姐', isContrastPair: false },
      { id: 'c4', text: '出爐時', isContrastPair: false },
    ],
    explanation: '「輕聲細語」對比「大聲歡呼」，鮮明呈現兩位好幫手截然不同的個性與熱鬧氣氛！',
  },
  {
    id: 's3-contrast-dark-golden',
    sentence: '從前烤出的麵包總是「黑漆漆」的，請教改良後終於變得「金黃黃」的。',
    prompt: '請點出這句話裡，用顏色明暗形成強烈「映襯對比」的 2 個詞語：',
    chips: [
      { id: 'c1', text: '黑漆漆', isContrastPair: true },
      { id: 'c2', text: '金黃黃', isContrastPair: true },
      { id: 'c3', text: '請教改良', isContrastPair: false },
      { id: 'c4', text: '麵包', isContrastPair: false },
    ],
    explanation: '「黑漆漆」與「金黃黃」視覺對比鮮明，立刻突顯松鼠先生技藝大幅進步的喜悅！',
  },
  {
    id: 's3-contrast-sweet-salty',
    sentence: '原來單吃「甜膩膩」會讓朋友皺眉，加一點「鹹滋滋」的海鹽反而剛剛好！',
    prompt: '請點出這句話裡，把兩種不同味道並列形成「映襯」的 2 個詞語：',
    chips: [
      { id: 'c1', text: '甜膩膩', isContrastPair: true },
      { id: 'c2', text: '鹹滋滋', isContrastPair: true },
      { id: 'c3', text: '海鹽', isContrastPair: false },
      { id: 'c4', text: '朋友皺眉', isContrastPair: false },
    ],
    explanation: '透過「甜膩膩」和「鹹滋滋」的味覺對照，清楚點出鹹甜平衡的烘焙祕訣！',
  },
];

const STAGE3_ELLIPSIS_BANK: readonly Stage3EllipsisTask[] = [
  {
    id: 's3-ellip-hesitate',
    speaker: '狗先生試吃後說',
    dialogue: '「嗯……這麵包的味道好像……有點太甜了……」',
    prompt: '這句對話裡多次出現刪節號（……），最主要傳達了哪一種說話語氣？',
    options: [
      {
        id: 'hesitate',
        label: '猶豫停頓、不好意思直接說出缺點（欲言又止）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'angry',
        label: '非常生氣、急著大聲指責松鼠先生',
        isCorrect: false,
        wrongHint: '如果很生氣通常會用驚嘆號大喊喔！這裡說話斷斷續續的，像在顧慮朋友的心情！',
      },
      {
        id: 'list',
        label: '列舉一大堆還沒唸完的麵包店菜單',
        isCorrect: false,
        wrongHint: '這句話並沒有在列舉一長串食物名稱喔！再唸一次感受狗先生說話停停頓頓的感覺！',
      },
    ],
    explanation: '對話中的刪節號（……）表現出語氣停頓與欲言又止，看得出狗先生怕傷了朋友的心！',
  },
  {
    id: 's3-ellip-realize',
    speaker: '松鼠先生瞪大眼睛說',
    dialogue: '「等等……難道剛剛滴進去的眼淚……就是關鍵的鹹味？」',
    prompt: '這裡的刪節號（……）讓句子停頓下來，表現出什麼心理變化？',
    options: [
      {
        id: 'realize',
        label: '驚訝停頓、腦袋正在一步步推理頓悟',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'sleepy',
        label: '覺得很無聊、快要睡著打瞌睡了',
        isCorrect: false,
        wrongHint: '他都「瞪大眼睛」了怎麼會想睡覺呢？想想看靈光一閃時說話為什麼會稍微停頓！',
      },
      {
        id: 'rush',
        label: '急著趕大家快點排隊結帳離開',
        isCorrect: false,
        wrongHint: '松鼠先生正在思考麵包味道不同的祕密，並不是在趕客人喔！再讀讀另外兩個選項！',
      },
    ],
    explanation: '刪節號拉開思考的停頓節奏，讓讀者彷彿跟著松鼠先生一起驚訝頓悟！',
  },
  {
    id: 's3-ellip-frustrated',
    speaker: '松鼠先生看著烤焦麵包嘀咕',
    dialogue: '「我明明照著步驟做了……為什麼還是烤得黑漆漆的呢……」',
    prompt: '這句話前後都放了刪節號（……），呈現出哪一種語氣感受？',
    options: [
      {
        id: 'frustrated',
        label: '失落困惑、語氣無奈拉長',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'boast',
        label: '得意洋洋、驕傲地向森林炫耀成功',
        isCorrect: false,
        wrongHint: '麵包烤得黑漆漆的怎麼會得意炫耀呢？試著輕輕唸出這句話體會他的心情！',
      },
      {
        id: 'order',
        label: '嚴厲下達命令、禁止大家靠近麵包樹',
        isCorrect: false,
        wrongHint: '這是在自言自語發問，不是在對別人嚴厲下命令喔！再看看另一個選項！',
      },
    ],
    explanation: '句尾與句中的刪節號放慢語速，生動傳達出無奈、困惑又有點洩氣的口吻！',
  },
  {
    id: 's3-ellip-list',
    speaker: '森林廣播介紹麵包店',
    dialogue: '「麵包樹烘焙屋有海鹽吐司、核桃餐包、蜂蜜可頌……每一款都香氣四溢！」',
    prompt: '在這個介紹句子裡，刪節號（……）發揮了什麼功能？',
    options: [
      {
        id: 'list',
        label: '省略還沒列舉完的更多麵包口味',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'scared',
        label: '廣播員太害怕了、嚇得說不出話',
        isCorrect: false,
        wrongHint: '後面接的是「每一款都香氣四溢！」，語氣很開朗，不是害怕喔！觀察前面舉了幾種麵包！',
      },
      {
        id: 'forget',
        label: '忘記今天是星期幾，突然卡詞',
        isCorrect: false,
        wrongHint: '前面一連列出「海鹽吐司、核桃餐包、蜂蜜可頌」，後面還有好多口味沒一一唸完喔！',
      },
    ],
    explanation: '刪節號除了表示說話停頓、欲言又止，也能用來表示列舉未盡、還有更多項目！',
  },
  {
    id: 's3-ellip-tears-joy',
    speaker: '松鼠先生捧著熱騰騰的麵包哽咽說',
    dialogue: '「謝謝你們……沒有你們教我揉麵和搧火，我真的……」',
    prompt: '句中與句尾的刪節號（……）在這裡展現出什麼情感語氣？',
    options: [
      {
        id: 'moved',
        label: '感動哽咽、千言萬語一時說不出口',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'refuse',
        label: '生氣拒絕大家再踏進麵包店一步',
        isCorrect: false,
        wrongHint: '他開頭才說「謝謝你們」，怎麼會是生氣拒絕呢？體會一下感動哽咽的停頓！',
      },
      {
        id: 'math',
        label: '正在心裡默算麵粉一共花掉多少錢',
        isCorrect: false,
        wrongHint: '這句話在感謝貓小姐和狗先生的幫忙，不是在算帳喔！再讀讀另外兩個選項！',
      },
    ],
    explanation: '刪節號表現出說話時因過度感動而哽咽停頓、話語未盡的真摯情緒！',
  },
  {
    id: 's3-ellip-guests-list',
    speaker: '森林早報記者報導',
    dialogue: '「週六試吃會來了兔子、梅花鹿、貓頭鷹、刺蝟……把大麵包樹下擠得熱鬧極了！」',
    prompt: '這句報導裡的刪節號（……）最主要的作用是什麼？',
    options: [
      {
        id: 'more-guests',
        label: '表示前來參加的森林動物還有很多，沒有全部一一列出',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'lonely',
        label: '表示現場冷清清的，沒有半隻動物想來',
        isCorrect: false,
        wrongHint: '後面寫著「擠得熱鬧極了」，正好相反喔！觀察前面連續列出的動物名稱！',
      },
      {
        id: 'whisper',
        label: '表示記者在偷偷說小聲的祕密話',
        isCorrect: false,
        wrongHint: '這是熱鬧的公開報導，前面列了四種動物後接刪節號，想想看代表什麼意思！',
      },
    ],
    explanation: '在列舉多位來賓或物品後加上刪節號，能簡潔表達「還有許多未列出的項目」！',
  },
];

export function generateStage3Round(
  rng: MandarinRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): Stage3Round {
  const [picked] = generateFreshProcedural<Stage3Round>({
    deckKey: 'mandarin-4a-l07:stage3:round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    generator: () => {
      const [curveTask] = drawFreshItems({
        deckKey: 'mandarin-4a-l07:stage3:curve',
        pool: STAGE3_CURVE_TEMPLATES,
        getId: (t) => t.id,
        count: 1,
        rng,
      });
      const [rawContrast] = drawFreshItems({
        deckKey: 'mandarin-4a-l07:stage3:contrast',
        pool: STAGE3_CONTRAST_BANK,
        getId: (t) => t.id,
        count: 1,
        rng,
      });
      const contrastTask: Stage3ContrastTask = {
        ...rawContrast,
        chips: shuffleOptionsAntiOrigin(rawContrast.chips, rng),
      };
      const [rawEllipsis] = drawFreshItems({
        deckKey: 'mandarin-4a-l07:stage3:ellipsis',
        pool: STAGE3_ELLIPSIS_BANK,
        getId: (t) => t.id,
        count: 1,
        rng,
      });
      const ellipsisTask: Stage3EllipsisTask = {
        ...rawEllipsis,
        options: shuffleOptionsAntiOrigin(rawEllipsis.options, rng),
      };
      const signature = `${curveTask.id}|${contrastTask.id}|${ellipsisTask.id}`;
      return { signature, curveTask, contrastTask, ellipsisTask };
    },
    getSignature: (round) => round.signature,
  });
  return picked;
}

export function evaluateStage3Curve(
  task: Stage3CurveTask,
  plottedLevels: readonly (EmotionLevel | null)[]
): Stage3CurveEvalResult {
  const firstEmptyIdx = task.nodes.findIndex((_, idx) => plottedLevels[idx] == null);
  if (firstEmptyIdx >= 0) {
    return {
      passed: false,
      reasonKey: 'incomplete',
      firstWrongIndex: firstEmptyIdx,
      feedback: `第 ${firstEmptyIdx + 1} 站「${task.nodes[firstEmptyIdx].shortLabel}」還沒點選心情高度喔！5 個節點都連成線再送出！`,
    };
  }

  for (let i = 0; i < task.nodes.length; i++) {
    if (plottedLevels[i] !== task.nodes[i].expectedLevel) {
      return {
        passed: false,
        reasonKey: 'mismatch',
        firstWrongIndex: i,
        feedback: task.nodes[i].wrongHint,
      };
    }
  }

  return {
    passed: true,
    reasonKey: 'solved',
    feedback: `情緒折線圖完全吻合故事起伏！${task.summaryText}`,
    firstWrongIndex: null,
  };
}

/** 4 選 2 FIFO 切換（保留已選、點滿 2 個再點第 3 個自動換掉最早那張） */
export function toggleTwoChipSelection(current: readonly string[], chipId: string): string[] {
  if (current.includes(chipId)) {
    return current.filter((id) => id !== chipId);
  }
  if (current.length < 2) {
    return [...current, chipId];
  }
  return [current[1], chipId];
}

export function evaluateStage3Contrast(
  task: Stage3ContrastTask,
  selectedChipIds: readonly string[]
): Stage3ContrastEvalResult {
  const unique = Array.from(new Set(selectedChipIds));
  if (unique.length < 2) {
    return {
      passed: false,
      reasonKey: 'incomplete',
      feedback: '請先點選出「2 個」意思強烈相反、構成映襯對比的詞語再送出喔！',
    };
  }
  const matchCount = unique.filter(
    (id) => task.chips.find((c) => c.id === id)?.isContrastPair
  ).length;

  if (matchCount === 2) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `修辭雷達超敏銳！${task.explanation}`,
    };
  }
  if (matchCount === 1) {
    return {
      passed: false,
      reasonKey: 'one_match',
      feedback: '你已經抓對其中 1 個對比詞囉！再看看另一張，換成意思跟它「剛好相反」的詞語！',
    };
  }
  return {
    passed: false,
    reasonKey: 'zero_match',
    feedback: '這兩個詞語並不是相反對比的關係喔！回到句子找找哪兩個詞一正一反、一高一低或一冷一熱！',
  };
}

export function evaluateStage3Ellipsis(
  task: Stage3EllipsisTask,
  selectedOptionId: string | null
): Stage3EllipsisEvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先讀一次對話裡的「……」，點選最符合的語氣效果再送出喔！',
    };
  }
  const chosen = task.options.find((o) => o.id === selectedOptionId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請從下面 3 個語氣選項中點選 1 個再送出喔！',
    };
  }
  if (chosen.isCorrect) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `語氣判讀滿分！${task.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

/* ============================================================================
 * 第 4 關｜麵包店「啟事」小主編（補齊缺漏要素 ＋ 破解「啟事 vs. 啟示」）
 * ========================================================================== */

export interface NoticeField {
  readonly key: string;
  readonly label: string;
  /** null 表示布告欄草稿故意漏掉此項重要資訊 */
  readonly value: string | null;
}

export interface Stage4Option {
  readonly id: string;
  readonly label: string;
  /** 補齊預覽用短文（讓布告欄即時呈現孩子的修改） */
  readonly previewText: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface Stage4NoticeMissingQuestion {
  readonly kind: 'missing_element';
  readonly id: string;
  readonly noticeTitle: string;
  readonly missingFieldKey: string;
  readonly fields: readonly NoticeField[];
  readonly prompt: string;
  readonly options: readonly Stage4Option[];
  readonly explanation: string;
}

export interface Stage4QishiDistinctionQuestion {
  readonly kind: 'qishi_distinction';
  readonly id: string;
  readonly boardLabel: string;
  readonly sentenceBefore: string;
  readonly sentenceAfter: string;
  readonly prompt: string;
  readonly options: readonly Stage4Option[];
  readonly explanation: string;
}

export type Stage4Question = Stage4NoticeMissingQuestion | Stage4QishiDistinctionQuestion;

export interface Stage4Round {
  readonly signature: string;
  readonly questions: readonly Stage4Question[];
}

export interface Stage4EvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'empty' | 'wrong_option' | 'solved';
  readonly feedback: string;
}

const STAGE4_MISSING_BANK: readonly Stage4NoticeMissingQuestion[] = [
  {
    kind: 'missing_element',
    id: 's4-miss-tasting-timeplace',
    noticeTitle: '免費試吃啟事',
    missingFieldKey: 'timePlace',
    fields: [
      { key: 'audience', label: '邀請對象', value: '森林裡所有愛吃麵包的動物朋友' },
      { key: 'purpose', label: '活動事由', value: '慶祝海鹽麵包新上市，現場免費試吃剛出爐吐司' },
      { key: 'timePlace', label: '時間與地點', value: null },
      { key: 'contact', label: '聯絡人', value: '麵包樹店長松鼠先生（樹洞 7 號）' },
    ],
    prompt: '動物朋友看了這張布告欄急著問：「到底什麼時候、要去哪裡試吃？」請幫主編補上最關鍵的缺漏便利貼！',
    options: [
      {
        id: 'opt-timeplace',
        label: '補上時間地點：本週六上午 9 點・大麵包樹下廣場',
        previewText: '本週六上午 9 點・大麵包樹下廣場',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'opt-recipe',
        label: '補上烘烤配方：高筋麵粉三杯加上半匙海鹽',
        previewText: '高筋麵粉三杯加上半匙海鹽',
        isCorrect: false,
        wrongHint: '布告欄現在少的是「什麼時候、在哪裡集合」喔！寫上配方大家還是不知道幾點去！',
      },
      {
        id: 'opt-diary',
        label: '補上店長心情：昨天睡得很飽，心情非常愉快',
        previewText: '昨天睡得很飽，心情非常愉快',
        isCorrect: false,
        wrongHint: '啟事要簡明告知重要資訊！再看一次布告欄上打著問號的那一欄缺什麼！',
      },
    ],
    explanation: '試吃啟事一定要寫清楚「時間與地點」，大家才不會撲空或跑錯地方！',
  },
  {
    kind: 'missing_element',
    id: 's4-miss-hiring-contact',
    noticeTitle: '徵烘焙學徒啟事',
    missingFieldKey: 'contact',
    fields: [
      { key: 'audience', label: '招募對象', value: '細心有耐心、喜歡揉麵團的森林夥伴 1 名' },
      { key: 'purpose', label: '招募事由', value: '學習揉麵與控火，週末協助出爐包裝海鹽麵包' },
      { key: 'timePlace', label: '面試時間地點', value: '本週日下午 2 點・大麵包樹二樓烘焙屋' },
      { key: 'contact', label: '聯絡人與方式', value: null },
    ],
    prompt: '小兔子好想來報名學徒，但讀完整張啟事卻不知道該找誰聯絡！請補上缺漏的要素：',
    options: [
      {
        id: 'opt-contact',
        label: '補上聯絡方式：請洽松鼠先生（樹洞信箱 7 號報名）',
        previewText: '請洽松鼠先生（樹洞信箱 7 號報名）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'opt-weather',
        label: '補上昨日天氣：森林昨天晴時多雲偶陣雨',
        previewText: '森林昨天晴時多雲偶陣雨',
        isCorrect: false,
        wrongHint: '天氣預報不會告訴小兔子該找誰報名喔！看看布告欄最後一格缺的是哪一項資訊！',
      },
      {
        id: 'opt-slogan',
        label: '補上故事心得：失敗是一種必要的調味',
        previewText: '失敗是一種必要的調味',
        isCorrect: false,
        wrongHint: '這句話很棒，但想報名的動物最急著知道「聯絡人是誰、去哪裡報名」喔！',
      },
    ],
    explanation: '徵才啟事缺少「聯絡人與聯絡方式」，想幫忙的朋友就找不到窗口報名！',
  },
  {
    kind: 'missing_element',
    id: 's4-miss-lost-item',
    noticeTitle: '尋物啟事',
    missingFieldKey: 'itemFeature',
    fields: [
      { key: 'itemFeature', label: '遺失物特徵', value: null },
      { key: 'timePlace', label: '遺失時間地點', value: '昨天傍晚 5 點・大麵包樹旋轉木梯旁' },
      { key: 'purpose', label: '啟事事由', value: '不慎遺失烘焙重要工具，拾獲歸還致贈熱麵包一份' },
      { key: 'contact', label: '聯絡人', value: '狗先生（松果木屋 3 號）' },
    ],
    prompt: '大家都很熱心想幫狗先生找東西，卻完全不知道他掉的是什麼！請補上正確要素：',
    options: [
      {
        id: 'opt-glove',
        label: '補上物品特徵：綠色格紋隔熱手套一雙（左邊繡有骨頭圖案）',
        previewText: '綠色格紋隔熱手套一雙（左邊繡有骨頭圖案）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'opt-price',
        label: '補上麵包價目：海鹽吐司一條 30 顆松果',
        previewText: '海鹽吐司一條 30 顆松果',
        isCorrect: false,
        wrongHint: '尋物啟事最重要的是寫清楚「掉了什麼東西、有什麼外觀特徵」，不是麵包價目表喔！',
      },
      {
        id: 'opt-menu',
        label: '補上揉麵教學：麵團揉好後要靜置發酵一小時',
        previewText: '麵團揉好後要靜置發酵一小時',
        isCorrect: false,
        wrongHint: '寫揉麵教學沒辦法幫大家認出失物！想想看「遺失物特徵」應該寫清楚什麼？',
      },
    ],
    explanation: '尋物啟事必須具體寫明「遺失物品的名稱、顏色與特徵」，別人才認得出來！',
  },
  {
    kind: 'missing_element',
    id: 's4-miss-workshop-purpose',
    noticeTitle: '烘焙分享會啟事',
    missingFieldKey: 'purpose',
    fields: [
      { key: 'audience', label: '邀請對象', value: '歡迎對做麵包有興趣的森林大朋友與小朋友' },
      { key: 'purpose', label: '活動事由', value: null },
      { key: 'timePlace', label: '時間與地點', value: '週五下午 4 點・大麵包樹二樓陽台' },
      { key: 'contact', label: '聯絡人', value: '貓小姐與松鼠先生（烘焙屋櫃檯）' },
    ],
    prompt: '布告欄有時間、地點和聯絡人，但路過的動物看不懂這場聚會到底要做什麼！請幫它補齊：',
    options: [
      {
        id: 'opt-purpose',
        label: '補上活動事由：由貓小姐與狗先生現場示範「揉麵與控火祕訣」',
        previewText: '由貓小姐與狗先生現場示範「揉麵與控火祕訣」',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'opt-brick',
        label: '補上烤爐歷史：這座烤爐是用紅磚一塊塊疊起來的',
        previewText: '這座烤爐是用紅磚一塊塊疊起來的',
        isCorrect: false,
        wrongHint: '大家想知道的是「週五下午 4 點這場活動要辦什麼內容」，再挑挑看哪一張講清楚事由！',
      },
      {
        id: 'opt-count',
        label: '補上去年紀錄：去年冬天一共烤出五百條麵包',
        previewText: '去年冬天一共烤出五百條麵包',
        isCorrect: false,
        wrongHint: '去年的產量數字並沒有說明「這次分享會要做什麼事」喔！看看另外兩張便利貼！',
      },
    ],
    explanation: '「事由」是啟事的核心，一定要清楚寫出舉辦什麼活動或通知什麼事情！',
  },
  {
    kind: 'missing_element',
    id: 's4-miss-lost-contact',
    noticeTitle: '尋物啟事',
    missingFieldKey: 'contact',
    fields: [
      { key: 'audience', label: '請求協助對象', value: '請親愛的森林鄰居們幫忙留意' },
      { key: 'purpose', label: '遺失物品與特徵', value: '遺失一把刻有松果花紋的木頭大湯匙' },
      { key: 'timePlace', label: '時間與地點', value: '週三傍晚・大麵包樹旁的草坪步道' },
      { key: 'contact', label: '聯絡人', value: null },
    ],
    prompt: '撿到湯匙的動物想把東西還回去，卻不知道該找誰聯絡！請幫布告欄補上缺漏的要素：',
    options: [
      {
        id: 'opt-contact',
        label: '補上聯絡人：請送至麵包樹烘焙屋櫃檯找松鼠先生',
        previewText: '請送至麵包樹烘焙屋櫃檯找松鼠先生',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'opt-color',
        label: '補上天氣紀錄：今天森林裡吹著涼爽的微風',
        previewText: '今天森林裡吹著涼爽的微風',
        isCorrect: false,
        wrongHint: '天氣好不好沒辦法讓撿到東西的朋友知道該拿去給誰喔！找找看哪一張寫明了聯絡方式！',
      },
      {
        id: 'opt-menu',
        label: '補上今日特餐：海鹽麵包每人限購兩顆',
        previewText: '海鹽麵包每人限購兩顆',
        isCorrect: false,
        wrongHint: '特餐消息和歸還湯匙沒有關係喔！想想看遺失物該送到哪裡、找誰最清楚？',
      },
    ],
    explanation: '尋物啟事一定要留下清楚的「聯絡人或歸還地點」，好心撿到的人才能順利物歸原主！',
  },
  {
    kind: 'missing_element',
    id: 's4-miss-recruit-time',
    noticeTitle: '小小學徒徵才啟事',
    missingFieldKey: 'timePlace',
    fields: [
      { key: 'audience', label: '徵求對象', value: '誠徵愛護烤爐、做事細心的森林小幫手一名' },
      { key: 'purpose', label: '工作內容', value: '協助擦拭烤盤、整理麵粉袋與招呼客人' },
      { key: 'timePlace', label: '時間與地點', value: null },
      { key: 'contact', label: '聯絡人', value: '請洽松鼠先生（紅磚烤爐旁報名）' },
    ],
    prompt: '小兔子很想報名當烘焙屋學徒，但布告欄漏寫了什麼時候面試、在哪裡集合！請幫它補齊：',
    options: [
      {
        id: 'opt-timeplace',
        label: '補上時間與地點：本週日上午 9 點・大麵包樹烘焙屋門口',
        previewText: '本週日上午 9 點・大麵包樹烘焙屋門口',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'opt-hobby',
        label: '補上店長興趣：松鼠先生最喜歡在下午聽鳥兒唱歌',
        previewText: '松鼠先生最喜歡在下午聽鳥兒唱歌',
        isCorrect: false,
        wrongHint: '大家想知道的是「幾點、在哪裡報名集合」，再挑挑看哪張便利貼寫得最清楚！',
      },
      {
        id: 'opt-flour',
        label: '補上食材產地：麵粉是由金黃小麥磨成的',
        previewText: '麵粉是由金黃小麥磨成的',
        isCorrect: false,
        wrongHint: '麵粉產地不是報名集合的時間與地點喔！看看另外兩張便利貼！',
      },
    ],
    explanation: '徵才或活動啟事必須清楚標示「時間與地點」，大家才不會白跑一趟！',
  },
];

const STAGE4_QISHI_BANK: readonly Stage4QishiDistinctionQuestion[] = [
  {
    kind: 'qishi_distinction',
    id: 's4-qishi-notice-1',
    boardLabel: '大麵包樹布告欄標題',
    sentenceBefore: '松鼠先生在樹幹上張貼了一張「免費試吃',
    sentenceAfter: '」，公開通知森林朋友週六來品嘗新麵包。',
    prompt: '這裡是「公開張貼、向大家通知事情」，應該選哪一個詞才不會鬧笑話？',
    options: [
      {
        id: 'qishi-event',
        label: '啟事（公開張貼、通知事情）',
        previewText: '啟事',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'qishi-lesson',
        label: '啟示（受到啟發、領悟道理）',
        previewText: '啟示',
        isCorrect: false,
        wrongHint: '「啟示」是指從故事或經驗裡領悟到的道理喔！貼在布告欄上公開通知「事情」要選哪個詞？',
      },
      {
        id: 'qishi-start',
        label: '起始（剛剛開始、起頭）',
        previewText: '起始',
        isCorrect: false,
        wrongHint: '「起始」是指事情的開端，不是張貼在布告欄上的公告名稱喔！',
      },
    ],
    explanation: '張貼在布告欄向大家公告「事情」（如尋物啟事、徵才啟事、試吃啟事），要用「事」字的「啟事」！',
  },
  {
    kind: 'qishi_distinction',
    id: 's4-qishi-lesson-1',
    boardLabel: '讀書心得小卡',
    sentenceBefore: '讀完《松鼠先生的麵包》，我得到一個珍貴的',
    sentenceAfter: '：原來失敗也是一種必要的調味！',
    prompt: '這裡講的是從故事裡「受到啟發、領悟到的道理」，應該填入哪一個詞？',
    options: [
      {
        id: 'qishi-lesson',
        label: '啟示（受到啟發、領悟道理）',
        previewText: '啟示',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'qishi-event',
        label: '啟事（公開張貼、通知事情）',
        previewText: '啟事',
        isCorrect: false,
        wrongHint: '「啟事」是貼在牆上通知大家的公告（如尋物啟事）；這裡是讀故事領悟到的「道理啟發」喔！',
      },
      {
        id: 'qishi-start',
        label: '起始（剛剛開始、起頭）',
        previewText: '起始',
        isCorrect: false,
        wrongHint: '「起始」是開始的意思，和讀完故事領悟道理不同喔！再比較另外兩個同音詞！',
      },
    ],
    explanation: '「啟示」是指受到啟發而明白某個道理，所以「故事給我的啟示」要用顯示的「示」！',
  },
  {
    kind: 'qishi_distinction',
    id: 's4-qishi-notice-2',
    boardLabel: '貓小姐的尋物紙條',
    sentenceBefore: '貓小姐找不到心愛的木頭擀麵棍，趕緊寫了一張「尋物',
    sentenceAfter: '」釘在麵包樹布告欄上。',
    prompt: '要貼在布告欄「公開通知大家幫忙找東西」，應該寫哪一個詞？',
    options: [
      {
        id: 'qishi-event',
        label: '啟事（公開張貼、通知事情）',
        previewText: '啟事',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'qishi-lesson',
        label: '啟示（受到啟發、領悟道理）',
        previewText: '啟示',
        isCorrect: false,
        wrongHint: '小心這個最常見錯別字！貼出來「通知大家一件事」要用「事」，「啟示」是啟發道理喔！',
      },
      {
        id: 'qishi-start',
        label: '起始（剛剛開始、起頭）',
        previewText: '起始',
        isCorrect: false,
        wrongHint: '尋物公告不是「剛剛開始」的意思，想想看「通知事情」該配哪個字！',
      },
    ],
    explanation: '「尋物啟事」是公開陳述並通知大家幫忙找失物這件「事」，千萬別誤寫成啟示！',
  },
  {
    kind: 'qishi_distinction',
    id: 's4-qishi-lesson-2',
    boardLabel: '實驗反思筆記',
    sentenceBefore: '這次烤麵包失敗雖然讓人懊惱，卻給了我很大的',
    sentenceAfter: '，讓我學會先觀察火候再調整。',
    prompt: '從失敗經驗中「獲得啟發與領悟」，空格裡應該選哪一個詞？',
    options: [
      {
        id: 'qishi-lesson',
        label: '啟示（受到啟發、領悟道理）',
        previewText: '啟示',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'qishi-event',
        label: '啟事（公開張貼、通知事情）',
        previewText: '啟事',
        isCorrect: false,
        wrongHint: '「啟事」是寫在紙上公開張貼的通知；這裡並不是貼公告，而是獲得內心的啟發喔！',
      },
      {
        id: 'qishi-start',
        label: '起始（剛剛開始、起頭）',
        previewText: '起始',
        isCorrect: false,
        wrongHint: '這裡不是講開始的時間點，而是講從經驗中悟出道理，再看看哪個詞有「啟發」意思！',
      },
    ],
    explanation: '從經驗中獲得啟發、明白道理，就要使用「啟示」！',
  },
  {
    kind: 'qishi_distinction',
    id: 's4-qishi-notice-3',
    boardLabel: '社區服務公告欄',
    sentenceBefore: '烘焙屋即將搬到陽光更充足的新樹洞，門口貼出了「搬遷',
    sentenceAfter: '」提醒老顧客新地址。',
    prompt: '這裡是「張貼公告向顧客通知搬家這件事」，應該選哪一個詞？',
    options: [
      {
        id: 'qishi-event',
        label: '啟事（公開張貼、通知事情）',
        previewText: '啟事',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'qishi-lesson',
        label: '啟示（受到啟發、領悟道理）',
        previewText: '啟示',
        isCorrect: false,
        wrongHint: '「啟示」是指領悟到的啟發道理；貼在門口公開通知搬家這件事要用哪個字呢？',
      },
      {
        id: 'qishi-start',
        label: '起始（剛剛開始、起頭）',
        previewText: '起始',
        isCorrect: false,
        wrongHint: '「起始」代表開頭，並不是公告通知的名稱喔！再比較看看！',
      },
    ],
    explanation: '向大家公開告知搬家、徵才、尋物等事情，一律寫作「啟事」！',
  },
  {
    kind: 'qishi_distinction',
    id: 's4-qishi-lesson-3',
    boardLabel: '森林自然觀察日記',
    sentenceBefore: '觀察貓小姐細心揉麵的模樣，帶給松鼠先生一個重要',
    sentenceAfter: '：原來凡事按部就班，成果才會扎實。',
    prompt: '這裡是指從觀察別人當中「領悟到的道理與收穫」，應該填哪一個詞？',
    options: [
      {
        id: 'qishi-lesson',
        label: '啟示（受到啟發、領悟道理）',
        previewText: '啟示',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'qishi-event',
        label: '啟事（公開張貼、通知事情）',
        previewText: '啟事',
        isCorrect: false,
        wrongHint: '這裡沒有要張貼公告通知事情，而是心裡受到啟發悟出道理喔！',
      },
      {
        id: 'qishi-start',
        label: '起始（剛剛開始、起頭）',
        previewText: '起始',
        isCorrect: false,
        wrongHint: '「起始」是指開始起頭，和內心領悟道理不同喔！再挑挑看！',
      },
    ],
    explanation: '從觀察、閱讀或生活經驗中受到啟發並領悟道理，都要用「啟示」！',
  },
];

/**
 * 產出第 4 關一輪 3 題（2 題布告欄補齊缺漏要素 ＋ 1 題破解「啟事 vs. 啟示」）
 */
export function generateStage4Round(
  rng: MandarinRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): Stage4Round {
  const [picked] = generateFreshProcedural<Stage4Round>({
    deckKey: 'mandarin-4a-l07:stage4:round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    generator: () => {
      const pickedMissing = drawFreshItems({
        deckKey: 'mandarin-4a-l07:stage4:missing',
        pool: STAGE4_MISSING_BANK,
        getId: (q) => q.id,
        count: 2,
        rng,
      }).map((q) => ({
        ...q,
        options: shuffleOptionsAntiOrigin(q.options, rng),
      }));
      const [pickedQishiRaw] = drawFreshItems({
        deckKey: 'mandarin-4a-l07:stage4:qishi',
        pool: STAGE4_QISHI_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });
      const pickedQishi: Stage4QishiDistinctionQuestion = {
        ...pickedQishiRaw,
        options: shuffleOptionsAntiOrigin(pickedQishiRaw.options, rng),
      };
      const questions: Stage4Question[] = [pickedMissing[0], pickedMissing[1], pickedQishi];
      const signature = questions.map((q) => q.id).join('|');
      return { signature, questions };
    },
    getSignature: (round) => round.signature,
  });
  return picked;
}

export function evaluateStage4Answer(
  question: Stage4Question,
  selectedOptionId: string | null
): Stage4EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback:
        question.kind === 'missing_element'
          ? '先點選一張便利貼補到木頭布告欄上，再按「核准張貼」喔！'
          : '先點選正確的詞語填入布告欄空白處，再按「確認校對」喔！',
    };
  }
  const chosen = question.options.find((o) => o.id === selectedOptionId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請從選項中點選 1 張再送出喔！',
    };
  }
  if (chosen.isCorrect) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `主編校對滿分！${question.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

/* ============================================================================
 * 第 5 關｜烘焙室邏輯挑戰室（動態 5 選 3：矛盾法庭 ↔ 因果骨牌 ＋ 抓錯／推理 ＋ 課文核心推論）
 * ========================================================================== */

export interface MandarinMythReason {
  readonly id: string;
  readonly text: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface MandarinMythTask {
  readonly id: string;
  readonly title: string;
  readonly reporterClaim: string;
  readonly expectedVerdict: 'correct' | 'wrong';
  readonly reasons: readonly [MandarinMythReason, MandarinMythReason, MandarinMythReason];
  readonly explanation: string;
}

export interface MandarinDeductionCard {
  readonly id: string;
  readonly name: string;
  readonly roleTag: string;
  readonly clueA: string;
  readonly clueB: string;
}

export interface MandarinDeductionTask {
  readonly id: string;
  readonly title: string;
  readonly story: string;
  readonly clues: readonly string[];
  readonly cards: readonly [
    MandarinDeductionCard,
    MandarinDeductionCard,
    MandarinDeductionCard,
    MandarinDeductionCard,
  ];
  readonly correctCardId: string;
  readonly explanation: string;
}

export interface MandarinInferenceOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface MandarinCoreInferenceTask {
  readonly id: string;
  readonly title: string;
  readonly quoteBanner: string;
  readonly scenario: string;
  readonly options: readonly [
    MandarinInferenceOption,
    MandarinInferenceOption,
    MandarinInferenceOption,
  ];
  readonly explanation: string;
}

export type MandarinStage5ClassicTask =
  | { readonly kind: 'myth'; readonly task: MandarinMythTask }
  | { readonly kind: 'deduction'; readonly task: MandarinDeductionTask };

export interface MandarinL07Stage5DynamicRound {
  readonly signature: string;
  readonly newKind: CausalThinkingGameKind;
  readonly classicSlot: ClassicLogicSlot;
  readonly newTask: CausalDominoQuestion | ContradictionCourtQuestion;
  readonly classicTask: MandarinStage5ClassicTask;
  readonly inferenceTask: MandarinCoreInferenceTask;
}

export function buildMandarinL07CausalDomino(
  rng: MandarinRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): CausalDominoQuestion {
  const templates = [
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l07-cd-salt',
        signature: 'md-l07-cd-salt',
        templateId: 'md-l07-cd-salt',
        chainBadge: '故事因果骨牌',
        chainTitle: '眼淚怎麼變成海鹽麵包的祕密？',
        orderedSteps: [
          {
            id: 'step-learn',
            tag: '烘焙歷程',
            text: '反覆烤焦受挫後，向貓小姐學揉麵、狗先生學搧火',
          },
          {
            id: 'step-cry',
            tag: '烘焙歷程',
            text: '第一批金黃麵包出爐，松鼠先生感動得淚如雨下',
          },
          {
            id: 'step-compare',
            tag: '烘焙歷程',
            text: '自己吃沾到眼淚的麵包鹹甜剛好，朋友試吃卻嫌太甜',
          },
          {
            id: 'step-salt',
            tag: '烘焙歷程',
            text: '悟出少了鹹味並加鹽改良配方，大獲森林動物讚賞',
          },
        ],
        slotHints: [
          '想想看最一開始發生了什麼事？要先克服烤焦，才會有第一批金黃麵包出爐喔！',
          '第 2 步要承接學會揉麵控火後的喜悅：第一批成功出爐時松鼠先生做了什麼？',
          '第 3 步是出現味覺差異的關鍵轉折：為什麼他自己吃跟朋友吃感覺不一樣？',
          '最後一步才是找到解法並迎來大成功的結局喔！',
        ],
        summaryText: '從請教改進 ➔ 出爐感動落淚 ➔ 發現鹹甜差異 ➔ 加鹽大成功，失敗果然是最好的調味！',
        rng,
      }),
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l07-cd-notice',
        signature: 'md-l07-cd-notice',
        templateId: 'md-l07-cd-notice',
        chainBadge: '布告欄因果骨牌',
        chainTitle: '一場大成功的麵包試吃會怎麼辦成的？',
        orderedSteps: [
          {
            id: 'step-idea',
            tag: '開店企劃',
            text: '松鼠先生研發出全新海鹽麵包，想邀森林朋友免費品嘗',
          },
          {
            id: 'step-post',
            tag: '開店企劃',
            text: '在麵包樹幹貼出完整「試吃啟事」，寫明時間、地點與聯絡人',
          },
          {
            id: 'step-arrive',
            tag: '開店企劃',
            text: '森林動物看懂公告資訊，週六上午準時聚在麵包樹下廣場',
          },
          {
            id: 'step-boom',
            tag: '開店企劃',
            text: '大家試吃後稱讚鹹甜適中，麵包樹烘焙屋從此人氣滿滿',
          },
        ],
        slotHints: [
          '第 1 步要有「起心動念的目標」：要先研發出新麵包，才會決定辦試吃會喔！',
          '第 2 步要讓大家知道消息：靠什麼工具才能讓森林動物都看見時間地點？',
          '第 3 步是動物們看完公告後的行動，先到場聚集才能開始試吃喔！',
          '最後一步才是大家試吃稱讚、店裡生意變好的結果！',
        ],
        summaryText: '有好作品 ➔ 寫清楚啟事要素 ➔ 大家準時赴約 ➔ 試吃大獲好評，好溝通讓好麵包被看見！',
        rng,
      }),
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l07-cd-mentor',
        signature: 'md-l07-cd-mentor',
        templateId: 'md-l07-cd-mentor',
        chainBadge: '請教學習骨牌',
        chainTitle: '松鼠先生怎麼突破連續烤焦的難關？',
        orderedSteps: [
          {
            id: 'm1-burnt',
            tag: '發現問題',
            text: '連續烤出焦黑麵包堆積如山，松鼠先生意識到自己方法有誤',
          },
          {
            id: 'm2-cat',
            tag: '請教揉麵',
            text: '主動向擅長烘焙的貓小姐請教，學習反覆折疊揉麵技巧',
          },
          {
            id: 'm3-dog',
            tag: '請教控火',
            text: '接著跟著狗先生練習搧火控溫，讓紅磚烤爐火力均勻穩定',
          },
          {
            id: 'm4-gold',
            tag: '成功出爐',
            text: '把兩位好朋友的訣竅合在一起實作，終於烤出金黃香軟的麵包',
          },
        ],
        slotHints: [
          '第 1 步是先發現自己遇到什麼困難，才會有請教的動機喔！',
          '第 2 步是先準備好進烤爐前的麵團，要先找誰學揉麵呢？',
          '第 3 步是把揉好的麵團放進紅磚烤爐後，要找誰學控制火候？',
          '最後一步才是綜合學到的技巧、成功烤出金黃麵包！',
        ],
        summaryText: '發現烤焦問題 ➔ 虛心學揉麵 ➔ 認真學控火 ➔ 烤出金黃麵包，虛心請教讓進步更快！',
        rng,
      }),
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l07-cd-feedback',
        signature: 'md-l07-cd-feedback',
        templateId: 'md-l07-cd-feedback',
        chainBadge: '回饋改良骨牌',
        chainTitle: '誠實回饋怎麼幫麵包變得更美味？',
        orderedSteps: [
          {
            id: 'f1-share',
            tag: '邀請試吃',
            text: '第一批金黃麵包出爐後，松鼠先生端出來請貓小姐與狗先生試吃',
          },
          {
            id: 'f2-honest',
            tag: '真誠回饋',
            text: '好朋友坦白說出「這塊麵包味道好像有點太甜」，沒有敷衍稱讚',
          },
          {
            id: 'f3-check',
            tag: '對比找因',
            text: '松鼠先生疑惑地回想兩塊麵包的差異，驚覺自己那塊沾了鹹眼淚',
          },
          {
            id: 'f4-recipe',
            tag: '改良配方',
            text: '在麵團中加入適量鹽巴平衡甜度，研發出人人稱讚的海鹽招牌麵包',
          },
        ],
        slotHints: [
          '第 1 步要先有「端出麵包請朋友品嘗」的動作喔！',
          '第 2 步是朋友品嘗完之後，給了什麼真誠的味覺建議？',
          '第 3 步是聽見建議後，松鼠先生動腦對比，發現了什麼關鍵差異？',
          '最後一步才是把發現變成穩定配方，做出海鹽招牌麵包！',
        ],
        summaryText: '邀請試吃 ➔ 傾聽誠實回饋 ➔ 對比找差異 ➔ 加鹽改良配方，好建議是進步的禮物！',
        rng,
      }),
  ];

  const indexed = templates.map((build, idx) => ({ id: `l07-cd-${idx}`, build }));
  const [picked] = generateFreshProcedural<CausalDominoQuestion>({
    deckKey: 'mandarin-4a-l07:stage5:domino',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 16,
    maxHistorySize: 8,
    generator: () => {
      const [chosen] = drawFreshItems({
        deckKey: 'mandarin-4a-l07:stage5:domino:tpl',
        pool: indexed,
        getId: (t) => t.id,
        count: 1,
        rng,
      });
      return chosen.build();
    },
    getSignature: (q) => q.signature,
  });
  return picked;
}

interface SaltCourtWorld {
  addedSaltBeforeBake: boolean;
  catTaughtDough: boolean;
  dogFoundTooSweet: boolean;
}

interface HelperCourtWorld {
  everBurntBread: boolean;
  catDemonstratedDough: boolean;
  dogControlledFire: boolean;
}

interface NoticeCourtWorld {
  hasTimeAndPlace: boolean;
  isPublicNoticeWord: boolean;
  heldAtBreadTree: boolean;
}

interface LessonCourtWorld {
  failureHelpedImprove: boolean;
  friendsGaveHonestTip: boolean;
  breadSoldWell: boolean;
}

export function buildMandarinL07ContradictionCourt(
  rng: MandarinRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): ContradictionCourtQuestion {
  const templates = [
    () => {
      const predicates = [
        {
          id: 'oven_log',
          satisfies: (w: SaltCourtWorld) => !w.addedSaltBeforeBake,
        },
        {
          id: 'rumor_salt',
          satisfies: (w: SaltCourtWorld) => w.addedSaltBeforeBake,
        },
        {
          id: 'cat_clue',
          satisfies: (w: SaltCourtWorld) => w.catTaughtDough,
        },
        {
          id: 'dog_clue',
          satisfies: (w: SaltCourtWorld) => w.dogFoundTooSweet,
        },
      ];
      const allWorlds: SaltCourtWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ addedSaltBeforeBake: a, catTaughtDough: b, dogFoundTooSweet: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['oven_log', 'rumor_salt'],
        { addedSaltBeforeBake: false, catTaughtDough: true, dogFoundTooSweet: true },
        { addedSaltBeforeBake: true, catTaughtDough: true, dogFoundTooSweet: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l07-cc-salt',
        signature: 'md-l07-cc-salt',
        templateId: 'md-l07-cc-salt',
        caseBadge: '烘焙坊矛盾法庭',
        caseTitle: '第一批麵包到底有沒有加鹽？',
        rawClues: [
          {
            id: 'oven_log',
            speaker: '烤爐配料紀錄',
            text: '第一批出爐麵包的原始配料單只寫了麵粉、奶油和糖，完全沒有放鹽巴。',
            badgeText: '紙本紀錄',
          },
          {
            id: 'rumor_salt',
            speaker: '森林小道消息',
            text: '松鼠先生烤第一批麵包之前，早就先在麵團裡加了兩大匙海鹽。',
            badgeText: '口耳傳言',
          },
          {
            id: 'cat_clue',
            speaker: '貓小姐證詞',
            text: '進烤爐之前，我在木桌旁示範怎麼把麵團揉得更香軟有彈性。',
            badgeText: '現場證詞',
          },
          {
            id: 'dog_clue',
            speaker: '狗先生證詞',
            text: '我試吃沒沾到眼淚的那一塊麵包時，覺得味道有點太甜了。',
            badgeText: '試吃心得',
          },
        ],
        conflictPair: ['oven_log', 'rumor_salt'],
        rawReasons: [
          {
            id: 'r-correct',
            text: '一張說第一批原始配料完全沒加鹽，另一張卻說烤前就加了兩大匙海鹽，不可能同時成立！',
            isCorrect: true,
          },
          {
            id: 'r-wrong-cat',
            text: '因為貓小姐只會揉麵團，所以她不能站在烤爐旁邊看麵包出爐。',
            isCorrect: false,
          },
          {
            id: 'r-wrong-dog',
            text: '因為狗先生只喜歡吃鹹肉骨頭，所以他試吃任何麵包都會嫌太甜。',
            isCorrect: false,
          },
        ],
        resolutionSummary:
          '第一批麵包烤前並沒有加鹽，是松鼠先生感動落淚滴上眼淚，才意外發現鹹甜調和的祕密！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
    () => {
      const predicates = [
        {
          id: 'diary_burnt',
          satisfies: (w: HelperCourtWorld) => w.everBurntBread,
        },
        {
          id: 'gossip_perfect',
          satisfies: (w: HelperCourtWorld) => !w.everBurntBread,
        },
        {
          id: 'cat_role',
          satisfies: (w: HelperCourtWorld) => w.catDemonstratedDough,
        },
        {
          id: 'dog_role',
          satisfies: (w: HelperCourtWorld) => w.dogControlledFire,
        },
      ];
      const allWorlds: HelperCourtWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ everBurntBread: a, catDemonstratedDough: b, dogControlledFire: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['diary_burnt', 'gossip_perfect'],
        { everBurntBread: true, catDemonstratedDough: true, dogControlledFire: true },
        { everBurntBread: false, catDemonstratedDough: true, dogControlledFire: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l07-cc-burnt',
        signature: 'md-l07-cc-burnt',
        templateId: 'md-l07-cc-burnt',
        caseBadge: '烘焙坊矛盾法庭',
        caseTitle: '松鼠先生是一次就烤成功的嗎？',
        rawClues: [
          {
            id: 'diary_burnt',
            speaker: '松鼠先生烘焙日記',
            text: '剛開業時麵包反覆烤焦堆積如山，我向朋友請教後才成功烤出金黃麵包。',
            badgeText: '親筆日記',
          },
          {
            id: 'gossip_perfect',
            speaker: '森林八卦快報',
            text: '松鼠先生天生手藝無敵，從頭到尾連一顆焦黑麵包都沒烤壞過。',
            badgeText: '快報傳言',
          },
          {
            id: 'cat_role',
            speaker: '貓小姐筆記',
            text: '揉麵團要反覆按壓折疊，烤出來的麵包口感才會鬆軟好吃。',
            badgeText: '技巧筆記',
          },
          {
            id: 'dog_role',
            speaker: '狗先生筆記',
            text: '我幫忙看著紅磚烤爐並示範搧火，讓爐溫保持剛剛好。',
            badgeText: '控火筆記',
          },
        ],
        conflictPair: ['diary_burnt', 'gossip_perfect'],
        rawReasons: [
          {
            id: 'r-correct',
            text: '一張記錄烤焦的麵包堆積如山，另一張卻宣稱從沒烤壞過任何一顆，兩件事完全互相打架！',
            isCorrect: true,
          },
          {
            id: 'r-wrong-1',
            text: '因為貓小姐和狗先生平常會吵架，所以不可能同時去麵包樹幫忙。',
            isCorrect: false,
          },
          {
            id: 'r-wrong-2',
            text: '因為紅磚烤爐只能烤吐司，沒辦法烤出金黃色的麵包。',
            isCorrect: false,
          },
        ],
        resolutionSummary:
          '松鼠先生並非天生零失誤，而是經歷反覆烤焦、虛心請教與調整，才烤出美味麵包！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
    () => {
      const predicates = [
        { id: 'board_copy', satisfies: (w: NoticeCourtWorld) => w.hasTimeAndPlace },
        { id: 'memo_blank', satisfies: (w: NoticeCourtWorld) => !w.hasTimeAndPlace },
        { id: 'word_check', satisfies: (w: NoticeCourtWorld) => w.isPublicNoticeWord },
        { id: 'tree_venue', satisfies: (w: NoticeCourtWorld) => w.heldAtBreadTree },
      ];
      const allWorlds: NoticeCourtWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ hasTimeAndPlace: a, isPublicNoticeWord: b, heldAtBreadTree: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['board_copy', 'memo_blank'],
        { hasTimeAndPlace: true, isPublicNoticeWord: true, heldAtBreadTree: true },
        { hasTimeAndPlace: false, isPublicNoticeWord: true, heldAtBreadTree: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l07-cc-notice',
        signature: 'md-l07-cc-notice',
        templateId: 'md-l07-cc-notice',
        caseBadge: '布告欄矛盾法庭',
        caseTitle: '試吃啟事到底有沒有寫時間和地點？',
        rawClues: [
          {
            id: 'board_copy',
            speaker: '布告欄照片存檔',
            text: '貼在樹幹上的試吃啟事清清楚楚寫著「週六上午十點・大麵包樹廣場」。',
            badgeText: '存檔照片',
          },
          {
            id: 'memo_blank',
            speaker: '森林訪客回報',
            text: '這張試吃啟事完全漏寫了活動時間與地點，根本看不出何時何地參加。',
            badgeText: '訪客回報',
          },
          {
            id: 'word_check',
            speaker: '主編用字備忘',
            text: '張貼在布告欄公開通知活動的標題，應正確寫作「試吃啟事」。',
            badgeText: '用字備忘',
          },
          {
            id: 'tree_venue',
            speaker: '現場佈置紀錄',
            text: '試吃當天木桌和麵包籃都整齊擺放在大麵包樹下。',
            badgeText: '場地紀錄',
          },
        ],
        conflictPair: ['board_copy', 'memo_blank'],
        rawReasons: [
          {
            id: 'r-correct',
            text: '一張存檔顯示時間與地點寫得很清楚，另一張卻說完全漏寫時間地點，兩者互相打架！',
            isCorrect: true,
          },
          {
            id: 'r-wrong-1',
            text: '因為「啟事」只能用來找遺失物，不能拿來辦試吃活動。',
            isCorrect: false,
          },
          {
            id: 'r-wrong-2',
            text: '因為大麵包樹下不能擺放木桌與麵包籃。',
            isCorrect: false,
          },
        ],
        resolutionSummary:
          '一份合格的啟事必須清楚交代事由、時間地點與聯絡人，照片存檔和漏寫回報不可能同時為真！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
    () => {
      const predicates = [
        { id: 'story_quote', satisfies: (w: LessonCourtWorld) => w.failureHelpedImprove },
        { id: 'claim_useless', satisfies: (w: LessonCourtWorld) => !w.failureHelpedImprove },
        { id: 'friend_tip', satisfies: (w: LessonCourtWorld) => w.friendsGaveHonestTip },
        { id: 'bakery_hit', satisfies: (w: LessonCourtWorld) => w.breadSoldWell },
      ];
      const allWorlds: LessonCourtWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ failureHelpedImprove: a, friendsGaveHonestTip: b, breadSoldWell: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['story_quote', 'claim_useless'],
        { failureHelpedImprove: true, friendsGaveHonestTip: true, breadSoldWell: true },
        { failureHelpedImprove: false, friendsGaveHonestTip: true, breadSoldWell: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l07-cc-theme',
        signature: 'md-l07-cc-theme',
        templateId: 'md-l07-cc-theme',
        caseBadge: '讀後感矛盾法庭',
        caseTitle: '失敗經驗對松鼠先生到底有沒有幫助？',
        rawClues: [
          {
            id: 'story_quote',
            speaker: '課文心得摘錄',
            text: '松鼠先生體悟到「失敗是一種必要的調味」，挫折幫他發現加鹽改良的關鍵。',
            badgeText: '課文摘錄',
          },
          {
            id: 'claim_useless',
            speaker: '森林讀書筆記',
            text: '松鼠先生認為先前的失敗經驗毫無幫助，早知道就該立刻放棄不再試烤。',
            badgeText: '讀書筆記',
          },
          {
            id: 'friend_tip',
            speaker: '試吃紀錄卡',
            text: '動物朋友誠實提醒麵包太甜，幫助松鼠先生察覺鹹味差異。',
            badgeText: '試吃紀錄',
          },
          {
            id: 'bakery_hit',
            speaker: '烘焙屋帳本',
            text: '海鹽麵包改良推出後深受歡迎，森林動物紛紛排隊品嘗。',
            badgeText: '店務紀錄',
          },
        ],
        conflictPair: ['story_quote', 'claim_useless'],
        rawReasons: [
          {
            id: 'r-correct',
            text: '一張指出失敗是必要的調味並帶來改良關鍵，另一張卻說失敗毫無幫助應該放棄，完全矛盾！',
            isCorrect: true,
          },
          {
            id: 'r-wrong-1',
            text: '因為朋友誠實提醒太甜是不友善的表現，所以和帳本衝突。',
            isCorrect: false,
          },
          {
            id: 'r-wrong-2',
            text: '因為海鹽麵包大受歡迎就代表松鼠先生從來沒流過淚。',
            isCorrect: false,
          },
        ],
        resolutionSummary:
          '《松鼠先生的麵包》想傳遞的是接納挫折並轉化為成長養分，而非遇到失敗就放棄！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
  ];

  const indexed = templates.map((build, idx) => ({ id: `l07-cc-${idx}`, build }));
  const [picked] = generateFreshProcedural<ContradictionCourtQuestion>({
    deckKey: 'mandarin-4a-l07:stage5:court',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 16,
    maxHistorySize: 8,
    generator: () => {
      const [chosen] = drawFreshItems({
        deckKey: 'mandarin-4a-l07:stage5:court:tpl',
        pool: indexed,
        getId: (t) => t.id,
        count: 1,
        rng,
      });
      return chosen.build();
    },
    getSignature: (q) => q.signature,
  });
  return picked;
}

const STAGE5_MYTH_BANK: readonly MandarinMythTask[] = [
  {
    id: 's5-myth-failure',
    title: '森林報稿件抓錯偵探',
    reporterClaim:
      '菜鳥記者寫道：「松鼠先生最後決定忘掉烤焦的經驗，因為失敗對烤麵包一點幫助也沒有。」',
    expectedVerdict: 'wrong',
    reasons: [
      {
        id: 'm-ok',
        text: '寫錯了！正是因為歷經烤焦、請教朋友與感動落淚，才發現眼淚鹹味的祕密，領悟「失敗是必要的調味」！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'm-w1',
        text: '寫錯了！因為松鼠先生最後改行賣起水果汁，不再烤麵包了。',
        isCorrect: false,
        wrongHint: '松鼠先生沒有轉行賣果汁喔！回想故事結尾他怎麼評價「成功」和「失敗」？',
      },
      {
        id: 'm-w2',
        text: '寫對了！失敗的烤焦麵包不能吃，所以整個經驗都是白費力氣。',
        isCorrect: false,
        wrongHint: '如果沒有前面烤焦的挫折與感動落淚，他能發現鹹甜交織的祕訣嗎？再想一想！',
      },
    ],
    explanation: '失敗不是白費力氣，而是幫助松鼠先生發現「加鹽調味」關鍵的珍貴養分！',
  },
  {
    id: 's5-myth-notice',
    title: '布告欄規則抓錯偵探',
    reporterClaim:
      '菜鳥記者寫道：「張貼尋物『啟示』只要寫『我掉了東西』就好，不用寫物品特徵和聯絡人。」',
    expectedVerdict: 'wrong',
    reasons: [
      {
        id: 'n-ok',
        text: '寫錯了！公開通知公告應寫作「啟事」，且必須寫明遺失物特徵、時間地點與聯絡人，別人才幫得上忙！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'n-w1',
        text: '寫錯了！因為布告欄只能貼免費試吃公告，不能貼尋物公告。',
        isCorrect: false,
        wrongHint: '布告欄當然可以貼尋物啟事喔！問題出在記者寫錯字，還漏了什麼重要要素？',
      },
      {
        id: 'n-w2',
        text: '寫對了！文字越短越好，特徵跟聯絡人等別人猜出來就行。',
        isCorrect: false,
        wrongHint: '不寫東西長什麼樣、也不寫找誰聯絡，就算撿到了也無從歸還喔！',
      },
    ],
    explanation: '張貼公告要寫「啟事」而非「啟示」，且要素齊全才能讓別人順利幫忙！',
  },
  {
    id: 's5-myth-cat-dog',
    title: '森林報稿件抓錯偵探',
    reporterClaim:
      '菜鳥記者寫道：「松鼠先生完全不問任何人意見，自己一個人閉門造車就烤出金黃麵包。」',
    expectedVerdict: 'wrong',
    reasons: [
      {
        id: 'cd-ok',
        text: '寫錯了！松鼠先生在烤焦後虛心向貓小姐學揉麵、跟狗先生學搧火控溫，靠請教合作才突破難關！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'cd-w1',
        text: '寫錯了！因為貓小姐和狗先生根本不住在同一片森林裡。',
        isCorrect: false,
        wrongHint: '貓小姐和狗先生都在森林裡熱心幫忙松鼠先生喔！回想他們分別教了什麼技巧！',
      },
      {
        id: 'cd-w2',
        text: '寫對了！問朋友意見會顯得沒自信，自己亂烤最快成功。',
        isCorrect: false,
        wrongHint: '自己亂烤時麵包烤焦堆積如山喔！想想虛心請教帶來什麼改變！',
      },
    ],
    explanation: '松鼠先生願意向擅長揉麵與控火的朋友虛心請教，才成功走出烤焦挫折！',
  },
  {
    id: 's5-myth-ellipsis',
    title: '標點符號抓錯偵探',
    reporterClaim:
      '菜鳥記者寫道：「狗先生說『嗯……有點太甜了……』裡的刪節號，是用來表示他非常生氣在罵人。」',
    expectedVerdict: 'wrong',
    reasons: [
      {
        id: 'el-ok',
        text: '寫錯了！這裡的刪節號表示語氣猶豫停頓、欲言又止，展現狗先生顧慮朋友心情的體貼！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'el-w1',
        text: '寫錯了！因為中文句子裡絕對不可以使用刪節號。',
        isCorrect: false,
        wrongHint: '刪節號（……）是常用的中文標點符號喔！想想它在對話中傳達什麼語氣！',
      },
      {
        id: 'el-w2',
        text: '寫對了！只要文章出現刪節號就代表說話的人在大發脾氣。',
        isCorrect: false,
        wrongHint: '大發脾氣多半會用驚嘆號大喊，刪節號反而是語氣放慢、停頓猶豫喔！',
      },
    ],
    explanation: '對話裡的刪節號能細膩呈現說話停頓、猶豫或感動哽咽的情緒！',
  },
];

const STAGE5_DEDUCTION_BANK: readonly MandarinDeductionTask[] = [
  {
    id: 's5-ded-helper',
    title: '烘焙屋人物線索推理',
    story: '依據 3 條故事線索，先點「標記排除」淘汰不符合的角色卡，再點「選為真身」鎖定人物！',
    clues: [
      '線索 1：他不是這間麵包樹烘焙屋的老闆',
      '線索 2：他有幫忙解決麵包烤不好的問題',
      '線索 3：他負責示範控制爐火與搧火技巧',
    ],
    cards: [
      {
        id: 'dog',
        name: '狗先生',
        roleTag: '熱心幫手',
        clueA: '負責示範控制烤爐火候與搧火',
        clueB: '試吃麵包後誠實說出「有點太甜」',
      },
      {
        id: 'cat',
        name: '貓小姐',
        roleTag: '熱心幫手',
        clueA: '在木桌旁耐心示範揉麵團技巧',
        clueB: '幫助松鼠先生改善麵團口感',
      },
      {
        id: 'squirrel',
        name: '松鼠先生',
        roleTag: '烘焙屋老闆',
        clueA: '住在麵包樹上立志烤出美味麵包',
        clueB: '從眼淚鹹味悟出加鹽調味祕訣',
      },
      {
        id: 'rabbit',
        name: '小兔子客人',
        roleTag: '森林顧客',
        clueA: '看到試吃啟事後前來品嘗麵包',
        clueB: '並未參與揉麵或烤爐控火教學',
      },
    ],
    correctCardId: 'dog',
    explanation: '不是老闆、有幫忙克服烤焦且負責示範搧火控溫的，正是熱心的狗先生！',
  },
  {
    id: 's5-ded-bread',
    title: '神祕麵包口味線索推理',
    story: '麵包籃裡有 4 種不同階段烤出的麵包，請用 3 條線索逐一排除，鎖定唯一符合的那一款！',
    clues: [
      '線索 1：這一批麵包表面金黃香軟，完全沒有烤焦',
      '線索 2：不是只吃得出死甜、讓朋友皺眉的那一塊',
      '線索 3：是刻意在配方裡加入適量鹽巴、讓大家讚不絕口的招牌款',
    ],
    cards: [
      {
        id: 'sea_salt',
        name: '改良海鹽招牌麵包',
        roleTag: '大受好評',
        clueA: '烤得金黃鬆軟、香氣四溢',
        clueB: '刻意在配方加鹽，鹹甜交織人人稱讚',
      },
      {
        id: 'tear_bread',
        name: '沾到眼淚的那一塊',
        roleTag: '意外發現',
        clueA: '表面金黃沒烤焦、鹹甜剛好',
        clueB: '鹹味來自滴落的眼淚，並非烤前配方加鹽',
      },
      {
        id: 'too_sweet',
        name: '第一批未沾淚麵包',
        roleTag: '試吃回饋',
        clueA: '第一批沒烤焦的成功出爐款',
        clueB: '沒有任何鹹味，動物朋友試吃嫌太甜',
      },
      {
        id: 'burnt',
        name: '早期焦黑麵包',
        roleTag: '初期試作',
        clueA: '火候沒抓準導致外皮焦黑',
        clueB: '在木桌旁堆積如山',
      },
    ],
    correctCardId: 'sea_salt',
    explanation: '同時符合金黃不烤焦、不嫌太甜、且在配方刻意加鹽大獲好評的，正是「改良海鹽招牌麵包」！',
  },
  {
    id: 's5-ded-cat',
    title: '揉麵達人線索推理',
    story: '森林裡有 4 位和麵包樹烘焙屋有關的夥伴，請依 3 條線索淘汰不符合的卡片，找出真正答案！',
    clues: [
      '線索 1：他不是在紅磚烤爐前幫忙搧火的那一位',
      '線索 2：他不是第一次來試吃的普通顧客',
      '線索 3：他熱心示範反覆按壓折疊麵團的訣竅',
    ],
    cards: [
      {
        id: 'cat',
        name: '貓小姐',
        roleTag: '揉麵專家',
        clueA: '耐心教松鼠先生把麵團揉得香軟有彈性',
        clueB: '不是負責烤爐搧火的幫手',
      },
      {
        id: 'dog',
        name: '狗先生',
        roleTag: '控火幫手',
        clueA: '在紅磚烤爐旁示範搧火控溫',
        clueB: '協助確認第一批麵包味道',
      },
      {
        id: 'squirrel',
        name: '松鼠先生',
        roleTag: '烘焙屋老闆',
        clueA: '是虛心向朋友學習揉麵的主角',
        clueB: '並非示範揉麵技巧的指導者',
      },
      {
        id: 'deer',
        name: '梅花鹿顧客',
        roleTag: '試吃來賓',
        clueA: '看到試吃啟事而來的新客人',
        clueB: '沒有參與烘焙技巧示範',
      },
    ],
    correctCardId: 'cat',
    explanation: '不負責搧火、不是普通顧客、且示範揉麵折疊技巧的，正是溫柔熱心的貓小姐！',
  },
  {
    id: 's5-ded-notice-card',
    title: '合格布告欄啟事線索推理',
    story: '桌上有 4 張待審核的森林布告欄稿件，請用 3 條線索排除不合格的草稿，挑出唯一能張貼的成品！',
    clues: [
      '線索 1：標題正確使用公開通知事情的「啟事」，沒有寫成「啟示」',
      '線索 2：清楚寫明了活動的時間與地點',
      '線索 3：有留下明確的聯絡人方便大家詢問',
    ],
    cards: [
      {
        id: 'notice_perfect',
        name: '完整版試吃啟事',
        roleTag: '四要素齊全',
        clueA: '標題寫作「免費試吃啟事」',
        clueB: '時間、地點、事由與聯絡人松鼠先生皆完整',
      },
      {
        id: 'notice_wrong_word',
        name: '錯字版試吃「啟示」',
        roleTag: '標題誤用',
        clueA: '將公告誤寫成道理領悟的「啟示」',
        clueB: '時間地點與聯絡人都有寫',
      },
      {
        id: 'notice_no_time',
        name: '漏時間版徵才啟事',
        roleTag: '缺時間地點',
        clueA: '標題正確寫作「徵才啟事」',
        clueB: '忘記寫面試時間與地點',
      },
      {
        id: 'notice_no_contact',
        name: '漏聯絡人版尋物啟事',
        roleTag: '缺聯絡人',
        clueA: '標題正確寫作「尋物啟事」且有時間地點',
        clueB: '沒有留下聯絡人姓名或歸還處',
      },
    ],
    correctCardId: 'notice_perfect',
    explanation: '同時寫對「啟事」且事由、時間地點、聯絡人缺一不可的，正是「完整版試吃啟事」！',
  },
];

const STAGE5_INFERENCE_BANK: readonly MandarinCoreInferenceTask[] = [
  {
    id: 's5-inf-quote-meaning',
    title: '課文核心主旨深度推論',
    quoteBanner: '「原來成功是一種美妙的滋味，而失敗是一種必要的調味！」',
    scenario:
      '松鼠先生把失敗比喻成做麵包時「必要的調味」，他最想傳達給讀者的核心想法是什麼？',
    options: [
      {
        id: 'inf-ok',
        label: '失敗不是丟臉的終點，每一次受挫後的反思與改進，都會讓最後的成功更有滋味！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'inf-w1',
        label: '以後每次烤麵包前都要故意大哭一場，把眼淚滴進麵團裡才會好吃。',
        isCorrect: false,
        wrongHint: '松鼠先生後來是用「鹽巴」代替眼淚喔！想想看這句話想比喻什麼人生道理？',
      },
      {
        id: 'inf-w2',
        label: '只要把麵包故意烤焦一點，就能當成最受歡迎的招牌口味賣給大家。',
        isCorrect: false,
        wrongHint: '動物朋友喜歡的不是烤焦味，而是松鼠先生從挫折中領悟出的改良配方喔！',
      },
    ],
    explanation: '作者用烘焙「調味」作比喻，讓我們明白：接納失敗、虛心請教並修正，就是通往成功的祕訣！',
  },
  {
    id: 's5-inf-life-transfer',
    title: '生活情境品德思辨',
    quoteBanner: '「從信心滿滿，到垂頭喪氣，再到悟出祕訣大獲讚賞」',
    scenario:
      '小宇練直笛一直吹破音，沮喪得想把笛子收起來。若用《松鼠先生的麵包》的故事鼓勵他，哪一句最貼切？',
    options: [
      {
        id: 'life-ok',
        label: '破音就像烤焦的麵包一樣是必經的調味，找老師或同學請教按孔和吹氣力道，一定能越吹越美妙！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'life-w1',
        label: '既然一開始吹不好，就代表你完全沒天分，乾脆永遠不要再碰直笛了。',
        isCorrect: false,
        wrongHint: '如果松鼠先生烤焦就放棄，森林裡就吃不到招牌海鹽麵包囉！換個鼓勵他改進的方法！',
      },
      {
        id: 'life-w2',
        label: '不用問別人怎麼吹，只要每天繼續用一模一樣的錯誤方式硬吹就好。',
        isCorrect: false,
        wrongHint: '回想松鼠先生是怎麼突破烤焦的？他有虛心向貓小姐和狗先生請教並調整方法喔！',
      },
    ],
    explanation: '遇到挫折不放棄，像松鼠先生一樣虛心請教、找出原因再調整，就是把失敗變成成長調味！',
  },
  {
    id: 's5-inf-structure',
    title: '閱讀策略・故事轉折推論',
    quoteBanner: '「自己吃鹹甜剛好 ➔ 朋友試吃嫌太甜 ➔ 頓悟眼淚鹹味」',
    scenario:
      '為什麼故事裡安排「動物朋友試吃說太甜」這段小挫折，而不是第一批出爐就直接圓滿結束？',
    options: [
      {
        id: 'str-ok',
        label: '因為朋友誠實的回饋讓松鼠先生發現自己那塊沾了眼淚，進而找出能穩定做出美味的真正祕訣！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'str-w1',
        label: '因為動物朋友故意想嘲笑松鼠先生，不希望他的麵包店開張成功。',
        isCorrect: false,
        wrongHint: '貓小姐和狗先生之前還熱心教他揉麵和搧火，他們是真心幫忙給建議的好朋友喔！',
      },
      {
        id: 'str-w2',
        label: '因為松鼠先生不應該請朋友試吃，自己覺得好吃就足夠了。',
        isCorrect: false,
        wrongHint: '如果沒請朋友試吃，其他客人買回去都會嫌太甜！想想看「不同角度的回饋」帶來什麼發現！',
      },
    ],
    explanation: '傾聽朋友真誠的回饋，才讓松鼠先生對比出「眼淚的鹹味」，找到讓每一顆麵包都好吃的方法！',
  },
  {
    id: 's5-inf-honest-friend',
    title: '人際溝通與善意回饋思辨',
    quoteBanner: '「嗯……這麵包的味道好像……有點太甜了……」',
    scenario:
      '好朋友做了一張海報請你給意見，你發現標題少寫了活動時間。效法狗先生的做法，怎麼回應最貼心又有幫助？',
    options: [
      {
        id: 'fb-ok',
        label: '先肯定海報插畫很用心，再溫和提醒「如果補上活動時間，大家就更清楚什麼時候參加喔！」',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'fb-w1',
        label: '怕他難過，所以明知漏掉時間也只說「完美極了，一個字都不用改」。',
        isCorrect: false,
        wrongHint: '如果都不提醒，到時候大家不知道幾點集合就可惜了！想想怎麼把真話說得既誠懇又溫柔！',
      },
      {
        id: 'fb-w2',
        label: '當著全班的面大笑說他做事粗心大意、整張海報都沒用。',
        isCorrect: false,
        wrongHint: '嘲笑會傷了朋友的心！回想狗先生說話時的小心翼翼與善意！',
      },
    ],
    explanation: '像狗先生一樣「誠實又顧慮對方感受」地提出具體建議，才是最珍貴的好友回饋！',
  },
  {
    id: 's5-inf-team-learning',
    title: '學習策略・虛心請教推論',
    quoteBanner: '「向貓小姐學揉麵 ➔ 向狗先生學搧火 ➔ 融會貫通烤出金黃麵包」',
    scenario:
      '松鼠先生同時向貓小姐和狗先生學習不同的本領，這件事在我們平常課業與生活學習上給了什麼啟發？',
    options: [
      {
        id: 'tm-ok',
        label: '每個人都有不同專長，拆解問題並向對的人虛心學習，能幫自己更快突破瓶頸！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'tm-w1',
        label: '只要全部事情都交給朋友代做，自己站在旁邊看就不用練習了。',
        isCorrect: false,
        wrongHint: '松鼠先生不是請朋友代烤，而是自己親手跟著練習揉麵和控火喔！',
      },
      {
        id: 'tm-w2',
        label: '遇到不會的題目千萬不能問別人，問了就代表自己很笨。',
        isCorrect: false,
        wrongHint: '主動請教不懂的地方反而是聰明又勇敢的表現喔！再讀讀第一個選項！',
      },
    ],
    explanation: '拆解難題、虛心向各有所長的夥伴學習並親自練習，是克服困難的高效策略！',
  },
  {
    id: 's5-inf-contrast-effect',
    title: '寫作手法深度鑑賞',
    quoteBanner: '「原本信心滿滿 ➔ 烤焦垂頭喪氣 ➔ 加鹽大獲讚賞」',
    scenario:
      '作者在課文中安排了「信心滿滿」與「垂頭喪氣」等多次情緒起伏與映襯對比，對讀故事有什麼效果？',
    options: [
      {
        id: 'ef-ok',
        label: '讓讀者更能感同身受主角經歷挫折的辛苦，也讓最後成功時的感動與道理更深刻！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'ef-w1',
        label: '只是為了湊字數把課文寫長，跟故事想表達的道理完全無關。',
        isCorrect: false,
        wrongHint: '如果把挫折全都刪掉，我們還能體會「失敗是必要的調味」嗎？想想高低對比的力量！',
      },
      {
        id: 'ef-w2',
        label: '是為了證明松鼠先生的心情很不穩定、不適合開麵包店。',
        isCorrect: false,
        wrongHint: '松鼠先生的心情起伏很真實自然，而且他沒有被低落打敗喔！再挑挑看！',
      },
    ],
    explanation: '透過情緒起伏與映襯對比，讓讀者在高低轉折中深刻感受到主角努力不懈的成長力量！',
  },
];

/**
 * 組成第 5 關「動態 5 選 3」輪替題組：
 * - Step 0：因果骨牌 ↔ 矛盾法庭（相鄰輪次優先切換）
 * - Step 1：故事抓錯偵探 ↔ 線索排除推理（隨機輪替）
 * - Step 2：課文核心推論與生活品德思辨
 */
export function generateMandarinL07Stage5Round(
  rng: MandarinRngFn = Math.random,
  options: CausalStage5PoolOptions = {}
): MandarinL07Stage5DynamicRound {
  const { newKind, classicSlot } = pickNextCausalPoolKinds(rng, options);

  const newTask =
    newKind === 'causal_domino'
      ? buildMandarinL07CausalDomino(rng, options.prevSignatures)
      : buildMandarinL07ContradictionCourt(rng, options.prevSignatures);

  const classicTask: MandarinStage5ClassicTask =
    classicSlot === 'detective'
      ? (() => {
          const [picked] = drawFreshItems({
            deckKey: 'mandarin-4a-l07:stage5:myth',
            pool: STAGE5_MYTH_BANK,
            getId: (t) => t.id,
            count: 1,
            rng,
          });
          const shuffledReasons = shuffleOptionsAntiOrigin(picked.reasons, rng) as [
            MandarinMythReason,
            MandarinMythReason,
            MandarinMythReason,
          ];
          return {
            kind: 'myth',
            task: { ...picked, reasons: shuffledReasons },
          };
        })()
      : (() => {
          const [picked] = drawFreshItems({
            deckKey: 'mandarin-4a-l07:stage5:deduction',
            pool: STAGE5_DEDUCTION_BANK,
            getId: (t) => t.id,
            count: 1,
            rng,
          });
          const shuffledCards = shuffleOptionsAntiOrigin(picked.cards, rng) as [
            MandarinDeductionCard,
            MandarinDeductionCard,
            MandarinDeductionCard,
            MandarinDeductionCard,
          ];
          return {
            kind: 'deduction',
            task: { ...picked, cards: shuffledCards },
          };
        })();

  const [pickedInf] = drawFreshItems({
    deckKey: 'mandarin-4a-l07:stage5:inference',
    pool: STAGE5_INFERENCE_BANK,
    getId: (t) => t.id,
    count: 1,
    rng,
  });
  const inferenceTask: MandarinCoreInferenceTask = {
    ...pickedInf,
    options: shuffleOptionsAntiOrigin(pickedInf.options, rng) as [
      MandarinInferenceOption,
      MandarinInferenceOption,
      MandarinInferenceOption,
    ],
  };

  const signature = `${newTask.signature}|${classicTask.task.id}|${inferenceTask.id}`;
  return {
    signature,
    newKind,
    classicSlot,
    newTask,
    classicTask,
    inferenceTask,
  };
}

export function evaluateStage5Myth(
  task: MandarinMythTask,
  verdict: 'correct' | 'wrong' | null,
  reasonId: string | null
): { passed: boolean; reasonKey: 'incomplete' | 'wrong_verdict' | 'wrong_reason' | 'solved'; feedback: string } {
  if (!verdict || !reasonId) {
    return {
      passed: false,
      reasonKey: 'incomplete',
      feedback: '請先判斷菜鳥記者的說法「寫對了／寫錯了」，再選出 1 句理由送出喔！',
    };
  }
  if (verdict !== task.expectedVerdict) {
    return {
      passed: false,
      reasonKey: 'wrong_verdict',
      feedback: '再仔細讀一次菜鳥記者的話！對照課文故事與啟事規範，這段說法其實有破綻喔！',
    };
  }
  const chosen = task.reasons.find((r) => r.id === reasonId);
  if (!chosen || !chosen.isCorrect) {
    return {
      passed: false,
      reasonKey: 'wrong_reason',
      feedback:
        chosen?.wrongHint ||
        '你已經抓出記者寫錯囉！再對比 3 個理由，選出真正符合故事與語文規則的那一句！',
    };
  }
  return {
    passed: true,
    reasonKey: 'solved',
    feedback: `審稿抓錯成功！${task.explanation}`,
  };
}

export function evaluateStage5Deduction(
  task: MandarinDeductionTask,
  selectedCardId: string | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_card' | 'solved'; feedback: string } {
  if (!selectedCardId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先對照 3 條線索（可用「標記排除」淘汰不合卡片），再點「選為真身」送出喔！',
    };
  }
  if (selectedCardId === task.correctCardId) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `線索推理滿分！${task.explanation}`,
    };
  }
  const picked = task.cards.find((c) => c.id === selectedCardId);
  return {
    passed: false,
    reasonKey: 'wrong_card',
    feedback: `「${picked?.name ?? '這張卡'}」沒有同時符合上面的每一條線索喔！試著先把它「標記排除」，再檢查看看其他卡片！`,
  };
}

export function evaluateStage5Inference(
  task: MandarinCoreInferenceTask,
  selectedOptionId: string | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_option' | 'solved'; feedback: string } {
  if (!selectedOptionId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先讀完故事名言與情境，點選最貼切的想法再按「送出思辨」喔！',
    };
  }
  const chosen = task.options.find((o) => o.id === selectedOptionId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請從下面 3 張想法卡中點選 1 張再送出喔！',
    };
  }
  if (chosen.isCorrect) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `深度推論滿分！${task.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}
