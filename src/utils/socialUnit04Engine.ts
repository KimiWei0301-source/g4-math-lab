/**
 * 康軒四上社會 第 4 單元《家鄉的作息、節慶與節日》純邏輯驗證核心（零 UI 相依）
 *
 * 包含：
 * - 4-1 傳統農業 vs 現代多元作息分類模型
 * - 4-3 國曆 vs 農曆雙軌行事曆分類模型（嚴格排除依太陽節氣之清明節以避免爭議）
 * - 關卡 5(b) 神祕節日線索排除法唯一解檢核器
 * - 關卡 5(c) 家鄉年度文化月曆總監開放式多解與紅線陷阱窮舉器
 */

// ==================== 1. 傳統 vs 現代作息分類模型（4-1） ====================

export type RhythmEra = 'traditional' | 'modern';

export interface RhythmCardItem {
  id: string;
  label: string;
  detail: string;
  era: RhythmEra;
}

export const RHYTHM_CARD_POOL: readonly RhythmCardItem[] = [
  {
    id: 'r-sunrise',
    label: '日出而作、日落而息',
    detail: '趁天亮下田耕種，太陽下山後回家早早休息',
    era: 'traditional',
  },
  {
    id: 'r-farm-season',
    label: '依農忙與農閒調整步調',
    detail: '插秧收割最忙碌，收成後農閒才舉辦慶典交流',
    era: 'traditional',
  },
  {
    id: 'r-lunar-farming',
    label: '看農曆與節氣安排耕作',
    detail: '沒有現代氣象手機，靠世代累積的節氣觀察種田',
    era: 'traditional',
  },
  {
    id: 'r-oil-lamp',
    label: '入夜點油燈較少夜間外出',
    detail: '早年還沒普及電燈，晚上多在家聊天編織早睡',
    era: 'traditional',
  },
  {
    id: 'r-rooster-dawn',
    label: '聽雞鳴起床、趁清晨涼爽下田',
    detail: '早期農村依自然天色與公雞報曉開啟一天農事',
    era: 'traditional',
  },
  {
    id: 'r-courtyard-chat',
    label: '傍晚在三合院稻埕乘涼聊天',
    detail: '日落收工後鄰居在庭院搖扇說故事，早早入睡',
    era: 'traditional',
  },
  {
    id: 'r-clock-school',
    label: '看時鐘準時上下學上班',
    detail: '大家依照精確的鐘點時間搭車、上課與工作',
    era: 'modern',
  },
  {
    id: 'r-weekend',
    label: '週休二日安排親子休閒',
    detail: '平日工作學習，星期六日外出旅遊或參與社團',
    era: 'modern',
  },
  {
    id: 'r-night-shift',
    label: '醫護與警消夜間輪班守護',
    detail: '深夜急診室與派出所仍有專人輪班維持安全',
    era: 'modern',
  },
  {
    id: 'r-24h-store',
    label: '電燈明亮與便利商店服務',
    detail: '晚上也能逛夜市、運動或購買生活必需品',
    era: 'modern',
  },
  {
    id: 'r-evening-transit',
    label: '夜間捷運與公車定時發車',
    detail: '下班與課後活動結束，仍能依時刻表平安返家',
    era: 'modern',
  },
  {
    id: 'r-online-schedule',
    label: '依國曆行事曆規劃工作與旅遊',
    detail: '各行各業配合國曆日期與鐘點分工協作',
    era: 'modern',
  },
];

// ==================== 2. 國曆 vs 農曆雙軌分類模型（4-3） ====================

export type CalendarTrack = 'lunar' | 'solar';

export interface CalendarFestivalItem {
  id: string;
  name: string;
  dateHint: string;
  track: CalendarTrack;
}

/**
 * 嚴格收錄 100% 無爭議的經典節日：
 * - lunar：依農曆計算，每年對應的國曆日期會變動
 * - solar：依國曆固定日期或固定週次
 * （註：清明節依太陽節氣推算，國曆約 4 月 4 日或 5 日，故僅放於關卡 2 討論因果，不放入此二分表）
 */
export const CALENDAR_TRACK_POOL: readonly CalendarFestivalItem[] = [
  {
    id: 'cal-spring',
    name: '春節（過新年）',
    dateHint: '辭舊迎新・貼春聯吃年夜飯團圓',
    track: 'lunar',
  },
  {
    id: 'cal-lantern',
    name: '元宵節',
    dateHint: '賞花燈・提燈籠猜燈謎吃湯圓',
    track: 'lunar',
  },
  {
    id: 'cal-dragonboat',
    name: '端午節',
    dateHint: '初夏划龍舟・包粽子掛艾草菖蒲',
    track: 'lunar',
  },
  {
    id: 'cal-qixi',
    name: '七夕',
    dateHint: '傳統乞巧習俗・感謝守護孩童平安長大',
    track: 'lunar',
  },
  {
    id: 'cal-midautumn',
    name: '中秋節',
    dateHint: '秋高氣爽賞圓月・吃月餅柚子團圓',
    track: 'lunar',
  },
  {
    id: 'cal-chongyang',
    name: '重陽節',
    dateHint: '登高望遠・敬老感恩關懷長輩',
    track: 'lunar',
  },
  {
    id: 'cal-newyear',
    name: '元旦（開國紀念日）',
    dateHint: '迎接新的一年・升旗典禮與新年許願',
    track: 'solar',
  },
  {
    id: 'cal-peace',
    name: '和平紀念日',
    dateHint: '國曆二月二十八日・省思歷史與珍惜和平',
    track: 'solar',
  },
  {
    id: 'cal-children',
    name: '兒童節',
    dateHint: '祝福全國兒童健康平安快樂成長',
    track: 'solar',
  },
  {
    id: 'cal-labor',
    name: '勞動節',
    dateHint: '感謝各行各業工作者的辛勞與付出',
    track: 'solar',
  },
  {
    id: 'cal-indigenous',
    name: '原住民族日',
    dateHint: '紀念正名運動與肯定多元族群平等尊重',
    track: 'solar',
  },
  {
    id: 'cal-father',
    name: '父親節',
    dateHint: '台灣取「八八」諧音感謝爸爸的照顧',
    track: 'solar',
  },
  {
    id: 'cal-teacher',
    name: '教師節',
    dateHint: '向辛勤教導與陪伴我們的師長表達謝意',
    track: 'solar',
  },
  {
    id: 'cal-national',
    name: '國慶日',
    dateHint: '雙十慶典・共同慶祝國家生日',
    track: 'solar',
  },
];

// ==================== 3. 關卡 5(b) 神祕節日線索排除引擎 ====================

export type FestivalOrigin = 'han' | 'indigenous' | 'modern_public' | 'multicultural';
export type FestivalSeason = 'spring' | 'summer' | 'autumn' | 'winter_or_varies';

export interface MysteryFestivalCard {
  id: string;
  name: string;
  origin: FestivalOrigin;
  originLabel: string;
  calendarBasis: 'lunar' | 'solar' | 'nature_or_other';
  calendarLabel: string;
  season: FestivalSeason;
  seasonLabel: string;
  hasWaterOrSea: boolean;
  featureLabel: string;
}

export interface FestivalClueRule {
  text: string;
  predicateKey:
    | 'is_han'
    | 'is_indigenous'
    | 'is_modern_public'
    | 'is_multicultural'
    | 'is_lunar'
    | 'is_solar'
    | 'not_solar'
    | 'is_spring'
    | 'is_summer'
    | 'is_autumn'
    | 'has_water_or_sea'
    | 'no_water_or_sea';
}

export function matchesFestivalRule(
  card: MysteryFestivalCard,
  key: FestivalClueRule['predicateKey']
): boolean {
  switch (key) {
    case 'is_han':
      return card.origin === 'han';
    case 'is_indigenous':
      return card.origin === 'indigenous';
    case 'is_modern_public':
      return card.origin === 'modern_public';
    case 'is_multicultural':
      return card.origin === 'multicultural';
    case 'is_lunar':
      return card.calendarBasis === 'lunar';
    case 'is_solar':
      return card.calendarBasis === 'solar';
    case 'not_solar':
      return card.calendarBasis !== 'solar';
    case 'is_spring':
      return card.season === 'spring';
    case 'is_summer':
      return card.season === 'summer';
    case 'is_autumn':
      return card.season === 'autumn';
    case 'has_water_or_sea':
      return card.hasWaterOrSea;
    case 'no_water_or_sea':
      return !card.hasWaterOrSea;
  }
}

/** 嚴格檢驗一組線索在 4 個神祕節日／祭儀中是否恰有唯一符合者 */
export function solveFestivalClues(
  cards: MysteryFestivalCard[],
  clues: FestivalClueRule[]
): MysteryFestivalCard[] {
  return cards.filter((c) => clues.every((rule) => matchesFestivalRule(c, rule.predicateKey)));
}

// ==================== 4. 關卡 5(c) 家鄉年度文化月曆總監檢核核心 ====================

export type CalendarEventId =
  | 'han_solar_craft'
  | 'indigenous_tour'
  | 'immigrant_fair'
  | 'gratitude_volunteer'
  | 'commercial_raffle_trap';

export interface CalendarEventProposal {
  id: CalendarEventId;
  name: string;
  shortDesc: string;
  cost: number;
  eduScore: number;
  inclusionScore: number;
  /** 紅線陷阱：取消文化介紹改成純抽獎商業特賣會（一旦勾選必失敗） */
  isCultureTrap: boolean;
}

export interface CalendarCuratorSpec {
  id: string;
  townName: string;
  budgetLimit: number;
  minEduScore: number;
  minInclusionScore: number;
  proposals: CalendarEventProposal[];
}

export interface CalendarPlanEvalResult {
  selectedIds: CalendarEventId[];
  totalCost: number;
  totalEdu: number;
  totalInclusion: number;
  hitCultureTrap: boolean;
  meetsBudget: boolean;
  meetsEdu: boolean;
  meetsInclusion: boolean;
  isValid: boolean;
}

/**
 * 檢核「家鄉年度文化月曆總監」提案（僅於按下「提交文化委員會審查」後呼叫顯示，絕不提前代算）。
 */
export function evaluateCalendarPlan(
  selectedIds: CalendarEventId[],
  spec: CalendarCuratorSpec
): CalendarPlanEvalResult {
  const uniqueIds = Array.from(new Set(selectedIds));
  const picked = spec.proposals.filter((p) => uniqueIds.includes(p.id));

  let totalCost = 0;
  let totalEdu = 0;
  let totalInclusion = 0;
  let hitCultureTrap = false;

  for (const item of picked) {
    totalCost += item.cost;
    totalEdu += item.eduScore;
    totalInclusion += item.inclusionScore;
    if (item.isCultureTrap) {
      hitCultureTrap = true;
    }
  }

  const meetsBudget = totalCost <= spec.budgetLimit;
  const meetsEdu = totalEdu >= spec.minEduScore;
  const meetsInclusion = totalInclusion >= spec.minInclusionScore;

  return {
    selectedIds: uniqueIds,
    totalCost,
    totalEdu,
    totalInclusion,
    hitCultureTrap,
    meetsBudget,
    meetsEdu,
    meetsInclusion,
    isValid: !hitCultureTrap && meetsBudget && meetsEdu && meetsInclusion,
  };
}

/** 窮舉搜尋該年度月曆題的所有合法方案組合 */
export function findValidCalendarPlans(spec: CalendarCuratorSpec): CalendarEventId[][] {
  const ids = spec.proposals.map((p) => p.id);
  const totalCombos = 1 << ids.length;
  const valid: CalendarEventId[][] = [];

  for (let mask = 1; mask < totalCombos; mask++) {
    const picked: CalendarEventId[] = [];
    for (let i = 0; i < ids.length; i++) {
      if ((mask & (1 << i)) !== 0) {
        picked.push(ids[i]);
      }
    }
    if (evaluateCalendarPlan(picked, spec).isValid) {
      valid.push(picked);
    }
  }
  return valid;
}

/** 驗證年度文化月曆規格不變量：多解 (>= 3)、商業陷阱必敗、全選正向活動超預算 */
export function verifyCalendarSpecInvariants(spec: CalendarCuratorSpec): {
  validPlans: CalendarEventId[][];
  trapAlwaysFails: boolean;
  allPositiveExceedsBudget: boolean;
} {
  const validPlans = findValidCalendarPlans(spec);
  const trap = spec.proposals.find((p) => p.isCultureTrap);
  const positives = spec.proposals.filter((p) => !p.isCultureTrap);

  let trapAlwaysFails = Boolean(trap);
  if (trap) {
    const ids = spec.proposals.map((p) => p.id);
    const totalCombos = 1 << ids.length;
    for (let mask = 1; mask < totalCombos; mask++) {
      const picked: CalendarEventId[] = [];
      for (let i = 0; i < ids.length; i++) {
        if ((mask & (1 << i)) !== 0) picked.push(ids[i]);
      }
      if (picked.includes(trap.id) && evaluateCalendarPlan(picked, spec).isValid) {
        trapAlwaysFails = false;
        break;
      }
    }
  }

  const allPositiveCost = positives.reduce((sum, p) => sum + p.cost, 0);
  const allPositiveExceedsBudget = allPositiveCost > spec.budgetLimit;

  return { validPlans, trapAlwaysFails, allPositiveExceedsBudget };
}
