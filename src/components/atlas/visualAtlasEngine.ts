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
  /** 底圖 viewBox (800×450) 上指向之真實錨點 X */
  anchorX: number;
  /** 底圖 viewBox (800×450) 上指向之真實錨點 Y */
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
  /** 若採 public/atlas/ 無字繪本插畫底圖，填寫檔名（自然 2 張精繪 SVG 維持 undefined） */
  illustrationFile?: string;
  /** 槽位膠囊寬度比例（compact：四季輪外側、standard：繪本插畫、wide：自然三欄實驗桌） */
  slotWidth?: 'compact' | 'standard' | 'wide';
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
    subtitle: '從牌樓、騎樓、前店、天井、後宅一路逛到廟埕廣場，記住先民建築智慧',
    theme: 'amber',
    illustrationFile: 'social-u3-oldstreet.jpg',
    slotWidth: 'standard',
    footnote: '補充記法：早期老街多因河港渡口或交通要道聚集人潮而興起；現代到廟宇參拜也提倡減香、以米代金護空氣！',
    summaryText: '街屋由外到內是百年牌樓、遮雨騎樓、前店做生意、天井採光通風、後宅住家人，右旁廟埕則是聚落信仰與交流中心！',
    nodes: [
      {
        id: 'archway',
        order: 1,
        label: '百年牌樓',
        sublabel: '紅磚雕飾立面',
        locationLabel: '① 左上方・街屋頂部巴洛克山牆',
        memoryStory: '街屋高高立在最上方的紅磚雕飾山牆叫做牌樓，上面刻著花紋與店家商號名稱，就像老街華麗的門面招牌。',
        examTip: '活化老街要保留歷史牌樓與老屋，不能拆光蓋停車場！',
        spatialHint: '看向最左側街屋「最頂端、有紅磚雕刻與華麗弧形山牆」的立面門面喔！',
        anchorX: 112,
        anchorY: 114,
        slotX: 30,
        slotY: 9.5,
      },
      {
        id: 'arcade',
        order: 2,
        label: '遮雨騎樓',
        sublabel: '圓拱遮陽避雨廊',
        locationLabel: '② 左下方・一樓紅磚圓拱走廊',
        memoryStory: '台灣夏天太陽大又常下雨，一樓相連的圓拱半戶外走廊就是騎樓，讓行人與顧客晴天遮陽、雨天也能安心逛街。',
        examTip: '騎樓設計是為了適應台灣「多雨炎熱」的氣候！',
        spatialHint: '看看最左側一樓靠馬路、有紅磚圓拱屋頂讓行人遮陽避雨的走廊通道。',
        anchorX: 112,
        anchorY: 292,
        slotX: 14,
        slotY: 91,
      },
      {
        id: 'front_shop',
        order: 3,
        label: '前店（雜貨店）',
        sublabel: '靠街開門做生意',
        locationLabel: '③ 中左一樓・雜貨店櫃檯與貨架',
        memoryStory: '老街臨街面寬很珍貴，所以房子蓋得窄窄長長：靠近馬路的前段開門擺貨架與秤重做買賣，方便招呼往來客人。',
        examTip: '狹長街屋「前面做買賣、後面住家人」叫做前店後住。',
        spatialHint: '看向中左一樓剖面裡排滿玻璃糖果罐、竹簍米袋與櫃檯做生意的地方。',
        anchorX: 256,
        anchorY: 344,
        slotX: 41,
        slotY: 91,
      },
      {
        id: 'courtyard',
        order: 4,
        label: '採光天井',
        sublabel: '陽光通風綠中庭',
        locationLabel: '④ 正中央・有水井與綠植的露天中庭',
        memoryStory: '狹長街屋中間如果全蓋滿屋頂會又暗又悶熱，先民特地在中段留出露天中庭「天井」，引進陽光、涼風與雨水並設水井。',
        examTip: '天井三大功能：採光、通風、兼作家人洗衣種植物空間！',
        spatialHint: '順著金色陽光束看向街屋正中央露天中庭，裡頭有石頭水井與綠色盆栽。',
        anchorX: 378,
        anchorY: 320,
        slotX: 57,
        slotY: 9.5,
      },
      {
        id: 'rear_home',
        order: 5,
        label: '後宅（起居室）',
        sublabel: '安靜客廳與臥室',
        locationLabel: '⑤ 中右側・圍桌喝茶客廳與樓上臥房',
        memoryStory: '穿過天井來到離馬路最遠的後段空間「後宅」，隔開外面叫賣聲，讓家人安靜圍桌喝茶吃飯、上樓休息睡覺。',
        examTip: '記住空間順序：前店（熱鬧買賣）➔ 天井（採光隔音）➔ 後宅（安靜起居）。',
        spatialHint: '看向中右側剖面：一樓家人圍著圓桌喝茶聊天、二樓擺著溫暖木床的起居區。',
        anchorX: 522,
        anchorY: 358,
        slotX: 68,
        slotY: 91,
      },
      {
        id: 'temple_square',
        order: 6,
        label: '廟埕廣場',
        sublabel: '信仰與聚落中心',
        locationLabel: '⑥ 最右側・燕尾飛簷廟宇與大樹廣場',
        memoryStory: '早年廟宇與前方廟埕不只是鄉親祈福拜拜的地方，更是擺市集、看酬神戲、在大樹下乘涼議事的聚落中心；現代也推行減香與以米代金。',
        examTip: '減香、以米代金是兼顧誠心與空氣健康，不是禁止祈福！',
        spatialHint: '看向最右側屋簷翹起（燕尾飛簷）、門口有香爐、紅燈籠與大榕樹的寬敞廣場。',
        anchorX: 658,
        anchorY: 306,
        slotX: 84,
        slotY: 9.5,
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
    illustrationFile: 'social-u4-indigenous-map.jpg',
    slotWidth: 'standard',
    footnote: '參觀祭典尊重禮儀：出發先查詢規範、不隨意闖進祭場、不任意觸碰祭品、拍照前先徵求同意。',
    summaryText: '北竹苗賽夏矮靈祭、中高山布農射耳祭、東花東阿美豐年祭、南山區排灣五年祭、蘭嶼海上達悟飛魚季！',
    nodes: [
      {
        id: 'saisiyat',
        order: 1,
        label: '賽夏族・矮靈祭',
        sublabel: '竹苗淺山區',
        locationLabel: '① 西北部・新竹與苗栗淺山星夜圍舞',
        memoryStory: '新竹、苗栗一帶的賽夏族在夜色與篝火旁舉行莊嚴的矮靈祭，提醒族人懷抱敬畏、反省與感恩的心，世代傳承文化。',
        examTip: '關鍵位置：台灣西北側（新竹、苗栗淺山星夜圍舞）。',
        spatialHint: '指到台灣最偏西北方（竹苗淺山、夜晚圍著營火跳舞）的標點，是哪一族的祭典？',
        anchorX: 274,
        anchorY: 112,
        slotX: 14.5,
        slotY: 21,
      },
      {
        id: 'bunun',
        order: 2,
        label: '布農族・射耳祭',
        sublabel: '中央山脈高山',
        locationLabel: '② 中部・中央山脈高山弓箭場',
        memoryStory: '居住在中央山脈高山的布農族，在春季農閒期舉辦射耳祭，透過射箭儀式傳承狩獵技藝、長幼敬愛與分享精神。',
        examTip: '高山狩獵文化代表；別和海上的達悟族飛魚季搞混！',
        spatialHint: '這個標點落在台灣正中央高山上，族人正拉開弓箭瞄準靶心喔！',
        anchorX: 392,
        anchorY: 214,
        slotX: 14.5,
        slotY: 46,
      },
      {
        id: 'amis',
        order: 3,
        label: '阿美族・豐年祭',
        sublabel: '花東縱谷與東岸',
        locationLabel: '③ 東部・花蓮與台東海岸圍舞',
        memoryStory: '花東地區的阿美族在夏末小米與稻穀收成後舉辦豐年祭，穿戴繽紛頭飾載歌載舞感謝天地祖靈，並凝聚部落情誼。',
        examTip: '關鍵位置：面向太平洋的台灣東岸（花蓮、台東）。',
        spatialHint: '看向台灣東側面海的海岸，族人戴著羽冠頭飾手牽手豐收歌舞的是哪個祭典？',
        anchorX: 520,
        anchorY: 222,
        slotX: 85,
        slotY: 34,
      },
      {
        id: 'paiwan',
        order: 4,
        label: '排灣族・五年祭',
        sublabel: '南部屏東山區',
        locationLabel: '④ 南部・屏東山區長竹竿刺福球',
        memoryStory: '屏東與南台東山區的排灣族每隔幾年定期舉行五年祭，舉起長長竹竿刺向福球、迎接祖靈回到部落，祈求平安與豐收。',
        examTip: '關鍵位置：台灣南端山區，特色是定期迎祖靈與刺福球。',
        spatialHint: '看向台灣南端山區，族人高舉長竹竿瞄準空中福球的盛大祭儀是哪一族？',
        anchorX: 248,
        anchorY: 328,
        slotX: 14.5,
        slotY: 73,
      },
      {
        id: 'tao',
        order: 5,
        label: '達悟族・飛魚季',
        sublabel: '離島蘭嶼海域',
        locationLabel: '⑤ 東南方外海・蘭嶼拼板舟與飛魚',
        memoryStory: '蘭嶼的達悟族順應春夏黑潮暖流帶來飛魚，划著彩繪拼板舟依招魚祭規範捕撈，季末停止捕抓，展現海洋永續智慧。',
        examTip: '離島海洋文化！看到蘭嶼、拼板舟、飛魚與禁捕永續就選它。',
        spatialHint: '看台灣東南方外海小島旁，族人划著紅白紋飾拼板舟、海面飛魚躍起的是哪項祭儀？',
        anchorX: 604,
        anchorY: 320,
        slotX: 85,
        slotY: 52,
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
    illustrationFile: 'social-u4-seasonal-wheel.jpg',
    slotWidth: 'compact',
    footnote: '易錯提醒：清明節依「太陽節氣」計算，落在國曆約 4 月 4 日或 5 日，不是固定農曆日期喔！',
    summaryText: '順時針記一圈：春節農曆正月初一、清明依太陽節氣（國曆約 4 月 4 日或 5 日）、端午五月初五、中秋八月十五、重陽九月初九！',
    nodes: [
      {
        id: 'spring_festival',
        order: 1,
        label: '春節',
        sublabel: '農曆正月初一',
        calendarKind: 'lunar',
        locationLabel: '① 左上扇區・圍爐火鍋與紅燈籠',
        memoryStory: '農曆新年的第一天，全家人圍爐吃熱騰騰年夜飯、掛紅燈籠、貼春聯與發紅包，辭舊迎新迎接新的一年。',
        examTip: '屬「農曆」節慶，每年對應的國曆日期會跟著變動。',
        spatialHint: '看圓輪左上方掛著紅燈籠、全家圍著火鍋吃年夜飯的扇區，是一年第一個農曆大節日！',
        anchorX: 256,
        anchorY: 112,
        slotX: 12.5,
        slotY: 24,
      },
      {
        id: 'qingming',
        order: 2,
        label: '清明節',
        sublabel: '國曆節氣約 4 月 4 日',
        calendarKind: 'solar_term',
        locationLabel: '② 右上扇區・春日柳樹放風箏踏青',
        memoryStory: '天氣轉暖、柳樹發芽的春季節氣，家人掃墓祭祖、慎終追遠，也常趁著春光到郊外踏青、野餐與放風箏。',
        examTip: '5 節裡唯一的「國曆節氣」！依太陽運行算，每年約國曆 4 月 4 日或 5 日。',
        spatialHint: '看向圓輪右上方柳樹青青、孩子放風箏踏青的扇區——它是唯一依太陽「國曆節氣」算的節日喔！',
        anchorX: 540,
        anchorY: 116,
        slotX: 87.5,
        slotY: 24,
      },
      {
        id: 'dragon_boat',
        order: 3,
        label: '端午節',
        sublabel: '農曆五月初五',
        calendarKind: 'lunar',
        locationLabel: '③ 右下扇區・龍舟競渡與粽子艾草',
        memoryStory: '進入炎熱潮溼的初夏，先民掛艾草、戴香包防蚊蟲避暑，也一起包粽子、划龍舟紀念先人。',
        examTip: '屬「農曆」五月初五，與初夏氣候炎熱多蟲的生活因果相關。',
        spatialHint: '看向圓輪右側河面上龍舟競渡、角落擺著綠粽子與艾草的初夏扇區。',
        anchorX: 590,
        anchorY: 248,
        slotX: 87.5,
        slotY: 55,
      },
      {
        id: 'mid_autumn',
        order: 4,
        label: '中秋節',
        sublabel: '農曆八月十五',
        calendarKind: 'lunar',
        locationLabel: '④ 正下扇區・滿月玉兔與月餅柚子',
        memoryStory: '秋天農作收成、夜空清朗，家人在農曆八月十五齊聚賞滿月、吃月餅與剝柚子，感恩豐收與團圓。',
        examTip: '每年國曆日期不同，不要誤以為固定國曆九月十五日！',
        spatialHint: '看向圓輪正下方掛著大圓滿月、全家賞月吃月餅配柚子的秋夜扇區。',
        anchorX: 468,
        anchorY: 392,
        slotX: 82.5,
        slotY: 85,
      },
      {
        id: 'double_ninth',
        order: 5,
        label: '重陽節',
        sublabel: '農曆九月初九',
        calendarKind: 'lunar',
        locationLabel: '⑤ 中左扇區・秋山登高與黃菊敬老',
        memoryStory: '秋高氣爽的農曆九月初九，家人陪著爺爺奶奶到山林登高賞菊，因為「九九」諧音長長久久，也提醒我們敬老尊賢。',
        examTip: '記法：農曆九月初九重陽節 ➔ 登高、賞菊、敬老！',
        spatialHint: '看向圓輪左中開滿金黃菊花、祖孫牽手到秋天山林健行登高的扇區。',
        anchorX: 210,
        anchorY: 248,
        slotX: 12.5,
        slotY: 55,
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
    slotWidth: 'wide',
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
        anchorX: 162,
        anchorY: 200,
        slotX: 17,
        slotY: 9.5,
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
        anchorX: 320,
        anchorY: 174,
        slotX: 50,
        slotY: 9.5,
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
        anchorX: 644,
        anchorY: 160,
        slotX: 83,
        slotY: 9.5,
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
        anchorX: 244,
        anchorY: 304,
        slotX: 17,
        slotY: 90.5,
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
        anchorX: 482,
        anchorY: 262,
        slotX: 50,
        slotY: 90.5,
      },
      {
        id: 'nonrenewable_energy',
        order: 6,
        label: '非再生能源',
        sublabel: '煤炭・石油・天然氣',
        locationLabel: '⑥ 右下方・火力燃料電廠區',
        memoryStory: '煤炭、石油與天然氣經過極漫長時間才形成，挖完用光很難再補充，燃燒發電也會排放較多二氧化碳。',
        examTip: '日常隨手關燈、搭公車、冷氣 26～28 度就能幫忙減碳。',
        spatialHint: '看最右下方煤礦車、油井抽油機與天然氣儲槽，這類用完很難再生的能源叫什麼？',
        anchorX: 663,
        anchorY: 286,
        slotX: 83,
        slotY: 90.5,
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
    slotWidth: 'wide',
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
        anchorX: 141,
        anchorY: 166,
        slotX: 17,
        slotY: 9.5,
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
        anchorY: 164,
        slotX: 50,
        slotY: 9.5,
      },
      {
        id: 'bulb_series',
        order: 3,
        label: '燈泡串聯（拔一全滅）',
        sublabel: '單一路徑較暗',
        locationLabel: '③ 右上方・雙燈共走一條迴路',
        memoryStory: '兩顆小燈泡排在同一條單一迴路上，亮度會變暗；只要拔掉或燒壞其中 1 顆，形成斷路另一顆也立刻熄滅。',
        examTip: '關鍵視覺：只有 1 個大圈圈，斷一點就全部斷電。',
        spatialHint: '看右上方兩顆燈泡排在同一條單一迴路上（光暈較微弱、拔一顆整圈斷電），這是哪種接法？',
        anchorX: 659,
        anchorY: 162,
        slotX: 83,
        slotY: 9.5,
      },
      {
        id: 'conductor_clip',
        order: 4,
        label: '導體夾（含鉛筆芯）',
        sublabel: '橡皮擦塑膠不通電',
        locationLabel: '④ 左下方・鱷魚夾材質測試口',
        memoryStory: '銅片、鑰匙、迴紋針、鋁箔紙，還有特別的「鉛筆芯」都是導體；橡皮擦、塑膠尺、木棒是不良導體。',
        examTip: '考題常考陷阱：鉛筆芯不是金屬，但它是導體！',
        spatialHint: '看左下方兩支鱷魚夾夾住鉛筆芯，下方並列金屬鑰匙與橡皮擦的測試口，容易通電叫什麼？',
        anchorX: 141,
        anchorY: 294,
        slotX: 17,
        slotY: 90.5,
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
        anchorY: 298,
        slotX: 50,
        slotY: 90.5,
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
        anchorX: 660,
        anchorY: 302,
        slotX: 83,
        slotY: 90.5,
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
    subtitle: '對照近處書桌與遠處同學，再走過發光魔法木橋記熟短母音 i 與長母音 i_e',
    theme: 'indigo',
    illustrationFile: 'english-u3-lost-found.jpg',
    slotWidth: 'standard',
    footnote: '英語核心 6 文具：a book · an eraser · a marker · a pen · a pencil · a ruler。可手動點小喇叭聽標準或慢速發音！',
    summaryText: '近拿 this、遠指 that、母音 eraser 配 an；肯定簡答 Yes, it is. 絕不可縮寫；過魔法橋加靜音 e 讓短 i 變長 i_e！',
    nodes: [
      {
        id: 'near_this',
        order: 1,
        label: 'Is this your pencil?',
        sublabel: '近處手邊用 this',
        locationLabel: '① 左上前景・伸手可及的近處書桌',
        memoryStory: '鉛筆、橡皮擦和繪本就在自己手邊時，問單數物品是不是對方的要用近指 this：Is this your pencil?',
        examTip: '看見「手正靠近／距離很近」就選 this。',
        spatialHint: '看左上前景「手就在旁邊」的黃色鉛筆，問近處單數物品是不是對方的要用哪一句？',
        speechText: 'Is this your pencil?',
        anchorX: 132,
        anchorY: 178,
        slotX: 14.5,
        slotY: 10.5,
      },
      {
        id: 'yes_full',
        order: 2,
        label: 'Yes, it is.',
        sublabel: '肯定簡答不可縮寫',
        locationLabel: '② 前景桌旁・橡皮擦與繪本（肯定回應）',
        memoryStory: '確認是自己的文具（如 an eraser 或 a book）時，要回答完整的 Yes, it is.，兩個字 it 與 is 一定要分開寫。',
        examTip: '雙重考點：肯定簡答絕不可縮寫，且 eraser 母音開頭要配 an eraser！',
        spatialHint: '指向近處書桌上的藍白橡皮擦旁，確認「是自己的」時該用哪句不可縮寫的肯定簡答？',
        speechText: 'Yes, it is. It is an eraser.',
        anchorX: 202,
        anchorY: 196,
        slotX: 40,
        slotY: 10.5,
      },
      {
        id: 'no_short',
        order: 3,
        label: "No, it's not.",
        sublabel: '否定誠實簡答',
        locationLabel: '③ 教室走道・確認非本人文具（否定回應）',
        memoryStory: '如果不是自己的白板筆或鋼筆，要像誠實偵探一樣禮貌回答 No, it\'s not.，再幫忙交還失主或老師。',
        examTip: '否定簡答可以縮寫成 No, it\'s not.',
        spatialHint: '撿到不是自己的文具時，誠實回答「不是我的」應該放入哪一句否定簡答？',
        speechText: "No, it's not.",
        anchorX: 646,
        anchorY: 164,
        slotX: 59,
        slotY: 59,
      },
      {
        id: 'far_that',
        order: 4,
        label: 'Is that your ruler?',
        sublabel: '遠處手指用 that',
        locationLabel: '④ 右上方・遠處同學指著的書桌',
        memoryStory: '直尺、白板筆和鋼筆在遠處同學桌上、需要伸手指過去問時，單數要用遠指 that：Is that your ruler?',
        examTip: '看見「遠處同學伸手指著桌上文具」就選 that。',
        spatialHint: '順著標點看向右上方「遠處同學桌上指著」的直尺，遠指單數問句是哪一張？',
        speechText: 'Is that your ruler?',
        anchorX: 598,
        anchorY: 152,
        slotX: 65.5,
        slotY: 10.5,
      },
      {
        id: 'phonics_short_i',
        order: 5,
        label: 'pig ∕ kit（短 i）',
        sublabel: '無尾 e 唸短母音',
        locationLabel: '⑤ 左下方・魔法木橋前的小粉紅豬',
        memoryStory: '字尾沒有加上靜音 e 的 pig、kit、pin、bit，中間的母音 i 都唸俐落的短母音，記住橋前可愛的小粉紅豬！',
        examTip: '短母音 i 家族：pig · kit · pin · big · six。',
        spatialHint: '看向下方發光木橋「左側草地上的小粉紅豬」，對應還沒加靜音 e 的哪一組母音？',
        speechText: 'pig, kit, pin',
        anchorX: 142,
        anchorY: 382,
        slotX: 34.5,
        slotY: 90,
      },
      {
        id: 'phonics_magic_ie',
        order: 6,
        label: 'bike ∕ kite（i_e）',
        sublabel: '魔法 e 變長母音',
        locationLabel: '⑥ 右下方・過橋後的紅腳踏車與風箏',
        memoryStory: '走過發光魔法木橋加上不發音的尾字 e，前面的 i 就會唸出字母本身的名字（長母音）：bike、kite、pine！',
        examTip: '尾巴靜音 e 不出聲，專心幫前面的 i 變長音！',
        spatialHint: '走過發光木橋看「右側的紅色腳踏車與彩色風箏」，對應加上魔法靜音 e 的哪一組？',
        speechText: 'bike, kite, pine',
        anchorX: 654,
        anchorY: 378,
        slotX: 65.5,
        slotY: 90,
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
    subtitle: '對照紙箱、書桌、椅子與地震躲避位置，一次熟記方位片語、問句與魔法 o_e',
    theme: 'cyan',
    illustrationFile: 'english-u4-classroom-map.jpg',
    slotWidth: 'standard',
    footnote: '地震三口訣：Drop（趴下）➔ Cover（掩護）➔ Hold on（穩住），躲在 under the desk 並遠離窗戶！',
    summaryText: 'in 在紙箱裡、on 在書桌上、under 在椅下與桌下；問位置用 Where\'s ...?，地震立刻躲在 under the desk！',
    nodes: [
      {
        id: 'in_box',
        order: 1,
        label: 'in the box',
        sublabel: '橡皮擦在紙箱裡',
        locationLabel: '① 左下方・敞開紙箱內部',
        memoryStory: '藍白橡皮擦被紙箱四面圍住、裝在裡頭時，使用介系詞 in：It\'s in the box.',
        examTip: '記法：被四周包住、裝在裡面就是 in！',
        spatialHint: '看向左側敞開的瓦楞紙箱「裡面」裝著的大橡皮擦，應該放入哪個方位片語？',
        speechText: "It's in the box.",
        anchorX: 150,
        anchorY: 280,
        slotX: 15,
        slotY: 46,
      },
      {
        id: 'on_desk',
        order: 2,
        label: 'on the desk',
        sublabel: '課本在書桌上面',
        locationLabel: '② 中央・課桌平面正上方',
        memoryStory: '紅色課本平放、接觸在書桌桌面的最上方時，使用介系詞 on：It\'s on the desk.',
        examTip: '記法：on 代表「貼靠接觸在物體表面上」。',
        spatialHint: '看教室正中央木頭書桌「桌面正上方」平放著的紅色課本，對應哪一個方位片語？',
        speechText: "It's on the desk.",
        anchorX: 374,
        anchorY: 248,
        slotX: 42.5,
        slotY: 43,
      },
      {
        id: 'under_chair',
        order: 3,
        label: 'under the chair',
        sublabel: '原子筆在椅子下',
        locationLabel: '③ 中右下方・木椅正下方地板',
        memoryStory: '藍色原子筆掉在木椅正下方的地板上時，要說 It\'s under the chair.（英文小木椅不說 inside 椅面）。',
        examTip: '記法：掉在家具正下方、靠近地板就選 under！',
        spatialHint: '看中右側木頭椅子「四隻腳底下的木地板」躺著一支藍色原子筆，該放哪個片語？',
        speechText: "It's under the chair.",
        anchorX: 508,
        anchorY: 390,
        slotX: 43,
        slotY: 87,
      },
      {
        id: 'under_desk',
        order: 4,
        label: 'under the desk',
        sublabel: 'Drop, Cover, Hold on!',
        locationLabel: '④ 右下方・堅固課桌底下掩蔽區',
        memoryStory: '地震來臨時立刻執行 Drop, Cover, Hold on! 蹲低躲在堅固課桌底下（under the desk）保護頭頸並緊抓桌腳！',
        examTip: '雙重考點：空間介系詞 under the desk ＋ 地震演練正確位置！',
        spatialHint: '看右側堅固課桌「底下蹲低抱緊桌腳」的同學，地震演練時要躲在哪裡？',
        speechText: "It's under the desk. Drop, cover, hold on!",
        anchorX: 682,
        anchorY: 326,
        slotX: 84,
        slotY: 91,
      },
      {
        id: 'where_eraser',
        order: 5,
        label: "Where's the eraser?",
        sublabel: '詢問物品在哪裡',
        locationLabel: '⑤ 黑板左側・位置疑問句重點',
        memoryStory: '想知道單數文具藏在哪個位置時，用 Where\'s（Where is 的縮寫）開頭發問：Where\'s the eraser?',
        examTip: '回答時以 It\'s ＋ 介系詞片語回應（如 It\'s in the box.）。',
        spatialHint: '看向深綠黑板「左側」的句型板書區：想要問「橡皮擦在哪裡？」要用哪一句？',
        speechText: "Where's the eraser? It's in the box.",
        anchorX: 468,
        anchorY: 170,
        slotX: 56.5,
        slotY: 26.5,
      },
      {
        id: 'phonics_magic_oe',
        order: 6,
        label: 'o ➔ o_e（魔法 e）',
        sublabel: 'not➔note · hop➔hope',
        locationLabel: '⑥ 黑板右側・自然發音魔法 e',
        memoryStory: '短母音 o（如 not、hop、hot）字尾加上不發音的靜音 e，就變成長母音 o_e（note、hope、home）！',
        examTip: '看到 note、hope、home 尾端有 e，都是長母音 o_e，不是短母音 o！',
        spatialHint: '看向深綠黑板「右側」的自然發音板書區：哪一張卡片整理了短母音 o 變長母音？',
        speechText: 'not, note, hop, hope, home',
        anchorX: 656,
        anchorY: 170,
        slotX: 83,
        slotY: 26.5,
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
