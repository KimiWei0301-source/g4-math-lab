import {
  CALENDAR_TRACK_POOL,
  RHYTHM_CARD_POOL,
  solveFestivalClues,
  verifyCalendarSpecInvariants,
  type CalendarCuratorSpec,
  type CalendarFestivalItem,
  type FestivalClueRule,
  type MysteryFestivalCard,
  type RhythmCardItem,
} from '../../../utils/socialUnit04Engine';
import {
  composeCausalStage5DynamicRound,
  type CausalDominoQuestion,
  type CausalStage5PoolOptions,
  type CausalThinkingGameKind,
  type ClassicLogicSlot,
  type ContradictionCourtQuestion,
} from '../../../components/thinking';
import {
  generateSoc4CausalDomino,
  generateSoc4ContradictionCourt,
} from './socialUnit04ThinkingGenerators';

export type RngFn = () => number;

function pickOne<T>(items: readonly T[], rng: RngFn): T {
  return items[Math.floor(rng() * items.length)];
}

function shuffle<T>(items: readonly T[], rng: RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ==================== 關卡 1：古今時鐘對照室（4-1 傳統 vs 現代作息） ====================

export interface Stage1ChoiceOption {
  id: string;
  text: string;
  isCorrect: boolean;
  feedback: string;
}

export interface Stage1ClockReadTask {
  id: string;
  kind: 'clock_read';
  focusHighlight: 'daylight' | 'night_active' | 'schedule';
  title: string;
  story: string;
  options: Stage1ChoiceOption[];
  correctOptionId: string;
}

export interface Stage1NightShiftTask {
  id: string;
  kind: 'night_shift';
  workerBadge: string;
  title: string;
  story: string;
  options: Stage1ChoiceOption[];
  correctOptionId: string;
}

export interface Stage1RhythmSortTask {
  id: string;
  kind: 'rhythm_sort';
  title: string;
  story: string;
  items: RhythmCardItem[];
}

export type SocialU4Stage1Task =
  | Stage1ClockReadTask
  | Stage1NightShiftTask
  | Stage1RhythmSortTask;

export interface SocialU4Stage1Round {
  signature: string;
  tasks: SocialU4Stage1Task[];
}

const CLOCK_READ_POOL: Omit<Stage1ClockReadTask, 'kind'>[] = [
  {
    id: 's1-clock-sun',
    focusHighlight: 'daylight',
    title: '作息圓盤判讀：為什麼早期農村早早休息？',
    story: '對照左右兩個 24 小時作息圓盤！傳統農業社會大多在清晨 5 點天亮出門、晚上 8 點左右就休息，最主要的原因是什麼？',
    correctOptionId: 'clk-sun-lamp',
    options: [
      {
        id: 'clk-sun-lamp',
        text: '早年缺乏普及電燈，農耕工作需要陽光照明，因此順應太陽「日出而作、日落而息」',
        isCorrect: true,
        feedback: '觀察超精準！因為依賴陽光下田、夜間照明不便，早年農村自然養成早睡早起的規律！',
      },
      {
        id: 'clk-no-clock-play',
        text: '因為 100 年前大家晚上都要趕著回家看電視連續劇',
        isCorrect: false,
        feedback: '早期農村還沒有電視喔！對照左邊圓盤的太陽與月亮區段再想想看！',
      },
      {
        id: 'clk-law-sleep',
        text: '因為太陽下山後全世界就會沒有空氣可以呼吸',
        isCorrect: false,
        feedback: '晚上當然有空氣喔！關鍵是「陽光照明與農作需求」讓早年生活跟著天色走！',
      },
    ],
  },
  {
    id: 's1-clock-night',
    focusHighlight: 'night_active',
    title: '作息圓盤判讀：現代夜晚為什麼多了許多活動？',
    story: '看看右邊的「現代多元 24 小時圓盤」！傍晚 6 點到晚上 10 點仍有許多人補習、運動、逛街或加班，是什麼科技改變了夜晚作息？',
    correctOptionId: 'clk-electricity',
    options: [
      {
        id: 'clk-electricity',
        text: '電力與電燈普及、交通工具便利，讓人類在天黑後也能安全活動與工作',
        isCorrect: true,
        feedback: '答對了！電燈點亮黑夜加上便利交通，讓現代人的生活時段變得更彈性多元！',
      },
      {
        id: 'clk-two-suns',
        text: '因為現代天空晚上會出現第二顆太陽照亮地球',
        isCorrect: false,
        feedback: '地球只有一顆太陽喔！想想天黑時街道和教室是靠什麼變明亮的？',
      },
      {
        id: 'clk-no-sleep',
        text: '因為現代人已經完全不需要睡覺休息了',
        isCorrect: false,
        feedback: '充足睡眠依然非常重要！只是電燈讓傍晚與夜間有更多元的生活與服務！',
      },
    ],
  },
  {
    id: 's1-clock-schedule',
    focusHighlight: 'schedule',
    title: '作息圓盤判讀：農忙農閒 vs 週休二日',
    story: '傳統農村常在「插秧、收割」時全家忙翻天，收成後的「農閒」才看戲聚會；現代社會大多怎麼安排工作與休息？',
    correctOptionId: 'clk-modern-week',
    options: [
      {
        id: 'clk-modern-week',
        text: '主要依國曆與時鐘固定上下學上班，並在星期六、日（週休二日）或排班輪休放鬆',
        isCorrect: true,
        feedback: '太棒了！現代各行各業需要互相配合時間，因此大多依國曆與精確鐘點安排作息！',
      },
      {
        id: 'clk-rain-stop',
        text: '每天睡到自然醒，只要看心情隨時宣布全鎮放假',
        isCorrect: false,
        feedback: '如果沒有共同約定的國曆與時鐘，學校、公車和醫院就沒辦法順利配合喔！',
      },
      {
        id: 'clk-never-rest',
        text: '現代人一年 365 天都必須下田插秧，完全沒有假日',
        isCorrect: false,
        feedback: '現代職業多元，且有週休二日或輪休制度讓大家能好好休息充電喔！',
      },
    ],
  },
];

const NIGHT_SHIFT_POOL: Omit<Stage1NightShiftTask, 'kind'>[] = [
  {
    id: 's1-night-medical',
    workerBadge: '夜間醫護與警消',
    title: '深夜守護者：半夜發高燒怎麼辦？',
    story: '凌晨 2 點大家都在熟睡，但小杰突然發高燒，爸爸媽媽立刻帶他到醫院急診室，途中也看到巡邏警車與隨時待命的消防隊。這說明現代夜間輪班有什麼重要意義？',
    correctOptionId: 'ns-safety-care',
    options: [
      {
        id: 'ns-safety-care',
        text: '透過輪班接力提供 24 小時緊急醫療與治安救災服務，守護居民隨時都能安心安全',
        isCorrect: true,
        feedback: '說得真溫暖！正因為有醫護與警消輪班守護，我們在夜晚才能安心睡覺！',
      },
      {
        id: 'ns-no-home',
        text: '因為醫師、護理師和警察消防員都不喜歡回家休息',
        isCorrect: false,
        feedback: '他們只是透過「輪班制度」在白天補眠休息，夜晚出來接力守護大家喔！',
      },
      {
        id: 'ns-force-all',
        text: '這代表小學生半夜 2 點也應該起來去操場上體育課',
        isCorrect: false,
        feedback: '小學生還是要保持規律早睡早起，才長得高又專心喔！',
      },
    ],
  },
  {
    id: 's1-night-store',
    workerBadge: '超商與運輸人員',
    title: '深夜守護者：天還沒亮的城市準備',
    story: '清晨 4 點許多人還在夢鄉，但大夜班便利商店店員忙著上架早餐鮮奶，捷運維修員與公車司機也先檢查車輛。我們應該用什麼態度看待夜間輪班人員？',
    correctOptionId: 'ns-respect-thanks',
    options: [
      {
        id: 'ns-respect-thanks',
        text: '體諒他們日夜顛倒的辛勞，表達感謝與禮貌，並珍惜便利的家鄉生活',
        isCorrect: true,
        feedback: '好有同理心！每一份看似平凡的便利生活，背後都有輪班工作者的默默付出！',
      },
      {
        id: 'ns-take-granted',
        text: '覺得他們本來就該 24 小時不睡覺站著，不用說謝謝',
        isCorrect: false,
        feedback: '夜間輪班很辛苦，一句「謝謝、辛苦了」就能帶給工作者滿滿溫暖喔！',
      },
      {
        id: 'ns-not-needed',
        text: '他們的工作對白天的交通和生活一點幫助都沒有',
        isCorrect: false,
        feedback: '如果沒有清晨檢修車輛和物流補貨，早上大家就沒辦法順暢搭車和買早餐喔！',
      },
    ],
  },
];

export function generateSocialU4Stage1Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialU4Stage1Round {
  const tradItems = RHYTHM_CARD_POOL.filter((item) => item.era === 'traditional');
  const modItems = RHYTHM_CARD_POOL.filter((item) => item.era === 'modern');

  for (let attempt = 0; attempt < 25; attempt++) {
    const tClock = pickOne(CLOCK_READ_POOL, rng);
    const tNight = pickOne(NIGHT_SHIFT_POOL, rng);
    const pickedTrad = shuffle(tradItems, rng).slice(0, 2);
    const pickedMod = shuffle(modItems, rng).slice(0, 2);
    const sortItems = shuffle([...pickedTrad, ...pickedMod], rng);

    const sortKey = sortItems
      .map((i) => i.id)
      .sort()
      .join(',');
    const sig = `${tClock.id}|${tNight.id}|${sortKey}`;
    if (sig === previousSignature && attempt < 20) continue;

    return {
      signature: sig,
      tasks: [
        { ...tClock, kind: 'clock_read', options: shuffle(tClock.options, rng) },
        { ...tNight, kind: 'night_shift', options: shuffle(tNight.options, rng) },
        {
          id: 's1-rhythm-sort',
          kind: 'rhythm_sort',
          title: '作息分類任務：傳統農業 vs 現代多元',
          story: '請將這 4 張生活作息卡片，分別歸類到「傳統農業作息」或「現代多元作息」，全部選好再按驗證！',
          items: sortItems,
        },
      ],
    };
  }

  return generateSocialU4Stage1Round(rng);
}

// ==================== 關卡 2：原漢節慶因果推理館（4-2 季節與環境因果） ====================

export type SeasonSceneKind =
  | 'spring_bloom'
  | 'summer_sea'
  | 'summer_harvest'
  | 'autumn_moon'
  | 'mountain_ritual';

export type FestivalGroupKind = 'han' | 'indigenous';

export interface SocialU4Stage2Task {
  id: string;
  festivalId: string;
  group: FestivalGroupKind;
  groupBadge: string;
  seasonScene: SeasonSceneKind;
  title: string;
  story: string;
  /** 預設隱藏，答錯才高亮的環境與季節關鍵詞 */
  envKeywords: string[];
  envClue: string;
  options: Stage1ChoiceOption[];
  correctOptionId: string;
}

export interface SocialU4Stage2Round {
  signature: string;
  tasks: SocialU4Stage2Task[];
}

const HAN_FESTIVAL_POOL: Omit<SocialU4Stage2Task, 'group' | 'groupBadge'>[] = [
  {
    id: 's2-han-spring',
    festivalId: 'spring_festival',
    seasonScene: 'spring_bloom',
    title: '節慶檔案：寒冬將盡、農閒團圓迎新春',
    story: '經過一整年辛勤農作，歲末收成完畢正是寒冷農閒期！家家戶戶大掃除、貼春聯、圍爐吃年夜飯並互相拜年祈福，這對應哪一個傳統節慶？',
    envKeywords: ['歲末收成完畢', '農閒團圓', '貼春聯圍爐'],
    envClue: '環境關鍵詞：歲末冬盡迎春的「農閒期」，最容易讓離鄉親人團聚辭舊迎新！',
    correctOptionId: 'ans-spring',
    options: [
      {
        id: 'ans-spring',
        text: '春節（農曆正月初一）── 感恩整年收成、祈求來年平安豐收',
        isCorrect: true,
        feedback: '推理滿分！春節正好在冬季農閒迎春之際，讓全家人團聚辭舊迎新！',
      },
      {
        id: 'ans-dragon',
        text: '端午節（農曆五月初五）── 初夏划龍舟掛艾草',
        isCorrect: false,
        feedback: '端午節在炎熱的初夏喔！看看高亮的環境關鍵詞再推理一次！',
      },
      {
        id: 'ans-mid',
        text: '中秋節（農曆八月十五）── 秋季賞滿月吃柚子',
        isCorrect: false,
        feedback: '中秋節在秋天收成賞月時，不是歲末圍爐貼春聯喔！',
      },
    ],
  },
  {
    id: 's2-han-lantern',
    festivalId: 'lantern_festival',
    seasonScene: 'spring_bloom',
    title: '節慶檔案：新春第一個滿月夜的燈火',
    story: '過完新年後的第一個滿月夜晚，天氣漸漸回暖，許多家鄉會提燈籠、賞花燈、吃象徵圓滿的湯圓並猜燈謎，準備迎接新一年開工耕作！這是哪個節慶？',
    envKeywords: ['第一個滿月夜', '提燈籠賞花燈', '吃湯圓'],
    envClue: '環境關鍵詞：農曆正月十五是新年後第一個圓月夜，又稱「小過年」！',
    correctOptionId: 'ans-lantern',
    options: [
      {
        id: 'ans-lantern',
        text: '元宵節（農曆正月十五）── 象徵團圓光明、迎接春耕開始',
        isCorrect: true,
        feedback: '答對了！元宵節在正月十五圓月夜點亮燈火，象徵光明希望與全家圓滿！',
      },
      {
        id: 'ans-qingming',
        text: '清明節（春季節氣）── 掃墓祭祖與踏青',
        isCorrect: false,
        feedback: '清明節在春暖花開的四月初掃墓踏青，看看「第一個滿月夜、提燈籠」線索喔！',
      },
      {
        id: 'ans-flying',
        text: '飛魚季 ── 蘭嶼黑潮海流迎飛魚',
        isCorrect: false,
        feedback: '飛魚季是蘭嶼達悟族的海洋祭儀，再對照關鍵詞想想看！',
      },
    ],
  },
  {
    id: 's2-han-qingming',
    festivalId: 'qingming',
    seasonScene: 'spring_bloom',
    title: '節慶檔案：春雨過後草木萌芽的追思',
    story: '每年春天國曆約 4 月 4 日或 5 日左右，氣溫回暖、春雨滋潤大地，草木長得特別茂盛。家家戶戶會趁這時修整祖先墓園雜草、祭祖慎終追遠並全家踏青，這是哪個節慶？',
    envKeywords: ['太陽節氣', '春雨草木茂盛', '掃墓踏青'],
    envClue: '環境關鍵詞：依「太陽節氣」來到春季，草木滋長需要整理墓園並懷念祖先！',
    correctOptionId: 'ans-qingming',
    options: [
      {
        id: 'ans-qingming',
        text: '清明節（依太陽節氣）── 慎終追遠整理祖先墓園並親近春光',
        isCorrect: true,
        feedback: '完全正確！清明節屬於二十四節氣之一，因此國曆日期約在 4 月 4 日或 5 日喔！',
      },
      {
        id: 'ans-lantern-w',
        text: '元宵節 ── 正月十五猜燈謎提花燈',
        isCorrect: false,
        feedback: '看看「春雨過後草木茂盛、掃墓慎終追遠」的線索喔！',
      },
      {
        id: 'ans-mid-w',
        text: '中秋節 ── 秋夜賞月烤肉吃月餅',
        isCorrect: false,
        feedback: '中秋節在秋天喔！這是春季回暖時整理墓園與踏青的節氣！',
      },
    ],
  },
  {
    id: 's2-han-dragonboat',
    festivalId: 'dragon_boat',
    seasonScene: 'summer_harvest',
    title: '節慶檔案：初夏炎熱多雨的保健智慧',
    story: '農曆五月天氣轉為悶熱潮濕，蚊蟲蛇蟻開始活躍，早年容易流行疾病。先民在門口掛上氣味清香的艾草與菖蒲、配戴香包，並划龍舟吃粽子！這反映了哪個節慶的生活智慧？',
    envKeywords: ['悶熱潮濕', '蚊蟲活躍', '掛艾草菖蒲'],
    envClue: '環境關鍵詞：初夏「濕熱多蚊蟲」，掛艾草菖蒲和戴香包正是早年的防蚊保健智慧！',
    correctOptionId: 'ans-dragon',
    options: [
      {
        id: 'ans-dragon',
        text: '端午節（農曆五月初五）── 順應初夏氣候驅蚊防疫、強身健體',
        isCorrect: true,
        feedback: '推理超棒！端午節不只是吃粽子划龍舟，更藏著先民面對初夏濕熱氣候的衛生智慧！',
      },
      {
        id: 'ans-spring-w',
        text: '春節（農曆正月初一）── 寒冬貼春聯吃年夜飯',
        isCorrect: false,
        feedback: '春節在冬天喔！對照「悶熱潮濕、蚊蟲活躍」的季節線索再選一次！',
      },
      {
        id: 'ans-chongyang-w',
        text: '重陽節（農曆九月初九）── 秋高氣爽登高敬老',
        isCorrect: false,
        feedback: '重陽節在秋天，掛艾草菖蒲防蚊疫是初夏的傳統智慧喔！',
      },
    ],
  },
  {
    id: 's2-han-midautumn',
    festivalId: 'mid_autumn',
    seasonScene: 'autumn_moon',
    title: '節慶檔案：秋高氣爽、滿月慶豐收',
    story: '秋天夜晚天空特別清朗，月亮看起來又圓又亮，正好也是農作秋收與柚子成熟的時節。家人相聚賞月、品嘗月餅與當季柚子，並感謝土地公保佑豐收，這是哪個節慶？',
    envKeywords: ['秋夜天空清朗', '農作秋收', '柚子成熟'],
    envClue: '環境關鍵詞：「秋季收成＋滿月團圓＋柚子成熟」的感恩佳節！',
    correctOptionId: 'ans-mid',
    options: [
      {
        id: 'ans-mid',
        text: '中秋節（農曆八月十五）── 慶祝秋收感恩與期盼家人團圓',
        isCorrect: true,
        feedback: '答對了！中秋節結合了秋季滿月意象、秋收感謝與家人團聚的溫暖情感！',
      },
      {
        id: 'ans-dragon-w',
        text: '端午節（農曆五月初五）── 掛艾草防蚊蟲',
        isCorrect: false,
        feedback: '端午節在初夏，再看看「秋收、滿月、柚子」的線索喔！',
      },
      {
        id: 'ans-qingming-w',
        text: '清明節 ── 春季整理墓園踏青',
        isCorrect: false,
        feedback: '清明節在春天，不是秋高氣爽賞圓月的節慶喔！',
      },
    ],
  },
];

const INDIGENOUS_POOL_A: Omit<SocialU4Stage2Task, 'group' | 'groupBadge'>[] = [
  {
    id: 's2-ind-flyingfish',
    festivalId: 'flying_fish',
    seasonScene: 'summer_sea',
    title: '歲時祭儀檔案：黑潮洋流與海洋永續約定',
    story: '每年春夏之交，蘭嶼海域隨著黑潮帶來成群飛魚。達悟族舉辦招魚祭迎接飛魚，並嚴格遵守「依季節捕捉、秋冬停止捕撈飛魚、改抓其他魚種」的傳統規範，這展現了什麼智慧？',
    envKeywords: ['黑潮洋流', '蘭嶼達悟族', '按季節禁捕'],
    envClue: '環境關鍵詞：順應「黑潮與魚群洄游季節」，不全年濫捕正是永續保護海洋的智慧！',
    correctOptionId: 'ans-flyingfish',
    options: [
      {
        id: 'ans-flyingfish',
        text: '達悟族「飛魚季」── 順應黑潮生態，讓魚群生生不息的海洋永續智慧',
        isCorrect: true,
        feedback: '太讚了！達悟族的飛魚季禁忌與季節規範，讓珍貴的海洋資源能世代延續！',
      },
      {
        id: 'ans-ear-w',
        text: '布農族「射耳祭」── 高山部落傳承狩獵技藝',
        isCorrect: false,
        feedback: '布農族射耳祭主要在山林部落舉行，看看「蘭嶼、黑潮、飛魚」的線索喔！',
      },
      {
        id: 'ans-all-year-w',
        text: '鼓勵大家一年 365 天拼命把海裡的魚全部抓光',
        isCorrect: false,
        feedback: '正好相反！達悟族透過分季捕撈與禁忌，正是為了保護海洋不濫捕喔！',
      },
    ],
  },
  {
    id: 's2-ind-harvest',
    festivalId: 'amis_harvest',
    seasonScene: 'summer_harvest',
    title: '歲時祭儀檔案：花東夏末的歌舞感恩',
    story: '每年七、八月夏末，花東縱谷與海岸一帶的小米與稻穀收成完畢。阿美族各部落族人穿上傳統服飾牽手歌舞，感謝神靈與祖靈庇佑豐收，並透過年齡階級分工團結族人！這是哪個祭典？',
    envKeywords: ['夏末收成完畢', '阿美族', '年齡階級歌舞'],
    envClue: '環境關鍵詞：「小米與稻穀收成後」的感恩祭儀，凝聚部落老中青世代感情！',
    correctOptionId: 'ans-harvest',
    options: [
      {
        id: 'ans-harvest',
        text: '阿美族「豐年祭」── 感謝農作豐收、傳承年齡階級合作與部落情感',
        isCorrect: true,
        feedback: '推理正確！阿美族豐年祭是感恩收成、教育年輕世代與凝聚向心力的重要歲時祭儀！',
      },
      {
        id: 'ans-flying-w',
        text: '達悟族「飛魚季」── 蘭嶼拼板舟迎飛魚',
        isCorrect: false,
        feedback: '飛魚季是蘭嶼的海洋祭儀，題目提到的是「小米稻穀收成、阿美族年齡階級」喔！',
      },
      {
        id: 'ans-five-w',
        text: '排灣族「五年祭」── 每五年舉行一次迎祖靈',
        isCorrect: false,
        feedback: '看看「每年夏末小米稻穀收成、阿美族」的線索再選一次！',
      },
    ],
  },
  {
    id: 's2-ind-ear',
    festivalId: 'bunun_ear',
    seasonScene: 'mountain_ritual',
    title: '歲時祭儀檔案：高山部落的春季農閒傳承',
    story: '每年四、五月春季，小米除草完成進入農閒，居住在中央山脈一帶的布農族舉辦盛大祭典，由長輩帶領男童練習射箭瞄準獸耳，並將獵物公平分享給族人與祈求豐收平安！這是哪個祭典？',
    envKeywords: ['春季小米除草後', '布農族', '射箭與分享'],
    envClue: '環境關鍵詞：山林「布農族」在春季農閒期透過射箭練習傳承勇氣、狩獵與分享精神！',
    correctOptionId: 'ans-ear',
    options: [
      {
        id: 'ans-ear',
        text: '布農族「射耳祭」── 傳承山林狩獵技藝、學習尊重自然與樂於分享',
        isCorrect: true,
        feedback: '完全正確！布農族射耳祭結合了農耕農閒節奏、技藝傳承與部落分享美德！',
      },
      {
        id: 'ans-flying-w2',
        text: '達悟族「飛魚季」── 海洋黑潮捕飛魚',
        isCorrect: false,
        feedback: '這是高山部落的春季祭儀喔！再看看「布農族、射箭瞄準獸耳」的關鍵詞！',
      },
      {
        id: 'ans-dragon-w2',
        text: '漢人「端午節」── 划龍舟吃肉粽',
        isCorrect: false,
        feedback: '這是布農族珍貴的傳統歲時祭儀喔！再對照高亮關鍵詞！',
      },
    ],
  },
];

const INDIGENOUS_POOL_B: Omit<SocialU4Stage2Task, 'group' | 'groupBadge'>[] = [
  {
    id: 's2-ind-fiveyear',
    festivalId: 'paiwan_fiveyear',
    seasonScene: 'mountain_ritual',
    title: '歲時祭儀檔案：跨越五年的祖靈之約',
    story: '每隔五年才盛大舉辦一次的排灣族重要祭典，族人齊聚迎接祖靈回到部落探望子孫，透過刺福球等莊嚴儀式祈求未來五年農作豐收、族人平安順遂！這是哪個祭儀？',
    envKeywords: ['每隔五年舉辦', '排灣族', '迎接祖靈刺福球'],
    envClue: '環境關鍵詞：由「排灣族」每五年舉辦一次，象徵與祖靈定期團聚祈福！',
    correctOptionId: 'ans-fiveyear',
    options: [
      {
        id: 'ans-fiveyear',
        text: '排灣族「五年祭」── 定期迎請祖靈庇佑部落平安與豐收',
        isCorrect: true,
        feedback: '答對了！排灣族五年祭展現了慎終追遠、敬重祖靈與部落團結的深厚文化！',
      },
      {
        id: 'ans-saisiyat-w',
        text: '賽夏族「矮靈祭」── 感恩反省與祈求原諒',
        isCorrect: false,
        feedback: '賽夏族矮靈祭是每兩年一小祭、十年一大祭；看看「排灣族、每五年、刺福球」喔！',
      },
      {
        id: 'ans-amis-w',
        text: '阿美族「豐年祭」── 每年夏末慶稻穀收成',
        isCorrect: false,
        feedback: '豐年祭是每年舉辦，這題線索是「排灣族每隔五年迎祖靈」喔！',
      },
    ],
  },
  {
    id: 's2-ind-saisiyat',
    festivalId: 'saisiyat_pastaay',
    seasonScene: 'autumn_moon',
    title: '歲時祭儀檔案：秋收後莊嚴反省與感恩',
    story: '主要分布在新竹、苗栗山區的賽夏族，在秋收後的月圓時節（每兩年一小祭、十年一大祭）舉行極為莊嚴的祭典，族人配戴臀鈴徹夜歌舞，感念矮人曾教導農耕並提醒後代謙卑反省！這是哪個祭儀？',
    envKeywords: ['賽夏族', '秋收月圓', '臀鈴感恩與反省'],
    envClue: '環境關鍵詞：新竹苗栗「賽夏族」透過莊嚴祭典提醒後代「感念農耕教導、反省互助」！',
    correctOptionId: 'ans-saisiyat',
    options: [
      {
        id: 'ans-saisiyat',
        text: '賽夏族「矮靈祭」── 懷念過去故事、表達感恩反省並珍惜和平',
        isCorrect: true,
        feedback: '好棒的推理！賽夏族矮靈祭充滿莊嚴的感恩與反省意義，外來訪客更要安靜尊重禁忌喔！',
      },
      {
        id: 'ans-fiveyear-w',
        text: '排灣族「五年祭」── 刺福球迎祖靈',
        isCorrect: false,
        feedback: '五年祭是排灣族的祭典喔！對照「賽夏族、臀鈴、感恩反省」再選一次！',
      },
      {
        id: 'ans-ear-w2',
        text: '布農族「射耳祭」── 春季農閒練習射箭',
        isCorrect: false,
        feedback: '射耳祭在春季由布農族舉行，再看一次高亮關鍵詞！',
      },
    ],
  },
];

export function generateSocialU4Stage2Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialU4Stage2Round {
  for (let attempt = 0; attempt < 25; attempt++) {
    const tHan = pickOne(HAN_FESTIVAL_POOL, rng);
    const tIndA = pickOne(INDIGENOUS_POOL_A, rng);
    const tIndB = pickOne(INDIGENOUS_POOL_B, rng);

    const sig = `${tHan.id}|${tIndA.id}|${tIndB.id}`;
    if (sig === previousSignature && attempt < 20) continue;

    return {
      signature: sig,
      tasks: [
        {
          ...tHan,
          group: 'han',
          groupBadge: '漢人傳統節慶',
          options: shuffle(tHan.options, rng),
        },
        {
          ...tIndA,
          group: 'indigenous',
          groupBadge: '原住民族歲時祭儀',
          options: shuffle(tIndA.options, rng),
        },
        {
          ...tIndB,
          group: 'indigenous',
          groupBadge: '原住民族歲時祭儀',
          options: shuffle(tIndB.options, rng),
        },
      ],
    };
  }

  return generateSocialU4Stage2Round(rng);
}

// ==================== 關卡 3：國曆 vs 農曆行事曆解謎（4-3） ====================

export interface Stage3CalendarSortTask {
  id: string;
  kind: 'calendar_sort';
  title: string;
  story: string;
  items: CalendarFestivalItem[];
}

export interface Stage3HolidayMeaningTask {
  id: string;
  kind: 'holiday_meaning';
  badgeLabel: string;
  title: string;
  story: string;
  options: Stage1ChoiceOption[];
  correctOptionId: string;
}

export type SocialU4Stage3Task = Stage3CalendarSortTask | Stage3HolidayMeaningTask;

export interface SocialU4Stage3Round {
  signature: string;
  tasks: SocialU4Stage3Task[];
}

const PUBLIC_GRATITUDE_POOL: Omit<Stage3HolidayMeaningTask, 'kind'>[] = [
  {
    id: 's3-pub-national',
    badgeLabel: '國定紀念日',
    title: '現代節日解謎：每年 10 月 10 日的共同記憶',
    story: '台灣每年在國曆 1 月 1 日慶祝元旦、2 月 28 日紀念和平、10 月 10 日慶祝國慶日。這些「國定紀念日」最大的共同特色是什麼？',
    correctOptionId: 'pub-solar-memory',
    options: [
      {
        id: 'pub-solar-memory',
        text: '依國曆固定日期設立，用來紀念國家或社會的重要歷史事件與價值',
        isCorrect: true,
        feedback: '答對了！國定紀念日以國曆固定日期紀念重要歷史，提醒我們珍惜現在的和平與生活！',
      },
      {
        id: 'pub-lunar-shift',
        text: '完全看月亮圓缺決定，所以國慶日有時在春天有時在冬天',
        isCorrect: false,
        feedback: '國慶日每年都固定在國曆 10 月 10 日喔！不會隨月亮圓缺跑來跑去！',
      },
      {
        id: 'pub-only-fish',
        text: '只用來決定每天早上幾點可以出海捕飛魚',
        isCorrect: false,
        feedback: '這題問的是元旦、和平紀念日與國慶日等現代國定紀念日的意義喔！',
      },
    ],
  },
  {
    id: 's3-pub-gratitude',
    badgeLabel: '感恩與身分節日',
    title: '現代節日解謎：向身邊的人說謝謝',
    story: '除了歷史紀念日，行事曆上還有母親節、父親節、教師節、兒童節與 5 月 1 日勞動節。設立這些節日最主要的用意是什麼？',
    correctOptionId: 'pub-thanks-care',
    options: [
      {
        id: 'pub-thanks-care',
        text: '肯定不同身分者的貢獻與權利，提醒我們表達感恩、關懷家人師長與各行各業',
        isCorrect: true,
        feedback: '好溫暖的回答！在感恩與身分節日裡，一張親手寫的小卡片或一句謝謝都超有意義！',
      },
      {
        id: 'pub-buy-expensive',
        text: '規定每個人一定要花大錢買最昂貴的禮物比賽誰最有錢',
        isCorrect: false,
        feedback: '感恩最重要的是真誠的心意與體貼行動，不是比禮物多昂貴喔！',
      },
      {
        id: 'pub-skip-respect',
        text: '只有那一天需要有禮貌，平常其他日子都不用感謝別人',
        isCorrect: false,
        feedback: '節日是特別提醒我們感恩，平常每天也都可以主動關心身邊的人喔！',
      },
    ],
  },
];

const DIVERSE_HOLIDAY_POOL: Omit<Stage3HolidayMeaningTask, 'kind'>[] = [
  {
    id: 's3-div-indigenous-day',
    badgeLabel: '8 月 1 日原住民族日',
    title: '多元文化解謎：8 月 1 日「原住民族日」的意義',
    story: '我國將每年國曆 8 月 1 日訂為「原住民族日」，是為了紀念 1994 年將過去不尊重的「山胞」稱呼正式正名為「原住民」。這背後最重要的精神是什麼？',
    correctOptionId: 'div-ind-respect',
    options: [
      {
        id: 'div-ind-respect',
        text: '尊重原住民族原本就生活在這片土地的主體性，肯定多元族群平等與文化價值',
        isCorrect: true,
        feedback: '滿分理解！正名代表發自內心的平等尊重，一起守護台灣珍貴的原住民族文化！',
      },
      {
        id: 'div-ind-same',
        text: '要求台灣 16 族原住民族全部改穿一模一樣的衣服',
        isCorrect: false,
        feedback: '各族都有獨一無二的語言、服飾與祭儀，原住民族日正是要肯定這份多元豐富！',
      },
      {
        id: 'div-ind-forget',
        text: '因為以後不想再保留原住民族的母語和故事',
        isCorrect: false,
        feedback: '正好相反！8 月 1 日是為了推動大家更認識並珍惜原住民族歷史與語言文化！',
      },
    ],
  },
  {
    id: 's3-div-songkran',
    badgeLabel: '新住民多元文化',
    title: '多元文化解謎：東南亞「潑水節」的祝福',
    story: '每年四月中旬，來自泰國、緬甸等東南亞國家的新住民朋友會歡慶「潑水節」，大家拿著乾淨的清水輕輕灑在親友肩上。這個習俗代表什麼心意？',
    correctOptionId: 'div-songkran-bless',
    options: [
      {
        id: 'div-songkran-bless',
        text: '用清水象徵洗去過去一年的不順，互相送上迎接新年的純淨祝福',
        isCorrect: true,
        feedback: '答對了！潑水節是東南亞充滿喜悅與禮貌的新年祝福節慶喔！',
      },
      {
        id: 'div-songkran-mad',
        text: '因為大家吵架生氣，故意把髒水倒在別人頭上',
        isCorrect: false,
        feedback: '不是吵架喔！潑水節使用的是乾淨清水，代表溫馨的新年祝福！',
      },
      {
        id: 'div-songkran-ban',
        text: '這是提醒大家從此以後再也不要喝水',
        isCorrect: false,
        feedback: '清水代表潔淨與好運祝福，台灣許多縣市也會舉辦潑水節交流活動喔！',
      },
    ],
  },
  {
    id: 's3-div-eid',
    badgeLabel: '新住民多元文化',
    title: '多元文化解謎：伊斯蘭「開齋節」的溫暖聚會',
    story: '班上來自印尼家庭的同學分享，他們剛結束一個月的白天齋戒，週末要和家人盛裝參加「開齋節」，一起祈禱、分享美食並幫助弱勢朋友！我們怎麼回應最友善？',
    correctOptionId: 'div-eid-friendly',
    options: [
      {
        id: 'div-eid-friendly',
        text: '開心祝福他開齋節快樂，並尊重他的清真飲食習慣與文化故事',
        isCorrect: true,
        feedback: '太溫暖了！開齋節就像穆斯林朋友的新年，送上祝福與尊重能讓友誼更深厚！',
      },
      {
        id: 'div-eid-tease',
        text: '笑他為什麼不像我們只在農曆正月過年',
        isCorrect: false,
        feedback: '不同文化與宗教有各自的曆法與新年，彼此欣賞尊重才是最棒的小公民！',
      },
      {
        id: 'div-eid-pork',
        text: '故意拿含豬肉的零食硬塞給他當作開齋節禮物',
        isCorrect: false,
        feedback: '穆斯林朋友依宗教習俗不吃豬肉，送祝福或點心前先確認飲食禁忌才體貼喔！',
      },
    ],
  },
];

export function generateSocialU4Stage3Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialU4Stage3Round {
  const lunarItems = CALENDAR_TRACK_POOL.filter((item) => item.track === 'lunar');
  const solarItems = CALENDAR_TRACK_POOL.filter((item) => item.track === 'solar');

  for (let attempt = 0; attempt < 25; attempt++) {
    const pickedLunar = shuffle(lunarItems, rng).slice(0, 2);
    const pickedSolar = shuffle(solarItems, rng).slice(0, 2);
    const sortItems = shuffle([...pickedLunar, ...pickedSolar], rng);

    const tPub = pickOne(PUBLIC_GRATITUDE_POOL, rng);
    const tDiv = pickOne(DIVERSE_HOLIDAY_POOL, rng);

    const sortKey = sortItems
      .map((i) => i.id)
      .sort()
      .join(',');
    const sig = `${sortKey}|${tPub.id}|${tDiv.id}`;
    if (sig === previousSignature && attempt < 20) continue;

    return {
      signature: sig,
      tasks: [
        {
          id: 's3-calendar-sort',
          kind: 'calendar_sort',
          title: '雙軌行事曆歸類：農曆變動 vs 國曆固定',
          story: '觀察上方國曆與農曆雙軌行事曆，把下方 4 個節日分別歸類到「依農曆（國曆日期每年變動）」或「依國曆（日期固定）」！',
          items: sortItems,
        },
        { ...tPub, kind: 'holiday_meaning', options: shuffle(tPub.options, rng) },
        { ...tDiv, kind: 'holiday_meaning', options: shuffle(tDiv.options, rng) },
      ],
    };
  }

  return generateSocialU4Stage3Round(rng);
}

// ==================== 關卡 4：家鄉歲時展覽策劃台（古今演變與祭典禮儀） ====================

export interface ExhibitionComparison {
  earlyLabel: string;
  earlyPoints: string[];
  modernLabel: string;
  modernPoints: string[];
}

export interface SocialU4Stage4Task {
  id: string;
  focus: 'evolution_custom' | 'evolution_eco' | 'ritual_etiquette';
  title: string;
  story: string;
  comparison: ExhibitionComparison;
  options: Stage1ChoiceOption[];
  correctOptionId: string;
}

export interface SocialU4Stage4Round {
  signature: string;
  tasks: SocialU4Stage4Task[];
}

const EVOLUTION_CUSTOM_POOL: Omit<SocialU4Stage4Task, 'focus'>[] = [
  {
    id: 's4-evo-spring',
    title: '古今展板：過年圍爐與拜年的變與不變',
    story: '對照展板上早期與現代過春節的方式！雖然準備年菜和拜年的方式改變了，但哪一項核心精神始終沒有改變？',
    comparison: {
      earlyLabel: '早期農村過春節',
      earlyPoints: ['全家提早好幾天自己炊粿辦桌', '走路或寫信到親友家拜年', '門前燃放大量傳統大串鞭炮'],
      modernLabel: '現代家庭過春節',
      modernPoints: ['在家煮年菜、訂購年菜或外出聚餐', '面對面拜年，遠方親友用視訊送祝福', '減少鞭炮噪音，改用電子音效或走春'],
    },
    correctOptionId: 'evo-heart-same',
    options: [
      {
        id: 'evo-heart-same',
        text: '重視家人團圓、互相祝福平安與感恩過去一年的溫暖心意始終沒變',
        isCorrect: true,
        feedback: '策展眼光超棒！形式隨生活更便利環保而改變，但「團圓與祝福」的靈魂一直都在！',
      },
      {
        id: 'evo-must-firecracker',
        text: '現代人只要不自己炊粿和不放鞭炮，就完全不算過新年',
        isCorrect: false,
        feedback: '形式可以隨生活節奏調整，真誠的團聚與祝福才是最珍貴的喔！',
      },
      {
        id: 'evo-no-family',
        text: '現代過年已經完全不流行關心家人和朋友了',
        isCorrect: false,
        feedback: '看右欄展板！大家還是會聚餐、拜年，連遠在國外的親友也能視訊團圓喔！',
      },
    ],
  },
  {
    id: 's4-evo-midautumn',
    title: '古今展板：中秋節與端午節的多元風貌',
    story: '策展組收集了阿公小時候和現在過中秋、端午的老照片。為什麼現代人愈來愈常結合環保概念來過節？',
    comparison: {
      earlyLabel: '早期傳統過節',
      earlyPoints: ['親手包粽子、在庭院切柚子賞月', '部分活動大量使用木炭與免洗餐具', '鄰里徒步聚集看划龍舟'],
      modernLabel: '現代永續過節',
      modernPoints: ['親子體驗手作粽、也兼顧減糖健康', '減少炭火烤肉濃煙，改用環保餐具聚餐', '結合藝文市集、減塑低碳賞月活動'],
    },
    correctOptionId: 'evo-eco-care',
    options: [
      {
        id: 'evo-eco-care',
        text: '在延續節慶樂趣與團圓的同時，減少空氣汙染與垃圾，守護家鄉環境健康',
        isCorrect: true,
        feedback: '完全正確！用更減塑低碳的方式過節，能讓節慶文化與地球環境一起長長久久！',
      },
      {
        id: 'evo-hate-moon',
        text: '因為現代人再也看不見天空的月亮了',
        isCorrect: false,
        feedback: '減少濃煙空汙，反而讓大家在秋夜更能清楚看見皎潔的滿月喔！',
      },
      {
        id: 'evo-more-trash',
        text: '為了製造比以前多十倍的塑膠垃圾才改變過節方式',
        isCorrect: false,
        feedback: '再看看右欄「環保餐具、減塑低碳」的展板重點喔！',
      },
    ],
  },
];

const EVOLUTION_ECO_POOL: Omit<SocialU4Stage4Task, 'focus'>[] = [
  {
    id: 's4-evo-qingming',
    title: '古今展板：清明追思的環保新選擇',
    story: '早期清明掃墓常焚燒大批紙錢，不只空氣煙霧瀰漫，風大時還容易引發山林火災。根據現代展板，哪一種做法最能兼顧慎終追遠與安全環保？',
    comparison: {
      earlyLabel: '早期掃墓方式',
      earlyPoints: ['在墓園旁焚燒成堆金紙與燃放鞭炮', '火星容易飄散引發乾燥雜草火警', '假日山區塞車且濃煙刺鼻'],
      modernLabel: '現代環保追思',
      modernPoints: ['以鮮花素果、雙手合十取代燒大量紙錢', '紙錢集中代燒或「以功代金」做公益', '搭接駁車錯開尖峰，離開前清理垃圾'],
    },
    correctOptionId: 'eco-flower-safe',
    options: [
      {
        id: 'eco-flower-safe',
        text: '改用鮮花追思、紙錢集中處理或以功代金，慎終追遠同時守護山林安全',
        isCorrect: true,
        feedback: '太棒了！心懷敬意追思祖先，又避免空汙與火災，是最棒的現代祭祖方式！',
      },
      {
        id: 'eco-leave-fire',
        text: '點燃大片紙錢後不用等火熄滅就直接開車離開',
        isCorrect: false,
        feedback: '這樣非常危險，容易引發嚴重的山林火災喔！',
      },
      {
        id: 'eco-burn-plastic',
        text: '順便把野餐後的塑膠瓶和垃圾丟進金爐一起燒掉',
        isCorrect: false,
        feedback: '塑膠燃燒會產生有毒黑煙，垃圾應該帶下山分類回收喔！',
      },
    ],
  },
  {
    id: 's4-evo-lantern',
    title: '古今展板：元宵燈會的永續進化',
    story: '對照早期與現代元宵燈會的做法，哪一項策展設計最能減少廢電池與垃圾浪費，又保有溫馨賞燈樂趣？',
    comparison: {
      earlyLabel: '早期提燈籠',
      earlyPoints: ['竹編糊紙或鐵罐打洞點小蠟燭', '後來流行一次性的塑膠電池提燈', '節後大量塑膠燈與電池被隨手丟棄'],
      modernLabel: '現代永續燈會',
      modernPoints: ['使用省電 LED 裝置藝術與可重複充電電池', '鼓勵自備手作環保燈籠、廢電池確實回收', '結合家鄉歷史故事導覽與無障礙步道'],
    },
    correctOptionId: 'eco-led-recycle',
    options: [
      {
        id: 'eco-led-recycle',
        text: '採用省電重複使用的 LED 燈飾與充電電池，並設置廢電池回收站與故事導覽',
        isCorrect: true,
        feedback: '超優秀策展人！把自然課學過的節能與廢電池回收也融進文化燈會裡了！',
      },
      {
        id: 'eco-throw-battery',
        text: '把用完的鈕扣電池和塑膠提燈全部直接丟進河裡',
        isCorrect: false,
        feedback: '廢電池含重金屬會嚴重汙染水源，一定要交給廢電池回收箱喔！',
      },
      {
        id: 'eco-wax-forest',
        text: '在乾燥樹林裡到處亂丟還點著火的蠟燭',
        isCorrect: false,
        feedback: '在乾燥樹林亂丟明火非常容易引起火災，絕對不可以喔！',
      },
    ],
  },
];

const RITUAL_ETIQUETTE_POOL: Omit<SocialU4Stage4Task, 'focus'>[] = [
  {
    id: 's4-etiq-field',
    title: '參觀禮儀展板：走訪原住民族歲時祭典',
    story: '展覽最後一區要寫「參觀原住民族祭典小叮嚀」！如果遊客受邀到部落觀禮，哪一種行為最符合尊重文化與禮儀？',
    comparison: {
      earlyLabel: '容易誤犯的不當舉動',
      earlyPoints: ['為了拍照直接闖進莊嚴的祭場中央', '未經同意隨手摸祭品或拼板舟', '把神聖祭儀當作遊樂園大聲喧嘩'],
      modernLabel: '友善尊重的觀禮守則',
      modernPoints: ['事前查詢並遵守部落公告的禁忌與範圍', '站在觀眾區安靜欣賞，拍照前先徵詢同意', '專心聆聽族人導覽，不任意觸碰祭儀器物'],
    },
    correctOptionId: 'etiq-ask-respect',
    options: [
      {
        id: 'etiq-ask-respect',
        text: '先了解並遵守部落禁忌、停留在開放觀禮區安靜欣賞，拍照前先詢問是否允許',
        isCorrect: true,
        feedback: '滿分禮儀！原住民族祭典是莊嚴的文化儀式而非表演秀，先詢問與守規範是最好的尊重！',
      },
      {
        id: 'etiq-touch-boat',
        text: '趁族人不注意直接爬進達悟族拼板舟自拍打卡',
        isCorrect: false,
        feedback: '拼板舟對達悟族來說非常神聖且有嚴格傳統規範，未經允許絕不可任意觸碰攀爬喔！',
      },
      {
        id: 'etiq-cut-dance',
        text: '沒收到邀請就直接插隊拉開正在跳祭儀舞的長老',
        isCorrect: false,
        feedback: '祭儀舞蹈有嚴謹的順序與神聖意義，要等部落主持人正式邀請共舞時才能加入喔！',
      },
    ],
  },
  {
    id: 's4-etiq-photo',
    title: '參觀禮儀展板：為什麼有些祭儀不能拍照？',
    story: '小晴去參觀賽夏族矮靈祭前，看到部落公告「部分迎靈儀式禁止開閃光燈與錄影」。身為小小策展人，你會怎麼向遊客說明原因？',
    comparison: {
      earlyLabel: '遊客常見的疑問',
      earlyPoints: ['「我特地搭車來，為什麼不能到處開閃光燈？」', '「這不是專門演給觀光客看的秀嗎？」'],
      modernLabel: '部落文化的真實意義',
      modernPoints: ['祭典是族人與祖靈對話的莊嚴時刻', '閃光燈與嘈雜聲會干擾儀式進行與族人專注', '用眼睛與心靈感受，比拍滿手機照片更珍貴'],
    },
    correctOptionId: 'etiq-sacred-moment',
    options: [
      {
        id: 'etiq-sacred-moment',
        text: '祭典是族人與祖靈對話的神聖儀式而非觀光表演，收起閃光燈安靜觀禮才是真正尊重',
        isCorrect: true,
        feedback: '講得太動人了！真正懂文化的旅人會先尊重主人與儀式，用心感受文化之美！',
      },
      {
        id: 'etiq-secret-flash',
        text: '叫遊客躲在角落偷偷把閃光燈調到最亮連拍',
        isCorrect: false,
        feedback: '偷偷違反部落禁忌非常不尊重主人喔，請確實遵守現場公告！',
      },
      {
        id: 'etiq-shout',
        text: '大聲抗議要求部落為了配合遊客把儀式改成白天',
        isCorrect: false,
        feedback: '傳統祭儀時間有深遠文化意義，訪客應該配合並尊重部落安排喔！',
      },
    ],
  },
];

export function generateSocialU4Stage4Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialU4Stage4Round {
  for (let attempt = 0; attempt < 25; attempt++) {
    const tCustom = pickOne(EVOLUTION_CUSTOM_POOL, rng);
    const tEco = pickOne(EVOLUTION_ECO_POOL, rng);
    const tEtiq = pickOne(RITUAL_ETIQUETTE_POOL, rng);

    const sig = `${tCustom.id}|${tEco.id}|${tEtiq.id}`;
    if (sig === previousSignature && attempt < 20) continue;

    return {
      signature: sig,
      tasks: [
        { ...tCustom, focus: 'evolution_custom', options: shuffle(tCustom.options, rng) },
        { ...tEco, focus: 'evolution_eco', options: shuffle(tEco.options, rng) },
        { ...tEtiq, focus: 'ritual_etiquette', options: shuffle(tEtiq.options, rng) },
      ],
    };
  }

  return generateSocialU4Stage4Round(rng);
}

// ==================== 關卡 5：家鄉策展總監邏輯挑戰室 ====================

export type EditorMythKind =
  | 'midautumn_sep15'
  | 'only_harvest_festival'
  | 'lamp_no_clock'
  | 'enter_ritual_photo';

export interface Stage5EditorMythTask {
  id: string;
  kind: 'editor_myth';
  mythKind: EditorMythKind;
  title: string;
  editorClaim: string;
  expectedVerdict: 'correct' | 'wrong';
  reasons: { id: string; text: string; isCorrect: boolean }[];
  correctReasonId: string;
}

export interface Stage5MysteryEliminationTask {
  id: string;
  kind: 'mystery_elimination';
  title: string;
  story: string;
  cards: MysteryFestivalCard[];
  clues: FestivalClueRule[];
  correctCardId: string;
}

export interface Stage5CalendarCuratorTask {
  id: string;
  kind: 'calendar_curator';
  title: string;
  story: string;
  spec: CalendarCuratorSpec;
  validPlanCount: number;
}

export interface SocialU4Stage5Round {
  signature: string;
  mythTask: Stage5EditorMythTask;
  eliminationTask: Stage5MysteryEliminationTask;
  curatorTask: Stage5CalendarCuratorTask;
}

const EDITOR_MYTH_BANK: Omit<Stage5EditorMythTask, 'kind'>[] = [
  {
    id: 'myth-midautumn-sep15',
    mythKind: 'midautumn_sep15',
    title: '菜鳥編輯抓錯偵探：中秋節每年都是 9 月 15 日？',
    editorClaim:
      '菜鳥編輯寫稿說：「因為中秋節是八月十五，所以以後每年我們只要直接在國曆 9 月 15 日印上『中秋節』就一定不會錯！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-lunar-moves',
    reasons: [
      {
        id: 'r-lunar-moves',
        text: '中秋節是依「農曆八月十五」計算，和國曆算法不同，每年對應的國曆日期都會變動（9 月或 10 月初）',
        isCorrect: true,
      },
      {
        id: 'r-always-jan',
        text: '不對，中秋節每年都固定在國曆 1 月 1 日和元旦同一天',
        isCorrect: false,
      },
      {
        id: 'r-only-leap',
        text: '中秋節是每五年才出現一次，平常年份都沒有中秋節',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-only-harvest',
    mythKind: 'only_harvest_festival',
    title: '菜鳥編輯抓錯偵探：原住民族只有豐年祭？',
    editorClaim:
      '菜鳥編輯寫稿說：「台灣的原住民族一年到頭就只有『豐年祭』這一種祭典，其他族群全部都沒有自己的歲時祭儀！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-many-rituals',
    reasons: [
      {
        id: 'r-many-rituals',
        text: '台灣各原住民族依生活環境發展出豐富祭儀，例如達悟族飛魚季、布農族射耳祭、排灣族五年祭、賽夏族矮靈祭與阿美族豐年祭',
        isCorrect: true,
      },
      {
        id: 'r-no-ritual-at-all',
        text: '台灣原住民族其實完全沒有任何節慶與祭典文化',
        isCorrect: false,
      },
      {
        id: 'r-same-as-newyear',
        text: '所有原住民族祭典都一定要划龍舟吃湯圓才算數',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-lamp-no-clock',
    mythKind: 'lamp_no_clock',
    title: '菜鳥編輯抓錯偵探：有電燈就不用照時鐘作息？',
    editorClaim:
      '菜鳥編輯寫稿說：「現代家裡和街道都有明亮的電燈，所以大家從此完全不用看時鐘和國曆，也不用照時間睡覺或上班上學！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-clock-still-vital',
    reasons: [
      {
        id: 'r-clock-still-vital',
        text: '電燈讓夜間活動更彈性，但現代社會各行各業更需要依時鐘與國曆互相配合，規律睡眠也對健康非常重要',
        isCorrect: true,
      },
      {
        id: 'r-lamp-only-day',
        text: '因為法律規定電燈只能在白天大太陽底下才能打開',
        isCorrect: false,
      },
      {
        id: 'r-no-school-clock',
        text: '因為現代已經沒有學校、公車和醫院需要約定時間了',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-enter-ritual',
    mythKind: 'enter_ritual_photo',
    title: '菜鳥編輯抓錯偵探：參觀祭典可隨意闖祭場拍照？',
    editorClaim:
      '菜鳥編輯寫稿說：「參觀原住民族祭典就像看遊樂園表演，為了拍到精彩大頭照，遊客可以直接闖進祭場中央開閃光燈拍照！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-respect-taboo',
    reasons: [
      {
        id: 'r-respect-taboo',
        text: '祭典是莊嚴的神聖儀式而非商業表演，訪客須遵守部落禁忌、停留在觀禮區，拍照前要先徵詢同意',
        isCorrect: true,
      },
      {
        id: 'r-touch-offering',
        text: '不能拍照，但可以把祭壇上的祭品拿起來邊吃邊逛',
        isCorrect: false,
      },
      {
        id: 'r-loud-music',
        text: '應該自己帶超大喇叭去祭場旁邊放流行音樂蓋過歌聲',
        isCorrect: false,
      },
    ],
  },
];

const MYSTERY_ELIMINATION_PRESETS: {
  id: string;
  story: string;
  cards: MysteryFestivalCard[];
  clues: FestivalClueRule[];
}[] = [
  {
    id: 'elim-flying-fish',
    story: '策展標籤掉了！先點「標記排除」淘汰不合線索的節日，鎖定唯一正確的神祕節慶！',
    cards: [
      {
        id: 'mf-flying-fish',
        name: '達悟族飛魚季',
        origin: 'indigenous',
        originLabel: '原住民族歲時祭儀',
        calendarBasis: 'nature_or_other',
        calendarLabel: '依自然洋流與傳統曆',
        season: 'summer',
        seasonLabel: '春夏之交',
        hasWaterOrSea: true,
        featureLabel: '與海洋黑潮有關・分季永續捕魚',
      },
      {
        id: 'mf-amis-harvest',
        name: '阿美族豐年祭',
        origin: 'indigenous',
        originLabel: '原住民族歲時祭儀',
        calendarBasis: 'nature_or_other',
        calendarLabel: '依收成時節',
        season: 'summer',
        seasonLabel: '夏末收成期',
        hasWaterOrSea: false,
        featureLabel: '感謝小米稻穀收成・歌舞凝聚部落',
      },
      {
        id: 'mf-dragonboat',
        name: '端午節',
        origin: 'han',
        originLabel: '漢人傳統節慶',
        calendarBasis: 'lunar',
        calendarLabel: '依農曆（日期變動）',
        season: 'summer',
        seasonLabel: '初夏',
        hasWaterOrSea: true,
        featureLabel: '划龍舟水上活動・掛艾草吃粽子',
      },
      {
        id: 'mf-indigenous-day',
        name: '原住民族日',
        origin: 'modern_public',
        originLabel: '現代紀念節日',
        calendarBasis: 'solar',
        calendarLabel: '依國曆（8 月 1 日）',
        season: 'summer',
        seasonLabel: '夏季',
        hasWaterOrSea: false,
        featureLabel: '紀念正名與肯定多元族群平等',
      },
    ],
    clues: [
      { text: '線索 1：屬於「原住民族歲時祭儀」。', predicateKey: 'is_indigenous' },
      { text: '線索 2：活動與「海洋或水上」密切相關。', predicateKey: 'has_water_or_sea' },
      { text: '線索 3：不是依國曆固定日期舉辦。', predicateKey: 'not_solar' },
    ],
  },
  {
    id: 'elim-midautumn',
    story: '展櫃裡的秋季節日說明卡混在一起了！用排除法從 4 張卡片中找出唯一真身！',
    cards: [
      {
        id: 'mf-midautumn',
        name: '中秋節',
        origin: 'han',
        originLabel: '漢人傳統節慶',
        calendarBasis: 'lunar',
        calendarLabel: '依農曆（日期變動）',
        season: 'autumn',
        seasonLabel: '秋季',
        hasWaterOrSea: false,
        featureLabel: '賞圓月・慶秋收吃月餅柚子',
      },
      {
        id: 'mf-teacher',
        name: '教師節',
        origin: 'modern_public',
        originLabel: '現代感恩節日',
        calendarBasis: 'solar',
        calendarLabel: '依國曆（9 月 28 日）',
        season: 'autumn',
        seasonLabel: '秋季',
        hasWaterOrSea: false,
        featureLabel: '感謝老師教導辛勞',
      },
      {
        id: 'mf-lantern',
        name: '元宵節',
        origin: 'han',
        originLabel: '漢人傳統節慶',
        calendarBasis: 'lunar',
        calendarLabel: '依農曆（日期變動）',
        season: 'spring',
        seasonLabel: '初春',
        hasWaterOrSea: false,
        featureLabel: '新春首個滿月・賞花燈吃湯圓',
      },
      {
        id: 'mf-songkran',
        name: '東南亞潑水節',
        origin: 'multicultural',
        originLabel: '新住民多元節日',
        calendarBasis: 'solar',
        calendarLabel: '約 4 月中旬',
        season: 'spring',
        seasonLabel: '春季',
        hasWaterOrSea: true,
        featureLabel: '以清水互相祝福迎新年',
      },
    ],
    clues: [
      { text: '線索 1：依「農曆」計算，每年國曆日期會變動。', predicateKey: 'is_lunar' },
      { text: '線索 2：主要在「秋季」登場。', predicateKey: 'is_autumn' },
    ],
  },
  {
    id: 'elim-songkran',
    story: '多元文化特展要抽出 1 個主打節日！根據線索點選「標記排除」，找出唯一符合的節日！',
    cards: [
      {
        id: 'mf-songkran-3',
        name: '東南亞潑水節',
        origin: 'multicultural',
        originLabel: '新住民多元節日',
        calendarBasis: 'solar',
        calendarLabel: '約 4 月中旬',
        season: 'spring',
        seasonLabel: '春季',
        hasWaterOrSea: true,
        featureLabel: '以潔淨清水灑肩送新年祝福',
      },
      {
        id: 'mf-eid-3',
        name: '伊斯蘭開齋節',
        origin: 'multicultural',
        originLabel: '新住民多元節日',
        calendarBasis: 'nature_or_other',
        calendarLabel: '依伊斯蘭曆（日期變動）',
        season: 'winter_or_varies',
        seasonLabel: '隨曆法輪轉',
        hasWaterOrSea: false,
        featureLabel: '齋戒月結束後祈禱與分享美食',
      },
      {
        id: 'mf-children-3',
        name: '兒童節',
        origin: 'modern_public',
        originLabel: '現代身分節日',
        calendarBasis: 'solar',
        calendarLabel: '依國曆（4 月 4 日）',
        season: 'spring',
        seasonLabel: '春季',
        hasWaterOrSea: false,
        featureLabel: '祝福兒童健康平安成長',
      },
      {
        id: 'mf-dragonboat-3',
        name: '端午節',
        origin: 'han',
        originLabel: '漢人傳統節慶',
        calendarBasis: 'lunar',
        calendarLabel: '依農曆（日期變動）',
        season: 'summer',
        seasonLabel: '初夏',
        hasWaterOrSea: true,
        featureLabel: '划龍舟・包粽子掛艾草',
      },
    ],
    clues: [
      { text: '線索 1：屬於「新住民多元節日」。', predicateKey: 'is_multicultural' },
      { text: '線索 2：習俗與「水或海洋」密切相關。', predicateKey: 'has_water_or_sea' },
    ],
  },
  {
    id: 'elim-indigenous-day',
    story: '時空檔案只留下 3 條線索！請用排除法找出唯一符合的節日卡片！',
    cards: [
      {
        id: 'mf-ind-day-4',
        name: '原住民族日',
        origin: 'modern_public',
        originLabel: '現代紀念節日',
        calendarBasis: 'solar',
        calendarLabel: '依國曆（8 月 1 日）',
        season: 'summer',
        seasonLabel: '夏季',
        hasWaterOrSea: false,
        featureLabel: '紀念正名與多元族群平等尊重',
      },
      {
        id: 'mf-national-4',
        name: '國慶日',
        origin: 'modern_public',
        originLabel: '現代國定紀念日',
        calendarBasis: 'solar',
        calendarLabel: '依國曆（10 月 10 日）',
        season: 'autumn',
        seasonLabel: '秋季',
        hasWaterOrSea: false,
        featureLabel: '慶祝國家生日',
      },
      {
        id: 'mf-bunun-4',
        name: '布農族射耳祭',
        origin: 'indigenous',
        originLabel: '原住民族歲時祭儀',
        calendarBasis: 'nature_or_other',
        calendarLabel: '依春季農閒期',
        season: 'spring',
        seasonLabel: '春季',
        hasWaterOrSea: false,
        featureLabel: '山林傳承射箭技藝與分享',
      },
      {
        id: 'mf-flying-4',
        name: '達悟族飛魚季',
        origin: 'indigenous',
        originLabel: '原住民族歲時祭儀',
        calendarBasis: 'nature_or_other',
        calendarLabel: '依自然洋流與傳統曆',
        season: 'summer',
        seasonLabel: '春夏之交',
        hasWaterOrSea: true,
        featureLabel: '迎飛魚・按季節永續捕撈',
      },
    ],
    clues: [
      { text: '線索 1：依「國曆」固定日期設立。', predicateKey: 'is_solar' },
      { text: '線索 2：屬於「現代紀念節日」。', predicateKey: 'is_modern_public' },
      { text: '線索 3：日期落在「夏季」。', predicateKey: 'is_summer' },
    ],
  },
];

const CALENDAR_CURATOR_SPECS: CalendarCuratorSpec[] = [
  {
    id: 'cal-spring-a',
    townName: '向陽文化小鎮',
    budgetLimit: 10,
    minEduScore: 11,
    minInclusionScore: 10,
    proposals: [
      {
        id: 'han_solar_craft',
        name: '漢人節氣手作與艾草香包課',
        shortDesc: '動手做香包認識二十四節氣智慧',
        cost: 3,
        eduScore: 5,
        inclusionScore: 3,
        isCultureTrap: false,
      },
      {
        id: 'indigenous_tour',
        name: '原住民族歲時祭儀導覽展',
        shortDesc: '邀請部落長輩講解飛魚季與射耳祭禮儀',
        cost: 4,
        eduScore: 6,
        inclusionScore: 4,
        isCultureTrap: false,
      },
      {
        id: 'immigrant_fair',
        name: '新住民多元文化與美食市集',
        shortDesc: '認識潑水節祝福與開齋節清真友善餐點',
        cost: 3,
        eduScore: 4,
        inclusionScore: 6,
        isCultureTrap: false,
      },
      {
        id: 'gratitude_volunteer',
        name: '現代感恩節日與輪班致敬日',
        shortDesc: '寫卡片感謝夜間醫護、警消與家中長輩',
        cost: 3,
        eduScore: 3,
        inclusionScore: 5,
        isCultureTrap: false,
      },
      {
        id: 'commercial_raffle_trap',
        name: '取消文化介紹改成純抽獎商業特賣會',
        shortDesc: '不設任何節慶故事，只辦便宜促銷抽大獎',
        cost: 2,
        eduScore: 0,
        inclusionScore: 9,
        isCultureTrap: true,
      },
    ],
  },
  {
    id: 'cal-autumn-b',
    townName: '豐穗河畔鄉鎮',
    budgetLimit: 11,
    minEduScore: 12,
    minInclusionScore: 11,
    proposals: [
      {
        id: 'han_solar_craft',
        name: '漢人節氣手作與秋收月餅坊',
        shortDesc: '從農曆與國曆雙軌月曆認識傳統佳節',
        cost: 4,
        eduScore: 6,
        inclusionScore: 4,
        isCultureTrap: false,
      },
      {
        id: 'indigenous_tour',
        name: '原住民族歲時導覽與 8 月 1 日特展',
        shortDesc: '認識各族祭儀與正名歷史故事',
        cost: 4,
        eduScore: 6,
        inclusionScore: 5,
        isCultureTrap: false,
      },
      {
        id: 'immigrant_fair',
        name: '新住民多元市集與服飾體驗',
        shortDesc: '交流東南亞與伊斯蘭節慶文化',
        cost: 3,
        eduScore: 4,
        inclusionScore: 6,
        isCultureTrap: false,
      },
      {
        id: 'gratitude_volunteer',
        name: '現代感恩志工日與環保燈籠工作坊',
        shortDesc: '結合減塑永續與社區長輩陪伴',
        cost: 3,
        eduScore: 3,
        inclusionScore: 5,
        isCultureTrap: false,
      },
      {
        id: 'commercial_raffle_trap',
        name: '取消文化介紹改成純抽獎商業特賣會',
        shortDesc: '撤掉所有展覽解說，全場改成拍賣摸彩',
        cost: 2,
        eduScore: 0,
        inclusionScore: 10,
        isCultureTrap: true,
      },
    ],
  },
  {
    id: 'cal-winter-c',
    townName: '山海共融家鄉',
    budgetLimit: 9,
    minEduScore: 10,
    minInclusionScore: 10,
    proposals: [
      {
        id: 'han_solar_craft',
        name: '漢人節氣手作與春聯拓印',
        shortDesc: '體驗傳統農閒迎春與環保過年點子',
        cost: 3,
        eduScore: 5,
        inclusionScore: 3,
        isCultureTrap: false,
      },
      {
        id: 'indigenous_tour',
        name: '原住民族歲時導覽故事會',
        shortDesc: '認識五年祭、矮靈祭與觀禮尊重規範',
        cost: 3,
        eduScore: 5,
        inclusionScore: 4,
        isCultureTrap: false,
      },
      {
        id: 'immigrant_fair',
        name: '新住民多元市集與節慶繪本角',
        shortDesc: '共讀開齋節與潑水節親子故事',
        cost: 3,
        eduScore: 4,
        inclusionScore: 6,
        isCultureTrap: false,
      },
      {
        id: 'gratitude_volunteer',
        name: '現代感恩志工日',
        shortDesc: '走訪消防隊與社區關懷據點送暖',
        cost: 3,
        eduScore: 3,
        inclusionScore: 5,
        isCultureTrap: false,
      },
      {
        id: 'commercial_raffle_trap',
        name: '取消文化介紹改成純抽獎商業特賣會',
        shortDesc: '只辦折扣抽獎攤位，刪除所有文化內容',
        cost: 1,
        eduScore: 0,
        inclusionScore: 9,
        isCultureTrap: true,
      },
    ],
  },
];

export function generateSocialU4Stage5Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialU4Stage5Round {
  for (let attempt = 0; attempt < 25; attempt++) {
    const mythRaw = pickOne(EDITOR_MYTH_BANK, rng);
    const mythTask: Stage5EditorMythTask = {
      ...mythRaw,
      kind: 'editor_myth',
      reasons: shuffle(mythRaw.reasons, rng),
    };

    const elimRaw = pickOne(MYSTERY_ELIMINATION_PRESETS, rng);
    const shuffledCards = shuffle(elimRaw.cards, rng);
    const matched = solveFestivalClues(shuffledCards, elimRaw.clues);
    if (matched.length !== 1) {
      throw new Error(`神祕節日排除題組 ${elimRaw.id} 未能保證唯一解 (matches=${matched.length})`);
    }
    const eliminationTask: Stage5MysteryEliminationTask = {
      id: elimRaw.id,
      kind: 'mystery_elimination',
      title: '神祕節日線索推理（排除法）',
      story: elimRaw.story,
      cards: shuffledCards,
      clues: elimRaw.clues,
      correctCardId: matched[0].id,
    };

    const baseSpec = pickOne(CALENDAR_CURATOR_SPECS, rng);
    const shuffledSpec: CalendarCuratorSpec = {
      ...baseSpec,
      proposals: shuffle(baseSpec.proposals, rng),
    };
    const inv = verifyCalendarSpecInvariants(shuffledSpec);
    if (inv.validPlans.length < 3 || !inv.trapAlwaysFails || !inv.allPositiveExceedsBudget) {
      throw new Error(`年度文化月曆題組 ${baseSpec.id} 未滿足多解與陷阱不變量`);
    }

    const curatorTask: Stage5CalendarCuratorTask = {
      id: `s5-cal-${baseSpec.id}`,
      kind: 'calendar_curator',
      title: `家鄉年度文化月曆總監：${baseSpec.townName}`,
      story: `文化委員會總預算上限 ${baseSpec.budgetLimit} 萬元，須同時達成「文化教育至少 ${baseSpec.minEduScore} 分」與「多元包容至少 ${baseSpec.minInclusionScore} 分」，且不可取消文化介紹改成純抽獎特賣會！請自己算好再提交審查。`,
      spec: shuffledSpec,
      validPlanCount: inv.validPlans.length,
    };

    const sig = `${mythTask.id}|${eliminationTask.id}|${baseSpec.id}`;
    if (sig === previousSignature && attempt < 20) continue;

    return {
      signature: sig,
      mythTask,
      eliminationTask,
      curatorTask,
    };
  }

  return generateSocialU4Stage5Round(rng);
}

export type Soc4Stage5NewTask = ContradictionCourtQuestion | CausalDominoQuestion;
export type Soc4Stage5ClassicTask =
  | { kind: 'myth'; task: Stage5EditorMythTask }
  | { kind: 'elimination'; task: Stage5MysteryEliminationTask };

export interface Soc4Stage5DynamicRound {
  signature: string;
  newKind: CausalThinkingGameKind;
  classicSlot: ClassicLogicSlot;
  newTask: Soc4Stage5NewTask;
  classicTask: Soc4Stage5ClassicTask;
  curatorTask: Stage5CalendarCuratorTask;
}

/**
 * 社會 U4《家鄉的作息、節慶與節日》第 5 關「動態 5 選 3」輪替池出題器：
 * 1. 新思維題（矛盾法庭 ↔ 因果骨牌排序，相鄰輪次優先切換）
 * 2. 既有經典邏輯題（菜鳥編輯抓錯偵探 或 神祕節日線索推理 隨機抽）
 * 3. 既有開放式多解家鄉年度文化月曆總監壓軸（100% 保留）
 */
export function generateSocialUnit04Stage5DynamicRound(
  rng: RngFn = Math.random,
  options: CausalStage5PoolOptions = {}
): Soc4Stage5DynamicRound {
  const [newTask, classicTask, curatorTask] = composeCausalStage5DynamicRound<
    ContradictionCourtQuestion,
    CausalDominoQuestion,
    { kind: 'myth'; task: Stage5EditorMythTask },
    { kind: 'elimination'; task: Stage5MysteryEliminationTask },
    Stage5CalendarCuratorTask
  >(
    rng,
    {
      buildContradictionCourt: () => generateSoc4ContradictionCourt(rng, options.prevSignatures),
      buildCausalDomino: () => generateSoc4CausalDomino(rng, options.prevSignatures),
      buildClassicRound: () => {
        const classic = generateSocialU4Stage5Round(rng);
        return [
          { kind: 'myth', task: classic.mythTask },
          { kind: 'elimination', task: classic.eliminationTask },
          classic.curatorTask,
        ] as const;
      },
    },
    options
  );

  const classicSlot: ClassicLogicSlot =
    classicTask.kind === 'myth' ? 'detective' : 'reverse_or_elim';

  return {
    signature: `${newTask.signature}||${classicTask.task.id}||${curatorTask.id}`,
    newKind: newTask.kind,
    classicSlot,
    newTask,
    classicTask,
    curatorTask,
  };
}
