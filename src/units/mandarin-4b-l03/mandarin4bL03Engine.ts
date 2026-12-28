/**
 * 翰林四下國語第 3 課《石虎兄妹》（作者：李偉文・第一人稱生態故事）純邏輯引擎
 * - 零 React 依賴、零語音依賴、零紅叉、零斜線分數
 * - 全程透過 drawFreshItems(..., semesterId: 'g4s2') 達成跨輪防膩與學期隔離
 * - 所有靜態題庫量均嚴格 >= 單輪抽題數之 2 倍，保證相鄰兩輪重疊題數為 0
 * - 統一答錯回饋：首錯絕不洩漏答案、保留作答並提供針對性線索；每個錯誤標籤皆對應 MANDARIN_4B_L03_MISCONCEPTION_TAGS
 * - 第 5 關直接輸出共用思維元件（CausalDominoGame ＋ ContradictionCourtGame），經雙見證世界驗證且標籤保持完全中性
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

export type Mandarin4bL03RngFn = () => number;

const G4S2_SEMESTER = 'g4s2' as const;

/* ============================================================================
 * 通用工具：防原序洗牌與檢核結果型別
 * ========================================================================== */

export function shuffleWithoutOriginalOrder<T>(
  items: readonly T[],
  rng: Mandarin4bL03RngFn = Math.random,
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

export interface Mandarin4bL03EvalResult {
  passed: boolean;
  feedback: string;
  misconceptionTag?: string;
}

/* ============================================================================
 * 第 1 關｜形近字＆多音字山林偵探（題庫 12 題，每輪抽 4 題：形近 2 ＋ 多音 1 ＋ 嘆詞 1）
 * ========================================================================== */

export type L03Stage1Category = 'similar_char' | 'polyphone' | 'interjection_char';

export interface L03Stage1Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L03Stage1Task {
  id: string;
  category: L03Stage1Category;
  categoryBadge: string;
  pairChip: string;
  prompt: string;
  sentenceBefore: string;
  blankLabel: string;
  sentenceAfter: string;
  options: L03Stage1Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: string;
}

const STAGE1_SIMILAR_POOL: readonly L03Stage1Task[] = [
  {
    id: 'l03-s1-sim-bang',
    category: 'similar_char',
    categoryBadge: '形近字辨析',
    pairChip: '傍／旁／榜',
    prompt: '形容太陽快下山、接近黃昏的時分，空格裡應該填入哪一個字？',
    sentenceBefore: '石虎妹妹在',
    blankLabel: '？',
    sentenceAfter: '晚時撥了撥哥哥的尾巴，看著橘黃色夕陽照進樹洞。',
    options: [
      {
        id: 'bang_time',
        label: '傍',
        subLabel: '人部・靠近、臨近',
        wrongHint: '',
      },
      {
        id: 'pang_side',
        label: '旁',
        subLabel: '方部・側面、側邊',
        wrongHint: '「旁」常組成「旁邊、兩旁」，表示位置在側面；形容臨近黃昏時分需要加上人字旁喔！',
      },
      {
        id: 'bang_list',
        label: '榜',
        subLabel: '木部・告示、名次',
        wrongHint: '「榜」常組成「榜樣、金榜」，與名次或模範有關；再看看哪一個字能和「晚」搭配表示黃昏時分！',
      },
    ],
    correctOptionId: 'bang_time',
    explanation: '「傍晚」的「傍」是人部，有靠近、臨近的意思，形容太陽西下接近夜晚的時分！',
    misconceptionTag: 'l03_similar_char',
  },
  {
    id: 'l03-s1-sim-feng',
    category: 'similar_char',
    categoryBadge: '形近字辨析',
    pairChip: '縫／逢／峰',
    prompt: '描寫夕陽穿過樹洞細小狹長的空隙照進來，空格應該選哪一個字？',
    sentenceBefore: '橘黃色的夕陽穿過樹洞的',
    blankLabel: '？',
    sentenceAfter: '隙，溫柔的照在石虎哥哥黃黑相間的尾巴上。',
    options: [
      {
        id: 'feng_crack',
        label: '縫',
        subLabel: '糸部・細長裂口',
        wrongHint: '',
      },
      {
        id: 'feng_meet',
        label: '逢',
        subLabel: '辵部・遇見、相見',
        wrongHint: '「逢」是辵部，用在「重逢、每逢」，指相遇；形容細小裂口空隙的詞要用糸部的字喔！',
      },
      {
        id: 'feng_peak',
        label: '峰',
        subLabel: '山部・高聳山頂',
        wrongHint: '「峰」是山部，用在「山峰、高峰」；樹洞裡透光的小空隙不是山頂，再換一個部首想想！',
      },
    ],
    correctOptionId: 'feng_crack',
    explanation: '「縫隙」的「縫」是糸部，原指布料接縫，引申為細小的裂口或空隙！',
    misconceptionTag: 'l03_similar_char',
  },
  {
    id: 'l03-s1-sim-jie',
    category: 'similar_char',
    categoryBadge: '形近字辨析',
    pairChip: '捷／接／睫',
    prompt: '形容石虎哥哥鑽出樹洞的動作又快又靈巧，空格該選哪一個字？',
    sentenceBefore: '哥哥一邊說，一邊敏',
    blankLabel: '？',
    sentenceAfter: '的鑽出樹洞，朝起起伏伏的山坡跑過去。',
    options: [
      {
        id: 'jie_nimble',
        label: '捷',
        subLabel: '手部・迅速靈巧',
        wrongHint: '',
      },
      {
        id: 'jie_connect',
        label: '接',
        subLabel: '手部・相連、收受',
        wrongHint: '「接」用在「接受、接力、連接」，表示承接或相連；形容身手迅速靈巧的「敏＿＿」右邊部件不同喔！',
      },
      {
        id: 'jie_lash',
        label: '睫',
        subLabel: '目部・眼瞼毛髮',
        wrongHint: '「睫」是目部，指眼睛上的「睫毛」；形容靈巧快速移動的動作與眼睛毛髮無關喔！',
      },
    ],
    correctOptionId: 'jie_nimble',
    explanation: '「敏捷」形容動作迅速又靈巧，剛好寫出石虎哥哥輕快鑽出樹洞的模樣！',
    misconceptionTag: 'l03_similar_char',
  },
  {
    id: 'l03-s1-sim-an',
    category: 'similar_char',
    categoryBadge: '形近字辨析',
    pairChip: '黯／暗／音',
    prompt: '描寫黑夜降臨、連星光都顯得灰暗沒有光彩，空格裡該選哪一個字？',
    sentenceBefore: '石虎妹妹環顧四周，黑夜來臨，連天上的星星都',
    blankLabel: '？',
    sentenceAfter: '淡無光。',
    options: [
      {
        id: 'an_dim',
        label: '黯',
        subLabel: '黑部・灰暗無神',
        wrongHint: '',
      },
      {
        id: 'an_dark',
        label: '暗',
        subLabel: '日部・光線不足',
        wrongHint: '「暗」常組成「黑暗、暗處」；課文成語「＿＿淡無光」強調深沉灰暗與心情低落，要用黑部的字喔！',
      },
      {
        id: 'yin_sound',
        label: '音',
        subLabel: '音部・聲響樂音',
        wrongHint: '「音」表示聲音（如音樂、聲音），無法形容星光微弱灰暗的樣子喔！再找找黑部的字！',
      },
    ],
    correctOptionId: 'an_dim',
    explanation: '「黯淡無光」的「黯」為黑部，不僅寫夜空微弱星光，更烘托出妹妹找不到哥哥的焦急心情！',
    misconceptionTag: 'l03_similar_char',
  },
];

const STAGE1_POLYPHONE_POOL: readonly L03Stage1Task[] = [
  {
    id: 'l03-s1-poly-jian-4',
    category: 'polyphone',
    categoryBadge: '一字多音辨讀',
    pairChip: '間：ㄐㄧㄢˋ vs. ㄐㄧㄢ',
    prompt: '夕陽照在哥哥黃色與黑色交錯間隔的尾巴上，引號裡的「間」該怎麼唸？',
    sentenceBefore: '橘黃色的夕陽照在哥哥黃黑相「',
    blankLabel: '間',
    sentenceAfter: '」的尾巴上，真是美麗極了。',
    options: [
      {
        id: 'jian4',
        label: 'ㄐㄧㄢˋ',
        subLabel: '四聲讀音',
        wrongHint: '',
      },
      {
        id: 'jian1',
        label: 'ㄐㄧㄢ',
        subLabel: '一聲讀音',
        wrongHint: '一聲 ㄐㄧㄢ 用在「中間、房間、時間」；表示兩種顏色交錯間隔的「相間」，要唸四聲喔！',
      },
      {
        id: 'jian3',
        label: 'ㄐㄧㄢˇ',
        subLabel: '三聲讀音',
        wrongHint: '「間」這個多音字只有一聲與四聲兩種常見讀音，表示交錯隔開時要選四聲喔！',
      },
    ],
    correctOptionId: 'jian4',
    explanation: '「黃黑相間」的「間」表示隔開、交錯排列，與「間隔、間斷」一樣都唸四聲 ㄐㄧㄢˋ！',
    misconceptionTag: 'l03_polyphone',
  },
  {
    id: 'l03-s1-poly-she-4',
    category: 'polyphone',
    categoryBadge: '一字多音辨讀',
    pairChip: '舍：ㄕㄜˋ vs. ㄕㄜˇ',
    prompt: '石虎妹妹循著腳印來到鄉間農家房屋前，引號裡的「舍」該怎麼唸？',
    sentenceBefore: '妹妹仔細跟著哥哥的腳印，來到淺山旁的一戶農「',
    blankLabel: '舍',
    sentenceAfter: '」。',
    options: [
      {
        id: 'she4',
        label: 'ㄕㄜˋ',
        subLabel: '四聲讀音',
        wrongHint: '',
      },
      {
        id: 'she3',
        label: 'ㄕㄜˇ',
        subLabel: '三聲讀音',
        wrongHint: '三聲 ㄕㄜˇ 指放棄、割捨（如「四捨五入、施捨」）；「農舍、宿舍」指居住的房屋，要唸四聲喔！',
      },
      {
        id: 'she2',
        label: 'ㄕㄜˊ',
        subLabel: '二聲讀音',
        wrongHint: '多音字「舍」沒有二聲讀音喔！想想「宿舍、校舍」指房子時是唸幾聲！',
      },
    ],
    correctOptionId: 'she4',
    explanation: '「農舍」是指農村裡的房屋建築，與「宿舍、房舍」一樣，這裡的「舍」唸四聲 ㄕㄜˋ！',
    misconceptionTag: 'l03_polyphone',
  },
  {
    id: 'l03-s1-poly-feng-4',
    category: 'polyphone',
    categoryBadge: '一字多音辨讀',
    pairChip: '縫：ㄈㄥˋ vs. ㄈㄥˊ',
    prompt: '傍晚的夕陽從樹洞細小的裂口透進來，引號裡的「縫」該怎麼唸？',
    sentenceBefore: '傍晚橘黃色的夕陽穿過樹洞的「',
    blankLabel: '縫',
    sentenceAfter: '」隙，喚醒了準備覓食的兄妹。',
    options: [
      {
        id: 'feng4',
        label: 'ㄈㄥˋ',
        subLabel: '四聲讀音',
        wrongHint: '',
      },
      {
        id: 'feng2',
        label: 'ㄈㄥˊ',
        subLabel: '二聲讀音',
        wrongHint: '二聲 ㄈㄥˊ 表示用針線把布料連起來的動作（如「縫補、裁縫」）；名詞「裂縫、縫隙」要唸四聲喔！',
      },
      {
        id: 'feng1',
        label: 'ㄈㄥ',
        subLabel: '一聲讀音',
        wrongHint: '「縫」依詞性分為二聲（動詞縫補）和四聲（名詞裂口空隙），沒有一聲讀音喔！',
      },
    ],
    correctOptionId: 'feng4',
    explanation: '名詞指空隙裂口（縫隙、門縫）唸四聲 ㄈㄥˋ；動詞指用針線連接（縫衣服）才唸二聲 ㄈㄥˊ！',
    misconceptionTag: 'l03_polyphone',
  },
  {
    id: 'l03-s1-poly-xiang-1',
    category: 'polyphone',
    categoryBadge: '一字多音辨讀',
    pairChip: '相：ㄒㄧㄤ vs. ㄒㄧㄤˋ',
    prompt: '句中描寫尾巴毛色「彼此交錯」的模樣，引號裡的「相」應該怎麼唸？',
    sentenceBefore: '夕陽映在石虎黃黑「',
    blankLabel: '相',
    sentenceAfter: '」間的尾巴上，展現淺山動物的自然保護色。',
    options: [
      {
        id: 'xiang1',
        label: 'ㄒㄧㄤ',
        subLabel: '一聲讀音',
        wrongHint: '',
      },
      {
        id: 'xiang4',
        label: 'ㄒㄧㄤˋ',
        subLabel: '四聲讀音',
        wrongHint: '四聲 ㄒㄧㄤˋ 用在「相片、長相、宰相」指外貌或官職；「互相、相間」表示彼此交錯，要唸一聲喔！',
      },
      {
        id: 'xiang3',
        label: 'ㄒㄧㄤˇ',
        subLabel: '三聲讀音',
        wrongHint: '「相」只有一聲（互相、相處）與四聲（相片、相貌）兩種讀音，再選一次喔！',
      },
    ],
    correctOptionId: 'xiang1',
    explanation: '「相間」表示兩種顏色彼此交錯排列，和「互相、相伴」一樣唸一聲 ㄒㄧㄤ！',
    misconceptionTag: 'l03_polyphone',
  },
];

const STAGE1_INTERJECTION_POOL: readonly L03Stage1Task[] = [
  {
    id: 'l03-s1-int-yi',
    category: 'interjection_char',
    categoryBadge: '嘆詞語境用字',
    pairChip: '咦／唉／呼',
    prompt: '石虎妹妹突然發現熟悉的山坡出現一條陌生灰路，心裡充滿疑惑驚奇，開頭最適合用哪個嘆詞？',
    sentenceBefore: '「',
    blankLabel: '？',
    sentenceAfter: '？原本起起伏伏的綠山坡，怎麼突然多出一條筆直的灰色區塊？」',
    options: [
      {
        id: 'yi',
        label: '咦',
        subLabel: '口部・帶問號語氣',
        wrongHint: '',
      },
      {
        id: 'ai',
        label: '唉',
        subLabel: '口部・長聲嘆氣',
        wrongHint: '「唉」常用來表達無奈或惋惜嘆氣；這裡句末是問號，表達「突然發現奇怪事物」的疑惑驚奇喔！',
      },
      {
        id: 'hu',
        label: '呼',
        subLabel: '口部・吐氣放寬心',
        wrongHint: '「呼」常用在危機解除後鬆一口氣的時候；妹妹此刻正滿頭疑問看著陌生的灰色區塊，再換一個試試！',
      },
    ],
    correctOptionId: 'yi',
    explanation: '「咦？」常放在問句開頭，生動表現突然遇見意料之外事物時的驚訝與疑惑！',
    misconceptionTag: 'l03_interjection_char',
  },
  {
    id: 'l03-s1-int-ai',
    category: 'interjection_char',
    categoryBadge: '嘆詞語境用字',
    pairChip: '唉／哇／嘿',
    prompt: '保育員看見淺山森林因過度開發而縮小，忍不住感嘆惋惜，句子開頭最適合哪個嘆詞？',
    sentenceBefore: '「',
    blankLabel: '？',
    sentenceAfter: '！淺山樹林被馬路切得零零碎碎，石虎兄妹覓食的路越來越危險了。」',
    options: [
      {
        id: 'ai',
        label: '唉',
        subLabel: '口部・低沉嘆息',
        wrongHint: '',
      },
      {
        id: 'wa',
        label: '哇',
        subLabel: '口部・興奮讚嘆',
        wrongHint: '「哇」通常帶著開心讚嘆或驚呼的語氣，不適合用來感嘆棲地縮小的惋惜心情喔！',
      },
      {
        id: 'hei',
        label: '嘿',
        subLabel: '口部・輕快打招呼',
        wrongHint: '「嘿」是呼喚打招呼或開心起頭的語氣；這裡要表達擔憂與惋惜的嘆氣聲，換一個字看看！',
      },
    ],
    correctOptionId: 'ai',
    explanation: '「唉！」用來表現嘆氣、惋惜或無奈的情緒，最適合放在關心棲地危機的感嘆句開頭！',
    misconceptionTag: 'l03_interjection_char',
  },
  {
    id: 'l03-s1-int-hu',
    category: 'interjection_char',
    categoryBadge: '嘆詞語境用字',
    pairChip: '呼／喂／哼',
    prompt: '看見哥哥被好心人細心檢查後平安放回溪邊，妹妹緊繃的心情終於放下，最適合用哪個嘆詞？',
    sentenceBefore: '「',
    blankLabel: '？',
    sentenceAfter: '！太好了，哥哥沒有受傷，終於能平安回到樹洞的家了！」',
    options: [
      {
        id: 'hu',
        label: '呼',
        subLabel: '口部・長吐一口氣',
        wrongHint: '',
      },
      {
        id: 'wei',
        label: '喂',
        subLabel: '口部・高聲叫喚',
        wrongHint: '「喂」是遠距離呼喚別人的聲音，無法表現緊張解除、鬆了一口氣的安心感喔！',
      },
      {
        id: 'heng',
        label: '哼',
        subLabel: '口部・鼻音不滿',
        wrongHint: '「哼」常用來表現生氣、不服氣或不以為然的語氣；妹妹此時十分欣慰安心，再換一個試試！',
      },
    ],
    correctOptionId: 'hu',
    explanation: '「呼！」模擬長長吐出一口氣的聲音，生動傳達擔心許久後終於放心的欣慰心情！',
    misconceptionTag: 'l03_interjection_char',
  },
  {
    id: 'l03-s1-int-wa',
    category: 'interjection_char',
    categoryBadge: '嘆詞語境用字',
    pairChip: '哇／哎呀／咦',
    prompt: '看到夕陽把石虎哥哥黃黑相間的尾巴照得閃閃發亮，忍不住讚嘆好美，最適合用哪個嘆詞？',
    sentenceBefore: '「',
    blankLabel: '？',
    sentenceAfter: '！橘黃色的夕陽照在哥哥尾巴上，真是太美了！」',
    options: [
      {
        id: 'wa',
        label: '哇',
        subLabel: '口部・驚喜讚嘆',
        wrongHint: '',
      },
      {
        id: 'aiya',
        label: '哎呀',
        subLabel: '口部・慌張懊惱',
        wrongHint: '「哎呀」多用於突然發生小意外或懊惱的時刻；這裡是開心的讚美眼前的美景喔！',
      },
      {
        id: 'yi',
        label: '咦',
        subLabel: '口部・困惑不解',
        wrongHint: '「咦」偏向覺得奇怪或納悶的語氣；欣賞夕陽餘暉讚嘆「太美了」，需要更有驚喜感的嘆詞！',
      },
    ],
    correctOptionId: 'wa',
    explanation: '「哇！」能夠直接展現眼前一亮、由衷讚嘆美好的驚喜情緒！',
    misconceptionTag: 'l03_interjection_char',
  },
];

export function generateMandarin4bL03Stage1Round(
  rng: Mandarin4bL03RngFn = Math.random
): L03Stage1Task[] {
  const sims = drawFreshItems({
    deckKey: 'mandarin-4b-l03-s1-sim',
    pool: STAGE1_SIMILAR_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const polys = drawFreshItems({
    deckKey: 'mandarin-4b-l03-s1-poly',
    pool: STAGE1_POLYPHONE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const ints = drawFreshItems({
    deckKey: 'mandarin-4b-l03-s1-int',
    pool: STAGE1_INTERJECTION_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });

  return [...sims, ...polys, ...ints].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL03Stage1Answer(
  task: L03Stage1Task,
  selectedOptionId: string | null
): Mandarin4bL03EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先從上方三張山林辨識卡點選一張，再按下「送出辨識」喔！',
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
      picked?.wrongHint || '再對照一下句子的意思與部首或聲調線索，換一張卡片試試看！',
    misconceptionTag: task.misconceptionTag,
  };
}

/* ============================================================================
 * 第 2 關｜嘆詞語氣＆生態語詞活用站（題庫 12 題，每輪抽 4 題：嘆詞語氣 2 ＋ 語詞 1 ＋ 抓誤用 1）
 * ========================================================================== */

export type L03Stage2Category = 'interjection_tone' | 'eco_vocab' | 'misuse_detective';

export interface L03Stage2Option {
  id: string;
  label: string;
  subLabel: string;
  wrongHint: string;
}

export interface L03Stage2Task {
  id: string;
  category: L03Stage2Category;
  categoryBadge: string;
  focusChip: string;
  prompt: string;
  sampleSentence: string;
  options: L03Stage2Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: string;
}

const STAGE2_TONE_POOL: readonly L03Stage2Task[] = [
  {
    id: 'l03-s2-tone-surprise',
    category: 'interjection_tone',
    categoryBadge: '嘆詞情緒判讀',
    focusChip: '嘆詞「咦？」',
    prompt: '讀一讀這句山林對話，句首的嘆詞「咦？」最能傳達出哪一種情緒語氣？',
    sampleSentence: '「咦？這道比哥哥跑得還快的巨大黑影究竟是什麼東西？」',
    options: [
      {
        id: 'tone_surprise',
        label: '驚訝與疑惑',
        subLabel: '遇見從未看過的新奇或陌生現象',
        wrongHint: '',
      },
      {
        id: 'tone_relief',
        label: '欣慰與放心',
        subLabel: '擔憂的事情圓滿解決後鬆口氣',
        wrongHint: '石虎妹妹才剛被飛快閃過的黑影嚇一跳，還搞不清楚那是什麼，此時還沒放鬆安心喔！',
      },
      {
        id: 'tone_regret',
        label: '惋惜與嘆息',
        subLabel: '對無法挽回的損失感到遺憾',
        wrongHint: '句末加上問號追問「究竟是什麼」，重點是吃驚與納悶，不是嘆氣惋惜喔！',
      },
    ],
    correctOptionId: 'tone_surprise',
    explanation: '「咦？」搭配問號，最能傳達角色遇見意料之外事物時驚訝又疑惑的心情！',
    misconceptionTag: 'l03_interjection_tone',
  },
  {
    id: 'l03-s2-tone-regret',
    category: 'interjection_tone',
    categoryBadge: '嘆詞情緒判讀',
    focusChip: '嘆詞「唉！」',
    prompt: '讀一讀這段淺山導覽員說的話，句首嘆詞「唉！」主要表達哪一種語氣？',
    sampleSentence: '「唉！如果馬路旁早點架起生態廊道，這些淺山小動物就不必冒險穿越車道了。」',
    options: [
      {
        id: 'tone_regret',
        label: '惋惜與無奈',
        subLabel: '對現況感到心疼與遺憾',
        wrongHint: '',
      },
      {
        id: 'tone_cheer',
        label: '歡呼與讚美',
        subLabel: '看到開心成果大聲喝采',
        wrongHint: '句中提到「如果早點……就不必冒險」，口氣帶著心疼與感嘆，並不是歡呼喝采喔！',
      },
      {
        id: 'tone_call',
        label: '遠距呼喚',
        subLabel: '朝遠方喊人吸引對方注意',
        wrongHint: '「唉」是吐氣嘆息的語氣詞，並不是像「喂」那樣用來呼叫遠方同伴喔！',
      },
    ],
    correctOptionId: 'tone_regret',
    explanation: '「唉！」配上假設句「如果早點……」，流露出保育員心疼石虎處境的惋惜與無奈！',
    misconceptionTag: 'l03_interjection_tone',
  },
  {
    id: 'l03-s2-tone-relief',
    category: 'interjection_tone',
    categoryBadge: '嘆詞情緒判讀',
    focusChip: '嘆詞「呼！」',
    prompt: '讀一讀故事重逢前的這句心聲，句首的「呼！」最能表現哪一種語氣？',
    sampleSentence: '「呼！好心人檢查完哥哥沒有受傷，還餵他吃了魚，終於在溪邊放他回來了！」',
    options: [
      {
        id: 'tone_relief',
        label: '欣慰與安心',
        subLabel: '懸著的心終於放下、感到慶幸',
        wrongHint: '',
      },
      {
        id: 'tone_angry',
        label: '生氣與抱怨',
        subLabel: '對他人行為感到憤怒不滿',
        wrongHint: '好心人細心照護並放走哥哥，妹妹此時心裡滿滿感謝與慶幸，一點都不生氣喔！',
      },
      {
        id: 'tone_doubt',
        label: '懷疑與質問',
        subLabel: '對眼前發生的事半信半疑',
        wrongHint: '妹妹親眼看到哥哥平安歸來，語氣是大大鬆了一口氣，而不是懷疑質問喔！',
      },
    ],
    correctOptionId: 'tone_relief',
    explanation: '「呼！」就像長吐一口氣，把整夜擔憂終於轉為安心與欣慰的情緒寫活了！',
    misconceptionTag: 'l03_interjection_tone',
  },
  {
    id: 'l03-s2-tone-affection',
    category: 'interjection_tone',
    categoryBadge: '嘆詞與句末語氣',
    focusChip: '語氣詞「啦／哇」',
    prompt: '課文裡「哥哥起床啦！」與「跑哇跑，經過竹林」，句中的「啦、哇」讓故事讀起來有什麼感覺？',
    sampleSentence: '「哥哥起床啦，我肚子餓了。」……「跑哇跑，經過竹林，穿過田野，路過農舍。」',
    options: [
      {
        id: 'tone_lively',
        label: '親切自然又有活力',
        subLabel: '貼近兄妹日常互動的童趣與輕快節奏',
        wrongHint: '',
      },
      {
        id: 'tone_strict',
        label: '嚴肅生硬像發布命令',
        subLabel: '帶有冰冷距離感與強制語調',
        wrongHint: '「起床啦」帶著撒嬌催促，「跑哇跑」輕快又生動，讀起來可一點都不嚴肅冰冷喔！',
      },
      {
        id: 'tone_sad',
        label: '悲傷沉重充滿哭泣聲',
        subLabel: '呈現失去希望的低沉氣氛',
        wrongHint: '這是傍晚剛起床準備一起出門覓食的片段，兄妹精神滿滿，不是悲傷的氣氛喔！',
      },
    ],
    correctOptionId: 'tone_lively',
    explanation: '加上「啦」「哇」等語氣助詞，讓石虎兄妹的對話與奔跑畫面顯得格外親切生動！',
    misconceptionTag: 'l03_interjection_tone',
  },
];

const STAGE2_VOCAB_POOL: readonly L03Stage2Task[] = [
  {
    id: 'l03-s2-voc-agile',
    category: 'eco_vocab',
    categoryBadge: '生態語詞應用',
    focusChip: '敏捷／環顧／迴盪',
    prompt: '形容小石虎在竹林與樹枝間移動非常迅速靈活，空格裡最適合填入哪個語詞？',
    sampleSentence: '這隻小石虎身手十分【＿＿】，一眨眼就輕巧躍上山坡旁的岩石。',
    options: [
      {
        id: 'agile',
        label: '敏捷',
        subLabel: '迅速而靈巧',
        wrongHint: '',
      },
      {
        id: 'dim',
        label: '黯淡',
        subLabel: '灰暗不明亮',
        wrongHint: '「黯淡」用來形容光線或色彩灰暗沒有光澤，不能用來形容動作迅速靈活喔！',
      },
      {
        id: 'echo',
        label: '迴盪',
        subLabel: '聲音在空間裡迴旋飄浮',
        wrongHint: '「迴盪」大多用來描寫聲音或話語在耳邊久久不散，無法形容跳躍的身手喔！',
      },
    ],
    correctOptionId: 'agile',
    explanation: '「敏捷」精準描寫石虎輕巧迅速的動作，也是本課描寫哥哥鑽出樹洞的關鍵詞！',
    misconceptionTag: 'l03_eco_vocab',
  },
  {
    id: 'l03-s2-voc-lookaround',
    category: 'eco_vocab',
    categoryBadge: '生態語詞應用',
    focusChip: '環顧四周',
    prompt: '形容哥哥不見蹤影後，妹妹焦急地朝前後左右四面張望，空格最適合哪個語詞？',
    sampleSentence: '夜色越來越深，妹妹停下腳步【＿＿】，希望能找到哥哥的身影。',
    options: [
      {
        id: 'lookaround',
        label: '環顧四周',
        subLabel: '向周圍各方察看張望',
        wrongHint: '',
      },
      {
        id: 'undulate',
        label: '起起伏伏',
        subLabel: '高低不平、連綿起伏的樣子',
        wrongHint: '「起起伏伏」是形容山坡或波浪高低不平的形狀，不是「向周圍張望」的動作喔！',
      },
      {
        id: 'overjoyed',
        label: '又驚又喜',
        subLabel: '既吃驚又歡喜',
        wrongHint: '哥哥還沒找到，妹妹正在擔心張望，不是遇見驚喜的時刻喔！再找找表示四處察看的語詞！',
      },
    ],
    correctOptionId: 'lookaround',
    explanation: '「環顧四周」的「環」指周圍、「顧」指回頭看，傳神寫出妹妹四處張望找哥哥的模樣！',
    misconceptionTag: 'l03_eco_vocab',
  },
  {
    id: 'l03-s2-voc-echo',
    category: 'eco_vocab',
    categoryBadge: '生態語詞應用',
    focusChip: '迴盪',
    prompt: '形容那句溫暖的話一直在耳邊與心裡反覆響起、久久難忘，空格最適合哪個語詞？',
    sampleSentence: '「石虎和我們一樣，都是大自然的孩子。」這句話一直在妹妹耳邊【＿＿】。',
    options: [
      {
        id: 'echo',
        label: '迴盪',
        subLabel: '聲音或話語迴旋飄浮不散',
        wrongHint: '',
      },
      {
        id: 'agile',
        label: '敏捷',
        subLabel: '動作迅速靈巧',
        wrongHint: '「敏捷」形容行動快速俐落，並不能用來形容話語在耳邊久久不忘喔！',
      },
      {
        id: 'gap',
        label: '縫隙',
        subLabel: '細小狹長的空隙',
        wrongHint: '「縫隙」是名詞，指樹洞或門窗間的裂縫，放進句子裡唸起來不通順喔！',
      },
    ],
    correctOptionId: 'echo',
    explanation: '「迴盪」把好心人的溫柔叮嚀寫成在山谷與耳畔久久縈繞的餘音，讓感動延續到故事之外！',
    misconceptionTag: 'l03_eco_vocab',
  },
  {
    id: 'l03-s2-voc-undulate',
    category: 'eco_vocab',
    categoryBadge: '生態語詞應用',
    focusChip: '起起伏伏',
    prompt: '描寫淺山丘陵地勢高低連綿、柔和綿延的樣子，空格最適合哪個語詞？',
    sampleSentence: '遠方【＿＿】的淺山丘陵長滿竹林與草叢，是台灣石虎世代居住的家園。',
    options: [
      {
        id: 'undulate',
        label: '起起伏伏',
        subLabel: '高低不平、連綿交錯的樣子',
        wrongHint: '',
      },
      {
        id: 'dimless',
        label: '黯淡無光',
        subLabel: '灰暗沒有光澤',
        wrongHint: '「黯淡無光」形容光線微弱或失去光彩，無法描寫山坡高低連綿的地形喔！',
      },
      {
        id: 'farmhouse',
        label: '農舍',
        subLabel: '農村裡的房屋建築',
        wrongHint: '「農舍」是指房屋名詞，無法用來修飾「淺山丘陵」的地勢高低變化喔！',
      },
    ],
    correctOptionId: 'undulate',
    explanation: '「起起伏伏」是 AABB 式疊詞，寫出淺山丘陵高低錯落的自然地形，與筆直冰冷的灰色馬路形成鮮明對比！',
    misconceptionTag: 'l03_eco_vocab',
  },
];

const STAGE2_MISUSE_POOL: readonly L03Stage2Task[] = [
  {
    id: 'l03-s2-mis-joy',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯',
    focusChip: '檢核「又驚又喜」',
    prompt: '下面三個句子都用到了本課語詞，哪一句的使用「不恰當」？請幫山林偵探抓出來！',
    sampleSentence: '任務：檢查三個句子的語境與語詞意思是否搭配，挑出誤用句！',
    options: [
      {
        id: 'wrong_joy',
        label: '心愛的生態繪本掉進水溝弄濕了，妹妹又驚又喜的哭了出來。',
        subLabel: '檢查「又驚又喜」的情緒色彩',
        wrongHint: '',
      },
      {
        id: 'ok_joy_1',
        label: '失散多時的石虎哥哥在溪邊平安重逢，妹妹又驚又喜的喊他回家。',
        subLabel: '檢查「又驚又喜」的語境',
        wrongHint: '這句用得非常恰當喔！意外與哥哥重逢既吃驚又高興，完全符合「又驚又喜」！再找找另一句！',
      },
      {
        id: 'ok_agile_1',
        label: '小石虎動作敏捷，很快就在竹林裡找到安全的躲藏處。',
        subLabel: '檢查「敏捷」的語境',
        wrongHint: '這句用「敏捷」形容小石虎迅速靈活的動作非常貼切，沒有誤用喔！再細看其他兩句！',
      },
    ],
    correctOptionId: 'wrong_joy',
    explanation: '「又驚又喜」是指意外又歡喜的正面情緒；心愛繪本弄濕想哭應該用「又急又難過」或「大吃一驚」，不能用又驚又喜！',
    misconceptionTag: 'l03_vocab_misuse',
  },
  {
    id: 'l03-s2-mis-dim',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯',
    focusChip: '檢核「黯淡無光」',
    prompt: '下面三個句子中，哪一句把語詞用錯了方向？請把它找出來！',
    sampleSentence: '任務：讀一讀句子前後描述的光線或情境，挑出意思互相打架的那一句！',
    options: [
      {
        id: 'wrong_dim',
        label: '正午烈日高照、萬里無雲，操場上的陽光顯得黯淡無光。',
        subLabel: '檢查「黯淡無光」與烈日是否搭配',
        wrongHint: '',
      },
      {
        id: 'ok_dim_1',
        label: '烏雲遮住夜空，原本閃爍的星星頓時變得黯淡無光。',
        subLabel: '檢查「黯淡無光」的語境',
        wrongHint: '烏雲遮住夜空讓星星失去光澤，用「黯淡無光」非常準確喔！再檢查看看另外兩句！',
      },
      {
        id: 'ok_echo_1',
        label: '保育員溫柔的叮嚀在教室裡久久迴盪，大家決定一起愛護淺山。',
        subLabel: '檢查「迴盪」的語境',
        wrongHint: '用「迴盪」形容叮嚀的話語留在心中與空間裡十分生動，沒有誤用喔！',
      },
    ],
    correctOptionId: 'wrong_dim',
    explanation: '「黯淡無光」指昏暗失去光澤，和「正午烈日高照、萬里無雲」正好完全相反，不能這樣搭配！',
    misconceptionTag: 'l03_vocab_misuse',
  },
  {
    id: 'l03-s2-mis-agile',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯',
    focusChip: '檢核「敏捷」',
    prompt: '仔細閱讀下面三個句子，找出語詞與主角特性不合的「誤用句」！',
    sampleSentence: '任務：核對「敏捷」「環顧四周」「起起伏伏」是否都貼合句中描述的動作或畫面！',
    options: [
      {
        id: 'wrong_agile',
        label: '這塊大石頭在山坡上紋風不動待了一百年，動作真是敏捷。',
        subLabel: '檢查「敏捷」與靜止石頭是否搭配',
        wrongHint: '',
      },
      {
        id: 'ok_look_1',
        label: '石虎妹妹走出草叢前先環顧四周，確認附近沒有車輛經過。',
        subLabel: '檢查「環顧四周」的語境',
        wrongHint: '出草叢前四處張望確認安全，用「環顧四周」非常精準喔！請檢查另外兩句！',
      },
      {
        id: 'ok_undulate_1',
        label: '從觀景台望去，起起伏伏的山丘像一條披著綠衣的長龍。',
        subLabel: '檢查「起起伏伏」的語境',
        wrongHint: '用「起起伏伏」形容高低連綿的山丘非常貼切，沒有誤用喔！',
      },
    ],
    correctOptionId: 'wrong_agile',
    explanation: '「敏捷」用來形容反應或行動迅速靈巧，一動也不動的石頭不能用「敏捷」形容喔！',
    misconceptionTag: 'l03_vocab_misuse',
  },
  {
    id: 'l03-s2-mis-echo',
    category: 'misuse_detective',
    categoryBadge: '語詞誤用抓錯',
    focusChip: '檢核「迴盪」',
    prompt: '請找出下面三個句子中，語詞使用「不恰當」的那一句！',
    sampleSentence: '任務：判斷「迴盪」「縫隙」「傍晚」是否都符合句子想表達的意思！',
    options: [
      {
        id: 'wrong_echo',
        label: '我把這顆冰涼的橘子小心迴盪在餐桌的盤子裡。',
        subLabel: '檢查「迴盪」是否適合放水果的動作',
        wrongHint: '',
      },
      {
        id: 'ok_gap_1',
        label: '清晨的微光穿過樹葉間的縫隙，在林道上灑下點點金斑。',
        subLabel: '檢查「縫隙」的語境',
        wrongHint: '微光穿過樹葉間細小的空隙，用「縫隙」非常美也非常正確喔！再看另外兩句！',
      },
      {
        id: 'ok_dusk_1',
        label: '傍晚時分天色轉成柔和的橘黃色，夜行性的石虎準備出門覓食。',
        subLabel: '檢查「傍晚」的語境',
        wrongHint: '黃昏橘黃天色正是「傍晚」，這句完全正確喔！再找找哪一句怪怪的！',
      },
    ],
    correctOptionId: 'wrong_echo',
    explanation: '「迴盪」描寫聲音、歌聲或話語迴旋飄浮，不能當作「放置」水果的動詞來用喔！',
    misconceptionTag: 'l03_vocab_misuse',
  },
];

export function generateMandarin4bL03Stage2Round(
  rng: Mandarin4bL03RngFn = Math.random
): L03Stage2Task[] {
  const tones = drawFreshItems({
    deckKey: 'mandarin-4b-l03-s2-tone',
    pool: STAGE2_TONE_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const vocabs = drawFreshItems({
    deckKey: 'mandarin-4b-l03-s2-vocab',
    pool: STAGE2_VOCAB_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const misuses = drawFreshItems({
    deckKey: 'mandarin-4b-l03-s2-misuse',
    pool: STAGE2_MISUSE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });

  return [...tones, ...vocabs, ...misuses].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL03Stage2Answer(
  task: L03Stage2Task,
  selectedOptionId: string | null
): Mandarin4bL03EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一個語氣或語詞卡片，再按下「送出檢核」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `語感滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '再細讀一次例句的前後情緒與搭配對象，換一張試試看！',
    misconceptionTag: task.misconceptionTag,
  };
}

/* ============================================================================
 * 第 3 關｜第一人稱視角＆石虎特徵辨識台（題庫 8 題，每輪抽 3 題：特徵 2 ＋ 第一人稱視角 1）
 * ========================================================================== */

export type L03InspectZoneId = 'forehead' | 'ears' | 'coat' | 'habitat';

export type L03Stage3Kind = 'feature_id' | 'first_person_empathy';

export interface L03Stage3Option {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L03Stage3Task {
  id: string;
  kind: L03Stage3Kind;
  badgeLabel: string;
  /** 互動 SVG 預設建議觀察區（作答前僅作中性焦點，不破梗文字） */
  suggestedZone: L03InspectZoneId;
  excerpt: string;
  prompt: string;
  options: L03Stage3Option[];
  correctOptionId: string;
  explanation: string;
  misconceptionTag: string;
}

const STAGE3_FEATURE_POOL: readonly L03Stage3Task[] = [
  {
    id: 'l03-s3-feat-forehead',
    kind: 'feature_id',
    badgeLabel: '石虎特徵辨識・臉部',
    suggestedZone: 'forehead',
    excerpt: '淺山自動相機拍到一隻貓科動物，保育員一眼就分辨出牠是台灣石虎，而不是一般虎斑家貓。',
    prompt: '請點選觀察台仔細端詳臉部！石虎從兩眼內角延伸到額頭，有哪一項最容易辨認的特徵？',
    options: [
      {
        id: 'two_white_stripes',
        label: '眼間延伸到額頭有兩條明顯的白色條紋',
        detail: '像掛在額頭上的兩道白色小亮線',
        wrongHint: '',
      },
      {
        id: 'solid_orange_face',
        label: '整張臉都是純橘色，額頭完全沒有任何條紋',
        detail: '單一毛色無明顯額紋',
        wrongHint: '放大看看觀察台上的石虎臉龐！牠兩眼內角之間可是有非常清楚的淺色直條紋喔！',
      },
      {
        id: 'long_lion_mane',
        label: '脖子四周長滿厚厚的蓬鬆鬃毛',
        detail: '類似草原雄獅的臉周長毛',
        wrongHint: '石虎體型和家貓相近，沒有像獅子一樣的長鬃毛喔！再仔細觀察牠兩眼之間的花紋！',
      },
    ],
    correctOptionId: 'two_white_stripes',
    explanation: '眼間到額頭的「兩條白色條紋」正是分辨台灣石虎的第一大招牌特徵！',
    misconceptionTag: 'l03_leopardcat_feature',
  },
  {
    id: 'l03-s3-feat-ears',
    kind: 'feature_id',
    badgeLabel: '石虎特徵辨識・耳部',
    suggestedZone: 'ears',
    excerpt: '有時石虎背對鏡頭走進竹林，保育員依然能從耳朵背面立刻認出牠的身分。',
    prompt: '請切換觀察台檢視耳朵！台灣石虎的耳朵背面具有什麼與一般家貓不同的標誌？',
    options: [
      {
        id: 'ear_white_spot',
        label: '圓圓的耳朵背面呈黑底，中央有明顯白色塊斑',
        detail: '像背面點了一對小眼睛般的白斑',
        wrongHint: '',
      },
      {
        id: 'rabbit_long_ears',
        label: '耳朵又尖又長，長度超過整個頭部的兩倍',
        detail: '像長耳野兔般垂長',
        wrongHint: '石虎的耳朵是短短圓圓的，並不是長耳兔那種長耳朵喔！觀察一下耳背上的顏色對比！',
      },
      {
        id: 'no_outer_ears',
        label: '沒有外露耳廓，耳朵完全藏在毛皮裡面',
        detail: '頭部兩側平滑看不見耳朵',
        wrongHint: '石虎是聽覺敏銳的淺山貓科動物，有清楚的圓形雙耳喔！看看耳背中間有什麼亮點！',
      },
    ],
    correctOptionId: 'ear_white_spot',
    explanation: '圓耳背面「黑底配明顯白斑」是辨識石虎的另一大關鍵特徵，就算看背影也認得出來！',
    misconceptionTag: 'l03_leopardcat_feature',
  },
  {
    id: 'l03-s3-feat-habitat',
    kind: 'feature_id',
    badgeLabel: '石虎特徵辨識・棲地與作息',
    suggestedZone: 'habitat',
    excerpt: '課文中石虎兄妹「傍晚起床、穿過竹林與田野、路過農舍」，反映出真實的生態習性。',
    prompt: '根據課文線索與生態觀察，台灣石虎主要棲息在哪裡、什麼時段活動？',
    options: [
      {
        id: 'shallow_hills_nocturnal',
        label: '棲息在低海拔淺山丘陵（森林、草地與農田交錯帶），屬於傍晚與夜間活動的夜行性動物',
        detail: '與人類活動區域距離近，因此更容易面臨路殺與棲地破碎危機',
        wrongHint: '',
      },
      {
        id: 'high_snow_daytime',
        label: '只住在三千公尺以上終年積雪的高山頂端，而且只在正午大太陽下覓食',
        detail: '高寒雪地與純日行性作息',
        wrongHint: '想想課文開頭：夕陽照進樹洞妹妹才叫哥哥起床，而且外面就有竹林、田野與農舍，可不是積雪高山喔！',
      },
      {
        id: 'deep_ocean_reef',
        label: '生活在大海深處的珊瑚礁裡，靠捕捉海星維生',
        detail: '海洋水域棲息環境',
        wrongHint: '石虎是台灣原生的陸地貓科動物，住在山坡樹洞、愛吃田鼠與青蛙，不住在大海裡喔！',
      },
    ],
    correctOptionId: 'shallow_hills_nocturnal',
    explanation: '台灣石虎是淺山丘陵的夜行性守護者，正因為棲地與人類農村鄰近，更需要我們溫柔共存！',
    misconceptionTag: 'l03_leopardcat_feature',
  },
  {
    id: 'l03-s3-feat-coat',
    kind: 'feature_id',
    badgeLabel: '石虎特徵辨識・斑紋與食性',
    suggestedZone: 'coat',
    excerpt: '台灣早期民間常稱石虎為「山貓」或「錢貓」，課文也描寫了哥哥的尾巴與喜愛的食物。',
    prompt: '關於石虎的身體斑紋與食性，下面哪一項描述最符合觀察圖與課文線索？',
    options: [
      {
        id: 'coin_spots_carnivore',
        label: '身上有錢幣狀黑褐色斑點、尾巴粗長有黃黑相間環紋，是愛吃田鼠與青蛙的肉食動物',
        detail: '自然幫助農田抑制鼠害的淺山小獵手',
        wrongHint: '',
      },
      {
        id: 'zebra_herbivore',
        label: '全身都是黑白直線斑馬紋，而且只吃竹葉與青草維生',
        detail: '草食性與黑白條紋外觀',
        wrongHint: '回想課文第一段：妹妹說「我愛吃小田鼠或青蛙，哥哥喜歡魚或是鴿子」，尾巴是黃黑相間喔！',
      },
      {
        id: 'solid_white_tail',
        label: '全身雪白無斑點，而且尾巴短小像圓球一樣',
        detail: '純白無斑與極短球尾',
        wrongHint: '再看看觀察台上的毛皮斑紋與尾巴！石虎可是有著黃黑相間粗長尾巴與點點斑紋喔！',
      },
    ],
    correctOptionId: 'coin_spots_carnivore',
    explanation: '石虎體側的錢幣狀斑點和黃黑相間粗尾巴在林間是最好的保護色，捕食田鼠還能幫農夫護田！',
    misconceptionTag: 'l03_leopardcat_feature',
  },
];

const STAGE3_PERSPECTIVE_POOL: readonly L03Stage3Task[] = [
  {
    id: 'l03-s3-persp-road',
    kind: 'first_person_empathy',
    badgeLabel: '第一人稱視角品味',
    suggestedZone: 'habitat',
    excerpt: '「原本起起伏伏、蒼翠的山坡，出現了一條筆直的灰色區塊。忽然，一道巨大的黑影閃過眼前……」',
    prompt: '作者用石虎妹妹第一人稱「我」稱呼馬路為「灰色區塊」、汽車為「巨大黑影」，有什麼寫作巧思？',
    options: [
      {
        id: 'empathy_stranger',
        label: '讓讀者貼近小石虎不認識人類建設的驚慌視角，真切感受棲地被切割與車流逼近的恐懼',
        detail: '透過動物眼睛重新看人類世界，引發深刻同理心',
        wrongHint: '',
      },
      {
        id: 'author_forgot_words',
        label: '因為作者不知道馬路和汽車這兩個國語語詞怎麼寫，只好隨便亂取名字',
        detail: '誤以為陌生化描寫是詞彙量不足',
        wrongHint: '作者李偉文可是知名的自然生態作家喔！他刻意站在小石虎的立場描述，想想這會帶給讀者什麼感受！',
      },
      {
        id: 'prove_blind',
        label: '為了證明石虎眼睛看不到任何顏色，只能看見灰色與黑色',
        detail: '把文學視角誤解成生理色盲說明',
        wrongHint: '課文第一段妹妹才稱讚夕陽是「橘黃色」、山坡原本「蒼翠」，可見牠看得見色彩喔！想想第一人稱的效果！',
      },
    ],
    correctOptionId: 'empathy_stranger',
    explanation: '不直接說破「柏油路」「汽車」，反而讓我們瞬間化身小石虎，親身體會家園突變的震撼與無助！',
    misconceptionTag: 'l03_first_person_empathy',
  },
  {
    id: 'l03-s3-persp-search',
    kind: 'first_person_empathy',
    badgeLabel: '第一人稱視角品味',
    suggestedZone: 'forehead',
    excerpt: '「咕嚕咕嚕，肚子又叫了。哥哥到哪去了？我仔細的跟著哥哥的腳印，來到一戶農舍。」',
    prompt: '作者選擇用「石虎妹妹」第一人稱寫這段尋兄經過，最能讓讀者產生哪一種閱讀共鳴？',
    options: [
      {
        id: 'sibling_bond',
        label: '彷彿跟著妹妹一起又餓又擔心，體會石虎兄妹也像人類家人一樣彼此牽掛與相愛',
        detail: '拉近人與野生動物的情感距離',
        wrongHint: '',
      },
      {
        id: 'science_table',
        label: '讓文章讀起來像冷冰冰的實驗室數據報表，完全不帶任何情感',
        detail: '把溫暖故事視角誤解成客觀數據報告',
        wrongHint: '讀到「肚子又叫了」「哥哥到哪去了」，是不是讓人心頭揪了一下？這正是充滿情感溫度的寫法喔！',
      },
      {
        id: 'blame_brother',
        label: '只是為了抱怨哥哥跑太快沒有遵守排隊規則',
        detail: '忽略手足擔憂與棲地危機背景',
        wrongHint: '哥哥是為了找食物給妹妹吃才冒險前進，妹妹循著腳印找哥哥展現的是深厚的手足之情喔！',
      },
    ],
    correctOptionId: 'sibling_bond',
    explanation: '透過第一人稱內心獨白，讀者深刻感受到野生動物同樣擁有親情與恐懼，自然願意保護牠們！',
    misconceptionTag: 'l03_first_person_empathy',
  },
  {
    id: 'l03-s3-persp-ending',
    kind: 'first_person_empathy',
    badgeLabel: '第一人稱視角品味',
    suggestedZone: 'ears',
    excerpt: '「哥哥告訴我，那群人說：『石虎和我們一樣，都是大自然的孩子。』這句話，到現在還一直迴盪在我的耳邊……。」',
    prompt: '由第一人稱石虎妹妹說出「這句話一直迴盪在我的耳邊」，為整篇故事帶來什麼餘韻？',
    options: [
      {
        id: 'hope_resonance',
        label: '傳達野生動物對人類善意的珍視與感動，也在讀者心裡種下平等共存的守護信念',
        detail: '結尾省略號留下悠長思考空間',
        wrongHint: '',
      },
      {
        id: 'ear_problem',
        label: '說明石虎妹妹在溪邊待太久耳朵進水，所以一直出現回音',
        detail: '照字面把心理感動誤解成耳朵生理狀況',
        wrongHint: '「迴盪在耳邊」是形容那句溫暖的話深深印在心裡久久不忘，不是耳朵進水喔！',
      },
      {
        id: 'want_pet',
        label: '代表石虎兄妹想放棄山林樹洞，搬去跟農舍主人住在一起當寵物',
        detail: '誤解野放與大自然共生主旨',
        wrongHint: '兄妹可是快步穿過通道「回到我們住的樹洞」喔！野生動物最珍貴的家依然是大自然！',
      },
    ],
    correctOptionId: 'hope_resonance',
    explanation: '藉石虎妹妹的耳朵記住人類的溫柔承諾，讓「都是大自然的孩子」也在每位讀者心中久久迴盪！',
    misconceptionTag: 'l03_first_person_empathy',
  },
  {
    id: 'l03-s3-persp-compare',
    kind: 'first_person_empathy',
    badgeLabel: '第一人稱視角比較',
    suggestedZone: 'coat',
    excerpt: '試著比較兩句寫法：甲句「石虎因道路開發而棲地受阻」；乙句「我差點撞上突然停下來的哥哥，山坡出現一條筆直的灰色區塊」。',
    prompt: '本課採用乙句的「第一人稱動物視角」，跟甲句的客觀說明相比，最大的特色是什麼？',
    options: [
      {
        id: 'immersive_empathy',
        label: '畫面生動且富有身歷其境的代入感，讓小讀者更容易站在石虎的立場思考保育問題',
        detail: '先動之以情，再引導關懷生態行動',
        wrongHint: '',
      },
      {
        id: 'less_clear',
        label: '故意把故事寫得讓讀者完全看不懂跟石虎有什麼關係',
        detail: '誤解故事敘事目的',
        wrongHint: '讀完故事我們反而更清楚石虎面臨的馬路危機，還能深刻同理牠的心情，絕不是為了讓人看不懂喔！',
      },
      {
        id: 'no_facts',
        label: '故事裡完全不包含任何真實的石虎生活知識',
        detail: '忽略課文融入的夜行性、食性與淺山棲地知識',
        wrongHint: '其實課文自然融入了傍晚覓食、愛吃田鼠青蛙、住樹洞與生態廊道等真實知識喔！再選一次！',
      },
    ],
    correctOptionId: 'immersive_empathy',
    explanation: '第一人稱生態故事把自然知識揉進動人情節裡，讓我們先愛上石虎兄妹，再主動想守護牠們！',
    misconceptionTag: 'l03_first_person_empathy',
  },
];

export function generateMandarin4bL03Stage3Round(
  rng: Mandarin4bL03RngFn = Math.random
): L03Stage3Task[] {
  const feats = drawFreshItems({
    deckKey: 'mandarin-4b-l03-s3-feat',
    pool: STAGE3_FEATURE_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const persps = drawFreshItems({
    deckKey: 'mandarin-4b-l03-s3-persp',
    pool: STAGE3_PERSPECTIVE_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });

  return [...feats, ...persps].map((task) => ({
    ...task,
    options: shuffleWithoutOriginalOrder(task.options, rng, (o) => o.id),
  }));
}

export function evaluateL03Stage3Answer(
  task: L03Stage3Task,
  selectedOptionId: string | null
): Mandarin4bL03EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一張觀察結論卡片，再按下「送出辨識」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `觀察入微！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '再切換觀察台的部位細看一次，並對照課文片段想想看喔！',
    misconceptionTag: task.misconceptionTag,
  };
}

/* ============================================================================
 * 第 4 關｜淺山危機與野放守護線（題庫 8 題，每輪抽 3 題：情節排序 1 ＋ 保育判別 2）
 * ========================================================================== */

export interface L03PlotStepCard {
  id: string;
  code: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface L03Stage4SequenceTask {
  kind: 'plot_sequence';
  id: string;
  badgeLabel: string;
  prompt: string;
  shuffledSteps: [L03PlotStepCard, L03PlotStepCard, L03PlotStepCard, L03PlotStepCard];
  correctOrder: [string, string, string, string];
  slotHints: [string, string, string, string];
  explanation: string;
}

export interface L03Stage4ActionOption {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L03Stage4ConservationTask {
  kind: 'conservation_action';
  id: string;
  badgeLabel: string;
  scenario: string;
  prompt: string;
  options: L03Stage4ActionOption[];
  correctOptionId: string;
  explanation: string;
}

export type L03Stage4Task = L03Stage4SequenceTask | L03Stage4ConservationTask;

interface L03SequenceTemplate {
  id: string;
  badgeLabel: string;
  prompt: string;
  orderedSteps: readonly [
    { id: string; text: string },
    { id: string; text: string },
    { id: string; text: string },
    { id: string; text: string },
  ];
  slotHints: [string, string, string, string];
  explanation: string;
}

const STAGE4_SEQUENCE_TEMPLATES: readonly L03SequenceTemplate[] = [
  {
    id: 'l03-s4-seq-main-plot',
    badgeLabel: '課文情節結構排序',
    prompt: '依事件發生的先後順序，排好《石虎兄妹》從出門覓食到野放回家的 4 個情節階段！',
    orderedSteps: [
      { id: 'mp-1', text: '傍晚夕陽照進樹洞，兄妹起床敏捷鑽出山坡外出覓食' },
      { id: 'mp-2', text: '山坡出現筆直灰色馬路與飛快黑影，哥哥為了覓食與妹妹失散' },
      { id: 'mp-3', text: '迷路的哥哥被帶回農舍，好心人檢查有無受傷並餵食照護' },
      { id: 'mp-4', text: '好心人在溪邊野放哥哥，兄妹重逢後穿越通道順利回到樹洞' },
    ],
    slotHints: [
      '第 1 步是「故事起因」：石虎兄妹傍晚剛起床時，先做了什麼事？',
      '第 2 步是「遭遇危機」：兄妹穿過竹林田野後，在山坡上撞見什麼環境劇變？',
      '第 3 步是「救援照護」：哥哥迷路被帶回農舍後，人們怎麼溫柔對待他？',
      '第 4 步是「野放重逢」：確定健康吃飽後，故事迎來什麼溫暖結局？',
    ],
    explanation: '外出覓食 ➔ 遭遇環境危機 ➔ 好心人救援照護 ➔ 順利野放回山林，四段結構清清楚楚！',
  },
  {
    id: 'l03-s4-seq-sister-journey',
    badgeLabel: '妹妹尋兄守護線排序',
    prompt: '站在石虎妹妹的角度，排好她從發現哥哥消失到重返家園的 4 步經過！',
    orderedSteps: [
      { id: 'sj-1', text: '黑夜降臨星光黯淡，妹妹肚子咕嚕叫，發現哥哥消失在黑暗中' },
      { id: 'sj-2', text: '妹妹仔細循著哥哥的腳印找尋，一路追到淺山旁的一戶農舍' },
      { id: 'sj-3', text: '妹妹悄悄跟著抱籠子的人群到溪邊，看見他們檢查餵食後放走哥哥' },
      { id: 'sj-4', text: '兄妹又驚又喜重逢，帶著「都是大自然的孩子」的回響穿越通道回家' },
    ],
    slotHints: [
      '第 1 步是「失散焦急」：天黑了哥哥還沒回來，妹妹當時處在什麼狀況？',
      '第 2 步是「循跡尋兄」：妹妹靠著什麼線索找到農舍去的？',
      '第 3 步是「見證野放」：看到農舍主人抱出籠子後，妹妹悄悄跟著去了哪裡？',
      '第 4 步是「重逢回響」：哥哥獲釋後，兄妹帶著哪句溫暖的話回到樹洞？',
    ],
    explanation: '失散焦急 ➔ 循腳印找農舍 ➔ 溪邊見證照護野放 ➔ 重逢返家，妹妹的勇氣與人類的善意緊緊相連！',
  },
];

const STAGE4_CONSERVATION_POOL: readonly L03Stage4ConservationTask[] = [
  {
    kind: 'conservation_action',
    id: 'l03-s4-act-driving',
    badgeLabel: '淺山行車守護行動',
    scenario: '傍晚家人開車經過苗栗或南投淺山道路，路旁立著「小心石虎出沒」的黃色三角警示牌。',
    prompt: '這時候提醒駕駛採取哪一項做法，最能幫助石虎平安度過馬路危機？',
    options: [
      {
        id: 'slow_down',
        label: '放慢車速、留意路旁草叢動靜，看到野生動物先減速禮讓通過',
        detail: '降低路殺風險，給夜行性動物反應與逃生時間',
        wrongHint: '',
      },
      {
        id: 'speed_horn',
        label: '加速衝過去並猛按喇叭，把石虎趕得遠遠的',
        detail: '高速與強光巨響反而容易讓動物受驚僵住',
        wrongHint: '突然的強光和巨響常會讓野生動物驚嚇呆住，加速反而大幅增加撞傷風險喔！',
      },
      {
        id: 'throw_food',
        label: '打開車窗把零食丟在馬路正中央吸引石虎出來拍照',
        detail: '引誘野生動物靠近車道相當危險',
        wrongHint: '把食物丟在馬路中央會吸引石虎走上危險車道，而且人類零食也不適合野生動物喔！',
      },
    ],
    correctOptionId: 'slow_down',
    explanation: '傍晚到夜間正是石虎活躍覓食時段，在淺山路段減速慢行就是最直接的守護行動！',
  },
  {
    kind: 'conservation_action',
    id: 'l03-s4-act-rescue',
    badgeLabel: '野生動物救傷行動',
    scenario: '放學途中在淺山農舍旁發現一隻疑似迷路或腳受傷的小石虎縮在角落。',
    prompt: '怎樣處理才像課文裡的好心人一樣真正愛護石虎？',
    options: [
      {
        id: 'call_pros',
        label: '保持安靜距離避免驚嚇，立刻請大人通報縣市動保處或野生動物救傷單位協助檢查與野放',
        detail: '由專業獸醫評估健康，康復後在原棲地附近野放',
        wrongHint: '',
      },
      {
        id: 'take_home_pet',
        label: '覺得牠太可愛了，偷偷抱回家關在籠子裡當成寵物養一輩子',
        detail: '私自飼養保育類野生動物不僅違法也剝奪其自然天性',
        wrongHint: '石虎是瀕臨絕種保育類野生動物，不能當寵物飼養，牠真正需要的家是淺山自然棲地喔！',
      },
      {
        id: 'crowd_photo',
        label: '號召全班圍上去開閃光燈合照，伸手摸牠的頭安撫',
        detail: '圍觀與觸摸會造成野生動物劇烈緊迫甚至誤傷彼此',
        wrongHint: '野生動物受傷或迷路時非常緊張，圍觀摸頭會讓牠更加驚恐喔！想想最專業安全的幫法！',
      },
    ],
    correctOptionId: 'call_pros',
    explanation: '不私養、不驚擾、通報專業救傷與合適野放，才能真正幫助石虎重返大自然的懷抱！',
  },
  {
    kind: 'conservation_action',
    id: 'l03-s4-act-farming',
    badgeLabel: '友善農法守護行動',
    scenario: '淺山農田常有田鼠啃食農作物，農夫伯伯正在思考該如何防鼠又不傷害石虎。',
    prompt: '下面哪一種做法既能照顧農田，又能保護石虎不中毒？',
    options: [
      {
        id: 'eco_farming',
        label: '減少使用毒鼠藥與化學農藥，採用友善農法讓石虎與猛禽自然幫農田捕捉田鼠',
        detail: '避免毒鼠藥透過食物鏈害死石虎，形成生態雙贏',
        wrongHint: '',
      },
      {
        id: 'heavy_poison',
        label: '在田邊四處撒滿強力毒鼠藥，毒死所有田鼠最快',
        detail: '石虎誤食中毒田鼠會造成二次中毒身亡',
        wrongHint: '想想石虎妹妹愛吃什麼？如果田鼠吃了毒藥，再被石虎吃下肚，石虎也會跟著中毒喔！',
      },
      {
        id: 'set_traps',
        label: '沿著竹林和農舍周圍放滿會夾傷腳掌的捕獸鋏',
        detail: '捕獸鋏不分對象，會讓石虎與其他動物嚴重斷肢',
        wrongHint: '捕獸鋏不只違法，還會造成石虎與山林動物嚴重受傷甚至死亡，絕不能使用喔！',
      },
    ],
    correctOptionId: 'eco_farming',
    explanation: '友善農法不灑毒鼠藥，石虎就能安心當農田的天然捕鼠幫手，人與自然一起豐收！',
  },
  {
    kind: 'conservation_action',
    id: 'l03-s4-act-corridor',
    badgeLabel: '生態廊道守護行動',
    scenario: '為了連接社區，淺山坡地開闢了一條柏油馬路，把原本相連的竹林和溪邊切成了兩半。',
    prompt: '課文結尾兄妹「穿越長長的通道」安全回家，工程團隊應該怎麼設計最能守護石虎？',
    options: [
      {
        id: 'build_corridor',
        label: '結合導引圍網與涵洞生態廊道，引導石虎從馬路下方安全通道穿越',
        detail: '縫合破碎棲地，避免石虎直接衝上車水馬龍的馬路',
        wrongHint: '',
      },
      {
        id: 'remove_all_trees',
        label: '把馬路兩側的樹洞與竹林全部砍光，讓山坡變禿',
        detail: '破壞淺山棲地只會讓石虎無家可歸',
        wrongHint: '樹洞、竹林與草叢正是石虎躲藏和育幼的家園，砍光只會讓牠們更危險喔！',
      },
      {
        id: 'bright_neon',
        label: '在山林裡裝滿整夜閃爍的七彩霓虹燈與大喇叭',
        detail: '光害與噪音會嚴重干擾夜行性動物作息',
        wrongHint: '石虎是害羞的夜行性動物，強烈閃燈與吵雜聲會干擾牠覓食與休息喔！',
      },
    ],
    correctOptionId: 'build_corridor',
    explanation: '導引圍網搭配涵洞生態廊道，就像替石虎蓋了一條專屬地下道，讓兄妹能安心穿梭回家！',
  },
  {
    kind: 'conservation_action',
    id: 'l03-s4-act-pets',
    badgeLabel: '淺山社區友善共處',
    scenario: '住在淺山村落的居民家裡養了可愛的貓和狗，想一起幫忙守護附近的台灣石虎。',
    prompt: '飼主做好哪一件事，對保護淺山石虎最有幫助？',
    options: [
      {
        id: 'responsible_pet',
        label: '絕不棄養寵物，帶家犬外出繫好牽繩、不讓貓狗任意在山林遊蕩追咬石虎或傳染疾病',
        detail: '減少遊蕩犬貓衝突與跨物種疫病傳播',
        wrongHint: '',
      },
      {
        id: 'release_dogs',
        label: '讓家犬晚上自由跑進竹林追逐所有遇到的野生動物',
        detail: '遊蕩犬群追咬是淺山石虎的主要威脅之一',
        wrongHint: '遊蕩犬貓進入淺山不只會追咬石虎，也可能傳染疾病給野生動物喔！再換一個更負責任的做法！',
      },
      {
        id: 'abandon_cat',
        label: '不想養家貓時就載到淺山野放，讓牠去和石虎作伴',
        detail: '棄養家貓會與石虎競爭資源並帶來傳染病風險',
        wrongHint: '棄養寵物既傷害家貓，也會對原本就瀕危的台灣石虎造成棲地競爭與疾病威脅喔！',
      },
    ],
    correctOptionId: 'responsible_pet',
    explanation: '愛寵物也愛野生動物：不棄養、外出繫牽繩，就能大幅降低淺山石虎的生存壓力！',
  },
  {
    kind: 'conservation_action',
    id: 'l03-s4-act-coop',
    badgeLabel: '農舍友善圍網行動',
    scenario: '山腳下的農舍養了幾隻雞，偶爾有飢餓的野生石虎靠近雞舍附近徘徊。',
    prompt: '農舍主人採用哪種方式，既能保護家禽安全，又能展現「都是大自然的孩子」的精神？',
    options: [
      {
        id: 'friendly_coop',
        label: '幫雞舍加裝堅固細密的防入侵圍網並參與友善石虎保育通報，不設毒餌也不傷害石虎',
        detail: '物理防護兼顧農民收益與野生動物生命安全',
        wrongHint: '',
      },
      {
        id: 'poison_bait',
        label: '在雞舍外放有毒誘餌，把靠近的野生動物全毒死',
        detail: '投毒傷害瀕危保育動物且汙染土地',
        wrongHint: '投放毒餌不只會害死珍貴的台灣石虎，還可能傷到其他無辜動物，絕不是共存之道喔！',
      },
      {
        id: 'trap_forever',
        label: '抓到石虎後把牠永久鎖在狹小鐵籠裡不放出來',
        detail: '長期囚禁野生動物違反保育法也傷害生命',
        wrongHint: '想想課文裡農舍主人怎麼做？檢查平安後就到溪邊放走牠！找找既護雞又護石虎的雙贏做法！',
      },
    ],
    correctOptionId: 'friendly_coop',
    explanation: '改良雞舍圍網＋通報友善保育獎勵，讓農舍家禽安全、石虎也平安回家，達成真正雙贏！',
  },
];

export function generateMandarin4bL03Stage4Round(
  rng: Mandarin4bL03RngFn = Math.random
): L03Stage4Task[] {
  const [seqTpl] = drawFreshItems({
    deckKey: 'mandarin-4b-l03-s4-seq',
    pool: STAGE4_SEQUENCE_TEMPLATES,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });

  const letters: readonly ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
  const shuffledRaw = shuffleWithoutOriginalOrder(seqTpl.orderedSteps, rng, (s) => s.id);
  const seqTask: L03Stage4SequenceTask = {
    kind: 'plot_sequence',
    id: seqTpl.id,
    badgeLabel: seqTpl.badgeLabel,
    prompt: seqTpl.prompt,
    shuffledSteps: shuffledRaw.map((s, idx) => ({
      ...s,
      code: letters[idx],
    })) as [L03PlotStepCard, L03PlotStepCard, L03PlotStepCard, L03PlotStepCard],
    correctOrder: seqTpl.orderedSteps.map((s) => s.id) as [string, string, string, string],
    slotHints: seqTpl.slotHints,
    explanation: seqTpl.explanation,
  };

  const actions = drawFreshItems({
    deckKey: 'mandarin-4b-l03-s4-act',
    pool: STAGE4_CONSERVATION_POOL,
    getId: (t) => t.id,
    count: 2,
    rng,
    semesterId: G4S2_SEMESTER,
  }).map((t) => ({
    ...t,
    options: shuffleWithoutOriginalOrder(t.options, rng, (o) => o.id),
  }));

  return [seqTask, ...actions];
}

export function evaluateL03Stage4Sequence(
  task: L03Stage4SequenceTask,
  slots: readonly (string | null)[]
): Mandarin4bL03EvalResult & { firstWrongIndex: number | null } {
  const filled = slots.filter((s): s is string => s !== null);
  if (filled.length < 4) {
    return {
      passed: false,
      feedback: `還有 ${4 - filled.length} 張情節卡還沒放進守護時間軸裡喔！先排滿 4 格再送出驗證！`,
      firstWrongIndex: null,
    };
  }
  for (let i = 0; i < 4; i += 1) {
    if (slots[i] !== task.correctOrder[i]) {
      return {
        passed: false,
        feedback: `第 ${i + 1} 格可以再調整一下！提示：${task.slotHints[i]}`,
        misconceptionTag: 'l03_plot_sequence',
        firstWrongIndex: i,
      };
    }
  }
  return {
    passed: true,
    feedback: `情節守護線完全正確！${task.explanation}`,
    firstWrongIndex: null,
  };
}

export function evaluateL03Stage4Action(
  task: L03Stage4ConservationTask,
  selectedOptionId: string | null
): Mandarin4bL03EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一個保育行動方案，再按下「送出行動」喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `保育行動滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '再想想怎樣做才能真正保護石虎又兼顧人與自然的安全！',
    misconceptionTag: 'l03_conservation_action',
  };
}

/* ============================================================================
 * 第 5 關｜山林保育邏輯挑戰室（動態 6 選 3：骨牌／矛盾法庭 ＋ 抓錯／推理 ＋ 友善共存思辨）
 * ========================================================================== */

interface L03DominoTemplate {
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

const STAGE5_DOMINO_TEMPLATES: readonly L03DominoTemplate[] = [
  {
    templateId: 'l03_corridor_safety_chain',
    chainBadge: '淺山廊道因果骨牌',
    chainTitle: '排出社區改建淺山道路後，如何讓石虎兄妹平安往返棲地的 4 步因果鏈！',
    orderedSteps: [
      { id: 'cs-1', text: '淺山新闢馬路切開竹林與溪流，石虎夜間覓食被迫穿越車道' },
      { id: 'cs-2', text: '保育團隊在路段設置小心石虎標誌、導引圍網與下方涵洞通道' },
      { id: 'cs-3', text: '駕駛經過減速慢行，石虎兄妹改由安全通道避開車流往返林間' },
      { id: 'cs-4', text: '淺山路殺意外大幅減少，人類交通與石虎家園達成友善共存' },
    ],
    slotHints: [
      '第 1 步是「危機起因」：淺山開闢馬路後，石虎面臨了什麼困難？',
      '第 2 步是「守護對策」：保育與工程團隊接著加裝了哪些友善設施？',
      '第 3 步是「行為改變」：設施完成後，駕駛與石虎各自的通行方式有什麼改變？',
      '第 4 步是「長遠成果」：這樣一步步推動後，最終帶來什麼美好的生態結果？',
    ],
    summaryText:
      '道路切割棲地 ➔ 設標誌圍網與廊道 ➔ 減速慢行與安全穿越 ➔ 降低路殺達成友善共存，因果環環相扣！',
  },
  {
    templateId: 'l03_friendly_farm_chain',
    chainBadge: '友善農田因果骨牌',
    chainTitle: '排出農村停止使用毒鼠藥改採友善農法後，如何讓農田與石虎雙贏的 4 步因果鏈！',
    orderedSteps: [
      { id: 'ff-1', text: '農夫擔心毒鼠藥害死淺山石虎，決定停用毒餌並保留田埂草地' },
      { id: 'ff-2', text: '未受毒物汙染的田野吸引石虎在傍晚前來巡田，自然捕捉田鼠' },
      { id: 'ff-3', text: '田鼠啃食農作物的損失減少，石虎也能吃得健康安心育幼' },
      { id: 'ff-4', text: '民眾支持購買友善石虎農產，鼓勵更多淺山社區加入保育行列' },
    ],
    slotHints: [
      '第 1 步是「友善轉念」：農夫伯伯最先改變了哪一項耕作習慣？',
      '第 2 步是「生態回應」：田地沒有毒鼠藥又留了草地後，石虎傍晚會來做什麼？',
      '第 3 步是「雙贏效益」：石虎幫忙抓田鼠後，對農作物和石虎各有什麼好處？',
      '第 4 步是「正向循環」：友善農產獲得支持後，對整個淺山帶來什麼延續影響？',
    ],
    summaryText:
      '停用毒鼠藥 ➔ 石虎安心巡田捕鼠 ➔ 減少鼠害兼護石虎 ➔ 民眾支持友善農產，生態與農業一起更好！',
  },
  {
    templateId: 'l03_rescue_release_chain',
    chainBadge: '救援野放因果骨牌',
    chainTitle: '排出迷路石虎被發現後，經正確通報與野放重回山林的 4 步因果鏈！',
    orderedSteps: [
      { id: 'rr-1', text: '迷路石虎躲進淺山農舍角落，居民保持距離不驚擾並通報保育人員' },
      { id: 'rr-2', text: '專業團隊替石虎仔細檢查有無外傷，提供適當食物補充體力' },
      { id: 'rr-3', text: '確認健康且具備野外覓食能力後，選在原棲地溪邊進行野放' },
      { id: 'rr-4', text: '石虎順利回到熟悉的淺山樹洞，繼續在自然生態裡繁衍生活' },
    ],
    slotHints: [
      '第 1 步是「發現通報」：居民剛發現迷路石虎時，先做了什麼正確動作？',
      '第 2 步是「專業照護」：保育人員接手後，先替石虎做了哪些健康檢查與照料？',
      '第 3 步是「評估野放」：確定石虎身體健康有力氣後，下一步要做什麼？',
      '第 4 步是「重返家園」：野放成功後，石虎迎來什麼最自然美好的結果？',
    ],
    summaryText:
      '不驚擾通報 ➔ 檢查餵食照護 ➔ 原棲地溪邊野放 ➔ 平安回到淺山樹洞，每一步都充滿尊重與專業！',
  },
];

interface L03CourtRawClue {
  id: string;
  speaker: string;
  text: string;
  badgeText: string;
}

interface L03CourtTemplate {
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  rawClues: readonly [L03CourtRawClue, L03CourtRawClue, L03CourtRawClue, L03CourtRawClue];
  conflictPair: readonly [string, string];
  rawReasons: readonly [
    { id: string; text: string; isCorrect: boolean },
    { id: string; text: string; isCorrect: boolean },
    { id: string; text: string; isCorrect: boolean },
  ];
  resolutionSummary: string;
}

/**
 * 矛盾法庭題庫：嚴守完全中性標籤（絕不出現任何暗示誰錯的詞彙），並經雙見證世界唯一衝突驗證
 */
const STAGE5_COURT_TEMPLATES: readonly L03CourtTemplate[] = [
  {
    templateId: 'l03_court_identification',
    caseBadge: '淺山保育矛盾法庭',
    caseTitle: '淺山相機檔案：怎麼從外觀分辨台灣石虎與一般虎斑家貓？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '山林監測組',
        badgeText: '影像紀錄',
        text: '台灣石虎從兩眼內角到額頭有兩條明顯白色條紋，而且耳後黑底上有清晰白斑。',
      },
      {
        id: 'clue-b',
        speaker: '步道訪客誌',
        badgeText: '見聞筆記',
        text: '台灣石虎臉上和耳朵背面全是單一純色，完全沒有眼間白紋，也沒有耳後白斑。',
      },
      {
        id: 'clue-c',
        speaker: '淺山日誌組',
        badgeText: '棲地觀察',
        text: '石虎主要棲息在低海拔淺山丘陵，通常於傍晚與夜間出沒覓食。',
      },
      {
        id: 'clue-d',
        speaker: '語文筆記本',
        badgeText: '讀書摘要',
        text: '《石虎兄妹》以石虎妹妹的第一人稱視角敘述故事，幫助讀者同理動物處境。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張指出石虎具有眼間兩條白紋與耳後白斑，另一張卻說臉上和耳背全為純色無白紋白斑，兩張直接矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為石虎不可能在傍晚出門覓食，所以淺山日誌組的紀錄與大家衝突。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為課文不能使用第一人稱「我」來寫動物故事，所以語文筆記本互相矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '山林監測組指出石虎有眼間白紋與耳後白斑，步道訪客誌卻宣稱全純色無白斑，兩者正面對立！記住這兩大白斑特徵就能準確辨識石虎！',
  },
  {
    templateId: 'l03_court_rescue_policy',
    caseBadge: '淺山保育矛盾法庭',
    caseTitle: '農舍通報檔案：遇到迷路的小石虎，應該怎麼處理才正確？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '保育救傷站',
        badgeText: '處理準則',
        text: '發現迷路小石虎應保持距離並通報專業單位，待檢查無傷後於合適的淺山棲地野放。',
      },
      {
        id: 'clue-b',
        speaker: '旅人隨筆集',
        badgeText: '見聞紀錄',
        text: '只要遇到迷路的小石虎，最棒的方法是立刻抱回家關進籠子永久飼養當寵物，千萬別野放。',
      },
      {
        id: 'clue-c',
        speaker: '田野調查員',
        badgeText: '食性紀錄',
        text: '石虎在自然界會捕食田鼠、青蛙與小鳥，有助於維持淺山生態平衡。',
      },
      {
        id: 'clue-d',
        speaker: '社區巡守隊',
        badgeText: '路況筆記',
        text: '傍晚行經淺山道路時減速慢行並留意警示牌，能有效降低野生動物路殺意外。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張主張通報專業單位檢查後讓石虎野放回山林，另一張卻主張抱回家永久當寵物、絕不野放，兩張正面衝突！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為石虎只吃青草不吃田鼠，所以田野調查員的紀錄一定與路況筆記打架。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為開車減速和動物安全毫無關係，所以社區巡守隊的紀錄互相矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '保育救傷站主張通報評估後野放山林，旅人隨筆集卻主張抱回家永久飼養，兩者截然相反！尊重野生動物天性、讓牠平安回到大自然才是真正的愛護！',
  },
  {
    templateId: 'l03_court_farming',
    caseBadge: '淺山保育矛盾法庭',
    caseTitle: '友善農田檔案：農田大量施放毒鼠藥會不會影響台灣石虎？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '生態農會站',
        badgeText: '調查摘要',
        text: '在淺山田間施放毒鼠藥會讓石虎誤食中毒田鼠而危及生命，因此應改採友善農法減少用藥。',
      },
      {
        id: 'clue-b',
        speaker: '山村傳聞錄',
        badgeText: '口述筆記',
        text: '在田邊大量撒毒鼠藥完全不會傷到石虎，反而能讓石虎吃得更飽、數量越來越多。',
      },
      {
        id: 'clue-c',
        speaker: '工程設計室',
        badgeText: '設施簡介',
        text: '道路下方的生態廊道與導引圍網，能協助野生動物安全穿越馬路。',
      },
      {
        id: 'clue-d',
        speaker: '班級讀書會',
        badgeText: '共讀筆記',
        text: '「黃黑相間」的「間」唸四聲 ㄐㄧㄢˋ，形容石虎尾巴黃色與黑色交錯排列。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-direct',
        text: '一張指出毒鼠藥會造成石虎二次中毒危及生命，另一張卻宣稱大量撒毒鼠藥無害還能讓石虎變多，兩張直接對立！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為生態廊道不可能蓋在道路下方，所以工程設計室與讀書會筆記打架。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為「黃黑相間」與石虎無關，所以班級讀書會的紀錄互相矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '生態農會站指出毒鼠藥會危及石虎生命，山村傳聞錄卻說完全無害還能讓石虎變多，兩者正面矛盾！減少毒鼠藥、改採友善農法才能守護整個淺山食物鏈！',
  },
];

export interface L03Stage5MythReason {
  id: string;
  text: string;
  wrongHint: string;
}

export interface L03Stage5MythTask {
  kind: 'eco_myth';
  id: string;
  badgeLabel: string;
  statementQuote: string;
  isStatementCorrect: boolean;
  reasons: L03Stage5MythReason[];
  correctReasonId: string;
  explanation: string;
}

const STAGE5_MYTH_POOL: readonly L03Stage5MythTask[] = [
  {
    kind: 'eco_myth',
    id: 'l03-s5-myth-pet',
    badgeLabel: '石虎保育迷思抓錯',
    statementQuote:
      '「石虎長得跟家貓很像又可愛，如果在淺山看到迷路小石虎，直接抱回家養最能保護牠！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'wild_animal',
        text: '台灣石虎是瀕臨絕種保育類野生動物，應通報專業救傷評估後野放回淺山，不可私自帶回家飼養。',
        wrongHint: '',
      },
      {
        id: 'only_fish',
        text: '因為石虎只生活在冰天雪地，家裡溫度太高才不能養。',
        wrongHint: '石虎住在台灣溫暖的低海拔淺山，不是雪地動物喔！想想野生動物為什麼不該當寵物！',
      },
      {
        id: 'same_as_cat',
        text: '因為石虎其實就是一般的家貓，只是在野外跑太久毛變髒了。',
        wrongHint: '石虎是台灣現存唯一原生貓科野生動物，有著眼間白紋與耳後白斑，和家貓是不同物種喔！',
      },
    ],
    correctReasonId: 'wild_animal',
    explanation: '真正的愛護是尊重野生動物的自然棲地，讓牠在專業協助下回到屬於自己的淺山家園！',
  },
  {
    kind: 'eco_myth',
    id: 'l03-s5-myth-road',
    badgeLabel: '第一人稱閱讀抓錯',
    statementQuote:
      '「課文說山坡上出現『一條筆直的灰色區塊』和『巨大的黑影』，這代表石虎兄妹遇見了外星飛船降落！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'road_and_car',
        text: '那是從石虎第一人稱視角看到的柏油馬路與呼嘯而過的汽車，反映道路開發對棲地的衝擊。',
        wrongHint: '',
      },
      {
        id: 'dark_cloud',
        text: '「筆直的灰色區塊」其實是一條結冰的河流，裡面有鯨魚游過去。',
        wrongHint: '原本起起伏伏的山坡突然多出「筆直的灰色區塊」和跑得比哥哥快的黑影，聯想一下人類在山坡開闢的設施！',
      },
      {
        id: 'dream_only',
        text: '這一切都只是石虎妹妹在樹洞裡做惡夢，牠們根本沒出過門。',
        wrongHint: '後來妹妹循著腳印來到農舍、看到人們在溪邊野放哥哥，全是真實經歷喔！再挑最貼合課文的理由！',
      },
    ],
    correctReasonId: 'road_and_car',
    explanation: '「筆直的灰色區塊」是柏油馬路、「巨大黑影」是飛快汽車，透過石虎視角特別震撼人心！',
  },
  {
    kind: 'eco_myth',
    id: 'l03-s5-myth-interjection',
    badgeLabel: '語文嘆詞迷思抓錯',
    statementQuote:
      '「句子開頭的嘆詞『咦』『唉』『呼』意思全都一模一樣，寫作時隨便互換都不會影響語氣！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'different_emotions',
        text: '不同嘆詞對應不同情緒：「咦」表驚訝疑惑、「唉」表惋惜嘆息、「呼」表安心欣慰，須依語境選用。',
        wrongHint: '',
      },
      {
        id: 'only_end',
        text: '因為嘆詞只能放在句子最尾巴，絕不能出現在句子開頭。',
        wrongHint: '嘆詞很常放在句子最前面表達情緒（如「咦？」「唉！」），這句理由不正確喔！',
      },
      {
        id: 'no_punctuation',
        text: '因為只要用了嘆詞，整篇文章就不必加上任何標點符號。',
        wrongHint: '嘆詞後面常會搭配問號或驚嘆號來加強語氣，並不會取消標點符號喔！',
      },
    ],
    correctReasonId: 'different_emotions',
    explanation: '選對嘆詞就像替角色調準聲音表情，能瞬間讓讀者聽見人物心裡的驚訝、惋惜或欣慰！',
  },
  {
    kind: 'eco_myth',
    id: 'l03-s5-myth-polyphone',
    badgeLabel: '多音字迷思抓錯',
    statementQuote:
      '「『黃黑相間』的『間』和『中間』的『間』意思完全相同，所以兩者都要唸成一聲 ㄐㄧㄢ！」',
    isStatementCorrect: false,
    reasons: [
      {
        id: 'jian_tone4',
        text: '「黃黑相間」表示兩種顏色交錯間隔，這裡的「間」應唸四聲 ㄐㄧㄢˋ；「中間」表位置才唸一聲 ㄐㄧㄢ。',
        wrongHint: '',
      },
      {
        id: 'both_tone3',
        text: '其實兩個詞裡的「間」都要唸成三聲 ㄐㄧㄢˇ 才對。',
        wrongHint: '「間」沒有三聲讀音喔！回想多音字「間」依詞義怎麼分成一聲與四聲！',
      },
      {
        id: 'no_polyphone',
        text: '國語裡每個字都只有一種讀音，根本不存在一字多音。',
        wrongHint: '像「間、舍、縫、相」都是一字多音，會隨詞義不同而改變讀音喔！',
      },
    ],
    correctReasonId: 'jian_tone4',
    explanation: '靠詞義分辨多音字最可靠：「交錯間隔」唸四聲 ㄐㄧㄢˋ，「中間時間」唸一聲 ㄐㄧㄢ！',
  },
];

export interface L03Stage5DeductionCard {
  id: string;
  title: string;
  subtitle: string;
  wrongHint: string;
}

export interface L03Stage5DeductionTask {
  kind: 'eco_deduction';
  id: string;
  badgeLabel: string;
  prompt: string;
  clues: string[];
  cards: L03Stage5DeductionCard[];
  correctCardId: string;
  explanation: string;
}

const STAGE5_DEDUCTION_POOL: readonly L03Stage5DeductionTask[] = [
  {
    kind: 'eco_deduction',
    id: 'l03-s5-ded-animal',
    badgeLabel: '淺山生態檔案推理',
    prompt: '根據三條生態監測線索，鎖定唯一符合所有條件的淺山主角檔案！',
    clues: [
      '線索 1：屬於傍晚與夜間出門覓食的夜行性肉食動物。',
      '線索 2：兩眼內角到額頭有兩條白色條紋，耳後有明顯白斑。',
      '線索 3：棲息在低海拔淺山丘陵，尾巴粗長呈黃黑相間。',
    ],
    cards: [
      {
        id: 'leopard_cat',
        title: '台灣石虎',
        subtitle: '眼間白紋・耳後白斑・淺山夜行',
        wrongHint: '',
      },
      {
        id: 'tabby_cat',
        title: '一般虎斑家貓',
        subtitle: '居家寵物・耳背無固定白斑',
        wrongHint: '一般虎斑家貓沒有台灣石虎標誌性的「耳後黑底白斑」與淺山原生棲地特徵喔！',
      },
      {
        id: 'tree_frog',
        title: '淺山青蛙',
        subtitle: '兩棲動物・無毛皮與尾巴',
        wrongHint: '青蛙沒有毛皮、沒有耳後白斑也沒有黃黑相間的尾巴，牠反而是石虎妹妹愛吃的食物喔！',
      },
      {
        id: 'field_mouse',
        title: '田野小田鼠',
        subtitle: '小型齧齒類・無眼間雙白紋',
        wrongHint: '小田鼠體型小小也沒有眼間白紋與耳後白斑喔！再對照三條線索！',
      },
    ],
    correctCardId: 'leopard_cat',
    explanation: '同時符合夜行性、眼間雙白紋、耳後白斑與淺山丘陵棲地的唯一主角，就是台灣石虎！',
  },
  {
    kind: 'eco_deduction',
    id: 'l03-s5-ded-facility',
    badgeLabel: '淺山守護設施推理',
    prompt: '逐條核對三條線索，鎖定課文結尾幫助石虎兄妹平安回家的關鍵設施！',
    clues: [
      '線索 1：設置在淺山馬路下方或適當位置，連接被切開的兩側林地。',
      '線索 2：配合兩側導引圍網，引導動物不必衝上車道。',
      '線索 3：呼應課文裡哥哥帶妹妹「快步穿越長長的通道」回到樹洞。',
    ],
    cards: [
      {
        id: 'eco_corridor',
        title: '涵洞生態廊道',
        subtitle: '安全地下通道・縫合破碎棲地',
        wrongHint: '',
      },
      {
        id: 'neon_billboard',
        title: '發光霓虹招牌',
        subtitle: '夜間強光廣告看板',
        wrongHint: '發光霓虹招牌會製造光害，沒辦法讓石虎從道路下方平安穿越喔！',
      },
      {
        id: 'asphalt_highway',
        title: '高速柏油車道',
        subtitle: '車流飛快・切割原本山坡',
        wrongHint: '柏油馬路正是造成「灰色區塊」與「巨大黑影」危機的來源，不是安全通道喔！',
      },
      {
        id: 'small_cage',
        title: '密閉小鐵籠',
        subtitle: '僅能暫時隔離・無法通往林地',
        wrongHint: '小鐵籠沒辦法連接被馬路切開的兩側山林喔！再對照三條線索！',
      },
    ],
    correctCardId: 'eco_corridor',
    explanation: '涵洞生態廊道搭上導引圍網，正是讓石虎兄妹避開車流、平安穿回樹洞的秘密通道！',
  },
  {
    kind: 'eco_deduction',
    id: 'l03-s5-ded-vocab',
    badgeLabel: '語文詞彙檔案推理',
    prompt: '讀完三條詞彙線索，鎖定唯一完全符合的課文核心語詞！',
    clues: [
      '線索 1：出現在課文最後一段，形容農舍人們那句溫暖的話久久留在耳邊。',
      '線索 2：兩個字都帶有「回旋、擺動」的動態感，常用來描寫聲音或歌聲。',
      '線索 3：不是形容地形高低，也不是形容動作快慢。',
    ],
    cards: [
      {
        id: 'word_echo',
        title: '迴盪',
        subtitle: '聲音或話語在空間與心底迴旋不散',
        wrongHint: '',
      },
      {
        id: 'word_undulate',
        title: '起起伏伏',
        subtitle: '形容山坡地勢高低不平',
        wrongHint: '線索 3 說不是形容地形高低喔！「起起伏伏」是寫山坡形狀的，再看看別張卡！',
      },
      {
        id: 'word_agile',
        title: '敏捷',
        subtitle: '形容動作迅速靈巧',
        wrongHint: '線索 3 排除了形容動作快慢的語詞！「敏捷」是形容身手靈巧的喔！',
      },
      {
        id: 'word_dim',
        title: '黯淡無光',
        subtitle: '形容星光或光線灰暗',
        wrongHint: '「黯淡無光」用來描寫星星與光線，不是描寫話語在耳邊久久不散喔！',
      },
    ],
    correctCardId: 'word_echo',
    explanation: '「迴盪」把「都是大自然的孩子」這句話化成綿長回聲，完全吻合三條線索！',
  },
  {
    kind: 'eco_deduction',
    id: 'l03-s5-ded-interjection',
    badgeLabel: '嘆詞語氣檔案推理',
    prompt: '比對三條語氣線索，找出唯一符合全部描述的嘆詞卡片！',
    clues: [
      '線索 1：常放在問句開頭，後面容易搭配「？」使用。',
      '線索 2：表達突然遇見不認識事物時的「驚訝與疑惑」。',
      '線索 3：不是表達長吐氣的安心，也不是表達嘆氣惋惜。',
    ],
    cards: [
      {
        id: 'int_yi',
        title: '咦',
        subtitle: '口部・驚訝疑惑語氣',
        wrongHint: '',
      },
      {
        id: 'int_ai',
        title: '唉',
        subtitle: '口部・嘆氣惋惜語氣',
        wrongHint: '線索 3 排除了嘆氣惋惜喔！「唉」常用來嘆氣，再核對線索 1 與線索 2！',
      },
      {
        id: 'int_hu',
        title: '呼',
        subtitle: '口部・吐氣安心語氣',
        wrongHint: '線索 3 排除了長吐氣的安心喔！「呼」常用在終於放心的時候！',
      },
      {
        id: 'int_wa',
        title: '哇',
        subtitle: '口部・讚嘆歡呼語氣',
        wrongHint: '「哇」偏向讚嘆驚喜、常搭驚嘆號，較少搭問號表達疑惑喔！',
      },
    ],
    correctCardId: 'int_yi',
    explanation: '「咦？」正是帶有驚訝與疑惑語氣、最常出現在問句開頭的嘆詞！',
  },
];

export interface L03Stage5DecisionOption {
  id: string;
  label: string;
  detail: string;
  wrongHint: string;
}

export interface L03Stage5DecisionTask {
  id: string;
  badgeLabel: string;
  scenario: string;
  prompt: string;
  options: L03Stage5DecisionOption[];
  correctOptionId: string;
  explanation: string;
}

const STAGE5_DECISION_POOL: readonly L03Stage5DecisionTask[] = [
  {
    id: 'l03-s5-dec-camp',
    badgeLabel: '「都是大自然的孩子」共存思辨',
    scenario: '班上準備到淺山生態園區露營觀察，同學討論晚上要怎麼親近自然最棒。',
    prompt: '哪一個規劃最能體現「石虎和我們一樣，都是大自然的孩子」的友善共存精神？',
    options: [
      {
        id: 'quiet_eco_camp',
        label: '傍晚後放低音量、減少強光照射林緣、收好食物垃圾並跟著導覽員靜靜觀察足跡與生態牌',
        detail: '不干擾夜行性動物作息，把淺山夜晚留給真正的住民',
        wrongHint: '',
      },
      {
        id: 'flashlight_hunt',
        label: '拿超亮探照燈整夜往竹林裡照，並大聲呼喊想把石虎逼出來合照',
        detail: '強光與喧嘩會嚴重驚嚇夜行性動物',
        wrongHint: '晚上正是石虎覓食的黃金時間，強光和喧嘩會嚇跑牠們甚至害牠們迷路喔！',
      },
      {
        id: 'leave_snacks',
        label: '故意把烤肉和餅乾留在帳篷外當免費宵夜吸引野生動物靠近',
        detail: '餵食人類食物會改變動物習性並引發衝突',
        wrongHint: '人類加工食物對野生動物不健康，也會讓動物過度靠近營區而陷入危險喔！',
      },
    ],
    correctOptionId: 'quiet_eco_camp',
    explanation: '輕聲、減光、不餵食、帶走垃圾，就是對淺山原住民最溫柔有禮的共存態度！',
  },
  {
    id: 'l03-s5-dec-market',
    badgeLabel: '「都是大自然的孩子」共存思辨',
    scenario: '週末陪家人到農夫市集買水果，攤位旁寫著「友善石虎耕作：不用毒鼠藥與除草劑」。',
    prompt: '我們在日常生活中採取哪種選擇，能把課文感動轉化為真實守護石虎的力量？',
    options: [
      {
        id: 'support_friendly',
        label: '認識友善生態標章，能力範圍內支持友善石虎農產品，也向親友分享淺山保育觀念',
        detail: '讓守護石虎的農夫獲得肯定，擴大無毒淺山棲地',
        wrongHint: '',
      },
      {
        id: 'ignore_all',
        label: '覺得自己只是四年級學生，住在城市就和石虎保育完全無關',
        detail: '低估日常消費與觀念分享對淺山生態的影響力',
        wrongHint: '其實每一次選擇友善農作、每次提醒家人山區減速，都是小學生做得到的超棒保育行動喔！',
      },
      {
        id: 'catch_for_zoo',
        label: '建議把全台灣野外的石虎全部抓進籠子集中管理最省事',
        detail: '剝奪野生動物自然棲地反而破壞淺山生態平衡',
        wrongHint: '石虎屬於淺山大自然，留住潔淨友善的棲地，比把牠們全關進籠子更珍貴喔！',
      },
    ],
    correctOptionId: 'support_friendly',
    explanation: '從餐桌支持友善農作到分享保育觀念，我們每個人都能成為淺山石虎的好鄰居！',
  },
  {
    id: 'l03-s5-dec-story',
    badgeLabel: '「都是大自然的孩子」共存思辨',
    scenario: '學校要舉辦「淺山保育小海報」展覽，你想用《石虎兄妹》學到的巧思感動全校同學。',
    prompt: '下面哪一個海報企劃最能兼顧正確生態知識與動人同理心？',
    options: [
      {
        id: 'empathy_poster',
        label: '用石虎妹妹第一人稱畫出「眼間白紋、耳後白斑」特徵，並列出減速慢行、生態廊道與不棄養寵物三大守則',
        detail: '結合第一人稱共鳴、正確辨識與具體可行行動',
        wrongHint: '',
      },
      {
        id: 'scary_rumor',
        label: '畫出石虎會攻擊人類的誇張虛構畫面，呼籲大家別靠近山林',
        detail: '散播錯誤恐懼反而害石虎更受排斥',
        wrongHint: '石虎生性害羞怕人，並不會主動攻擊人類！散播不實恐懼反而會傷害保育工作喔！',
      },
      {
        id: 'pet_ad',
        label: '寫上「石虎像小貓一樣可愛，歡迎大家上山找一隻回家養」',
        detail: '違反保育觀念且危害野生動物生存',
        wrongHint: '石虎是珍貴保育類野生動物，絕不能帶回家養喔！再找找兼具知識與同理心的企劃！',
      },
    ],
    correctOptionId: 'empathy_poster',
    explanation: '正確特徵辨識＋第一人稱同理＋具體守護行動，這張海報一定能讓全校都愛上石虎兄妹！',
  },
  {
    id: 'l03-s5-dec-neighbor',
    badgeLabel: '「都是大自然的孩子」共存思辨',
    scenario: '住在淺山附近的親戚說：「昨天傍晚有石虎靠近我家的雞舍，我好苦惱不知道怎麼辦！」',
    prompt: '你會給親戚哪一個既顧及雞隻安全、又友善石虎的建議？',
    options: [
      {
        id: 'upgrade_net',
        label: '建議申請或加裝堅固細密的防入侵圍網保護雞舍，不放毒餌也不設陷阱，和石虎和平共處',
        detail: '用物理防護解決衝突，落實互利共存',
        wrongHint: '',
      },
      {
        id: 'put_poison',
        label: '建議在圍牆外灑強力老鼠藥，把附近的動物都趕走',
        detail: '毒餌會害死石虎與其他淺山動物',
        wrongHint: '毒鼠藥會順著食物鏈傷害石虎與猛禽，我們要找不傷害生命又能保護雞舍的好方法！',
      },
      {
        id: 'release_pack',
        label: '建議放養一群兇猛流浪狗在山坡追咬所有野生動物',
        detail: '遊蕩犬群會威脅野生動物與行人安全',
        wrongHint: '放任犬群在山林追咬會對瀕危石虎造成致命傷害喔！再想想更安全溫和的對策！',
      },
    ],
    correctOptionId: 'upgrade_net',
    explanation: '用堅固圍網守護雞舍、拒用毒餌陷阱，就能讓農舍安心、石虎平安，真正實踐友善共存！',
  },
];

export type L03Stage5NewTask = CausalDominoQuestion | ContradictionCourtQuestion;
export type L03Stage5ClassicTask = L03Stage5MythTask | L03Stage5DeductionTask;

export interface Mandarin4bL03Stage5DynamicRound {
  signature: string;
  newKind: CausalThinkingGameKind;
  newTask: L03Stage5NewTask;
  classicTask: L03Stage5ClassicTask;
  decisionTask: L03Stage5DecisionTask;
}

export function generateMandarin4bL03Stage5Round(
  rng: Mandarin4bL03RngFn = Math.random,
  options?: CausalStage5PoolOptions & { excludeSignatures?: ReadonlySet<string> }
): Mandarin4bL03Stage5DynamicRound {
  const { newKind, classicSlot } = pickNextCausalPoolKinds(rng, options);
  const excluded = options?.excludeSignatures ?? options?.prevSignatures;

  let newTask: L03Stage5NewTask;
  if (newKind === 'causal_domino') {
    const candidates = STAGE5_DOMINO_TEMPLATES.filter((t) => !excluded?.has(`cd:${t.templateId}`));
    const pool = candidates.length > 0 ? candidates : STAGE5_DOMINO_TEMPLATES;
    const [tpl] = drawFreshItems({
      deckKey: 'mandarin-4b-l03-s5-domino',
      pool,
      getId: (t) => t.templateId,
      count: 1,
      rng,
      semesterId: G4S2_SEMESTER,
    });
    newTask = buildShuffledCausalDominoQuestion({
      id: `md-4b-l03-cd-${tpl.templateId}`,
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
      deckKey: 'mandarin-4b-l03-s5-court',
      pool,
      getId: (t) => t.templateId,
      count: 1,
      rng,
      semesterId: G4S2_SEMESTER,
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
      id: `md-4b-l03-cc-${tpl.templateId}`,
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

  let classicTask: L03Stage5ClassicTask;
  if (classicSlot === 'detective') {
    const [raw] = drawFreshItems({
      deckKey: 'mandarin-4b-l03-s5-myth',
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
      deckKey: 'mandarin-4b-l03-s5-deduction',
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
    deckKey: 'mandarin-4b-l03-s5-decision',
    pool: STAGE5_DECISION_POOL,
    getId: (t) => t.id,
    count: 1,
    rng,
    semesterId: G4S2_SEMESTER,
  });
  const decisionTask: L03Stage5DecisionTask = {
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

export function evaluateL03Stage5Myth(
  task: L03Stage5MythTask,
  verdict: 'correct' | 'wrong' | null,
  selectedReasonId: string | null
): Mandarin4bL03EvalResult {
  if (!verdict) {
    return {
      passed: false,
      feedback: '請先判斷這段說法「正確」還是「有問題」，再挑出最合理的一句白話理由喔！',
    };
  }
  const expectedVerdict = task.isStatementCorrect ? 'correct' : 'wrong';
  if (verdict !== expectedVerdict) {
    return {
      passed: false,
      feedback:
        '停下來想想《石虎兄妹》的語文概念與淺山保育觀念——這段說法真的合理嗎？換另一個判斷再挑理由喔！',
      misconceptionTag: 'l03_s5_myth',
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
    feedback: picked?.wrongHint || '這句理由有點偏離事實，再仔細讀一讀另外兩個理由喔！',
    misconceptionTag: 'l03_s5_myth',
  };
}

export function evaluateL03Stage5Deduction(
  task: L03Stage5DeductionTask,
  selectedCardId: string | null
): Mandarin4bL03EvalResult {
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
    feedback: picked?.wrongHint || '這張檔案卡和其中一條線索對不上，逐條核對三條線索再選一次喔！',
    misconceptionTag: 'l03_s5_deduction',
  };
}

export function evaluateL03Stage5Decision(
  task: L03Stage5DecisionTask,
  selectedOptionId: string | null
): Mandarin4bL03EvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedback: '請先點選一個最能展現友善共存精神的保育行動方案喔！',
    };
  }
  if (selectedOptionId === task.correctOptionId) {
    return {
      passed: true,
      feedback: `淺山守護滿分！${task.explanation}`,
    };
  }
  const picked = task.options.find((o) => o.id === selectedOptionId);
  return {
    passed: false,
    feedback: picked?.wrongHint || '想想看哪一個做法能同時兼顧人類安全與石虎的淺山家園喔！',
    misconceptionTag: 'l03_s5_coexistence',
  };
}

/** 匯出題庫常數供壓力測試、題庫倍數下限檢查與防破梗合規掃描 */
export const MANDARIN_4B_L03_STAGE5_COURT_TEMPLATES_FOR_AUDIT = STAGE5_COURT_TEMPLATES;
export const MANDARIN_4B_L03_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT = STAGE5_DOMINO_TEMPLATES;

export const MANDARIN_4B_L03_POOL_STATS = {
  stage1Total:
    STAGE1_SIMILAR_POOL.length + STAGE1_POLYPHONE_POOL.length + STAGE1_INTERJECTION_POOL.length,
  stage1RoundCount: 4,
  stage2Total: STAGE2_TONE_POOL.length + STAGE2_VOCAB_POOL.length + STAGE2_MISUSE_POOL.length,
  stage2RoundCount: 4,
  stage3Total: STAGE3_FEATURE_POOL.length + STAGE3_PERSPECTIVE_POOL.length,
  stage3RoundCount: 3,
  stage4Total: STAGE4_SEQUENCE_TEMPLATES.length + STAGE4_CONSERVATION_POOL.length,
  stage4RoundCount: 3,
  stage5DominoCount: STAGE5_DOMINO_TEMPLATES.length,
  stage5CourtCount: STAGE5_COURT_TEMPLATES.length,
  stage5MythCount: STAGE5_MYTH_POOL.length,
  stage5DeductionCount: STAGE5_DEDUCTION_POOL.length,
  stage5DecisionCount: STAGE5_DECISION_POOL.length,
} as const;
