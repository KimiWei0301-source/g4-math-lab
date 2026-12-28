/**
 * 翰林四下國語第 6 課《阿公的祕密》（記敘文・客家油桐花與擂茶）純邏輯引擎
 * - 零 React 依賴、零語音依賴、零紅叉字元、零斜線數字
 * - 所有 drawFreshItems 皆指定 semesterId: 'g4s2'，並嚴格滿足各題池 >= 2 倍單輪抽題數（相鄰 2 輪 0 重複）
 * - 統一答錯回饋：第一次答錯絕不揭曉正確答案、提供溫和針對性線索；所有選項副標保持中性不破梗
 * - 第 5 關直接復用 CausalDominoGame 與 ContradictionCourtGame（雙見證世界唯一衝突對驗證＋中性標籤防破梗）
 */

import {
  buildShuffledCausalDominoQuestion,
  buildShuffledContradictionQuestion,
  pickNextCausalPoolKinds,
  verifyUniqueContradictionWitness,
  type CausalDominoQuestion,
  type CausalDominoStep,
  type CausalStage5PoolOptions,
  type CausalThinkingGameKind,
  type ContradictionClue,
  type ContradictionCourtQuestion,
  type ContradictionReason,
} from '../../components/thinking/thinkingGamesEngine';
import { drawFreshItems } from '../../utils/antiRepeatDeck';
import type { Mandarin4bL06MisconceptionTag } from './data/misconceptions';

export type Mandarin4bL06RngFn = () => number;

const G4S2_SEMESTER_ID = 'g4s2' as const;

/* ============================================================================
 * 通用工具：防原序洗牌與評估結果型別
 * ========================================================================== */

export function shuffleWithoutOriginalOrder<T>(
  items: readonly T[],
  rng: Mandarin4bL06RngFn = Math.random,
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

export interface Mandarin4bL06EvalResult {
  passed: boolean;
  feedback: string;
  misconceptionTag?: Mandarin4bL06MisconceptionTag;
}

/* ============================================================================
 * 第 1 關｜形近字＆多音字山林站（17 題庫，每輪抽 4 題：形近 2 ＋ 部件 1 ＋ 多音 1）
 * ========================================================================== */

export type L06Stage1Category = 'similar_char' | 'component_radical' | 'polyphone';

export interface L06Stage1Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L06Stage1Task {
  id: string;
  category: L06Stage1Category;
  categoryBadge: string;
  pairChip: string;
  prompt: string;
  sentenceBefore: string;
  blankLabel: string;
  sentenceAfter: string;
  options: L06Stage1Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL06MisconceptionTag;
}

const STAGE1_SIMILAR_CHAR_POOL: readonly L06Stage1Task[] = [
  {
    id: 'l06-s1-sim-mi-secret',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '祕・密・蜜',
    prompt: '形容阿公暫時保留、先不說破的溫馨驚喜，空格該填入哪一個字？',
    sentenceBefore: '阿公笑瞇瞇地賣關子，說山上藏著一個等花開才揭曉的',
    blankLabel: '？',
    sentenceAfter: '密。',
    options: [
      {
        id: 'mi_secret',
        label: '祕',
        subLabel: '禾部・左禾右必',
        wrongHint: '',
      },
      {
        id: 'mi_dense',
        label: '密',
        subLabel: '宀部・下為山',
        wrongHint: '「密」字本身已經出現在空格後面囉！前一個字常用來表達不公開、神祕，部首是「禾」部喔！',
      },
      {
        id: 'mi_honey',
        label: '蜜',
        subLabel: '虫部・下為虫',
        wrongHint: '「蜜」下面是「虫」部，和蜂「蜜」、甜「蜜」有關；這裡要找跟神祕、不輕易公開有關的字喔！',
      },
    ],
    correctOptionId: 'mi_secret',
    explanation: '「祕」是禾部，與後方的「密」組成「祕密」，用來形容阿公精心保密的驚喜！',
    misconceptionTag: 'l06_s1_similar_char',
  },
  {
    id: 'l06-s1-sim-tong-tree',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '桐・銅・洞',
    prompt: '描寫春天在客家山坡綻放如雪的樹木花朵，空格該選哪一個字？',
    sentenceBefore: '暖春四、五月時，山坡上雪白的油',
    blankLabel: '？',
    sentenceAfter: '花迎著微風綻放。',
    options: [
      {
        id: 'tong_tree',
        label: '桐',
        subLabel: '木部・右為同',
        wrongHint: '',
      },
      {
        id: 'tong_copper',
        label: '銅',
        subLabel: '金部・右為同',
        wrongHint: '這個字的部首是「金」部，多用在金屬「銅鑼」「銅板」；山坡上會開花的植物應該找哪個部首呢？',
      },
      {
        id: 'dong_cave',
        label: '洞',
        subLabel: '水部・右為同',
        wrongHint: '這個字是三點水「氵」部，唸 ㄉㄨㄥˋ，用在「山洞」「洞口」；這裡是指樹木植物，再看看部首線索！',
      },
    ],
    correctOptionId: 'tong_tree',
    explanation: '油桐樹屬於植物樹木，所以「油桐花」的「桐」是木部！',
    misconceptionTag: 'l06_s1_similar_char',
  },
  {
    id: 'l06-s1-sim-cu-cluster',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '簇・族・旅',
    prompt: '形容油桐花緊密聚集成團、一團接一團盛開，空格該填入哪一個字？',
    sentenceBefore: '抬頭望向綠樹枝頭，開滿了一',
    blankLabel: '？',
    sentenceAfter: '簇潔白飽滿的花朵。',
    options: [
      {
        id: 'cu_cluster',
        label: '簇',
        subLabel: '竹部・上竹下族',
        wrongHint: '',
      },
      {
        id: 'zu_clan',
        label: '族',
        subLabel: '方部・無竹字頭',
        wrongHint: '少了上面「竹」字頭的字唸 ㄗㄨˊ，常用在「家族」「客家民族」；形容花朵聚集叢生要加竹字頭喔！',
      },
      {
        id: 'lv_travel',
        label: '旅',
        subLabel: '方部・右下不同',
        wrongHint: '這個字唸 ㄌㄩˇ，用在「旅行」「旅客」，和形容花朵聚集成團的量詞不同喔！',
      },
    ],
    correctOptionId: 'cu_cluster',
    explanation: '「簇」上方有竹字頭，用來形容花草密集叢生，「一簇簇」讓花團畫面更飽滿！',
    misconceptionTag: 'l06_s1_similar_char',
  },
  {
    id: 'l06-s1-sim-lei-grind',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '擂・雷・蕾',
    prompt: '描寫阿公用陶缽和木棒帶著全家研磨沖泡的客家茶飲，空格該選哪一個字？',
    sentenceBefore: '阿公在涼亭裡備好陶缽與木棒，邀全家動手製作香濃客家',
    blankLabel: '？',
    sentenceAfter: '茶。',
    options: [
      {
        id: 'lei_grind',
        label: '擂',
        subLabel: '手部・左扌右雷',
        wrongHint: '',
      },
      {
        id: 'lei_thunder',
        label: '雷',
        subLabel: '雨部・上雨下田',
        wrongHint: '這個字是雨部，指天空打「雷」；製作這種茶飲需要用手握木棒反覆研磨，想想該選哪個部首！',
      },
      {
        id: 'lei_bud',
        label: '蕾',
        subLabel: '艸部・上艹下雷',
        wrongHint: '這個字上面是草字頭，常用在含苞待放的花「蕾」；這裡是指用手研磨茶葉堅果的動作，換個部首看看！',
      },
    ],
    correctOptionId: 'lei_grind',
    explanation: '「擂」有「扌（手）」部，本義就是研磨、搗碎，客家擂茶正是用手握擂棒細磨而成！',
    misconceptionTag: 'l06_s1_similar_char',
  },
  {
    id: 'l06-s1-sim-kuo-wide',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '闊・悶・閒',
    prompt: '描寫走出狹窄林蔭小徑、登上涼亭後視野瞬間寬廣明亮，空格該填哪個字？',
    sentenceBefore: '轉過彎走上山坡涼亭，眼前原本被樹遮住的視野頓時變得十分開',
    blankLabel: '？',
    sentenceAfter: '。',
    options: [
      {
        id: 'kuo_wide',
        label: '闊',
        subLabel: '門部・內藏活字',
        wrongHint: '',
      },
      {
        id: 'men_stuffy',
        label: '悶',
        subLabel: '心部・門內藏心',
        wrongHint: '「門」裡關著一顆「心」感覺透不過氣（如悶熱、納悶）；這句形容走出樹林後寬廣舒暢，再看門裡的部件！',
      },
      {
        id: 'xian_idle',
        label: '閒',
        subLabel: '門部・內藏木字',
        wrongHint: '門裡有「木」表示清閒、空閒（如悠閒），無法和「開」組成形容空間寬廣的語詞喔！',
      },
    ],
    correctOptionId: 'kuo_wide',
    explanation: '「闊」是門字框裡藏著「活」，象徵寬廣通暢，「開闊」正好描寫豁然展開的山谷視野！',
    misconceptionTag: 'l06_s1_similar_char',
  },
  {
    id: 'l06-s1-sim-ban-petal',
    category: 'similar_char',
    categoryBadge: '形近字語境辨析',
    pairChip: '瓣・辨・辯',
    prompt: '形容隨風旋轉飄落肩頭的潔白油桐花片，空格該選哪一個字？',
    sentenceBefore: '微風輕拂，潔白的油桐花',
    blankLabel: '？',
    sentenceAfter: '如雪片般在空中翩翩起舞。',
    options: [
      {
        id: 'ban_petal',
        label: '瓣',
        subLabel: '瓜部・兩辛夾瓜',
        wrongHint: '',
      },
      {
        id: 'bian_distinguish',
        label: '辨',
        subLabel: '辛部・兩辛夾刂',
        wrongHint: '中間像一把小刀切分清楚，用在「分辨」「辨認」；描寫花朵片狀構造，中間應該藏著和植物果實有關的部件喔！',
      },
      {
        id: 'bian_debate',
        label: '辯',
        subLabel: '辛部・兩辛夾言',
        wrongHint: '中間是「言」字，指用言語爭論「辯論」「答辯」；這裡描寫的是植物花朵，再觀察中間部件！',
      },
    ],
    correctOptionId: 'ban_petal',
    explanation: '「瓣」中間藏著「瓜」部，跟果實、花朵的片狀分瓣有關，所以「花瓣」寫作「瓣」！',
    misconceptionTag: 'l06_s1_similar_char',
  },
];

const STAGE1_COMPONENT_POOL: readonly L06Stage1Task[] = [
  {
    id: 'l06-s1-comp-wood-tong',
    category: 'component_radical',
    categoryBadge: '部首部件線索站',
    pairChip: '同字旁家族：木・金・氵',
    prompt: '右邊都有「同」部件，哪一個字的部首最直接告訴我們「它是一種植物樹木」？',
    sentenceBefore: '阿公最珍惜山坡上這片每年春天盛開的油',
    blankLabel: '？',
    sentenceAfter: '林。',
    options: [
      {
        id: 'comp_tong',
        label: '桐',
        subLabel: '左部首為「木」',
        wrongHint: '',
      },
      {
        id: 'comp_copper',
        label: '銅',
        subLabel: '左部首為「金」',
        wrongHint: '「金」部代表金屬礦物材質，和會長葉開花的樹木不同喔！找找代表樹木的部首！',
      },
      {
        id: 'comp_cave',
        label: '洞',
        subLabel: '左部首為「氵」',
        wrongHint: '「氵」部原本和水流沖蝕的孔穴有關，不是植物樹木的部首喔！',
      },
    ],
    correctOptionId: 'comp_tong',
    explanation: '漢字裡「木」部常與樹木植物相關，看到木部就能秒辨「油桐林」的「桐」！',
    misconceptionTag: 'l06_s1_component_radical',
  },
  {
    id: 'l06-s1-comp-hand-lei',
    category: 'component_radical',
    categoryBadge: '部首部件線索站',
    pairChip: '雷字旁家族：扌・雨・艹',
    prompt: '這三個字都有「雷」當聲旁，哪一個字的部首提醒我們需要「動手研磨」？',
    sentenceBefore: '全家人輪流握緊木棒，一起把茶葉與堅果',
    blankLabel: '？',
    sentenceAfter: '成香氣四溢的細粉。',
    options: [
      {
        id: 'comp_lei_hand',
        label: '擂',
        subLabel: '左部首為「扌」',
        wrongHint: '',
      },
      {
        id: 'comp_lei_rain',
        label: '雷',
        subLabel: '上部首為「雨」',
        wrongHint: '「雨」部多和天候現象有關（如雷雨、霜雪），並非表示手的動作喔！',
      },
      {
        id: 'comp_lei_grass',
        label: '蕾',
        subLabel: '上部首為「艹」',
        wrongHint: '「艹」部多和花草植物有關（如花蕾），想想哪一個部首代表雙手的動作！',
      },
    ],
    correctOptionId: 'comp_lei_hand',
    explanation: '「扌」就是手部，搭配「雷」聲旁造出「擂」，精準表達雙手握棒研磨的動作！',
    misconceptionTag: 'l06_s1_component_radical',
  },
  {
    id: 'l06-s1-comp-gate-kuo',
    category: 'component_radical',
    categoryBadge: '部首部件線索站',
    pairChip: '門字框家族：活・心・日',
    prompt: '同屬「門」字外框，哪一個字裡面藏著「活」，代表空間寬廣、視野暢通？',
    sentenceBefore: '站上涼亭俯瞰整片山谷，令人覺得心胸跟著寬',
    blankLabel: '？',
    sentenceAfter: '起來。',
    options: [
      {
        id: 'comp_kuo',
        label: '闊',
        subLabel: '門內為「活」',
        wrongHint: '',
      },
      {
        id: 'comp_men',
        label: '悶',
        subLabel: '門內為「心」',
        wrongHint: '心被關在門裡面是鬱悶、悶熱的感覺，和登高望遠的舒暢相反喔！',
      },
      {
        id: 'comp_jian',
        label: '間',
        subLabel: '門內為「日」',
        wrongHint: '門縫裡透出日光是「時間」「山間」的「間」，不是形容寬廣的「寬＿＿」喔！',
      },
    ],
    correctOptionId: 'comp_kuo',
    explanation: '記住部件口訣：「門裡有活水流通，視野就開闊」，這樣「闊」與「悶」絕不再搞混！',
    misconceptionTag: 'l06_s1_component_radical',
  },
  {
    id: 'l06-s1-comp-melon-ban',
    category: 'component_radical',
    categoryBadge: '部首部件線索站',
    pairChip: '兩辛夾中間：瓜・刂・言',
    prompt: '觀察中間夾著的部件，哪一個字最適合用來形容「五片雪白的油桐花片」？',
    sentenceBefore: '我輕輕拾起一朵剛落下的油桐花，仔細數著它潔白的五片花',
    blankLabel: '？',
    sentenceAfter: '。',
    options: [
      {
        id: 'comp_ban_melon',
        label: '瓣',
        subLabel: '中間藏「瓜」部件',
        wrongHint: '',
      },
      {
        id: 'comp_bian_knife',
        label: '辨',
        subLabel: '中間藏「刂」部件',
        wrongHint: '中間像小刀的部件代表「分辨是非、辨別異同」，不是描寫植物花片喔！',
      },
      {
        id: 'comp_bian_speech',
        label: '辯',
        subLabel: '中間藏「言」部件',
        wrongHint: '中間是「言」代表用嘴說理「辯論」，再找找和植物瓜果分瓣有關的部件！',
      },
    ],
    correctOptionId: 'comp_ban_melon',
    explanation: '兩旁都是「辛」，靠中間部件分字義：瓜分「花瓣」、刀切「分辨」、言語「辯論」！',
    misconceptionTag: 'l06_s1_component_radical',
  },
];

const STAGE1_POLYPHONE_POOL: readonly L06Stage1Task[] = [
  {
    id: 'l06-s1-poly-luo-4',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '落：ㄌㄨㄛˋ・ㄌㄠˋ',
    prompt: '讀一讀描寫山林層次與花瓣分布的句子，引號裡的「落」該怎麼唸？',
    sentenceBefore: '翠綠山坡上高高低低、層層錯「',
    blankLabel: '落',
    sentenceAfter: '」的油桐樹，點綴著點點白雪。',
    options: [
      {
        id: 'luo4',
        label: 'ㄌㄨㄛˋ',
        subLabel: '讀音一（四聲）',
        wrongHint: '',
      },
      {
        id: 'lao4',
        label: 'ㄌㄠˋ',
        subLabel: '讀音二（四聲）',
        wrongHint: 'ㄌㄠˋ 通常用在「丟三落四（遺漏）」或「落枕」；描寫花落、層層錯落要唸另一個讀音喔！',
      },
      {
        id: 'luo2',
        label: 'ㄌㄨㄛˊ',
        subLabel: '讀音三（二聲）',
        wrongHint: '「落」字在這裡不唸二聲喔！想想「落葉」「層層錯落」平常怎麼唸！',
      },
    ],
    correctOptionId: 'luo4',
    explanation: '「層層錯落」的「落」唸 ㄌㄨㄛˋ，形容油桐樹與花朵高低交錯、分布有致！',
    misconceptionTag: 'l06_s1_polyphone',
  },
  {
    id: 'l06-s1-poly-luo-lao',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '落：ㄌㄨㄛˋ・ㄌㄠˋ',
    prompt: '阿公提醒大家出門踏青別忘記帶東西，引號裡的「落」在這個成語裡怎麼唸？',
    sentenceBefore: '出發賞油桐花前，阿公笑著提醒我別丟三「',
    blankLabel: '落',
    sentenceAfter: '」四，記得帶上環保水壺。',
    options: [
      {
        id: 'lao4',
        label: 'ㄌㄠˋ',
        subLabel: '讀音一（四聲）',
        wrongHint: '',
      },
      {
        id: 'luo4',
        label: 'ㄌㄨㄛˋ',
        subLabel: '讀音二（四聲）',
        wrongHint: 'ㄌㄨㄛˋ 用在「花落」「降落」「錯落」；在「丟三落四」裡表示「遺漏、忘記」，讀音不太一樣喔！',
      },
      {
        id: 'luo3',
        label: 'ㄌㄨㄛˇ',
        subLabel: '讀音三（三聲）',
        wrongHint: '「落」沒有三聲 ㄌㄨㄛˇ 的讀音喔！從 ㄌㄨㄛˋ 和 ㄌㄠˋ 當中依「遺漏」的意思挑一個！',
      },
    ],
    correctOptionId: 'lao4',
    explanation: '「丟三落四」的「落」表示遺漏、忘帶，唸作 ㄌㄠˋ，和「落枕」同音！',
    misconceptionTag: 'l06_s1_polyphone',
  },
  {
    id: 'l06-s1-poly-mo-2',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '磨：ㄇㄛˊ・ㄇㄛˋ',
    prompt: '讀一讀全家合力做擂茶的動作描寫，引號裡的「磨」該唸哪個音？',
    sentenceBefore: '我們輪流握著木棒，把陶缽裡的茶葉、花生和芝麻細細「',
    blankLabel: '磨',
    sentenceAfter: '」碎。',
    options: [
      {
        id: 'mo2',
        label: 'ㄇㄛˊ',
        subLabel: '二聲讀音',
        wrongHint: '',
      },
      {
        id: 'mo4',
        label: 'ㄇㄛˋ',
        subLabel: '四聲讀音',
        wrongHint: '四聲 ㄇㄛˋ 是指用來碾碎穀物的器具名詞（如「石磨」）；這裡表示雙手摩擦研磨的動詞，聲調不同喔！',
      },
      {
        id: 'mo3',
        label: 'ㄇㄛˇ',
        subLabel: '三聲讀音',
        wrongHint: '多音字「磨」只有二聲（研磨動作）與四聲（石磨器具）兩種讀音喔！再選一次！',
      },
    ],
    correctOptionId: 'mo2',
    explanation: '表示用力摩擦、碾碎的動作（「磨碎、研磨」）時，「磨」唸二聲 ㄇㄛˊ！',
    misconceptionTag: 'l06_s1_polyphone',
  },
  {
    id: 'l06-s1-poly-mo-4',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '磨：ㄇㄛˊ・ㄇㄛˋ',
    prompt: '參觀客家文化館時看見早期農家碾米漿的石頭器具，引號裡的「磨」怎麼唸？',
    sentenceBefore: '阿公指著文物館裡的古老石「',
    blankLabel: '磨',
    sentenceAfter: '」，說以前客家人做粄條前都靠它碾米漿。',
    options: [
      {
        id: 'mo4',
        label: 'ㄇㄛˋ',
        subLabel: '四聲讀音',
        wrongHint: '',
      },
      {
        id: 'mo2',
        label: 'ㄇㄛˊ',
        subLabel: '二聲讀音',
        wrongHint: '二聲 ㄇㄛˊ 是動作（如磨碎茶葉）；這裡是指厚重的石頭器具名詞「石＿＿」，該唸另一個聲調喔！',
      },
      {
        id: 'mo1',
        label: 'ㄇㄛ',
        subLabel: '一聲讀音',
        wrongHint: '「磨」沒有一聲讀音喔！分辨一下「動詞研磨」與「名詞器具」該唸二聲還是四聲！',
      },
    ],
    correctOptionId: 'mo4',
    explanation: '指把穀物碾成粉漿的器具（「石磨、電磨」）時，「磨」唸四聲 ㄇㄛˋ！',
    misconceptionTag: 'l06_s1_polyphone',
  },
  {
    id: 'l06-s1-poly-chong-1',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '沖：ㄔㄨㄥ・ㄔㄨㄥˋ',
    prompt: '把細磨好的茶粉加入熱開水拌開，引號裡的「沖」該怎麼唸？',
    sentenceBefore: '阿公緩緩倒進滾燙的熱開水「',
    blankLabel: '沖',
    sentenceAfter: '」泡擂茶，涼亭立刻瀰漫濃郁堅果茶香。',
    options: [
      {
        id: 'chong1',
        label: 'ㄔㄨㄥ',
        subLabel: '一聲讀音',
        wrongHint: '',
      },
      {
        id: 'chong4',
        label: 'ㄔㄨㄥˋ',
        subLabel: '四聲讀音',
        wrongHint: '四聲 ㄔㄨㄥˋ 常形容氣味嗆鼻或語氣強硬（如「話說得很沖」）；用熱水注入泡茶要唸另一個聲調喔！',
      },
      {
        id: 'chong3',
        label: 'ㄔㄨㄥˇ',
        subLabel: '三聲讀音',
        wrongHint: '多音字「沖」唸一聲或四聲，沒有三聲喔！想想「沖泡」「沖洗」平常怎麼唸！',
      },
    ],
    correctOptionId: 'chong1',
    explanation: '用水注入攪拌（「沖泡、沖茶」）時，「沖」唸一聲 ㄔㄨㄥ！',
    misconceptionTag: 'l06_s1_polyphone',
  },
  {
    id: 'l06-s1-poly-sheng-4',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '盛：ㄕㄥˋ・ㄔㄥˊ',
    prompt: '形容春天油桐花開得熱烈茂密，引號裡的「盛」該唸哪一個音？',
    sentenceBefore: '阿公說「時候未到」，其實是在等滿山油桐花「',
    blankLabel: '盛',
    sentenceAfter: '」開的那一天。',
    options: [
      {
        id: 'sheng4',
        label: 'ㄕㄥˋ',
        subLabel: '讀音一（四聲）',
        wrongHint: '',
      },
      {
        id: 'cheng2',
        label: 'ㄔㄥˊ',
        subLabel: '讀音二（二聲）',
        wrongHint: 'ㄔㄥˊ 是指用碗勺裝取食物或茶水（如「盛飯」「盛茶」）；形容花朵開得茂密熱烈，讀音不同喔！',
      },
      {
        id: 'sheng1',
        label: 'ㄕㄥ',
        subLabel: '讀音三（一聲）',
        wrongHint: '「盛」在這裡不唸一聲喔！回想看看「盛開」「茂盛」怎麼唸！',
      },
    ],
    correctOptionId: 'sheng4',
    explanation: '形容花開茂密興旺（「盛開、豐盛」）時，「盛」唸作 ㄕㄥˋ！',
    misconceptionTag: 'l06_s1_polyphone',
  },
  {
    id: 'l06-s1-poly-sheng-2',
    category: 'polyphone',
    categoryBadge: '多音字語境辨音',
    pairChip: '盛：ㄕㄥˋ・ㄔㄥˊ',
    prompt: '阿公拿小碗幫家人把剛沖好的熱擂茶裝起來，引號裡的「盛」該怎麼唸？',
    sentenceBefore: '擂茶剛沖好，阿公笑著拿瓷碗替每個人「',
    blankLabel: '盛',
    sentenceAfter: '」了滿滿一碗。',
    options: [
      {
        id: 'cheng2',
        label: 'ㄔㄥˊ',
        subLabel: '讀音一（二聲）',
        wrongHint: '',
      },
      {
        id: 'sheng4',
        label: 'ㄕㄥˋ',
        subLabel: '讀音二（四聲）',
        wrongHint: 'ㄕㄥˋ 形容茂密豐美（如「盛開」「盛宴」）；這裡是指「用碗裝茶水」的動作，要換另一個讀音喔！',
      },
      {
        id: 'cheng4',
        label: 'ㄔㄥˋ',
        subLabel: '讀音三（四聲）',
        wrongHint: '表示用容器裝食物或茶湯時，要唸二聲而不是四聲喔！再聽聽自己念「＿＿飯」的聲調！',
      },
    ],
    correctOptionId: 'cheng2',
    explanation: '用碗瓢裝取食物或茶湯（「盛茶、盛飯」）時，「盛」唸作 ㄔㄥˊ！',
    misconceptionTag: 'l06_s1_polyphone',
  },
];

export function generateMandarin4bL06Stage1Round(
  rng: Mandarin4bL06RngFn = Math.random
): L06Stage1Task[] {
  const simTasks = drawFreshItems({
    deckKey: 'mandarin-4b-l06-s1-sim',
    pool: STAGE1_SIMILAR_CHAR_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER_ID,
  });
  const compTasks = drawFreshItems({
    deckKey: 'mandarin-4b-l06-s1-comp',
    pool: STAGE1_COMPONENT_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER_ID,
  });
  const polyTasks = drawFreshItems({
    deckKey: 'mandarin-4b-l06-s1-poly',
    pool: STAGE1_POLYPHONE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER_ID,
  });

  const combined = [...simTasks, ...compTasks, ...polyTasks];
  return shuffleWithoutOriginalOrder(combined, rng, (t) => t.id).map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL06Stage1Answer(
  task: L06Stage1Task,
  selectedOptionId: string | null
): Mandarin4bL06EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選上方其中一張辨字或讀音卡片，再按下「送出辨識」喔！',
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
    feedback:
      picked?.wrongHint || '再仔細核對句子裡的前後文與部首線索，換張卡片試試看！',
    misconceptionTag: task.misconceptionTag,
  };
}

/* ============================================================================
 * 第 2 關｜賞花語詞＆疊詞品味台（13 題庫，每輪抽 4 題：疊詞 1 ＋ 語境 2 ＋ 抓錯 1）
 * ========================================================================== */

export type L06Stage2Category = 'reduplication' | 'vocab_context' | 'misuse_detective';

export interface L06Stage2Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L06Stage2Task {
  id: string;
  category: L06Stage2Category;
  categoryBadge: string;
  focusChip: string;
  prompt: string;
  sampleSentence: string;
  options: L06Stage2Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL06MisconceptionTag;
}

const STAGE2_REDUPLICATION_POOL: readonly L06Stage2Task[] = [
  {
    id: 'l06-s2-red-cucu',
    category: 'reduplication',
    categoryBadge: '疊詞視覺效果品味',
    focusChip: '疊詞「一簇簇」',
    prompt: '課文用「一簇簇」形容枝頭上的油桐花，這個疊詞帶給讀者怎樣的視覺效果？',
    sampleSentence: '高大的油桐樹枝頭上，開滿了「一簇簇」潔白亮眼的花朵。',
    options: [
      {
        id: 'dense_clusters',
        label: '呈現花朵緊密聚集成團、數大飽滿的繁盛畫面',
        subLabel: '強調聚集感與豐盈花量',
        wrongHint: '',
      },
      {
        id: 'tiny_sparse',
        label: '表現花朵稀稀疏疏、整棵樹只零星開出兩三朵花',
        subLabel: '強調稀疏零落感',
        wrongHint: '「簇」代表密集叢生，疊詞「一簇簇」反而讓花團感覺更熱鬧茂盛，不是稀疏喔！',
      },
      {
        id: 'sharp_sound',
        label: '模仿微風吹過山谷時發出的清脆鳥叫聲',
        subLabel: '強調聽覺狀聲效果',
        wrongHint: '「一簇簇」描寫的是眼睛看見花朵聚成一團一團的樣子，屬於視覺描寫而不是聲音喔！',
      },
    ],
    correctOptionId: 'dense_clusters',
    explanation: '「一簇簇」把油桐花成團叢聚、此起彼落的飽滿視覺效果寫得活靈活現！',
    misconceptionTag: 'l06_s2_reduplication',
  },
  {
    id: 'l06-s2-red-qiuqiu',
    category: 'reduplication',
    categoryBadge: '疊詞視覺效果品味',
    focusChip: '疊詞「一球球」',
    prompt: '作者把盛開的油桐花形容成「一球球」，最主要是想突顯花團的哪一種特色？',
    sampleSentence: '遠望油桐樹冠，雪白花朵「一球球」綴滿枝頭，讓人目不轉睛。',
    options: [
      {
        id: 'round_fluffy',
        label: '圓潤蓬鬆、像潔白花球般立體可愛的外形感',
        subLabel: '突出飽滿立體輪廓',
        wrongHint: '',
      },
      {
        id: 'flat_line',
        label: '筆直細長、像尺一樣平整沒有起伏的線條',
        subLabel: '突出平坦筆直感',
        wrongHint: '想一想圓滾滾的「球」長什麼樣子！它傳達的是圓潤立體，而不是平坦筆直喔！',
      },
      {
        id: 'heavy_rock',
        label: '沉重堅硬、像大石頭一樣壓彎地面的感覺',
        subLabel: '突出厚重剛硬感',
        wrongHint: '油桐花是輕盈潔白的，「一球球」用來表現蓬鬆圓潤的花團美感，不是像石頭一樣堅硬沉重喔！',
      },
    ],
    correctOptionId: 'round_fluffy',
    explanation: '「一球球」借著圓滾滾的形狀聯想，讓整片花團彷彿立體蓬鬆地浮現在讀者眼前！',
    misconceptionTag: 'l06_s2_reduplication',
  },
  {
    id: 'l06-s2-red-cengceng',
    category: 'reduplication',
    categoryBadge: '疊詞視覺效果品味',
    focusChip: '疊詞「層層錯落」',
    prompt: '讀一讀句子裡的「層層錯落」，它替這幅山林油桐花風景增加了什麼畫面效果？',
    sampleSentence: '山坡上的綠樹與白花「層層錯落」，從山腳一路綿延到涼亭旁。',
    options: [
      {
        id: 'layered_depth',
        label: '描繪出由近到遠、高低參差重疊的豐富立體層次',
        subLabel: '表現山景前後深淺與高低變化',
        wrongHint: '',
      },
      {
        id: 'messy_fallen',
        label: '表示整片樹林全被狂風吹倒，堆成凌亂的枯枝堆',
        subLabel: '表現雜亂傾倒狀態',
        wrongHint: '「錯落」不是「做錯掉落」喔！它指的是高低交錯、排列有致的美感，再讀一次另外兩個選項！',
      },
      {
        id: 'single_row',
        label: '說明所有樹都像操場排隊一樣高度完全相同、只站成一排',
        subLabel: '表現單一齊平排列',
        wrongHint: '「層層」代表很多層重疊，「錯落」代表高高低低交錯變化，和單排齊平正好相反喔！',
      },
    ],
    correctOptionId: 'layered_depth',
    explanation: '「層層」寫出厚實重疊，「錯落」寫出高低起伏，合起來讓山林風景立體又有景深！',
    misconceptionTag: 'l06_s2_reduplication',
  },
  {
    id: 'l06-s2-red-rhythm',
    category: 'reduplication',
    categoryBadge: '疊詞視覺效果品味',
    focusChip: '疊詞與普通寫法比較',
    prompt: '比起只寫「樹上開了很多白花」，改寫成「枝頭開滿一簇簇、一球球油桐花」好在哪裡？',
    sampleSentence: '對照句：「樹上有很多白花。」 vs. 「枝頭開滿一簇簇、一球球雪白油桐花。」',
    options: [
      {
        id: 'vivid_and_rhythmic',
        label: '疊詞既勾勒出圓潤叢聚的具體畫面，讀起來也更有輕快節奏感',
        subLabel: '兼具畫面立體感與朗讀韻律',
        wrongHint: '',
      },
      {
        id: 'shorter_words',
        label: '字數變得更少，能讓讀者一秒鐘跳過不用想像畫面',
        subLabel: '以縮短字數為目的',
        wrongHint: '加上疊詞後字數其實變多了，作者並不是為了省字，而是為了讓畫面更生動有韻味喔！',
      },
      {
        id: 'exact_number',
        label: '能精確計算出山坡上總共有幾百幾十朵油桐花',
        subLabel: '以統計數字為目的',
        wrongHint: '疊詞表現的是豐富飽滿的視覺感受，並不是用來算出精確朵數的統計工具喔！',
      },
    ],
    correctOptionId: 'vivid_and_rhythmic',
    explanation: '善用「一簇簇、一球球」這類疊詞，既能讓畫面立體飽滿，又能增添文字的音樂節奏美！',
    misconceptionTag: 'l06_s2_reduplication',
  },
];

const STAGE2_VOCAB_CONTEXT_POOL: readonly L06Stage2Task[] = [
  {
    id: 'l06-s2-voc-manshan',
    category: 'vocab_context',
    categoryBadge: '核心語詞情境運用',
    focusChip: '漫山遍野・開闊・時候未到',
    prompt: '形容雪白油桐花布滿整座山頭與原野、放眼望去處處都是，空格最適合填哪個語詞？',
    sampleSentence: '四、五月走進客家山城，只見【＿＿＿】的雪白油桐花隨風搖曳，美得像一場五月雪。',
    options: [
      {
        id: 'manshan',
        label: '漫山遍野',
        subLabel: '形容布滿整片山頭原野',
        wrongHint: '',
      },
      {
        id: 'shihou',
        label: '時候未到',
        subLabel: '表示時機還沒成熟',
        wrongHint: '「時候未到」是在說時間還沒到，放在「＿＿的雪白油桐花」前面不符合形容花海範圍的語境喔！',
      },
      {
        id: 'shenmi',
        label: '神祕莫測',
        subLabel: '形容難以捉摸猜透',
        wrongHint: '這句強調花海「布滿山頭與原野」的壯觀範圍，找找專門描寫遍布山野的成語！',
      },
    ],
    correctOptionId: 'manshan',
    explanation: '「漫山遍野」形容數量極多、布滿山嶺原野，正好呼應盛開時的滿山油桐花海！',
    misconceptionTag: 'l06_s2_vocab_context',
  },
  {
    id: 'l06-s2-voc-kaikuo',
    category: 'vocab_context',
    categoryBadge: '核心語詞情境運用',
    focusChip: '開闊・層層錯落・時候未到',
    prompt: '走出原本狹窄茂密的樹林小徑，登上涼亭後視野瞬間變得寬廣明亮，空格該填哪個語詞？',
    sampleSentence: '穿過濃密林蔭走上山頂觀景臺，眼前景色一下子變得十分【＿＿＿】。',
    options: [
      {
        id: 'kaikuo',
        label: '開闊',
        subLabel: '形容空間與視野寬廣暢通',
        wrongHint: '',
      },
      {
        id: 'shihou',
        label: '時候未到',
        subLabel: '形容等待時機尚未成熟',
        wrongHint: '這句描寫的是穿出濃密林蔭後的「空間與視野變化」，不是討論時間早晚喔！',
      },
      {
        id: 'cucu',
        label: '一簇簇',
        subLabel: '形容花草聚集叢生',
        wrongHint: '「一簇簇」適合接在花朵後面，用來形容觀景臺寬廣的視野並不搭喔！',
      },
    ],
    correctOptionId: 'kaikuo',
    explanation: '「開闊」形容空間寬大、視野無阻礙，最能對比走出林蔭小徑後的驚喜舒暢！',
    misconceptionTag: 'l06_s2_vocab_context',
  },
  {
    id: 'l06-s2-voc-shihou',
    category: 'vocab_context',
    categoryBadge: '核心語詞情境運用',
    focusChip: '時候未到・開闊・一球球',
    prompt: '阿公想把最美花期留到最後給全家驚喜，所以笑著賣關子，空格該填入哪個語詞？',
    sampleSentence: '每當我好奇追問山上藏著什麼寶藏，阿公總是搖搖頭、笑瞇瞇地說：「【＿＿＿】喔！」',
    options: [
      {
        id: 'shihou',
        label: '時候未到',
        subLabel: '表示恰當的時機還沒有來臨',
        wrongHint: '',
      },
      {
        id: 'manshan',
        label: '漫山遍野',
        subLabel: '形容遍布整片山坡原野',
        wrongHint: '阿公是在賣關子提醒大家還要耐心等等，不是直接形容滿山風景喔！',
      },
      {
        id: 'kaikuo',
        label: '開闊',
        subLabel: '形容空間與心胸寬廣',
        wrongHint: '回答「為什麼現在還不能揭曉祕密」，要選跟「等待最佳時機」有關的語詞喔！',
      },
    ],
    correctOptionId: 'shihou',
    explanation: '「時候未到」替故事留住懸念，也展現阿公細心等待油桐花盛開的溫柔用心！',
    misconceptionTag: 'l06_s2_vocab_context',
  },
  {
    id: 'l06-s2-voc-cuoluo',
    category: 'vocab_context',
    categoryBadge: '核心語詞情境運用',
    focusChip: '層層錯落・時候未到・神祕',
    prompt: '形容山谷裡高高低低、前後交錯的油桐樹與屋瓦，空格最適合填哪個語詞？',
    sampleSentence: '從涼亭遠眺客家山莊，綠樹、白花與紅瓦屋舍【＿＿＿】，宛如一幅水彩畫。',
    options: [
      {
        id: 'cuoluo',
        label: '層層錯落',
        subLabel: '形容高低重疊、交錯有致',
        wrongHint: '',
      },
      {
        id: 'shihou',
        label: '時候未到',
        subLabel: '形容適當的時機尚未到來',
        wrongHint: '這裡描寫的是眼睛遠眺山莊建築與樹木的空間排列，不是說時間還沒到喔！',
      },
      {
        id: 'qiuqiu',
        label: '一球球',
        subLabel: '形容圓潤蓬鬆的小花團',
        wrongHint: '「紅瓦屋舍」並不是圓球狀的喔！要選能同時形容樹木、花景與屋瓦高低交錯的語詞！',
      },
    ],
    correctOptionId: 'cuoluo',
    explanation: '「層層錯落」能自然描寫高低參差、層疊有致的山莊與花海景致！',
    misconceptionTag: 'l06_s2_vocab_context',
  },
  {
    id: 'l06-s2-voc-cucu-qiuqiu',
    category: 'vocab_context',
    categoryBadge: '核心語詞情境運用',
    focusChip: '一簇簇／一球球・開闊・時候未到',
    prompt: '想在遊記裡把油桐花成團盛開、蓬鬆圓潤的可愛模樣寫具體，空格最適合填哪一組？',
    sampleSentence: '陽光灑在樹梢，【＿＿＿】雪白油桐花像棉花糖般聚在綠葉間迎風點頭。',
    options: [
      {
        id: 'cucu_qiuqiu',
        label: '一簇簇、一球球',
        subLabel: '呈現聚集飽滿與圓潤立體感',
        wrongHint: '',
      },
      {
        id: 'kaikuo_only',
        label: '開闊又漫長',
        subLabel: '常用於形容道路或視野空間',
        wrongHint: '「開闊又漫長」適合形容山路或視野，拿來形容樹梢上像棉花糖的花團不太貼切喔！',
      },
      {
        id: 'shihou_only',
        label: '時候未到',
        subLabel: '用於表達時機尚未成熟',
        wrongHint: '句子裡已經寫花朵「像棉花糖般聚在綠葉間」，需要描寫花團形狀的疊詞喔！',
      },
    ],
    correctOptionId: 'cucu_qiuqiu',
    explanation: '「一簇簇、一球球」正好呼應後文「像棉花糖般聚在綠葉間」的圓潤飽滿畫面！',
    misconceptionTag: 'l06_s2_vocab_context',
  },
];

const STAGE2_MISUSE_POOL: readonly L06Stage2Task[] = [
  {
    id: 'l06-s2-mis-manshan',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯偵探',
    focusChip: '揪出「漫山遍野」誤用句',
    prompt: '以下三個句子都用了「漫山遍野」，請揪出哪一句用錯了情境！',
    sampleSentence: '任務：找出「漫山遍野」搭配不合理的那一句！',
    options: [
      {
        id: 'wrong_pencil_box',
        label: '我打開小小的鉛筆盒，裡面兩支原子筆和一塊橡皮擦漫山遍野地躺著。',
        subLabel: '情境一：書桌鉛筆盒文具',
        wrongHint: '',
      },
      {
        id: 'ok_tung',
        label: '每年四、五月來到苗栗山區，總能欣賞到漫山遍野的潔白油桐花。',
        subLabel: '情境二：春季山區賞桐花',
        wrongHint: '這一句描寫油桐花布滿整片山區，正是「漫山遍野」最標準的用法喔！找找空間太小、數量太少的那句！',
      },
      {
        id: 'ok_tea_hill',
        label: '登上山頂觀景臺往下看，漫山遍野都是整齊翠綠的茶樹梯田。',
        subLabel: '情境三：山頂俯瞰茶樹山坡',
        wrongHint: '翠綠茶樹遍布整片山坡，用「漫山遍野」非常恰當喔！再檢查看看哪個場景根本不在山野裡！',
      },
    ],
    correctOptionId: 'wrong_pencil_box',
    explanation: '「漫山遍野」必須用來形容廣大山野上數量極多的事物，鉛筆盒裡只有兩支筆絕不能用「漫山遍野」！',
    misconceptionTag: 'l06_s2_vocab_misuse',
  },
  {
    id: 'l06-s2-mis-kaikuo',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯偵探',
    focusChip: '揪出「開闊」誤用句',
    prompt: '以下三個句子都用了「開闊」，請抓出語意互相矛盾的那一句！',
    sampleSentence: '任務：找出「開闊」使用不恰當的那一句！',
    options: [
      {
        id: 'wrong_closet',
        label: '小貓鑽進狹窄陰暗、只能塞下一雙拖鞋的窄小鞋櫃裡，覺得空間非常開闊。',
        subLabel: '情境一：狹窄鞋櫃空間',
        wrongHint: '',
      },
      {
        id: 'ok_pavilion',
        label: '走上山頂木涼亭後沒有大樹遮擋，四周山谷的視野頓時變得開闊。',
        subLabel: '情境二：山頂涼亭展望',
        wrongHint: '山頂無遮蔽、視野寬廣，用「開闊」非常精準喔！找找前後文互相打架的那一句！',
      },
      {
        id: 'ok_mind',
        label: '週末去海邊吹風散步，煩惱一掃而空，心情也跟著開闊起來。',
        subLabel: '情境三：海邊散步心情',
        wrongHint: '「開闊」既可形容空間寬廣，也能形容心胸舒暢，這句用法很自然喔！再看哪一句明明寫「狹窄」卻接「開闊」！',
      },
    ],
    correctOptionId: 'wrong_closet',
    explanation: '「開闊」表示寬廣暢通，和前面「狹窄陰暗、只能塞下一雙拖鞋」完全矛盾，一眼就能抓出誤用！',
    misconceptionTag: 'l06_s2_vocab_misuse',
  },
  {
    id: 'l06-s2-mis-shihou',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯偵探',
    focusChip: '揪出「時候未到」誤用句',
    prompt: '以下三個句子都用了「時候未到」，請揪出哪一句和句中時間互相矛盾！',
    sampleSentence: '任務：找出「時候未到」用錯時機的那一句！',
    options: [
      {
        id: 'wrong_already_late',
        label: '火車早就開走半小時、月臺已經空無一人了，他卻說時候未到還可以慢慢等這班車。',
        subLabel: '情境一：錯過班次的月臺',
        wrongHint: '',
      },
      {
        id: 'ok_cake',
        label: '生日派對還差兩小時才開始，姐姐藏起手工卡片笑說：「時候未到，等吹完蠟燭再看！」',
        subLabel: '情境二：派對前保留驚喜',
        wrongHint: '派對還沒開始、先保留驚喜，用「時候未到」完全貼合語境喔！找找已經錯過時間的那一句！',
      },
      {
        id: 'ok_fruit',
        label: '果園裡的橘子表皮還綠綠的，農夫說採收時候未到，再晒幾天太陽才會香甜。',
        subLabel: '情境三：果園等待熟成',
        wrongHint: '水果還沒成熟、等待最佳採收日，用「時候未到」很自然喔！再讀讀哪一句的時間早就過去了！',
      },
    ],
    correctOptionId: 'wrong_already_late',
    explanation: '「時候未到」指最佳時機還未來臨；火車早就開走半小時表示已錯過時機，不能說「時候未到」！',
    misconceptionTag: 'l06_s2_vocab_misuse',
  },
  {
    id: 'l06-s2-mis-cuoluo',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯偵探',
    focusChip: '揪出「層層錯落」誤用句',
    prompt: '以下三個句子都用了「層層錯落」，請揪出不符合詞義的那一句！',
    sampleSentence: '任務：找出「層層錯落」搭配不當的那一句！',
    options: [
      {
        id: 'wrong_single_marble',
        label: '空蕩蕩的大桌面上孤零零擺著一顆玻璃彈珠，看起來層層錯落。',
        subLabel: '情境一：桌面單一彈珠',
        wrongHint: '',
      },
      {
        id: 'ok_forest',
        label: '山谷間高高低低的油桐樹與綠竹層層錯落，構成迷人的春日山景。',
        subLabel: '情境二：山谷林木層次',
        wrongHint: '山谷林木高低重疊、交錯有致，這正是「層層錯落」最貼切的用法喔！再找找只有單一孤零物件的那句！',
      },
      {
        id: 'ok_terrace',
        label: '沿著山坡依地勢開墾的梯田層層錯落，在晨霧中顯得格外壯麗。',
        subLabel: '情境三：山坡梯田景觀',
        wrongHint: '山坡梯田一層疊一層、高低交錯，用「層層錯落」非常生動喔！找找根本沒有多層重疊的那句！',
      },
    ],
    correctOptionId: 'wrong_single_marble',
    explanation: '「層層錯落」必須用於多個物體高低重疊交錯；桌面上孤零零一顆彈珠根本沒有層次可言！',
    misconceptionTag: 'l06_s2_vocab_misuse',
  },
];

export function generateMandarin4bL06Stage2Round(
  rng: Mandarin4bL06RngFn = Math.random
): L06Stage2Task[] {
  const redTasks = drawFreshItems({
    deckKey: 'mandarin-4b-l06-s2-red',
    pool: STAGE2_REDUPLICATION_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER_ID,
  });
  const vocTasks = drawFreshItems({
    deckKey: 'mandarin-4b-l06-s2-voc',
    pool: STAGE2_VOCAB_CONTEXT_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER_ID,
  });
  const misTasks = drawFreshItems({
    deckKey: 'mandarin-4b-l06-s2-mis',
    pool: STAGE2_MISUSE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER_ID,
  });

  const combined = [...redTasks, ...vocTasks, ...misTasks];
  return shuffleWithoutOriginalOrder(combined, rng, (t) => t.id).map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL06Stage2Answer(
  task: L06Stage2Task,
  selectedOptionId: string | null
): Mandarin4bL06EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張最符合語境與疊詞特色的卡片，再按下「送出驗證」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `品味到位！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint || '再細讀一次句子裡的空間規模與語詞畫面感，換一張卡片試試看！',
    misconceptionTag: task.misconceptionTag,
  };
}

/* ============================================================================
 * 第 3 關｜油桐花譬喻＆擬人魔法屋（11 題庫，每輪抽 4 題：辨識 2 ＋ 效果品味 2）
 * ========================================================================== */

export type L06Stage3Kind = 'distinguish_rhetoric' | 'rhetoric_effect';
export type L06TrailFocusId = 'canopy' | 'petals' | 'branches';

export interface L06Stage3Option {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L06Stage3Task {
  id: string;
  kind: L06Stage3Kind;
  badgeLabel: string;
  trailFocus: L06TrailFocusId;
  excerpt: string;
  prompt: string;
  options: L06Stage3Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL06MisconceptionTag;
}

const STAGE3_DISTINGUISH_POOL: readonly L06Stage3Task[] = [
  {
    id: 'l06-s3-dist-white-veil',
    kind: 'distinguish_rhetoric',
    badgeLabel: '修辭魔法辨識',
    trailFocus: 'canopy',
    excerpt: '滿山潔白的油桐花，遠遠望去，像新娘身上長長的白紗。',
    prompt: '讀一讀這句課文經典描寫，作者主要運用了哪一種修辭手法？',
    options: [
      {
        id: 'simile',
        label: '譬喻修辭',
        detail: '借用另一種相似的事物來打比方',
        wrongHint: '',
      },
      {
        id: 'personify',
        label: '擬人修辭',
        detail: '賦予自然景物人類的表情、動作或情感',
        wrongHint: '句子裡並沒有讓油桐花「說話、點頭或開心跳舞」，而是用「像」字把花海比成「白紗」喔！想想那是哪種修辭！',
      },
      {
        id: 'rhetorical_q',
        label: '設問修辭',
        detail: '透過提問引起讀者思考與好奇',
        wrongHint: '這一句沒有發問，而是用「像……」把潔白花海比喻成另一樣美麗事物喔！',
      },
    ],
    correctOptionId: 'simile',
    explanation: '抓住關鍵字「像」，把滿山潔白油桐花比喻成「新娘身上長長的白紗」，是經典的譬喻修辭！',
    misconceptionTag: 'l06_s3_simile_vs_personify',
  },
  {
    id: 'l06-s3-dist-tiptoe-dancer',
    kind: 'distinguish_rhetoric',
    badgeLabel: '修辭魔法辨識',
    trailFocus: 'petals',
    excerpt: '微風輕拂，飄落的油桐花化身美麗的舞者，踮起腳尖在空中旋轉。',
    prompt: '這句描寫讓油桐花做出「踮起腳尖」的優雅動作，主要運用了哪種修辭？',
    options: [
      {
        id: 'personify',
        label: '擬人修辭',
        detail: '賦予花朵人類般的姿態與動作',
        wrongHint: '',
      },
      {
        id: 'exaggerate',
        label: '誇飾修辭',
        detail: '刻意放大或縮小程度以強化印象',
        wrongHint: '這裡不是把花的大小誇張放大，而是讓花朵像人一樣「踮起腳尖」起舞喔！想想哪種修辭把景物寫活了！',
      },
      {
        id: 'parallelism',
        label: '排比修辭',
        detail: '連續排列三句以上結構相似的語句',
        wrongHint: '句子裡並沒有連續排列三個結構相同的分句喔！看看「踮起腳尖」原本是誰的動作！',
      },
    ],
    correctOptionId: 'personify',
    explanation: '花瓣原本沒有腳尖，作者讓油桐花像舞者一樣「踮起腳尖」，正是生動靈巧的擬人修辭！',
    misconceptionTag: 'l06_s3_simile_vs_personify',
  },
  {
    id: 'l06-s3-dist-nod-dance',
    kind: 'distinguish_rhetoric',
    badgeLabel: '修辭魔法辨識',
    trailFocus: 'branches',
    excerpt: '枝頭上的油桐花聽了，也忍不住點點頭，開心的跳起舞來。',
    prompt: '油桐花會「聽了」「點點頭」「開心的跳起舞來」，這是哪一種修辭魔法？',
    options: [
      {
        id: 'personify',
        label: '擬人修辭',
        detail: '賦予花朵聽覺、動作與愉悅心情',
        wrongHint: '',
      },
      {
        id: 'simile',
        label: '譬喻修辭',
        detail: '使用「像、彷彿、宛如」將甲比作乙',
        wrongHint: '這句沒有用「像、彷彿」把花比成別的物品，而是把花當成人一樣會聽、會點頭、會開心喔！',
      },
      {
        id: 'contrast',
        label: '映襯修辭',
        detail: '將兩種相反的事物並排對照',
        wrongHint: '這裡沒有拿兩種相反事物來對比，而是把枝頭油桐花寫得像聽懂對話的孩子一樣喔！',
      },
    ],
    correctOptionId: 'personify',
    explanation: '賦予油桐花「聽了、點點頭、開心的跳舞」這些人類才有的感官與情感，就是親切的擬人修辭！',
    misconceptionTag: 'l06_s3_simile_vs_personify',
  },
  {
    id: 'l06-s3-dist-may-snow',
    kind: 'distinguish_rhetoric',
    badgeLabel: '修辭魔法辨識',
    trailFocus: 'canopy',
    excerpt: '滿山盛開的油桐花覆蓋翠綠樹冠，宛如暖春裡一場潔白蓬鬆的五月雪。',
    prompt: '句中用「宛如」把油桐花海比成「五月雪」，這是運用了哪一種修辭？',
    options: [
      {
        id: 'simile',
        label: '譬喻修辭',
        detail: '透過「宛如」把油桐花比喻成潔白雪景',
        wrongHint: '',
      },
      {
        id: 'personify',
        label: '擬人修辭',
        detail: '讓花朵擁有人的動作或對話',
        wrongHint: '這句裡油桐花沒有說話、點頭或微笑，而是抓出「潔白蓬鬆」的共同點比作白雪喔！',
      },
      {
        id: 'onomatopoeia',
        label: '摹聲修辭',
        detail: '用狀聲詞直接模仿大自然聲響',
        wrongHint: '句中並沒有「沙沙、叮咚」等模仿聲音的詞語，注意看「宛如……」這個比方線索！',
      },
    ],
    correctOptionId: 'simile',
    explanation: '用「宛如」把潔白盛開的油桐花比喻成「五月雪」，抓準顏色與輕盈感，屬於譬喻修辭！',
    misconceptionTag: 'l06_s3_simile_vs_personify',
  },
  {
    id: 'l06-s3-dist-wind-tickle',
    kind: 'distinguish_rhetoric',
    badgeLabel: '修辭魔法辨識',
    trailFocus: 'branches',
    excerpt: '調皮的山風輕輕拍拍油桐樹的肩膀，催促睡醒的花朵趕快向家人招手問好。',
    prompt: '句中「調皮」「拍拍肩膀」「招手問好」把山風與花朵寫活了，這是哪種修辭？',
    options: [
      {
        id: 'personify',
        label: '擬人修辭',
        detail: '讓山風與花朵展現人類互動行為',
        wrongHint: '',
      },
      {
        id: 'simile',
        label: '譬喻修辭',
        detail: '借用不同物品之間的相似外型打比方',
        wrongHint: '這裡不是拿山風或花去比作某件物品，而是讓它們像調皮的朋友一樣拍肩膀、招手問好喔！',
      },
      {
        id: 'rhetorical_q',
        label: '設問修辭',
        detail: '先提出疑問再自答或留白思考',
        wrongHint: '這是一句生動描寫山風與花朵互動的陳述句，不是問句喔！看看「拍肩膀、招手」是誰才會做的動作！',
      },
    ],
    correctOptionId: 'personify',
    explanation: '「調皮、拍拍肩膀、招手問好」把自然景物轉化為親切的人類互動，是活潑的擬人修辭！',
    misconceptionTag: 'l06_s3_simile_vs_personify',
  },
  {
    id: 'l06-s3-dist-petal-carpet',
    kind: 'distinguish_rhetoric',
    badgeLabel: '修辭魔法辨識',
    trailFocus: 'petals',
    excerpt: '飄落在石階上的油桐花瓣，彷彿替彎彎山徑鋪上一條柔軟的雪白地毯。',
    prompt: '句中以「彷彿」把滿地落花說成「雪白地毯」，主要使用了哪種修辭？',
    options: [
      {
        id: 'simile',
        label: '譬喻修辭',
        detail: '用「彷彿」把滿地花瓣比作柔軟地毯',
        wrongHint: '',
      },
      {
        id: 'personify',
        label: '擬人修辭',
        detail: '把落花寫成會思考或情緒激動的人',
        wrongHint: '「雪白地毯」是物品而不是人喔！當句子用「彷彿」把甲物比成乙物時，要選哪一種修辭呢？',
      },
      {
        id: 'exaggerate',
        label: '誇飾修辭',
        detail: '把事實誇張到超出常理的程度',
        wrongHint: '滿地花瓣鋪成如地毯般的景色是柔和的比方，重點在「彷彿……地毯」的相似聯想喔！',
      },
    ],
    correctOptionId: 'simile',
    explanation: '「彷彿」引出比方，將石階上的雪白落花比喻成「柔軟的雪白地毯」，是優美的譬喻修辭！',
    misconceptionTag: 'l06_s3_simile_vs_personify',
  },
];

const STAGE3_EFFECT_POOL: readonly L06Stage3Task[] = [
  {
    id: 'l06-s3-eff-white-veil',
    kind: 'rhetoric_effect',
    badgeLabel: '修辭表達效果品味',
    trailFocus: 'canopy',
    excerpt: '滿山潔白的油桐花，遠遠望去，像新娘身上長長的白紗。',
    prompt: '為什麼作者選擇把滿山油桐花比喻成「新娘身上長長的白紗」，而不是「一塊白布」？',
    options: [
      {
        id: 'graceful_flowing',
        label: '「長長的白紗」更能呈現花海連綿山坡、純潔柔美又輕盈飄逸的浪漫感',
        detail: '傳達連綿、柔美與喜悅氛圍',
        wrongHint: '',
      },
      {
        id: 'thick_heavy',
        label: '因為油桐花瓣非常厚重粗糙，摸起來跟厚棉被一樣沉',
        detail: '強調厚實沉重觸感',
        wrongHint: '白紗是輕薄飄逸的，並非厚重粗糙喔！再細想「新娘的白紗」給人怎樣的美好聯想！',
      },
      {
        id: 'tell_price',
        label: '為了讓讀者知道油桐花可以剪下來縫成真的禮服出售',
        detail: '說明花瓣的布料用途',
        wrongHint: '譬喻是借相似的視覺美感來幫助想像，不是真的要把花朵做成衣服喔！',
      },
    ],
    correctOptionId: 'graceful_flowing',
    explanation: '「新娘身上長長的白紗」一舉勾勒出純白、輕柔、順著山坡垂落的綿長畫面，浪漫又傳神！',
    misconceptionTag: 'l06_s3_rhetoric_effect',
  },
  {
    id: 'l06-s3-eff-tiptoe',
    kind: 'rhetoric_effect',
    badgeLabel: '修辭表達效果品味',
    trailFocus: 'petals',
    excerpt: '油桐花化身美麗的舞者，踮起腳尖在微風中旋轉飄落。',
    prompt: '課文用「踮起腳尖」來描寫飄落的油桐花，最能讓讀者感受到什麼畫面效果？',
    options: [
      {
        id: 'light_graceful',
        label: '展現花瓣隨風旋轉墜落時輕盈優雅、靈動有生命力的舞姿',
        detail: '讓靜態落花動感起舞',
        wrongHint: '',
      },
      {
        id: 'afraid_fall',
        label: '表現花朵非常害怕從樹上掉下來，正在努力逃跑',
        detail: '表現緊張驚恐心情',
        wrongHint: '「美麗的舞者踮起腳尖」是優雅又歡欣的芭蕾舞姿，不是害怕逃跑喔！',
      },
      {
        id: 'grow_taller',
        label: '說明油桐花想比其他樹長得更高大才踮起腳',
        detail: '說明植物生長高度',
        wrongHint: '這裡描寫的是花朵「隨風旋轉飄落」的優美姿態，不是比身高喔！再讀讀其他選項！',
      },
    ],
    correctOptionId: 'light_graceful',
    explanation: '油桐花飄落時原本就會像竹蜻蜓般旋轉，「踮起腳尖」把這份輕盈優雅寫得如舞者般動人！',
    misconceptionTag: 'l06_s3_rhetoric_effect',
  },
  {
    id: 'l06-s3-eff-nod-joy',
    kind: 'rhetoric_effect',
    badgeLabel: '修辭表達效果品味',
    trailFocus: 'branches',
    excerpt: '枝頭上的油桐花聽了，也忍不住點點頭，開心的跳起舞來。',
    prompt: '讀完這句擬人描寫，你覺得它對整段故事的情感氣氛帶來什麼作用？',
    options: [
      {
        id: 'shared_warmth',
        label: '讓滿山花朵彷彿也參與全家的歡笑，烘托出溫馨熱鬧、皆大歡喜的親情氛圍',
        detail: '情景交融，放大團聚喜悅',
        wrongHint: '',
      },
      {
        id: 'lonely_sad',
        label: '讓人覺得山林裡冷冷清清，油桐花因為沒人陪伴而感到孤單',
        detail: '烘托孤寂冷清氛圍',
        wrongHint: '花朵「點點頭、開心的跳起舞來」，傳達的是熱情歡樂而不是孤單冷清喔！',
      },
      {
        id: 'science_proof',
        label: '證明油桐花真的長出耳朵，能聽懂人類說的每一句話',
        detail: '提供植物生理證明',
        wrongHint: '這是文學裡的擬人想像，用來映襯全家開心的心情，而不是植物真的有耳朵喔！',
      },
    ],
    correctOptionId: 'shared_warmth',
    explanation: '這就是「情景交融」的魅力：全家人心裡樂開懷，連枝頭搖曳的油桐花看起來也跟著開心點頭起舞！',
    misconceptionTag: 'l06_s3_rhetoric_effect',
  },
  {
    id: 'l06-s3-eff-compare-plain',
    kind: 'rhetoric_effect',
    badgeLabel: '修辭表達效果品味',
    trailFocus: 'canopy',
    excerpt: '比較：「山坡開滿很多白花，風吹花掉下來。」 vs. 課文運用譬喻「白紗」與擬人「踮腳起舞」。',
    prompt: '比較兩種寫法，在寫景記敘文裡適度加入譬喻與擬人，最大的好處是什麼？',
    options: [
      {
        id: 'vivid_immersion',
        label: '把靜態風景寫得立體鮮活，幫助讀者如臨其境感受視覺美感與感動',
        detail: '提升畫面生動度與情感共鳴',
        wrongHint: '',
      },
      {
        id: 'hide_topic',
        label: '讓讀者完全看不出來文章在寫油桐花，增加猜謎難度',
        detail: '刻意隱藏文章主角',
        wrongHint: '好修辭是讓主角「油桐花」的模樣更鮮明清楚，絕對不是把主題藏起來喔！',
      },
      {
        id: 'replace_facts',
        label: '只要用了修辭，就可以不用寫阿公和家人在山上的互動故事',
        detail: '取代故事人物情節',
        wrongHint: '寫景修辭是為了烘托人物情感與故事驚喜，兩者相輔相成，不能互相取代喔！',
      },
    ],
    correctOptionId: 'vivid_immersion',
    explanation: '譬喻讓形狀色彩更有想像空間，擬人讓花草帶著情感律動，讀者就像跟著主角一起走進桐花山徑！',
    misconceptionTag: 'l06_s3_rhetoric_effect',
  },
  {
    id: 'l06-s3-eff-near-far',
    kind: 'rhetoric_effect',
    badgeLabel: '修辭表達效果品味',
    trailFocus: 'petals',
    excerpt: '先寫枝頭「一簇簇、一球球」花朵，遠望「像新娘身上長長的白紗」，再寫花瓣「踮起腳尖」飄落。',
    prompt: '觀察這三層描寫合在一起的巧思，作者如何帶讀者的眼睛欣賞油桐花？',
    options: [
      {
        id: 'multi_angle',
        label: '結合近看花團、遠眺花海與動態落花，層次分明地展現滿山油桐花之美',
        detail: '由靜到動、由近及遠多層次賞景',
        wrongHint: '',
      },
      {
        id: 'only_night',
        label: '只描寫夜晚關燈後黑漆漆的山路，完全不描寫花朵外形',
        detail: '聚焦夜間昏暗場景',
        wrongHint: '這三句都在細膩描寫雪白油桐花的形狀、遠景與飄落姿態，不是寫黑夜喔！',
      },
      {
        id: 'repeat_same',
        label: '三句都在重複說同一件無聊的事，沒有任何視角變化',
        detail: '反覆重複單一視角',
        wrongHint: '仔細看看：第一句看枝頭花團，第二句遠望整座山坡，第三句看飄落動態，視角其實變化很豐富喔！',
      },
    ],
    correctOptionId: 'multi_angle',
    explanation: '由近處花團、遠景白紗到微風落花舞姿，動靜交織、層次豐富，是很值得效法的寫景技巧！',
    misconceptionTag: 'l06_s3_rhetoric_effect',
  },
];

export function generateMandarin4bL06Stage3Round(
  rng: Mandarin4bL06RngFn = Math.random
): L06Stage3Task[] {
  const distTasks = drawFreshItems({
    deckKey: 'mandarin-4b-l06-s3-dist',
    pool: STAGE3_DISTINGUISH_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER_ID,
  });
  const effTasks = drawFreshItems({
    deckKey: 'mandarin-4b-l06-s3-eff',
    pool: STAGE3_EFFECT_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER_ID,
  });

  return [...distTasks, ...effTasks].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL06Stage3Answer(
  task: L06Stage3Task,
  selectedOptionId: string | null
): Mandarin4bL06EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先讀讀課文摘錄並點選一張修辭或品味卡片，再按下「送出魔法」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `桐花魔法點亮！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint || '再比對一次句子是用「像…」打比方，還是讓花朵做出人的動作與心情喔！',
    misconceptionTag: task.misconceptionTag,
  };
}

/* ============================================================================
 * 第 4 關｜阿公的祕密與客家擂茶解碼（9 題庫，每輪抽 3 題：懸念 1 ＋ 擂茶 1 ＋ 性格舉證 1）
 * ========================================================================== */

export type L06Stage4Kind = 'suspense_clue' | 'leicha_ingredients' | 'character_evidence';

export interface L06Stage4Option {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L06Stage4Task {
  id: string;
  kind: L06Stage4Kind;
  badgeLabel: string;
  contextTitle: string;
  contextText: string;
  prompt: string;
  options: L06Stage4Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL06MisconceptionTag;
}

const STAGE4_SUSPENSE_POOL: readonly L06Stage4Task[] = [
  {
    id: 'l06-s4-sus-not-yet',
    kind: 'suspense_clue',
    badgeLabel: '故事懸念解碼',
    contextTitle: '阿公的口頭禪：「時候未到」',
    contextText: '每當大家好奇追問阿公在山上忙著準備什麼祕密時，阿公總是笑瞇瞇地回答「時候未到」，直到暖春才帶全家上山。',
    prompt: '解開故事懸念！阿公之前為什麼總說「時候未到」，不肯提早帶大家上山？',
    options: [
      {
        id: 'wait_full_bloom',
        label: '他在耐心等待四、五月油桐花盛開到最美時，一次給全家人最難忘的滿山雪白驚喜',
        detail: '配合油桐花自然花期，保留最震撼的團聚時刻',
        wrongHint: '',
      },
      {
        id: 'forgot_way',
        label: '因為阿公忘記通往山上涼亭的步道怎麼走，需要花幾個月慢慢找路',
        detail: '因迷路而延遲出發',
        wrongHint: '阿公對山林花期非常熟悉，絕不是忘記路喔！想想滿山油桐花要在什麼季節才會盛開！',
      },
      {
        id: 'keep_alone',
        label: '因為阿公想自己一個人獨享所有風景，不想讓孫子和家人知道涼亭在哪裡',
        detail: '不願與家人共享祕密基地',
        wrongHint: '如果阿公想獨享，後來就不會特地帶著全家人一起上山賞花、磨擂茶囉！再想想他的貼心理由！',
      },
    ],
    correctOptionId: 'wait_full_bloom',
    explanation: '阿公默默關注山林花況，特意等到油桐花漫山遍野盛開才揭曉，就是為了把最美瞬間送給全家！',
    misconceptionTag: 'l06_s4_suspense_clue',
  },
  {
    id: 'l06-s4-sus-writing-hook',
    kind: 'suspense_clue',
    badgeLabel: '故事懸念解碼',
    contextTitle: '寫作結構觀察：先藏後揭',
    contextText: '課文以《阿公的祕密》當題目，前段先寫家人的好奇與阿公「時候未到」的賣關子，後半段才揭曉桐花與擂茶驚喜。',
    prompt: '作者刻意先賣關子製造「懸念」，而不是第一句就把結局說完，對閱讀有什麼效果？',
    options: [
      {
        id: 'build_curiosity',
        label: '能緊緊勾起讀者的好奇心，讓大家跟著主角一步步期待謎底揭曉的驚喜感動',
        detail: '先鋪陳期待感，再放大揭曉時的喜悅',
        wrongHint: '',
      },
      {
        id: 'make_confused',
        label: '為了故意考倒讀者，讓人讀到最後依然完全不知道阿公做了什麼',
        detail: '讓故事結尾保持模糊不清',
        wrongHint: '故事後半段已經清楚揭曉了桐花花海與客家擂茶喔！想想前面鋪陳懸念讓讀者的心情有什麼變化！',
      },
      {
        id: 'skip_scenery',
        label: '這樣後面就不用描寫油桐花和客家擂茶的細節，可以省下寫作時間',
        detail: '省略後半段場景描寫',
        wrongHint: '課文後半段反而細膩描寫了油桐花海與擂茶體驗，先設懸念是為了讓後半段更吸引人喔！',
      },
    ],
    correctOptionId: 'build_curiosity',
    explanation: '「先設懸念、再揭驚喜」是記敘文很棒的布局技巧，讓讀者跟隨主角一起由好奇轉為滿心驚嘆！',
    misconceptionTag: 'l06_s4_suspense_clue',
  },
  {
    id: 'l06-s4-sus-mood-arc',
    kind: 'suspense_clue',
    badgeLabel: '故事懸念解碼',
    contextTitle: '主角的心情變化線索',
    contextText: '從原本對「阿公的祕密」滿頭問號，到穿過山徑看見滿山雪白油桐花，再到涼亭裡與家人合磨熱呼呼的客家擂茶。',
    prompt: '隨著阿公的祕密一層層解開，主角的心情軌跡最符合哪一項描述？',
    options: [
      {
        id: 'curious_to_joyful',
        label: '從起初的好奇猜測與期待，轉為眼前開闊的驚嘆，最後滿溢幸福與感恩',
        detail: '好奇期待 ➔ 眼前驚嘆 ➔ 團聚溫暖',
        wrongHint: '',
      },
      {
        id: 'angry_to_bored',
        label: '從一開始生氣不想上山，到看到花海後覺得非常無聊想趕快回家',
        detail: '抗拒排斥 ➔ 無聊失落',
        wrongHint: '主角看見油桐花像白紗、像舞者跳舞，還和家人一起開心磨擂茶，完全沒有無聊生氣喔！',
      },
      {
        id: 'nervous_to_scared',
        label: '從頭到尾都非常害怕山上的大樹，連涼亭都不敢走進去',
        detail: '緊張恐懼 ➔ 不敢靠近',
        wrongHint: '全家人在涼亭賞花、喝擂茶的氣氛既溫馨又愉快，不是害怕緊張喔！',
      },
    ],
    correctOptionId: 'curious_to_joyful',
    explanation: '抓準故事裡主角「好奇期待 ➔ 驚嘆讚美 ➔ 溫暖幸福」的心情轉折，就能更深體會課文情感！',
    misconceptionTag: 'l06_s4_suspense_clue',
  },
];

const STAGE4_LEICHA_POOL: readonly L06Stage4Task[] = [
  {
    id: 'l06-s4-lei-three-ingredients',
    kind: 'leicha_ingredients',
    badgeLabel: '客家擂茶解碼',
    contextTitle: '客家傳統茶點探索',
    contextText: '阿公拿出客家傳統陶缽與木製擂棒，邀請全家人把幾樣經典乾料一起細細磨碎，再沖入滾燙熱開水品嘗。',
    prompt: '客家擂茶最具代表性的「三大經典原料」是哪一組？',
    options: [
      {
        id: 'tea_peanut_sesame',
        label: '茶葉、花生、芝麻',
        detail: '清香茶葉搭配香脆堅果與芝麻，磨碎出油後熱水沖泡',
        wrongHint: '',
      },
      {
        id: 'coffee_sugar_ice',
        label: '咖啡豆、方糖、冰塊',
        detail: '以西式冷飲材料調製',
        wrongHint: '客家擂茶是溫熱香濃的傳統客家茶飲，裡面沒有咖啡豆或冰塊喔！想想哪三樣能磨出茶香和堅果油香！',
      },
      {
        id: 'salt_vinegar_pepper',
        label: '食鹽、白醋、辣椒',
        detail: '以重口味酸辣調味料為主',
        wrongHint: '食鹽、白醋和辣椒是廚房酸辣醬料，不是沖泡香醇客家擂茶的三大主角喔！',
      },
    ],
    correctOptionId: 'tea_peanut_sesame',
    explanation: '答對了！茶葉帶來清香，花生與芝麻磨碎後釋放濃郁堅果油脂與香氣，正是客家擂茶的靈魂三寶！',
    misconceptionTag: 'l06_s4_leicha_ingredients',
  },
  {
    id: 'l06-s4-lei-mortar-grooves',
    kind: 'leicha_ingredients',
    badgeLabel: '客家擂茶解碼',
    contextTitle: '陶缽內壁的智慧構造',
    contextText: '仔細觀察左方客家擂茶陶缽的內部，會發現它不像一般光滑的湯碗，而是佈滿一圈圈細密凹凸刻紋。',
    prompt: '客家擂茶陶缽內壁特別刻出細密溝紋，再搭配木製擂棒旋轉研磨，最主要的目的是什麼？',
    options: [
      {
        id: 'increase_friction',
        label: '增加研磨時的摩擦力，讓茶葉、花生與芝麻磨得更細緻出油，沖熱水更香濃',
        detail: '巧用凹凸溝紋把原料細磨成香濃茶粉',
        wrongHint: '',
      },
      {
        id: 'prevent_water',
        label: '為了讓熱水完全倒不進去，只能當作純擺飾品放在櫃子上',
        detail: '僅作裝飾用途而無法沖泡',
        wrongHint: '陶缽是實際用來研磨並沖泡熱擂茶的實用器具，刻紋藏著古人的物理智慧喔！',
      },
      {
        id: 'make_slippery',
        label: '讓陶缽內壁變得比玻璃還滑溜，讓花生顆粒怎麼壓都壓不碎',
        detail: '刻意減少摩擦避免壓碎',
        wrongHint: '如果要把整顆花生和茶葉磨碎，內壁應該要「增加摩擦」才容易磨成粉喔！再看一次選項！',
      },
    ],
    correctOptionId: 'increase_friction',
    explanation: '陶缽內壁的溝紋大幅提升摩擦力，配合木棒順著紋路轉磨，就能把原料磨出細緻又飽滿的香氣！',
    misconceptionTag: 'l06_s4_leicha_ingredients',
  },
  {
    id: 'l06-s4-lei-together-meaning',
    kind: 'leicha_ingredients',
    badgeLabel: '客家擂茶解碼',
    contextTitle: '客家待客之道的溫度',
    contextText: '做擂茶需要花時間輪流接力研磨，阿公沒有直接買現成飲料，而是讓全家人在桐花涼亭裡一起動手磨製再熱水沖泡。',
    prompt: '阿公特地安排全家人圍坐輪流研磨擂茶並共享，這份體驗最想傳遞什麼心意？',
    options: [
      {
        id: 'family_cooperation',
        label: '象徵全家同心協力與客家熱情待客文化，在慢慢研磨中共享溫馨團聚時光',
        detail: '手作接力凝聚情感、傳承文化溫度',
        wrongHint: '',
      },
      {
        id: 'too_lazy',
        label: '只是因為阿公自己偷懶不想動手，故意把辛苦的工作全丟給小朋友做',
        detail: '推託工作不想出力',
        wrongHint: '阿公提前準備所有器具與原料，又陪伴引導大家體驗，這是一份充滿愛心的文化分享喔！',
      },
      {
        id: 'race_speed',
        label: '為了比賽誰十秒內磨最快，磨最慢的人就不能賞油桐花',
        detail: '設定嚴苛競速懲罰',
        wrongHint: '涼亭裡的擂茶時光是悠閒歡樂、互相接力的，並不是殘酷的計時淘汰賽喔！',
      },
    ],
    correctOptionId: 'family_cooperation',
    explanation: '客家擂茶講究「慢慢磨、大家喝」，全家人輪流接力磨出的不只是茶香，更是緊密相連的親情暖意！',
    misconceptionTag: 'l06_s4_leicha_ingredients',
  },
];

const STAGE4_CHARACTER_POOL: readonly L06Stage4Task[] = [
  {
    id: 'l06-s4-char-loving-evidence',
    kind: 'character_evidence',
    badgeLabel: '人物性格推論舉證',
    contextTitle: '有理有據談人物性格',
    contextText: '討論課文人物性格時，不能只憑感覺說「阿公人很好」，還要能從故事裡找出具體的行動當證據。',
    prompt: '如果要證明「阿公是個疼愛家人、樂於分享快樂的長輩」，哪一項課文證據最有說服力？',
    options: [
      {
        id: 'evidence_plan_share',
        label: '阿公細心留心油桐花期，選在花開最美時邀全家上山，還準備客家擂茶帶大家一起動手品嘗',
        detail: '緊扣「用心籌畫賞花＋備妥擂茶共享」的具體行動',
        wrongHint: '',
      },
      {
        id: 'evidence_weather',
        label: '四、五月的山坡上長了許多翠綠大樹和白色油桐花',
        detail: '只描述自然季節景象，未提到阿公的行為',
        wrongHint: '這一句只提到自然風景，並沒有舉出「阿公做了什麼事」來證明他的性格喔！找找包含阿公具體行動的證據！',
      },
      {
        id: 'evidence_guess',
        label: '因為故事題目裡有「阿公」兩個字，所以阿公一定非常愛分享',
        detail: '僅從題目名稱推測，缺乏文本事實',
        wrongHint: '光看題目無法證明人物性格喔！好偵探要從課文裡挑出阿公實際為家人付出的具體行動！',
      },
    ],
    correctOptionId: 'evidence_plan_share',
    explanation: '推論人物性格要「先說特質、再舉具體行動證據」！阿公等花期、備擂茶正是他疼愛家人的鐵證！',
    misconceptionTag: 'l06_s4_character_evidence',
  },
  {
    id: 'l06-s4-char-observant',
    kind: 'character_evidence',
    badgeLabel: '人物性格推論舉證',
    contextTitle: '從「時候未到」看見細心',
    contextText: '在油桐花還沒盛開前，阿公總是耐心觀察山坡變化，不急著帶大家上山，等到滿山雪白時才微笑揭曉祕密。',
    prompt: '從阿公把握油桐花開最美時機的這項舉動，最適合推論出阿公擁有哪一種特質？',
    options: [
      {
        id: 'observant_thoughtful',
        label: '細心觀察自然節氣、懂得為家人耐心規劃美好驚喜的貼心長輩',
        detail: '連結自然觀察力與體貼周到的規劃力',
        wrongHint: '',
      },
      {
        id: 'impatient_rash',
        label: '做事急躁衝動、一想到什麼就馬上拉大家出門的急性子',
        detail: '與耐心等待花開的行為相反',
        wrongHint: '如果阿公是急性子，就不會忍住不說破、耐心說「時候未到」等花開最美囉！',
      },
      {
        id: 'dislike_nature',
        label: '討厭走出戶外、完全不在意植物四季變化的人',
        detail: '與熟悉油桐花期的課文線索矛盾',
        wrongHint: '阿公這麼熟悉油桐花何時盛開、還親自帶全家走進山林涼亭，顯然非常熱愛大自然喔！',
      },
    ],
    correctOptionId: 'observant_thoughtful',
    explanation: '阿公懂得順應自然花期、耐心為全家籌備最棒的賞花日，展現了細心觀察與體貼周到的長輩智慧！',
    misconceptionTag: 'l06_s4_character_evidence',
  },
  {
    id: 'l06-s4-char-family-bond',
    kind: 'character_evidence',
    badgeLabel: '人物性格推論舉證',
    contextTitle: '涼亭裡的祖孫同樂畫面',
    contextText: '滿山雪白油桐花紛飛，阿公笑著示範握棒姿勢，全家人輪流磨擂茶、邊喝茶邊欣賞隨風起舞的花瓣。',
    prompt: '這段涼亭團聚的描寫，最能讓讀者感受到這個家庭怎樣的互動情感？',
    options: [
      {
        id: 'warm_inheritance',
        label: '祖孫彼此珍惜陪伴，在歡笑中自然傳承客家生活情味與溫暖親情',
        detail: '展現跨世代共享自然與文化的親密情感',
        wrongHint: '',
      },
      {
        id: 'strict_quiet',
        label: '長輩規定大家全程不准講話微笑，氣氛十分拘謹嚴肅',
        detail: '與全家歡笑賞花磨茶的描述不符',
        wrongHint: '課文裡連油桐花都彷彿被歡樂氣氛感染而開心跳舞，可見家人之間氣氛非常輕鬆溫馨喔！',
      },
      {
        id: 'separate_screens',
        label: '每個人各自低頭滑手機，沒有任何眼神交流與合作互動',
        detail: '與輪流合磨擂茶的互動情節相反',
        wrongHint: '全家人一起賞花、一起輪流接力磨擂茶，充滿了面對面的溫暖合作與交流喔！',
      },
    ],
    correctOptionId: 'warm_inheritance',
    explanation: '一壺一起磨出來的客家擂茶、一場滿山油桐花雨，把長輩的文化記憶與家人的溫暖陪伴緊緊串連！',
    misconceptionTag: 'l06_s4_character_evidence',
  },
];

export function generateMandarin4bL06Stage4Round(
  rng: Mandarin4bL06RngFn = Math.random
): L06Stage4Task[] {
  const susTasks = drawFreshItems({
    deckKey: 'mandarin-4b-l06-s4-sus',
    pool: STAGE4_SUSPENSE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER_ID,
  });
  const leiTasks = drawFreshItems({
    deckKey: 'mandarin-4b-l06-s4-lei',
    pool: STAGE4_LEICHA_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER_ID,
  });
  const charTasks = drawFreshItems({
    deckKey: 'mandarin-4b-l06-s4-char',
    pool: STAGE4_CHARACTER_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER_ID,
  });

  return [...susTasks, ...leiTasks, ...charTasks].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL06Stage4Answer(
  task: L06Stage4Task,
  selectedOptionId: string | null
): Mandarin4bL06EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張解碼卡片，再按下「送出解碼」核對喔！',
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
      picked?.wrongHint || '再回想課文裡阿公的具體行動與客家擂茶特色，換一張卡片試試看！',
    misconceptionTag: task.misconceptionTag,
  };
}

/* ============================================================================
 * 第 5 關｜桐花親情邏輯挑戰室（動態 6 選 3）
 * - Step 0：CausalDominoGame（4 模板）↔ ContradictionCourtGame（4 模板，雙見證驗證＋中性標籤）
 * - Step 1：迷思抓錯（4 模板）↔ 故事屋線索推理（4 模板）
 * - Step 2：觀察生活細節與親情分享思辨（4 模板）
 * ========================================================================== */

export interface L06Stage5DominoTemplate {
  templateId: string;
  chainBadge: string;
  chainTitle: string;
  orderedSteps: readonly [
    Omit<CausalDominoStep, 'code'>,
    Omit<CausalDominoStep, 'code'>,
    Omit<CausalDominoStep, 'code'>,
    Omit<CausalDominoStep, 'code'>,
  ];
  slotHints: [string, string, string, string];
  summaryText: string;
}

const STAGE5_DOMINO_TEMPLATES: readonly L06Stage5DominoTemplate[] = [
  {
    templateId: 'tung_secret_reveal',
    chainBadge: '桐花因果骨牌',
    chainTitle: '排出「阿公的祕密」從悄悄籌畫到滿山揭曉的 4 步順序！',
    orderedSteps: [
      {
        id: 'tsr-1',
        tag: '山林觀察',
        text: '阿公常上山細心照料涼亭環境，並默默留意油桐樹的花苞動態。',
      },
      {
        id: 'tsr-2',
        tag: '保留懸念',
        text: '家人好奇追問時，阿公笑著說「時候未到」，想等最美時刻再揭曉。',
      },
      {
        id: 'tsr-3',
        tag: '全家出發',
        text: '等到四、五月油桐花盛開，阿公歡喜邀請全家人沿著山徑走上涼亭。',
      },
      {
        id: 'tsr-4',
        tag: '驚喜揭曉',
        text: '走出樹林視野豁然開朗，漫山遍野雪白花海讓全家人讚嘆不已。',
      },
    ],
    slotHints: [
      '先想想一開始阿公還沒揭曉祕密前，在山上默默觀察準備什麼？',
      '阿公還在等花開、面對家人追問時，說了哪一句留住懸念的話？',
      '等到花期真正來臨時，阿公接著帶全家人做了什麼行動？',
      '最後一步才是走上涼亭、眼前豁然開朗看到滿山油桐花的驚喜揭曉喔！',
    ],
    summaryText: '默默留心花期 ➔ 「時候未到」留懸念 ➔ 盛開日邀全家上山 ➔ 滿山雪白驚喜揭曉，每一步都藏著阿公的貼心！',
  },
  {
    templateId: 'hakka_leicha_craft',
    chainBadge: '擂茶因果骨牌',
    chainTitle: '排出涼亭裡「客家擂茶濃香誕生」的 4 步製作因果鏈！',
    orderedSteps: [
      {
        id: 'hlc-1',
        tag: '備妥器具',
        text: '在木涼亭石桌上擺出內壁刻滿細密溝紋的陶缽與木製擂棒。',
      },
      {
        id: 'hlc-2',
        tag: '投入原料',
        text: '把茶葉、花生與芝麻三大客家擂茶經典原料依序放入陶缽中。',
      },
      {
        id: 'hlc-3',
        tag: '接力研磨',
        text: '全家人輪流握緊擂棒，順著陶缽刻紋用力把原料細細磨碎出油。',
      },
      {
        id: 'hlc-4',
        tag: '沖泡共享',
        text: '倒進滾燙熱開水攪拌均勻，盛碗端給大家品嘗濃郁的堅果茶香。',
      },
    ],
    slotHints: [
      '動手做擂茶前，第一步得先準備好哪兩樣關鍵器具放在桌上？',
      '器具擺好後，得先放進哪三大原料才能開始研磨？',
      '原料放進陶缽後，必須先經過哪一步用力研磨的動作才能釋放香氣？',
      '最後一步才是沖入熱開水攪拌、盛碗共享香醇客家擂茶喔！',
    ],
    summaryText: '備好刻紋陶缽與木棒 ➔ 放入茶葉花生芝麻 ➔ 全家輪流細磨出油 ➔ 熱水沖泡共享，就是客家擂茶香濃的祕訣！',
  },
  {
    templateId: 'spring_petal_dance',
    chainBadge: '賞花因果骨牌',
    chainTitle: '排出「微風油桐花舞」由綻放到飄落山徑的 4 步自然鏈！',
    orderedSteps: [
      {
        id: 'spd-1',
        tag: '花團綻放',
        text: '暖春四、五月時，高大的油桐樹枝頭開滿一簇簇、一球球雪白花朵。',
      },
      {
        id: 'spd-2',
        tag: '山風輕拂',
        text: '一陣陣清涼柔和的山風穿過山谷，輕輕吹拂過層層錯落的樹冠。',
      },
      {
        id: 'spd-3',
        tag: '空中旋舞',
        text: '受風輕搖的潔白花朵離枝飄落，像舞者踮起腳尖在半空中旋轉。',
      },
      {
        id: 'spd-4',
        tag: '花徑留美',
        text: '飄落的花瓣鋪滿山間石階，成為全家人駐足欣賞的雪白花徑。',
      },
    ],
    slotHints: [
      '得先有花朵在枝頭盛開，後面才會有花瓣隨風飄落喔！找找最早的起點！',
      '花開滿枝頭後，是哪一股自然力量輕輕吹拂過樹冠？',
      '山風吹拂後，油桐花在空中展現了什麼樣的優雅動態？',
      '花瓣在空中旋轉墜落後，最後停留在哪裡形成美麗畫面呢？',
    ],
    summaryText: '枝頭花團盛開 ➔ 山風輕拂樹冠 ➔ 潔白花朵旋轉飄落 ➔ 鋪成雪白花徑，自然景致環環相扣！',
  },
  {
    templateId: 'eco_trail_picnic',
    chainBadge: '踏青因果骨牌',
    chainTitle: '排出「有禮貌的桐花家族踏青日」的 4 步實踐順序！',
    orderedSteps: [
      {
        id: 'etp-1',
        tag: '行前準備',
        text: '出發賞花前全家自備環保水壺與餐盒，並約定共同愛護山林。',
      },
      {
        id: 'etp-2',
        tag: '友善賞花',
        text: '沿著桐花山徑放輕腳步，只用眼睛與鏡頭欣賞枝頭花簇不攀折樹枝。',
      },
      {
        id: 'etp-3',
        tag: '涼亭共茶',
        text: '在涼亭裡跟阿公合作磨製客家擂茶，邊喝暖茶邊分享生活趣事。',
      },
      {
        id: 'etp-4',
        tag: '無痕告別',
        text: '離開前收齊隨身物品並帶走垃圾，把潔淨桐花山林留給下一組訪客。',
      },
    ],
    slotHints: [
      '出門踏青的第一步，要先在家做好什麼環保行前準備？',
      '走進油桐花步道時，應該先遵守哪一項友善賞花舉動？',
      '欣賞完山徑風景來到涼亭後，全家人一起享受了什麼溫馨互動？',
      '行程結束準備離開山林前，最後一步該做什麼無痕收尾呢？',
    ],
    summaryText: '自備環保用品 ➔ 友善賞花不折枝 ➔ 涼亭共茶聊親情 ➔ 帶走垃圾留潔淨，讓美好桐花季年年延續！',
  },
];

export interface L06Stage5CourtTemplate {
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  rawClues: readonly [
    Omit<ContradictionClue, 'code'>,
    Omit<ContradictionClue, 'code'>,
    Omit<ContradictionClue, 'code'>,
    Omit<ContradictionClue, 'code'>,
  ];
  /** rawClues 中前兩張為經雙見證世界驗證的唯一衝突對 */
  conflictPair: readonly [string, string];
  rawReasons: readonly [ContradictionReason, ContradictionReason, ContradictionReason];
  resolutionSummary: string;
}

const STAGE5_COURT_TEMPLATES: readonly L06Stage5CourtTemplate[] = [
  {
    templateId: 'leicha_ingredients_log',
    caseBadge: '故事屋矛盾法庭',
    caseTitle: '涼亭裡的擂茶準備紀錄有兩張互相衝突，請抓出打架的 2 張卡並選出理由！',
    rawClues: [
      {
        id: 'lil-a',
        speaker: '小宇的筆記',
        badgeText: '茶點紀錄',
        text: '阿公準備的是傳統客家擂茶，陶缽裡放入茶葉、花生與芝麻一起研磨出香氣。',
      },
      {
        id: 'lil-b',
        speaker: '小晴的筆記',
        badgeText: '茶坊觀察',
        text: '陶缽裡完全沒有放進任何花生、芝麻或茶葉，只用冷水泡了兩片薄荷葉就端上桌。',
      },
      {
        id: 'lil-c',
        speaker: '爸爸的筆記',
        badgeText: '器具記錄',
        text: '木涼亭石桌上擺著一組內壁有細密刻紋的陶缽和一根木製擂棒。',
      },
      {
        id: 'lil-d',
        speaker: '媽媽的筆記',
        badgeText: '團聚花絮',
        text: '全家人圍坐在涼亭四周，邊欣賞山谷景色邊輪流接力體驗手作茶飲。',
      },
    ],
    conflictPair: ['lil-a', 'lil-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張寫陶缽裡放了茶葉、花生與芝麻研磨，另一張卻說完全沒放這三樣、只用冷水泡薄荷，原料說法直接相反。',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '木涼亭石桌上本來就不能同時擺放陶缽和木製擂棒。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '全家人不可能一邊欣賞山谷景色一邊在涼亭裡體驗手作茶飲。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '茶點紀錄與茶坊觀察對「陶缽裡到底有沒有放入茶葉、花生、芝麻」完全相反，因此構成唯一衝突對！',
  },
  {
    templateId: 'tung_bloom_timing',
    caseBadge: '故事屋矛盾法庭',
    caseTitle: '山林導覽板上有四張今日花況筆記，找出說法正面打架的 2 張！',
    rawClues: [
      {
        id: 'tbt-a',
        speaker: '山林筆記甲',
        badgeText: '花況記錄',
        text: '今天山坡正值油桐花盛開期，放眼望去漫山遍野都是一簇簇雪白花朵。',
      },
      {
        id: 'tbt-b',
        speaker: '山林筆記乙',
        badgeText: '樹冠觀察',
        text: '今天整座山坡連一朵油桐花都還沒開，枝頭上只有光禿禿的枯枝。',
      },
      {
        id: 'tbt-c',
        speaker: '山林筆記丙',
        badgeText: '步道記錄',
        text: '沿著林間小徑往上走到涼亭後，四周山谷的視野頓時變得十分開闊。',
      },
      {
        id: 'tbt-d',
        speaker: '山林筆記丁',
        badgeText: '氣候記錄',
        text: '午後山間吹起陣陣清涼微風，走起步道來相當舒爽宜人。',
      },
    ],
    conflictPair: ['tbt-a', 'tbt-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張說今天滿山遍野都是盛開油桐花，另一張卻說連一朵花都還沒開只有枯枝，同日花況完全互相矛盾。',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '走上涼亭後視野開闊，就一定不可能吹起清涼的山風。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '只要步道在樹林裡，就永遠無法走到視野開闊的涼亭。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '同一座山坡不可能同一天既「漫山遍野盛開」又「連一朵都沒開」，抓出這對花況衝突卡就破案了！',
  },
  {
    templateId: 'rhetoric_notebook',
    caseBadge: '故事屋矛盾法庭',
    caseTitle: '讀書會整理了四張課文修辭觀察卡，哪 2 張對同一句話的判斷互相打架？',
    rawClues: [
      {
        id: 'rnb-a',
        speaker: '第一組筆記',
        badgeText: '修辭整理',
        text: '「滿山油桐花像新娘身上長長的白紗」是用「像」字打比方的譬喻修辭。',
      },
      {
        id: 'rnb-b',
        speaker: '第二組筆記',
        badgeText: '句型觀察',
        text: '「滿山油桐花像新娘身上長長的白紗」完全沒有打比方，而是讓白紗開口說話跳舞的擬人修辭。',
      },
      {
        id: 'rnb-c',
        speaker: '第三組筆記',
        badgeText: '疊詞整理',
        text: '課文運用「一簇簇」「一球球」等疊詞，讓雪白花團的畫面顯得飽滿立體。',
      },
      {
        id: 'rnb-d',
        speaker: '第四組筆記',
        badgeText: '文體筆記',
        text: '《阿公的祕密》是一篇融合山林賞花與祖孫親情的溫馨記敘文。',
      },
    ],
    conflictPair: ['rnb-a', 'rnb-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '兩張筆記分析同一句「像新娘身上長長的白紗」，一張說是用「像」打比方的譬喻，另一張卻否認打比方並說是擬人，判斷直接衝突。',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '記敘文裡不能同時使用疊詞和修辭手法來描寫風景。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '「一簇簇」「一球球」並不能出現在描寫油桐花的段落中。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '同一句「像新娘身上長長的白紗」不可能同時既是打比方的譬喻、又完全沒打比方，這兩張筆記正面衝突！',
  },
  {
    templateId: 'grandpa_secret_clue',
    caseBadge: '故事屋矛盾法庭',
    caseTitle: '家庭旅行手冊收錄了四段回顧文字，請抓出對「阿公如何保密」說法打架的 2 張！',
    rawClues: [
      {
        id: 'gsc-a',
        speaker: '手冊筆記一',
        badgeText: '對話回顧',
        text: '花開前家人追問山上祕密時，阿公總是笑說「時候未到」，特地保密到花盛開那天才揭曉。',
      },
      {
        id: 'gsc-b',
        speaker: '手冊筆記二',
        badgeText: '行程回顧',
        text: '阿公從頭到尾都沒保密，早在花還沒開前就把驚喜內容和滿山照片提前全部說完公開了。',
      },
      {
        id: 'gsc-c',
        speaker: '手冊筆記三',
        badgeText: '美食回顧',
        text: '在涼亭裡喝到自己親手參與研磨的客家擂茶，讓每個人心裡都暖呼呼的。',
      },
      {
        id: 'gsc-d',
        speaker: '手冊筆記四',
        badgeText: '心情回顧',
        text: '這趟賞油桐花與品擂茶的春日聚會，成為全家人珍藏已久的美好回憶。',
      },
    ],
    conflictPair: ['gsc-a', 'gsc-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張記錄阿公笑說「時候未到」保密到花開才揭曉，另一張卻說阿公完全沒保密早就全部公開，兩者無法同時成立。',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '自己動手研磨客家擂茶就不會讓人覺得心裡暖呼呼的。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '賞油桐花與品擂茶不可能成為全家人的春日美好回憶。',
        isCorrect: false,
      },
    ],
    resolutionSummary: '一張說阿公留懸念保密到花盛開，一張說阿公早就全盤公開從未保密，兩張回顧直接互相打架！',
  },
];

export interface L06Stage5MythReason {
  id: string;
  text: string;
  wrongHint: string;
}

export interface L06Stage5MythTask {
  id: string;
  kind: 'story_myth';
  badgeLabel: string;
  statementQuote: string;
  isStatementCorrect: boolean;
  reasons: L06Stage5MythReason[];
  correctReasonId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL06MisconceptionTag;
}

const STAGE5_MYTH_POOL: readonly L06Stage5MythTask[] = [
  {
    id: 'l06-s5-myth-rhetoric',
    kind: 'story_myth',
    badgeLabel: '修辭觀念迷思抓錯',
    statementQuote: '小軒說：「只要句子裡寫到油桐花、樹木這些植物，就一律都是擬人修辭，絕對不可能是譬喻修辭！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-ok',
        text: '修辭要看描寫手法：把花比喻成「像長長的白紗」是譬喻，讓花「點頭、踮腳跳舞」才是擬人，植物兩種都能用！',
        wrongHint: '',
      },
      {
        id: 'r-w1',
        text: '因為譬喻只能用來形容人類，完全不能拿來描寫自然界的花草樹木。',
        wrongHint: '自然景物很常用譬喻來打比方（例如把油桐花比作白紗或五月雪），再選一句更準確的理由！',
      },
      {
        id: 'r-w2',
        text: '因為植物不會走路，所以課文裡根本沒有出現過擬人修辭。',
        wrongHint: '課文裡確實有用擬人寫油桐花「點點頭、開心的跳起舞來」喔！差別在於要看句子怎麼描寫！',
      },
    ],
    correctReasonId: 'r-ok',
    explanation: '判斷修辭不能只看寫了什麼物體，而要看「是打比方（譬喻）」還是「賦予人的動作情感（擬人）」！',
    misconceptionTag: 'l06_s5_myth_check',
  },
  {
    id: 'l06-s5-myth-polyphone',
    kind: 'story_myth',
    badgeLabel: '多音字觀念迷思抓錯',
    statementQuote: '小威說：「『層層錯落』和『丟三落四』的『落』長得一模一樣，所以不管放在哪裡都一律唸 ㄌㄨㄛˋ！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-ok',
        text: '多音字要看語境詞義：「層層錯落」唸 ㄌㄨㄛˋ，但「丟三落四」表示遺漏，正確要唸 ㄌㄠˋ！',
        wrongHint: '',
      },
      {
        id: 'r-w1',
        text: '其實兩個詞都應該唸 ㄌㄠˋ，國語裡根本沒有 ㄌㄨㄛˋ 這個讀音。',
        wrongHint: '「落葉」「層層錯落」都是唸 ㄌㄨㄛˋ 喔！兩個詞的意思不同，讀音也不同！',
      },
      {
        id: 'r-w2',
        text: '只要把「丟三落四」的「落」改寫成「洛」字，就能解決多音字問題。',
        wrongHint: '不能隨意亂改別字喔！「丟三落四」就是「落」字，差別在依詞義選正確讀音！',
      },
    ],
    correctReasonId: 'r-ok',
    explanation: '記住多音字黃金原則「字隨義讀」：先看這個詞在句子裡的意思，讀音自然不會錯！',
    misconceptionTag: 'l06_s5_myth_check',
  },
  {
    id: 'l06-s5-myth-leicha',
    kind: 'story_myth',
    badgeLabel: '客家文化迷思抓錯',
    statementQuote: '小安說：「客家擂茶只要把冰塊和汽水倒進杯子搖一搖就好了，完全不需要陶缽、擂棒或花生、芝麻。」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-ok',
        text: '傳統客家擂茶特色是用刻紋陶缽與木擂棒，將茶葉、花生、芝麻細細磨碎，再沖入熱開水品嘗！',
        wrongHint: '',
      },
      {
        id: 'r-w1',
        text: '客家擂茶確實是用汽水調的，只是多加了幾朵油桐花瓣而已。',
        wrongHint: '注意喔！油桐花並不是用來泡茶喝的，傳統客家擂茶是溫熱研磨茶葉、花生與芝麻喔！',
      },
      {
        id: 'r-w2',
        text: '客家擂茶只需要木棒敲打空碗發出聲音，裡面不需要放任何原料。',
        wrongHint: '擂茶的「擂」是研磨原料，不是只敲空碗喔！找找說出真正三大原料與步驟的那句理由！',
      },
    ],
    correctReasonId: 'r-ok',
    explanation: '刻紋陶缽、木製擂棒加上茶葉、花生、芝麻細磨熱沖，才是原汁原味的客家擂茶文化！',
    misconceptionTag: 'l06_s5_myth_check',
  },
  {
    id: 'l06-s5-myth-etiquette',
    kind: 'story_myth',
    badgeLabel: '賞花禮儀迷思抓錯',
    statementQuote: '小琪說：「山坡上油桐花開得漫山遍野這麼多，我們直接爬樹攀折一大把花枝回家插瓶，反正沒關係！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'r-ok',
        text: '攀折樹枝會傷害油桐樹並破壞滿山景觀，用眼睛欣賞或輕拾地上已飄落的完好花瓣才是有禮貌的賞花客！',
        wrongHint: '',
      },
      {
        id: 'r-w1',
        text: '其實應該把整棵油桐樹連根拔起搬回陽臺，這樣比折枝更方便每天看。',
        wrongHint: '連根拔起更會傷害山林生態喔！想想怎麼愛護花木、把美景留給大家一起共享！',
      },
      {
        id: 'r-w2',
        text: '爬樹折花只要動作快、不要被其他遊客看到就完全沒有影響。',
        wrongHint: '不管有沒有人看到，折斷花枝都會讓樹木受傷並減少其他訪客賞花的機會喔！',
      },
    ],
    correctReasonId: 'r-ok',
    explanation: '尊重自然、不攀折花木，只帶走照片與回憶，這份滿山雪白的美景才能讓每個人都看見！',
    misconceptionTag: 'l06_s5_myth_check',
  },
];

export interface L06Stage5DeductionCard {
  id: string;
  title: string;
  subtitle: string;
  wrongHint: string;
}

export interface L06Stage5DeductionTask {
  id: string;
  kind: 'story_deduction';
  badgeLabel: string;
  prompt: string;
  clues: [string, string, string];
  cards: [
    L06Stage5DeductionCard,
    L06Stage5DeductionCard,
    L06Stage5DeductionCard,
    L06Stage5DeductionCard,
  ];
  correctCardId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL06MisconceptionTag;
}

const STAGE5_DEDUCTION_POOL: readonly L06Stage5DeductionTask[] = [
  {
    id: 'l06-s5-ded-mortar',
    kind: 'story_deduction',
    badgeLabel: '桐花故事屋線索推理',
    prompt: '逐條核對三條線索，先「排除」不符檔案，再鎖定唯一的客家故事物件！',
    clues: [
      '線索一：它不是自然界裡會隨風飄落的植物花瓣或樹枝。',
      '線索二：它被阿公擺在涼亭石桌上，用來親手製作溫熱的客家傳統茶飲。',
      '線索三：它的內壁特別設計出細密刻紋，能增加摩擦力磨碎茶葉、花生與芝麻。',
    ],
    cards: [
      {
        id: 'card-mortar',
        title: '客家擂茶陶缽',
        subtitle: '內壁佈滿細密溝紋的傳統陶製研磨器皿',
        wrongHint: '',
      },
      {
        id: 'card-tung-petal',
        title: '雪白油桐花瓣',
        subtitle: '四、五月隨微風旋轉飄落的五瓣白花',
        wrongHint: '線索一已經排除了自然界會飄落的花瓣喔！再看線索三提到的內壁細密刻紋！',
      },
      {
        id: 'card-pavilion-roof',
        title: '山坡木涼亭屋頂',
        subtitle: '替登山賞花家人遮陽擋風的木造建築',
        wrongHint: '木涼亭屋頂並不是擺在石桌上、用來研磨茶葉花生芝麻的器具喔！',
      },
      {
        id: 'card-glass-cup',
        title: '光滑透明冷水杯',
        subtitle: '杯壁平滑無刻紋、用來盛裝冰涼開水',
        wrongHint: '注意線索三說「內壁有細密刻紋、能增加摩擦磨碎茶葉花生芝麻」，光滑冷水杯對不上喔！',
      },
    ],
    correctCardId: 'card-mortar',
    explanation: '三個條件全數命中「客家擂茶陶缽」——內壁細密刻紋正是它研磨出濃郁茶香的聰明設計！',
    misconceptionTag: 'l06_s5_deduction_clue',
  },
  {
    id: 'l06-s5-ded-personify',
    kind: 'story_deduction',
    badgeLabel: '桐花故事屋線索推理',
    prompt: '根據三條語文線索排除干擾卡，鎖定符合條件的課文句子！',
    clues: [
      '線索一：它描寫的主角是油桐花，不是客家擂茶的沖泡過程。',
      '線索二：這句裡沒有出現「像、宛如、彷彿」這些打比方的喻詞。',
      '線索三：它賦予油桐花像人一樣「聽見、點頭、開心跳舞」的感官與動作。',
    ],
    cards: [
      {
        id: 'card-nod-dance',
        title: '枝頭上的油桐花聽了，也忍不住點點頭，開心的跳起舞來。',
        subtitle: '課文經典寫景佳句甲',
        wrongHint: '',
      },
      {
        id: 'card-white-veil',
        title: '滿山潔白的油桐花，遠遠望去，像新娘身上長長的白紗。',
        subtitle: '課文經典寫景佳句乙',
        wrongHint: '這一句出現了「像」字打比方，違反線索二囉！找找賦予花朵「點頭、跳舞」的那一句！',
      },
      {
        id: 'card-petal-carpet',
        title: '落滿石階的油桐花瓣，彷彿替山徑鋪上一條雪白地毯。',
        subtitle: '課文延伸寫景佳句丙',
        wrongHint: '這一句用了「彷彿」把花瓣比作地毯，不符合線索二與線索三喔！',
      },
      {
        id: 'card-leicha-pour',
        title: '把茶葉、花生和芝麻磨碎，沖入熱開水就成了香濃擂茶。',
        subtitle: '客家茶飲製作說明句丁',
        wrongHint: '線索一排除了描寫擂茶沖泡過程的句子喔！回頭看描寫油桐花會點頭跳舞的那一張！',
      },
    ],
    correctCardId: 'card-nod-dance',
    explanation: '沒用喻詞、直接把油桐花寫成會聽話、點點頭又開心跳舞的小舞者，正是課文經典擬人句！',
    misconceptionTag: 'l06_s5_deduction_clue',
  },
  {
    id: 'l06-s5-ded-kaikuo',
    kind: 'story_deduction',
    badgeLabel: '桐花故事屋線索推理',
    prompt: '核對三條字詞線索，排除不符語詞，鎖定唯一的本課焦點語詞！',
    clues: [
      '線索一：它不是由重複字組成的疊詞（如「一簇簇」「一球球」）。',
      '線索二：它裡面藏著一個「門」部字，而且門字框裡面是「活」字。',
      '線索三：它用來形容走出濃密樹林、走上山頂涼亭後寬廣無阻的視野。',
    ],
    cards: [
      {
        id: 'card-kaikuo',
        title: '開闊',
        subtitle: '本課核心語詞卡甲',
        wrongHint: '',
      },
      {
        id: 'card-cucu',
        title: '一簇簇',
        subtitle: '本課核心語詞卡乙',
        wrongHint: '線索一已經排除了疊詞喔！再檢查線索二「門字框裡藏著活字」！',
      },
      {
        id: 'card-shihou',
        title: '時候未到',
        subtitle: '本課核心語詞卡丙',
        wrongHint: '「時候未到」是用來表示時機尚未成熟，裡面也沒有門部「闊」字喔！',
      },
      {
        id: 'card-menre',
        title: '悶熱',
        subtitle: '延伸對照語詞卡丁',
        wrongHint: '「悶」字裡面是「心」不是「活」，而且意思和寬廣舒暢的視野相反喔！',
      },
    ],
    correctCardId: 'card-kaikuo',
    explanation: '非疊詞、門裡藏「活」、形容視野寬廣明亮，三條線索精準鎖定本課語詞「開闊」！',
    misconceptionTag: 'l06_s5_deduction_clue',
  },
  {
    id: 'l06-s5-ded-secret',
    kind: 'story_deduction',
    badgeLabel: '桐花故事屋線索推理',
    prompt: '整合三條故事線索，找出最符合「阿公的祕密」真正核心的檔案卡！',
    clues: [
      '線索一：它不是只用金錢買來的玩具或昂貴電玩禮物。',
      '線索二：它需要配合四、五月的自然花期，因此阿公之前總笑說「時候未到」。',
      '線索三：它結合了滿山雪白花景與涼亭裡全家人動手磨製的暖心客家茶香。',
    ],
    cards: [
      {
        id: 'card-tung-leicha',
        title: '滿山油桐花海與涼亭客家擂茶團聚',
        subtitle: '阿公用心籌畫的春日家族驚喜',
        wrongHint: '',
      },
      {
        id: 'card-arcade-gift',
        title: '藏在抽屜裡的新款掌上遊戲機',
        subtitle: '百貨商場買到的電子玩具',
        wrongHint: '線索一就排除了金錢買來的玩具喔！再看線索二提到的四、五月自然花期！',
      },
      {
        id: 'card-winter-snow',
        title: '寒冬高山上堆雪人打雪仗之旅',
        subtitle: '冬季高海拔賞雪活動',
        wrongHint: '線索二說的是四、五月的自然花期，且線索三提到了涼亭客家茶香，不是冬天賞雪喔！',
      },
      {
        id: 'card-secret-map',
        title: '埋在後院土裡的一箱古代金幣',
        subtitle: '尋寶故事常見的黃金寶箱',
        wrongHint: '阿公的祕密是一份結合自然花期與客家茶香的親情驚喜，不是埋在土裡的金幣喔！',
      },
    ],
    correctCardId: 'card-tung-leicha',
    explanation: '最珍貴的寶藏不是昂貴物品，而是阿公順應自然花期、親手為全家人保留的賞桐與擂茶團聚回憶！',
    misconceptionTag: 'l06_s5_deduction_clue',
  },
];

export interface L06Stage5DecisionOption {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L06Stage5DecisionTask {
  id: string;
  badgeLabel: string;
  scenario: string;
  prompt: string;
  options: L06Stage5DecisionOption[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: Mandarin4bL06MisconceptionTag;
}

const STAGE5_DECISION_POOL: readonly L06Stage5DecisionTask[] = [
  {
    id: 'l06-s5-dec-family-hike',
    badgeLabel: '親情分享思辨',
    scenario: '週末你想學阿公一樣，替平常辛苦照顧家人的阿嬤和爸媽策畫一趟「春季賞花小旅行」。',
    prompt: '細心觀察家人的生活細節後，哪一種規劃最能展現《阿公的祕密》裡貼心分享的精神？',
    options: [
      {
        id: 'thoughtful_pace',
        label: '先查詢花開時節與平緩步道，準備長輩喜歡的溫茶與點心，沿途配合阿嬤步調邊走邊聊',
        detail: '留意季節細節、顧及長輩體力並用心陪伴分享',
        wrongHint: '',
      },
      {
        id: 'rush_steep',
        label: '不顧大家體力挑選最陡峭的登山路線，自己一路狂奔到山頂再催促阿嬤走快點',
        detail: '只顧自己速度，忽略長輩安全與感受',
        wrongHint: '為家人準備驚喜最重要的是體貼大家的需求與步調！自己往前衝會讓阿嬤覺得吃力又孤單喔！',
      },
      {
        id: 'secret_forever',
        label: '發現公園開滿漂亮花朵後決定永遠不告訴家人，自己一個人藏在心裡就好',
        detail: '獨自保留而未與家人共享快樂',
        wrongHint: '阿公保留祕密是為了等最美時刻和全家分享，把快樂分享給家人會讓幸福加倍喔！',
      },
    ],
    correctOptionId: 'thoughtful_pace',
    explanation: '像阿公一樣細心留意花期與家人需要，慢下腳步共賞風景、共享暖茶，就是最棒的親情規劃師！',
    misconceptionTag: 'l06_s5_family_sharing',
  },
  {
    id: 'l06-s5-dec-culture-share',
    badgeLabel: '親情分享思辨',
    scenario: '班上舉辦「家鄉味道故事會」，你想把課文裡跟阿公學到的客家擂茶文化介紹給同學認識。',
    prompt: '哪一種分享方式最能呈現客家擂茶背後的文化智慧與長輩心意？',
    options: [
      {
        id: 'share_craft_heart',
        label: '介紹茶葉、花生、芝麻三大原料與刻紋陶缽原理，並分享全家人輪流接力研磨的溫暖故事',
        detail: '兼顧傳統器具智慧、原料知識與家族情感溫度',
        wrongHint: '',
      },
      {
        id: 'mock_old',
        label: '覺得用手磨茶太花時間落伍了，建議同學以後全都改成喝市售含糖手搖飲就好',
        detail: '輕視傳統手藝與手作共聚意義',
        wrongHint: '慢慢研磨正是客家待客之道與全家凝聚感情的珍貴處，不該因為花時間就覺得落伍喔！',
      },
      {
        id: 'make_up_recipe',
        label: '懶得查資料也懶得問長輩，隨口胡編說客家擂茶是用醬油跟胡椒粉泡出來的',
        detail: '未尊重真實文化而隨意杜撰',
        wrongHint: '介紹家鄉與長輩文化要帶著尊重與求證精神，胡亂編造會讓同學產生錯誤印象喔！',
      },
    ],
    correctOptionId: 'share_craft_heart',
    explanation: '把器具智慧、三大原料和祖孫合作研磨的故事一起分享出去，你就是最棒的客家文化小大使！',
    misconceptionTag: 'l06_s5_family_sharing',
  },
  {
    id: 'l06-s5-dec-notice-care',
    badgeLabel: '親情分享思辨',
    scenario: '放學回家時，你發現平常總幫大家張羅晚餐的阿公今天看起來有點累，悄悄坐在客廳揉肩膀。',
    prompt: '讀完《阿公的祕密》學會細心觀察身邊家人後，此刻你怎麼回應最溫暖？',
    options: [
      {
        id: 'active_care',
        label: '主動倒一杯溫開水給阿公、幫他輕輕搥背，並說「阿公今天辛苦了，我來幫忙擺碗筷！」',
        detail: '敏銳察覺家人辛苦，立刻用溫柔行動回饋關愛',
        wrongHint: '',
      },
      {
        id: 'ignore_play',
        label: '假裝沒看到阿公很累，立刻衝進房間玩遊戲，直到吃飯時才喊肚子餓',
        detail: '忽略長輩疲憊，把家人的付出視為理所當然',
        wrongHint: '家人默默為我們付出很多，當我們細心察覺長輩累了時，一個小小的關心就能讓他很窩心喔！',
      },
      {
        id: 'complain_dinner',
        label: '大聲抱怨今天的晚餐怎麼還沒端上桌，催促阿公趕快進廚房再多炒兩道菜',
        detail: '缺乏同理心反而增加長輩負擔',
        wrongHint: '換位思考一下，阿公已經在揉肩膀了，這時候最需要的是家人的體貼分擔與感謝喔！',
      },
    ],
    correctOptionId: 'active_care',
    explanation: '親情是雙向的！細心察覺家人的小細節，主動端杯溫水、分擔家務，也能替阿公製造暖心小驚喜！',
    misconceptionTag: 'l06_s5_family_sharing',
  },
  {
    id: 'l06-s5-dec-eco-memory',
    badgeLabel: '親情分享思辨',
    scenario: '四、五月全家來到油桐花步道野餐賞花，石階上灑落許多雪白完好的花瓣，涼亭旁也有其他賞花家庭。',
    prompt: '怎麼做最能同時兼顧「珍惜親情時光」與「守護桐花山林之美」？',
    options: [
      {
        id: 'gentle_eco_share',
        label: '把自備點心分給家人細品、用地上自然落花排個愛心拍合照，離開前帶走所有垃圾並保持輕聲有禮',
        detail: '善用自然落花留影、零傷害植物並友善共享公共涼亭',
        wrongHint: '',
      },
      {
        id: 'shake_tree',
        label: '為了拍出「漫天落花」的照片，使勁用力搖晃油桐樹幹並把樹枝拉斷下來揮舞',
        detail: '暴力搖樹折枝會傷害樹木與花苞',
        wrongHint: '靜靜等微風吹落花瓣就非常浪漫，用力搖樹或拉斷樹枝會嚴重傷害油桐樹喔！',
      },
      {
        id: 'leave_trash',
        label: '吃完點心把包裝袋和飲料杯塞在涼亭長椅底下，想說反正會有清潔人員來收',
        detail: '遺留垃圾汙染潔淨山林環境',
        wrongHint: '山林美景靠大家共同維護，自己帶上山的包裝一定要隨手帶下山喔！',
      },
    ],
    correctOptionId: 'gentle_eco_share',
    explanation: '用地上自然飄落的花瓣拍照留念、溫柔對待花木又隨手帶走垃圾，這才是滿分的桐花家族旅人！',
    misconceptionTag: 'l06_s5_family_sharing',
  },
];

export type L06Stage5NewTask = CausalDominoQuestion | ContradictionCourtQuestion;
export type L06Stage5ClassicTask = L06Stage5MythTask | L06Stage5DeductionTask;

export interface Mandarin4bL06Stage5DynamicRound {
  signature: string;
  newKind: CausalThinkingGameKind;
  newTask: L06Stage5NewTask;
  classicTask: L06Stage5ClassicTask;
  decisionTask: L06Stage5DecisionTask;
}

export function generateMandarin4bL06Stage5Round(
  rng: Mandarin4bL06RngFn = Math.random,
  options?: CausalStage5PoolOptions & { excludeSignatures?: ReadonlySet<string> }
): Mandarin4bL06Stage5DynamicRound {
  const { newKind, classicSlot } = pickNextCausalPoolKinds(rng, options);
  const excluded = options?.excludeSignatures ?? options?.prevSignatures;

  let newTask: L06Stage5NewTask;
  if (newKind === 'causal_domino') {
    const candidates = STAGE5_DOMINO_TEMPLATES.filter((t) => !excluded?.has(`cd:${t.templateId}`));
    const pool = candidates.length > 0 ? candidates : STAGE5_DOMINO_TEMPLATES;
    const [tpl] = drawFreshItems({
      deckKey: 'mandarin-4b-l06-s5-domino',
      pool,
      getId: (t) => t.templateId,
      count: 1,
      rng,
      semesterId: G4S2_SEMESTER_ID,
    });
    newTask = buildShuffledCausalDominoQuestion({
      id: `md-4b-l06-cd-${tpl.templateId}`,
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
      deckKey: 'mandarin-4b-l06-s5-court',
      pool,
      getId: (t) => t.templateId,
      count: 1,
      rng,
      semesterId: G4S2_SEMESTER_ID,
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
      id: `md-4b-l06-cc-${tpl.templateId}`,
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

  let classicTask: L06Stage5ClassicTask;
  if (classicSlot === 'detective') {
    const [raw] = drawFreshItems({
      deckKey: 'mandarin-4b-l06-s5-myth',
      pool: STAGE5_MYTH_POOL,
      getId: (t) => t.id,
      count: 1,
      rng,
      semesterId: G4S2_SEMESTER_ID,
    });
    classicTask = {
      ...raw,
      reasons: shuffleWithoutOriginalOrder(raw.reasons, rng, (r) => r.id),
    };
  } else {
    const [raw] = drawFreshItems({
      deckKey: 'mandarin-4b-l06-s5-deduction',
      pool: STAGE5_DEDUCTION_POOL,
      getId: (t) => t.id,
      count: 1,
      rng,
      semesterId: G4S2_SEMESTER_ID,
    });
    classicTask = {
      ...raw,
      cards: shuffleWithoutOriginalOrder(raw.cards, rng, (c) => c.id) as [
        L06Stage5DeductionCard,
        L06Stage5DeductionCard,
        L06Stage5DeductionCard,
        L06Stage5DeductionCard,
      ],
    };
  }

  const [rawDec] = drawFreshItems({
    deckKey: 'mandarin-4b-l06-s5-decision',
    pool: STAGE5_DECISION_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER_ID,
  });
  const decisionTask: L06Stage5DecisionTask = {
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

export function evaluateL06Stage5Myth(
  task: L06Stage5MythTask,
  verdict: 'correct' | 'wrong' | null,
  selectedReasonId: string | null
): Mandarin4bL06EvalResult {
  if (!verdict) {
    return {
      passed: false,
      feedback: '請先判斷這段說法「正確」還是「有問題」，再挑出白話理由喔！',
    };
  }
  const expectedVerdict = task.isStatementCorrect ? 'correct' : 'wrong';
  if (verdict !== expectedVerdict) {
    return {
      passed: false,
      feedback:
        '先停下來想想《阿公的祕密》裡的課文知識與賞花禮儀——這段說法真的沒有漏洞嗎？換個判斷再試試看！',
      misconceptionTag: task.misconceptionTag,
    };
  }
  if (!selectedReasonId) {
    return {
      passed: false,
      feedback: '判斷對方向囉！請接著在下方點選最合理的一句白話理由！',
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
      picked?.wrongHint || '這句理由和課文事實有點出入，再仔細讀一讀另外兩句理由喔！',
    misconceptionTag: task.misconceptionTag,
  };
}

export function evaluateL06Stage5Deduction(
  task: L06Stage5DeductionTask,
  selectedCardId: string | null
): Mandarin4bL06EvalResult {
  if (!selectedCardId) {
    return {
      passed: false,
      feedback: '請先用「排除」刪掉不合條件的卡片，再點選唯一符合全部線索的目標卡！',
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
    misconceptionTag: task.misconceptionTag,
  };
}

export function evaluateL06Stage5Decision(
  task: L06Stage5DecisionTask,
  selectedOptionId: string | null
): Mandarin4bL06EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一個最能展現細心觀察與親情分享精神的做法喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `暖心滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback:
      picked?.wrongHint || '想想看哪一種做法既體貼家人、又能守護桐花山林與傳統文化喔！',
    misconceptionTag: task.misconceptionTag,
  };
}

/** 匯出題庫常數供壓力測試、>=2× 題庫審計、標籤完整度與防破梗合規掃描 */
export const MANDARIN_4B_L06_STAGE5_COURT_TEMPLATES_FOR_AUDIT = STAGE5_COURT_TEMPLATES;
export const MANDARIN_4B_L06_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT = STAGE5_DOMINO_TEMPLATES;

export const MANDARIN_4B_L06_POOLS_FOR_AUDIT = {
  stage1: {
    similarChar: STAGE1_SIMILAR_CHAR_POOL,
    componentRadical: STAGE1_COMPONENT_POOL,
    polyphone: STAGE1_POLYPHONE_POOL,
  },
  stage2: {
    reduplication: STAGE2_REDUPLICATION_POOL,
    vocabContext: STAGE2_VOCAB_CONTEXT_POOL,
    misuse: STAGE2_MISUSE_POOL,
  },
  stage3: {
    distinguish: STAGE3_DISTINGUISH_POOL,
    effect: STAGE3_EFFECT_POOL,
  },
  stage4: {
    suspense: STAGE4_SUSPENSE_POOL,
    leicha: STAGE4_LEICHA_POOL,
    character: STAGE4_CHARACTER_POOL,
  },
  stage5: {
    domino: STAGE5_DOMINO_TEMPLATES,
    court: STAGE5_COURT_TEMPLATES,
    myth: STAGE5_MYTH_POOL,
    deduction: STAGE5_DEDUCTION_POOL,
    decision: STAGE5_DECISION_POOL,
  },
} as const;
