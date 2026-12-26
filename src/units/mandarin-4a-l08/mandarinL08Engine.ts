import {
  buildShuffledCausalDominoQuestion,
  buildShuffledContradictionQuestion,
  pickNextCausalPoolKinds,
  shuffleNotMatchingOrder,
  verifyUniqueContradictionWitness,
  type CausalDominoQuestion,
  type CausalStage5PoolOptions,
  type CausalThinkingGameKind,
  type ClassicLogicSlot,
  type ContradictionCourtQuestion,
} from '../../components/thinking/thinkingGamesEngine';
import { drawFreshItems, generateFreshProcedural, getDeckSnapshot } from '../../utils/antiRepeatDeck';

/**
 * 翰林四上國語第 8 課《平凡的大俠》純邏輯引擎
 *
 * - 零 React 相依、零瀏覽器 API、零 TTS 語音依賴
 * - 全 5 關受控隨機出題、防原序洗牌與統一答錯診斷回饋：
 *   1. 第一次答錯絕不公布正確答案
 *   2. 保留孩子原本選擇以便對照修正
 *   3. 即時回傳對應選項的針對性語文／部件／寫作結構線索
 *   4. 零負面紅叉與零斜線分數寫法
 */

export type MandarinL08RngFn = () => number;

export function createSeededMandarinL08Rng(seed: number): MandarinL08RngFn {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleL08Items<T>(items: readonly T[], rng: MandarinL08RngFn): T[] {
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
export function shuffleL08OptionsAntiOrigin<T extends { id: string }>(
  items: readonly T[],
  rng: MandarinL08RngFn
): T[] {
  if (items.length <= 1) return [...items];
  const origIds = items.map((item) => item.id);
  for (let attempt = 0; attempt < 24; attempt++) {
    const candidate = shuffleL08Items(items, rng);
    if (!candidate.every((item, idx) => item.id === origIds[idx])) {
      return candidate;
    }
  }
  return [...items.slice(1), items[0]];
}

export function pickDistinctL08<T>(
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
 * 第 1 關｜「屯」字偵探＆多音字館（屯部件與筆畫、形近字、多音字）
 * ========================================================================== */

export type L08Stage1Category = 'tun_radical' | 'confusable' | 'polyphone';

export interface L08Stage1Option {
  readonly id: string;
  readonly label: string;
  readonly sublabel: string;
  readonly isCorrect: boolean;
  /** 答錯時給此選項的針對性線索（嚴禁洩露正確答案文字） */
  readonly wrongHint: string;
}

export interface L08Stage1Question {
  readonly id: string;
  readonly category: L08Stage1Category;
  readonly categoryLabel: string;
  readonly focusBadge: string;
  readonly sentence: string;
  readonly prompt: string;
  readonly options: readonly L08Stage1Option[];
  readonly explanation: string;
}

export interface L08Stage1Round {
  readonly signature: string;
  readonly questions: readonly L08Stage1Question[];
}

export interface L08Stage1EvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'empty' | 'wrong_option' | 'solved';
  readonly feedback: string;
}

const L08_STAGE1_TUN_BANK: readonly L08Stage1Question[] = [
  {
    id: 'l08-s1-tun-dun',
    category: 'tun_radical',
    categoryLabel: '「屯」部件造字辨析',
    focusBadge: '屯 ＋ 頁 ／ 糸 ／ 金',
    sentence: '大姐姐微笑遞過紅色折疊傘，我心裡的不安【？】時煙消雲散。',
    prompt: '表示「立刻、忽然之間」，由「屯」與「頁」組成的字是哪一個？',
    options: [
      {
        id: 'dun-sudden',
        label: '頓',
        sublabel: '頓時、停頓（左邊「屯」第四筆為豎挑）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'chun-pure',
        label: '純',
        sublabel: '單純、純淨（糸部，與絲線純粹有關）',
        isCorrect: false,
        wrongHint: '「純」左邊是絲線的「糸」部，多用於單純、純淨；這裡要填表示「立刻、忽然」的詞喔！',
      },
      {
        id: 'dun-blunt',
        label: '鈍',
        sublabel: '遲鈍、變鈍（金部，與金屬鋒利度有關）',
        isCorrect: false,
        wrongHint: '「鈍」左邊是金部，用來形容刀刃不鋒利或反應不快，和「立刻、馬上」意思不同喔！',
      },
    ],
    explanation: '「頓時」表示立刻、忽然之間；「頓」的左半邊部件「屯」為了避讓右邊「頁」，第四筆寫成豎挑！',
  },
  {
    id: 'l08-s1-tun-chun',
    category: 'tun_radical',
    categoryLabel: '「屯」部件造字辨析',
    focusBadge: '糸 ＋ 屯',
    sentence: '大姐姐不求任何回報的【？】真善意，讓這個雨天變得好溫暖。',
    prompt: '表示「純粹不雜、沒有私心」，應該填入哪一個含「屯」的字？',
    options: [
      {
        id: 'chun-pure',
        label: '純',
        sublabel: '純真、單純（右邊「屯」第四筆為豎曲鈎）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dun-sudden',
        label: '頓',
        sublabel: '停頓、頓時（頁部，與停住或忽然有關）',
        isCorrect: false,
        wrongHint: '「頓」多指停下來或忽然之間（如停頓、頓時）；形容心意「潔淨無私」要找有絲線糸部的字！',
      },
      {
        id: 'tun-store',
        label: '囤',
        sublabel: '囤積、囤貨（囗部，像倉庫把物品圍起來）',
        isCorrect: false,
        wrongHint: '「囤」外面是大口（囗部），指把東西聚積儲存起來，不是形容單純潔淨的心意喔！',
      },
    ],
    explanation: '「純真、純淨」原指絲線精良無雜質，所以用「糸」部加上右邊的「屯」（第四筆維持豎曲鈎）！',
  },
  {
    id: 'l08-s1-tun-blunt',
    category: 'tun_radical',
    categoryLabel: '「屯」部件造字辨析',
    focusBadge: '金 ＋ 屯',
    sentence: '這把美工剪刀用了好幾年已經變【？】了，連厚一點的紙卡都剪不斷。',
    prompt: '形容金屬刀刃不再鋒利，應該選哪一個部首配「屯」？',
    options: [
      {
        id: 'dun-blunt',
        label: '鈍',
        sublabel: '變鈍、遲鈍（金部，與金屬刀剪有關）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'chun-pure',
        label: '純',
        sublabel: '純淨、單純（糸部，與絲線純粹有關）',
        isCorrect: false,
        wrongHint: '剪刀是用金屬做的喔！「純」是糸部，再找找哪個字左邊有代表金屬的部首！',
      },
      {
        id: 'dun-sudden',
        label: '頓',
        sublabel: '頓時、停頓（頁部，與忽然或停住有關）',
        isCorrect: false,
        wrongHint: '「頓」是停住或立刻的意思；剪刀口不鋒利和金屬器具有關，觀察一下各選項左邊部首！',
      },
    ],
    explanation: '剪刀屬於金屬器具，刀口不鋒利就用金部加上「屯」，寫作「鈍」！',
  },
  {
    id: 'l08-s1-tun-store',
    category: 'tun_radical',
    categoryLabel: '「屯」部件造字辨析',
    focusBadge: '囗 ＋ 屯',
    sentence: '颱風警報發布時，超市貼出公告提醒大家依需求購買，不用過度【？】積食物。',
    prompt: '表示「像倉庫一樣大量聚積儲存」，應該選哪一個含「屯」的字？',
    options: [
      {
        id: 'tun-store',
        label: '囤',
        sublabel: '囤積、囤貨（囗部，像四面牆圍起儲物）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dun-blunt',
        label: '鈍',
        sublabel: '遲鈍、變鈍（金部，不鋒利或不靈敏）',
        isCorrect: false,
        wrongHint: '「鈍」是指刀刃不鋒利或動作遲緩；把物資大量圍起存放，看看哪個字外面像倉庫圍牆！',
      },
      {
        id: 'dun-sudden',
        label: '頓',
        sublabel: '頓時、一頓飯（頁部，忽然或量詞）',
        isCorrect: false,
        wrongHint: '「頓」通常用在頓時、停頓；想想看把貨物大量儲藏在空間裡，應該配哪個外框部首？',
      },
    ],
    explanation: '「囤」外圍的「囗」就像儲藏室把貨物圍起來，因此「囤積、囤貨」用「囤」！',
  },
  {
    id: 'l08-s1-tun-stroke-dun',
    category: 'tun_radical',
    categoryLabel: '「屯」部件筆畫觀察',
    focusBadge: '「頓」字的左邊「屯」',
    sentence: '寫「頓」字時，部件「屯」移到了左半邊，右邊緊接著「頁」字。',
    prompt: '為了不撞到右邊的「頁」，「頓」左邊的「屯」第四筆要改寫成哪種筆畫？',
    options: [
      {
        id: 'stroke-lift',
        label: '豎挑',
        sublabel: '收起尾端向上輕挑，讓出右側空間',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'stroke-hook',
        label: '豎曲鈎',
        sublabel: '向右平拉再向上勾出（容易撞到右半邊）',
        isCorrect: false,
        wrongHint: '如果把第四筆往右大步拉出彎鈎，就會直接撞到右邊的「頁」囉！字在左半邊通常要怎麼避讓？',
      },
      {
        id: 'stroke-dot',
        label: '長捺',
        sublabel: '向右下方用力斜拉到底',
        isCorrect: false,
        wrongHint: '「屯」原本就沒有長捺喔！再想想「頓」左邊收筆時，要怎麼讓出空間給右半邊！',
      },
    ],
    explanation: '漢字講究避讓美感！「屯」放在「頓」的左邊時，第四筆改成「豎挑」才不會擠到右邊的「頁」！',
  },
  {
    id: 'l08-s1-tun-stroke-chun',
    category: 'tun_radical',
    categoryLabel: '「屯」部件筆畫觀察',
    focusBadge: '「純」字的右邊「屯」',
    sentence: '寫「純」字時，部件「屯」位於右半邊，右側開闊沒有其他部件阻擋。',
    prompt: '因為右邊空間寬敞，「純」右邊的「屯」第四筆維持原本哪一種筆畫？',
    options: [
      {
        id: 'stroke-hook',
        label: '豎曲鈎',
        sublabel: '向下彎轉向右再向上勾出，舒展平衡',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'stroke-lift',
        label: '豎挑',
        sublabel: '縮在左邊向上挑起（用於左偏旁避讓）',
        isCorrect: false,
        wrongHint: '「豎挑」是部件放在左半邊（像「頓」）才需要避讓喔！放在右半邊空間寬敞，能自在伸展！',
      },
      {
        id: 'stroke-horizontal',
        label: '短橫',
        sublabel: '水平畫一小段直接停筆',
        isCorrect: false,
        wrongHint: '「屯」最後一筆是從上直貫下來再轉彎的長筆畫，不是短短的一橫喔！',
      },
    ],
    explanation: '「純」的「屯」在右半邊，空間開闊不需避讓，所以第四筆維持舒展的「豎曲鈎」！',
  },
];

const L08_STAGE1_CONFUSABLE_BANK: readonly L08Stage1Question[] = [
  {
    id: 'l08-s1-conf-cuo',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '措 ／ 錯',
    sentence: '躲雨的人陸續離開，沒帶傘的我站在騎樓下，焦急得不知所【？】。',
    prompt: '形容「不知道雙手該放哪裡、拿不定主意」，應該填入哪一個字？',
    options: [
      {
        id: 'cuo-hand',
        label: '措',
        sublabel: '處置、安放（手部，如不知所措、措施）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'cuo-wrong',
        label: '錯',
        sublabel: '不正確、交錯（金部，如錯誤、錯過）',
        isCorrect: false,
        wrongHint: '「錯」是金部，指寫錯或錯過；想想看「雙手不知道擺哪裡、手足無＿」和哪個部首有關！',
      },
      {
        id: 'jie-borrow',
        label: '借',
        sublabel: '暫時取用（人部，如借傘、借書）',
        isCorrect: false,
        wrongHint: '「借」是暫借物品的意思，這裡的成語是「不知所＿」，表達慌張不知道怎麼辦喔！',
      },
    ],
    explanation: '「措」是手部，表示安排處置，所以「不知所措」寫作手部的「措」！',
  },
  {
    id: 'l08-s1-conf-zhu',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '柱 ／ 住',
    sentence: '傍晚大雨傾盆而下，我背著書包緊緊靠在騎樓的磁磚【？】子旁躲雨。',
    prompt: '表示「支撐騎樓屋頂的直立結構」，應該選哪一個字？',
    options: [
      {
        id: 'zhu-pillar',
        label: '柱',
        sublabel: '建築立柱（木部，早期以原木支撐屋頂）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'zhu-live',
        label: '住',
        sublabel: '居住、停下（人部，如住所、停住）',
        isCorrect: false,
        wrongHint: '「住」是人部，和人居住或停步有關；建築支撐屋頂的樑柱原本是木頭做的，看看部首！',
      },
      {
        id: 'zhu-pour',
        label: '注',
        sublabel: '灌注、專心（水部，如注意、注水）',
        isCorrect: false,
        wrongHint: '「注」有三點水，常用於注意、灌注，不是騎樓支撐屋頂的立柱喔！',
      },
    ],
    explanation: '建築立柱早期多用粗大木頭製成，所以「柱子、樑柱」是木部的「柱」！',
  },
  {
    id: 'l08-s1-conf-zhe',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '折 ／ 拆',
    sentence: '大姐姐打開背包，拿出一把輕巧的紅色【？】疊傘笑著遞給我。',
    prompt: '表示「把傘骨彎曲收合起來」，空格裡應該填哪一個字？',
    options: [
      {
        id: 'zhe-fold',
        label: '折',
        sublabel: '彎曲、收合（如折疊傘、折紙）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'chai-unpack',
        label: '拆',
        sublabel: '解開、分開（如拆禮物、拆除）',
        isCorrect: false,
        wrongHint: '「拆」右邊多了一點，是把封好的東西打開或拆散；把雨傘收合疊起來要選少那一點的字！',
      },
      {
        id: 'xi-analyze',
        label: '析',
        sublabel: '剖析、細分（木部，如分析）',
        isCorrect: false,
        wrongHint: '「析」左邊是木部，用在分析、剖析，不是用手收合雨傘的動作喔！',
      },
    ],
    explanation: '「折疊傘」是把傘骨彎曲收合，寫作沒有點的「折」；多了一點的「拆」則是拆開、拆除！',
  },
  {
    id: 'l08-s1-conf-shuai',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '帥 ／ 師',
    sentence: '大姐姐說完「江湖救急，義所當為」便轉身離去，背影看起來既瀟灑又【？】氣。',
    prompt: '形容「英挺大方、充滿俠氣」，應該選哪一個字？',
    options: [
      {
        id: 'shuai-cool',
        label: '帥',
        sublabel: '英俊瀟灑、統帥（右邊上面沒有橫畫）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'shi-teacher',
        label: '師',
        sublabel: '老師、專家（右邊上面多了一橫）',
        isCorrect: false,
        wrongHint: '「師」右上方多了一橫，用在老師、廚師、醫師；形容大俠瀟灑英挺要找少那一橫的字！',
      },
      {
        id: 'gui-return',
        label: '歸',
        sublabel: '返回、歸還（如歸還、回家）',
        isCorrect: false,
        wrongHint: '「歸」是回家的意思（如歸還），和形容背影英挺瀟灑意思不同喔！',
      },
    ],
    explanation: '「帥氣」的「帥」右上方沒有橫畫；多了一橫的是「老師、大廚師」的「師」！',
  },
  {
    id: 'l08-s1-conf-gai',
    category: 'confusable',
    categoryLabel: '形近字語境辨析',
    focusBadge: '概 ／ 既',
    sentence: '天上的烏雲厚得像墨水一樣，這場大雨大【？】還會再下好一陣子。',
    prompt: '表示「大約、大略推測」，應該填入哪一個字？',
    options: [
      {
        id: 'gai-approx',
        label: '概',
        sublabel: '大約、大略（左邊有木部，如大概、概念）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'ji-since',
        label: '既',
        sublabel: '已經、既然（沒有木部，如既然、既往）',
        isCorrect: false,
        wrongHint: '「既」表示已經（如既然下雨了）；表示「大約、大略」時左邊要加上木部喔！',
      },
      {
        id: 'kai-generous',
        label: '慨',
        sublabel: '感嘆、大方（心部，如慷慨、感慨）',
        isCorrect: false,
        wrongHint: '「慨」左邊是豎心旁（忄），多指內心情感（如慷慨、感慨），不是「大＿推測」喔！',
      },
    ],
    explanation: '「大概」表示約略估計，左邊是木部；「既然」沒有木部，「慷慨」則是豎心旁！',
  },
];

const L08_STAGE1_POLYPHONE_BANK: readonly L08Stage1Question[] = [
  {
    id: 'l08-s1-poly-dao4',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '「倒」退回來',
    sentence: '大姐姐先撐傘經過，接著像電影慢動作一樣「倒」退回到我面前。',
    prompt: '這裡的「倒」表示「反方向往回退」，應該唸哪一個讀音？',
    options: [
      {
        id: 'dao4',
        label: 'ㄉㄠˋ',
        sublabel: '相反方向、向後退（倒退、倒車、倒敘）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dao3',
        label: 'ㄉㄠˇ',
        sublabel: '摔跤、橫躺（跌倒、倒下）',
        isCorrect: false,
        wrongHint: '三聲「ㄉㄠˇ」是指摔跤或站不穩傾倒喔！大姐姐是「往後反方向走回來」，該唸幾聲呢？',
      },
      {
        id: 'dao1',
        label: 'ㄉㄠ',
        sublabel: '切菜刀（不是「倒」的讀音）',
        isCorrect: false,
        wrongHint: '「倒」沒有一聲讀音喔！在三聲（跌跤）和四聲（反方向）裡想想看！',
      },
    ],
    explanation: '表示反方向、往回退或傾注液體時，「倒」唸四聲「ㄉㄠˋ」（如倒退、倒敘、倒水）！',
  },
  {
    id: 'l08-s1-poly-dao3',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '小心滑「倒」',
    sentence: '大雨把騎樓磁磚潑得濕答答的，放學走過積水時要小心別滑「倒」。',
    prompt: '這裡的「倒」表示「站不穩摔落地面」，應該唸哪一個讀音？',
    options: [
      {
        id: 'dao3',
        label: 'ㄉㄠˇ',
        sublabel: '摔落、傾倒（滑倒、跌倒、倒塌）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'dao4',
        label: 'ㄉㄠˋ',
        sublabel: '反方向、退後（倒退、倒敘）',
        isCorrect: false,
        wrongHint: '四聲「ㄉㄠˋ」常用在反方向退後或倒水喔！踩滑摔在地上要唸哪一聲？',
      },
      {
        id: 'dao2',
        label: 'ㄉㄠˊ',
        sublabel: '不是「倒」的標準讀音',
        isCorrect: false,
        wrongHint: '「倒」只有三聲與四聲兩種常見讀音，念念看「跌＿、滑＿」感受一下聲調！',
      },
    ],
    explanation: '表示人或物體站立不穩而傾跌時，「倒」唸三聲「ㄉㄠˇ」（如滑倒、跌倒）！',
  },
  {
    id: 'l08-s1-poly-zhe2',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '紅色「折」疊傘',
    sentence: '大姐姐從背包裡取出一把紅色「折」疊傘，溫柔地交到我手上。',
    prompt: '這裡的「折」表示「彎曲、摺疊收合」，應該唸哪一個讀音？',
    options: [
      {
        id: 'zhe2',
        label: 'ㄓㄜˊ',
        sublabel: '彎曲、收合、折返（折疊傘、折紙）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'she2',
        label: 'ㄕㄜˊ',
        sublabel: '斷掉、虧損（折本、枝折花落）',
        isCorrect: false,
        wrongHint: '「ㄕㄜˊ」通常表示物品斷掉或做生意虧損（如折本）；雨傘能收合彎曲要唸哪一個音呢？',
      },
      {
        id: 'zhe1',
        label: 'ㄓㄜ',
        sublabel: '翻轉（如折騰）',
        isCorrect: false,
        wrongHint: '一聲「ㄓㄜ」多用在「折騰」等少數口語詞；把傘收合疊起來唸幾聲呢？',
      },
    ],
    explanation: '表示彎曲、收合或半途回頭時，「折」唸二聲「ㄓㄜˊ」（如折疊傘、折返）！',
  },
  {
    id: 'l08-s1-poly-she2',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '虧損「折」本',
    sentence: '這家老字號麵店堅持用好食材又薄利多銷，差點賣到賠錢「折」本。',
    prompt: '這裡的「折」表示「虧損、損失本錢」，應該唸哪一個讀音？',
    options: [
      {
        id: 'she2',
        label: 'ㄕㄜˊ',
        sublabel: '虧損、斷裂（折本、枝折花落）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'zhe2',
        label: 'ㄓㄜˊ',
        sublabel: '彎曲、摺疊（折疊傘、打折）',
        isCorrect: false,
        wrongHint: '「ㄓㄜˊ」用於折疊、打折；表示做生意「虧本」或樹枝「斷了」時，聲母會變成「ㄕ」喔！',
      },
      {
        id: 'zhe3',
        label: 'ㄓㄜˇ',
        sublabel: '不是「折」的讀音',
        isCorrect: false,
        wrongHint: '「折」沒有三聲讀音喔！回想表示「斷裂、虧本」時要怎麼唸！',
      },
    ],
    explanation: '表示斷裂或虧損本錢時，「折」唸「ㄕㄜˊ」（如折本、枝折花落）！',
  },
  {
    id: 'l08-s1-poly-chong2',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '慢動作「重」播',
    sentence: '大姐姐撐傘折返的帥氣畫面，像電影慢動作般在我腦海裡不斷「重」播。',
    prompt: '這裡的「重」表示「再一次、重複出現」，應該唸哪一個讀音？',
    options: [
      {
        id: 'chong2',
        label: 'ㄔㄨㄥˊ',
        sublabel: '再次、重複（重播、重新、重複）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'zhong4',
        label: 'ㄓㄨㄥˋ',
        sublabel: '分量沉、要緊（重要、重量）',
        isCorrect: false,
        wrongHint: '「ㄓㄨㄥˋ」是指分量很沉或事情很要緊；畫面「再播一次」要選代表重複的讀音喔！',
      },
      {
        id: 'zhong1',
        label: 'ㄓㄨㄥ',
        sublabel: '中間（不是「重」的讀音）',
        isCorrect: false,
        wrongHint: '「重」不唸一聲喔！想想平常說「再來一次、＿新開始」怎麼唸！',
      },
    ],
    explanation: '表示「再一次、重複」時，「重」唸「ㄔㄨㄥˊ」（如重播、重新、重複）！',
  },
  {
    id: 'l08-s1-poly-zhong4',
    category: 'polyphone',
    categoryLabel: '多音字語境選音',
    focusBadge: '非常「重」要',
    sentence: '這把紅色折疊傘提醒我，在別人需要時伸出援手是一件非常「重」要的事。',
    prompt: '這裡的「重」表示「有分量、緊要珍貴」，應該唸哪一個讀音？',
    options: [
      {
        id: 'zhong4',
        label: 'ㄓㄨㄥˋ',
        sublabel: '緊要、分量大（重要、尊重、書包很重）',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'chong2',
        label: 'ㄔㄨㄥˊ',
        sublabel: '再一次、重複（重播、重來）',
        isCorrect: false,
        wrongHint: '「ㄔㄨㄥˊ」是「再一次」的意思喔！這裡指這件事非常有分量、很緊要！',
      },
      {
        id: 'chong1',
        label: 'ㄔㄨㄥ',
        sublabel: '沖洗（不是「重」的讀音）',
        isCorrect: false,
        wrongHint: '「重」沒有一聲讀音喔！從「緊要分量」和「重複再來」裡挑出正確讀音！',
      },
    ],
    explanation: '表示分量大、珍貴緊要時，「重」唸「ㄓㄨㄥˋ」（如重要、珍重、體重）！',
  },
];

export const L08_STAGE1_QUESTION_BANK: readonly L08Stage1Question[] = [
  ...L08_STAGE1_TUN_BANK,
  ...L08_STAGE1_CONFUSABLE_BANK,
  ...L08_STAGE1_POLYPHONE_BANK,
];

/**
 * 產出第 1 關一輪 4 題（必涵蓋「屯」部件、形近字、多音字三大類，加上第 4 題強化不同字組）
 */
export function generateL08Stage1Round(
  rng: MandarinL08RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): L08Stage1Round {
  return generateFreshProcedural<L08Stage1Round>({
    deckKey: 'mandarin-l08-s1-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    getSignature: (r) => r.signature,
    generator: () => {
      const prevRoundIds = new Set(
        (getDeckSnapshot('mandarin-l08-s1-round')?.lastRoundIds ?? []).flatMap((sig) =>
          sig.split('|')
        )
      );
      const freshTun = L08_STAGE1_TUN_BANK.filter((q) => !prevRoundIds.has(q.id));
      const freshConf = L08_STAGE1_CONFUSABLE_BANK.filter((q) => !prevRoundIds.has(q.id));
      const freshPoly = L08_STAGE1_POLYPHONE_BANK.filter((q) => !prevRoundIds.has(q.id));

      const [pTun] = drawFreshItems({
        deckKey: 'mandarin-l08-s1-tun',
        pool: freshTun.length > 0 ? freshTun : L08_STAGE1_TUN_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });
      const [pConf] = drawFreshItems({
        deckKey: 'mandarin-l08-s1-conf',
        pool: freshConf.length > 0 ? freshConf : L08_STAGE1_CONFUSABLE_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });
      const [pPoly] = drawFreshItems({
        deckKey: 'mandarin-l08-s1-poly',
        pool: freshPoly.length > 0 ? freshPoly : L08_STAGE1_POLYPHONE_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });

      const pickedIds = new Set([pTun.id, pConf.id, pPoly.id]);
      const extraPoolAll = L08_STAGE1_QUESTION_BANK.filter((q) => !pickedIds.has(q.id));
      const extraPoolFresh = extraPoolAll.filter((q) => !prevRoundIds.has(q.id));
      const [pExtra] = drawFreshItems({
        deckKey: 'mandarin-l08-s1-extra',
        pool: extraPoolFresh.length > 0 ? extraPoolFresh : extraPoolAll,
        getId: (q) => q.id,
        count: 1,
        rng,
      });

      const chosen = shuffleL08Items([pTun, pConf, pPoly, pExtra], rng).map((q) => ({
        ...q,
        options: shuffleL08OptionsAntiOrigin(q.options, rng),
      }));
      return {
        signature: chosen.map((q) => q.id).join('|'),
        questions: chosen,
      };
    },
  })[0];
}

export function evaluateL08Stage1Answer(
  question: L08Stage1Question,
  selectedOptionId: string | null
): L08Stage1EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先點選一張你推理出的字形或讀音卡片，再按「送出推理」檢查喔！',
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
      feedback: `偵探推理成功！${question.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

/* ============================================================================
 * 第 2 關｜相似詞＆語境替換站（相似詞替換 ＋ 語境詞彙／抓誤用 ＋ 雨天擬聲詞）
 * ========================================================================== */

export type L08Stage2TaskKind = 'synonym_swap' | 'vocab_context' | 'spot_misuse' | 'onomatopoeia';

export interface L08Stage2Option {
  readonly id: string;
  readonly label: string;
  readonly sublabel?: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface L08Stage2Question {
  readonly id: string;
  readonly kind: L08Stage2TaskKind;
  readonly badgeLabel: string;
  /** 呈現於情境卡的主文（相似詞題可標示重複詞） */
  readonly sceneText: string;
  /** 選填：情境小圖示提示（例如擬聲詞視覺線索，嚴格零中文 TTS） */
  readonly visualCue?: string;
  readonly prompt: string;
  readonly options: readonly L08Stage2Option[];
  readonly explanation: string;
}

export interface L08Stage2Round {
  readonly signature: string;
  readonly questions: readonly L08Stage2Question[];
}

export interface L08Stage2EvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'empty' | 'wrong_option' | 'solved';
  readonly feedback: string;
}

const L08_STAGE2_SYNONYM_BANK: readonly L08Stage2Question[] = [
  {
    id: 'l08-s2-syn-panic',
    kind: 'synonym_swap',
    badgeLabel: '相似詞升級替換',
    sceneText: '天色越來越暗，沒帶傘的我心裡非常慌張，望著傾盆大雨更是【慌張】得站在騎樓發呆。',
    prompt: '句子裡重複用了兩次「慌張」！替【慌張】換上哪個相似詞，文章會更生動有變化？',
    options: [
      {
        id: 'opt-buzhisuocuo',
        label: '不知所措',
        sublabel: '不知道該怎麼辦才好',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'opt-calm',
        label: '從容不迫',
        sublabel: '鎮定自在、不慌不忙',
        isCorrect: false,
        wrongHint: '「從容不迫」是不慌不忙，和「慌張」剛好意思相反喔！找找同樣表達手足無措的詞！',
      },
      {
        id: 'opt-cheer',
        label: '眉開眼笑',
        sublabel: '高興得笑開懷',
        isCorrect: false,
        wrongHint: '被困在大雨裡可笑不出來喔！我們要找和「慌張」意思相近的語詞！',
      },
      {
        id: 'opt-slow',
        label: '慢條斯理',
        sublabel: '動作緩慢有條理',
        isCorrect: false,
        wrongHint: '「慢條斯理」是慢慢整理、很鎮定，跟緊張焦急的情緒不太搭喔！',
      },
    ],
    explanation: '把重複的「慌張」換成「不知所措」，既保留緊張焦急的感覺，又能讓文章用詞更豐富！',
  },
  {
    id: 'l08-s2-syn-instant',
    kind: 'synonym_swap',
    badgeLabel: '相似詞升級替換',
    sceneText: '大姐姐把紅傘塞進我手裡，我立刻道謝，原本冰冷的心情也【立刻】暖了起來。',
    prompt: '為了避免連續出現兩次「立刻」，【立刻】最適合換成哪一個相似詞？',
    options: [
      {
        id: 'opt-dunshi',
        label: '頓時',
        sublabel: '一瞬間、馬上',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'opt-slowly',
        label: '逐漸',
        sublabel: '一點一點慢慢改變',
        isCorrect: false,
        wrongHint: '「逐漸」是慢慢地、過很久才變化，不像「立刻」那樣一瞬間就變暖喔！',
      },
      {
        id: 'opt-seldom',
        label: '偶爾',
        sublabel: '有時候、不常發生',
        isCorrect: false,
        wrongHint: '「偶爾」是指不常發生，和表示時間馬上轉變的「立刻」意思不同喔！',
      },
      {
        id: 'opt-later',
        label: '將來',
        sublabel: '以後、未來的時間',
        isCorrect: false,
        wrongHint: '「將來」是指未來很久以後，不是當下馬上的變化喔！再挑挑看！',
      },
    ],
    explanation: '「頓時」和「立刻」都表示一瞬間、馬上發生變化，用來替換重複的「立刻」非常自然！',
  },
  {
    id: 'l08-s2-syn-stop',
    kind: 'synonym_swap',
    badgeLabel: '相似詞升級替換',
    sceneText: '突如其來的大雨絲毫沒有停止，原本進行到一半的戶外排練也只好被迫【停止】。',
    prompt: '句中重複出現了「停止」，把後面的【停止】換成哪一個相似詞最通順？',
    options: [
      {
        id: 'opt-zhongduan',
        label: '中斷',
        sublabel: '中途停下來不再繼續',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'opt-continue',
        label: '延續',
        sublabel: '接著一直持續下去',
        isCorrect: false,
        wrongHint: '「延續」是繼續進行下去，和「被迫停下來」意思剛好相反喔！',
      },
      {
        id: 'opt-start',
        label: '啟程',
        sublabel: '動身出發開始旅程',
        isCorrect: false,
        wrongHint: '「啟程」是剛要出發，不是進行到一半停下來喔！找找有「中途停下」意思的詞！',
      },
      {
        id: 'opt-speed',
        label: '加速',
        sublabel: '變得更快',
        isCorrect: false,
        wrongHint: '下大雨戶外排練沒辦法「加速」完成，需要找和「停止」相近的詞喔！',
      },
    ],
    explanation: '活動進行到一半被迫停下來，把重複的「停止」換成「中斷」更精準也更有層次！',
  },
  {
    id: 'l08-s2-syn-warm',
    kind: 'synonym_swap',
    badgeLabel: '相似詞升級替換',
    sceneText: '那位撐傘的大姐姐非常熱心，一看就知道她是個【熱心】的平凡大俠。',
    prompt: '為了讓句子讀起來不重複，把第二個【熱心】替換成哪一個詞語最貼切？',
    options: [
      {
        id: 'opt-help',
        label: '熱情助人',
        sublabel: '熱誠友善、樂於幫助別人',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'opt-cold',
        label: '冷漠無情',
        sublabel: '對別人毫不在乎',
        isCorrect: false,
        wrongHint: '「冷漠無情」是完全不關心別人，跟熱心送傘的大姐姐完全相反喔！',
      },
      {
        id: 'opt-shy',
        label: '膽小怕事',
        sublabel: '遇到事情不敢幫忙',
        isCorrect: false,
        wrongHint: '大姐姐主動折返送傘非常大方熱誠，不是「膽小怕事」喔！',
      },
      {
        id: 'opt-strict',
        label: '嚴厲挑剔',
        sublabel: '要求嚴苛、愛挑毛病',
        isCorrect: false,
        wrongHint: '「嚴厲挑剔」和溫暖幫忙的「熱心」意思差很遠喔！再看看另一個選項！',
      },
    ],
    explanation: '用「熱情助人」替換重複的「熱心」，更具體展現大姐姐主動伸出援手的俠義精神！',
  },
  {
    id: 'l08-s2-syn-maybe',
    kind: 'synonym_swap',
    badgeLabel: '相似詞升級替換',
    sceneText: '媽媽看著紅傘猜測：「這大概是同學借你的吧？」我想了想笑說：「這【大概】是一位大俠送的！」',
    prompt: '對話裡連續說了兩次「大概」，把後面的【大概】換成哪一個相似詞最自然？',
    options: [
      {
        id: 'opt-yexu',
        label: '也許',
        sublabel: '可能、說不定',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'opt-never',
        label: '絕對不',
        sublabel: '完全不可能',
        isCorrect: false,
        wrongHint: '「絕對不」語氣太肯定又變成否定句囉！我們要找和「大概、可能」相近的推測語詞！',
      },
      {
        id: 'opt-already',
        label: '早已',
        sublabel: '很早以前就完成了',
        isCorrect: false,
        wrongHint: '「早已」表示早就發生，沒有「猜測、大概」的語氣喔！',
      },
      {
        id: 'opt-must',
        label: '務必',
        sublabel: '一定要做到',
        isCorrect: false,
        wrongHint: '「務必」通常用來叮嚀別人一定要做某件事，和「大概、可能」意思不同喔！',
      },
    ],
    explanation: '「大概」和「也許」都帶有溫和推測的語氣，輪流使用能讓對話更生動自然！',
  },
  {
    id: 'l08-s2-syn-sudden',
    kind: 'synonym_swap',
    badgeLabel: '相似詞升級替換',
    sceneText: '天空突然暗了下來，接著【突然】落下豆大的雨點，讓沒帶傘的同學急忙衝進騎樓。',
    prompt: '句中連續出現兩次「突然」，替第二個【突然】換上哪一個相似詞最通順有變化？',
    options: [
      {
        id: 'opt-huran',
        label: '忽然',
        sublabel: '出乎意料、很快地發生',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'opt-often',
        label: '經常',
        sublabel: '常常、反覆發生',
        isCorrect: false,
        wrongHint: '「經常」表示常常如此，沒有「出乎意料一下子發生」的語氣喔！找找意思相近的詞！',
      },
      {
        id: 'opt-gradual',
        label: '緩緩',
        sublabel: '動作非常緩慢、不急促',
        isCorrect: false,
        wrongHint: '豆大的雨點是一下子落下的，「緩緩」太慢了，跟原詞意思相反喔！',
      },
      {
        id: 'opt-longago',
        label: '從前',
        sublabel: '很久以前的過去',
        isCorrect: false,
        wrongHint: '「從前」用來講過去很久的事，沒辦法表現雨勢說來就來的急促感喔！',
      },
    ],
    explanation: '「忽然」和「突然」意思相近，替換使用能避免字詞重複，也讓下雨前的節奏更生動！',
  },
];

const L08_STAGE2_VOCAB_BANK: readonly L08Stage2Question[] = [
  {
    id: 'l08-s2-voc-tuokou',
    kind: 'vocab_context',
    badgeLabel: '關鍵語詞情境選詞',
    sceneText: '大姐姐把紅傘塞到我手裡，想也沒想就【？】說出一句帥氣的「江湖救急，義所當為」。',
    prompt: '形容「不加思索、隨口直接說出心裡的話」，空格裡應選哪一個語詞？',
    options: [
      {
        id: 'tuokou',
        label: '脫口而出',
        sublabel: '不經思索隨口說出',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'wuyun',
        label: '烏雲密布',
        sublabel: '天空布滿厚重黑雲',
        isCorrect: false,
        wrongHint: '「烏雲密布」是描寫快下雨前的天空景象，不是描寫人說話的樣子喔！',
      },
      {
        id: 'buzhi',
        label: '不知所措',
        sublabel: '慌張不知道怎麼辦',
        isCorrect: false,
        wrongHint: '大姐姐說這句話時非常大方帥氣，一點也沒有慌張不知所措喔！',
      },
      {
        id: 'slowly',
        label: '欲言又止',
        sublabel: '想說卻又猶豫停下來',
        isCorrect: false,
        wrongHint: '「欲言又止」是吞吞吐吐不敢講完，和「不加思索直接說出來」正好相反！',
      },
    ],
    explanation: '「脫口而出」描寫話語自然順口、不假思索就說出來，展現大姐姐的直爽豪氣！',
  },
  {
    id: 'l08-s2-voc-wuyun',
    kind: 'vocab_context',
    badgeLabel: '關鍵語詞情境選詞',
    sceneText: '放學鐘聲才剛響起，原本還亮晶晶的天空轉眼間【？】，沒多久便下起滂沱大雨。',
    prompt: '形容「天空瞬間堆滿厚厚黑雲、快要下大雨」，應該填入哪一個語詞？',
    options: [
      {
        id: 'wuyun',
        label: '烏雲密布',
        sublabel: '黑雲密集蓋滿天空',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'tuokou',
        label: '脫口而出',
        sublabel: '隨口直接說出話來',
        isCorrect: false,
        wrongHint: '「脫口而出」是用來形容說話很直爽，不能拿來形容天空變黑喔！',
      },
      {
        id: 'jianghu',
        label: '江湖救急，義所當為',
        sublabel: '遇人有難就該仗義幫忙',
        isCorrect: false,
        wrongHint: '這是大俠用來表達熱心助人的話語，不是描寫下雨前的天空景象喔！',
      },
      {
        id: 'clear',
        label: '萬里無雲',
        sublabel: '天空晴朗沒有雲朵',
        isCorrect: false,
        wrongHint: '「萬里無雲」代表大晴天，和馬上就要下滂沱大雨的天色相反喔！',
      },
    ],
    explanation: '「烏雲密布」精準描寫厚重黑雲鋪滿天空的畫面，預告大雨即將落下！',
  },
  {
    id: 'l08-s2-voc-hero-quote',
    kind: 'vocab_context',
    badgeLabel: '課文金句語境理解',
    sceneText: '看到陌生小學生困在騎樓下沒帶傘，大姐姐豪氣地借出紅傘並說「江湖救急，義所當為」。',
    prompt: '大姐姐說這句話，最主要想表達什麼心意？',
    options: [
      {
        id: 'meaning-help',
        label: '看到別人正遇上急難，伸出援手是理所當然該做的事',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'meaning-pay',
        label: '借出這把紅傘要記帳，明天放學一定要收雙倍租金',
        isCorrect: false,
        wrongHint: '大姐姐連姓名和聯絡方式都沒留就走進雨中囉！她可不是為了收租金！',
      },
      {
        id: 'meaning-movie',
        label: '自己正在拍古裝武俠電影，請小男孩幫忙當臨時演員',
        isCorrect: false,
        wrongHint: '只是主角覺得她像電影裡的大俠，她說這句話其實是幽默安慰主角、別把道謝放心上喔！',
      },
    ],
    explanation: '「江湖救急，義所當為」用帶點武俠幽默的語氣說出：看到別人有急需，幫忙是應該做的事！',
  },
  {
    id: 'l08-s2-misuse-1',
    kind: 'spot_misuse',
    badgeLabel: '抓出語詞誤用句',
    sceneText: '下面 3 句話都用了本課的重要語詞，但其中有 1 句把語詞用錯情境了！',
    prompt: '請像語文小主編一樣，點出「語詞用錯情境」的那 1 句話：',
    options: [
      {
        id: 'm1-wrong',
        label: '中午大太陽高掛在湛藍晴空，萬里無雲，真是「烏雲密布」。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'm1-ok1',
        label: '看見好友突然登場送驚喜，我驚喜得「脫口而出」喊出他的名字。',
        isCorrect: false,
        wrongHint: '這一句用得很正確喔！太驚喜不加思索喊出名字正是「脫口而出」，再檢查另外兩句！',
      },
      {
        id: 'm1-ok2',
        label: '公車開走又沒帶零錢，小安站在站牌前急得「不知所措」。',
        isCorrect: false,
        wrongHint: '沒搭上車又沒零錢而慌張，用「不知所措」非常合理喔！看看哪一句前後矛盾！',
      },
    ],
    explanation: '「烏雲密布」是指黑雲蓋滿天空，和「大太陽高掛、萬里無雲」完全矛盾！',
  },
  {
    id: 'l08-s2-misuse-2',
    kind: 'spot_misuse',
    badgeLabel: '抓出語詞誤用句',
    sceneText: '下面 3 句話各有一個關鍵語詞，請找出哪 1 句把詞義用反了！',
    prompt: '仔細對照前後意思，點出把語詞用錯情境的那 1 句：',
    options: [
      {
        id: 'm2-wrong',
        label: '阿哲為了寫演講稿整整思考了三天、反覆刪改十遍，最後才「脫口而出」交稿。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'm2-ok1',
        label: '傍晚天空突然「烏雲密布」，我們趕緊把陽臺的衣服收進屋裡。',
        isCorrect: false,
        wrongHint: '天黑起烏雲趕快收衣服，「烏雲密布」用得很恰當喔！再細讀另外兩句！',
      },
      {
        id: 'm2-ok2',
        label: '同學忘記帶文具，小雯大方借出備用橡皮擦，笑說「江湖救急，義所當為」。',
        isCorrect: false,
        wrongHint: '熱心借出備用文具化解同學的燃眉之急，引用這句非常貼切喔！看看哪一句時間跟語詞對不上！',
      },
    ],
    explanation: '「脫口而出」是不加思索立刻說出，思考三天、刪改十遍才交稿絕不能用「脫口而出」！',
  },
  {
    id: 'l08-s2-misuse-3',
    kind: 'spot_misuse',
    badgeLabel: '抓出語詞誤用句',
    sceneText: '下面 3 句話都運用了本課學過的語詞，其中有 1 句把語詞放進完全不合的情境裡了！',
    prompt: '請仔細閱讀前後語意，點出「語詞用錯情境」的那 1 句話：',
    options: [
      {
        id: 'm3-wrong',
        label: '小華每天照著預習清單從容準備，考試前一天早就複習完畢，真是「不知所措」。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'm3-ok1',
        label: '雨停後陽光透出雲層，原本焦急的心情「頓時」輕鬆了許多。',
        isCorrect: false,
        wrongHint: '這一句用得很自然喔！心情一下子變輕鬆用「頓時」非常貼切，再檢查看看另外兩句！',
      },
      {
        id: 'm3-ok2',
        label: '看見同學提著一大疊課本快掉地上，阿倫順手接過一半，真是「熱情助人」。',
        isCorrect: false,
        wrongHint: '主動幫忙同學搬課本確實非常「熱情助人」喔！看看哪一句前後情緒互相矛盾！',
      },
    ],
    explanation: '「不知所措」是慌張到不知道該怎麼辦，早就從容複習完畢絕不會不知所措！',
  },
];

const L08_STAGE2_ONOMATOPOEIA_BANK: readonly L08Stage2Question[] = [
  {
    id: 'l08-s2-ono-bada',
    kind: 'onomatopoeia',
    badgeLabel: '雨天擬聲詞配對',
    visualCue: '🌧️ 積水路面・雨鞋踩起水花',
    sceneText: '大姐姐把紅傘送給我後，自己撐著傘踏進馬路積水裡，腳步踩起水花發出【？】的聲音。',
    prompt: '哪一個擬聲詞最能描寫「鞋子踩在積水裡濺起水花」的腳步聲？',
    options: [
      {
        id: 'bada',
        label: '叭達叭達',
        sublabel: '鞋子踩過水窪濺起水花聲',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'huala',
        label: '嘩啦嘩啦',
        sublabel: '傾盆大雨或水流奔流聲',
        isCorrect: false,
        wrongHint: '「嘩啦嘩啦」常用來形容大雨一直傾瀉而下或溪水奔流，不是鞋子踩水窪一腳一腳的聲音喔！',
      },
      {
        id: 'honglong',
        label: '轟隆轟隆',
        sublabel: '天空打雷或大車滾動巨響',
        isCorrect: false,
        wrongHint: '「轟隆轟隆」是天空打雷時低沉震撼的巨響，再聽聽想像雨鞋踩水花的節奏！',
      },
    ],
    explanation: '課文用「叭達叭達」描寫大姐姐踏著水花離去的腳步聲，畫面感與聲音感一次到位！',
  },
  {
    id: 'l08-s2-ono-huala',
    kind: 'onomatopoeia',
    badgeLabel: '雨天擬聲詞配對',
    visualCue: '☔ 屋簷外大雨傾盆直落',
    sceneText: '烏雲遮住天空後，豆大的雨點瞬間從屋簷直衝而下，騎樓外傳來【？】的大雨聲。',
    prompt: '哪一個擬聲詞最貼切描寫「大雨傾盆不斷落下」的水聲？',
    options: [
      {
        id: 'huala',
        label: '嘩啦嘩啦',
        sublabel: '大雨傾盆、雨水直瀉的水聲',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'bada',
        label: '叭達叭達',
        sublabel: '腳步踩水窪的節奏聲',
        isCorrect: false,
        wrongHint: '「叭達叭達」是腳步踩過積水濺起水花的聲音，這裡描寫的是整片傾盆大雨一直落下喔！',
      },
      {
        id: 'honglong',
        label: '轟隆轟隆',
        sublabel: '遠方打雷的震撼巨響',
        isCorrect: false,
        wrongHint: '「轟隆轟隆」是打雷聲，還沒提到閃電和雷響喔！找找形容大雨水勢的擬聲詞！',
      },
    ],
    explanation: '「嘩啦嘩啦」最適合形容傾盆大雨不斷落下或水流奔騰的聲音！',
  },
  {
    id: 'l08-s2-ono-honglong',
    kind: 'onomatopoeia',
    badgeLabel: '雨天擬聲詞配對',
    visualCue: '⚡ 烏雲中一道閃電劃破天際',
    sceneText: '漆黑的雲層裡突然閃過一道刺眼亮光，緊接著遠方天空傳來震耳欲聾的【？】雷聲。',
    prompt: '哪一個擬聲詞最適合描寫「天空響起震撼打雷聲」？',
    options: [
      {
        id: 'honglong',
        label: '轟隆轟隆',
        sublabel: '響亮低沉的打雷巨響',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'bada',
        label: '叭達叭達',
        sublabel: '踩踏水窪的輕快腳步聲',
        isCorrect: false,
        wrongHint: '「叭達叭達」是人踩過積水發出的聲音，無法表現雷聲震耳欲聾的震撼感喔！',
      },
      {
        id: 'huala',
        label: '嘩啦嘩啦',
        sublabel: '雨勢傾盆的水流聲',
        isCorrect: false,
        wrongHint: '「嘩啦嘩啦」是下雨的水聲，這裡特別提到「閃光之後傳來的震耳雷聲」喔！',
      },
    ],
    explanation: '「轟隆轟隆」生動傳達雷聲低沉震撼的氣勢，和雨聲「嘩啦嘩啦」、踩水聲「叭達叭達」截然不同！',
  },
  {
    id: 'l08-s2-ono-dida',
    kind: 'onomatopoeia',
    badgeLabel: '雨天擬聲詞配對',
    visualCue: '💧 屋簷雨珠一滴一滴落下',
    sceneText: '大雨漸漸停歇後，陽臺上晾著的紅色折疊傘還順著傘尖，發出【？】的水珠滴落聲。',
    prompt: '哪一個擬聲詞最適合描寫「雨珠一滴一滴從傘尖落到地磚」的細微聲音？',
    options: [
      {
        id: 'dida',
        label: '滴答滴答',
        sublabel: '水珠一滴一滴落下的清脆聲',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'honglong',
        label: '轟隆轟隆',
        sublabel: '天空打雷的低沉巨響',
        isCorrect: false,
        wrongHint: '「轟隆轟隆」是震撼的打雷巨響，形容傘尖細小的水珠滴落聲太大聲囉！',
      },
      {
        id: 'huala',
        label: '嘩啦嘩啦',
        sublabel: '大雨傾盆或水流奔流聲',
        isCorrect: false,
        wrongHint: '「嘩啦嘩啦」是豪大雨直洩的聲音，這裡大雨已經停了，只剩水珠一滴一滴落下喔！',
      },
    ],
    explanation: '「滴答滴答」精準表現雨停後水珠從傘尖或屋簷一滴一滴落下的清脆節奏！',
  },
  {
    id: 'l08-s2-ono-huhu',
    kind: 'onomatopoeia',
    badgeLabel: '雨天擬聲詞配對',
    visualCue: '🌬️ 傍晚強風吹過騎樓轉角',
    sceneText: '暴風雨來臨前，一陣冷風吹過空蕩蕩的騎樓柱子旁，發出【？】的呼嘯風聲。',
    prompt: '哪一個擬聲詞最適合描寫「強風陣陣吹過街角」的聲音？',
    options: [
      {
        id: 'huhu',
        label: '呼呼呼',
        sublabel: '強風陣陣吹拂掠過的風聲',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'bada',
        label: '叭達叭達',
        sublabel: '雨鞋踩水窪濺起水花聲',
        isCorrect: false,
        wrongHint: '「叭達叭達」是鞋子踩在積水裡發出的聲音，不是陣風吹過柱子的聲音喔！',
      },
      {
        id: 'dida',
        label: '滴答滴答',
        sublabel: '細小水滴落地的清脆聲',
        isCorrect: false,
        wrongHint: '「滴答滴答」是水珠滴落的聲音，這裡描寫的是暴風雨來臨前刮起的強風喔！',
      },
    ],
    explanation: '「呼呼呼」最能表現強風吹過騎樓與樹梢時的呼嘯感，讓讀者身歷其境！',
  },
  {
    id: 'l08-s2-ono-pili',
    kind: 'onomatopoeia',
    badgeLabel: '雨天擬聲詞配對',
    visualCue: '☔ 豆大雨珠急促敲打鐵皮雨遮',
    sceneText: '突如其來的豪雨越下越急，豆大的雨點打在騎樓鐵皮雨遮上，發出【？】的急促敲擊聲。',
    prompt: '哪一個擬聲詞最適合描寫「大雨點急促密集敲打在雨遮或傘面」的清脆聲響？',
    options: [
      {
        id: 'pipa',
        label: '劈里啪啦',
        sublabel: '雨點密集急促拍打物體的聲響',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'huhu',
        label: '呼呼呼',
        sublabel: '陣風吹過的風聲',
        isCorrect: false,
        wrongHint: '「呼呼呼」描寫的是風吹聲，這題要描寫雨點急促敲打鐵皮雨遮的拍擊聲喔！',
      },
      {
        id: 'dida',
        label: '滴答滴答',
        sublabel: '稀疏緩慢的水滴聲',
        isCorrect: false,
        wrongHint: '「滴答滴答」適合形容慢慢滴落的小水珠，和「豆大雨點急促敲打」的氣勢不同喔！',
      },
    ],
    explanation: '「劈里啪啦」展現豆大雨點密集敲打鐵皮雨遮的急促聲響，讓畫面更有臨場感！',
  },
];

/**
 * 產出第 2 關一輪 4 題（必涵蓋相似詞替換、關鍵語詞／抓誤用、雨天擬聲詞三大任務，另加 1 題強化）
 */
export function generateL08Stage2Round(
  rng: MandarinL08RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): L08Stage2Round {
  return generateFreshProcedural<L08Stage2Round>({
    deckKey: 'mandarin-l08-s2-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    getSignature: (r) => r.signature,
    generator: () => {
      const [syn] = drawFreshItems({
        deckKey: 'mandarin-l08-s2-syn',
        pool: L08_STAGE2_SYNONYM_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });
      const [voc] = drawFreshItems({
        deckKey: 'mandarin-l08-s2-voc',
        pool: L08_STAGE2_VOCAB_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });
      const [ono] = drawFreshItems({
        deckKey: 'mandarin-l08-s2-ono',
        pool: L08_STAGE2_ONOMATOPOEIA_BANK,
        getId: (q) => q.id,
        count: 1,
        rng,
      });

      const pickedIds = new Set([syn.id, voc.id, ono.id]);
      const extraPool = [...L08_STAGE2_SYNONYM_BANK, ...L08_STAGE2_VOCAB_BANK].filter(
        (q) => !pickedIds.has(q.id)
      );
      const [extra] = drawFreshItems({
        deckKey: 'mandarin-l08-s2-extra',
        pool: extraPool,
        getId: (q) => q.id,
        count: 1,
        rng,
      });

      const chosen = shuffleL08Items([syn, voc, ono, extra], rng).map((q) => ({
        ...q,
        options: shuffleL08OptionsAntiOrigin(q.options, rng),
      }));
      return {
        signature: chosen.map((q) => q.id).join('|'),
        questions: chosen,
      };
    },
  })[0];
}

export function evaluateL08Stage2Answer(
  question: L08Stage2Question,
  selectedId: string | null
): L08Stage2EvalResult {
  if (!selectedId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先點選一張最貼切的語詞或句子卡片，再按「送出替換」檢查喔！',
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
      feedback: `語感超棒！${question.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

/* ============================================================================
 * 第 3 關｜慢動作「擴寫」導演室（任務 A：擴寫鏡頭拼裝 ＋ 任務 B：連續動作排順序）
 * ========================================================================== */

export interface ExpansionShotCard {
  readonly id: string;
  readonly tag: string;
  readonly text: string;
  /** true = 有效連續動作鏡頭卡；false = 離題或無動作雜訊卡 */
  readonly isValidAction: boolean;
  readonly noiseHint?: string;
}

export interface Stage3ExpandTask {
  readonly kind: 'expand_shots';
  readonly id: string;
  readonly plainSentence: string;
  readonly requiredCount: number;
  readonly prompt: string;
  readonly shots: readonly ExpansionShotCard[];
  readonly assembledParagraph: string;
  readonly explanation: string;
}

export interface ActionSequenceStep {
  readonly id: string;
  readonly code: 'A' | 'B' | 'C' | 'D';
  readonly tag: string;
  readonly text: string;
}

export interface Stage3SequenceTask {
  readonly kind: 'sequence_actions';
  readonly id: string;
  readonly sceneTitle: string;
  readonly prompt: string;
  readonly shuffledSteps: readonly [
    ActionSequenceStep,
    ActionSequenceStep,
    ActionSequenceStep,
    ActionSequenceStep,
  ];
  readonly correctOrder: readonly [string, string, string, string];
  readonly slotHints: readonly [string, string, string, string];
  readonly summaryText: string;
}

export interface L08Stage3Round {
  readonly signature: string;
  readonly expandTasks: readonly [Stage3ExpandTask, Stage3ExpandTask];
  readonly sequenceTask: Stage3SequenceTask;
}

export interface L08Stage3ExpandEvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'incomplete' | 'has_noise' | 'solved';
  readonly feedback: string;
}

export interface L08Stage3SeqEvalResult {
  readonly passed: boolean;
  readonly reasonKey: 'incomplete' | 'wrong_order' | 'solved';
  readonly firstWrongIndex: number | null;
  readonly feedback: string;
}

const L08_STAGE3_EXPAND_BANK: readonly Stage3ExpandTask[] = [
  {
    kind: 'expand_shots',
    id: 'l08-s3-exp-umbrella',
    plainSentence: '大姐姐借我雨傘。',
    requiredCount: 3,
    prompt: '把平淡的一句話擴寫成電影慢動作！請選出 3 張有效的「連續動作鏡頭卡」，避開 1 張離題雜訊卡：',
    shots: [
      {
        id: 'sh-look',
        tag: '眼神鏡頭',
        text: '她撐著傘放慢腳步，回頭看了躲在柱子旁不知所措的我一眼',
        isValidAction: true,
      },
      {
        id: 'sh-step',
        tag: '腳步鏡頭',
        text: '接著像慢動作般倒退幾步走回騎樓，停在我的面前',
        isValidAction: true,
      },
      {
        id: 'sh-hand',
        tag: '手部鏡頭',
        text: '她順手拉開背包拉鍊，拿出紅色折疊傘微笑塞進我手裡',
        isValidAction: true,
      },
      {
        id: 'sh-noise',
        tag: '路邊資訊',
        text: '騎樓轉角那間文具店明天星期三會提前半小時打烊',
        isValidAction: false,
        noiseHint: '「文具店明天打烊」跟大姐姐借雨傘的連續動作沒有關係喔！把雜訊卡取消點選再挑出動作細節！',
      },
    ],
    assembledParagraph:
      '她撐著傘放慢腳步，回頭看了躲在柱子旁不知所措的我一眼；接著像慢動作般倒退幾步走回騎樓，停在我的面前；隨後順手拉開背包拉鍊，拿出紅色折疊傘微笑塞進我手裡。',
    explanation: '把「借傘」拆成眼神、腳步與手部三個連續動作，讀者腦海裡馬上浮現電影般的溫暖畫面！',
  },
  {
    kind: 'expand_shots',
    id: 'l08-s3-exp-oranges',
    plainSentence: '哥哥幫阿嬤撿起掉落的橘子。',
    requiredCount: 3,
    prompt: '請挑出 3 張描寫「哥哥連續助人動作」的鏡頭卡，避開 1 張沒有動作畫面的離題卡：',
    shots: [
      {
        id: 'sh-run',
        tag: '腳步鏡頭',
        text: '哥哥看見袋子破掉，立刻跨大步跑過去蹲在人行道旁',
        isValidAction: true,
      },
      {
        id: 'sh-pick',
        tag: '手部鏡頭',
        text: '他雙手迅速攔住快滾到水溝邊的橘子，一顆顆仔細撿起',
        isValidAction: true,
      },
      {
        id: 'sh-bag',
        tag: '遞交鏡頭',
        text: '接著從書包拿出乾淨環保袋裝好橘子，雙手交還給阿嬤',
        isValidAction: true,
      },
      {
        id: 'sh-noise',
        tag: '離題補充',
        text: '冬天的橘子富含維生素，通常在果菜市場每斤賣四十元',
        isValidAction: false,
        noiseHint: '「橘子一斤賣四十元」是說明價格的雜訊，沒有描寫哥哥伸出援手的動作喔！換掉這張卡！',
      },
    ],
    assembledParagraph:
      '哥哥看見袋子破掉，立刻跨大步跑過去蹲在人行道旁；他雙手迅速攔住快滾到水溝邊的橘子，一顆顆仔細撿起；接著從書包拿出乾淨環保袋裝好橘子，雙手交還給阿嬤。',
    explanation: '透過「跑去蹲下 ➔ 攔住撿起 ➔ 裝袋交還」三個連續鏡頭，平凡的幫忙變得好生動！',
  },
  {
    kind: 'expand_shots',
    id: 'l08-s3-exp-classmate',
    plainSentence: '小芸扶起跌倒的妹妹。',
    requiredCount: 3,
    prompt: '化身小導演！選出 3 張能讓「扶起妹妹」像慢動作般清楚呈現的鏡頭卡，避開離題卡：',
    shots: [
      {
        id: 'sh-kneel',
        tag: '反應鏡頭',
        text: '小芸聽見哭聲立刻停下腳步，快步走到跑道旁輕輕蹲下',
        isValidAction: true,
      },
      {
        id: 'sh-lift',
        tag: '手部鏡頭',
        text: '她先溫柔拍掉妹妹膝蓋上的沙粒，再伸出雙手穩穩扶她起身',
        isValidAction: true,
      },
      {
        id: 'sh-walk',
        tag: '陪伴鏡頭',
        text: '最後牽著妹妹的手慢慢走進保健室，請護理師幫忙擦藥',
        isValidAction: true,
      },
      {
        id: 'sh-noise',
        tag: '離題補充',
        text: '學校操場的藍色跑道是去年暑假才剛剛重新鋪設完工的',
        isValidAction: false,
        noiseHint: '「操場去年重新鋪設」跟小芸扶妹妹的連續動作無關喔！把這張雜訊卡取消勾選吧！',
      },
    ],
    assembledParagraph:
      '小芸聽見哭聲立刻停下腳步，快步走到跑道旁輕輕蹲下；她先溫柔拍掉妹妹膝蓋上的沙粒，再伸出雙手穩穩扶她起身；最後牽著妹妹的手慢慢走進保健室，請護理師幫忙擦藥。',
    explanation: '聚焦人物的腳步、手勢與後續陪伴動作，就能把 1 句平淡短句擴寫成感人的小段落！',
  },
  {
    kind: 'expand_shots',
    id: 'l08-s3-exp-bus',
    plainSentence: '阿凱在公車上讓座給奶奶。',
    requiredCount: 3,
    prompt: '把「讓座」擴寫成慢動作鏡頭！請挑出 3 張描寫「連續讓座動作」的卡片，避開 1 張離題雜訊卡：',
    shots: [
      {
        id: 'sh-spot',
        tag: '眼神鏡頭',
        text: '阿凱一抬頭看見白髮奶奶扶著欄杆搖晃，馬上把書包抱回胸前',
        isValidAction: true,
      },
      {
        id: 'sh-stand',
        tag: '起身鏡頭',
        text: '他緊握扶手穩穩站起身，微彎腰向奶奶招手示意',
        isValidAction: true,
      },
      {
        id: 'sh-guide',
        tag: '攙扶鏡頭',
        text: '接著輕扶奶奶手臂坐進博愛座，自己退到走道旁拉好吊環',
        isValidAction: true,
      },
      {
        id: 'sh-noise',
        tag: '路邊資訊',
        text: '這班公車每天上午每隔十五分鐘會從總站發車一次',
        isValidAction: false,
        noiseHint: '「公車發車間隔」只是時刻表資訊，沒有描寫阿凱主動讓座的動作細節喔！把這張雜訊卡換掉！',
      },
    ],
    assembledParagraph:
      '阿凱一抬頭看見白髮奶奶扶著欄杆搖晃，馬上把書包抱回胸前；他緊握扶手穩穩站起身，微彎腰向奶奶招手示意；接著輕扶奶奶手臂坐進博愛座，自己退到走道旁拉好吊環。',
    explanation: '拆解成「抱起書包 ➔ 起身招手 ➔ 輕扶就座」三個連續動作，讓體貼的心意歷歷在目！',
  },
  {
    kind: 'expand_shots',
    id: 'l08-s3-exp-books',
    plainSentence: '小宇幫老師搬起作業本。',
    requiredCount: 3,
    prompt: '化身文字小導演！挑出 3 張「連續動作鏡頭卡」來擴寫小宇幫忙的過程，避開離題卡：',
    shots: [
      {
        id: 'sh-jog',
        tag: '腳步鏡頭',
        text: '小宇看見老師懷裡抱滿搖搖欲墜的習作，立刻快步跑上前去',
        isValidAction: true,
      },
      {
        id: 'sh-split',
        tag: '手部鏡頭',
        text: '他雙手穩穩接過最上面那半疊本子，用下巴輕輕抵住防止滑落',
        isValidAction: true,
      },
      {
        id: 'sh-door',
        tag: '推門鏡頭',
        text: '走到導師室門口時，他先側身用肩膀頂開門扇，等老師先進去',
        isValidAction: true,
      },
      {
        id: 'sh-noise',
        tag: '離題補充',
        text: '這本國語習作的封面今年改印成淡藍色的海洋圖案',
        isValidAction: false,
        noiseHint: '「習作封面圖案」跟小宇熱心幫忙搬本子的連續動作沒有關聯喔！取消勾選這張卡吧！',
      },
    ],
    assembledParagraph:
      '小宇看見老師懷裡抱滿搖搖欲墜的習作，立刻快步跑上前去；他雙手穩穩接過最上面那半疊本子，用下巴輕輕抵住防止滑落；走到導師室門口時，他先側身用肩膀頂開門扇，等老師先進去。',
    explanation: '寫出「跑上前 ➔ 接本抵住 ➔ 側身頂門」三個連貫細節，平凡的幫忙就充滿畫面感！',
  },
  {
    kind: 'expand_shots',
    id: 'l08-s3-exp-puppy',
    plainSentence: '姐姐用毛巾擦乾淋濕的小狗。',
    requiredCount: 3,
    prompt: '請挑出 3 張最能呈現「連續細心照顧動作」的鏡頭卡，避開 1 張離題雜訊卡：',
    shots: [
      {
        id: 'sh-towel',
        tag: '準備鏡頭',
        text: '姐姐趕緊從櫃子拿出厚毛巾，蹲下身把發抖的小狗輕輕抱進懷裡',
        isValidAction: true,
      },
      {
        id: 'sh-wipe',
        tag: '手部鏡頭',
        text: '她順著毛流輕柔按壓小狗的耳朵與背毛，把雨水一點點吸乾',
        isValidAction: true,
      },
      {
        id: 'sh-wrap',
        tag: '保暖鏡頭',
        text: '接著替牠裹上乾爽的暖毯，又倒了一碗溫水放在小狗面前',
        isValidAction: true,
      },
      {
        id: 'sh-noise',
        tag: '離題補充',
        text: '鄰居家客廳牆上掛著一幅去年旅遊時買的風景油畫',
        isValidAction: false,
        noiseHint: '「客廳牆上的油畫」跟擦乾小狗的動作完全無關喔！把這張雜訊卡移掉吧！',
      },
    ],
    assembledParagraph:
      '姐姐趕緊從櫃子拿出厚毛巾，蹲下身把發抖的小狗輕輕抱進懷裡；她順著毛流輕柔按壓小狗的耳朵與背毛，把雨水一點點吸乾；接著替牠裹上乾爽的暖毯，又倒了一碗溫水放在小狗面前。',
    explanation: '運用「拿巾蹲抱 ➔ 順毛吸乾 ➔ 裹毯倒水」三個連續鏡頭，溫柔體貼的感覺瞬間滿出來！',
  },
];

interface RawSequenceSpec {
  readonly id: string;
  readonly sceneTitle: string;
  readonly prompt: string;
  readonly orderedSteps: readonly [
    Omit<ActionSequenceStep, 'code'>,
    Omit<ActionSequenceStep, 'code'>,
    Omit<ActionSequenceStep, 'code'>,
    Omit<ActionSequenceStep, 'code'>,
  ];
  readonly slotHints: readonly [string, string, string, string];
  readonly summaryText: string;
}

const L08_STAGE3_SEQ_SPECS: readonly RawSequenceSpec[] = [
  {
    id: 'l08-s3-seq-sister',
    sceneTitle: '慢動作分鏡：騎樓送傘四連拍',
    prompt: '依序點擊下方 4 張打亂的動作分鏡卡，排成「大姐姐折返送傘」最合理的連續動作順序：',
    orderedSteps: [
      { id: 'seq-1', tag: '分鏡卡', text: '撐著深藍色雨傘慢慢走過騎樓柱子旁' },
      { id: 'seq-2', tag: '分鏡卡', text: '轉頭看了淋濕又慌張的我一眼' },
      { id: 'seq-3', tag: '分鏡卡', text: '像電影慢動作一樣倒退走回我的面前' },
      { id: 'seq-4', tag: '分鏡卡', text: '打開背包拿出紅色折疊傘笑著遞給我' },
    ],
    slotHints: [
      '第 1 格應該是故事起點：大姐姐得先走過騎樓，才會注意到躲雨的我喔！',
      '第 2 格承接走過騎樓：她要先看到慌張的我，才會決定停下來倒退喔！',
      '第 3 格是課文最經典的慢動作畫面：看到我之後，她腳步怎麼移動回來？',
      '最後第 4 格才是把背包裡的紅傘拿出來交到我手上喔！',
    ],
    summaryText: '撐傘經過 ➔ 看我一眼 ➔ 倒退回來 ➔ 開包遞紅傘，連續動作一氣呵成！',
  },
  {
    id: 'l08-s3-seq-leave',
    sceneTitle: '慢動作分鏡：大俠帥氣離場四連拍',
    prompt: '依序點選 4 張動作分鏡卡，排出「送出紅傘後帥氣轉身走進雨中」的連續鏡頭：',
    orderedSteps: [
      { id: 'lv-1', tag: '分鏡卡', text: '把紅色折疊傘穩穩放進我手中' },
      { id: 'lv-2', tag: '分鏡卡', text: '眨眨眼脫口說出「江湖救急，義所當為」' },
      { id: 'lv-3', tag: '分鏡卡', text: '揮揮手轉身踏出騎樓，步入傾盆大雨中' },
      { id: 'lv-4', tag: '分鏡卡', text: '踩著積水發出「叭達叭達」聲響漸漸遠去' },
    ],
    slotHints: [
      '第 1 格要先把紅傘交給我，才會接著說出帥氣的江湖台詞喔！',
      '第 2 格承接遞出雨傘：她對驚訝的我脫口說出哪一句經典台詞？',
      '第 3 格說完帥氣道別後，她揮手轉身先踏出騎樓進入雨中！',
      '最後第 4 格才是踏進積水裡、腳步聲漸漸遠去的難忘背影！',
    ],
    summaryText: '放進紅傘 ➔ 說出江湖台詞 ➔ 轉身踏進雨中 ➔ 踩水漸漸遠去，就像電影慢鏡頭！',
  },
  {
    id: 'l08-s3-seq-rain-start',
    sceneTitle: '慢動作分鏡：放學突遇大雨四連拍',
    prompt: '依序點擊 4 張動作分鏡卡，排出「放學突然變天下雨、主角衝進騎樓躲雨」的連續畫面：',
    orderedSteps: [
      { id: 'rs-1', tag: '分鏡卡', text: '放學鐘聲響起，背起書包剛走出校門不久' },
      { id: 'rs-2', tag: '分鏡卡', text: '抬頭驚見天空烏雲密布，瞬間落下豆大雨點' },
      { id: 'rs-3', tag: '分鏡卡', text: '雙手護著頭快步跑向路旁店家騎樓下躲雨' },
      { id: 'rs-4', tag: '分鏡卡', text: '翻找書包發現沒帶傘，只好靠在柱子旁焦急張望' },
    ],
    slotHints: [
      '第 1 格是事件起點：得先放學走出校門，才會半路遇到大雨喔！',
      '第 2 格承接走出校門：抬頭看到天色巨變、大雨落下，才會開始找地方躲雨！',
      '第 3 格下起大雨後，身體本能會先衝到騎樓底下避雨喔！',
      '最後第 4 格躲進騎樓後，檢查書包才確認忘記帶傘、焦急張望！',
    ],
    summaryText: '走出校門 ➔ 天降大雨 ➔ 衝進騎樓 ➔ 發現沒傘焦急張望，緊張節奏清楚分明！',
  },
  {
    id: 'l08-s3-seq-home',
    sceneTitle: '慢動作分鏡：撐紅傘平安回家四連拍',
    prompt: '依序點擊 4 張動作分鏡卡，排出「收到紅傘後撐傘回家、陽臺晾傘」的連續鏡頭：',
    orderedSteps: [
      { id: 'hm-1', tag: '分鏡卡', text: '握緊大姐姐送的紅色折疊傘，用力一按撐開傘面' },
      { id: 'hm-2', tag: '分鏡卡', text: '走進雨中一步步跨過水窪，心裡暖呼呼地往家走' },
      { id: 'hm-3', tag: '分鏡卡', text: '平安抵達家門口，收起紅傘甩掉傘面上的水珠' },
      { id: 'hm-4', tag: '分鏡卡', text: '把紅傘拿到陽臺撐開晾乾，成為晚餐後媽媽發問的起點' },
    ],
    slotHints: [
      '第 1 格要先按下開關把紅色折疊傘撐開，才能走進雨裡回家喔！',
      '第 2 格承接撐開紅傘：接著才是一路跨過水窪、帶著溫暖心情往家走！',
      '第 3 格抵達家門口時，會先收起雨傘並甩掉傘面雨水！',
      '最後第 4 格才是放到陽臺晾乾，正好銜接課文第一段媽媽看到紅傘的畫面！',
    ],
    summaryText: '撐開紅傘 ➔ 跨水窪回家 ➔ 門口甩水珠 ➔ 陽臺晾乾，完美串聯起全課首尾！',
  },
];

function buildStage3SequenceTask(spec: RawSequenceSpec, rng: MandarinL08RngFn): Stage3SequenceTask {
  const letters: readonly ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
  const shuffledRaw = shuffleNotMatchingOrder(spec.orderedSteps, (s) => s.id, rng);
  const shuffledSteps = shuffledRaw.map((step, idx) => ({
    ...step,
    code: letters[idx],
  })) as [ActionSequenceStep, ActionSequenceStep, ActionSequenceStep, ActionSequenceStep];

  return {
    kind: 'sequence_actions',
    id: spec.id,
    sceneTitle: spec.sceneTitle,
    prompt: spec.prompt,
    shuffledSteps,
    correctOrder: spec.orderedSteps.map((s) => s.id) as [string, string, string, string],
    slotHints: spec.slotHints,
    summaryText: spec.summaryText,
  };
}

export function generateL08Stage3Round(
  rng: MandarinL08RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): L08Stage3Round {
  return generateFreshProcedural<L08Stage3Round>({
    deckKey: 'mandarin-l08-s3-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    getSignature: (r) => r.signature,
    generator: () => {
      const drawnExps = drawFreshItems({
        deckKey: 'mandarin-l08-s3-expand',
        pool: L08_STAGE3_EXPAND_BANK,
        getId: (t) => t.id,
        count: 2,
        rng,
      });
      const pickedExps: readonly [Stage3ExpandTask, Stage3ExpandTask] = [
        {
          ...drawnExps[0],
          shots: shuffleL08OptionsAntiOrigin(drawnExps[0].shots, rng),
        },
        {
          ...drawnExps[1],
          shots: shuffleL08OptionsAntiOrigin(drawnExps[1].shots, rng),
        },
      ];
      const [seqSpec] = drawFreshItems({
        deckKey: 'mandarin-l08-s3-seq',
        pool: L08_STAGE3_SEQ_SPECS,
        getId: (s) => s.id,
        count: 1,
        rng,
      });
      const sequenceTask = buildStage3SequenceTask(seqSpec, rng);
      const signature = `${pickedExps[0].id}|${pickedExps[1].id}|${sequenceTask.id}`;
      return {
        signature,
        expandTasks: pickedExps,
        sequenceTask,
      };
    },
  })[0];
}

export function evaluateL08Stage3Expand(
  task: Stage3ExpandTask,
  selectedShotIds: readonly string[]
): L08Stage3ExpandEvalResult {
  const unique = Array.from(new Set(selectedShotIds));
  if (unique.length < task.requiredCount) {
    return {
      passed: false,
      reasonKey: 'incomplete',
      feedback: `請點選滿「${task.requiredCount} 張」連續動作鏡頭卡（目前選了 ${unique.length} 張），再按「開拍擴寫！」喔！`,
    };
  }
  const pickedNoise = unique
    .map((id) => task.shots.find((s) => s.id === id))
    .find((shot) => shot && !shot.isValidAction);
  if (pickedNoise) {
    return {
      passed: false,
      reasonKey: 'has_noise',
      feedback:
        pickedNoise.noiseHint ??
        '裡面混進了 1 張跟人物動作無關的離題卡喔！檢查看看哪一張沒有描寫動作！',
    };
  }
  if (unique.length > task.requiredCount) {
    return {
      passed: false,
      reasonKey: 'has_noise',
      feedback: `只要挑出 ${task.requiredCount} 張最精準的動作鏡頭卡就好，請取消多餘的卡片！`,
    };
  }
  return {
    passed: true,
    reasonKey: 'solved',
    feedback: `導演喊卡完美過關！${task.explanation}`,
  };
}

export function evaluateL08Stage3Sequence(
  task: Stage3SequenceTask,
  slots: readonly (string | null)[]
): L08Stage3SeqEvalResult {
  const missingCount = slots.filter((s) => s === null).length;
  if (missingCount > 0) {
    return {
      passed: false,
      reasonKey: 'incomplete',
      firstWrongIndex: null,
      feedback: `還有 ${missingCount} 張分鏡卡還沒放進軌道喔！排滿鏡頭 1～4 再驗證！`,
    };
  }
  for (let i = 0; i < 4; i++) {
    if (slots[i] !== task.correctOrder[i]) {
      return {
        passed: false,
        reasonKey: 'wrong_order',
        firstWrongIndex: i,
        feedback: `鏡頭 ${i + 1} 順序卡住囉！${task.slotHints[i]}`,
      };
    }
  }
  return {
    passed: true,
    reasonKey: 'solved',
    firstWrongIndex: null,
    feedback: `連續動作分鏡排序滿分！${task.summaryText}`,
  };
}

/* ============================================================================
 * 第 4 關｜倒敘法 vs. 順敘法時光機（互動 SVG 雙軌時光軸 ＋ 順敘／倒敘快篩 ＋ 作用推理）
 * ========================================================================== */

export interface TimelineEventNode {
  readonly id: string;
  readonly orderLabel: string;
  readonly shortLabel: string;
  readonly detail: string;
  /** true = 時間發生在最後，卻被作者搬到開頭製造懸念的倒敘起點 */
  readonly isFlashbackOpening: boolean;
  readonly wrongHint: string;
}

export interface Stage4TimelineTask {
  readonly id: string;
  readonly storyName: string;
  readonly prompt: string;
  /** 依真實時間順序排列之 4 個事件（供上軌 SVG 顯示） */
  readonly chronologicalNodes: readonly [
    TimelineEventNode,
    TimelineEventNode,
    TimelineEventNode,
    TimelineEventNode,
  ];
  /** 防原序洗牌後的 4 張點選卡（避免永遠排在最後一張讓孩子盲點） */
  readonly shuffledOptions: readonly TimelineEventNode[];
  readonly explanation: string;
}

export interface Stage4ClassifyOption {
  readonly id: 'chronological' | 'flashback';
  readonly label: string;
  readonly sublabel: string;
}

export interface Stage4ClassifyTask {
  readonly id: string;
  readonly essayTitle: string;
  readonly openingQuote: string;
  readonly expectedMethod: 'chronological' | 'flashback';
  readonly wrongHint: string;
  readonly explanation: string;
}

export interface Stage4EffectOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface Stage4EffectTask {
  readonly id: string;
  readonly openingQuote: string;
  readonly prompt: string;
  readonly options: readonly [Stage4EffectOption, Stage4EffectOption, Stage4EffectOption];
  readonly explanation: string;
}

export interface L08Stage4Round {
  readonly signature: string;
  readonly timelineTask: Stage4TimelineTask;
  readonly classifyTask: Stage4ClassifyTask;
  readonly effectTask: Stage4EffectTask;
}

const L08_STAGE4_TIMELINE_RAW: readonly Omit<Stage4TimelineTask, 'shuffledOptions'>[] = [
  {
    id: 'l08-s4-tl-umbrella',
    storyName: '《平凡的大俠》時光軸',
    prompt: '觀察上方「真實時間軸」：作者用了倒敘法，把原本發生在最晚的哪一幕搬到第一段開頭，立刻引起讀者好奇？',
    chronologicalNodes: [
      {
        id: 'ev-morning',
        orderLabel: '早上',
        shortLabel: '出門忘記帶傘',
        detail: '一早急著出門上學，忘了把雨傘放進書包。',
        isFlashbackOpening: false,
        wrongHint: '「早上忘帶傘」是事件的最早起因，如果從這裡寫起就是「順敘法」喔！找找哪一幕時間最晚卻放在開頭！',
      },
      {
        id: 'ev-rain',
        orderLabel: '放學',
        shortLabel: '大雨躲在騎樓',
        detail: '放學突遇傾盆大雨，獨自在騎樓柱子旁焦急不知所措。',
        isFlashbackOpening: false,
        wrongHint: '「放學躲雨」是回憶的中段經過，課文第一段其實是先從晚上家裡的哪一個畫面破題呢？',
      },
      {
        id: 'ev-hero',
        orderLabel: '傍晚',
        shortLabel: '大姐姐送紅傘',
        detail: '熱心大姐姐折返贈送紅色折疊傘，踩水花帥氣離去。',
        isFlashbackOpening: false,
        wrongHint: '「大姐姐送傘」是回憶裡最感人的高潮，作者是先用哪個「結果畫面」引出這段回憶的？',
      },
      {
        id: 'ev-dinner',
        orderLabel: '晚餐後',
        shortLabel: '陽臺多出紅傘',
        detail: '晚餐後，媽媽看見陽臺多了一把紅色雨傘，好奇發問。',
        isFlashbackOpening: true,
        wrongHint: '',
      },
    ],
    explanation: '課文先寫「晚餐後陽臺多了一把紅色雨傘」這個最新結果，再時光倒轉回憶下午遇雨經過，就是經典的倒敘法！',
  },
  {
    id: 'l08-s4-tl-ticket',
    storyName: '《泛黃的火車票》時光軸',
    prompt: '小安寫了一篇倒敘法遊記！請從真實時間軸裡找出原本發生在最晚、卻被搬到第一段當開頭的那一幕：',
    chronologicalNodes: [
      {
        id: 'tk-plan',
        orderLabel: '暑假前',
        shortLabel: '全家規劃旅行',
        detail: '暑假前一家人圍在客廳翻地圖，挑選東部火車路線。',
        isFlashbackOpening: false,
        wrongHint: '「行前規劃」發生在最前面，照這樣開頭屬於順敘法喔！找找哪一幕是旅行結束很久之後的現在！',
      },
      {
        id: 'tk-train',
        orderLabel: '出發日',
        shortLabel: '搭海景火車',
        detail: '坐上靠窗座位看著湛藍太平洋，一路開心地吃鐵路便當。',
        isFlashbackOpening: false,
        wrongHint: '「搭海景火車」是旅途過程，倒敘法常從「現在看到某個紀念物」引出回憶喔！',
      },
      {
        id: 'tk-sunset',
        orderLabel: '傍晚',
        shortLabel: '海邊看夕陽',
        detail: '在花蓮海邊撿貝殼看橘紅色夕陽，全家拍下合照。',
        isFlashbackOpening: false,
        wrongHint: '「海邊看夕陽」也是當時旅行的回憶片段，找找最晚發生、用來引出回憶的那一幕！',
      },
      {
        id: 'tk-now',
        orderLabel: '開學後',
        shortLabel: '摸著泛黃車票',
        detail: '開學整理書桌時拿起泛黃車票，腦海湧上去年暑假的回憶。',
        isFlashbackOpening: true,
        wrongHint: '',
      },
    ],
    explanation: '先從「開學後拿起泛黃車票」這個現在畫面寫起，再倒轉回暑假海景旅行，正是生動的倒敘法！',
  },
  {
    id: 'l08-s4-tl-medal',
    storyName: '《接力賽的銅牌》時光軸',
    prompt: '小晴用倒敘法寫了運動會故事！請從上方真實時間軸選出發生在最晚、卻被搬到第一段破題的那一幕：',
    chronologicalNodes: [
      {
        id: 'md-practice',
        orderLabel: '賽前兩週',
        shortLabel: '每天操場練接棒',
        detail: '放學後全班留在操場反覆練習交接棒默契。',
        isFlashbackOpening: false,
        wrongHint: '「賽前練習」發生在最早期，如果從這裡起頭屬於順敘法喔！找找最晚發生在現在的畫面！',
      },
      {
        id: 'md-drop',
        orderLabel: '比賽中段',
        shortLabel: '轉彎處不慎掉棒',
        detail: '決賽進行到第三棒時不小心掉棒，全班瞬間落後。',
        isFlashbackOpening: false,
        wrongHint: '「比賽掉棒」是回憶裡最緊張的轉折經過，不是搬到第一段用來引出回憶的結果畫面喔！',
      },
      {
        id: 'md-sprint',
        orderLabel: '最後一棒',
        shortLabel: '全力衝刺奪銅牌',
        detail: '全班齊聲加油，最後一棒奮力追趕驚險搶下第三名。',
        isFlashbackOpening: false,
        wrongHint: '「衝刺奪牌」還是當時比賽現場的經過，找找賽後很久、用來啟動回憶的那一幕！',
      },
      {
        id: 'md-wall',
        orderLabel: '學期末',
        shortLabel: '望著牆上銅牌微笑',
        detail: '學期末整理教室時望著牆上發亮的銅牌，想起運動會的熱血回憶。',
        isFlashbackOpening: true,
        wrongHint: '',
      },
    ],
    explanation: '先寫「學期末望著牆上銅牌微笑」這個最新畫面，再倒轉回賽前苦練與逆轉奪牌，正是精彩倒敘法！',
  },
  {
    id: 'l08-s4-tl-scarf',
    storyName: '《一條溫暖的圍巾》時光軸',
    prompt: '阿豪用倒敘法記錄奶奶織的圍巾！請從真實時間軸找出時間最晚、卻放在文章第一段的那一幕：',
    chronologicalNodes: [
      {
        id: 'sc-buy',
        orderLabel: '秋天',
        shortLabel: '挑選暖黃毛線球',
        detail: '秋天微涼時，奶奶帶著阿豪去手藝行挑選柔軟的暖黃毛線。',
        isFlashbackOpening: false,
        wrongHint: '「挑選毛線」是整件事最早的起點，照這樣寫起會是順敘法喔！找找時間排在最後的一幕！',
      },
      {
        id: 'sc-knit',
        orderLabel: '十一月',
        shortLabel: '燈下一針針編織',
        detail: '每晚客廳燈光下，奶奶戴著老花眼鏡一針一線細心編織。',
        isFlashbackOpening: false,
        wrongHint: '「燈下編織」是故事中段的溫暖過程，還不是用來破題的現在畫面喔！',
      },
      {
        id: 'sc-gift',
        orderLabel: '寒流夜',
        shortLabel: '親手替阿豪圍上',
        detail: '第一波寒流來襲那晚，奶奶把剛織好的圍巾圍在阿豪脖子上。',
        isFlashbackOpening: false,
        wrongHint: '「寒流夜圍上」是去年冬天的回憶高潮，看看哪一幕發生在隔年現在、引出整段回憶！',
      },
      {
        id: 'sc-now',
        orderLabel: '今年冬天',
        shortLabel: '打開衣櫃摸著圍巾',
        detail: '今年冬天一打開衣櫃摸到那條暖黃圍巾，便想起奶奶慈祥的笑容。',
        isFlashbackOpening: true,
        wrongHint: '',
      },
    ],
    explanation: '從「今年冬天摸著暖黃圍巾」這個眼前畫面破題，再回溯奶奶挑線編織的回憶，就是經典倒敘法！',
  },
];

const L08_STAGE4_CLASSIFY_BANK: readonly Stage4ClassifyTask[] = [
  {
    id: 'l08-s4-cls-flash-ticket',
    essayTitle: '《那張泛黃的車票》',
    openingQuote: '「看著書櫃上那張泛黃的車票，我又想起去年暑假那場難忘的環島旅行……」',
    expectedMethod: 'flashback',
    wrongHint: '先從「現在看著車票」再回想「去年暑假」，時間是從現在往回倒轉，不是從頭順著寫喔！',
    explanation: '從眼前的紀念物切入，再把時間倒轉回過去的回憶，屬於「倒敘法」！',
  },
  {
    id: 'l08-s4-cls-flash-medal',
    essayTitle: '《閃亮的接力獎牌》',
    openingQuote: '「每次摸著掛在牆上的大隊接力銅牌，運動會那天逆轉衝線的畫面就浮現在眼前……」',
    expectedMethod: 'flashback',
    wrongHint: '這篇一開頭就先亮出「已經拿到獎牌」的結果，再回想比賽經過，想想看時間順序有倒轉嗎？',
    explanation: '先把結果（牆上的獎牌）搬到開頭，再回溯比賽過程，這是標準的「倒敘法」！',
  },
  {
    id: 'l08-s4-cls-flash-umbrella',
    essayTitle: '《平凡的大俠》',
    openingQuote: '「晚餐後，媽媽望著陽臺問我：『這裡怎麼多了一把紅色的雨傘？』我不禁想起今天放學的那場大雨……」',
    expectedMethod: 'flashback',
    wrongHint: '先寫晚餐後媽媽看到紅傘的結果，再倒回去講今天下午放學的事，屬於哪一種寫法呢？',
    explanation: '從晚餐後的疑問起頭，再倒轉回放學遇雨遇見大俠的經過，正是課文運用的「倒敘法」！',
  },
  {
    id: 'l08-s4-cls-chrono-trip',
    essayTitle: '《快樂的校外教學》',
    openingQuote: '「今天早上七點，我們背著書包在校門口集合，接著搭上遊覽車出發前往自然科學博物館。」',
    expectedMethod: 'chronological',
    wrongHint: '看看時間詞：「早上七點集合 ➔ 接著搭車出發」，完完全全順著時間先後一步步寫下來喔！',
    explanation: '從「早上七點集合」按照事情發生的先後順序娓娓道來，屬於「順敘法」！',
  },
  {
    id: 'l08-s4-cls-chrono-bake',
    essayTitle: '《第一次做鬆餅》',
    openingQuote: '「星期六上午，我先在碗裡打入兩顆雞蛋和牛奶，攪拌均勻後再倒入鬆餅粉，準備烤出香甜早餐。」',
    expectedMethod: 'chronological',
    wrongHint: '這裡沒有先亮出最後結果或回憶過去，而是從「星期六上午先打蛋 ➔ 攪拌 ➔ 倒粉」照順序寫喔！',
    explanation: '照著「先……再……」的實際時間與步驟從頭開始敘述，正是清楚俐落的「順敘法」！',
  },
  {
    id: 'l08-s4-cls-chrono-match',
    essayTitle: '《緊張的躲避球賽》',
    openingQuote: '「哨聲一響，雙方隊員衝向中線爭球，我們班靠著隊長飛身搶球，搶先拿下第一波進攻機會！」',
    expectedMethod: 'chronological',
    wrongHint: '文章直接從「哨聲一響」比賽最開頭照時間順序推進，沒有把結局搬到前面喔！',
    explanation: '直接從比賽開局第一秒順著時間發展往下寫，屬於「順敘法」！',
  },
];

const L08_STAGE4_EFFECT_BANK: readonly Stage4EffectTask[] = [
  {
    id: 'l08-s4-eff-umbrella',
    openingQuote: '「晚餐後，媽媽疑惑地問：『陽臺怎麼多了一把紅色的雨傘？』」',
    prompt: '作者在《平凡的大俠》開頭刻意用倒敘法先寫「陽臺多出紅傘」，最主要的寫作好處是什麼？',
    options: [
      {
        id: 'eff-hook',
        label: '先拋出結果製造懸念，吸引讀者好奇「紅傘從哪裡來」而想繼續讀下去',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'eff-short',
        label: '可以省略中間下大雨的經過，讓整篇文章只剩三句話就寫完',
        isCorrect: false,
        wrongHint: '倒敘法還是會把放學遇雨和遇見大姐姐的過程寫清楚喔！想想看把結果放最前面對讀者有什麼吸引力？',
      },
      {
        id: 'eff-confuse',
        label: '故意把時間順序弄亂，考驗讀者能不能猜到今天星期幾',
        isCorrect: false,
        wrongHint: '好的寫作技巧不是為了讓讀者頭昏喔！而是為了在一開頭就緊緊抓住讀者的目光！',
      },
    ],
    explanation: '倒敘法先亮出吸睛的結果或疑問，瞬間激起讀者好奇心，讓故事開頭更有吸引力！',
  },
  {
    id: 'l08-s4-eff-medal',
    openingQuote: '「書桌抽屜裡靜靜躺著一把紅色折疊傘，每當下雨天看見它，那句帥氣的話就在耳邊響起……」',
    prompt: '像這樣先寫「現在看到紀念物品」再切進回憶的倒敘寫法，能為文章帶來什麼效果？',
    options: [
      {
        id: 'eff-emotion',
        label: '開門見山點出最難忘的物件與情感，讓文章開頭更有畫面與感染力',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'eff-no-detail',
        label: '之後就不用描寫人物的動作和對話，只需要列出一張物品清單',
        isCorrect: false,
        wrongHint: '進到回憶後一樣需要生動的動作與對話細節喔！再想想「開頭就亮出紅傘」有什麼魅力！',
      },
      {
        id: 'eff-strict-rule',
        label: '因為作文比賽規定所有題目都不能用順敘法，只能寫倒敘法',
        isCorrect: false,
        wrongHint: '順敘法和倒敘法各有優點，並不是規定只能用倒敘法喔！想想倒敘法特別擅長營造什麼效果！',
      },
    ],
    explanation: '用紀念物或難忘結果破題，能開門見山聚焦情感、製造懸念，讓讀者立刻被故事吸引！',
  },
  {
    id: 'l08-s4-eff-contrast',
    openingQuote: '「看著運動會合照裡全班哭笑交織的臉龐，誰能想到半小時前我們才剛面臨掉棒危機……」',
    prompt: '像這樣一開頭就先點出「最後的歡笑結果」，再回頭揭開「半小時前的危機」，有什麼寫作妙處？',
    options: [
      {
        id: 'eff-curiosity',
        label: '製造強烈反差與好奇心，讓讀者迫不及待想知道中途怎麼逆轉成功',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'eff-skip-middle',
        label: '只要先寫結果，中間比賽的過程就可以跳過完全不用寫',
        isCorrect: false,
        wrongHint: '倒敘法還是要把中間精彩逆轉的經過寫出來喔！想想開頭先放「反差結果」對讀者有什麼效果！',
      },
      {
        id: 'eff-longer',
        label: '只是為了湊字數，讓文章前面多出一段和內容無關的開場白',
        isCorrect: false,
        wrongHint: '這段開頭緊緊扣住全篇最精彩的反差時刻，不是無關的湊字數喔！再想想它怎麼抓住讀者目光！',
      },
    ],
    explanation: '先亮出結局與危機的反差，能瞬間拉高閱讀張力，讓讀者迫不及待想一探究竟！',
  },
  {
    id: 'l08-s4-eff-echo',
    openingQuote: '「每當放學下起傾盆大雨，我就會撐起陽臺那把紅色折疊傘，想起那位平凡的大俠。」',
    prompt: '倒敘法文章常在結尾再次回到開頭出現的物品（如紅傘），這樣首尾呼應有什麼好處？',
    options: [
      {
        id: 'eff-structure',
        label: '讓時光從回憶平順回到現在，使文章結構完整、感動餘韻更深刻',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'eff-repeat',
        label: '因為作者忘記第一段已經寫過紅傘，不小心在結尾又重複寫一次',
        isCorrect: false,
        wrongHint: '這可不是不小心重複，而是高明作家常用的「首尾呼應」技巧喔！想想它對結構與情感的幫助！',
      },
      {
        id: 'eff-change-topic',
        label: '可以把文章主題突然換成介紹雨傘的製造工廠與價格',
        isCorrect: false,
        wrongHint: '首尾呼應是為了扣緊原本的感動主題，不會突然偏題去介紹工廠價格喔！',
      },
    ],
    explanation: '倒敘法搭配首尾呼應，能讓故事從現在進入回憶再自然回到現在，結構更緊密、情感更有餘韻！',
  },
];

export const STAGE4_METHOD_OPTIONS: readonly [Stage4ClassifyOption, Stage4ClassifyOption] = [
  {
    id: 'chronological',
    label: '順敘法',
    sublabel: '照時間先後從頭一步步往下寫',
  },
  {
    id: 'flashback',
    label: '倒敘法',
    sublabel: '先寫結果或現在畫面，再倒轉回憶經過',
  },
];

export function generateL08Stage4Round(
  rng: MandarinL08RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): L08Stage4Round {
  return generateFreshProcedural<L08Stage4Round>({
    deckKey: 'mandarin-l08-s4-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 20,
    maxHistorySize: 12,
    getSignature: (r) => r.signature,
    generator: () => {
      const [rawTl] = drawFreshItems({
        deckKey: 'mandarin-l08-s4-timeline',
        pool: L08_STAGE4_TIMELINE_RAW,
        getId: (t) => t.id,
        count: 1,
        rng,
      });
      const timelineTask: Stage4TimelineTask = {
        ...rawTl,
        shuffledOptions: shuffleL08OptionsAntiOrigin(rawTl.chronologicalNodes, rng),
      };
      const [classifyTask] = drawFreshItems({
        deckKey: 'mandarin-l08-s4-classify',
        pool: L08_STAGE4_CLASSIFY_BANK,
        getId: (c) => c.id,
        count: 1,
        rng,
      });
      const [rawEff] = drawFreshItems({
        deckKey: 'mandarin-l08-s4-effect',
        pool: L08_STAGE4_EFFECT_BANK,
        getId: (e) => e.id,
        count: 1,
        rng,
      });
      const effectTask: Stage4EffectTask = {
        ...rawEff,
        options: shuffleL08OptionsAntiOrigin(rawEff.options, rng) as [
          Stage4EffectOption,
          Stage4EffectOption,
          Stage4EffectOption,
        ],
      };
      return {
        signature: `${timelineTask.id}|${classifyTask.id}|${effectTask.id}`,
        timelineTask,
        classifyTask,
        effectTask,
      };
    },
  })[0];
}

export function evaluateL08Stage4Timeline(
  task: Stage4TimelineTask,
  selectedNodeId: string | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_node' | 'solved'; feedback: string } {
  if (!selectedNodeId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先對照上方真實時間軸，點選被作者搬到「第一段開頭」的那張情節卡再送出喔！',
    };
  }
  const chosen = task.chronologicalNodes.find((n) => n.id === selectedNodeId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請點選畫面上的情節卡再送出喔！',
    };
  }
  if (chosen.isFlashbackOpening) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `時光機啟動成功！${task.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_node',
    feedback: chosen.wrongHint,
  };
}

export function evaluateL08Stage4Classify(
  task: Stage4ClassifyTask,
  selectedMethod: 'chronological' | 'flashback' | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_method' | 'solved'; feedback: string } {
  if (!selectedMethod) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先讀讀作文開頭，點選「順敘法」或「倒敘法」再按「送出判斷」喔！',
    };
  }
  if (selectedMethod === task.expectedMethod) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `火眼金睛判斷正確！${task.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_method',
    feedback: task.wrongHint,
  };
}

export function evaluateL08Stage4Effect(
  task: Stage4EffectTask,
  selectedOptionId: string | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_option' | 'solved'; feedback: string } {
  if (!selectedOptionId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先點選 1 個你認為最合理的倒敘法寫作好處，再送出喔！',
    };
  }
  const chosen = task.options.find((o) => o.id === selectedOptionId);
  if (!chosen) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '請從 3 張理由卡中點選 1 張再送出喔！',
    };
  }
  if (chosen.isCorrect) {
    return {
      passed: true,
      reasonKey: 'solved',
      feedback: `寫作策略完全精通！${task.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}

/* ============================================================================
 * 第 5 關｜騎樓大俠邏輯挑戰室（動態 5 選 3：因果骨牌 ↔ 矛盾法庭 ＋ 抓錯／排除 ＋ 平凡大俠思辨）
 * ========================================================================== */

export interface L08MythReason {
  readonly id: string;
  readonly text: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface L08MythTask {
  readonly id: string;
  readonly title: string;
  readonly reporterClaim: string;
  readonly expectedVerdict: 'correct' | 'wrong';
  readonly reasons: readonly [L08MythReason, L08MythReason, L08MythReason];
  readonly explanation: string;
}

export interface L08DeductionCard {
  readonly id: string;
  readonly name: string;
  readonly roleTag: string;
  readonly clueA: string;
  readonly clueB: string;
}

export interface L08DeductionTask {
  readonly id: string;
  readonly title: string;
  readonly story: string;
  readonly clues: readonly string[];
  readonly cards: readonly [
    L08DeductionCard,
    L08DeductionCard,
    L08DeductionCard,
    L08DeductionCard,
  ];
  readonly correctCardId: string;
  readonly explanation: string;
}

export interface L08MoralOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly wrongHint: string;
}

export interface L08MoralTask {
  readonly id: string;
  readonly title: string;
  readonly quoteBanner: string;
  readonly scenario: string;
  readonly options: readonly [L08MoralOption, L08MoralOption, L08MoralOption];
  readonly explanation: string;
}

export type L08Stage5ClassicTask =
  | { readonly kind: 'myth'; readonly task: L08MythTask }
  | { readonly kind: 'deduction'; readonly task: L08DeductionTask };

export interface MandarinL08Stage5DynamicRound {
  readonly signature: string;
  readonly newKind: CausalThinkingGameKind;
  readonly classicSlot: ClassicLogicSlot;
  readonly newTask: CausalDominoQuestion | ContradictionCourtQuestion;
  readonly classicTask: L08Stage5ClassicTask;
  readonly moralTask: L08MoralTask;
}

export function buildMandarinL08CausalDomino(
  rng: MandarinL08RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): CausalDominoQuestion {
  const templates = [
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l08-cd-umbrella',
        signature: 'md-l08-cd-umbrella',
        templateId: 'md-l08-cd-umbrella',
        chainBadge: '故事因果骨牌',
        chainTitle: '陽臺上那把神祕的紅色雨傘是怎麼來的？',
        orderedSteps: [
          {
            id: 'u-step-1',
            tag: '故事發展',
            text: '早上忘記帶傘，放學偏偏遇上大雨只好躲在騎樓柱子旁',
          },
          {
            id: 'u-step-2',
            tag: '故事發展',
            text: '躲雨的人陸續離開、天色漸暗，主角獨自一人不知所措',
          },
          {
            id: 'u-step-3',
            tag: '故事發展',
            text: '大姐姐折返回來送上紅色折疊傘，留下「江湖救急，義所當為」',
          },
          {
            id: 'u-step-4',
            tag: '故事發展',
            text: '平安回家把紅傘放上陽臺，晚餐後引起媽媽好奇發問',
          },
        ],
        slotHints: [
          '第 1 步要先交代困在騎樓的原因：為什麼主角沒辦法直接回家呢？',
          '第 2 步承接躲雨畫面：隨著時間過去、旁人離開，主角心情怎麼變化？',
          '第 3 步是扭轉困境的關鍵：誰在主角最慌張時伸出援手送出紅傘？',
          '最後一步才是主角平安到家後，在晚餐時發生的那一幕喔！',
        ],
        summaryText: '忘帶傘遇雨 ➔ 孤單不知所措 ➔ 大姐姐折返贈紅傘 ➔ 陽臺紅傘引出媽媽發問，完整串起前因後果！',
        rng,
      }),
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l08-cd-flashback',
        signature: 'md-l08-cd-flashback',
        templateId: 'md-l08-cd-flashback',
        chainBadge: '寫作結構骨牌',
        chainTitle: '倒敘法文章怎麼一步步抓住讀者的心？',
        orderedSteps: [
          {
            id: 'f-step-1',
            tag: '寫作節奏',
            text: '作者在第一段先寫「陽臺多了一把紅色雨傘」的最新結果',
          },
          {
            id: 'f-step-2',
            tag: '寫作節奏',
            text: '讀者立刻產生「紅傘從哪來？」的好奇心，忍不住往下看',
          },
          {
            id: 'f-step-3',
            tag: '寫作節奏',
            text: '接著倒轉時間描寫騎樓遇雨與大姐姐慢動作送傘的經過',
          },
          {
            id: 'f-step-4',
            tag: '寫作節奏',
            text: '最後呼應開頭的紅傘，深刻傳達對平凡大俠的敬佩與感謝',
          },
        ],
        slotHints: [
          '第 1 步是作者下筆的破題策略：先亮出什麼來吸引目光？',
          '第 2 步承接破題結果：讀者看到第一段後心理產生什麼反應？',
          '第 3 步才是帶著讀者坐時光機回到下午騎樓，揭曉完整故事經過！',
          '最後一步要收束全篇，回到對大俠的感謝與感動喔！',
        ],
        summaryText: '先寫結果破題 ➔ 激起好奇懸念 ➔ 倒轉回憶經過 ➔ 首尾呼應表達感謝，這就是倒敘法的魔力！',
        rng,
      }),
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l08-cd-action-expand',
        signature: 'md-l08-cd-action-expand',
        templateId: 'md-l08-cd-action-expand',
        chainBadge: '擴寫技法骨牌',
        chainTitle: '平淡的「大姐姐借我雨傘」如何變成動人段落？',
        orderedSteps: [
          {
            id: 'a-step-1',
            tag: '擴寫步驟',
            text: '先把「借傘」拆成停步回頭、倒退走回與開包取傘等連續小動作',
          },
          {
            id: 'a-step-2',
            tag: '擴寫步驟',
            text: '加入「像電影慢動作般」與「叭達叭達」等畫面和聲音細節',
          },
          {
            id: 'a-step-3',
            tag: '擴寫步驟',
            text: '再配上「江湖救急，義所當為」的豪氣對話突顯大姐姐個性',
          },
          {
            id: 'a-step-4',
            tag: '擴寫步驟',
            text: '讀者彷彿親眼看見騎樓送傘畫面，深刻感受到平凡大俠的溫暖',
          },
        ],
        slotHints: [
          '第 1 步是擴寫的起點：得先把一個大動作拆成多個連續小動作喔！',
          '第 2 步承接動作拆解：接著替這些動作加上視覺畫面和擬聲詞細節！',
          '第 3 步有了動作與畫面，再加上人物脫口而出的對話，形象就更立體！',
          '最後一步才是這樣擴寫完成後，帶給讀者的身歷其境感受！',
        ],
        summaryText: '拆解連續動作 ➔ 加入畫面與聲音 ➔ 配上豪氣對話 ➔ 讓讀者身歷其境感受溫暖！',
        rng,
      }),
    () =>
      buildShuffledCausalDominoQuestion({
        id: 'md-l08-cd-kindness',
        signature: 'md-l08-cd-kindness',
        templateId: 'md-l08-cd-kindness',
        chainBadge: '善意傳遞骨牌',
        chainTitle: '一把紅色折疊傘如何讓「平凡大俠」精神延續下去？',
        orderedSteps: [
          {
            id: 'k-step-1',
            tag: '善意鏈條',
            text: '陌生大姐姐細心察覺騎樓小學生沒傘淋雨的慌張',
          },
          {
            id: 'k-step-2',
            tag: '善意鏈條',
            text: '她不求回報地主動遞出備用紅傘並豪氣化解尷尬',
          },
          {
            id: 'k-step-3',
            tag: '善意鏈條',
            text: '主角在受助後深受感動，把這份溫暖牢牢記在心裡',
          },
          {
            id: 'k-step-4',
            tag: '善意鏈條',
            text: '未來看見他人有急難時，主角也願意化身為下一個平凡大俠',
          },
        ],
        slotHints: [
          '第 1 步要有細心的起點：大姐姐得先察覺主角的困境喔！',
          '第 2 步察覺困境後，大姐姐立刻做出什麼熱心行動？',
          '第 3 步收到這份不求回報的幫助後，主角心裡產生了什麼感受？',
          '最後一步才是這份感動往未來延續，讓善意繼續傳遞出去！',
        ],
        summaryText: '細心察覺困境 ➔ 主動無私贈傘 ➔ 主角感動銘記 ➔ 未來延續俠義善意！',
        rng,
      }),
  ];

  const entries = templates.map((build, idx) => ({ id: `l08-cd-${idx}`, build }));
  return generateFreshProcedural<CausalDominoQuestion>({
    deckKey: 'mandarin-l08-s5-cd-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 16,
    maxHistorySize: 6,
    getSignature: (q) => q.signature,
    generator: () => {
      const [picked] = drawFreshItems({
        deckKey: 'mandarin-l08-s5-cd-tpl',
        pool: entries,
        getId: (e) => e.id,
        count: 1,
        rng,
      });
      return picked.build();
    },
  })[0];
}

interface UmbrellaSourceWorld {
  broughtOwnUmbrella: boolean;
  momSawRedUmbrella: boolean;
  rainedAtDismissal: boolean;
}

interface SisterActionWorld {
  sisterTurnedBack: boolean;
  saidHeroQuote: boolean;
  pulledFromBackpack: boolean;
}

export function buildMandarinL08ContradictionCourt(
  rng: MandarinL08RngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): ContradictionCourtQuestion {
  const templates = [
    () => {
      const predicates = [
        { id: 'hero_mem', satisfies: (w: UmbrellaSourceWorld) => !w.broughtOwnUmbrella },
        { id: 'rumor_bag', satisfies: (w: UmbrellaSourceWorld) => w.broughtOwnUmbrella },
        { id: 'mom_note', satisfies: (w: UmbrellaSourceWorld) => w.momSawRedUmbrella },
        { id: 'weather_log', satisfies: (w: UmbrellaSourceWorld) => w.rainedAtDismissal },
      ];
      const allWorlds: UmbrellaSourceWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ broughtOwnUmbrella: a, momSawRedUmbrella: b, rainedAtDismissal: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['hero_mem', 'rumor_bag'],
        { broughtOwnUmbrella: false, momSawRedUmbrella: true, rainedAtDismissal: true },
        { broughtOwnUmbrella: true, momSawRedUmbrella: true, rainedAtDismissal: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l08-cc-source',
        signature: 'md-l08-cc-source',
        templateId: 'md-l08-cc-source',
        caseBadge: '騎樓矛盾法庭',
        caseTitle: '主角早上到底有沒有自己帶傘？',
        rawClues: [
          {
            id: 'hero_mem',
            speaker: '主角回憶',
            text: '今天放學我身上完全沒帶雨傘，只好靠著騎樓柱子焦急躲雨。',
            badgeText: '當事人回憶',
          },
          {
            id: 'rumor_bag',
            speaker: '同學誤傳',
            text: '今天早上一進教室，我就親眼看到主角書包裡已經帶著那把紅傘。',
            badgeText: '傳言證詞',
          },
          {
            id: 'mom_note',
            speaker: '媽媽的疑問',
            text: '晚餐後我去陽臺整理時，發現多了一把家裡原本沒有的紅色雨傘。',
            badgeText: '家中紀錄',
          },
          {
            id: 'weather_log',
            speaker: '氣象觀測站',
            text: '今天下午四點放學時段，市區烏雲密布並降下傾盆大雨。',
            badgeText: '氣象紀錄',
          },
        ],
        conflictPair: ['hero_mem', 'rumor_bag'],
        rawReasons: [
          {
            id: 'r-ok',
            text: '一張說主角身上完全沒帶雨傘才受困騎樓，另一張卻說早上書包就已經帶著紅傘，不可能同時成立！',
            isCorrect: true,
          },
          {
            id: 'r-w1',
            text: '因為下午四點一定不會下大雨，所以氣象站的紀錄肯定是寫錯了。',
            isCorrect: false,
          },
          {
            id: 'r-w2',
            text: '因為媽媽晚餐後都在客廳看電視，絕對不可能走去陽臺看到雨傘。',
            isCorrect: false,
          },
        ],
        resolutionSummary: '主角早上並沒有帶傘，陽臺那把紅色折疊傘其實是騎樓大姐姐熱心相贈的！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
    () => {
      const predicates = [
        { id: 'shop_witness', satisfies: (w: SisterActionWorld) => w.sisterTurnedBack },
        { id: 'rumor_walked', satisfies: (w: SisterActionWorld) => !w.sisterTurnedBack },
        { id: 'quote_clue', satisfies: (w: SisterActionWorld) => w.saidHeroQuote },
        { id: 'bag_clue', satisfies: (w: SisterActionWorld) => w.pulledFromBackpack },
      ];
      const allWorlds: SisterActionWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ sisterTurnedBack: a, saidHeroQuote: b, pulledFromBackpack: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['shop_witness', 'rumor_walked'],
        { sisterTurnedBack: true, saidHeroQuote: true, pulledFromBackpack: true },
        { sisterTurnedBack: false, saidHeroQuote: true, pulledFromBackpack: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l08-cc-sister',
        signature: 'md-l08-cc-sister',
        templateId: 'md-l08-cc-sister',
        caseBadge: '騎樓矛盾法庭',
        caseTitle: '大姐姐經過騎樓時到底有沒有停下折返？',
        rawClues: [
          {
            id: 'shop_witness',
            speaker: '騎樓店家目擊',
            text: '大姐姐走過柱子後注意到躲雨的小朋友，特地像慢動作般倒退折返幫忙。',
            badgeText: '目擊證詞',
          },
          {
            id: 'rumor_walked',
            speaker: '路人誤傳',
            text: '大姐姐撐著傘一路頭也不回地快步直奔回家，連停下來都沒有。',
            badgeText: '路人傳言',
          },
          {
            id: 'quote_clue',
            speaker: '對話紀錄',
            text: '遞出紅傘時，她笑著脫口說出「江湖救急，義所當為」便踩水花離開。',
            badgeText: '現場對話',
          },
          {
            id: 'bag_clue',
            speaker: '物品線索',
            text: '那把紅色折疊傘是她打開隨身背包拿出來的備用傘。',
            badgeText: '物品細節',
          },
        ],
        conflictPair: ['shop_witness', 'rumor_walked'],
        rawReasons: [
          {
            id: 'r-ok',
            text: '一張說她特地倒退折返幫忙小朋友，另一張卻說她頭也不回快步直奔回家，兩者互相打架！',
            isCorrect: true,
          },
          {
            id: 'r-w1',
            text: '因為背包裡只能裝書本，不可能放得下一把輕巧的折疊傘。',
            isCorrect: false,
          },
          {
            id: 'r-w2',
            text: '因為下雨天在騎樓講話聲音太小，主角一定聽不見她說了什麼。',
            isCorrect: false,
          },
        ],
        resolutionSummary: '大姐姐細心察覺主角的慌張，特地倒退回來借出備用紅傘，才成為主角心中最帥氣的平凡大俠！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
    () => {
      interface LeaveRewardWorld {
        askedForMoney: boolean;
        steppedInPuddles: boolean;
        leftNameAndPhone: boolean;
      }
      const predicates = [
        { id: 'free_help', satisfies: (w: LeaveRewardWorld) => !w.askedForMoney },
        { id: 'fee_claim', satisfies: (w: LeaveRewardWorld) => w.askedForMoney },
        { id: 'puddle_sound', satisfies: (w: LeaveRewardWorld) => w.steppedInPuddles },
        { id: 'no_contact', satisfies: (w: LeaveRewardWorld) => !w.leftNameAndPhone },
      ];
      const allWorlds: LeaveRewardWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ askedForMoney: a, steppedInPuddles: b, leftNameAndPhone: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['free_help', 'fee_claim'],
        { askedForMoney: false, steppedInPuddles: true, leftNameAndPhone: false },
        { askedForMoney: true, steppedInPuddles: true, leftNameAndPhone: false },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l08-cc-reward',
        signature: 'md-l08-cc-reward',
        templateId: 'md-l08-cc-reward',
        caseBadge: '騎樓矛盾法庭',
        caseTitle: '大姐姐借出紅傘時到底有沒有收租金？',
        rawClues: [
          {
            id: 'free_help',
            speaker: '主角日記',
            text: '大姐姐免費把紅色折疊傘借給我，說完「江湖救急，義所當為」就走進雨中，半毛錢也沒收。',
            badgeText: '當事人紀錄',
          },
          {
            id: 'fee_claim',
            speaker: '街坊傳聞',
            text: '大姐姐借出紅傘前先向主角收了押金和雨傘租金，才願意把傘交給他。',
            badgeText: '街坊說法',
          },
          {
            id: 'puddle_sound',
            speaker: '現場聲景',
            text: '離去時她踩過馬路積水，發出「叭達叭達」濺起水花的腳步聲。',
            badgeText: '現場觀察',
          },
          {
            id: 'no_contact',
            speaker: '家人確認',
            text: '紅傘傘柄上沒有寫姓名或聯絡電話，主角也不知道大姐姐住在哪裡。',
            badgeText: '家中紀錄',
          },
        ],
        conflictPair: ['free_help', 'fee_claim'],
        rawReasons: [
          {
            id: 'r-ok',
            text: '一張說大姐姐免費贈傘、半毛錢也沒收，另一張卻說她先收了押金和租金才交傘，兩者直接互相衝突！',
            isCorrect: true,
          },
          {
            id: 'r-w1',
            text: '因為雨傘傘柄上一定會刻著電話號碼，所以家人確認的紀錄一定不正確。',
            isCorrect: false,
          },
          {
            id: 'r-w2',
            text: '因為下雨天馬路上不會有積水，所以不可能出現踩水花的聲音。',
            isCorrect: false,
          },
        ],
        resolutionSummary: '大姐姐是出於不求回報的俠義善意才把紅傘借給主角，根本沒有收押金或租金！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
    () => {
      interface NarrativeOrderWorld {
        startsAtDinner: boolean;
        momAskedQuestion: boolean;
        rainedAfterSchool: boolean;
      }
      const predicates = [
        { id: 'text_opening', satisfies: (w: NarrativeOrderWorld) => w.startsAtDinner },
        { id: 'note_opening', satisfies: (w: NarrativeOrderWorld) => !w.startsAtDinner },
        { id: 'mom_clue', satisfies: (w: NarrativeOrderWorld) => w.momAskedQuestion },
        { id: 'rain_clue', satisfies: (w: NarrativeOrderWorld) => w.rainedAfterSchool },
      ];
      const allWorlds: NarrativeOrderWorld[] = [];
      for (const a of [false, true]) {
        for (const b of [false, true]) {
          for (const c of [false, true]) {
            allWorlds.push({ startsAtDinner: a, momAskedQuestion: b, rainedAfterSchool: c });
          }
        }
      }
      const witnessCheck = verifyUniqueContradictionWitness(
        predicates,
        ['text_opening', 'note_opening'],
        { startsAtDinner: true, momAskedQuestion: true, rainedAfterSchool: true },
        { startsAtDinner: false, momAskedQuestion: true, rainedAfterSchool: true },
        allWorlds
      );

      return buildShuffledContradictionQuestion({
        id: 'md-l08-cc-opening',
        signature: 'md-l08-cc-opening',
        templateId: 'md-l08-cc-opening',
        caseBadge: '騎樓矛盾法庭',
        caseTitle: '課文第一段到底是從哪一個時間點寫起？',
        rawClues: [
          {
            id: 'text_opening',
            speaker: '課文原文',
            text: '《平凡的大俠》第一段採用倒敘法，先從晚餐後陽臺多出紅傘的畫面寫起。',
            badgeText: '課文紀錄',
          },
          {
            id: 'note_opening',
            speaker: '同學筆記',
            text: '《平凡的大俠》第一段是照順敘法，從早上主角起床吃早餐、忘了帶傘開始寫起。',
            badgeText: '筆記紀錄',
          },
          {
            id: 'mom_clue',
            speaker: '對話觀察',
            text: '媽媽在陽臺看見紅色雨傘後好奇發問，引出主角對下午大雨的回憶。',
            badgeText: '情節觀察',
          },
          {
            id: 'rain_clue',
            speaker: '天氣紀錄',
            text: '主角是在下午放學時段遇見烏雲密布與滂沱大雨，才躲進騎樓柱子旁。',
            badgeText: '事件背景',
          },
        ],
        conflictPair: ['text_opening', 'note_opening'],
        rawReasons: [
          {
            id: 'r-ok',
            text: '一張指出第一段用倒敘法從晚餐後陽臺紅傘破題，另一張卻說第一段從早上起床順敘寫起，兩者不可能同時成立！',
            isCorrect: true,
          },
          {
            id: 'r-w1',
            text: '因為放學時間不可能下大雨，所以天氣紀錄一定是虛構的。',
            isCorrect: false,
          },
          {
            id: 'r-w2',
            text: '因為媽媽不會去陽臺看雨傘，所以對話觀察的線索有問題。',
            isCorrect: false,
          },
        ],
        resolutionSummary: '課文確實用倒敘法從晚餐後陽臺的紅色雨傘起頭，製造懸念後再倒轉回憶放學遇雨經過！',
        witnessVerified: witnessCheck.valid,
        rng,
      });
    },
  ];

  const entries = templates.map((build, idx) => ({ id: `l08-cc-${idx}`, build }));
  return generateFreshProcedural<ContradictionCourtQuestion>({
    deckKey: 'mandarin-l08-s5-cc-round',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 16,
    maxHistorySize: 6,
    getSignature: (q) => q.signature,
    generator: () => {
      const [picked] = drawFreshItems({
        deckKey: 'mandarin-l08-s5-cc-tpl',
        pool: entries,
        getId: (e) => e.id,
        count: 1,
        rng,
      });
      return picked.build();
    },
  })[0];
}

const L08_STAGE5_MYTH_BANK: readonly L08MythTask[] = [
  {
    id: 'l08-s5-myth-order',
    title: '作文小記者抓錯偵探',
    reporterClaim:
      '菜鳥小記者報導：「《平凡的大俠》是從早上出門忘帶傘開始照時間順序寫，屬於標準順敘法！」',
    expectedVerdict: 'wrong',
    reasons: [
      {
        id: 'm-ok',
        text: '寫錯了！課文先寫「晚餐後媽媽看到陽臺多了一把紅傘」，再倒轉回憶下午遇雨經過，是標準的倒敘法！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'm-w1',
        text: '寫錯了！因為課文裡根本沒有下雨，大姐姐借的是遮陽帽不是紅傘。',
        isCorrect: false,
        wrongHint: '課文確實是放學下大雨借紅傘喔！想想看小記者把哪一種「寫作順序」講反了！',
      },
      {
        id: 'm-w2',
        text: '寫對了！所有記敘文都一定要從早上起床開始照順序寫。',
        isCorrect: false,
        wrongHint: '回想《平凡的大俠》第一段是先寫「早上」還是先寫「晚餐後的陽臺」呢？',
      },
    ],
    explanation: '課文以「晚餐後陽臺多出紅傘」破題再倒轉回憶放學遇雨，是為了製造懸念的倒敘法！',
  },
  {
    id: 'l08-s5-myth-hero',
    title: '大俠精神抓錯偵探',
    reporterClaim:
      '菜鳥小記者報導：「要成為課文裡的『平凡大俠』，一定要會飛簷走壁的武功，普通小學生根本做不到！」',
    expectedVerdict: 'wrong',
    reasons: [
      {
        id: 'h-ok',
        text: '寫錯了！大姐姐只是普通路人，平凡大俠靠的是細心觀察與熱心助人，每個人在日常都能做到！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'h-w1',
        text: '寫錯了！因為必須同時隨身帶十把雨傘才算大俠。',
        isCorrect: false,
        wrongHint: '不用帶十把傘啦！想想看大姐姐為什麼被稱為「平凡的」大俠？',
      },
      {
        id: 'h-w2',
        text: '寫對了！只有電影裡穿著披風的超人才能當大俠。',
        isCorrect: false,
        wrongHint: '課文題目特別寫了「平凡的」大俠，代表日常裡願意伸出援手的普通人就是大俠喔！',
      },
    ],
    explanation: '不用超能力或武功，願意在別人需要時細心伸出援手的普通人，就是最帥氣的平凡大俠！',
  },
  {
    id: 'l08-s5-myth-expand',
    title: '擴寫技法抓錯偵探',
    reporterClaim:
      '菜鳥小記者報導：「把句子擴寫變精彩最好的方法，就是在後面一直加上跟人物動作無關的店面營業時間和菜價！」',
    expectedVerdict: 'wrong',
    reasons: [
      {
        id: 'ex-ok',
        text: '寫錯了！擴寫要拆解人物的眼神、腳步、手部動作與聲音細節，加入無關的離題資訊只會讓文章失焦！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'ex-w1',
        text: '寫錯了！因為文章只要越短越好，完全不需要任何動作描寫。',
        isCorrect: false,
        wrongHint: '適當的動作擴寫能讓故事像電影慢動作一樣生動喔！想想看小記者加錯了哪一種內容！',
      },
      {
        id: 'ex-w2',
        text: '寫對了！只要字數變長，管它跟故事有沒有關係都能讓文章變生動。',
        isCorrect: false,
        wrongHint: '加上跟主角動作無關的菜價或營業時間只是離題雜訊喔！想想真正有效的擴寫要寫什麼！',
      },
    ],
    explanation: '好的擴寫就像電影慢動作分鏡，要聚焦連續動作、神情與聲音細節，避開無關雜訊！',
  },
  {
    id: 'l08-s5-myth-sound',
    title: '雨天擬聲詞抓錯偵探',
    reporterClaim:
      '菜鳥小記者報導：「課文裡大姐姐踩著馬路積水離去時，腳步踩起水花發出的聲音被形容成『轟隆轟隆』！」',
    expectedVerdict: 'wrong',
    reasons: [
      {
        id: 'sd-ok',
        text: '寫錯了！「轟隆轟隆」是天空打雷的巨響，課文描寫大姐姐踩過水窪的腳步聲是「叭達叭達」！',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'sd-w1',
        text: '寫錯了！因為大姐姐送完紅傘後直接坐太空船飛走，沒有走路。',
        isCorrect: false,
        wrongHint: '大姐姐確實是踩著積水走進雨裡離去的喔！比對一下「雷聲」和「踩水聲」的擬聲詞差別！',
      },
      {
        id: 'sd-w2',
        text: '寫對了！所有跟下雨天有關的聲音都可以通通寫成「轟隆轟隆」。',
        isCorrect: false,
        wrongHint: '打雷聲、大雨聲和鞋子踩水花的聲音聽起來完全不同喔！再確認一次課文用的擬聲詞！',
      },
    ],
    explanation: '「叭達叭達」傳神描寫踩踏水花的腳步聲，「轟隆轟隆」則是低沉震撼的打雷聲，不能混用喔！',
  },
];

const L08_STAGE5_DEDUCTION_BANK: readonly L08DeductionTask[] = [
  {
    id: 'l08-s5-ded-hero',
    title: '雨天騎樓人物線索推理',
    story: '對照 3 條故事線索，先「標記排除」不符合的角色卡，再點「選為真身」鎖定人物！',
    clues: [
      '線索 1：這個人並不是主角家裡的成員',
      '線索 2：當天放學時，她隨身帶著不只一把雨傘',
      '線索 3：她說出「江湖救急，義所當為」後便踩水花離去',
    ],
    cards: [
      {
        id: 'sister',
        name: '撐傘的大姐姐',
        roleTag: '平凡大俠',
        clueA: '自己撐深藍傘，背包裡還有備用紅傘',
        clueB: '主動折返贈傘並說出江湖台詞後離去',
      },
      {
        id: 'mom',
        name: '主角的媽媽',
        roleTag: '家中長輩',
        clueA: '晚餐後發現陽臺多了一把陌生紅傘',
        clueB: '好奇發問引出整段騎樓回憶',
      },
      {
        id: 'boy',
        name: '躲雨的主角',
        roleTag: '四年級學生',
        clueA: '當天早上忘記帶傘，傍晚受困在騎樓柱子旁',
        clueB: '收到紅傘後深深記住大姐姐的帥氣背影',
      },
      {
        id: 'passerby',
        name: '其他躲雨的路人',
        roleTag: '騎樓路人',
        clueA: '原本也在騎樓一起躲雨',
        clueB: '雨勢稍緩或家人來接後便陸續離開',
      },
    ],
    correctCardId: 'sister',
    explanation: '不是家人、隨身帶備用紅傘、並豪氣說出「江湖救急，義所當為」的正是撐傘的大姐姐！',
  },
  {
    id: 'l08-s5-ded-item',
    title: '關鍵故事線索物推理',
    story: '騎樓與家中出現了 4 件重要物品，請用 3 條線索逐一排除，找出串起全篇倒敘法的核心主角物品！',
    clues: [
      '線索 1：它原本放在大姐姐的隨身背包裡',
      '線索 2：它幫助沒帶傘的主角平安走回家',
      '線索 3：晚餐後出現在陽臺上，讓媽媽忍不住開口發問',
    ],
    cards: [
      {
        id: 'red-umbrella',
        name: '紅色折疊傘',
        roleTag: '貫穿全篇',
        clueA: '大姐姐從背包拿出來相贈的備用傘',
        clueB: '出現在第一段陽臺上，啟動倒敘回憶',
      },
      {
        id: 'blue-umbrella',
        name: '大姐姐的深藍雨傘',
        roleTag: '大姐姐自用',
        clueA: '大姐姐自己一路撐著走進雨裡',
        clueB: '並沒有留在主角家陽臺上',
      },
      {
        id: 'backpack',
        name: '主角的書包',
        roleTag: '上學裝備',
        clueA: '主角一直背在肩上躲雨',
        clueB: '裡面忘記放雨傘，也不是大姐姐送的',
      },
      {
        id: 'pillar',
        name: '騎樓磁磚柱子',
        roleTag: '躲雨地點',
        clueA: '主角靠在柱子旁躲避斜吹的雨水',
        clueB: '固定在騎樓裡，不會出現在家中陽臺',
      },
    ],
    correctCardId: 'red-umbrella',
    explanation: '從大姐姐背包取出、陪主角回家、又在開頭陽臺引發媽媽疑問的，正是那把「紅色折疊傘」！',
  },
  {
    id: 'l08-s5-ded-scene',
    title: '寫作時間點線索推理',
    story: '課文裡有 4 個重要時刻，請用 3 條線索逐一排除，找出作者放進第一段用來製造懸念的倒敘破題時刻！',
    clues: [
      '線索 1：這件事發生在全天 4 個時刻裡的最後一個',
      '線索 2：發生地點在主角家中的陽臺，而不是馬路騎樓',
      '線索 3：它出現在文章開頭第一段，引發整段回憶',
    ],
    cards: [
      {
        id: 'dinner-balcony',
        name: '晚餐後的陽臺發問',
        roleTag: '倒敘起點',
        clueA: '全天時間最晚，發生地點在家中陽臺',
        clueB: '放在文章第一段，瞬間拋出紅傘從哪來的懸念',
      },
      {
        id: 'morning-rush',
        name: '早上匆忙出門',
        roleTag: '事件起因',
        clueA: '全天最早發生，忘了把傘裝進書包',
        clueB: '不在陽臺發生，也不是課文第一段畫面',
      },
      {
        id: 'rain-pillar',
        name: '放學騎樓遇大雨',
        roleTag: '困境經過',
        clueA: '發生在馬路旁的騎樓柱子邊',
        clueB: '屬於倒轉進入回憶後的中段情節',
      },
      {
        id: 'sister-gift',
        name: '大姐姐折返送傘',
        roleTag: '溫暖高潮',
        clueA: '發生在傍晚傾盆大雨的騎樓前',
        clueB: '是回憶裡最感人的轉折，不是家中陽臺畫面',
      },
    ],
    correctCardId: 'dinner-balcony',
    explanation: '時間最晚、在家中陽臺發生、卻被搬到第一段破題的，正是「晚餐後的陽臺發問」！',
  },
  {
    id: 'l08-s5-ded-word',
    title: '關鍵語詞偵探排除推理',
    story: '本課有 4 個精彩語詞，請依據 3 條語意線索逐一排除，找出真正符合所有條件的語詞卡！',
    clues: [
      '線索 1：這個語詞用來描寫「人說話的樣子」，不是描寫天氣',
      '線索 2：它帶有「不假思索、立刻自然說出來」的意思',
      '線索 3：課文用它形容大姐姐帥氣說出「江湖救急，義所當為」',
    ],
    cards: [
      {
        id: 'tuokou-word',
        name: '脫口而出',
        roleTag: '說話神態',
        clueA: '形容話語不加思索直接隨口說出',
        clueB: '正是描寫大姐姐說出江湖台詞的直爽語氣',
      },
      {
        id: 'wuyun-word',
        name: '烏雲密布',
        roleTag: '天氣景象',
        clueA: '描寫天空堆滿厚重黑雲、快下雨的樣子',
        clueB: '用來形容天色，不是形容人說話',
      },
      {
        id: 'buzhi-word',
        name: '不知所措',
        roleTag: '焦急神態',
        clueA: '形容慌張到不知道該怎麼辦才好',
        clueB: '用來形容受困騎樓的主角，不是大姐姐說話',
      },
      {
        id: 'bada-word',
        name: '叭達叭達',
        roleTag: '擬聲詞',
        clueA: '模擬鞋子踩過積水濺起水花的聲響',
        clueB: '描寫腳步聲，不是描寫人說話的態度',
      },
    ],
    correctCardId: 'tuokou-word',
    explanation: '描寫人說話、不假思索立刻說出、又用來形容大姐姐帥氣台詞的正是「脫口而出」！',
  },
];

const L08_STAGE5_MORAL_BANK: readonly L08MoralTask[] = [
  {
    id: 'l08-s5-moral-rain',
    title: '平凡大俠品德思辨・校園雨天篇',
    quoteBanner: '「江湖救急，義所當為」——在安全前提下熱心伸出援手！',
    scenario:
      '放學突然下起傾盆大雨，同班同學小凱沒帶傘、急得快哭了。你書包剛好有一件輕便雨衣和一把傘，哪一種做法最像「平凡的大俠」？',
    options: [
      {
        id: 'm-ok',
        label: '主動把多的輕便雨衣借給小凱，或陪他在警衛室旁一起聯絡家人再安全回家',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'm-w1',
        label: '嘲笑他早上出門怎麼這麼粗心忘帶傘，自己撐著傘快步跑走',
        isCorrect: false,
        wrongHint: '遇到同學焦急時嘲笑對方會讓他更難過喔！想想看大姐姐當時怎麼溫暖化解主角的慌張！',
      },
      {
        id: 'm-w2',
        label: '為了展現講義氣，拉著小凱兩個人完全不撐傘直接衝進雷雨裡狂奔',
        isCorrect: false,
        wrongHint: '幫助別人也要兼顧安全與健康喔！你有多的雨衣和傘，怎麼做才既熱心又安全呢？',
      },
    ],
    explanation: '在安全與力所能及的範圍內，真誠體貼地分享雨具或協助聯繫大人，就是最帥氣的平凡大俠！',
  },
  {
    id: 'l08-s5-moral-books',
    title: '平凡大俠品德思辨・走廊互助篇',
    quoteBanner: '「不求回報的細心善意，能讓平凡的日子閃閃發光！」',
    scenario:
      '下課時，你在樓梯轉角看見一年級小妹妹抱著一疊作業本滑倒，本子散落滿地。哪一種做法最符合平凡大俠精神？',
    options: [
      {
        id: 'b-ok',
        label: '立刻停下腳步先確認妹妹有沒有受傷，再一起把作業本撿齊並陪她送進教室',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'b-w1',
        label: '先站在旁邊拍照發給大家看，等老師經過再請老師來處理',
        isCorrect: false,
        wrongHint: '小妹妹跌倒正緊張需要幫忙，先關心她有沒有受傷並伸手幫忙才溫暖喔！',
      },
      {
        id: 'b-w2',
        label: '答應幫她撿作業本，但要求妹妹把明天營養午餐的布丁送給你當謝禮',
        isCorrect: false,
        wrongHint: '回想雨天送紅傘的大姐姐：真正的俠義是「義所當為」、不求回報的善意喔！',
      },
    ],
    explanation: '主動停步關心傷勢、幫忙撿拾並護送到教室，不需要轟轟烈烈，細心助人就是日常大俠！',
  },
  {
    id: 'l08-s5-moral-elder',
    title: '平凡大俠品德思辨・社區安全助人篇',
    quoteBanner: '「江湖救急，義所當為」——熱心也要懂安全！',
    scenario:
      '過完馬路走到騎樓下，看到一位提滿重物的老爺爺水果滾了一地，有幾顆滾到快車道邊緣。怎麼幫忙最恰當？',
    options: [
      {
        id: 'e-ok',
        label: '先幫忙撿起安全範圍內騎樓與人行道上的水果，並提醒大人或等紅燈安全時再處理車道邊的物品',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'e-w1',
        label: '眼睛都不看左右來車，直接衝進快車道中央去追滾遠的蘋果',
        isCorrect: false,
        wrongHint: '衝進快車道非常危險！幫助別人一定要以「自身安全」為最高前提喔！',
      },
      {
        id: 'e-w2',
        label: '假裝沒看到水果滾到自己腳邊，繞開直接低頭走掉',
        isCorrect: false,
        wrongHint: '安全範圍內就在腳邊的水果，順手彎腰幫老爺爺撿起來其實舉手之勞就能幫大忙喔！',
      },
    ],
    explanation: '真正的平凡大俠不只熱心，更懂得保護自己安全：先處理安全範圍並善用大人協助，既勇敢又有智慧！',
  },
  {
    id: 'l08-s5-moral-newstudent',
    title: '平凡大俠品德思辨・轉學生適應篇',
    quoteBanner: '「細心察覺旁人的不知所措，主動伸手最溫暖！」',
    scenario:
      '班上新來的轉學生小澄第一天上課，午餐打菜時站在教室角落緊張得不知所措。哪一種做法最像平凡大俠？',
    options: [
      {
        id: 'n-ok',
        label: '笑著上前自我介紹，帶他熟悉打菜動線並邀請他一起坐下來吃午餐',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'n-w1',
        label: '覺得反正過幾天他自己就會習慣，繼續和原本的朋友聊天完全不理會',
        isCorrect: false,
        wrongHint: '剛到陌生環境難免孤單慌張，主動釋出善意就像大姐姐回頭遞傘一樣能瞬間暖化人心喔！',
      },
      {
        id: 'n-w2',
        label: '大聲在全班面前指著他笑說「你怎麼連排隊都不會」',
        isCorrect: false,
        wrongHint: '這樣會讓新同學更尷尬害怕喔！試著用友善體貼的語氣幫他化解緊張！',
      },
    ],
    explanation: '細心看見新同學的緊張並主動陪伴指引，不需要驚天動地，一句友善邀請就是最棒的俠義！',
  },
  {
    id: 'l08-s5-moral-library',
    title: '平凡大俠品德思辨・圖書館互助篇',
    quoteBanner: '「舉手之勞的貼心幫忙，讓公共空間更友善！」',
    scenario:
      '在學校圖書館還書時，你看見坐輪椅的同學想拿高處書架上的一本故事書，卻怎麼伸手都差一點點。怎麼做最合適？',
    options: [
      {
        id: 'l-ok',
        label: '先禮貌詢問「需要我幫忙拿這本書嗎？」，得到同意後細心把書雙手遞給他',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'l-w1',
        label: '什麼話都沒說就直接搶著把整排書全部搬下來塞到他腿上',
        isCorrect: false,
        wrongHint: '熱心幫忙也要尊重對方的意願與需求喔！先禮貌詢問需要哪一本會更貼心！',
      },
      {
        id: 'l-w2',
        label: '心想反正書太高拿不到就算了，假裝沒看見轉身離開',
        isCorrect: false,
        wrongHint: '對你來說只要踮個腳尖或請館員協助就能幫上大忙，主動詢問能讓同學好感動喔！',
      },
    ],
    explanation: '先禮貌詢問需求再溫柔協助，把尊重放進善意裡，就是最成熟體貼的平凡大俠！',
  },
  {
    id: 'l08-s5-moral-pencil',
    title: '平凡大俠品德思辨・考前急難篇',
    quoteBanner: '「江湖救急，義所當為」——化解同學的燃眉之急！',
    scenario:
      '期中考鈴聲快響了，鄰座同學才發現鉛筆盒忘在安親班，焦急得滿頭大汗。你鉛筆盒裡有三支削好的鉛筆和兩塊橡皮擦，怎麼做最好？',
    options: [
      {
        id: 'p-ok',
        label: '大方遞出一支鉛筆和一塊橡皮擦，笑著安慰他「別緊張，快收下安心考試！」',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'p-w1',
        label: '把筆藏起來，說「誰叫你昨天不整理書包，自己想辦法」',
        isCorrect: false,
        wrongHint: '考前忘帶文具已經夠緊張了，伸出援手借出多餘文具就能幫他順利應考喔！',
      },
      {
        id: 'p-w2',
        label: '說要借他鉛筆，但條件是考試時要把最後一大題答案偷寫給你看',
        isCorrect: false,
        wrongHint: '考試作弊違反誠實原則，也不是不求回報的俠義精神喔！找找最光明正大的助人方式！',
      },
    ],
    explanation: '慷慨分享備用文具並給予溫暖鼓勵，不求回報、守住正直，就是教室裡的平凡大俠！',
  },
];

export function generateMandarinL08Stage5Round(
  rng: MandarinL08RngFn = Math.random,
  options: CausalStage5PoolOptions = {}
): MandarinL08Stage5DynamicRound {
  const { newKind, classicSlot } = pickNextCausalPoolKinds(rng, options);

  const newTask =
    newKind === 'causal_domino'
      ? buildMandarinL08CausalDomino(rng, options.prevSignatures)
      : buildMandarinL08ContradictionCourt(rng, options.prevSignatures);

  const classicTask: L08Stage5ClassicTask =
    classicSlot === 'detective'
      ? (() => {
          const [picked] = drawFreshItems({
            deckKey: 'mandarin-l08-s5-myth',
            pool: L08_STAGE5_MYTH_BANK,
            getId: (m) => m.id,
            count: 1,
            rng,
          });
          return {
            kind: 'myth',
            task: {
              ...picked,
              reasons: shuffleL08OptionsAntiOrigin(picked.reasons, rng) as [
                L08MythReason,
                L08MythReason,
                L08MythReason,
              ],
            },
          };
        })()
      : (() => {
          const [picked] = drawFreshItems({
            deckKey: 'mandarin-l08-s5-deduction',
            pool: L08_STAGE5_DEDUCTION_BANK,
            getId: (d) => d.id,
            count: 1,
            rng,
          });
          return {
            kind: 'deduction',
            task: {
              ...picked,
              cards: shuffleL08OptionsAntiOrigin(picked.cards, rng) as [
                L08DeductionCard,
                L08DeductionCard,
                L08DeductionCard,
                L08DeductionCard,
              ],
            },
          };
        })();

  const [pickedMoral] = drawFreshItems({
    deckKey: 'mandarin-l08-s5-moral',
    pool: L08_STAGE5_MORAL_BANK,
    getId: (m) => m.id,
    count: 1,
    rng,
  });
  const moralTask: L08MoralTask = {
    ...pickedMoral,
    options: shuffleL08OptionsAntiOrigin(pickedMoral.options, rng) as [
      L08MoralOption,
      L08MoralOption,
      L08MoralOption,
    ],
  };

  return {
    signature: `${newTask.signature}|${classicTask.task.id}|${moralTask.id}`,
    newKind,
    classicSlot,
    newTask,
    classicTask,
    moralTask,
  };
}

export function evaluateL08Stage5Myth(
  task: L08MythTask,
  verdict: 'correct' | 'wrong' | null,
  reasonId: string | null
): { passed: boolean; reasonKey: 'incomplete' | 'wrong_verdict' | 'wrong_reason' | 'solved'; feedback: string } {
  if (!verdict || !reasonId) {
    return {
      passed: false,
      reasonKey: 'incomplete',
      feedback: '請先判斷小記者的說法「寫對了／寫錯了」，再點選 1 個理由送出喔！',
    };
  }
  if (verdict !== task.expectedVerdict) {
    return {
      passed: false,
      reasonKey: 'wrong_verdict',
      feedback: '再仔細讀一次小記者的報導！對照《平凡的大俠》課文，這句說法其實有破綻喔！',
    };
  }
  const chosen = task.reasons.find((r) => r.id === reasonId);
  if (!chosen || !chosen.isCorrect) {
    return {
      passed: false,
      reasonKey: 'wrong_reason',
      feedback:
        chosen?.wrongHint ||
        '你抓出記者寫錯囉！再比對 3 個理由，選出真正符合課文內容的那一句！',
    };
  }
  return {
    passed: true,
    reasonKey: 'solved',
    feedback: `抓錯偵探大成功！${task.explanation}`,
  };
}

export function evaluateL08Stage5Deduction(
  task: L08DeductionTask,
  selectedCardId: string | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_card' | 'solved'; feedback: string } {
  if (!selectedCardId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先對照 3 條線索（可用「標記排除」灰化不合卡片），再點「選為真身」送出喔！',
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
    feedback: `「${picked?.name ?? '這張卡'}」沒有同時吻合上面 3 條線索喔！試著先把它「標記排除」，再檢查看看其他卡片！`,
  };
}

export function evaluateL08Stage5Moral(
  task: L08MoralTask,
  selectedOptionId: string | null
): { passed: boolean; reasonKey: 'empty' | 'wrong_option' | 'solved'; feedback: string } {
  if (!selectedOptionId) {
    return {
      passed: false,
      reasonKey: 'empty',
      feedback: '先讀完生活情境，點選你認為最像「平凡大俠」的做法再送出喔！',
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
      feedback: `品德思辨滿分！${task.explanation}`,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_option',
    feedback: chosen.wrongHint,
  };
}
