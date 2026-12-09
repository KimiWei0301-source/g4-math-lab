/**
 * 【考前 3 分鐘：互動圖像記憶圖鑑】純邏輯引擎（零 React 相依）
 *
 * - 定義 7 張跨科空間記憶拼圖（社會 3 張、自然 2 張、英語 2 張，共 40 槽）
 * - 提供防原序洗牌 shuffleAtlasCards（優先 <= 1 固定點，含確定性左旋 1 格 0 固定點回退）
 * - 提供固定槽位放置／退回／批改純函式（送出檢查前不提前揭露對錯）
 * - 獨立讀寫 localStorage 鍵 g4_math_lab_visual_atlas_v1，完全不觸碰 g4_math_lab_progress_v1
 */

export type VisualAtlasSubject = 'social' | 'science' | 'english';

export type VisualAtlasTheme = 'amber' | 'rose' | 'teal' | 'sky' | 'indigo' | 'cyan';

export type VisualAtlasId =
  | 'social-u3-oldstreet'
  | 'social-u4-indigenous-map'
  | 'social-u4-seasonal-wheel'
  | 'science-u3-light-energy'
  | 'science-u4-circuit-compare'
  | 'english-u3-lost-found'
  | 'english-u4-classroom-map';

export type AtlasRngFn = () => number;

export interface AtlasNodeSpec {
  id: string;
  /** 空間標號（1..N） */
  order: number;
  /** 節點簡稱（顯示於槽位與待選卡） */
  label: string;
  /** 簡短副標（如「農曆正月初一」、「國曆節氣」或中文詞義，絕不含 ASCII 斜線數字） */
  sublabel?: string;
  /** 特殊分類膠囊（例如「農曆」vs.「國曆節氣」，於看圖模式與底圖對齊） */
  calendarKind?: 'lunar' | 'solar_term';
  /** 看圖模式：空間位置標題 */
  locationLabel: string;
  /** 看圖模式：1–2 句台灣小四白話生活關聯 */
  memoryStory: string;
  /** 看圖模式：1 句考前關鍵提醒 */
  examTip: string;
  /** 拼圖模式：答錯且此槽為最早錯位時顯示之 1 句空間線索（不直接破題寫出答案名稱） */
  spatialHint: string;
  /** 僅英語圖鑑填寫之純英文發音字串（社會／自然嚴格維持 undefined） */
  speechText?: string;
  /** 底圖 viewBox (800×480) 上指向之真實錨點 X */
  anchorX: number;
  /** 底圖 viewBox (800×480) 上指向之真實錨點 Y */
  anchorY: number;
  /** 互動槽位中心 X 百分比（0..100） */
  slotX: number;
  /** 互動槽位中心 Y 百分比（0..100） */
  slotY: number;
}

export interface VisualAtlasSpec {
  id: VisualAtlasId;
  subject: VisualAtlasSubject;
  subjectLabel: string;
  unitTag: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  theme: VisualAtlasTheme;
  /** 看圖模式補充小條（例如觀禮提醒或防災口訣） */
  footnote: string;
  /** 全對拼完後顯示的 1 句核心圖像記憶總結 */
  summaryText: string;
  nodes: readonly AtlasNodeSpec[];
}

export type AtlasSlotMap = Record<string, string | null>;

export type AtlasEvalReasonKey = 'incomplete' | 'wrong_order' | 'solved';

export interface AtlasEvaluationResult {
  passed: boolean;
  reasonKey: AtlasEvalReasonKey;
  totalSlots: number;
  filledCount: number;
  missingCount: number;
  correctCount: number;
  /** 最早出錯之槽位 ID（依 nodes.order 順序） */
  firstWrongSlotId: string | null;
  /** 最早出錯之槽位編號（1-based） */
  firstWrongOrder: number | null;
  wrongSlotIds: string[];
  hintText: string | null;
}

export interface VisualAtlasProgressEntry {
  mastered: boolean;
  completedCount: number;
  bestAttempts: number | null;
  lastCompletedAt: string | null;
}

export interface VisualAtlasStore {
  schemaVersion: 1;
  atlases: Partial<Record<VisualAtlasId, VisualAtlasProgressEntry>>;
}

export const VISUAL_ATLAS_STORAGE_KEY = 'g4_math_lab_visual_atlas_v1' as const;
export const VISUAL_ATLAS_SCHEMA_VERSION = 1 as const;

export const VISUAL_ATLAS_SUBJECT_TABS: readonly {
  id: 'all' | VisualAtlasSubject;
  label: string;
  count: number;
}[] = [
  { id: 'all', label: '全部圖鑑', count: 7 },
  { id: 'social', label: '社會', count: 3 },
  { id: 'science', label: '自然', count: 2 },
  { id: 'english', label: '英語', count: 2 },
];

export const VISUAL_ATLAS_CATALOG: readonly VisualAtlasSpec[] = [
  {
    id: 'social-u3-oldstreet',
    subject: 'social',
    subjectLabel: '社會',
    unitTag: '康軒四上 U3',
    title: '老街與廟口空間剖面圖',
    shortTitle: '老街與廟口',
    subtitle: '從河港入口、廟口廣場一路走進街屋剖面，記住先民的生活智慧',
    theme: 'amber',
    footnote: '空間記法：先有人潮入口（水陸）➔ 再有信仰中心（廟口）➔ 旁邊長出商店街屋（上牌樓、外騎樓、前店後住）。',
    summaryText: '人潮從河港要道湧入廟口廣場，現代拜拜推減香環保；街屋靠百年牌樓立門面、騎樓遮雨、前店後住最省空間！',
    nodes: [
      {
        id: 'port_road',
        order: 1,
        label: '河港渡口與要道',
        sublabel: '老街誕生起點',
        locationLabel: '① 最左側・水陸交通入口',
        memoryStory: '早期貨物與旅人靠小船停靠河港渡口，或走陸上要道經過，人潮聚集起來才慢慢形成熱鬧老街。',
        examTip: '後來港口淤積或公路改道，常是老街沒落的主因！',
        spatialHint: '看看最左側停著小船與大路交會的地方，老街最初是因為哪裡匯集人潮而誕生的？',
        anchorX: 108,
        anchorY: 282,
        slotX: 17,
        slotY: 13,
      },
      {
        id: 'temple_square',
        order: 2,
        label: '廟口廣場',
        sublabel: '聚落活動中心',
        locationLabel: '② 中左上方・廟宇大門前空地',
        memoryStory: '早年廟宇不只是鄉親祈福求平安的地方，廟口廣場更是擺市集、看酬神戲、討論村里大事的交流中心。',
        examTip: '考到早期公共交流空間，先想到廟口廣場！',
        spatialHint: '找找屋簷翹起的傳統廟宇正前方寬敞廣場，早年大家常在那裡趕集、看戲和議事。',
        anchorX: 332,
        anchorY: 214,
        slotX: 50,
        slotY: 13,
      },
      {
        id: 'archway',
        order: 3,
        label: '百年牌樓',
        sublabel: '立面門面商號',
        locationLabel: '③ 右上方・街屋頂部立面',
        memoryStory: '街屋高高立在最上方的雕飾山牆叫做牌樓，上面刻著精緻花紋與店家商號名稱，就像老街的華麗招牌。',
        examTip: '活化老街時要保留歷史牌樓與老屋，不能拆光改停車場。',
        spatialHint: '往右側傳統街屋「最頂端、像招牌門面一樣有雕飾」的地方看喔！',
        anchorX: 562,
        anchorY: 162,
        slotX: 83,
        slotY: 13,
      },
      {
        id: 'eco_worship',
        order: 4,
        label: '環保減香祈福區',
        sublabel: '以米代金護空氣',
        locationLabel: '④ 中左下方・廟內參拜空間',
        memoryStory: '現代信仰依然重視誠心，但改成減香、以米代金、紙錢集中清運或電子音效鞭炮，讓社區空氣更清新。',
        examTip: '減香是兼顧誠心與健康，不是禁止拜拜祈福！',
        spatialHint: '觀察廟內香爐與白米供品旁，這裡呈現的是現代祭拜如何兼顧誠心與空氣品質。',
        anchorX: 300,
        anchorY: 304,
        slotX: 17,
        slotY: 87,
      },
      {
        id: 'arcade',
        order: 5,
        label: '遮雨騎樓',
        sublabel: '一樓遮陽避雨廊',
        locationLabel: '⑤ 右中下方・街屋一樓臨街走廊',
        memoryStory: '台灣夏天太陽大又常下雨，一樓相連的半戶外走廊就是騎樓，讓行人與顧客晴天遮陽、雨天也能安心逛街。',
        examTip: '騎樓設計是為了適應台灣多雨炎熱的氣候！',
        spatialHint: '看看街屋一樓最靠馬路、上方有二樓屋頂幫忙擋雨遮陽的走廊通道。',
        anchorX: 536,
        anchorY: 318,
        slotX: 50,
        slotY: 87,
      },
      {
        id: 'shop_home',
        order: 6,
        label: '前店後住格局',
        sublabel: '省面寬兼顧起居',
        locationLabel: '⑥ 最右下方・狹長街屋內部',
        memoryStory: '老街臨街店面很珍貴，所以房子蓋得窄窄長長：前面靠街開門做生意，後面安靜空間給家人吃飯休息。',
        examTip: '前面做買賣、後面住家人，叫做「前店後住」。',
        spatialHint: '往最右側剖開的狹長街屋內部看：前段擺貨架做生意、後段擺床鋪讓家人休息。',
        anchorX: 696,
        anchorY: 294,
        slotX: 83,
        slotY: 87,
      },
    ],
  },
  {
    id: 'social-u4-indigenous-map',
    subject: 'social',
    subjectLabel: '社會',
    unitTag: '康軒四上 U4',
    title: '台灣原住民族祭典空間地圖',
    shortTitle: '原住民族祭典',
    subtitle: '把 5 大歲時祭儀釘在台灣北、中、東、南與蘭嶼海上，看位置就想起文化',
    theme: 'rose',
    footnote: '參觀祭典尊重禮儀：出發先查詢規範、不隨意闖進祭場、不任意觸碰祭品、拍照前先徵求同意。',
    summaryText: '北竹苗賽夏矮靈祭、中高山布農射耳祭、東花東阿美豐年祭、南山區排灣五年祭、蘭嶼海上達悟飛魚季！',
    nodes: [
      {
        id: 'saisiyat',
        order: 1,
        label: '賽夏族・矮靈祭',
        sublabel: '竹苗淺山區',
        locationLabel: '① 西北部・新竹與苗栗淺山',
        memoryStory: '新竹、苗栗一帶的賽夏族舉行莊嚴的矮靈祭，提醒族人懷抱敬畏、反省與感恩的心，世代傳承文化。',
        examTip: '關鍵位置：台灣西北側（新竹、苗栗淺山）。',
        spatialHint: '指到台灣最偏西北方（新竹、苗栗淺山區）的標點，是哪一族敬畏反省的重要祭典？',
        anchorX: 392,
        anchorY: 132,
        slotX: 18,
        slotY: 20,
      },
      {
        id: 'bunun',
        order: 2,
        label: '布農族・射耳祭',
        sublabel: '中央山脈高山',
        locationLabel: '② 中部・中央山脈高山區',
        memoryStory: '居住在中央山脈高山的布農族，在春季農閒期舉辦射耳祭，傳承狩獵技藝、長幼敬愛與分享精神。',
        examTip: '高山狩獵文化代表；別和海上的達悟族飛魚季搞混！',
        spatialHint: '這個標點落在台灣正中央的高山山脈上，和春季農閒傳承狩獵與分享有關喔！',
        anchorX: 400,
        anchorY: 232,
        slotX: 18,
        slotY: 50,
      },
      {
        id: 'paiwan',
        order: 3,
        label: '排灣族・五年祭',
        sublabel: '南部屏東山區',
        locationLabel: '③ 南部・屏東與台東山區',
        memoryStory: '屏東與南台東山區的排灣族每隔幾年定期舉行五年祭，迎接祖靈回到部落，祈求平安與農作豐收。',
        examTip: '關鍵位置：台灣南端山區，特色是定期迎祖靈祈福。',
        spatialHint: '看向台灣南端山區的標點，哪一族有定期迎接祖靈、祈求平安豐收的盛大祭儀？',
        anchorX: 394,
        anchorY: 356,
        slotX: 18,
        slotY: 80,
      },
      {
        id: 'amis',
        order: 4,
        label: '阿美族・豐年祭',
        sublabel: '花東縱谷與東岸',
        locationLabel: '④ 東部・花蓮與台東沿海縱谷',
        memoryStory: '花東地區的阿美族在夏末小米與稻穀收成後舉辦豐年祭，載歌載舞感謝天地祖靈，並凝聚部落情誼。',
        examTip: '關鍵位置：面向太平洋的台灣東岸（花蓮、台東）。',
        spatialHint: '看向台灣東側面海的狹長縱谷與海岸，夏末收成感恩、族人齊聚歌舞的是哪個祭典？',
        anchorX: 452,
        anchorY: 244,
        slotX: 82,
        slotY: 34,
      },
      {
        id: 'tao',
        order: 5,
        label: '達悟族・飛魚季',
        sublabel: '離島蘭嶼海域',
        locationLabel: '⑤ 東南方外海・蘭嶼小島',
        memoryStory: '蘭嶼的達悟族順應春夏黑潮暖流帶來飛魚，依招魚祭與傳統規範捕撈，季末停止捕抓，展現海洋永續智慧。',
        examTip: '離島海洋文化！看到黑潮、拼板舟與禁捕永續就選飛魚季。',
        spatialHint: '看台灣東南方外海的那座小島與海浪箭頭，這裡順應黑潮洋流發展出哪項海洋祭儀？',
        anchorX: 492,
        anchorY: 374,
        slotX: 82,
        slotY: 74,
      },
    ],
  },
  {
    id: 'social-u4-seasonal-wheel',
    subject: 'social',
    subjectLabel: '社會',
    unitTag: '康軒四上 U4',
    title: '家鄉四季節慶時鐘輪',
    shortTitle: '四季節慶輪',
    subtitle: '順時針繞四季一圈，一眼分清「農曆」傳統節慶與「國曆節氣」清明節',
    theme: 'rose',
    footnote: '易錯提醒：清明節依「太陽節氣」計算，落在國曆約 4 月 4 日或 5 日，不是固定農曆日期喔！',
    summaryText: '春節農曆正月初一、元宵正月十五、清明依太陽節氣（國曆約 4 月 4 日或 5 日）、端午五月初五、中秋八月十五！',
    nodes: [
      {
        id: 'spring_festival',
        order: 1,
        label: '春節',
        sublabel: '農曆正月初一',
        calendarKind: 'lunar',
        locationLabel: '① 十點鐘方向・冬末初春迎新年',
        memoryStory: '農曆新年的第一天，全家人圍爐吃年夜飯、貼春聯、說吉祥話拜年，辭舊迎新迎接新的一年。',
        examTip: '屬「農曆」節慶，每年對應的國曆日期會跟著變動。',
        spatialHint: '順時針起點（冬轉春・紅燈籠與春聯圖示）是一年當中第一個農曆團圓大節日喔！',
        anchorX: 306,
        anchorY: 168,
        slotX: 18,
        slotY: 20,
      },
      {
        id: 'lantern_festival',
        order: 2,
        label: '元宵節',
        sublabel: '農曆正月十五',
        calendarKind: 'lunar',
        locationLabel: '② 十二點鐘方向・初春第一個月圓夜',
        memoryStory: '春節過後的第一個月圓夜晚，大家提燈籠、猜燈謎、吃湯圓，象徵團圓圓滿，也叫「小過年」。',
        examTip: '記法：初一過春節，十四天後的正月十五過元宵！',
        spatialHint: '位在最上方（春節之後緊接著的第一個農曆月圓），會提燈籠、猜燈謎與吃湯圓。',
        anchorX: 406,
        anchorY: 120,
        slotX: 50,
        slotY: 12,
      },
      {
        id: 'qingming',
        order: 3,
        label: '清明節',
        sublabel: '國曆節氣約 4 月 4 日',
        calendarKind: 'solar_term',
        locationLabel: '③ 兩點鐘方向・春季太陽節氣（太陽標記）',
        memoryStory: '天氣轉暖、草木萌芽的春季節氣，家人掃墓祭祖、慎終追遠，也常到戶外踏青親近自然。',
        examTip: '唯一標示太陽徽章！依太陽節氣算，每年固定國曆約 4 月 4 日或 5 日。',
        spatialHint: '注意這個槽位連到輪盤上唯一的「金色太陽・國曆節氣」標記，不是固定農曆日喔！',
        anchorX: 506,
        anchorY: 186,
        slotX: 82,
        slotY: 26,
      },
      {
        id: 'dragon_boat',
        order: 4,
        label: '端午節',
        sublabel: '農曆五月初五',
        calendarKind: 'lunar',
        locationLabel: '④ 五點鐘方向・初夏碧水季',
        memoryStory: '進入炎熱潮溼的初夏，先民掛艾草、戴香包防蚊蟲避暑，也一起包粽子、划龍舟紀念先人。',
        examTip: '屬「農曆」五月初五，與初夏氣候炎熱多蟲的因果相關。',
        spatialHint: '看向右下方藍綠色「初夏・龍舟水波」扇區，農曆五月初五會包粽子、掛艾草。',
        anchorX: 478,
        anchorY: 342,
        slotX: 78,
        slotY: 84,
      },
      {
        id: 'mid_autumn',
        order: 5,
        label: '中秋節',
        sublabel: '農曆八月十五',
        calendarKind: 'lunar',
        locationLabel: '⑤ 七點鐘方向・秋季豐收賞月夜',
        memoryStory: '秋天農作收成、夜空清朗，家人在農曆八月十五賞滿月、吃月餅與剝柚子，感恩豐收與團圓。',
        examTip: '每年國曆日期不同，不要誤以為固定國曆九月十五日！',
        spatialHint: '看向左下方暖橘色「秋季・滿月柚子」扇區，是農曆八月十五秋收團圓節。',
        anchorX: 318,
        anchorY: 338,
        slotX: 22,
        slotY: 84,
      },
    ],
  },
  {
    id: 'science-u3-light-energy',
    subject: 'science',
    subjectLabel: '自然',
    unitTag: '南一四上 U3',
    title: '光束路徑 × 能源分類圖',
    shortTitle: '光束與能源',
    subtitle: '左看光的直線與反射，右記再生與非再生能源，一張圖掃完光和能源重點',
    theme: 'teal',
    footnote: '口訣複習：光源越低影子越長、物體越近影子越大；太陽能板要迎光且不能被陰影擋住。',
    summaryText: '光直線前進、碰到不透光物體在反方向留影子、遇平面鏡反射轉向；太陽能板迎光發電，再生能源低碳又可補充！',
    nodes: [
      {
        id: 'straight_light',
        order: 1,
        label: '光的直線前進',
        sublabel: '有光才能看見',
        locationLabel: '① 左上方・手電筒射出的筆直光束',
        memoryStory: '在空氣中光會像筆直的箭矢一樣往前走，不會自己轉彎；全黑沒有光線進入眼睛時，什麼都看不見。',
        examTip: '全黑密閉房裡就算瞪大眼睛也看不到物體！',
        spatialHint: '看最左側從手電筒亮口筆直射出的直線金色光束，代表光的哪個基本性質？',
        anchorX: 122,
        anchorY: 232,
        slotX: 17,
        slotY: 13,
      },
      {
        id: 'mirror_reflect',
        order: 2,
        label: '平面鏡反射轉向',
        sublabel: '撞鏡子彈彎繞牆',
        locationLabel: '② 中上方・斜放平面鏡轉折點',
        memoryStory: '直直前進的光照到平滑反光的平面鏡，會像小彈珠撞牆一樣反彈轉向，幫忙把光引導繞過障礙物。',
        examTip: '調整「／」或「＼」斜度就能控制光束往哪邊轉彎。',
        spatialHint: '看向中央斜放的亮藍色鏡面，原本直走的光撞到它之後發生了什麼事？',
        anchorX: 326,
        anchorY: 204,
        slotX: 50,
        slotY: 13,
      },
      {
        id: 'renewable_energy',
        order: 3,
        label: '再生能源',
        sublabel: '太陽・風力・水力',
        locationLabel: '③ 右上方・風車與水力綠能區',
        memoryStory: '太陽能、風力、水力和地熱都能由大自然持續補充、不容易枯竭，而且發電時產生的二氧化碳很少。',
        examTip: '晚上沒太陽時，可搭配風力與水力一起穩定供電。',
        spatialHint: '看最右上方轉動的白色風力發電機與清澈水壩，這些能自然補充的能源叫什麼？',
        anchorX: 642,
        anchorY: 190,
        slotX: 83,
        slotY: 13,
      },
      {
        id: 'opposite_shadow',
        order: 4,
        label: '影子在反方向',
        sublabel: '越低越長・越近越大',
        locationLabel: '④ 左下方・木塊背後暗影區',
        memoryStory: '光沿直線前進被不透光物體擋住，光到不了的背後就出現影子；光源在左邊，影子一定躲在右邊！',
        examTip: '中午太陽在正頭頂，影子最短；早晚斜照，影子最長。',
        spatialHint: '看左側不透光積木「背對」手電筒的那一側地上灰黑色區域，它和光源是什麼關係？',
        anchorX: 214,
        anchorY: 306,
        slotX: 17,
        slotY: 87,
      },
      {
        id: 'solar_panel',
        order: 5,
        label: '太陽能板迎光',
        sublabel: '光能轉電能・怕陰影',
        locationLabel: '⑤ 中下方・屋頂藍色太陽能板',
        memoryStory: '太陽能板正面朝向陽光、移開落葉或建築陰影時發電最強；一旦烏雲或隧道擋光，發電就會減弱停止。',
        examTip: '記住兩條件：「正面迎光」＋「無陰影遮蔽」。',
        spatialHint: '看中間小屋屋頂傾斜朝向太陽的深藍格子板，它靠什麼條件把陽光變成電力？',
        anchorX: 484,
        anchorY: 282,
        slotX: 50,
        slotY: 87,
      },
      {
        id: 'nonrenewable_energy',
        order: 6,
        label: '非再生能源',
        sublabel: '煤炭・石油・天然氣',
        locationLabel: '⑥ 右下方・火力燃料電廠區',
        memoryStory: '煤炭、石油與天然氣經過極漫長時間才形成，挖完用光很難再補充，燃燒發電也會排放較多二氧化碳。',
        examTip: '日常隨手關燈、搭公車、冷氣 26～28 度就能幫忙減碳。',
        spatialHint: '看最右下方冒出白煙、使用煤炭與石油發電的區域，這類用完很難再生的能源叫什麼？',
        anchorX: 682,
        anchorY: 318,
        slotX: 83,
        slotY: 87,
      },
    ],
  },
  {
    id: 'science-u4-circuit-compare',
    subject: 'science',
    subjectLabel: '自然',
    unitTag: '南一四上 U4',
    title: '串聯 vs. 並聯電路解剖圖',
    shortTitle: '串並聯電路',
    subtitle: '三格對照：通路與導體、電池串並聯亮度、燈泡串並聯拆燈與 LED 極性',
    theme: 'sky',
    footnote: '安全與回收提醒：手濕不碰插頭、插座不超載；廢乾電池、充電電池、鈕扣電池都要分類回收！',
    summaryText: '正負極分接燈泡兩點成通路、導體含金屬與鉛筆芯；電池串聯更亮、並聯亮度不變；燈泡並聯拆一顆仍亮、LED 長腳接正極！',
    nodes: [
      {
        id: 'closed_circuit',
        order: 1,
        label: '完整通路亮燈',
        sublabel: '螺紋與底部錫點',
        locationLabel: '① 左上方・單顆電池與小燈泡迴路',
        memoryStory: '電池正極（凸）與負極（平）要分別接上燈泡側邊螺紋金屬殼與底部灰色錫點，形成無缺口通路才會亮。',
        examTip: '正負極沒經過燈泡直接相連會「短路發燙」，非常危險！',
        spatialHint: '看左上第 1 實驗區：電線分別接好電池兩極與燈泡兩個金屬接點，讓燈泡發亮叫什麼？',
        anchorX: 146,
        anchorY: 196,
        slotX: 17,
        slotY: 13,
      },
      {
        id: 'battery_series',
        order: 2,
        label: '電池串聯（更亮）',
        sublabel: '正接負串成一排',
        locationLabel: '② 中上方・雙電池頭尾相接',
        memoryStory: '把兩顆電池「正極接負極」排成一列串聯，推動電流的力量增強，小燈泡看起來會明顯更亮。',
        examTip: '若電池正接正或負接負（反接），燈泡會不亮喔！',
        spatialHint: '看中間上方兩顆「正接負、頭尾連成一排」的電池，它對燈泡亮度有什麼影響？',
        anchorX: 400,
        anchorY: 196,
        slotX: 50,
        slotY: 13,
      },
      {
        id: 'bulb_series',
        order: 3,
        label: '燈泡串聯（拔一全滅）',
        sublabel: '單一路徑較暗',
        locationLabel: '③ 右上方・雙燈共走一條迴路',
        memoryStory: '兩顆小燈泡排在同一條單一迴路上，亮度會變暗；只要拔掉或燒壞其中 1 顆，形成斷路另一顆也立刻熄滅。',
        examTip: '關鍵視覺：只有 1 個大圈圈，斷一點就全部斷電。',
        spatialHint: '看右上方兩顆燈泡排在同一條線上（左燈拔開缺口、右燈跟著熄滅），這是哪種接法？',
        anchorX: 654,
        anchorY: 196,
        slotX: 83,
        slotY: 13,
      },
      {
        id: 'conductor_clip',
        order: 4,
        label: '導體夾（含鉛筆芯）',
        sublabel: '橡皮擦塑膠不通電',
        locationLabel: '④ 左下方・鱷魚夾材質測試口',
        memoryStory: '銅片、迴紋針、鋁箔紙、金屬湯匙，還有特別的「鉛筆芯」都是導體；橡皮擦、塑膠尺、木棒是不良導體。',
        examTip: '考題常考陷阱：鉛筆芯不是金屬，但它是導體！',
        spatialHint: '看左下方兩支鱷魚夾夾住迴紋針與鉛筆芯的測試口，容易讓電流通過的物品叫什麼？',
        anchorX: 146,
        anchorY: 312,
        slotX: 17,
        slotY: 87,
      },
      {
        id: 'battery_parallel',
        order: 5,
        label: '電池並聯（亮度不變）',
        sublabel: '並排接・維持標準亮',
        locationLabel: '⑤ 中下方・雙電池上下並排',
        memoryStory: '兩顆電池正極接正極、負極接負極並排接在一起，燈泡亮度維持和單顆電池一樣的「標準亮」。',
        examTip: '別被誤導成「兩顆電池就一定變兩倍亮」，要看是串還是並！',
        spatialHint: '看中間下方兩顆「上下並排、正接正負接負」的電池，燈泡亮度會維持標準亮！',
        anchorX: 400,
        anchorY: 312,
        slotX: 50,
        slotY: 87,
      },
      {
        id: 'bulb_parallel_led',
        order: 6,
        label: '燈泡並聯＋LED 極性',
        sublabel: '拆一仍亮・長腳接正',
        locationLabel: '⑥ 右下方・雙分支燈泡與長短腳 LED',
        memoryStory: '兩顆燈泡各自走獨立分支（並聯），拔掉 1 顆另一顆照常亮！若換成 LED，要記得「長腳接正極、短腳接負極」。',
        examTip: '棒球場或家裡電燈都是並聯；LED 接反就不會發光。',
        spatialHint: '看右下方有兩條獨立分支（拔 1 燈另一燈仍亮）還附著長短腳小發光二極體的區域。',
        anchorX: 654,
        anchorY: 312,
        slotX: 83,
        slotY: 87,
      },
    ],
  },
  {
    id: 'english-u3-lost-found',
    subject: 'english',
    subjectLabel: '英語',
    unitTag: '康軒四上 U3',
    title: '失物招領桌 × 魔法 e 橋',
    shortTitle: '失物招領 × i_e',
    subtitle: '把 this · that、an eraser、誠實簡答與魔法靜音 e 一次記在偵探櫃檯上',
    theme: 'indigo',
    footnote: '英語核心 6 文具：a book · an eraser · a marker · a pen · a pencil · a ruler。可手動點小喇叭聽標準或慢速發音！',
    summaryText: '近拿 this、遠指 that、母音 eraser 配 an；肯定簡答 Yes, it is. 絕不可縮寫；加上靜音 e 讓 kit 變成 kite！',
    nodes: [
      {
        id: 'near_this',
        order: 1,
        label: 'Is this your pen?',
        sublabel: '近處拿著用 this',
        locationLabel: '① 左上方・手正拿著的近處藍筆',
        memoryStory: '問單數而且就在手邊、拿在手裡的東西是不是對方的，用近指的 this：Is this your pen?',
        examTip: '看見「手拿著／距離很近」就選 this。',
        spatialHint: 'Look left! 小偵探手上「近近拿著」一支藍色原子筆，近指單數要用哪一句？',
        speechText: 'Is this your pen?',
        anchorX: 118,
        anchorY: 214,
        slotX: 17,
        slotY: 13,
      },
      {
        id: 'an_eraser',
        order: 2,
        label: 'an eraser',
        sublabel: '母音開頭用 an',
        locationLabel: '② 中上方・失物托盤上的橡皮擦',
        memoryStory: 'eraser 是母音 e 的發音開頭，前面要配 an（an eraser）；book、pen、pencil、marker、ruler 都配 a。',
        examTip: 'Unit 3 最愛考的冠詞配對：絕不寫成 a eraser！',
        spatialHint: '看向中間招領托盤上發亮的橡皮擦，它是 6 個文具裡唯一要配冠詞 an 的字喔！',
        speechText: 'an eraser',
        anchorX: 368,
        anchorY: 204,
        slotX: 50,
        slotY: 13,
      },
      {
        id: 'magic_ie',
        order: 3,
        label: 'kit ➔ kite',
        sublabel: '短母音 i 變長 i_e',
        locationLabel: '③ 右上方・魔法靜音 e 彩虹橋',
        memoryStory: '原本念短母音 i 的 kit，走過橋加上不發音的魔法 e，就變成念長母音 i_e 的 kite（像 pin ➔ pine、bit ➔ bite）。',
        examTip: '尾巴靜音 e 不出聲，專心幫前面的 i 變長音！',
        spatialHint: '看最右側「工具箱 + ✨e ➔ 風箏」的發光魔法橋，對應哪一組 Phonics 變身？',
        speechText: 'kit, kite',
        anchorX: 664,
        anchorY: 210,
        slotX: 83,
        slotY: 13,
      },
      {
        id: 'far_that',
        order: 4,
        label: 'Is that your ruler?',
        sublabel: '遠處手指用 that',
        locationLabel: '④ 左下方・虛線指著的遠處直尺',
        memoryStory: '問單數但是離自己有一段距離、要用手指過去的東西，用遠指的 that：Is that your ruler?',
        examTip: '看見「伸手指遠方＋長虛線」就選 that。',
        spatialHint: '順著左側長長虛線指到「遠處角落」的黃色直尺，遠指單數問句是哪一張？',
        speechText: 'Is that your ruler?',
        anchorX: 230,
        anchorY: 302,
        slotX: 17,
        slotY: 87,
      },
      {
        id: 'yes_full',
        order: 5,
        label: 'Yes, it is.',
        sublabel: '肯定簡答不可縮寫',
        locationLabel: '⑤ 中下方・綠色點頭回應框',
        memoryStory: '確認是自己的文具時，要回答完整的 Yes, it is.，兩個字 it 與 is 一定要分開寫清楚。',
        examTip: '大陷阱：肯定簡答絕不可以縮寫成 Yes, it’s.！',
        spatialHint: '看中間下方翠綠色「開心點頭（是自己的）」對話框，記得肯定簡答不能縮寫！',
        speechText: 'Yes, it is.',
        anchorX: 406,
        anchorY: 312,
        slotX: 50,
        slotY: 87,
      },
      {
        id: 'no_short',
        order: 6,
        label: "No, it's not.",
        sublabel: '否定誠實簡答',
        locationLabel: '⑥ 右下方・暖橘色搖手誠實框',
        memoryStory: '如果不是自己的文具，要像誠實偵探一樣搖搖手回答 No, it\'s not.，再把東西交給老師。',
        examTip: '否定簡答可以寫成 No, it\'s not.',
        spatialHint: '看偏右下方暖琥珀色「搖手誠實說不是」的對話框，應該放哪一句否定簡答？',
        speechText: "No, it's not.",
        anchorX: 534,
        anchorY: 312,
        slotX: 83,
        slotY: 87,
      },
    ],
  },
  {
    id: 'english-u4-classroom-map',
    subject: 'english',
    subjectLabel: '英語',
    unitTag: '康軒四上 U4',
    title: '教室防災藏寶圖 × 空間介系詞',
    shortTitle: '教室方位介系詞',
    subtitle: '對照置物箱、椅子、課桌的上下內外，一次熟記 6 個方位片語與地震掩蔽',
    theme: 'cyan',
    footnote: '地震三口訣：Drop（趴下）➔ Cover（掩護）➔ Hold on（穩住），躲在 under the desk 並遠離窗戶！Phonics 提醒：not ➔ note、hop ➔ hope。',
    summaryText: 'in 在裡面、on 在接觸表面上、under 在正下方；box · chair · desk 6 個方位一次記牢，地震快躲 under the desk！',
    nodes: [
      {
        id: 'on_box',
        order: 1,
        label: 'on the box',
        sublabel: '在置物箱上面',
        locationLabel: '① 左上方・置物箱蓋子表面上',
        memoryStory: '東西平放、貼在置物箱蓋子的最上方表面，使用介系詞 on：It\'s on the box.',
        examTip: '記法：on 代表「接觸在物體上面」。',
        spatialHint: '看左側木頭置物箱「蓋子最上方」的紅色書本，接觸在箱子上面是哪個片語？',
        speechText: "It's on the box.",
        anchorX: 152,
        anchorY: 204,
        slotX: 17,
        slotY: 13,
      },
      {
        id: 'on_chair',
        order: 2,
        label: 'on the chair',
        sublabel: '在椅子上面',
        locationLabel: '② 中上方・教室木椅坐墊上',
        memoryStory: '文具或防災手電筒放在椅子的椅面上時，要說 It\'s on the chair.（英文小椅子不用 in the chair）。',
        examTip: '注意教室木椅只有 on the chair 與 under the chair。',
        spatialHint: '看中間教室木椅「椅面坐墊上」放著的藍色物品，對應哪一個方位片語？',
        speechText: "It's on the chair.",
        anchorX: 400,
        anchorY: 222,
        slotX: 50,
        slotY: 13,
      },
      {
        id: 'on_desk',
        order: 3,
        label: 'on the desk',
        sublabel: '在課桌上面',
        locationLabel: '③ 右上方・課桌桌面正上方',
        memoryStory: '筆記本或鉛筆盒擺在課桌的桌面上時，要說 It\'s on the desk.',
        examTip: '問句搭配：Where\'s the book? — It\'s on the desk.',
        spatialHint: '看右側課桌「平平的桌面正上方」亮起的黃色鉛筆與書本，要放哪個片語？',
        speechText: "It's on the desk.",
        anchorX: 648,
        anchorY: 204,
        slotX: 83,
        slotY: 13,
      },
      {
        id: 'in_box',
        order: 4,
        label: 'in the box',
        sublabel: '在置物箱裡面',
        locationLabel: '④ 左下方・打開的置物箱內部',
        memoryStory: '東西放進四面圍起來的置物箱內部空間裡，使用介系詞 in：It\'s in the box.',
        examTip: '記法：被四周包住、裝在裡頭就是 in！',
        spatialHint: '看左側置物箱「四面圍住、打開看得見的內部」放著的飲用水與急救包！',
        speechText: "It's in the box.",
        anchorX: 152,
        anchorY: 282,
        slotX: 17,
        slotY: 87,
      },
      {
        id: 'under_chair',
        order: 5,
        label: 'under the chair',
        sublabel: '在椅子下面',
        locationLabel: '⑤ 中下方・椅子四隻腳底下地面',
        memoryStory: '橡皮擦或尺掉到椅子正下方的地板上時，使用介系詞 under：It\'s under the chair.',
        examTip: '記法：被遮在正下方、靠近地板就是 under！',
        spatialHint: '看中間木椅「椅腳底下地板」掉著的綠色小橡皮擦，應該放哪個片語？',
        speechText: "It's under the chair.",
        anchorX: 400,
        anchorY: 334,
        slotX: 50,
        slotY: 87,
      },
      {
        id: 'under_desk',
        order: 6,
        label: 'under the desk',
        sublabel: '在課桌下面（防災掩蔽）',
        locationLabel: '⑥ 右下方・堅固課桌底下安全區',
        memoryStory: '地震來臨時立刻執行 Drop, Cover, Hold on! 躲在堅固課桌底下（under the desk）保護頭頸並緊抓桌腳！',
        examTip: '雙重考點：空間介系詞 under the desk ＋ 地震演練正確位置！',
        spatialHint: '看右側堅固課桌「底下亮起安全盾牌與頭盔」的位置，地震演練時要躲在哪裡？',
        speechText: "It's under the desk. Drop, cover, hold on!",
        anchorX: 648,
        anchorY: 322,
        slotX: 83,
        slotY: 87,
      },
    ],
  },
];

export function getVisualAtlasById(id: string | null | undefined): VisualAtlasSpec | undefined {
  if (!id) return undefined;
  return VISUAL_ATLAS_CATALOG.find((a) => a.id === id);
}

export function getNextVisualAtlasId(currentId: VisualAtlasId): VisualAtlasId {
  const idx = VISUAL_ATLAS_CATALOG.findIndex((a) => a.id === currentId);
  if (idx < 0) return VISUAL_ATLAS_CATALOG[0].id;
  return VISUAL_ATLAS_CATALOG[(idx + 1) % VISUAL_ATLAS_CATALOG.length].id;
}

/**
 * 防原序洗牌（支援 4 張以上）：
 * - 保證洗牌後節點 ID 順序絕不等於原始順序
 * - 優先挑選固定點 <= 1 的排列；若病態 RNG 連抽 32 次未達標，退回確定性左旋 1 格（0 固定點）
 */
export function shuffleAtlasCards<T extends { id: string }>(
  orderedItems: readonly T[],
  rng: AtlasRngFn = Math.random
): T[] {
  const n = orderedItems.length;
  if (n <= 1) return [...orderedItems];

  const correctIds = orderedItems.map((item) => item.id);

  for (let attempt = 0; attempt < 32; attempt++) {
    const copy = [...orderedItems];
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    let fixedPoints = 0;
    for (let i = 0; i < n; i++) {
      if (copy[i].id === correctIds[i]) fixedPoints += 1;
    }
    if (fixedPoints <= 1 && fixedPoints < n) {
      return copy;
    }
  }

  // 確定性 0 固定點錯排（左旋 1 格）
  return [...orderedItems.slice(1), orderedItems[0]];
}

/** 建立全空槽位對應表（slotId -> null） */
export function createEmptyAtlasSlots(atlas: VisualAtlasSpec): AtlasSlotMap {
  const map: AtlasSlotMap = {};
  for (const node of atlas.nodes) {
    map[node.id] = null;
  }
  return map;
}

/**
 * 將待選卡放入拼圖槽位：
 * - 若卡片已在任一槽位中，直接回傳原表（不重複放置）
 * - 若有指定 targetSlotId 且該槽位為空，優先放入該槽位
 * - 否則自動依 nodes 順序補入最前面的第 1 個空槽位
 */
export function placeAtlasCard(
  atlas: VisualAtlasSpec,
  slots: AtlasSlotMap,
  cardId: string,
  targetSlotId?: string | null
): { slots: AtlasSlotMap; placedSlotId: string | null } {
  if (!atlas.nodes.some((n) => n.id === cardId)) {
    return { slots, placedSlotId: null };
  }
  for (const node of atlas.nodes) {
    if (slots[node.id] === cardId) {
      return { slots, placedSlotId: null };
    }
  }

  const chosenSlotId =
    targetSlotId && Object.prototype.hasOwnProperty.call(slots, targetSlotId) && slots[targetSlotId] === null
      ? targetSlotId
      : atlas.nodes.find((n) => (slots[n.id] ?? null) === null)?.id ?? null;

  if (!chosenSlotId) {
    return { slots, placedSlotId: null };
  }

  return {
    slots: { ...slots, [chosenSlotId]: cardId },
    placedSlotId: chosenSlotId,
  };
}

/** 將指定槽位的卡片退回待選區，保留其餘槽位原位不左移 */
export function removeAtlasSlot(slots: AtlasSlotMap, slotId: string): AtlasSlotMap {
  if (!Object.prototype.hasOwnProperty.call(slots, slotId) || slots[slotId] === null) {
    return slots;
  }
  return { ...slots, [slotId]: null };
}

/** 找出某張待選卡目前已放入哪個槽位的 1-based 編號（未放入回傳 null） */
export function findPlacedOrderForCard(
  atlas: VisualAtlasSpec,
  slots: AtlasSlotMap,
  cardId: string
): number | null {
  for (const node of atlas.nodes) {
    if (slots[node.id] === cardId) {
      return node.order;
    }
  }
  return null;
}

/** 批改圖像記憶拼圖（僅於按下「檢查拼圖！」時呼叫，絕不提前破梗） */
export function evaluateAtlasPlacement(
  atlas: VisualAtlasSpec,
  slots: AtlasSlotMap
): AtlasEvaluationResult {
  const totalSlots = atlas.nodes.length;
  let filledCount = 0;
  for (const node of atlas.nodes) {
    if (slots[node.id]) filledCount += 1;
  }
  const missingCount = totalSlots - filledCount;

  if (missingCount > 0) {
    return {
      passed: false,
      reasonKey: 'incomplete',
      totalSlots,
      filledCount,
      missingCount,
      correctCount: 0,
      firstWrongSlotId: null,
      firstWrongOrder: null,
      wrongSlotIds: [],
      hintText: null,
    };
  }

  const wrongSlotIds: string[] = [];
  let firstWrongNode: AtlasNodeSpec | null = null;
  for (const node of atlas.nodes) {
    if (slots[node.id] !== node.id) {
      wrongSlotIds.push(node.id);
      if (!firstWrongNode) firstWrongNode = node;
    }
  }

  if (wrongSlotIds.length === 0) {
    return {
      passed: true,
      reasonKey: 'solved',
      totalSlots,
      filledCount: totalSlots,
      missingCount: 0,
      correctCount: totalSlots,
      firstWrongSlotId: null,
      firstWrongOrder: null,
      wrongSlotIds: [],
      hintText: null,
    };
  }

  return {
    passed: false,
    reasonKey: 'wrong_order',
    totalSlots,
    filledCount: totalSlots,
    missingCount: 0,
    correctCount: totalSlots - wrongSlotIds.length,
    firstWrongSlotId: firstWrongNode!.id,
    firstWrongOrder: firstWrongNode!.order,
    wrongSlotIds,
    hintText: firstWrongNode!.spatialHint,
  };
}

/* ============================================================================
 * 獨立本機儲存（g4_math_lab_visual_atlas_v1，與 60 枚徽章進度檔完全隔離）
 * ========================================================================== */

export function createEmptyVisualAtlasStore(): VisualAtlasStore {
  return {
    schemaVersion: VISUAL_ATLAS_SCHEMA_VERSION,
    atlases: {},
  };
}

export function loadVisualAtlasStore(storage?: Pick<Storage, 'getItem'>): VisualAtlasStore {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!target) return createEmptyVisualAtlasStore();
    const raw = target.getItem(VISUAL_ATLAS_STORAGE_KEY);
    if (!raw) return createEmptyVisualAtlasStore();
    const parsed = JSON.parse(raw) as Partial<VisualAtlasStore>;
    if (!parsed || parsed.schemaVersion !== VISUAL_ATLAS_SCHEMA_VERSION || !parsed.atlases) {
      return createEmptyVisualAtlasStore();
    }
    const clean: Partial<Record<VisualAtlasId, VisualAtlasProgressEntry>> = {};
    for (const spec of VISUAL_ATLAS_CATALOG) {
      const entry = parsed.atlases[spec.id];
      if (entry && typeof entry === 'object') {
        clean[spec.id] = {
          mastered: entry.mastered === true,
          completedCount:
            typeof entry.completedCount === 'number' && entry.completedCount >= 0
              ? Math.floor(entry.completedCount)
              : 0,
          bestAttempts:
            typeof entry.bestAttempts === 'number' && entry.bestAttempts >= 1
              ? Math.floor(entry.bestAttempts)
              : null,
          lastCompletedAt: typeof entry.lastCompletedAt === 'string' ? entry.lastCompletedAt : null,
        };
      }
    }
    return {
      schemaVersion: VISUAL_ATLAS_SCHEMA_VERSION,
      atlases: clean,
    };
  } catch {
    return createEmptyVisualAtlasStore();
  }
}

export function saveVisualAtlasStore(
  store: VisualAtlasStore,
  storage?: Pick<Storage, 'setItem'>
): void {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!target) return;
    target.setItem(VISUAL_ATLAS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // 無痕或禁用儲存環境下靜默忽略
  }
}

export function markVisualAtlasMastered(
  store: VisualAtlasStore,
  atlasId: VisualAtlasId,
  attempts: number,
  completedAtIso: string = new Date().toISOString()
): VisualAtlasStore {
  const safeAttempts = Math.max(1, Math.floor(attempts));
  const prev = store.atlases[atlasId];
  const nextEntry: VisualAtlasProgressEntry = {
    mastered: true,
    completedCount: (prev?.completedCount ?? 0) + 1,
    bestAttempts:
      prev?.bestAttempts != null ? Math.min(prev.bestAttempts, safeAttempts) : safeAttempts,
    lastCompletedAt: completedAtIso,
  };
  return {
    schemaVersion: VISUAL_ATLAS_SCHEMA_VERSION,
    atlases: {
      ...store.atlases,
      [atlasId]: nextEntry,
    },
  };
}

export function resetVisualAtlasStore(storage?: Pick<Storage, 'removeItem'>): VisualAtlasStore {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    target?.removeItem(VISUAL_ATLAS_STORAGE_KEY);
  } catch {
    // 靜默忽略
  }
  return createEmptyVisualAtlasStore();
}

export function getMasteredAtlasCount(store: VisualAtlasStore): number {
  return VISUAL_ATLAS_CATALOG.filter((a) => store.atlases[a.id]?.mastered === true).length;
}
