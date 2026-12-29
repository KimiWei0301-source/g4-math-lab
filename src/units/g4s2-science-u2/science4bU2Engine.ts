/**
 * 南一四下自然第 2 單元《昆蟲家族》（g4s2_science_u2｜恐龍化石生態營 × 台灣淺山昆蟲探險）
 * 純 TypeScript 題庫與邏輯引擎（嚴格零 React、零 TTS）：
 * - 108 課綱第二學習階段對齊：Nb-Ⅱ-4、Nb-Ⅱ-5、Nb-Ⅱ-7、Nd-Ⅱ-3、Nf-Ⅱ-5、Ng-Ⅱ-1
 * - 嚴守超綱禁區：零細胞、零器官系統、零能量金字塔、零界門綱目科屬種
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

export const G4S2_SCIENCE_U2_ID = 'g4s2_science_u2' as const;

export const G4S2_SCIENCE_U2_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '2-1',
    title: '放大鏡昆蟲身體解剖台',
    subtitle: '認識頭胸腹與三對足，揪出非昆蟲假冒者',
    ruleSummary:
      '昆蟲成蟲的身體分成頭、胸、腹三部分：頭上有一對觸角、一對複眼和口器；胸部固定長有三對足（共六隻腳），多數還有兩對翅；腹部沒有長腳，主要負責呼吸與繁殖！蜘蛛八隻腳、蝦蟹十隻腳都不是昆蟲喔！',
    badge: {
      id: 'badge-g4s2-sci-u2-s1',
      stageId: 'stage-1',
      name: '放大鏡構造偵察章',
      subtitle: '頭胸腹六足鑑定師',
      kind: 'science',
      accentColor: '#059669',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '2-2',
    title: '變態生命週期大轉盤',
    subtitle: '比較完全與不完全變態，找出有無蛹期秘密',
    ruleSummary:
      '蝴蝶、獨角仙、瓢蟲、蜜蜂和蠶會經歷「卵 ➔ 幼蟲 ➔ 蛹 ➔ 成蟲」，有蛹期的是完全變態；蝗蟲、螳螂、椿象、蜻蜓與竹節蟲是「卵 ➔ 若蟲（水棲稱稚蟲） ➔ 成蟲」，沒有蛹期的是不完全變態！',
    badge: {
      id: 'badge-g4s2-sci-u2-s2',
      stageId: 'stage-2',
      name: '變態輪盤探索章',
      subtitle: '生命週期解碼專家',
      kind: 'science',
      accentColor: '#0d9488',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '2-3',
    title: '淺山偽裝與食性偵查站',
    subtitle: '探索運動食性，辨識保護色、擬態與警戒色',
    ruleSummary:
      '昆蟲的身體構造與生活習性緊密配合：強壯後足擅長跳躍、扁平毛足適合游泳；依食物分植食、肉食與雜食；遇到天敵時則靠保護色融入背景、擬態模仿枝葉，或用鮮豔警戒色提醒天敵別靠近！',
    badge: {
      id: 'badge-g4s2-sci-u2-s3',
      stageId: 'stage-3',
      name: '淺山偽裝追蹤章',
      subtitle: '食性與防禦觀察家',
      kind: 'science',
      accentColor: '#65a30d',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '2-3',
    title: '生態守護員與友善飼養室',
    subtitle: '認識授粉與分解夥伴，學會友善飼養與保育',
    ruleSummary:
      '蜜蜂蝴蝶幫忙授粉、糞金龜與獨角仙幼蟲分解腐植質，都是淺山食物網不可或缺的夥伴！觀察飼養要提供原本食草、陰涼通風與合適濕度，觀察完放回原棲地，不抓保育類也不亂野放外來種！',
    badge: {
      id: 'badge-g4s2-sci-u2-s4',
      stageId: 'stage-4',
      name: '友善生態守護章',
      subtitle: '淺山棲地保育員',
      kind: 'science',
      accentColor: '#16a34a',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯挑戰',
    title: '淺山昆蟲邏輯挑戰室',
    subtitle: '2 題昆蟲因果骨牌 ＋ 2 題生態矛盾法庭，用科學證據破解淺山謎案',
    ruleSummary:
      '小小昆蟲學家不只記住特徵，更能把昆蟲變態、偽裝、授粉與棲地變化串成清楚的因果骨牌，並在矛盾法庭中交叉比對四位觀察員紀錄，揪出唯一違背科學事實的衝突！',
    badge: {
      id: 'badge-g4s2-sci-u2-s5',
      stageId: 'stage-5',
      name: '淺山昆蟲邏輯金盃',
      subtitle: '恐龍化石生態營榮譽',
      kind: 'science',
      accentColor: '#d97706',
    },
  },
];

export const G4S2_SCIENCE_U2_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '放大鏡昆蟲身體解剖台',
    misconception: '常把蜘蛛（8 隻腳）、蜈蚣馬陸（多足）或蝸牛當成昆蟲，或誤以為無翅的工蟻不是昆蟲。',
    parentPrompt:
      '陪孩子去公園看到小動物時，一起玩「數腳大挑戰」：問他「牠的身體有分成頭、胸、腹嗎？胸部剛好是六隻腳嗎？」',
    parentPromptPlain:
      '陪孩子去公園看到小動物時，一起玩「數腳大挑戰」：問他「牠的身體有分成頭、胸、腹嗎？胸部剛好是六隻腳嗎？」',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '變態生命週期大轉盤',
    misconception: '誤以為所有昆蟲長大都要結蛹，或混淆完全變態的幼蟲與不完全變態的若蟲（水棲稚蟲）。',
    parentPrompt:
      '問孩子：「如果把蝴蝶和螳螂的一生畫成轉盤，哪一個轉盤上多了一格『不吃不動的蛹』？為什麼？」',
    parentPromptPlain:
      '問孩子：「如果把蝴蝶和螳螂的一生畫成轉盤，哪一個轉盤上多了一格『不吃不動的蛹』？為什麼？」',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '淺山偽裝與食性偵查站',
    misconception: '容易混淆「保護色」（靠顏色融入背景）、「擬態」（模仿他物外型姿態）與「警戒色」（鮮豔警告天敵）。',
    parentPrompt:
      '和孩子聊聊：「綠螳螂躲在葉子上、竹節蟲裝成小樹枝、虎頭蜂穿黃黑條紋，這三招誰是躲起來、誰是故意亮給敵人看？」',
    parentPromptPlain:
      '和孩子聊聊：「綠螳螂躲在葉子上、竹節蟲裝成小樹枝、虎頭蜂穿黃黑條紋，這三招誰是躲起來、誰是故意亮給敵人看？」',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '生態守護員與友善飼養室',
    misconception: '以為昆蟲都是害蟲可以全消滅，或飼養時密封盒子、亂餵零食，甚至把外來種帶去山林野放。',
    parentPrompt:
      '和孩子討論：「如果果園裡蜜蜂和瓢蟲都不見了會發生什麼事？我們觀察完小蝴蝶後，為什麼要帶回原本發現牠的地方放飛？」',
    parentPromptPlain:
      '和孩子討論：「如果果園裡蜜蜂和瓢蟲都不見了會發生什麼事？我們觀察完小蝴蝶後，為什麼要帶回原本發現牠的地方放飛？」',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '淺山昆蟲邏輯挑戰室',
    misconception: '面對多條生態觀察紀錄時，容易被表面詞彙吸引而忽略因果先後順序或科學定義上的矛盾。',
    parentPrompt:
      '請孩子當小法官念出兩張衝突紀錄，再讓他用「因為……所以不能同時發生」說一次理由，訓練證據推理力！',
    parentPromptPlain:
      '請孩子當小法官念出兩張衝突紀錄，再讓他用「因為……所以不能同時發生」說一次理由，訓練證據推理力！',
  },
];

export const G4S2_SCIENCE_U2_MISCONCEPTION_TAGS: Readonly<
  Record<string, { label: string; tip: string }>
> = {
  sci4b_u2_insect_leg_count: {
    label: '混淆昆蟲六隻腳特徵',
    tip: '記住黃金口訣：昆蟲成蟲胸部固定有三對足（共 6 隻腳），8 隻腳的蜘蛛與 10 隻腳的蝦蟹都不是昆蟲。',
  },
  sci4b_u2_insect_body_parts: {
    label: '混淆頭胸腹構造與位置',
    tip: '頭有觸角、複眼與口器；胸長三對足與翅膀；腹無足、負責呼吸與繁殖，畫一張簡圖更好記。',
  },
  sci4b_u2_non_insect_imposter: {
    label: '誤把非昆蟲當成昆蟲',
    tip: '別只看體型小或會吐絲就當成昆蟲，一定要同時檢查「頭胸腹三部分」與「胸部三對足」。',
  },
  sci4b_u2_metamorphosis_pupa: {
    label: '混淆完全與不完全變態有無蛹期',
    tip: '區分兩大變態最關鍵就是「有沒有蛹期」：蝴蝶、甲蟲、蜜蜂有蛹；蝗蟲、螳螂、蜻蜓、椿象無蛹。',
  },
  sci4b_u2_lifecycle_order: {
    label: '生命週期先後順序錯置',
    tip: '先從「卵」出發，接著是進食長大的「幼蟲／若蟲」，完全變態才會進「蛹」，最後變成「成蟲」。',
  },
  sci4b_u2_larva_vs_nymph: {
    label: '混淆幼蟲與若蟲（稚蟲）成長特徵',
    tip: '幼蟲長相與成蟲差很大，需要經過蛹期變身；若蟲（水棲稱稚蟲）像縮小版成蟲，靠蛻皮長大無蛹期。',
  },
  sci4b_u2_locomotion_match: {
    label: '混淆足部翅部構造與運動方式',
    tip: '蝗蟲靠粗壯後足跳躍、龍蝨靠扁平毛足游泳、蜻蜓靠雙翅飛行，把身體構造和動作連起來看。',
  },
  sci4b_u2_feeding_habit: {
    label: '混淆植食、肉食與雜食食性',
    tip: '吃葉片花蜜樹液是植食、捕食小蟲是肉食、動植物都吃是雜食，觀察口器與前足就能看出線索。',
  },
  sci4b_u2_defense_strategy: {
    label: '混淆保護色、擬態與警戒色',
    tip: '保護色靠顏色隱身、擬態模仿枝葉外形動作、警戒色用鮮豔斑紋提醒天敵有毒或不好吃。',
  },
  sci4b_u2_eco_role: {
    label: '忽略昆蟲授粉、分解與食物網角色',
    tip: '昆蟲幫忙授粉、分解枯木落葉，也是鳥類青蛙的食物來源，少掉牠們整個淺山生態都會受影響。',
  },
  sci4b_u2_friendly_rearing: {
    label: '友善飼養箱通風食草觀念偏差',
    tip: '觀察箱一定要透氣、陰涼避日曬，並準備原本棲地無農藥食草與攀爬枝條，絕不能完全密封。',
  },
  sci4b_u2_conservation_ethics: {
    label: '原棲地放飛與保育觀念待加強',
    tip: '野外觀察以眼睛與拍照為主，不抓保育類、不野放外來種，短期觀察完要帶回原本發現地放飛。',
  },
  sci4b_u2_domino_causal_order: {
    label: '昆蟲生態因果骨牌順序錯置',
    tip: '每放一張骨牌就默唸一次「因為這一步，才會接著發生下一步」，從源頭一路推到最終現象。',
  },
  sci4b_u2_court_contradiction: {
    label: '矛盾法庭線索交叉比對偏差',
    tip: '把四張觀察員紀錄兩兩配對，找出不可能在同一個真實世界同時成立的那兩張，再挑白話理由。',
  },
};

export const g4s2ScienceU2Manifest: UnitManifest = {
  id: G4S2_SCIENCE_U2_ID,
  semesterId: 'g4s2',
  subject: 'science',
  subjectLabel: '自然',
  gradeLabel: '南一四下',
  unitCode: '第 2 單元',
  title: '昆蟲家族',
  themeTitle: '恐龍化石生態營 × 台灣淺山昆蟲探險',
  description:
    '帶著放大鏡走進恐龍化石生態營旁的台灣淺山！從解剖頭胸腹六足構造、轉動變態生命週期、偵察偽裝食性到友善飼養與生態邏輯挑戰，一次玩懂昆蟲家族！',
  hubLabel: '昆蟲生態營',
  accentColor: '#059669',
  themeKey: 'insectcamp',
  stages: G4S2_SCIENCE_U2_STAGES,
  misconceptions: G4S2_SCIENCE_U2_MISCONCEPTIONS,
};

/* ============================================================================
 * 共用型別、隨機輔助與受控抽題設定
 * ========================================================================== */

export interface Science4bU2RoundOptions {
  rng?: DeckRngFn;
  storage?: DeckStorageAdapter;
}

export interface Science4bU2ChoiceOption {
  key: string;
  label: string;
  isCorrect: boolean;
  hint: string;
  misconceptionTag?: string;
}

export interface Science4bU2McqQuestion<TVisual = unknown> {
  id: string;
  signature: string;
  stageId: 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4';
  badgeLabel: string;
  scenario: string;
  prompt: string;
  options: [
    Science4bU2ChoiceOption,
    Science4bU2ChoiceOption,
    Science4bU2ChoiceOption,
    Science4bU2ChoiceOption,
  ];
  successSummary: string;
  visual: TVisual;
}

export interface Science4bU2ChoiceEvaluation {
  passed: boolean;
  feedbackText: string;
  misconceptionTag?: string;
}

export interface Stage1VisualSpec {
  specimenKind:
    | 'beetle'
    | 'butterfly'
    | 'mantis'
    | 'ant'
    | 'dragonfly'
    | 'ladybug'
    | 'stick_insect'
    | 'imposter_compare';
  specimenLabel: string;
}

export interface Stage2VisualSpec {
  insectName: string;
  cycleType: 'complete' | 'incomplete';
  maskedSlotIndices: number[];
  iconKind:
    | 'butterfly'
    | 'beetle'
    | 'mantis'
    | 'dragonfly'
    | 'grasshopper'
    | 'ladybug'
    | 'bee'
    | 'silkworm'
    | 'stick_insect'
    | 'stinkbug';
}

export interface Stage3VisualSpec {
  habitatZone: 'canopy' | 'branch' | 'meadow' | 'stream';
  cueCategory: 'locomotion' | 'feeding' | 'defense';
  subjectLabel: string;
}

export interface Stage4VisualSpec {
  focusHint: 'terrarium' | 'ecosystem';
  topicLabel: string;
}

export type Science4bU2Stage1Question = Science4bU2McqQuestion<Stage1VisualSpec>;
export type Science4bU2Stage2Question = Science4bU2McqQuestion<Stage2VisualSpec>;
export type Science4bU2Stage3Question = Science4bU2McqQuestion<Stage3VisualSpec>;
export type Science4bU2Stage4Question = Science4bU2McqQuestion<Stage4VisualSpec>;
export type Science4bU2Stage5Task = CausalDominoQuestion | ContradictionCourtQuestion;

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
  q: Science4bU2McqQuestion<TVisual>,
  rng: DeckRngFn
): Science4bU2McqQuestion<TVisual> {
  const shuffled = shuffleArray(q.options, rng) as [
    Science4bU2ChoiceOption,
    Science4bU2ChoiceOption,
    Science4bU2ChoiceOption,
    Science4bU2ChoiceOption,
  ];
  return {
    ...q,
    options: shuffled,
  };
}

/** 檢驗第 1～4 關四選一作答（首錯絕不洩答、回傳專屬琥珀引導與註冊迷思標籤） */
export function evaluateScience4bU2Choice(
  question: Pick<Science4bU2McqQuestion<unknown>, 'options' | 'successSummary'>,
  selectedKey: string | null
): Science4bU2ChoiceEvaluation {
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
 * 關卡 1 靜態題庫（2-1 認識昆蟲｜16 題，每輪抽 5 題）
 * ========================================================================== */

export const STAGE1_ANATOMY_POOL: readonly Science4bU2Stage1Question[] = [
  {
    id: 'u2_s1_q01',
    signature: 'u2_s1_q01',
    stageId: 'stage-1',
    badgeLabel: '身體分節',
    scenario: '你在化石生態營的放大鏡解剖台上觀察一隻獨角仙成蟲。',
    prompt: '昆蟲成蟲的身體由前到後，主要分成哪三個部分？',
    options: [
      {
        key: 'a',
        label: '頭、胸、腹三個部分',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '頭胸部與腹部兩個部分',
        isCorrect: false,
        hint: '只有兩個部分（頭胸部與腹部）是蜘蛛或蝦蟹的特徵喔！試著用左側放大鏡數數看昆蟲有幾大區。',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'c',
        label: '頭、頸、軀幹與尾巴四個部分',
        isCorrect: false,
        hint: '昆蟲沒有像蜥蜴那樣的頸部與尾巴，再觀察看看身體中段和後段合起來分成幾大部分！',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'd',
        label: '只分為硬殼與步足兩個部分',
        isCorrect: false,
        hint: '硬殼是外骨骼，步足長在身體中段，再想想身體主幹由前到後分成哪三區喔！',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
    ],
    successSummary: '觀察超精準！所有昆蟲成蟲的身體都清楚分成頭、胸、腹三個部分！',
    visual: { specimenKind: 'beetle', specimenLabel: '淺山獨角仙觀察' },
  },
  {
    id: 'u2_s1_q02',
    signature: 'u2_s1_q02',
    stageId: 'stage-1',
    badgeLabel: '足數與位置',
    scenario: '一隻鳳蝶輕輕停在生態營的花圃邊，你拿放大鏡仔細數牠的腳。',
    prompt: '蝴蝶成蟲一共有幾隻腳，而且長在身體的哪個部位？',
    options: [
      {
        key: 'a',
        label: '六隻腳（三對足），全部長在胸部',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '八隻腳（四對足），長在頭胸部',
        isCorrect: false,
        hint: '八隻腳是蜘蛛的特徵，不是昆蟲喔！點選左側放大鏡檢查昆蟲成蟲到底有幾對足。',
        misconceptionTag: 'sci4b_u2_insect_leg_count',
      },
      {
        key: 'c',
        label: '六隻腳，頭、胸、腹各長一對',
        isCorrect: false,
        hint: '腳的總數對了，但頭部和腹部其實都沒有長腳喔！看看左側圖裡六隻腳全部連在哪一區？',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'd',
        label: '六隻腳，全部長在腹部下方',
        isCorrect: false,
        hint: '昆蟲成蟲的腹部沒有長腳喔！把放大鏡移到身體中段再確認一下足部連接位置。',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
    ],
    successSummary: '完全正確！昆蟲成蟲固定有六隻腳（三對足），而且全部長在胸部！',
    visual: { specimenKind: 'butterfly', specimenLabel: '淺山鳳蝶觀察' },
  },
  {
    id: 'u2_s1_q03',
    signature: 'u2_s1_q03',
    stageId: 'stage-1',
    badgeLabel: '頭部構造',
    scenario: '一隻綠螳螂轉過三角形的頭看著鏡頭，小隊員放大觀察牠的頭部。',
    prompt: '昆蟲成蟲的「頭部」通常可以觀察到哪一組構造？',
    options: [
      {
        key: 'a',
        label: '一對觸角、一對複眼和口器',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '三對足和兩對透明翅膀',
        isCorrect: false,
        hint: '三對足和翅膀負責移動，是長在身體中段喔！點一下左側「頭部」放大鏡再看一次。',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'c',
        label: '兩對翅膀和腹部呼吸孔',
        isCorrect: false,
        hint: '翅膀和腹部呼吸構造不在頭上喔，想想昆蟲用哪三個頭部構造來「看、感應、吃東西」？',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'd',
        label: '一對觸角和四隻走路用的腳',
        isCorrect: false,
        hint: '觸角確實在頭上，但走路用的腳不會長在頭部喔！再仔細核對另外兩項頭部構造。',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
    ],
    successSummary: '答對了！昆蟲頭部有一對觸角、一對複眼和口器，分別負責感應、看世界與進食！',
    visual: { specimenKind: 'mantis', specimenLabel: '淺山綠螳螂觀察' },
  },
  {
    id: 'u2_s1_q04',
    signature: 'u2_s1_q04',
    stageId: 'stage-1',
    badgeLabel: '翅膀位置',
    scenario: '生態營水池邊飛過一隻紅蜻蜓，陽光下兩對細長翅膀閃閃發亮。',
    prompt: '蜻蜓、蝴蝶與瓢蟲成蟲的翅膀，主要是長在身體哪一個部位？',
    options: [
      {
        key: 'a',
        label: '長在胸部背面',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '長在頭頂觸角旁邊',
        isCorrect: false,
        hint: '頭頂長的是觸角不是翅膀喔！點開左側放大鏡看看翅膀與三對足共同連接在哪個部位。',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'c',
        label: '長在腹部最尾端',
        isCorrect: false,
        hint: '蜻蜓長長的尾巴其實是腹部，裡面沒有長翅膀喔！看看翅膀根部連在身體哪一段。',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'd',
        label: '胸部與腹部各長一對',
        isCorrect: false,
        hint: '昆蟲的運動中心集中在同一個部位，兩對翅膀並不會分開長到腹部喔！',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
    ],
    successSummary: '太棒了！胸部是昆蟲的運動中心，三對足和翅膀都是長在胸部！',
    visual: { specimenKind: 'dragonfly', specimenLabel: '淺山紅蜻蜓觀察' },
  },
  {
    id: 'u2_s1_q05',
    signature: 'u2_s1_q05',
    stageId: 'stage-1',
    badgeLabel: '腹部功能',
    scenario: '你用放大鏡觀察停在葉面上的蜜蜂，發現牠的腹部正一縮一脹地律動。',
    prompt: '關於昆蟲成蟲「腹部」的敘述，哪一項是正確的？',
    options: [
      {
        key: 'a',
        label: '沒有長腳，主要負責呼吸與繁殖',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '長有三對步足用來支撐身體重量',
        isCorrect: false,
        hint: '三對步足是長在胸部而不是腹部喔！試著點選左側「腹部」放大鏡看看那裡有沒有腳。',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'c',
        label: '長有一對觸角用來尋找花蜜氣味',
        isCorrect: false,
        hint: '觸角長在身體最前面的部位，不在最後端的腹部喔！',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'd',
        label: '長有口器用來啃咬嫩葉和樹皮',
        isCorrect: false,
        hint: '進食用的口器長在頭部，再想想腹部一縮一脹和產卵跟哪兩種功能有關！',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
    ],
    successSummary: '答對了！昆蟲成蟲的腹部沒有長腳，兩側有氣孔協助呼吸，也是繁殖產卵的部位！',
    visual: { specimenKind: 'beetle', specimenLabel: '昆蟲腹部律動觀察' },
  },
  {
    id: 'u2_s1_q06',
    signature: 'u2_s1_q06',
    stageId: 'stage-1',
    badgeLabel: '假冒者鑑定',
    scenario: '樹梢間掛著一張圓圓的網，網中央有一隻毛茸茸的蜘蛛正在守候。',
    prompt: '為什麼蜘蛛「不是」昆蟲家族的成員？',
    options: [
      {
        key: 'a',
        label: '蜘蛛有八隻腳，且身體只分頭胸部與腹部',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '蜘蛛會吐絲，而昆蟲全都不會吐絲',
        isCorrect: false,
        hint: '想想蠶寶寶或鳳蝶幼蟲也會吐絲喔！所以能不能吐絲並不是分辨昆蟲的標準，改數腳數和分節吧！',
        misconceptionTag: 'sci4b_u2_non_insect_imposter',
      },
      {
        key: 'c',
        label: '蜘蛛喜歡住在樹叢，不像昆蟲都在空中飛',
        isCorrect: false,
        hint: '很多昆蟲（像螞蟻、竹節蟲）也住在地面或樹叢裡喔！回想昆蟲身體構造的必備條件。',
        misconceptionTag: 'sci4b_u2_non_insect_imposter',
      },
      {
        key: 'd',
        label: '蜘蛛會吃小蟲，但昆蟲全都是吃植物的',
        isCorrect: false,
        hint: '螳螂和蜻蜓也吃小蟲卻是真正的昆蟲！比對看看蜘蛛的腳數和身體分區和昆蟲差在哪裡。',
        misconceptionTag: 'sci4b_u2_insect_leg_count',
      },
    ],
    successSummary: '抓出假冒者了！蜘蛛有 8 隻腳、沒有觸角也沒有翅膀，身體只分兩部分，所以不是昆蟲！',
    visual: { specimenKind: 'imposter_compare', specimenLabel: '樹叢結網訪客比對台' },
  },
  {
    id: 'u2_s1_q07',
    signature: 'u2_s1_q07',
    stageId: 'stage-1',
    badgeLabel: '真昆蟲辨識',
    scenario: '生態營觀察盤上放著四種台灣淺山常見小動物的圖卡。',
    prompt: '下列四種小動物之中，哪一種屬於真正的「昆蟲」？',
    options: [
      {
        key: 'a',
        label: '竹節蟲',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '蝸牛',
        isCorrect: false,
        hint: '蝸牛背著螺旋殼、身體柔軟沒有六隻腳，不符合昆蟲特徵喔！再找找有頭胸腹與六隻腳的夥伴。',
        misconceptionTag: 'sci4b_u2_non_insect_imposter',
      },
      {
        key: 'c',
        label: '馬陸',
        isCorrect: false,
        hint: '馬陸身體一節一節、長著數十隻腳，遠遠超過昆蟲的三對足喔！',
        misconceptionTag: 'sci4b_u2_insect_leg_count',
      },
      {
        key: 'd',
        label: '蜘蛛',
        isCorrect: false,
        hint: '蜘蛛有八隻腳且沒有分頭胸腹三部分，是常見的昆蟲假冒者喔！',
        misconceptionTag: 'sci4b_u2_insect_leg_count',
      },
    ],
    successSummary: '好眼力！竹節蟲雖然細長像樹枝，但身體分頭、胸、腹且胸部有三對足，是道地的昆蟲！',
    visual: { specimenKind: 'stick_insect', specimenLabel: '淺山四小動物圖卡' },
  },
  {
    id: 'u2_s1_q08',
    signature: 'u2_s1_q08',
    stageId: 'stage-1',
    badgeLabel: '揪出非昆蟲',
    scenario: '小隊員整理今天在淺山步道與溪邊拍到的生物清單。',
    prompt: '下列四種動物中，哪一種「不是」昆蟲？',
    options: [
      {
        key: 'a',
        label: '在溪石下爬行的溪蟹（十隻腳）',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '在步道邊排隊搬食物的螞蟻',
        isCorrect: false,
        hint: '螞蟻身體分頭胸腹、胸部有六隻腳，是標準昆蟲喔！再找找腳數不符合六隻腳的動物。',
        misconceptionTag: 'sci4b_u2_insect_leg_count',
      },
      {
        key: 'c',
        label: '在光蠟樹幹上吸樹液的獨角仙',
        isCorrect: false,
        hint: '獨角仙成蟲具備頭胸腹、六隻腳和兩對翅，屬於昆蟲家族喔！',
        misconceptionTag: 'sci4b_u2_insect_leg_count',
      },
      {
        key: 'd',
        label: '停在野花上的七星瓢蟲',
        isCorrect: false,
        hint: '七星瓢蟲有頭胸腹、三對足與硬鞘翅，是標準的昆蟲喔！',
        misconceptionTag: 'sci4b_u2_insect_leg_count',
      },
    ],
    successSummary: '鑑定成功！溪蟹有五對（十隻）腳，且身體分頭胸部與腹部，不是昆蟲喔！',
    visual: { specimenKind: 'imposter_compare', specimenLabel: '溪畔與步道清單' },
  },
  {
    id: 'u2_s1_q09',
    signature: 'u2_s1_q09',
    stageId: 'stage-1',
    badgeLabel: '揪出非昆蟲',
    scenario: '生態營展示牆貼著四張夜間與日間觀察照片，有一張不小心貼錯區了。',
    prompt: '下列哪一張照片拍到的動物「不是」昆蟲？',
    options: [
      {
        key: 'a',
        label: '趴在營地木屋牆壁上抓蚊子的壁虎',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '停在綠葉上的螳螂',
        isCorrect: false,
        hint: '螳螂身體分頭胸腹、胸部有三對足，屬於昆蟲喔！想想誰只有四隻腳而且有尾巴。',
        misconceptionTag: 'sci4b_u2_non_insect_imposter',
      },
      {
        key: 'c',
        label: '在水池上空巡邏的蜻蜓',
        isCorrect: false,
        hint: '蜻蜓有六隻腳、兩對翅和頭胸腹，是標準昆蟲喔！',
        misconceptionTag: 'sci4b_u2_non_insect_imposter',
      },
      {
        key: 'd',
        label: '停在馬纓丹吸花蜜的鳳蝶',
        isCorrect: false,
        hint: '鳳蝶是標準的昆蟲喔！找找看哪一種動物只有四隻腳、屬於爬行動物。',
        misconceptionTag: 'sci4b_u2_non_insect_imposter',
      },
    ],
    successSummary: '抓到了！壁虎有四隻腳、有尾巴，是爬行動物不是昆蟲！',
    visual: { specimenKind: 'imposter_compare', specimenLabel: '營地觀察照片牆' },
  },
  {
    id: 'u2_s1_q10',
    signature: 'u2_s1_q10',
    stageId: 'stage-1',
    badgeLabel: '無翅昆蟲迷思',
    scenario: '小隊員看到地上排隊的工蟻沒有翅膀，懷疑牠是不是混進來的假冒者。',
    prompt: '平常在地面爬行、沒有翅膀的工蟻，算不算是昆蟲？',
    options: [
      {
        key: 'a',
        label: '算，牠的身體分頭胸腹且胸部有三對足',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '不算，一定要有翅膀會飛才算是昆蟲',
        isCorrect: false,
        hint: '並不是每種昆蟲都有翅膀喔！檢驗昆蟲最核心的標準是頭胸腹三部分與胸部三對足。',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'c',
        label: '不算，工蟻只有兩對共四隻腳在走路',
        isCorrect: false,
        hint: '用放大鏡仔細數數看，螞蟻胸部其實是左右各三隻，一共六隻腳喔！',
        misconceptionTag: 'sci4b_u2_insect_leg_count',
      },
      {
        key: 'd',
        label: '不算，住在泥土洞穴裡的動物都不是昆蟲',
        isCorrect: false,
        hint: '棲息環境不能決定是不是昆蟲喔！獨角仙幼蟲也住在土裡，還是要看身體構造！',
        misconceptionTag: 'sci4b_u2_non_insect_imposter',
      },
    ],
    successSummary: '破除迷思！工蟻雖然沒有翅膀，但具備頭、胸、腹與胸部三對足，是百分百的昆蟲！',
    visual: { specimenKind: 'ant', specimenLabel: '步道工蟻放大觀察' },
  },
  {
    id: 'u2_s1_q11',
    signature: 'u2_s1_q11',
    stageId: 'stage-1',
    badgeLabel: '多足動物比對',
    scenario: '翻開淺山步道旁潮濕的落葉堆，一隻身體細長分節、腳多到數不清的馬陸捲成一團。',
    prompt: '馬陸頭上也有一對觸角，應該怎麼幫牠分類才正確？',
    options: [
      {
        key: 'a',
        label: '不是昆蟲，因為牠的腳遠超過六隻',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '是昆蟲，因為牠體型細小又住在落葉堆裡',
        isCorrect: false,
        hint: '住在落葉堆裡的小動物很多都不是昆蟲喔！一定要檢查身體是不是分頭胸腹且剛好六隻腳。',
        misconceptionTag: 'sci4b_u2_non_insect_imposter',
      },
      {
        key: 'c',
        label: '是昆蟲，只要頭上長有一對觸角就是昆蟲',
        isCorrect: false,
        hint: '有觸角還不夠喔！昆蟲還必須同時符合「身體分頭胸腹」和「胸部三對足」。',
        misconceptionTag: 'sci4b_u2_insect_leg_count',
      },
      {
        key: 'd',
        label: '是還沒長翅膀的特殊長條昆蟲成蟲',
        isCorrect: false,
        hint: '無論有沒有翅膀，昆蟲成蟲都不會有數十隻腳喔！再比對一下足數標準。',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
    ],
    successSummary: '分類正確！馬陸和蜈蚣都有許多對腳、身體分成很多節，屬於多足動物而不是昆蟲！',
    visual: { specimenKind: 'imposter_compare', specimenLabel: '落葉堆小動物觀察' },
  },
  {
    id: 'u2_s1_q12',
    signature: 'u2_s1_q12',
    stageId: 'stage-1',
    badgeLabel: '無足動物比對',
    scenario: '午後陣雨剛停，淺山草坪冒出幾隻背著圓殼、伸出軟軟觸角的蝸牛。',
    prompt: '為什麼蝸牛不能歸類在昆蟲家族裡？',
    options: [
      {
        key: 'a',
        label: '蝸牛沒有分頭胸腹，也沒有三對足',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '蝸牛爬行速度太慢，昆蟲動作一定都很快',
        isCorrect: false,
        hint: '竹節蟲或瓢蟲幼蟲走得也不快喔！移動速度不是判斷昆蟲的標準，要看身體構造。',
        misconceptionTag: 'sci4b_u2_non_insect_imposter',
      },
      {
        key: 'c',
        label: '蝸牛喜歡潮濕下雨天，而昆蟲全都很怕水',
        isCorrect: false,
        hint: '蜻蜓稚蟲和龍蝨就住在水裡喔！想想看蝸牛的身體外觀少了哪些昆蟲必備構造。',
        misconceptionTag: 'sci4b_u2_non_insect_imposter',
      },
      {
        key: 'd',
        label: '蝸牛背著殼，但昆蟲全都沒有堅硬外殼',
        isCorrect: false,
        hint: '甲蟲身上也有堅硬的外骨骼喔！最明顯的差別是蝸牛沒有頭胸腹分區，也沒有六隻腳。',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
    ],
    successSummary: '判斷清楚！蝸牛身體柔軟、沒有頭胸腹分區也沒有六隻腳，所以不是昆蟲！',
    visual: { specimenKind: 'imposter_compare', specimenLabel: '雨後草坪觀察' },
  },
  {
    id: 'u2_s1_q13',
    signature: 'u2_s1_q13',
    stageId: 'stage-1',
    badgeLabel: '觸角功能',
    scenario: '兩隻螞蟻在步道相遇時，互相碰了碰頭上那一對不斷擺動的細長觸角。',
    prompt: '昆蟲頭部那對「觸角」最主要的功用是什麼？',
    options: [
      {
        key: 'a',
        label: '感應氣味、震動與周遭環境變化',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '當成前腳勾住樹皮用力往上爬',
        isCorrect: false,
        hint: '攀爬用的是胸部那三對足喔！觸角很纖細靈敏，想想螞蟻互相碰觸角是在傳遞什麼？',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'c',
        label: '像翅膀一樣快速拍打空氣讓身體起飛',
        isCorrect: false,
        hint: '起飛要靠胸部的翅膀，觸角不會用來拍空氣飛行喔！',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'd',
        label: '用來咬碎堅硬葉片並吞進肚子裡',
        isCorrect: false,
        hint: '咬碎食物的是頭部的「口器」，而觸角就像昆蟲隨身攜帶的靈敏天線喔！',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
    ],
    successSummary: '答對了！昆蟲的觸角就像精密感應器，能感受氣味、震動、溫濕度，還能幫螞蟻溝通！',
    visual: { specimenKind: 'ant', specimenLabel: '螞蟻觸角互動觀察' },
  },
  {
    id: 'u2_s1_q14',
    signature: 'u2_s1_q14',
    stageId: 'stage-1',
    badgeLabel: '鞘翅與膜翅',
    scenario: '紅黑點點的七星瓢蟲準備起飛，先掀開兩片圓弧硬殼，再展開底下的透明薄翅。',
    prompt: '這說明七星瓢蟲成蟲的胸部其實有幾對翅？',
    options: [
      {
        key: 'a',
        label: '兩對翅，外層硬鞘翅保護內層飛行薄翅',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '沒有翅膀，圓硬殼只是用來滾動身體',
        isCorrect: false,
        hint: '瓢蟲可是會飛的高手喔！再讀一次題目，牠掀開了硬殼又展開底下的透明薄翅。',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'c',
        label: '只有一對翅，外面那層紅殼是腹部',
        isCorrect: false,
        hint: '外面那對像盾牌的硬殼其實是特化的前翅（鞘翅），加上裡面透明的後翅共幾對呢？',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'd',
        label: '三對翅，分別長在頭、胸、腹三個地方',
        isCorrect: false,
        hint: '昆蟲的翅膀都長在胸部，多數昆蟲最多有兩對翅（前翅和後翅）喔！',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
    ],
    successSummary: '發現甲蟲的秘密了！瓢蟲與獨角仙都有兩對翅：硬鞘翅負責保護，透明後翅負責飛行！',
    visual: { specimenKind: 'ladybug', specimenLabel: '瓢蟲展翅起飛觀察' },
  },
  {
    id: 'u2_s1_q15',
    signature: 'u2_s1_q15',
    stageId: 'stage-1',
    badgeLabel: '蝦蟹比對',
    scenario: '生態營旁的山溝清澈見底，小隊員看到有著硬殼與長觸角的溪蝦游過去。',
    prompt: '溪蝦有堅硬外殼又有分節的腳，為什麼仍然「不是」昆蟲？',
    options: [
      {
        key: 'a',
        label: '溪蝦有十隻步足，且身體分為頭胸部與腹部',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '只要生活在水裡的動物就一定不是昆蟲',
        isCorrect: false,
        hint: '小心這個陷阱！龍蝨和蜻蜓稚蟲都住在水裡卻是昆蟲喔，要從腳數和身體分節來判斷！',
        misconceptionTag: 'sci4b_u2_non_insect_imposter',
      },
      {
        key: 'c',
        label: '溪蝦沒有眼睛，也沒有用來進食的口器',
        isCorrect: false,
        hint: '溪蝦有兩顆黑亮眼睛和口器喔！真正與昆蟲不同的地方在步足數量與身體分區。',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'd',
        label: '溪蝦體色太透明，不像昆蟲都有鮮豔斑紋',
        isCorrect: false,
        hint: '體色透明與否不能區分昆蟲喔！回想昆蟲成蟲固定有幾隻腳、身體分哪三部分。',
        misconceptionTag: 'sci4b_u2_non_insect_imposter',
      },
    ],
    successSummary: '專業鑑定！蝦蟹類有五對（十隻）步足、身體分頭胸部與腹部，跟昆蟲不一樣！',
    visual: { specimenKind: 'imposter_compare', specimenLabel: '清澈山溝溪蝦比對' },
  },
  {
    id: 'u2_s1_q16',
    signature: 'u2_s1_q16',
    stageId: 'stage-1',
    badgeLabel: '昆蟲鑑定口訣',
    scenario: '新來的營隊隊員想學一招最可靠的野外快速鑑定法，避免認錯昆蟲。',
    prompt: '要確認一隻陌生小動物的成蟲是不是昆蟲，最可靠的觀察組合是哪一項？',
    options: [
      {
        key: 'a',
        label: '身體分頭、胸、腹三部分，且胸部有三對足',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '體型比手掌小，而且喜歡躲在草叢與樹葉下',
        isCorrect: false,
        hint: '蜘蛛、蝸牛和小壁虎也都體型小又躲在草叢裡喔！必須檢查身體構造特徵才準確。',
        misconceptionTag: 'sci4b_u2_non_insect_imposter',
      },
      {
        key: 'c',
        label: '背上有鮮豔花紋，而且能張開大翅膀飛很高',
        isCorrect: false,
        hint: '工蟻和部分竹節蟲沒有翅膀一樣是昆蟲，而小鳥會飛卻不是昆蟲喔！',
        misconceptionTag: 'sci4b_u2_insect_body_parts',
      },
      {
        key: 'd',
        label: '頭上有長長觸角，而且身體腳越多越像昆蟲',
        isCorrect: false,
        hint: '腳太多（像 8 隻、10 隻或數十隻）反而不是昆蟲喔！昆蟲成蟲的足數是固定的。',
        misconceptionTag: 'sci4b_u2_insect_leg_count',
      },
    ],
    successSummary: '掌握核心鑑定法了！「頭、胸、腹三部分 ＋ 胸部三對足（六隻腳）」就是辨識昆蟲成蟲的金鑰！',
    visual: { specimenKind: 'beetle', specimenLabel: '昆蟲黃金檢核表' },
  },
];

/* ============================================================================
 * 關卡 2 靜態題庫（2-2 昆蟲的一生｜16 題，每輪抽 5 題）
 * ========================================================================== */

export const STAGE2_LIFECYCLE_POOL: readonly Science4bU2Stage2Question[] = [
  {
    id: 'u2_s2_q01',
    signature: 'u2_s2_q01',
    stageId: 'stage-2',
    badgeLabel: '完全變態順序',
    scenario: '營地柑橘樹上有圓圓小卵、啃葉毛毛蟲、掛在枝條的綠蛹與展翅鳳蝶。',
    prompt: '台灣常見鳳蝶一生的正確成長順序是哪一個？',
    options: [
      {
        key: 'a',
        label: '卵 ➔ 幼蟲 ➔ 蛹 ➔ 成蟲',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '卵 ➔ 若蟲 ➔ 成蟲',
        isCorrect: false,
        hint: '這是不經過蛹期的 3 期順序喔！看看題目裡柑橘樹上還有掛在枝條上的綠蛹。',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'c',
        label: '卵 ➔ 蛹 ➔ 幼蟲 ➔ 成蟲',
        isCorrect: false,
        hint: '順序有點對調囉！想一想，要先當大口吃葉長大的幼蟲，還是先變不吃不動的蛹呢？',
        misconceptionTag: 'sci4b_u2_lifecycle_order',
      },
      {
        key: 'd',
        label: '幼蟲 ➔ 卵 ➔ 蛹 ➔ 成蟲',
        isCorrect: false,
        hint: '生命的起點都是從成蟲產下的哪一個階段開始的呢？再排一次先後順序吧！',
        misconceptionTag: 'sci4b_u2_lifecycle_order',
      },
    ],
    successSummary: '轉盤全亮！鳳蝶屬於完全變態，一生依序經歷「卵 ➔ 幼蟲 ➔ 蛹 ➔ 成蟲」四個時期！',
    visual: {
      insectName: '鳳蝶',
      cycleType: 'complete',
      maskedSlotIndices: [1, 2],
      iconKind: 'butterfly',
    },
  },
  {
    id: 'u2_s2_q02',
    signature: 'u2_s2_q02',
    stageId: 'stage-2',
    badgeLabel: '不完全變態順序',
    scenario: '草地上剛孵出的小蝗蟲已經長得很像縮小版成蟲，靠多次蛻皮慢慢長大。',
    prompt: '蝗蟲一生正確的生命週期順序是哪一個？',
    options: [
      {
        key: 'a',
        label: '卵 ➔ 若蟲 ➔ 成蟲',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '卵 ➔ 幼蟲 ➔ 蛹 ➔ 成蟲',
        isCorrect: false,
        hint: '這是完全變態的四期順序喔！蝗蟲成長過程並不會結蛹，再觀察看看哪個順序沒有蛹期。',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'c',
        label: '卵 ➔ 蛹 ➔ 若蟲 ➔ 成蟲',
        isCorrect: false,
        hint: '蝗蟲一生沒有蛹期喔！想想牠從卵孵出後直接是哪個階段，再慢慢蛻皮變成蟲。',
        misconceptionTag: 'sci4b_u2_lifecycle_order',
      },
      {
        key: 'd',
        label: '卵 ➔ 成蟲 ➔ 若蟲',
        isCorrect: false,
        hint: '成蟲是已經長大成熟、能繁殖的最後階段，不會反過來退回成若蟲喔！',
        misconceptionTag: 'sci4b_u2_lifecycle_order',
      },
    ],
    successSummary: '完全正確！蝗蟲是不完全變態昆蟲，沒有蛹期，一生走「卵 ➔ 若蟲 ➔ 成蟲」三期！',
    visual: {
      insectName: '蝗蟲',
      cycleType: 'incomplete',
      maskedSlotIndices: [1],
      iconKind: 'grasshopper',
    },
  },
  {
    id: 'u2_s2_q03',
    signature: 'u2_s2_q03',
    stageId: 'stage-2',
    badgeLabel: '完全變態家族',
    scenario: '生態營準備幫所有「會經歷蛹期」的昆蟲分到同一間展覽室。',
    prompt: '下列哪一組昆蟲「全都屬於」有蛹期的完全變態？',
    options: [
      {
        key: 'a',
        label: '獨角仙、蝴蝶、蜜蜂',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '蝗蟲、螳螂、竹節蟲',
        isCorrect: false,
        hint: '這三位的小寶寶都像縮小版成蟲，全部都「沒有」蛹期喔！再找找會化蛹的那一組。',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'c',
        label: '蝴蝶、螳螂、蜻蜓',
        isCorrect: false,
        hint: '蝴蝶確實會化蛹，但同組裡有兩位不經過蛹期就羽化的夥伴喔！仔細逐一檢查。',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'd',
        label: '椿象、獨角仙、蝗蟲',
        isCorrect: false,
        hint: '獨角仙會在土裡化蛹，但椿象和蝗蟲都沒有蛹期喔！再檢查哪一組三個都會結蛹。',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
    ],
    successSummary: '分類零失誤！獨角仙、蝴蝶與蜜蜂都會經歷卵、幼蟲、蛹、成蟲四個時期！',
    visual: {
      insectName: '完全變態家族',
      cycleType: 'complete',
      maskedSlotIndices: [2],
      iconKind: 'bee',
    },
  },
  {
    id: 'u2_s2_q04',
    signature: 'u2_s2_q04',
    stageId: 'stage-2',
    badgeLabel: '有無蛹期判斷',
    scenario: '四種淺山昆蟲的成長卡混在一起，其中只有一種成長過程不需要化蛹。',
    prompt: '下列哪一種昆蟲長大過程中「不會」經過蛹期？',
    options: [
      {
        key: 'a',
        label: '螳螂',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '鍬形蟲',
        isCorrect: false,
        hint: '鍬形蟲跟獨角仙一樣，白白胖胖的幼蟲會在朽木裡化蛹再羽化喔！',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'c',
        label: '瓢蟲',
        isCorrect: false,
        hint: '瓢蟲長得像小鱷魚的幼蟲會固定在葉面上化蛹，才變圓背瓢蟲喔！',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'd',
        label: '蠶蛾',
        isCorrect: false,
        hint: '蠶寶寶吐絲結成白色蠶繭，裡面正在經歷蛹期喔！找找看誰是小時候就像成蟲的。',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
    ],
    successSummary: '答對了！螳螂屬於不完全變態，若蟲經多次蛻皮直接變成成蟲，沒有蛹期！',
    visual: {
      insectName: '淺山成長卡考驗',
      cycleType: 'incomplete',
      maskedSlotIndices: [1, 2],
      iconKind: 'mantis',
    },
  },
  {
    id: 'u2_s2_q05',
    signature: 'u2_s2_q05',
    stageId: 'stage-2',
    badgeLabel: '雞母蟲解密',
    scenario: '翻開腐植土箱，發現一隻彎成 C 字形、白白胖胖的「雞母蟲」正吃著腐土。',
    prompt: '這隻「雞母蟲」其實是獨角仙一生中的哪一個時期？',
    options: [
      {
        key: 'a',
        label: '幼蟲期，之後還會結蛹再羽化成獨角仙',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '若蟲期，蛻皮後不用結蛹就能直接長出硬殼',
        isCorrect: false,
        hint: '雞母蟲跟成蟲獨角仙長相天差地遠，牠需要經過一段不吃不動的變身期喔！',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'c',
        label: '蛹期，牠已經完全停止進食準備破殼',
        isCorrect: false,
        hint: '題目說牠正在大口吃著腐植土喔！會積極進食長胖的是哪一個時期呢？',
        misconceptionTag: 'sci4b_u2_larva_vs_nymph',
      },
      {
        key: 'd',
        label: '卵期，只是長得特別大顆的白色蟲卵',
        isCorrect: false,
        hint: '卵不會彎成 C 字形還會啃吃腐植土喔！想想卵孵化出來後的下一個階段。',
        misconceptionTag: 'sci4b_u2_lifecycle_order',
      },
    ],
    successSummary: '解謎成功！雞母蟲是獨角仙的幼蟲期，吃飽長大後會在土室中化蛹，再羽化成帥氣成蟲！',
    visual: {
      insectName: '獨角仙',
      cycleType: 'complete',
      maskedSlotIndices: [1, 2],
      iconKind: 'beetle',
    },
  },
  {
    id: 'u2_s2_q06',
    signature: 'u2_s2_q06',
    stageId: 'stage-2',
    badgeLabel: '水棲稚蟲水蠆',
    scenario: '生態營池塘裡住著蜻蜓的「稚蟲（水蠆）」，平常在水裡靠捕食小生物長大。',
    prompt: '水裡的水蠆最後是怎麼變成空中飛翔的蜻蜓成蟲？',
    options: [
      {
        key: 'a',
        label: '不經過蛹期，爬上水草蛻皮羽化成成蟲',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '潛到水底吐絲結繭成蛹，再變成蜻蜓飛出來',
        isCorrect: false,
        hint: '蜻蜓屬於不完全變態，牠可不會在水底結繭成蛹喔！想想沒有蛹期要怎麼變身。',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'c',
        label: '永遠住在水裡，只會變大不會長出翅膀',
        isCorrect: false,
        hint: '水蠆長大後可是會離開水面、展開兩對大翅膀變成蜻蜓飛上天空的喔！',
        misconceptionTag: 'sci4b_u2_larva_vs_nymph',
      },
      {
        key: 'd',
        label: '一從卵孵出來就有完整翅膀立刻能飛',
        isCorrect: false,
        hint: '剛孵出的水蠆還沒有能飛的完整翅膀，得在水裡多次蛻皮長大才行喔！',
        misconceptionTag: 'sci4b_u2_larva_vs_nymph',
      },
    ],
    successSummary: '太厲害了！蜻蜓屬於不完全變態，水棲稚蟲（水蠆）不經蛹期，爬上水草最後一次蛻皮就羽化成蜻蜓！',
    visual: {
      insectName: '蜻蜓',
      cycleType: 'incomplete',
      maskedSlotIndices: [1],
      iconKind: 'dragonfly',
    },
  },
  {
    id: 'u2_s2_q07',
    signature: 'u2_s2_q07',
    stageId: 'stage-2',
    badgeLabel: '幼蟲與若蟲比對',
    scenario: '並排觀察兩張相片：左邊是毛毛蟲與蝴蝶，右邊是小蝗蟲與大蝗蟲。',
    prompt: '比較「幼蟲」與「若蟲」和各自成蟲的外觀差異，哪一項正確？',
    options: [
      {
        key: 'a',
        label: '幼蟲與成蟲外觀差異大；若蟲外觀像縮小版成蟲',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '幼蟲已經有完整大翅膀；若蟲完全沒有腳',
        isCorrect: false,
        hint: '毛毛蟲（幼蟲）沒有翅膀，而小蝗蟲（若蟲）已經有六隻腳囉！再比對一下牠們和成蟲像不像。',
        misconceptionTag: 'sci4b_u2_larva_vs_nymph',
      },
      {
        key: 'c',
        label: '幼蟲不用吃東西；若蟲長大前都要吐絲結蛹',
        isCorrect: false,
        hint: '剛好相反喔！幼蟲超愛吃葉片長大，而且會結蛹的是完全變態的幼蟲，不是若蟲！',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'd',
        label: '幼蟲和若蟲都長得跟成蟲一模一樣，只是比較小',
        isCorrect: false,
        hint: '想想毛毛蟲跟翩翩飛舞的蝴蝶長得像嗎？其中一種長相可是差了十萬八千里喔！',
        misconceptionTag: 'sci4b_u2_larva_vs_nymph',
      },
    ],
    successSummary: '觀察入微！幼蟲和成蟲外型差異很大（需靠蛹期大變身），若蟲外型則已經像縮小版成蟲！',
    visual: {
      insectName: '幼蟲與若蟲比對',
      cycleType: 'complete',
      maskedSlotIndices: [1, 2],
      iconKind: 'butterfly',
    },
  },
  {
    id: 'u2_s2_q08',
    signature: 'u2_s2_q08',
    stageId: 'stage-2',
    badgeLabel: '蛹期奧祕',
    scenario: '柑橘樹枝下靜靜垂吊著一顆翠綠色的鳳蝶蛹，好幾天都沒有移動位置。',
    prompt: '昆蟲在「蛹期」時，身體正在發生什麼事？',
    options: [
      {
        key: 'a',
        label: '外表幾乎不吃不動，體內正悄悄轉變成成蟲構造',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '每天四處爬行啃食嫩葉讓身體快速增重',
        isCorrect: false,
        hint: '大口啃葉長胖是「幼蟲期」的任務喔！到了蛹期，外表可是靜止不動的。',
        misconceptionTag: 'sci4b_u2_larva_vs_nymph',
      },
      {
        key: 'c',
        label: '已經四處飛翔尋找伴侶並準備產卵',
        isCorrect: false,
        hint: '飛翔與產卵是羽化後的「成蟲期」才會做的事喔！蛹還掛在枝條上呢。',
        misconceptionTag: 'sci4b_u2_lifecycle_order',
      },
      {
        key: 'd',
        label: '已經結束生命，裡面沒有任何生長變化',
        isCorrect: false,
        hint: '別被靜止的外表騙了！蛹裡面其實非常忙碌，正把幼蟲改造成有翅膀的成蟲喔！',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
    ],
    successSummary: '答對了！蛹期看似靜止不吃不動，其實是完全變態昆蟲最神奇的變身時期！',
    visual: {
      insectName: '鳳蝶蛹期',
      cycleType: 'complete',
      maskedSlotIndices: [2],
      iconKind: 'butterfly',
    },
  },
  {
    id: 'u2_s2_q09',
    signature: 'u2_s2_q09',
    stageId: 'stage-2',
    badgeLabel: '瓢蟲變身記',
    scenario: '菜葉上爬著一隻黑底橘斑、外型有點像迷你鱷魚的小蟲，老師說那是七星瓢蟲的寶寶。',
    prompt: '這隻長相和圓背瓢蟲差很多的幼蟲，屬於哪一種變態方式？',
    options: [
      {
        key: 'a',
        label: '完全變態，還會經過蛹期才變成圓背瓢蟲',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '不完全變態，不用結蛹直接長出紅黑圓點',
        isCorrect: false,
        hint: '注意看：牠小時候像迷你鱷魚，和圓滾滾成蟲長相差很多，這種大變身需要經過蛹期喔！',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'c',
        label: '沒有變態，一出生就跟成蟲一模一樣',
        isCorrect: false,
        hint: '題目已經提示牠像迷你鱷魚、跟圓背瓢蟲差很多囉！再想想哪類變態有這個特徵。',
        misconceptionTag: 'sci4b_u2_larva_vs_nymph',
      },
      {
        key: 'd',
        label: '不是昆蟲，因為瓢蟲一輩子都沒有幼蟲期',
        isCorrect: false,
        hint: '瓢蟲是標準的完全變態昆蟲，牠的幼蟲也是吃蚜蟲的超強小幫手喔！',
        misconceptionTag: 'sci4b_u2_larva_vs_nymph',
      },
    ],
    successSummary: '厲害！七星瓢蟲和獨角仙一樣都是甲蟲家族，屬於有蛹期的完全變態昆蟲！',
    visual: {
      insectName: '七星瓢蟲',
      cycleType: 'complete',
      maskedSlotIndices: [1, 2],
      iconKind: 'ladybug',
    },
  },
  {
    id: 'u2_s2_q10',
    signature: 'u2_s2_q10',
    stageId: 'stage-2',
    badgeLabel: '竹節蟲的一生',
    scenario: '觀察箱裡孵出好幾隻迷你竹節蟲，外型和成蟲一樣都細細長長像小樹枝。',
    prompt: '竹節蟲一生的成長歷程中，不會出現哪一個階段？',
    options: [
      {
        key: 'a',
        label: '沒有蛹期，屬於不完全變態',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '沒有卵期，成蟲會直接生出小竹節蟲',
        isCorrect: false,
        hint: '題目開頭就說「孵出」囉！竹節蟲媽媽可是會產下一顆顆像小種子的卵呢。',
        misconceptionTag: 'sci4b_u2_lifecycle_order',
      },
      {
        key: 'c',
        label: '沒有若蟲期，卵孵出後立刻是成熟成蟲',
        isCorrect: false,
        hint: '迷你小竹節蟲還沒長大成熟，必須經過好幾次蛻皮才會變成成蟲喔！',
        misconceptionTag: 'sci4b_u2_lifecycle_order',
      },
      {
        key: 'd',
        label: '沒有成蟲期，一輩子都保持若蟲狀態',
        isCorrect: false,
        hint: '若蟲經過多次蛻皮後會長大成為能產卵繁殖的成蟲喔！想想三期輪盤比四期少了哪一格？',
        misconceptionTag: 'sci4b_u2_larva_vs_nymph',
      },
    ],
    successSummary: '抓到關鍵了！竹節蟲是不完全變態昆蟲（卵 ➔ 若蟲 ➔ 成蟲），一生沒有蛹期！',
    visual: {
      insectName: '竹節蟲',
      cycleType: 'incomplete',
      maskedSlotIndices: [1],
      iconKind: 'stick_insect',
    },
  },
  {
    id: 'u2_s2_q11',
    signature: 'u2_s2_q11',
    stageId: 'stage-2',
    badgeLabel: '蠶繭裡的世界',
    scenario: '教室觀察角裡的蠶寶寶吃飽桑葉後，不停搖頭吐出細白絲線把自己包進蠶繭裡。',
    prompt: '蠶寶寶在白色蠶繭裡面，正進入生命週期的哪一個階段？',
    options: [
      {
        key: 'a',
        label: '蛹期，屬於完全變態的重要階段',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '卵期，蠶寶寶會重新變回一顆卵',
        isCorrect: false,
        hint: '生命週期不會倒退回卵期喔！蠶繭是用來保護正在裡面靜靜變身的哪一個時期？',
        misconceptionTag: 'sci4b_u2_lifecycle_order',
      },
      {
        key: 'c',
        label: '若蟲期，因為蠶蛾屬於不完全變態',
        isCorrect: false,
        hint: '蠶寶寶和長翅膀的白色蠶蛾長相完全不同，而且還吐絲結繭保護蛹喔！',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'd',
        label: '冬眠期，睡醒出來還是同一隻毛毛蟲',
        isCorrect: false,
        hint: '破繭而出時就不再是毛毛蟲，而是長出翅膀的白色蠶蛾成蟲囉！',
        misconceptionTag: 'sci4b_u2_larva_vs_nymph',
      },
    ],
    successSummary: '答對了！蠶繭裡面就是蠶的蛹期，等變身完成就會羽化成蠶蛾成蟲！',
    visual: {
      insectName: '蠶寶寶',
      cycleType: 'complete',
      maskedSlotIndices: [2],
      iconKind: 'silkworm',
    },
  },
  {
    id: 'u2_s2_q12',
    signature: 'u2_s2_q12',
    stageId: 'stage-2',
    badgeLabel: '椿象的成長',
    scenario: '淺山樹葉上整齊排著一顆顆圓桶小卵，旁邊爬著許多外型近似、還沒長全翅膀的小椿象。',
    prompt: '椿象一生的成長歷程是哪一個？',
    options: [
      {
        key: 'a',
        label: '卵 ➔ 若蟲 ➔ 成蟲（沒有蛹期）',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '卵 ➔ 幼蟲 ➔ 蛹 ➔ 成蟲（有蛹期）',
        isCorrect: false,
        hint: '注意題目線索：小椿象的外型已經近似成蟲、只是翅膀還沒長全，牠並不需要化蛹喔！',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'c',
        label: '蛹 ➔ 卵 ➔ 若蟲 ➔ 成蟲',
        isCorrect: false,
        hint: '椿象沒有蛹期，而且昆蟲的生命起點都是從「卵」開始的喔！',
        misconceptionTag: 'sci4b_u2_lifecycle_order',
      },
      {
        key: 'd',
        label: '卵 ➔ 稚蟲 ➔ 蛹 ➔ 成蟲',
        isCorrect: false,
        hint: '稚蟲是指水棲的不完全變態幼體（如蜻蜓），且不完全變態都不會有蛹期喔！',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
    ],
    successSummary: '精準判讀！椿象屬於不完全變態，一生經過卵、若蟲到成蟲，不會經歷蛹期！',
    visual: {
      insectName: '椿象',
      cycleType: 'incomplete',
      maskedSlotIndices: [1],
      iconKind: 'stinkbug',
    },
  },
  {
    id: 'u2_s2_q13',
    signature: 'u2_s2_q13',
    stageId: 'stage-2',
    badgeLabel: '蜂巢裡的變化',
    scenario: '蜂農打開觀察箱，蜂巢六角格子裡能看到蜂卵、白胖幼蟲、蠟蓋封住的蛹，最後爬出成蟲。',
    prompt: '從蜂巢裡的觀察紀錄可以判斷，蜜蜂屬於哪一類變態昆蟲？',
    options: [
      {
        key: 'a',
        label: '完全變態昆蟲',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '不完全變態昆蟲',
        isCorrect: false,
        hint: '再看一次題目裡蜂巢格子出現的階段：裡面有蠟蓋封住的「蛹」喔！',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'c',
        label: '水棲稚蟲型昆蟲',
        isCorrect: false,
        hint: '蜜蜂住在乾燥蜂巢裡，並不是住在水裡的水棲稚蟲喔！',
        misconceptionTag: 'sci4b_u2_larva_vs_nymph',
      },
      {
        key: 'd',
        label: '不用蛻皮也不會變身的動物',
        isCorrect: false,
        hint: '蜜蜂從卵、無腳白幼蟲、化蛹到長出六足雙翅成蟲，經歷了完整的變身喔！',
        misconceptionTag: 'sci4b_u2_lifecycle_order',
      },
    ],
    successSummary: '判斷無誤！蜜蜂一生有卵、幼蟲、蛹、成蟲四期，是典型的完全變態昆蟲！',
    visual: {
      insectName: '蜜蜂',
      cycleType: 'complete',
      maskedSlotIndices: [2],
      iconKind: 'bee',
    },
  },
  {
    id: 'u2_s2_q14',
    signature: 'u2_s2_q14',
    stageId: 'stage-2',
    badgeLabel: '鍬形蟲全紀錄',
    scenario: '生態營展示了台灣淺山鍬形蟲從枯木中產卵到羽化展翅的成長相簿。',
    prompt: '鍬形蟲完整的一生必須依序經歷哪四個時期？',
    options: [
      {
        key: 'a',
        label: '卵、幼蟲、蛹、成蟲',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '卵、若蟲、稚蟲、成蟲',
        isCorrect: false,
        hint: '若蟲和稚蟲都是不完全變態的稱呼，不會同時排在同一隻昆蟲身上，而且鍬形蟲會化蛹喔！',
        misconceptionTag: 'sci4b_u2_larva_vs_nymph',
      },
      {
        key: 'c',
        label: '卵、幼蟲、若蟲、成蟲',
        isCorrect: false,
        hint: '幼蟲和若蟲不會接連出現在同一種昆蟲喔！想想鍬形蟲在變成大顎成蟲前少了哪一關？',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'd',
        label: '幼蟲、蛹、卵、成蟲',
        isCorrect: false,
        hint: '四個名稱都對，但是起點排錯位置囉！想想生命都是從哪一顆小小的起點開始的？',
        misconceptionTag: 'sci4b_u2_lifecycle_order',
      },
    ],
    successSummary: '相簿排對了！鍬形蟲與獨角仙一樣，依序經歷卵、幼蟲、蛹、成蟲四個完全變態時期！',
    visual: {
      insectName: '鍬形蟲',
      cycleType: 'complete',
      maskedSlotIndices: [1, 2],
      iconKind: 'beetle',
    },
  },
  {
    id: 'u2_s2_q15',
    signature: 'u2_s2_q15',
    stageId: 'stage-2',
    badgeLabel: '蛻皮的秘密',
    scenario: '不管是蝴蝶幼蟲還是螳螂若蟲，長大過程中我們常在枝葉上撿到牠們留下的空殼舊皮。',
    prompt: '昆蟲在成長過程中為什麼需要一次次「蛻皮」？',
    options: [
      {
        key: 'a',
        label: '原本的外骨骼無法跟著撐大，蛻去舊皮才能繼續長大',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '只是覺得舊衣服髒了，洗過澡就會換一件新皮',
        isCorrect: false,
        hint: '昆蟲的外殼不像衣服可以隨便脫洗，想想牠身體變胖變長時外殼會遇到什麼問題？',
        misconceptionTag: 'sci4b_u2_larva_vs_nymph',
      },
      {
        key: 'c',
        label: '每次蛻皮都一定會立刻進入蛹期變身',
        isCorrect: false,
        hint: '幼蟲要蛻好幾次皮才長得夠大去化蛹，而且螳螂若蟲蛻皮後根本不會變蛹喔！',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'd',
        label: '蛻皮是為了把多長出來的腳通通脫掉',
        isCorrect: false,
        hint: '昆蟲蛻皮不是為了丟掉腳喔，而是為了讓身體能突破硬殼限制繼續長大！',
        misconceptionTag: 'sci4b_u2_lifecycle_order',
      },
    ],
    successSummary: '科學原理滿分！昆蟲外骨骼不會跟著長大，所以幼蟲與若蟲必須一次次蛻皮才能長大！',
    visual: {
      insectName: '昆蟲蛻皮觀察',
      cycleType: 'incomplete',
      maskedSlotIndices: [1],
      iconKind: 'mantis',
    },
  },
  {
    id: 'u2_s2_q16',
    signature: 'u2_s2_q16',
    stageId: 'stage-2',
    badgeLabel: '兩大變態對照',
    scenario: '轉盤旁放著兩張總整理海報：左邊是完全變態，右邊是不完全變態。',
    prompt: '區分「完全變態」與「不完全變態」最關鍵的一項判斷標準是什麼？',
    options: [
      {
        key: 'a',
        label: '一生中有沒有經歷「蛹」的時期',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '成蟲胸部有沒有長出兩對翅膀',
        isCorrect: false,
        hint: '蝴蝶（完全變態）和蜻蜓（不完全變態）成蟲都有兩對翅喔！比對兩座轉盤差了哪一格？',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
      {
        key: 'c',
        label: '牠們是住在陸地樹林還是住在池塘水裡',
        isCorrect: false,
        hint: '蚊子幼蟲住水裡是完全變態，蜻蜓稚蟲住水裡是不完全變態，棲地不是區分標準喔！',
        misconceptionTag: 'sci4b_u2_larva_vs_nymph',
      },
      {
        key: 'd',
        label: '牠們平常喜歡吃植物還是喜歡捕食小蟲',
        isCorrect: false,
        hint: '食性與變態類型沒有直接綁定，回頭看兩座生命週期轉盤最明顯少掉的那一格！',
        misconceptionTag: 'sci4b_u2_metamorphosis_pupa',
      },
    ],
    successSummary: '完全掌握核心觀念！判斷完全變態與不完全變態，關鍵就在「有沒有經歷蛹期」！',
    visual: {
      insectName: '雙變態對照轉盤',
      cycleType: 'complete',
      maskedSlotIndices: [2],
      iconKind: 'butterfly',
    },
  },
];

/* ============================================================================
 * 關卡 3 靜態題庫（2-3 運動、覓食與保命絕招｜14 題，每輪抽 5 題）
 * ========================================================================== */

export const STAGE3_SURVIVAL_POOL: readonly Science4bU2Stage3Question[] = [
  {
    id: 'u2_s3_q01',
    signature: 'u2_s3_q01',
    stageId: 'stage-3',
    badgeLabel: '跳躍高手',
    scenario: '腳步靠近淺山草叢時，一隻蝗蟲「啪」一聲瞬間彈跳到好幾步之外！',
    prompt: '蝗蟲和蟋蟀之所以成為跳躍高手，主要依靠哪一項身體構造？',
    options: [
      {
        key: 'a',
        label: '粗壯發達且有力的後足',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '頭頂細長又靈敏的觸角',
        isCorrect: false,
        hint: '觸角用來感應氣味和環境，沒有辦法支撐身體用力彈跳喔！觀察哪一對腳特別粗壯。',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
      {
        key: 'c',
        label: '扁平像船槳一樣的前足',
        isCorrect: false,
        hint: '扁平像船槳的是水棲昆蟲用來划水的構造，草地跳躍靠的是後方哪一對腳呢？',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
      {
        key: 'd',
        label: '腹部最尾端細細的小刺',
        isCorrect: false,
        hint: '蝗蟲跳躍的強大彈力是來自胸部的三對足其中一對，不是腹部尾端喔！',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
    ],
    successSummary: '構造配對成功！蝗蟲與蟋蟀的後足特別粗壯強大，能像彈簧一樣用力蹬地跳躍！',
    visual: { habitatZone: 'meadow', cueCategory: 'locomotion', subjectLabel: '草叢跳躍偵查' },
  },
  {
    id: 'u2_s3_q02',
    signature: 'u2_s3_q02',
    stageId: 'stage-3',
    badgeLabel: '水中泳將',
    scenario: '俯身觀察營地旁的生態水池，龍蝨和仰泳蝽像迷你快艇一樣在水中自在穿梭。',
    prompt: '龍蝨和仰泳蝽在水中靈活游泳，主要靠哪一種構造划水？',
    options: [
      {
        key: 'a',
        label: '扁平且長著細毛、像船槳般的後足',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '在水底張開透明大翅膀上下拍水',
        isCorrect: false,
        hint: '翅膀是在空氣中飛行用的，進到水裡划水靠的是特化得像船槳的足部喔！',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
      {
        key: 'c',
        label: '轉動頭部的觸角當成螺旋槳前進',
        isCorrect: false,
        hint: '觸角負責感應水流與氣味，不會像螺旋槳旋轉喔！想想划船需要什麼形狀的工具。',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
      {
        key: 'd',
        label: '沒有長腳，像小魚一樣左右擺動尾巴',
        isCorrect: false,
        hint: '龍蝨與仰泳蝽都是貨真價實的六足昆蟲，牠們可是用腳划水的游泳高手！',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
    ],
    successSummary: '答對了！水棲昆蟲龍蝨與仰泳蝽的後足扁平又有游泳毛，就像雙槳一樣好划水！',
    visual: { habitatZone: 'stream', cueCategory: 'locomotion', subjectLabel: '生態水池泳將偵查' },
  },
  {
    id: 'u2_s3_q03',
    signature: 'u2_s3_q03',
    stageId: 'stage-3',
    badgeLabel: '空中飛行',
    scenario: '午後水池上空，一隻藍眼蜻蜓竟然能定點停在半空中，接著又快速急轉彎。',
    prompt: '蜻蜓能展現這套高超的空中飛行特技，主要依靠哪項構造？',
    options: [
      {
        key: 'a',
        label: '胸部兩對細長且能靈活拍動的翅膀',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '把細長腹部彎起來像彈簧彈向空中',
        isCorrect: false,
        hint: '蜻蜓長長的腹部主要負責平衡與呼吸繁殖，讓牠飛起來的動力來自胸部上方喔！',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
      {
        key: 'c',
        label: '用六隻腳在半空中輪流踢空氣前進',
        isCorrect: false,
        hint: '蜻蜓的六隻腳適合在空中抓小蟲或停棲在草尖，並不是靠腳踢空氣飛行的喔！',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
      {
        key: 'd',
        label: '靠長觸角拉住風向飄浮在空中',
        isCorrect: false,
        hint: '蜻蜓的觸角其實非常短小，牠是靠主動拍動雙翅而不是被風吹著飄喔！',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
    ],
    successSummary: '觀察到位！蜻蜓胸部兩對翅膀發達又靈活，讓牠成為淺山最頂尖的飛行捕手！',
    visual: { habitatZone: 'stream', cueCategory: 'locomotion', subjectLabel: '空中特技偵查' },
  },
  {
    id: 'u2_s3_q04',
    signature: 'u2_s3_q04',
    stageId: 'stage-3',
    badgeLabel: '植食性辨識',
    scenario: '淺山偵查站要幫昆蟲建立「食性檔案」，第一櫃專門收集只吃植物的植食性昆蟲。',
    prompt: '下列哪一組昆蟲全都屬於「植食性」？',
    options: [
      {
        key: 'a',
        label: '鳳蝶幼蟲、蝗蟲、竹節蟲',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '螳螂、蜻蜓、七星瓢蟲',
        isCorrect: false,
        hint: '螳螂抓小蟲、蜻蜓捕蚊蠅、七星瓢蟲吃蚜蟲，這組全都是捕獵高手喔！',
        misconceptionTag: 'sci4b_u2_feeding_habit',
      },
      {
        key: 'c',
        label: '螳螂、螞蟻、蜻蜓',
        isCorrect: false,
        hint: '裡面有肉食性的螳螂與蜻蜓，還有動植物都吃的螞蟻，再找找專吃葉片的那一組！',
        misconceptionTag: 'sci4b_u2_feeding_habit',
      },
      {
        key: 'd',
        label: '龍蝨、螳螂、蜻蜓',
        isCorrect: false,
        hint: '這三位可都是會捕食其他水生或陸生小動物的肉食性高手喔！',
        misconceptionTag: 'sci4b_u2_feeding_habit',
      },
    ],
    successSummary: '歸檔完成！鳳蝶幼蟲、蝗蟲和竹節蟲都以植物葉片為食，是典型的植食性昆蟲！',
    visual: { habitatZone: 'canopy', cueCategory: 'feeding', subjectLabel: '淺山植食檔案' },
  },
  {
    id: 'u2_s3_q05',
    signature: 'u2_s3_q05',
    stageId: 'stage-3',
    badgeLabel: '肉食性偵查',
    scenario: '綠螳螂靜靜埋伏在馬纓丹花旁，高高舉起帶著細刺、宛如雙鐮刀的前足。',
    prompt: '從螳螂的鐮刀狀前足與埋伏行為，可以判斷牠屬於哪一種食性？',
    options: [
      {
        key: 'a',
        label: '肉食性，擅長迅速捕捉其他小昆蟲',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '植食性，雙鐮刀專門用來剪碎葉子吃',
        isCorrect: false,
        hint: '螳螂不會用前足切沙拉吃喔！想想為什麼牠要像獵人一樣埋伏在花朵旁邊等訪客。',
        misconceptionTag: 'sci4b_u2_feeding_habit',
      },
      {
        key: 'c',
        label: '雜食性，主要挖掘地底枯木和泥土吃',
        isCorrect: false,
        hint: '啃腐木的是獨角仙幼蟲，螳螂停在花旁高舉鐮刀前足是為了盯緊飛過來的獵物！',
        misconceptionTag: 'sci4b_u2_feeding_habit',
      },
      {
        key: 'd',
        label: '完全不吃東西，只要曬太陽就有能量',
        isCorrect: false,
        hint: '所有昆蟲都需要覓食攝取養分，再想想帶刺鐮刀前足最適合抓住什麼！',
        misconceptionTag: 'sci4b_u2_feeding_habit',
      },
    ],
    successSummary: '破案成功！螳螂是標準肉食性昆蟲，帶刺的鐮刀狀前足專門用來快狠準抓住獵物！',
    visual: { habitatZone: 'canopy', cueCategory: 'feeding', subjectLabel: '花叢埋伏偵查' },
  },
  {
    id: 'u2_s3_q06',
    signature: 'u2_s3_q06',
    stageId: 'stage-3',
    badgeLabel: '雜食性偵查',
    scenario: '露營區野餐桌旁，螞蟻既來搬運掉落的水果甜汁，也會合力搬回死掉的小飛蟲。',
    prompt: '從螞蟻的食物清單判斷，牠和蟑螂一樣屬於哪一種食性？',
    options: [
      {
        key: 'a',
        label: '雜食性，植物汁液與動物殘骸都會吃',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '純植食性，只吸花蜜絕對不碰小蟲',
        isCorrect: false,
        hint: '再讀一次題目，螞蟻不只吸水果甜汁，還會合力搬回小飛蟲喔！',
        misconceptionTag: 'sci4b_u2_feeding_habit',
      },
      {
        key: 'c',
        label: '純肉食性，只吃活生生的小動物',
        isCorrect: false,
        hint: '題目提到螞蟻也愛吃水果甜汁，動植物來源都吃該叫做哪一種食性呢？',
        misconceptionTag: 'sci4b_u2_feeding_habit',
      },
      {
        key: 'd',
        label: '完全不進食，搬回去只是用來蓋房子',
        isCorrect: false,
        hint: '螞蟻搬食物回巢是要和同伴、幼蟲一起享用，不是拿水果和飛蟲當磚塊喔！',
        misconceptionTag: 'sci4b_u2_feeding_habit',
      },
    ],
    successSummary: '答對了！像螞蟻與蟑螂這樣動植物食物都吃、適應力超強的，就屬於雜食性昆蟲！',
    visual: { habitatZone: 'meadow', cueCategory: 'feeding', subjectLabel: '營地食性追蹤' },
  },
  {
    id: 'u2_s3_q07',
    signature: 'u2_s3_q07',
    stageId: 'stage-3',
    badgeLabel: '口器與食性',
    scenario: '鳳蝶成蟲停在開滿花的花序上，把原本捲在嘴邊像細長吸管的口器伸進花心。',
    prompt: '鳳蝶成蟲長出這根捲曲吸管狀的口器，展現了什麼科學道理？',
    options: [
      {
        key: 'a',
        label: '口器構造與吸食液態花蜜的食性互相配合',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '那是牠的第七隻腳，用來緊緊勾住花瓣',
        isCorrect: false,
        hint: '昆蟲固定只有六隻腳喔！長在嘴邊捲起來、伸進花心的是進食用的口器。',
        misconceptionTag: 'sci4b_u2_feeding_habit',
      },
      {
        key: 'c',
        label: '這是用來啃咬堅硬樹皮與大塊葉片的利齒',
        isCorrect: false,
        hint: '啃葉片是毛毛蟲時期的咀嚼式口器，長成蝴蝶後的吸管口器適合吸食哪種食物呢？',
        misconceptionTag: 'sci4b_u2_feeding_habit',
      },
      {
        key: 'd',
        label: '這是蝴蝶潛入水池時用來換氣的呼吸管',
        isCorrect: false,
        hint: '蝴蝶不會潛水，而且昆蟲是靠腹部氣孔呼吸不是靠嘴巴喔！',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
    ],
    successSummary: '概念超清楚！蝴蝶成蟲的吸管狀口器專為吸花蜜設計，完美展現「構造配合功能」！',
    visual: { habitatZone: 'meadow', cueCategory: 'feeding', subjectLabel: '花圃口器微距觀察' },
  },
  {
    id: 'u2_s3_q08',
    signature: 'u2_s3_q08',
    stageId: 'stage-3',
    badgeLabel: '保護色偵查',
    scenario: '走近高麗菜葉，仔細盯了好久才發現葉背上停著與菜葉同色澤的紋白蝶幼蟲與綠螳螂。',
    prompt: '利用與周遭環境非常相近的體色來隱藏自己，這叫做哪一種保命絕招？',
    options: [
      {
        key: 'a',
        label: '保護色',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '警戒色',
        isCorrect: false,
        hint: '警戒色是紅黑、黃黑這種高對比亮眼花紋，用來主動提醒天敵，跟隱藏在背景裡不同喔！',
        misconceptionTag: 'sci4b_u2_defense_strategy',
      },
      {
        key: 'c',
        label: '聲音威嚇',
        isCorrect: false,
        hint: '綠菜蟲和綠螳螂可沒有發出巨響嚇敵人，牠們是靠「顏色」讓自己和環境融為一體！',
        misconceptionTag: 'sci4b_u2_defense_strategy',
      },
      {
        key: 'd',
        label: '群聚反擊',
        isCorrect: false,
        hint: '牠們並沒有集結成群去攻擊鳥類，而是低調靠顏色讓天敵看不出來！',
        misconceptionTag: 'sci4b_u2_defense_strategy',
      },
    ],
    successSummary: '偵查命中！身體顏色和棲地背景融為一體讓天敵找不到，就是「保護色」！',
    visual: { habitatZone: 'canopy', cueCategory: 'defense', subjectLabel: '綠葉隱身偵查' },
  },
  {
    id: 'u2_s3_q09',
    signature: 'u2_s3_q09',
    stageId: 'stage-3',
    badgeLabel: '枯葉蝶偽裝',
    scenario: '台灣淺山的枯葉蝶一合起翅膀停在枯枝上，翅膀背面竟然出現像葉脈般的褐色紋路。',
    prompt: '枯葉蝶合起翅膀像極了一片乾枯落葉，主要能發揮什麼功用？',
    options: [
      {
        key: 'a',
        label: '融入枯枝落葉環境偽裝自己，躲避天敵捕食',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '展示刺眼警戒色警告鳥類自己有劇毒',
        isCorrect: false,
        hint: '枯葉般的褐色非常低調，不是用來搶眼炫耀的警戒色喔！想想枯葉停在枯枝上的效果。',
        misconceptionTag: 'sci4b_u2_defense_strategy',
      },
      {
        key: 'c',
        label: '讓翅膀變成船槳方便掉進溪水游泳',
        isCorrect: false,
        hint: '蝴蝶翅膀沾濕反而飛不起來，枯葉外型是為了在樹林裡躲過哪種危險呢？',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
      {
        key: 'd',
        label: '吸引其他小昆蟲飛過來讓枯葉蝶吃掉',
        isCorrect: false,
        hint: '枯葉蝶成蟲吸食熟果樹液而不是肉食性獵手喔！牠裝成枯葉主要是為了自保。',
        misconceptionTag: 'sci4b_u2_feeding_habit',
      },
    ],
    successSummary: '太精彩了！枯葉蝶合翅時無論顏色還是外型都神似枯葉，是台灣淺山超強的偽裝大師！',
    visual: { habitatZone: 'branch', cueCategory: 'defense', subjectLabel: '枯枝停棲偵查' },
  },
  {
    id: 'u2_s3_q10',
    signature: 'u2_s3_q10',
    stageId: 'stage-3',
    badgeLabel: '擬態大師',
    scenario: '樹枝上有一隻竹節蟲把前足向前伸直緊貼觸角，全身靜止得活像一段帶節的小樹枝。',
    prompt: '靠外型與動作刻意模仿樹枝或其他生物來騙過天敵，稱為哪一種策略？',
    options: [
      {
        key: 'a',
        label: '擬態',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '警戒色',
        isCorrect: false,
        hint: '警戒色靠鮮豔高反差色彩警告敵人，但竹節蟲可是刻意扮成樹枝讓天敵認不出來喔！',
        misconceptionTag: 'sci4b_u2_defense_strategy',
      },
      {
        key: 'c',
        label: '跳躍逃生',
        isCorrect: false,
        hint: '竹節蟲的腳細細長長不是跳躍型，牠遇到危險最拿手的是「靜止不動裝成樹枝」！',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
      {
        key: 'd',
        label: '噴霧驅敵',
        isCorrect: false,
        hint: '題目重點描述牠「把前足伸直、外型與姿態酷似小樹枝」，這招在自然課本叫什麼？',
        misconceptionTag: 'sci4b_u2_defense_strategy',
      },
    ],
    successSummary: '破解偽裝了！像竹節蟲把外型、姿態模仿成樹枝來欺騙天敵，就稱為「擬態」！',
    visual: { habitatZone: 'branch', cueCategory: 'defense', subjectLabel: '枝條停棲偵查' },
  },
  {
    id: 'u2_s3_q11',
    signature: 'u2_s3_q11',
    stageId: 'stage-3',
    badgeLabel: '警戒色偵查',
    scenario: '虎頭蜂身上有搶眼的黃黑條紋，七星瓢蟲則背著鮮紅配黑點的亮眼鞘翅。',
    prompt: '這類在綠林裡反而特別顯眼的鮮豔色彩，對昆蟲有什麼保護作用？',
    options: [
      {
        key: 'a',
        label: '警戒色，提醒天敵自己會螫人、有毒或不好吃',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '保護色，讓自己躲在深綠葉片裡完全不被看見',
        isCorrect: false,
        hint: '紅配黑或黃配黑在綠葉上超級顯眼，根本藏不住喔！反過來想想：牠為什麼敢那麼顯眼？',
        misconceptionTag: 'sci4b_u2_defense_strategy',
      },
      {
        key: 'c',
        label: '擬態成枯樹枝讓小鳥以為是一段木頭',
        isCorrect: false,
        hint: '枯樹枝不會是亮黃黑條紋或大紅黑點喔！鮮豔對比色是在向天敵發出警告訊號。',
        misconceptionTag: 'sci4b_u2_defense_strategy',
      },
      {
        key: 'd',
        label: '用來吸收更多太陽熱能讓後足跳得更高',
        isCorrect: false,
        hint: '這組鮮明花紋跟跳躍無關，而是給捕食者看的「別吃我」招牌喔！',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
    ],
    successSummary: '答對了！虎頭蜂的黃黑條紋與瓢蟲的紅黑斑點都是「警戒色」，警告天敵別輕易招惹！',
    visual: { habitatZone: 'canopy', cueCategory: 'defense', subjectLabel: '花叢花紋偵查' },
  },
  {
    id: 'u2_s3_q12',
    signature: 'u2_s3_q12',
    stageId: 'stage-3',
    badgeLabel: '枝條擬態辨識',
    scenario: '你在樹枝端看到一根斜斜翹起的咖啡色小細枝，仔細一看竟然是尺蠖幼蟲挺直身體不動！',
    prompt: '尺蠖幼蟲把身體斜挺得像小枝條來躲避鳥類，屬於哪一種保命策略？',
    options: [
      {
        key: 'a',
        label: '擬態',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '警戒色',
        isCorrect: false,
        hint: '警戒色是用大紅大黃花紋主動嚇阻天敵，尺蠖則是低調模仿小枝條的外型和姿勢喔！',
        misconceptionTag: 'sci4b_u2_defense_strategy',
      },
      {
        key: 'c',
        label: '高速飛翔',
        isCorrect: false,
        hint: '尺蠖是幼蟲時期，還沒有翅膀不能飛行，只能靠絕佳的變裝技巧躲過天敵！',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
      {
        key: 'd',
        label: '設下陷阱捕魚',
        isCorrect: false,
        hint: '尺蠖吃樹葉不捕魚喔！牠把身體挺得直直的，就是為了讓小鳥誤認成一段小枝條。',
        misconceptionTag: 'sci4b_u2_feeding_habit',
      },
    ],
    successSummary: '偵察滿分！尺蠖幼蟲靠外型與挺直姿態模仿小枝條，和竹節蟲一樣都是擬態高手！',
    visual: { habitatZone: 'branch', cueCategory: 'defense', subjectLabel: '枝頭尺蠖偵查' },
  },
  {
    id: 'u2_s3_q13',
    signature: 'u2_s3_q13',
    stageId: 'stage-3',
    badgeLabel: '氣味防禦絕招',
    scenario: '柑橘樹上的鳳蝶幼蟲受到輕碰受驚時，頭後方突然翻出一對橘紅色「臭角」並飄出特殊氣味。',
    prompt: '鳳蝶幼蟲翻出橘紅色臭角並散發氣味，主要目的是什麼？',
    options: [
      {
        key: 'a',
        label: '用鮮明色彩與氣味嚇退天敵保護自己',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '伸出吸管準備吸食柑橘花朵裡的花蜜',
        isCorrect: false,
        hint: '幼蟲是用咀嚼口器啃葉片，還沒變蝴蝶吸花蜜喔！注意牠是在「受驚」時才翻出臭角。',
        misconceptionTag: 'sci4b_u2_feeding_habit',
      },
      {
        key: 'c',
        label: '那是剛長出來的兩對透明飛行翅膀',
        isCorrect: false,
        hint: '翅膀要等到化蛹羽化變成成蟲後才會有，臭角只是幼蟲受驚嚇時亮出的秘密武器！',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
      {
        key: 'd',
        label: '散發香味吸引小鳥飛過來當好朋友',
        isCorrect: false,
        hint: '小鳥可是毛毛蟲的天敵喔！那股強烈氣味是為了讓小鳥覺得不好吃而趕緊飛走。',
        misconceptionTag: 'sci4b_u2_defense_strategy',
      },
    ],
    successSummary: '答對了！鳳蝶幼蟲的臭角就像隨身警報器，用醒目顏色和氣味趕走想吃牠的天敵！',
    visual: { habitatZone: 'canopy', cueCategory: 'defense', subjectLabel: '柑橘葉防禦偵查' },
  },
  {
    id: 'u2_s3_q14',
    signature: 'u2_s3_q14',
    stageId: 'stage-3',
    badgeLabel: '攀爬構造',
    scenario: '獨角仙成蟲背著厚重外殼，卻能沿著垂直粗糙的光蠟樹幹一步步穩穩往上爬。',
    prompt: '獨角仙能牢牢抓緊樹皮爬行，主要依靠腳部哪一項構造？',
    options: [
      {
        key: 'a',
        label: '六隻腳末端帶有彎曲尖鉤（爪）能勾住樹皮',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '後足扁平像船槳，在樹幹上滑行前進',
        isCorrect: false,
        hint: '像船槳的足適合在水裡游泳，在粗糙樹皮上爬行需要能緊緊扣住樹皮縫隙的構造喔！',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
      {
        key: 'c',
        label: '靠頭頂的大角把身體一路撐上樹梢',
        isCorrect: false,
        hint: '雄獨角仙的大角主要是爭奪樹液地盤用的，爬樹還是靠胸部的三對足喔！',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
      {
        key: 'd',
        label: '靠腹部緊緊貼住樹皮像蝸牛一樣滑動',
        isCorrect: false,
        hint: '獨角仙不是靠腹部滑行，而是靠六隻長滿小鉤爪的腳穩穩抓著樹皮往上爬！',
        misconceptionTag: 'sci4b_u2_locomotion_match',
      },
    ],
    successSummary: '細心觀察！獨角仙與鍬形蟲的腳端都有彎鉤爪，牢牢扣住樹皮就能輕鬆攀爬大樹！',
    visual: { habitatZone: 'branch', cueCategory: 'locomotion', subjectLabel: '光蠟樹幹攀爬偵查' },
  },
];

/* ============================================================================
 * 關卡 4 靜態題庫（2-3 生態貢獻、友善飼養與保育｜14 題，每輪抽 5 題）
 * ========================================================================== */

export const STAGE4_GUARDIAN_POOL: readonly Science4bU2Stage4Question[] = [
  {
    id: 'u2_s4_q01',
    signature: 'u2_s4_q01',
    stageId: 'stage-4',
    badgeLabel: '授粉幫手',
    scenario: '淺山果園裡開滿了白色果花，蜜蜂與蝴蝶一朵接著一朵忙碌地造訪花心。',
    prompt: '如果這片果園突然少了蜜蜂與蝴蝶幫忙，最直接會發生什麼影響？',
    options: [
      {
        key: 'a',
        label: '許多花朵缺少授粉幫手，結果與種子數量會減少',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '所有果樹會因為沒被採蜜而長高兩倍',
        isCorrect: false,
        hint: '花朵製造花蜜其實是為了邀請昆蟲來幫忙傳播花粉喔！少了授粉幫手果實反而會變少。',
        misconceptionTag: 'sci4b_u2_eco_role',
      },
      {
        key: 'c',
        label: '山裡的岩石會自己分解成肥沃腐植土',
        isCorrect: false,
        hint: '授粉昆蟲主要影響的是植物開花後能不能順利授粉結果，跟岩石無關喔！',
        misconceptionTag: 'sci4b_u2_eco_role',
      },
      {
        key: 'd',
        label: '果園完全不受影響，每一朵花都會結出超大果實',
        isCorrect: false,
        hint: '許多果樹和瓜果都高度依賴昆蟲幫忙把花粉帶到別朵花上，沒有授粉很難順利結果喔！',
        misconceptionTag: 'sci4b_u2_eco_role',
      },
    ],
    successSummary: '守護觀念滿分！蜜蜂與蝴蝶採蜜時順手傳播花粉，是許多果樹與植物順利結果的大功臣！',
    visual: { focusHint: 'ecosystem', topicLabel: '淺山果園花季' },
  },
  {
    id: 'u2_s4_q02',
    signature: 'u2_s4_q02',
    stageId: 'stage-4',
    badgeLabel: '森林清道夫',
    scenario: '淺山森林地面堆積著枯木與落葉，糞金龜忙著滾糞球，獨角仙幼蟲則在腐土中鑽動。',
    prompt: '糞金龜與獨角仙幼蟲對這片淺山森林有什麼重要貢獻？',
    options: [
      {
        key: 'a',
        label: '幫忙分解枯木、落葉與排泄物，讓養分回到土壤',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '把整片山林裡所有健康大樹全部啃倒',
        isCorrect: false,
        hint: '獨角仙幼蟲吃的是已經枯倒腐爛的木屑和落葉，不會啃倒健康大樹喔！',
        misconceptionTag: 'sci4b_u2_eco_role',
      },
      {
        key: 'c',
        label: '幫所有山林裡的小鳥編織樹冠鳥巢',
        isCorrect: false,
        hint: '牠們在地面與土壤裡工作，想想分解落葉與排泄物對森林泥土有什麼好處！',
        misconceptionTag: 'sci4b_u2_eco_role',
      },
      {
        key: 'd',
        label: '讓森林泥土變得又乾又硬像水泥地一樣',
        isCorrect: false,
        hint: '剛好相反！牠們翻鬆腐植土並分解枯葉，會讓泥土變得鬆軟又肥沃喔！',
        misconceptionTag: 'sci4b_u2_eco_role',
      },
    ],
    successSummary: '太棒了！糞金龜和獨角仙幼蟲是大自然的清道夫，把腐植質養分送回土壤滋養樹林！',
    visual: { focusHint: 'ecosystem', topicLabel: '淺山森林落葉層' },
  },
  {
    id: 'u2_s4_q03',
    signature: 'u2_s4_q03',
    stageId: 'stage-4',
    badgeLabel: '天敵小幫手',
    scenario: '營地友善菜園的嫩芽上爬滿吸食汁液的蚜蟲，同時也飛來了幾隻七星瓢蟲。',
    prompt: '農夫選擇不噴濃烈農藥而保留這些七星瓢蟲，對菜園有什麼好處？',
    options: [
      {
        key: 'a',
        label: '瓢蟲會幫忙捕食蚜蟲，用自然方式維持菜園平衡',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '瓢蟲會和蚜蟲合作把菜葉全部咬出大洞',
        isCorrect: false,
        hint: '七星瓢蟲成蟲和幼蟲都愛吃蚜蟲，牠們可是站在農夫這邊的天然防蟲小幫手喔！',
        misconceptionTag: 'sci4b_u2_eco_role',
      },
      {
        key: 'c',
        label: '瓢蟲會把蚜蟲全部變成會授粉的蝴蝶',
        isCorrect: false,
        hint: '不同種昆蟲不會互相變身喔！想想肉食性的七星瓢蟲看到滿葉子蚜蟲會做什麼？',
        misconceptionTag: 'sci4b_u2_eco_role',
      },
      {
        key: 'd',
        label: '瓢蟲只吃泥土，對蚜蟲數量完全沒有幫助',
        isCorrect: false,
        hint: '七星瓢蟲最拿手的就是在葉叢裡抓蚜蟲吃，對減少蚜蟲超有幫助！',
        misconceptionTag: 'sci4b_u2_eco_role',
      },
    ],
    successSummary: '生態智慧滿分！保留瓢蟲、螳螂等天敵昆蟲，就能減少農藥、自然守護菜園生態！',
    visual: { focusHint: 'ecosystem', topicLabel: '淺山友善菜園' },
  },
  {
    id: 'u2_s4_q04',
    signature: 'u2_s4_q04',
    stageId: 'stage-4',
    badgeLabel: '食物網平衡',
    scenario: '淺山溪谷的夜晚裡，青蛙在岸邊呱呱叫，蜥蜴與山鳥則在白天穿梭林間覓食。',
    prompt: '如果這片山林的昆蟲大量消失，青蛙、蜥蜴與許多鳥類會面臨什麼困境？',
    options: [
      {
        key: 'a',
        label: '失去重要食物來源，連帶使牠們的生存受到威脅',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '青蛙與鳥類會更快樂，因為四周變得很安靜',
        isCorrect: false,
        hint: '青蛙、蜥蜴和許多鳥類每天都要捕食昆蟲填飽肚子，沒了昆蟲牠們會餓肚子的！',
        misconceptionTag: 'sci4b_u2_eco_role',
      },
      {
        key: 'c',
        label: '山林裡的青蛙與鳥類數量會突然暴增十倍',
        isCorrect: false,
        hint: '食物變少的時候，靠牠們維生的動物數量反而會減少而不是暴增喔！',
        misconceptionTag: 'sci4b_u2_eco_role',
      },
      {
        key: 'd',
        label: '完全不會有任何影響，牠們原本就只喝溪水長大',
        isCorrect: false,
        hint: '光喝溪水無法維持生命喔！昆蟲在淺山食物網中是承上啟下的重要環節。',
        misconceptionTag: 'sci4b_u2_eco_role',
      },
    ],
    successSummary: '看懂生態連動了！昆蟲是青蛙、蜥蜴與鳥類的重要食物來源，守護昆蟲就是守護整個食物網！',
    visual: { focusHint: 'ecosystem', topicLabel: '淺山溪谷生態' },
  },
  {
    id: 'u2_s4_q05',
    signature: 'u2_s4_q05',
    stageId: 'stage-4',
    badgeLabel: '飼養箱通風',
    scenario: '班上準備了透明觀察箱，想短期觀察紋白蝶幼蟲蛻皮和化蛹的過程。',
    prompt: '為了讓幼蟲安全呼吸又不逃跑，觀察箱的蓋子應該怎麼佈置？',
    options: [
      {
        key: 'a',
        label: '蓋上帶透氣孔的蓋子或細紗網，保持空氣流通',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '用膠帶把箱蓋每一條縫隙全部密封起來',
        isCorrect: false,
        hint: '昆蟲也是活生生需要呼吸空氣的生物，完全密封會讓箱子裡缺氧悶熱喔！',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
      {
        key: 'c',
        label: '完全不加蓋子，直接擺在太陽底下曝曬',
        isCorrect: false,
        hint: '陽光直曬會讓觀察箱變得太熱太乾，幼蟲容易脫水受不了喔！',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
      {
        key: 'd',
        label: '蓋上不透氣塑膠袋並在箱底裝滿深水',
        isCorrect: false,
        hint: '塑膠袋不透氣，而且紋白蝶幼蟲住陸地不是水生動物，裝深水非常危險喔！',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
    ],
    successSummary: '佈置滿分！透氣孔蓋或細紗網既能防止幼蟲迷路逃跑，又能保持清爽通風！',
    visual: { focusHint: 'terrarium', topicLabel: '觀察箱箱蓋佈置' },
  },
  {
    id: 'u2_s4_q06',
    signature: 'u2_s4_q06',
    stageId: 'stage-4',
    badgeLabel: '食草選擇',
    scenario: '你在無農藥高麗菜葉上發現一隻紋白蝶幼蟲，打算短期觀察牠的成長日記。',
    prompt: '觀察箱裡應該幫紋白蝶幼蟲準備哪一種食物最合適？',
    options: [
      {
        key: 'a',
        label: '新鮮且無農藥殘留的原本食草（如高麗菜或青江菜葉）',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '餅乾碎屑、巧克力與含糖飲料',
        isCorrect: false,
        hint: '人類的加工零食與含糖飲料不適合昆蟲幼蟲，要提供牠在原本棲地吃的葉片喔！',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
      {
        key: 'c',
        label: '隨便路邊撿到的乾枯樹皮和塑膠葉',
        isCorrect: false,
        hint: '蝴蝶幼蟲有偏愛的專屬食草，乾枯樹皮和塑膠葉牠可是咬不動也不能吃的喔！',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
      {
        key: 'd',
        label: '只要放一小碗清水，幼蟲不需要吃葉子',
        isCorrect: false,
        hint: '幼蟲正處於快速長大的時期，必須吃新鮮無農藥的原本食草才能順利化蛹！',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
    ],
    successSummary: '照顧好細心！模擬原棲地提供新鮮無農藥的原本食草，幼蟲才能健康長大！',
    visual: { focusHint: 'terrarium', topicLabel: '幼蟲餐盒準備' },
  },
  {
    id: 'u2_s4_q07',
    signature: 'u2_s4_q07',
    stageId: 'stage-4',
    badgeLabel: '溫濕度照顧',
    scenario: '小隊員幫獨角仙幼蟲裝好了腐植土觀察箱，正思考該把箱子擺在教室哪個位置。',
    prompt: '獨角仙幼蟲的飼養觀察箱最適合放在什麼樣的環境？',
    options: [
      {
        key: 'a',
        label: '陰涼通風、避免陽光直曬處，腐植土保持微濕不積水',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '正中午太陽直曬的窗台邊，讓箱子越熱越好',
        isCorrect: false,
        hint: '透明盒子一曬太陽溫度會飆高，腐植土也會瞬間乾掉，獨角仙幼蟲可是喜歡陰涼處的！',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
      {
        key: 'c',
        label: '每天倒進一大壺水，讓腐植土變成積水泥巴池',
        isCorrect: false,
        hint: '土壤要「微濕」但絕不能積水，積水會把土裡的空氣趕走，讓幼蟲喘不過氣喔！',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
      {
        key: 'd',
        label: '直接放進冰箱冷凍庫旁保持零度低溫',
        isCorrect: false,
        hint: '太冷會凍傷幼蟲，只要一般室內陰涼通風、不要直曬太陽就最舒服囉！',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
    ],
    successSummary: '滿分飼育員！陰涼通風、避開日曬、腐植土微濕不積水，最接近淺山落葉層的自然環境！',
    visual: { focusHint: 'terrarium', topicLabel: '觀察箱擺放位置' },
  },
  {
    id: 'u2_s4_q08',
    signature: 'u2_s4_q08',
    stageId: 'stage-4',
    badgeLabel: '放回原棲地',
    scenario: '經過兩週細心觀察與記錄，觀察箱裡的紋白蝶順利破蛹羽化，展開潔白雙翅。',
    prompt: '完成觀察日記後，最友善的後續做法是哪一項？',
    options: [
      {
        key: 'a',
        label: '把蝴蝶帶回原本發現牠的棲地附近安全放飛',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '帶去很遠且完全不同的海邊沙灘隨意野放',
        isCorrect: false,
        hint: '陌生海邊不一定有牠習慣的食物與遮風植物，哪裡找到的就應該帶回哪裡放飛喔！',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
      {
        key: 'c',
        label: '一直關在小小塑膠盒裡當作永久展示品',
        isCorrect: false,
        hint: '成蟲需要寬廣的空間飛行、吸蜜與繁殖，觀察完就該讓牠重回大自然懷抱！',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
      {
        key: 'd',
        label: '用手捏住翅膀把鱗粉擦掉，防止牠飛走',
        isCorrect: false,
        hint: '蝴蝶翅膀非常脆弱，捏傷翅膀會讓牠失去飛行能力，一定要溫柔打開箱蓋讓牠自己飛出！',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
    ],
    successSummary: '最溫暖的結局！觀察完成後帶回原本發現牠的棲地安全放飛，就是最棒的自然禮儀！',
    visual: { focusHint: 'terrarium', topicLabel: '羽化後的選擇' },
  },
  {
    id: 'u2_s4_q09',
    signature: 'u2_s4_q09',
    stageId: 'stage-4',
    badgeLabel: '保育類守則',
    scenario: '走在淺山林道上，幸運遇見珍貴稀有的台灣保育類寬尾鳳蝶正在溪畔吸水。',
    prompt: '遇見稀有或保育類昆蟲時，生態守護員應該怎麼做？',
    options: [
      {
        key: 'a',
        label: '保持安靜距離用眼睛觀察或拍照，絕不捕捉干擾',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '立刻拿出捕蟲網抓進袋子帶回家收藏',
        isCorrect: false,
        hint: '保育類昆蟲數量稀少且受法律保護，隨意捕捉會害牠們更接近滅絕喔！',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
      {
        key: 'c',
        label: '用力拍手搖樹逼牠停到自己手背上自拍',
        isCorrect: false,
        hint: '刻意驚嚇干擾會消耗蝴蝶寶貴的體力，安靜遠遠欣賞才是真正的生態高手！',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
      {
        key: 'd',
        label: '把牠身邊的稀有寄主植物整株連根拔走',
        isCorrect: false,
        hint: '拔走寄主植物等於毀掉牠寶寶未來的家和食物，千萬不可以破壞棲地植物喔！',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
    ],
    successSummary: '給你一個大讚！「只拍不抓、不驚擾、不破壞棲地」是守護保育類昆蟲的最高原則！',
    visual: { focusHint: 'ecosystem', topicLabel: '步道驚喜巧遇' },
  },
  {
    id: 'u2_s4_q10',
    signature: 'u2_s4_q10',
    stageId: 'stage-4',
    badgeLabel: '化蛹友善空間',
    scenario: '觀察箱裡的鳳蝶幼蟲變得圓滾滾的，開始在箱壁四處爬行，準備找地方化蛹。',
    prompt: '除了新鮮無農藥的柑橘葉，觀察箱裡還應該放進什麼幫助牠順利化蛹？',
    options: [
      {
        key: 'a',
        label: '乾淨穩固的斜放樹枝，方便幼蟲攀爬固定化蛹',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '一盆冰塊水讓幼蟲跳進去泡冷水澡',
        isCorrect: false,
        hint: '鳳蝶幼蟲需要在乾燥穩固的枝條上吐絲固定身體，放冰水反而會害牠受寒溺水喔！',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
      {
        key: 'c',
        label: '彩色塑膠亮片與小玩具塞滿整個盒子',
        isCorrect: false,
        hint: '塑膠雜物會佔據空間又不利抓附，放幾根自然乾淨的小樹枝最貼近野外環境！',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
      {
        key: 'd',
        label: '噴灑防蚊液幫觀察箱趕走其他飛蟲',
        isCorrect: false,
        hint: '防蚊液和殺蟲劑都會傷害觀察箱裡的幼蟲，千萬不可以噴灑化學藥劑喔！',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
    ],
    successSummary: '準備周全！放進乾淨穩固的樹枝，幼蟲就能安心攀爬化蛹，羽化時也有空間伸展翅膀！',
    visual: { focusHint: 'terrarium', topicLabel: '化蛹前空間佈置' },
  },
  {
    id: 'u2_s4_q11',
    signature: 'u2_s4_q11',
    stageId: 'stage-4',
    badgeLabel: '守護淺山棲地',
    scenario: '恐龍化石生態營發起「十年後還能看見滿山獨角仙與蝴蝶」的保育提案投票。',
    prompt: '下列哪一項行動最能從根本守護台灣淺山的昆蟲家族？',
    options: [
      {
        key: 'a',
        label: '保護樹林與多樣原生植物，減少農藥與垃圾汙染',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '把淺山野草枯木全部清光改鋪平坦水泥地',
        isCorrect: false,
        hint: '野草與枯木正是許多昆蟲躲藏、覓食與幼蟲成長的家，鋪水泥會讓牠們無家可歸喔！',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
      {
        key: 'c',
        label: '大量購買外國奇特甲蟲倒進台灣樹林增加熱鬧感',
        isCorrect: false,
        hint: '隨意引進外來種反而會排擠台灣本土昆蟲的生存空間，千萬不能這樣做！',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
      {
        key: 'd',
        label: '整晚在森林裡點亮超強探照燈把黑夜照成白天',
        isCorrect: false,
        hint: '嚴重光害會干擾夜行性昆蟲覓食與繁殖，保留自然的夜晚對淺山生態很重要喔！',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
    ],
    successSummary: '最佳保育提案！守住乾淨的原生樹林、枯木與無毒環境，昆蟲家族就能生生不息！',
    visual: { focusHint: 'ecosystem', topicLabel: '淺山保育提案看板' },
  },
  {
    id: 'u2_s4_q12',
    signature: 'u2_s4_q12',
    stageId: 'stage-4',
    badgeLabel: '不野放外來種',
    scenario: '同學在寵物店買了一隻原產於其他國家的外來種甲蟲，長大後不想養了想拿到山裡放生。',
    prompt: '為什麼絕對不可以把外來種昆蟲野放到台灣淺山樹林？',
    options: [
      {
        key: 'a',
        label: '可能搶奪本土昆蟲棲地與食物，破壞台灣原生生態',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '因為外來種甲蟲進到山林會立刻變身成蝴蝶',
        isCorrect: false,
        hint: '甲蟲不會變成蝴蝶喔！想想外來種和台灣原本的甲蟲爭奪樹液和棲地會發生什麼事。',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
      {
        key: 'c',
        label: '因為台灣本土昆蟲會主動把樹林讓給外來種住',
        isCorrect: false,
        hint: '本土昆蟲被迫失去地盤和食物，嚴重時甚至會害原生種數量銳減喔！',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
      {
        key: 'd',
        label: '其實可以放心野放，外來種一定會讓森林更健康',
        isCorrect: false,
        hint: '外來種缺少原本天敵制衡，任意野放容易打破原本平衡，千萬不能隨意棄養野放！',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
    ],
    successSummary: '觀念超正確！飼養前要評估責任，絕不把外來種昆蟲野放到野外，保護台灣原生生態！',
    visual: { focusHint: 'ecosystem', topicLabel: '淺山樹林訪客' },
  },
  {
    id: 'u2_s4_q13',
    signature: 'u2_s4_q13',
    stageId: 'stage-4',
    badgeLabel: '野外觀察禮儀',
    scenario: '傍晚跟著生態營老師走進淺山步道，準備觀察光蠟樹上的獨角仙與樹蛙。',
    prompt: '下列哪一種野外觀察行為最符合友善生態守則？',
    options: [
      {
        key: 'a',
        label: '放輕腳步、不長時間強光直射昆蟲，翻動枯葉後輕輕復原',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '把看到的每隻甲蟲都抓進同一個小瓶子裡讓牠們打架',
        isCorrect: false,
        hint: '把昆蟲擠在狹小瓶子裡互咬會害牠們受傷，用眼睛安靜觀察牠們原本的生活才最棒！',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
      {
        key: 'c',
        label: '折斷開滿花的樹枝拿在手上當成探險紀念品',
        isCorrect: false,
        hint: '樹枝與花朵是昆蟲的食物和家園，野外觀察要記得「除了照片什麼都不帶走」！',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
      {
        key: 'd',
        label: '大聲喧嘩並把步道石塊踢進溪流裡測試水深',
        isCorrect: false,
        hint: '巨響和亂丟石頭會驚嚇棲息動物並破壞溪邊微棲地，放輕腳步才看得到更多驚喜！',
        misconceptionTag: 'sci4b_u2_conservation_ethics',
      },
    ],
    successSummary: '模範探險隊員！輕步觀察、減少強光干擾並把翻開的落葉復原，就能當最受大自然歡迎的訪客！',
    visual: { focusHint: 'ecosystem', topicLabel: '淺山探險禮儀守則' },
  },
  {
    id: 'u2_s4_q14',
    signature: 'u2_s4_q14',
    stageId: 'stage-4',
    badgeLabel: '清潔觀察箱',
    scenario: '短期觀察鳳蝶幼蟲第三天，你發現觀察箱底部累積了許多深色小顆粒排泄物與乾萎葉片。',
    prompt: '這時候應該怎麼整理觀察箱，才能維持乾淨衛生的環境？',
    options: [
      {
        key: 'a',
        label: '溫柔清理排泄物與枯葉，換上乾淨無農藥的新鮮食草',
        isCorrect: true,
        hint: '',
      },
      {
        key: 'b',
        label: '完全不用清理，排泄物堆越厚幼蟲越不會餓',
        isCorrect: false,
        hint: '排泄物和腐敗葉片堆久了容易發霉發臭，會讓幼蟲生病喔！定期清理才健康。',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
      {
        key: 'c',
        label: '把幼蟲放進肥皂水裡用力搓洗全身',
        isCorrect: false,
        hint: '肥皂水會傷害幼蟲的皮膚與氣孔，只要把箱子底部的枯葉和排泄物清乾淨就好囉！',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
      {
        key: 'd',
        label: '朝觀察箱裡噴灑大量芳香劑蓋住氣味',
        isCorrect: false,
        hint: '化學芳香劑會刺激並危害幼蟲，換上新鮮葉片並保持通風才是最自然的做法！',
        misconceptionTag: 'sci4b_u2_friendly_rearing',
      },
    ],
    successSummary: '貼心照顧！定期輕輕清走排泄物與枯葉、補充無農藥新鮮食草，就能讓觀察箱乾淨清爽！',
    visual: { focusHint: 'terrarium', topicLabel: '觀察箱日常記錄' },
  },
];

/* ============================================================================
 * 關卡 5 靜態題庫：8 組 4 步因果骨牌 ＋ 8 組雙見證世界驗證矛盾法庭
 * 每輪透過 drawFreshItems(semesterId: 'g4s2') 各抽 2 題 ＝ 共 4 題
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
    templateId: 'u2_dom_01',
    chainBadge: '昆蟲因果骨牌',
    chainTitle: '螳螂的不完全變態成長鏈',
    orderedSteps: [
      { id: 's1', tag: '生態', text: '雌螳螂在枝條上產下保護卵的卵鞘' },
      { id: 's2', tag: '成長', text: '卵孵化出外型小巧的螳螂若蟲' },
      { id: 's3', tag: '變化', text: '若蟲歷經多次蛻皮逐漸長出翅膀' },
      { id: 's4', tag: '現象', text: '不經過蛹期直接變成會飛的螳螂成蟲' },
    ],
    slotHints: [
      '先找生命最初的起點：螳螂媽媽先留下哪一項構造？',
      '有了卵鞘之後，接著會孵出哪個階段的小螳螂？',
      '若蟲剛孵出時很小還沒長全翅膀，得經過什麼變化才會長大？',
      '最後一步是不經過蛹期達成的最終成蟲階段喔！',
    ],
    summaryText: '螳螂是不完全變態昆蟲，從卵孵出若蟲、多次蛻皮長翅，不經蛹期直接變成成蟲！',
  },
  {
    templateId: 'u2_dom_02',
    chainBadge: '昆蟲因果骨牌',
    chainTitle: '鳳蝶的完全變態變身鏈',
    orderedSteps: [
      { id: 's1', tag: '生態', text: '鳳蝶成蟲在柑橘嫩葉產下圓圓小卵' },
      { id: 's2', tag: '成長', text: '孵出的幼蟲大口啃食葉片並多次蛻皮' },
      { id: 's3', tag: '變化', text: '成熟幼蟲固定在枝條上化為翠綠的蛹' },
      { id: 's4', tag: '現象', text: '破蛹羽化並展翅成為吸食花蜜的鳳蝶' },
    ],
    slotHints: [
      '最先發生的是鳳蝶媽媽在寄主植物上產下生命起點喔！',
      '卵孵化後會先出現大口吃葉子補充養分的階段！',
      '幼蟲吃飽長大後，接下來會在枝條上進入哪一個變身階段？',
      '最後一步才是破蛹展翅飛翔的鳳蝶成蟲！',
    ],
    summaryText: '鳳蝶歷經卵、幼蟲、蛹、成蟲四個時期，完成精彩的完全變態大變身！',
  },
  {
    templateId: 'u2_dom_03',
    chainBadge: '生態因果骨牌',
    chainTitle: '果園過度噴灑農藥的連鎖效應',
    orderedSteps: [
      { id: 's1', tag: '環境', text: '淺山果園連續噴灑過量化學農藥' },
      { id: 's2', tag: '生態', text: '授粉蜜蜂、蝴蝶與天敵昆蟲數量銳減' },
      { id: 's3', tag: '變化', text: '大批果樹花朵缺少昆蟲造訪協助授粉' },
      { id: 's4', tag: '現象', text: '果實收成率下降且果園生態逐漸失衡' },
    ],
    slotHints: [
      '先找出引發後面一連串問題的人為環境改變是什麼？',
      '過量噴藥後，果園裡哪些昆蟲夥伴會最先受到傷害？',
      '少了蜜蜂和蝴蝶在花間飛舞，花朵會缺少哪一個重要過程？',
      '花朵沒授粉且天敵銳減後，最後就會看到哪個明顯現象？',
    ],
    summaryText: '濫噴農藥會傷害授粉與天敵昆蟲，導致花朵授粉不足、結果率下降並破壞生態平衡！',
  },
  {
    templateId: 'u2_dom_04',
    chainBadge: '生態因果骨牌',
    chainTitle: '獨角仙幼蟲的森林腐植質循環',
    orderedSteps: [
      { id: 's1', tag: '環境', text: '淺山森林地面堆積枯葉與腐朽倒木' },
      { id: 's2', tag: '成長', text: '獨角仙幼蟲在腐土中啃食腐朽木屑' },
      { id: 's3', tag: '變化', text: '枯木落葉被分解並將養分歸還土壤' },
      { id: 's4', tag: '生態', text: '肥沃腐植土滋養樹苗讓森林更茂盛' },
    ],
    slotHints: [
      '森林裡要先累積什麼天然材料，才會有分解者來工作？',
      '有了枯木落葉堆，誰會在土裡吃木屑並慢慢長大？',
      '幼蟲啃食消化後，原本的枯木落葉會產生什麼養分變化？',
      '當土壤變得鬆軟肥沃後，最後會帶給森林樹苗什麼好處？',
    ],
    summaryText: '獨角仙幼蟲幫忙分解枯木與落葉，把養分送回土壤，讓淺山森林生生不息！',
  },
  {
    templateId: 'u2_dom_05',
    chainBadge: '昆蟲因果骨牌',
    chainTitle: '蜻蜓從水池到天空的蛻變鏈',
    orderedSteps: [
      { id: 's1', tag: '生態', text: '蜻蜓點水在清澈池面產下一顆顆卵' },
      { id: 's2', tag: '成長', text: '卵孵出住在水裡捕食的稚蟲水蠆' },
      { id: 's3', tag: '變化', text: '水蠆多次蛻皮後爬上水草離開水面' },
      { id: 's4', tag: '現象', text: '不經蛹期直接蛻皮羽化展翅飛向天空' },
    ],
    slotHints: [
      '蜻蜓的生命起點是成蟲在哪裡產下的卵呢？',
      '水裡的卵孵化之後，會先變成住在水中的哪種幼體？',
      '水蠆長大成熟後，必須先做出什麼動作才能準備展翅？',
      '爬出水面後不經蛹期，最後蛻皮羽化飛上天空！',
    ],
    summaryText: '蜻蜓是不完全變態昆蟲，水棲稚蟲（水蠆）長大後爬上水草不經蛹期直接羽化！',
  },
  {
    templateId: 'u2_dom_06',
    chainBadge: '生態因果骨牌',
    chainTitle: '友善菜園的天敵守護鏈',
    orderedSteps: [
      { id: 's1', tag: '環境', text: '淺山菜園停噴農藥並保留草叢棲地' },
      { id: 's2', tag: '生態', text: '吸引許多七星瓢蟲飛來葉間棲息繁殖' },
      { id: 's3', tag: '變化', text: '瓢蟲幼蟲與成蟲大量捕食葉背的蚜蟲' },
      { id: 's4', tag: '現象', text: '蚜蟲數量受控且蔬菜自然健康成長' },
    ],
    slotHints: [
      '要先營造哪一種友善的環境條件，天敵昆蟲才願意來？',
      '環境友善無毒之後，哪一種益蟲夥伴會被吸引過來住？',
      '七星瓢蟲住進菜園後，牠們會靠什麼食性幫忙除害？',
      '蚜蟲被瓢蟲吃掉後，菜園最後呈現什麼健康現象？',
    ],
    summaryText: '保留無農藥的友善環境能吸引瓢蟲捕食蚜蟲，用天然生態鏈守護蔬菜健康！',
  },
  {
    templateId: 'u2_dom_07',
    chainBadge: '生存因果骨牌',
    chainTitle: '竹節蟲的淺山擬態躲敵鏈',
    orderedSteps: [
      { id: 's1', tag: '環境', text: '淺山樹冠上有覓食的小鳥正四處張望' },
      { id: 's2', tag: '觀察', text: '竹節蟲立刻靜止並把細長足併攏伸直' },
      { id: 's3', tag: '變化', text: '外型與姿態酷似一段樹枝讓小鳥看錯' },
      { id: 's4', tag: '生態', text: '竹節蟲成功躲過天敵並安穩留在枝頭' },
    ],
    slotHints: [
      '先找出是什麼危機逼近，才讓竹節蟲啟動保命模式？',
      '發現天敵靠近時，竹節蟲立刻做了什麼動作？',
      '把足併攏靜止之後，在小鳥眼中產生了什麼視覺效果？',
      '最後一步就是成功保住性命、繼續在樹林生活的結局！',
    ],
    summaryText: '竹節蟲遇敵時靜止伸直、靠外型與姿態擬態成樹枝，成功瞞過天敵保護自己！',
  },
  {
    templateId: 'u2_dom_08',
    chainBadge: '保育因果骨牌',
    chainTitle: '友善飼養與原棲地放飛鏈',
    orderedSteps: [
      { id: 's1', tag: '觀察', text: '在營地菜園發現一隻紋白蝶幼蟲' },
      { id: 's2', tag: '環境', text: '準備通風觀察箱並提供無農藥新鮮菜葉' },
      { id: 's3', tag: '變化', text: '細心記錄幼蟲化蛹並順利羽化成白蝶' },
      { id: 's4', tag: '生態', text: '帶回原本發現牠的菜園附近溫柔放飛' },
    ],
    slotHints: [
      '整趟觀察任務要先從發現主角那一步開始喔！',
      '帶回短期觀察前，必須先幫牠準備好什麼樣的箱子與食物？',
      '吃飽長大後，才能記錄到哪一個變身成蝶的過程？',
      '完成觀察日記的最後一步，就是把蝴蝶安全送回哪裡呢？',
    ],
    summaryText: '友善飼養要提供通風空間與原本食草，記錄完整生命週期後再帶回原棲地放飛！',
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

const COURT_WORLD_BOOLS = [true, false] as const;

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
  templateId: 'u2_court_01',
  caseBadge: '昆蟲矛盾法庭',
  caseTitle: '神祕八腳訪客身分案',
  rawClues: [
    {
      id: 'c1',
      text: '這隻成蟲是標準昆蟲，胸部有三對共六隻腳。',
      satisfies: (w) => Boolean(w.isSixLegInsect),
    },
    {
      id: 'c2',
      text: '我用放大鏡一隻隻數，牠總共有八隻腳。',
      satisfies: (w) => !w.isSixLegInsect,
    },
    {
      id: 'c3',
      text: '我們是在台灣淺山樹叢的枝葉間發現牠的。',
      satisfies: (w) => Boolean(w.inForest),
    },
    {
      id: 'c4',
      text: '牠的體型非常小，比橡皮擦還要迷你。',
      satisfies: (w) => Boolean(w.isSmall),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '昆蟲成蟲固定只有六隻腳，八隻腳的蜘蛛不是昆蟲，兩句無法同時成立！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '台灣淺山樹叢裡絕對不可能出現八隻腳的動物，所以地點不合理。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '只要體型比橡皮擦小就一定是昆蟲，跟腳的數量完全沒有關係。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '昆蟲成蟲胸部固定有三對共六隻腳，八隻腳的蜘蛛不屬於昆蟲家族！',
  worldWithFirst: { isSixLegInsect: true, inForest: true, isSmall: true },
  worldWithSecond: { isSixLegInsect: false, inForest: true, isSmall: true },
  sampleWorlds: buildBoolWorlds(['isSixLegInsect', 'inForest', 'isSmall']),
};

const COURT_TEMPLATE_2: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'u2_court_02',
  caseBadge: '昆蟲矛盾法庭',
  caseTitle: '蝗蟲有沒有結蛹案',
  rawClues: [
    {
      id: 'c1',
      text: '這份日記記錄的是不完全變態的蝗蟲，一生沒有蛹期。',
      satisfies: (w) => !w.hasPupaStage,
    },
    {
      id: 'c2',
      text: '這隻主角在變成成蟲前，先吐絲結了一顆不動的蛹。',
      satisfies: (w) => Boolean(w.hasPupaStage),
    },
    {
      id: 'c3',
      text: '牠平常在草地上啃食嫩綠葉片來補充營養。',
      satisfies: (w) => Boolean(w.eatsLeaves),
    },
    {
      id: 'c4',
      text: '長大的過程中，牠脫了好幾次舊皮（蛻皮）。',
      satisfies: (w) => Boolean(w.molts),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '蝗蟲是不完全變態（卵 ➔ 若蟲 ➔ 成蟲），不會結蛹，兩張紀錄互相矛盾！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '蝗蟲長大過程完全不需要蛻皮，所以提到蛻皮的那句才打架。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '會結蛹的昆蟲小時候都不會吃葉子，所以啃葉那句不成立。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '蝗蟲是不完全變態昆蟲，靠若蟲多次蛻皮長大，一生沒有蛹期！',
  worldWithFirst: { hasPupaStage: false, eatsLeaves: true, molts: true },
  worldWithSecond: { hasPupaStage: true, eatsLeaves: true, molts: true },
  sampleWorlds: buildBoolWorlds(['hasPupaStage', 'eatsLeaves', 'molts']),
};

const COURT_TEMPLATE_3: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'u2_court_03',
  caseBadge: '昆蟲矛盾法庭',
  caseTitle: '甲蟲腳長在哪裡案',
  rawClues: [
    {
      id: 'c1',
      text: '這隻獨角仙成蟲的三對足全部都長在胸部。',
      satisfies: (w) => Boolean(w.legsOnThoraxOnly),
    },
    {
      id: 'c2',
      text: '這隻獨角仙的腹部兩側長著兩對走路用的步足。',
      satisfies: (w) => !w.legsOnThoraxOnly,
    },
    {
      id: 'c3',
      text: '牠的頭部前方可以看到一對會擺動的觸角。',
      satisfies: (w) => Boolean(w.hasAntennae),
    },
    {
      id: 'c4',
      text: '牠的頭部兩側有一對能偵測動靜的複眼。',
      satisfies: (w) => Boolean(w.hasCompoundEyes),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '昆蟲成蟲的三對足全都在胸部，腹部沒有長腳，兩張說法互相衝突！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '獨角仙頭部不會同時有觸角和複眼，那兩句不能並存。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '獨角仙因為是完全變態，所以成蟲只會剩下兩對腳。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '昆蟲成蟲的三對足全部長在胸部，腹部沒有長腳、主要負責呼吸與繁殖！',
  worldWithFirst: { legsOnThoraxOnly: true, hasAntennae: true, hasCompoundEyes: true },
  worldWithSecond: { legsOnThoraxOnly: false, hasAntennae: true, hasCompoundEyes: true },
  sampleWorlds: buildBoolWorlds(['legsOnThoraxOnly', 'hasAntennae', 'hasCompoundEyes']),
};

const COURT_TEMPLATE_4: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'u2_court_04',
  caseBadge: '昆蟲矛盾法庭',
  caseTitle: '蜻蜓水蠆變身記案',
  rawClues: [
    {
      id: 'c1',
      text: '蜻蜓是不完全變態，水蠆爬上水草不經蛹期直接羽化。',
      satisfies: (w) => !w.hasPupa,
    },
    {
      id: 'c2',
      text: '蜻蜓幼蟲會在樹枝吐絲結繭成蛹，再破繭長出翅膀。',
      satisfies: (w) => Boolean(w.hasPupa),
    },
    {
      id: 'c3',
      text: '蜻蜓的稚蟲（水蠆）幼小時生活在清澈的水池裡。',
      satisfies: (w) => Boolean(w.aquaticYoung),
    },
    {
      id: 'c4',
      text: '羽化成蜻蜓成蟲後，能靠兩對翅膀在空中靈活飛行。',
      satisfies: (w) => Boolean(w.fliesAsAdult),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '蜻蜓屬於不完全變態（卵 ➔ 稚蟲 ➔ 成蟲），不會結繭化蛹，兩句互相矛盾！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '昆蟲全都不可能住在水裡，所以水蠆住在水池那句錯了。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '蜻蜓成蟲只有一對翅膀，不會在空中靈活飛行。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '蜻蜓是不完全變態，水棲稚蟲（水蠆）爬離水面後直接蛻皮羽化，沒有蛹期！',
  worldWithFirst: { hasPupa: false, aquaticYoung: true, fliesAsAdult: true },
  worldWithSecond: { hasPupa: true, aquaticYoung: true, fliesAsAdult: true },
  sampleWorlds: buildBoolWorlds(['hasPupa', 'aquaticYoung', 'fliesAsAdult']),
};

const COURT_TEMPLATE_5: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'u2_court_05',
  caseBadge: '昆蟲矛盾法庭',
  caseTitle: '無翅工蟻身分爭議案',
  rawClues: [
    {
      id: 'c1',
      text: '工蟻身體分頭胸腹且胸部有六隻腳，是標準昆蟲。',
      satisfies: (w) => Boolean(w.isInsect),
    },
    {
      id: 'c2',
      text: '工蟻背上沒有長翅膀不會飛，所以完全不是昆蟲。',
      satisfies: (w) => !w.isInsect,
    },
    {
      id: 'c3',
      text: '我觀察到這隻在地面忙著巡邏的工蟻沒有長翅膀。',
      satisfies: (w) => Boolean(w.winglessWorker),
    },
    {
      id: 'c4',
      text: '這群工蟻會互相碰觸角並合力搬運食物碎屑。',
      satisfies: (w) => Boolean(w.carriesFood),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '判斷昆蟲看頭胸腹與三對足，沒翅膀的工蟻依然是昆蟲，兩句互相衝突！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '螞蟻只喝露水不搬運食物碎屑，所以搬食物那句才矛盾。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '沒有翅膀的動物一定只有四隻腳，不可能在步道上爬行。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '有沒有翅膀不是唯一標準，具備頭、胸、腹與胸部六隻腳的工蟻依然是標準昆蟲！',
  worldWithFirst: { isInsect: true, winglessWorker: true, carriesFood: true },
  worldWithSecond: { isInsect: false, winglessWorker: true, carriesFood: true },
  sampleWorlds: buildBoolWorlds(['isInsect', 'winglessWorker', 'carriesFood']),
};

const COURT_TEMPLATE_6: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'u2_court_06',
  caseBadge: '昆蟲矛盾法庭',
  caseTitle: '綠螳螂防禦絕招之爭案',
  rawClues: [
    {
      id: 'c1',
      text: '綠螳螂全身翠綠融入葉色，是靠保護色隱藏自己。',
      satisfies: (w) => Boolean(w.usesProtectiveColor),
    },
    {
      id: 'c2',
      text: '綠螳螂靠紅黑鮮豔警戒色，故意讓天敵遠遠看見。',
      satisfies: (w) => !w.usesProtectiveColor,
    },
    {
      id: 'c3',
      text: '綠螳螂舉著鐮刀狀前足，擅長捕捉靠近的小昆蟲。',
      satisfies: (w) => Boolean(w.isCarnivore),
    },
    {
      id: 'c4',
      text: '牠靜靜停在淺山灌木的翠綠葉片上等候時機。',
      satisfies: (w) => Boolean(w.perchesOnLeaf),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '保護色低調隱身、警戒色鮮豔警告，綠螳螂全身翠綠是保護色，兩句矛盾！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '螳螂是植食性只吃葉子，不可能捕捉其他小昆蟲。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '擁有保護色的昆蟲絕對不能停在綠葉上等候。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '綠螳螂靠與葉片相近的保護色隱藏身形，和瓢蟲虎頭蜂鮮豔的警戒色截然不同！',
  worldWithFirst: { usesProtectiveColor: true, isCarnivore: true, perchesOnLeaf: true },
  worldWithSecond: { usesProtectiveColor: false, isCarnivore: true, perchesOnLeaf: true },
  sampleWorlds: buildBoolWorlds(['usesProtectiveColor', 'isCarnivore', 'perchesOnLeaf']),
};

const COURT_TEMPLATE_7: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'u2_court_07',
  caseBadge: '生態矛盾法庭',
  caseTitle: '觀察箱通風檢查案',
  rawClues: [
    {
      id: 'c1',
      text: '觀察箱頂部蓋著細紗網，讓裡面幼蟲有流通空氣。',
      satisfies: (w) => Boolean(w.isVentilated),
    },
    {
      id: 'c2',
      text: '箱蓋縫隙全被防水膠帶封死，完全不讓空氣進入。',
      satisfies: (w) => !w.isVentilated,
    },
    {
      id: 'c3',
      text: '箱內放了新鮮無農藥的柑橘嫩葉給鳳蝶幼蟲吃。',
      satisfies: (w) => Boolean(w.hasFreshLeaf),
    },
    {
      id: 'c4',
      text: '觀察箱放在陰涼處，避開中午炙熱陽光直接曝曬。',
      satisfies: (w) => Boolean(w.inShade),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '細紗網透氣與膠帶完全密封互相矛盾，且友善飼養一定要保持通風！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '鳳蝶幼蟲不吃柑橘葉，放新鮮嫩葉才是出錯的地方。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '觀察箱必須放在大太陽底下直曬，不能擺在陰涼處。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '友善飼養箱一定要保持通風透氣，細紗網透氣與膠帶密封不可能同時存在！',
  worldWithFirst: { isVentilated: true, hasFreshLeaf: true, inShade: true },
  worldWithSecond: { isVentilated: false, hasFreshLeaf: true, inShade: true },
  sampleWorlds: buildBoolWorlds(['isVentilated', 'hasFreshLeaf', 'inShade']),
};

const COURT_TEMPLATE_8: Stage5CourtTemplate<CourtBoolWorld> = {
  templateId: 'u2_court_08',
  caseBadge: '生態矛盾法庭',
  caseTitle: '羽化蝴蝶放飛去向案',
  rawClues: [
    {
      id: 'c1',
      text: '蝴蝶羽化後，我們帶回原本發現牠的淺山菜園放飛。',
      satisfies: (w) => Boolean(w.releasedAtOrigin),
    },
    {
      id: 'c2',
      text: '我們把同一隻蝴蝶帶去遙遠陌生海邊隨意野放。',
      satisfies: (w) => !w.releasedAtOrigin,
    },
    {
      id: 'c3',
      text: '觀察期間每天細心畫下幼蟲蛻皮與化蛹的日記。',
      satisfies: (w) => Boolean(w.keptDiary),
    },
    {
      id: 'c4',
      text: '打開紗網時動作很溫柔，沒有用手去捏蝴蝶翅膀。',
      satisfies: (w) => Boolean(w.gentleHands),
    },
  ],
  conflictPair: ['c1', 'c2'],
  rawReasons: [
    {
      id: 'r1',
      text: '同一隻蝴蝶不可能同時放回原菜園又野放遠方海邊，且觀察完應回原棲地！',
      isCorrect: true,
    },
    {
      id: 'r2',
      text: '觀察昆蟲不可以寫日記記錄，所以畫成長日記那句打架。',
      isCorrect: false,
    },
    {
      id: 'r3',
      text: '放飛蝴蝶時必須用力捏緊翅膀，才算保護蝴蝶安全。',
      isCorrect: false,
    },
  ],
  resolutionSummary: '同一隻蝴蝶不可能有兩個相反放飛地點，且友善觀察完成後應放回原棲地！',
  worldWithFirst: { releasedAtOrigin: true, keptDiary: true, gentleHands: true },
  worldWithSecond: { releasedAtOrigin: false, keptDiary: true, gentleHands: true },
  sampleWorlds: buildBoolWorlds(['releasedAtOrigin', 'keptDiary', 'gentleHands']),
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

const NEUTRAL_SPEAKERS = ['觀察員甲', '觀察員乙', '觀察員丙', '觀察員丁'] as const;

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

  // 洗牌完成後再依 A、B、C、D 依序掛上嚴格中性見證人標籤（絕不破梗）
  const cluesWithNeutralSpeakers = built.clues.map((clue, idx) => ({
    ...clue,
    speaker: NEUTRAL_SPEAKERS[idx],
  })) as ContradictionCourtQuestion['clues'];

  return {
    ...built,
    clues: cluesWithNeutralSpeakers,
  };
}

/** 供稽核測試確認題庫規模、布林空間與註冊迷思標籤覆蓋率 */
export const G4S2_SCIENCE_U2_POOL_AUDIT = {
  stage1Total: STAGE1_ANATOMY_POOL.length,
  stage1DrawCount: 5,
  stage2Total: STAGE2_LIFECYCLE_POOL.length,
  stage2DrawCount: 5,
  stage3Total: STAGE3_SURVIVAL_POOL.length,
  stage3DrawCount: 5,
  stage4Total: STAGE4_GUARDIAN_POOL.length,
  stage4DrawCount: 5,
  stage5DominoTotal: STAGE5_DOMINO_TEMPLATES.length,
  stage5DominoDrawCount: 2,
  stage5CourtTotal: STAGE5_COURT_TEMPLATES.length,
  stage5CourtDrawCount: 2,
  boolGridLength: COURT_WORLD_BOOLS.length,
} as const;

/* ============================================================================
 * 5 關受控抽題函式（全面接入 drawFreshItems ＋ semesterId: 'g4s2'）
 * ========================================================================== */

export function generateScience4bU2Stage1Round(
  options: Science4bU2RoundOptions = {}
): Science4bU2Stage1Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_sci_u2_stage1',
    pool: STAGE1_ANATOMY_POOL,
    getId: (q) => q.id,
    count: 5,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => cloneWithShuffledOptions(q, rng));
}

export function generateScience4bU2Stage2Round(
  options: Science4bU2RoundOptions = {}
): Science4bU2Stage2Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_sci_u2_stage2',
    pool: STAGE2_LIFECYCLE_POOL,
    getId: (q) => q.id,
    count: 5,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => cloneWithShuffledOptions(q, rng));
}

export function generateScience4bU2Stage3Round(
  options: Science4bU2RoundOptions = {}
): Science4bU2Stage3Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_sci_u2_stage3',
    pool: STAGE3_SURVIVAL_POOL,
    getId: (q) => q.id,
    count: 5,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => cloneWithShuffledOptions(q, rng));
}

export function generateScience4bU2Stage4Round(
  options: Science4bU2RoundOptions = {}
): Science4bU2Stage4Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_sci_u2_stage4',
    pool: STAGE4_GUARDIAN_POOL,
    getId: (q) => q.id,
    count: 5,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });
  return drawn.map((q) => cloneWithShuffledOptions(q, rng));
}

/**
 * 關卡 5【淺山昆蟲邏輯挑戰室】每輪固定 4 題：
 * - 2 題 4 步因果骨牌（從 8 組題庫透過 drawFreshItems 抽 2）
 * - 2 題雙見證世界驗證矛盾法庭（從 8 組題庫透過 drawFreshItems 抽 2）
 * - 採交錯排序：[骨牌 1, 法庭 1, 骨牌 2, 法庭 2]
 */
export function generateScience4bU2Stage5Round(
  options: Science4bU2RoundOptions = {}
): [CausalDominoQuestion, ContradictionCourtQuestion, CausalDominoQuestion, ContradictionCourtQuestion] {
  const rng = options.rng ?? Math.random;
  const dominoTemplates = drawFreshItems({
    deckKey: 'g4s2_sci_u2_stage5_domino',
    pool: STAGE5_DOMINO_TEMPLATES,
    getId: (t) => t.templateId,
    count: 2,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });

  const courtTemplates = drawFreshItems({
    deckKey: 'g4s2_sci_u2_stage5_court',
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
