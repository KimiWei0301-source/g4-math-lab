/**
 * 康軒四上社會 第 3 單元《家鄉的傳統信仰與老街》純邏輯驗證核心（零 UI 相依）
 *
 * 包含：
 * - 老街街屋四大構造智慧模型（牌樓、騎樓、前店、後住）
 * - 關卡 5(b) 老街地圖線索排除法唯一解驗證器
 * - 關卡 5(c) 老街復興小鎮長開放式多解與紅線陷阱檢核器
 */

// ==================== 1. 老街街屋四大構造模型（3-2） ====================

export type StreetPartId = 'archway' | 'arcade' | 'front_shop' | 'back_home';

export interface StreetPartMeta {
  id: StreetPartId;
  name: string;
  alias: string;
  functionSummary: string;
}

export const STREET_HOUSE_PARTS: Record<StreetPartId, StreetPartMeta> = {
  archway: {
    id: 'archway',
    name: '牌樓',
    alias: '雕飾山牆立面',
    functionSummary: '位在街屋最上方門面，常刻有商號字樣與精細花紋，展現店家特色與榮譽！',
  },
  arcade: {
    id: 'arcade',
    name: '騎樓',
    alias: '亭仔腳遮雨步道',
    functionSummary: '一樓臨街退縮形成有屋頂的走廊，能幫行人與客人遮太陽、躲西北雨！',
  },
  front_shop: {
    id: 'front_shop',
    name: '前店',
    alias: '臨街店面空間',
    functionSummary: '面向熱鬧街道陳列貨品做生意，採用較窄面寬讓更多店家都能臨街開店！',
  },
  back_home: {
    id: 'back_home',
    name: '後住',
    alias: '後方起居住宅',
    functionSummary: '往街屋深處延伸的家庭生活與儲藏空間，離馬路較遠、鬧中取靜方便休息！',
  },
};

// ==================== 2. 關卡 5(b) 地圖線索排除法驗證核心 ====================

export type DistrictLocationType = 'port' | 'temple' | 'crossroad' | 'hillside';
export type DistrictRevivalFeature = 'craft_museum' | 'local_food' | 'eco_fair' | 'quiet_farm';

export interface TownDistrictCard {
  id: string;
  name: string;
  locationType: DistrictLocationType;
  locationLabel: string;
  hasArcade: boolean;
  hasArchway: boolean;
  revivalFeature: DistrictRevivalFeature;
  featureLabel: string;
}

export interface DistrictClueRule {
  text: string;
  predicateKey:
    | 'is_port'
    | 'is_temple'
    | 'is_crossroad'
    | 'not_hillside'
    | 'has_arcade'
    | 'no_arcade'
    | 'has_archway'
    | 'no_archway'
    | 'is_craft_museum'
    | 'is_local_food'
    | 'is_eco_fair';
}

export function matchesDistrictRule(
  district: TownDistrictCard,
  key: DistrictClueRule['predicateKey']
): boolean {
  switch (key) {
    case 'is_port':
      return district.locationType === 'port';
    case 'is_temple':
      return district.locationType === 'temple';
    case 'is_crossroad':
      return district.locationType === 'crossroad';
    case 'not_hillside':
      return district.locationType !== 'hillside';
    case 'has_arcade':
      return district.hasArcade;
    case 'no_arcade':
      return !district.hasArcade;
    case 'has_archway':
      return district.hasArchway;
    case 'no_archway':
      return !district.hasArchway;
    case 'is_craft_museum':
      return district.revivalFeature === 'craft_museum';
    case 'is_local_food':
      return district.revivalFeature === 'local_food';
    case 'is_eco_fair':
      return district.revivalFeature === 'eco_fair';
  }
}

/** 嚴格檢驗一組線索在 4 個區域中是否恰有唯一符合區域 */
export function solveDistrictClues(
  districts: TownDistrictCard[],
  clues: DistrictClueRule[]
): TownDistrictCard[] {
  return districts.filter((d) => clues.every((c) => matchesDistrictRule(d, c.predicateKey)));
}

// ==================== 3. 關卡 5(c) 老街復興小鎮長策略檢核核心 ====================

export type MayorProposalId =
  | 'restore_archway'
  | 'clear_arcade'
  | 'story_tour'
  | 'eco_temple_fair'
  | 'demolish_parking';

export interface MayorProposal {
  id: MayorProposalId;
  name: string;
  shortDesc: string;
  cost: number;
  cultureScore: number;
  vitalityScore: number;
  /** 紅線陷阱：拆除歷史老屋改建大型停車場（一旦勾選必失敗） */
  isHeritageTrap: boolean;
}

export interface MayorChallengeSpec {
  id: string;
  townName: string;
  budgetLimit: number;
  minCultureScore: number;
  minVitalityScore: number;
  proposals: MayorProposal[];
}

export interface MayorPlanEvalResult {
  selectedIds: MayorProposalId[];
  totalCost: number;
  totalCulture: number;
  totalVitality: number;
  hitHeritageTrap: boolean;
  meetsBudget: boolean;
  meetsCulture: boolean;
  meetsVitality: boolean;
  isValid: boolean;
}

/**
 * 檢核「老街復興小鎮長」表決方案（僅於按下「提交鎮民大會表決」後呼叫顯示，絕不提前代算）。
 */
export function evaluateMayorPlan(
  selectedIds: MayorProposalId[],
  spec: MayorChallengeSpec
): MayorPlanEvalResult {
  const uniqueIds = Array.from(new Set(selectedIds));
  const selectedItems = spec.proposals.filter((p) => uniqueIds.includes(p.id));

  let totalCost = 0;
  let totalCulture = 0;
  let totalVitality = 0;
  let hitHeritageTrap = false;

  for (const item of selectedItems) {
    totalCost += item.cost;
    totalCulture += item.cultureScore;
    totalVitality += item.vitalityScore;
    if (item.isHeritageTrap) {
      hitHeritageTrap = true;
    }
  }

  const meetsBudget = totalCost <= spec.budgetLimit;
  const meetsCulture = totalCulture >= spec.minCultureScore;
  const meetsVitality = totalVitality >= spec.minVitalityScore;

  return {
    selectedIds: uniqueIds,
    totalCost,
    totalCulture,
    totalVitality,
    hitHeritageTrap,
    meetsBudget,
    meetsCulture,
    meetsVitality,
    isValid: !hitHeritageTrap && meetsBudget && meetsCulture && meetsVitality,
  };
}

/** 窮舉搜尋該小鎮預算題的所有合法方案組合（2^5 = 32 種） */
export function findValidMayorPlans(spec: MayorChallengeSpec): MayorProposalId[][] {
  const ids = spec.proposals.map((p) => p.id);
  const totalCombos = 1 << ids.length;
  const valid: MayorProposalId[][] = [];

  for (let mask = 1; mask < totalCombos; mask++) {
    const picked: MayorProposalId[] = [];
    for (let i = 0; i < ids.length; i++) {
      if ((mask & (1 << i)) !== 0) {
        picked.push(ids[i]);
      }
    }
    if (evaluateMayorPlan(picked, spec).isValid) {
      valid.push(picked);
    }
  }
  return valid;
}

/** 驗證小鎮長規格的所有不變量：多解 (>= 3)、陷阱必失敗、全部勾選正向方案超預算 */
export function verifyMayorSpecInvariants(spec: MayorChallengeSpec): {
  validPlans: MayorProposalId[][];
  trapAlwaysFails: boolean;
  allPositiveExceedsBudget: boolean;
} {
  const validPlans = findValidMayorPlans(spec);
  const trap = spec.proposals.find((p) => p.isHeritageTrap);
  const positives = spec.proposals.filter((p) => !p.isHeritageTrap);

  let trapAlwaysFails = Boolean(trap);
  if (trap) {
    const ids = spec.proposals.map((p) => p.id);
    const totalCombos = 1 << ids.length;
    for (let mask = 1; mask < totalCombos; mask++) {
      const picked: MayorProposalId[] = [];
      for (let i = 0; i < ids.length; i++) {
        if ((mask & (1 << i)) !== 0) picked.push(ids[i]);
      }
      if (picked.includes(trap.id) && evaluateMayorPlan(picked, spec).isValid) {
        trapAlwaysFails = false;
        break;
      }
    }
  }

  const allPositiveCost = positives.reduce((sum, p) => sum + p.cost, 0);
  const allPositiveExceedsBudget = allPositiveCost > spec.budgetLimit;

  return { validPlans, trapAlwaysFails, allPositiveExceedsBudget };
}
