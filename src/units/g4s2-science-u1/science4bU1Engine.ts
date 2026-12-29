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
 * 南一四下自然第 1 單元《生活中有趣的力》（g4s2_science_u1）純 TypeScript 邏輯引擎
 * 主題世界觀：星際機甲整備塢 × 海研號深海浮力艙（原創設定、零商標詞）
 * - 零 React、零任何語音依賴
 * - 全面接入 antiRepeatDeck.ts（semesterId: 'g4s2'）保證相鄰兩輪 0 重複
 * - 108 課綱邊界：聚焦第二學習階段 Nd-Ⅱ-8、Nd-Ⅱ-9、Nc-Ⅱ-3、Ne-Ⅱ-7、pe-Ⅱ-1
 */

export const G4S2_SCIENCE_U1_ID = 'g4s2_science_u1' as const;

export type Science4bU1RngFn = DeckRngFn;

export interface Science4bU1RoundOptions {
  rng?: Science4bU1RngFn;
  storage?: DeckStorageAdapter;
}

/* ============================================================================
 * 1. 關卡清單、家長迷思引導與迷思標籤註冊表（sci4b_u1_ 前綴）
 * ========================================================================== */

export const G4S2_SCIENCE_U1_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '1-1',
    title: '機甲力場分類所',
    subtitle: '分辨接觸力與超距力、彈性形變與運動改變',
    ruleSummary:
      '需要碰觸才產生的力是接觸力，隔空就能吸引的是超距力；施力不只會改變物體形狀，也會讓物體動起來、變快、變慢或轉彎！',
    badge: {
      id: 'g4s2-sci-u1-badge-1',
      stageId: 'stage-1',
      name: '力場辨識指揮章',
      subtitle: '看穿接觸力與超距力',
      kind: 'science',
      accentColor: '#0284c7',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '1-2',
    title: '機甲手臂彈簧測力台',
    subtitle: '用大小、方向、作用點解讀彈簧伸長與推門施力',
    ruleSummary:
      '描述一個力要看大小、方向與作用點！在彈性限度內受力越大彈簧拉得越長，推門把作用點放遠離門軸的地方會更省力！',
    badge: {
      id: 'g4s2-sci-u1-badge-2',
      stageId: 'stage-2',
      name: '精密測力儀徽章',
      subtitle: '掌握力的三要素',
      kind: 'science',
      accentColor: '#0369a1',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '1-3',
    title: '海研號深海浮力實驗艙',
    subtitle: '探索黏土變形浮沉、水中浮力與救生浮具應用',
    ruleSummary:
      '浮在水面與沉在水底的物體都受到向上的浮力！把實心黏土捏成空心小船能排開更多水、獲得更大浮力，重量不變卻能穩穩浮起！',
    badge: {
      id: 'g4s2-sci-u1-badge-3',
      stageId: 'stage-3',
      name: '海研浮力艇長章',
      subtitle: '解密沉體與浮體浮力',
      kind: 'science',
      accentColor: '#0e7490',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: 'pe-Ⅱ-1',
    title: '整備塢對照實驗抓蟲室',
    subtitle: '鎖定唯一操縱變因與必須保持相同的控制變因',
    ruleSummary:
      '公平的科學對照實驗一次只能改變唯一一項要測試的條件，其餘條件全部保持相同，這樣觀察到的變化才可信！',
    badge: {
      id: 'g4s2-sci-u1-badge-4',
      stageId: 'stage-4',
      name: '公平實驗品管章',
      subtitle: '抓出對照實驗漏洞',
      kind: 'science',
      accentColor: '#0f766e',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯挑戰',
    title: '機甲與海研號邏輯挑戰室',
    subtitle: '因果骨牌排序與科學矛盾法庭雙重聯合作戰',
    ruleSummary:
      '串聯「因為 ➔ 所以」因果骨牌，並在矛盾法庭中揪出違背科學事實的紀錄，就是最棒的星海力學總工程師！',
    badge: {
      id: 'g4s2-sci-u1-badge-5',
      stageId: 'stage-5',
      name: '星海力學總工程師盃',
      subtitle: '因果骨牌與矛盾法庭雙制霸',
      kind: 'science',
      accentColor: '#d97706',
    },
  },
];

const MISCONCEPTION_PROMPTS = [
  '在家拿一塊磁鐵隔著紙板吸迴紋針，問問孩子：磁鐵沒有碰到迴紋針為什麼也能吸起來？再一起找找家裡還有哪些不用碰觸就會作用的力！',
  '請孩子用手指分別推開房門「靠近門軸」和「遠離門軸的門把」，親身感覺哪邊較省力，並說說這次改變了力的哪一個要素！',
  '洗澡或洗碗時，請孩子把一顆小鐵湯匙或小石頭放進水裡托著感受看看，聊聊：沉下去的東西是不是就沒有受到水的浮力呢？',
  '設計一個生活小實驗（例如比哪張紙飛機飛最遠），問孩子：如果同時換不同大小的紙又改折法，我們能確定是誰讓它飛更遠嗎？',
  '請孩子挑一個本單元最喜歡的現象（例如黏土變小船），用「先做什麼 ➔ 接著發生什麼 ➔ 最後看到什麼」三句話講給爸媽聽！',
] as const;

export const G4S2_SCIENCE_U1_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '機甲力場分類所',
    misconception:
      '容易把磁力、地球引力當成需要碰觸的接觸力，或忽略海綿彈回原狀與油土留下凹痕的形變差異。',
    parentPrompt: MISCONCEPTION_PROMPTS[0],
    parentPromptPlain: MISCONCEPTION_PROMPTS[0],
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '機甲手臂彈簧測力台',
    misconception:
      '容易只看施力大小而忽略施力方向與作用點，例如推門靠近門軸時以為門卡住了，沒意識到換位置就省力許多。',
    parentPrompt: MISCONCEPTION_PROMPTS[1],
    parentPromptPlain: MISCONCEPTION_PROMPTS[1],
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '海研號深海浮力實驗艙',
    misconception:
      '常誤以為「沉到水底的石頭沒有受到浮力」，或誤以為「把黏土捏成小船後重量變輕了」才浮起來。',
    parentPrompt: MISCONCEPTION_PROMPTS[2],
    parentPromptPlain: MISCONCEPTION_PROMPTS[2],
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '整備塢對照實驗抓蟲室',
    misconception:
      '設計比較實驗時容易一次更改兩個以上條件（例如同時換船形又換黏土重量），導致無法確定真正影響結果的原因。',
    parentPrompt: MISCONCEPTION_PROMPTS[3],
    parentPromptPlain: MISCONCEPTION_PROMPTS[3],
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '機甲與海研號邏輯挑戰室',
    misconception:
      '推論科學因果鏈時容易把「原因」與「觀察結果」顛倒，或在多則敘述中漏看彼此矛盾的關鍵字詞。',
    parentPrompt: MISCONCEPTION_PROMPTS[4],
    parentPromptPlain: MISCONCEPTION_PROMPTS[4],
  },
];

export const G4S2_SCIENCE_U1_MISCONCEPTION_TAGS: Readonly<
  Record<string, { label: string; tip: string }>
> = {
  sci4b_u1_contact_vs_distance: {
    label: '接觸力與超距力辨識混淆',
    tip: '陪孩子先問一句「施力者有沒有碰到物體？」，隔空吸引的磁力與地球引力都是超距力。',
  },
  sci4b_u1_elastic_vs_plastic: {
    label: '可恢復形變與不可恢復形變混淆',
    tip: '用橡皮筋和黏土做對照：放手後自己彈回原狀的是彈性形變，留下凹痕的是不可恢復形變。',
  },
  sci4b_u1_motion_change: {
    label: '施力改變運動狀態判斷混淆',
    tip: '提醒孩子「由靜止變動、變快、變慢停下、改變方向」全都是運動狀態改變的表現。',
  },
  sci4b_u1_spring_stretch: {
    label: '受力大小與彈簧伸長量關係混淆',
    tip: '在彈性限度內，掛上越多相同砝碼拉力越大，彈簧就會伸長越多格，可陪孩子一格一格數。',
  },
  sci4b_u1_force_direction: {
    label: '施力方向與物體移動方向混淆',
    tip: '請孩子用手比出箭頭指向：想讓滾動的球停下來，要從前進方向的反方向擋住才行。',
  },
  sci4b_u1_application_point: {
    label: '忽略作用點位置對施力效果的影響',
    tip: '實際推推看房門：推遠離門軸的門把比推門軸旁輕鬆許多，體會作用點的重要。',
  },
  sci4b_u1_sunk_still_has_buoyancy: {
    label: '誤以為沉入水底的物體沒有浮力',
    tip: '強調「浮體和沉體在水中都有向上的浮力」，沉下去只是因為物體本身太重、重量大於浮力。',
  },
  sci4b_u1_clay_shape_buoyancy: {
    label: '誤以為捏成船形是黏土變輕才浮起',
    tip: '提醒孩子同一塊黏土捏成空心船後重量沒變，是船形能排開更多水、得到更大浮力才浮起。',
  },
  sci4b_u1_buoyancy_application: {
    label: '生活浮力應用與載重吃水判斷混淆',
    tip: '觀察游泳浮板、救生衣與船身吃水線，討論進水或超載時為何會下沉。',
  },
  sci4b_u1_single_variable: {
    label: '對照實驗一次改變超過一項條件',
    tip: '口訣練習：公平實驗就像公平賽跑，一次只改變一項想測的條件，其餘全部一樣。',
  },
  sci4b_u1_control_variable: {
    label: '遺漏應保持相同的控制變因',
    tip: '對照甲乙兩組器材清單，逐項打勾檢查除了測試項目外，還有哪些條件偷偷不同。',
  },
  sci4b_u1_fair_conclusion: {
    label: '從不公平的對照實驗倉促下結論',
    tip: '只要兩組有兩項以上條件不同，就不能直接斷定結果是哪一項造成的，必須重做公平實驗。',
  },
  sci4b_u1_domino_order: {
    label: '科學因果骨牌先後順序推論顛倒',
    tip: '請孩子順著念「因為……所以……」，先找動作或改變條件，再接中間變化與最後觀察現象。',
  },
  sci4b_u1_court_conflict: {
    label: '矛盾法庭未鎖定真正衝突的兩則紀錄',
    tip: '先抓出談論「同一件事」卻說法完全相反的兩張紀錄卡，再細讀白話理由確認衝突點。',
  },
};

export const g4s2ScienceU1Manifest: UnitManifest = {
  id: G4S2_SCIENCE_U1_ID,
  semesterId: 'g4s2',
  subject: 'science',
  subjectLabel: '自然',
  gradeLabel: '南一四下',
  unitCode: '第 1 單元',
  title: '生活中有趣的力',
  themeTitle: '星際機甲整備塢 × 海研號深海浮力艙',
  description:
    '化身整備員與海研員，在機甲測力台與深海浮力艙動手探究接觸力與超距力、力的三要素、浮力變形與單一變因實驗！',
  hubLabel: '機甲整備塢',
  accentColor: '#0284c7',
  themeKey: 'mechaforce',
  stages: G4S2_SCIENCE_U1_STAGES,
  misconceptions: G4S2_SCIENCE_U1_MISCONCEPTIONS,
};

/* ============================================================================
 * 2. 共用選項洗牌與評分工具（純函式）
 * ========================================================================== */

export interface Science4bU1ChoiceOption {
  id: string;
  label: string;
  sublabel?: string;
  isCorrect: boolean;
  wrongHint: string;
  misconceptionTag: string;
}

export interface Science4bU1McqEvalResult {
  passed: boolean;
  feedbackText: string;
  misconceptionTag: string;
}

function shuffleArray<T>(items: readonly T[], rng: Science4bU1RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const raw = rng();
    const clamped = Number.isFinite(raw) ? Math.max(0, Math.min(0.999999, raw)) : 0;
    const j = Math.floor(clamped * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function evaluateScience4bU1Choice(
  options: readonly Science4bU1ChoiceOption[],
  selectedOptionId: string | null,
  successFeedback: string
): Science4bU1McqEvalResult {
  if (!selectedOptionId) {
    return {
      passed: false,
      feedbackText: '請先點選一張你認為最合理的答案卡，再按下「確認送出」喔！',
      misconceptionTag: 'sci4b_u1_contact_vs_distance',
    };
  }
  const picked = options.find((o) => o.id === selectedOptionId);
  if (!picked) {
    return {
      passed: false,
      feedbackText: '找不到這張選項卡，請重新點選一個選項再送出！',
      misconceptionTag: 'sci4b_u1_contact_vs_distance',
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
 * 3. 關卡 1【機甲力場分類所】（1-1 生活中的各種力：14 題抽 5 題）
 * ========================================================================== */

export type Stage1VisualScene =
  | 'magnet_paper'
  | 'gravity_drop'
  | 'push_crate'
  | 'pull_rope'
  | 'spring_launch'
  | 'brake_stop'
  | 'magnet_repel'
  | 'sponge_press'
  | 'clay_mold'
  | 'rubber_vs_paper'
  | 'ball_stop'
  | 'ball_turn'
  | 'wind_pinwheel'
  | 'distance_pair';

export interface Science4bU1Stage1Question {
  id: string;
  signature: string;
  badgeLabel: string;
  prompt: string;
  scenario: string;
  visualScene: Stage1VisualScene;
  sceneCaption: string;
  options: Science4bU1ChoiceOption[];
  successFeedback: string;
}

const STAGE1_POOL: readonly Science4bU1Stage1Question[] = [
  {
    id: 'u1-s1-01',
    signature: 'u1-s1-magnet-paper',
    badgeLabel: '接觸力 ∕ 超距力',
    prompt: '磁鐵隔著透明壓克力板就能把鐵製小螺絲吸起來，這種力屬於哪一種？',
    scenario: '整備塢磁力測試台：磁鐵與螺絲之間隔著一層透明隔板，彼此並沒有碰到。',
    visualScene: 'magnet_paper',
    sceneCaption: '隔板上方磁鐵與下方鐵螺絲',
    options: [
      {
        id: 'opt-a',
        label: '超距力（磁力）',
        sublabel: '不必直接接觸也能隔空產生作用',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-b',
        label: '接觸力（推力）',
        sublabel: '必須緊緊碰到才能推動',
        isCorrect: false,
        wrongHint: '仔細看磁鐵和螺絲之間隔著壓克力板，它們根本沒有直接碰在一起喔！想想隔空就能作用的力叫什麼？',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-c',
        label: '接觸力（彈力）',
        sublabel: '物體壓縮或拉長後彈回',
        isCorrect: false,
        wrongHint: '現場沒有彈簧或橡皮筋被壓縮拉長，而且磁鐵隔著隔板就能吸住螺絲，再想想屬於哪一類力！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-d',
        label: '接觸力（摩擦力）',
        sublabel: '物體滑動磨擦時減緩速度',
        isCorrect: false,
        wrongHint: '螺絲是被磁鐵隔空吸過去的，不是靠表面磨擦減慢喔！想想不需要接觸的力稱為什麼？',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
    ],
    successFeedback: '判斷精準！磁力不需要直接接觸，隔著空氣或薄板就能吸住鐵製品，是典型的超距力！',
  },
  {
    id: 'u1-s1-02',
    signature: 'u1-s1-gravity-drop',
    badgeLabel: '接觸力 ∕ 超距力',
    prompt: '機甲抓爪鬆開後，零件盒沒有任何繩子拉扯卻自然往地面落下，這是受到哪一種力？',
    scenario: '整備塢高空吊臂：抓爪一打開，零件盒立刻垂直往整備地面掉落。',
    visualScene: 'gravity_drop',
    sceneCaption: '抓爪放手後零件盒垂直向下落',
    options: [
      {
        id: 'opt-a',
        label: '超距力（地球引力）',
        sublabel: '地球隔空把物體往下吸引',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-b',
        label: '接觸力（拉力）',
        sublabel: '必須用繩子勾住往下拉',
        isCorrect: false,
        wrongHint: '零件盒下方並沒有任何繩子或手碰著它，卻會自動往下掉，這表示是哪一種隔空作用的力呢？',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-c',
        label: '接觸力（彈力）',
        sublabel: '被壓扁後彈回來的力量',
        isCorrect: false,
        wrongHint: '零件盒在空中只是單純放開就被往下吸，並不是被彈簧彈出去喔！再想想是誰在下方吸引它？',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-d',
        label: '超距力（磁力）',
        sublabel: '只有鐵製品才會被磁鐵吸引',
        isCorrect: false,
        wrongHint: '不管是木箱、橡皮擦還是蘋果，放手後全部都會往下掉，這可不是磁鐵吸的喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
    ],
    successFeedback: '答對了！地球引力（重力）不需要接觸物體，就能讓鬆手的物體自然往地面落下，屬於超距力！',
  },
  {
    id: 'u1-s1-03',
    signature: 'u1-s1-push-crate',
    badgeLabel: '接觸力辨識',
    prompt: '整備員雙手緊貼靜止的補給箱往前推，讓箱子開始滑動，這個作用屬於哪一種力？',
    scenario: '整備塢補給走道：整備員用手掌直接抵住箱子側面往前移動。',
    visualScene: 'push_crate',
    sceneCaption: '雙手抵住補給箱側面往前施力',
    options: [
      {
        id: 'opt-a',
        label: '接觸力（推力）',
        sublabel: '雙手直接接觸箱子往前推',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-b',
        label: '超距力（磁力）',
        sublabel: '隔空吸引鐵製品移動',
        isCorrect: false,
        wrongHint: '整備員的雙手可是緊緊貼在箱子上才能推動它喔！把手拿開箱子就不動了，想想這屬於哪一類力？',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-c',
        label: '超距力（地球引力）',
        sublabel: '讓物體自動往地面掉落',
        isCorrect: false,
        wrongHint: '地球引力是讓物體往地面落，而補給箱是被雙手貼著往前移動的喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-d',
        label: '沒有施力',
        sublabel: '箱子自己憑空滑動',
        isCorrect: false,
        wrongHint: '靜止的箱子不會自己滑動，是因為整備員用手接觸並施加了力才動起來喔！',
        misconceptionTag: 'sci4b_u1_motion_change',
      },
    ],
    successFeedback: '太棒了！雙手必須直接接觸補給箱才能把它往前推開，這就是標準的接觸力（推力）！',
  },
  {
    id: 'u1-s1-04',
    signature: 'u1-s1-pull-rope',
    badgeLabel: '接觸力辨識',
    prompt: '海研員拉動綁著繩索的測深浮標，把浮標從水面慢慢往甲板靠近，這屬於哪一種力？',
    scenario: '海研號甲板絞盤：一條結實的牽引繩連著浮標，海研員拉緊繩子收回儀器。',
    visualScene: 'pull_rope',
    sceneCaption: '透過牽引繩往甲板方向拉回浮標',
    options: [
      {
        id: 'opt-a',
        label: '接觸力（拉力）',
        sublabel: '透過繩索接觸傳遞拉動的力量',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-b',
        label: '超距力（磁力）',
        sublabel: '不靠繩索隔空把浮標吸回來',
        isCorrect: false,
        wrongHint: '浮標和手之間雖然隔了一段距離，但中間有一條繃緊的繩索彼此連著接觸喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-c',
        label: '超距力（地球引力）',
        sublabel: '讓物體垂直往地心掉落',
        isCorrect: false,
        wrongHint: '浮標是被繩子往甲板方向拉過來的，並不是因為往地面掉落喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-d',
        label: '不可恢復的形變',
        sublabel: '把浮標捏成永久凹陷的新形狀',
        isCorrect: false,
        wrongHint: '浮標只是被繩子拉向甲板移動位置，本身並沒有被捏扁變形喔！',
        misconceptionTag: 'sci4b_u1_elastic_vs_plastic',
      },
    ],
    successFeedback: '沒錯！就算手沒直接碰到浮標，透過繩索連接傳遞的拉力依然需要物體接觸，屬於接觸力！',
  },
  {
    id: 'u1-s1-05',
    signature: 'u1-s1-spring-launch',
    badgeLabel: '接觸力辨識',
    prompt: '把機甲發射槽裡的壓縮彈簧放開，彈簧伸展時把前方海綿積木往前推射出去，主要是靠哪種力？',
    scenario: '機甲彈射測試槽：壓扁的金屬彈簧頂著積木，鬆開扣鎖後瞬間彈開。',
    visualScene: 'spring_launch',
    sceneCaption: '壓縮彈簧恢復原狀時頂推積木',
    options: [
      {
        id: 'opt-a',
        label: '接觸力（彈力）',
        sublabel: '彈簧恢復原狀時接觸積木施力',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-b',
        label: '超距力（磁力）',
        sublabel: '不需接觸就隔空推開積木',
        isCorrect: false,
        wrongHint: '積木是海綿做的不會被磁鐵吸排，而且必須緊頂著彈簧才能被彈出去喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-c',
        label: '超距力（地球引力）',
        sublabel: '往正下方吸引物體掉落',
        isCorrect: false,
        wrongHint: '積木是沿水平槽道被彈簧向前頂出去的，不是被地球往下拉的喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-d',
        label: '接觸力（摩擦力）',
        sublabel: '讓移動物體變慢停下的力',
        isCorrect: false,
        wrongHint: '摩擦力是讓滑動物體變慢的力，而把積木彈出去的是彈簧恢復原狀產生的力量喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
    ],
    successFeedback: '完全正確！壓縮的彈簧想要恢復原本形狀，頂推接觸到的積木，這正是接觸力中的彈力！',
  },
  {
    id: 'u1-s1-06',
    signature: 'u1-s1-brake-stop',
    badgeLabel: '接觸力辨識',
    prompt: '整備滑車在跑道上滾動時，按下煞車讓橡膠煞車片緊貼輪子使車慢慢停下來，這主要運用哪種力？',
    scenario: '整備塢煞車檢修道：橡膠煞車片貼緊轉動的車輪，輪速逐漸變慢至停止。',
    visualScene: 'brake_stop',
    sceneCaption: '煞車片貼合車輪讓滑車減速停下',
    options: [
      {
        id: 'opt-a',
        label: '接觸力（摩擦力）',
        sublabel: '兩接觸面相互摩擦讓運動變慢',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-b',
        label: '超距力（磁力）',
        sublabel: '不碰車輪隔空拉住車子',
        isCorrect: false,
        wrongHint: '題目說橡膠煞車片「緊貼輪子」才讓車停下來，有直接接觸喔！想想阻礙滑動的接觸力叫什麼？',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-c',
        label: '超距力（地球引力）',
        sublabel: '把物體往下拉向地面',
        isCorrect: false,
        wrongHint: '讓轉動車輪貼合煞車片而減慢停下的，是接觸面之間的摩擦作用，不是地球引力喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-d',
        label: '接觸力（浮力）',
        sublabel: '水把物體往上托起的力量',
        isCorrect: false,
        wrongHint: '滑車在陸地跑道上行駛，周圍沒有水，並不是浮力讓輪子停下喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
    ],
    successFeedback: '太厲害了！煞車片緊貼車輪接觸摩擦，產生讓車變慢停下的接觸力就是摩擦力！',
  },
  {
    id: 'u1-s1-07',
    signature: 'u1-s1-distance-pair',
    badgeLabel: '超距力歸類',
    prompt: '整備塢要建立「超距力檔案櫃」，下列哪一組例子「全部都屬於超距力」？',
    scenario: '力場分類任務：挑出兩種完全不需要直接接觸物體就能產生作用的力。',
    visualScene: 'distance_pair',
    sceneCaption: '比對不同力是否需要接觸物體',
    options: [
      {
        id: 'opt-a',
        label: '磁力與地球引力',
        sublabel: '兩者都能隔著空氣產生作用',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-b',
        label: '磁力與彈力',
        sublabel: '隔空吸引與彈簧彈推',
        isCorrect: false,
        wrongHint: '其中一個確實是超距力，但另一個（彈簧彈開積木）必須直接頂到物體才能施力喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-c',
        label: '地球引力與推力',
        sublabel: '物體掉落與雙手推車',
        isCorrect: false,
        wrongHint: '想想雙手推車時，手沒碰到車推得動嗎？有一項是接觸力，再找找兩個都不用碰觸的組合！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-d',
        label: '拉力與摩擦力',
        sublabel: '繩索拉箱與煞車減速',
        isCorrect: false,
        wrongHint: '繩索拉物體和煞車片貼住輪子，兩者都需要直接接觸才能作用喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
    ],
    successFeedback: '分類滿分！磁力和地球引力都不必直接接觸物體，隔空就能發揮作用，是生活裡最常見的超距力！',
  },
  {
    id: 'u1-s1-08',
    signature: 'u1-s1-magnet-repel',
    badgeLabel: '磁力超距作用',
    prompt: '把兩塊磁鐵的相同磁極慢慢靠近，還沒碰到時前面那塊就滑開了，這說明了什麼？',
    scenario: '磁浮軌道測試：兩塊條形磁鐵面對面靠近，彼此隔著空隙卻把對方推走。',
    visualScene: 'magnet_repel',
    sceneCaption: '兩塊磁鐵相距空隙卻彼此推開',
    options: [
      {
        id: 'opt-a',
        label: '磁力是超距力，不接觸也能相斥推動',
        sublabel: '隔著空氣依然能產生磁力作用',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-b',
        label: '磁鐵只會互相吸引，絕對不會排斥',
        sublabel: '滑開一定是桌子傾斜了',
        isCorrect: false,
        wrongHint: '兩塊磁鐵相同磁極靠近時會互相排斥，而且隔著一段距離就會開始推開喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-c',
        label: '這代表磁力必須先碰在一起才有效',
        sublabel: '沒碰到就不會產生力',
        isCorrect: false,
        wrongHint: '題目特別提到「還沒碰到時前面那塊就滑開了」，正好證明不接觸也能作用喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-d',
        label: '是因為地球引力把磁鐵往旁邊推走',
        sublabel: '重力會讓物體水平滑開',
        isCorrect: false,
        wrongHint: '地球引力是把物體垂直往地面拉，讓兩塊磁鐵在水平桌上推開的是磁力喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
    ],
    successFeedback: '觀察細膩！磁鐵不只會隔空吸引，同極靠近時也會隔空相斥，這正是磁力超距作用的特色！',
  },
  {
    id: 'u1-s1-09',
    signature: 'u1-s1-sponge-press',
    badgeLabel: '形狀改變分類',
    prompt: '機甲夾爪輕輕壓扁緩衝海綿墊後鬆開，海綿立刻膨脹變回原本的方塊，這屬於哪種現象？',
    scenario: '整備塢緩衝材檢驗：壓下時海綿明顯凹陷，移開夾爪後迅速回復原狀。',
    visualScene: 'sponge_press',
    sceneCaption: '受壓凹陷後放手會彈回方塊的海綿',
    options: [
      {
        id: 'opt-a',
        label: '受力改變形狀，放手後可恢復原狀',
        sublabel: '屬於具有彈性的形變現象',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_elastic_vs_plastic',
      },
      {
        id: 'opt-b',
        label: '受力改變形狀，放手後無法恢復原狀',
        sublabel: '永遠停留在壓扁的樣子',
        isCorrect: false,
        wrongHint: '再看一次觀察結果：鬆開夾爪後，海綿有沒有停留在扁扁的樣子呢？',
        misconceptionTag: 'sci4b_u1_elastic_vs_plastic',
      },
      {
        id: 'opt-c',
        label: '只有改變運動方向，形狀都沒變',
        sublabel: '海綿被壓時完全沒凹陷',
        isCorrect: false,
        wrongHint: '海綿被壓下去時明顯變扁凹陷了，這就是物體受到力而「改變形狀」喔！',
        misconceptionTag: 'sci4b_u1_elastic_vs_plastic',
      },
      {
        id: 'opt-d',
        label: '屬於不需接觸的超距力現象',
        sublabel: '夾爪沒碰到海綿就壓扁了',
        isCorrect: false,
        wrongHint: '夾爪可是緊緊壓在海綿上才讓它凹陷的，而且這題要判斷的是形變能不能恢復喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
    ],
    successFeedback: '沒錯！像海綿、彈簧、橡皮筋這類物體，適當受力變形後放手能自己彈回原狀，就是可恢復的彈性形變！',
  },
  {
    id: 'u1-s1-10',
    signature: 'u1-s1-clay-mold',
    badgeLabel: '形狀改變分類',
    prompt: '海研員把一團圓形油土壓成扁平的船底，鬆開手後油土仍維持扁平形狀，這代表什麼？',
    scenario: '海研船模工作台：雙手將圓球狀油土壓平並捏出船緣，放開手後形狀固定不彈回。',
    visualScene: 'clay_mold',
    sceneCaption: '捏扁塑形後放手不彈回的油土',
    options: [
      {
        id: 'opt-a',
        label: '受力改變形狀，放手後無法自己恢復原狀',
        sublabel: '屬於不可恢復形變，能保留塑形結果',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_elastic_vs_plastic',
      },
      {
        id: 'opt-b',
        label: '油土受力後會像橡皮筋一樣彈回圓球',
        sublabel: '屬於可恢復的彈性形變',
        isCorrect: false,
        wrongHint: '想想你平常捏黏土或油土的經驗：鬆開手後它會自己變回圓球嗎？',
        misconceptionTag: 'sci4b_u1_elastic_vs_plastic',
      },
      {
        id: 'opt-c',
        label: '油土完全沒有受到任何力的作用',
        sublabel: '沒有施力也能改變形狀',
        isCorrect: false,
        wrongHint: '是因為雙手對油土施加了壓力和捏力，油土才會從圓球變成扁平船底喔！',
        misconceptionTag: 'sci4b_u1_elastic_vs_plastic',
      },
      {
        id: 'opt-d',
        label: '油土因為變形而增加了新的重量',
        sublabel: '壓扁會讓原本的油土變重',
        isCorrect: false,
        wrongHint: '只是用手改變同一塊油土的外形，沒有多加油土進去，重量並不會憑空變重喔！',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
    ],
    successFeedback: '答對囉！油土、黏土、折紙和壓扁的鋁罐在受力變形後，放手不會自己彈回原狀，屬於不可恢復形變！',
  },
  {
    id: 'u1-s1-11',
    signature: 'u1-s1-rubber-vs-paper',
    badgeLabel: '彈性對照觀察',
    prompt: '整備員同時測試「輕拉橡皮筋」與「對折色紙」，放手後兩者的比較哪一項正確？',
    scenario: '材料韌性比較桌：左邊拉長橡皮筋後放手，右邊將色紙折出摺痕後放手。',
    visualScene: 'rubber_vs_paper',
    sceneCaption: '左：橡皮筋拉長放手｜右：色紙折疊放手',
    options: [
      {
        id: 'opt-a',
        label: '橡皮筋可恢復原狀，色紙留下摺痕無法自動復原',
        sublabel: '前者是彈性形變，後者不可自動復原',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_elastic_vs_plastic',
      },
      {
        id: 'opt-b',
        label: '兩者放手後都會立刻彈回原本平整模樣',
        sublabel: '色紙和橡皮筋都具高度彈性',
        isCorrect: false,
        wrongHint: '折過的紙張放手後，中間那條摺痕會自動完全消失變平嗎？再想一下！',
        misconceptionTag: 'sci4b_u1_elastic_vs_plastic',
      },
      {
        id: 'opt-c',
        label: '兩者放手後都不會恢復原本的形狀',
        sublabel: '橡皮筋拉長就永遠縮不回來',
        isCorrect: false,
        wrongHint: '在彈性限度內輕輕拉長橡皮筋，一鬆手它可是會立刻縮回原長的喔！',
        misconceptionTag: 'sci4b_u1_elastic_vs_plastic',
      },
      {
        id: 'opt-d',
        label: '只有橡皮筋有受到力，折色紙不算施力',
        sublabel: '折紙不會改變形狀',
        isCorrect: false,
        wrongHint: '把平整色紙對折也是雙手施力改變物體形狀的例子，只是放手後會不會復原不同喔！',
        misconceptionTag: 'sci4b_u1_elastic_vs_plastic',
      },
    ],
    successFeedback: '比較得超清楚！同樣是施力改變形狀，橡皮筋放手會彈回原狀，色紙卻會留下摺痕無法自動復原！',
  },
  {
    id: 'u1-s1-12',
    signature: 'u1-s1-ball-stop',
    badgeLabel: '運動狀態改變',
    prompt: '一顆檢測球沿軌道往前滾來，機甲護板迎面擋住它使球停在定點，這展現了力的哪種效果？',
    scenario: '軌道檢測區：原本持續滾動的檢測球碰到迎面護板後，速度降為零並停下。',
    visualScene: 'ball_stop',
    sceneCaption: '滾動檢測球迎面遇護板而停下',
    options: [
      {
        id: 'opt-a',
        label: '改變物體的運動狀態（由動變靜）',
        sublabel: '施力讓滾動的球變慢並停下來',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_motion_change',
      },
      {
        id: 'opt-b',
        label: '讓球發生不可恢復的永久變形',
        sublabel: '球停下一定代表球被壓碎了',
        isCorrect: false,
        wrongHint: '檢測球只是從滾動變成停下來，外觀還是圓圓的，重點是它的「移動快慢」改變了喔！',
        misconceptionTag: 'sci4b_u1_motion_change',
      },
      {
        id: 'opt-c',
        label: '代表這顆球完全沒有受到任何力',
        sublabel: '滾動的球沒受力就會突然停住',
        isCorrect: false,
        wrongHint: '是因為護板擋住並對球施加了迎面的推力，球才會從滾動變成停住喔！',
        misconceptionTag: 'sci4b_u1_motion_change',
      },
      {
        id: 'opt-d',
        label: '屬於不需接觸的超距力吸引',
        sublabel: '護板隔空就讓塑膠球停住',
        isCorrect: false,
        wrongHint: '球是撞到並接觸到機甲護板才停下來的，這題考的是施力造成的「效果」喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
    ],
    successFeedback: '抓到重點了！讓靜止物體動起來、變快、變慢或停下來，全都是「施力改變運動狀態」！',
  },
  {
    id: 'u1-s1-13',
    signature: 'u1-s1-ball-turn',
    badgeLabel: '運動狀態改變',
    prompt: '整備員拿球拍把直線飛來的偵察軟球輕輕往右前方撥開，這展現了施力的哪種作用？',
    scenario: '空中接發訓練區：原本筆直飛來的軟球碰到球拍後，改往右上方飛出去。',
    visualScene: 'ball_turn',
    sceneCaption: '球拍撥動飛來軟球使其轉向',
    options: [
      {
        id: 'opt-a',
        label: '改變物體的運動方向',
        sublabel: '施力也是改變運動狀態的一種表現',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_motion_change',
      },
      {
        id: 'opt-b',
        label: '讓物體從高處靠地球引力掉落',
        sublabel: '球拍沒有對球施加任何力',
        isCorrect: false,
        wrongHint: '如果球拍沒撥它，球就會繼續原本路徑飛，是球拍施力才讓它轉向的喔！',
        misconceptionTag: 'sci4b_u1_motion_change',
      },
      {
        id: 'opt-c',
        label: '只有讓球變快才算改變運動狀態，轉彎不算',
        sublabel: '改變方向不屬於運動狀態改變',
        isCorrect: false,
        wrongHint: '別忘了「改變前進方向」和變快、變慢一樣，都是施力改變物體運動狀態的重要現象喔！',
        misconceptionTag: 'sci4b_u1_motion_change',
      },
      {
        id: 'opt-d',
        label: '球拍靠磁力隔空讓軟球轉彎',
        sublabel: '不需接觸就能打回軟球',
        isCorrect: false,
        wrongHint: '球拍必須揮到並接觸到軟球，才能把它撥向右前方，並不是磁力喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
    ],
    successFeedback: '答得超棒！讓移動中的球轉彎、打回或變換路線，正是施力「改變運動方向」的經典例子！',
  },
  {
    id: 'u1-s1-14',
    signature: 'u1-s1-wind-pinwheel',
    badgeLabel: '自然現象中的力',
    prompt: '打開整備塢的通風扇，流動的空氣吹動原本靜止的迷你風車開始旋轉，下列說明何者正確？',
    scenario: '風道測試台：氣流從風扇吹出碰到風車葉片，風車從靜止開始轉動。',
    visualScene: 'wind_pinwheel',
    sceneCaption: '氣流吹拂葉片使靜止風車轉動',
    options: [
      {
        id: 'opt-a',
        label: '風力透過空氣接觸葉片，使靜止風車轉動',
        sublabel: '屬於接觸力並改變物體運動狀態',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-b',
        label: '因為眼睛看不見空氣，所以風力屬於超距力',
        sublabel: '看不見就代表沒有接觸',
        isCorrect: false,
        wrongHint: '雖然空氣透明看不見，但流動的空氣分子其實直接撞上並接觸到葉片才推動它喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-c',
        label: '風車轉動是因為受到磁鐵隔空吸引',
        sublabel: '跟吹出來的風完全無關',
        isCorrect: false,
        wrongHint: '只要把風扇關掉或用板子擋住氣流，紙風車就不會轉了，動力來自流動的空氣喔！',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-d',
        label: '風車葉片沒有動起來，只是發生形狀改變',
        sublabel: '運動狀態沒有任何變化',
        isCorrect: false,
        wrongHint: '風車從「靜止」變成「旋轉」，這就是很明顯的運動狀態改變喔！',
        misconceptionTag: 'sci4b_u1_motion_change',
      },
    ],
    successFeedback: '超敏銳的洞察！空氣雖然看不見，但風吹動風車需要空氣直接接觸葉片，屬於接觸力！',
  },
];

export function generateScience4bU1Stage1Round(
  options: Science4bU1RoundOptions = {}
): Science4bU1Stage1Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_science_u1_stage1',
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
 * 4. 關卡 2【機甲手臂彈簧測力台】（1-2 力的三要素：14 題抽 5 題）
 * ========================================================================== */

export type Stage2VisualMode = 'spring_stretch' | 'spring_compare' | 'arrow_anatomy' | 'door_hinge' | 'cart_direction' | 'block_point';

export interface Science4bU1Stage2Question {
  id: string;
  signature: string;
  badgeLabel: string;
  prompt: string;
  scenario: string;
  visualMode: Stage2VisualMode;
  /** 傳給互動彈簧測力台的純情境參數（絕不直接寫出正解數字） */
  visualConfig: {
    springTicks?: number;
    compareTicksA?: number;
    compareTicksB?: number;
    compareTicksC?: number;
    arrowDirection?: 'right' | 'left' | 'down';
    showOppositeArrows?: boolean;
    doorHandleMode?: 'compare' | 'far' | 'near';
    cartMotion?: 'right' | 'both_right';
    caption: string;
  };
  options: Science4bU1ChoiceOption[];
  successFeedback: string;
}

const STAGE2_POOL: readonly Science4bU1Stage2Question[] = [
  {
    id: 'u1-s2-01',
    signature: 'u1-s2-spring-3-weights',
    badgeLabel: '力的大小與彈簧',
    prompt: '同一條彈簧掛 1 個相同砝碼會伸長 2 格，在彈性限度內改掛 3 個相同砝碼，預計伸長幾格？',
    scenario: '測力台刻度校準：下方掛上越多相同砝碼，彈簧承受的向下拉力越強。',
    visualMode: 'spring_stretch',
    visualConfig: {
      springTicks: 2,
      arrowDirection: 'down',
      caption: '示範基準：1 個砝碼伸長 2 格（自由操作下方試測台觀察規律）',
    },
    options: [
      {
        id: 'opt-a',
        label: '伸長 6 格',
        sublabel: '3 個相同砝碼的拉力是 1 個的 3 倍',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-b',
        label: '還是伸長 2 格',
        sublabel: '多掛砝碼彈簧長度不變',
        isCorrect: false,
        wrongHint: '在彈性限度內，受力越大彈簧會拉得越長喔！試著用左側互動試測台拉拉看，1 個伸長 2 格，那 3 個呢？',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-c',
        label: '縮短成 1 格',
        sublabel: '掛越重彈簧反而縮越短',
        isCorrect: false,
        wrongHint: '向下掛重物會把彈簧越拉越長，不會縮短喔！算算 1 個伸長 2 格，3 個會伸長幾格？',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-d',
        label: '伸長 3 格',
        sublabel: '每多掛 1 個砝碼只多伸長半格',
        isCorrect: false,
        wrongHint: '1 個砝碼就伸長 2 格囉！3 個相同砝碼就是 3 個「2 格」合起來，再算一次！',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
    ],
    successFeedback: '推算超準確！在彈性限度內，受力越大彈簧伸長越多，1 個伸長 2 格，3 個相同砝碼就伸長 6 格！',
  },
  {
    id: 'u1-s2-02',
    signature: 'u1-s2-compare-3-springs',
    badgeLabel: '力的大小判讀',
    prompt: '三條完全相同的彈簧（皆在彈性限度內）：甲伸長 3 格、乙伸長 7 格、丙伸長 5 格，哪組受力最大？',
    scenario: '機甲手臂三機並聯測試：比較三條同規格彈簧的伸長格數紀錄。',
    visualMode: 'spring_compare',
    visualConfig: {
      compareTicksA: 3,
      compareTicksB: 7,
      compareTicksC: 5,
      caption: '甲伸長 3 格・乙伸長 7 格・丙伸長 5 格',
    },
    options: [
      {
        id: 'opt-a',
        label: '乙組受力最大',
        sublabel: '伸長格數最多，代表受到的拉力最大',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-b',
        label: '甲組受力最大',
        sublabel: '伸長格數最少代表力越大',
        isCorrect: false,
        wrongHint: '伸長得越少代表拉力越小喔！回頭看看三條相同彈簧裡哪一條被拉得最長？',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-c',
        label: '丙組受力最大',
        sublabel: '居中長度代表拉力最大',
        isCorrect: false,
        wrongHint: '丙組伸長 5 格，還有一條彈簧被拉得比 5 格更長喔！比對三個格數看看！',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-d',
        label: '三組受力一樣大',
        sublabel: '伸長格數不同但拉力相同',
        isCorrect: false,
        wrongHint: '三條彈簧規格完全一樣，伸長量不同正表示它們承受的拉力大小不同喔！',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
    ],
    successFeedback: '一眼看穿！在彈性限度內，相同彈簧伸長越多就代表受力越大，所以 7 格的乙組受力最大！',
  },
  {
    id: 'u1-s2-03',
    signature: 'u1-s2-arrow-origin',
    badgeLabel: '力的三要素圖示',
    prompt: '在整備設計圖上用一支箭頭代表施力，箭頭最前端開始畫出的「起點」代表力的哪一個要素？',
    scenario: '力學箭頭判讀課：機甲手臂勾住貨箱拉環拉動，設計圖畫出一支帶圓點起點的箭頭。',
    visualMode: 'arrow_anatomy',
    visualConfig: {
      arrowDirection: 'right',
      springTicks: 5,
      caption: '觀察箭頭的起點圓點、線段長短與尖端指向',
    },
    options: [
      {
        id: 'opt-a',
        label: '力的作用點',
        sublabel: '標示出力量實際施加在物體的哪個位置',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_application_point',
      },
      {
        id: 'opt-b',
        label: '力的方向',
        sublabel: '表示物體往哪一邊受力',
        isCorrect: false,
        wrongHint: '箭頭的「尖端指向」才是表示力的方向喔！那箭頭開始出發的「起點」代表施力在什麼地方呢？',
        misconceptionTag: 'sci4b_u1_application_point',
      },
      {
        id: 'opt-c',
        label: '力的大小',
        sublabel: '表示施力有多強或多弱',
        isCorrect: false,
        wrongHint: '箭頭的「長短」才是表示力的大小喔！想想箭頭起點畫在物體的哪裡，代表什麼要素？',
        misconceptionTag: 'sci4b_u1_application_point',
      },
      {
        id: 'opt-d',
        label: '物體的顏色',
        sublabel: '區分貨箱的塗裝外觀',
        isCorrect: false,
        wrongHint: '力的三要素包含大小、方向與作用點，不包括物體顏色喔！再對照箭頭起點的意義！',
        misconceptionTag: 'sci4b_u1_application_point',
      },
    ],
    successFeedback: '解讀正確！箭頭起點＝作用點、箭頭指向＝方向、箭頭長短＝大小，三要素一目了然！',
  },
  {
    id: 'u1-s2-04',
    signature: 'u1-s2-arrow-direction',
    badgeLabel: '力的三要素圖示',
    prompt: '在力學示意圖裡，箭頭尖端所指的方向（例如朝左或朝右）代表力的哪一個要素？',
    scenario: '整備台方向儀表：機甲手臂將拉環筆直往右拉開，螢幕同步顯示水平箭頭。',
    visualMode: 'arrow_anatomy',
    visualConfig: {
      arrowDirection: 'right',
      springTicks: 4,
      caption: '對照箭頭尖端與手臂施力的關聯',
    },
    options: [
      {
        id: 'opt-a',
        label: '力的方向',
        sublabel: '指出往左、往右、往上或往下施力',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
      {
        id: 'opt-b',
        label: '力的大小',
        sublabel: '指出施力強弱程度',
        isCorrect: false,
        wrongHint: '力的強弱是用箭頭的「長短」來表示的喔！箭頭尖端往左指或往右指代表哪一項要素？',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
      {
        id: 'opt-c',
        label: '力的作用點',
        sublabel: '指出力量施在物體上的位置',
        isCorrect: false,
        wrongHint: '施在物體上的位置是由箭頭「起點」標示的，箭頭「尖端指向」表示的是朝哪邊用力喔！',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
      {
        id: 'opt-d',
        label: '彈簧的材質',
        sublabel: '指出是鐵製或塑膠製',
        isCorrect: false,
        wrongHint: '箭頭只用來呈現力的三要素（大小、方向、作用點），不會表示材質喔！',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
    ],
    successFeedback: '完全命中！箭頭尖端指往哪一邊，就代表力的方向朝哪一邊！',
  },
  {
    id: 'u1-s2-05',
    signature: 'u1-s2-arrow-length',
    badgeLabel: '力的三要素圖示',
    prompt: '整備圖上畫了甲、乙兩支箭頭拉動相同彈簧，甲箭頭比乙箭頭長了一倍，表示什麼意思？',
    scenario: '測力紀錄比對：圖中兩支箭頭起點和方向都相同，只有線段長度明顯一長一短。',
    visualMode: 'arrow_anatomy',
    visualConfig: {
      arrowDirection: 'right',
      springTicks: 6,
      caption: '箭頭長短對應施力的強弱程度',
    },
    options: [
      {
        id: 'opt-a',
        label: '甲施加的力比乙大',
        sublabel: '箭頭越長表示力的大小越大',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-b',
        label: '甲和乙施力方向一定相反',
        sublabel: '長度不同代表方向顛倒',
        isCorrect: false,
        wrongHint: '方向要看箭頭尖端指哪邊，題目說兩支箭頭方向相同，只有長短不同喔！',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
      {
        id: 'opt-c',
        label: '甲施加的力比乙小',
        sublabel: '箭頭越短代表力量越大',
        isCorrect: false,
        wrongHint: '畫力學箭頭時，力量越大會畫得越長，就像大力拉彈簧會伸得越長一樣喔！',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-d',
        label: '只是裝飾線條，兩者力量一樣大',
        sublabel: '箭頭長短沒有任何意義',
        isCorrect: false,
        wrongHint: '科學示意圖的箭頭長度可是有講究的，它用來直覺比較兩個力的大小喔！',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
    ],
    successFeedback: '判斷精準！在力學圖示裡，箭頭越長就表示力的大小越大，彈簧也會伸長得越多！',
  },
  {
    id: 'u1-s2-06',
    signature: 'u1-s2-opposite-same-size',
    badgeLabel: '同大小反方向',
    prompt: '甲手臂往右拉彈簧伸長 4 格，乙手臂改往左拉相同彈簧也伸長 4 格，這兩個力有何異同？',
    scenario: '雙向拉測儀：兩次測試彈簧都伸長剛好 4 格，但一次朝右拉、一次朝左拉。',
    visualMode: 'arrow_anatomy',
    visualConfig: {
      arrowDirection: 'right',
      showOppositeArrows: true,
      springTicks: 4,
      caption: '甲往右拉 4 格 ↔ 乙往左拉 4 格',
    },
    options: [
      {
        id: 'opt-a',
        label: '力的大小相同，但力的方向相反',
        sublabel: '伸長格數一樣代表大小相等，一左一右方向相反',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
      {
        id: 'opt-b',
        label: '力的大小與方向都完全相同',
        sublabel: '只要伸長 4 格就是完全一樣的力',
        isCorrect: false,
        wrongHint: '伸長都是 4 格表示大小相同，但一個往右拉、一個往左拉，方向有沒有相同呢？',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
      {
        id: 'opt-c',
        label: '往右拉的力一定比往左拉的力大',
        sublabel: '朝右伸長 4 格比朝左伸長 4 格大力',
        isCorrect: false,
        wrongHint: '兩條相同彈簧都一樣伸長 4 格，所以兩個力的大小其實是一樣的，差別在另一個要素喔！',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-d',
        label: '兩個力大小不同，方向卻相同',
        sublabel: '格數相同但方向一致',
        isCorrect: false,
        wrongHint: '再核對題目：伸長格數「都是 4 格」，拉動方向是「一右一左」，剛好說反囉！',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
    ],
    successFeedback: '概念超清晰！伸長格數一樣代表力的大小相同，一往右、一往左則代表方向相反！',
  },
  {
    id: 'u1-s2-07',
    signature: 'u1-s2-door-element',
    badgeLabel: '推門與作用點',
    prompt: '推開整備塢同一扇艙門時，推「遠離門軸的門把」比推「靠近門軸處」輕鬆很多，這是改變了哪一項要素？',
    scenario: '整備塢艙門測試：相同方向推同一扇門，只在門片上更換手指按壓的位置。',
    visualMode: 'door_hinge',
    visualConfig: {
      doorHandleMode: 'compare',
      caption: '比對門片上「靠近門軸」與「遠離門軸」兩個施力位置',
    },
    options: [
      {
        id: 'opt-a',
        label: '力的作用點',
        sublabel: '施力在門片上的位置改變了',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_application_point',
      },
      {
        id: 'opt-b',
        label: '力的方向',
        sublabel: '一次往前推、一次往後拉',
        isCorrect: false,
        wrongHint: '兩次都是往同一個方向把門推開，改變的是手指碰在門片上的「位置」喔！',
        misconceptionTag: 'sci4b_u1_application_point',
      },
      {
        id: 'opt-c',
        label: '門片的重量',
        sublabel: '改推門把時門變輕了',
        isCorrect: false,
        wrongHint: '推的是同一扇艙門，門片本身重量都沒變，變的是我們把力施在門上的哪個點喔！',
        misconceptionTag: 'sci4b_u1_application_point',
      },
      {
        id: 'opt-d',
        label: '超距力的磁力強度',
        sublabel: '門把內藏強力磁鐵',
        isCorrect: false,
        wrongHint: '推門是手直接接觸門片施力，影響省力程度的關鍵是力的三要素之一喔！',
        misconceptionTag: 'sci4b_u1_application_point',
      },
    ],
    successFeedback: '完全抓到精髓！施力在門上的不同位置就是改變「作用點」，位置選對就能省力許多！',
  },
  {
    id: 'u1-s2-08',
    signature: 'u1-s2-door-easier',
    badgeLabel: '推門作用點比較',
    prompt: '整備員想用最省力的方式推開厚重的機甲整備室大門，手指應該推在哪個位置？',
    scenario: '厚重艙門開啟任務：門軸固定在最左側，門片寬大，需要選一個最好推的作用點。',
    visualMode: 'door_hinge',
    visualConfig: {
      doorHandleMode: 'compare',
      caption: '左側為門軸轉動處，右側為遠離門軸的門把處',
    },
    options: [
      {
        id: 'opt-a',
        label: '推在遠離門軸的門把處',
        sublabel: '離門軸越遠，轉動門片越省力',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_application_point',
      },
      {
        id: 'opt-b',
        label: '緊貼著門軸轉動縫隙用力推',
        sublabel: '越靠近門軸越輕鬆',
        isCorrect: false,
        wrongHint: '想想教室的門把為什麼都裝在離門軸最遠的那一邊？貼近門軸推可是超費力的喔！',
        misconceptionTag: 'sci4b_u1_application_point',
      },
      {
        id: 'opt-c',
        label: '推在門片正中央比推門把更省力',
        sublabel: '越往中間靠越省力',
        isCorrect: false,
        wrongHint: '推門片中央雖然比門軸旁好推，但還是沒有離門軸最遠的門把處省力喔！',
        misconceptionTag: 'sci4b_u1_application_point',
      },
      {
        id: 'opt-d',
        label: '推門片上任何一點花費的力氣都完全一樣',
        sublabel: '作用點位置不會影響省力程度',
        isCorrect: false,
        wrongHint: '推門時作用點離門軸遠近差別超大喔！實際回想推門把與推門軸旁的手感差異！',
        misconceptionTag: 'sci4b_u1_application_point',
      },
    ],
    successFeedback: '生活智慧王！難怪所有的門把都裝在遠離門軸的門邊，就是利用作用點位置讓我們輕鬆開門！',
  },
  {
    id: 'u1-s2-09',
    signature: 'u1-s2-spring-total-len',
    badgeLabel: '彈簧原長與伸長量',
    prompt: '一條彈簧沒掛東西時原長 10 格，掛 1 個砝碼變成 12 格（伸長 2 格），掛 2 個相同砝碼在彈性限度內總長變幾格？',
    scenario: '測力台刻度觀測：彈簧原本長度為 10 格，下方改掛 2 個相同砝碼，觀察總長刻度變化。',
    visualMode: 'spring_stretch',
    visualConfig: {
      springTicks: 2,
      arrowDirection: 'down',
      caption: '原長 10 格 ＋ 1 個砝碼伸長 2 格 ＝ 12 格',
    },
    options: [
      {
        id: 'opt-a',
        label: '總長 14 格（伸長 4 格）',
        sublabel: '原長 10 格加上 2 個砝碼伸長的 4 格',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-b',
        label: '總長 24 格',
        sublabel: '直接把 12 格乘以 2',
        isCorrect: false,
        wrongHint: '小心陷阱！原長 10 格並不會跟著變成 2 倍，變 2 倍的是「伸長量 2 格」喔！',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-c',
        label: '總長 12 格',
        sublabel: '多掛 1 個砝碼不會再變長',
        isCorrect: false,
        wrongHint: '1 個砝碼時就已經 12 格了，在彈性限度內再加 1 個相同砝碼還會再多伸長 2 格喔！',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-d',
        label: '總長 4 格',
        sublabel: '把伸長量當成彈簧全部長度',
        isCorrect: false,
        wrongHint: '4 格只是「多伸長出來的格數」，記得加上彈簧原本的 10 格原長喔！',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
    ],
    successFeedback: '避開大陷阱太強了！掛 2 個砝碼是「伸長量」變 4 格，加上原長 10 格就是 14 格！',
  },
  {
    id: 'u1-s2-10',
    signature: 'u1-s2-cart-brake-dir',
    badgeLabel: '力的方向應用',
    prompt: '一輛零件滑車正沿直線軌道「向右」滑行，機甲手臂想讓它減速停下來，應該朝哪個方向施力？',
    scenario: '滑軌煞停任務：零件滑車正朝右側終點滑去，機甲準備出手讓它慢下來。',
    visualMode: 'cart_direction',
    visualConfig: {
      cartMotion: 'right',
      caption: '零件滑車目前正朝右方軌道滑行',
    },
    options: [
      {
        id: 'opt-a',
        label: '朝左施力（與前進方向相反）',
        sublabel: '反向施力才能讓滑車減速停下',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
      {
        id: 'opt-b',
        label: '朝右再推一把（與前進方向相同）',
        sublabel: '同方向推會讓滑車停下來',
        isCorrect: false,
        wrongHint: '順著它正在滑的方向再推一把，滑車只會越滑越快，不會停下來喔！',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
      {
        id: 'opt-c',
        label: '不管朝左還是朝右施力效果都一樣',
        sublabel: '力的方向不會影響變快或變慢',
        isCorrect: false,
        wrongHint: '力的方向可是關鍵要素！同方向推會加速，反方向推才會減速停下喔！',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
      {
        id: 'opt-d',
        label: '完全不用施力，滑車永遠不會變慢',
        sublabel: '不施力就會立刻靜止',
        isCorrect: false,
        wrongHint: '想要主動讓正在向右滑行的車減速停住，需要對它施加一個反向的力喔！',
        misconceptionTag: 'sci4b_u1_motion_change',
      },
    ],
    successFeedback: '方向感滿分！對移動中的物體施加「反方向」的力，就能讓它減慢速度甚至停下來！',
  },
  {
    id: 'u1-s2-11',
    signature: 'u1-s2-two-mechas-same-dir',
    badgeLabel: '同方向協力施力',
    prompt: '一個超重零件箱一台機甲推不動，改請兩台機甲同時朝「相同方向」一起推，結果會怎麼樣？',
    scenario: '雙機協同搬運：兩台機甲並排站好，朝同一個方向同時推動重箱。',
    visualMode: 'cart_direction',
    visualConfig: {
      cartMotion: 'both_right',
      caption: '兩台機甲朝同一方向協力施力',
    },
    options: [
      {
        id: 'opt-a',
        label: '同方向一起施力讓總推力變大，更容易推動',
        sublabel: '兩股朝同一方向的推力互相幫忙',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
      {
        id: 'opt-b',
        label: '兩股力量方向相同會彼此抵消，更推不動',
        sublabel: '同方向施力反而變弱',
        isCorrect: false,
        wrongHint: '方向「相反」對推才會互相抵消，朝「同一個方向」一起推是互相幫忙喔！',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
      {
        id: 'opt-c',
        label: '箱子會因為兩台一起推而自動飛離地面',
        sublabel: '水平推力會變成向上飛起',
        isCorrect: false,
        wrongHint: '朝水平向右推只會讓箱子往右移動，不會讓箱子自己往上飛起來喔！',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
      {
        id: 'opt-d',
        label: '一定要一左一右反方向對推才推得動',
        sublabel: '反方向推箱子最快移動',
        isCorrect: false,
        wrongHint: '如果一台往右推、另一台往左推，兩邊力量互搶，箱子反而原地不動喔！',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
    ],
    successFeedback: '團隊合作成功！朝同一個方向一起施力會讓推動效果變大，搬重物時超好用！',
  },
  {
    id: 'u1-s2-12',
    signature: 'u1-s2-block-top-vs-bottom',
    badgeLabel: '作用點與傾倒',
    prompt: '桌上直立著一根細長零件柱，輕推「最頂端」柱子容易倒下，改推「最底部」較容易平推滑動，這是因為什麼不同？',
    scenario: '整備桌積木實驗：兩次都朝右用同樣輕柔的力推，一次推頂部、一次推底部。',
    visualMode: 'block_point',
    visualConfig: {
      arrowDirection: 'right',
      caption: '上箭頭推頂部（易傾倒）vs 下箭頭推底部（易平推）',
    },
    options: [
      {
        id: 'opt-a',
        label: '力的作用點位置不同，產生不同效果',
        sublabel: '推頂部與推底部的施力位置不一樣',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_application_point',
      },
      {
        id: 'opt-b',
        label: '兩次的施力方向完全相反',
        sublabel: '一次朝左一次朝右',
        isCorrect: false,
        wrongHint: '題目說兩次都是朝右方輕推，施力方向是一樣的，不同的是手指碰到的高度位置喔！',
        misconceptionTag: 'sci4b_u1_application_point',
      },
      {
        id: 'opt-c',
        label: '頂部推力是超距力，底部推力是接觸力',
        sublabel: '推頂部不用碰到零件柱',
        isCorrect: false,
        wrongHint: '不管推頂部還是推底部，手指都有直接碰到零件柱，都是接觸力喔！差別在力的三要素哪一項？',
        misconceptionTag: 'sci4b_u1_contact_vs_distance',
      },
      {
        id: 'opt-d',
        label: '零件柱在推底部時突然變重了',
        sublabel: '換位置推會改變物體重量',
        isCorrect: false,
        wrongHint: '都是同一根零件柱，重量不會變，是因為「作用點」換了位置才讓運動效果不同！',
        misconceptionTag: 'sci4b_u1_application_point',
      },
    ],
    successFeedback: '觀察入微！即使大小與方向都相同，只要改變「作用點」，物體的反應就會很不一樣！',
  },
  {
    id: 'u1-s2-13',
    signature: 'u1-s2-mystery-boxes',
    badgeLabel: '彈簧比較重量',
    prompt: '兩條相同彈簧分別掛上甲、乙神秘零件盒（皆在彈性限度內），甲彈簧伸長 8 格、乙彈簧伸長 3 格，可推知什麼？',
    scenario: '未知貨箱秤重任務：外包裝大小一樣的甲、乙兩盒，掛上相同測力彈簧後伸長格數不同。',
    visualMode: 'spring_compare',
    visualConfig: {
      compareTicksA: 8,
      compareTicksB: 3,
      caption: '甲神秘盒伸長 8 格・乙神秘盒伸長 3 格',
    },
    options: [
      {
        id: 'opt-a',
        label: '甲神秘盒比乙神秘盒重',
        sublabel: '甲對彈簧造成的向下拉力較大',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-b',
        label: '乙神秘盒比甲神秘盒重',
        sublabel: '伸長格數少代表越重',
        isCorrect: false,
        wrongHint: '想一想：重的東西掛在彈簧下，會把彈簧拉得更長還是更短呢？',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-c',
        label: '甲和乙神秘盒一樣重',
        sublabel: '因為外包裝盒看起來一樣大',
        isCorrect: false,
        wrongHint: '包裝一樣大不代表裡面裝得一樣重！看彈簧伸長 8 格與 3 格的差距就能知道誰較重喔！',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
      {
        id: 'opt-d',
        label: '彈簧無法用來比較兩個物體的輕重',
        sublabel: '伸長量與重量毫無關係',
        isCorrect: false,
        wrongHint: '彈簧秤就是利用「在彈性限度內，越重伸長越多」這個規律來測量輕重的喔！',
        misconceptionTag: 'sci4b_u1_spring_stretch',
      },
    ],
    successFeedback: '推論成功！相同彈簧伸長 8 格比 3 格多出許多，立刻就能判斷甲神秘盒比較重！',
  },
  {
    id: 'u1-s2-14',
    signature: 'u1-s2-three-elements-summary',
    badgeLabel: '力的三要素總整',
    prompt: '整備員想在操作手冊裡完整記錄一個力的作用，哪三個要素全部寫清楚才最完整？',
    scenario: '星際機甲操作手冊編修：檢查描述施力必備的三大核心要素。',
    visualMode: 'arrow_anatomy',
    visualConfig: {
      arrowDirection: 'right',
      springTicks: 5,
      caption: '完整記錄一個力的三大關鍵要素',
    },
    options: [
      {
        id: 'opt-a',
        label: '力的大小、力的方向、力的作用點',
        sublabel: '缺一不可的力的三要素',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_application_point',
      },
      {
        id: 'opt-b',
        label: '力的大小、物體顏色、物體形狀',
        sublabel: '顏色決定施力效果',
        isCorrect: false,
        wrongHint: '物體的顏色跟施力效果沒有關係喔！想想畫力學箭頭時最需要標記的哪三件事？',
        misconceptionTag: 'sci4b_u1_application_point',
      },
      {
        id: 'opt-c',
        label: '力的方向、溫度高低、聲音大小',
        sublabel: '溫度和聲音是力的要素',
        isCorrect: false,
        wrongHint: '溫度與聲音不是力的三要素喔！回想推門實驗和彈簧測力台裡改變的三個關鍵！',
        misconceptionTag: 'sci4b_u1_force_direction',
      },
      {
        id: 'opt-d',
        label: '只有力的大小最重要，方向和作用點不影響',
        sublabel: '只需記一個要素就夠了',
        isCorrect: false,
        wrongHint: '推錯方向或推在門軸旁，即使花很大力氣也達不到想要的效果喔！三要素都要看！',
        misconceptionTag: 'sci4b_u1_application_point',
      },
    ],
    successFeedback: '滿分總結！「大小、方向、作用點」就是力的三要素，記住這三項就能精準操控機甲！',
  },
];

export function generateScience4bU1Stage2Round(
  options: Science4bU1RoundOptions = {}
): Science4bU1Stage2Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_science_u1_stage2',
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
 * 5. 關卡 3【海研號深海浮力實驗艙】（1-3 浮力與沉浮變形：14 題抽 5 題）
 * ========================================================================== */

export type Stage3VisualMode = 'clay_boat' | 'sub_spring_compare' | 'cargo_boat' | 'life_buoy' | 'sub_mystery_gauge';

export interface Science4bU1Stage3Question {
  id: string;
  signature: string;
  badgeLabel: string;
  prompt: string;
  scenario: string;
  visualMode: Stage3VisualMode;
  visualConfig: {
    airTicks?: number;
    waterTicks?: number | null; // null 代表隱藏數值避免破梗
    clayDefaultView?: 'ball' | 'boat';
    cargoCount?: number;
    caption: string;
  };
  options: Science4bU1ChoiceOption[];
  successFeedback: string;
}

const STAGE3_POOL: readonly Science4bU1Stage3Question[] = [
  {
    id: 'u1-s3-01',
    signature: 'u1-s3-clay-ball-to-boat',
    badgeLabel: '黏土變形浮沉',
    prompt: '實心油土球放進水槽會沉到水底，把這同一塊油土壓薄捏成空心小船再輕放水面，會看到什麼現象？',
    scenario: '海研號造船試驗：使用完全相同的一塊油土，從實心球改造成空心碗狀小船。',
    visualMode: 'clay_boat',
    visualConfig: {
      clayDefaultView: 'ball',
      caption: '操作下方觀察鈕，比較實心球與空心船在水槽中的表現',
    },
    options: [
      {
        id: 'opt-a',
        label: '空心小船能穩穩浮在水面上',
        sublabel: '改變形狀排開更多水，獲得更大浮力',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
      {
        id: 'opt-b',
        label: '不管捏成什麼形狀都一定沉到水底',
        sublabel: '油土材質永遠不可能浮起來',
        isCorrect: false,
        wrongHint: '鋼鐵做的輪船都能浮在海上喔！把實心油土捏成空心碗狀能排開更多水，再想想會怎樣？',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
      {
        id: 'opt-c',
        label: '會先沉到水底，過一小時才自己融化浮起來',
        sublabel: '油土會溶在水裡變輕',
        isCorrect: false,
        wrongHint: '油土不溶於水，只要船舷做高不進水，輕放水面時立刻就能見到結果喔！',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
      {
        id: 'opt-d',
        label: '空心小船會像磁鐵一樣被吸在水槽壁上',
        sublabel: '浮沉是由磁力決定的',
        isCorrect: false,
        wrongHint: '油土沒有磁性，讓船形油土改變浮沉狀態的關鍵是水的向上浮力喔！',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
    ],
    successFeedback: '造船成功！把實心油土捏成空心小船，就能排開更多水得到更大的向上浮力，穩穩浮在水面！',
  },
  {
    id: 'u1-s3-02',
    signature: 'u1-s3-sub-spring-shorter',
    badgeLabel: '水中彈簧變短',
    prompt: '潛艇砝碼掛在彈簧秤上，在空氣中伸長 6 格，整顆浸入水中後縮短成 4 格，伸長量變短的原因是？',
    scenario: '深海浮力艙量測：同一顆砝碼在空氣中與完全浸入水中時，彈簧讀數明顯不同。',
    visualMode: 'sub_spring_compare',
    visualConfig: {
      airTicks: 6,
      waterTicks: 4,
      caption: '空氣中伸長 6 格 vs 浸入水中伸長 4 格',
    },
    options: [
      {
        id: 'opt-a',
        label: '水給砝碼一個向上的浮力，分擔了一部分重量',
        sublabel: '向下的拉力變小，所以彈簧縮短了',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-b',
        label: '金屬砝碼碰到水立刻溶化變輕了',
        sublabel: '砝碼的金屬少了一塊',
        isCorrect: false,
        wrongHint: '金屬砝碼撈出水面擦乾後又會變回 6 格喔！它沒有溶化，想想是誰在水中把它往上托？',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-c',
        label: '彈簧秤碰到水蒸氣突然壞掉了',
        sublabel: '水中讀數變小只是故障',
        isCorrect: false,
        wrongHint: '彈簧秤並沒壞，這正是證明「水對浸入其中的物體會產生向上托舉力量」的經典實驗喔！',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-d',
        label: '水給砝碼一個向下的吸力',
        sublabel: '向下吸力會讓彈簧縮短',
        isCorrect: false,
        wrongHint: '如果水往下拉，彈簧應該被拉得更長才對喔！彈簧縮短代表有一股「向上」的力幫忙托住了！',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
    ],
    successFeedback: '解密成功！彈簧在水中變短，正是因為水給了砝碼向上的浮力，幫彈簧分擔了一部分重量！',
  },
  {
    id: 'u1-s3-03',
    signature: 'u1-s3-sunk-stone-buoyancy',
    badgeLabel: '破除沉體迷思',
    prompt: '一顆小石頭放進水槽後直接沉到水底，這顆沉在水底的石頭到底有沒有受到水的浮力？',
    scenario: '深海迷思檢驗站：觀察沉在水槽最底部的石頭，判斷水對它有沒有浮力作用。',
    visualMode: 'sub_spring_compare',
    visualConfig: {
      airTicks: 6,
      waterTicks: 4,
      caption: '對照實驗：沉體在水中會讓彈簧伸長量變短',
    },
    options: [
      {
        id: 'opt-a',
        label: '有受到向上的浮力，只是石頭重量大於浮力',
        sublabel: '無論浮體或沉體，在水中都會受到浮力',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-b',
        label: '完全沒有受到浮力，不然它應該浮在水面',
        sublabel: '只有浮起來的東西才有浮力',
        isCorrect: false,
        wrongHint: '回想把重砝碼掛在彈簧下浸入水中的實驗：彈簧讀數明明變短了，這代表水有沒有往上托呢？',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-c',
        label: '石頭只有在剛碰到水面那一秒有浮力，沉底就消失',
        sublabel: '沉到水底後浮力就變成零',
        isCorrect: false,
        wrongHint: '只要物體浸在水中，周圍的水就會持續給它向上的浮力，不會沉到底部就消失喔！',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-d',
        label: '水給石頭的是向下的推力，不是向上的浮力',
        sublabel: '浮力只在空氣裡出現',
        isCorrect: false,
        wrongHint: '水的浮力方向永遠是向上的喔！石頭沉下去是因為本身重量比浮力大！',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
    ],
    successFeedback: '成功破除大迷思！浮體和沉體在水中都有向上的浮力，石頭沉底只是因為自身重量大於浮力！',
  },
  {
    id: 'u1-s3-04',
    signature: 'u1-s3-clay-weight-same',
    badgeLabel: '重量與形狀迷思',
    prompt: '把原本沉水底的油土球捏成浮在水面的空心小船（沒有撕掉任何油土），關於油土重量哪句正確？',
    scenario: '海研船體秤重檢查：同一塊油土在變形前、後完全沒有增減材料。',
    visualMode: 'clay_boat',
    visualConfig: {
      clayDefaultView: 'boat',
      caption: '同一塊油土改變外型前後的重量比較',
    },
    options: [
      {
        id: 'opt-a',
        label: '油土重量沒有變輕，是空心船形排開更多水讓浮力變大',
        sublabel: '變形不改重量，但能增大所受浮力',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
      {
        id: 'opt-b',
        label: '捏成薄薄小船後，油土重量變輕了一大半',
        sublabel: '變薄就會讓原本的油土變輕',
        isCorrect: false,
        wrongHint: '沒有撕掉也沒有拿走任何一丁點油土，原本多重現在就還是多重喔！想想讓它浮起來的真正原因！',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
      {
        id: 'opt-c',
        label: '油土捏成船後重量變重了，所以浮起來',
        sublabel: '越重的物體越容易浮起',
        isCorrect: false,
        wrongHint: '油土材料沒有變多不會變重，而且單純變重也不會比較容易浮起來喔！',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
      {
        id: 'opt-d',
        label: '是因為水溫升高讓油土自己飄起來',
        sublabel: '跟船的空心形狀沒有關係',
        isCorrect: false,
        wrongHint: '在同一盆常溫清水裡，只改變油土的形狀就能從沉變浮，關鍵就在空心船形排開更多水喔！',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
    ],
    successFeedback: '觀念無懈可擊！同一塊油土重量完全沒變，是空心船形排開更多水、獲得更大浮力才浮起！',
  },
  {
    id: 'u1-s3-05',
    signature: 'u1-s3-best-boat-shape',
    badgeLabel: '造船形狀設計',
    prompt: '海研號舉辦黏土船載物賽，同樣一塊油土捏成下列哪種船形，最容易浮穩並載下較多小積木？',
    scenario: '深海補給船設計圖：比較四種不同外形的油土船結構。',
    visualMode: 'cargo_boat',
    visualConfig: {
      cargoCount: 3,
      caption: '觀察船底寬度、船舷高度與內部空心空間',
    },
    options: [
      {
        id: 'opt-a',
        label: '底部寬平、船舷夠高且內部完整空心的碗船',
        sublabel: '能排開較多水且不易翻覆進水',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
      {
        id: 'opt-b',
        label: '揉成密實的實心長條棍子',
        sublabel: '沒有空心空間也能排開最多水',
        isCorrect: false,
        wrongHint: '實心油土無法創造空心空間來排開更多水，放進水裡很快就會沉下去喔！',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
      {
        id: 'opt-c',
        label: '船底戳了好幾個大洞讓水流進來',
        sublabel: '破洞可以減輕船身重量',
        isCorrect: false,
        wrongHint: '船底破洞會讓水迅速灌進船艙，空氣空間沒了船就會馬上沉下去喔！',
        misconceptionTag: 'sci4b_u1_buoyancy_application',
      },
      {
        id: 'opt-d',
        label: '把船壓成薄薄一張沒有翹起船邊的平面片',
        sublabel: '沒有船舷也完全不會進水',
        isCorrect: false,
        wrongHint: '沒有向上立起的船舷，放上小積木一壓低水面，水就會從邊緣湧進來讓它下沉喔！',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
    ],
    successFeedback: '滿分造船師！底部寬平又穩、船舷夠高防進水、內部空心排開更多水，載重表現最亮眼！',
  },
  {
    id: 'u1-s3-06',
    signature: 'u1-s3-gradual-submerge',
    badgeLabel: '入水深度觀察',
    prompt: '把掛在彈簧秤下的潛艇砝碼緩緩降入水中，從「剛碰水面」到「整顆浸入水中」，彈簧伸長量會如何變化？',
    scenario: '海研號吊放操作：觀察砝碼慢慢浸入水中過程中，上方彈簧刻度的連續變化。',
    visualMode: 'sub_spring_compare',
    visualConfig: {
      airTicks: 6,
      waterTicks: 4,
      caption: '砝碼浸入水中的部分越來越多時觀察刻度變化',
    },
    options: [
      {
        id: 'opt-a',
        label: '隨著浸入水中的部分變多，彈簧伸長量越來越短',
        sublabel: '排開的水變多，向上浮力跟著變大',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-b',
        label: '浸入水中越多，彈簧被拉得越來越長',
        sublabel: '水會把砝碼越拉越重',
        isCorrect: false,
        wrongHint: '水是給物體「向上」的浮力喔！浸入水中越多、得到的向上托力越大，彈簧反而會怎樣呢？',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-c',
        label: '從頭到尾彈簧長度都紋絲不動',
        sublabel: '進水前後讀數完全相同',
        isCorrect: false,
        wrongHint: '進入水中後有了水的浮力幫忙托住一部分重量，彈簧的伸長格數一定會出現變化喔！',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-d',
        label: '剛碰水面時縮到 0 格，整顆入水後又拉回原長',
        sublabel: '完全浸入反而沒有浮力',
        isCorrect: false,
        wrongHint: '整顆浸入水中時排開的水比剛碰水面時更多，所以受到的浮力更大、彈簧會更短喔！',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
    ],
    successFeedback: '觀察精準！砝碼浸入水中的部分越多，排開的水越多、浮力越大，所以彈簧伸長量會越來越短！',
  },
  {
    id: 'u1-s3-07',
    signature: 'u1-s3-life-vest-app',
    badgeLabel: '生活浮力應用',
    prompt: '海研隊出航前必須穿好救生衣並備妥浮板，這些安全裝備最主要是運用哪一種科學原理？',
    scenario: '海研號出航安全裝備檢查：救生衣、救生圈、浮板與探測浮標整齊列隊。',
    visualMode: 'life_buoy',
    visualConfig: {
      caption: '救生衣、浮板與海研浮標在水面漂浮運作',
    },
    options: [
      {
        id: 'opt-a',
        label: '運用水的向上浮力，幫助人與裝備浮在水面',
        sublabel: '充氣或輕質泡棉能獲得足夠向上托力',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_buoyancy_application',
      },
      {
        id: 'opt-b',
        label: '運用磁鐵超距力把人吸往天空',
        sublabel: '海面有磁力相斥',
        isCorrect: false,
        wrongHint: '救生衣與浮板裡裝的是輕質泡棉或空氣，沒有磁鐵喔！想想在水裡把人托住的是哪種力？',
        misconceptionTag: 'sci4b_u1_buoyancy_application',
      },
      {
        id: 'opt-c',
        label: '運用不可恢復形變讓衣服變得像石頭一樣重',
        sublabel: '變重才能保持浮在水面',
        isCorrect: false,
        wrongHint: '如果裝備變得像石頭一樣重反而會往下沉喔！救生衣是靠水的浮力來保護安全的！',
        misconceptionTag: 'sci4b_u1_buoyancy_application',
      },
      {
        id: 'opt-d',
        label: '運用摩擦力讓海水完全靜止不動',
        sublabel: '靠摩擦擋住下沉',
        isCorrect: false,
        wrongHint: '讓救生衣和浮板浮在水面上支撐身體的，是水給予的向上浮力喔！',
        misconceptionTag: 'sci4b_u1_buoyancy_application',
      },
    ],
    successFeedback: '出航安全過關！救生衣、浮板、游泳圈和探測浮標都是生活中最實用的浮力好幫手！',
  },
  {
    id: 'u1-s3-08',
    signature: 'u1-s3-buoyancy-direction',
    badgeLabel: '浮力的方向',
    prompt: '黃色迷你海研艇穩穩浮在水槽水面時，水施加在海研艇上的「浮力」朝哪一個方向？',
    scenario: '海研艇水面懸停觀測：船身靜靜浮在透明實驗水槽表面。',
    visualMode: 'life_buoy',
    visualConfig: {
      caption: '觀察水對漂浮船身施加浮力的方向',
    },
    options: [
      {
        id: 'opt-a',
        label: '向上（把海研艇往上托住）',
        sublabel: '與地球向下吸引的方向相反',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-b',
        label: '向下（把海研艇拉往水槽底部）',
        sublabel: '和地球引力同一方向',
        isCorrect: false,
        wrongHint: '如果水的浮力也是向下拉，那船就被拉沉了喔！能托住船身不沉的力應該朝哪個方向？',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-c',
        label: '只朝右邊水平推動',
        sublabel: '浮力總是往側面吹',
        isCorrect: false,
        wrongHint: '沒有水流或風吹時，靜止的水只會給物體一個往上托的力，不是水平往旁邊推喔！',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-d',
        label: '浮力沒有方向，四面八方都隨機亂跑',
        sublabel: '水無法提供穩定托力',
        isCorrect: false,
        wrongHint: '把浮球壓進水底再放手，它每次都會垂直往上衝出水面，這正顯示浮力有固定的方向喔！',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
    ],
    successFeedback: '答對了！水的浮力永遠是向上的，就像一雙溫柔的大手把船穩穩托在水面上！',
  },
  {
    id: 'u1-s3-09',
    signature: 'u1-s3-boat-back-to-ball',
    badgeLabel: '可逆沉浮驗證',
    prompt: '把正浮在水面上的空心黏土船撈起來，重新搓成密實的實心圓球再放回同一盆水，會發生什麼事？',
    scenario: '雙向驗證試驗：檢驗形狀改變對同一塊黏土沉浮狀態的影響。',
    visualMode: 'clay_boat',
    visualConfig: {
      clayDefaultView: 'boat',
      caption: '將原本浮起的空心船重新搓成實心球放回水槽',
    },
    options: [
      {
        id: 'opt-a',
        label: '實心球排開的水變少、浮力變小，又會沉到水底',
        sublabel: '失去空心船形就無法得到足夠浮力',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
      {
        id: 'opt-b',
        label: '因為它剛剛浮過了，變回實心球還是會繼續浮著',
        sublabel: '黏土會記住浮起來的感覺',
        isCorrect: false,
        wrongHint: '黏土不會記憶喔！搓回實心球後空心空間沒了、能排開的水變少，浮力跟著變小會怎樣呢？',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
      {
        id: 'opt-c',
        label: '實心球會一半浮在空中、一半貼在水面',
        sublabel: '失去地球引力作用',
        isCorrect: false,
        wrongHint: '地球引力一直都在，當實心球受到的浮力小於自身重量時，它會往哪裡移動呢？',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
      {
        id: 'opt-d',
        label: '搓成球會讓黏土突然消失不見',
        sublabel: '改變形狀會讓油土蒸發',
        isCorrect: false,
        wrongHint: '重新搓成球只是把形狀改回來，油土還是一模一樣那塊，只是沉浮狀態又變回去了喔！',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
    ],
    successFeedback: '雙向驗證大成功！船形能排開多水就浮、搓回實心球排開水少就沉，科學規律超清楚！',
  },
  {
    id: 'u1-s3-10',
    signature: 'u1-s3-cargo-waterline',
    badgeLabel: '載重與吃水線',
    prompt: '在浮於水面的黏土小船中，依序輕輕放入 1 顆、2 顆、3 顆小積木（尚未進水），船身會有什麼變化？',
    scenario: '海研補給船裝載觀測：每加放 1 顆相同小積木，觀察船身在水面的高低位置。',
    visualMode: 'cargo_boat',
    visualConfig: {
      cargoCount: 2,
      caption: '逐顆放入小積木時觀察船身吃水線變化',
    },
    options: [
      {
        id: 'opt-a',
        label: '船身會慢慢往下沉一些，排開更多水來支撐變重的船',
        sublabel: '裝越多貨吃水越深，但未進水前仍浮著',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_buoyancy_application',
      },
      {
        id: 'opt-b',
        label: '船身會越裝越往上浮出水面',
        sublabel: '加了積木反而變得更輕',
        isCorrect: false,
        wrongHint: '放進積木後整艘船變重了，需要把船身再往水裡壓深一點、排開更多水才能托住喔！',
        misconceptionTag: 'sci4b_u1_buoyancy_application',
      },
      {
        id: 'opt-c',
        label: '無論放幾顆積木，船身在水面的高度都不會變',
        sublabel: '裝貨不影響船身吃水位置',
        isCorrect: false,
        wrongHint: '仔細想想滿載貨物的大貨輪和空船的吃水線一樣高嗎？船變重時船身會往下沉一點喔！',
        misconceptionTag: 'sci4b_u1_buoyancy_application',
      },
      {
        id: 'opt-d',
        label: '放第 1 顆積木時浮力就完全消失了',
        sublabel: '載重會消滅水的浮力',
        isCorrect: false,
        wrongHint: '船還浮在水面上就表示浮力一直在運作，而且船身吃水變深反而獲得更大的浮力來支撐重量喔！',
        misconceptionTag: 'sci4b_u1_buoyancy_application',
      },
    ],
    successFeedback: '航海觀察家就是你！船變重後會下沉一點、排開更多水來換取更大的向上浮力！',
  },
  {
    id: 'u1-s3-11',
    signature: 'u1-s3-boat-flooded',
    badgeLabel: '進水與沉沒原因',
    prompt: '如果繼續加放太多小積木，導致水槽的水漫過船舷並灌滿黏土船內部，接下來會發生什麼事？',
    scenario: '海研船超載警示測試：船舷被壓低到水面以下，水流瞬間湧入空心船艙。',
    visualMode: 'cargo_boat',
    visualConfig: {
      cargoCount: 4,
      caption: '超載使船舷低於水面而進水',
    },
    options: [
      {
        id: 'opt-a',
        label: '失去空心空間且整體太重，小船就會沉入水底',
        sublabel: '重量大於水能提供的最大浮力',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_buoyancy_application',
      },
      {
        id: 'opt-b',
        label: '船艙灌滿水後變得更穩，能多載十倍積木',
        sublabel: '進水有助於增加浮力',
        isCorrect: false,
        wrongHint: '空心船就是靠內部裝空氣來排開水的，一旦灌滿水就不再空心，整體太重反而會怎樣呢？',
        misconceptionTag: 'sci4b_u1_buoyancy_application',
      },
      {
        id: 'opt-c',
        label: '小船會彈跳到空中飛離水槽',
        sublabel: '超載會把船往上彈射',
        isCorrect: false,
        wrongHint: '載得越重向下拉的重量越大，水灌進船艙後可不會往上飛，而是會往下沉喔！',
        misconceptionTag: 'sci4b_u1_buoyancy_application',
      },
      {
        id: 'opt-d',
        label: '水會自動倒流出去，永遠不可能沉船',
        sublabel: '黏土船不會進水沉沒',
        isCorrect: false,
        wrongHint: '只要船舷低於水面，水就會一直湧進船裡直到整艘船沉底，所以船隻絕不能超載喔！',
        misconceptionTag: 'sci4b_u1_buoyancy_application',
      },
    ],
    successFeedback: '安全觀念滿分！船艙進水後失去空心空間、總重量超過浮力就會沉沒，這也是船隻畫載重線的原因！',
  },
  {
    id: 'u1-s3-12',
    signature: 'u1-s3-steel-ship-vs-nail',
    badgeLabel: '鋼鐵大船原理',
    prompt: '實心小鐵釘放進水裡立刻沉底，但用鋼鐵打造的巨大海研母艦卻能浮在海上，最關鍵的原因是？',
    scenario: '造船塢結構解密：把小小實心鐵釘和大型空心鋼鐵船身放在一起比較。',
    visualMode: 'life_buoy',
    visualConfig: {
      caption: '小小實心鐵釘沉底 vs 空心鋼鐵船身漂浮',
    },
    options: [
      {
        id: 'opt-a',
        label: '船身做成巨大空心結構，能排開大量海水獲得很大浮力',
        sublabel: '和實心黏土球捏成空心小船的原理相通',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
      {
        id: 'opt-b',
        label: '因為這艘大船其實是用紙板做的，一點鋼鐵都沒有',
        sublabel: '鋼鐵絕不可能浮在水上',
        isCorrect: false,
        wrongHint: '大貨輪和海研艦確實是堅固鋼鐵打造的，回想油土球變空心小船的祕密再選一次！',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
      {
        id: 'opt-c',
        label: '大海底部裝了強力磁鐵把船推在海面',
        sublabel: '靠磁力相斥浮起來',
        isCorrect: false,
        wrongHint: '大海裡沒有磁鐵把船推上來，讓大船穩穩浮起的是空心船身排開大量海水得到的浮力喔！',
        misconceptionTag: 'sci4b_u1_clay_shape_buoyancy',
      },
      {
        id: 'opt-d',
        label: '實心鐵釘沒有受到浮力，只有大船才有浮力',
        sublabel: '小東西在水中完全沒有浮力',
        isCorrect: false,
        wrongHint: '鐵釘浸在水中其實也受到浮力，只是排開的水太少、浮力小於鐵釘重量才沉底喔！',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
    ],
    successFeedback: '融會貫通！就像黏土球捏成空心船一樣，鋼鐵船靠空心船體排開大量海水，就能獲得足夠浮力！',
  },
  {
    id: 'u1-s3-13',
    signature: 'u1-s3-air-ball-pop',
    badgeLabel: '浮球彈出水面',
    prompt: '海研員用手把充飽氣的橡膠浮球壓到水槽底部，一鬆開手浮球立刻向上衝出水面，為什麼？',
    scenario: '深水浮球釋放實驗：放開壓著浮球的手掌，浮球瞬間筆直浮升。',
    visualMode: 'life_buoy',
    visualConfig: {
      caption: '將充氣浮球壓入水底後鬆開手掌',
    },
    options: [
      {
        id: 'opt-a',
        label: '水對浮球向上的浮力大於浮球本身的重量',
        sublabel: '向上的托舉力勝過自身重量，推著浮球上升',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-b',
        label: '水底有彈簧自動把球彈出來',
        sublabel: '水槽底藏著彈射裝置',
        isCorrect: false,
        wrongHint: '水槽底是平坦光滑的玻璃，沒有彈簧喔！想想是誰在水中給了浮球一股往上的力？',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-c',
        label: '地球引力突然消失不見了',
        sublabel: '浮球不受地球吸引',
        isCorrect: false,
        wrongHint: '地球引力一直都在，只是水給充氣浮球的「向上浮力」比浮球本身重量大得多喔！',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-d',
        label: '浮球受到的是向下的浮力',
        sublabel: '向下力量讓球往上升',
        isCorrect: false,
        wrongHint: '往上的運動代表推著它走的力是「向上」的，浮力的方向永遠向上喔！',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
    ],
    successFeedback: '推理解答完美！充氣浮球輕又排開不少水，向上的浮力遠大於本身重量，一放手就向上衝出水面！',
  },
  {
    id: 'u1-s3-14',
    signature: 'u1-s3-predict-water-ticks',
    badgeLabel: '水中刻度預測',
    prompt: '把一塊岩石標本掛在彈簧秤上，在空氣中測得伸長 5 格；若整塊完全浸入水中（未碰槽底），彈簧伸長量最可能是？',
    scenario: '深海標本量測預測：先記下空氣中 5 格，再推估整塊浸入水中後的合理刻度。',
    visualMode: 'sub_mystery_gauge',
    visualConfig: {
      airTicks: 5,
      waterTicks: null,
      caption: '空氣中伸長 5 格 ➔ 完全浸入水中（未碰底）會變幾格？',
    },
    options: [
      {
        id: 'opt-a',
        label: '伸長 3 格（比 5 格短）',
        sublabel: '受到向上浮力分擔重量，伸長量變小',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-b',
        label: '伸長 7 格（比 5 格長）',
        sublabel: '進水後會拉得更長',
        isCorrect: false,
        wrongHint: '浸入水中會受到「向上」的浮力幫忙托住一部分重量，彈簧的伸長格數應該變短還是變長呢？',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-c',
        label: '剛好還是 5 格（完全不變）',
        sublabel: '岩石在水中沒有受到浮力',
        isCorrect: false,
        wrongHint: '岩石雖然會下沉，但浸入水中一樣會受到水的向上浮力喔！所以讀數不會停在 5 格！',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
      {
        id: 'opt-d',
        label: '伸長 10 格（變成兩倍長）',
        sublabel: '水會讓岩石重量翻倍',
        isCorrect: false,
        wrongHint: '水不會讓岩石變兩倍重，相反地，水的浮力會往上托住岩石讓彈簧變得更短喔！',
        misconceptionTag: 'sci4b_u1_sunk_still_has_buoyancy',
      },
    ],
    successFeedback: '預測神準！岩石浸入水中受到向上浮力分擔部分重量，彈簧伸長量一定會比空氣中的 5 格更短！',
  },
];

export function generateScience4bU1Stage3Round(
  options: Science4bU1RoundOptions = {}
): Science4bU1Stage3Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_science_u1_stage3',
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
 * 6. 關卡 4【整備塢對照實驗抓蟲室】（pe-Ⅱ-1 單一變因：14 題抽 5 題）
 * ========================================================================== */

export interface FairTestRowSpec {
  factorLabel: string;
  groupA: string;
  groupB: string;
}

export interface Science4bU1Stage4Question {
  id: string;
  signature: string;
  badgeLabel: string;
  experimentGoal: string;
  prompt: string;
  rows: readonly [FairTestRowSpec, FairTestRowSpec, FairTestRowSpec];
  options: Science4bU1ChoiceOption[];
  successFeedback: string;
}

const STAGE4_POOL: readonly Science4bU1Stage4Question[] = [
  {
    id: 'u1-s4-01',
    signature: 'u1-s4-spring-thickness-bug',
    badgeLabel: '找出不公平漏洞',
    experimentGoal: '想測試：「砝碼個數越多，彈簧會不會伸長越多？」',
    prompt: '檢查甲、乙兩組實驗設計，哪一個地方出了問題、讓實驗變得不公平？',
    rows: [
      { factorLabel: '使用彈簧', groupA: '細彈簧', groupB: '粗彈簧' },
      { factorLabel: '掛上砝碼', groupA: '1 個相同砝碼', groupB: '2 個相同砝碼' },
      { factorLabel: '刻度尺位置', groupA: '對齊 0 刻度', groupB: '對齊 0 刻度' },
    ],
    options: [
      {
        id: 'opt-a',
        label: '兩組換了不同粗細的彈簧，應該用完全相同的彈簧',
        sublabel: '除了砝碼個數，其餘條件須保持相同',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-b',
        label: '兩組砝碼個數不同，應該都掛 1 個砝碼才對',
        sublabel: '把想測試的條件改成一樣',
        isCorrect: false,
        wrongHint: '這次實驗就是想比較「砝碼個數」的影響，所以砝碼個數本來就要不同，應該抓的是偷偷跟著變的另一項喔！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-c',
        label: '兩組刻度尺都對齊 0 刻度太重複了，應該錯開',
        sublabel: '量測起點應該不同',
        isCorrect: false,
        wrongHint: '量測工具都從 0 刻度開始才公平準確！再比對甲乙兩組哪一項不該改卻改了！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-d',
        label: '完全沒有問題，這是一組很公平的單一變因實驗',
        sublabel: '一次改兩項不影響結果',
        isCorrect: false,
        wrongHint: '數數看甲、乙兩組有幾項條件不同？如果同時改了兩項，就分不清是砝碼還是彈簧造成的喔！',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
    ],
    successFeedback: '抓蟲成功！要測砝碼個數的影響，就只能改變砝碼個數，兩組必須用同一款彈簧才公平！',
  },
  {
    id: 'u1-s4-02',
    signature: 'u1-s4-clay-shape-manipulated',
    badgeLabel: '鎖定操縱變因',
    experimentGoal: '想測試：「改變油土形狀，會不會影響油土的浮沉？」',
    prompt: '這組公平對照實驗中，唯一刻意改變的條件（操縱變因）是哪一項？',
    rows: [
      { factorLabel: '油土重量', groupA: '同一份 40 克油土', groupB: '同一份 40 克油土' },
      { factorLabel: '油土形狀', groupA: '實心圓球', groupB: '空心碗狀小船' },
      { factorLabel: '水槽液體', groupA: '同盆常溫清水', groupB: '同盆常溫清水' },
    ],
    options: [
      {
        id: 'opt-a',
        label: '油土的形狀（實心球 vs 空心小船）',
        sublabel: '兩組唯一不同的測試條件',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-b',
        label: '油土的重量（都是 40 克）',
        sublabel: '保持不變的條件',
        isCorrect: false,
        wrongHint: '兩組油土重量完全一樣，這是保持相同的控制變因喔！看看表裡哪一列甲乙兩組不同？',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-c',
        label: '水槽裡裝的液體（都是清水）',
        sublabel: '兩組用同一盆水',
        isCorrect: false,
        wrongHint: '兩組都放進同一盆常溫清水，沒有改變喔！找找唯一故意設計成不同的那一項！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-d',
        label: '實驗室的天花板燈光顏色',
        sublabel: '跟表格無關的條件',
        isCorrect: false,
        wrongHint: '對照實驗表格裡已經清楚列出三項條件，找出唯一在甲、乙兩組不一樣的那一列！',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
    ],
    successFeedback: '鎖定精準！唯一改變的「油土形狀」就是這場公平實驗的操縱變因！',
  },
  {
    id: 'u1-s4-03',
    signature: 'u1-s4-clay-weight-bug',
    badgeLabel: '找出不公平漏洞',
    experimentGoal: '想測試：「改變油土形狀能不能讓沉體浮起來？」',
    prompt: '整備員把兩組條件記錄在表格上，請問哪個控制變因沒有保持相同？',
    rows: [
      { factorLabel: '油土重量', groupA: '大塊 60 克油土', groupB: '小塊 25 克油土' },
      { factorLabel: '油土形狀', groupA: '實心圓球', groupB: '空心碗狀小船' },
      { factorLabel: '水槽液體', groupA: '常溫清水', groupB: '常溫清水' },
    ],
    options: [
      {
        id: 'opt-a',
        label: '兩組油土重量不同，應該準備相同重量的油土',
        sublabel: '否則會分不清是變輕還是變形的效果',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-b',
        label: '兩組都用常溫清水，應該改成一盆清水一盆鹽水',
        sublabel: '再多改一項液體條件',
        isCorrect: false,
        wrongHint: '千萬別再多改條件喔！對照實驗只能有一項不同，液體保持相同才是對的！',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-c',
        label: '應該把兩組全部都揉成實心圓球',
        sublabel: '連油土形狀都不改',
        isCorrect: false,
        wrongHint: '我們就是要測試「改變形狀」的效果，所以形狀必須不同，要修正的是不該變動的重量喔！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-d',
        label: '大塊變小塊剛好可以測試形狀，完全公平',
        sublabel: '重量不用保持相同',
        isCorrect: false,
        wrongHint: '如果把油土拿掉一大半才捏成船，別人會懷疑是因為變輕才浮起來，而不是形狀改變喔！',
        misconceptionTag: 'sci4b_u1_fair_conclusion',
      },
    ],
    successFeedback: '品管滿分！一定要用「相同重量」的油土來比較實心球與空心船，才能證明是形狀改變帶來的浮力！',
  },
  {
    id: 'u1-s4-04',
    signature: 'u1-s4-cargo-bead-bug',
    badgeLabel: '找出不公平漏洞',
    experimentGoal: '想測試：「寬底船與窄底船哪一艘能載最多貨物？」',
    prompt: '比對甲、乙兩組載重測試紀錄，哪一項設計破壞了公平性？',
    rows: [
      { factorLabel: '船身造型', groupA: '寬底平碗船（同重油土）', groupB: '窄底尖頭船（同重油土）' },
      { factorLabel: '裝載貨物', groupA: '重玻璃彈珠', groupB: '輕塑膠小珠' },
      { factorLabel: '水槽液體', groupA: '同盆清水', groupB: '同盆清水' },
    ],
    options: [
      {
        id: 'opt-a',
        label: '兩組放進船裡的貨物重量不同，應改用完全相同的積木或彈珠',
        sublabel: '載重測試必須使用同規格計數貨物',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-b',
        label: '兩組船身造型不同，應該捏成一模一樣的船',
        sublabel: '不能改變船身造型',
        isCorrect: false,
        wrongHint: '我們就是要比較「寬底船」和「窄底船」誰載得多，船身造型正是唯一應該改變的操縱變因喔！',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-c',
        label: '兩組油土重量相同，應該讓寬底船多加一倍油土',
        sublabel: '兩組油土不用一樣重',
        isCorrect: false,
        wrongHint: '油土總重保持相同才能公平比較造型好壞喔！檢查看看「裝載貨物」那一列！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-d',
        label: '只要比誰裝的「顆數」多就很公平，不用管珠子輕重',
        sublabel: '塑膠珠和玻璃珠每顆算 1 分很公平',
        isCorrect: false,
        wrongHint: '輕塑膠珠比玻璃彈珠輕很多，就算放了比較多顆，也不代表船的載重能力真的比較強喔！',
        misconceptionTag: 'sci4b_u1_fair_conclusion',
      },
    ],
    successFeedback: '火眼金睛！比較載重能力時，放進兩艘船的貨物必須每顆都完全相同，比顆數才公平！',
  },
  {
    id: 'u1-s4-05',
    signature: 'u1-s4-door-fair-check',
    badgeLabel: '確認公平實驗',
    experimentGoal: '想測試：「推門的作用點離門軸遠近，會不會影響省力程度？」',
    prompt: '檢查這張整備塢艙門實驗計畫表，下列哪一個評價最正確？',
    rows: [
      { factorLabel: '測試艙門', groupA: '1 號整備艙門', groupB: '1 號整備艙門' },
      { factorLabel: '施力方向', groupA: '垂直門面向內推', groupB: '垂直門面向內推' },
      { factorLabel: '施力位置', groupA: '靠近門軸處', groupB: '遠離門軸門把處' },
    ],
    options: [
      {
        id: 'opt-a',
        label: '這是公平的對照實驗，只改變「施力位置」這唯一變因',
        sublabel: '同一扇門且施力方向相同',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-b',
        label: '不公平，因為兩組施力位置不一樣',
        sublabel: '三項條件都要完全相同才公平',
        isCorrect: false,
        wrongHint: '如果連想測試的「施力位置」都一樣，就沒辦法比較靠近和遠離門軸的差別囉！',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-c',
        label: '不公平，應該把乙組換成另一扇更輕的木門',
        sublabel: '換不同門比較準確',
        isCorrect: false,
        wrongHint: '換成另一扇重量不同的門就會多出第二個變因，反而讓實驗不公平喔！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-d',
        label: '不公平，應該一次往內推、一次改成往外拉',
        sublabel: '方向不同才看得出差別',
        isCorrect: false,
        wrongHint: '同時改變位置又改變方向就變成改了兩項條件，保持同方向推門才是公平設計喔！',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
    ],
    successFeedback: '品管蓋章通過！只有「施力位置」不同，門片和方向都完全相同，是模範級的公平實驗！',
  },
  {
    id: 'u1-s4-06',
    signature: 'u1-s4-submerge-depth-control',
    badgeLabel: '找出控制變因',
    experimentGoal: '想測試：「砝碼一半浸入水中 vs 整顆浸入水中，彈簧伸長量有什麼不同？」',
    prompt: '為了讓這次浮力實驗保持公平，哪一組條件必須在兩次量測中「保持完全相同」？',
    rows: [
      { factorLabel: '測力彈簧與砝碼', groupA: '同一條彈簧 ＋ 同一顆砝碼', groupB: '同一條彈簧 ＋ 同一顆砝碼' },
      { factorLabel: '浸入水中程度', groupA: '砝碼一半浸入水中', groupB: '砝碼整顆浸入水中' },
      { factorLabel: '水槽液體', groupA: '同一盆常溫清水', groupB: '同一盆常溫清水' },
    ],
    options: [
      {
        id: 'opt-a',
        label: '使用同一條彈簧、同一顆砝碼與同一盆清水',
        sublabel: '只讓「浸入水中程度」不同',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-b',
        label: '兩次浸入水中的程度要保持完全相同',
        sublabel: '兩次都只浸一半',
        isCorrect: false,
        wrongHint: '實驗目的就是比較「一半入水」和「整顆入水」的差異，所以浸入程度必須不同，要固定的是其他條件喔！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-c',
        label: '甲組用輕塑膠球，乙組改換重金屬砝碼',
        sublabel: '兩次換不同物體比較明顯',
        isCorrect: false,
        wrongHint: '如果連物體本身都換掉，彈簧伸長量變化就分不清是重量不同還是入水深淺造成的喔！',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-d',
        label: '兩次換用不同規格的彈簧來量',
        sublabel: '彈簧不同不影響比較',
        isCorrect: false,
        wrongHint: '不同彈簧的軟硬程度不同，必須用同一條彈簧量測才公平喔！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
    ],
    successFeedback: '控制得剛剛好！固定同一條彈簧、同一顆砝碼和同一盆清水，就能清楚看出浸入越深浮力越大！',
  },
  {
    id: 'u1-s4-07',
    signature: 'u1-s4-magnet-distance-bug',
    badgeLabel: '找出不公平漏洞',
    experimentGoal: '想測試：「疊加 2 塊磁鐵吸力會不會比 1 塊磁鐵更強？」',
    prompt: '檢查這兩組磁鐵吸迴紋針的設計，哪一項漏洞讓結果不可信？',
    rows: [
      { factorLabel: '磁鐵數量', groupA: '1 塊圓形磁鐵', groupB: '2 塊相同圓形磁鐵疊合' },
      { factorLabel: '靠近距離', groupA: '緊貼迴紋針盒面', groupB: '懸空離盒面 5 公分' },
      { factorLabel: '迴紋針種類', groupA: '同款鐵製迴紋針', groupB: '同款鐵製迴紋針' },
    ],
    options: [
      {
        id: 'opt-a',
        label: '兩組磁鐵與迴紋針的距離不同，應該放在相同距離測試',
        sublabel: '距離遠近也會大大影響磁力作用',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-b',
        label: '兩組都用同款鐵製迴紋針，應該改換塑膠夾比較',
        sublabel: '迴紋針材質應該不同',
        isCorrect: false,
        wrongHint: '迴紋針材質保持相同才是公平做法（而且塑膠夾不會被磁鐵吸喔），再看看哪一列不該變卻變了！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-c',
        label: '兩組磁鐵數量不同，應該兩組都只用 1 塊',
        sublabel: '磁鐵數量必須一樣',
        isCorrect: false,
        wrongHint: '這次實驗就是要比較「1 塊」和「2 塊」磁鐵的吸力差異，數量不同是正確的操縱變因喔！',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-d',
        label: '磁力是超距力，距離遠近對吸起數量完全沒影響',
        sublabel: '離 5 公分和緊貼效果一樣',
        isCorrect: false,
        wrongHint: '雖然磁力能隔空作用，但距離越遠吸力會變弱很多，所以兩組必須保持相同距離才公平喔！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
    ],
    successFeedback: '一針見血！距離遠近會明顯影響吸引效果，比較磁鐵數量時一定要保持相同距離！',
  },
  {
    id: 'u1-s4-08',
    signature: 'u1-s4-elastic-force-bug',
    badgeLabel: '找出不公平漏洞',
    experimentGoal: '想測試：「海綿與油土這兩種材料，誰放手後容易恢復原狀？」',
    prompt: '整備員想公平比較兩種材料，請問下表哪個條件沒有控制好？',
    rows: [
      { factorLabel: '測試材料', groupA: '方塊軟海綿', groupB: '方塊油土' },
      { factorLabel: '施力方式', groupA: '食指輕輕點壓 1 秒', groupB: '拿大鐵塊重重壓扁' },
      { factorLabel: '觀察時機', groupA: '移開施力後立刻觀察', groupB: '移開施力後立刻觀察' },
    ],
    options: [
      {
        id: 'opt-a',
        label: '兩組施加的力大小差太多，應該用相同大小的方式下壓',
        sublabel: '比較不同材料時，施力條件要盡量一致',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-b',
        label: '兩組測試材料不同，應該兩組都放海綿',
        sublabel: '材料不能不同',
        isCorrect: false,
        wrongHint: '我們就是要比較「海綿」與「油土」的彈性差異，所以材料不同是必要的操縱變因喔！',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-c',
        label: '兩組都在移開施力後立刻觀察，時間太一致了',
        sublabel: '觀察時機應該錯開一小時',
        isCorrect: false,
        wrongHint: '觀察時機一致才能公平對照！找找表格裡除了材料之外，還有哪一項偷偷不同！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-d',
        label: '不用管施力大小，直接這樣壓就非常公平',
        sublabel: '輕壓與重壓沒有差別',
        isCorrect: false,
        wrongHint: '如果一邊只輕輕點一下、另一邊用大鐵塊猛壓，條件差太多就不夠公平嚴謹喔！',
        misconceptionTag: 'sci4b_u1_fair_conclusion',
      },
    ],
    successFeedback: '超專業的品管員！比較不同材料的形變反應時，也要用盡量相同的施力大小來測試！',
  },
  {
    id: 'u1-s4-09',
    signature: 'u1-s4-liquid-and-shape-bug',
    badgeLabel: '找出不公平漏洞',
    experimentGoal: '想測試：「油土形狀改變會不會影響浮沉？」',
    prompt: '海研員同時更動了表格裡的兩項條件，為什麼這樣做不公平？',
    rows: [
      { factorLabel: '油土重量', groupA: '50 克油土', groupB: '50 克油土' },
      { factorLabel: '油土形狀', groupA: '實心圓球', groupB: '空心碗狀小船' },
      { factorLabel: '水槽液體', groupA: '清水', groupB: '濃鹽水' },
    ],
    options: [
      {
        id: 'opt-a',
        label: '同時改變了「形狀」和「液體種類」，無法確定誰造成浮起',
        sublabel: '應把兩組都改成同一種水',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-b',
        label: '因為兩組油土重量都是 50 克太重了',
        sublabel: '重量相同導致不公平',
        isCorrect: false,
        wrongHint: '兩組都用 50 克油土是保持相同的優點喔！仔細看甲乙兩組有哪「兩列」同時不一樣了？',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-c',
        label: '只有把濃鹽水再換成油才會公平',
        sublabel: '換另一種不同液體就公平了',
        isCorrect: false,
        wrongHint: '不管換成什麼，只要兩組裝的液體不同就多了一個變因！兩組必須裝相同的液體才公平！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-d',
        label: '兩組條件改越多越好，實驗結果越豐富',
        sublabel: '一次改兩項最有效率',
        isCorrect: false,
        wrongHint: '科學對照實驗最忌諱一次改兩項以上，因為結果改變時會不知道功勞屬於哪一項喔！',
        misconceptionTag: 'sci4b_u1_fair_conclusion',
      },
    ],
    successFeedback: '完全說中要害！一次同時改形狀又改液體，就無法證明是形狀讓它浮起來的，兩組都要用清水才行！',
  },
  {
    id: 'u1-s4-10',
    signature: 'u1-s4-ramp-height-fair',
    badgeLabel: '鎖定操縱變因',
    experimentGoal: '想測試：「滑車從較高斜坡滑下，在水平道上會不會滑得更遠？」',
    prompt: '下表是一組設計完善的公平實驗，哪一項是唯一操縱變因？',
    rows: [
      { factorLabel: '使用滑車', groupA: '1 號整備滑車', groupB: '1 號整備滑車' },
      { factorLabel: '斜坡起點高度', groupA: '低起點（10 公分高）', groupB: '高起點（20 公分高）' },
      { factorLabel: '水平軌道表面', groupA: '光滑木板道', groupB: '光滑木板道' },
    ],
    options: [
      {
        id: 'opt-a',
        label: '斜坡起點高度（低起點 vs 高起點）',
        sublabel: '唯一在兩組刻意設計成不同的條件',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-b',
        label: '使用同一台 1 號整備滑車',
        sublabel: '兩組皆相同',
        isCorrect: false,
        wrongHint: '兩組用同一台滑車是保持相同的「控制變因」，操縱變因是表格中甲乙不同的那一列喔！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-c',
        label: '水平軌道的光滑木板道',
        sublabel: '兩組軌道相同',
        isCorrect: false,
        wrongHint: '兩組軌道完全一樣沒有改變喔！找找甲、乙兩組唯一不同的是哪一項？',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-d',
        label: '這組實驗沒有任何變因改變',
        sublabel: '甲乙兩組全部一樣',
        isCorrect: false,
        wrongHint: '再細讀表格第二列：甲組從 10 公分高出發，乙組從 20 公分高出發，這裡不同喔！',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
    ],
    successFeedback: '回答俐落！固定滑車和軌道，只改變「斜坡起點高度」，這就是標準單一變因實驗！',
  },
  {
    id: 'u1-s4-11',
    signature: 'u1-s4-surface-car-bug',
    badgeLabel: '找出不公平漏洞',
    experimentGoal: '想測試：「粗糙軌道與光滑軌道，哪一種會讓滾動滑車較快停下來？」',
    prompt: '檢查這組實驗表格，整備員不小心改到了哪一個不該改的條件？',
    rows: [
      { factorLabel: '測試滑車', groupA: '重型大滑車', groupB: '輕型小滑車' },
      { factorLabel: '起點斜坡高度', groupA: '相同高度自然滑下', groupB: '相同高度自然滑下' },
      { factorLabel: '軌道表面材質', groupA: '粗糙防滑墊道', groupB: '光滑塑膠道' },
    ],
    options: [
      {
        id: 'opt-a',
        label: '兩組換了不同滑車，應該用同一台滑車分別在兩條軌道測試',
        sublabel: '不能同時改變軌道材質與滑車大小',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-b',
        label: '兩組軌道表面材質不同，應該都用光滑塑膠道',
        sublabel: '軌道表面不能不同',
        isCorrect: false,
        wrongHint: '我們就是要比較粗糙軌道和光滑軌道的差別，所以軌道材質必須不同喔！看看另外兩列！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-c',
        label: '起點高度一樣不公平，應該一個推大力一個推小力',
        sublabel: '出發力道應該不同',
        isCorrect: false,
        wrongHint: '從相同高度自然滑下才能確保出發條件公平！找出表格裡偷偷變得不一樣的器材！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-d',
        label: '大滑車配粗糙道、小滑車配光滑道最公平',
        sublabel: '不需要用同一台滑車',
        isCorrect: false,
        wrongHint: '兩組一次改了滑車和軌道兩件事，滑行遠近不同時就無法確定是軌道還是滑車造成的喔！',
        misconceptionTag: 'sci4b_u1_fair_conclusion',
      },
    ],
    successFeedback: '抓蟲高手！要測軌道表面的影響，必須用「同一台滑車」從相同高度滑下才公平！',
  },
  {
    id: 'u1-s4-12',
    signature: 'u1-s4-wind-fan-control',
    badgeLabel: '找出控制變因',
    experimentGoal: '想測試：「風力強弱會不會影響紙風車轉動的快慢？」',
    prompt: '整備員將甲組開「弱風」、乙組開「強風」，為了保持公平，哪一項必須維持完全相同？',
    rows: [
      { factorLabel: '風扇風速', groupA: '弱風檔', groupB: '強風檔' },
      { factorLabel: '測試紙風車', groupA: '同一個紙風車', groupB: '同一個紙風車' },
      { factorLabel: '風扇與風車距離', groupA: '相距 30 公分', groupB: '相距 30 公分' },
    ],
    options: [
      {
        id: 'opt-a',
        label: '使用同一個紙風車，且與風扇保持相同距離（30 公分）',
        sublabel: '只讓「風扇風速」成為唯一變因',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-b',
        label: '把甲乙兩組風速都調成強風',
        sublabel: '風速也要保持相同',
        isCorrect: false,
        wrongHint: '如果兩組風速都一樣，就沒辦法比較「弱風」和「強風」的差別囉！要固定的是另外兩項！',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-c',
        label: '甲組用小風車近距離吹，乙組用大風車遠距離吹',
        sublabel: '大小與距離都可以隨便調整',
        isCorrect: false,
        wrongHint: '一次改掉風速、風車大小和距離三項條件，實驗就完全失去公平性了喔！',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-d',
        label: '不需要固定距離，只要打開電風扇就行',
        sublabel: '距離遠近不影響風力感受',
        isCorrect: false,
        wrongHint: '離電風扇越近風越強、越遠風越弱，所以兩組和風扇的距離一定要固定相同才公平！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
    ],
    successFeedback: '設計得超嚴謹！固定同一個風車與 30 公分距離，單純切換強弱風就能公平觀察結果！',
  },
  {
    id: 'u1-s4-13',
    signature: 'u1-s4-two-changes-conclusion',
    badgeLabel: '科學結論判讀',
    experimentGoal: '檢核實驗紀錄：「甲乙兩組同時改了兩項條件，乙組表現比甲組好！」',
    prompt: '看到這份同時改了「船形」與「油土重量」的實驗結果，科學上應該怎麼判斷？',
    rows: [
      { factorLabel: '船身形狀', groupA: '窄底淺船', groupB: '寬底高舷船' },
      { factorLabel: '油土重量', groupA: '30 克油土', groupB: '60 克油土' },
      { factorLabel: '水槽液體', groupA: '常溫清水', groupB: '常溫清水' },
    ],
    options: [
      {
        id: 'opt-a',
        label: '不能直接下結論，必須固定油土重量只改船形重做一次',
        sublabel: '一次改兩項無法確定真正原因',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_fair_conclusion',
      },
      {
        id: 'opt-b',
        label: '可以直接宣布一定是寬底船形比較厲害',
        sublabel: '油土多一倍不影響載重',
        isCorrect: false,
        wrongHint: '乙組用了 60 克油土可以做出更大的船，不一定只是形狀的功勞喔！這種實驗能直接下結論嗎？',
        misconceptionTag: 'sci4b_u1_fair_conclusion',
      },
      {
        id: 'opt-c',
        label: '只要再多改第三項條件（改用溫水）就能直接下結論',
        sublabel: '改越多項越能看出答案',
        isCorrect: false,
        wrongHint: '條件改越多越混亂！公平實驗應該減少變動，做到「只改變唯一一項條件」才對喔！',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-d',
        label: '可以直接宣布油土重量完全不重要',
        sublabel: '實驗已證明重量沒影響',
        isCorrect: false,
        wrongHint: '正因為兩項條件同時改了，我們既不能確定是船形、也不能確定是重量造成的，得重做公平實驗喔！',
        misconceptionTag: 'sci4b_u1_fair_conclusion',
      },
    ],
    successFeedback: '科學精神 100 分！遇到不公平的對照實驗，絕不倉促下結論，而是修正為單一變因重新驗證！',
  },
  {
    id: 'u1-s4-14',
    signature: 'u1-s4-compare-two-springs',
    badgeLabel: '設計公平實驗',
    experimentGoal: '想比較：「甲彈簧和乙彈簧，哪一條比較容易被拉長？」',
    prompt: '要設計這場公平比較實驗，下列哪一種規劃符合單一變因原則？',
    rows: [
      { factorLabel: '測試彈簧', groupA: '甲彈簧', groupB: '乙彈簧' },
      { factorLabel: '下方掛重', groupA: '相同重量的砝碼', groupB: '相同重量的砝碼' },
      { factorLabel: '量測方式', groupA: '記錄伸長格數', groupB: '記錄伸長格數' },
    ],
    options: [
      {
        id: 'opt-a',
        label: '只改變「彈簧種類」，兩條彈簧下方掛完全相同重量的砝碼',
        sublabel: '比對誰的伸長量較大就知道誰較容易拉長',
        isCorrect: true,
        wrongHint: '',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-b',
        label: '甲彈簧掛 1 個砝碼，乙彈簧掛 3 個砝碼',
        sublabel: '掛不同重量比較看得出差異',
        isCorrect: false,
        wrongHint: '如果乙彈簧掛了 3 倍重量，它拉得比較長到底是彈簧較軟還是掛太重呢？掛重必須一樣喔！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
      {
        id: 'opt-c',
        label: '兩條彈簧都換成同一條甲彈簧來掛相同砝碼',
        sublabel: '不要測試乙彈簧',
        isCorrect: false,
        wrongHint: '如果不掛乙彈簧，就沒辦法比較甲彈簧和乙彈簧誰比較容易拉長囉！',
        misconceptionTag: 'sci4b_u1_single_variable',
      },
      {
        id: 'opt-d',
        label: '甲彈簧在空氣中掛砝碼，乙彈簧整條泡進水裡掛砝碼',
        sublabel: '一邊在空氣、一邊在水中',
        isCorrect: false,
        wrongHint: '泡進水裡會多出水的浮力幫忙托住砝碼，這樣就多了一個額外變因不公平喔！',
        misconceptionTag: 'sci4b_u1_control_variable',
      },
    ],
    successFeedback: '完美實驗設計！只改變彈簧種類，所掛砝碼和環境都相同，誰伸長得多就一目了然！',
  },
];

export function generateScience4bU1Stage4Round(
  options: Science4bU1RoundOptions = {}
): Science4bU1Stage4Question[] {
  const rng = options.rng ?? Math.random;
  const drawn = drawFreshItems({
    deckKey: 'g4s2_science_u1_stage4',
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
 * 7. 關卡 5【機甲與海研號邏輯挑戰室】（2 題因果骨牌 ＋ 2 題矛盾法庭）
 *    - 因果骨牌池：8 組（>= 6）透過 drawFreshItems 抽 2
 *    - 矛盾法庭池：8 組（>= 6）透過 drawFreshItems 抽 2 ＋ verifyUniqueContradictionWitness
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

/** 8 組 4 步因果骨牌：步驟 tag 全採中性非順序字眼（嚴禁「起點／結果／第1步」破梗） */
const STAGE5_DOMINO_TEMPLATES: readonly U1DominoTemplate[] = [
  {
    templateId: 'u1_domino_clay_boat',
    chainBadge: '海研因果骨牌',
    chainTitle: '黏土變形浮水鏈：實心黏土如何變成載貨小船？',
    orderedSteps: [
      { id: 's1', tag: '海研筆記', text: '把原本實心圓球狀的油土壓扁並捏出高船舷的空心小船。' },
      { id: 's2', tag: '海研筆記', text: '把空心油土船輕輕放進透明水槽的水面上。' },
      { id: 's3', tag: '海研筆記', text: '空心船形能排開更多水，讓船身獲得更大的向上浮力。' },
      { id: 's4', tag: '海研筆記', text: '油土船不進水也不下沉，載著小積木穩穩浮在水面上。' },
    ],
    slotHints: [
      '先找找海研員動手改造油土形狀的動作是哪一張！',
      '捏好空心船之後，接著要把小船放到哪裡做測試呢？',
      '船放到水面上之後，為什麼它能浮起來？想想排開水與浮力的變化！',
      '排開更多水獲得更大浮力之後，最終看到了什麼穩定漂浮的現象？',
    ],
    summaryText: '實心油土捏成空心船 ➔ 放上水面 ➔ 排開更多水、浮力變大 ➔ 穩穩浮起並能載積木！',
  },
  {
    templateId: 'u1_domino_door_handle',
    chainBadge: '機甲因果骨牌',
    chainTitle: '艙門作用點鏈：為什麼改推門把就輕鬆打開重門？',
    orderedSteps: [
      { id: 's1', tag: '整備筆記', text: '整備員發現推靠近門軸的地方很費力，改把手指移到遠離門軸的門把處。' },
      { id: 's2', tag: '整備筆記', text: '在門把這個新作用點上，垂直門面朝內施加輕柔推力。' },
      { id: 's3', tag: '整備筆記', text: '作用點離門軸變遠後，轉動這扇重門變得輕鬆省力許多。' },
      { id: 's4', tag: '整備筆記', text: '厚重的整備塢艙門順暢旋開，讓機甲補給車順利通過。' },
    ],
    slotHints: [
      '先找出整備員調整施力位置（改變作用點）的那一張！',
      '把手移到門把位置之後，接著對門把做出什麼施力動作？',
      '在遠離門軸的作用點施力後，轉動門片的省力程度發生什麼變化？',
      '變得省力之後，最後這扇厚重艙門出現了什麼現象？',
    ],
    summaryText: '作用點移到遠離門軸的門把 ➔ 垂直施力 ➔ 轉動門片變省力 ➔ 厚重艙門順暢旋開！',
  },
  {
    templateId: 'u1_domino_spring_load',
    chainBadge: '機甲因果骨牌',
    chainTitle: '彈簧伸長測力鏈：加掛相同砝碼如何反映在刻度上？',
    orderedSteps: [
      { id: 's1', tag: '測力筆記', text: '機甲手臂在測力彈簧下方依序多掛上幾顆相同重量的砝碼。' },
      { id: 's2', tag: '測力筆記', text: '彈簧下方承受的向下拉力隨著砝碼變多而逐漸變大。' },
      { id: 's3', tag: '測力筆記', text: '在彈性限度內，彈簧線圈順著拉力方向越伸越長。' },
      { id: 's4', tag: '測力筆記', text: '測力台指針向下移動，停在比原本更大的伸長格數上。' },
    ],
    slotHints: [
      '先找找一開始在彈簧下方加掛砝碼的操作卡片！',
      '多掛了幾顆砝碼之後，彈簧承受的向下拉力會怎麼變化？',
      '彈簧承受的拉力變大時，線圈長度在彈性限度內會怎樣？',
      '線圈被越拉越長之後，測力台上的指針讀數最後呈現什麼樣子？',
    ],
    summaryText: '加掛相同砝碼 ➔ 向下拉力變大 ➔ 彈性限度內彈簧拉得更長 ➔ 指針停在較大刻度！',
  },
  {
    templateId: 'u1_domino_sub_submerge',
    chainBadge: '海研因果骨牌',
    chainTitle: '沉體浮力驗證鏈：潛艇砝碼放進水中為什麼彈簧變短？',
    orderedSteps: [
      { id: 's1', tag: '海研筆記', text: '把吊在彈簧秤下的潛艇金屬砝碼從空氣中緩緩降入水槽。' },
      { id: 's2', tag: '海研筆記', text: '水槽裡的水對浸入水中的砝碼施加一股向上的浮力。' },
      { id: 's3', tag: '海研筆記', text: '向上的浮力幫彈簧分擔了一部分重量，使向下拉力變小。' },
      { id: 's4', tag: '海研筆記', text: '上方彈簧秤的伸長量變短，證明沉體在水中同樣受浮力。' },
    ],
    slotHints: [
      '先找出把吊在彈簧下的砝碼放進水槽裡的動作卡片！',
      '砝碼一浸入水中，周圍的水會對它產生什麼力量？',
      '有了這股向上的浮力幫忙托住之後，彈簧承受的向下拉力發生什麼變化？',
      '向下拉力變小之後，我們在彈簧秤上看到什麼變化並得到結論？',
    ],
    summaryText: '砝碼降入水中 ➔ 水提供向上浮力 ➔ 分擔重量使拉力減小 ➔ 彈簧伸長量變短！',
  },
  {
    templateId: 'u1_domino_magnet_gap',
    chainBadge: '機甲因果骨牌',
    chainTitle: '隔紙吸鐵超距鏈：磁鐵沒碰到迴紋針怎麼讓它滑過來？',
    orderedSteps: [
      { id: 's1', tag: '力學筆記', text: '整備員將磁鐵貼近厚紙板下方，紙板上方放著靜止的鐵製迴紋針。' },
      { id: 's2', tag: '力學筆記', text: '磁力不需直接接觸就能穿透紙板，隔空發揮超距作用。' },
      { id: 's3', tag: '力學筆記', text: '紙板上方的鐵製迴紋針受到這股磁力牽引。' },
      { id: 's4', tag: '力學筆記', text: '原本靜止的迴紋針開始滑動，跟著磁鐵位置一起移動。' },
    ],
    slotHints: [
      '先找找把磁鐵放到厚紙板下方、準備測試迴紋針的那一張！',
      '磁鐵靠近紙板下方後，磁力是怎麼越過厚紙板產生作用的？',
      '磁力穿透紙板之後，上方的鐵製迴紋針受到什麼作用？',
      '迴紋針受到磁力吸引之後，它的運動狀態出現了什麼變化？',
    ],
    summaryText: '磁鐵貼近紙板下方 ➔ 磁力穿透紙板隔空作用 ➔ 吸引鐵製迴紋針 ➔ 靜止迴紋針跟著滑動！',
  },
  {
    templateId: 'u1_domino_ball_brake',
    chainBadge: '機甲因果骨牌',
    chainTitle: '滑球煞停鏈：如何讓高速滾動的檢測球乖乖停住？',
    orderedSteps: [
      { id: 's1', tag: '整備筆記', text: '一顆圓形檢測球沿著水平整備軌道朝右方持續滾動。' },
      { id: 's2', tag: '整備筆記', text: '機甲護板移到球的前方，迎面接觸檢測球施加朝左的推力。' },
      { id: 's3', tag: '整備筆記', text: '這股與前進方向相反的力讓檢測球的速度迅速減慢。' },
      { id: 's4', tag: '整備筆記', text: '檢測球從滾動轉為靜止，安穩停在軌道定位格裡。' },
    ],
    slotHints: [
      '先找找一開始檢測球在軌道上滾動的情境卡片！',
      '看到球往右滾來後，機甲護板做了什麼迎面施力的動作？',
      '受到與前進方向相反的推力後，球的速度出現什麼變化？',
      '速度迅速減慢之後，這顆球最終呈現什麼狀態？',
    ],
    summaryText: '球向右滾動 ➔ 護板迎面施加反向推力 ➔ 滾動速度迅速減慢 ➔ 由動變靜停在定位格！',
  },
  {
    templateId: 'u1_domino_sponge_clay',
    chainBadge: '機甲因果骨牌',
    chainTitle: '彈性形變對照鏈：壓完海綿和油土後為何反應不同？',
    orderedSteps: [
      { id: 's1', tag: '材料筆記', text: '機甲夾爪用相同大小的力，分別壓下海綿墊與圓形油土。' },
      { id: 's2', tag: '材料筆記', text: '兩者都在承受壓力時出現明顯凹陷，改變了原本形狀。' },
      { id: 's3', tag: '材料筆記', text: '測試完成後移開機甲夾爪，不再繼續對兩者施加壓力。' },
      { id: 's4', tag: '材料筆記', text: '具彈性的海綿自動彈回原狀，油土卻保留著凹陷的壓痕。' },
    ],
    slotHints: [
      '先找找機甲夾爪同時壓下海綿與油土的操作動作！',
      '施加壓力當下，海綿和油土的外觀都發生了什麼變化？',
      '要看出誰能恢復原狀，下一步一定要先對夾爪做什麼動作？',
      '移開夾爪停止施力後，最後觀察到兩種材料有什麼不同？',
    ],
    summaryText: '同時壓下海綿與油土 ➔ 兩者都凹陷變形 ➔ 移開夾爪停施力 ➔ 海綿彈回原狀、油土留凹痕！',
  },
  {
    templateId: 'u1_domino_fair_boat',
    chainBadge: '海研因果骨牌',
    chainTitle: '公平造船驗證鏈：如何科學證明寬底船比窄底船更能載重？',
    orderedSteps: [
      { id: 's1', tag: '實驗筆記', text: '取兩塊重量完全相同的油土，分別捏成寬底平船與窄底淺船。' },
      { id: 's2', tag: '實驗筆記', text: '將兩艘船放進同一盆清水中，依序逐顆放入相同的小積木。' },
      { id: 's3', tag: '實驗筆記', text: '寬底平船能排開較多水且船身更穩，可獲得較大的向上浮力。' },
      { id: 's4', tag: '實驗筆記', text: '對照紀錄顯示，寬底平船在進水下沉前裝下較多顆小積木。' },
    ],
    slotHints: [
      '先找出準備相同重量油土、只改變船身形狀的實驗設計卡片！',
      '兩艘船捏好之後，接著要放進同一盆水並怎麼進行載重測試？',
      '載重測試時，寬底平船因為構造優勢在水中得到了什麼變化？',
      '憑著較大浮力與平穩船身，實驗紀錄最後呈現出什麼結果？',
    ],
    summaryText: '同重油土捏兩船形 ➔ 同盆清水放同規格積木 ➔ 寬底船排開多水浮力大 ➔ 紀錄載重顆數較多！',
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
 * - 所有 speaker 強制採完全中性標籤（整備員甲～丁 或 海研員甲～丁），嚴禁破梗標籤
 * - 建構時逐題通過 verifyUniqueContradictionWitness 驗證雙見證世界唯一衝突對
 */
const STAGE5_COURT_TEMPLATES: readonly U1CourtTemplate[] = [
  {
    templateId: 'u1_court_sunk_buoyancy',
    caseBadge: '海研矛盾法庭',
    caseTitle: '深海浮力日誌比對：沉在水槽底部的石頭和金屬砝碼，到底有沒有受到水的浮力？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '海研員甲',
        badgeText: '水槽紀錄',
        text: '同一顆金屬砝碼浸入水中後彈簧伸長變短，表示沉在水中一樣受到向上的浮力。',
      },
      {
        id: 'clue-b',
        speaker: '海研員乙',
        badgeText: '觀察手札',
        text: '石頭和金屬砝碼都會沉到水槽底部，證明水對沉體完全沒有施加任何浮力。',
      },
      {
        id: 'clue-c',
        speaker: '海研員丙',
        badgeText: '裝備紀錄',
        text: '救生衣、浮板和游泳圈能幫助人在水面浮起，都是生活中運用浮力的例子。',
      },
      {
        id: 'clue-d',
        speaker: '海研員丁',
        badgeText: '實驗筆記',
        text: '進行公平對照實驗時，除了要測試的那一項條件外，其餘條件須保持相同。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張指出沉體浸在水中依然受到向上浮力，另一張卻主張水對沉體完全沒有施加浮力，兩張正面衝突！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為救生衣和浮板都是靠磁力浮起來，所以海研員丙的裝備紀錄互相矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為對照實驗應該一次改越多條件越好，所以海研員丁的實驗筆記有矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '浮體和沉體在水中都受到向上的浮力，彈簧在水中變短就是最佳證據，海研員甲與海研員乙的說法正好打架！',
  },
  {
    templateId: 'u1_court_magnet_contact',
    caseBadge: '機甲矛盾法庭',
    caseTitle: '磁力測試檔案比對：磁鐵一定要緊緊碰到鐵製迴紋針，才能把它吸起來嗎？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '整備員甲',
        badgeText: '力場紀錄',
        text: '磁力是超距力，即使隔著一層空氣或薄紙片，磁鐵不必碰到迴紋針也能吸動它。',
      },
      {
        id: 'clue-b',
        speaker: '整備員乙',
        badgeText: '檢修手札',
        text: '磁鐵和推車一樣屬於接觸力，磁鐵表面一定要直接碰到鐵製品才會產生吸力。',
      },
      {
        id: 'clue-c',
        speaker: '整備員丙',
        badgeText: '整備紀錄',
        text: '雙手貼住靜止零件箱往前推動，需要直接接觸物體才能施力，屬於接觸力。',
      },
      {
        id: 'clue-d',
        speaker: '整備員丁',
        badgeText: '觀察筆記',
        text: '鬆手後零件自然往下掉落地面，是受到地球引力的隔空吸引作用。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張指出磁力屬超距力、隔著空氣或紙片不必接觸即可吸引，另一張卻主張一定要直接碰到才有吸力，兩者直接矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為雙手推零件箱不需要碰到箱子，所以整備員丙的整備紀錄不成立。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為鬆手後物體都會往天空飛上去，所以整備員丁的觀察筆記互相打架。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '磁力是不需接觸就能隔空發揮作用的超距力，整備員甲與整備員乙的紀錄正面衝突！',
  },
  {
    templateId: 'u1_court_clay_weight',
    caseBadge: '海研矛盾法庭',
    caseTitle: '造船秤重檔案比對：同一塊油土捏成空心小船後浮在水面，油土本身有變輕嗎？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '海研員甲',
        badgeText: '船塢紀錄',
        text: '同一塊油土捏成空心小船後重量完全沒變輕，是因為船形排開更多水讓浮力變大。',
      },
      {
        id: 'clue-b',
        speaker: '海研員乙',
        badgeText: '測量手札',
        text: '油土壓薄捏成小船後重量憑空少了一大半，是因為油土變輕很多才浮起來的。',
      },
      {
        id: 'clue-c',
        speaker: '海研員丙',
        badgeText: '材料筆記',
        text: '用手壓凹油土後鬆手不會自己彈回圓球，這屬於放手後無法復原的形變。',
      },
      {
        id: 'clue-d',
        speaker: '海研員丁',
        badgeText: '水槽觀察',
        text: '將空心船底捏得寬平並拉高船舷，在水面裝載小積木時比較穩固不易進水。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張指出油土變船形重量並未變輕、是排開更多水增大浮力，另一張卻宣稱重量憑空少了一大半，兩張互相矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為油土放手後會像橡皮筋一樣彈回圓球，所以海研員丙的材料筆記有矛盾。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為船舷越高越容易進水，所以海研員丁的水槽觀察互相衝突。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '同一塊油土沒撕掉任何材料，重量絕不會憑空變輕，靠的是空心船形排開更多水增大浮力！',
  },
  {
    templateId: 'u1_court_spring_stretch',
    caseBadge: '機甲矛盾法庭',
    caseTitle: '測力台刻度檔案比對：彈性限度內在彈簧下方多掛相同砝碼，彈簧會更長還是更短？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '整備員甲',
        badgeText: '測力紀錄',
        text: '在彈性限度內，彈簧下方掛上越多相同砝碼，向下拉力越大、彈簧會伸長越多格。',
      },
      {
        id: 'clue-b',
        speaker: '整備員乙',
        badgeText: '儀表手札',
        text: '在彈性限度內，下方掛上越多相同砝碼，彈簧承受拉力增加時長度反而會越縮越短。',
      },
      {
        id: 'clue-c',
        speaker: '整備員丙',
        badgeText: '圖示筆記',
        text: '用箭頭表示施力時，箭頭起點標示作用點，箭頭尖端指向標示力的方向。',
      },
      {
        id: 'clue-d',
        speaker: '整備員丁',
        badgeText: '材料紀錄',
        text: '輕拉橡皮筋與壓軟海綿後放開手，兩者都能自動恢復原本形狀。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張說多掛相同砝碼彈簧會伸長越多格，另一張卻說反而會越縮越短，對同一現象的敘述完全相反！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為箭頭尖端代表物體的重量而非方向，所以整備員丙的圖示筆記互相打架。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為橡皮筋和海綿都沒有彈性，所以整備員丁的材料紀錄自相矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '在彈性限度內受力越大彈簧伸長越多，絕不會越掛越短，整備員甲與整備員乙的紀錄直接對立！',
  },
  {
    templateId: 'u1_court_door_point',
    caseBadge: '機甲矛盾法庭',
    caseTitle: '艙門檢修日誌比對：推開同一扇厚重艙門，推靠近門軸還是遠離門軸的門把更省力？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '整備員甲',
        badgeText: '艙門紀錄',
        text: '推開同一扇整備艙門時，把施力作用點放在遠離門軸的門把處比靠近門軸省力得多。',
      },
      {
        id: 'clue-b',
        speaker: '整備員乙',
        badgeText: '巡檢手札',
        text: '推門時作用點越貼近門軸轉動縫隙越省力，改推遠離門軸的門把反而最費力。',
      },
      {
        id: 'clue-c',
        speaker: '整備員丙',
        badgeText: '運動筆記',
        text: '施力可以讓靜止的球滾動、讓滾動的球變快變慢，也能改變球前進的方向。',
      },
      {
        id: 'clue-d',
        speaker: '整備員丁',
        badgeText: '力場紀錄',
        text: '用同樣大小的力朝相反方向拉相同彈簧，彈簧伸長格數一樣但伸展方向相反。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張說明遠離門軸的門把處更省力，另一張卻主張貼近門軸最省力、推門把最費力，兩張正面衝突！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為施力無法讓滾動的球轉彎，所以整備員丙的運動筆記不成立。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為反方向拉彈簧伸長格數一定不同，所以整備員丁的力場紀錄有矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '推門時作用點離門軸越遠越省力，整備員甲與整備員乙對省力位置的說法完全相反！',
  },
  {
    templateId: 'u1_court_fair_test',
    caseBadge: '海研矛盾法庭',
    caseTitle: '實驗品管檔案比對：比較兩艘油土船誰載重較多時，能不能同時更改油土重量與貨物種類？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '海研員甲',
        badgeText: '品管紀錄',
        text: '測試船形對載重的影響時，只改變船形，兩組的油土重量與小積木規格都必須相同才公平。',
      },
      {
        id: 'clue-b',
        speaker: '海研員乙',
        badgeText: '實驗手札',
        text: '比較兩艘油土船載重時，同時改不同油土重量又換不同重量珠子，依然能直接公平比出船形好壞。',
      },
      {
        id: 'clue-c',
        speaker: '海研員丙',
        badgeText: '觀察紀錄',
        text: '檢核對照實驗表格時，先找出唯一不同的項目與保持相同的項目，能幫我們確認公平性。',
      },
      {
        id: 'clue-d',
        speaker: '海研員丁',
        badgeText: '測力手札',
        text: '兩條完全相同彈簧各吊掛 1 顆相同砝碼，在空氣中量得的伸長格數會相近。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張強調必須保持油土重量與貨物規格相同、只改船形，另一張卻稱同時改多種條件依然公平，兩張直接打架！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為實驗紀錄表不需要核對相同與不同項目，所以海研員丙的觀察紀錄有衝突。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為相同彈簧掛相同砝碼伸長格數必定差十倍，所以海研員丁的測力手札有矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '公平對照實驗必須恪守單一變因原則，一次改太多條件就無法確定原因，海研員甲與乙正好矛盾！',
  },
  {
    templateId: 'u1_court_elastic_clay',
    caseBadge: '機甲矛盾法庭',
    caseTitle: '材料特性檔案比對：用力壓凹油土後放開手，油土會不會像海綿一樣自己彈回圓球？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '整備員甲',
        badgeText: '材料紀錄',
        text: '用手指壓凹油土後放手，油土不會自己彈回圓球，屬於無法恢復原本形狀的形變。',
      },
      {
        id: 'clue-b',
        speaker: '整備員乙',
        badgeText: '測試手札',
        text: '油土和軟海綿完全一樣具高彈性，用力壓扁後只要一放手，油土就會立刻彈回圓球。',
      },
      {
        id: 'clue-c',
        speaker: '整備員丙',
        badgeText: '彈力筆記',
        text: '輕壓充氣橡膠球後放手，球體會彈回飽滿圓形，是常見的可恢復形變現象。',
      },
      {
        id: 'clue-d',
        speaker: '整備員丁',
        badgeText: '軌道紀錄',
        text: '在滾動滑車的前方迎面擋住施力，能讓滑車逐漸減慢並停下來。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張指出油土放手後不會自己彈回圓球，另一張卻說油土一放手就會立刻彈回圓球，兩張說法完全相反！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為充氣橡膠球壓下去會永遠扁掉，所以整備員丙的彈力筆記互相打架。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為迎面擋住滑車會讓滑車加速飛走，所以整備員丁的軌道紀錄不合理。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '油土屬於不可恢復形變，壓扁放手會留下凹痕不會自動彈回，整備員甲與整備員乙的觀察互相矛盾！',
  },
  {
    templateId: 'u1_court_gravity_contact',
    caseBadge: '海研矛盾法庭',
    caseTitle: '重力原理檔案比對：地球引力讓物體往下掉，需不需要有一條看得到的繩子拉著？',
    rawClues: [
      {
        id: 'clue-a',
        speaker: '海研員甲',
        badgeText: '重力紀錄',
        text: '從手中鬆開的小鐵球沒被任何繩子綁著仍會往下落，因為地球引力是不需接觸的超距力。',
      },
      {
        id: 'clue-b',
        speaker: '海研員乙',
        badgeText: '觀測手札',
        text: '地球引力一定要靠看得到的繩子牢牢綁住球才能往下拉，沒接觸時鐵球就會停在半空中。',
      },
      {
        id: 'clue-c',
        speaker: '海研員丙',
        badgeText: '風水筆記',
        text: '風吹動紙風車轉動、流水推動水車旋轉，都需要空氣或水直接接觸葉片才能施力。',
      },
      {
        id: 'clue-d',
        speaker: '海研員丁',
        badgeText: '浮力紀錄',
        text: '游泳浮板能穩穩浮在水面，是運用水對浮板施加的向上浮力來支撐重量。',
      },
    ],
    conflictPair: ['clue-a', 'clue-b'],
    rawReasons: [
      {
        id: 'r-correct',
        text: '一張說明地球引力屬超距力、沒繩子接觸也會讓球下落，另一張卻主張必有繩子綁住否則球會停在空中，兩者正面矛盾！',
        isCorrect: true,
      },
      {
        id: 'r-wrong-1',
        text: '因為風車和水車不需要接觸空氣或水就能轉動，所以海研員丙的筆記有衝突。',
        isCorrect: false,
      },
      {
        id: 'r-wrong-2',
        text: '因為游泳浮板是靠向下拉的重力浮在水面，所以海研員丁的紀錄互相矛盾。',
        isCorrect: false,
      },
    ],
    resolutionSummary:
      '地球引力是不需要繩子或直接接觸就能作用的超距力，海研員甲與海研員乙的敘述完全打架！',
  },
];

export function buildVerifiedContradictionQuestionFromTemplate(
  tpl: U1CourtTemplate,
  rng: Science4bU1RngFn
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
    id: `g4s2-sci-u1-cc-${tpl.templateId}`,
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

export type Science4bU1Stage5Task = CausalDominoQuestion | ContradictionCourtQuestion;

export interface Science4bU1Stage5Round {
  signature: string;
  tasks: [
    CausalDominoQuestion,
    ContradictionCourtQuestion,
    CausalDominoQuestion,
    ContradictionCourtQuestion,
  ];
}

/**
 * 關卡 5【機甲與海研號邏輯挑戰室】每輪 4 題：
 * - 透過 drawFreshItems（semesterId: 'g4s2'）自 8 組因果骨牌抽 2 ＋ 自 8 組矛盾法庭抽 2
 * - 採交替節奏［骨牌 1 ➔ 法庭 1 ➔ 骨牌 2 ➔ 法庭 2］，相鄰輪次保證 0 重複
 */
export function generateScience4bU1Stage5Round(
  options: Science4bU1RoundOptions = {}
): Science4bU1Stage5Round {
  const rng = options.rng ?? Math.random;

  const dominoTemplates = drawFreshItems({
    deckKey: 'g4s2_science_u1_stage5_domino',
    pool: STAGE5_DOMINO_TEMPLATES,
    getId: (t) => t.templateId,
    count: 2,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });

  const courtTemplates = drawFreshItems({
    deckKey: 'g4s2_science_u1_stage5_court',
    pool: STAGE5_COURT_TEMPLATES,
    getId: (t) => t.templateId,
    count: 2,
    rng,
    storage: options.storage,
    semesterId: 'g4s2',
  });

  const domino1 = buildShuffledCausalDominoQuestion({
    id: `g4s2-sci-u1-cd-${dominoTemplates[0].templateId}`,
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
    id: `g4s2-sci-u1-cd-${dominoTemplates[1].templateId}`,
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

export const SCIENCE_4B_U1_STAGE1_POOL_FOR_AUDIT = STAGE1_POOL;
export const SCIENCE_4B_U1_STAGE2_POOL_FOR_AUDIT = STAGE2_POOL;
export const SCIENCE_4B_U1_STAGE3_POOL_FOR_AUDIT = STAGE3_POOL;
export const SCIENCE_4B_U1_STAGE4_POOL_FOR_AUDIT = STAGE4_POOL;
export const SCIENCE_4B_U1_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT = STAGE5_DOMINO_TEMPLATES;
export const SCIENCE_4B_U1_STAGE5_COURT_TEMPLATES_FOR_AUDIT = STAGE5_COURT_TEMPLATES;

export const SCIENCE_4B_U1_POOL_AUDIT = {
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
      'sci4b_u1_domino_order',
      'sci4b_u1_court_conflict',
    ])
  ),
} as const;
