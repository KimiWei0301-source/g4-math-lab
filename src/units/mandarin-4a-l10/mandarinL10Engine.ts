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
import { drawFreshItems, generateFreshProcedural } from '../../utils/antiRepeatDeck';

/**
 * 翰林四上國語第 10 課《海中的熱帶雨林》（作者：林瑋・說明文）純邏輯引擎
 * - 零 React、零 DOM、零語音（嚴守國語零中文 TTS、零紅叉、零斜線分數）
 * - 受控隨機出題 ＋ 防原序洗牌（附確定性左旋回退）
 * - 統一答錯回饋：第一次錯絕不公布答案、保留原本作答、即時給針對性線索
 */

export type MandarinL10RngFn = () => number;

function safeUnitRandom(rng: MandarinL10RngFn): number {
  const value = rng();
  if (!Number.isFinite(value)) return 0.37;
  if (value < 0) return 0;
  if (value >= 1) return 0.999999;
  return value;
}

export function shuffleL10Items<T>(
  items: readonly T[],
  rng: MandarinL10RngFn = Math.random
): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(safeUnitRandom(rng) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 防原序洗牌：確保結果絕不等於原始順序（若洗牌退化則確定性左旋 1 格）
 */
export function shuffleL10OptionsAntiOrigin<T extends { id: string }>(
  items: readonly T[],
  rng: MandarinL10RngFn = Math.random
): T[] {
  if (items.length <= 1) return [...items];
  const origKey = items.map((x) => x.id).join('|');
  for (let attempt = 0; attempt < 6; attempt++) {
    const candidate = shuffleL10Items(items, rng);
    if (candidate.map((x) => x.id).join('|') !== origKey) {
      return candidate;
    }
  }
  return [...items.slice(1), items[0]];
}

/* ============================================================================
 * 第 1 關｜「艹／敬」辨字＆多音字潛水站
 * ========================================================================== */

export type L10Stage1Category = 'radical' | 'confusable' | 'polyphone';

export interface L10Stage1Option {
  readonly id: string;
  readonly label: string;
  readonly sublabel: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface L10Stage1Question {
  readonly id: string;
  readonly category: L10Stage1Category;
  readonly categoryLabel: string;
  readonly focusBadge: string;
  readonly sentence: string;
  readonly prompt: string;
  readonly options: readonly L10Stage1Option[];
  readonly explanation: string;
}

export interface L10Stage1Round {
  readonly signature: string;
  readonly questions: readonly L10Stage1Question[];
}

export interface L10Stage1EvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'empty' | 'wrong_option' | 'solved';
  readonly feedback: string;
}

const L10_STAGE1_RADICAL_BANK: readonly L10Stage1Question[] = [
  {
    id: 'l10-s1-rad-zao',
    category: 'radical',
    categoryLabel: '「艹／敬」部件辨識',
    focusBadge: '艹 草字頭',
    sentence: '健康珊瑚紅、黃、綠、藍的美麗色彩，其實來自珊瑚蟲體內共生的海【？】。',
    prompt: '表示水中的植物類生物，上方應帶有「艹」草字頭，請選出正確的字！',
    options: [
      {
        id: 'zao-algae',
        label: '藻',
        sublabel: '海藻、藻類（艹部＋水，與水生植物有關）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'zao-dry',
        label: '燥',
        sublabel: '乾燥、燥熱（火部，形容缺少水分）',
        isCorrect: false,
        wrongHint: '「燥」左邊是火部，指乾燥缺水；住在珊瑚蟲體內的「海＿」是水生植物，找帶有「艹」草字頭和三點水的字！',
      },
      {
        id: 'zao-restless',
        label: '躁',
        sublabel: '急躁、浮躁（足部，形容心情不安）',
        isCorrect: false,
        wrongHint: '「躁」左邊是足部，形容心情焦急坐立不安；想想水裡的植物該配哪個部首喔！',
      },
    ],
    explanation: '「藻」上方有「艹」草字頭代表植物、左邊三點水代表生長在水裡，記住造字線索就不會寫混！',
  },
  {
    id: 'l10-s1-rad-jing-warn',
    category: 'radical',
    categoryLabel: '「艹／敬」部件辨識',
    focusBadge: '敬 字部件（非艹部）',
    sentence: '珊瑚大面積白化是大自然發出的嚴重【？】告，提醒人類趕快減少環境汙染。',
    prompt: '由「敬」字上方部件加上「言」部組成，表示「用言語提醒戒備」的是哪個字？',
    options: [
      {
        id: 'jing-warn',
        label: '警',
        sublabel: '警告、警戒（敬＋言，言語提醒注意）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'jing-surprise',
        label: '驚',
        sublabel: '驚訝、吃驚（敬＋馬，形容受嚇震驚）',
        isCorrect: false,
        wrongHint: '「驚」下面是馬部，形容馬受驚或人感到驚訝；「＿告」是出聲提醒戒備，想想下面該配哪個部首！',
      },
      {
        id: 'jing-respect',
        label: '敬',
        sublabel: '尊敬、敬畏（攴部，表達恭敬尊重）',
        isCorrect: false,
        wrongHint: '「敬」指尊重禮敬（如尊敬、敬禮）；要表達「出言提醒防範」，還需要把「言」部加在下面喔！',
      },
    ],
    explanation: '「警、驚、敬」都不是草字頭植物家族！「警」下面有「言」部，用來表示出聲「警告、警戒」！',
  },
  {
    id: 'l10-s1-rad-jing-surprise',
    category: 'radical',
    categoryLabel: '「艹／敬」部件辨識',
    focusBadge: '敬 字部件（非艹部）',
    sentence: '潛水員看見上百萬種海洋生物共同棲息在珊瑚礁，不禁【？】嘆大自然的奧妙。',
    prompt: '由「敬」字部件搭配「馬」部，表示「感到震驚、意想不到」的是哪一個字？',
    options: [
      {
        id: 'jing-amaze',
        label: '驚',
        sublabel: '驚嘆、驚訝（敬＋馬，吃驚讚嘆）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'jing-alert',
        label: '警',
        sublabel: '警告、警衛（敬＋言，提醒防備）',
        isCorrect: false,
        wrongHint: '「警」下面是言部，用於警告、警惕；看到海底奇景而震驚讚嘆，找下面有「馬」部的字喔！',
      },
      {
        id: 'jing-view',
        label: '景',
        sublabel: '風景、景色（日部，自然景致）',
        isCorrect: false,
        wrongHint: '「景」是日部，指眼睛看到的風景景色，不是表達心裡「＿嘆、＿訝」的動作喔！',
      },
    ],
    explanation: '「驚」由「敬」與「馬」組成，原本形容馬受驚奔躍，後來引申為「驚訝、驚嘆」，和草字頭無關！',
  },
  {
    id: 'l10-s1-rad-jing-respect',
    category: 'radical',
    categoryLabel: '「艹／敬」部件辨識',
    focusBadge: '敬 字部件（非艹部）',
    sentence: '我們拜訪美麗的珊瑚礁海域時，應該帶著【？】畏自然的心，確實遵守海洋規範。',
    prompt: '表示「尊重、有禮貌地對待」，左上方與「警、驚」共享部件的是哪個字？',
    options: [
      {
        id: 'jing-revere',
        label: '敬',
        sublabel: '敬畏、尊敬（攴部，誠心尊重）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'jing-guard',
        label: '警',
        sublabel: '警告、機警（言部，提醒戒備）',
        isCorrect: false,
        wrongHint: '「警」多了言部，指警告或戒備；表達對大自然誠心尊重與「尊＿、＿畏」不用加言部喔！',
      },
      {
        id: 'jing-compete',
        label: '競',
        sublabel: '競爭、競賽（立部，互相比賽）',
        isCorrect: false,
        wrongHint: '「競」是指比賽較量（如競賽），不是懷著尊重的心情對待大自然喔！',
      },
    ],
    explanation: '「敬」上方部件不是草字頭「艹」，記清楚「海藻（艹部）」與「敬、警、驚」的差異就不怕寫錯！',
  },
];

const L10_STAGE1_CONFUSABLE_BANK: readonly L10Stage1Question[] = [
  {
    id: 'l10-s1-conf-zhu-plant',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '株 ／ 珠',
    sentence: '別被像樹枝的外型騙了！一【？】珊瑚其實是由成千上萬隻珊瑚蟲組成的動物。',
    prompt: '用來計算樹木、花草或枝狀珊瑚的量詞，左邊應該搭配哪一個部首？',
    options: [
      {
        id: 'zhu-stem',
        label: '株',
        sublabel: '一株珊瑚、植株（木部，樹枝狀量詞）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'zhu-pearl',
        label: '珠',
        sublabel: '珍珠、水珠（玉部，圓潤晶瑩小物）',
        isCorrect: false,
        wrongHint: '「珠」左邊是斜玉旁，用來形容圓圓亮亮的珍珠或水珠；計算像樹枝般分叉的「一＿珊瑚」要用木部喔！',
      },
      {
        id: 'zhu-spider',
        label: '蛛',
        sublabel: '蜘蛛（虫部，結網小生物）',
        isCorrect: false,
        wrongHint: '「蛛」是蜘蛛的專用字，不能當作計算「一＿植物、一＿珊瑚」的量詞喔！',
      },
    ],
    explanation: '因為珊瑚外型像分枝的小樹，所以量詞借用木部的「株」（一株珊瑚）；「珍珠、水珠」才用玉部的「珠」！',
  },
  {
    id: 'l10-s1-conf-jiao-reef',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '礁 ／ 焦',
    sentence: '許多珊瑚聚集在一起，經過長時間累積形成堅硬的珊瑚【？】，成了魚兒的家。',
    prompt: '指海中由岩石或珊瑚蟲骨骼堆疊而成的硬塊，左邊應該加上哪一個部首？',
    options: [
      {
        id: 'jiao-reef',
        label: '礁',
        sublabel: '珊瑚礁、礁岩（石部，海中堅硬岩礁）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'jiao-scorch',
        label: '焦',
        sublabel: '烤焦、焦急（火部，受火燒黑或著急）',
        isCorrect: false,
        wrongHint: '「焦」下面四點火代表火，指烤焦或心裡焦急；海裡堅硬如石的珊瑚岩塊應該找「石」部喔！',
      },
      {
        id: 'jiao-banana',
        label: '蕉',
        sublabel: '香蕉、芭蕉（艸部，草本水果植物）',
        isCorrect: false,
        wrongHint: '「蕉」上方有草字頭，指香蕉等植物；堅硬如岩石的珊瑚「＿」要選石部的字喔！',
      },
    ],
    explanation: '珊瑚礁像海裡的岩石城堡，所以左邊加上「石」部寫作「礁」；「烤焦、焦急」則是火部的「焦」！',
  },
  {
    id: 'l10-s1-conf-cai-pick',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '採 ／ 彩',
    sentence: '浮潛時請用眼睛欣賞就好，不傷害、不破壞，也不可以隨意【？】集珊瑚或海星。',
    prompt: '表示「用手摘取、撿拾收集」，左邊需要加上哪一個部首才正確？',
    options: [
      {
        id: 'cai-collect',
        label: '採',
        sublabel: '採集、採摘（手部，用手摘取收集）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'cai-color',
        label: '彩',
        sublabel: '色彩、繽紛彩色（彡部，花紋顏色）',
        isCorrect: false,
        wrongHint: '「彩」右邊三撇表示色彩光采（如色彩繽紛）；伸出手去摘取、撿拾的動作要找「提手旁」喔！',
      },
      {
        id: 'cai-step',
        label: '踩',
        sublabel: '踩踏、踩到（足部，用腳往下踏）',
        isCorrect: false,
        wrongHint: '「踩」是足部，表示用腳踏在上面（如踩踏）；課文裡的「＿集」是指用手摘取收集喔！',
      },
    ],
    explanation: '「採集」需要伸手摘取，所以是提手旁的「採」；「色彩繽紛」形容顏色豐富，則是彡部的「彩」！',
  },
  {
    id: 'l10-s1-conf-gou-buy',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '購 ／ 構',
    sentence: '海洋活動規範提醒我們：不飼養、不【？】買，也不食用珊瑚礁生物。',
    prompt: '表示「花錢買賣物品」，左邊應該搭配古時候象徵錢幣的哪個部首？',
    options: [
      {
        id: 'gou-buy',
        label: '購',
        sublabel: '購買、採購（貝部，與錢幣交易有關）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'gou-struct',
        label: '構',
        sublabel: '結構、構造（木部，搭架組合而成）',
        isCorrect: false,
        wrongHint: '「構」左邊是木部，指建築或物體的結構（如構造）；跟花錢「＿買」有關的字，古人會用「貝」部喔！',
      },
      {
        id: 'gou-ditch',
        label: '溝',
        sublabel: '水溝、溝通（水部，水流通道）',
        isCorrect: false,
        wrongHint: '「溝」是三點水，和水流或彼此交流（溝通）有關，不是花錢買東西的意思喔！',
      },
    ],
    explanation: '古代曾用貝殼當作貨幣，所以「購買、財富、贈送」都從「貝」部；木部的「構」則是「結構、構造」！',
  },
  {
    id: 'l10-s1-conf-gou-struct',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '購 ／ 構',
    sentence: '珊瑚礁立體交錯的結【？】，能為魚類、海星和海龜遮風擋浪、提供藏身處。',
    prompt: '表示「像木架般堆疊組合而成的形體組織」，應該選哪一個字？',
    options: [
      {
        id: 'gou-structure',
        label: '構',
        sublabel: '結構、構造（木部，搭建組成形體）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'gou-purchase',
        label: '購',
        sublabel: '購買、選購（貝部，花錢買東西）',
        isCorrect: false,
        wrongHint: '「購」是貝部，用在花錢「購買」；形容珊瑚礁像木頭屋架般的立體「結＿」，要找木部喔！',
      },
      {
        id: 'gou-enough',
        label: '夠',
        sublabel: '足夠、夠用（夕部，數量充足）',
        isCorrect: false,
        wrongHint: '「夠」表示數量滿足（如足夠），不是「結＿、＿造」的字喔！',
      },
    ],
    explanation: '「結構、構造」像搭建木屋一樣組合支撐，所以是木部的「構」；花錢買賣才是貝部的「購」！',
  },
];

const L10_STAGE1_POLYPHONE_BANK: readonly L10Stage1Question[] = [
  {
    id: 'l10-s1-poly-feng4',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '許多「縫」隙',
    sentence: '珊瑚礁有許多「縫」隙，不僅可以讓小魚藏身躲避大魚，也能提供食物。',
    prompt: '這裡的「縫」是名詞，指岩石或珊瑚之間的小空隙，應該唸哪一個讀音？',
    options: [
      {
        id: 'feng-4',
        label: 'ㄈㄥˋ',
        sublabel: '四聲（名詞：縫隙、裂縫、門縫）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'feng-2',
        label: 'ㄈㄥˊ',
        sublabel: '二聲（動詞：縫補、縫衣服、裁縫）',
        isCorrect: false,
        wrongHint: '「ㄈㄥˊ」（二聲）是用針線把布連起來的動作（如縫補）；「縫隙」指中間的小空隙，要唸四聲喔！',
      },
      {
        id: 'feng-1',
        label: 'ㄈㄥ',
        sublabel: '一聲（干擾讀音）',
        isCorrect: false,
        wrongHint: '「縫」沒有一聲「ㄈㄥ」的讀音喔！分辨一下「動詞縫補（二聲）」和「名詞縫隙（四聲）」的差別！',
      },
    ],
    explanation: '「縫」當名詞「空隙」時唸四聲 ㄈㄥˋ（縫隙、裂縫）；當動詞「用針線連補」時才唸二聲 ㄈㄥˊ（縫補）！',
  },
  {
    id: 'l10-s1-poly-feng2',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '細心「縫」補',
    sentence: '出門淨灘前，哥哥把磨破洞的帆布袋用針線仔細「縫」補好，繼續重複使用。',
    prompt: '這裡的「縫」是動詞，指用針線把破洞連起來修補，應該唸哪一個讀音？',
    options: [
      {
        id: 'feng-2',
        label: 'ㄈㄥˊ',
        sublabel: '二聲（動詞：縫補、縫衣、裁縫）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'feng-4',
        label: 'ㄈㄥˋ',
        sublabel: '四聲（名詞：縫隙、裂縫、牆縫）',
        isCorrect: false,
        wrongHint: '「ㄈㄥˋ」（四聲）指小空隙（如珊瑚礁縫隙）；這裡是「用針線修補」的動作，想想該唸幾聲！',
      },
      {
        id: 'feng-3',
        label: 'ㄈㄥˇ',
        sublabel: '三聲（干擾讀音）',
        isCorrect: false,
        wrongHint: '「縫」只有二聲（縫補）和四聲（縫隙），沒有三聲喔！先看它在句子裡是動作還是空隙！',
      },
    ],
    explanation: '用針線把布料連起來是動作，唸二聲 ㄈㄥˊ（縫補、裁縫）；若是珊瑚礁的空隙才唸四聲 ㄈㄥˋ！',
  },
  {
    id: 'l10-s1-poly-cang2',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '小魚「藏」身',
    sentence: '繽紛的珊瑚礁像海底迷宮，讓海星、小丑魚和幼魚有安全的地方可以「藏」身。',
    prompt: '這裡的「藏」是動詞，表示「隱蔽、躲起來不讓天敵發現」，應該唸哪一個讀音？',
    options: [
      {
        id: 'cang-2',
        label: 'ㄘㄤˊ',
        sublabel: '二聲（動詞：藏身、躲藏、隱藏）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'zang-4',
        label: 'ㄗㄤˋ',
        sublabel: '四聲（名詞：寶藏、礦藏、庫藏）',
        isCorrect: false,
        wrongHint: '「ㄗㄤˋ」（四聲）是指珍貴的「寶藏」；小魚躲進縫隙裡的動作是「躲＿、＿身」，再聽聽聲母與聲調！',
      },
      {
        id: 'chang-2',
        label: 'ㄔㄤˊ',
        sublabel: '捲舌音（干擾讀音）',
        isCorrect: false,
        wrongHint: '「藏」不是捲舌音 ㄔㄤˊ 喔！記住動詞「躲藏、藏身」要唸平舌二聲！',
      },
    ],
    explanation: '「藏身、躲藏」表示隱蔽躲起來的動作，唸 ㄘㄤˊ；指「海洋寶藏」這種珍貴儲存物時才唸 ㄗㄤˋ！',
  },
  {
    id: 'l10-s1-poly-zang4',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '海洋寶「藏」',
    sentence: '珊瑚礁孕育了超過一百萬種動植物，是地球最值得人類守護的自然寶「藏」。',
    prompt: '這裡的「藏」是名詞，指「極為珍貴的資源寶庫」，應該唸哪一個讀音？',
    options: [
      {
        id: 'zang-4',
        label: 'ㄗㄤˋ',
        sublabel: '四聲（名詞：寶藏、礦藏、藏書庫）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'cang-2',
        label: 'ㄘㄤˊ',
        sublabel: '二聲（動詞：藏身、躲藏、收藏）',
        isCorrect: false,
        wrongHint: '「ㄘㄤˊ」（二聲）用在「躲藏、藏身」的動作；形容大自然珍貴的「寶＿」是名詞，讀音不同喔！',
      },
      {
        id: 'zhang-4',
        label: 'ㄓㄤˋ',
        sublabel: '捲舌音（干擾讀音）',
        isCorrect: false,
        wrongHint: '「寶藏」的「藏」是平舌音，不是捲舌音 ㄓㄤˋ 喔！',
      },
    ],
    explanation: '指珍貴的「寶藏、礦藏」時唸 ㄗㄤˋ；當動詞「藏身、躲藏」時則唸 ㄘㄤˊ，看詞義秒判絕不死背！',
  },
];

/**
 * 產出第 1 關一輪 4 題（必含 1 題「艹／敬」部件 ＋ 2 題形近字 ＋ 1 題多音字「縫／藏」）
 */
export function generateL10Stage1Round(
  rng: MandarinL10RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): L10Stage1Round {
  return generateFreshProcedural<L10Stage1Round>({
    deckKey: 'mandarin-l10-s1-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    getSignature: (r) => r.signature,
    generator: () => {
      const [rad] = drawFreshItems({
        deckKey: 'mandarin-l10-s1-rad',
        pool: L10_STAGE1_RADICAL_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });
      const confs = drawFreshItems({
        deckKey: 'mandarin-l10-s1-conf',
        pool: L10_STAGE1_CONFUSABLE_BANK,
        getId: (q) => q.id,
        count: 2,
        rng,
      });
      const [poly] = drawFreshItems({
        deckKey: 'mandarin-l10-s1-poly',
        pool: L10_STAGE1_POLYPHONE_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });

      const chosen = shuffleL10Items([rad, confs[0], confs[1], poly], rng).map((q) => ({
        ...q,
        options: shuffleL10OptionsAntiOrigin(q.options, rng),
      }));

      return {
        signature: chosen.map((q) => q.id).join('|'),
        questions: chosen,
      };
    },
  })[0];
}

export function evaluateL10Stage1Answer(
  question: L10Stage1Question,
  selectedId: string | null
): L10Stage1EvalResult {
  if (!selectedId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先點選一張你覺得正確的字音或部件卡片，再按「送出辨識」喔！',
    };
  }
  const chosen = question.options.find((o) => o.id === selectedId);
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
      feedback: `答對了！${question.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

/* ============================================================================
 * 第 2 關｜「息」字成語＆海洋詞彙庫
 * ========================================================================== */

export type L10Stage2Kind = 'xi_contrast' | 'vocab_context' | 'spot_misuse';

export interface L10Stage2Option {
  readonly id: string;
  readonly label: string;
  readonly sublabel: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface L10Stage2Question {
  readonly id: string;
  readonly kind: L10Stage2Kind;
  readonly badgeLabel: string;
  readonly context: string;
  readonly prompt: string;
  readonly options: readonly L10Stage2Option[];
  readonly explanation: string;
}

export interface L10Stage2Round {
  readonly signature: string;
  readonly questions: readonly L10Stage2Question[];
}

export interface L10Stage2EvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'empty' | 'wrong_option' | 'solved';
  readonly feedback: string;
}

/** 視覺對照卡資料：「息息相關」vs.「生生不息」 */
export const XI_IDIOM_GUIDE = [
  {
    idiom: '息息相關',
    core: '呼吸相連 ➔ 關係非常密切',
    cue: '強調兩件事彼此影響、缺一不可',
  },
  {
    idiom: '生生不息',
    core: '繁衍不斷 ➔ 生命永續不絕',
    cue: '強調自然界世代交替、生機永不停止',
  },
] as const;

const L10_STAGE2_XI_BANK: readonly L10Stage2Question[] = [
  {
    id: 'l10-s2-xi-related',
    kind: 'xi_contrast',
    badgeLabel: '「息」字成語辨析',
    context: '珊瑚礁的面積雖小，卻與一百萬種以上海洋動植物的生存【？】，彼此緊密相連。',
    prompt: '形容「兩件事彼此牽連、關係極為密切」，該選哪一個成語？',
    options: [
      {
        id: 'xixi',
        label: '息息相關',
        sublabel: '像呼吸一樣相連，關係非常密切',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'shengsheng',
        label: '生生不息',
        sublabel: '生命不斷繁衍成長、永不停止',
        isCorrect: false,
        wrongHint: '「生生不息」強調生命世代繁衍不斷；這句話在說珊瑚礁與百萬種生物的「密切關係」，再對照上方的「息」字意義！',
      },
      {
        id: 'yansheng',
        label: '川流不息',
        sublabel: '行人車馬像河水般連續不斷',
        isCorrect: false,
        wrongHint: '「川流不息」多用來形容街道上人車往來連續不斷，不是形容生態彼此「關係密切」喔！',
      },
    ],
    explanation: '「息息相關」比喻像呼吸一樣彼此緊密相連，正好說明珊瑚礁與百萬種動植物密不可分的關係！',
  },
  {
    id: 'l10-s2-xi-endless',
    kind: 'xi_contrast',
    badgeLabel: '「息」字成語辨析',
    context: '只要大家一起守護潔淨的海洋，讓珊瑚與魚群安心繁衍，大海就能永遠【？】。',
    prompt: '形容「自然界生命一代接著一代繁衍成長、永不間斷」，該選哪一個成語？',
    options: [
      {
        id: 'shengsheng',
        label: '生生不息',
        sublabel: '生命不斷繁衍成長、永續不絕',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'xixi',
        label: '息息相關',
        sublabel: '彼此牽連、關係非常密切',
        isCorrect: false,
        wrongHint: '「息息相關」用來說明「兩件事關係很密切」；這句在祝福海洋生命一代代延續繁衍、永不停止喔！',
      },
      {
        id: 'qixi',
        label: '氣息奄奄',
        sublabel: '呼吸微弱、生命垂危的樣子',
        isCorrect: false,
        wrongHint: '「氣息奄奄」形容極度虛弱快要沒力氣，跟守護海洋、生命繁盛的祝福完全相反喔！',
      },
    ],
    explanation: '「生生不息」形容生命力不斷繁衍延續，最能表達我們希望海洋生態永續長存的心願！',
  },
  {
    id: 'l10-s2-xi-climate',
    kind: 'xi_contrast',
    badgeLabel: '「息」字成語辨析',
    context: '人類在陸地上製造的碳排放與垃圾，其實和遠方珊瑚礁的健康【？】，絕非事不關己。',
    prompt: '強調「陸地生活習慣與海洋健康彼此緊密影響」，該選哪一個成語？',
    options: [
      {
        id: 'xixi',
        label: '息息相關',
        sublabel: '關係密切、彼此影響深遠',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'shengsheng',
        label: '生生不息',
        sublabel: '生命繁衍不斷、永不停歇',
        isCorrect: false,
        wrongHint: '這裡不是形容生物繁衍，而是強調陸地行為與珊瑚健康「關係非常密切、互相牽動」喔！',
      },
      {
        id: 'wusheng',
        label: '悄無聲息',
        sublabel: '安安靜靜沒有一點聲音',
        isCorrect: false,
        wrongHint: '「悄無聲息」形容完全沒有聲音動靜，和「彼此密切影響、絕非事不關己」的意思不同喔！',
      },
    ],
    explanation: '陸地碳排會影響海洋溫度，兩者緊密相連、互相影響，正適合用「息息相關」！',
  },
  {
    id: 'l10-s2-xi-forest',
    kind: 'xi_contrast',
    badgeLabel: '「息」字成語辨析',
    context: '每一座健康的珊瑚礁就像海底搖籃，讓魚苗、蝦蟹與海藻一代代安心成長，展現【？】的活力。',
    prompt: '形容「大自然生命世代更替、永不停歇地繁衍」，空格裡應填入哪一個成語？',
    options: [
      {
        id: 'shengsheng',
        label: '生生不息',
        sublabel: '生命世代繁衍、永續不斷',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'xixi',
        label: '息息相關',
        sublabel: '彼此關係非常密切',
        isCorrect: false,
        wrongHint: '「息息相關」強調兩件事關係密切相連，這裡是在形容生命一代代繁衍永不停歇喔！',
      },
      {
        id: 'yanqi',
        label: '屏息以待',
        sublabel: '緊張地止住呼吸等待結果',
        isCorrect: false,
        wrongHint: '「屏息以待」形容人緊張等待的樣子，和海洋生態世代繁衍的活力不同喔！',
      },
    ],
    explanation: '形容海洋生命一代接一代不斷繁衍成長，正適合用「生生不息」！',
  },
  {
    id: 'l10-s2-xi-water',
    kind: 'xi_contrast',
    badgeLabel: '「息」字成語辨析',
    context: '海水是否清澈涼爽與珊瑚蟲體內海藻能不能安心居住【？】，水溫只要長期飆高就會引發白化。',
    prompt: '強調「海水溫度水質」和「海藻能否共生」緊密牽連，應該填入哪一個成語？',
    options: [
      {
        id: 'xixi',
        label: '息息相關',
        sublabel: '像呼吸相連般關係密切',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'shengsheng',
        label: '生生不息',
        sublabel: '生命繁衍綿延不絕',
        isCorrect: false,
        wrongHint: '這句是在說明「水溫水質」與「海藻共生」兩者互相牽動的密切關係，不是形容繁衍不斷喔！',
      },
      {
        id: 'yansheng',
        label: '休養生息',
        sublabel: '暫時停下休息以恢復元氣',
        isCorrect: false,
        wrongHint: '「休養生息」是指休息恢復體力，不能放進「A 與 B 關係極為密切」的空格裡喔！',
      },
    ],
    explanation: '「息息相關」點出海溫水質與海藻共生彼此緊密牽連、相互影響的科學關係！',
  },
  {
    id: 'l10-s2-xi-seed',
    kind: 'xi_contrast',
    badgeLabel: '「息」字成語辨析',
    context: '我們從小養成減塑與節約能源的好習慣，就是為了讓地球上珍貴的自然資源能夠【？】。',
    prompt: '形容「自然界的生命與資源能夠永續綿延、代代不絕」，應該填入哪一個成語？',
    options: [
      {
        id: 'shengsheng',
        label: '生生不息',
        sublabel: '生命與生機永續不絕',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'xixi',
        label: '息息相關',
        sublabel: '兩件事關係緊密相連',
        isCorrect: false,
        wrongHint: '這句只有單一主語「自然資源」，要表達它能夠永續延續不中斷，不是在比兩件事的關聯喔！',
      },
      {
        id: 'wusheng',
        label: '奄奄一息',
        sublabel: '氣息微弱、瀕臨危險',
        isCorrect: false,
        wrongHint: '「奄奄一息」形容快要沒氣息的危急狀態，跟我們減塑保育的希望剛好相反喔！',
      },
    ],
    explanation: '期許地球自然資源與生命力代代綿延、永續不斷，最適合使用「生生不息」！',
  },
];

const L10_STAGE2_VOCAB_BANK: readonly L10Stage2Question[] = [
  {
    id: 'l10-s2-voc-thousands',
    kind: 'vocab_context',
    badgeLabel: '海洋詞彙情境',
    context: '湊近觀察才發現，一株枝狀珊瑚竟然是由【？】隻微小的珊瑚蟲共同組成的！',
    prompt: '形容「數量極多、數都數不清」，應該填入哪一個四字語詞？',
    options: [
      {
        id: 'thousands',
        label: '成千上萬',
        sublabel: '形容數量極為龐大',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'colorful',
        label: '色彩繽紛',
        sublabel: '形容顏色種類繁多而美麗',
        isCorrect: false,
        wrongHint: '「色彩繽紛」是在形容顏色很多很漂亮；這個空格後面接的是量詞「隻」，要填形容「數量極多」的詞喔！',
      },
      {
        id: 'friendly',
        label: '海洋友善',
        sublabel: '不傷害海洋生態的環保設計',
        isCorrect: false,
        wrongHint: '「海洋友善」多用來形容防晒用品或環境行動，無法搭配後面的「隻珊瑚蟲」表示數量喔！',
      },
    ],
    explanation: '「成千上萬」形容數量多到以千、萬計算，精準描寫一株珊瑚由無數隻珊瑚蟲集結而成！',
  },
  {
    id: 'l10-s2-voc-colorful',
    kind: 'vocab_context',
    badgeLabel: '海洋詞彙情境',
    context: '在體內海藻的陪伴下，健康珊瑚呈現紅、黃、綠、藍等【？】的模樣，像海底花園一樣迷人。',
    prompt: '形容「顏色繁多、鮮豔奪目」，應該填入哪一個四字語詞？',
    options: [
      {
        id: 'colorful',
        label: '色彩繽紛',
        sublabel: '顏色種類繁多而亮麗',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'overfish',
        label: '過度捕撈',
        sublabel: '捕抓太多魚類造成資源枯竭',
        isCorrect: false,
        wrongHint: '「過度捕撈」是指人類捕魚捕得太多、傷害海洋資源，不是形容紅黃綠藍的美麗顏色喔！',
      },
      {
        id: 'warming',
        label: '全球暖化',
        sublabel: '地球氣溫與海水溫度持續上升',
        isCorrect: false,
        wrongHint: '「全球暖化」是讓海水變熱、引發珊瑚白化的危機，不是描寫健康珊瑚「紅黃綠藍」的樣子喔！',
      },
    ],
    explanation: '前面列出「紅、黃、綠、藍」多種顏色，接著用「色彩繽紛」最能描繪健康珊瑚礁的亮麗模樣！',
  },
  {
    id: 'l10-s2-voc-warming',
    kind: 'vocab_context',
    badgeLabel: '海洋詞彙情境',
    context: '由於【？】導致海水溫度長期偏高，許多海域的珊瑚蟲紛紛失去海藻而出現白化危機。',
    prompt: '指出「地球氣候變暖、使海水溫度上升」的環境現象，應該填入哪個詞？',
    options: [
      {
        id: 'warming',
        label: '全球暖化',
        sublabel: '地球整體氣溫與海溫持續升高',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'friendly',
        label: '海洋友善',
        sublabel: '對海洋生物安全無害的做法',
        isCorrect: false,
        wrongHint: '「海洋友善」是保護海洋的好做法，不會導致海水過高和珊瑚白化喔！',
      },
      {
        id: 'thousands',
        label: '成千上萬',
        sublabel: '形容數量非常多',
        isCorrect: false,
        wrongHint: '「成千上萬」只形容數量多，不能當作「導致海水溫度長期偏高」的氣候原因喔！',
      },
    ],
    explanation: '「全球暖化」造成海水溫度長期過高，是引發珊瑚失去體內海藻、產生白化的重要原因！',
  },
  {
    id: 'l10-s2-voc-overfish',
    kind: 'vocab_context',
    badgeLabel: '海洋詞彙情境',
    context: '如果人類毫無節制地【？】，會讓珊瑚礁魚群數量銳減，破壞整個海底食物鏈的平衡。',
    prompt: '形容「超出海洋復原能力地大量捕抓魚類」，應該填入哪一個語詞？',
    options: [
      {
        id: 'overfish',
        label: '過度捕撈',
        sublabel: '無節制大量捕抓漁獲傷害生態',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'colorful',
        label: '色彩繽紛',
        sublabel: '顏色繁多而美麗',
        isCorrect: false,
        wrongHint: '「色彩繽紛」形容顏色鮮豔好看，和「讓魚群數量銳減」的動作無關喔！',
      },
      {
        id: 'friendly',
        label: '海洋友善',
        sublabel: '對海洋生態沒有傷害的做法',
        isCorrect: false,
        wrongHint: '「海洋友善」是愛護大海的好行動，不會破壞海底食物鏈的平衡喔！',
      },
    ],
    explanation: '「過度捕撈」指人類捕魚超出自然恢復的速度，會讓海洋物種大量減少、破壞生態平衡！',
  },
  {
    id: 'l10-s2-voc-friendly',
    kind: 'vocab_context',
    badgeLabel: '海洋詞彙情境',
    context: '去海邊浮潛前，媽媽特別挑選標示【？】的防晒乳，避免化學成分溶進海裡傷害珊瑚蟲。',
    prompt: '形容「對海洋環境與珊瑚生物安全無害的環保設計」，應該填入哪一個語詞？',
    options: [
      {
        id: 'friendly',
        label: '海洋友善',
        sublabel: '不危害海洋生態的環保選擇',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'overfish',
        label: '過度捕撈',
        sublabel: '大量無節制捕抓魚群',
        isCorrect: false,
        wrongHint: '「過度捕撈」是指捕魚過量傷害生態，不會印在防晒乳包裝上喔！',
      },
      {
        id: 'warming',
        label: '全球暖化',
        sublabel: '地球氣溫與海溫持續上升',
        isCorrect: false,
        wrongHint: '「全球暖化」是氣候變遷現象，不是用來形容不傷害珊瑚的防晒乳標示喔！',
      },
    ],
    explanation: '挑選標示「海洋友善」的防晒用品，能減少有害成分溶入海水，保護嬌嫩的珊瑚蟲！',
  },
  {
    id: 'l10-s2-voc-nursery',
    kind: 'vocab_context',
    badgeLabel: '海洋詞彙情境',
    context: '珊瑚礁佈滿立體孔洞與縫隙，讓幼魚能躲避天敵、安心覓食，是牠們【？】下一代的天然育兒室。',
    prompt: '形容「照顧、撫養幼小生物平安長大」，應該填入哪一個語詞？',
    options: [
      {
        id: 'nurture',
        label: '養育',
        sublabel: '供給食物與保護、撫養成長',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'bleach',
        label: '白化',
        sublabel: '珊瑚失去共生海藻而褪成白色',
        isCorrect: false,
        wrongHint: '「白化」是珊瑚因海溫過高生病求救的現象，不是形容珊瑚礁照顧幼魚長大喔！',
      },
      {
        id: 'collect',
        label: '採集',
        sublabel: '把野外的動植物撿取帶走',
        isCorrect: false,
        wrongHint: '「採集」是把生物或標本帶走，無法搭配後面的「下一代」表達天然育兒室的功能喔！',
      },
    ],
    explanation: '課文以「養育下一代的好地方」說明珊瑚礁提供食物與藏身處，守護幼小海洋生物長大！',
  },
];

const L10_STAGE2_MISUSE_BANK: readonly L10Stage2Question[] = [
  {
    id: 'l10-s2-mis-shengsheng',
    kind: 'spot_misuse',
    badgeLabel: '語詞抓誤用',
    context: '下面三則「海洋小記者報導」中，有 1 句把「息」字成語用錯了意思，請揪出來！',
    prompt: '哪一句把「生生不息」或「息息相關」用錯了情境？',
    options: [
      {
        id: 'mis-1',
        label: '海水溫度和珊瑚能不能存活生生不息，只要海溫太高珊瑚就會生病。',
        sublabel: '報導句 A',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'ok-1',
        label: '守護海洋環境，就能讓珊瑚礁和熱帶魚世代繁衍、生生不息。',
        sublabel: '報導句 B',
        isCorrect: false,
        wrongHint: '這一句用「生生不息」形容珊瑚礁與熱帶魚世代繁衍、生機不斷，用法非常正確喔！再看看哪一句在講「兩件事的關係」！',
      },
      {
        id: 'ok-2',
        label: '我們的減塑習慣與海洋生物的未來息息相關，每個人都能盡一份力。',
        sublabel: '報導句 C',
        isCorrect: false,
        wrongHint: '這一句用「息息相關」形容減塑習慣與海洋未來關係密切，完全正確！再檢查一下另一句吧！',
      },
    ],
    explanation: '形容「海水溫度與珊瑚存活關係非常密切」，應該用「息息相關」，不能誤用成形容繁衍不斷的「生生不息」！',
  },
  {
    id: 'l10-s2-mis-xixi',
    kind: 'spot_misuse',
    badgeLabel: '語詞抓誤用',
    context: '下面三則「海洋小記者報導」中，有 1 句把「息息相關」用錯了位置，請揪出來！',
    prompt: '哪一句錯把「息息相關」當成「生命繁衍不斷」來使用？',
    options: [
      {
        id: 'mis-2',
        label: '希望這片美麗的海底花園永遠充滿活力，讓小魚和海龜息息相關。',
        sublabel: '報導句 A',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'ok-1',
        label: '珊瑚礁的縫隙與許多幼魚的安全息息相關，少了它小魚就無處躲藏。',
        sublabel: '報導句 B',
        isCorrect: false,
        wrongHint: '這一句在說明「珊瑚礁縫隙」和「幼魚安全」關係非常密切，用「息息相關」很恰當喔！',
      },
      {
        id: 'ok-2',
        label: '一株健康珊瑚是由成千上萬隻珊瑚蟲協力建造出來的海底奇蹟。',
        sublabel: '報導句 C',
        isCorrect: false,
        wrongHint: '這一句用「成千上萬」形容珊瑚蟲數量極多，完全符合課文事實喔！再讀讀看哪一句在祝福生命延續！',
      },
    ],
    explanation: '祝福小魚和海龜「世代繁衍、永不停止」，應該用「生生不息」，而不是表示關係密切的「息息相關」！',
  },
  {
    id: 'l10-s2-mis-colorful',
    kind: 'spot_misuse',
    badgeLabel: '語詞抓誤用',
    context: '下面三則「海洋小記者報導」中，有 1 句把海洋語詞用反了情境，請找出來！',
    prompt: '哪一句的語詞描述和畫面事實互相矛盾？',
    options: [
      {
        id: 'mis-3',
        label: '海水長期過高讓珊瑚失去了體內海藻，整片慘白的珊瑚礁看起來色彩繽紛。',
        sublabel: '報導句 A',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'ok-1',
        label: '浮潛前選用海洋友善防晒用品，既能保護皮膚也不會傷害珊瑚蟲。',
        sublabel: '報導句 B',
        isCorrect: false,
        wrongHint: '選用「海洋友善」防晒用品正是課文介紹的保護海洋規範，這句完全正確喔！',
      },
      {
        id: 'ok-2',
        label: '如果我們不減少汙染與過度捕撈，珍貴的海洋熱帶雨林就會面臨危機。',
        sublabel: '報導句 C',
        isCorrect: false,
        wrongHint: '減少汙染與「過度捕撈」能保護珊瑚礁，這句語詞使用得非常準確喔！再找找哪一句前後矛盾！',
      },
    ],
    explanation: '失去海藻的珊瑚已經「白化變成一片慘白」，不可能同時「色彩繽紛」，所以這句誤用了語詞！',
  },
  {
    id: 'l10-s2-mis-friendly',
    kind: 'spot_misuse',
    badgeLabel: '語詞抓誤用',
    context: '下面三則「海洋小記者報導」中，有 1 句錯用了保育語詞，請點出誤用句！',
    prompt: '哪一句把「海洋友善」用在了傷害海洋的行為上？',
    options: [
      {
        id: 'mis-4',
        label: '他把喝完的飲料罐和塑膠袋隨手丟進珊瑚礁縫隙裡，真是非常海洋友善。',
        sublabel: '報導句 A',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'ok-1',
        label: '全球暖化讓海水溫度持續升高，是造成珊瑚白化的重要推手之一。',
        sublabel: '報導句 B',
        isCorrect: false,
        wrongHint: '這一句用「全球暖化」說明海溫上升與珊瑚白化的原因，語詞用法非常正確喔！',
      },
      {
        id: 'ok-2',
        label: '健康的珊瑚礁聚集了成千上萬隻生物，像海底裡色彩繽紛的熱帶雨林。',
        sublabel: '報導句 C',
        isCorrect: false,
        wrongHint: '這一句正確使用了「成千上萬」與「色彩繽紛」，再檢查一下哪一句的行為其實在汙染大海！',
      },
    ],
    explanation: '把飲料罐和塑膠袋丟進珊瑚礁是在製造嚴重汙染，和保護生態的「海洋友善」完全相反！',
  },
  {
    id: 'l10-s2-mis-thousands',
    kind: 'spot_misuse',
    badgeLabel: '語詞抓誤用',
    context: '下面三則「海洋小記者報導」中，有 1 句把數量詞「成千上萬」用錯情境囉！',
    prompt: '請像海洋主編一樣，揪出把「成千上萬」用錯的那 1 句話：',
    options: [
      {
        id: 'mis-5',
        label: '老師拿放大鏡仔細數了又數，這片礁岩縫裡剛好只藏著兩隻成千上萬的小海星。',
        sublabel: '報導句 A',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'ok-1',
        label: '一株枝狀珊瑚其實是由成千上萬隻微小的珊瑚蟲共同築成的。',
        sublabel: '報導句 B',
        isCorrect: false,
        wrongHint: '珊瑚蟲數量非常龐大，用「成千上萬」描寫完全正確喔！再看看哪一句數量互相打架！',
      },
      {
        id: 'ok-2',
        label: '我們減少塑膠垃圾並節約用電，就能幫助珊瑚礁生態生生不息。',
        sublabel: '報導句 C',
        isCorrect: false,
        wrongHint: '這一句用「生生不息」形容海洋生態永續延續，非常恰當喔！',
      },
    ],
    explanation: '「成千上萬」形容數量極多，前面卻寫著「剛好只藏著兩隻」，數量詞彼此嚴重矛盾！',
  },
  {
    id: 'l10-s2-mis-overfish',
    kind: 'spot_misuse',
    badgeLabel: '語詞抓誤用',
    context: '下面三則「海洋小記者報導」中，有 1 句錯把「過度捕撈」當成好事來稱讚！',
    prompt: '仔細核對語意，點出把語詞用反的那 1 句話：',
    options: [
      {
        id: 'mis-6',
        label: '為了讓珊瑚礁的熱帶魚越來越多、生態更健康，漁船決定每天加倍「過度捕撈」。',
        sublabel: '報導句 A',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'ok-1',
        label: '珊瑚礁雖然面積不大，卻與一百萬種以上海洋動植物的生存息息相關。',
        sublabel: '報導句 B',
        isCorrect: false,
        wrongHint: '珊瑚礁與百萬種生物關係密切，「息息相關」用得很精準喔！再檢查另外兩句！',
      },
      {
        id: 'ok-2',
        label: '全球暖化使海水溫度長期偏高，迫使共生海藻離開而引發珊瑚白化。',
        sublabel: '報導句 C',
        isCorrect: false,
        wrongHint: '這一句正確說明了「全球暖化」與珊瑚白化的因果，再找找哪一句把傷害海洋的行為當成保育方法！',
      },
    ],
    explanation: '「過度捕撈」會害魚群銳減、破壞食物鏈平衡，絕不是讓海洋魚類變多的方法！',
  },
];

/**
 * 產出第 2 關一輪 4 題（必含 1 題「息」字成語對比 ＋ 2 題海洋詞彙情境 ＋ 1 題誤用抓錯）
 */
export function generateL10Stage2Round(
  rng: MandarinL10RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): L10Stage2Round {
  return generateFreshProcedural<L10Stage2Round>({
    deckKey: 'mandarin-l10-s2-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    getSignature: (r) => r.signature,
    generator: () => {
      const [xi] = drawFreshItems({
        deckKey: 'mandarin-l10-s2-xi',
        pool: L10_STAGE2_XI_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });
      const vocs = drawFreshItems({
        deckKey: 'mandarin-l10-s2-vocab',
        pool: L10_STAGE2_VOCAB_BANK,
        getId: (q) => q.id,
        count: 2,
        rng,
      });
      const [mis] = drawFreshItems({
        deckKey: 'mandarin-l10-s2-misuse',
        pool: L10_STAGE2_MISUSE_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });

      const chosen = shuffleL10Items([xi, vocs[0], vocs[1], mis], rng).map((q) => ({
        ...q,
        options: shuffleL10OptionsAntiOrigin(q.options, rng),
      }));

      return {
        signature: chosen.map((q) => q.id).join('|'),
        questions: chosen,
      };
    },
  })[0];
}

export function evaluateL10Stage2Answer(
  question: L10Stage2Question,
  selectedId: string | null
): L10Stage2EvalResult {
  if (!selectedId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先點選一張最貼切的語詞或報導卡片，再按「送出驗證」喔！',
    };
  }
  const chosen = question.options.find((o) => o.id === selectedId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請先從畫面上點選一張卡片再送出喔！',
    };
  }
  if (chosen.isCorrect) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `精準命中！${question.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

/* ============================================================================
 * 第 3 關｜長句縮寫剪刀手（刪掉原因和舉例，縮寫句子抓重點）
 * ========================================================================== */

export type L10SegmentRole = 'core' | 'reason' | 'example';

export interface L10SentenceSegment {
  readonly id: string;
  readonly text: string;
  readonly role: L10SegmentRole;
  /** 僅在答錯引導或過關揭曉時顯示 */
  readonly roleLabel: string;
  readonly keepWrongHint?: string;
}

export interface L10CondenseClickTask {
  readonly id: string;
  readonly badgeLabel: string;
  readonly prompt: string;
  readonly segments: readonly L10SentenceSegment[];
  readonly targetCondensed: string;
  readonly explanation: string;
}

export interface L10SummaryChoiceOption {
  readonly id: string;
  readonly text: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface L10BestSummaryTask {
  readonly id: string;
  readonly badgeLabel: string;
  readonly originalSentence: string;
  readonly prompt: string;
  readonly options: readonly L10SummaryChoiceOption[];
  readonly explanation: string;
}

export interface L10Stage3Round {
  readonly signature: string;
  readonly clickTasks: readonly [L10CondenseClickTask, L10CondenseClickTask];
  readonly summaryTasks: readonly [L10BestSummaryTask, L10BestSummaryTask];
}

export interface L10Stage3ClickEval {
  readonly passed: boolean;
  readonly reasonKey: 'empty' | 'clipped_core' | 'missed_trim' | 'solved';
  readonly flaggedSegmentId: string | null;
  readonly feedback: string;
}

export interface L10Stage3SummaryEval {
  readonly passed: boolean;
  readonly reasonKey: 'empty' | 'wrong_option' | 'solved';
  readonly feedback: string;
}

const L10_STAGE3_CLICK_BANK: readonly L10CondenseClickTask[] = [
  {
    id: 'l10-s3-click-nursery',
    badgeLabel: '課本原句縮寫',
    prompt: '點選要剪掉的【原因】與【舉例】積木，只留下這句話最核心的重點！',
    segments: [
      {
        id: 'seg-subj',
        text: '珊瑚礁',
        role: 'core',
        roleLabel: '主詞重點',
        keepWrongHint: '「珊瑚礁」是整句話的主角，剪掉它就不知道是誰在養育下一代囉！',
      },
      {
        id: 'seg-reason',
        text: '因為有許多縫隙可以藏身，也能提供豐富的食物，',
        role: 'reason',
        roleLabel: '原因補充',
      },
      {
        id: 'seg-example',
        text: '例如讓魚類、海星和海龜都能安心棲息覓食，',
        role: 'example',
        roleLabel: '舉例補充',
      },
      {
        id: 'seg-pred',
        text: '是海洋生物養育下一代的好地方。',
        role: 'core',
        roleLabel: '核心重點',
        keepWrongHint: '「是海洋生物養育下一代的好地方」是整句話最想告訴讀者的結論重點，一定要留著喔！',
      },
    ],
    targetCondensed: '珊瑚礁是海洋生物養育下一代的好地方。',
    explanation: '剪掉「因為…（原因）」和「例如…（舉例）」後，句子立刻精煉成核心重點：「珊瑚礁是海洋生物養育下一代的好地方。」',
  },
  {
    id: 'l10-s3-click-rainforest',
    badgeLabel: '說明文抓主旨',
    prompt: '請用剪刀收起【原因】與【舉例】積木，精準保留句子主幹！',
    segments: [
      {
        id: 'seg-subj',
        text: '珊瑚礁',
        role: 'core',
        roleLabel: '主詞重點',
        keepWrongHint: '「珊瑚礁」是這句話介紹的主角，剪掉它句子就少了主詞喔！',
      },
      {
        id: 'seg-reason',
        text: '因為擁有豐富的海洋資源和多樣物種，',
        role: 'reason',
        roleLabel: '原因補充',
      },
      {
        id: 'seg-example',
        text: '像是與一百萬種以上魚類、貝類和海藻息息相關，',
        role: 'example',
        roleLabel: '舉例補充',
      },
      {
        id: 'seg-pred',
        text: '被稱為「海洋熱帶雨林」。',
        role: 'core',
        roleLabel: '核心重點',
        keepWrongHint: '「被稱為『海洋熱帶雨林』」是這句話的主要結論，千萬別剪掉喔！',
      },
    ],
    targetCondensed: '珊瑚礁被稱為「海洋熱帶雨林」。',
    explanation: '去掉「因為…」的原因說明和「像是…」的舉例，主幹清清楚楚：「珊瑚礁被稱為『海洋熱帶雨林』。」',
  },
  {
    id: 'l10-s3-click-bleach',
    badgeLabel: '因果長句縮寫',
    prompt: '點選並剪掉【原因】與【舉例】片段，留下最重要的結果主幹！',
    segments: [
      {
        id: 'seg-subj',
        text: '珊瑚',
        role: 'core',
        roleLabel: '主詞重點',
        keepWrongHint: '「珊瑚」是句子的主角，留下主詞整句才完整喔！',
      },
      {
        id: 'seg-reason',
        text: '因為海水溫度長期過高、失去體內共生的海藻，',
        role: 'reason',
        roleLabel: '原因補充',
      },
      {
        id: 'seg-example',
        text: '例如原本紅、黃、綠、藍等美麗色彩漸漸褪去，',
        role: 'example',
        roleLabel: '舉例補充',
      },
      {
        id: 'seg-pred',
        text: '最後會發生白化並漸漸死去。',
        role: 'core',
        roleLabel: '核心重點',
        keepWrongHint: '「最後會發生白化並漸漸死去」是整句話的核心結果，不能被剪掉喔！',
      },
    ],
    targetCondensed: '珊瑚最後會發生白化並漸漸死去。',
    explanation: '刪掉「因為…」與「例如…」的補充細節，剩下乾淨有力的重點句：「珊瑚最後會發生白化並漸漸死去。」',
  },
  {
    id: 'l10-s3-click-sunscreen',
    badgeLabel: '護海規範縮寫',
    prompt: '剪掉句中【原因】與【舉例】積木，保留最精要的行動重點！',
    segments: [
      {
        id: 'seg-subj',
        text: '到海邊戲水時，我們',
        role: 'core',
        roleLabel: '主詞情境',
        keepWrongHint: '「到海邊戲水時，我們」交代了主角與時機，保留它句子才完整！',
      },
      {
        id: 'seg-reason',
        text: '因為一般防晒乳的化學成分容易傷害珊瑚蟲，',
        role: 'reason',
        roleLabel: '原因補充',
      },
      {
        id: 'seg-example',
        text: '像是浮潛、游泳或走進潮間帶觀察前，',
        role: 'example',
        roleLabel: '舉例補充',
      },
      {
        id: 'seg-pred',
        text: '應該選用海洋友善防晒用品。',
        role: 'core',
        roleLabel: '核心重點',
        keepWrongHint: '「應該選用海洋友善防晒用品」是這句要提醒的核心行動，要留著喔！',
      },
    ],
    targetCondensed: '到海邊戲水時，我們應該選用海洋友善防晒用品。',
    explanation: '把原因（因為…）和舉例（像是…）收起，留下俐落的行動重點：「到海邊戲水時，我們應該選用海洋友善防晒用品。」',
  },
  {
    id: 'l10-s3-click-algae-color',
    badgeLabel: '科學成因縮寫',
    prompt: '剪掉【原因】與【舉例】片段，留下說明「健康珊瑚色彩來源」的最簡重點！',
    segments: [
      {
        id: 'seg-subj',
        text: '健康珊瑚的美麗色彩',
        role: 'core',
        roleLabel: '主詞重點',
        keepWrongHint: '「健康珊瑚的美麗色彩」是這句要解釋的主角，留著它句子意思才清楚喔！',
      },
      {
        id: 'seg-example',
        text: '例如鮮豔的紅、黃、綠、藍等繽紛色澤，',
        role: 'example',
        roleLabel: '舉例補充',
      },
      {
        id: 'seg-reason',
        text: '因為不同種類的海藻與珊瑚蟲互助共生，',
        role: 'reason',
        roleLabel: '原因補充',
      },
      {
        id: 'seg-pred',
        text: '其實來自珊瑚蟲體內的海藻。',
        role: 'core',
        roleLabel: '核心重點',
        keepWrongHint: '「其實來自珊瑚蟲體內的海藻」是整句的科學結論，千萬別剪掉喔！',
      },
    ],
    targetCondensed: '健康珊瑚的美麗色彩其實來自珊瑚蟲體內的海藻。',
    explanation: '剪掉「例如…」與「因為…」的補充細節，留下核心重點：「健康珊瑚的美麗色彩其實來自珊瑚蟲體內的海藻。」',
  },
  {
    id: 'l10-s3-click-daily-eco',
    badgeLabel: '減塑行動縮寫',
    prompt: '點選剪除句中的【原因】與【舉例】積木，保留最核心的護海行動句！',
    segments: [
      {
        id: 'seg-subj',
        text: '日常生活中的我們',
        role: 'core',
        roleLabel: '主詞重點',
        keepWrongHint: '「日常生活中的我們」點出行動的主角，刪掉就不知道誰要行動囉！',
      },
      {
        id: 'seg-reason',
        text: '因為減碳減塑能幫助海洋降溫與保持潔淨，',
        role: 'reason',
        roleLabel: '原因補充',
      },
      {
        id: 'seg-example',
        text: '像是自備環保水壺、餐具與隨手關燈，',
        role: 'example',
        roleLabel: '舉例補充',
      },
      {
        id: 'seg-pred',
        text: '也能守護遠方的珊瑚礁。',
        role: 'core',
        roleLabel: '核心重點',
        keepWrongHint: '「也能守護遠方的珊瑚礁」是整句話最重要的結論，一定要保留喔！',
      },
    ],
    targetCondensed: '日常生活中的我們也能守護遠方的珊瑚礁。',
    explanation: '把原因和生活舉例剪掉後，主幹簡潔明瞭：「日常生活中的我們也能守護遠方的珊瑚礁。」',
  },
];

const L10_STAGE3_SUMMARY_BANK: readonly L10BestSummaryTask[] = [
  {
    id: 'l10-s3-sum-animal',
    badgeLabel: '選出最精準縮寫句',
    originalSentence:
      '珊瑚的外型雖然長得像枝葉茂密的小樹枝，常讓人誤以為是海底植物，但其實一株珊瑚是由成千上萬隻珊瑚蟲聚集組成的海洋動物。',
    prompt: '刪掉比喻和轉折補充後，哪一個選項最精準保留原意、沒有多餘舉例？',
    options: [
      {
        id: 'sum-ok',
        text: '珊瑚是由成千上萬隻珊瑚蟲組成的動物。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'sum-distort',
        text: '珊瑚是一種長得像樹枝的海底植物。',
        isCorrect: false,
        wrongHint: '這句把原意弄反囉！原句說大家只是「誤以為」它是植物，其實珊瑚是「動物」喔！',
      },
      {
        id: 'sum-verbose',
        text: '珊瑚長得像枝葉茂密的小樹枝，常讓人誤以為是海底植物。',
        isCorrect: false,
        wrongHint: '這句只留了外型比喻和大家誤會的部分，反而漏掉「珊瑚其實是動物」這個最重要主旨！',
      },
    ],
    explanation: '好的縮寫一定要「不曲解原意、留住主旨」：精準點出「珊瑚是由珊瑚蟲組成的動物」！',
  },
  {
    id: 'l10-s3-sum-color',
    badgeLabel: '選出最精準縮寫句',
    originalSentence:
      '健康珊瑚身上讓人驚豔的紅、黃、綠、藍等繽紛色彩，其實不是珊瑚本身長出來的顏色，而是來自住在珊瑚蟲體內的海藻。',
    prompt: '去掉列舉顏色與對比補充後，哪一句是最精準的縮寫重點？',
    options: [
      {
        id: 'sum-ok',
        text: '健康珊瑚的色彩來自珊瑚蟲體內的海藻。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'sum-list',
        text: '健康珊瑚有紅、黃、綠、藍等許多讓人驚豔的顏色。',
        isCorrect: false,
        wrongHint: '這句保留了顏色的舉例，卻漏掉最關鍵的「色彩究竟從哪裡來（珊瑚蟲體內的海藻）」喔！',
      },
      {
        id: 'sum-wrong',
        text: '珊瑚本身會自己長出各種美麗的色彩。',
        isCorrect: false,
        wrongHint: '原句明明寫著「不是珊瑚本身長出來的顏色」，縮寫時絕對不能改變原文意思喔！',
      },
    ],
    explanation: '去掉「紅、黃、綠、藍」等舉例後，緊緊抓住關鍵答案：「健康珊瑚的色彩來自珊瑚蟲體內的海藻。」',
  },
  {
    id: 'l10-s3-sum-rules',
    badgeLabel: '選出最精準縮寫句',
    originalSentence:
      '為了避免傷害珍貴的珊瑚礁生態，遊客到海邊浮潛或散步時，除了不要撿拾貝殼和踩踏珊瑚，也絕不能把飲料瓶、塑膠袋等垃圾丟在岸邊。',
    prompt: '刪掉各項細部舉例後，哪一句最完整概括了這段話的重點？',
    options: [
      {
        id: 'sum-ok',
        text: '遊客到海邊應避免破壞海洋生物與丟棄垃圾。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'sum-partial',
        text: '遊客到海邊只能去浮潛和散步，不能喝飲料。',
        isCorrect: false,
        wrongHint: '原文沒有禁止喝飲料，而是提醒「不要丟垃圾、不要破壞生物」，縮寫不能自己亂加限制喔！',
      },
      {
        id: 'sum-too-narrow',
        text: '遊客到海邊不要撿拾貝殼。',
        isCorrect: false,
        wrongHint: '這句只提到一個小例子，漏掉了「不破壞生物、不丟垃圾」的完整主旨喔！',
      },
    ],
    explanation: '把「貝殼、飲料瓶、塑膠袋」等具體舉例歸納起來，就能縮寫成涵蓋全面又精煉的重點句！',
  },
  {
    id: 'l10-s3-sum-habitat',
    badgeLabel: '選出最精準縮寫句',
    originalSentence:
      '雖然珊瑚礁占全球海洋的面積不大，但因為立體縫隙能遮蔽天敵，又聚集了魚類、海星、海龜等豐富物種，因此對海洋生態極為重要。',
    prompt: '去掉原因和動物舉例後，哪一個縮寫句最準確抓住作者想強調的重點？',
    options: [
      {
        id: 'sum-ok',
        text: '珊瑚礁面積雖小，但對海洋生態極為重要。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'sum-wrong',
        text: '珊瑚礁占全球海洋的面積非常廣大，住著很多魚。',
        isCorrect: false,
        wrongHint: '小心別看反了！原文說珊瑚礁「面積不大」，縮寫時絕對不能把事實改成面積非常廣大喔！',
      },
      {
        id: 'sum-detail',
        text: '海星和海龜喜歡躲在立體縫隙裡遮蔽天敵。',
        isCorrect: false,
        wrongHint: '這句只留了舉例的配角細節，漏掉了整段話的主角「珊瑚礁」和「對海洋生態極為重要」的主旨喔！',
      },
    ],
    explanation: '保留「面積雖小」與「對海洋生態極為重要」的核心骨架，去掉細部原因與動物舉例，就是滿分縮寫！',
  },
  {
    id: 'l10-s3-sum-bleach-crisis',
    badgeLabel: '選出最精準縮寫句',
    originalSentence:
      '近年因為人類過度捕撈、環境汙染以及全球暖化使海水溫度長期過高，導致珊瑚失去體內海藻而紛紛白化，連帶讓魚群與海龜失去賴以為生的家園。',
    prompt: '刪掉細部舉例與重複修飾後，哪一句最精準掌握全句主旨？',
    options: [
      {
        id: 'sum-ok',
        text: '人為破壞與海溫過高導致珊瑚白化，威脅海洋生物的家園。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'sum-distort',
        text: '魚群與海龜讓海水溫度升高，害珊瑚失去海藻。',
        isCorrect: false,
        wrongHint: '因果對象顛倒囉！是人為破壞與全球暖化造成海溫升高，魚群與海龜是受害者喔！',
      },
      {
        id: 'sum-incomplete',
        text: '魚群與海龜很喜歡住在色彩繽紛的海底家園裡。',
        isCorrect: false,
        wrongHint: '這句完全漏掉原文最核心的警訊：「人為破壞與海溫過高導致珊瑚白化」！',
      },
    ],
    explanation: '保留「原因（人為破壞與海溫過高）➔ 結果（珊瑚白化、威脅海洋生物家園）」的骨架，精準又俐落！',
  },
  {
    id: 'l10-s3-sum-no-trade',
    badgeLabel: '選出最精準縮寫句',
    originalSentence:
      '到漁港或夜市遊玩時，為了避免助長商家濫捕珊瑚礁海域的稀有生物，大家不要購買珊瑚飾品、不要飼養小丑魚，也不要點選珊瑚礁魚類來食用。',
    prompt: '把「飾品、小丑魚、點餐」等具體舉例歸納後，哪一個縮寫句最完整準確？',
    options: [
      {
        id: 'sum-ok',
        text: '大家應做到不購買、不飼養、不食用珊瑚礁生物。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'sum-narrow',
        text: '大家以後都不能去漁港或夜市散步逛街。',
        isCorrect: false,
        wrongHint: '原文不是禁止逛夜市，而是提醒大家逛街時不要買賣或食用珊瑚礁生物喔！',
      },
      {
        id: 'sum-one',
        text: '大家只要不要在家裡養小丑魚就足夠了。',
        isCorrect: false,
        wrongHint: '這句只留了一個舉例，漏掉「不購買珊瑚飾品」和「不食用珊瑚礁魚類」等重要規範喔！',
      },
    ],
    explanation: '把三項具體例子收攏成「不購買、不飼養、不食用珊瑚礁生物」，既不漏重點又超好記！',
  },
];

export function generateL10Stage3Round(
  rng: MandarinL10RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): L10Stage3Round {
  return generateFreshProcedural<L10Stage3Round>({
    deckKey: 'mandarin-l10-s3-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    getSignature: (r) => r.signature,
    generator: () => {
      const drawnClicks = drawFreshItems({
        deckKey: 'mandarin-l10-s3-click',
        pool: L10_STAGE3_CLICK_BANK,
        getId: (t) => t.id,
        count: 2,
        rng,
      });
      const clickPair: [L10CondenseClickTask, L10CondenseClickTask] = [
        drawnClicks[0],
        drawnClicks[1],
      ];

      const drawnSums = drawFreshItems({
        deckKey: 'mandarin-l10-s3-summary',
        pool: L10_STAGE3_SUMMARY_BANK,
        getId: (t) => t.id,
        count: 2,
        rng,
      });
      const sumPair: [L10BestSummaryTask, L10BestSummaryTask] = [
        { ...drawnSums[0], options: shuffleL10OptionsAntiOrigin(drawnSums[0].options, rng) },
        { ...drawnSums[1], options: shuffleL10OptionsAntiOrigin(drawnSums[1].options, rng) },
      ];

      return {
        signature: `${clickPair[0].id}+${clickPair[1].id}|${sumPair[0].id}+${sumPair[1].id}`,
        clickTasks: clickPair,
        summaryTasks: sumPair,
      };
    },
  })[0];
}

/** 組合未被剪掉的片段成即時縮寫預覽句 */
export function buildCondensedPreview(
  task: L10CondenseClickTask,
  clippedIds: readonly string[]
): string {
  const clippedSet = new Set(clippedIds);
  const kept = task.segments.filter((s) => !clippedSet.has(s.id)).map((s) => s.text);
  return kept.join('');
}

export function evaluateL10Stage3Click(
  task: L10CondenseClickTask,
  clippedIds: readonly string[]
): L10Stage3ClickEval {
  if (clippedIds.length === 0) {
    return {
      passed: false,
      reasonKey: 'empty',
      flaggedSegmentId: null,
      feedback: '先點選句子裡屬於「原因」或「舉例」的積木把它剪掉，再按「檢查縮寫重點」喔！',
    };
  }
  const clippedSet = new Set(clippedIds);

  // 先檢查是否誤剪到核心主幹
  const wronglyClippedCore = task.segments.find(
    (seg) => seg.role === 'core' && clippedSet.has(seg.id)
  );
  if (wronglyClippedCore) {
    return {
      passed: false,
      reasonKey: 'clipped_core',
      flaggedSegmentId: wronglyClippedCore.id,
      feedback:
        wronglyClippedCore.keepWrongHint ??
        '你剪掉的其中一塊是句子的核心主幹喔！再點它一下就能恢復保留。',
    };
  }

  // 再檢查是否還有原因或舉例漏剪
  const missedTrim = task.segments.find(
    (seg) => seg.role !== 'core' && !clippedSet.has(seg.id)
  );
  if (missedTrim) {
    const typeHint =
      missedTrim.role === 'reason'
        ? '句子裡還留著一段說明「原因」（例如「因為…」）的片段還沒剪掉喔！'
        : '句子裡還留著一段「舉例」（例如「例如…」「像是…」）的片段還沒剪掉喔！';
    return {
      passed: false,
      reasonKey: 'missed_trim',
      flaggedSegmentId: null,
      feedback: `已經很接近囉！${typeHint}找出來點一下剪掉吧！`,
    };
  }

  return {
    passed: true,
    reasonKey: 'solved',
    flaggedSegmentId: null,
    feedback: `剪得太精準了！${task.explanation}`,
  };
}

export function evaluateL10Stage3Summary(
  task: L10BestSummaryTask,
  selectedId: string | null
): L10Stage3SummaryEval {
  if (!selectedId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先點選一句你覺得最精準、不曲解原意的縮寫句，再送出驗證喔！',
    };
  }
  const chosen = task.options.find((o) => o.id === selectedId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請從畫面上點選一個縮寫句選項再送出喔！',
    };
  }
  if (chosen.isCorrect) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `抓重點成功！${task.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

/* ============================================================================
 * 第 4 關｜珊瑚白化實驗室＆護海行動隊
 * ========================================================================== */

export type CoralTempMode = 'normal' | 'hot';

export interface L10Stage4Option {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface L10Stage4Question {
  readonly id: string;
  readonly mode: 'science' | 'rules';
  readonly badgeLabel: string;
  /** 建議搭配觀察的水溫模式（不鎖死，孩子可自由切換觀察） */
  readonly suggestedTemp?: CoralTempMode;
  readonly scenario: string;
  readonly prompt: string;
  readonly options: readonly L10Stage4Option[];
  readonly explanation: string;
}

export interface L10Stage4Round {
  readonly signature: string;
  readonly scienceTasks: readonly [L10Stage4Question, L10Stage4Question];
  readonly ruleTasks: readonly [L10Stage4Question, L10Stage4Question];
}

export interface L10Stage4EvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'empty' | 'wrong_option' | 'solved';
  readonly feedback: string;
}

/** 課本四條「海洋活動規範」精要條目 */
export const OCEAN_ACTIVITY_RULES = [
  { num: 1, short: '不傷害・不破壞・不採集' },
  { num: 2, short: '不飼養・不購買・不食用' },
  { num: 3, short: '不丟棄垃圾・不製造汙染' },
  { num: 4, short: '使用海洋友善防晒用品' },
] as const;

const L10_STAGE4_SCIENCE_BANK: readonly L10Stage4Question[] = [
  {
    id: 'l10-s4-sci-animal',
    mode: 'science',
    badgeLabel: '珊瑚真面目',
    suggestedTemp: 'normal',
    scenario: '同學潛水時指著枝狀珊瑚說：「這棵長得像海底彩色小樹，一定是海底植物！」',
    prompt: '根據課文科學說明，珊瑚真正的身分與組成是什麼？',
    options: [
      {
        id: 'ani-polyp',
        label: '珊瑚其實是動物',
        detail: '一株珊瑚由成千上萬隻微小的「珊瑚蟲」組成，聚集形成珊瑚礁',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'ani-plant',
        label: '珊瑚是海底開花植物',
        detail: '像熱帶雨林的大樹一樣靠根部吸收海砂裡的養分長大',
        isCorrect: false,
        wrongHint: '小心被像樹枝的外型騙囉！課文特別澄清：珊瑚常被誤以為是植物，但牠其實會捕食、是由許多小小蟲體組成的喔！',
      },
      {
        id: 'ani-rock',
        label: '珊瑚是沒有生命的彩色石頭',
        detail: '只是海底岩石被海水沖刷後自然染上各種顏色',
        isCorrect: false,
        wrongHint: '如果珊瑚只是沒有生命的石頭，就不會因為水溫過高而「生病漸漸死去」囉！再想想牠是由什麼生物組成的！',
      },
    ],
    explanation: '珊瑚雖然長得像樹枝，卻貨真價實是「動物」，一株珊瑚由成千上萬隻珊瑚蟲聚集組成！',
  },
  {
    id: 'l10-s4-sci-algae',
    mode: 'science',
    badgeLabel: '色彩的秘密',
    suggestedTemp: 'normal',
    scenario: '點選上方「正常清涼海水」觀察：健康珊瑚身上閃耀著紅、黃、綠、藍等繽紛色彩！',
    prompt: '健康珊瑚之所以色彩繽紛，這些美麗的顏色其實來自哪裡？',
    options: [
      {
        id: 'color-algae',
        label: '來自珊瑚蟲體內的海藻',
        detail: '不同種類的共生海藻住在珊瑚蟲體內，呈現出紅、黃、綠、藍等色彩',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'color-paint',
        label: '來自海底彩色礦砂染上去的',
        detail: '海浪拍打把五顏六色的砂石黏在珊瑚表面',
        isCorrect: false,
        wrongHint: '色彩不是外面砂石黏上去的喔！試著把上方水溫切換成「長期過高」看看是誰離開珊瑚蟲體內，珊瑚就變白了！',
      },
      {
        id: 'color-fish',
        label: '是熱帶魚游過去反射的倒影',
        detail: '只有小丑魚和蝴蝶魚靠近時，珊瑚才會看起來有顏色',
        isCorrect: false,
        wrongHint: '沒有魚游過時健康珊瑚依然色彩繽紛！想想是哪一種住在珊瑚蟲「體內」的共生夥伴帶來顏色！',
      },
    ],
    explanation: '健康珊瑚美麗的色彩其實來自住在珊瑚蟲體內的「海藻」，彼此互助共生才能打造繽紛海底花園！',
  },
  {
    id: 'l10-s4-sci-bleach',
    mode: 'science',
    badgeLabel: '珊瑚白化警訊',
    suggestedTemp: 'hot',
    scenario: '把上方實驗水溫切換到「海水長期過高」：原本繽紛的珊瑚整片褪成慘白色！',
    prompt: '關於「珊瑚白化」的成因與後果，哪一項說明完全正確？',
    options: [
      {
        id: 'bleach-correct',
        label: '水溫長期過高 ➔ 失去體內海藻而變白、漸漸死去',
        detail: '白化是嚴重的求救警訊，不只失去色彩更會危及珊瑚生命',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'bleach-clean',
        label: '代表珊瑚洗得很乾淨、正在變健康',
        detail: '變白是珊瑚脫掉舊外衣準備快速長大的正常現象',
        isCorrect: false,
        wrongHint: '變白可不是變乾淨喔！失去體內海藻會讓珊瑚缺少重要夥伴，再對照上方「海水長期過高」視窗裡的說明！',
      },
      {
        id: 'bleach-cold',
        label: '是因為冬天海水太冰冷把珊瑚凍成白雪',
        detail: '只要讓地球更溫暖、把海水加熱，珊瑚就會立刻恢復彩色',
        isCorrect: false,
        wrongHint: '因果剛好相反囉！把上方溫度計切到高溫模式看看，珊瑚是因為海水「長期過高」才白化的！',
      },
    ],
    explanation: '海水溫度長期過高會迫使海藻離開珊瑚蟲體內，造成「珊瑚白化」，不只失去色彩還會漸漸死去！',
  },
  {
    id: 'l10-s4-sci-rainforest',
    mode: 'science',
    badgeLabel: '海洋熱帶雨林',
    suggestedTemp: 'normal',
    scenario: '課文標題把珊瑚礁比喻為《海中的熱帶雨林》，既生動又貼切！',
    prompt: '為什麼面積不大的珊瑚礁，會被稱為「海洋熱帶雨林」？',
    options: [
      {
        id: 'rf-biodiversity',
        label: '擁有豐富資源與物種，與超過百萬種動植物息息相關',
        detail: '提供藏身縫隙與食物，像陸地熱帶雨林一樣孕育龐大生態系',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'rf-rain',
        label: '因為珊瑚礁上面每天下午都會下大雨',
        detail: '海底的天氣和陸地赤道叢林一樣潮濕多雨',
        isCorrect: false,
        wrongHint: '海底都在水裡不會「下大雨」喔！想想熱帶雨林最著名的特色是什麼——是不是「物種超豐富、生態多樣」？',
      },
      {
        id: 'rf-trees',
        label: '因為珊瑚礁裡種滿了高大的熱帶大樹',
        detail: '珊瑚礁是陸地森林沉到海裡形成的',
        isCorrect: false,
        wrongHint: '珊瑚是動物不是真正的大樹喔！這個比喻強調的是珊瑚礁和熱帶雨林一樣「物種與資源極為豐富」！',
      },
    ],
    explanation: '珊瑚礁雖占海洋面積不大，卻像熱帶雨林一樣擁有豐富資源與百萬種以上生物，因此贏得「海洋熱帶雨林」美稱！',
  },
  {
    id: 'l10-s4-sci-nursery',
    mode: 'science',
    badgeLabel: '海底育兒室',
    suggestedTemp: 'normal',
    scenario: '課文說珊瑚礁「是海洋生物養育下一代的好地方」，吸引各種幼魚與海龜前來棲息。',
    prompt: '珊瑚礁為什麼特別適合讓幼小海洋生物安心成長？',
    options: [
      {
        id: 'nur-shelter',
        label: '擁有立體縫隙可以躲避天敵，也能提供豐富食物',
        detail: '既安全又有充足營養，是天然的海底避風港',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'nur-hot',
        label: '因為珊瑚礁周圍的海水特別滾燙，像溫泉一樣熱',
        detail: '海水溫度越高小魚就長得越快',
        isCorrect: false,
        wrongHint: '海水長期過高反而會造成珊瑚白化死亡喔！想想珊瑚礁的「立體縫隙」提供幼魚哪兩大幫助！',
      },
      {
        id: 'nur-empty',
        label: '因為珊瑚礁平滑得沒有任何孔洞，也沒有其他生物靠近',
        detail: '整片海底空蕩蕩的只有白色岩石',
        isCorrect: false,
        wrongHint: '課文提到珊瑚礁有「許多縫隙」可以藏身，而且聚集了極為豐富的食物與多樣生物喔！',
      },
    ],
    explanation: '珊瑚礁佈滿縫隙方便藏身避敵，又能提供豐富食物，因此成為海洋生物養育下一代的好地方！',
  },
  {
    id: 'l10-s4-sci-threats',
    mode: 'science',
    badgeLabel: '危機總體檢',
    suggestedTemp: 'hot',
    scenario: '如果這片海域原本色彩繽紛，近幾年卻出現大片白化與魚群減少的危機。',
    prompt: '根據課文，造成珊瑚礁陷入生存危機的「主要人為與環境推手」包含哪些？',
    options: [
      {
        id: 'th-human',
        label: '全球暖化造成海溫過高、環境汙染與人類過度捕撈',
        detail: '這些威脅互相疊加，加速珊瑚白化與海洋食物鏈失衡',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'th-algae',
        label: '珊瑚蟲體內住進共生海藻，讓珊瑚變得太鮮豔',
        detail: '海藻把珊瑚染上紅黃綠藍各種色彩',
        isCorrect: false,
        wrongHint: '體內有共生海藻代表珊瑚非常健康喔！真正傷害珊瑚的是海溫過高、汙染與過度捕撈！',
      },
      {
        id: 'th-friendly',
        label: '遊客改穿長袖防晒泳衣並把自己的垃圾帶回家',
        detail: '落實不汙染海洋的環保行為',
        isCorrect: false,
        wrongHint: '穿防晒衣和不留垃圾是在保護珊瑚礁喔！題目問的是讓珊瑚陷入危機的推手！',
      },
    ],
    explanation: '全球暖化讓海溫長期過高，再加上環境汙染與過度捕撈，正是威脅珊瑚礁存亡的關鍵危機！',
  },
];

const L10_STAGE4_RULES_BANK: readonly L10Stage4Question[] = [
  {
    id: 'l10-s4-rule-snorkel',
    mode: 'rules',
    badgeLabel: '護海規範糾察隊',
    scenario: '暑假全家到小琉球珊瑚礁海域浮潛，三位遊客分別準備了不同的行動計畫：',
    prompt: '哪一位遊客的做法「完全符合」課文介紹的海洋活動規範？',
    options: [
      {
        id: 'rule-ok',
        label: '改穿長袖防晒衣或擦海洋友善防晒，浮潛時雙手收好不碰珊瑚',
        detail: '兼顧防晒與護海：不傷害生物、不使用危害珊瑚的化學防晒',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'rule-pick',
        label: '潛到水底折一小塊彩色珊瑚和撿兩顆海星帶回家做紀念',
        detail: '覺得只拿一點點應該沒關係',
        isCorrect: false,
        wrongHint: '對照上方第 1 條規範：浮潛時要做到「不傷害、不破壞、不採集」海洋生物，再找找真正友善大海的做法！',
      },
      {
        id: 'rule-stand',
        label: '游累了就直接雙腳踩在礁岩珊瑚上站著休息拍照',
        detail: '把堅硬珊瑚當作水下踏腳石',
        isCorrect: false,
        wrongHint: '踩踏會直接壓碎生長緩慢的珊瑚蟲，違反「不傷害、不破壞」規範喔！選一個對珊瑚零傷害的做法！',
      },
    ],
    explanation: '使用海洋友善防晒、與珊瑚保持距離「不傷害、不破壞、不採集」，才能當個合格的護海小尖兵！',
  },
  {
    id: 'l10-s4-rule-souvenir',
    mode: 'rules',
    badgeLabel: '護海規範糾察隊',
    scenario: '逛完海邊夜市和紀念品店時，看見攤位賣著用珊瑚礁魚做成的標本鑰匙圈與活體觀賞小魚。',
    prompt: '根據「海洋活動規範」第 2 條，下列哪一種決定最正確？',
    options: [
      {
        id: 'rule-ok',
        label: '不購買珊瑚礁飾品也不買活魚帶回家養，改用拍照或畫畫留念',
        detail: '落實「不飼養、不購買、不食用」珊瑚礁生物，沒有買賣就沒有傷害',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'rule-buy',
        label: '買一隻可愛的小丑魚回家養在水族箱裡，每天就能看到牠',
        detail: '覺得自己細心照顧就沒問題',
        isCorrect: false,
        wrongHint: '看看上方第 2 條規範：「不飼養、不購買、不食用」珊瑚礁生物！讓小丑魚留在屬於牠的珊瑚礁家園最好喔！',
      },
      {
        id: 'rule-eat',
        label: '請家人點一盤稀有的珊瑚礁魚大餐，趁旅遊品嘗看看',
        detail: '想嘗鮮吃吃看色彩繽紛的礁岩魚',
        isCorrect: false,
        wrongHint: '食用珊瑚礁生物會加速過度捕撈、破壞海洋生態，違反第 2 條規範喔！再選一次！',
      },
    ],
    explanation: '落實「不飼養、不購買、不食用」珊瑚礁生物，改以畫畫或拍照留念，就能從源頭守護海底世界！',
  },
  {
    id: 'l10-s4-rule-trash',
    mode: 'rules',
    badgeLabel: '護海規範糾察隊',
    scenario: '在珊瑚礁岸邊野餐結束後，發現海灘附近剛好沒有垃圾桶，這時候應該怎麼做？',
    prompt: '對照「海洋活動規範」第 3 條，哪一個做法才能真正保護珊瑚礁海域？',
    options: [
      {
        id: 'rule-ok',
        label: '把飲料瓶、包裝紙和果皮全部收進隨身袋帶離海岸再分類回收',
        detail: '做到「不丟棄垃圾、不製造汙染」，甚至順手帶走看見的小垃圾',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'rule-bury',
        label: '把塑膠袋和免洗餐具挖洞埋在沙子底下，只要看不到就沒事',
        detail: '以為海浪沖不到沙灘高處',
        isCorrect: false,
        wrongHint: '漲潮和強風很快就會把埋在沙裡的塑膠沖進海裡，害海龜誤食或纏繞珊瑚！想想怎麼徹底做到零汙染！',
      },
      {
        id: 'rule-rock',
        label: '把空飲料杯塞在礁岩縫隙裡，等明天清潔人員來撿',
        detail: '隨手塞進珊瑚礁石洞',
        isCorrect: false,
        wrongHint: '礁岩縫隙是海洋生物的家，塞垃圾不但汙染海水，還違反「不丟棄垃圾、不製造汙染」規範喔！',
      },
    ],
    explanation: '自己的垃圾自己帶走，絕不留在珊瑚礁岸邊製造汙染，就能防止塑膠漂入海中危害海龜與珊瑚！',
  },
  {
    id: 'l10-s4-rule-violation',
    mode: 'rules',
    badgeLabel: '抓出違規行為',
    scenario: '班上正在設計「海邊校外教學公約」，老師請你檢查哪一條行為**違反**了海洋活動規範！',
    prompt: '下面三種海邊行為中，哪一個是「不可以做」的違規行為？',
    options: [
      {
        id: 'rule-bad',
        label: '為了怕晒黑，直接塗滿含有害化學成分的一般防水防晒乳下海浮潛',
        detail: '未挑選海洋友善標章的化學防晒用品',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'rule-good1',
        label: '在岸邊用望遠鏡和防水相機紀錄潮間帶生態，絕不伸手抓生物',
        detail: '只看不抓、不打擾海洋生物',
        isCorrect: false,
        wrongHint: '這個做法完全符合「不傷害、不採集」規範，是好示範喔！題目要你找出「違反規範」的那一項！',
      },
      {
        id: 'rule-good2',
        label: '自備環保水壺和重複使用的餐盒，離開海灘時檢查沒留下任何垃圾',
        detail: '從源頭減塑、不製造汙染',
        isCorrect: false,
        wrongHint: '自備水壺且不留垃圾是非常棒的護海行為！再看清楚題目：要揪出「違反規範」的選項喔！',
      },
    ],
    explanation: '一般防晒乳的特定化學成分會加速珊瑚白化與傷害幼體，下海應改用「海洋友善」防晒用品或防晒衣！',
  },
  {
    id: 'l10-s4-rule-intertidal',
    mode: 'rules',
    badgeLabel: '護海規範糾察隊',
    scenario: '在老師帶領下走進潮間帶觀察小螃蟹與海星時，哪一種觀察方式最正確？',
    prompt: '依據海洋活動規範第 1 條，下列哪一項做法才能保護脆弱的潮間帶生物？',
    options: [
      {
        id: 'rule-ok',
        label: '沿著導覽員指引的步道慢行，蹲下來用眼睛觀察與畫筆記，絕不伸手翻石頭或抓生物',
        detail: '尊重棲地、只用眼睛觀察，落實不傷害與不破壞',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'rule-bucket',
        label: '帶小水桶把看到的寄居蟹和小魚全撈進去觀察一小時再隨便倒回沙灘',
        detail: '把生物撈離原本棲地並長時間裝在桶子裡',
        isCorrect: false,
        wrongHint: '把生物撈進小水桶會造成缺氧驚嚇，甚至違反「不採集、不傷害」的原則喔！',
      },
      {
        id: 'rule-flip',
        label: '用力把潮間帶大石頭翻過來拍完照，拍完直接留在原地不翻回去',
        detail: '破壞石頭底下原本潮濕避光的棲息環境',
        isCorrect: false,
        wrongHint: '隨意翻動礁石會讓藏在石縫的生物暴露在烈日下失去家園，屬於破壞棲地行為喔！',
      },
    ],
    explanation: '走訪潮間帶遵守「只用眼睛看、不翻石不捕捉」，就能在欣賞自然奧妙時零傷害守護生命！',
  },
  {
    id: 'l10-s4-rule-seafood',
    mode: 'rules',
    badgeLabel: '護海規範糾察隊',
    scenario: '假日到海港餐廳聚餐，菜單上同時有「友善養殖魚料理」與「稀有珊瑚礁彩色熱帶魚」。',
    prompt: '回想課本的海洋活動規範，你應該給家人什麼最棒的點餐建議？',
    options: [
      {
        id: 'rule-ok',
        label: '主動提醒家人不要點珊瑚礁魚類，改選永續友善食材，並自備環保餐盒打包剩菜',
        detail: '落實「不食用珊瑚礁生物」與減少浪費、減塑護海',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'rule-rare',
        label: '趁稀有趕快點兩盤珊瑚礁彩色魚，覺得少吃這兩條對大海沒差別',
        detail: '助長對珊瑚礁魚群的過度捕撈',
        isCorrect: false,
        wrongHint: '如果每位遊客都想「吃一兩條沒差別」，珊瑚礁魚群很快就會銳減！對照第 2 條規範再選一次！',
      },
      {
        id: 'rule-plastic',
        label: '把吃剩的免洗碗筷和塑膠湯匙全部打包起來，飯後順手丟進港邊海裡餵魚',
        detail: '把塑膠垃圾丟進海洋製造嚴重汙染',
        isCorrect: false,
        wrongHint: '魚群絕不能吃免洗餐具與塑膠！這會直接違反「不丟棄垃圾、不製造汙染」規範喔！',
      },
    ],
    explanation: '拒絕食用珊瑚礁生物、支持永續海鮮並減少一次性垃圾，餐桌上的選擇也能保護大海！',
  },
];

export function generateL10Stage4Round(
  rng: MandarinL10RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): L10Stage4Round {
  return generateFreshProcedural<L10Stage4Round>({
    deckKey: 'mandarin-l10-s4-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    getSignature: (r) => r.signature,
    generator: () => {
      const scis = drawFreshItems({
        deckKey: 'mandarin-l10-s4-science',
        pool: L10_STAGE4_SCIENCE_BANK,
        getId: (q) => q.id,
        count: 2,
        rng,
      });
      const sciPair: [L10Stage4Question, L10Stage4Question] = [
        { ...scis[0], options: shuffleL10OptionsAntiOrigin(scis[0].options, rng) },
        { ...scis[1], options: shuffleL10OptionsAntiOrigin(scis[1].options, rng) },
      ];

      const rules = drawFreshItems({
        deckKey: 'mandarin-l10-s4-rules',
        pool: L10_STAGE4_RULES_BANK,
        getId: (q) => q.id,
        count: 2,
        rng,
      });
      const rulePair: [L10Stage4Question, L10Stage4Question] = [
        { ...rules[0], options: shuffleL10OptionsAntiOrigin(rules[0].options, rng) },
        { ...rules[1], options: shuffleL10OptionsAntiOrigin(rules[1].options, rng) },
      ];

      return {
        signature: `${sciPair[0].id}+${sciPair[1].id}|${rulePair[0].id}+${rulePair[1].id}`,
        scienceTasks: sciPair,
        ruleTasks: rulePair,
      };
    },
  })[0];
}

export function evaluateL10Stage4Answer(
  question: L10Stage4Question,
  selectedId: string | null
): L10Stage4EvalResult {
  if (!selectedId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先點選一張你的判斷卡片，再按「送出實驗結論」喔！',
    };
  }
  const chosen = question.options.find((o) => o.id === selectedId);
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
      feedback: `判斷精準！${question.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

/* ============================================================================
 * 第 5 關｜海洋保育邏輯挑戰室（動態 5 選 3）
 * - Step 0：CausalDominoGame 因果骨牌 ↔ ContradictionCourtGame 矛盾法庭（中性標籤防破梗）
 * - Step 1：海洋小報導抓錯偵探 ↔ 海底檔案線索排除
 * - Step 2：壓軸「生生不息」護海決策思辨
 * ========================================================================== */

export interface L10MythTask {
  readonly kind: 'ocean_myth';
  readonly id: string;
  readonly statement: string;
  readonly isCorrectStatement: boolean;
  readonly reasons: readonly {
    readonly id: string;
    readonly text: string;
    readonly isCorrect: boolean;
    readonly wrongHint: string;
  }[];
  readonly explanation: string;
}

export interface L10DeductionCard {
  readonly id: string;
  readonly title: string;
  readonly traits: string;
}

export interface L10DeductionTask {
  readonly kind: 'species_deduction';
  readonly id: string;
  readonly prompt: string;
  readonly clues: readonly string[];
  readonly cards: readonly L10DeductionCard[];
  readonly correctCardId: string;
  readonly wrongHintsByCardId: Record<string, string>;
  readonly explanation: string;
}

export interface L10DecisionOption {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface L10DecisionTask {
  readonly id: string;
  readonly scenario: string;
  readonly prompt: string;
  readonly options: readonly L10DecisionOption[];
  readonly explanation: string;
}

export interface MandarinL10Stage5DynamicRound {
  readonly signature: string;
  readonly newKind: CausalThinkingGameKind;
  readonly newTask: CausalDominoQuestion | ContradictionCourtQuestion;
  readonly classicTask: L10MythTask | L10DeductionTask;
  readonly decisionTask: L10DecisionTask;
}

interface CoralIdentityWorld {
  coralIsAnimal: boolean;
  waterTempNormal: boolean;
  fishLiveInReef: boolean;
}

interface BleachingCauseWorld {
  bleachingHarmsCoral: boolean;
  algaeGivesColor: boolean;
  reefProtectsTurtles: boolean;
}

export function generateL10CausalDominoQuestion(
  rng: MandarinL10RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): CausalDominoQuestion {
  const templates: (() => CausalDominoQuestion)[] = [
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l10-dom-bleach',
        signature: 'md-l10-dom-bleach',
        templateId: 'md-l10-dom-bleach',
        chainBadge: '珊瑚白化骨牌',
        chainTitle: '全球暖化與汙染如何一步步釀成珊瑚白化危機？',
        orderedSteps: [
          {
            id: 'b-1',
            tag: '危機起因',
            text: '全球暖化與環境汙染導致海水溫度長期過高',
          },
          {
            id: 'b-2',
            tag: '共生中斷',
            text: '珊瑚蟲承受不了過高水溫，體內共生的海藻紛紛離開',
          },
          {
            id: 'b-3',
            tag: '白化病變',
            text: '失去海藻的珊瑚褪成白色並漸漸死去，形成「珊瑚白化」',
          },
          {
            id: 'b-4',
            tag: '生態連鎖',
            text: '魚類、海星與海龜失去藏身縫隙與食物，海洋生態失衡',
          },
        ],
        slotHints: [
          '第 1 步是危機的源頭：先是什麼環境變化讓海水溫度長期過高？',
          '第 2 步是水溫過高對珊瑚蟲體內造成的直接影響：誰被迫離開了？',
          '第 3 步是失去海藻後的明顯外觀與生命警訊：珊瑚發生了什麼事？',
          '最後一步才是珊瑚死去後，牽連魚類、海星與海龜的生態結果喔！',
        ],
        summaryText:
          '海溫長期過高 ➔ 失去體內海藻 ➔ 珊瑚白化並漸漸死去 ➔ 牽連百萬種海洋生物，環環相扣！',
        rng,
      }),
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l10-dom-protect',
        signature: 'md-l10-dom-protect',
        templateId: 'md-l10-dom-protect',
        chainBadge: '護海永續骨牌',
        chainTitle: '遵守海洋活動規範如何讓珊瑚礁「生生不息」？',
        orderedSteps: [
          {
            id: 'p-1',
            tag: '護海行動',
            text: '遊客遵守海洋規範，使用海洋友善防晒且不丟垃圾、不採集生物',
          },
          {
            id: 'p-2',
            tag: '清澈海域',
            text: '珊瑚礁海域維持潔淨無汙染，珊瑚蟲與體內海藻安心共生',
          },
          {
            id: 'p-3',
            tag: '健康家園',
            text: '珊瑚礁色彩繽紛、立體縫隙完整，能提供充足食物與棲身處',
          },
          {
            id: 'p-4',
            tag: '生生不息',
            text: '魚類、海星與海龜得以養育下一代，海洋熱帶雨林生生不息',
          },
        ],
        slotHints: [
          '第 1 步是我們人類主動跨出的起點：遊客在海邊先遵守了哪些規範？',
          '第 2 步是減少汙染後的直接改善：海域變得清澈，珊瑚蟲和誰能安心共生？',
          '第 3 步是珊瑚健康長大後的樣貌：色彩繽紛且立體縫隙完整！',
          '最後一步才是百萬種海洋生物得以安心繁衍、生生不息的永續結果喔！',
        ],
        summaryText:
          '每個人落實海洋活動規範 ➔ 維持健康彩藻共生 ➔ 守護珊瑚礁縫隙家園 ➔ 讓海洋生態生生不息！',
        rng,
      }),
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l10-dom-rainforest',
        signature: 'md-l10-dom-rainforest',
        templateId: 'md-l10-dom-rainforest',
        chainBadge: '海底家園骨牌',
        chainTitle: '微小的珊瑚蟲怎麼一步步打造出「海中的熱帶雨林」？',
        orderedSteps: [
          {
            id: 'rf-1',
            tag: '家園誕生',
            text: '成千上萬隻微小珊瑚蟲聚集生長，慢慢築起枝狀珊瑚與礁體',
          },
          {
            id: 'rf-2',
            tag: '家園誕生',
            text: '共生海藻住進珊瑚蟲體內，為整片珊瑚礁染上紅黃綠藍等繽紛色彩',
          },
          {
            id: 'rf-3',
            tag: '家園誕生',
            text: '立體縫隙提供藏身處與豐富食物，吸引魚類、海星和海龜養育下一代',
          },
          {
            id: 'rf-4',
            tag: '家園誕生',
            text: '面積雖小卻串聯超過百萬種海洋動植物，贏得「海洋熱帶雨林」美稱',
          },
        ],
        slotHints: [
          '第 1 步是建築起點：得先有成千上萬隻微小珊瑚蟲築起珊瑚礁骨架喔！',
          '第 2 步承接珊瑚蟲生長：哪個共生夥伴住進來讓牠們色彩繽紛？',
          '第 3 步有了健康立體的縫隙與食物，吸引哪些海洋生物來育兒棲息？',
          '最後一步才是總結這座龐大生態系贏得的美稱喔！',
        ],
        summaryText: '珊瑚蟲築礁 ➔ 海藻共生添彩 ➔ 縫隙食物育兒 ➔ 成為串聯百萬生物的海洋熱帶雨林！',
        rng,
      }),
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l10-dom-daily',
        signature: 'md-l10-dom-daily',
        templateId: 'md-l10-dom-daily',
        chainBadge: '陸海相連骨牌',
        chainTitle: '陸地上的減碳減塑習慣如何一步步守護遠方珊瑚礁？',
        orderedSteps: [
          {
            id: 'dl-1',
            tag: '陸海相連',
            text: '大家在日常生活裡隨手節約用電、自備環保餐具並減少塑膠垃圾',
          },
          {
            id: 'dl-2',
            tag: '陸海相連',
            text: '溫室氣體排放與流進河流大海的塑膠廢棄物同步大幅降低',
          },
          {
            id: 'dl-3',
            tag: '陸海相連',
            text: '全球暖化趨緩使海水溫度穩定清涼，珊瑚白化風險明顯減輕',
          },
          {
            id: 'dl-4',
            tag: '陸海相連',
            text: '珊瑚礁與百萬種海洋生物健康繁衍，展現人海共好的生生不息',
          },
        ],
        slotHints: [
          '第 1 步從我們每天在陸地上就能做到的減碳減塑行動開始喔！',
          '第 2 步是節能減塑帶來的直接環境改變：碳排和塑膠垃圾怎麼變化？',
          '第 3 步接著影響到遠方大海的溫度，對珊瑚白化有什麼幫助？',
          '最後一步才是海洋生物健康繁衍、生生不息的美好結果！',
        ],
        summaryText: '日常節能減塑 ➔ 減少碳排與海廢 ➔ 海溫穩定減少白化 ➔ 海洋生態生生不息！',
        rng,
      }),
  ];

  const entries = templates.map((build, idx) => ({ id: `l10-cd-${idx}`, build }));
  return generateFreshProcedural<CausalDominoQuestion>({
    deckKey: 'mandarin-l10-s5-cd-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 16,
    maxHistorySize: 6,
    getSignature: (q) => q.signature,
    generator: () => {
      const [picked] = drawFreshItems({
        deckKey: 'mandarin-l10-s5-cd-tpl',
        pool: entries,
        getId: (e) => e.id,
        count: 1,
        rng,
      });
      return picked.build();
    },
  })[0];
}

export function generateL10ContradictionCourtQuestion(
  rng: MandarinL10RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): ContradictionCourtQuestion {
  const templates: (() => ContradictionCourtQuestion)[] = [
    () => {
      const predicates = [
        { id: 'dive_log', satisfies: (w: CoralIdentityWorld) => w.coralIsAnimal },
        { id: 'coast_note', satisfies: (w: CoralIdentityWorld) => !w.coralIsAnimal },
        { id: 'temp_station', satisfies: (w: CoralIdentityWorld) => w.waterTempNormal },
        { id: 'fish_survey', satisfies: (w: CoralIdentityWorld) => w.fishLiveInReef },
      ];
      const allWorlds: CoralIdentityWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ coralIsAnimal: a, waterTempNormal: b, fishLiveInReef: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['dive_log', 'coast_note'],
        { coralIsAnimal: true, waterTempNormal: true, fishLiveInReef: true },
        { coralIsAnimal: false, waterTempNormal: true, fishLiveInReef: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l10-cc-animal',
        signature: 'md-l10-cc-animal',
        templateId: 'md-l10-cc-animal',
        caseBadge: '海洋矛盾法庭',
        caseTitle: '珊瑚究竟是海洋動物，還是海底植物？',
        rawClues: [
          {
            id: 'dive_log',
            speaker: '潛水研究日誌',
            text: '近距離觀察證實，一株珊瑚是由成千上萬隻微小的珊瑚蟲聚集組成的海洋動物。',
            badgeText: '生態紀錄',
          },
          {
            id: 'coast_note',
            speaker: '海岸導覽筆記',
            text: '這種長得像分枝小樹的珊瑚其實是海底植物，並不是任何一種動物。',
            badgeText: '觀察筆記',
          },
          {
            id: 'temp_station',
            speaker: '水溫監測站',
            text: '這片海域近期水溫清涼穩定，健康珊瑚正呈現紅、黃、綠、藍繽紛色澤。',
            badgeText: '水文資料',
          },
          {
            id: 'fish_survey',
            speaker: '魚群普查紀錄',
            text: '小丑魚、海星與海龜常在珊瑚礁的縫隙中覓食、藏身並養育下一代。',
            badgeText: '普查報告',
          },
        ],
        conflictPair: ['dive_log', 'coast_note'],
        rawReasons: [
          {
            id: 'r-ok',
            text: '一張說珊瑚是由珊瑚蟲組成的海洋動物，另一張卻說珊瑚是海底植物而非動物，兩張直接互相矛盾！',
            isCorrect: true,
          },
          {
            id: 'r-w1',
            text: '因為水溫清涼穩定時，珊瑚一定會全部變成白色，所以水溫監測站寫錯了。',
            isCorrect: false,
          },
          {
            id: 'r-w2',
            text: '因為海龜和魚類絕對不會靠近珊瑚礁縫隙，所以魚群普查報告不可信。',
            isCorrect: false,
          },
        ],
        resolutionSummary:
          '珊瑚外型雖像樹枝，卻是由成千上萬隻珊瑚蟲組成的「動物」，不能只憑外表當作植物喔！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
    () => {
      const predicates = [
        { id: 'ocean_report', satisfies: (w: BleachingCauseWorld) => w.bleachingHarmsCoral },
        { id: 'beach_diary', satisfies: (w: BleachingCauseWorld) => !w.bleachingHarmsCoral },
        { id: 'algae_note', satisfies: (w: BleachingCauseWorld) => w.algaeGivesColor },
        { id: 'patrol_log', satisfies: (w: BleachingCauseWorld) => w.reefProtectsTurtles },
      ];
      const allWorlds: BleachingCauseWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ bleachingHarmsCoral: a, algaeGivesColor: b, reefProtectsTurtles: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['ocean_report', 'beach_diary'],
        { bleachingHarmsCoral: true, algaeGivesColor: true, reefProtectsTurtles: true },
        { bleachingHarmsCoral: false, algaeGivesColor: true, reefProtectsTurtles: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l10-cc-bleach',
        signature: 'md-l10-cc-bleach',
        templateId: 'md-l10-cc-bleach',
        caseBadge: '海洋矛盾法庭',
        caseTitle: '海水過高讓珊瑚變白，究竟是危機還是健康現象？',
        rawClues: [
          {
            id: 'ocean_report',
            speaker: '海洋觀測報告',
            text: '海水溫度長期過高會使珊瑚蟲失去海藻而白化，若不改善珊瑚將會漸漸死去。',
            badgeText: '觀測報告',
          },
          {
            id: 'beach_diary',
            speaker: '海灘訪客札記',
            text: '海水越熱珊瑚越有活力，變白只是珊瑚定期換上乾淨白衣的健康成長現象。',
            badgeText: '海岸札記',
          },
          {
            id: 'algae_note',
            speaker: '顯微實驗紀錄',
            text: '健康珊瑚身上的紅、黃、綠、藍等繽紛色彩，其實來自珊瑚蟲體內的共生海藻。',
            badgeText: '實驗紀錄',
          },
          {
            id: 'patrol_log',
            speaker: '保育巡守日誌',
            text: '提醒浮潛遊客改用海洋友善防晒，並把隨身垃圾帶離海岸以守護珊瑚礁。',
            badgeText: '巡守紀錄',
          },
        ],
        conflictPair: ['ocean_report', 'beach_diary'],
        rawReasons: [
          {
            id: 'r-ok',
            text: '一張說海溫過高造成珊瑚白化且會漸漸死去，另一張卻說海水越熱變白越健康，兩張完全打架！',
            isCorrect: true,
          },
          {
            id: 'r-w1',
            text: '因為海藻跟珊瑚的顏色完全無關，所以顯微實驗紀錄一定有矛盾。',
            isCorrect: false,
          },
          {
            id: 'r-w2',
            text: '因為浮潛時本來就不必遵守海洋友善防晒規範，所以巡守日誌自相矛盾。',
            isCorrect: false,
          },
        ],
        resolutionSummary:
          '珊瑚白化代表體內海藻因海溫過高離開，是珊瑚即將死去的警訊，絕對不是健康的換衣現象！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
    () => {
      interface SunscreenImpactWorld {
        chemicalHarmsCoral: boolean;
        reefAreaSmall: boolean;
        polypsBuildReef: boolean;
      }
      const predicates = [
        { id: 'marine_guide', satisfies: (w: SunscreenImpactWorld) => w.chemicalHarmsCoral },
        { id: 'tourist_post', satisfies: (w: SunscreenImpactWorld) => !w.chemicalHarmsCoral },
        { id: 'map_record', satisfies: (w: SunscreenImpactWorld) => w.reefAreaSmall },
        { id: 'bio_record', satisfies: (w: SunscreenImpactWorld) => w.polypsBuildReef },
      ];
      const allWorlds: SunscreenImpactWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ chemicalHarmsCoral: a, reefAreaSmall: b, polypsBuildReef: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['marine_guide', 'tourist_post'],
        { chemicalHarmsCoral: true, reefAreaSmall: true, polypsBuildReef: true },
        { chemicalHarmsCoral: false, reefAreaSmall: true, polypsBuildReef: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l10-cc-sunscreen',
        signature: 'md-l10-cc-sunscreen',
        templateId: 'md-l10-cc-sunscreen',
        caseBadge: '海洋矛盾法庭',
        caseTitle: '一般化學防晒乳下海後，到底會不會傷害珊瑚蟲？',
        rawClues: [
          {
            id: 'marine_guide',
            speaker: '海域保育手冊',
            text: '一般防晒乳裡的特定化學成分溶進海水中會傷害珊瑚蟲，因此下水前應選用海洋友善防晒。',
            badgeText: '保育手冊',
          },
          {
            id: 'tourist_post',
            speaker: '海邊旅遊札記',
            text: '任何防晒乳一下水就會完全消失，裡面的化學成分絕對不會對珊瑚蟲造成任何傷害。',
            badgeText: '旅遊札記',
          },
          {
            id: 'map_record',
            speaker: '海域測量資料',
            text: '珊瑚礁占全世界海洋的總面積並不大，卻與一百萬種以上海洋動植物息息相關。',
            badgeText: '測量資料',
          },
          {
            id: 'bio_record',
            speaker: '生態館解說牌',
            text: '一株枝狀珊瑚是由成千上萬隻微小珊瑚蟲聚集組成的海洋動物。',
            badgeText: '解說紀錄',
          },
        ],
        conflictPair: ['marine_guide', 'tourist_post'],
        rawReasons: [
          {
            id: 'r-ok',
            text: '一張指出一般防晒乳的化學成分溶進海水會傷害珊瑚蟲，另一張卻說化學成分絕對不會對珊瑚蟲造成傷害，兩者直接衝突！',
            isCorrect: true,
          },
          {
            id: 'r-w1',
            text: '因為珊瑚礁面積占了全球海洋九成以上，所以海域測量資料有問題。',
            isCorrect: false,
          },
          {
            id: 'r-w2',
            text: '因為一株珊瑚只有單獨一隻珊瑚蟲組成，所以生態館解說牌自相矛盾。',
            isCorrect: false,
          },
        ],
        resolutionSummary:
          '一般防晒乳的特定化學成分會傷害珊瑚蟲，所以戲水浮潛時才需要改用「海洋友善防晒用品」或防晒泳衣！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
    () => {
      interface CoralAreaWorld {
        reefCoversMostOcean: boolean;
        algaeGivesColor: boolean;
        noPickingRule: boolean;
      }
      const predicates = [
        { id: 'atlas_stat', satisfies: (w: CoralAreaWorld) => !w.reefCoversMostOcean },
        { id: 'sailor_log', satisfies: (w: CoralAreaWorld) => w.reefCoversMostOcean },
        { id: 'lab_color', satisfies: (w: CoralAreaWorld) => w.algaeGivesColor },
        { id: 'park_sign', satisfies: (w: CoralAreaWorld) => w.noPickingRule },
      ];
      const allWorlds: CoralAreaWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ reefCoversMostOcean: a, algaeGivesColor: b, noPickingRule: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['atlas_stat', 'sailor_log'],
        { reefCoversMostOcean: false, algaeGivesColor: true, noPickingRule: true },
        { reefCoversMostOcean: true, algaeGivesColor: true, noPickingRule: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l10-cc-area',
        signature: 'md-l10-cc-area',
        templateId: 'md-l10-cc-area',
        caseBadge: '海洋矛盾法庭',
        caseTitle: '珊瑚礁占全世界海洋的面積是大還是小？',
        rawClues: [
          {
            id: 'atlas_stat',
            speaker: '海洋統計圖鑑',
            text: '珊瑚礁占全世界海洋的面積其實不大，只分布在部分溫暖清澈的淺海區域。',
            badgeText: '統計資料',
          },
          {
            id: 'sailor_log',
            speaker: '航海見聞紀錄',
            text: '珊瑚礁鋪滿了全世界超過一半以上的海洋海底，面積比深海還要寬廣。',
            badgeText: '航海筆記',
          },
          {
            id: 'lab_color',
            speaker: '珊瑚顯微紀錄',
            text: '健康珊瑚紅、黃、綠、藍等繽紛色澤，來自珊瑚蟲體內共生的海藻。',
            badgeText: '顯微資料',
          },
          {
            id: 'park_sign',
            speaker: '海岸公告牌',
            text: '進入珊瑚礁海岸請遵守不傷害、不破壞、不採集的海洋活動規範。',
            badgeText: '現場公告',
          },
        ],
        conflictPair: ['atlas_stat', 'sailor_log'],
        rawReasons: [
          {
            id: 'r-ok',
            text: '一張指出珊瑚礁占全球海洋的面積不大，另一張卻說珊瑚礁鋪滿超過一半以上的海底，兩者不可能同時成立！',
            isCorrect: true,
          },
          {
            id: 'r-w1',
            text: '因為海邊公告牌鼓勵遊客多撿珊瑚骨骼回家，所以公告牌寫反了。',
            isCorrect: false,
          },
          {
            id: 'r-w2',
            text: '因為健康珊瑚本來就是全白色的，所以顯微紀錄自相矛盾。',
            isCorrect: false,
          },
        ],
        resolutionSummary:
          '珊瑚礁占全球海洋面積其實不大，卻養育著百萬種以上生物，所以每一小片珊瑚礁都無比珍貴！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
  ];

  const entries = templates.map((build, idx) => ({ id: `l10-cc-${idx}`, build }));
  return generateFreshProcedural<ContradictionCourtQuestion>({
    deckKey: 'mandarin-l10-s5-cc-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 16,
    maxHistorySize: 6,
    getSignature: (q) => q.signature,
    generator: () => {
      const [picked] = drawFreshItems({
        deckKey: 'mandarin-l10-s5-cc-tpl',
        pool: entries,
        getId: (e) => e.id,
        count: 1,
        rng,
      });
      return picked.build();
    },
  })[0];
}

const L10_STAGE5_MYTH_BANK: readonly L10MythTask[] = [
  {
    kind: 'ocean_myth',
    id: 'l10-s5-myth-area',
    statement:
      '旅遊小報寫道：「珊瑚礁之所以被稱為『海洋熱帶雨林』，是因為它占了全世界海洋超過一半的超大面積！」',
    isCorrectStatement: false,
    reasons: [
      {
        id: 'm-ok',
        text: '不對！課文提到珊瑚礁面積其實不大，是因為擁有豐富資源與百萬種以上生物才被稱為海洋熱帶雨林。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'm-w1',
        text: '不對！因為珊瑚礁裡完全沒有魚類或海龜居住，不能稱為雨林。',
        isCorrect: false,
        wrongHint: '珊瑚礁裡住著非常多魚類、海星和海龜喔！錯的地方在於「面積大小」和「為什麼叫海洋熱帶雨林」！',
      },
      {
        id: 'm-w2',
        text: '沒錯！珊瑚礁幾乎鋪滿了整片太平洋和大西洋的海底。',
        isCorrect: false,
        wrongHint: '再回想課文第一段：珊瑚礁在廣大海洋中「面積並不大」，卻孕育超過百萬種生物喔！',
      },
    ],
    explanation: '珊瑚礁面積不大，卻與一百萬種以上動植物生存息息相關，這才是它被譽為「海洋熱帶雨林」的真正原因！',
  },
  {
    kind: 'ocean_myth',
    id: 'l10-s5-myth-sunscreen',
    statement:
      '海灘留言板寫道：「防晒乳只是塗在人的皮膚上，一下水馬上被大海稀釋，對珊瑚礁根本不會有任何影響！」',
    isCorrectStatement: false,
    reasons: [
      {
        id: 'm-ok',
        text: '不對！一般防晒用品的化學成分溶入海水中會傷害珊瑚蟲，所以規範提醒要改用海洋友善防晒用品。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'm-w1',
        text: '不對！因為珊瑚蟲會把防晒乳當作營養食物全部吃掉。',
        isCorrect: false,
        wrongHint: '防晒乳裡的有害化學物質絕不是營養食物，而是會傷害珊瑚健康的汙染物喔！',
      },
      {
        id: 'm-w2',
        text: '沒錯！大海那麼寬廣，幾千位遊客擦一般防晒乳下水也不會影響生態。',
        isCorrect: false,
        wrongHint: '在熱門浮潛海域，大量遊客溶出的化學防晒成分會累積傷害珊瑚礁，這也是海洋活動規範第 4 條存在的理由喔！',
      },
    ],
    explanation: '下水前挑選「海洋友善」防晒用品或穿物理防晒泳衣，就能大大減少化學成分對珊瑚礁的傷害！',
  },
  {
    kind: 'ocean_myth',
    id: 'l10-s5-myth-plant',
    statement:
      '海邊導覽單寫道：「珊瑚長得像枝葉茂密的小樹枝，所以它是一種不用進食、靠根吸收海砂養分長大的海底植物！」',
    isCorrectStatement: false,
    reasons: [
      {
        id: 'm-ok',
        text: '不對！珊瑚只是外型像樹枝，其實是由成千上萬隻微小珊瑚蟲聚集組成的海洋動物。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'm-w1',
        text: '不對！因為珊瑚其實是塑膠工廠做出來的裝飾品，不是任何生物。',
        isCorrect: false,
        wrongHint: '珊瑚是貨真價實的活生物喔！想想看課文澄清珊瑚常被誤認成植物，但牠其實是哪一種生物？',
      },
      {
        id: 'm-w2',
        text: '沒錯！只要長得像分枝小樹的海洋生物就一定屬於植物。',
        isCorrect: false,
        wrongHint: '別被外型騙囉！一株珊瑚是由成千上萬隻微小「珊瑚蟲」組成的喔！',
      },
    ],
    explanation: '外型像樹枝常讓人誤以為是植物，但珊瑚其實是由成千上萬隻珊瑚蟲組成的海洋動物！',
  },
  {
    kind: 'ocean_myth',
    id: 'l10-s5-myth-bleach-healthy',
    statement:
      '旅遊論壇寫道：「珊瑚整片變成雪白色代表它剛洗完澡很乾淨、非常健康，遊客不用擔心海水溫度升高！」',
    isCorrectStatement: false,
    reasons: [
      {
        id: 'm-ok',
        text: '不對！珊瑚白化是因為海水溫度長期過高導致體內共生海藻離開，若不改善珊瑚將會漸漸死去。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'm-w1',
        text: '不對！因為珊瑚變白是被海邊的白色油漆不小心潑到了。',
        isCorrect: false,
        wrongHint: '珊瑚變白不是被潑到油漆喔！想想高溫讓珊瑚蟲體內的哪一個重要共生夥伴離開了！',
      },
      {
        id: 'm-w2',
        text: '沒錯！海水越滾燙，珊瑚蟲和海藻就長得越白越強壯。',
        isCorrect: false,
        wrongHint: '全球暖化使海水長期過高反而會引發白化危機！白化是珊瑚發出的嚴重求救警訊喔！',
      },
    ],
    explanation: '珊瑚變白代表共生海藻因海溫過高離開，是瀕臨死亡的危機警訊，絕不是健康現象！',
  },
];

const L10_STAGE5_DEDUCTION_BANK: readonly L10DeductionTask[] = [
  {
    kind: 'species_deduction',
    id: 'l10-s5-ded-partner',
    prompt: '根據兩條海洋研究線索，先用「排除」刪掉不合條件的卡片，再選出正確主角！',
    clues: [
      '線索 1：這個主角不是魚類也不是海龜，牠住在珊瑚蟲的體內。',
      '線索 2：一旦海水溫度長期過高，牠會離開珊瑚蟲，導致珊瑚變白。',
    ],
    cards: [
      { id: 'algae', title: '共生海藻', traits: '住在珊瑚蟲體內，賦予珊瑚紅黃綠藍等繽紛色彩' },
      { id: 'turtle', title: '綠蠵龜', traits: '在珊瑚礁海域悠游覓食、需要潔淨無塑膠垃圾的海洋' },
      { id: 'clownfish', title: '小丑魚', traits: '喜歡在珊瑚礁與海葵縫隙中藏身躲避天敵' },
    ],
    correctCardId: 'algae',
    wrongHintsByCardId: {
      turtle: '再看線索 1：主角不是海龜，而是住在珊瑚蟲「體內」、決定珊瑚色彩的微小共生夥伴喔！',
      clownfish: '再看線索 1 和 2：小丑魚是魚類，不會住在珊瑚蟲「體內」造成珊瑚白化喔！',
    },
    explanation: '住在珊瑚蟲體內、決定珊瑚色彩且高溫會離開導致白化的，就是「共生海藻」！',
  },
  {
    kind: 'species_deduction',
    id: 'l10-s5-ded-builder',
    prompt: '比對兩條線索，排除不符條件的海底檔案卡，鎖定真正答案！',
    clues: [
      '線索 1：牠雖然常讓人誤以為是植物，但其實屬於動物。',
      '線索 2：成千上萬隻的牠聚集組成一株株枝狀結構，累積成魚兒藏身的珊瑚礁。',
    ],
    cards: [
      { id: 'polyp', title: '珊瑚蟲', traits: '微小海洋動物，成千上萬隻組成一株珊瑚並築起珊瑚礁' },
      { id: 'starfish', title: '海星', traits: '五芒星外型海洋動物，常棲息在珊瑚礁縫隙附近' },
      { id: 'seaweed', title: '海藻', traits: '水生植物類生物，與珊瑚蟲共生呈現繽紛色彩' },
    ],
    correctCardId: 'polyp',
    wrongHintsByCardId: {
      starfish: '海星雖然是海洋動物，但不會成千上萬隻聚集築成枝狀珊瑚礁喔！再對照線索 2！',
      seaweed: '注意線索 1：這個主角「其實屬於動物」，而且會築起枝狀珊瑚礁，不是海藻喔！',
    },
    explanation: '成千上萬隻微小「珊瑚蟲」聚集組成一株珊瑚，最後堆疊成保護百萬物種的珊瑚礁！',
  },
  {
    kind: 'species_deduction',
    id: 'l10-s5-ded-threat',
    prompt: '閱讀兩條環境偵測線索，先排除不合的檔案卡，鎖定真正引發海溫上升的元凶！',
    clues: [
      '線索 1：這是一個讓地球整體氣溫與海水溫度持續偏高的環境危機。',
      '線索 2：它迫使共生海藻離開珊瑚蟲體內，引發大範圍珊瑚白化。',
    ],
    cards: [
      { id: 'warming', title: '全球暖化', traits: '造成海水溫度長期過高，進而引發珊瑚白化危機' },
      { id: 'friendly-cream', title: '海洋友善防晒', traits: '不含傷害珊瑚蟲的有害化學成分，保護海域健康' },
      { id: 'reef-gap', title: '珊瑚礁縫隙', traits: '能讓幼魚與海星躲避天敵、安心長大的天然庇護所' },
    ],
    correctCardId: 'warming',
    wrongHintsByCardId: {
      'friendly-cream': '海洋友善防晒是保護珊瑚的好幫手，不會讓海水溫度持續升高喔！',
      'reef-gap': '珊瑚礁縫隙是海洋生物的家園庇護所，不是讓海水變熱的環境危機喔！',
    },
    explanation: '造成海水溫度長期過高、迫使海藻離開引發白化的環境推手，正是「全球暖化」！',
  },
  {
    kind: 'species_deduction',
    id: 'l10-s5-ded-idiom',
    prompt: '根據兩條語意線索排除不合的詞卡，選出最精準的本課核心成語！',
    clues: [
      '線索 1：它用來形容「大自然生命一代代繁衍成長、永不停止」。',
      '線索 2：它不是用來說明「兩件事關係密切」，而是祝福海洋生態永續長存。',
    ],
    cards: [
      { id: 'shengsheng', title: '生生不息', traits: '強調生命世代交替、永續繁衍不斷絕' },
      { id: 'xixi', title: '息息相關', traits: '比喻像呼吸相連般，兩件事關係非常密切' },
      { id: 'overfish', title: '過度捕撈', traits: '無節制大量捕魚導致海洋魚群數量銳減' },
    ],
    correctCardId: 'shengsheng',
    wrongHintsByCardId: {
      xixi: '再看線索 2：這個主角「不是用來說明兩件事關係密切」，而是形容生命繁衍永不停止喔！',
      overfish: '「過度捕撈」是傷害海洋的行為，絕不是祝福生命世代繁衍的成語喔！',
    },
    explanation: '形容自然生命一代代繁衍成長、永續不絕的本課核心成語，正是「生生不息」！',
  },
];

const L10_STAGE5_DECISION_BANK: readonly L10DecisionTask[] = [
  {
    id: 'l10-s5-dec-trip',
    scenario:
      '班級計畫舉辦「夏日海邊生態日」，大家既想近距離欣賞《海中的熱帶雨林》，又希望落實課文的護海精神。',
    prompt: '下列哪一份行動企劃最能兼顧「親近海洋」與「生生不息」的保育核心？',
    options: [
      {
        id: 'dec-ok',
        label: '出發前宣導四條海洋規範：自備水壺袋、穿防晒衣或擦海洋友善防晒，只用眼睛與相機紀錄不觸碰生物',
        detail: '不採集、不買賣、零垃圾、海洋友善防晒一次到位',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dec-w1',
        label: '請每人撿三塊漂亮珊瑚骨骼和五個貝殼回教室做成「海洋美術牆」展示',
        detail: '把自然海灘上的珊瑚與貝殼大量帶回學校',
        isCorrect: false,
        wrongHint: '貝殼和珊瑚礁都是海岸生態的一環，帶走它們違反「不採集、不破壞」的海洋活動規範喔！',
      },
      {
        id: 'dec-w2',
        label: '覺得保護海洋太麻煩了，乾脆以後完全禁止人們認識或學習任何海洋知識',
        detail: '因噎廢食放棄海洋教育',
        isCorrect: false,
        wrongHint: '了解海洋才會懂得珍惜海洋！我們可以透過遵守「四條海洋活動規範」，溫柔又負責任地親近大海喔！',
      },
    ],
    explanation: '懂得尊重自然並落實四條海洋活動規範，就能在不傷害生態的前提下親近大海、讓海洋生生不息！',
  },
  {
    id: 'l10-s5-dec-daily',
    scenario:
      '就算平時住在離海邊很遠的城市裡，同學問：「我們每天上學生活，也能幫遠方的珊瑚礁減少白化危機嗎？」',
    prompt: '結合《海中的熱帶雨林》的「息息相關」觀點，哪一種日常行動最正確？',
    options: [
      {
        id: 'dec-ok',
        label: '隨手節約用電、減塑自備環保餐具、不亂丟垃圾，從源頭減緩全球暖化與海洋汙染',
        detail: '理解陸地生活與海洋健康息息相關，日常減碳減塑就是守護珊瑚',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dec-w1',
        label: '住在城市離海很遠，只要自己沒去海邊，怎麼浪費電或丟塑膠袋都不會影響珊瑚',
        detail: '認為陸地活動和海洋毫無關聯',
        isCorrect: false,
        wrongHint: '想想這課的關鍵成語「息息相關」：陸地碳排放會加速全球暖化、塑膠垃圾也會順著河流流進大海喔！',
      },
      {
        id: 'dec-w2',
        label: '去水族店買很多活珊瑚放進家裡吹冷氣，就能解決全世界的珊瑚白化問題',
        detail: '透過購買私養來代替保護自然海域',
        isCorrect: false,
        wrongHint: '購買飼養珊瑚礁生物不但違反海洋規範，還會助長非法採集傷害野外珊瑚礁喔！',
      },
    ],
    explanation: '地球生態息息相關！日常節能減碳、減塑不亂丟垃圾，就是在為遠方的珊瑚礁降溫並守護清澈家園！',
  },
  {
    id: 'l10-s5-dec-classmate',
    scenario:
      '浮潛時看見同行朋友伸手想把一隻停在珊瑚礁上的海星撈出水面拍照打卡，你該如何回應？',
    prompt: '哪一種做法最能展現小四海洋小尖兵的同理心與保育行動力？',
    options: [
      {
        id: 'dec-ok',
        label: '溫和提醒海星離開水面會受傷，邀請他保持距離在水中靜靜欣賞或隔遠拍照就好',
        detail: '用友善溝通落實「不傷害、不破壞、不採集」規範',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dec-w1',
        label: '幫忙把海星拿高一點讓大家輪流摸完再放回去，覺得十秒鐘沒關係',
        detail: '讓海洋生物離水且承受驚嚇與手部油脂傷害',
        isCorrect: false,
        wrongHint: '即使是短短幾秒，離水與手部接觸都會造成海星壓力與傷害，我們要堅持「只看不碰」喔！',
      },
      {
        id: 'dec-w2',
        label: '當作沒看見游走算了，不想開口提醒朋友',
        detail: '放任珊瑚礁生物被撈起傷害',
        isCorrect: false,
        wrongHint: '溫和而清楚地分享海洋知識，往往能讓朋友馬上懂事收手，一起成為守護海洋的夥伴喔！',
      },
    ],
    explanation: '溫和堅定地提醒身邊夥伴「只用眼睛欣賞、不碰不抓」，就能讓更多人一起守護海中的熱帶雨林！',
  },
  {
    id: 'l10-s5-dec-giftshop',
    scenario:
      '旅遊結束前，同學在紀念品店看到一串用天然珊瑚骨骼做成的項鍊，問你要不要一人買一條當友誼紀念。',
    prompt: '依照課本的海洋活動規範，怎麼回應既能守住友誼又能保護海洋？',
    options: [
      {
        id: 'dec-ok',
        label: '和同學分享珊瑚生長很慢且規範提醒「不購買珊瑚礁生物製品」，提議改挑環保帆布袋或一起畫明信片留念',
        detail: '拒絕買賣珊瑚製品，同時用創意留住友誼回憶',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dec-w1',
        label: '覺得反正商店已經做出來了，趕快多買五條送給全班同學',
        detail: '持續購買會鼓勵更多商人採集破壞珊瑚礁',
        isCorrect: false,
        wrongHint: '沒有買賣就沒有採集傷害！只要消費者拒買珊瑚飾品，就能從源頭減少破壞喔！',
      },
      {
        id: 'dec-w2',
        label: '建議同學乾脆別花錢買，直接跑回沙灘上自己折兩塊活珊瑚帶回家',
        detail: '直接破壞與採集自然海域裡的珊瑚',
        isCorrect: false,
        wrongHint: '自己到海邊採集活珊瑚一樣嚴重違反「不傷害、不破壞、不採集」規範喔！',
      },
    ],
    explanation: '婉拒購買珊瑚飾品並溫柔分享保育原因，用畫明信片留念，既珍惜友誼又守護大海！',
  },
  {
    id: 'l10-s5-dec-beachclean',
    scenario:
      '週末參加社區淨灘活動時，你在珊瑚礁岸邊發現一堆廢棄寶特瓶和纏住樹枝的塑膠漁網。',
    prompt: '身為四年級護海小尖兵，哪一種處理方式最安全又最有幫助？',
    options: [
      {
        id: 'dec-ok',
        label: '戴上手套安全撿拾寶特瓶分類回收，遇到沉重或銳利的漁網立刻請大人與志工一起協助清除',
        detail: '兼顧自身安全與海洋清淨，避免海龜與魚群誤食纏繞',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dec-w1',
        label: '把所有寶特瓶和塑膠袋全部推進海浪裡沖走，眼不見為淨',
        detail: '讓塑膠垃圾漂向遠方海域危害海洋生物',
        isCorrect: false,
        wrongHint: '推回海裡會害海龜誤把塑膠袋當水母吃下去！垃圾應該集中帶離海岸妥善回收喔！',
      },
      {
        id: 'dec-w2',
        label: '徒手硬扯纏在尖銳礁石上的生鏽漁網，受傷也沒關係',
        detail: '忽略自身安全可能被礁石與漁網割傷',
        isCorrect: false,
        wrongHint: '護海行動一定要先保護好自己安全！戴手套並請大人協助處理危險海廢才是最聰明的做法！',
      },
    ],
    explanation: '戴手套做好防護、分類回收寶特瓶並請大人協助清除纏繞漁網，安全又有效地為海洋減壓！',
  },
  {
    id: 'l10-s5-dec-presentation',
    scenario:
      '班會課要辦「我與海洋息息相關」宣導發表，老師請每組設計 1 個全校同學每天都能立刻執行的護海任務。',
    prompt: '哪一項全校行動方案既具體可行，又最貼合本課核心精神？',
    options: [
      {
        id: 'dec-ok',
        label: '推動「自備環保杯、教室人離關燈、海邊只用眼看」三步驟，讓大家從校園日常就能減碳減塑護珊瑚',
        detail: '結合日常節能減塑與海邊活動規範，人人天天做得到',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dec-w1',
        label: '規定全校同學明天都要自己游到外海幫珊瑚礁蓋一座超大遮陽棚',
        detail: '不切實際且對小學生非常危險',
        isCorrect: false,
        wrongHint: '護海行動要安全、具體且人人天天能做到喔！想想校園生活就能執行的減碳減塑行動！',
      },
      {
        id: 'dec-w2',
        label: '在教室設置大型海水缸，抓一百條野生的珊瑚礁熱帶魚關在裡面觀賞',
        detail: '違反「不飼養、不採集」珊瑚礁生物規範',
        isCorrect: false,
        wrongHint: '捕捉野外珊瑚礁魚類放進教室魚缸違反第 2 條規範喔！讓牠們自由住在大海才最美！',
      },
    ],
    explanation: '把「減塑、節電、友善親海」化為全校天天能落實的小習慣，就能真正讓海中的熱帶雨林生生不息！',
  },
];

export function generateMandarinL10Stage5Round(
  rng: MandarinL10RngFn = Math.random,
  options: CausalStage5PoolOptions = {}
): MandarinL10Stage5DynamicRound {
  const { newKind, classicSlot } = pickNextCausalPoolKinds(rng, options);
  const newTask =
    newKind === 'causal_domino'
      ? generateL10CausalDominoQuestion(rng, options.prevSignatures)
      : generateL10ContradictionCourtQuestion(rng, options.prevSignatures);

  const classicTask: L10MythTask | L10DeductionTask =
    classicSlot === 'detective'
      ? (() => {
          const [raw] = drawFreshItems({
            deckKey: 'mandarin-l10-s5-myth',
            pool: L10_STAGE5_MYTH_BANK,
            getId: (m) => m.id,
            count: 1,
            rng,
          });
          return {
            ...raw,
            reasons: shuffleL10OptionsAntiOrigin(raw.reasons, rng),
          };
        })()
      : (() => {
          const [raw] = drawFreshItems({
            deckKey: 'mandarin-l10-s5-deduction',
            pool: L10_STAGE5_DEDUCTION_BANK,
            getId: (d) => d.id,
            count: 1,
            rng,
          });
          return {
            ...raw,
            cards: shuffleL10OptionsAntiOrigin(raw.cards, rng),
          };
        })();

  const [rawDec] = drawFreshItems({
    deckKey: 'mandarin-l10-s5-decision',
    pool: L10_STAGE5_DECISION_BANK,
    getId: (d) => d.id,
    count: 1,
    rng,
  });
  const decisionTask: L10DecisionTask = {
    ...rawDec,
    options: shuffleL10OptionsAntiOrigin(rawDec.options, rng),
  };

  return {
    signature: `${newKind}:${newTask.signature}|${classicTask.id}|${decisionTask.id}`,
    newKind,
    newTask,
    classicTask,
    decisionTask,
  };
}

export function evaluateL10Stage5Myth(
  task: L10MythTask,
  verdict: 'correct' | 'wrong' | null,
  reasonId: string | null
): { passed: boolean; feedback: string } {
  if (!verdict) {
    return {
      passed: false,
      feedback: '先判斷這則海洋小報導「說得對」還是「有錯誤」，再挑選正確理由喔！',
    };
  }
  const expectedVerdict = task.isCorrectStatement ? 'correct' : 'wrong';
  if (verdict !== expectedVerdict) {
    return {
      passed: false,
      feedback: '再重讀一次報導裡的關鍵字，對照課文《海中的熱帶雨林》事實檢查有沒有說反喔！',
    };
  }
  if (!reasonId) {
    return {
      passed: false,
      feedback: '你抓出破綻了！接著在下方點選一條最能說明原因的理由卡吧！',
    };
  }
  const chosen = task.reasons.find((r) => r.id === reasonId);
  if (!chosen) {
    return { passed: false, feedback: '請點選一條理由卡再送出喔！' };
  }
  if (chosen.isCorrect) {
    return { passed: true, feedback: `破案成功！${task.explanation}` };
  }
  return { passed: false, feedback: chosen.wrongHint };
}

export function evaluateL10Stage5Deduction(
  task: L10DeductionTask,
  selectedCardId: string | null
): { passed: boolean; feedback: string } {
  if (!selectedCardId) {
    return {
      passed: false,
      feedback: '先點選「鎖定此卡」選出一張完全符合兩條線索的海底檔案卡，再按驗證喔！',
    };
  }
  if (selectedCardId === task.correctCardId) {
    return { passed: true, feedback: `推理精準！${task.explanation}` };
  }
  return {
    passed: false,
    feedback:
      task.wrongHintsByCardId[selectedCardId] ??
      '再把兩條線索逐字比對一次，看看這張檔案卡是不是和其中一條線索不合喔！',
  };
}

export function evaluateL10Stage5Decision(
  task: L10DecisionTask,
  selectedId: string | null
): { passed: boolean; feedback: string } {
  if (!selectedId) {
    return {
      passed: false,
      feedback: '先點選一張最符合「海洋友善、生生不息」精神的行動方案，再送出驗證喔！',
    };
  }
  const chosen = task.options.find((o) => o.id === selectedId);
  if (!chosen) {
    return { passed: false, feedback: '請從畫面上點選一個方案再送出喔！' };
  }
  if (chosen.isCorrect) {
    return { passed: true, feedback: `超棒的護海小尖兵！${task.explanation}` };
  }
  return { passed: false, feedback: chosen.wrongHint };
}
