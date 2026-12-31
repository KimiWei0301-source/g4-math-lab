import {
  buildShuffledCausalDominoQuestion,
  buildShuffledContradictionQuestion,
  verifyUniqueContradictionWitness,
  type CausalDominoQuestion,
  type CausalDominoStep,
  type ContradictionClue,
  type ContradictionCourtQuestion,
  type ContradictionReason,
} from '../../components/thinking/thinkingGamesEngine';
import type { MisconceptionMeta, StageMeta, UnitManifest } from '../../types/unit';
import {
  drawFreshItems,
  type DeckRngFn,
  type DeckStorageAdapter,
} from '../../utils/antiRepeatDeck';

/**
 * 康軒四下社會第 1 單元《家鄉的產業》（g4s2_social_u1）純 TypeScript 邏輯引擎
 * 主題世界觀：顆粒積木產業城市 × 迷你合金車物流城（原創設定、零商標詞）
 * - 零 React、零語音依賴
 * - 全面接入 antiRepeatDeck.ts（semesterId: 'g4s2'）保證相鄰兩輪 0 重複
 * - 108 課綱邊界：嚴守第二學習階段 1a-Ⅱ-2、1b-Ⅱ-1、Ab-Ⅱ-2、Ad-Ⅱ-1、Ae-Ⅱ-1、Cc-Ⅱ-1
 */

export const G4S2_SOCIAL_U1_ID = 'g4s2_social_u1' as const;

export type Social4bU1RngFn = DeckRngFn;

export interface Social4bU1RoundOptions {
  rng?: Social4bU1RngFn;
  storage?: DeckStorageAdapter;
}

/* ============================================================================
 * 1. 關卡清單、家長迷思引導與迷思標籤註冊表（soc4b_u1_ 前綴）
 * ========================================================================== */

export const G4S2_SOCIAL_U1_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '1-1',
    title: '積木田園與魚塭調度站',
    subtitle: '看懂地形與農漁牧業，認識現代農業轉型',
    ruleSummary:
      '家鄉的農、漁、牧業講究因地制宜：平原種稻與蔬菜、丘陵種茶與果樹、沿海發展魚塭與近海漁業、草地建牧場，並善用溫室、防風保溫與產銷履歷持續轉型！',
    badge: {
      id: 'g4s2-soc-u1-badge-1',
      stageId: 'stage-1',
      name: '田園魚塭調度章',
      subtitle: '掌握地形與農漁牧',
      kind: 'social',
      accentColor: '#15803d',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '1-2',
    title: '積木工廠古今進化台',
    subtitle: '比較手工與自動化機械，看懂工業分工合作',
    ruleSummary:
      '早期手工藝靠雙手經驗、產量較少；現代自動化機械產量高、品質穩定，員工仍須持續學習操作與維護技能，並與各產業分工合作且兼顧節能環保！',
    badge: {
      id: 'g4s2-soc-u1-badge-2',
      stageId: 'stage-2',
      name: '積木工廠進化章',
      subtitle: '對照古今工業轉型',
      kind: 'social',
      accentColor: '#c2410c',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '1-3',
    title: '合金車城服務業大搜查',
    subtitle: '依工作內容辨識多元服務業與生活互助',
    ruleSummary:
      '超商零售、銀行金融、運輸物流、醫療照護、餐飲觀光與新聞媒體都屬於服務業，家鄉生活的便利來自各行各業的分工付出，值得我們用心感謝！',
    badge: {
      id: 'g4s2-soc-u1-badge-3',
      stageId: 'stage-3',
      name: '合金車城服務章',
      subtitle: '辨識多元服務行業',
      kind: 'social',
      accentColor: '#b45309',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '跨產業合作',
    title: '從產地到餐桌供應鏈拼圖',
    subtitle: '追蹤農牧原料、加工、物流到商店的接力',
    ruleSummary:
      '一瓶鮮奶或一盒好茶都來自跨產業大接力：農漁牧提供原料 ➔ 工廠加工包裝 ➔ 物流車隊配送 ➔ 商店服務送到餐桌，環環相扣、缺一不可！',
    badge: {
      id: 'g4s2-soc-u1-badge-4',
      stageId: 'stage-4',
      name: '供應鏈總調度章',
      subtitle: '串聯跨產業大接力',
      kind: 'social',
      accentColor: '#0f766e',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯挑戰',
    title: '積木產業城邏輯挑戰室',
    subtitle: '因果骨牌接力排序與產業矛盾法庭雙挑戰',
    ruleSummary:
      '順著「先做什麼 ➔ 接著發生什麼 ➔ 帶來什麼結果」推倒產業骨牌，並在矛盾法庭揪出違背生活常識的紀錄，就是最棒的積木產業城總規劃師！',
    badge: {
      id: 'g4s2-soc-u1-badge-5',
      stageId: 'stage-5',
      name: '產業城總規劃盃',
      subtitle: '骨牌與法庭雙制霸',
      kind: 'social',
      accentColor: '#d97706',
    },
  },
];

const MISCONCEPTION_PROMPTS = [
  '逛菜市場或超市時，陪孩子挑一樣台灣蔬果或水產，看看包裝上有沒有「產銷履歷」，順便聊聊它適合長在平原、丘陵還是沿海魚塭！',
  '和孩子找找家裡的一項用品（例如餅乾或水壺），聊聊早期全靠手工做和現在用自動化機械做有什麼不同，工廠裡還需要哪些人合作？',
  '假日出門搭車、買早餐或寄領包裹時，邀請孩子數一數今天遇到哪幾種服務業人員，並說一句謝謝他們為生活帶來的便利！',
  '早餐喝鮮奶或吃水果時，請孩子當小小記者，用「產地原料 ➔ 工廠加工 ➔ 貨車物流 ➔ 商店服務」四站接力講出它的旅程！',
  '選一件家鄉常見的新聞情境（例如寒流來襲保護魚塭），請孩子用「先採取什麼做法 ➔ 接著產生什麼效果」說給爸媽聽！',
] as const;

export const G4S2_SOCIAL_U1_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '積木田園與魚塭調度站',
    misconception:
      '容易忽略自然地形與水源限制（例如以為哪裡都能種稻或挖魚塭），或以為現代農漁牧業仍只靠看天吃飯、沒有轉型防護。',
    parentPrompt: MISCONCEPTION_PROMPTS[0],
    parentPromptPlain: MISCONCEPTION_PROMPTS[0],
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '積木工廠古今進化台',
    misconception:
      '常誤以為「早期純手工產量與穩定度比現代機械高」，或以為「自動化工廠只靠機器單打獨鬥，不需要員工學習新技能與他業合作」。',
    parentPrompt: MISCONCEPTION_PROMPTS[1],
    parentPromptPlain: MISCONCEPTION_PROMPTS[1],
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '合金車城服務業大搜查',
    misconception:
      '容易把便利商店現煮咖啡、代收帳單或物流配送誤當成工業，或忽略銀行金融、醫療照護、新聞媒體皆屬於多元服務業。',
    parentPrompt: MISCONCEPTION_PROMPTS[2],
    parentPromptPlain: MISCONCEPTION_PROMPTS[2],
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '從產地到餐桌供應鏈拼圖',
    misconception:
      '容易把同一產品的原料生產、工廠加工與商店販售混為一談，忽略沒有物流配送與跨產業分工就無法順利送到餐桌。',
    parentPrompt: MISCONCEPTION_PROMPTS[3],
    parentPromptPlain: MISCONCEPTION_PROMPTS[3],
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '積木產業城邏輯挑戰室',
    misconception:
      '推論產業接力因果時容易把「做法」與「市場結果」先後倒置，或在多則敘述中漏看對同一產業說法相反的關鍵句子。',
    parentPrompt: MISCONCEPTION_PROMPTS[4],
    parentPromptPlain: MISCONCEPTION_PROMPTS[4],
  },
];

export const G4S2_SOCIAL_U1_MISCONCEPTION_TAGS: Readonly<
  Record<string, { label: string; tip: string }>
> = {
  soc4b_u1_terrain_farming: {
    label: '地形環境與農作配對混淆',
    tip: '陪孩子先看自然條件：平坦有水源適合稻作與蔬菜，排水良好的丘陵山坡適合種茶與果樹。',
  },
  soc4b_u1_coastal_livestock: {
    label: '沿海漁業與草地牧業特色混淆',
    tip: '區分沿海魚塭養殖與漁港近海捕撈、以及開闊草地牧場飼養乳牛家禽的不同環境需求。',
  },
  soc4b_u1_modern_agri_transform: {
    label: '現代農漁牧業轉型與防護觀念混淆',
    tip: '聊聊溫室栽培、寒流魚塭搭防風棚保溫、產銷履歷與休閒農場，如何幫助農漁牧業更穩健。',
  },
  soc4b_u1_handcraft_vs_factory: {
    label: '早期手工作坊與現代機械工廠對照混淆',
    tip: '比一比早期純手工（靠雙手經驗、產量較少）與現代自動化機械（產量較高、規格穩定）的差異。',
  },
  soc4b_u1_factory_skills_collab: {
    label: '忽略工廠員工進修、跨業合作與環保責任',
    tip: '提醒孩子自動化工廠仍需員工學習操作與維護技能，也要和農牧物流服務業配合並兼顧節能環保。',
  },
  soc4b_u1_service_classification: {
    label: '多元服務業工作內容辨識混淆',
    tip: '帶孩子盤點生活周遭：超商零售、銀行金融、運輸物流、醫療照護、餐飲觀光與新聞媒體都屬於服務業。',
  },
  soc4b_u1_service_gratitude: {
    label: '忽略各行各業分工合作與相互感謝',
    tip: '體會日常便利背後是各行各業的專業與辛勞付出，每個工作崗位都值得尊重與感謝。',
  },
  soc4b_u1_supply_chain_role: {
    label: '從產地到餐桌供應鏈環節歸屬混淆',
    tip: '跟著一瓶鮮奶或一盒茶葉走四站：農漁牧提供原料 ➔ 工廠加工包裝 ➔ 物流車隊配送 ➔ 商店服務上架。',
  },
  soc4b_u1_industry_interdependence: {
    label: '忽略跨產業分工合作缺一不可',
    tip: '沒有任何產業能單打獨鬥，少了原料、加工、物流或商店服務中的任何一環，生活供給就會卡關。',
  },
  soc4b_u1_domino_order: {
    label: '產業因果骨牌先後順序推論顛倒',
    tip: '請孩子順著念「先做什麼行動 ➔ 接著發生什麼變化 ➔ 最後帶來什麼成果」，排通產業接力鏈。',
  },
  soc4b_u1_court_conflict: {
    label: '矛盾法庭未鎖定真正衝突的兩則紀錄',
    tip: '先抓出談論「同一個產業現象」卻說法完全相反的兩張鎮民紀錄卡，再比對白話理由確認衝突點。',
  },
};

export const g4s2SocialU1Manifest: UnitManifest = {
  id: G4S2_SOCIAL_U1_ID,
  semesterId: 'g4s2',
  subject: 'social',
  subjectLabel: '社會',
  gradeLabel: '康軒四下',
  unitCode: '第 1 單元',
  title: '家鄉的產業',
  themeTitle: '顆粒積木產業城市 × 迷你合金車物流城',
  description:
    '化身積木產業城規劃師與合金車物流調度員，探索農漁牧地形轉型、古今工廠進化、多元服務業與從產地到餐桌的跨產業大接力！',
  hubLabel: '積木產業城',
  accentColor: '#c2410c',
  themeKey: 'brickcity',
  stages: G4S2_SOCIAL_U1_STAGES,
  misconceptions: G4S2_SOCIAL_U1_MISCONCEPTIONS,
};

/* ============================================================================
 * 2. 共用選項洗牌與評分工具（純函式）
 * ========================================================================== */

export interface Social4bU1ChoiceOption {
  id: string;
  label: string;
  sublabel?: string;
  isCorrect: boolean;
  wrongHint: string;
  misconceptionTag: string;
}

export interface Social4bU1McqEvalResult {
  passed: boolean;
  feedbackText: string;
  misconceptionTag: string;
}

function shuffleArray<T>(items: readonly T[], rng: Social4bU1RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const raw = rng();
    const clamped = Number.isFinite(raw) ? Math.max(0, Math.min(0.999999, raw)) : 0;
    const j = Math.floor(clamped * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function evaluateSocial4bU1Choice(
  options: readonly Social4bU1ChoiceOption[],
  selectedOptionId: string | null,
  successFeedback: string
): Social4bU1McqEvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedbackText: '請先點選一張你認為最合理的答案卡，再按下「確認送出」喔！',
      misconceptionTag: 'soc4b_u1_terrain_farming',
    };
  }
  const picked = options.find((o) => o.id === selectedOptionId);
  if (!picked) {
    return {
      passed: false,
      feedbackText: '找不到這張選項卡，請重新點選一個選項再送出！',
      misconceptionTag: 'soc4b_u1_terrain_farming',
    };
  }
  if (picked.isCorrect) {
    return {
      passed: true,
      feedbackText: successFeedback,
      misconceptionTag: picked.misconceptionTag,
    };
  }
  return {
    passed: false,
    feedbackText: picked.wrongHint,
    misconceptionTag: picked.misconceptionTag,
  };
}

/* ============================================================================
 * 3. 關卡 1【積木田園與魚塭調度站】（1-1 家鄉的農、漁、牧業：14 題抽 5 題）
 * ========================================================================== */

export type Stage1TopicTag = 'plain' | 'hill' | 'coast' | 'ranch' | 'modern';

export interface Social4bU1Stage1Question {
  id: string;
  signature: string;
  badgeLabel: string;
  prompt: string;
  scenario: string;
  topicTag: Stage1TopicTag;
  sceneCaption: string;
  options: Social4bU1ChoiceOption[];
  successFeedback: string;
}

const STAGE1_POOL: readonly Social4bU1Stage1Question[] = [
  {
    id: 'u1-s1-01',
    signature: 'u1-s1-plain-rice-veg',
    badgeLabel: '地形與農業',
    prompt: '地勢平坦寬廣、灌溉水源充足且土壤肥沃的平原，最適合發展哪一種農業？',
    scenario: '積木城西側平原區：灌溉水圳流過整齊的田塊，陽光充足且耕作機械進出方便。',
    topicTag: 'plain',
    sceneCaption: '觀察平原灌溉水圳與肥沃田地',
    options: [
      {
        id: 'opt-a',
        label: '種植水稻與各式蔬菜',
        sublabel: '平原水源足、土壤肥沃，適合稻作與蔬菜栽培',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_terrain_farming',
      },
      {
        id: 'opt-b',
        label: '駕駛遠洋漁船出海捕撈鮪魚',
        sublabel: '需靠近天然港口與大海',
        isCorrect: false,
        wrongHint: '遠洋捕撈需要鄰近大海和漁港喔！看看這塊土地「地勢平坦、灌溉水源充足」，最適合種什麼作物？',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
      {
        id: 'opt-c',
        label: '引進海水開闢大型文蛤魚塭',
        sublabel: '文蛤養殖通常位於沿海低地',
        isCorrect: false,
        wrongHint: '引進海水養文蛤通常在沿海低地喔！肥沃且有淡水灌溉水圳的內陸平原更適合種什麼呢？',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
      {
        id: 'opt-d',
        label: '在高海拔雲霧陡坡開採溫泉',
        sublabel: '屬於高山地熱資源，非平原農業',
        isCorrect: false,
        wrongHint: '這裡是地勢平坦的平原農田，不是高海拔陡坡喔！想想台灣平原上最常見的農作物是什麼？',
        misconceptionTag: 'soc4b_u1_terrain_farming',
      },
    ],
    successFeedback: '調度精準！地勢平坦、灌溉方便且土壤肥沃的平原，最適合大片種植水稻與各類蔬菜！',
  },
  {
    id: 'u1-s1-02',
    signature: 'u1-s1-hill-tea-fruit',
    badgeLabel: '地形與農業',
    prompt: '排水良好、雲霧溫差適中的丘陵與緩山坡地，家鄉農民最常栽種哪些作物？',
    scenario: '積木城東側丘陵區：坡度平緩、雨水不容易積在樹根旁，空氣清新且排水順暢。',
    topicTag: 'hill',
    sceneCaption: '觀察排水良好的梯田丘陵與果園',
    options: [
      {
        id: 'opt-a',
        label: '茶樹與柑橘、鳳梨等果樹',
        sublabel: '丘陵排水良好，適合不耐積水的茶樹與果樹',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_terrain_farming',
      },
      {
        id: 'opt-b',
        label: '整片泡在深海水裡的海帶田',
        sublabel: '海帶需在海洋潮間帶或近海養殖',
        isCorrect: false,
        wrongHint: '海帶必須長在海水裡，丘陵山坡上是陸地喔！想想哪些怕積水的作物特別喜歡排水好的坡地？',
        misconceptionTag: 'soc4b_u1_terrain_farming',
      },
      {
        id: 'opt-c',
        label: '引海水養殖虱目魚的大型魚塭',
        sublabel: '魚塭需要沿海低平地形與水源',
        isCorrect: false,
        wrongHint: '在斜斜的山坡上很難引海水蓄水成魚塭喔！再觀察一下「排水良好」適合種哪類作物？',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
      {
        id: 'opt-d',
        label: '需要長期淹滿深水的蓮藕沼澤',
        sublabel: '水生作物需蓄水窪地，與排水坡地相反',
        isCorrect: false,
        wrongHint: '丘陵山坡雨水流得快、不容易積水，較不適合需要長期深水浸泡的作物喔！再找找喜歡排水良好的作物！',
        misconceptionTag: 'soc4b_u1_terrain_farming',
      },
    ],
    successFeedback: '判斷滿分！茶樹與許多果樹不喜歡積水，排水良好的丘陵與山坡地正好適合它們茁壯生長！',
  },
  {
    id: 'u1-s1-03',
    signature: 'u1-s1-coast-fishpond',
    badgeLabel: '沿海養殖漁業',
    prompt: '沿海低平地區方便引進海水或淡水調配水質，居民開闢一格格魚塭主要從事什麼產業？',
    scenario: '積木海濱魚塭區：方正的水池裡裝著水車不斷打氣，方便細心照顧池裡的水產。',
    topicTag: 'coast',
    sceneCaption: '觀察沿海一格格魚塭與打氣水車',
    options: [
      {
        id: 'opt-a',
        label: '養殖虱目魚、文蛤或白蝦等水產',
        sublabel: '屬於沿海魚塭養殖漁業',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
      {
        id: 'opt-b',
        label: '在鹹水池裡大量栽種高山蘋果',
        sublabel: '果樹適合溫涼排水坡地，無法泡在魚塭中',
        isCorrect: false,
        wrongHint: '果樹泡在水池裡會爛根喔！想一想，家鄉沿海一格格裝著打氣水車的魚塭是在養什麼？',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
      {
        id: 'opt-c',
        label: '開闢森林伐木場與高山茶園',
        sublabel: '林業與高山茶多分布於山地丘陵',
        isCorrect: false,
        wrongHint: '這裡是地勢低平的沿海魚塭，不是高山森林喔！仔細看看水車打氣是為了照顧誰？',
        misconceptionTag: 'soc4b_u1_terrain_farming',
      },
      {
        id: 'opt-d',
        label: '放牧需要大片青草的成群乳牛',
        sublabel: '乳牛牧場需要寬廣草地與牛舍',
        isCorrect: false,
        wrongHint: '乳牛要在寬廣乾爽的草地牧場活動，不會養在魚塭水池裡喔！再想想水池裡能養殖什麼？',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
    ],
    successFeedback: '答對囉！沿海低平地區善用海淡水資源開闢魚塭，能穩定養殖虱目魚、文蛤與白蝦等美味水產！',
  },
  {
    id: 'u1-s1-04',
    signature: 'u1-s1-harbor-fishing',
    badgeLabel: '近海捕撈漁業',
    prompt: '靠海的漁村擁有能遮風避浪的天然港灣，漁民駕駛漁船出海捕撈海魚，這屬於哪一種產業？',
    scenario: '積木海灣漁港：清晨一艘艘漁船從港灣啟航，午後載著滿滿鮮魚返港卸貨。',
    topicTag: 'coast',
    sceneCaption: '觀察港灣避風堤與出海作業漁船',
    options: [
      {
        id: 'opt-a',
        label: '近海捕撈漁業',
        sublabel: '利用漁港與漁船出海捕撈海洋魚類',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
      {
        id: 'opt-b',
        label: '山地梯田農業',
        sublabel: '在山坡開闢梯田種植作物',
        isCorrect: false,
        wrongHint: '漁民是開漁船到海上作業，不是在山坡梯田裡種菜喔！想想看出海捕魚屬於哪一類漁業？',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
      {
        id: 'opt-c',
        label: '草地畜牧業',
        sublabel: '在牧場飼養乳牛、羊群或家禽',
        isCorrect: false,
        wrongHint: '畜牧業是在陸地牧場飼養牲畜或家禽，而駕駛漁船在港灣出海捕海魚屬於漁業喔！',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
      {
        id: 'opt-d',
        label: '工廠零件組裝業',
        sublabel: '在廠房裡將原料加工組裝成商品',
        isCorrect: false,
        wrongHint: '出海捕撈天然海魚是取得自然界水產資源，還沒進入廠房加工製造喔！',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
    ],
    successFeedback: '沒錯！依海維生的漁民從天然港灣駕船出海捕撈海魚，正是家鄉重要的近海捕撈漁業！',
  },
  {
    id: 'u1-s1-05',
    signature: 'u1-s1-grassland-ranch',
    badgeLabel: '草地畜牧業',
    prompt: '空間寬廣、牧草豐茂的草地與平緩坡地，最適合規劃成哪一種家鄉生產區？',
    scenario: '積木綠原牧區：一大片翠綠牧草地旁建有通風畜舍與乾草儲藏倉，環境寬敞整潔。',
    topicTag: 'ranch',
    sceneCaption: '觀察大片牧草地與通風畜舍',
    options: [
      {
        id: 'opt-a',
        label: '飼養乳牛、羊群或家禽的牧場',
        sublabel: '寬廣草地與畜舍適合發展畜牧業',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
      {
        id: 'opt-b',
        label: '停泊遠洋大型漁船的深水漁港',
        sublabel: '深水漁港必須建在靠海灣處',
        isCorrect: false,
        wrongHint: '這裡是長滿翠綠牧草的陸地草坡，周圍沒有大海可以停泊漁船喔！想想牧草是給誰吃的？',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
      {
        id: 'opt-c',
        label: '引海水養殖牡蠣的海上蚵棚',
        sublabel: '蚵棚架設於沿海淺灘海水區',
        isCorrect: false,
        wrongHint: '海上蚵棚要在沿海海水裡架設，而長滿牧草的寬廣草地最適合發展哪一種產業呢？',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
      {
        id: 'opt-d',
        label: '全封閉的地下地鐵維修廠',
        sublabel: '屬於交通維修設施，與牧草地條件無關',
        isCorrect: false,
        wrongHint: '題目特別提到這裡「牧草豐茂、建有通風畜舍」，這正是哪種農漁牧產業的好環境呢？',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
    ],
    successFeedback: '太棒了！寬敞的草地搭配豐茂牧草與通風畜舍，最適合飼養乳牛、羊群與家禽發展畜牧業！',
  },
  {
    id: 'u1-s1-06',
    signature: 'u1-s1-cold-wave-fishpond',
    badgeLabel: '現代養殖防護',
    prompt: '冬天強烈寒流來襲時，魚塭養殖戶常搭起防風棚並啟動加溫保溫設備，最主要的目的是什麼？',
    scenario: '積木海濱魚塭寒流整備：北側拉起防風棚，池裡開啟保溫循環與打氣設備。',
    topicTag: 'modern',
    sceneCaption: '觀察魚塭防風棚與保溫循環設備',
    options: [
      {
        id: 'opt-a',
        label: '維持水溫穩定，避免魚群受寒凍傷或死亡',
        sublabel: '現代養殖運用防風與保溫設備降低寒害損失',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-b',
        label: '讓池水結成厚冰塊方便在上面溜冰',
        sublabel: '池水結冰會嚴重威脅養殖魚類生命',
        isCorrect: false,
        wrongHint: '虱目魚等養殖魚最怕低溫凍傷，加溫保溫設備可不是為了讓水結冰喔！想想養殖戶想保護什麼？',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-c',
        label: '把池裡的水全部蒸發改成乾地種茶',
        sublabel: '魚塭保溫是為了維持良好養殖水環境',
        isCorrect: false,
        wrongHint: '防風棚和保溫設備是為了在寒流期間保護池裡的魚群，並不是要把水池抽乾喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-d',
        label: '把魚塭改成只停放小貨車的停車場',
        sublabel: '與水產養殖寒害防護無關',
        isCorrect: false,
        wrongHint: '搭防風棚和啟動加溫器是針對寒流低溫採取的水產保護措施喔！再想一想它幫魚群守住什麼？',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
    ],
    successFeedback: '觀念超清楚！寒流來襲時搭起防風棚並適度保溫打氣，能幫助魚塭維持水溫，大幅減少魚群凍傷損失！',
  },
  {
    id: 'u1-s1-07',
    signature: 'u1-s1-greenhouse-modern',
    badgeLabel: '現代農業轉型',
    prompt: '越來越多家鄉農夫改建透明溫室並搭配滴灌與防蟲網來種小番茄和草莓，這樣做最大的好處是什麼？',
    scenario: '積木智慧溫室田：棚內整齊排著滴灌水管，外圍裝設細密防蟲網隔絕強風豪雨。',
    topicTag: 'modern',
    sceneCaption: '觀察透明溫室、防蟲網與滴灌管線',
    options: [
      {
        id: 'opt-a',
        label: '減少風雨與病蟲害干擾，讓收成與品質更穩定',
        sublabel: '溫室與滴灌能調節環境並節省用水',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-b',
        label: '讓作物完全不需要陽光和任何水分就能長大',
        sublabel: '溫室仍是透明採光並搭配精準滴灌供水',
        isCorrect: false,
        wrongHint: '溫室屋頂是透明的讓陽光照進來，裡面還裝了滴灌水管供水，植物依然需要陽光和水喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-c',
        label: '讓害蟲全部集中飛進屋裡把果實吃光',
        sublabel: '防蟲網的作用是阻擋害蟲而非引蟲',
        isCorrect: false,
        wrongHint: '防蟲網的網目很細，目的是把害蟲擋在外面保護嬌嫩的番茄與草莓喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-d',
        label: '把農田完全改建成沒有泥土的停車場',
        sublabel: '溫室是用來保護作物生長的現代農業設施',
        isCorrect: false,
        wrongHint: '農夫花心力蓋溫室和滴灌設備，是為了幫農作物打造更安穩的生長環境喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
    ],
    successFeedback: '太棒了！溫室搭配防蟲網與滴灌能擋住豪雨與害蟲、精準給水，讓現代農業收成更穩定也更安心！',
  },
  {
    id: 'u1-s1-08',
    signature: 'u1-s1-traceability-label',
    badgeLabel: '農產產銷履歷',
    prompt: '在超市看到蔬菜與水果包裝上貼有「產銷履歷」標章與查詢條碼，這對消費者有什麼幫助？',
    scenario: '積木農產市集：每一盒生鮮蔬果都貼著驗證標章，手機一掃就能看到種植紀錄。',
    topicTag: 'modern',
    sceneCaption: '觀察蔬果包裝上的產銷履歷驗證標章',
    options: [
      {
        id: 'opt-a',
        label: '能查詢農產品產地與栽種管理紀錄，吃得更安心',
        sublabel: '透明可追蹤的生產履歷提升食品安全信任',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-b',
        label: '代表這盒蔬菜永遠不會壞掉、不用放冰箱',
        sublabel: '產銷履歷是生產紀錄驗證，新鮮蔬果仍須妥善保存',
        isCorrect: false,
        wrongHint: '產銷履歷不是防腐魔法喔！新鮮蔬果還是要妥善冷藏保存，想想「履歷」兩個字代表什麼資訊？',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-c',
        label: '表示這些水果全都是在工廠裡用塑膠印出來的',
        sublabel: '產銷履歷紀錄的是農民真實栽種與檢驗歷程',
        isCorrect: false,
        wrongHint: '產銷履歷記錄的是農民在哪個產地、怎麼栽種與檢驗的過程，讓天然農產更有保障喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-d',
        label: '用來限制大家只能看圖片、不能買回家料理',
        sublabel: '標章是協助消費者安心選購的工具',
        isCorrect: false,
        wrongHint: '標章是為了讓購買的家庭看懂產地來源和安心把關，歡迎大家放心挑選家鄉好農產喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
    ],
    successFeedback: '完全正確！產銷履歷就像農產品的安心身分證，能查到產地與生產紀錄，保護消費者也肯定用心農民！',
  },
  {
    id: 'u1-s1-09',
    signature: 'u1-s1-leisure-farm',
    badgeLabel: '休閒農業轉型',
    prompt: '傳統果園結合假日親子採果、生態導覽與手作果醬體驗，轉型為「休閒農場」，這樣做有什麼優點？',
    scenario: '積木山坡果園：假日迎來許多親子家庭，大家聽導覽員介紹果樹並親手採摘水果。',
    topicTag: 'modern',
    sceneCaption: '觀察結合採果與手作體驗的休閒農場',
    options: [
      {
        id: 'opt-a',
        label: '結合農業與觀光體驗，增加農民收入並推廣家鄉特色',
        sublabel: '讓傳統農業升級為兼具教育與休閒的新模式',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-b',
        label: '從此不用再種任何果樹，把土地全部鋪成柏油路',
        sublabel: '休閒農場仍以農業生產與自然環境為核心',
        isCorrect: false,
        wrongHint: '如果把果樹全砍光鋪柏油路，遊客來就看不到果園也不能採果囉！想想農業加上觀光帶來什麼好處？',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-c',
        label: '讓遊客把樹枝全部折斷，減少明年水果產量',
        sublabel: '專業導覽會教導正確愛護果樹的採摘方式',
        isCorrect: false,
        wrongHint: '休閒農場會有導覽員教大家溫柔採果、愛護自然，目的是讓農業發展得更好喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-d',
        label: '讓果園關門謝客、禁止任何外地人認識家鄉',
        sublabel: '休閒農場正好是歡迎大家走進農村的窗口',
        isCorrect: false,
        wrongHint: '休閒農場剛好相反，它是敞開大門讓大小朋友親近土地、認識家鄉農產的好地方喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
    ],
    successFeedback: '答對了！休閒農場把農業生產與體驗觀光結合，既增加農民收入，也讓大家更認識家鄉土地的美好！',
  },
  {
    id: 'u1-s1-10',
    signature: 'u1-s1-tourist-harbor',
    badgeLabel: '觀光漁港轉型',
    prompt: '沿海漁港除了讓漁船卸下新鮮漁獲，也規劃直銷魚市、海鮮料理與看海步道，這展現了漁業的哪種轉型？',
    scenario: '積木觀光漁港：港邊除了漁船靠岸，假日還有熱鬧的鮮魚直銷市集與濱海步道。',
    topicTag: 'coast',
    sceneCaption: '觀察結合魚市直銷與賞景步道的觀光漁港',
    options: [
      {
        id: 'opt-a',
        label: '結合觀光休閒與飲食文化，活絡地方漁村經濟',
        sublabel: '傳統漁港升級為多元觀光漁港',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-b',
        label: '禁止漁民再把任何新鮮海魚運回港口',
        sublabel: '新鮮漁獲正是漁港直銷市集最重要的特色',
        isCorrect: false,
        wrongHint: '觀光漁港最吸引人的就是剛上岸的新鮮漁獲與漁村風情，絕對不會禁止漁船靠岸喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-c',
        label: '把海水全部抽乾改種耐旱的高山茶葉',
        sublabel: '觀光漁港依海而生，保留海洋特色',
        isCorrect: false,
        wrongHint: '港口是靠海的，抽乾海水就不叫漁港了喔！想想直銷魚市和賞景步道吸引誰來訪？',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-d',
        label: '讓漁村居民完全搬離海岸不再從事漁業',
        sublabel: '轉型是為了創造更多就業機會與地方活力',
        isCorrect: false,
        wrongHint: '規劃觀光漁港能增加漁獲銷售與導覽服務機會，吸引年輕人留在家鄉打拚喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
    ],
    successFeedback: '觀察細膩！傳統漁港結合魚市直銷與賞景步道轉型為觀光漁港，能讓大家親近海洋並活絡地方發展！',
  },
  {
    id: 'u1-s1-11',
    signature: 'u1-s1-modern-dairy',
    badgeLabel: '現代牧場管理',
    prompt: '現代乳牛牧場導入自動擠乳機、定時清潔牛舍與低溫儲乳槽，主要帶來什麼正向改變？',
    scenario: '積木智慧牧場：牛舍通風涼爽，生乳擠出後直接透過潔淨管線進入低溫儲乳槽。',
    topicTag: 'ranch',
    sceneCaption: '觀察自動化擠乳設備與低溫儲乳槽',
    options: [
      {
        id: 'opt-a',
        label: '減輕牧農體力負擔，並確保生乳衛生與新鮮度',
        sublabel: '現代化設備讓畜牧管理更安全有效率',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-b',
        label: '讓乳牛不用吃牧草也不用喝水就能產奶',
        sublabel: '科技設備協助衛生擠乳，乳牛仍需充足營養照護',
        isCorrect: false,
        wrongHint: '乳牛是活生生的動物，依然需要乾淨飲水與營養牧草喔！再想想自動擠乳與低溫儲乳槽的功能！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-c',
        label: '讓生乳在大太陽下曝曬升溫變得更濃稠',
        sublabel: '生乳需要低溫保存才不易變質',
        isCorrect: false,
        wrongHint: '題目說的是「低溫儲乳槽」，就是為了防止生乳在高溫下變質喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-d',
        label: '從此不再需要牧農關心牛群健康狀況',
        sublabel: '牧農與獸醫仍須細心照料牛群健康',
        isCorrect: false,
        wrongHint: '設備能幫忙省力並維持衛生，但牧農還是要每天觀察乳牛食慾與健康喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
    ],
    successFeedback: '分析到位！現代化牧場運用潔淨管線、自動擠乳與低溫儲乳，既減輕牧農辛勞又守住生乳衛生！',
  },
  {
    id: 'u1-s1-12',
    signature: 'u1-s1-poultry-compost',
    badgeLabel: '友善循環畜牧',
    prompt: '積木牧場飼養蛋雞時，妥善收集雞糞發酵製成有機肥料提供給附近農田使用，這種做法展現什麼理念？',
    scenario: '積木田園牧場聯動：乾淨蛋雞舍旁設有發酵堆肥區，熟成後送往蔬菜田滋養土壤。',
    topicTag: 'ranch',
    sceneCaption: '觀察畜牧廢棄物發酵轉化為農田有機肥',
    options: [
      {
        id: 'opt-a',
        label: '減少環境汙染，並讓農業與畜牧資源循環再利用',
        sublabel: '友善環境的循環農業讓土地更健康',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-b',
        label: '直接把未處理的廢水排進河川最省事',
        sublabel: '未處理排放會造成水源汙染',
        isCorrect: false,
        wrongHint: '題目中的牧場是「妥善收集並發酵成有機肥」，剛好避免把汙染排進河川喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-c',
        label: '證明畜牧業與農田彼此毫無關聯、互不幫忙',
        sublabel: '有機肥讓畜牧與種植形成互助循環',
        isCorrect: false,
        wrongHint: '蛋雞牧場做出有機肥送給蔬菜田，正是最棒的互助合作喔！想想這對環境有什麼好處？',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
      {
        id: 'opt-d',
        label: '讓蔬菜田從此無法種出任何農作物',
        sublabel: '發酵完成的有機肥能溫和滋養土壤',
        isCorrect: false,
        wrongHint: '充分發酵的有機肥富含養分，能幫助蔬菜田的土壤更肥沃健康喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
    ],
    successFeedback: '環保小達人！妥善發酵再利用讓原本的廢棄物變成農田養分，既減少汙染又實現資源循環！',
  },
  {
    id: 'u1-s1-13',
    signature: 'u1-s1-primary-common',
    badgeLabel: '農漁牧共通點',
    prompt: '在平原種稻的農夫、在沿海顧魚塭的漁民，以及在草地養乳牛的牧農，他們的工作有哪一個重要共通點？',
    scenario: '積木產業城總覽：田園、魚塭與牧場分布在最適合各自發展的自然區域裡。',
    topicTag: 'plain',
    sceneCaption: '綜合比對農田、魚塭與牧場的生產特色',
    options: [
      {
        id: 'opt-a',
        label: '都與自然環境條件密切相關，並提供食物與原料',
        sublabel: '農、漁、牧業皆須順應自然並供應民生基礎原料',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_terrain_farming',
      },
      {
        id: 'opt-b',
        label: '全都必須在沒有陽光的高樓地下室裡運作',
        sublabel: '農漁牧業仰賴自然陽光、水土與氣候條件',
        isCorrect: false,
        wrongHint: '稻田、魚塭和牧場都十分依賴大自然的陽光、土地、水源或海洋喔！',
        misconceptionTag: 'soc4b_u1_terrain_farming',
      },
      {
        id: 'opt-c',
        label: '全部都只負責幫民眾辦理銀行存款與轉帳',
        sublabel: '存款轉帳屬於銀行金融服務業',
        isCorrect: false,
        wrongHint: '辦理存款轉帳是銀行行員的服務業工作，農夫、漁民和牧農主要幫家鄉生產什麼呢？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-d',
        label: '完全不會受到寒流、颱風或豪雨等天氣影響',
        sublabel: '農漁牧業受氣候變化影響大，才更需要防災轉型',
        isCorrect: false,
        wrongHint: '寒流、颱風和乾旱都會影響農作與養殖，所以農漁民才會搭設溫室與防風棚保護收成喔！',
        misconceptionTag: 'soc4b_u1_modern_agri_transform',
      },
    ],
    successFeedback: '歸納超精準！農、漁、牧業都高度順應自然環境，並源源不絕為家鄉提供珍貴的食物與加工原料！',
  },
  {
    id: 'u1-s1-14',
    signature: 'u1-s1-local-suitability',
    badgeLabel: '因地制宜檢核',
    prompt: '積木鎮有人提議在「水源稀少又陡峭的碎石高坡」大片開挖海水魚塭，大家為什麼覺得不可行？',
    scenario: '積木城規劃會議：桌上攤開地形圖，比對該處坡度陡峭且距離海岸十分遙遠。',
    topicTag: 'hill',
    sceneCaption: '檢視陡峭缺水高坡與沿海環境的差異',
    options: [
      {
        id: 'opt-a',
        label: '缺乏平坦低地與方便的海水來源，不符合因地制宜',
        sublabel: '選擇產業必須配合當地地形與水資源條件',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_terrain_farming',
      },
      {
        id: 'opt-b',
        label: '因為台灣任何地方都不准養殖任何魚蝦',
        sublabel: '台灣沿海低地有許多優質魚塭養殖區',
        isCorrect: false,
        wrongHint: '沿海適合的地點當然可以合法發展魚塭養殖，問題出在「陡峭缺水的高坡」環境不合適喔！',
        misconceptionTag: 'soc4b_u1_terrain_farming',
      },
      {
        id: 'opt-c',
        label: '因為魚塭裡的水只能拿來幫汽車加油',
        sublabel: '魚塭用水是提供水產生物棲息',
        isCorrect: false,
        wrongHint: '魚塭是養殖魚蝦貝類的地方，想想看在缺水又陡峭的高坡上挖海水魚塭會遇到什麼困難？',
        misconceptionTag: 'soc4b_u1_coastal_livestock',
      },
      {
        id: 'opt-d',
        label: '因為只要是山坡就絕對不能發展任何產業',
        sublabel: '適宜的緩坡可種茶果、設休閒農場或造林水保',
        isCorrect: false,
        wrongHint: '排水良好的緩山坡其實很適合種茶樹、果樹或做水土保持喔！只是拿來挖海水魚塭不合適。',
        misconceptionTag: 'soc4b_u1_terrain_farming',
      },
    ],
    successFeedback: '規劃師滿分！發展農漁牧業一定要「因地制宜」，配合當地地形、氣候與水源條件才會成功又永續！',
  },
];

export function generateSocial4bU1Stage1Round(
  options: Social4bU1RoundOptions = {}
): Social4bU1Stage1Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_social_u1_stage1',
    pool: STAGE1_POOL,
    getId: (item) => item.id,
    count: 5,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => ({
    ...q,
    options: shuffleArray(q.options, rng),
  }));
}

/* ============================================================================
 * 4. 關卡 2【積木工廠古今進化台】（1-2 家鄉的工業：14 題抽 5 題）
 * ========================================================================== */

export type Stage2TopicTag = 'compare' | 'craft' | 'modern' | 'skills' | 'eco';

export interface Social4bU1Stage2Question {
  id: string;
  signature: string;
  badgeLabel: string;
  prompt: string;
  scenario: string;
  topicTag: Stage2TopicTag;
  sceneCaption: string;
  options: Social4bU1ChoiceOption[];
  successFeedback: string;
}

const STAGE2_POOL: readonly Social4bU1Stage2Question[] = [
  {
    id: 'u1-s2-01',
    signature: 'u1-s2-craft-vs-modern-output',
    badgeLabel: '古今工業對照',
    prompt: '比較「早期手工藝作坊」與「現代自動化機械工廠」，下列哪一項觀察最符合事實？',
    scenario: '積木工廠古今進化台：左側展現早期雙手製作工藝，右側展現現代自動化機械輸送線。',
    topicTag: 'compare',
    sceneCaption: '點選下方按鈕切換檢視早期作坊與現代工廠',
    options: [
      {
        id: 'opt-a',
        label: '現代機械工廠產量較高且規格穩定，早期純手工產量較少',
        sublabel: '自動化機械可長時間穩定作業，提高產量與品質一致度',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
      {
        id: 'opt-b',
        label: '早期純手工作坊產量永遠比現代大型自動化機械多很多',
        sublabel: '純手工耗時費力，單日產量遠低於自動化機械',
        isCorrect: false,
        wrongHint: '想想看一個人用雙手慢慢編織，和整條自動化機器同步運作，哪邊一天做出的數量會更多更穩定呢？',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
      {
        id: 'opt-c',
        label: '早期手工作坊全部都用電腦機械手臂自動控制',
        sublabel: '電腦與機械手臂是現代工業的科技演進',
        isCorrect: false,
        wrongHint: '早期手工作坊還沒有電腦和機械手臂，主要靠師傅的雙手與簡易工具喔！',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
      {
        id: 'opt-d',
        label: '現代自動化機械工廠做出來的商品完全不能給一般家庭使用',
        sublabel: '日常文具、餅乾、衣服與家電多來自現代工廠',
        isCorrect: false,
        wrongHint: '其實書包裡的鉛筆盒、桌上的餐盒和家電，絕大多數都是現代工廠生產出來給家庭使用的喔！',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
    ],
    successFeedback: '觀察精準！早期純手工靠雙手經驗、產量較少；現代自動化機械能大量生產，且規格品質更穩定！',
  },
  {
    id: 'u1-s2-02',
    signature: 'u1-s2-precision-myth',
    badgeLabel: '破除手工迷思',
    prompt: '小杰說：「純手工做的每個零件，產量和精密度一定都比現代精密機械高！」這句話為什麼不正確？',
    scenario: '積木精密組裝線：每顆積木顆粒都需要分毫不差的尺寸，才能緊密扣合不鬆脫。',
    topicTag: 'compare',
    sceneCaption: '比對純手工製作與精密機械的規格穩定度',
    options: [
      {
        id: 'opt-a',
        label: '精密機械能依設定穩定大量生產，減少疲勞與尺寸誤差',
        sublabel: '大量精密零組件仰賴自動化設備維持高穩定度',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
      {
        id: 'opt-b',
        label: '因為人類雙手完全做不出任何手工作品',
        sublabel: '手工藝具溫度與獨特創意，只是產量與統一精密度不及機械',
        isCorrect: false,
        wrongHint: '手工藝師傅能做出充滿溫度與獨特美感的作品喔！只是在「大量生產」和「規格一致」上誰較佔優勢呢？',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
      {
        id: 'opt-c',
        label: '因為現代精密機械只能用來種稻不能製造商品',
        sublabel: '精密機械廣泛應用於各式零件與商品製造',
        isCorrect: false,
        wrongHint: '精密機械正是工廠用來打造各種生活用品與玩具積木的得力助手喔！',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
      {
        id: 'opt-d',
        label: '因為純手工做出來的東西一定都不會花任何時間',
        sublabel: '手工藝需要投入大量時間與專注力',
        isCorrect: false,
        wrongHint: '純手工反而非常花時間和體力喔！再想想為什麼精密機械能維持穩定品質與高產量？',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
    ],
    successFeedback: '成功破除迷思！手工藝珍貴在於獨特手感與創意，而大量生產且規格一致的精密製造則是現代機械的強項！',
  },
  {
    id: 'u1-s2-03',
    signature: 'u1-s2-early-craft-feature',
    badgeLabel: '早期手工藝作坊',
    prompt: '早期家鄉的竹編、拉坯陶藝與手工裁縫作坊，在生產方式上主要有什麼特色？',
    scenario: '積木老街手工作坊：師傅坐在木工作台前，熟練地用雙手與簡易工具細心塑形。',
    topicTag: 'craft',
    sceneCaption: '觀察早期手工作坊的工具與製作方式',
    options: [
      {
        id: 'opt-a',
        label: '以雙手與簡易工具為主，高度仰賴師傅熟練經驗',
        sublabel: '早期家庭或小型作坊靠人力與傳統手藝生產',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
      {
        id: 'opt-b',
        label: '全都使用衛星遙控機器人一天生產百萬件',
        sublabel: '早期工業尚未出現衛星與全自動機器人',
        isCorrect: false,
        wrongHint: '衛星和機器人是現代科技才出現的喔！想想早期阿公阿嬤年代的手工作坊是怎麼做竹籃或陶碗的？',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
      {
        id: 'opt-c',
        label: '不需要任何天然材料，憑空就能變出竹籃',
        sublabel: '竹編、陶藝仍需竹子、陶土等天然原料',
        isCorrect: false,
        wrongHint: '竹編需要竹子、陶藝需要陶土，沒有原料是做不出成品的喔！再看看它們怎麼動手製作？',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
      {
        id: 'opt-d',
        label: '師傅完全不用練習就能一秒做出精緻陶器',
        sublabel: '傳統手工藝需要長年累積經驗與熟練手感',
        isCorrect: false,
        wrongHint: '拉坯陶藝和竹編都需要師傅花很長時間練習累積經驗喔！再找找最貼切的描述！',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
    ],
    successFeedback: '答對囉！早期手工作坊以雙手與簡易工具為主，仰賴師傅長年累積的熟練經驗，每件作品都充滿手作溫度！',
  },
  {
    id: 'u1-s2-04',
    signature: 'u1-s2-worker-upskill',
    badgeLabel: '員工進修技能',
    prompt: '積木工廠引進自動化輸送帶與電腦品管設備後，工廠裡的員工最需要做好哪一件事？',
    scenario: '現代廠房中控室：技術人員手持平板檢查感測器數據，定期幫機械手臂保養校準。',
    topicTag: 'skills',
    sceneCaption: '觀察工程師操作中控面板與維護設備',
    options: [
      {
        id: 'opt-a',
        label: '持續學習操作、設定參數與維修保養設備的新技能',
        sublabel: '科技升級後，員工透過進修掌握智慧操作與維護能力',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-b',
        label: '從此什麼都不用學，機器壞掉就放在那裡不管',
        sublabel: '缺乏維護與操作會讓整條產線停擺',
        isCorrect: false,
        wrongHint: '機器如果沒人設定和保養，卡住或故障時工廠就會停擺喔！員工應該如何跟著設備一起進步？',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-c',
        label: '把所有電源剪斷，偷偷藏起說明書不看',
        sublabel: '善用新設備需要依規範安全操作',
        isCorrect: false,
        wrongHint: '把電源剪斷工廠就沒辦法運作了！引進更聰明的新機器時，操作人員要怎麼提升自己的能力呢？',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-d',
        label: '每天把機器拆成碎片當作普通石頭堆起來',
        sublabel: '精密設備需依標準流程檢修保養',
        isCorrect: false,
        wrongHint: '精密設備需要專業的設定、檢查與保養，不是隨意拆毀喔！找找最積極的進修做法！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
    ],
    successFeedback: '非常正確！科技再進步，操作與維護機器的主角依然是人，員工持續學習新技能才能讓現代工廠順暢運轉！',
  },
  {
    id: 'u1-s2-05',
    signature: 'u1-s2-humans-still-needed',
    badgeLabel: '人機協作觀念',
    prompt: '有人說：「現代工廠有了自動化機械手臂，就完全不需要任何人類員工了！」這句話錯在哪裡？',
    scenario: '積木自動化產線：機械手臂忙著搬運裝箱，一旁有設計師、品管師與維修技師分工把關。',
    topicTag: 'skills',
    sceneCaption: '觀察產線旁的人機協作與品質檢驗',
    options: [
      {
        id: 'opt-a',
        label: '機械仍需人類設計產品、設定流程、把關品質與排除故障',
        sublabel: '自動化是協助人力更安全省力，並非完全不需要人',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-b',
        label: '因為機械手臂全部都是紙糊的、完全動不了',
        sublabel: '自動化機械具高效率，但需要專業人員操作與規劃',
        isCorrect: false,
        wrongHint: '現代機械手臂其實非常結實有力喔！它真正離不開人類員工的原因是什麼呢？',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-c',
        label: '因為人類只會唱歌跳舞，根本不會操作機器',
        sublabel: '員工透過專業訓練能精準操作與維護設備',
        isCorrect: false,
        wrongHint: '工廠裡的工程師、品管師和維修技師都很專業呢！想想看機器自己無法完成哪些腦力與維護工作？',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-d',
        label: '因為自動化機械每天都會自己走去超市結帳',
        sublabel: '銷售、客服與流程規劃都需要人類協作',
        isCorrect: false,
        wrongHint: '機械手臂只會照著設定好的程式工作，誰來幫它設計新產品、檢查異常與排除故障呢？',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
    ],
    successFeedback: '判斷滿分！自動化機械負責重複與繁重的步驟，而創意設計、流程控管與維修把關都離不開專業員工！',
  },
  {
    id: 'u1-s2-06',
    signature: 'u1-s2-factory-not-alone',
    badgeLabel: '破除單打獨鬥迷思',
    prompt: '積木餅乾工廠想做出美味的米餅並賣到全台各地，它能不能「完全不靠其他產業」單打獨鬥？',
    scenario: '積木食品廠出貨口：進貨區停著載稻米的卡車，出貨區排著準備送往超市的合金物流車。',
    topicTag: 'modern',
    sceneCaption: '觀察工廠進料區與合金車出貨月台',
    options: [
      {
        id: 'opt-a',
        label: '不能，必須與農漁牧原料、物流運輸、設計與零售業合作',
        sublabel: '工廠與上中下游各產業緊密分工才能完成供需',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-b',
        label: '可以，工廠不用原料也不用貨車就能讓餅乾飛進每個家庭',
        sublabel: '沒有原料就無法加工，沒有物流與商店就難以銷售',
        isCorrect: false,
        wrongHint: '想想看米餅的稻米從哪裡來？做好之後又是誰運送到街口超商呢？工廠其實非常需要夥伴幫忙喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-c',
        label: '可以，只要關起大門不跟任何行業聯絡生意就會最好',
        sublabel: '關門孤立無法取得原料與接觸顧客',
        isCorrect: false,
        wrongHint: '如果工廠不買原料也不透過物流與商店接觸消費者，餅乾就只能堆在倉庫裡囉！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-d',
        label: '可以，因為工廠自己本身就等於銀行、醫院和漁港',
        sublabel: '各行各業有不同專業分工',
        isCorrect: false,
        wrongHint: '每種產業各有專長，工廠專心做好加工製造，其他環節就和農牧、物流與服務業攜手合作！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
    ],
    successFeedback: '太棒了！工廠絕不是單打獨鬥，從原料採購、包裝設計到物流運送和商店販售，處處都需要跨業合作！',
  },
  {
    id: 'u1-s2-07',
    signature: 'u1-s2-industry-definition',
    badgeLabel: '認識家鄉工業',
    prompt: '把農民種出的茶葉加工烘焙裝罐，或把金屬與塑膠原料製成腳踏車與文具，這類「加工製造」屬於哪種產業？',
    scenario: '積木製造園區：原料經過清洗、塑形、組裝與品檢，搖身一變成各種實用的日常商品。',
    topicTag: 'modern',
    sceneCaption: '觀察原料經過加工變成成品的流程',
    options: [
      {
        id: 'opt-a',
        label: '工業（加工與製造業）',
        sublabel: '將原料透過手工或機械加工製成各類商品',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
      {
        id: 'opt-b',
        label: '近海捕撈漁業',
        sublabel: '指駕駛漁船到海面捕撈魚類',
        isCorrect: false,
        wrongHint: '近海漁業是出海捕撈天然海魚，而把原料加工、組裝變成新商品的工作屬於哪一種產業呢？',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
      {
        id: 'opt-c',
        label: '草地放牧畜牧業',
        sublabel: '指在牧場飼養乳牛、羊群或家禽',
        isCorrect: false,
        wrongHint: '畜牧業是飼養動物取得生乳或雞蛋，而把原料透過機械製成文具或腳踏車屬於另一種產業喔！',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
      {
        id: 'opt-d',
        label: '新聞採訪媒體業',
        sublabel: '指採訪報導資訊給大眾的服務業',
        isCorrect: false,
        wrongHint: '新聞採訪是傳播資訊的服務業，在廠房裡把原料加工製成實體商品屬於哪種產業呢？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
    ],
    successFeedback: '概念清晰！把各種天然或半成品原料加工、組裝製成生活商品的工作，正是家鄉的工業！',
  },
  {
    id: 'u1-s2-08',
    signature: 'u1-s2-green-factory',
    badgeLabel: '工廠節能與環保',
    prompt: '現代積木工廠在屋頂加裝太陽能發電板，並先將廢水淨化檢驗合格才排放，主要是為了達成什麼目標？',
    scenario: '積木綠色廠房：屋頂整齊鋪設太陽能板，廠房側邊設有透明循環淨水處理設施。',
    topicTag: 'eco',
    sceneCaption: '觀察屋頂太陽能板與廢水淨化管線',
    options: [
      {
        id: 'opt-a',
        label: '兼顧產業發展與環境保護，減少能源耗損與汙染',
        sublabel: '綠色製造讓工廠與家鄉生態和諧共存',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-b',
        label: '把未處理的髒水直接排進農田增加汙染',
        sublabel: '廢水淨化設備正是為了防止環境汙染',
        isCorrect: false,
        wrongHint: '工廠花心力加裝廢水淨化設備，就是為了守護乾淨的水源、避免汙染附近農田與河川喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-c',
        label: '故意讓廠房停電，讓所有商品全部停產',
        sublabel: '太陽能板可提供乾淨的再生電力輔助廠房運作',
        isCorrect: false,
        wrongHint: '太陽能板能將陽光轉換成乾淨電力，幫助工廠節能減碳，不是為了停產喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-d',
        label: '只是把屋頂當裝飾，跟節能減廢沒有任何關係',
        sublabel: '太陽能與淨水設施都是實質的環保行動',
        isCorrect: false,
        wrongHint: '太陽能發電和廢水淨化都能實際減少耗能與環境負擔，對家鄉居民和生態都很重要喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
    ],
    successFeedback: '讚喔！現代工廠除了追求生產效率，更要兼顧節能與汙染防治，保護家鄉的空氣、水源與土地！',
  },
  {
    id: 'u1-s2-09',
    signature: 'u1-s2-craft-innovation',
    badgeLabel: '傳統工藝轉型',
    prompt: '原本只燒製日用陶碗的傳統窯場，結合文創設計開發特色馬克杯與親子捏陶體驗，這展現了什麼轉變？',
    scenario: '積木文創陶藝坊：老窯場保留手拉坯技藝，並與年輕設計師聯手推出創意家鄉杯具。',
    topicTag: 'craft',
    sceneCaption: '觀察老窯場結合文創設計與體驗教室',
    options: [
      {
        id: 'opt-a',
        label: '保留傳統工藝精神，同時融入創意設計與觀光服務',
        sublabel: '傳統作坊透過創新加值吸引更多世代喜愛',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-b',
        label: '完全拋棄家鄉文化特色，禁止任何人學陶藝',
        sublabel: '親子體驗正好讓更多人認識並傳承陶藝文化',
        isCorrect: false,
        wrongHint: '開設親子捏陶體驗和保留老窯場，其實是在把珍貴的手工藝傳承給更多人認識喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-c',
        label: '代表傳統手工藝不需要任何設計與創意也能變時尚',
        sublabel: '結合文創設計能讓傳統工藝貼近現代生活',
        isCorrect: false,
        wrongHint: '題目提到窯場「結合文創設計開發特色馬克杯」，正是創意設計幫老工藝加分的例子喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-d',
        label: '把陶土改去養殖文蛤並完全停止燒陶',
        sublabel: '文創窯場仍以陶藝製作與推廣為核心',
        isCorrect: false,
        wrongHint: '老窯場依然在燒製特色杯具與推廣陶藝，只是結合了設計和觀光體驗讓它更有魅力喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
    ],
    successFeedback: '眼光獨到！傳統工藝結合現代設計與觀光體驗，既保留手藝溫度又能為家鄉創造新活力！',
  },
  {
    id: 'u1-s2-10',
    signature: 'u1-s2-division-of-labor',
    badgeLabel: '廠內分工合作',
    prompt: '在迷你合金車組裝工廠裡，有人設計外型、有人操作成型機、有人塗裝烤漆、有人檢驗裝盒，這種分工有什麼好處？',
    scenario: '合金車製造線：四個工作站依序接力，每站人員專注把關自己負責的工序。',
    topicTag: 'modern',
    sceneCaption: '觀察設計、成型、塗裝到檢驗的產線接力',
    options: [
      {
        id: 'opt-a',
        label: '大家各司其職、發揮專長，提升生產效率與產品品質',
        sublabel: '專業分工讓每一步驟更熟練精準',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-b',
        label: '讓每個步驟彼此吵架、故意拖慢出貨速度',
        sublabel: '分工合作是為了讓整條產線更流暢協調',
        isCorrect: false,
        wrongHint: '分工合作就像接力賽跑一樣，大家默契配合才能把商品做得又快又好喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-c',
        label: '代表沒人需要檢查成品有沒有瑕疵',
        sublabel: '組裝線最後仍設有專人檢驗把關品質',
        isCorrect: false,
        wrongHint: '題目特別提到有專人負責「檢驗裝盒」，專業分工讓品質檢查更仔細喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-d',
        label: '每個人都要自己同時種稻、開船又造車才算分工',
        sublabel: '分工是讓不同專長的人負責不同步驟',
        isCorrect: false,
        wrongHint: '如果一個人要包辦所有事反而忙不過來！分工的重點就是讓每個人專心做好擅長的步驟。',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
    ],
    successFeedback: '沒錯！專業分工讓每個人發揮所長、彼此接力，這正是現代工廠能兼顧效率與品質的關鍵祕訣！',
  },
  {
    id: 'u1-s2-11',
    signature: 'u1-s2-industrial-park',
    badgeLabel: '工廠與園區規劃',
    prompt: '許多現代工廠會集中規劃在道路寬敞、水電穩定的工業區裡，這樣規劃最主要的原因是什麼？',
    scenario: '積木產業園區：寬闊道路方便貨車進出，並設有統一的汙水處理廠與環保監測站。',
    topicTag: 'eco',
    sceneCaption: '觀察工業園區的交通動線與集中環保設施',
    options: [
      {
        id: 'opt-a',
        label: '方便原料與商品運輸，並能集中管理安全與汙染防治',
        sublabel: '妥善規劃工業區兼顧交通效率與社區生活品質',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-b',
        label: '讓大型載貨卡車全部擠進窄小的住宅巷弄裡',
        sublabel: '規劃工業區正是為了避免干擾住宅區安寧與交通',
        isCorrect: false,
        wrongHint: '把工廠集中在道路寬敞的工業區，正好能避免大貨車開進住宅窄巷干擾居民喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-c',
        label: '為了讓工廠每天都處於斷水斷電的狀態',
        sublabel: '穩定水電是工業區維持生產的基本條件',
        isCorrect: false,
        wrongHint: '題目提到工業區「水電穩定」，是為了讓工廠順利生產並安全運轉喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-d',
        label: '把所有公園綠地和學校都搬進機器轟隆的廠房內',
        sublabel: '適度區隔工業區與住宅文教區能提升環境品質',
        isCorrect: false,
        wrongHint: '把廠房集中在工業區，就是為了讓學校與住家保有安靜清新的生活空間喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
    ],
    successFeedback: '答對了！規劃完善的工業區既方便原料與成品進出，也能集中做好環保與安全管理，保護社區品質！',
  },
  {
    id: 'u1-s2-12',
    signature: 'u1-s2-tourism-factory',
    badgeLabel: '觀光工廠體驗',
    prompt: '家鄉的糕餅工廠開放透明玻璃參觀走廊，讓大小朋友看衛生製程並體驗動手烘焙，這帶來什麼好處？',
    scenario: '積木糕餅觀光工廠：透過明亮玻璃窗看見乾淨的烘烤輸送帶，並有導覽解說家鄉食材。',
    topicTag: 'modern',
    sceneCaption: '觀察透明參觀走廊與親子烘焙體驗區',
    options: [
      {
        id: 'opt-a',
        label: '讓民眾認識衛生製作流程、建立信任並推廣家鄉品牌',
        sublabel: '工業結合觀光教育能拉近工廠與消費者的距離',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-b',
        label: '把不衛生的製作過程藏起來不給任何人看到',
        sublabel: '開放透明參觀走廊正好代表對衛生品質有信心',
        isCorrect: false,
        wrongHint: '工廠敢打開透明玻璃窗讓大家看製程，正好代表它重視衛生且願意公開接受檢驗喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-c',
        label: '讓參觀的小朋友全部取代專業技師去維修高壓電機',
        sublabel: '體驗活動為安全有趣的烘焙手作，非危險維修',
        isCorrect: false,
        wrongHint: '小朋友體驗的是安全好玩的糕餅烘焙手作，專業機器設備仍由合格技師負責喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-d',
        label: '強迫工廠停止製作任何糕餅改去賣報紙',
        sublabel: '觀光工廠仍以糕餅製造為本業，搭配導覽服務加值',
        isCorrect: false,
        wrongHint: '觀光工廠依然在做香噴噴的糕餅，只是多了參觀與手作體驗讓大家更喜歡它的商品喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
    ],
    successFeedback: '非常棒！觀光工廠把製造業與觀光服務結合，讓消費者眼見為憑吃得更安心，也幫家鄉產業打響名號！',
  },
  {
    id: 'u1-s2-13',
    signature: 'u1-s2-factory-design-collab',
    badgeLabel: '工業與設計合作',
    prompt: '現代運動鞋工廠除了用機械把鞋底和鞋面牢牢貼合，還常與設計師及門市服務人員合作，這說明了什麼？',
    scenario: '積木運動鞋研發站：設計師繪製透氣鞋款、工廠精準製造、門市收集試穿回饋。',
    topicTag: 'skills',
    sceneCaption: '觀察設計研發、機械生產與門市回饋合作',
    options: [
      {
        id: 'opt-a',
        label: '工業與設計、銷售服務業緊密合作，才能做出貼近需求的好產品',
        sublabel: '跨領域協力讓產品兼顧耐用、美觀與舒適',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-b',
        label: '工廠做出鞋子後完全不必在意穿起來舒不舒服',
        sublabel: '透過門市回饋與設計改良才能讓鞋子更好穿',
        isCorrect: false,
        wrongHint: '就是因為在意大家穿起來舒不舒服、好不好看，工廠才會和設計師與門市一起討論改良喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
      {
        id: 'opt-c',
        label: '設計師和門市人員全都屬於沿海捕撈漁業',
        sublabel: '設計與零售屬於專業與商業服務業',
        isCorrect: false,
        wrongHint: '設計師和門市人員提供的是創意設計與銷售協助，屬於服務業喔！再想想這展現了什麼精神？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-d',
        label: '工廠應該自己包辦所有設計與開店，絕對不和別人合作',
        sublabel: '專業合作比單打獨鬥更能提升品質與創意',
        isCorrect: false,
        wrongHint: '和不同領域的專業夥伴分工合作，能讓鞋子既有好外型又有扎實品質喔！',
        misconceptionTag: 'soc4b_u1_factory_skills_collab',
      },
    ],
    successFeedback: '分析超透徹！工廠把關製造品質，加上設計師的巧思與門市服務回饋，就能打造最受歡迎的生活好物！',
  },
  {
    id: 'u1-s2-14',
    signature: 'u1-s2-evolution-daily-impact',
    badgeLabel: '古今工業演變',
    prompt: '從早期小規模家庭手工作坊演變到現代自動化機械工廠，對我們日常生活最直接的幫助是什麼？',
    scenario: '積木城生活百貨：架上擺滿安全耐用的書包、文具、餐盒與乾淨包裝食品。',
    topicTag: 'compare',
    sceneCaption: '體會現代工業發展帶給生活的便利',
    options: [
      {
        id: 'opt-a',
        label: '生活用品種類更多元、供應更充足且品質規格更穩定',
        sublabel: '工業進步提升了日常用品的供給能力與一致性',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
      {
        id: 'opt-b',
        label: '以後再也買不到任何紙張、文具和乾淨食物',
        sublabel: '現代工業大幅提升了民生用品的供應量',
        isCorrect: false,
        wrongHint: '剛好相反喔！現代工廠產量高又穩定，讓我們更容易買到各式各樣的文具與生活用品。',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
      {
        id: 'opt-c',
        label: '所有農田和魚塭從此都消失不需要生產糧食',
        sublabel: '工業仍需農漁牧原料，三類產業相輔相成',
        isCorrect: false,
        wrongHint: '食品工廠仍然需要農夫、漁民和牧農提供的天然原料，工業並不能取代農漁牧業喔！',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
      {
        id: 'opt-d',
        label: '傳統手工藝品變得完全沒有任何文化保存價值',
        sublabel: '傳統手工藝仍具珍貴文化價值與獨特美感',
        isCorrect: false,
        wrongHint: '現代工業雖然方便大量生產，但傳統竹編、陶藝等手工藝依然是非常值得珍惜的家鄉文化喔！',
        misconceptionTag: 'soc4b_u1_handcraft_vs_factory',
      },
    ],
    successFeedback: '總結滿分！工業從手工演進到自動化機械，讓日常用品更豐富、品質更穩定，同時我們也能珍惜傳統手藝！',
  },
];

export function generateSocial4bU1Stage2Round(
  options: Social4bU1RoundOptions = {}
): Social4bU1Stage2Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_social_u1_stage2',
    pool: STAGE2_POOL,
    getId: (item) => item.id,
    count: 5,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => ({
    ...q,
    options: shuffleArray(q.options, rng),
  }));
}

/* ============================================================================
 * 5. 關卡 3【合金車城服務業大搜查】（1-3 家鄉的服務業：14 題抽 5 題）
 * ========================================================================== */

export type Stage3TopicTag = 'retail' | 'finance' | 'logistics' | 'media' | 'care' | 'hospitality';

export interface Social4bU1Stage3Question {
  id: string;
  signature: string;
  badgeLabel: string;
  prompt: string;
  scenario: string;
  topicTag: Stage3TopicTag;
  sceneCaption: string;
  options: Social4bU1ChoiceOption[];
  successFeedback: string;
}

const STAGE3_POOL: readonly Social4bU1Stage3Question[] = [
  {
    id: 'u1-s3-01',
    signature: 'u1-s3-convenience-store',
    badgeLabel: '超商與零售服務',
    prompt: '街口便利商店不只販售麵包和飲料，還提供現煮咖啡、代收水電費與包裹寄取，這屬於哪一種產業？',
    scenario: '合金車城轉角超商：明亮櫃檯旁有咖啡機、寄件收銀台與整齊的冷藏飲品架。',
    topicTag: 'retail',
    sceneCaption: '觀察街口超商的多元生活服務櫃檯',
    options: [
      {
        id: 'opt-a',
        label: '服務業（零售與生活便利服務）',
        sublabel: '提供商品販售、沖泡飲品與代收寄取等生活協助',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-b',
        label: '工業（因為店裡有咖啡機和微波爐）',
        sublabel: '超商使用家電是為了即時服務顧客，並非大量製造加工廠',
        isCorrect: false,
        wrongHint: '小心這個常見陷阱喔！超商煮咖啡、代收費用是為了直接提供生活便利給顧客，不是大量製造商品的工廠喔！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-c',
        label: '沿海魚塭養殖漁業',
        sublabel: '養殖漁業是在沿海魚塭培育水產',
        isCorrect: false,
        wrongHint: '街口便利商店並不是在魚塭裡養魚喔！想一想，協助居民買東西、繳費與取貨的是哪種產業？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-d',
        label: '草地牧場畜牧業',
        sublabel: '畜牧業是在牧場飼養乳牛或家禽',
        isCorrect: false,
        wrongHint: '超商雖然賣鮮奶，但乳牛是在牧場養的，超商櫃檯提供的是哪一種貼近生活的產業呢？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
    ],
    successFeedback: '抓到重點囉！便利商店販售商品、煮咖啡、代收帳單與寄取包裹，都是貼心滿足生活需求的服務業！',
  },
  {
    id: 'u1-s3-02',
    signature: 'u1-s3-bank-finance',
    badgeLabel: '金融銀行服務',
    prompt: '媽媽帶著存摺到銀行辦理開戶、存提款、匯款與理財諮詢，銀行行員從事的是哪一類工作？',
    scenario: '合金車城銀行大廳：行員在服務櫃檯親切核對資料，協助居民安全管理金錢。',
    topicTag: 'finance',
    sceneCaption: '觀察銀行大廳櫃檯與自動提款機區域',
    options: [
      {
        id: 'opt-a',
        label: '金融服務業',
        sublabel: '提供開戶、存提款、匯款與金融諮詢的專業服務',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-b',
        label: '丘陵茶園農業',
        sublabel: '在山坡種植與採摘茶葉',
        isCorrect: false,
        wrongHint: '銀行行員是在室內櫃檯協助辦理存提款與金融業務，不是在山坡種茶喔！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-c',
        label: '自動化食品加工業',
        sublabel: '在工廠將食材加工裝罐',
        isCorrect: false,
        wrongHint: '銀行並沒有用機器加工製造食品，它幫大家保管金錢與辦理轉帳，屬於哪種服務業呢？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-d',
        label: '近海漁船捕撈業',
        sublabel: '駕船出海捕撈海魚',
        isCorrect: false,
        wrongHint: '想想銀行裡提供的開戶、存款與理財諮詢，是幫助居民處理哪一方面需求的服務業？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
    ],
    successFeedback: '答對了！銀行協助大家安全存放金錢、辦理匯款與提供金融諮詢，是家鄉重要的金融服務業！',
  },
  {
    id: 'u1-s3-03',
    signature: 'u1-s3-logistics-truck',
    badgeLabel: '運輸與物流服務',
    prompt: '迷你合金貨車隊每天清晨把生鮮蔬果、鮮奶與網購包裹準時送往各地超商與住家，這屬於哪種產業？',
    scenario: '合金車城轉運大道：一輛輛整齊的配送小貨車裝滿分類貨箱，依路線準時出發。',
    topicTag: 'logistics',
    sceneCaption: '觀察合金物流小貨車沿著街區配送包裹',
    options: [
      {
        id: 'opt-a',
        label: '服務業（運輸與物流業）',
        sublabel: '負責將貨物與生鮮安全準時送達目的地',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-b',
        label: '平原水稻農業',
        sublabel: '在農田耕作並收割稻穀',
        isCorrect: false,
        wrongHint: '貨車司機和物流員是幫忙把農產或包裹運送到各地，並沒有下田種稻喔！想想這屬於哪一種產業？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-c',
        label: '工業（只負責把貨車零件熔化重鑄）',
        sublabel: '運輸物流是運用車輛提供配送服務',
        isCorrect: false,
        wrongHint: '造貨車的車廠才是工業，而開著貨車把生鮮與包裹準時送到你家門口的屬於哪一類服務呢？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-d',
        label: '草地乳牛畜牧業',
        sublabel: '在牧場飼養牲畜取得生乳',
        isCorrect: false,
        wrongHint: '物流車隊幫牧場與工廠把瓶裝鮮奶運送到商店，這項配送工作本身屬於哪種產業呢？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
    ],
    successFeedback: '調度成功！把各地生鮮與包裹安全準時送達的運輸物流車隊，正是串聯家鄉生活的重要服務業！',
  },
  {
    id: 'u1-s3-04',
    signature: 'u1-s3-news-media',
    badgeLabel: '新聞與媒體服務',
    prompt: '記者帶著攝影器材前往活動現場採訪、查證事實，並透過電視或網路向大家報導天氣與新聞，這屬於哪種產業？',
    scenario: '合金車城新聞採訪車：記者正記錄社區節慶與最新氣象預報，傳遞實用訊息給居民。',
    topicTag: 'media',
    sceneCaption: '觀察新聞採訪車與播報傳播中心',
    options: [
      {
        id: 'opt-a',
        label: '服務業（新聞與傳播媒體業）',
        sublabel: '為大眾蒐集查證並傳遞即時資訊與知識',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-b',
        label: '傳統竹編手工藝工業',
        sublabel: '使用竹材手工編織器物',
        isCorrect: false,
        wrongHint: '記者提供的是新聞採訪與資訊傳遞，不是在作坊裡編織實體竹籃喔！想想這屬於哪一種產業？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-c',
        label: '沿海魚塭養殖業',
        sublabel: '在魚塭照顧魚蝦成長',
        isCorrect: false,
        wrongHint: '記者雖然可能會去採訪魚塭防寒新聞，但「採訪報導資訊」這項專業工作屬於哪種產業呢？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-d',
        label: '高山果園種植業',
        sublabel: '在山坡照料果樹採收水果',
        isCorrect: false,
        wrongHint: '傳遞氣象預報與生活新聞是滿足大眾「資訊需求」的工作，再想想它歸類在哪種產業！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
    ],
    successFeedback: '非常敏銳！新聞媒體業透過採訪、查證與報導讓大家掌握天氣與家鄉大小事，也是重要的服務業！',
  },
  {
    id: 'u1-s3-05',
    signature: 'u1-s3-medical-care',
    badgeLabel: '醫療照護服務',
    prompt: '社區診所的醫師細心看診、護理師幫忙測量體溫並衛教、藥師核對用藥安全，這類守護健康的工作屬於哪種產業？',
    scenario: '合金車城社區診所：親切的醫護團隊細心傾聽居民症狀，協助大家恢復健康。',
    topicTag: 'care',
    sceneCaption: '觀察社區診所與醫護照護空間',
    options: [
      {
        id: 'opt-a',
        label: '醫療照護服務業',
        sublabel: '運用醫療專業守護家鄉居民的身心健康',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-b',
        label: '機械零件製造工業',
        sublabel: '在工廠加工生產機械零件',
        isCorrect: false,
        wrongHint: '看診、護理與用藥指導是運用專業照護人的健康，不是在工廠生產機械零件喔！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-c',
        label: '溫室蔬菜種植農業',
        sublabel: '在溫室栽種新鮮蔬果',
        isCorrect: false,
        wrongHint: '醫師、護理師與藥師提供的是專業健康照護，不屬於種植作物的農業喔！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-d',
        label: '遠洋捕撈漁業',
        sublabel: '駕駛大型漁船出海捕撈水產',
        isCorrect: false,
        wrongHint: '社區診所就在家鄉街區裡守護大家的健康，想想這屬於哪一種貼近生活的服務業？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
    ],
    successFeedback: '答對囉！醫師、護理師與藥師用專業守護家鄉每個人的健康，是最令人安心的醫療照護服務業！',
  },
  {
    id: 'u1-s3-06',
    signature: 'u1-s3-dining-tourism',
    badgeLabel: '餐飲與觀光服務',
    prompt: '假日與家人一同出遊入住溫馨旅店、品嘗在地小吃館並參加導覽員解說，這些工作人員主要屬於哪一種產業？',
    scenario: '合金車城觀光街區：旅店接待員熱情迎賓，小吃館端出熱騰騰的在地料理。',
    topicTag: 'hospitality',
    sceneCaption: '觀察旅店、小吃館與觀光導覽站',
    options: [
      {
        id: 'opt-a',
        label: '餐飲與觀光旅宿服務業',
        sublabel: '提供美食餐飲、住宿接待與文化導覽服務',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-b',
        label: '鋼鐵冶煉重工業',
        sublabel: '在高溫煉鋼廠製造大型鋼材',
        isCorrect: false,
        wrongHint: '小吃館、旅店和導覽員是招待旅客吃飯、住宿與認識家鄉，不是煉鋼工廠喔！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-c',
        label: '草地蛋雞畜牧業',
        sublabel: '在牧場飼養蛋雞收集雞蛋',
        isCorrect: false,
        wrongHint: '小吃館雖然會向牧場採買雞蛋料理，但旅店、小吃館與導覽員本身提供的是哪種服務呢？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-d',
        label: '平原水稻栽培業',
        sublabel: '在平原水田耕種稻米',
        isCorrect: false,
        wrongHint: '接待旅客用餐、住宿與解說風景，屬於滿足休閒生活需求的哪種產業呢？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
    ],
    successFeedback: '太棒了！餐飲小吃、旅宿接待與觀光導覽都屬於服務業，讓旅客深入體驗家鄉的美味與人情味！',
  },
  {
    id: 'u1-s3-07',
    signature: 'u1-s3-repair-haircut',
    badgeLabel: '生活維修服務',
    prompt: '家裡冷氣故障請電器維修師傅到府檢修，以及週末到理髮店請設計師剪頭髮，這些工作屬於哪種產業？',
    scenario: '合金車城社區街角：維修小貨車停在門口檢修家電，隔壁明亮的理髮店正為客人修剪髮型。',
    topicTag: 'retail',
    sceneCaption: '觀察家電維修站與社區理髮店',
    options: [
      {
        id: 'opt-a',
        label: '服務業（生活與專業技術服務）',
        sublabel: '運用專業技術協助居民解決日常維修與儀容需求',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-b',
        label: '丘陵果樹栽培農業',
        sublabel: '在丘陵種植果樹採收水果',
        isCorrect: false,
        wrongHint: '修理冷氣和剪頭髮都不是在種水果喔！想想他們提供專業手藝來協助居民生活，屬於哪種產業？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-c',
        label: '沿海漁港捕撈業',
        sublabel: '駕駛漁船出海捕魚',
        isCorrect: false,
        wrongHint: '電器維修和理髮都是社區裡直接服務居民日常需求的專業工作喔！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-d',
        label: '乳牛牧場畜牧業',
        sublabel: '在草地牧場飼養乳牛',
        isCorrect: false,
        wrongHint: '這兩種工作既不是種農作也不是養動物，而是用專業技能幫忙解決生活大小事的產業喔！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
    ],
    successFeedback: '答對囉！家電維修師傅與美髮設計師靠專業技術解決生活需求，都是不可或缺的社區服務業！',
  },
  {
    id: 'u1-s3-08',
    signature: 'u1-s3-service-core-feature',
    badgeLabel: '認識服務業核心',
    prompt: '比較農漁牧業、工業與服務業，下列哪一句話最能說明「服務業」的核心工作特色？',
    scenario: '合金車城街道全景：商店、銀行、診所、公車站與物流車隊每天忙碌運作。',
    topicTag: 'retail',
    sceneCaption: '綜合觀察合金車城多元服務街區',
    options: [
      {
        id: 'opt-a',
        label: '提供商品販售、運輸、資訊或專業協助來滿足生活需求',
        sublabel: '服務業型態多元，緊密融入居民每一天的食衣住行育樂',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-b',
        label: '只在大海裡捕撈魚蝦，絕對不會在城市街道出現',
        sublabel: '服務業遍布城鄉街區，涵蓋食衣住行各領域',
        isCorrect: false,
        wrongHint: '大街小巷裡的超商、診所、銀行和公車全都是服務業喔！想想看它們共同為居民提供什麼？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-c',
        label: '只能販賣一種商品，不能提供醫療、金融或交通協助',
        sublabel: '服務業包含零售、金融、交通、醫療、餐飲、媒體等多元類型',
        isCorrect: false,
        wrongHint: '服務業其實超級多元！除了賣東西，看病、存錢、搭公車、收包裹和看新聞全都是服務業喔！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-d',
        label: '完全不需要與農漁牧業或工業有任何往來',
        sublabel: '服務業常協助運送與販售農漁牧與工廠產品',
        isCorrect: false,
        wrongHint: '超商架上的餅乾和鮮奶都是農漁牧與工廠生產出來的，服務業跟其他產業其實是最佳拍檔！',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
    ],
    successFeedback: '概念超紮實！服務業涵蓋販售、運輸、金融、醫療、餐飲與媒體等多元協助，讓家鄉生活更便利舒適！',
  },
  {
    id: 'u1-s3-09',
    signature: 'u1-s3-cold-chain-truck',
    badgeLabel: '冷藏物流服務',
    prompt: '生鮮牛奶、草莓與冷凍魚片在合金車隊配送途中，為什麼要特別使用配備冷藏保冰設備的貨車？',
    scenario: '合金車城低溫車隊：銀白色冷藏貨箱維持穩定低溫，將生鮮食品送往各家門市。',
    topicTag: 'logistics',
    sceneCaption: '觀察低溫冷藏合金貨車的保鮮設備',
    options: [
      {
        id: 'opt-a',
        label: '保持穩定低溫新鮮，避免生鮮食品在運送途中變質',
        sublabel: '專業低溫物流守住食品新鮮與食用安全',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-b',
        label: '為了把整車草莓在路上直接烤熟做成熱湯',
        sublabel: '冷藏設備是維持低溫而非加熱烹煮',
        isCorrect: false,
        wrongHint: '冷藏車廂裡是冰冰涼涼的，不是烤箱喔！想想牛奶和魚片最怕遇到高溫發生什麼事？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-c',
        label: '只是為了讓貨車外觀顏色看起來更亮，沒有保鮮作用',
        sublabel: '低溫控溫設備對生鮮品質至關重要',
        isCorrect: false,
        wrongHint: '冷藏貨車裡裝有專業製冷控溫裝置，能幫易腐壞的生鮮食品在路途中保住新鮮喔！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-d',
        label: '因為普通貨車無法走在鋪好柏油的馬路上',
        sublabel: '不同貨車依貨物特性配備常溫或低溫車廂',
        isCorrect: false,
        wrongHint: '普通貨車當然能走柏油路，運送牛奶和魚片選用冷藏車是為了「溫度保鮮」喔！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
    ],
    successFeedback: '太厲害了！低溫冷藏物流車隊全程控溫，讓產地的鮮奶、蔬果與魚片能新鮮又安全地抵達每家商店！',
  },
  {
    id: 'u1-s3-10',
    signature: 'u1-s3-public-transit',
    badgeLabel: '大眾交通服務',
    prompt: '公車司機、火車駕駛與站務人員每天準時接送通勤上班族與上學的學生，他們對家鄉有什麼重要貢獻？',
    scenario: '合金車城轉運站：低地板公車平穩進站，站務人員引導長輩與小朋友安全上車。',
    topicTag: 'logistics',
    sceneCaption: '觀察社區公車站與大眾運輸接駁線',
    options: [
      {
        id: 'opt-a',
        label: '提供安全便利的大眾交通服務，串聯家鄉各地生活圈',
        sublabel: '運輸服務業讓人流移動順暢，也幫助減少塞車與排碳',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_service_gratitude',
      },
      {
        id: 'opt-b',
        label: '只載運農田裡的稻草，從不提供居民搭乘服務',
        sublabel: '大眾運輸專為載送居民通勤、就學與出遊',
        isCorrect: false,
        wrongHint: '公車和火車每天都在接送居民上學、上班與拜訪親友喔！想想他們對家鄉交通有什麼貢獻？',
        misconceptionTag: 'soc4b_u1_service_gratitude',
      },
      {
        id: 'opt-c',
        label: '讓沒有開車的長輩和小朋友都出不了家門',
        sublabel: '友善大眾運輸讓長輩與學生也能安心外出',
        isCorrect: false,
        wrongHint: '剛好相反喔！就是因為有公車和火車等大眾運輸服務，沒開車的長輩和學生才能方便出門！',
        misconceptionTag: 'soc4b_u1_service_gratitude',
      },
      {
        id: 'opt-d',
        label: '在火車站大廳裡大片種植茶樹和果樹',
        sublabel: '車站主要提供交通轉乘與旅客服務',
        isCorrect: false,
        wrongHint: '火車站和公車站是提供交通移動服務的地方，連結家鄉不同城鎮的生活圈喔！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
    ],
    successFeedback: '答對了！大眾運輸從業人員風雨無阻堅守班次，讓居民通勤、上學與出遊既安全又便利！',
  },
  {
    id: 'u1-s3-11',
    signature: 'u1-s3-gratitude-respect',
    badgeLabel: '感謝各行各業',
    prompt: '深夜或假日裡，仍有急診醫護人員、客運司機、物流員與超商店員堅守崗位，我們應該抱持什麼態度？',
    scenario: '合金車城星夜街景：街角超商與社區急診室亮著溫暖燈光，守護夜晚仍需協助的居民。',
    topicTag: 'care',
    sceneCaption: '觀察夜間堅守崗位的超商與醫療站',
    options: [
      {
        id: 'opt-a',
        label: '體會各行各業的辛勞與付出，心懷尊重並真誠感謝',
        sublabel: '每個職業都為社會運作貢獻心力，值得禮貌對待',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_service_gratitude',
      },
      {
        id: 'opt-b',
        label: '覺得他們服務我們是理所當然的，不必說謝謝',
        sublabel: '禮貌與感謝能讓辛苦付出的工作人員感到溫暖',
        isCorrect: false,
        wrongHint: '換位想想看，在大家休息的時候他們還辛苦值班守護生活便利，一句禮貌的謝謝會讓他們多開心呢！',
        misconceptionTag: 'soc4b_u1_service_gratitude',
      },
      {
        id: 'opt-c',
        label: '認為只有坐辦公室的工作才偉大，其他行業都不重要',
        sublabel: '職業無分貴賤，各行各業缺一不可',
        isCorrect: false,
        wrongHint: '少了司機、店員、清潔隊員、農夫或醫護人員，大家的生活立刻就會大打結喔！每個行業都同樣重要！',
        misconceptionTag: 'soc4b_u1_service_gratitude',
      },
      {
        id: 'opt-d',
        label: '故意把店裡商品弄亂或對工作人員大呼小叫',
        sublabel: '尊重他人勞動成果並遵守秩序是公民好素養',
        isCorrect: false,
        wrongHint: '這樣會增加工作人員的負擔喔！尊重每個行業的辛勞、保持禮貌與秩序才是好公民！',
        misconceptionTag: 'soc4b_u1_service_gratitude',
      },
    ],
    successFeedback: '暖心滿分！各行各業都在不同時段默默支撐家鄉運作，體會他們的辛勞並說聲謝謝，社會會更溫暖！',
  },
  {
    id: 'u1-s3-12',
    signature: 'u1-s3-logistics-helps-farms',
    badgeLabel: '服務業支援百業',
    prompt: '現代線上購物與宅配物流服務越來越發達，對偏遠鄉鎮的小農和在地特色工坊有什麼幫助？',
    scenario: '合金車城山區收件站：宅配貨車開進偏鄉果園載走新鮮水果箱，準備寄給各地訂戶。',
    topicTag: 'logistics',
    sceneCaption: '觀察宅配車隊將偏鄉特產送往各縣市',
    options: [
      {
        id: 'opt-a',
        label: '讓特色農產與手作商品能快速銷往全台，拓展更多客源',
        sublabel: '物流與電商服務幫偏鄉產業打破距離限制',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_service_gratitude',
      },
      {
        id: 'opt-b',
        label: '害偏鄉小農從此完全賣不掉任何一顆水果',
        sublabel: '宅配與網購反而讓更多外縣市家庭買得到小農水果',
        isCorrect: false,
        wrongHint: '有了線上訂購和宅配車隊，就算沒親自開車上山，也能訂購偏鄉小農種的新鮮水果喔！',
        misconceptionTag: 'soc4b_u1_service_gratitude',
      },
      {
        id: 'opt-c',
        label: '規定所有果農都必須把果園改成銀行大廳',
        sublabel: '物流服務是協助果農配送，讓農民專心種出好水果',
        isCorrect: false,
        wrongHint: '宅配服務讓農民可以專心把水果顧好，運送和收件就交給專業物流車隊分工合作喔！',
        misconceptionTag: 'soc4b_u1_service_gratitude',
      },
      {
        id: 'opt-d',
        label: '只能寄送空紙箱，絕對不能運送家鄉農產品',
        sublabel: '生鮮與特產宅配是台灣物流常見服務',
        isCorrect: false,
        wrongHint: '包裝妥當的農產與特產都能透過宅配車隊新鮮送達，這對偏鄉小農有什麼好處呢？',
        misconceptionTag: 'soc4b_u1_service_gratitude',
      },
    ],
    successFeedback: '分析超棒！發達的網路與宅配物流幫偏鄉小農和特色工坊突破地理限制，讓家鄉好味道飄香全台！',
  },
  {
    id: 'u1-s3-13',
    signature: 'u1-s3-spot-non-service',
    badgeLabel: '行業分類偵探',
    prompt: '在合金車城的四位居民中，哪一位的工作「不屬於服務業」，而是屬於農漁牧業？',
    scenario: '合金車城職業點名板：比對四位居民每天實際的工作地點與主要內容。',
    topicTag: 'media',
    sceneCaption: '依工作內容仔細區分服務業與農漁牧業',
    options: [
      {
        id: 'opt-a',
        label: '在沿海魚塭照顧文蛤成長並定期檢視水質的養殖漁民',
        sublabel: '屬於沿海養殖漁業（農漁牧業）',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-b',
        label: '在街口超商協助顧客結帳、代收帳單並煮咖啡的店員',
        sublabel: '超商店員屬於零售生活服務業',
        isCorrect: false,
        wrongHint: '超商店員賣東西、煮咖啡和代收費用是典型的服務業喔！題目要找「不屬於服務業」的那一位！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-c',
        label: '在銀行櫃檯幫忙辦理開戶、存提款與理財諮詢的行員',
        sublabel: '銀行行員屬於金融服務業',
        isCorrect: false,
        wrongHint: '銀行行員從事金融服務業喔！再找找哪一位是在自然環境裡種植、養殖或飼養生物？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-d',
        label: '開著合金小貨車把包裹與鮮奶準時送達社區的物流司機',
        sublabel: '物流司機屬於運輸物流服務業',
        isCorrect: false,
        wrongHint: '物流司機提供貨物配送服務，屬於運輸服務業喔！再看一次哪一位屬於農漁牧業？',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
    ],
    successFeedback: '火眼金睛！超商、銀行與物流都屬於服務業，只有照料魚塭水產的養殖漁民屬於農漁牧業！',
  },
  {
    id: 'u1-s3-14',
    signature: 'u1-s3-modern-service-tech',
    badgeLabel: '現代服務新工具',
    prompt: '現在許多超市、圖書館與餐飲店導入行動支付、自助借還書機與線上預約取餐，這展現服務業的哪種趨勢？',
    scenario: '合金車城智慧門市：顧客使用行動條碼快速結帳，減少排隊等待時間。',
    topicTag: 'retail',
    sceneCaption: '觀察導入智慧結帳與線上預約的現代商店',
    options: [
      {
        id: 'opt-a',
        label: '善用科技工具提升結帳與取貨效率，讓生活更便利',
        sublabel: '科技輔助服務流程，縮短等待時間並提升體驗',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-b',
        label: '代表這些商店已經改成專門挖掘煤礦的採礦場',
        sublabel: '導入數位工具仍是為了升級顧客服務體驗',
        isCorrect: false,
        wrongHint: '加入自助結帳和線上預約並沒有改變它們服務居民的本質，依然是服務業喔！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-c',
        label: '故意讓結帳步驟變得更繁瑣、讓大家排隊等更久',
        sublabel: '智慧工具的目標是省時便利',
        isCorrect: false,
        wrongHint: '線上預約和行動支付能減少找零與現場久候，是為了讓大家的日常更有效率喔！',
        misconceptionTag: 'soc4b_u1_service_classification',
      },
      {
        id: 'opt-d',
        label: '讓所有店員從此都不用補貨也不用幫忙解答顧客疑問',
        sublabel: '店員仍負責補貨、整理環境與貼心協助顧客',
        isCorrect: false,
        wrongHint: '科技工具能幫忙加快結帳，但遇到不熟悉機器操作或需要商品介紹時，店員的溫暖協助還是很關鍵喔！',
        misconceptionTag: 'soc4b_u1_service_gratitude',
      },
    ],
    successFeedback: '答對囉！現代服務業結合數位科技工具提升便利度，再加上店員的親切協助，讓生活體驗更升級！',
  },
];

export function generateSocial4bU1Stage3Round(
  options: Social4bU1RoundOptions = {}
): Social4bU1Stage3Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_social_u1_stage3',
    pool: STAGE3_POOL,
    getId: (item) => item.id,
    count: 5,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => ({
    ...q,
    options: shuffleArray(q.options, rng),
  }));
}

/* ============================================================================
 * 6. 關卡 4【從產地到餐桌供應鏈拼圖】（跨產業分工合作：14 題抽 5 題）
 * ========================================================================== */

export type SupplyChainStationId = 'farm' | 'factory' | 'logistics' | 'retail';

export interface Social4bU1Stage4Question {
  id: string;
  signature: string;
  badgeLabel: string;
  productName: string;
  prompt: string;
  scenario: string;
  /** 僅供答對後亮起確認對應站點，答對前 UI 嚴禁預先高亮 */
  solvedHighlightStation: SupplyChainStationId | 'all';
  options: Social4bU1ChoiceOption[];
  successFeedback: string;
}

const STAGE4_POOL: readonly Social4bU1Stage4Question[] = [
  {
    id: 'u1-s4-01',
    signature: 'u1-s4-milk-ranch',
    badgeLabel: '瓶裝鮮奶供應鏈',
    productName: '瓶裝鮮奶',
    prompt: '追蹤「瓶裝鮮奶」的旅程：牧農在草地牧場照料乳牛並收集新鮮生乳，這個起始環節屬於哪種產業？',
    scenario: '瓶裝鮮奶接力賽：從青翠牧場擠出新鮮生乳，準備交給下一棒處理。',
    solvedHighlightStation: 'farm',
    options: [
      {
        id: 'opt-a',
        label: '畜牧業（農漁牧業提供天然原料）',
        sublabel: '供應鏈第一棒：取得新鮮生乳原料',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-b',
        label: '工業（把鮮奶裝罐印條碼）',
        sublabel: '殺菌裝瓶才是工廠的加工環節',
        isCorrect: false,
        wrongHint: '現在鮮奶還沒送進工廠殺菌裝瓶喔！在牧場養乳牛、擠生乳屬於哪一個起始產業？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-c',
        label: '物流運輸服務業',
        sublabel: '貨車配送是負責在各站之間運送',
        isCorrect: false,
        wrongHint: '物流貨車負責把東西運來運去，而在草地牧場飼養乳牛取生乳屬於哪一類產業呢？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-d',
        label: '零售超商服務業',
        sublabel: '超商是最後上架結帳給消費者的環節',
        isCorrect: false,
        wrongHint: '超商是旅程最後把瓶裝鮮奶賣給我們的地方，牧場擠生乳則是旅程的最前端喔！',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
    ],
    successFeedback: '接力第一棒答對！草地牧場飼養乳牛收集生乳，是鮮奶供應鏈裡提供原料的畜牧業！',
  },
  {
    id: 'u1-s4-02',
    signature: 'u1-s4-milk-factory',
    badgeLabel: '瓶裝鮮奶供應鏈',
    productName: '瓶裝鮮奶',
    prompt: '乳品工廠將生乳經過高溫殺菌、品管檢驗並自動密封裝進紙盒與奶瓶，這個環節屬於供應鏈的哪一站？',
    scenario: '瓶裝鮮奶接力賽：輸送帶上的潔淨奶瓶完成殺菌充填與封蓋，準備裝箱冷藏。',
    solvedHighlightStation: 'factory',
    options: [
      {
        id: 'opt-a',
        label: '工業（加工殺菌與包裝製造）',
        sublabel: '把生乳原料安全加工成方便飲用的瓶裝鮮奶',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-b',
        label: '沿海捕撈漁業',
        sublabel: '指駕船出海捕撈海魚',
        isCorrect: false,
        wrongHint: '這是在乳品工廠裡殺菌和裝瓶，不是在海上捕魚喔！想想「加工與包裝」屬於四站中的哪一站？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-c',
        label: '商店門市零售服務業',
        sublabel: '門市負責陳列販售與結帳服務',
        isCorrect: false,
        wrongHint: '鮮奶還在工廠的自動化輸送帶上殺菌裝瓶，還沒送到便利商店架上賣給顧客喔！',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-d',
        label: '丘陵果樹種植農業',
        sublabel: '在山坡照料果樹採收水果',
        isCorrect: false,
        wrongHint: '種水果屬於農業，而用機械把生乳殺菌並密封裝瓶屬於哪一種產業呢？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
    ],
    successFeedback: '準確接棒！把生乳殺菌、檢驗並裝瓶密封，正是讓鮮奶安全好保存的工業加工包裝環節！',
  },
  {
    id: 'u1-s4-03',
    signature: 'u1-s4-milk-logistics',
    badgeLabel: '瓶裝鮮奶供應鏈',
    productName: '瓶裝鮮奶',
    prompt: '裝瓶好的鮮奶由配備冷藏設備的合金貨車隊連夜從工廠運往各地超商與超市，這個環節屬於哪種產業？',
    scenario: '瓶裝鮮奶接力賽：清晨的公路上，冷藏貨車維持低溫將一箱箱鮮奶準時送往各門市。',
    solvedHighlightStation: 'logistics',
    options: [
      {
        id: 'opt-a',
        label: '服務業（低溫運輸與物流配送）',
        sublabel: '扮演工廠與商店之間的保鮮運輸橋梁',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-b',
        label: '農漁牧業（在貨車裡養乳牛）',
        sublabel: '貨車只負責低溫配送，並非飼養乳牛的牧場',
        isCorrect: false,
        wrongHint: '貨車裡載的是已經裝好瓶的鮮奶箱，並不是在車上養牛喔！想想配送運輸屬於哪一類產業？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-c',
        label: '工業（把貨箱拆開重新製造紙盒）',
        sublabel: '物流車隊專注安全準時的運送任務',
        isCorrect: false,
        wrongHint: '包裝製造已經在工廠完成了，開貨車把成品送到各家門市屬於哪種服務業呢？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-d',
        label: '這不屬於任何產業，鮮奶是自己滾到商店的',
        sublabel: '運輸物流業是現代供應鏈不可或缺的一環',
        isCorrect: false,
        wrongHint: '鮮奶可不會自己長腳走到超商喔！少了運輸物流車隊的接力，門市冰櫃就會空空的！',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
    ],
    successFeedback: '接力成功！合金冷藏貨車隊連夜把鮮奶從工廠安全送往門市，屬於超關鍵的運輸物流服務業！',
  },
  {
    id: 'u1-s4-04',
    signature: 'u1-s4-tea-picking',
    badgeLabel: '茶葉禮盒供應鏈',
    productName: '茶葉禮盒',
    prompt: '追蹤「高山茶葉禮盒」：茶農在排水良好的丘陵山坡照料茶樹並採摘嫩芽，這個環節屬於哪種產業？',
    scenario: '茶葉禮盒接力賽：茶農背著竹簍在翠綠茶園裡採摘一心二葉的新鮮茶菁。',
    solvedHighlightStation: 'farm',
    options: [
      {
        id: 'opt-a',
        label: '農業（農漁牧業栽種原料）',
        sublabel: '由茶農種植並採收天然茶葉原料',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-b',
        label: '運輸物流服務業',
        sublabel: '物流業負責將茶葉禮盒運送各地',
        isCorrect: false,
        wrongHint: '現在茶葉才剛從茶樹上採下來，還沒進入裝箱運送喔！種植並採摘農作物屬於哪種產業？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-c',
        label: '金融銀行服務業',
        sublabel: '銀行負責存款匯款等金錢服務',
        isCorrect: false,
        wrongHint: '茶農在山坡茶園採茶菁，是生產天然農作原料，不是銀行金融業務喔！',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-d',
        label: '工業（把茶罐印上圖案）',
        sublabel: '烘焙與製罐裝盒屬於後續工業加工環節',
        isCorrect: false,
        wrongHint: '烘焙和裝罐是下一站的加工工作，先在茶園裡種茶、採嫩芽屬於哪種產業呢？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
    ],
    successFeedback: '答對囉！在丘陵山坡細心種植茶樹與採摘嫩芽，是茶葉禮盒供應鏈最前端的農業原料站！',
  },
  {
    id: 'u1-s4-05',
    signature: 'u1-s4-tea-factory',
    badgeLabel: '茶葉禮盒供應鏈',
    productName: '茶葉禮盒',
    prompt: '製茶工廠將新鮮茶菁經過萎凋、揉捻、乾燥烘焙並真空裝進茶罐，這個環節屬於供應鏈的哪一種產業？',
    scenario: '茶葉禮盒接力賽：廠房裡飄出陣陣茶香，機器穩定控溫烘焙後將茶葉真空封罐。',
    solvedHighlightStation: 'factory',
    options: [
      {
        id: 'opt-a',
        label: '工業（食品加工與包裝製造）',
        sublabel: '透過焙茶製程與真空包裝將原料變成可久藏的禮盒',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-b',
        label: '餐飲與門市零售服務業',
        sublabel: '茶行接待試喝與銷售屬於零售服務業',
        isCorrect: false,
        wrongHint: '這裡還在製茶廠房裡做烘焙、揉捻和真空裝罐，還沒擺上茶行櫃檯招呼客人喔！',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-c',
        label: '草地牧場畜牧業',
        sublabel: '牧場負責飼養乳牛羊群與家禽',
        isCorrect: false,
        wrongHint: '烘焙茶葉和真空裝罐屬於加工製造，跟飼養動物的畜牧業不一樣喔！',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-d',
        label: '醫療照護服務業',
        sublabel: '診所與醫院負責守護居民健康',
        isCorrect: false,
        wrongHint: '把採回來的茶菁加工烘焙變成精美茶葉罐，屬於供應鏈四站裡的哪一站呢？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
    ],
    successFeedback: '非常正確！製茶工廠把茶菁揉捻烘焙並真空裝罐，正是幫農產加值與延長保存的工業加工站！',
  },
  {
    id: 'u1-s4-06',
    signature: 'u1-s4-tea-shop',
    badgeLabel: '茶葉禮盒供應鏈',
    productName: '茶葉禮盒',
    prompt: '老街茶行門市人員向旅客介紹茶葉香氣特色、沖泡茶湯試喝並協助結帳包裝，這屬於供應鏈的哪一站？',
    scenario: '茶葉禮盒接力賽：溫馨的茶行裡，店員親切為旅客端上熱茶並挑選適合送禮的茶盒。',
    solvedHighlightStation: 'retail',
    options: [
      {
        id: 'opt-a',
        label: '商店服務業（零售門市與顧客服務）',
        sublabel: '供應鏈最後一棒：面對面介紹並送到消費者手上',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-b',
        label: '農漁牧業（在櫃檯裡種茶樹）',
        sublabel: '種植茶樹屬於茶農的農業環節',
        isCorrect: false,
        wrongHint: '茶樹已經在山坡種好採完也烘好裝盒囉！茶行店員接待旅客試喝結帳屬於哪一站？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-c',
        label: '重型機械製造工業',
        sublabel: '指在工廠生產大型機械設備',
        isCorrect: false,
        wrongHint: '在老街茶行介紹茶葉特色與結帳包裝，是直接面向消費者的服務業喔！',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-d',
        label: '近海漁船捕撈業',
        sublabel: '駕船出海捕撈海魚',
        isCorrect: false,
        wrongHint: '看看點選下方的四站供應鏈圖，最後把商品親手交到客人手上的是哪一站呢？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
    ],
    successFeedback: '圓滿收尾！茶行門市提供試喝、介紹與結帳，正是把家鄉好茶送到消費者手上的商店服務站！',
  },
  {
    id: 'u1-s4-07',
    signature: 'u1-s4-canned-pineapple-order',
    badgeLabel: '罐頭水果接力序',
    productName: '鳳梨水果罐頭',
    prompt: '一罐香甜的「鳳梨水果罐頭」從產地來到你家餐桌，哪一條跨產業接力順序最合理？',
    scenario: '鳳梨罐頭接力賽：從丘陵鳳梨園出發，最後出現在家裡餐桌的點心盤上。',
    solvedHighlightStation: 'all',
    options: [
      {
        id: 'opt-a',
        label: '果園栽種採收 ➔ 工廠削切裝罐 ➔ 貨車物流配送 ➔ 超市上架販售',
        sublabel: '依序為：農漁牧原料 ➔ 工業加工 ➔ 物流配送 ➔ 商店服務',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-b',
        label: '超市上架販售 ➔ 果園栽種採收 ➔ 工廠削切裝罐 ➔ 貨車物流配送',
        sublabel: '還沒種出鳳梨並裝罐，超市就沒有罐頭可上架',
        isCorrect: false,
        wrongHint: '鳳梨還沒種出來也還沒裝罐，超市怎麼能先上架販售呢？想想最先要有什麼原料！',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-c',
        label: '工廠削切裝罐 ➔ 貨車物流配送 ➔ 果園栽種採收 ➔ 超市上架販售',
        sublabel: '必須先有果園採收的鳳梨原料，工廠才能加工',
        isCorrect: false,
        wrongHint: '工廠如果還沒拿到果園採收的新鮮鳳梨，可沒辦法先削切裝罐喔！排排看誰是第一棒！',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-d',
        label: '貨車物流配送 ➔ 超市上架販售 ➔ 果園栽種採收 ➔ 工廠削切裝罐',
        sublabel: '沒有成品就無法配送與販售',
        isCorrect: false,
        wrongHint: '先點點左側供應鏈圖的四個站點順序：原料 ➔ 加工 ➔ 物流 ➔ 商店，再核對一次選項！',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
    ],
    successFeedback: '順序滿分！果園採收 ➔ 工廠裝罐 ➔ 貨車配送 ➔ 超市上架，這正是標準的產地到餐桌供應鏈！',
  },
  {
    id: 'u1-s4-08',
    signature: 'u1-s4-rice-cracker-collab',
    badgeLabel: '酥脆米餅跨業合作',
    productName: '酥脆米餅',
    prompt: '農夫在平原種出優質稻米，再交給食品工廠碾米、膨化烘烤製成「酥脆米餅」，這展現哪兩種產業的合作？',
    scenario: '酥脆米餅接力賽：金黃稻穗收割後送往食品廠，烘烤成香氣四溢的點心米餅。',
    solvedHighlightStation: 'factory',
    options: [
      {
        id: 'opt-a',
        label: '農業與工業的分工合作',
        sublabel: '農業提供稻米原料，工業負責烘烤加工與包裝',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
      {
        id: 'opt-b',
        label: '遠洋漁業與銀行金融業的合作',
        sublabel: '題目情境描述的是稻田農夫與食品加工廠',
        isCorrect: false,
        wrongHint: '看看故事裡出現的兩位主角：一位在平原種稻米，另一位在食品廠烘烤加工，各屬於哪兩種產業呢？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-c',
        label: '醫療照護業與新聞媒體業的合作',
        sublabel: '本題未涉及看診醫療與新聞播報',
        isCorrect: false,
        wrongHint: '種稻米是農夫的工作，把稻米加工烘烤成米餅是工廠的工作喔！再對照看看這兩種產業名稱！',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-d',
        label: '完全沒有任何合作，米餅直接從土裡長出來',
        sublabel: '稻米需要經過食品工廠加工才能變成酥脆米餅',
        isCorrect: false,
        wrongHint: '土裡長出來的是稻穀不是包裝好的米餅喔！需要哪兩種產業接力合作才能做出香脆米餅？',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
    ],
    successFeedback: '配合默契滿分！農夫用心種好米、工廠用心做加工，農業與工業攜手把稻米變身美味米餅！',
  },
  {
    id: 'u1-s4-09',
    signature: 'u1-s4-frozen-fish-processing',
    badgeLabel: '冷凍鮮魚片供應鏈',
    productName: '冷凍鮮魚片',
    prompt: '漁民在沿海魚塭收成虱目魚後，送進水產加工廠去刺切片並急速冷凍真空封袋，加工廠扮演什麼關鍵角色？',
    scenario: '冷凍鮮魚片接力賽：水產加工廠把新鮮魚貨細心去刺分切、急凍封袋，方便各地家庭購買。',
    solvedHighlightStation: 'factory',
    options: [
      {
        id: 'opt-a',
        label: '透過工業加工延長保鮮期，讓魚片更方便運送與烹調',
        sublabel: '去刺切片與急凍封袋大幅提升食用便利與保鮮度',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-b',
        label: '把新鮮魚貨放回魚塭裡叫它們繼續長大',
        sublabel: '加工廠負責將收成魚貨處理成方便保存的商品',
        isCorrect: false,
        wrongHint: '魚貨收成後送進加工廠是為了去刺分切與急速冷凍，讓家庭更好保存與料理喔！',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-c',
        label: '直接把魚片丟棄不讓任何人吃到',
        sublabel: '加工處理正好能減少食材腐壞浪費',
        isCorrect: false,
        wrongHint: '急速冷凍真空封袋是為了鎖住新鮮、避免腐壞浪費，讓遠方家庭也能吃到美味魚片喔！',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-d',
        label: '負責幫每家超市顧客辦理銀行開戶',
        sublabel: '銀行開戶屬於金融服務業',
        isCorrect: false,
        wrongHint: '水產加工廠專長是幫魚貨清洗、去刺切片與急凍包裝，想想這對運送和家庭煮菜有什麼幫助？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
    ],
    successFeedback: '觀察精準！水產加工廠去刺急凍封袋，讓魚塭鮮魚不只更好保存運送，小朋友吃魚也更安全方便！',
  },
  {
    id: 'u1-s4-10',
    signature: 'u1-s4-logistics-stop-impact',
    badgeLabel: '缺一不可大檢驗',
    productName: '冷凍鮮魚片',
    prompt: '如果通往全台超市的冷藏合金物流貨車隊突然全部停駛三天，對漁民、加工廠和家庭餐桌會造成什麼影響？',
    scenario: '合金車城突發模擬：產地魚片已包裝完成，但所有冷藏配送貨車暫時停在車庫無法發車。',
    solvedHighlightStation: 'logistics',
    options: [
      {
        id: 'opt-a',
        label: '魚片送不到門市，產地與工廠囤積貨物、家庭也買不到生鮮',
        sublabel: '少了物流服務這一棒，產地到餐桌的接力就會中斷',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
      {
        id: 'opt-b',
        label: '完全沒有任何影響，魚片會自動飄到每個城市的超市冰櫃',
        sublabel: '實體貨物必須靠物流運輸車隊才能從工廠抵達門市',
        isCorrect: false,
        wrongHint: '冷凍魚片可不會自己飛到超市冰櫃裡喔！如果貨車停駛，工廠倉庫和超市貨架會發生什麼事？',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
      {
        id: 'opt-c',
        label: '超市裡的冷凍鮮魚片反而會憑空多出十倍',
        sublabel: '沒有補貨運送只會讓門市庫存越來越少',
        isCorrect: false,
        wrongHint: '沒有貨車補貨，超市冰櫃裡的魚片賣完就空了，不會憑空變多喔！',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
      {
        id: 'opt-d',
        label: '工廠可以從此永遠不用再跟任何物流車隊合作',
        sublabel: '此情境正好突顯物流運輸對供應鏈的重要性',
        isCorrect: false,
        wrongHint: '正因為少了貨車就送不出去，這反而證明工廠與超市非常仰賴物流車隊的協助喔！',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
    ],
    successFeedback: '推論滿分！少了物流配送這一棒，產地與加工廠出不了貨、家庭也買不到，證明各產業環環相扣！',
  },
  {
    id: 'u1-s4-11',
    signature: 'u1-s4-soymilk-breakfast',
    badgeLabel: '香濃豆漿供應鏈',
    productName: '香濃豆漿',
    prompt: '黃豆經工廠磨煮裝瓶、再由貨車送達街口早餐店，老闆溫熱豆漿裝杯遞給上學的小朋友，早餐店屬於哪種產業？',
    scenario: '香濃豆漿接力賽：早晨的早餐店飄著豆香，老闆親切遞上熱呼呼的豆漿與飯糰。',
    solvedHighlightStation: 'retail',
    options: [
      {
        id: 'opt-a',
        label: '服務業（餐飲販售服務）',
        sublabel: '提供即時餐飲料理與親切結帳服務給消費者',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-b',
        label: '平原種植黃豆的農業',
        sublabel: '種植黃豆是農田裡的第一棒工作',
        isCorrect: false,
        wrongHint: '黃豆已經種好、磨煮裝瓶又運送到街口了！早餐店把豆漿加熱裝杯服務客人，屬於哪一站呢？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-c',
        label: '大型自動化紙箱製造工業',
        sublabel: '紙箱製造屬於工廠工業',
        isCorrect: false,
        wrongHint: '街口早餐店直接面向顧客提供早餐和熱豆漿，屬於供應鏈最後的哪一種產業呢？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
      {
        id: 'opt-d',
        label: '沿海魚塭養殖漁業',
        sublabel: '養殖漁業負責培育魚蝦貝類',
        isCorrect: false,
        wrongHint: '早餐店不是魚塭喔！想想把美味早餐親手遞到你手上的店家屬於哪一種產業？',
        misconceptionTag: 'soc4b_u1_supply_chain_role',
      },
    ],
    successFeedback: '答對囉！街口早餐店把各地食材端上餐桌溫暖大家的一天，正是我們最熟悉的餐飲服務業！',
  },
  {
    id: 'u1-s4-12',
    signature: 'u1-s4-toast-teamwork',
    badgeLabel: '跨產業大接力',
    productName: '全麥吐司',
    prompt: '要讓大家每天早上都能順利買到香軟的「全麥吐司」，下列哪一種說法最正確？',
    scenario: '全麥吐司接力賽：從小麥穀物、麵粉與烘焙工廠、配送貨車到麵包店與超商。',
    solvedHighlightStation: 'all',
    options: [
      {
        id: 'opt-a',
        label: '需要農業原料、磨粉與烘焙加工、物流運送與門市服務攜手合作',
        sublabel: '農牧、工業、物流與商店各司其職缺一不可',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
      {
        id: 'opt-b',
        label: '只要超商收銀機自己運轉就能變出全麥吐司，不需要小麥和工廠',
        sublabel: '沒有原料與烘焙加工就沒有吐司可販售',
        isCorrect: false,
        wrongHint: '收銀機只能結帳，沒辦法自己長出小麥或烤出吐司喔！想想一片吐司背後需要哪些產業接力？',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
      {
        id: 'opt-c',
        label: '農夫只要收割小麥就好，不必磨粉加工也不必烘焙就能當吐司吃',
        sublabel: '穀物需經加工磨粉與烘焙才成為柔軟吐司',
        isCorrect: false,
        wrongHint: '生小麥顆粒硬邦邦的，要經過磨粉、揉麵、烘焙與運送上架才會變成鬆軟吐司喔！',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
      {
        id: 'opt-d',
        label: '只需要貨車一直空車繞圈圈，完全不需要農田與烘焙廠',
        sublabel: '物流必須載運由農業與工業產出的商品',
        isCorrect: false,
        wrongHint: '空貨車繞圈圈可載不到吐司喔！必須有農作原料、加工烘焙、物流和門市一起合作！',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
    ],
    successFeedback: '完全正確！一片平凡的早餐吐司背後，凝聚了農業、加工工業、物流車隊與門市服務的接力心血！',
  },
  {
    id: 'u1-s4-13',
    signature: 'u1-s4-mango-value-add',
    badgeLabel: '特產聯手加值',
    productName: '芒果乾禮盒',
    prompt: '農夫種的香甜芒果經工廠低溫烘成果乾，再由設計師打造禮盒並在車站伴手禮店推廣販售，這說明什麼？',
    scenario: '芒果乾禮盒接力賽：盛產芒果變身精緻伴手禮，讓各地旅客都能帶回家鄉好味道。',
    solvedHighlightStation: 'all',
    options: [
      {
        id: 'opt-a',
        label: '農漁牧、工業加工與設計零售服務聯手，能讓家鄉特產更有價值',
        sublabel: '跨產業合作不僅延長保存期，也創造更高品牌魅力',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
      {
        id: 'opt-b',
        label: '芒果只要加工成果乾就會害農民完全失去工作',
        sublabel: '加工延長保存期反而幫助消化盛產水果並增加農民收益',
        isCorrect: false,
        wrongHint: '盛產期水果容易壞掉，烘成果乾變成伴手禮反而能幫農民賣出更多芒果、增加收入喔！',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
      {
        id: 'opt-c',
        label: '設計師與車站伴手禮店對推廣家鄉特產完全沒幫助',
        sublabel: '好設計與友善銷售通路能吸引更多旅客認識在地特產',
        isCorrect: false,
        wrongHint: '精美禮盒和熱鬧的車站伴手禮店，能讓原本不認識的旅客一眼愛上家鄉芒果乾喔！',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
      {
        id: 'opt-d',
        label: '各產業應該彼此競爭吵架，不要互相支援',
        sublabel: '上下游協力合作才能創造多贏局面',
        isCorrect: false,
        wrongHint: '果農、食品廠、設計師和伴手禮店合作無間，才能讓家鄉芒果走向全台各地喔！',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
    ],
    successFeedback: '眼光超棒！農業原料加上工業加工、文創設計與零售推廣，讓家鄉特產延長美味又大幅加值！',
  },
  {
    id: 'u1-s4-14',
    signature: 'u1-s4-interdependence-summary',
    badgeLabel: '跨產業總結',
    productName: '家鄉安心餐桌',
    prompt: '追蹤完瓶裝鮮奶、茶葉禮盒與米餅從產地到餐桌的旅程後，我們能體會到什麼最重要的生活觀念？',
    scenario: '積木產業城餐桌總覽：桌上每一樣食物與日用品，背後都有無數雙努力付出的手。',
    solvedHighlightStation: 'all',
    options: [
      {
        id: 'opt-a',
        label: '農漁牧、工業與服務業緊密相連，每項商品都凝聚眾人分工合作',
        sublabel: '跨產業互助支撐日常所需，值得珍惜資源並感謝各行各業',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
      {
        id: 'opt-b',
        label: '只要保留服務業就好，農漁牧業和工廠通通都可以不需要',
        sublabel: '沒有農漁牧與工廠生產，服務業就沒有糧食與商品可配送販售',
        isCorrect: false,
        wrongHint: '少了農漁牧業和工廠，超市架上就會沒有牛奶、米餅、文具和鮮魚喔！三類產業彼此都需要對方！',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
      {
        id: 'opt-c',
        label: '只要有工業製造就好，不需要物流貨車和便利商店幫忙',
        sublabel: '少了物流與商店，商品無法有效送到千家萬戶',
        isCorrect: false,
        wrongHint: '工廠做好商品如果沒有物流貨車和商店服務業接棒，商品就很難來到每個家庭手上喔！',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
      {
        id: 'opt-d',
        label: '每個家庭都要自己種稻、蓋工廠、造貨車才買得到東西',
        sublabel: '現代社會透過各行各業專業分工，讓生活既便利又有效率',
        isCorrect: false,
        wrongHint: '如果每個家庭都要包辦一切會忙翻天喔！就是因為有各行各業的分工合作，生活才這麼便利！',
        misconceptionTag: 'soc4b_u1_industry_interdependence',
      },
    ],
    successFeedback: '滿分總結！農漁牧、工業與服務業環環相扣、缺一不可，珍惜食物與感謝各行各業就是最棒的行動！',
  },
];

export function generateSocial4bU1Stage4Round(
  options: Social4bU1RoundOptions = {}
): Social4bU1Stage4Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_social_u1_stage4',
    pool: STAGE4_POOL,
    getId: (item) => item.id,
    count: 5,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => ({
    ...q,
    options: shuffleArray(q.options, rng),
  }));
}

/* ============================================================================
 * 7. 關卡 5【積木產業城邏輯挑戰室】（8 組因果骨牌抽 2 ＋ 8 組矛盾法庭抽 2）
 * ========================================================================== */

interface U1DominoTemplate {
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

const STAGE5_DOMINO_TEMPLATES: readonly U1DominoTemplate[] = [
  {
    templateId: 'u1_domino_fishpond_cold',
    chainBadge: '產業因果骨牌',
    chainTitle: '寒流魚塭防凍保溫鏈：養殖戶如何守護池裡的虱目魚順利上市？',
    orderedSteps: [
      { id: 's1', tag: '魚塭筆記', text: '寒流來襲前，養殖戶提早在魚塭北側搭起防風棚並啟動加熱保溫設備。' },
      { id: 's2', tag: '魚塭筆記', text: '防風棚擋住刺骨冷風且持續保溫，使池水溫度維持在適宜範圍。' },
      { id: 's3', tag: '魚塭筆記', text: '魚塭裡的虱目魚平安度過低溫寒害，避免大批凍死並穩定收成。' },
      { id: 's4', tag: '魚塭筆記', text: '新鮮水產準時交由物流車隊配送，順利供應家鄉各地市場與餐桌。' },
    ],
    slotHints: [
      '先找寒流來襲前，養殖戶主動搭設防風棚與啟動保溫設備的行動卡片！',
      '搭好防風棚並開啟保溫設備後，池水溫度先產生了什麼保護效果？',
      '水溫維持穩定之後，對池裡的虱目魚和收成帶來什麼好影響？',
      '水產平安穩定收成後，接著如何順利供應到市場與家庭餐桌？',
    ],
    summaryText: '魚塭搭防風棚與加熱保溫 ➔ 維持水溫避免魚群凍死 ➔ 穩定水產收成 ➔ 順利供應市場！',
  },
  {
    templateId: 'u1_domino_factory_auto',
    chainBadge: '產業因果骨牌',
    chainTitle: '積木工廠升級鏈：工廠導入自動化與員工培訓如何讓全台買得到好商品？',
    orderedSteps: [
      { id: 's1', tag: '工廠筆記', text: '積木食品工廠引進自動化生產線，並安排員工學習設備操作與維護。' },
      { id: 's2', tag: '工廠筆記', text: '熟練的員工與自動化機械合作，大幅提高產量並讓商品品質更穩定。' },
      { id: 's3', tag: '工廠筆記', text: '通過檢驗並裝箱完成的商品，交給合金物流小貨車車隊分區配送。' },
      { id: 's4', tag: '工廠筆記', text: '新鮮安心的產品順利上架各地超市與超商，讓更多家庭方便選購。' },
    ],
    slotHints: [
      '先找出工廠引進自動化設備並安排員工培訓的起始行動卡片！',
      '有了自動化機械加上受過培訓的員工，工廠生產立刻出現什麼提升？',
      '大量且品質穩定的商品裝箱後，要交給哪一支車隊負責運往各地？',
      '貨車分區配送完成後，各地超市與家庭迎來什麼便利成果？',
    ],
    summaryText: '工廠引進自動化與培訓員工 ➔ 提高產量穩定品質 ➔ 交給物流小貨車配送 ➔ 產品上架全台超市！',
  },
  {
    templateId: 'u1_domino_milk_supply',
    chainBadge: '產業因果骨牌',
    chainTitle: '瓶裝鮮奶接力鏈：一瓶冰涼鮮奶如何從牧場來到家裡早餐桌？',
    orderedSteps: [
      { id: 's1', tag: '牧場筆記', text: '牧農在草地牧場細心照料乳牛，以潔淨設備擠出新鮮生乳並低溫暫存。' },
      { id: 's2', tag: '工廠筆記', text: '乳品加工廠接收生乳後進行高溫殺菌、品管檢驗並自動密封裝瓶。' },
      { id: 's3', tag: '物流筆記', text: '配備低溫冷藏車廂的合金貨車，連夜把瓶裝鮮奶運往街口便利商店。' },
      { id: 's4', tag: '街區筆記', text: '超商店員將鮮奶上架冷藏櫃並親切結帳，讓小朋友早餐喝到新鮮牛奶。' },
    ],
    slotHints: [
      '先找出供應鏈最前端：牧農在草地牧場擠出新鮮生乳的那張卡片！',
      '生乳離開牧場後，要先送去哪裡進行殺菌檢驗與密封裝瓶？',
      '瓶裝鮮奶在工廠裝箱好之後，要靠哪一種低溫運輸工具送往超商？',
      '鮮奶抵達便利商店之後，最後由誰上架結帳送到小朋友餐桌上？',
    ],
    summaryText: '牧場收集生乳 ➔ 乳品廠殺菌裝瓶 ➔ 冷藏合金車配送 ➔ 超商上架讓早餐喝到鮮奶！',
  },
  {
    templateId: 'u1_domino_greenhouse_veg',
    chainBadge: '產業因果骨牌',
    chainTitle: '智慧溫室安心菜鏈：農夫搭設溫室與滴灌如何讓大家吃得更安心？',
    orderedSteps: [
      { id: 's1', tag: '田園筆記', text: '農夫在平坦農田建造透明溫室，並加裝細密防蟲網與節水滴灌管線。' },
      { id: 's2', tag: '田園筆記', text: '溫室替菜苗擋住豪雨拍打與害蟲啃咬，同時穩定提供水分與養分。' },
      { id: 's3', tag: '田園筆記', text: '小番茄與蔬菜健康成熟，不只農藥用量減少，收成數量也更加穩定。' },
      { id: 's4', tag: '街區筆記', text: '採收蔬果貼上產銷履歷標章送往超市，消費者能安心查詢產地選購。' },
    ],
    slotHints: [
      '先找出農夫在平坦農田建造透明溫室與防蟲滴灌設備的行動卡片！',
      '溫室、防蟲網和滴灌建好後，對田裡的菜苗發揮了什麼保護作用？',
      '菜苗在安穩環境下生長，農藥用量與收成品質出現了什麼好變化？',
      '蔬果穩定採收完成後，加上產銷履歷送進超市讓消費者有什麼感受？',
    ],
    summaryText: '農田建造溫室與滴灌 ➔ 擋住風雨病蟲害 ➔ 蔬果穩產減農藥 ➔ 貼上產銷履歷安心上架！',
  },
  {
    templateId: 'u1_domino_tea_giftbox',
    chainBadge: '產業因果骨牌',
    chainTitle: '丘陵好茶禮盒鏈：山坡上的嫩茶芽怎麼變成老街熱銷的伴手禮？',
    orderedSteps: [
      { id: 's1', tag: '茶園筆記', text: '茶農在排水良好的丘陵山坡照料茶樹，趁晴朗天氣採摘新鮮嫩芽。' },
      { id: 's2', tag: '工廠筆記', text: '製茶工廠將新鮮茶菁經過揉捻與控溫烘焙，並真空密封裝進茶罐。' },
      { id: 's3', tag: '物流筆記', text: '物流小貨車將打包穩妥的茶葉禮盒，安全運送到車站與老街的茶行。' },
      { id: 's4', tag: '街區筆記', text: '茶行門市人員泡茶讓旅客試喝介紹，把家鄉好茶推廣給各地遊客。' },
    ],
    slotHints: [
      '先找茶農在排水良好的丘陵山坡採摘新鮮嫩茶芽的產地卡片！',
      '新鮮茶菁採摘下來之後，必須先經過哪個加工環節才能封罐保存？',
      '茶葉裝罐變成禮盒之後，要靠誰安全運往車站與老街的門市？',
      '禮盒運抵茶行之後，門市人員如何把好茶介紹給各地旅客？',
    ],
    summaryText: '丘陵茶園採嫩芽 ➔ 製茶廠烘焙裝罐 ➔ 物流車隊配送 ➔ 茶行試喝推廣家鄉好茶！',
  },
  {
    templateId: 'u1_domino_leisure_orchard',
    chainBadge: '產業因果骨牌',
    chainTitle: '休閒果園活絡鏈：傳統果園結合親子採果體驗如何帶動家鄉商機？',
    orderedSteps: [
      { id: 's1', tag: '農園筆記', text: '傳統柑橘果園規劃安全步道、假日採果體驗區與親子手作果醬教室。' },
      { id: 's2', tag: '街區筆記', text: '週末許多家庭搭乘接駁公車前來採果，並聽導覽員認識家鄉果樹。' },
      { id: 's3', tag: '街區筆記', text: '遊客開心採購新鮮水果與手作果醬，並順道在附近小吃館品嘗美食。' },
      { id: 's4', tag: '城鎮筆記', text: '果農增加多元收入並帶動周邊餐飲與交通服務，讓家鄉變得更熱鬧。' },
    ],
    slotHints: [
      '先找傳統果園主動增設安全步道、採果區與手作教室的轉型卡片！',
      '果園升級完成後，假日吸引了哪些人搭車前來體驗與聽導覽？',
      '遊客體驗採果之後，在果園和周邊街區進行了什麼消費與互動？',
      '遊客帶動消費之後，對果農收入與家鄉周邊產業產生什麼長遠成果？',
    ],
    summaryText: '果園規劃採果與手作區 ➔ 吸引親子旅客造訪 ➔ 買特產並品嘗在地小吃 ➔ 活絡農村與周邊服務業！',
  },
  {
    templateId: 'u1_domino_factory_eco',
    chainBadge: '產業因果骨牌',
    chainTitle: '綠色工廠永續鏈：工廠落實節能與淨水處理如何守護家鄉環境？',
    orderedSteps: [
      { id: 's1', tag: '工廠筆記', text: '積木製造廠在屋頂裝設太陽能板，並建置完善的廢水淨化處理設施。' },
      { id: 's2', tag: '工廠筆記', text: '工廠生產優先使用乾淨電力，製程廢水皆經淨化檢驗合格才排放。' },
      { id: 's3', tag: '城鎮筆記', text: '工業區周邊河川水質與空氣保持清新，鄰近農田與社區不受汙染。' },
      { id: 's4', tag: '城鎮筆記', text: '工廠贏得居民信任與好評，讓家鄉產業發展與自然生態和諧共存。' },
    ],
    slotHints: [
      '先找出工廠在屋頂加裝太陽能板並建置廢水處理設施的起步卡片！',
      '設施建置完成後，工廠在實際生產發電與排水時怎麼落實把關？',
      '乾淨用電並確實淨化廢水後，對周邊河川、空氣與農田有什麼保護效果？',
      '家鄉環境不受汙染後，工廠和居民之間達成了什麼長遠共好成果？',
    ],
    summaryText: '廠房建太陽能與淨水設備 ➔ 乾淨用電並合格排水 ➔ 周邊空氣水源保持清新 ➔ 產業與生態和諧共存！',
  },
  {
    templateId: 'u1_domino_online_farm',
    chainBadge: '產業因果骨牌',
    chainTitle: '偏鄉農產宅配鏈：服務業的線上訂購與宅配如何幫助山區小農？',
    orderedSteps: [
      { id: 's1', tag: '農園筆記', text: '山區果農將剛採收的新鮮水果細心分級，並用防撞紙箱仔細打包。' },
      { id: 's2', tag: '街區筆記', text: '果農透過線上購物平台介紹產地故事與照片，順利接到各地家庭訂單。' },
      { id: 's3', tag: '物流筆記', text: '宅配合金物流車隊開進山區收件，分區轉運迅速將水果送往各縣市。' },
      { id: 's4', tag: '城鎮筆記', text: '城市家庭在家門口就收到鮮甜水果，幫偏鄉優質農產成功拓展銷路。' },
    ],
    slotHints: [
      '先找山區果農把新鮮水果分級並用防撞紙箱打包準備出貨的卡片！',
      '水果打包準備好之後，果農透過哪個網路服務接到各地家庭的訂單？',
      '接到各地訂單之後，由哪一支服務車隊開進山區收件並分區運送？',
      '宅配車隊快速送達之後，對遠方家庭和山區小農帶來什麼雙贏結果？',
    ],
    summaryText: '果農分級打包鮮果 ➔ 線上平台接獲訂單 ➔ 宅配車隊山區收件運送 ➔ 鮮果直達家庭拓展銷路！',
  },
];

interface U1CourtTemplate {
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  rawClues: readonly [
    Omit<ContradictionClue, 'code'>,
    Omit<ContradictionClue, 'code'>,
    Omit<ContradictionClue, 'code'>,
    Omit<ContradictionClue, 'code'>,
  ];
  conflictPair: readonly [string, string];
  rawReasons: readonly [ContradictionReason, ContradictionReason, ContradictionReason];
  resolutionSummary: string;
}

/**
 * 8 組矛盾法庭題庫：
 * - 所有 speaker 強制採純中性見證人標籤（鎮民甲～丁 或 觀察員甲～丁），嚴禁任何破梗標籤
 * - 建構時逐題通過 verifyUniqueContradictionWitness 驗證雙見證世界唯一衝突對
 */
const STAGE5_COURT_TEMPLATES: readonly U1CourtTemplate[] = [
  {
    templateId: 'u1_court_factory_solo',
    caseBadge: '產業矛盾法庭',
    caseTitle: '工廠協作檔案比對：現代工廠全靠機器運作，完全不需要跟運輸業或服務業合作嗎？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '鎮民甲',
        badgeText: '廠房紀錄',
        text: '現代工廠生產商品仍需採購農漁牧原料，並與運輸物流及商店服務業分工合作才能送到顧客手上。',
      },
      {
        id: 'clue-b',
        speaker: '鎮民乙',
        badgeText: '觀察手札',
        text: '現代工廠全靠內部機器自動運作，從取得原料到賣給顧客完全不需要跟運輸業或服務業合作。',
      },
      {
        id: 'clue-c',
        speaker: '鎮民丙',
        badgeText: '田園紀錄',
        text: '平緩且水源充足的平原適合種植水稻與蔬菜，排水良好的丘陵山坡適合種茶與果樹。',
      },
      {
        id: 'clue-d',
        speaker: '鎮民丁',
        badgeText: '魚塭筆記',
        text: '冬天寒流來襲時，沿海魚塭搭設防風棚並加溫保溫能幫助魚群減少凍傷。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張指出現代工廠須與原料、運輸物流和商店服務業分工合作，另一張卻說完全不需要跟運輸或服務業合作，兩張正面衝突！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為水稻只能種在缺水陡峭的山頂，所以鎮民丙的田園紀錄互相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為寒流來襲時魚塭應該故意把池水結冰，所以鎮民丁的魚塭筆記不合理。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '現代工廠絕無法單打獨鬥，必須與農牧原料、運輸物流及商店服務業緊密合作，鎮民甲與鎮民乙的說法正好打架！',
  },
  {
    templateId: 'u1_court_cvs_industry',
    caseBadge: '街區矛盾法庭',
    caseTitle: '行業分類檔案比對：便利商店代收帳單跟沖泡咖啡，到底屬於服務業還是工業？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '觀察員甲',
        badgeText: '街區紀錄',
        text: '便利商店販售日常用品、代收水電帳單、寄取包裹並提供現煮咖啡，滿足居民生活需求，屬於服務業。',
      },
      {
        id: 'clue-b',
        speaker: '觀察員乙',
        badgeText: '生活筆記',
        text: '便利商店裡擺著咖啡機和微波爐，所以店員代收帳單跟沖泡咖啡全都屬於大量製造商品的工業。',
      },
      {
        id: 'clue-c',
        speaker: '觀察員丙',
        badgeText: '門市紀錄',
        text: '銀行提供開戶、存提款、匯款與理財諮詢，屬於協助居民管理金錢的金融服務業。',
      },
      {
        id: 'clue-d',
        speaker: '觀察員丁',
        badgeText: '傳播筆記',
        text: '新聞媒體記者採訪生活訊息與報導天氣預報，也屬於家鄉多元服務業的一份子。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張指出超商代收帳單與沖泡咖啡屬於服務業，另一張卻主張它們全都屬於工廠製造的工業，對同一行業的歸類完全相反！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為銀行櫃檯專門負責種植水稻與採茶，所以觀察員丙的門市紀錄有衝突。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為新聞記者專門出海捕撈海魚，所以觀察員丁的傳播筆記互相矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '便利商店販售商品、代收帳單與沖泡咖啡都是滿足生活便利的服務業，觀察員甲與觀察員乙的說法直接矛盾！',
  },
  {
    templateId: 'u1_court_handcraft_output',
    caseBadge: '產業矛盾法庭',
    caseTitle: '古今產量檔案比對：早期純手工作坊與現代自動化機械工廠，哪一種產量較高、規格較穩定？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '鎮民甲',
        badgeText: '古今紀錄',
        text: '早期純手工靠雙手經驗製作、產量較少；現代自動化機械工廠產量較高且商品規格更穩定一致。',
      },
      {
        id: 'clue-b',
        speaker: '鎮民乙',
        badgeText: '觀察手札',
        text: '早期純手工藝作坊的生產速度遠勝自動化生產線，產量與規格穩定度一定比現代精密機械高好幾倍。',
      },
      {
        id: 'clue-c',
        speaker: '鎮民丙',
        badgeText: '工藝筆記',
        text: '傳統陶藝與竹編工坊結合文創設計與親子體驗，能讓珍貴手藝持續傳承並展現特色。',
      },
      {
        id: 'clue-d',
        speaker: '鎮民丁',
        badgeText: '環保紀錄',
        text: '工廠在屋頂加裝太陽能板並將廢水淨化合格再排放，能兼顧產業發展與環境保護。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張指出現代自動化機械產量較高且規格穩定、純手工產量較少，另一張卻宣稱純手工產量與穩定度遠勝現代機械，兩張正面打架！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為傳統陶藝完全不能結合文創設計，所以鎮民丙的工藝筆記互相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為太陽能板和淨水設施會故意加重汙染，所以鎮民丁的環保紀錄不成立。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '手工藝可貴在於手感溫度，但大量生產與規格穩定則是現代自動化機械的強項，鎮民甲與鎮民乙正好矛盾！',
  },
  {
    templateId: 'u1_court_automation_skills',
    caseBadge: '產業矛盾法庭',
    caseTitle: '現代廠房人才比對：工廠導入自動化機械後，員工還需要學習操作與維修技能嗎？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '觀察員甲',
        badgeText: '廠房紀錄',
        text: '現代工廠引進自動化設備後，員工仍須持續學習機器操作、參數設定、品管與設備維護等新技能。',
      },
      {
        id: 'clue-b',
        speaker: '觀察員乙',
        badgeText: '巡檢手札',
        text: '只要工廠買進自動化機械手臂，員工從此完全不需要學習任何操作或維護技能，也不用有人監控。',
      },
      {
        id: 'clue-c',
        speaker: '觀察員丙',
        badgeText: '產線筆記',
        text: '組裝產線由設計、成型、塗裝與檢驗人員專業分工合作，能讓生產流程更有效率。',
      },
      {
        id: 'clue-d',
        speaker: '觀察員丁',
        badgeText: '觀光紀錄',
        text: '觀光工廠開放透明走廊讓民眾了解衛生製程並體驗手作，能增加消費者對品牌的信任。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張指出自動化工廠員工仍須不斷學習操作與維護技能，另一張卻說買進機械後員工完全不必學習也不用監控，兩張互相對立！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為專業分工會害產線變得沒有秩序，所以觀察員丙的產線筆記有矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為觀光工廠絕不能讓民眾看到衛生製程，所以觀察員丁的觀光紀錄不合理。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '自動化機械依然需要專業員工設定、品管與保養，持續進修才能讓廠房穩健運轉，觀察員甲與乙正好衝突！',
  },
  {
    templateId: 'u1_court_terrain_suitability',
    caseBadge: '田園矛盾法庭',
    caseTitle: '家鄉農漁規劃比對：規劃稻田、茶園與海水魚塭時，需不需要配合當地的自然環境？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '鎮民甲',
        badgeText: '地形紀錄',
        text: '農漁牧業發展必須配合地形與水源條件，例如平原種稻、丘陵種茶果、沿海低地建魚塭，講究因地制宜。',
      },
      {
        id: 'clue-b',
        speaker: '鎮民乙',
        badgeText: '田野手札',
        text: '農漁牧業完全不受地形與水源限制，在缺水陡峭的碎石山頂開挖大型海水魚塭和在沿海效果完全相同。',
      },
      {
        id: 'clue-c',
        speaker: '鎮民丙',
        badgeText: '市集筆記',
        text: '生鮮蔬果貼上產銷履歷標章，能讓消費者查詢產地與種植紀錄，挑選時更安心。',
      },
      {
        id: 'clue-d',
        speaker: '鎮民丁',
        badgeText: '農園紀錄',
        text: '傳統果園結合假日採果與農事導覽轉型為休閒農場，能增加農民收入並推廣家鄉特色。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張強調發展農漁牧須配合地形與水源因地制宜，另一張卻稱不受限制、在缺水陡峭山頂挖海水魚塭效果一樣，兩張完全相反！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為產銷履歷不能用來查詢產地紀錄，所以鎮民丙的市集筆記有衝突。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為休閒農場會禁止遊客認識家鄉農產，所以鎮民丁的農園紀錄互相矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '農漁牧業高度依賴地形、氣候與水源，因地制宜才能永續經營，鎮民甲與鎮民乙的說法直接打架！',
  },
  {
    templateId: 'u1_court_cold_chain_milk',
    caseBadge: '物流矛盾法庭',
    caseTitle: '合金車隊配送比對：運送鮮奶與冷凍魚片的物流貨車，途中需不需要開啟冷藏保冰設備？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '觀察員甲',
        badgeText: '物流紀錄',
        text: '合金車隊運送瓶裝鮮奶與冷凍魚片時，必須全程開啟低溫冷藏保冰設備，才能防止食品在途中變質。',
      },
      {
        id: 'clue-b',
        speaker: '觀察員乙',
        badgeText: '車隊手札',
        text: '鮮奶與冷凍魚片放在大太陽下的無冷氣敞篷貨車裡運送一整天，完全不會變質也能自然保持冰涼新鮮。',
      },
      {
        id: 'clue-c',
        speaker: '觀察員丙',
        badgeText: '運輸筆記',
        text: '運輸物流服務業負責將原料送到工廠、再將成品送達門市，是串聯各產業的橋梁。',
      },
      {
        id: 'clue-d',
        speaker: '觀察員丁',
        badgeText: '社區紀錄',
        text: '社區診所的醫師、護理師與藥師細心照護居民健康，屬於家鄉的醫療照護服務業。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張指出運送鮮奶與冷凍魚片須全程低溫冷藏避免變質，另一張卻稱烈日下敞篷車運整天也不會變質，兩張直接矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為物流貨車從來不幫忙運送成品到門市，所以觀察員丙的運輸筆記有衝突。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為醫師和護理師屬於沿海魚塭養殖業，所以觀察員丁的社區紀錄不成立。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '生鮮牛奶與冷凍魚片非常重視低溫保鮮，物流車隊必須全程控溫冷藏，觀察員甲與乙的紀錄完全衝突！',
  },
  {
    templateId: 'u1_court_milk_processing',
    caseBadge: '供應鏈矛盾法庭',
    caseTitle: '瓶裝鮮奶分工比對：乳品工廠把生乳高溫殺菌並裝瓶密封，屬於工業還是捕撈漁業？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '鎮民甲',
        badgeText: '產地筆記',
        text: '乳品工廠將牧場送來的生乳經過高溫殺菌、檢驗並密封裝瓶，屬於將原料製成商品的工業加工環節。',
      },
      {
        id: 'clue-b',
        speaker: '鎮民乙',
        badgeText: '紀錄手札',
        text: '乳品工廠用機械設備替生乳高溫殺菌並大量裝瓶，這和開漁船出海捕海魚一樣屬於近海捕撈漁業。',
      },
      {
        id: 'clue-c',
        speaker: '鎮民丙',
        badgeText: '牧場紀錄',
        text: '在寬廣草地牧場飼養乳牛並收集生乳，是鮮奶供應鏈最前端提供原料的畜牧業。',
      },
      {
        id: 'clue-d',
        speaker: '鎮民丁',
        badgeText: '門市筆記',
        text: '超商與超市人員整理冷藏貨架並親切結帳，把瓶裝鮮奶送到每個家庭的餐桌上。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張指出乳品廠殺菌裝瓶屬於工業加工環節，另一張卻把工廠裝瓶歸類成近海捕撈漁業，兩張對同一環節的分類完全打架！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為在草地牧場養乳牛屬於新聞媒體業，所以鎮民丙的牧場紀錄互相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為超市不需要冷藏貨架就能賣鮮奶，所以鎮民丁的門市筆記有衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '把牧場生乳高溫殺菌與密封裝瓶是標準的食品工業加工，絕非捕撈漁業，鎮民甲與鎮民乙正好正面衝突！',
  },
  {
    templateId: 'u1_court_greenhouse_shield',
    caseBadge: '田園矛盾法庭',
    caseTitle: '現代農法檔案比對：農夫搭設透明溫室與防蟲網種小番茄，對作物保護有幫助嗎？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '觀察員甲',
        badgeText: '溫室紀錄',
        text: '透明溫室搭配防蟲網與滴灌管線，能減少豪雨拍打與害蟲干擾，讓蔬果收成與品質更穩定。',
      },
      {
        id: 'clue-b',
        speaker: '觀察員乙',
        badgeText: '田園手札',
        text: '在農田搭設透明溫室並加上細密防蟲網，會讓強風豪雨和害蟲更容易直接吹進去破壞作物，完全毫無保護效果。',
      },
      {
        id: 'clue-c',
        speaker: '觀察員丙',
        badgeText: '漁港筆記',
        text: '沿海觀光漁港規劃鮮魚直銷市集與濱海賞景步道，能讓遊客認識漁村文化並活絡地方。',
      },
      {
        id: 'clue-d',
        speaker: '觀察員丁',
        badgeText: '城鎮紀錄',
        text: '農夫、漁民、工廠員工、物流司機與店員各自堅守崗位，每個行業都值得我們尊重與感謝。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張指出溫室與防蟲網能減少風雨和害蟲干擾、穩定收成，另一張卻說會讓風雨害蟲更易破壞且毫無保護效果，兩者正面矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為觀光漁港禁止民眾認識漁村文化，所以觀察員丙的漁港筆記互相打架。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為只有單一行業值得尊重，所以觀察員丁的城鎮紀錄不合理。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '溫室與防蟲網正是現代農業減少風雨與病蟲害的利器，觀察員甲與觀察員乙的觀察紀錄完全相反！',
  },
];

export function buildVerifiedContradictionQuestionFromTemplate(
  tpl: U1CourtTemplate,
  rng: Social4bU1RngFn
): ContradictionCourtQuestion {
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

  return buildShuffledContradictionQuestion({
    id: `g4s2-soc-u1-cc-${tpl.templateId}`,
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

export type Social4bU1Stage5Task = CausalDominoQuestion | ContradictionCourtQuestion;

export interface Social4bU1Stage5Round {
  signature: string;
  tasks: [
    CausalDominoQuestion,
    ContradictionCourtQuestion,
    CausalDominoQuestion,
    ContradictionCourtQuestion,
  ];
}

/**
 * 關卡 5【積木產業城邏輯挑戰室】每輪 4 題：
 * - 透過 drawFreshItems（semesterId: 'g4s2'）自 8 組因果骨牌抽 2 ＋ 自 8 組矛盾法庭抽 2
 * - 採交替節奏［骨牌 1 ➔ 法庭 1 ➔ 骨牌 2 ➔ 法庭 2］，相鄰輪次保證 0 重複
 */
export function generateSocial4bU1Stage5Round(
  options: Social4bU1RoundOptions = {}
): Social4bU1Stage5Round {
  const rng = options.rng ?? Math.random;

  const dominoTemplates = drawFreshItems({
    deckKey: 'g4s2_social_u1_stage5_domino',
    pool: STAGE5_DOMINO_TEMPLATES,
    getId: (t) => t.templateId,
    count: 2,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });

  const courtTemplates = drawFreshItems({
    deckKey: 'g4s2_social_u1_stage5_court',
    pool: STAGE5_COURT_TEMPLATES,
    getId: (t) => t.templateId,
    count: 2,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });

  const domino1 = buildShuffledCausalDominoQuestion({
    id: `g4s2-soc-u1-cd-${dominoTemplates[0].templateId}`,
    signature: `cd:${dominoTemplates[0].templateId}`,
    templateId: dominoTemplates[0].templateId,
    chainBadge: dominoTemplates[0].chainBadge,
    chainTitle: dominoTemplates[0].chainTitle,
    orderedSteps: dominoTemplates[0].orderedSteps,
    slotHints: dominoTemplates[0].slotHints,
    summaryText: dominoTemplates[0].summaryText,
    rng,
  });

  const domino2 = buildShuffledCausalDominoQuestion({
    id: `g4s2-soc-u1-cd-${dominoTemplates[1].templateId}`,
    signature: `cd:${dominoTemplates[1].templateId}`,
    templateId: dominoTemplates[1].templateId,
    chainBadge: dominoTemplates[1].chainBadge,
    chainTitle: dominoTemplates[1].chainTitle,
    orderedSteps: dominoTemplates[1].orderedSteps,
    slotHints: dominoTemplates[1].slotHints,
    summaryText: dominoTemplates[1].summaryText,
    rng,
  });

  const court1 = buildVerifiedContradictionQuestionFromTemplate(courtTemplates[0], rng);
  const court2 = buildVerifiedContradictionQuestionFromTemplate(courtTemplates[1], rng);

  return {
    signature: `${domino1.signature}|${court1.signature}|${domino2.signature}|${court2.signature}`,
    tasks: [domino1, court1, domino2, court2],
  };
}

/* ============================================================================
 * 8. 題庫與合規稽核匯出（供壓力測試檢核）
 * ========================================================================== */

export const SOCIAL_4B_U1_STAGE1_POOL_FOR_AUDIT = STAGE1_POOL;
export const SOCIAL_4B_U1_STAGE2_POOL_FOR_AUDIT = STAGE2_POOL;
export const SOCIAL_4B_U1_STAGE3_POOL_FOR_AUDIT = STAGE3_POOL;
export const SOCIAL_4B_U1_STAGE4_POOL_FOR_AUDIT = STAGE4_POOL;
export const SOCIAL_4B_U1_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT = STAGE5_DOMINO_TEMPLATES;
export const SOCIAL_4B_U1_STAGE5_COURT_TEMPLATES_FOR_AUDIT = STAGE5_COURT_TEMPLATES;

export const SOCIAL_4B_U1_POOL_AUDIT = {
  stage1Total: STAGE1_POOL.length,
  stage1DrawCount: 5,
  stage2Total: STAGE2_POOL.length,
  stage2DrawCount: 5,
  stage3Total: STAGE3_POOL.length,
  stage3DrawCount: 5,
  stage4Total: STAGE4_POOL.length,
  stage4DrawCount: 5,
  stage5DominoTotal: STAGE5_DOMINO_TEMPLATES.length,
  stage5DominoDrawCount: 2,
  stage5CourtTotal: STAGE5_COURT_TEMPLATES.length,
  stage5CourtDrawCount: 2,
  allMisconceptionTagsUsed: Array.from(
    new Set([
      ...STAGE1_POOL.flatMap((q) => q.options.map((o) => o.misconceptionTag)),
      ...STAGE2_POOL.flatMap((q) => q.options.map((o) => o.misconceptionTag)),
      ...STAGE3_POOL.flatMap((q) => q.options.map((o) => o.misconceptionTag)),
      ...STAGE4_POOL.flatMap((q) => q.options.map((o) => o.misconceptionTag)),
      'soc4b_u1_domino_order',
      'soc4b_u1_court_conflict',
    ])
  ),
} as const;
