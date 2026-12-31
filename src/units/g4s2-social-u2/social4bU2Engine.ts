/**
 * 康軒四下社會第 2 單元《家鄉的人口》（g4s2_social_u2｜環島鐵道調度站 × 迷你城鄉交通網）
 * 純 TypeScript 題庫與邏輯引擎（嚴格零 React、零語音）：
 * - 108 課綱第二學習階段對齊：1a-Ⅱ-3、2a-Ⅱ-1、Ab-Ⅱ-1、Ca-Ⅱ-1、Ca-Ⅱ-2、Aa-Ⅱ-2
 * - 嚴守小四邊界：聚焦家鄉地形與人口分布、出生死亡與移入移出、少子化與高齡化生活影響、友善家鄉與多元共融
 * - 全面接入 antiRepeatDeck.ts（semesterId: 'g4s2'），保證相鄰 2 輪抽題 0 重複
 * - 第 5 關結合 CausalDomino（4 步因果骨牌）＋ ContradictionCourt（雙見證世界驗證矛盾法庭）
 */

import {
  buildShuffledCausalDominoQuestion,
  buildShuffledContradictionQuestion,
  verifyUniqueContradictionWitness,
  type CausalDominoQuestion,
  type CausalDominoStep,
  type ContradictionCourtQuestion,
  type ContradictionReason,
  type WitnessCluePredicate,
} from '../../components/thinking/thinkingGamesEngine';
import type { MisconceptionMeta, StageMeta, UnitManifest } from '../../types/unit';
import {
  drawFreshItems,
  type DeckRngFn,
  type DeckStorageAdapter,
} from '../../utils/antiRepeatDeck';

export const G4S2_SOCIAL_U2_ID = 'g4s2_social_u2' as const;

export const G4S2_SOCIAL_U2_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '2-1',
    title: '環島鐵道人口分布地圖',
    subtitle: '對照平原與山地礦區，看懂家鄉人口分布',
    ruleSummary:
      '家鄉人口分布和地形、交通與自然資源息息相關：地勢平坦、交通便利且工商業發達的平原與盆地人口密集；地勢起伏大的山地與丘陵開發受限、人口較稀疏；而早期新北瑞芳九份曾因採金礦與煤礦，也一度吸引人們在山坡聚集！',
    badge: {
      id: 'badge-g4s2-soc-u2-s1',
      stageId: 'stage-1',
      name: '鐵道地形探勘章',
      subtitle: '人口分布觀察家',
      kind: 'social',
      accentColor: '#be123c',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '2-2',
    title: '車站人口增減儀表板',
    subtitle: '分辨出生死亡與移入移出，解讀人口增減',
    ruleSummary:
      '家鄉人口增減來自四股力量：出生與移入會讓人口增加，死亡與移出會讓人口減少。搬家定居才算遷移（短期旅遊不算），同一趟搬遷對離開的家鄉是「移出」，對搬入的城鎮則是「移入」！',
    badge: {
      id: 'badge-g4s2-soc-u2-s2',
      stageId: 'stage-2',
      name: '車站流量調度章',
      subtitle: '人口增減解讀師',
      kind: 'social',
      accentColor: '#e11d48',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '2-2',
    title: '少子化與高齡化觀察站',
    subtitle: '觀察少子化與高齡化趨勢，了解生活改變',
    ruleSummary:
      '家鄉正同時經歷「少子化」（幼年人口減少）與「高齡化」（老年人口增加）。老年人口增加會讓未來青壯年的照顧負擔加重，偏鄉學校可能面臨班級數縮減，社區也需要更多長照與無障礙設施！',
    badge: {
      id: 'badge-g4s2-soc-u2-s3',
      stageId: 'stage-3',
      name: '世代趨勢觀察章',
      subtitle: '少子高齡關懷員',
      kind: 'social',
      accentColor: '#d97706',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '2-2',
    title: '友善家鄉與多元共融行動',
    subtitle: '規劃長照育兒與多元共融，打造友善家鄉',
    ruleSummary:
      '面對人口變化，我們可以打造無障礙人行道與社區共餐長照服務照顧長輩、提供托育支持減輕年輕家庭壓力、推動地方創生吸引青年返鄉，並尊重包容來自各地與不同國家的新住民夥伴，一起建設溫暖家鄉！',
    badge: {
      id: 'badge-g4s2-soc-u2-s4',
      stageId: 'stage-4',
      name: '友善共融家鄉章',
      subtitle: '暖心城鄉規劃師',
      kind: 'social',
      accentColor: '#0f766e',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯挑戰',
    title: '鐵道調度站邏輯挑戰室',
    subtitle: '因果骨牌與矛盾法庭，用證據破解人口謎案',
    ruleSummary:
      '小小鐵道調度員不只記住名詞，更能把地形交通、人口遷移、高齡照護與地方創生排成清楚的因果骨牌，並在矛盾法庭裡交叉比對四位站務員紀錄，抓出唯一互相衝突的錯誤推論！',
    badge: {
      id: 'badge-g4s2-soc-u2-s5',
      stageId: 'stage-5',
      name: '鐵道調度邏輯金盃',
      subtitle: '環島調度站榮譽',
      kind: 'social',
      accentColor: '#b45309',
    },
  },
];

export const G4S2_SOCIAL_U2_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '環島鐵道人口分布地圖',
    misconception: '常以為高山一定完全沒有聚落，或忽略交通便利性與早期採礦資源（如九份）也曾影響人口聚集。',
    parentPrompt:
      '下次搭火車或開車經過平原和山坡時，問問孩子：「為什麼車站附近房子特別密集？早期沒有高樓大廈時，人們為什麼願意搬去九份山城？」',
    parentPromptPlain:
      '下次搭火車或開車經過平原和山坡時，問問孩子：「為什麼車站附近房子特別密集？早期沒有高樓大廈時，人們為什麼願意搬去九份山城？」',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '車站人口增減儀表板',
    misconception: '容易混淆同一趟搬遷對出發地（移出）與目的地（移入）的不同方向，或把週末出遊當成人口遷移。',
    parentPrompt:
      '和孩子聊聊親友搬家或出差的故事：「阿姨從老家搬到新城市定居，對老家和新城市分別是移入還是移出？那我們週末去外縣市玩兩天算遷移嗎？」',
    parentPromptPlain:
      '和孩子聊聊親友搬家或出差的故事：「阿姨從老家搬到新城市定居，對老家和新城市分別是移入還是移出？那我們週末去外縣市玩兩天算遷移嗎？」',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '少子化與高齡化觀察站',
    misconception: '常混淆少子化與高齡化的意義，或誤以為長輩變多會讓未來青壯年的照顧工作變得更輕鬆。',
    parentPrompt:
      '帶孩子觀察住家附近：「你有沒有發現公園多了長輩健走設施，或聽說偏鄉小學班級變少？為什麼阿公阿嬤變多、小孩變少時，大人照顧壓力會變重呢？」',
    parentPromptPlain:
      '帶孩子觀察住家附近：「你有沒有發現公園多了長輩健走設施，或聽說偏鄉小學班級變少？為什麼阿公阿嬤變多、小孩變少時，大人照顧壓力會變重呢？」',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '友善家鄉與多元共融行動',
    misconception: '以為改善人口問題只是大人的事，忽略無障礙通行、社區共餐、育兒支持與尊重多元文化都能從日常做起。',
    parentPrompt:
      '和孩子散步時一起當「友善偵探」：看看巷口坡道平不平整、社區有沒有長輩共餐或親子空間，聊聊我們平常可以怎麼對長輩和新住民鄰居更友善！',
    parentPromptPlain:
      '和孩子散步時一起當「友善偵探」：看看巷口坡道平不平整、社區有沒有長輩共餐或親子空間，聊聊我們平常可以怎麼對長輩和新住民鄰居更友善！',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '鐵道調度站邏輯挑戰室',
    misconception: '看到多條社會現象描述時，容易把「原因」與「結果」排反，或只看熟悉關鍵字而漏掉互相矛盾的說法。',
    parentPrompt:
      '請孩子念出他排好的四張骨牌，每張中間加上「因為……所以……」聽起來順不順；玩矛盾法庭時，請他用自己的話說說哪兩句不可能同時發生！',
    parentPromptPlain:
      '請孩子念出他排好的四張骨牌，每張中間加上「因為……所以……」聽起來順不順；玩矛盾法庭時，請他用自己的話說說哪兩句不可能同時發生！',
  },
];

export const G4S2_SOCIAL_U2_MISCONCEPTION_TAGS: Readonly<
  Record<string, { label: string; tip: string }>
> = {
  soc4b_u2_terrain_density: {
    label: '混淆平原盆地與山地丘陵人口疏密',
    tip: '記住地形線索：平坦開闊的平原與盆地交通便利、容易開發，人口較密集；地勢陡峭的山地丘陵開發受限，人口較稀疏。',
  },
  soc4b_u2_transport_gathering: {
    label: '忽略交通與生活機能對人口聚集的影響',
    tip: '車站、公路交會處與醫院學校周邊往來方便，能帶來商店與工作機會，自然容易吸引居民聚集定居。',
  },
  soc4b_u2_mining_settlement: {
    label: '忽略早期礦產資源曾吸引山坡聚落聚集',
    tip: '自然資源也能改變聚落分布：像早期新北瑞芳九份因採金礦、煤礦提供許多工作，曾在山坡聚集大批人口，停採後再靠觀光轉型。',
  },
  soc4b_u2_natural_change: {
    label: '混淆出生與死亡對人口增減的影響',
    tip: '新生命「出生」會讓家鄉人口增加（＋），生命結束「死亡」會讓人口減少（－），這是影響人口數量的兩股自然力量。',
  },
  soc4b_u2_migration_direction: {
    label: '混淆移入與移出對兩地人口的方向',
    tip: '先看題目問哪一個地方：搬離開原本家鄉對原居地是「移出」（減少），搬進新城市對新居地則是「移入」（增加）。',
  },
  soc4b_u2_travel_vs_migration: {
    label: '誤把短期旅遊通勤當成長期人口遷移',
    tip: '假日搭火車去外縣市旅遊或看表演很快就會回家，只有真正改變居住地並搬過去定居，才算是人口遷移喔！',
  },
  soc4b_u2_migration_reason: {
    label: '忽略就業就學醫療等常見遷移考量',
    tip: '人們搬家通常有實際生活需求，例如尋找工作機會、就學升學、便利交通、完善醫療照護或回家陪伴照顧家人。',
  },
  soc4b_u2_low_birthrate: {
    label: '混淆少子化意義與對學校班級的影響',
    tip: '少子化是指家鄉出生人數變少、幼年人口減少，長期下來會讓部分偏鄉學校新生減少、班級數縮減，需要調整空間用途。',
  },
  soc4b_u2_aging_trend: {
    label: '混淆高齡化原因與老年人口增加趨勢',
    tip: '高齡化是指家鄉老年人口比例持續增加，主要和醫療衛生進步、平均壽命延長以及新生兒變少有關。',
  },
  soc4b_u2_care_burden: {
    label: '誤以為老年人口增加會讓照顧負擔變輕鬆',
    tip: '當需要照顧的長輩越來越多、而能工作分擔的年輕人相對變少時，未來青壯年族群的照顧與生活負擔其實會加重喔！',
  },
  soc4b_u2_elderly_friendly: {
    label: '忽略無障礙與社區長照對長輩的重要性',
    tip: '整平無障礙人行道、設立社區共餐據點與友善長照醫療，能讓行動較慢的長輩安心出門、健康快樂地在地生活。',
  },
  soc4b_u2_childcare_revival: {
    label: '忽略育兒支持與地方創生對家鄉活力的幫助',
    tip: '平價托育能減輕年輕家庭壓力，結合特色農產與文化的地方創生能創造在地工作，讓青年願意返鄉並留在家鄉生活。',
  },
  soc4b_u2_multicultural_respect: {
    label: '對新住民與不同縣市文化缺乏尊重共融觀念',
    tip: '家鄉裡有來自不同縣市與國家的新住民夥伴，我們應互相尊重彼此的語言、飲食與習俗，攜手打造溫暖共融的社區。',
  },
  soc4b_u2_domino_causal_order: {
    label: '家鄉人口因果骨牌先後順序錯置',
    tip: '放每一張骨牌時先試著連起來念「因為這一步，所以接著造成下一步」，確認地形、遷移與社區對策的先後邏輯。',
  },
  soc4b_u2_court_contradiction: {
    label: '矛盾法庭站務紀錄交叉比對偏差',
    tip: '把四位站務員的紀錄兩兩對照，找出不可能在同一個真實家鄉同時成立的那兩張，再挑最貼近事實的白話理由。',
  },
};

export const g4s2SocialU2Manifest: UnitManifest = {
  id: G4S2_SOCIAL_U2_ID,
  semesterId: 'g4s2',
  subject: 'social',
  subjectLabel: '社會',
  gradeLabel: '康軒四下',
  unitCode: '第 2 單元',
  title: '家鄉的人口',
  themeTitle: '環島鐵道調度站 × 迷你城鄉交通網',
  description:
    '戴上站長帽搭上環島列車！從地形與早期礦區看懂人口分布、讀懂出生死亡與移入移出儀表、關心少子高齡趨勢，一起規劃友善共融的家鄉藍圖！',
  hubLabel: '鐵道調度站',
  accentColor: '#be123c',
  themeKey: 'raildispatch',
  stages: G4S2_SOCIAL_U2_STAGES,
  misconceptions: G4S2_SOCIAL_U2_MISCONCEPTIONS,
};

/* ============================================================================
 * 共用型別、隨機輔助與受控抽題設定
 * ========================================================================== */

export interface Social4bU2RoundOptions {
  rng?: DeckRngFn;
  storage?: DeckStorageAdapter;
}

export interface Social4bU2ChoiceOption {
  key: string;
  label: string;
  isCorrect: boolean;
  hint: string;
  misconceptionTag?: string;
}

export interface Social4bU2McqQuestion<TVisual = unknown> {
  id: string;
  signature: string;
  stageId: 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4';
  badgeLabel: string;
  scenario: string;
  prompt: string;
  options: [
    Social4bU2ChoiceOption,
    Social4bU2ChoiceOption,
    Social4bU2ChoiceOption,
    Social4bU2ChoiceOption,
  ];
  successSummary: string;
  visual: TVisual;
}

export interface Social4bU2ChoiceEvaluation {
  passed: boolean;
  feedbackText: string;
  misconceptionTag?: string;
}

export interface Stage1VisualSpec {
  stationLabel: string;
  themeKind: 'plain' | 'mountain' | 'mining' | 'transport';
}

export interface Stage2VisualSpec {
  stationLabel: string;
  flowKind: 'natural' | 'migration' | 'dual' | 'overview';
}

export interface Stage3VisualSpec {
  stationLabel: string;
  trendKind: 'birthrate' | 'aging' | 'school' | 'care';
}

export interface Stage4VisualSpec {
  stationLabel: string;
  actionKind: 'elderly' | 'childcare' | 'revival' | 'multicultural';
}

export type Social4bU2Stage1Question = Social4bU2McqQuestion<Stage1VisualSpec>;
export type Social4bU2Stage2Question = Social4bU2McqQuestion<Stage2VisualSpec>;
export type Social4bU2Stage3Question = Social4bU2McqQuestion<Stage3VisualSpec>;
export type Social4bU2Stage4Question = Social4bU2McqQuestion<Stage4VisualSpec>;
export type Social4bU2Stage5Task = CausalDominoQuestion | ContradictionCourtQuestion;

function shuffleArray<T>(items: readonly T[], rng: DeckRngFn): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const raw = rng();
    const clamped = Number.isFinite(raw) ? Math.min(0.9999999999, Math.max(0, raw)) : 0;
    const j = Math.floor(clamped * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function cloneWithShuffledOptions<TVisual>(
  q: Social4bU2McqQuestion<TVisual>,
  rng: DeckRngFn
): Social4bU2McqQuestion<TVisual> {
  const shuffled = shuffleArray(q.options, rng) as [
    Social4bU2ChoiceOption,
    Social4bU2ChoiceOption,
    Social4bU2ChoiceOption,
    Social4bU2ChoiceOption,
  ];
  return {
    ...q,
    options: shuffled,
  };
}

/** 檢驗第 1～4 關四選一作答（首錯絕不洩答、回傳專屬琥珀引導與註冊迷思標籤） */
export function evaluateSocial4bU2Choice(
  question: Pick<Social4bU2McqQuestion<unknown>, 'options' | 'successSummary'>,
  selectedKey: string | null
): Social4bU2ChoiceEvaluation {
  if (!selectedKey) {
    return {
      passed: false,
      feedbackText: '請先點選一個你認為最合理的答案，再按下確認送出喔！',
    };
  }
  const picked = question.options.find((opt) => opt.key === selectedKey);
  if (!picked) {
    return {
      passed: false,
      feedbackText: '找不到剛才的選項，請重新點選一個答案試試看！',
    };
  }
  if (picked.isCorrect) {
    return {
      passed: true,
      feedbackText: question.successSummary,
    };
  }
  return {
    passed: false,
    feedbackText: picked.hint,
    misconceptionTag: picked.misconceptionTag,
  };
}

/* ============================================================================
 * 關卡 1 靜態題庫（2-1 家鄉人口的分布｜14 題，每輪抽 5 題）
 * ========================================================================== */

export const STAGE1_DISTRIBUTION_POOL: readonly Social4bU2Stage1Question[] = [
  {
    id: 'soc_u2_s1_q01',
    signature: 'soc_u2_s1_q01',
    stageId: 'stage-1',
    badgeLabel: '平原與盆地',
    scenario: '環島列車駛過開闊的平原與盆地，窗外高樓、車站、學校與商店一棟接一棟。',
    prompt: '為什麼家鄉裡「平原與盆地」的人口通常比較密集？',
    options: [
      {
        key: 'a',
        label: '地勢平坦開發容易，交通便利且工商業發達',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '因為平原完全沒有河川，房子怎麼蓋都不怕積水',
        isCorrect: false,
        hint: '平原其實常有河川流過提供水源喔！試著點左側地形圖，想想地形平坦對交通與生活有什麼優勢。',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
      {
        key: 'c',
        label: '因為法令規定人們只能住在平原，不能住山坡',
        isCorrect: false,
        hint: '並沒有這樣的規定喔！人們聚集在某個地方，通常是因為生活、交通與工作條件比較便利。',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
      {
        key: 'd',
        label: '因為平原氣溫比高山高出許多，大家怕冷才搬來',
        isCorrect: false,
        hint: '氣溫不是最主要原因喔！想想哪一種地形鋪鐵路、蓋工廠和開商店最容易？',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
    ],
    successSummary: '觀察到位！平原與盆地地勢平坦、交通便利且工商業發達，因此人口最密集！',
    visual: { stationLabel: '平原盆地幹線觀察', themeKind: 'plain' },
  },
  {
    id: 'soc_u2_s1_q02',
    signature: 'soc_u2_s1_q02',
    stageId: 'stage-1',
    badgeLabel: '山地與丘陵',
    scenario: '列車轉向山區支線望去，遠處山坡起伏很大，偶爾才看到幾間零星農舍。',
    prompt: '為什麼「山地與丘陵」地區的人口通常比平原稀疏？',
    options: [
      {
        key: 'a',
        label: '地勢起伏大，開路與建築較困難且開發受限',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '因為山地完全沒有水電，一戶人家都無法住',
        isCorrect: false,
        hint: '山區部落和山村仍然有居民生活喔！再比較看看山坡和平地在蓋路、建屋上的難易差別。',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
      {
        key: 'c',
        label: '因為山區種不出任何農作物，也沒有森林風景',
        isCorrect: false,
        hint: '山區其實能種高山茶、水果也有美麗森林，想想真正限制大量人口聚集的地形因素是什麼！',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
      {
        key: 'd',
        label: '因為住在山區的人全都不需要搭車出門工作',
        isCorrect: false,
        hint: '山區居民同樣需要交通往返喔！點點左側地形圖，看看山路蜿蜒對開發造成什麼限制。',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
    ],
    successSummary: '判讀正確！山地與丘陵坡度起伏大、交通與建築開發受限，所以人口分布較稀疏！',
    visual: { stationLabel: '山地丘陵支線觀察', themeKind: 'mountain' },
  },
  {
    id: 'soc_u2_s1_q03',
    signature: 'soc_u2_s1_q03',
    stageId: 'stage-1',
    badgeLabel: '早期礦區聚落',
    scenario: '鐵道調度室展出早期新北瑞芳九份山城的老照片，山坡上層層疊疊蓋滿了熱鬧屋舍。',
    prompt: '早期九份位在山坡丘陵上，為什麼曾經吸引大批居民移入聚集？',
    options: [
      {
        key: 'a',
        label: '當地開採金礦與煤礦，帶來許多工作機會',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '因為九份是一大片寬廣平坦的沿海大平原',
        isCorrect: false,
        hint: '九份是依山而建的階梯山城喔！點左側「早期礦區」看看是什麼自然資源吸引大家前來。',
        misconceptionTag: 'soc4b_u2_mining_settlement',
      },
      {
        key: 'c',
        label: '因為早期那裡是全台最主要的稻米大產區',
        isCorrect: false,
        hint: '九份山坡陡峭並不適合大面積種稻喔！想想當地地下蘊藏了哪一種珍貴資源？',
        misconceptionTag: 'soc4b_u2_mining_settlement',
      },
      {
        key: 'd',
        label: '因為當時九份建有大型港口停靠遠洋貨輪',
        isCorrect: false,
        hint: '九份在山坡上並沒有停靠大貨輪的商港喔！再想想早期瑞芳一帶最出名的開採產業是什麼。',
        misconceptionTag: 'soc4b_u2_mining_settlement',
      },
    ],
    successSummary: '好眼力！自然資源也能影響人口聚集，早期瑞芳九份就是因採金礦與煤礦而興盛！',
    visual: { stationLabel: '新北瑞芳礦區檔案', themeKind: 'mining' },
  },
  {
    id: 'soc_u2_s1_q04',
    signature: 'soc_u2_s1_q04',
    stageId: 'stage-1',
    badgeLabel: '礦區人口變化',
    scenario: '調度員翻開下一頁瑞芳九份紀錄：後來礦坑漸漸挖不到礦，採礦事業陸續停工。',
    prompt: '當早期礦區的礦產逐漸枯竭、礦坑停採後，當地人口最先出現哪種變化？',
    options: [
      {
        key: 'a',
        label: '工作機會減少，許多居民陸續搬離使人口變少',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '礦坑停採後，吸引更多採礦工人大量搬進來',
        isCorrect: false,
        hint: '沒辦法繼續採礦時，原本仰賴礦業生活的人還能留下來採礦嗎？再順著因果推想看看！',
        misconceptionTag: 'soc4b_u2_mining_settlement',
      },
      {
        key: 'c',
        label: '山坡自動變成平坦平原，所以人口完全沒變',
        isCorrect: false,
        hint: '地形不會因為停採就變成平原喔！想想失去主要工作來源後，居民會做什麼決定。',
        misconceptionTag: 'soc4b_u2_mining_settlement',
      },
      {
        key: 'd',
        label: '當地馬上興建大量重工業工廠，人口暴增十倍',
        isCorrect: false,
        hint: '山坡地腹地狹小並不適合蓋大型重工業廠區喔！再想想工作機會減少會帶來什麼結果。',
        misconceptionTag: 'soc4b_u2_mining_settlement',
      },
    ],
    successSummary: '推理清楚！礦產枯竭使工作減少，居民外移讓人口下降，直到近年才靠特色觀光重新熱鬧起來！',
    visual: { stationLabel: '山城轉型歷史軌跡', themeKind: 'mining' },
  },
  {
    id: 'soc_u2_s1_q05',
    signature: 'soc_u2_s1_q05',
    stageId: 'stage-1',
    badgeLabel: '交通與聚落',
    scenario: '迷你城鄉地圖上，兩條主要鐵路與寬敞公路在平原中央交會，建起一座大車站。',
    prompt: '交通便利的車站與公路交會處，通常會對附近人口分布帶來什麼影響？',
    options: [
      {
        key: 'a',
        label: '通勤與貨運方便，吸引商店與居民聚集形成鬧區',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '因為車子太多太吵，附近完全不會有商店或住家',
        isCorrect: false,
        hint: '想想現實中的火車站和捷運站出口，周邊是不是反而有很多早餐店、書局和住宅呢？',
        misconceptionTag: 'soc4b_u2_transport_gathering',
      },
      {
        key: 'c',
        label: '交通越方便的地方，人口反而會越來越稀疏',
        isCorrect: false,
        hint: '交通便利能節省上班上學時間，對大家來說通常是加分還是扣分條件呢？再想想！',
        misconceptionTag: 'soc4b_u2_transport_gathering',
      },
      {
        key: 'd',
        label: '交通建設只讓貨物通過，和住家多寡毫無關係',
        isCorrect: false,
        hint: '人潮會跟著便利交通聚集，商店和社區也常沿著車站向外發展喔！',
        misconceptionTag: 'soc4b_u2_transport_gathering',
      },
    ],
    successSummary: '完全正確！交通便利能帶動商業與通勤需求，讓車站周邊逐漸形成人口密集的市鎮！',
    visual: { stationLabel: '城鄉交通樞紐觀察', themeKind: 'transport' },
  },
  {
    id: 'soc_u2_s1_q06',
    signature: 'soc_u2_s1_q06',
    stageId: 'stage-1',
    badgeLabel: '水源與聚落',
    scenario: '翻閱家鄉早期的老地圖，許多古老村落都集中在平原的河川兩岸附近。',
    prompt: '早期居民選擇在平原河川附近開墾定居，最主要是看中哪一項條件？',
    options: [
      {
        key: 'a',
        label: '地勢平坦、土壤肥沃且取水灌溉方便',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '河川旁邊常有珍貴金礦可以直接用手撿',
        isCorrect: false,
        hint: '不是每條平原河川都有金礦喔！想想早期家鄉居民種稻與日常生活最離不開什麼資源？',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
      {
        key: 'c',
        label: '因為平原河川旁地勢最陡峭，適合居高臨下',
        isCorrect: false,
        hint: '平原河川兩岸其實非常平坦喔！想想「平坦」加上「水源」能幫早期農村解決什麼事。',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
      {
        key: 'd',
        label: '因為早期的火車全部都蓋在河水裡面行駛',
        isCorrect: false,
        hint: '火車需要鐵軌鋪在陸地上喔！想想對早期以農耕為主的村落來說，河川提供了什麼重要幫助。',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
    ],
    successSummary: '答對了！平坦地形、肥沃土壤加上方便取水灌溉，讓平原河岸成為早期聚落發源地！',
    visual: { stationLabel: '河岸平原早期聚落', themeKind: 'plain' },
  },
  {
    id: 'soc_u2_s1_q07',
    signature: 'soc_u2_s1_q07',
    stageId: 'stage-1',
    badgeLabel: '空間疏密對照',
    scenario: '調度站大螢幕顯示台灣各地區聚落燈火圖，西部沿海平原燈火連成一片，中央山區只有零星光點。',
    prompt: '從這張燈火分布圖，最能讀出哪一項家鄉人口分布特徵？',
    options: [
      {
        key: 'a',
        label: '人口分布並不均勻，平原盆地較密集、山地較稀疏',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '台灣每個角落的人口數量都平均分配得一模一樣',
        isCorrect: false,
        hint: '如果一樣平均，整張地圖的燈火就會像棋盤般均勻囉！再看題目描述的明暗對比。',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
      {
        key: 'c',
        label: '海拔越高的中央山脈，聚集的居民人數一定最多',
        isCorrect: false,
        hint: '高山地區地勢陡峭、開發不易，燈火其實最稀疏喔！再對照平原與山區的差異。',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
      {
        key: 'd',
        label: '西部平原因為太寬闊，反而幾乎沒有人願意居住',
        isCorrect: false,
        hint: '燈火連成一片代表住著許多居民喔！把燈火亮度和人口多寡正確連起來看。',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
    ],
    successSummary: '讀圖超精準！受地形與交通條件影響，台灣人口分布不均，主要集中在平原與盆地！',
    visual: { stationLabel: '全線燈火疏密對照', themeKind: 'plain' },
  },
  {
    id: 'soc_u2_s1_q08',
    signature: 'soc_u2_s1_q08',
    stageId: 'stage-1',
    badgeLabel: '破除地形絕對論',
    scenario: '小宇看了地形圖後說：「只要是丘陵或山坡地，歷史上就絕對不可能聚集很多人！」',
    prompt: '哪一個家鄉案例最適合用來提醒小宇修正這個想法？',
    options: [
      {
        key: 'a',
        label: '早期新北瑞芳九份因採礦資源，曾在山坡形成熱鬧聚落',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '廣闊平坦的嘉南平原上有許多稻田與城鎮',
        isCorrect: false,
        hint: '嘉南平原屬於平原地形，沒辦法反駁「山坡不會聚人」的說法喔！找一個位在山坡的例子。',
        misconceptionTag: 'soc4b_u2_mining_settlement',
      },
      {
        key: 'c',
        label: '沒有道路也沒有水源的陡峭懸崖杳無人煙',
        isCorrect: false,
        hint: '懸崖沒人住反而支持了小宇的話喔！想想哪個山坡聚落曾因特殊資源而人聲鼎沸？',
        misconceptionTag: 'soc4b_u2_mining_settlement',
      },
      {
        key: 'd',
        label: '盆地中央因為交通方便而蓋了許多學校與商店',
        isCorrect: false,
        hint: '盆地底部同樣平坦開闊，請找一個「地形起伏大、卻曾聚集大批人潮」的山坡案例！',
        misconceptionTag: 'soc4b_u2_mining_settlement',
      },
    ],
    successSummary: '思考很靈活！地形雖然影響甚大，但像瑞芳九份這樣擁有礦產資源的山坡，也曾吸引大量人口聚集！',
    visual: { stationLabel: '九份山城實例檢驗', themeKind: 'mining' },
  },
  {
    id: 'soc_u2_s1_q09',
    signature: 'soc_u2_s1_q09',
    stageId: 'stage-1',
    badgeLabel: '綜合影響因素',
    scenario: '小組正在整理「為什麼家鄉不同區域的人口有多有少」的調查報告。',
    prompt: '下列哪一組條件「全部」都會影響家鄉人口分布的疏密？',
    options: [
      {
        key: 'a',
        label: '地形起伏、交通便利性、就業機會與自然資源',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '火車車廂塗裝顏色、路燈造型與公園長椅材質',
        isCorrect: false,
        hint: '車廂顏色和長椅造型比較像外觀裝飾，想想真正影響「大家願不願意搬來長住」的大條件！',
        misconceptionTag: 'soc4b_u2_transport_gathering',
      },
      {
        key: 'c',
        label: '只有天氣晴朗的天數，跟地形交通完全無關',
        isCorrect: false,
        hint: '地形平不平坦、交通方不方便、有沒有工作機會，對人口聚集的影響可大了喔！',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
      {
        key: 'd',
        label: '只有商店招牌大小，和自然環境完全沒有關係',
        isCorrect: false,
        hint: '招牌大小不是決定聚落形成的原因喔！把自然環境條件與生活工作條件一起考量進去。',
        misconceptionTag: 'soc4b_u2_transport_gathering',
      },
    ],
    successSummary: '歸納超完整！地形、交通、就業機能與自然資源，共同形塑了家鄉人口的分布樣貌！',
    visual: { stationLabel: '人口分布影響因子', themeKind: 'transport' },
  },
  {
    id: 'soc_u2_s1_q10',
    signature: 'soc_u2_s1_q10',
    stageId: 'stage-1',
    badgeLabel: '盆地城鎮特色',
    scenario: '環島列車開進四周有山脈環繞、中間卻非常平坦寬廣的盆地，站區周圍十分繁榮。',
    prompt: '這座盆地的底部地勢平坦、有多條鐵公路連通，當地的人口分布最可能呈現什麼情況？',
    options: [
      {
        key: 'a',
        label: '生活機能便利、就業選擇多，吸引大量人口密集居住',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '因為四周有山，所以盆地中間完全蓋不出道路與房子',
        isCorrect: false,
        hint: '盆地雖然四周較高，但中間底部很平坦寬廣喔！像臺北盆地與臺中盆地都非常熱鬧呢。',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
      {
        key: 'c',
        label: '人們會全數搬到四周最陡的山頂，把平地空著不用',
        isCorrect: false,
        hint: '比起在陡峭山頂搬運建材與通勤，人們通常更喜歡住在平坦便利的盆地底部喔！',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
      {
        key: 'd',
        label: '盆地只適合蓋採礦台車，完全不可能有學校與醫院',
        isCorrect: false,
        hint: '平坦開闊又交通便利的盆地，正是很適合興建學校、醫院與商店街的地方喔！',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
    ],
    successSummary: '答對了！盆地中間平坦、交通與工商業發達，和廣大平原一樣容易成為人口密集區！',
    visual: { stationLabel: '平坦盆地車站聚落', themeKind: 'plain' },
  },
  {
    id: 'soc_u2_s1_q11',
    signature: 'soc_u2_s1_q11',
    stageId: 'stage-1',
    badgeLabel: '山區交通限制',
    scenario: '調度站工程隊要幫高山村落規劃聯外道路，發現山壁陡峭、彎道很多，施工格外費力。',
    prompt: '這種地形與交通限制，通常會讓山區聚落呈現哪一種景象？',
    options: [
      {
        key: 'a',
        label: '平地腹地較小，住家與村落分散且人口較少',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '高樓大廈排得比平原市中心還要緊密',
        isCorrect: false,
        hint: '在陡峭山坡蓋高樓大廈既困難又費工喔！點點左側「山地／丘陵」對照山區聚落的樣子。',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
      {
        key: 'c',
        label: '每條巷子都像平原大道一樣又直又寬',
        isCorrect: false,
        hint: '山路往往得順著山勢蜿蜒起伏，很難像平原那樣鋪出筆直寬廣的棋盤道路喔！',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
      {
        key: 'd',
        label: '大型百貨商場與工業園區林立整個山頭',
        isCorrect: false,
        hint: '大型商場和工業園區需要大片平地與便利聯外交通，多半集中在平原與盆地喔！',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
    ],
    successSummary: '觀察入微！山區腹地狹小、道路修築不易，因此村落多順著平緩河谷或山腰零星分布！',
    visual: { stationLabel: '高山蜿蜒道路觀察', themeKind: 'mountain' },
  },
  {
    id: 'soc_u2_s1_q12',
    signature: 'soc_u2_s1_q12',
    stageId: 'stage-1',
    badgeLabel: '新車站帶動聚集',
    scenario: '郊區一片平坦農地旁新設了通勤火車站，周邊也陸續蓋起公園、小學與生鮮超市。',
    prompt: '隨著交通與生活機能逐漸完善，這座新車站周邊的人口最可能發生什麼變化？',
    options: [
      {
        key: 'a',
        label: '吸引上班與求學家庭移入，人口逐漸變得更密集',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '因為有了超市和學校，原本的居民全都趕緊搬走',
        isCorrect: false,
        hint: '超市、學校和車站都是讓日常生活更便利的設施喔！想想大家會更想留下還是搬走？',
        misconceptionTag: 'soc4b_u2_transport_gathering',
      },
      {
        key: 'c',
        label: '無論增加多少交通與設施，人口永遠不會改變',
        isCorrect: false,
        hint: '人口分布並不是永遠固定的，交通和生活機能提升往往會吸引新居民搬進來喔！',
        misconceptionTag: 'soc4b_u2_transport_gathering',
      },
      {
        key: 'd',
        label: '車站通車後地形會突然隆起變成陡峭高山',
        isCorrect: false,
        hint: '蓋車站不會改變地勢起伏喔！把焦點放回「便利交通與生活機能」對居民選擇的影響。',
        misconceptionTag: 'soc4b_u2_transport_gathering',
      },
    ],
    successSummary: '預測準確！平坦土地加上新車站與完善生活機能，往往會吸引許多家庭移入形成新社區！',
    visual: { stationLabel: '新興車站社區藍圖', themeKind: 'transport' },
  },
  {
    id: 'soc_u2_s1_q13',
    signature: 'soc_u2_s1_q13',
    stageId: 'stage-1',
    badgeLabel: '礦區觀光轉型',
    scenario: '現在搭車走訪新北瑞芳九份，雖然早已不再開採金礦，假日卻能看到許多旅人走訪老街與礦業故事館。',
    prompt: '關於九份從早期到現在的聚落變化，哪一項敘述最符合事實？',
    options: [
      {
        key: 'a',
        label: '早期因採礦聚集人口，停採後人潮減少，近年藉觀光展現新風貌',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '九份從一百年前到今天都在大量挖金礦，人口從沒少過',
        isCorrect: false,
        hint: '瑞芳九份的金礦與煤礦早已停止開採囉！現在是以保存礦業文化與山城觀光聞名。',
        misconceptionTag: 'soc4b_u2_mining_settlement',
      },
      {
        key: 'c',
        label: '九份過去完全沒有住過人，直到去年才開始有人上山',
        isCorrect: false,
        hint: '早期採礦興盛時，九份山城可是非常繁華熱鬧的喔！再順著「興盛 ➔ 衰退 ➔ 轉型」想想。',
        misconceptionTag: 'soc4b_u2_mining_settlement',
      },
      {
        key: 'd',
        label: '九份把山坡全部鏟平變大平原，所以才吸引觀光客',
        isCorrect: false,
        hint: '九份最有魅力的特色正是依山而建的階梯街景與山海風光喔！',
        misconceptionTag: 'soc4b_u2_mining_settlement',
      },
    ],
    successSummary: '完全懂脈絡！九份見證了自然資源與產業轉型如何深刻影響家鄉的人口與聚落風貌！',
    visual: { stationLabel: '九份山城古今對照', themeKind: 'mining' },
  },
  {
    id: 'soc_u2_s1_q14',
    signature: 'soc_u2_s1_q14',
    stageId: 'stage-1',
    badgeLabel: '調度站選址推理',
    scenario: '如果要在迷你家鄉裡新建一座「區域大型醫院與轉運站」，希望讓最多居民方便抵達。',
    prompt: '從人口分布與地形條件來看，選在哪一個位置最合適？',
    options: [
      {
        key: 'a',
        label: '人口密集且道路四通八達的平原或盆地中心',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '沒有柏油路、海拔最高且最偏遠的山峰頂端',
        isCorrect: false,
        hint: '若蓋在偏遠山頂，大多數居民看醫生和轉乘都會非常耗時又危險喔！',
        misconceptionTag: 'soc4b_u2_transport_gathering',
      },
      {
        key: 'c',
        label: '已經荒廢無人居住的狹窄山谷深處',
        isCorrect: false,
        hint: '大型醫院與轉運站要服務最多民眾，應該靠近人口聚集且交通方便的地方喔！',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
      {
        key: 'd',
        label: '每次下雨就容易落石坍方的陡峭斷崖邊',
        isCorrect: false,
        hint: '安全與便利都是重要考量，想想哪一種地形既安全又鄰近大批居民？',
        misconceptionTag: 'soc4b_u2_terrain_density',
      },
    ],
    successSummary: '規劃超合理！把重要醫療與交通樞紐設在平坦便利、人口集中的區域，才能服務最多居民！',
    visual: { stationLabel: '公共設施選址沙盤', themeKind: 'transport' },
  },
];

/* ============================================================================
 * 關卡 2 靜態題庫（2-2 人口的變化：出生死亡 vs 移入移出｜14 題，每輪抽 5 題）
 * ========================================================================== */

export const STAGE2_CHANGE_POOL: readonly Social4bU2Stage2Question[] = [
  {
    id: 'soc_u2_s2_q01',
    signature: 'soc_u2_s2_q01',
    stageId: 'stage-2',
    badgeLabel: '人口增減四力量',
    scenario: '走進鐵道調度站，牆上亮著一座記錄家鄉總人口數變化的四向儀表板。',
    prompt: '影響一個家鄉總人口數增加或減少的四種主要力量是什麼？',
    options: [
      {
        key: 'a',
        label: '出生、死亡、移入與移出',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '晴天、雨天、刮風與打雷',
        isCorrect: false,
        hint: '天氣變化不會直接改變家鄉的居民總人數喔！看看左側儀表板上的四條進出箭頭。',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
      {
        key: 'c',
        label: '觀光、購物、看電影與散步',
        isCorrect: false,
        hint: '這些都是日常休閒活動，並不會增加或減少長期居住在家鄉的人口數喔！',
        misconceptionTag: 'soc4b_u2_travel_vs_migration',
      },
      {
        key: 'd',
        label: '插秧、收割、捕魚與採茶',
        isCorrect: false,
        hint: '這些屬於家鄉的農漁產業工作，再看看左側儀表板標示的四股人口流動力量！',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
    ],
    successSummary: '完全正確！出生、死亡、移入與移出，正是左右家鄉人口數增減的四股關鍵力量！',
    visual: { stationLabel: '四向人口總覽儀表', flowKind: 'overview' },
  },
  {
    id: 'soc_u2_s2_q02',
    signature: 'soc_u2_s2_q02',
    stageId: 'stage-2',
    badgeLabel: '人口增加力量',
    scenario: '調度站儀表板上，有兩條綠色軌道亮起「＋」號，代表家鄉的總人數正在上升。',
    prompt: '哪兩股力量合起來會讓家鄉的人口數「增加」？',
    options: [
      {
        key: 'a',
        label: '出生與移入',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '死亡與移出',
        isCorrect: false,
        hint: '死亡與移出都是讓原本在家鄉的人數變少喔！再看看儀表板上哪兩項代表「新加入」家鄉。',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
      {
        key: 'c',
        label: '出生與移出',
        isCorrect: false,
        hint: '出生確實會增加人口，但「移出」是居民搬離開家鄉，會讓人口減少喔！',
        misconceptionTag: 'soc4b_u2_migration_direction',
      },
      {
        key: 'd',
        label: '死亡與移入',
        isCorrect: false,
        hint: '移入會讓人口增加，但「死亡」會讓人口減少，請找出兩項都是「＋」的組合！',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
    ],
    successSummary: '判讀正確！新寶寶「出生」與外地朋友「移入」定居，都會讓家鄉總人口增加！',
    visual: { stationLabel: '正向人口增長儀表', flowKind: 'overview' },
  },
  {
    id: 'soc_u2_s2_q03',
    signature: 'soc_u2_s2_q03',
    stageId: 'stage-2',
    badgeLabel: '人口減少力量',
    scenario: '儀表板下方兩條軌道亮起「－」號，代表家鄉裡的居民總人數正在變少。',
    prompt: '哪兩股力量會讓一個家鄉的人口數「減少」？',
    options: [
      {
        key: 'a',
        label: '死亡與移出',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '出生與移入',
        isCorrect: false,
        hint: '新生命誕生與新鄰居搬來都是讓家鄉變熱鬧、人數增加的力量喔！',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
      {
        key: 'c',
        label: '出生與死亡',
        isCorrect: false,
        hint: '死亡會讓人數變少，但出生會讓家鄉多出新成員喔！請找兩項都會使人數減少的項目。',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
      {
        key: 'd',
        label: '移入與移出',
        isCorrect: false,
        hint: '移入是外地人搬進來（＋），只有「搬出去」的那一項才會讓人數減少喔！',
        misconceptionTag: 'soc4b_u2_migration_direction',
      },
    ],
    successSummary: '答對了！死亡與移出都會使家鄉總人口減少，四股力量的方向一定要分清楚！',
    visual: { stationLabel: '負向人口減少儀表', flowKind: 'overview' },
  },
  {
    id: 'soc_u2_s2_q04',
    signature: 'soc_u2_s2_q04',
    stageId: 'stage-2',
    badgeLabel: '漁村出發視角',
    scenario: '海邊漁村的年輕人阿凱長大後，打包行李搬到熱鬧的平原都市上班並長住。',
    prompt: '這趟搬遷對「原本的海邊漁村」來說，屬於哪一種人口變化？',
    options: [
      {
        key: 'a',
        label: '屬於「移出」，會讓漁村的人口減少',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '屬於「移入」，會讓漁村的人口增加',
        isCorrect: false,
        hint: '阿凱是「搬離開」漁村而不是搬進漁村喔！切換左側「城鄉雙視角」看看箭頭方向。',
        misconceptionTag: 'soc4b_u2_migration_direction',
      },
      {
        key: 'c',
        label: '屬於「出生」，讓漁村多了新的家庭成員',
        isCorrect: false,
        hint: '出生是指新生兒誕生，長大後搬去外地工作屬於人口遷移喔！',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
      {
        key: 'd',
        label: '對漁村和都市的人口數都完全沒有影響',
        isCorrect: false,
        hint: '長期搬遷定居會讓原居地少一人、新居地多一人，兩邊的人口記錄都會變動喔！',
        misconceptionTag: 'soc4b_u2_migration_direction',
      },
    ],
    successSummary: '方向超清楚！居民搬離開原本家鄉定居，對原居地漁村就是「移出」（人口減少）！',
    visual: { stationLabel: '漁村 ➔ 都市雙向列車', flowKind: 'dual' },
  },
  {
    id: 'soc_u2_s2_q05',
    signature: 'soc_u2_s2_q05',
    stageId: 'stage-2',
    badgeLabel: '都市抵達視角',
    scenario: '山村的小晴姐姐考上都市的大學，決定搬到都市宿舍與親戚家長期居住讀書。',
    prompt: '同樣這趟搬遷，對「她搬過去的都市」來說屬於哪一種人口變化？',
    options: [
      {
        key: 'a',
        label: '屬於「移入」，會讓這座都市的人口增加',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '屬於「移出」，會讓這座都市的人口減少',
        isCorrect: false,
        hint: '題目問的是「她搬過去的都市」喔！小晴是從外地搬進這座都市，人數是變多還是變少？',
        misconceptionTag: 'soc4b_u2_migration_direction',
      },
      {
        key: 'c',
        label: '屬於「死亡」，因為原本山村少了一個人',
        isCorrect: false,
        hint: '搬去讀書是改變居住地的遷移，和出生死亡完全不同喔！',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
      {
        key: 'd',
        label: '既不算移入也不算移出，因為讀書不算出門',
        isCorrect: false,
        hint: '為了就學長期搬到外地居住，對搬入的都市來說就是人口「移入」喔！',
        misconceptionTag: 'soc4b_u2_migration_direction',
      },
    ],
    successSummary: '雙視角切換成功！同一趟搬遷對出發地是「移出」，對抵達定居的都市則是「移入」！',
    visual: { stationLabel: '山村 ➔ 都市求學列車', flowKind: 'dual' },
  },
  {
    id: 'soc_u2_s2_q06',
    signature: 'soc_u2_s2_q06',
    stageId: 'stage-2',
    badgeLabel: '旅遊 vs 遷移',
    scenario: '連假時，小軒全家搭環島火車到宜蘭玩了兩天一夜，星期天傍晚就開心搭車回家。',
    prompt: '這趟兩天一夜的環島小旅行，算不算是宜蘭的人口「移入」？',
    options: [
      {
        key: 'a',
        label: '不算，這只是短期觀光旅遊，沒有改變居住地',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '算，只要坐火車跨過縣市界線就算正式移入',
        isCorrect: false,
        hint: '如果過站旅遊就算移入，那連假大家出遊時家鄉人口豈不是天天大亂？想想遷移的定義！',
        misconceptionTag: 'soc4b_u2_travel_vs_migration',
      },
      {
        key: 'c',
        label: '算，只要在外縣市旅館住滿一晚就算搬家定居',
        isCorrect: false,
        hint: '住旅館玩兩天很快就會回原本的家，並不是長期更換居住地喔！',
        misconceptionTag: 'soc4b_u2_travel_vs_migration',
      },
      {
        key: 'd',
        label: '算，而且會讓原本的家鄉立刻增加四位新人口',
        isCorrect: false,
        hint: '短期旅遊往返並不會改變兩地長期定居的人口數量喔！',
        misconceptionTag: 'soc4b_u2_travel_vs_migration',
      },
    ],
    successSummary: '分辨精準！短期旅遊、逛街或探親並不是遷移，長期改變居住地才算移入或移出！',
    visual: { stationLabel: '觀光列車與定居辨識', flowKind: 'migration' },
  },
  {
    id: 'soc_u2_s2_q07',
    signature: 'soc_u2_s2_q07',
    stageId: 'stage-2',
    badgeLabel: '自然增減判讀',
    scenario: '幸福鎮今年沒有居民搬進來也沒有人搬出去，但今年鎮上出生的寶寶人數比過世的人數還多。',
    prompt: '在這一年裡，幸福鎮的總人口數發生了什麼變化？',
    options: [
      {
        key: 'a',
        label: '總人口數增加，因為出生人數大於死亡人數',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '總人口數減少，因為有人過世人口就一定下降',
        isCorrect: false,
        hint: '要把「增加的出生人數」和「減少的死亡人數」合起來比較喔！哪一邊比較多呢？',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
      {
        key: 'c',
        label: '總人口數完全不變，因為沒有人搬進或搬出',
        isCorrect: false,
        hint: '就算沒有遷移，出生和死亡本身也會讓家鄉總人口產生增減喔！',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
      {
        key: 'd',
        label: '無法判斷，因為還不知道鎮上有幾班火車經過',
        isCorrect: false,
        hint: '火車班次不會改變居民總數，只要比較出生、死亡、移入、移出這四項就能判斷！',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
    ],
    successSummary: '邏輯滿分！沒有遷移時，只要出生人數大於死亡人數，家鄉的總人口就會增加！',
    visual: { stationLabel: '自然增減對照面板', flowKind: 'natural' },
  },
  {
    id: 'soc_u2_s2_q08',
    signature: 'soc_u2_s2_q08',
    stageId: 'stage-2',
    badgeLabel: '遷移常見原因',
    scenario: '調度站訪問了四組準備搭車搬家到新城市的家庭，想了解大家為什麼選擇搬到那裡。',
    prompt: '下列哪一項最常是人們決定遷移到都市或新市鎮的主要考量？',
    options: [
      {
        key: 'a',
        label: '就業機會多、就學與醫療資源豐富且交通便利',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '只是因為新城市的火車站油漆顏色比較亮眼',
        isCorrect: false,
        hint: '搬家是人生大事，人們通常會考量工作、讀書、看醫生和通勤方不方便等實際生活條件喔！',
        misconceptionTag: 'soc4b_u2_migration_reason',
      },
      {
        key: 'c',
        label: '因為那裡完全沒有學校、醫院也沒有工作機會',
        isCorrect: false,
        hint: '沒有學校、醫院和工作機會的地方通常很難留住家庭，反而較容易造成人口外移喔！',
        misconceptionTag: 'soc4b_u2_migration_reason',
      },
      {
        key: 'd',
        label: '因為大家想搬去離車站最遠、最難買東西的地方',
        isCorrect: false,
        hint: '多數家庭希望生活與通勤更方便，想想哪些條件能讓一家大小生活得更安穩。',
        misconceptionTag: 'soc4b_u2_migration_reason',
      },
    ],
    successSummary: '抓到重點！就業機會、就學資源、醫療照護與交通便利，都是吸引人們移入的重要原因！',
    visual: { stationLabel: '旅客遷移考量調查', flowKind: 'migration' },
  },
  {
    id: 'soc_u2_s2_q09',
    signature: 'soc_u2_s2_q09',
    stageId: 'stage-2',
    badgeLabel: '返鄉陪伴考量',
    scenario: '原本在北部工作的林叔叔，看到老家父母年紀漸長，決定搬回南部家鄉開工作坊並就近照顧爸媽。',
    prompt: '林叔叔的搬家決定，最主要反映出哪一種人口遷移考量？',
    options: [
      {
        key: 'a',
        label: '為了陪伴與照顧家人，選擇返鄉定居生活',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '只是週末回家吃一頓飯，並不是真正的遷移',
        isCorrect: false,
        hint: '林叔叔是搬回老家「開工作坊並就近照顧爸媽」，代表他長期改變居住地了喔！',
        misconceptionTag: 'soc4b_u2_travel_vs_migration',
      },
      {
        key: 'c',
        label: '對南部老家而言屬於移出，讓老家少了一位居民',
        isCorrect: false,
        hint: '林叔叔是搬「回」南部老家住，對南部老家來說是「移入」而不是移出喔！',
        misconceptionTag: 'soc4b_u2_migration_direction',
      },
      {
        key: 'd',
        label: '人們搬家只會為了去大都市，不可能搬回鄉村',
        isCorrect: false,
        hint: '人們也會因陪伴家人、喜歡鄉村環境或返鄉創業而從都市移回鄉鎮喔！',
        misconceptionTag: 'soc4b_u2_migration_reason',
      },
    ],
    successSummary: '好溫暖的洞察！遷移原因多元，除了工作與讀書，陪伴家人與喜歡家鄉環境也是常見理由！',
    visual: { stationLabel: '返鄉暖心列車紀錄', flowKind: 'dual' },
  },
  {
    id: 'soc_u2_s2_q10',
    signature: 'soc_u2_s2_q10',
    stageId: 'stage-2',
    badgeLabel: '移入與移出比較',
    scenario: '松林村今年出生和死亡的人數一樣多，但今年搬進村裡的有 12 人，搬去外縣市工作的有 45 人。',
    prompt: '根據車站儀表板紀錄，松林村今年的總人口數呈現什麼趨勢？',
    options: [
      {
        key: 'a',
        label: '總人口減少，因為移出人數明顯多於移入人數',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '總人口增加，因為今年有 12 位新居民移入村裡',
        isCorrect: false,
        hint: '除了看到移入的 12 人，也要同時把移出的 45 人算進去比較大小喔！',
        misconceptionTag: 'soc4b_u2_migration_direction',
      },
      {
        key: 'c',
        label: '總人口保持不變，因為出生和死亡人數一樣多',
        isCorrect: false,
        hint: '出生和死亡相抵消之後，還要繼續看「移入」和「移出」有沒有一多一少喔！',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
      {
        key: 'd',
        label: '總人口暴增，因為 12 人加 45 人總共多了 57 人',
        isCorrect: false,
        hint: '移入是「＋」，移出是「－」，兩邊方向相反不能直接加起來算增加喔！',
        misconceptionTag: 'soc4b_u2_migration_direction',
      },
    ],
    successSummary: '計算與方向都沒錯！移入 12 人少於移出 45 人，因此松林村總人口明顯減少！',
    visual: { stationLabel: '松林村進出流量對照', flowKind: 'migration' },
  },
  {
    id: 'soc_u2_s2_q11',
    signature: 'soc_u2_s2_q11',
    stageId: 'stage-2',
    badgeLabel: '偏鄉外移現象',
    scenario: '許多偏遠農村或山村的長輩發現，村裡的年輕人越來越少，平日街上顯得十分安靜。',
    prompt: '造成偏鄉青壯年人口逐漸變少的最主要原因通常是什麼？',
    options: [
      {
        key: 'a',
        label: '年輕人為了更多工作與就學機會，陸續移出到都市',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '因為偏鄉完全沒有新鮮空氣與美麗自然景色',
        isCorrect: false,
        hint: '鄉村其實常有好空氣與自然美景，想想年輕人長大後最需要找的資源是什麼！',
        misconceptionTag: 'soc4b_u2_migration_reason',
      },
      {
        key: 'c',
        label: '因為鄉村火車只賣去程車票、不賣回程車票',
        isCorrect: false,
        hint: '火車當然能往返搭乘喔！想想為什麼大家在就業與讀書階段會選擇搬往都市。',
        misconceptionTag: 'soc4b_u2_migration_reason',
      },
      {
        key: 'd',
        label: '因為鄉村居民全都不會出生，也沒有新生命',
        isCorrect: false,
        hint: '鄉村仍有家庭生活，但大量青壯年外出求學與工作（移出）是造成偏鄉人口流失的主因！',
        misconceptionTag: 'soc4b_u2_migration_direction',
      },
    ],
    successSummary: '觀察到位！為了求學與就業機會而往都市移出，是許多偏鄉人口減少的重要原因！',
    visual: { stationLabel: '城鄉人才流動圖', flowKind: 'dual' },
  },
  {
    id: 'soc_u2_s2_q12',
    signature: 'soc_u2_s2_q12',
    stageId: 'stage-2',
    badgeLabel: '辨識真正遷移',
    scenario: '車站廣播記錄了四位乘客的行程，其中只有一位屬於社會課所說的「人口遷移」。',
    prompt: '下列哪一位乘客的行為屬於真正的「人口遷移」？',
    options: [
      {
        key: 'a',
        label: '佩佩因爸爸調職，全家從雲林搬家到新竹長住就學',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '阿哲每週日早上搭火車去鄰鎮買菜，中午回家煮飯',
        isCorrect: false,
        hint: '早上出門買菜、中午就回家，並沒有換掉原本的居住地喔！',
        misconceptionTag: 'soc4b_u2_travel_vs_migration',
      },
      {
        key: 'c',
        label: '小琳趁暑假跟學校社團去花蓮參加三天生態夏令營',
        isCorrect: false,
        hint: '三天的夏令營結束後還是回原本的家，屬於短期活動而不是人口遷移喔！',
        misconceptionTag: 'soc4b_u2_travel_vs_migration',
      },
      {
        key: 'd',
        label: '王阿姨每天搭通勤區間車去隔壁市上班，晚上回家睡覺',
        isCorrect: false,
        hint: '每天早出晚歸的通勤往返，住家地點並沒有改變，所以不算遷移喔！',
        misconceptionTag: 'soc4b_u2_travel_vs_migration',
      },
    ],
    successSummary: '判別一流！全家從原本縣市搬到新縣市長期居住，才是真正改變兩地人數的人口遷移！',
    visual: { stationLabel: '乘客行程分類看板', flowKind: 'migration' },
  },
  {
    id: 'soc_u2_s2_q13',
    signature: 'soc_u2_s2_q13',
    stageId: 'stage-2',
    badgeLabel: '自然增加情境',
    scenario: '今年春天，小鎮裡好幾個家庭喜迎新生寶寶，小鎮醫院的嬰兒室洋溢著滿滿笑聲。',
    prompt: '在車站人口增減儀表板上，新生兒誕生屬於哪一項人口變化？',
    options: [
      {
        key: 'a',
        label: '屬於「出生」，會讓家鄉人口數增加',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '屬於「移入」，因為寶寶是搭火車從外縣市搬來的',
        isCorrect: false,
        hint: '在本地新誕生的寶寶屬於「出生」，外地居民搬進家鄉長住才叫「移入」喔！',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
      {
        key: 'c',
        label: '屬於「移出」，因為家人帶寶寶回家住',
        isCorrect: false,
        hint: '移出是指搬離開家鄉使人數變少，迎接新寶寶是讓家鄉人口變多的好消息喔！',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
      {
        key: 'd',
        label: '不算人口變化，要等寶寶上小學才算家鄉居民',
        isCorrect: false,
        hint: '每一位剛出生並登記戶籍的小寶寶，從誕生起就是家鄉人口的一份子喔！',
        misconceptionTag: 'soc4b_u2_natural_change',
      },
    ],
    successSummary: '答對了！新生兒誕生屬於「出生」，是讓家鄉人口自然增加的重要力量！',
    visual: { stationLabel: '小鎮新生命歡迎板', flowKind: 'natural' },
  },
  {
    id: 'soc_u2_s2_q14',
    signature: 'soc_u2_s2_q14',
    stageId: 'stage-2',
    badgeLabel: '新興城鎮吸引移入',
    scenario: '某個平原城鎮新開了大型科技廠區、新學校與快速公車路線，生活與工作變得超便利。',
    prompt: '這座平原城鎮接下來幾年最可能出現哪一種人口變化？',
    options: [
      {
        key: 'a',
        label: '吸引外地工作者與家庭移入，讓當地人口逐漸增加',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '工作機會變多後，居民全部移出變成空城',
        isCorrect: false,
        hint: '工作機會、學校與便利交通通常會吸引人潮前來，而不是把大家趕走喔！',
        misconceptionTag: 'soc4b_u2_migration_reason',
      },
      {
        key: 'c',
        label: '因為多了公車路線，就再也不會有新生兒出生',
        isCorrect: false,
        hint: '便利交通反而常吸引年輕家庭定居喔！再想想工作與學校增加會帶動哪一股力量。',
        misconceptionTag: 'soc4b_u2_migration_reason',
      },
      {
        key: 'd',
        label: '吸引大家來工作，但對當地人口數完全不會有增加',
        isCorrect: false,
        hint: '當許多外地工作者帶著家人搬進當地定居時，移入人數上升就會讓總人口增加！',
        misconceptionTag: 'soc4b_u2_migration_direction',
      },
    ],
    successSummary: '洞察力滿分！豐富的就業機會與就學交通條件，往往會帶動人口「移入」使城鎮成長！',
    visual: { stationLabel: '新興城鎮移入趨勢', flowKind: 'migration' },
  },
];

/* ============================================================================
 * 關卡 3 靜態題庫（2-2 少子化與高齡化趨勢與生活影響｜14 題，每輪抽 5 題）
 * 嚴禁任何國中超綱公式與專有名詞！
 * ========================================================================== */

export const STAGE3_TRENDS_POOL: readonly Social4bU2Stage3Question[] = [
  {
    id: 'soc_u2_s3_q01',
    signature: 'soc_u2_s3_q01',
    stageId: 'stage-3',
    badgeLabel: '認識少子化',
    scenario: '調度員翻開家鄉十年前與今天的統計故事本，發現幼兒園和國小低年級的班級變少了。',
    prompt: '家鄉常見的「少子化」趨勢，主要是指哪一種現象？',
    options: [
      {
        key: 'a',
        label: '出生的新生兒變少，家鄉的幼年人口逐漸減少',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '家鄉裡的阿公阿嬤人數突然變少一半',
        isCorrect: false,
        hint: '從字面「少子」來想一想：「子」代表小孩子還是長輩呢？點左側觀察站再看看！',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
      {
        key: 'c',
        label: '每個家庭生的小孩比以前多出一倍以上',
        isCorrect: false,
        hint: '「少」子化指的是孩子變少而不是變多喔！再確認一次字義和情境線索。',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
      {
        key: 'd',
        label: '小學生放學後全部跑去參加社團不在教室裡',
        isCorrect: false,
        hint: '少子化是指整個家鄉人口組成裡，幼年孩子的人數持續變少的大趨勢喔！',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
    ],
    successSummary: '答對了！少子化就是新生兒變少、家鄉幼年人口逐漸減少的趨勢！',
    visual: { stationLabel: '校園新生變化觀察', trendKind: 'birthrate' },
  },
  {
    id: 'soc_u2_s3_q02',
    signature: 'soc_u2_s3_q02',
    stageId: 'stage-3',
    badgeLabel: '認識高齡化',
    scenario: '清晨走過車站旁的社區公園，看到許多頭髮銀白的阿公阿嬤一起做健康操、開心聊天。',
    prompt: '社會課本裡常提到的「高齡化」現象，代表家鄉出現了什麼趨勢？',
    options: [
      {
        key: 'a',
        label: '家鄉的老年人口越來越多，在居民中的比例提高',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '家鄉裡的大樓越蓋越高，房子年齡都很新',
        isCorrect: false,
        hint: '「高齡」不是指房子高度喔！高齡代表年紀較長的銀髮長輩族群。',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
      {
        key: 'c',
        label: '家鄉的小朋友身高都長得比大人還要高',
        isCorrect: false,
        hint: '「齡」是指年齡而不是身高喔！想想哪一個年齡族群的人數正在明顯增加。',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
      {
        key: 'd',
        label: '家鄉裡的長輩全部搬去國外，社區只剩小孩',
        isCorrect: false,
        hint: '高齡化剛好相反，是指家鄉裡長輩的人數與比例越來越高喔！',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
    ],
    successSummary: '完全掌握！高齡化代表家鄉裡的老年人口持續增加、在總人口中的比例越來越高！',
    visual: { stationLabel: '社區銀髮活力觀察', trendKind: 'aging' },
  },
  {
    id: 'soc_u2_s3_q03',
    signature: 'soc_u2_s3_q03',
    stageId: 'stage-3',
    badgeLabel: '長壽與高齡原因',
    scenario: '爺爺說：「以前村子裡活到七十歲就叫長壽，現在好多八、九十歲的阿公阿嬤還很硬朗！」',
    prompt: '為什麼現代家鄉的老年人口會比過去增加許多？',
    options: [
      {
        key: 'a',
        label: '醫療衛生進步、飲食營養改善，人們平均壽命延長',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '因為現代人每天都不睡覺也不需要看醫生',
        isCorrect: false,
        hint: '睡眠充足和看醫生都很重要喔！想想是哪方面的進步讓大家生病時更能獲得治療與照護。',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
      {
        key: 'c',
        label: '因為火車速度變快，讓大家年齡瞬間增加二十歲',
        isCorrect: false,
        hint: '交通變快不會讓年齡跳躍喔！想想醫療、營養和健康照顧比以前好在哪裡。',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
      {
        key: 'd',
        label: '因為現代每個家庭都生十個孩子，使長輩變多',
        isCorrect: false,
        hint: '現代家庭生的孩子其實變少了（少子化），長輩變多主要來自壽命延長喔！',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
    ],
    successSummary: '答對了！醫療衛生與營養照護進步讓人們更長壽，加上新生兒變少，讓家鄉呈現高齡化！',
    visual: { stationLabel: '古今壽命與醫療進步', trendKind: 'aging' },
  },
  {
    id: 'soc_u2_s3_q04',
    signature: 'soc_u2_s3_q04',
    stageId: 'stage-3',
    badgeLabel: '青壯年照顧負擔',
    scenario: '觀察站的世代圖顯示：需要幫忙照顧的銀髮長輩越來越多，但年輕人的人數卻越來越少。',
    prompt: '當家鄉老年人口快速增加時，對未來的「青壯年人口」會帶來什麼影響？',
    options: [
      {
        key: 'a',
        label: '青壯年要分擔照顧更多長輩，照顧與生活負擔會加重',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '青壯年的照顧負擔會越來越輕鬆，幾乎不用幫忙',
        isCorrect: false,
        hint: '想想看：如果本來 5 位年輕人照顧 1 位長輩，變成 2 位年輕人照顧 3 位長輩，負擔會變輕還是變重？',
        misconceptionTag: 'soc4b_u2_care_burden',
      },
      {
        key: 'c',
        label: '青壯年從此再也不用工作，每天都能去環島旅行',
        isCorrect: false,
        hint: '需要照顧的長輩變多、同時工作人手變少，青壯年反而需要承擔更多家庭與社會責任喔！',
        misconceptionTag: 'soc4b_u2_care_burden',
      },
      {
        key: 'd',
        label: '老年人口增加只會影響公園，和青壯年毫無關聯',
        isCorrect: false,
        hint: '家庭裡的父母與阿公阿嬤彼此互相扶持，長輩變多一定會牽動青壯年的照顧安排喔！',
        misconceptionTag: 'soc4b_u2_care_burden',
      },
    ],
    successSummary: '思考深刻！老年人口增加、年輕人變少，會讓未來青壯年族群的照顧負擔明顯加重！',
    visual: { stationLabel: '世代照顧負擔平衡台', trendKind: 'care' },
  },
  {
    id: 'soc_u2_s3_q05',
    signature: 'soc_u2_s3_q05',
    stageId: 'stage-3',
    badgeLabel: '少子化與校園',
    scenario: '山邊一所老牌國小過去每個年級都有 6 個班，今年一年級新生卻只夠編成 1 個班。',
    prompt: '這所國小班級數大幅縮減，最直接反映出家鄉哪一種人口變化？',
    options: [
      {
        key: 'a',
        label: '少子化加上青壯年外移，使學齡幼年人口變少',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '因為家鄉的小朋友全都改在家裡自學不讀國小',
        isCorrect: false,
        hint: '多數孩子仍然會到學校讀書，班級減少主要是因為「這個年紀的孩子人數真的變少了」！',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
      {
        key: 'c',
        label: '因為新生人數暴增，所以學校只好把班級砍掉',
        isCorrect: false,
        hint: '新生變多應該會增加班級才對，班級變少代表入學的小朋友變少了喔！',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
      {
        key: 'd',
        label: '因為學校操場改建成火車站，沒地方上課',
        isCorrect: false,
        hint: '這和操場大小無關，請從家鄉「幼年人口減少」的趨勢來判斷喔！',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
    ],
    successSummary: '判讀正確！幼年人口減少讓許多偏鄉與老社區國小面臨招生不足與班級數減少的挑戰！',
    visual: { stationLabel: '偏鄉校園班級紀錄', trendKind: 'school' },
  },
  {
    id: 'soc_u2_s3_q06',
    signature: 'soc_u2_s3_q06',
    stageId: 'stage-3',
    badgeLabel: '高齡社區需求',
    scenario: '小鎮的調查板顯示，鎮上銀髮長輩越來越多，許多長輩平時需要看醫生、買菜和活動筋骨。',
    prompt: '面對高齡化趨勢，這座小鎮最需要優先擴充哪一類社區服務？',
    options: [
      {
        key: 'a',
        label: '銀髮長照關懷據點、友善醫療與無障礙設施',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '拆除所有公園座椅並改建高難度極限攀岩場',
        isCorrect: false,
        hint: '長輩散步中途常需要椅子休息和平坦安全的步道喔！想想長輩日常生活中最需要什麼。',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
      {
        key: 'c',
        label: '把醫院全部關掉，改成深夜才營業的遊樂場',
        isCorrect: false,
        hint: '長輩特別需要方便的醫療與健康照護服務，醫院和診所可是高齡社區的安心靠山！',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
      {
        key: 'd',
        label: '把人行道改成凹凸不平的石階，減少長輩出門',
        isCorrect: false,
        hint: '凹凸不平的台階容易讓長輩跌倒，應該反過來打造安全無障礙的環境才對喔！',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
    ],
    successSummary: '規劃貼心！高齡化社區需要更完善的長照據點、便利醫療與安全無障礙環境！',
    visual: { stationLabel: '社區長照需求板', trendKind: 'care' },
  },
  {
    id: 'soc_u2_s3_q07',
    signature: 'soc_u2_s3_q07',
    stageId: 'stage-3',
    badgeLabel: '少子化原因觀察',
    scenario: '小組討論「為什麼現在爸爸媽媽這一輩，常常比阿公阿嬤那一代生得少？」',
    prompt: '下列哪一項是最貼近現代家庭生活的合理原因？',
    options: [
      {
        key: 'a',
        label: '工作忙碌、照顧人力不足，加上育兒與生活花費考量',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '因為現代醫院不再幫新生兒提供健康檢查服務',
        isCorrect: false,
        hint: '現代醫療與產檢比以前更完善喔！想想雙薪家庭每天上班又帶小孩會遇到什麼實際困難。',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
      {
        key: 'c',
        label: '因為現在的家鄉規定每條街道只能有一位小孩',
        isCorrect: false,
        hint: '家鄉其實很歡迎新生命誕生，並沒有這種限制喔！再想想年輕家庭在生活上的壓力。',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
      {
        key: 'd',
        label: '因為現代小學不喜歡收學生，常常拒絕新生報名',
        isCorrect: false,
        hint: '學校都很期待孩子來讀書喔！從「工作時間、托育照顧、養育花費」方向再想想。',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
    ],
    successSummary: '理解生活脈絡！工作忙碌、托育照顧與育兒花費壓力，讓許多家庭在生養孩子時更審慎考量！',
    visual: { stationLabel: '現代家庭育兒心聲', trendKind: 'birthrate' },
  },
  {
    id: 'soc_u2_s3_q08',
    signature: 'soc_u2_s3_q08',
    stageId: 'stage-3',
    badgeLabel: '空教室空間活化',
    scenario: '偏鄉一所小學因為幼年人口減少，二樓有好幾間原本上課的教室空了下來。',
    prompt: '哪一種做法最能把這些空教室善加利用，同時回應家鄉的人口變化？',
    options: [
      {
        key: 'a',
        label: '改造成社區共讀站、長輩樂齡教室或親子活動空間',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '把門窗永遠鎖死堆滿廢棄雜物，再也不讓任何人靠近',
        isCorrect: false,
        hint: '把好好的空間堆滿雜物既可惜又不安全喔！想想社區裡的長輩和居民需要什麼共享空間。',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
      {
        key: 'c',
        label: '立刻把整間學校拆掉，讓剩下的孩子沒有地方讀書',
        isCorrect: false,
        hint: '剩下的孩子仍需要就近上學喔！善用多出來的空間反而能讓學校和社區更緊密連結。',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
      {
        key: 'd',
        label: '規定空教室只能給流浪貓住，不准社區舉辦任何學習活動',
        isCorrect: false,
        hint: '讓空教室變成社區大家都能一起學習交流的空間，更能發揮公共資源的價值喔！',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
    ],
    successSummary: '超棒的點子！把閒置教室改造成樂齡學習與共讀空間，能讓少子化校園變身全齡友善基地！',
    visual: { stationLabel: '校園空教室活化方案', trendKind: 'school' },
  },
  {
    id: 'soc_u2_s3_q09',
    signature: 'soc_u2_s3_q09',
    stageId: 'stage-3',
    badgeLabel: '偏鄉雙重現象',
    scenario: '小琪暑假回鄉下外婆家，發現白天巷口聊天的大多是阿公阿嬤，很少看到年輕上班族。',
    prompt: '這個鄉村日常景象，最可能由哪兩種現象一起造成？',
    options: [
      {
        key: 'a',
        label: '青壯年為了工作求學移出都市，加上原本長輩日漸高齡化',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '都市的上班族全都搬到這座鄉村上班，白天都在室內躲太陽',
        isCorrect: false,
        hint: '如果大量上班族移入鄉村，巷口商店和車站就會非常熱鬧喔！再結合移出與高齡化想想。',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
      {
        key: 'c',
        label: '鄉村規定只有六十歲以上的人才能走在巷子裡',
        isCorrect: false,
        hint: '當然沒有這種規定喔！想想年輕人平常大多搬去哪裡工作或讀書了。',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
      {
        key: 'd',
        label: '鄉村的新生兒人數暴增，但全都住在山洞裡',
        isCorrect: false,
        hint: '這和真實家鄉生活不符喔！從「年輕人移出」和「長輩留在家鄉」兩個線索一起推敲。',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
    ],
    successSummary: '連結得真好！青壯年移出加上高齡化，讓許多農村與偏鄉呈現長輩比例偏高的景象！',
    visual: { stationLabel: '鄉村世代剪影觀察', trendKind: 'aging' },
  },
  {
    id: 'soc_u2_s3_q10',
    signature: 'soc_u2_s3_q10',
    stageId: 'stage-3',
    badgeLabel: '產業人手挑戰',
    scenario: '鄉村老茶廠的阿公歎口氣說：「村子裡年輕人越來越少，採茶和製茶都快找不到人幫忙接班了！」',
    prompt: '阿公遇到的煩惱，反映出少子化與高齡化對家鄉帶來哪一項挑戰？',
    options: [
      {
        key: 'a',
        label: '未來能投入工作的青壯年人手變少，部分在地產業面臨缺工',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '家鄉的茶葉變得太好喝，導致全鎮居民不再喝水',
        isCorrect: false,
        hint: '阿公擔心的是「找不到人幫忙接班」，這和茶葉太好喝無關，而是和工作人手有關喔！',
        misconceptionTag: 'soc4b_u2_care_burden',
      },
      {
        key: 'c',
        label: '老年人口變多後，茶園就再也不需要澆水與照顧',
        isCorrect: false,
        hint: '農作與傳統產業仍然需要人力照料，想想年輕人減少對在地工作人手的影響！',
        misconceptionTag: 'soc4b_u2_care_burden',
      },
      {
        key: 'd',
        label: '因為幼年人口暴增，茶廠擠滿了來打工的小朋友',
        isCorrect: false,
        hint: '目前趨勢是幼年人口減少，而且小朋友應該專心就學而不是去茶廠打工喔！',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
    ],
    successSummary: '看懂深層影響！少子化與人口外移，不只影響家庭照顧，也會讓在地農產與傳統技藝面臨人力短缺！',
    visual: { stationLabel: '家鄉產業接班觀察', trendKind: 'care' },
  },
  {
    id: 'soc_u2_s3_q11',
    signature: 'soc_u2_s3_q11',
    stageId: 'stage-3',
    badgeLabel: '分辨雙趨勢名詞',
    scenario: '同學阿宏把課堂筆記寫混了，說：「高齡化就是小朋友越生越少，少子化就是阿公阿嬤越來越長壽。」',
    prompt: '你應該怎麼幫阿宏把這兩個詞的意思對調正確？',
    options: [
      {
        key: 'a',
        label: '少子化是指幼年人口減少，高齡化是指老年人口增加',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '阿宏寫得完全正確，兩個詞本來就是這個意思',
        isCorrect: false,
        hint: '仔細看「少子」的「子」和「高齡」的「齡」，阿宏剛好把兩個詞對應的族群說反了喔！',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
      {
        key: 'c',
        label: '少子化和高齡化意思一模一樣，都是指居民搬去外縣市',
        isCorrect: false,
        hint: '搬去外縣市是「移出」，而少子化和高齡化分別描述幼年與老年族群的人數趨勢喔！',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
      {
        key: 'd',
        label: '少子化是指老年人口減少，高齡化是指新生兒變多',
        isCorrect: false,
        hint: '別被繞暈了！記住「少子＝孩子少」、「高齡＝長輩多」，再對照看看哪個選項正確！',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
    ],
    successSummary: '超清楚！記住口訣「少子＝幼年孩子變少、高齡＝銀髮長輩變多」，永遠不會搞混！',
    visual: { stationLabel: '名詞對照觀察面板', trendKind: 'birthrate' },
  },
  {
    id: 'soc_u2_s3_q12',
    signature: 'soc_u2_s3_q12',
    stageId: 'stage-3',
    badgeLabel: '生活設施線索',
    scenario: '家鄉社區公園最近新裝了平緩扶手、放大字體的路線牌，活動中心也開了「銀髮養生料理班」。',
    prompt: '從社區這些貼心改變，最能推論當地正出現哪一種人口趨勢？',
    options: [
      {
        key: 'a',
        label: '老年人口越來越多，社區正積極營造高齡友善環境',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '社區裡的長輩全都搬走了，所以設施是要給小嬰兒用的',
        isCorrect: false,
        hint: '「放大字體路線牌」和「銀髮養生料理班」都是特別為長輩視力與健康設計的喔！',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
      {
        key: 'c',
        label: '因為公園沒人逛，里長隨便裝一些裝飾品打發時間',
        isCorrect: false,
        hint: '這些設計非常實用，正反映了社區裡越來越多長輩每天會來公園散步與學習！',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
      {
        key: 'd',
        label: '代表家鄉的新生兒人數今年增加了十倍',
        isCorrect: false,
        hint: '看看線索裡的關鍵字「平緩扶手、放大字體、銀髮料理班」，這對應的是哪一個年齡層？',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
    ],
    successSummary: '生活觀察力超強！從社區設施與課程的調整，就能直接看見家鄉高齡化的足跡！',
    visual: { stationLabel: '公園高齡友善線索', trendKind: 'aging' },
  },
  {
    id: 'soc_u2_s3_q13',
    signature: 'soc_u2_s3_q13',
    stageId: 'stage-3',
    badgeLabel: '雙趨勢疊加影響',
    scenario: '調度站長在黑板上畫出箭頭：左邊「新生兒變少」，右邊「銀髮長輩變多」。',
    prompt: '當少子化與高齡化「同時」發生時，為什麼未來的照顧問題更需要大家提早重視？',
    options: [
      {
        key: 'a',
        label: '需要照護的長輩越來越多，將來能分擔照顧的年輕人卻變少',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '因為小孩變少後，每個人都不會變老也不需要照顧',
        isCorrect: false,
        hint: '每個人都會慢慢變老喔！小孩變少只會讓未來接棒的年輕人手變得更緊繃。',
        misconceptionTag: 'soc4b_u2_care_burden',
      },
      {
        key: 'c',
        label: '因為兩股趨勢互相抵消後，醫院和長照中心就全都不需要了',
        isCorrect: false,
        hint: '少子化和高齡化並不會抵消，反而會讓未來的照顧需求更集中到較少的年輕人身上！',
        misconceptionTag: 'soc4b_u2_care_burden',
      },
      {
        key: 'd',
        label: '因為火車站會因此停開所有城鄉列車',
        isCorrect: false,
        hint: '把焦點放回「被照顧的人變多」和「幫忙照顧的人變少」之間的關係來想喔！',
        misconceptionTag: 'soc4b_u2_care_burden',
      },
    ],
    successSummary: '推理透徹！少子化遇上高齡化，讓青壯年的照顧壓力加倍，所以社區長照與育兒支持才這麼重要！',
    visual: { stationLabel: '雙趨勢交互影響板', trendKind: 'care' },
  },
  {
    id: 'soc_u2_s3_q14',
    signature: 'soc_u2_s3_q14',
    stageId: 'stage-3',
    badgeLabel: '社區現象判讀',
    scenario: '四年級學生分組走訪家鄉，想找出一組能同時看出「少子化」與「高齡化」的真實線索。',
    prompt: '下列哪一組調查紀錄最符合現在許多家鄉的人口趨勢？',
    options: [
      {
        key: 'a',
        label: '國小一年級班級數比十年前少，社區長輩共餐據點人數卻變多',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '國小因為學生太多每天擠爆操場，社區裡卻完全看不到長輩',
        isCorrect: false,
        hint: '這剛好和現在「少子化、高齡化」的趨勢完全相反喔！再找找哪一組紀錄符合現況。',
        misconceptionTag: 'soc4b_u2_low_birthrate',
      },
      {
        key: 'c',
        label: '家鄉的幼年、青壯年與老年人數連續一百年都沒有絲毫變化',
        isCorrect: false,
        hint: '家鄉的人口組成會隨醫療進步、生育觀念與工作遷移而持續改變喔！',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
      {
        key: 'd',
        label: '全鎮只有火車站長一個人住，其他居民全都是機器人',
        isCorrect: false,
        hint: '那比較像科幻故事囉！請選出貼近真實台灣家鄉校園與社區變化的紀錄。',
        misconceptionTag: 'soc4b_u2_aging_trend',
      },
    ],
    successSummary: '調查報告過關！新生班級減少對照長輩共餐人數增加，正是少子化與高齡化的真實寫照！',
    visual: { stationLabel: '家鄉雙趨勢田野紀錄', trendKind: 'school' },
  },
];

/* ============================================================================
 * 關卡 4 靜態題庫（2-2 友善家鄉與多元共融行動｜14 題，每輪抽 5 題）
 * ========================================================================== */

export const STAGE4_INCLUSIVE_POOL: readonly Social4bU2Stage4Question[] = [
  {
    id: 'soc_u2_s4_q01',
    signature: 'soc_u2_s4_q01',
    stageId: 'stage-4',
    badgeLabel: '無障礙通行',
    scenario: '家鄉街道有些地方高低不平，坐輪椅的阿公和推嬰兒車的媽媽每次經過都要繞好大一圈。',
    prompt: '想要打造對長輩和親子都友善的街道，最應該優先採取哪一項行動？',
    options: [
      {
        key: 'a',
        label: '整平人行道、設置無障礙斜坡並保持通道暢通',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '請長輩和媽媽以後都待在家裡不要出門散步',
        isCorrect: false,
        hint: '每位居民都有安心出門的權利喔！應該改善環境來配合人的需要，而不是限制大家出門。',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
      {
        key: 'c',
        label: '在人行道中間多蓋幾階高矮不一的裝飾石階',
        isCorrect: false,
        hint: '多設台階反而會讓輪椅、助行器和嬰兒車更難通過，甚至增加跌倒風險喔！',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
      {
        key: 'd',
        label: '把人行道全改成機車停車格，行人改走快車道',
        isCorrect: false,
        hint: '行人走到快車道非常危險！安全平坦、不被佔用的無障礙人行道才是友善家鄉的基礎。',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
    ],
    successSummary: '讚！平坦暢通的無障礙人行道與斜坡，不只幫助輪椅長輩，也讓推娃娃車的家長好安心！',
    visual: { stationLabel: '無障礙街道藍圖', actionKind: 'elderly' },
  },
  {
    id: 'soc_u2_s4_q02',
    signature: 'soc_u2_s4_q02',
    stageId: 'stage-4',
    badgeLabel: '社區共餐與長照',
    scenario: '許多偏鄉長輩的孩子在外縣市工作，阿嬤平常自己在家常常隨便吃一點剩菜，也沒人聊天。',
    prompt: '社區設立「銀髮共餐據點」與「長照關懷服務」，對阿嬤有什麼最大的幫助？',
    options: [
      {
        key: 'a',
        label: '吃得更營養健康，還能認識鄰居互動不孤單',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '讓阿嬤每天必須跑去外縣市才能吃到午飯',
        isCorrect: false,
        hint: '社區共餐據點就設在鄰近村里活動中心裡，目的是讓長輩就近安心用餐喔！',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
      {
        key: 'c',
        label: '規定長輩吃完飯後絕不能和任何鄰居說話',
        isCorrect: false,
        hint: '共餐據點除了提供營養餐點，很重要的價值就是讓長輩彼此陪伴聊天、活動筋骨！',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
      {
        key: 'd',
        label: '只幫長輩拍照打卡，但完全不提供餐點與照護',
        isCorrect: false,
        hint: '社區共餐與長照關懷是扎扎實實照顧長輩飲食、健康與日常陪伴的溫暖服務喔！',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
    ],
    successSummary: '好暖心！社區共餐與長照關懷據點，能守護長輩的健康飲食與開心社交生活！',
    visual: { stationLabel: '社區共餐長照據點', actionKind: 'elderly' },
  },
  {
    id: 'soc_u2_s4_q03',
    signature: 'soc_u2_s4_q03',
    stageId: 'stage-4',
    badgeLabel: '友善育兒支持',
    scenario: '一對年輕夫妻很喜歡住在原本的家鄉，卻擔心白天上班時沒有安心又負擔得起的地方照顧小寶寶。',
    prompt: '家鄉推動哪一項做法，最能減輕年輕家庭的育兒壓力？',
    options: [
      {
        key: 'a',
        label: '廣設平價優質托育與幼兒園，並規劃安全親子空間',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '請所有有小孩的家庭都搬去很遠的地方再回來',
        isCorrect: false,
        hint: '把年輕家庭往外推會讓家鄉少子化更嚴重喔！想想怎麼在本地幫父母分擔照顧壓力。',
        misconceptionTag: 'soc4b_u2_childcare_revival',
      },
      {
        key: 'c',
        label: '把社區裡的溜滑梯和親子圖書館全部改建成倉庫',
        isCorrect: false,
        hint: '減少親子友善空間反而會讓有小孩的家庭更不方便喔！想想他們最需要哪種支持。',
        misconceptionTag: 'soc4b_u2_childcare_revival',
      },
      {
        key: 'd',
        label: '要求剛滿一歲的小寶寶自己搭公車去公園玩',
        isCorrect: false,
        hint: '幼兒需要專業大人細心看顧喔！完善的托育與幼兒園服務才能讓上班父母放心。',
        misconceptionTag: 'soc4b_u2_childcare_revival',
      },
    ],
    successSummary: '說到心坎裡！平價優質的托育支持與安全親子空間，能讓年輕父母更安心在家鄉育兒！',
    visual: { stationLabel: '社區育兒托育藍圖', actionKind: 'childcare' },
  },
  {
    id: 'soc_u2_s4_q04',
    signature: 'soc_u2_s4_q04',
    stageId: 'stage-4',
    badgeLabel: '地方創生青年返鄉',
    scenario: '一座人口外移的稻米小鎮，結合老穀倉文創工坊、特色好米品牌與單車農村體驗，假日湧入滿滿活力。',
    prompt: '像這樣發展在地特色吸引年輕人回來打拚的做法，對家鄉有什麼正向影響？',
    options: [
      {
        key: 'a',
        label: '創造在地工作機會、吸引青年返鄉，為家鄉注入活力',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '讓小鎮原本的農業特色全部消失，大家都更想離開',
        isCorrect: false,
        hint: '老穀倉文創與特色好米正是發揚在地特色，讓傳統產業升級、更有吸引力喔！',
        misconceptionTag: 'soc4b_u2_childcare_revival',
      },
      {
        key: 'c',
        label: '只讓外地遊客拍照，卻不准在地年輕人參與工作',
        isCorrect: false,
        hint: '地方創生最重要的精神之一，就是創造在地就業與創業舞台，讓青年有機會留在家鄉！',
        misconceptionTag: 'soc4b_u2_childcare_revival',
      },
      {
        key: 'd',
        label: '會讓小鎮的交通立刻中斷，沒有人能搭車進出',
        isCorrect: false,
        hint: '發展特色產業與體驗反而能帶動人潮與地方發展喔！再想想它如何改善人口外移。',
        misconceptionTag: 'soc4b_u2_childcare_revival',
      },
    ],
    successSummary: '太棒了！結合在地文化與產業的地方創生，能創造工作機會、吸引青年返鄉活化家鄉！',
    visual: { stationLabel: '地方創生返鄉市集', actionKind: 'revival' },
  },
  {
    id: 'soc_u2_s4_q05',
    signature: 'soc_u2_s4_q05',
    stageId: 'stage-4',
    badgeLabel: '尊重多元新住民',
    scenario: '社區市集裡，來自印尼與越南的新住民媽媽端出香噴噴的家鄉春捲和香料飯，熱情邀請鄰居品嘗。',
    prompt: '面對來自不同國家的新住民夥伴，哪一種態度最符合多元共融的家鄉精神？',
    options: [
      {
        key: 'a',
        label: '友善交流、尊重並欣賞彼此的飲食、語言與文化',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '因為沒吃過這些料理，就嘲笑對方的食物味道奇怪',
        isCorrect: false,
        hint: '每個國家的料理都有獨特風味與故事，用好奇與尊重的心情認識彼此才會更友善喔！',
        misconceptionTag: 'soc4b_u2_multicultural_respect',
      },
      {
        key: 'c',
        label: '要求新住民搬來後必須忘記原本的母語和傳統節日',
        isCorrect: false,
        hint: '保留並分享不同文化能讓家鄉更豐富精彩，絕不需要強迫別人忘記原本的文化喔！',
        misconceptionTag: 'soc4b_u2_multicultural_respect',
      },
      {
        key: 'd',
        label: '不讓新住民參加社區市集與任何鄰里活動',
        isCorrect: false,
        hint: '新住民也是家鄉的一份子，歡迎大家一起參與才能建立溫暖包容的好鄰里！',
        misconceptionTag: 'soc4b_u2_multicultural_respect',
      },
    ],
    successSummary: '滿滿的尊重與包容！欣賞不同族群的文化特色，會讓我們的家鄉變得更多彩溫暖！',
    visual: { stationLabel: '多元文化共融廣場', actionKind: 'multicultural' },
  },
  {
    id: 'soc_u2_s4_q06',
    signature: 'soc_u2_s4_q06',
    stageId: 'stage-4',
    badgeLabel: '守護無障礙坡道',
    scenario: '放學經過車站廣場，你發現有幾輛腳踏車剛好橫停在無障礙斜坡入口，擋住了去路。',
    prompt: '身為友善家鄉小公民，對於「佔用無障礙坡道」這件事，哪一個想法最正確？',
    options: [
      {
        key: 'a',
        label: '坡道必須隨時保持暢通，讓輪椅長輩與嬰兒車安全通行',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '只要停不到十分鐘就沒關係，輪椅可以自己搬上台階',
        isCorrect: false,
        hint: '輪椅非常重，靠長輩自己搬上台階非常危險！就算短短幾分鐘也不能擋住無障礙坡道喔。',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
      {
        key: 'c',
        label: '斜坡本來就是特別設計給大家當作腳踏車專屬停車場的',
        isCorrect: false,
        hint: '腳踏車應該停在專用停車架，無障礙斜坡是留給行動不便者與推車族安全通行的喔！',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
      {
        key: 'd',
        label: '只有醫院裡面才需要無障礙坡道，車站廣場不需要',
        isCorrect: false,
        hint: '車站、公園、學校和街道每天都有長輩與親子經過，處處都需要暢通的無障礙環境！',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
    ],
    successSummary: '超有同理心！隨手把車停進停車格、保持無障礙坡道暢通，就是最棒的日常友善行動！',
    visual: { stationLabel: '車站廣場無障礙檢核', actionKind: 'elderly' },
  },
  {
    id: 'soc_u2_s4_q07',
    signature: 'soc_u2_s4_q07',
    stageId: 'stage-4',
    badgeLabel: '世代共學共好',
    scenario: '家鄉圖書館邀請退休的阿公阿嬤擔任「在地故事志工」，每週末講家鄉老火車與古早童玩故事給小朋友聽。',
    prompt: '這樣讓銀髮長輩發揮專長參與社區，有什麼正向意義？',
    options: [
      {
        key: 'a',
        label: '長輩能展現經驗獲得成就感，也拉近老少世代的距離',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '長輩退休後應該只看電視，不適合分享生活經驗',
        isCorrect: false,
        hint: '長輩擁有滿滿的人生智慧與故事，適度參與志工與社團反而能讓身心更健康有活力喔！',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
      {
        key: 'c',
        label: '小學生聽古早故事會浪費時間，不需要認識家鄉歷史',
        isCorrect: false,
        hint: '聽阿公阿嬤說家鄉故事，能讓我們更了解家鄉的過去，還能學會關心與尊重長輩喔！',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
      {
        key: 'd',
        label: '這會讓圖書館以後不准年輕人借書閱讀',
        isCorrect: false,
        hint: '世代共學是讓小朋友、大人與長輩一起在社區交流成長，大家都能受惠！',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
    ],
    successSummary: '暖心滿分！鼓勵長輩參與志工與學習，不只活躍老化，還能讓珍貴的家鄉記憶代代相傳！',
    visual: { stationLabel: '世代故事共學館', actionKind: 'elderly' },
  },
  {
    id: 'soc_u2_s4_q08',
    signature: 'soc_u2_s4_q08',
    stageId: 'stage-4',
    badgeLabel: '新住民的貢獻',
    scenario: '在我們家鄉裡，許多新住民朋友投入餐飲、照顧長輩、學校母語教學與社區志工等工作。',
    prompt: '這說明了新住民夥伴對我們的家鄉帶來什麼重要的價值？',
    options: [
      {
        key: 'a',
        label: '帶來多元文化與工作人力，一起投入建設更美好的家鄉',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '新住民只會來短期觀光，從來不會參與家鄉生活',
        isCorrect: false,
        hint: '許多新住民在家鄉成家立業、工作並當志工，早就是家鄉不可或缺的好夥伴喔！',
        misconceptionTag: 'soc4b_u2_multicultural_respect',
      },
      {
        key: 'c',
        label: '新住民的語言與文化會害家鄉原本的傳統消失',
        isCorrect: false,
        hint: '多元文化可以彼此欣賞、互相豐富，並不會互相消滅喔！',
        misconceptionTag: 'soc4b_u2_multicultural_respect',
      },
      {
        key: 'd',
        label: '因為來自不同國家，所以不算社區大家庭的一員',
        isCorrect: false,
        hint: '只要一起生活、共同愛護這片土地，無論來自哪裡都是家鄉大家庭的一份子！',
        misconceptionTag: 'soc4b_u2_multicultural_respect',
      },
    ],
    successSummary: '說得真好！來自不同縣市與國家的新住民都是家鄉夥伴，一起讓社會更有活力與溫度！',
    visual: { stationLabel: '社區多元夥伴牆', actionKind: 'multicultural' },
  },
  {
    id: 'soc_u2_s4_q09',
    signature: 'soc_u2_s4_q09',
    stageId: 'stage-4',
    badgeLabel: '偏鄉交通醫療',
    scenario: '山區村落有幾位獨居阿公阿嬤需要定期去鎮上醫院拿藥，但公車班次很少、路途遙遠。',
    prompt: '面對偏鄉長輩就醫不便的難題，哪一項社區對策最貼心實用？',
    options: [
      {
        key: 'a',
        label: '安排社區就醫接駁專車、巡迴醫療或居家關懷訪視',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '叫行動不便的阿公阿嬤每天走三小時山路去拿藥',
        isCorrect: false,
        hint: '讓長輩走三小時山路既辛苦又危險，應該靠接駁服務或把醫療送進社區來幫忙！',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
      {
        key: 'c',
        label: '減少僅存的公車班次，讓山區交通更安靜',
        isCorrect: false,
        hint: '減少班次會讓偏鄉長輩出門看醫生與採買更困難喔！想想怎麼縮短就醫距離。',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
      {
        key: 'd',
        label: '請長輩不舒服時自己忍耐就好，不需要看醫生',
        isCorrect: false,
        hint: '長輩的健康照護非常重要，絕不能生病不就醫喔！想想有哪些主動送到家的醫療幫忙。',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
    ],
    successSummary: '貼心又實際！巡迴醫療、居家照護與就醫接駁車，能幫偏鄉長輩克服交通距離！',
    visual: { stationLabel: '偏鄉巡迴醫療專車', actionKind: 'elderly' },
  },
  {
    id: 'soc_u2_s4_q10',
    signature: 'soc_u2_s4_q10',
    stageId: 'stage-4',
    badgeLabel: '留住青年好點子',
    scenario: '靠海的漁村想減少青壯年持續移出，村長邀請大家集思廣益，想想怎麼讓年輕人願意留下來發展。',
    prompt: '下列哪一項建議最有機會吸引青年返鄉、活絡漁村？',
    options: [
      {
        key: 'a',
        label: '發展特色漁產加工品牌與海洋生態體驗，創造在地工作',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '禁止村裡的年輕人使用網路，也不准外地人來認識漁村',
        isCorrect: false,
        hint: '封閉對外聯繫反而會讓在地好物賣不出去，更難創造新的工作機會喔！',
        misconceptionTag: 'soc4b_u2_childcare_revival',
      },
      {
        key: 'c',
        label: '把漁港特色小店全關門，讓漁村晚上完全沒有燈光',
        isCorrect: false,
        hint: '少了工作機會與生活機能，年輕人就更不容易留在家鄉發展囉！',
        misconceptionTag: 'soc4b_u2_childcare_revival',
      },
      {
        key: 'd',
        label: '取消漁村聯外公車，讓大家出不去就自然留下來',
        isCorrect: false,
        hint: '不方便的生活環境留不住人，唯有創造好工作與宜居環境才能讓人心甘情願留下來！',
        misconceptionTag: 'soc4b_u2_childcare_revival',
      },
    ],
    successSummary: '創意與務實兼具！結合地方特色發展品牌與體驗經濟，正是地方創生吸引青年的好方法！',
    visual: { stationLabel: '漁村創生轉型藍圖', actionKind: 'revival' },
  },
  {
    id: 'soc_u2_s4_q11',
    signature: 'soc_u2_s4_q11',
    stageId: 'stage-4',
    badgeLabel: '多語友善環境',
    scenario: '調度站在車站公告欄與社區防災傳單上，除了中文之外，也貼心加上東南亞與多國語言說明。',
    prompt: '在公共場所提供多國語言的友善資訊，最主要的目的為何？',
    options: [
      {
        key: 'a',
        label: '協助不同母語的新住民看懂生活資訊，感到被尊重與歡迎',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '只是為了把公告欄貼滿文字，讓字體變得越小越好',
        isCorrect: false,
        hint: '公共資訊應該清楚好讀，加上多語說明是為了服務更多來自不同國家的新住民鄰居喔！',
        misconceptionTag: 'soc4b_u2_multicultural_respect',
      },
      {
        key: 'c',
        label: '為了考倒本地小學生，讓大家看不懂公告寫什麼',
        isCorrect: false,
        hint: '公告仍保有清楚的中文，多語版本是為了讓母語不同的朋友也能安心掌握訊息喔！',
        misconceptionTag: 'soc4b_u2_multicultural_respect',
      },
      {
        key: 'd',
        label: '用來區分外地人與本地人，限制大家使用不同出口',
        isCorrect: false,
        hint: '多語資訊不是要製造隔閡，而是為了打破語言障礙、增進平等友善！',
        misconceptionTag: 'soc4b_u2_multicultural_respect',
      },
    ],
    successSummary: '看見細微體貼！多語友善資訊能降低生活不便，讓每位新住民朋友感受家鄉的溫暖歡迎！',
    visual: { stationLabel: '車站多語友善告示', actionKind: 'multicultural' },
  },
  {
    id: 'soc_u2_s4_q12',
    signature: 'soc_u2_s4_q12',
    stageId: 'stage-4',
    badgeLabel: '小學生友善行動',
    scenario: '面對家鄉高齡化與多元共融的趨勢，四年級的小晴想知道：「我還是小學生，現在能做什麼？」',
    prompt: '下列哪一項是小學生在日常生活中就能立刻實踐的友善行動？',
    options: [
      {
        key: 'a',
        label: '搭車主動禮讓長輩與孕婦、多陪阿公阿嬤聊天並友善對待新住民同學',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '覺得人口問題全是大人和政府的事，自己完全不用關心',
        isCorrect: false,
        hint: '打造友善家鄉需要每個年齡層一起出力，小朋友的一個禮讓與微笑就能帶來好多溫暖！',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
      {
        key: 'c',
        label: '在公車上故意佔兩個座位放書包，假裝沒看到站著的長輩',
        isCorrect: false,
        hint: '把書包抱在腿上、主動讓座給需要的長輩，才是體貼有禮貌的小公民喔！',
        misconceptionTag: 'soc4b_u2_elderly_friendly',
      },
      {
        key: 'd',
        label: '分組報告時刻意排擠口音和自己不一樣的同學',
        isCorrect: false,
        hint: '尊重不同口音與背景、互相合作傾聽，才能營造溫暖共融的班級與家鄉！',
        misconceptionTag: 'soc4b_u2_multicultural_respect',
      },
    ],
    successSummary: '你就是最棒的小公民！從讓座、陪伴長輩到友善接納同學，每天都能讓家鄉更溫暖！',
    visual: { stationLabel: '小公民暖心日常牆', actionKind: 'multicultural' },
  },
  {
    id: 'soc_u2_s4_q13',
    signature: 'soc_u2_s4_q13',
    stageId: 'stage-4',
    badgeLabel: '親子友善環境',
    scenario: '新搬來的陳爸爸說：「如果社區裡有乾淨的哺乳室、安全公園和放學課後照顧班，帶小孩會安心好多！」',
    prompt: '陳爸爸的心聲，最能說明友善家鄉應該重視哪一項規劃？',
    options: [
      {
        key: 'a',
        label: '營造完善的育兒與親子友善設施，支持年輕家庭安心生活',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '車站與社區只要能停汽車就好，不需要任何親子設施',
        isCorrect: false,
        hint: '哺乳室、安全公園和課後照顧班，都是讓爸爸媽媽帶孩子出門與上班更安心的關鍵設施！',
        misconceptionTag: 'soc4b_u2_childcare_revival',
      },
      {
        key: 'c',
        label: '有小孩的家庭不該出門搭車，所以車站不需要設哺乳室',
        isCorrect: false,
        hint: '友善的公共設施能鼓勵家庭快樂出遊與定居，是減輕育兒壓力的重要一步喔！',
        misconceptionTag: 'soc4b_u2_childcare_revival',
      },
      {
        key: 'd',
        label: '只要取消所有假日公園開放時間，就能解決少子化',
        isCorrect: false,
        hint: '開放安全好玩又便利的親子空間，才是讓家庭喜歡留在家鄉的好方法喔！',
        misconceptionTag: 'soc4b_u2_childcare_revival',
      },
    ],
    successSummary: '答對了！從哺乳室、安全公園到安心托育，都是支持年輕家庭生養孩子的重要拼圖！',
    visual: { stationLabel: '親子友善社區公園', actionKind: 'childcare' },
  },
  {
    id: 'soc_u2_s4_q14',
    signature: 'soc_u2_s4_q14',
    stageId: 'stage-4',
    badgeLabel: '宜居家鄉全藍圖',
    scenario: '環島鐵道調度站要票選「最理想的家鄉未來藍圖」，希望長輩、年輕人、孩子與新住民都能幸福生活。',
    prompt: '下列哪一份藍圖最完整展現了「友善家鄉與多元共融」的理念？',
    options: [
      {
        key: 'a',
        label: '完善長照無障礙、支持育兒與青年創生，並包容尊重多元文化',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '只照顧單一族群，其他年齡與外地搬來的居民都自行想辦法',
        isCorrect: false,
        hint: '友善家鄉不是只顧某一群人，而是讓幼年、青壯年、長輩和新住民都能一起安居樂業！',
        misconceptionTag: 'soc4b_u2_multicultural_respect',
      },
      {
        key: 'c',
        label: '拒絕外地朋友與新住民移入，也停止改善社區老舊步道',
        isCorrect: false,
        hint: '封閉排外和不修繕無障礙環境，會讓家鄉越來越缺乏活力也不便利喔！',
        misconceptionTag: 'soc4b_u2_multicultural_respect',
      },
      {
        key: 'd',
        label: '把農田、公園和托育中心全部拆光，只留下一座無人倉庫',
        isCorrect: false,
        hint: '宜居的家鄉需要綠地、照護、工作機會與多元文化交流，缺一不可喔！',
        misconceptionTag: 'soc4b_u2_childcare_revival',
      },
    ],
    successSummary: '滿分總藍圖！照顧長輩、支持育兒創生加上多元共融，就能打造人人喜愛的溫暖家鄉！',
    visual: { stationLabel: '友善共融總藍圖', actionKind: 'revival' },
  },
];

/* ============================================================================
 * 關卡 5 靜態題庫：8 組因果骨牌（抽 2）＋ 8 組雙見證矛盾法庭（抽 2）
 * ========================================================================== */

export interface Stage5DominoTemplate {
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

export const STAGE5_DOMINO_TEMPLATES: readonly Stage5DominoTemplate[] = [
  {
    templateId: 'soc_u2_dom_01',
    chainBadge: '城鄉因果骨牌',
    chainTitle: '平原都市人口聚集鏈',
    orderedSteps: [
      { id: 's1', tag: '地形', text: '平原地勢平坦開闊，且多條鐵公路在此交會' },
      { id: 's2', tag: '產業', text: '吸引許多工廠、公司與商店街陸續進駐聚集' },
      { id: 's3', tag: '機能', text: '帶來豐富的就業機會與便利的就學醫療機能' },
      { id: 's4', tag: '人口', text: '越來越多居民移入定居，形成熱鬧密集都市' },
    ],
    slotHints: [
      '先找出最源頭的自然地形與交通優勢，才讓後面商店與人潮願意來！',
      '地形平坦且交通便利後，接下來哪一種產業建設會率先進駐？',
      '工廠與商店進駐之後，能為大家提供什麼吸引人的生活條件？',
      '就業與生活機能都齊全了，最後帶來什麼樣的人口變化景象？',
    ],
    summaryText: '平原地勢平坦又交通便利，帶動工商業與生活機能發展，因此吸引大量居民移入形成密集都市！',
  },
  {
    templateId: 'soc_u2_dom_02',
    chainBadge: '照護因果骨牌',
    chainTitle: '偏鄉銀髮關懷照護鏈',
    orderedSteps: [
      { id: 's1', tag: '遷移', text: '年輕人為求學與工作陸續移出偏鄉前往都市' },
      { id: 's2', tag: '趨勢', text: '留在鄉村生活的銀髮長輩比例逐漸提高' },
      { id: 's3', tag: '需求', text: '社區長輩的日常照護、用餐與就醫陪伴需求增加' },
      { id: 's4', tag: '行動', text: '在地推動社區共餐據點與長照醫療關懷服務' },
    ],
    slotHints: [
      '先找出是哪一股人口遷移變化，讓偏鄉的年輕人手開始變少？',
      '年輕人陸續搬往都市後，留在鄉村裡的人口組成出現了什麼趨勢？',
      '村裡長輩比例變高後，日常生活會浮現什麼樣的實際需求？',
      '為了回應長輩的照護需求，社區最後採取了哪一項溫暖對策？',
    ],
    summaryText: '面對青壯年外移與鄉村高齡化，推動社區共餐與長照醫療關懷能穩穩接住長輩的生活需求！',
  },
  {
    templateId: 'soc_u2_dom_03',
    chainBadge: '山城因果骨牌',
    chainTitle: '瑞芳九份礦區變遷鏈',
    orderedSteps: [
      { id: 's1', tag: '資源', text: '早期新北瑞芳九份山區發現蘊藏金礦與煤礦' },
      { id: 's2', tag: '聚落', text: '大量採礦工人與家屬移入山坡形成繁華山城' },
      { id: 's3', tag: '產業', text: '後來礦產漸漸枯竭停採，在地工作機會大幅減少' },
      { id: 's4', tag: '轉型', text: '居民陸續外移後，近年靠特色觀光與老街再創活力' },
    ],
    slotHints: [
      '整段故事要從山區最初發現了什麼珍貴自然資源開始喔！',
      '發現礦產資源並開採後，山坡聚落先迎來了哪一種熱鬧景象？',
      '繁華之後，發生了什麼產業變化讓原本的採礦工作做不下去？',
      '工作減少造成人口外移後，山城最後怎麼重新找到新風貌？',
    ],
    summaryText: '瑞芳九份從採礦聚居、礦竭外移到觀光轉型，清楚展現自然資源與產業如何牽動人口變化！',
  },
  {
    templateId: 'soc_u2_dom_04',
    chainBadge: '校園因果骨牌',
    chainTitle: '少子化校園空間活化鏈',
    orderedSteps: [
      { id: 's1', tag: '生活', text: '現代家庭考量工作忙碌與育兒花費，生得比過去少' },
      { id: 's2', tag: '趨勢', text: '家鄉出生人數變少，幼年人口比例逐漸下降' },
      { id: 's3', tag: '校園', text: '偏鄉國小入學新生減少，班級縮減並多出空教室' },
      { id: 's4', tag: '空間', text: '學校與社區合作把空教室改造成共讀與樂齡空間' },
    ],
    slotHints: [
      '先找出現代家庭面對生活與工作時，造成生育意願改變的源頭！',
      '每個家庭生得比較少之後，家鄉的幼年人口出現什麼趨勢？',
      '幼年人口變少，直接對社區裡的國小教室帶來什麼改變？',
      '面對多出來的空教室，學校和社區最後做出哪種善用對策？',
    ],
    summaryText: '少子化使偏鄉學校班級減少，把空教室改造成社區共讀與樂齡空間，就能讓校園繼續發光！',
  },
  {
    templateId: 'soc_u2_dom_05',
    chainBadge: '友善因果骨牌',
    chainTitle: '高齡友善無障礙街道鏈',
    orderedSteps: [
      { id: 's1', tag: '醫療', text: '醫療衛生進步與營養改善，讓家鄉長輩更加長壽' },
      { id: 's2', tag: '需求', text: '社區老年人口增加，許多長輩需要助行器或輪椅代步' },
      { id: 's3', tag: '檢視', text: '社區居民一起走訪街道，找平高低落差並移除障礙' },
      { id: 's4', tag: '空間', text: '完工後的無障礙人行道讓長輩與親子都能安心散步' },
    ],
    slotHints: [
      '先找出是什麼條件進步，讓家鄉裡的長輩越來越長壽？',
      '長輩人口變多之後，外出散步和就醫時浮現什麼通行需求？',
      '發現街道通行不便後，社區先展開了哪一項實際檢視與整修？',
      '改善完工後，家鄉街道最後呈現出什麼友善美好的景象？',
    ],
    summaryText: '因應高齡化需求，一起檢視並整平街道障礙，就能打造讓長輩與嬰兒車都安心的友善家鄉！',
  },
  {
    templateId: 'soc_u2_dom_06',
    chainBadge: '創生因果骨牌',
    chainTitle: '地方創生吸引青年返鄉鏈',
    orderedSteps: [
      { id: 's1', tag: '現況', text: '偏鄉小鎮面臨年輕人口持續移出與農產銷售困難' },
      { id: 's2', tag: '創意', text: '在地夥伴結合老街故事、特色農產與手作體驗創新' },
      { id: 's3', tag: '產業', text: '特色品牌與生態旅遊打出名氣，增加在地就業收入' },
      { id: 's4', tag: '人口', text: '吸引青年返鄉創業定居，為家鄉重新注入滿滿活力' },
    ],
    slotHints: [
      '先找出偏鄉小鎮一開始遇到了什麼人口與產業難題！',
      '面對困境，在地夥伴先用什麼創意把特色農產與文化結合起來？',
      '創意特色推出並受到喜愛後，對在地的收入與工作機會帶來什麼幫助？',
      '有了穩定的在地工作機會，最後帶來哪一種令人開心的人口變化？',
    ],
    summaryText: '地方創生把家鄉特色變成在地工作機會，能吸引年輕人返鄉定居，讓城鄉重新充滿生命力！',
  },
  {
    templateId: 'soc_u2_dom_07',
    chainBadge: '育兒因果骨牌',
    chainTitle: '友善托育支持年輕家庭鏈',
    orderedSteps: [
      { id: 's1', tag: '心聲', text: '雙薪年輕夫妻煩惱上班期間缺乏安心平價的托育幫手' },
      { id: 's2', tag: '建設', text: '家鄉在車站與社區周邊增設平價托育與親子友善館' },
      { id: 's3', tag: '生活', text: '大大減輕年輕父母的接送通勤與日常育兒照顧壓力' },
      { id: 's4', tag: '願景', text: '讓更多年輕家庭願意留在家鄉成家並安心生養孩子' },
    ],
    slotHints: [
      '先找出年輕父母在生活與工作間，最先遇到哪一個育兒煩惱？',
      '為了回應父母的托育煩惱，家鄉先投入了哪一項貼心建設？',
      '社區有了就近又平價的托育後，對父母的日常壓力產生什麼改變？',
      '育兒壓力減輕後，最後對家鄉的年輕家庭帶來什麼正向願景？',
    ],
    summaryText: '完善的托育與親子支持能減輕年輕家庭壓力，是打造宜居家鄉、回應少子化的重要力量！',
  },
  {
    templateId: 'soc_u2_dom_08',
    chainBadge: '共融因果骨牌',
    chainTitle: '多元文化溫暖家鄉鏈',
    orderedSteps: [
      { id: 's1', tag: '遷移', text: '來自不同縣市與國家的新住民移入家鄉共同生活' },
      { id: 's2', tag: '交流', text: '社區定期舉辦多元美食市集、母語故事與節慶體驗' },
      { id: 's3', tag: '理解', text: '鄰居彼此認識不同飲食習俗，學會欣賞與尊重差異' },
      { id: 's4', tag: '共融', text: '不同族群攜手當志工與夥伴，共創有溫度的友善家鄉' },
    ],
    slotHints: [
      '先找出是哪一股人口移入，讓家鄉裡匯聚了不同文化背景的新鄰居？',
      '新鄰居加入社區後，大家舉辦了什麼活動來拉近彼此距離？',
      '透過美食與故事交流，鄰居們在心態上產生了什麼美好的改變？',
      '彼此尊重理解之後，大家最後一起為家鄉創造了什麼溫暖成果？',
    ],
    summaryText: '透過文化交流與彼此尊重，來自不同背景的新住民與在地居民能攜手打造更溫暖的多元家鄉！',
  },
];

export interface Stage5CourtTemplate<TWorld = Record<string, unknown>> {
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  rawClues: readonly [
    { id: string; text: string; satisfies: (w: TWorld) => boolean },
    { id: string; text: string; satisfies: (w: TWorld) => boolean },
    { id: string; text: string; satisfies: (w: TWorld) => boolean },
    { id: string; text: string; satisfies: (w: TWorld) => boolean },
  ];
  conflictPair: [string, string];
  rawReasons: readonly [ContradictionReason, ContradictionReason, ContradictionReason];
  resolutionSummary: string;
  worldWithFirst: TWorld;
  worldWithSecond: TWorld;
  sampleWorlds: readonly TWorld[];
}

type CourtBoolWorld = Record<string, boolean>;

function buildBoolWorlds(keys: readonly string[]): CourtBoolWorld[] {
  const results: CourtBoolWorld[] = [];
  const total = 1 << keys.length;
  for (let mask = 0; mask < total; mask += 1) {
    const obj: CourtBoolWorld = {};
    keys.forEach((k, idx) => {
      obj[k] = Boolean((mask >> idx) & 1);
    });
    results.push(obj);
  }
  return results;
}

const COURT_TEMPLATE_1: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'soc_u2_court_01',
  caseBadge: '調度矛盾法庭',
  caseTitle: '高山與平原人口疏密案',
  rawClues: [
    {
      id: 'c1',
      text: '地勢平坦開闊的平原與盆地開發容易、交通便利，人口較密集。',
      satisfies: (w) => Boolean(w.plainMoreDense),
    },
    {
      id: 'c2',
      text: '地勢起伏越大的高山建築越容易，所以聚集的人口最多。',
      satisfies: (w) => !w.plainMoreDense,
    },
    {
      id: 'c3',
      text: '環島鐵道主幹線大多沿著地勢較平緩的平原與河谷鋪設。',
      satisfies: (w) => Boolean(w.railOnFlat),
    },
    {
      id: 'c4',
      text: '車站周邊常設有公車轉乘站與便利商店，方便居民往返。',
      satisfies: (w) => Boolean(w.stationHasBus),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '平坦的平原盆地才容易開發、人口密集，陡峭高山建築受限人口較稀疏，兩句互相矛盾！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '火車鐵道絕對不能鋪設在平原上，所以主幹線那句才打架。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '車站旁邊不可能有公車轉乘站與商店，所以那句不合理。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '平原與盆地平坦易開發、人口密集；高山起伏大開發受限、人口較稀疏，兩句無法並存！',
  worldWithFirst: { plainMoreDense: true, railOnFlat: true, stationHasBus: true },
  worldWithSecond: { plainMoreDense: false, railOnFlat: true, stationHasBus: true },
  sampleWorlds: buildBoolWorlds(['plainMoreDense', 'railOnFlat', 'stationHasBus']),
};

const COURT_TEMPLATE_2: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'soc_u2_court_02',
  caseBadge: '調度矛盾法庭',
  caseTitle: '高齡化照顧負擔爭議案',
  rawClues: [
    {
      id: 'c1',
      text: '當家鄉老年人口快速增加時，未來青壯年的照顧負擔會加重。',
      satisfies: (w) => Boolean(w.burdenIncreases),
    },
    {
      id: 'c2',
      text: '當家鄉老年人口快速增加時，未來青壯年的照顧負擔會越來越輕鬆。',
      satisfies: (w) => !w.burdenIncreases,
    },
    {
      id: 'c3',
      text: '因為醫療衛生進步與營養改善，現代人們的平均壽命比過去長。',
      satisfies: (w) => Boolean(w.longerLife),
    },
    {
      id: 'c4',
      text: '社區成立銀髮共餐據點與日間照顧中心，協助分擔家庭照護。',
      satisfies: (w) => Boolean(w.communityCare),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '老年人口增加時，需要照顧的長輩變多，青壯年負擔會加重而不是變輕鬆，兩句矛盾！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '醫療進步不會讓人們活得更久，所以平均壽命延長那句打架。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '社區不可以成立銀髮共餐據點，所以長照據點那句不成立。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '高齡化加上少子化會讓未來青壯年的照顧負擔加重，絕不可能反而越來越輕鬆！',
  worldWithFirst: { burdenIncreases: true, longerLife: true, communityCare: true },
  worldWithSecond: { burdenIncreases: false, longerLife: true, communityCare: true },
  sampleWorlds: buildBoolWorlds(['burdenIncreases', 'longerLife', 'communityCare']),
};

const COURT_TEMPLATE_3: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'soc_u2_court_03',
  caseBadge: '調度矛盾法庭',
  caseTitle: '漁村青年搬進都市方向案',
  rawClues: [
    {
      id: 'c1',
      text: '漁村青年搬去都市定居工作，對原本的漁村來說屬於「移出」。',
      satisfies: (w) => Boolean(w.isEmigrationForVillage),
    },
    {
      id: 'c2',
      text: '漁村青年搬去都市定居工作，讓原本的漁村因為「移入」而人口大增。',
      satisfies: (w) => !w.isEmigrationForVillage,
    },
    {
      id: 'c3',
      text: '許多人決定遷移時，會考量工作機會、就學與便利交通等因素。',
      satisfies: (w) => Boolean(w.considersJobs),
    },
    {
      id: 'c4',
      text: '這班城鄉列車連結了海邊漁村小站與平原都市轉運大站。',
      satisfies: (w) => Boolean(w.connectsStations),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '居民搬離漁村對原本漁村是「移出」（人口減少），不可能同時算漁村的「移入」！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '人們搬家完全不會考慮工作機會與交通，所以那句才是錯的。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '城鄉列車不能同時停靠漁村小站和都市大站，所以路線那句矛盾。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '離開漁村搬到都市定居，對原本的漁村是「移出」（減少），對都市才是「移入」（增加）！',
  worldWithFirst: { isEmigrationForVillage: true, considersJobs: true, connectsStations: true },
  worldWithSecond: { isEmigrationForVillage: false, considersJobs: true, connectsStations: true },
  sampleWorlds: buildBoolWorlds(['isEmigrationForVillage', 'considersJobs', 'connectsStations']),
};

const COURT_TEMPLATE_4: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'soc_u2_court_04',
  caseBadge: '調度矛盾法庭',
  caseTitle: '週末搭車旅遊算遷移嗎案',
  rawClues: [
    {
      id: 'c1',
      text: '週末搭火車去外縣市玩兩天就回家，只是短期旅遊不算人口遷移。',
      satisfies: (w) => !w.tripIsMigration,
    },
    {
      id: 'c2',
      text: '週末搭火車去外縣市玩兩天就回家，也算正式移入並增加當地人口數。',
      satisfies: (w) => Boolean(w.tripIsMigration),
    },
    {
      id: 'c3',
      text: '影響家鄉總人口數的四股力量包含出生、死亡、移入與移出。',
      satisfies: (w) => Boolean(w.fourForces),
    },
    {
      id: 'c4',
      text: '假日許多親子家庭喜歡搭環島列車走訪不同家鄉的老街與景點。',
      satisfies: (w) => Boolean(w.familiesTravel),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '短期旅遊沒有改變居住地不算人口遷移，不可能同時又算正式移入，兩句衝突！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '出生和死亡不會影響家鄉人口數，所以四股力量那句不成立。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '假日親子家庭不能搭火車去別的縣市逛老街，所以那句矛盾。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '短期出遊往返沒有改變居住地，並不算人口移入或移出，兩張說法互相矛盾！',
  worldWithFirst: { tripIsMigration: false, fourForces: true, familiesTravel: true },
  worldWithSecond: { tripIsMigration: true, fourForces: true, familiesTravel: true },
  sampleWorlds: buildBoolWorlds(['tripIsMigration', 'fourForces', 'familiesTravel']),
};

const COURT_TEMPLATE_5: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'soc_u2_court_05',
  caseBadge: '調度矛盾法庭',
  caseTitle: '早期九份山城聚集真相案',
  rawClues: [
    {
      id: 'c1',
      text: '早期九份雖位在山坡丘陵，但因開採金礦煤礦吸引大批居民移入聚集。',
      satisfies: (w) => Boolean(w.miningAttracted),
    },
    {
      id: 'c2',
      text: '九份歷史上從未開採任何礦產，早期一直完全沒有人移入居住。',
      satisfies: (w) => !w.miningAttracted,
    },
    {
      id: 'c3',
      text: '除了地形高低之外，自然資源與工作機會也會影響聚落人口分布。',
      satisfies: (w) => Boolean(w.resourcesMatter),
    },
    {
      id: 'c4',
      text: '現在的九份山城保留許多階梯老街與礦業故事館供民眾參觀。',
      satisfies: (w) => Boolean(w.heritageTourism),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '早期新北瑞芳九份正是因採金礦煤礦而聚集大批人口，與「從未採礦無人居住」矛盾！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '自然資源和工作機會完全不會影響人們住在哪裡，所以那句打架。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '現在的九份已經沒有任何老街與礦業故事館，所以那句不成立。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '早期瑞芳九份因採金礦與煤礦吸引許多人移入聚集，自然資源對人口分布有真實影響！',
  worldWithFirst: { miningAttracted: true, resourcesMatter: true, heritageTourism: true },
  worldWithSecond: { miningAttracted: false, resourcesMatter: true, heritageTourism: true },
  sampleWorlds: buildBoolWorlds(['miningAttracted', 'resourcesMatter', 'heritageTourism']),
};

const COURT_TEMPLATE_6: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'soc_u2_court_06',
  caseBadge: '調度矛盾法庭',
  caseTitle: '少子化與偏鄉小學班級案',
  rawClues: [
    {
      id: 'c1',
      text: '家鄉幼年人口持續減少（少子化），使部分偏鄉國小面臨班級數縮減。',
      satisfies: (w) => Boolean(w.fewerClasses),
    },
    {
      id: 'c2',
      text: '家鄉幼年人口持續減少（少子化），反而讓每所偏鄉小學學生暴增十倍。',
      satisfies: (w) => !w.fewerClasses,
    },
    {
      id: 'c3',
      text: '部分學校把閒置的空教室改造成社區共讀站與樂齡學習空間。',
      satisfies: (w) => Boolean(w.reuseClassrooms),
    },
    {
      id: 'c4',
      text: '家鄉推動平價托育與親子友善環境，希望減輕年輕家庭育兒壓力。',
      satisfies: (w) => Boolean(w.childcareSupport),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '幼年人口減少會讓入學新生變少、班級縮減，不可能同時讓偏鄉學生暴增十倍！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '空教室絕對不可以改成社區共讀站，所以空間活化那句打架。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '托育支持對年輕家庭完全沒有幫助，所以育兒支持那句矛盾。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '少子化代表幼年人口減少，會讓部分偏鄉學校班級縮減，絕不會使學生人數暴增！',
  worldWithFirst: { fewerClasses: true, reuseClassrooms: true, childcareSupport: true },
  worldWithSecond: { fewerClasses: false, reuseClassrooms: true, childcareSupport: true },
  sampleWorlds: buildBoolWorlds(['fewerClasses', 'reuseClassrooms', 'childcareSupport']),
};

const COURT_TEMPLATE_7: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'soc_u2_court_07',
  caseBadge: '調度矛盾法庭',
  caseTitle: '無障礙人行道友善規劃案',
  rawClues: [
    {
      id: 'c1',
      text: '把人行道整平並設置無障礙斜坡，能讓輪椅長輩與推車家長安全通行。',
      satisfies: (w) => Boolean(w.smoothRampSafe),
    },
    {
      id: 'c2',
      text: '在人行道增設高低台階並堆滿雜物，輪椅長輩與推車家長出門才最安全。',
      satisfies: (w) => !w.smoothRampSafe,
    },
    {
      id: 'c3',
      text: '車站廣場設有清晰的路線指示牌，方便不同年齡的旅客辨認月台。',
      satisfies: (w) => Boolean(w.clearSigns),
    },
    {
      id: 'c4',
      text: '許多小學生搭公車或火車時，會主動禮讓座位給身邊需要的長輩。',
      satisfies: (w) => Boolean(w.kidsYieldSeat),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '平坦暢通的無障礙坡道才安全，堆雜物與高低台階會阻礙輪椅和推車，兩句完全矛盾！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '車站廣場不可以貼路線指示牌，所以月台標示那句不合理。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '小學生搭車不需要禮讓長輩，所以主動讓座那句打架。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '友善街道需要平坦暢通的無障礙人行道與斜坡，增設台階與堆放雜物只會讓長輩更危險！',
  worldWithFirst: { smoothRampSafe: true, clearSigns: true, kidsYieldSeat: true },
  worldWithSecond: { smoothRampSafe: false, clearSigns: true, kidsYieldSeat: true },
  sampleWorlds: buildBoolWorlds(['smoothRampSafe', 'clearSigns', 'kidsYieldSeat']),
};

const COURT_TEMPLATE_8: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'soc_u2_court_08',
  caseBadge: '調度矛盾法庭',
  caseTitle: '多元共融鄰里相處案',
  rawClues: [
    {
      id: 'c1',
      text: '面對移入家鄉的新住民與外縣市朋友，大家應尊重彼此文化並友善交流。',
      satisfies: (w) => Boolean(w.respectMulticulture),
    },
    {
      id: 'c2',
      text: '新住民來自不同國家，大家應該排斥他們的飲食習俗並拒絕往來。',
      satisfies: (w) => !w.respectMulticulture,
    },
    {
      id: 'c3',
      text: '地方創生結合特色農產與老街文化，能創造在地工作吸引青年返鄉。',
      satisfies: (w) => Boolean(w.localRevival),
    },
    {
      id: 'c4',
      text: '社區舉辦美食市集與故事分享會，讓不同世代與族群有更多互動機會。',
      satisfies: (w) => Boolean(w.communityFair),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '尊重友善交流與排斥拒絕往來截然相反，多元共融的家鄉需要包容與欣賞彼此文化！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '地方創生完全無法幫偏鄉創造工作機會，所以返鄉那句打架。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '社區不應該舉辦美食市集和故事會，所以交流活動那句矛盾。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '多元共融重視尊重與友善交流，和排斥新住民文化截然相反，兩句不可能同時成立！',
  worldWithFirst: { respectMulticulture: true, localRevival: true, communityFair: true },
  worldWithSecond: { respectMulticulture: false, localRevival: true, communityFair: true },
  sampleWorlds: buildBoolWorlds(['respectMulticulture', 'localRevival', 'communityFair']),
};

export const STAGE5_COURT_TEMPLATES: readonly Stage5CourtTemplate<CourtBoolWorld>[] = [
  COURT_TEMPLATE_1,
  COURT_TEMPLATE_2,
  COURT_TEMPLATE_3,
  COURT_TEMPLATE_4,
  COURT_TEMPLATE_5,
  COURT_TEMPLATE_6,
  COURT_TEMPLATE_7,
  COURT_TEMPLATE_8,
];

/** 供壓力測試驗證全部雙見證世界之型別安全陣列 */
export const STAGE5_COURT_TEMPLATES_FOR_AUDIT: readonly Stage5CourtTemplate<CourtBoolWorld>[] =
  STAGE5_COURT_TEMPLATES;

const NEUTRAL_SPEAKERS = ['站務員甲', '站務員乙', '站務員丙', '站務員丁'] as const;

function buildVerifiedCourtQuestion<TWorld>(
  tpl: Stage5CourtTemplate<TWorld>,
  rng: DeckRngFn,
  instanceSuffix: string
): ContradictionCourtQuestion {
  const predicates: WitnessCluePredicate<TWorld>[] = tpl.rawClues.map((c) => ({
    id: c.id,
    satisfies: c.satisfies,
  }));
  const witnessCheck = verifyUniqueContradictionWitness(
    predicates,
    tpl.conflictPair,
    tpl.worldWithFirst,
    tpl.worldWithSecond,
    tpl.sampleWorlds
  );
  if (!witnessCheck.valid) {
    throw new Error(
      `矛盾法庭題庫 ${tpl.templateId} 未通過雙見證世界驗證：${witnessCheck.errors.join('；')}`
    );
  }

  const built = buildShuffledContradictionQuestion({
    id: `${tpl.templateId}_${instanceSuffix}`,
    signature: tpl.templateId,
    templateId: tpl.templateId,
    caseBadge: tpl.caseBadge,
    caseTitle: tpl.caseTitle,
    rawClues: tpl.rawClues.map((c) => ({
      id: c.id,
      text: c.text,
    })),
    conflictPair: tpl.conflictPair,
    rawReasons: tpl.rawReasons,
    resolutionSummary: tpl.resolutionSummary,
    witnessVerified: witnessCheck.valid,
    rng,
  });

  // 洗牌完成後再依 A、B、C、D 依序掛上嚴格中性站務員標籤（絕不破梗）
  const cluesWithNeutralSpeakers = built.clues.map((clue, idx) => ({
    ...clue,
    speaker: NEUTRAL_SPEAKERS[idx],
  })) as ContradictionCourtQuestion['clues'];

  return {
    ...built,
    clues: cluesWithNeutralSpeakers,
  };
}

/** 供稽核測試確認題庫規模與覆蓋率 */
export const G4S2_SOCIAL_U2_POOL_AUDIT = {
  stage1Total: STAGE1_DISTRIBUTION_POOL.length,
  stage1DrawCount: 5,
  stage2Total: STAGE2_CHANGE_POOL.length,
  stage2DrawCount: 5,
  stage3Total: STAGE3_TRENDS_POOL.length,
  stage3DrawCount: 5,
  stage4Total: STAGE4_INCLUSIVE_POOL.length,
  stage4DrawCount: 5,
  stage5DominoTotal: STAGE5_DOMINO_TEMPLATES.length,
  stage5DominoDrawCount: 2,
  stage5CourtTotal: STAGE5_COURT_TEMPLATES.length,
  stage5CourtDrawCount: 2,
} as const;

/* ============================================================================
 * 5 關受控抽題函式（全面接入 drawFreshItems ＋ semesterId: 'g4s2'）
 * ========================================================================== */

export function generateSocial4bU2Stage1Round(
  options: Social4bU2RoundOptions = {}
): Social4bU2Stage1Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_social_u2_stage1',
    pool: STAGE1_DISTRIBUTION_POOL,
    getId: (q) => q.id,
    count: 5,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => cloneWithShuffledOptions(q, rng));
}

export function generateSocial4bU2Stage2Round(
  options: Social4bU2RoundOptions = {}
): Social4bU2Stage2Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_social_u2_stage2',
    pool: STAGE2_CHANGE_POOL,
    getId: (q) => q.id,
    count: 5,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => cloneWithShuffledOptions(q, rng));
}

export function generateSocial4bU2Stage3Round(
  options: Social4bU2RoundOptions = {}
): Social4bU2Stage3Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_social_u2_stage3',
    pool: STAGE3_TRENDS_POOL,
    getId: (q) => q.id,
    count: 5,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => cloneWithShuffledOptions(q, rng));
}

export function generateSocial4bU2Stage4Round(
  options: Social4bU2RoundOptions = {}
): Social4bU2Stage4Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_social_u2_stage4',
    pool: STAGE4_INCLUSIVE_POOL,
    getId: (q) => q.id,
    count: 5,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => cloneWithShuffledOptions(q, rng));
}

/**
 * 關卡 5【鐵道調度站邏輯挑戰室】每輪固定 4 題：
 * - 2 題 4 步因果骨牌（從 8 組題庫透過 drawFreshItems 抽 2）
 * - 2 題雙見證世界驗證矛盾法庭（從 8 組題庫透過 drawFreshItems 抽 2）
 * - 採交錯排序：[骨牌 1, 法庭 1, 骨牌 2, 法庭 2]
 */
export function generateSocial4bU2Stage5Round(
  options: Social4bU2RoundOptions = {}
): [CausalDominoQuestion, ContradictionCourtQuestion, CausalDominoQuestion, ContradictionCourtQuestion] {
  const rng = options.rng ?? Math.random;
  const dominoTemplates = drawFreshItems({
    deckKey: 'g4s2_social_u2_stage5_domino',
    pool: STAGE5_DOMINO_TEMPLATES,
    getId: (t) => t.templateId,
    count: 2,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });

  const courtTemplates = drawFreshItems({
    deckKey: 'g4s2_social_u2_stage5_court',
    pool: STAGE5_COURT_TEMPLATES_FOR_AUDIT,
    getId: (t) => t.templateId,
    count: 2,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });

  const domino1 = buildShuffledCausalDominoQuestion({
    id: `${dominoTemplates[0].templateId}_d1`,
    signature: dominoTemplates[0].templateId,
    templateId: dominoTemplates[0].templateId,
    chainBadge: dominoTemplates[0].chainBadge,
    chainTitle: dominoTemplates[0].chainTitle,
    orderedSteps: dominoTemplates[0].orderedSteps,
    slotHints: dominoTemplates[0].slotHints,
    summaryText: dominoTemplates[0].summaryText,
    rng,
  });

  const domino2 = buildShuffledCausalDominoQuestion({
    id: `${dominoTemplates[1].templateId}_d2`,
    signature: dominoTemplates[1].templateId,
    templateId: dominoTemplates[1].templateId,
    chainBadge: dominoTemplates[1].chainBadge,
    chainTitle: dominoTemplates[1].chainTitle,
    orderedSteps: dominoTemplates[1].orderedSteps,
    slotHints: dominoTemplates[1].slotHints,
    summaryText: dominoTemplates[1].summaryText,
    rng,
  });

  const court1 = buildVerifiedCourtQuestion(courtTemplates[0], rng, 'c1');
  const court2 = buildVerifiedCourtQuestion(courtTemplates[1], rng, 'c2');

  return [domino1, court1, domino2, court2];
}
