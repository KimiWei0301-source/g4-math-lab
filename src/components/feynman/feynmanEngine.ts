import {
  DEFAULT_SEMESTER_ID,
  getSemesterStorageKey,
  type SemesterId,
} from '../../core/semesterPacks';
import {
  G4S2_FEYNMAN_LESSONS,
  type G4s2FeynmanLessonId,
} from '../../data/feynman';
import { drawFreshItems } from '../../utils/antiRepeatDeck';
import type { ThinkingTextSegment } from '../thinking/thinkingGamesEngine';

/**
 * 【星狐小老師：費曼特訓室】純邏輯引擎（零 React 依賴、零語音模組相依）
 *
 * - 學期感知雙題庫：g4s1 收錄四上 22 題（數 5、自 4、社 4、英 3、國 6）；g4s2 收錄四下期中 22 題（數 6、自 4、社 3、英 3、國 6）
 * - 每題兩階段選項皆透過 shuffleFeynmanOptions 強制防原序洗牌（含確定性左旋回退）
 * - 答錯判斷絕不洩露正確選項 ID，僅回傳該選項專屬之溫和引導提示
 * - 進度透過 getSemesterStorageKey 獨立讀寫（g4s1 原鍵 g4_math_lab_feynman_v1、g4s2 隔離鍵 g4s2_g4_math_lab_feynman_v1）
 */

export const FEYNMAN_STORAGE_KEY = 'g4_math_lab_feynman_v1' as const;
export const FEYNMAN_SCHEMA_VERSION = 1 as const;

export type FeynmanSubject = 'math' | 'science' | 'social' | 'english' | 'mandarin';

export type FeynmanTheme =
  | 'violet'
  | 'sky'
  | 'emerald'
  | 'crimson'
  | 'orange'
  | 'teal'
  | 'blue'
  | 'amber'
  | 'rose'
  | 'indigo'
  | 'cyan';

export type G4s1FeynmanLessonId =
  | 'math-u6-congruent'
  | 'math-u7-decimal-length'
  | 'math-u8-order-ops'
  | 'math-u9-fraction-denom'
  | 'math-u10-wave-axis'
  | 'sci-u3-dark-room'
  | 'sci-u3-fossil-renewable'
  | 'sci-u4-series-bulb'
  | 'sci-u4-graphite-led'
  | 'soc-u3-eco-worship'
  | 'soc-u3-oldstreet-parking'
  | 'soc-u4-qingming-calendar'
  | 'soc-u4-indigenous-respect'
  | 'eng-u3-this-that'
  | 'eng-u3-magic-e'
  | 'eng-u4-in-on-under'
  | 'man-l07-notice-vs-insight'
  | 'man-l08-flashback'
  | 'man-l09-script-stage'
  | 'man-l10-condense-sentence'
  | 'man-l11-dash-vs-ellipsis'
  | 'man-l12-polysemy-jiaoyang';

export type FeynmanLessonId = G4s1FeynmanLessonId | G4s2FeynmanLessonId;

export type FeynmanRngFn = () => number;

export interface FeynmanStatementOption {
  id: string;
  /** 純文字內容（分數題改寫為中文讀法，畫面搭配 segments 呈現直式分數，絕不含斜線分數） */
  text: string;
  segments?: readonly ThinkingTextSegment[];
  isMisconception: boolean;
  /** 當孩子誤把「正確觀念」當成迷思時，給予該句專屬的溫和琥珀提示（絕不公布答案） */
  wrongHint: string;
  wrongHintSegments?: readonly ThinkingTextSegment[];
  /** 僅英語 3 題填寫純英文朗讀片語（數／自／社嚴格維持 undefined） */
  audioPhrase?: string;
}

export interface FeynmanReasonOption {
  id: string;
  text: string;
  segments?: readonly ThinkingTextSegment[];
  isCorrect: boolean;
  /** 當孩子選到迷思干擾理由時，給予該理由專屬的針對性提示（絕不公布答案） */
  wrongHint: string;
  wrongHintSegments?: readonly ThinkingTextSegment[];
  /** 僅英語 3 題填寫純英文朗讀片語（數／自／社嚴格維持 undefined） */
  audioPhrase?: string;
}

export interface FeynmanEnglishChip {
  id: string;
  label: string;
  /** 純英文例字或短句，僅供英語 3 題手動點擊聽發音 */
  audioPhrase: string;
  /** 選配指定語速（例如 Phonics 0.65 慢速示範）；未指定時沿用頂部標準 0.90 ∕ 慢速 0.65 切換鍵 */
  rate?: number;
}

export interface FeynmanLessonSpec {
  id: FeynmanLessonId;
  /** 所屬學期包識別碼（未填預設為 'g4s1' 四上期末） */
  semesterId?: SemesterId;
  order: number;
  subject: FeynmanSubject;
  subjectLabel: string;
  unitTag: string;
  title: string;
  titleSegments?: readonly ThinkingTextSegment[];
  teaser: string;
  theme: FeynmanTheme;
  /** Step 1 短情境說明 */
  scenarioPrompt: string;
  scenarioSegments?: readonly ThinkingTextSegment[];
  /** 星狐在 Step 1 登場時說的一句可愛開場 */
  foxIntroLine: string;
  /** 恰 3 句星狐筆記（其中恰 1 句 isMisconception === true） */
  statements: readonly [FeynmanStatementOption, FeynmanStatementOption, FeynmanStatementOption];
  /** 恰 3 張「為什麼卡」理由（其中恰 1 張 isCorrect === true） */
  reasons: readonly [FeynmanReasonOption, FeynmanReasonOption, FeynmanReasonOption];
  /** Step 2 答對時顯示的 1 句白話總結 */
  teacherSummary: string;
  teacherSummarySegments?: readonly ThinkingTextSegment[];
  /** Step 3 親子 30 秒口說任務卡（免打字，鼓勵不看螢幕說給爸媽聽） */
  speakingMission: string;
  speakingMissionSegments?: readonly ThinkingTextSegment[];
  /** Step 3 折疊條與家長小筆記顯示之「1 句爸媽聽講檢核點」 */
  parentCheckPoint: string;
  parentCheckSegments?: readonly ThinkingTextSegment[];
  parentCheckKeywords: readonly string[];
  /** 僅英語 3 題提供之純英文手動試聽小卡（數／自／社嚴格為 undefined） */
  englishChips?: readonly FeynmanEnglishChip[];
}

export interface FeynmanSubjectTab {
  id: 'all' | FeynmanSubject;
  label: string;
  count: number;
}

export interface FeynmanProgressEntry {
  taught: boolean;
  parentStamped: boolean;
  updatedAt: string | null;
}

export interface FeynmanStore {
  schemaVersion: typeof FEYNMAN_SCHEMA_VERSION;
  lessons: Partial<Record<FeynmanLessonId, FeynmanProgressEntry>>;
}

export type Step1EvaluationResult =
  | {
      passed: false;
      reasonKey: 'none_selected' | 'wrong_statement';
      hintText: string;
      hintSegments?: readonly ThinkingTextSegment[];
    }
  | {
      passed: true;
      reasonKey: 'caught_misconception';
      caughtStatement: FeynmanStatementOption;
    };

export type Step2EvaluationResult =
  | {
      passed: false;
      reasonKey: 'none_selected' | 'wrong_reason';
      hintText: string;
      hintSegments?: readonly ThinkingTextSegment[];
    }
  | {
      passed: true;
      reasonKey: 'explained_correctly';
      summaryText: string;
      summarySegments?: readonly ThinkingTextSegment[];
    };

export interface FeynmanParentSummaryItem {
  lesson: FeynmanLessonSpec;
  entry: FeynmanProgressEntry;
  status: 'pending_stamp' | 'stamped';
}

const FRAC_ONE_QUARTER: ThinkingTextSegment = {
  kind: 'fraction',
  value: { whole: 0, numerator: 1, denominator: 4 },
};

const FRAC_ONE_HALF: ThinkingTextSegment = {
  kind: 'fraction',
  value: { whole: 0, numerator: 1, denominator: 2 },
};

const FRAC_TWO_QUARTERS: ThinkingTextSegment = {
  kind: 'fraction',
  value: { whole: 0, numerator: 2, denominator: 4 },
};

export const FEYNMAN_LESSONS: readonly FeynmanLessonSpec[] = [
  /* ===================== 數學（5 題，康軒四上 U6～U10） ===================== */
  {
    id: 'math-u6-congruent',
    order: 1,
    subject: 'math',
    subjectLabel: '數學',
    unitTag: 'U6 三角形',
    title: '旋轉翻轉還算全等嗎？',
    teaser: '方向轉了個彎，形狀大小有變嗎？',
    theme: 'violet',
    scenarioPrompt: '星狐拿著兩張剪好的全等三角形紙卡，把右邊那張轉一圈再翻面後，寫了 3 句筆記：',
    foxIntroLine: '咦？右邊那張轉方向之後長得怪怪的，快幫我看看哪句想歪了！',
    statements: [
      {
        id: 's1-true-overlap',
        text: '如果兩張三角形紙卡能完全疊合在一起，它們就是全等三角形。',
        isMisconception: false,
        wrongHint: '這句其實是對的喔！「能完全疊合、沒有多出來也沒少一塊」正是全等最直接的特徵，再看看另外兩句！',
      },
      {
        id: 's2-misconception',
        text: '三角形旋轉或翻轉後看起來方向不同，所以不算全等三角形。',
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's3-true-parts',
        text: '全等三角形疊合時，互相重疊的邊叫對應邊，長度會一樣長。',
        isMisconception: false,
        wrongHint: '這句沒有想歪喔！完全疊合時，對應邊等長、對應角也會一樣大，試著檢查方向改變那一句吧！',
      },
    ],
    reasons: [
      {
        id: 'r1-correct',
        text: '全等看的是對應邊長與對應角度是否完全相同，就像餅乾轉方向或翻面，大小形狀都不會變。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r2-wrong-color',
        text: '只要兩張紙卡顏色一樣、而且都是三角形，不用比邊長和角度就一定是全等。',
        isCorrect: false,
        wrongHint: '想想看，一大一小兩片同顏色的三角飯糰能完全疊合嗎？全等看的不是顏色喔，再選一張！',
      },
      {
        id: 'r3-wrong-flip-shrink',
        text: '把紙卡翻面時，角會自動變小一點，只有往右平移才算全等。',
        isCorrect: false,
        wrongHint: '真的把課本或三角板翻面看看，它的邊會縮水、角會變小嗎？再挑一個更合理的理由吧！',
      },
    ],
    teacherSummary: '全等看的是對應邊長與對應角度是否完全相同，轉動或翻面不會改變形狀大小。',
    speakingMission: '不看螢幕，用 30 秒跟爸媽舉一個生活例子（像三角板、拼圖或餅乾），說明為什麼三角形轉方向或翻面後還是全等三角形！',
    parentCheckPoint: '孩子有說到「轉動或翻面不會改變邊長和角度（能完全疊合）」即過關。',
    parentCheckKeywords: ['對應邊長', '對應角度', '完全疊合'],
  },
  {
    id: 'math-u7-decimal-length',
    order: 2,
    subject: 'math',
    subjectLabel: '數學',
    unitTag: 'U7 小數',
    title: '1.25 比 1.5 大嗎？',
    teaser: '小數位數比較多，數值就比較大？',
    theme: 'sky',
    scenarioPrompt: '賽車計時螢幕出現 1.25 秒和 1.5 秒，星狐數了數上面的數字個數，寫下 3 句筆記：',
    foxIntroLine: '1.25 有三個數字耶，感覺份量特別重！我有哪一句搞混了嗎？',
    statements: [
      {
        id: 's1-misconception',
        text: '1.25 有三個數字、1.5 只有兩個數字，所以 1.25 比 1.5 大。',
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's2-true-place',
        text: '在 1.5 這個小數裡，數字 5 住在十分位，代表 5 個 0.1。',
        isMisconception: false,
        wrongHint: '這句是正確的定位觀念喔！小數點右邊第一位就是十分位，再檢查另一句把數字個數拿來比大小的說法！',
      },
      {
        id: 's3-true-zero',
        text: '在 1.5 的最右邊補 0 寫成 1.50，代表的大小和原來一樣。',
        isMisconception: false,
        wrongHint: '這句沒有錯喔！1 公尺 50 公分就是 1.50 公尺，也等於 1.5 公尺，去看看哪一句比錯方法了吧！',
      },
    ],
    reasons: [
      {
        id: 'r1-wrong-int',
        text: '只要先把小數點遮起來，直接把 125 跟 15 比大小就最快。',
        isCorrect: false,
        wrongHint: '把小數點直接拿掉會讓位值亂掉喔！1.5 其實要對齊百分位看成 1.50，再挑一張試試！',
      },
      {
        id: 'r2-correct',
        text: '比小數要從高位往低位逐位比，1.5 等於 1.50，個位相同時比十分位，5 大於 2，所以 1.5 比較大。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r3-wrong-shorter',
        text: '因為小數位數越短的數永遠越大，所以不管寫什麼，兩位都比三位大。',
        isCorrect: false,
        wrongHint: '反例來囉！1.95 和 1.2 誰比較大呢？不是看誰短，要對齊「位值」一位一位比喔！',
      },
    ],
    teacherSummary: '比小數要從高位往低位逐位比，1.5 等於 1.50，十分位 5 大於 2。',
    speakingMission: '不看螢幕，用 30 秒把 1.25 公尺和 1.5 公尺（或錢幣 1.50）講給爸媽聽，解釋為什麼不能直接數「誰的數字比較多」！',
    parentCheckPoint: '孩子有說到「從高位逐位比」以及「1.5 = 1.50，十分位 5 大於 2」即過關。',
    parentCheckKeywords: ['高位往低位', '1.50', '十分位 5 > 2'],
  },
  {
    id: 'math-u8-order-ops',
    order: 3,
    subject: 'math',
    subjectLabel: '數學',
    unitTag: 'U8 整數四則',
    title: '20 - 3 × 4 誰先算？',
    teaser: '加減乘除排一起，一路從左算過去？',
    theme: 'emerald',
    scenarioPrompt: '星狐拿 20 元買了 3 顆各 4 元的糖果，列式成 20 - 3 × 4，並記下 3 句筆記：',
    foxIntroLine: '我都乖乖從左邊讀到右邊算，怎麼找回來的錢變成 68 元了呢？',
    statements: [
      {
        id: 's1-true-group',
        text: '算式裡的 3 × 4，代表 3 顆 4 元糖果一共花掉 12 元。',
        isMisconception: false,
        wrongHint: '這句算得非常正確喔！3 組 4 合起來確實是 12 元，再看看哪一句違反了運算順序！',
      },
      {
        id: 's2-true-paren',
        text: '如果算式寫成 (20 - 3) × 4，因為有括號，才要先算 20 - 3。',
        isMisconception: false,
        wrongHint: '這句完全正確喔！括號就像 VIP 通行證，有括號才要先算裡面，找找沒有括號那一句吧！',
      },
      {
        id: 's3-misconception',
        text: '算 20 - 3 × 4 時，從左到右先算 20 - 3 = 17 再乘 4。',
        isMisconception: true,
        wrongHint: '',
      },
    ],
    reasons: [
      {
        id: 'r1-wrong-right',
        text: '所有數學算式一律要「從右邊往左邊」倒著算，所以要先算 3 × 4。',
        isCorrect: false,
        wrongHint: '如果是 20 - 5 - 3，從右往左算會出錯喔！這題先算 3 × 4 不是因為它在右邊，再想想看！',
      },
      {
        id: 'r2-wrong-small',
        text: '看到比較小的數字要優先合併，因為 3 和 4 比 20 小，所以先算。',
        isCorrect: false,
        wrongHint: '如果改成 100 - 9 × 8 還是要先算 9 × 8 喔！決定先後的是「運算符號」，不是數字大小！',
      },
      {
        id: 'r3-correct',
        text: '3 × 4 代表 3 組 4（一整包要先算清楚），四則運算規則是先乘除後加減，有括號先算括號內。',
        isCorrect: true,
        wrongHint: '',
      },
    ],
    teacherSummary: '3 × 4 代表 3 組 4，四則運算規則先乘除後加減（有括號先算括號內）。',
    speakingMission: '不看螢幕，用「帶 20 元買 3 顆 4 元糖果」的故事，在 30 秒內告訴爸媽為什麼 20 - 3 × 4 要先算 3 × 4 才合理！',
    parentCheckPoint: '孩子能結合「先算 3 組 4（花掉 12 元）」與「先乘除後加減、有括號先算括號」即過關。',
    parentCheckKeywords: ['3 組 4', '先乘除後加減', '括號優先'],
  },
  {
    id: 'math-u9-fraction-denom',
    order: 4,
    subject: 'math',
    subjectLabel: '數學',
    unitTag: 'U9 分數',
    title: '四分之一比二分之一多？',
    titleSegments: [
      FRAC_ONE_QUARTER,
      { kind: 'text', text: '比' },
      FRAC_ONE_HALF,
      { kind: 'text', text: '多嗎？' },
    ],
    teaser: '分母數字越大，每一份反而越大還越小？',
    theme: 'crimson',
    scenarioPrompt: '維修站有兩桶一模一樣大的汽油，星狐比較四分之一桶油和二分之一桶油，寫下 3 句筆記：',
    scenarioSegments: [
      { kind: 'text', text: '維修站有兩桶一模一樣大的汽油，星狐比較' },
      FRAC_ONE_QUARTER,
      { kind: 'text', text: '桶油和' },
      FRAC_ONE_HALF,
      { kind: 'text', text: '桶油，寫下 3 句筆記：' },
    ],
    foxIntroLine: '4 明明比 2 大呀，為什麼車長說我挑到比較少的那桶油？',
    statements: [
      {
        id: 's1-true-denom',
        text: '四分之一桶油的分母 4，表示把 1 整桶油平分成 4 等份。',
        segments: [
          FRAC_ONE_QUARTER,
          { kind: 'text', text: '桶油的分母 ' },
          { kind: 'strong', text: '4' },
          { kind: 'text', text: '，表示把 1 整桶油平分成 4 等份。' },
        ],
        isMisconception: false,
        wrongHint: '這句是對的喔！分母代表「1 整桶被平分成幾份」，再檢查看看星狐怎麼比較這兩桶油！',
      },
      {
        id: 's2-misconception',
        text: '四分之一的分母 4 比二分之一的分母 2 大，所以四分之一桶油比二分之一桶油多。',
        segments: [
          FRAC_ONE_QUARTER,
          { kind: 'text', text: '的分母 4 比' },
          FRAC_ONE_HALF,
          { kind: 'text', text: '的分母 2 大，所以' },
          FRAC_ONE_QUARTER,
          { kind: 'text', text: '桶油比' },
          FRAC_ONE_HALF,
          { kind: 'text', text: '桶油多。' },
        ],
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's3-true-equal',
        text: '2 個四分之一桶合起來是四分之二桶，和二分之一桶一樣多。',
        segments: [
          { kind: 'text', text: '2 個' },
          FRAC_ONE_QUARTER,
          { kind: 'text', text: '桶合起來是' },
          FRAC_TWO_QUARTERS,
          { kind: 'text', text: '桶，和' },
          FRAC_ONE_HALF,
          { kind: 'text', text: '桶一樣多。' },
        ],
        isMisconception: false,
        wrongHint: '這句其實很準確喔！把 1 桶分 4 份拿 2 份剛好是一半，再找找哪一句比反了！',
      },
    ],
    reasons: [
      {
        id: 'r1-wrong-num-add',
        text: '因為把分子和分母加起來，2 加 1 比較少，所以要改選加起來大的。',
        isCorrect: false,
        wrongHint: '分數不是把分子和分母拿來相加喔！想像 1 張披薩分給 2 人和分給 4 人，誰吃到的片比較大？',
      },
      {
        id: 'r2-correct',
        text: '同一桶油平分給越多人（分母越大），每一份反而越小，所以四分之一桶比二分之一桶少。',
        segments: [
          { kind: 'text', text: '同一桶油平分給越多人（分母越大），每一份反而越小，所以' },
          FRAC_ONE_QUARTER,
          { kind: 'text', text: '桶比' },
          FRAC_ONE_HALF,
          { kind: 'text', text: '桶少。' },
        ],
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r3-wrong-same',
        text: '只要分子都是 1，不管分母寫 2 還是 4，每一份其實都一樣大。',
        isCorrect: false,
        wrongHint: '分子都是 1 只代表「都各拿 1 份」，但平分的份數不同，每 1 份的大小會一樣嗎？再選一次！',
      },
    ],
    teacherSummary: '同一桶油平分給越多人（分母越大），每一份反而越小。',
    speakingMission: '不看螢幕，用「分同一張披薩或同一桶油」當比喻，在 30 秒內教爸媽分辨四分之一和二分之一誰比較大！',
    speakingMissionSegments: [
      { kind: 'text', text: '不看螢幕，用「分同一張披薩或同一桶油」當比喻，在 30 秒內教爸媽分辨' },
      FRAC_ONE_QUARTER,
      { kind: 'text', text: '和' },
      FRAC_ONE_HALF,
      { kind: 'text', text: '誰比較大！' },
    ],
    parentCheckPoint: '孩子有強調「同一份整體平分給越多人（分母越大），每份反而越小」即過關。',
    parentCheckKeywords: ['同一桶（整體）', '分母越大', '每份越小'],
  },
  {
    id: 'math-u10-wave-axis',
    order: 5,
    subject: 'math',
    subjectLabel: '數學',
    unitTag: 'U10 統計圖',
    title: '柱子高兩倍就是兩倍多？',
    teaser: '縱軸出現波浪省略符號時要看哪裡？',
    theme: 'orange',
    scenarioPrompt: '星狐看一張縱軸有「波浪省略符號」的長條圖（刻度從 0 直接跳 100、110、120），寫了 3 句筆記：',
    foxIntroLine: '這根柱子目測比隔壁高一倍，我不用看刻度就能直接報答案了吧？',
    statements: [
      {
        id: 's1-misconception',
        text: '長條圖縱軸有波浪省略符號時，柱子看起來高兩倍就代表數量是兩倍。',
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's2-true-purpose',
        text: '波浪省略符號能把前面沒用到的空白刻度折疊起來，讓差距看得更清楚。',
        isMisconception: false,
        wrongHint: '這句講對了省略符號的用途喔！它就像把長紙條空白處折起來，再找哪一句被視覺高度騙了！',
      },
      {
        id: 's3-true-read',
        text: '想知道某根柱子的真實數量，應該順著柱子頂端對齊縱軸的刻度數字。',
        isMisconception: false,
        wrongHint: '這句是超棒的讀圖習慣喔！既然要看刻度數字，那另一句只憑眼睛猜倍數的話對嗎？',
      },
    ],
    reasons: [
      {
        id: 'r1-wrong-broken',
        text: '只要長條圖出現波浪符號，就表示這張圖畫錯了，裡面的數字全部不能相信。',
        isCorrect: false,
        wrongHint: '波浪省略符號是正式又常見的畫法喔，數字本身沒錯！出錯的是「直接用柱子高度比倍數」，再選一張！',
      },
      {
        id: 'r2-wrong-width',
        text: '比較數量倍數要改量柱子的「寬度」，高度本來就只是裝飾用的。',
        isCorrect: false,
        wrongHint: '長條圖每根柱子寬度都會畫一樣寬喔！真正要注意的是縱軸被折疊的那一段刻度！',
      },
      {
        id: 'r3-correct',
        text: '省略符號把下面空白刻度折疊了，柱子下半截藏起來了，比較實際倍數一定要讀出真實刻度數值。',
        isCorrect: true,
        wrongHint: '',
      },
    ],
    teacherSummary: '省略符號把下面空白刻度折疊了，比較實際倍數一定要讀出真實刻度數值。',
    speakingMission: '不看螢幕，用 30 秒提醒爸媽：如果看到新聞長條圖左邊有波浪省略符號，為什麼不能只看柱子「高一倍」就下結論？',
    parentCheckPoint: '孩子有說到「下面空白刻度被折疊／省略，要直接讀真實刻度數值來比」即過關。',
    parentCheckKeywords: ['空白刻度折疊', '不能只目測高度', '讀真實數值'],
  },

  /* ===================== 自然（4 題，南一四上 U3～U4） ===================== */
  {
    id: 'sci-u3-dark-room',
    order: 6,
    subject: 'science',
    subjectLabel: '自然',
    unitTag: 'U3 光和能源',
    title: '全黑房間等一下看得見？',
    teaser: '眼睛自己會發光，還是需要光線進來？',
    theme: 'teal',
    scenarioPrompt: '星狐走進一間門窗封死、完全沒有任何光源的密閉暗房，寫下 3 句實驗猜想：',
    foxIntroLine: '我只要把眼睛睜得大大的、等個五分鐘，應該就能看清楚桌上的玩具了吧？',
    statements: [
      {
        id: 's1-true-reflect',
        text: '書本和玩具自己不會發光，白天能看見它們是因為它們反射了光線。',
        isMisconception: false,
        wrongHint: '這句非常正確喔！大部分物體都是靠「反射光線」進入眼睛才被看見，再看看另外兩句！',
      },
      {
        id: 's2-true-source',
        text: '點亮手電筒後，光線照到物體再反射進眼睛，我們就能看見物體。',
        isMisconception: false,
        wrongHint: '這句把「光源 ➔ 物體 ➔ 眼睛」的路徑說得很清楚喔！找出沒有光時出錯的那一句！',
      },
      {
        id: 's3-misconception',
        text: '全黑沒有任何光源的密閉房間，只要把眼睛睜大等一下就能看見東西。',
        isMisconception: true,
        wrongHint: '',
      },
    ],
    reasons: [
      {
        id: 'r1-correct',
        text: '眼睛自己不會發光，必須接收到物體發出或反射的光線才看得見，完全沒有光就什麼都看不到。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r2-wrong-color',
        text: '其實只看得到白色的東西，因為白色自己永遠會發出微弱的亮光。',
        isCorrect: false,
        wrongHint: '白色只是比較會「反射」別人的光，如果現場一絲光線都沒有，白色也反射不出東西喔！再選一次！',
      },
      {
        id: 'r3-wrong-wait',
        text: '其實是等五分鐘太短，只要把眼睛張大等一小時，瞳孔就會發射光束照亮房間。',
        isCorrect: false,
        wrongHint: '平時關燈後「慢慢看清楚」，是因為窗外或門縫還有一點點微光喔！眼睛本身並不會發射光束。',
      },
    ],
    teacherSummary: '眼睛必須接收到物體發出或反射的光線才看得見，沒有光就什麼都看不到。',
    speakingMission: '不看螢幕，用 30 秒告訴爸媽：平常晚上關燈後還看得到模糊的床，和「完全無光的密閉暗房」有什麼差別？',
    parentCheckPoint: '孩子有說到「需要發出或反射的光線進入眼睛，平常看得到是因為門縫或窗外還有微光」即過關。',
    parentCheckKeywords: ['光源／反射光', '進入眼睛', '平常有微光'],
  },
  {
    id: 'sci-u3-fossil-renewable',
    order: 7,
    subject: 'science',
    subjectLabel: '自然',
    unitTag: 'U3 光和能源',
    title: '石油煤炭是用不完的？',
    teaser: '天然地底資源，就等於再生能源嗎？',
    theme: 'emerald',
    scenarioPrompt: '參觀低碳能源館後，星狐整理了「再生能源」與「非再生能源」的 3 句筆記：',
    foxIntroLine: '石油和煤炭都是大自然自己生成的，那應該算再生能源吧？快幫我檢查！',
    statements: [
      {
        id: 's1-true-solar',
        text: '太陽能、風力與水力在自然界可以不斷補充，屬於再生能源。',
        isMisconception: false,
        wrongHint: '這句分類完全正確喔！陽光、風和流水都能持續循環補充，再檢查看看地底燃料那一句！',
      },
      {
        id: 's2-misconception',
        text: '石油和煤炭都是天然地底資源，所以是用不完的再生能源。',
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's3-true-save',
        text: '隨手關燈、多搭大眾運輸，能減少能源消耗並降低空氣汙染。',
        isMisconception: false,
        wrongHint: '這句是正確又實用的節能做法喔！試著找出把能源分類搞混的那一句吧！',
      },
    ],
    reasons: [
      {
        id: 'r1-wrong-factory',
        text: '因為石油和煤炭都是人類在工廠裡用塑膠做出來的，不是天然的。',
        isCorrect: false,
        wrongHint: '相反喔！很多塑膠反而是用石油做的。石油和煤炭確實是天然形成，關鍵在於「形成要花多久時間」！',
      },
      {
        id: 'r2-correct',
        text: '煤、石油、天然氣需要數千萬年才能形成、開採完會耗盡，屬於非再生能源；太陽能、風力、水力才是再生能源。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r3-wrong-rain',
        text: '只要下過幾場大雨，地底下的煤炭和石油就會在隔天立刻補滿。',
        isCorrect: false,
        wrongHint: '雨水能補充水庫的水力，但地底下的化石燃料形成極度緩慢，無法靠下雨補滿喔！再選一張！',
      },
    ],
    teacherSummary: '煤、石油、天然氣形成極慢、開採完會耗盡，屬於非再生能源；太陽能、風力、水力才是再生能源。',
    speakingMission: '不看螢幕，用 30 秒跟爸媽各舉 2 個「再生能源」和「非再生能源」，再說明為什麼天然的不一定用不完！',
    parentCheckPoint: '孩子能舉出再生（太陽／風／水）與非再生（煤／石油／天然氣），並點出「形成極慢會耗盡」即過關。',
    parentCheckKeywords: ['形成極慢會耗盡', '煤／石油／天然氣', '太陽／風／水力'],
  },
  {
    id: 'sci-u4-series-bulb',
    order: 8,
    subject: 'science',
    subjectLabel: '自然',
    unitTag: 'U4 電路好好玩',
    title: '串聯拔一顆，另一顆更亮？',
    teaser: '燈泡排在同一條線上，少一顆會怎樣？',
    theme: 'blue',
    scenarioPrompt: '星狐用 1 顆電池把兩顆小燈泡接成「串聯電路」（連成同一圈），準備拔掉其中一顆燈泡：',
    foxIntroLine: '少了一顆燈泡搶電力，剩下的那顆應該會變得超級亮對吧？',
    statements: [
      {
        id: 's1-misconception',
        text: '兩顆燈泡串聯時，拔掉其中一顆，剩下的燈泡會得到全部電力變兩倍亮。',
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's2-true-loop',
        text: '電流必須從電池正極出發，沿著完整通路流回負極，燈泡才會亮。',
        isMisconception: false,
        wrongHint: '這句是電路的基本規則喔！照著這條規則想一想：在單一圈裡拔掉一顆燈泡，還是完整通路嗎？',
      },
      {
        id: 's3-true-parallel',
        text: '如果改接成並聯（各有獨立支線），拔掉一顆時，另一顆仍可維持通路發亮。',
        isMisconception: false,
        wrongHint: '這句說得沒錯喔！並聯像分岔的雙線道，這條不通還有另一條；去檢查「串聯」那一句吧！',
      },
    ],
    reasons: [
      {
        id: 'r1-correct',
        text: '串聯像單線道，電流只有一條路可走；拔掉一顆燈泡就形成斷路，電流過不去，另一顆也會熄滅。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r2-wrong-empty',
        text: '因為拔掉燈泡的那一瞬間，電池裡的所有電力會馬上漏光消失。',
        isCorrect: false,
        wrongHint: '電池沒有漏光喔！如果把燈泡再裝回去，兩顆燈泡還是會亮，問題出在「電線迴路有沒有斷開」！',
      },
      {
        id: 'r3-wrong-jump',
        text: '電流會自己從空燈座跳過空氣過去，只是跳過去以後懶得發亮。',
        isCorrect: false,
        wrongHint: '一般乾電池的小電路裡，空氣是不良導體（絕緣體），電流沒辦法直接跳過去喔！再選一張！',
      },
    ],
    teacherSummary: '串聯像單線道，電流只有一條路，拔掉一顆形成斷路，另一顆也會熄滅。',
    speakingMission: '不看螢幕，用「單線道 vs. 雙線道馬路」的比喻，在 30 秒內告訴爸媽為什麼串聯燈泡拔掉一顆時，另一顆會一起熄滅！',
    parentCheckPoint: '孩子有說到「串聯只有一條路徑，拔掉變成斷路，另一顆也熄滅」即過關。',
    parentCheckKeywords: ['單線道／一條路', '斷路', '另一顆熄滅'],
  },
  {
    id: 'sci-u4-graphite-led',
    order: 9,
    subject: 'science',
    subjectLabel: '自然',
    unitTag: 'U4 電路好好玩',
    title: '鉛筆芯與 LED 接法陷阱',
    teaser: '非金屬都不導電？LED 隨便接都會亮？',
    theme: 'sky',
    scenarioPrompt: '星狐把鉛筆芯和發光二極體（LED）拿來做通路測試，寫下 3 句筆記：',
    foxIntroLine: '鉛筆芯看起來黑黑的又不是金屬，LED 又跟小燈泡一樣，隨便接應該就行吧？',
    statements: [
      {
        id: 's1-true-copper',
        text: '電線裡面的銅絲容易讓電流通過，屬於導體；外層塑膠皮是絕緣體。',
        isMisconception: false,
        wrongHint: '這句完全正確喔！銅線導電、塑膠皮保護手不被電到，再檢查鉛筆芯和 LED 那一句吧！',
      },
      {
        id: 's2-true-bulb',
        text: '傳統鎢絲小燈泡沒有正負極方向限制，接通燈泡底部與側邊金屬就會亮。',
        isMisconception: false,
        wrongHint: '這句沒有錯喔！傳統小燈泡確實正反接都會亮，那 LED 和鉛筆芯也一樣嗎？',
      },
      {
        id: 's3-misconception',
        text: '削尖的鉛筆芯不能導電，而且 LED 兩隻腳隨便接正負極都會亮。',
        isMisconception: true,
        wrongHint: '',
      },
    ],
    reasons: [
      {
        id: 'r1-wrong-wood',
        text: '其實是鉛筆外面的木頭能導電，而且 LED 要把兩隻腳折成一樣長才不會亮反。',
        isCorrect: false,
        wrongHint: '乾燥木頭是絕緣體不會導電喔！LED 之所以設計「一長一短」，就是為了讓我們分辨正負極方向！',
      },
      {
        id: 'r2-wrong-short-pos',
        text: '鉛筆芯雖然可以導電，但 LED 必須短腳接正極（＋）、長腳接負極（－）才會亮。',
        isCorrect: false,
        wrongHint: '你答對鉛筆芯囉！不過 LED 的長短腳口訣接反了，記住「長正短負」，再選一次！',
      },
      {
        id: 'r3-correct',
        text: '鉛筆芯含石墨是導體可通電；LED 像單行道有方向性，必須長腳接正極（＋）、短腳接負極（－）才會亮。',
        isCorrect: true,
        wrongHint: '',
      },
    ],
    teacherSummary: '鉛筆芯含石墨是導體可通電；LED 有方向性，必須長腳接正極（＋）、短腳接負極（－）才會亮。',
    speakingMission: '不看螢幕，在 30 秒內考考爸媽兩題：① 削尖的鉛筆芯能不能導電、為什麼？② LED 的長腳和短腳各要接電池哪一極？',
    parentCheckPoint: '孩子有說到「鉛筆芯含石墨可導電」與「LED 長腳接正極、短腳接負極」即過關。',
    parentCheckKeywords: ['石墨是導體', 'LED 有方向性', '長正短負'],
  },

  /* ===================== 社會（4 題，康軒四上 U3～U4） ===================== */
  {
    id: 'soc-u3-eco-worship',
    order: 10,
    subject: 'social',
    subjectLabel: '社會',
    unitTag: 'U3 傳統信仰',
    title: '金紙燒越多才越虔誠嗎？',
    teaser: '敬神心意與家鄉空氣能一起兼顧嗎？',
    theme: 'amber',
    scenarioPrompt: '星狐跟著家人到家鄉廟宇參拜，看到「一爐一香、以米代金」的告示牌，寫了 3 句筆記：',
    foxIntroLine: '我看過煙很大很大的畫面，如果香點少一點、金紙少燒一點，會不會不夠虔誠？',
    statements: [
      {
        id: 's1-true-center',
        text: '傳統廟宇不只是祈福的地方，也常是居民交流與舉辦活動的生活中心。',
        isMisconception: false,
        wrongHint: '這句講對了廟宇在社區的角色喔！以前大家也常在廟口聚會看戲，再檢查另外兩句！',
      },
      {
        id: 's2-misconception',
        text: '拜拜一定要燒大量金紙、點很多香才算虔誠，減香不環保沒關係。',
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's3-true-rice',
        text: '許多廟宇推廣「以米代金」或集中焚燒，能把平安米帶回家分享又減少煙害。',
        isMisconception: false,
        wrongHint: '這句是現代友善環境的好做法喔！把心意留住、把煙霧減少，找出想法太死板的那一句吧！',
      },
    ],
    reasons: [
      {
        id: 'r1-correct',
        text: '虔誠在於心意與尊敬，現代推動雙手合十、減香與以米代金，既敬神又守護家鄉空氣與大家健康。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r2-wrong-ban',
        text: '因為傳統信仰已經過時了，所以大家以後完全不可以走進廟宇拜拜。',
        isCorrect: false,
        wrongHint: '我們要珍惜與尊重傳統文化喔！環保祭祀是「保留敬意、調整方式」，並不是禁止參拜！',
      },
      {
        id: 'r3-wrong-cost',
        text: '減香只是因為香爐太小插不下，燒金紙產生的煙其實對空氣完全沒影響。',
        isCorrect: false,
        wrongHint: '大量燃燒香與金紙會產生細懸浮微粒與煙霧，影響附近居民和參拜者的呼吸健康喔！再選一次！',
      },
    ],
    teacherSummary: '虔誠在於心意，現代推動雙手合十、減香與以米代金，既敬神又守護家鄉空氣健康。',
    speakingMission: '不看螢幕，用 30 秒跟爸媽分享至少 2 種環保又虔誠的祭拜方式，並聊聊自己家裡拜拜時怎麼做！',
    parentCheckPoint: '孩子有說到「虔誠在心意」及「雙手合十／減香／以米代金可兼顧敬神與空氣健康」即過關。',
    parentCheckKeywords: ['虔誠在心意', '減香／以米代金', '守護空氣健康'],
  },
  {
    id: 'soc-u3-oldstreet-parking',
    order: 11,
    subject: 'social',
    subjectLabel: '社會',
    unitTag: 'U3 老街活化',
    title: '拆掉老街蓋停車場就算活化？',
    teaser: '怎樣才能讓老街既留住記憶又有活力？',
    theme: 'orange',
    scenarioPrompt: '家鄉正在討論如何活化百年紅磚老街，星狐記錄了 3 句居民會議筆記：',
    foxIntroLine: '把老房子全部拆掉變成超大空地停車場，車子很好停，這樣老街就活化成功了嗎？',
    statements: [
      {
        id: 's1-misconception',
        text: '把舊紅磚牌樓和騎樓全拆掉蓋大停車場，老街就能成功活化。',
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's2-true-arcade',
        text: '老街的騎樓既能遮陽避雨，也展現早年商店林立與鄰里互動的建築特色。',
        isMisconception: false,
        wrongHint: '這句說出騎樓的實用與文化價值喔！這麼有特色的空間，全部拆光會發生什麼事呢？',
      },
      {
        id: 's3-true-reuse',
        text: '修繕老屋內部安全設備，並引入手作工坊或故事館，能讓更多人認識家鄉。',
        isMisconception: false,
        wrongHint: '這句正是「修舊如舊、注入新生命」的好點子喔！再去找出把老街特色消滅掉的那一句！',
      },
    ],
    reasons: [
      {
        id: 'r1-wrong-freeze',
        text: '活化老街就是把整條街用圍欄封起來不讓人住、也不修漏水，永遠保持原樣。',
        isCorrect: false,
        wrongHint: '不修繕也不讓社區使用，老房子只會越放越破舊喔！「活化」需要安全保存加上適合現代的新用途！',
      },
      {
        id: 'r2-correct',
        text: '老街的魅力來自歷史建築與在地故事，真正的活化是保留特色空間，並結合文創、導覽與社區生活。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r3-wrong-tall',
        text: '只要拆光改蓋和每個城市都長得一樣的玻璃大樓，遊客就會特地來看古蹟。',
        isCorrect: false,
        wrongHint: '如果到處都長得一模一樣，百年歷史記憶消失了，大家就看不到這條老街獨一無二的故事囉！',
      },
    ],
    teacherSummary: '老街魅力來自歷史建築與在地故事，真正的活化是保留特色空間並結合文創與社區生活。',
    speakingMission: '不看螢幕，回想一條曾去過的台灣老街，在 30 秒內告訴爸媽為什麼不能全拆掉蓋停車場，以及你想幫老屋加什麼新點子！',
    parentCheckPoint: '孩子有說到「保留歷史建築與在地故事，再結合文創／導覽／社區生活」即過關。',
    parentCheckKeywords: ['保留歷史建築', '在地故事', '結合文創與生活'],
  },
  {
    id: 'soc-u4-qingming-calendar',
    order: 12,
    subject: 'social',
    subjectLabel: '社會',
    unitTag: 'U4 節慶曆法',
    title: '四大傳統節日都看農曆嗎？',
    teaser: '春節、端午、中秋、清明誰不一樣？',
    theme: 'rose',
    scenarioPrompt: '星狐把月曆攤在桌上查放假日，幫台灣四大傳統節日寫下 3 句筆記：',
    foxIntroLine: '只要是祖先傳下來的傳統節日，一定全部都查農曆對吧？咦，有一個怎麼怪怪的！',
    statements: [
      {
        id: 's1-true-lunar',
        text: '春節、端午節和中秋節都是依照農曆日期慶祝，每年對應的國曆日期會變動。',
        isMisconception: false,
        wrongHint: '這三個節日確實都看農曆（正月初一、五月初五、八月十五）喔！再檢查包含第 4 個節日的那一句！',
      },
      {
        id: 's2-true-custom',
        text: '清明節常見的習俗包含掃墓祭祖、踏青，許多家庭也會吃潤餅。',
        isMisconception: false,
        wrongHint: '這句對清明習俗的描述很正確喔！試著檢查看看四大節日的「曆法」那一句！',
      },
      {
        id: 's3-misconception',
        text: '春節、端午、中秋、清明都是傳統節日，所以全都看農曆決定日期。',
        isMisconception: true,
        wrongHint: '',
      },
    ],
    reasons: [
      {
        id: 'r1-correct',
        text: '清明節同時是二十四節氣之一（依太陽運行推算），所以落在固定的國曆 4 月 4 日或 4 月 5 日。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r2-wrong-all-solar',
        text: '其實春節、端午、中秋、清明全都看國曆，只是日曆把字印得特別小。',
        isCorrect: false,
        wrongHint: '想想看，每年過年（春節）是不是有時在 1 月底、有時在 2 月中呢？那就是因為春節看農曆喔！',
      },
      {
        id: 'r3-wrong-random',
        text: '清明節本來沒有固定曆法，是每年開學時由大家投票決定的。',
        isCorrect: false,
        wrongHint: '清明節幾乎年年都在 4 月 4 日或 4 月 5 日，背後是跟著「太陽與二十四節氣」走的喔！再選一張！',
      },
    ],
    teacherSummary: '清明節是少數依節氣決定、落在國曆 4 月 4 日或 4 月 5 日的傳統節日。',
    speakingMission: '不看螢幕，在 30 秒內考考爸媽：春節、端午、中秋、清明這四個節日裡，哪一個是看節氣、落在國曆 4 月 4 日或 5 日的？',
    parentCheckPoint: '孩子能指出「清明節」是少數依節氣決定，落在國曆 4 月 4 日或 5 日的傳統節日即過關。',
    parentCheckKeywords: ['清明節', '二十四節氣', '國曆 4 月 4 或 5 日'],
  },
  {
    id: 'soc-u4-indigenous-respect',
    order: 13,
    subject: 'social',
    subjectLabel: '社會',
    unitTag: 'U4 原民祭典',
    title: '原民祭典都是豐年祭嗎？',
    teaser: '各族文化與觀禮禁忌要注意什麼？',
    theme: 'amber',
    scenarioPrompt: '班上準備介紹台灣原住民族的歲時祭儀，星狐寫了 3 句參觀前筆記：',
    foxIntroLine: '去看原住民族祭典時，我可以直接跑進場中摸祭品拍照留念嗎？幫我把關！',
    statements: [
      {
        id: 's1-true-seasonal',
        text: '原住民族的歲時祭儀常與自然環境、農耕、狩獵或捕魚的生活節奏緊密相關。',
        isMisconception: false,
        wrongHint: '這句非常正確喔！祭典承載了各族感恩自然與世代傳承的心意，再找哪一句過度簡化又失禮！',
      },
      {
        id: 's2-misconception',
        text: '原住民族祭典全都是慶祝稻米豐收，去參觀時隨便拍照或碰祭品沒關係。',
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's3-true-ask',
        text: '欣賞不同族群的祭典時，應先遵守主辦部落的指引，不擅自打斷儀式進行。',
        isMisconception: false,
        wrongHint: '這句是很有禮貌的觀禮態度喔！再檢查另一句把所有祭典混為一談的句子！',
      },
    ],
    reasons: [
      {
        id: 'r1-wrong-show',
        text: '因為祭典只是為了讓觀光客打卡設計的表演，所以沒有任何規矩和禁忌。',
        isCorrect: false,
        wrongHint: '祭典不是單純的娛樂表演，而是莊重神聖的族群文化與信仰儀式喔！再挑一個尊重多元的理由！',
      },
      {
        id: 'r2-correct',
        text: '各族祭典意義不同（如達悟飛魚季、布農射耳祭、排灣五年祭），觀禮必須事先了解並尊重族群禁忌。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r3-wrong-same-island',
        text: '台灣很小，所以所有原住民族都住在海邊，也全都舉辦一模一樣的捕魚祭。',
        isCorrect: false,
        wrongHint: '台灣有高山、縱谷、平原與離島，各族生活環境不同，祭典特色自然豐富多元喔！再選一次！',
      },
    ],
    teacherSummary: '各族祭典意義不同（如達悟飛魚季、布農射耳祭、排灣五年祭），觀禮必須事先了解並尊重族群禁忌。',
    speakingMission: '不看螢幕，用 30 秒舉出 2 個不同原住民族的祭典（例如達悟飛魚季、布農射耳祭、排灣五年祭），並告訴爸媽參觀時要注意哪 1 件事！',
    parentCheckPoint: '孩子能說出不同族群祭典各有意義（舉例至少 1–2 個），且觀禮要事先了解並尊重禁忌即過關。',
    parentCheckKeywords: ['各族意義不同', '達悟／布農／排灣舉例', '尊重觀禮禁忌'],
  },

  /* ===================== 英語（3 題，康軒四上 Wonder World 3 U3～U4） ===================== */
  {
    id: 'eng-u3-this-that',
    order: 14,
    subject: 'english',
    subjectLabel: '英語',
    unitTag: 'U3 Be Honest',
    title: 'this 跟 that 分不清？',
    teaser: '東西在手邊 vs. 在遠處，問句差哪個字？',
    theme: 'indigo',
    scenarioPrompt: '失物招領桌上有近處的鉛筆，遠方講台上還有一個書包，星狐寫了 3 句英語筆記：',
    foxIntroLine: '我指向遠遠那頭的書包時也說 Is this your bag?，同學怎麼一直看我手邊呀？',
    statements: [
      {
        id: 's1-misconception',
        text: '不管物品在手邊還是在遠處，問是不是你的全都說 Is this your ...?',
        isMisconception: true,
        wrongHint: '',
        audioPhrase: 'Is this your bag?',
      },
      {
        id: 's2-true-near',
        text: '把鉛筆拿在自己手邊問人時，可以說 Is this your pencil?',
        isMisconception: false,
        wrongHint: '這句用得完全正確喔！手邊「近處」單數物品就是用 this，再找把遠近混在一起的那一句！',
        audioPhrase: 'Is this your pencil?',
      },
      {
        id: 's3-true-answer',
        text: '誠實回答「對，是我的！」時，可以說 Yes, it is.',
        isMisconception: false,
        wrongHint: '這句回答很標準喔！Is this / Is that 的肯定簡答都是 Yes, it is.，再去檢查問句！',
        audioPhrase: 'Yes, it is.',
      },
    ],
    reasons: [
      {
        id: 'r1-wrong-size',
        text: 'this 用來問「很小的東西」，that 用來問「很大的東西」，跟距離沒有關係。',
        isCorrect: false,
        wrongHint: '就算是很小的橡皮擦，只要掉在遠處黑板旁，也要用 that 喔！關鍵是「離說話的人近還是遠」！',
      },
      {
        id: 'r2-correct',
        text: '英文會用指示詞分遠近：手邊近處單數用 this（這個），離自己較遠處單數要用 that（那個）。',
        isCorrect: true,
        wrongHint: '',
        audioPhrase: 'this, that. Is that your bag?',
      },
      {
        id: 'r3-wrong-owner',
        text: '自己的東西才能說 this，別人的東西不管多近都要說 that。',
        isCorrect: false,
        wrongHint: '手裡撿到「同學的」筆要還他時，因為筆在自己手邊，還是說 Is this your pen? 喔！再選一次！',
      },
    ],
    teacherSummary: '手邊近處單數用 this，離自己較遠處單數要用 that。',
    speakingMission: '不看螢幕，在 30 秒內實際拿 1 樣手邊物品問爸媽 “Is this your ...?”，再指 1 樣遠處物品問 “Is that your ...?”，並說明差別！',
    parentCheckPoint: '孩子能用手勢區分「近處單數 this」與「遠處單數 that」，並自然開口造出兩句問句即過關。',
    parentCheckKeywords: ['近處用 this', '遠處用 that', '單數問句'],
    englishChips: [
      { id: 'chip-this', label: 'Is this your pencil?', audioPhrase: 'Is this your pencil?' },
      { id: 'chip-that', label: 'Is that your bag?', audioPhrase: 'Is that your bag?' },
    ],
  },
  {
    id: 'eng-u3-magic-e',
    order: 15,
    subject: 'english',
    subjectLabel: '英語',
    unitTag: 'U3 ＆ U4 魔法 e',
    title: '字尾的魔法 e 要唸出來嗎？',
    teaser: 'bike、kite、home、note 的 e 在做什麼？',
    theme: 'indigo',
    scenarioPrompt: '星狐練習拼讀 bike、kite、home、note 四個單字，在 Phonics 筆記寫下 3 句話：',
    foxIntroLine: '我把 bike 唸成兩個音節「拜可欸」，為什麼大家聽得霧煞煞呢？',
    statements: [
      {
        id: 's1-true-i-e',
        text: '在 bike 和 kite 裡，前面的母音 i 要唸出像字母本音一樣的長音。',
        isMisconception: false,
        wrongHint: '這句拼讀觀念很正確喔！加了字尾 e，i 會唸長音本音，再找哪一句把字尾 e 唸法搞錯了！',
        audioPhrase: 'bike, kite',
      },
      {
        id: 's2-true-o-e',
        text: '在 home 和 note 裡，前面的母音 o 會變成字母本音的長音。',
        isMisconception: false,
        wrongHint: '這句也完全對喔！比較 not 和 note，就能聽出 o 的聲音變長了，去看看字尾 e 那一句吧！',
        audioPhrase: 'home, note',
      },
      {
        id: 's3-misconception',
        text: 'bike、kite、home、note 字尾的 e 要大聲唸出來。',
        isMisconception: true,
        wrongHint: '',
        audioPhrase: 'bike, kite, home, note',
      },
    ],
    reasons: [
      {
        id: 'r1-correct',
        text: '字尾魔法 e 自己安靜不發音，就像隱形魔法師，把力量借給前面的母音 i 與 o，讓它們唸長音本音。',
        isCorrect: true,
        wrongHint: '',
        audioPhrase: 'kit, kite. not, note.',
      },
      {
        id: 'r2-wrong-typo',
        text: '字尾的 e 只是印多出來的裝飾，把 e 刪掉後，發音和原本一模一樣。',
        isCorrect: false,
        wrongHint: '試著點旁邊聽聽 kit 和 kite、not 和 note！如果把 e 刪掉，前面母音就會變回短音喔！',
        audioPhrase: 'kit, kite. not, note.',
      },
      {
        id: 'r3-wrong-quiet-all',
        text: '只要單字裡有 e，不管 e 出現在哪裡，整組字母都要變得非常小聲。',
        isCorrect: false,
        wrongHint: '魔法 e 是在「字尾」安靜不發音，而且它還會幫前面的母音變成長音本音喔！再選一張！',
      },
    ],
    teacherSummary: '字尾魔法 e 自己不發音，但會施展魔法讓前面的母音 i 與 o 唸長音本音。',
    speakingMission: '不看螢幕，在 30 秒內唸給爸媽聽 bike、kite、home、note 四個字，再告訴爸媽字尾的「魔法 e」偷偷做了什麼事！',
    parentCheckPoint: '孩子清楚唸出 4 個長母音單字（字尾 e 不發音），並說出「魔法 e 不發音、讓前面母音唸本音」即過關。',
    parentCheckKeywords: ['字尾 e 不發音', '前面母音唸長音本音', 'bike / home 正確唸法'],
    englishChips: [
      { id: 'chip-kite', label: 'kit ➔ kite', audioPhrase: 'kit, kite' },
      { id: 'chip-note', label: 'not ➔ note', audioPhrase: 'not, note' },
      { id: 'chip-bike-home', label: 'bike · home', audioPhrase: 'bike, home' },
    ],
  },
  {
    id: 'eng-u4-in-on-under',
    order: 16,
    subject: 'english',
    subjectLabel: '英語',
    unitTag: 'U4 Earthquake Drill',
    title: 'in／on／under 與地震第一步',
    teaser: '方位介系詞＋地震來了先跑還是先躲？',
    theme: 'cyan',
    scenarioPrompt: '教室正在進行英語地震演練（Earthquake Drill），星狐畫了教室位置圖並寫下 3 句筆記：',
    foxIntroLine: '東西都在教室裡，所以我全部用 in；地震搖起來第一個衝出門對吧？',
    statements: [
      {
        id: 's1-true-under',
        text: '演練時躲在堅固課桌「下面」，英文介系詞會用到 under（under the desk）。',
        isMisconception: false,
        wrongHint: '這句介系詞和動作都正確喔！under 就是「在……下面」，再去找出錯的那一句！',
        audioPhrase: 'under the desk',
      },
      {
        id: 's2-misconception',
        text: '橡皮擦在箱子裡、書在書桌上全都用 in，而且地震來時要先跑出教室。',
        isMisconception: true,
        wrongHint: '',
        audioPhrase: 'in the box, on the desk',
      },
      {
        id: 's3-true-calm',
        text: '等搖晃停止後，再聽老師指示冷靜排隊到空曠操場集合。',
        isMisconception: false,
        wrongHint: '這句防災步驟非常正確喔！記得是「搖晃停止後」才疏散，找出急著衝出去那一句吧！',
      },
    ],
    reasons: [
      {
        id: 'r1-wrong-in-top',
        text: 'on 代表在箱子「裡面」、in 代表在桌面「上面」，而且地震時要立刻搭電梯下樓。',
        isCorrect: false,
        wrongHint: '小心兩個陷阱！in 才是「裡面」、on 是「上面（接觸表面）」；地震時絕對不可以搭電梯喔！',
      },
      {
        id: 'r2-wrong-run',
        text: '介系詞要分清楚 in、on、under，但地震搖晃最劇烈時還是應該邊跑邊尖叫最快。',
        isCorrect: false,
        wrongHint: '介系詞答對了，不過劇烈搖晃時奔跑很容易被掉落物砸傷或跌倒喔！再選正確的防災三步驟！',
      },
      {
        id: 'r3-correct',
        text: '裡面是 in、上面是 on、下面是 under；地震來時先保護頭頸，做到「趴下、掩護、穩住（Drop, Cover, Hold on!）」。',
        isCorrect: true,
        wrongHint: '',
        audioPhrase: 'Drop, Cover, Hold on!',
      },
    ],
    teacherSummary: '裡面是 in、上面是 on、下面是 under；地震口訣是先「趴下、掩護、穩住（Drop, Cover, Hold on!）」。',
    speakingMission: '不看螢幕，在 30 秒內用橡皮擦和書本邊比動作邊教爸媽 in／on／under，再大聲示範地震三口訣 “Drop, Cover, Hold on!”！',
    parentCheckPoint: '孩子能比出「裡面 in、上面 on、下面 under」，並正確說出「趴下、掩護、穩住（Drop, Cover, Hold on!）」即過關。',
    parentCheckKeywords: ['in 裡面／on 上面／under 下面', '不先亂跑', 'Drop, Cover, Hold on!'],
    englishChips: [
      { id: 'chip-prep', label: 'in · on · under', audioPhrase: 'in the box, on the desk, under the desk' },
      { id: 'chip-drill', label: 'Drop, Cover, Hold on!', audioPhrase: 'Drop, Cover, Hold on!' },
    ],
  },

  /* ===================== 國語（6 題，翰林四上 L7–L12 每課全覆蓋，嚴格零中文 TTS） ===================== */
  {
    id: 'man-l07-notice-vs-insight',
    order: 17,
    subject: 'mandarin',
    subjectLabel: '國語',
    unitTag: 'L7 松鼠麵包',
    title: '「啟事」和「啟示」可以互換？',
    teaser: '布告欄貼「免費試吃」，到底要寫哪一個？',
    theme: 'amber',
    scenarioPrompt: '星狐讀完《松鼠先生的麵包》，想幫麵包樹布告欄寫公告，寫下 3 句筆記：',
    foxIntroLine: '「啟事」和「啟示」唸起來一模一樣，應該寫哪一個都可以吧？快幫我檢查！',
    statements: [
      {
        id: 's1-misconception',
        text: '松鼠先生要在麵包樹布告欄貼「免費試吃啟事」，寫成「免費試吃啟示」也可以，反正兩個讀音一樣、意思差不多！',
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's2-true-notice',
        text: '布告欄上常見的「尋物啟事」、「徵人啟事」，都是要公開通知大家一件事的公告。',
        isMisconception: false,
        wrongHint: '這句是對的喔！「啟事」的「事」代表一件事，公告通知大家事情時就是寫「啟事」，再檢查另外兩句！',
      },
      {
        id: 's3-true-insight',
        text: '讀完一個感人的故事後，如果讓我們明白做人的道理，可以說這個故事給了我們很大的「啟示」。',
        isMisconception: false,
        wrongHint: '這句沒有想歪喔！讓人明白道理或得到靈感正是「啟示」的用法，再找把兩個詞混為一談的那一句！',
      },
    ],
    reasons: [
      {
        id: 'r1-correct',
        text: '兩個詞雖然同音但用途完全不同！「啟事」是公開張貼、通知大家一件事的公告（例如徵人啟事、尋物啟事）；「啟示」則是讓人明白某個道理或得到靈感（例如故事給我們的啟示）。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r2-wrong-polite',
        text: '因為「啟示」比較有禮貌，所以貼在布告欄給大家看的公告都應該寫「啟示」。',
        isCorrect: false,
        wrongHint: '禮貌不是判斷標準喔！想想看布告欄上常見的「尋物＿＿」，是要「通知大家一件事」還是「講大道理」？',
      },
      {
        id: 'r3-wrong-lost-only',
        text: '因為只有找不到東西的時候才寫「啟事」，請大家來吃麵包只能寫「啟示」。',
        isCorrect: false,
        wrongHint: '只要是要「公開通知大家某件事」——不管是尋物、徵才還是免費試吃——通通都是「啟事」喔！',
      },
    ],
    teacherSummary: '「啟事」是公開通知事情的公告（如尋物啟事、免費試吃啟事）；「啟示」是讓人明白道理或得到靈感的啟發。',
    speakingMission: '不看螢幕，在 30 秒內用一句話告訴爸媽「啟事」和「啟示」怎麼分，並現場說出一個「布告欄會貼的啟事」＋一個「故事帶給你的啟示」！',
    parentCheckPoint: '孩子能區分「啟事＝公開通知事情的公告」與「啟示＝明白道理的啟發」即過關。',
    parentCheckKeywords: ['啟事＝公開公告', '啟示＝明白道理', '各舉一個例子'],
  },
  {
    id: 'man-l08-flashback',
    order: 18,
    subject: 'mandarin',
    subjectLabel: '國語',
    unitTag: 'L8 平凡大俠',
    title: '倒敘法是從尾倒寫回頭？',
    teaser: '開頭寫完陽臺紅傘，後面要倒著寫嗎？',
    theme: 'rose',
    scenarioPrompt: '星狐讀完《平凡的大俠》，想在作文裡學用「倒敘法」，寫下 3 句筆記：',
    foxIntroLine: '我把整篇作文從最後一句一路倒著寫回第一句，應該超有神祕感吧！哪句想歪了？',
    statements: [
      {
        id: 's1-true-hook',
        text: '《平凡的大俠》開頭先從陽臺多出一把紅傘寫起，能立刻勾起讀者好奇心。',
        isMisconception: false,
        wrongHint: '這句是對的喔！先把特別的物品或結果拿到開頭，確實能製造懸念，再檢查另外兩句！',
      },
      {
        id: 's2-misconception',
        text: '作文用「倒敘法」，就是把整個故事從最後一句一路倒著寫回第一句，順序越亂越厲害！',
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's3-true-order',
        text: '用倒敘法點出懸念之後，回憶經過時依然會按照事情發生的先後順序寫清楚。',
        isMisconception: false,
        wrongHint: '這句沒有想歪喔！回憶經過時照時間順序寫，讀者才看得懂，試著找說要把順序全打亂的那句！',
      },
    ],
    reasons: [
      {
        id: 'r1-correct',
        text: '「倒敘法」只是先把最引人好奇的結果或關鍵物品（像陽臺多了一把紅傘）搬到開頭製造懸念，接著還是要照時間順序把經過寫清楚，故事才會順暢好懂。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r2-wrong-chaos',
        text: '因為把時間全部打亂，讀者就永遠猜不到結局是什麼。',
        isCorrect: false,
        wrongHint: '打亂順序反而會讓讀者看不懂發生什麼事喔！想想看《平凡的大俠》開頭問完紅傘後，後面是怎麼說經過的？',
      },
      {
        id: 'r3-wrong-before-word',
        text: '因為只要文章裡有出現「以前」兩個字，就一定算是倒敘法。',
        isCorrect: false,
        wrongHint: '重點不是有沒有「以前」兩個字，而是作者有沒有把後發生的結果先拿到開頭吸引大家好奇喔！',
      },
    ],
    teacherSummary: '倒敘法是先把結果或關鍵物品拿到開頭製造懸念，後面回憶經過依然照時間順序寫清楚。',
    speakingMission: '不看螢幕，用《平凡的大俠》或自己一件難忘的回憶，在 30 秒內試著用「倒敘法」說出開頭第一句給爸媽聽，並說明為什麼這樣開頭比較吸引人！',
    parentCheckPoint: '孩子能說出「先把結果或特別物品放開頭引發好奇，後面再照時間順序說經過」即過關。',
    parentCheckKeywords: ['結果或關鍵物品放開頭', '製造懸念', '後面照時間順序寫'],
  },
  {
    id: 'man-l09-script-stage',
    order: 19,
    subject: 'mandarin',
    subjectLabel: '國語',
    unitTag: 'L9 王子折箭',
    title: '劇本括號也要大聲唸嗎？',
    teaser: '「（生氣大喊）」究竟要唸還是要演？',
    theme: 'indigo',
    scenarioPrompt: '班上準備排練《王子折箭》舞台劇，星狐拿著劇本認真研究，寫下 3 句筆記：',
    foxIntroLine: '為了不要漏字，我連括號裡的字都準備大聲唸出來！快看看哪句想法歪掉了？',
    statements: [
      {
        id: 's1-true-colon',
        text: '劇本裡角色名字冒號後面的句子，就是演員上台要開口說出的對白。',
        isMisconception: false,
        wrongHint: '這句其實是對的喔！冒號後面寫的正是角色的對白台詞，再檢查看看括號那一句！',
      },
      {
        id: 's2-misconception',
        text: '演《王子折箭》劇本時，括號裡寫的「（生氣大喊）」或「（把箭交給可忠）」，演員要連著台詞一起大聲唸出來！',
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's3-true-acts',
        text: '閱讀劇本開頭的時間、地點與人物介紹，可以幫助我們快速掌握故事舞台背景。',
        isMisconception: false,
        wrongHint: '這句沒有錯喔！時間、地點與角色表確實能幫我們搞懂舞台設定，再找找關於括號的那一句！',
      },
    ],
    reasons: [
      {
        id: 'r1-correct',
        text: '劇本中括號裡的文字是「表情與動作提示」（舞台指示），是提醒演員要「演出來」給觀眾看的；上台演戲時只需要唸出冒號後面的角色對白。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r2-wrong-narrator',
        text: '因為括號裡的字是旁白的工作，所以所有括號都交給旁白唸完。',
        isCorrect: false,
        wrongHint: '旁白只負責唸「旁白：」後面的句子，角色名字旁邊的括號是要讓那位演員用表情和動作表現出來喔！',
      },
      {
        id: 'r3-wrong-ignore',
        text: '因為括號裡的字不重要，演戲的時候直接跳過、不做任何動作也沒關係。',
        isCorrect: false,
        wrongHint: '如果都不做動作和表情，觀眾就感受不到王子的生氣或國王的擔憂了，括號其實是演活角色的祕密武器！',
      },
    ],
    teacherSummary: '劇本冒號後是「唸出來」的對白，括號裡是「演出來」的表情與動作提示。',
    speakingMission: '不看螢幕，隨便挑一句《王子折箭》台詞，先故意把括號唸出來搞笑一次，再用正確方式「只唸對白＋做出表情動作」在 30 秒內演給爸媽看！',
    parentCheckPoint: '孩子能清楚區分「冒號後對白＝唸出來」與「括號內提示＝用表情動作演出來」即過關。',
    parentCheckKeywords: ['冒號後唸出來', '括號內演出來', '表情動作提示'],
  },
  {
    id: 'man-l10-condense-sentence',
    order: 20,
    subject: 'mandarin',
    subjectLabel: '國語',
    unitTag: 'L10 熱帶雨林',
    title: '縮寫長句要留原因和舉例？',
    teaser: '剪掉哪一段，才能一眼看出重點句？',
    theme: 'cyan',
    scenarioPrompt: '星狐練習把《海中的熱帶雨林》裡的科普長句子縮短抓重點，寫下 3 句筆記：',
    foxIntroLine: '我把原因和舉例全部留著、把最後結果刪掉，這樣重點才完整對吧？幫我檢查！',
    statements: [
      {
        id: 's1-true-subject',
        text: '縮寫說明文長句時，要先確認句子的主角（主詞）是誰，才不會失去語意重心。',
        isMisconception: false,
        wrongHint: '這句是對的喔！保住主角（像珊瑚礁）別人才知道句子在介紹誰，再檢查另外兩句！',
      },
      {
        id: 's2-misconception',
        text: '把長句子縮寫抓重點時，要把裡面的「原因」和「舉例」全部留著，只刪掉最後的「結果」，這樣才完整！',
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's3-true-meaning',
        text: '縮寫完成後的短句必須保持通順完整，而且不能改變原本句子的核心意思。',
        isMisconception: false,
        wrongHint: '這句完全正確喔！縮寫本來就要兼顧精簡與原意不走鐘，再看看哪一句把保留和刪除搞反了！',
      },
    ],
    reasons: [
      {
        id: 'r1-correct',
        text: '縮寫長句抓重點剛好相反——要刪掉補充說明用的「原因」和「舉例」，保留主詞與核心「結果」（例如縮成「珊瑚礁是海洋生物養育下一代的好地方」），一眼就能看出重點。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r2-wrong-first10',
        text: '因為不管什麼長句子，只要把後半段直接剪掉、只留最前面十個字就是重點。',
        isCorrect: false,
        wrongHint: '很多說明文的重要結論都放在後半段「所以……」的後面，亂剪後半段反而會把重點剪掉喔！',
      },
      {
        id: 'r3-wrong-drop-subject',
        text: '因為縮寫句子時連主詞「珊瑚礁」也要刪掉，字數越少越好。',
        isCorrect: false,
        wrongHint: '如果連主角「誰」都刪掉了，大家就不知道這句話在介紹誰囉！縮寫必須保留「誰＋核心重點」。',
      },
    ],
    teacherSummary: '縮寫長句要刪掉補充用的原因與舉例，保留主詞與核心結果，一眼抓住重點。',
    speakingMission: '不看螢幕，在 30 秒內把「縮寫長句口訣」講給爸媽聽，並示範怎麼把珊瑚礁的長句子縮成一句精準重點句！',
    parentCheckPoint: '孩子能說出「刪掉原因與舉例、保留主詞與核心結果」即過關。',
    parentCheckKeywords: ['刪掉原因與舉例', '保留主詞', '保留核心結果'],
  },
  {
    id: 'man-l11-dash-vs-ellipsis',
    order: 21,
    subject: 'mandarin',
    subjectLabel: '國語',
    unitTag: 'L11 美食島',
    title: '破折號和刪節號可以互換？',
    teaser: '「嗚——」拉長聲音與「這……」猶豫停頓差在哪？',
    theme: 'teal',
    scenarioPrompt: '星狐比較《美食島》和《松鼠先生的麵包》裡的標點符號後，寫下 3 句筆記：',
    foxIntroLine: '破折號和刪節號看起來都長長一條，寫作文時換來換去應該沒差吧？快幫我揪錯！',
    statements: [
      {
        id: 's1-true-dash',
        text: '《美食島》裡小燈籠魚喊「嗚——我想回家」，破折號（——）能把哭聲或呼喊的聲音拉長。',
        isMisconception: false,
        wrongHint: '這句是對的喔！破折號可以表現聲音拉長，也能用來補充說明或語意轉折，再檢查另外兩句！',
      },
      {
        id: 's2-misconception',
        text: '《美食島》裡小燈籠魚喊「嗚——我想回家」用的破折號（——），跟《松鼠先生的麵包》裡的刪節號（……）都是長長一條線，寫作文時隨便互換沒關係！',
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's3-true-ellipsis',
        text: '當人物說話猶豫吞吐、話沒說完，或是列舉例子省略後面時，會使用刪節號（……）。',
        isMisconception: false,
        wrongHint: '這句完全正確喔！像吞吞吐吐停住或列舉很多例子省略後面，都要用刪節號，再找把兩種標點混為一談的那一句！',
      },
    ],
    reasons: [
      {
        id: 'r1-wrong-both',
        text: '因為只要是哭聲或驚訝的聲音，就一定要同時用破折號和刪節號才正確。',
        isCorrect: false,
        wrongHint: '同一處不需要把兩種符號疊在一起喔！重點是看這裡是要「把聲音拉長」，還是「話說到一半猶豫停住」？',
      },
      {
        id: 'r2-correct',
        text: '兩種標點表達的語氣不同！破折號（——）用來表示聲音拉長（像「嗚——」）、補充說明或語意轉折；刪節號（……）則是用在話沒說完、語氣猶豫吞吐，或列舉很多例子省略後面。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r3-wrong-position',
        text: '因為破折號只能用在句子最前面，刪節號只能用在句子的最後面。',
        isCorrect: false,
        wrongHint: '它們出現在句子中間或結尾都可以！關鍵不是位置，而是你想表達「拉長／補充說明」還是「猶豫／省略」。',
      },
    ],
    teacherSummary: '破折號（——）表示聲音拉長、補充說明或語意轉折；刪節號（……）表示語氣猶豫、話沒說完或列舉省略。',
    speakingMission: '不看螢幕，在 30 秒內用誇張一點的聲音唸一次「嗚——我想回家（拉長）」和「這……這個好像太甜了（猶豫）」，讓爸媽聽出破折號和刪節號的語氣差別！',
    parentCheckPoint: '孩子能說出「破折號＝聲音拉長／補充說明／轉折」與「刪節號＝猶豫／沒說完／省略」即過關。',
    parentCheckKeywords: ['破折號＝拉長／補充／轉折', '刪節號＝猶豫／省略', '唸出語氣差別'],
  },
  {
    id: 'man-l12-polysemy-jiaoyang',
    order: 22,
    subject: 'mandarin',
    subjectLabel: '國語',
    unitTag: 'L12 音樂會',
    title: '「教養」意思永遠都一樣？',
    teaser: '「教養子女」與「有教養的人」差別在哪？',
    theme: 'emerald',
    scenarioPrompt: '星狐讀完詩歌《寧靜的音樂會》，查到「教養」這個詞後，寫下 3 句筆記：',
    foxIntroLine: '「教養」長得都一模一樣，應該不管放在哪句話裡都是同一個意思吧？快幫我揪錯！',
    statements: [
      {
        id: 's1-true-context',
        text: '遇到國語裡的多義詞時，觀察前後搭配的詞語與語境，就能判斷它正確的意思。',
        isMisconception: false,
        wrongHint: '這句是對的喔！靠上下文語境與搭配詞來判斷正是破解多義詞的黃金方法，再看看另外兩句！',
      },
      {
        id: 's2-misconception',
        text: '「教養」這個語詞不管放在哪一句話裡，意思全都一樣，都是在說爸爸媽媽照顧小孩長大！',
        isMisconception: true,
        wrongHint: '',
      },
      {
        id: 's3-true-ocean-guest',
        text: '在《寧靜的音樂會》裡，「做一個有教養的人」提醒我們要以尊重與友愛守護海洋。',
        isMisconception: false,
        wrongHint: '這句沒有想歪喔！詩人正是期許自己成為尊重海洋的有教養嘉賓，再找說詞義永遠不變的那一句！',
      },
    ],
    reasons: [
      {
        id: 'r1-correct',
        text: '「教養」是一詞多義，必須看上下文語境判斷：在「父母教養子女」是動詞「教育與撫養」，但在《寧靜的音樂會》「做一個有教養的人」則是名詞「懂得尊重與愛護萬物的禮貌修養」。',
        isCorrect: true,
        wrongHint: '',
      },
      {
        id: 'r2-wrong-place',
        text: '因為「教養」只有在學校跟老師有關時才代表禮貌，在家裡就一定是撫養。',
        isCorrect: false,
        wrongHint: '判斷多義詞不是看地點，而是看這個詞在句子裡扮演什麼角色、搭配什麼詞語喔！',
      },
      {
        id: 'r3-wrong-swap',
        text: '因為「教養」其實和「教育」寫法差不多，所以任何句子裡都能直接互換。',
        isCorrect: false,
        wrongHint: '試著把「做一個有教養的人」換成「做一個有教育的人」唸唸看，是不是聽起來怪怪的？',
      },
    ],
    teacherSummary: '「教養」是多義詞：「教養子女」是動詞「教育撫養」，「有教養的人」是名詞「禮貌與品德修養」。',
    speakingMission: '不看螢幕，在 30 秒內用「教養」現場造兩個不同意思的句子給爸媽聽（一句當動詞「教育撫養」、一句當名詞「禮貌修養」），並說說怎麼當對海洋有教養的嘉賓！',
    parentCheckPoint: '孩子能造出「教養子女（動詞）」與「有教養的人（名詞）」兩種語境句即過關。',
    parentCheckKeywords: ['教養子女（動詞）', '有教養的人（名詞）', '看上下文判斷'],
  },
];

/** 全站跨學期星狐費曼總題庫（g4s1 22 題 ＋ g4s2 22 題 ＝ 44 題；FEYNMAN_LESSONS 維持原 g4s1 22 題零改動） */
export const ALL_FEYNMAN_LESSONS: readonly FeynmanLessonSpec[] = [
  ...FEYNMAN_LESSONS,
  ...G4S2_FEYNMAN_LESSONS,
];

export { G4S2_FEYNMAN_LESSONS };

/** 依指定學期動態計算「全部＋五科」分頁與各科題數 */
export function getFeynmanSubjectTabsBySemester(
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): FeynmanSubjectTab[] {
  const scoped = getFeynmanLessonsBySemester(semesterId);
  return [
    { id: 'all', label: '全部', count: scoped.length },
    { id: 'math', label: '數學', count: scoped.filter((l) => l.subject === 'math').length },
    { id: 'science', label: '自然', count: scoped.filter((l) => l.subject === 'science').length },
    { id: 'social', label: '社會', count: scoped.filter((l) => l.subject === 'social').length },
    { id: 'english', label: '英語', count: scoped.filter((l) => l.subject === 'english').length },
    { id: 'mandarin', label: '國語', count: scoped.filter((l) => l.subject === 'mandarin').length },
  ];
}

export const FEYNMAN_SUBJECT_TABS: readonly FeynmanSubjectTab[] = [
  { id: 'all', label: '全部', count: FEYNMAN_LESSONS.length },
  {
    id: 'math',
    label: '數學',
    count: FEYNMAN_LESSONS.filter((l) => l.subject === 'math').length,
  },
  {
    id: 'science',
    label: '自然',
    count: FEYNMAN_LESSONS.filter((l) => l.subject === 'science').length,
  },
  {
    id: 'social',
    label: '社會',
    count: FEYNMAN_LESSONS.filter((l) => l.subject === 'social').length,
  },
  {
    id: 'english',
    label: '英語',
    count: FEYNMAN_LESSONS.filter((l) => l.subject === 'english').length,
  },
  {
    id: 'mandarin',
    label: '國語',
    count: FEYNMAN_LESSONS.filter((l) => l.subject === 'mandarin').length,
  },
];

/** 取得指定費曼課程所屬學期 ID（未標記預設為 'g4s1'） */
export function getFeynmanLessonSemesterId(id: string | null | undefined): SemesterId {
  const found = getFeynmanLessonById(id);
  return found?.semesterId ?? DEFAULT_SEMESTER_ID;
}

/** 依學期查詢所屬星狐費曼特訓題目清單（g4s1 22 題、g4s2 22 題） */
export function getFeynmanLessonsBySemester(semesterId: SemesterId): FeynmanLessonSpec[] {
  return ALL_FEYNMAN_LESSONS.filter(
    (lesson) => (lesson.semesterId ?? DEFAULT_SEMESTER_ID) === semesterId
  );
}

export function getFeynmanLessonById(id: string | null | undefined): FeynmanLessonSpec | undefined {
  if (!id) return undefined;
  return ALL_FEYNMAN_LESSONS.find((lesson) => lesson.id === id);
}

export function getNextFeynmanLessonId(
  currentId: FeynmanLessonId,
  semesterId?: SemesterId
): FeynmanLessonId {
  const scoped = getFeynmanLessonsBySemester(semesterId ?? getFeynmanLessonSemesterId(currentId));
  const list = scoped.length > 0 ? scoped : FEYNMAN_LESSONS;
  const idx = list.findIndex((lesson) => lesson.id === currentId);
  if (idx < 0) return list[0].id;
  return list[(idx + 1) % list.length].id;
}

export interface PickRecommendedFeynmanOptions {
  subject?: FeynmanSubject;
  excludeId?: FeynmanLessonId;
  rng?: FeynmanRngFn;
  semesterId?: SemesterId;
}

/**
 * 費曼特訓室「下一題推薦」防膩牌庫選題：
 * - 優先挑選「尚未教懂」；若皆已教懂則挑「尚未口說蓋章」；全完成則從該範圍全題輪換
 * - 透過 drawFreshItems 記憶已推薦順序，確保連續輪次優先輪換未練或最久未練主題
 */
export function pickRecommendedFeynmanLesson(
  store: FeynmanStore,
  options: PickRecommendedFeynmanOptions = {}
): FeynmanLessonSpec {
  const { subject, excludeId, rng = Math.random, semesterId = DEFAULT_SEMESTER_ID } = options;
  const semesterLessons = getFeynmanLessonsBySemester(semesterId);
  const baseAll = semesterLessons.length > 0 ? semesterLessons : FEYNMAN_LESSONS;
  const scoped = subject
    ? baseAll.filter((lesson) => lesson.subject === subject)
    : baseAll;

  const untaught = scoped.filter((l) => !store.lessons[l.id]?.taught);
  const unstamped = scoped.filter((l) => !store.lessons[l.id]?.parentStamped);
  const basePool = untaught.length > 0 ? untaught : unstamped.length > 0 ? unstamped : scoped;

  const filteredPool =
    excludeId && basePool.length > 1
      ? basePool.filter((lesson) => lesson.id !== excludeId)
      : basePool;
  const pool = filteredPool.length > 0 ? filteredPool : scoped;

  const deckKey = subject ? `feynman:recommend:${subject}` : 'feynman:recommend:all';
  const [picked] = drawFreshItems({
    deckKey,
    pool,
    getId: (lesson) => lesson.id,
    count: 1,
    rng,
    semesterId,
  });
  return picked ?? pool[0] ?? FEYNMAN_LESSONS[0];
}

export function pickRecommendedFeynmanLessonId(
  store: FeynmanStore,
  options: PickRecommendedFeynmanOptions = {}
): FeynmanLessonId {
  return pickRecommendedFeynmanLesson(store, options).id;
}

/**
 * 防原序洗牌（適用 2 張以上選項）：
 * - 使用 Fisher-Yates 洗牌，確保結果順序絕不等於原始陣列順序
 * - 3 張選項共有 5 種非原序排列，正確答案可落於第 1、2、3 個任一位置
 * - 若遇退化 RNG 連抽 32 次仍為原序，退回確定性左旋 1 格（0 固定點）
 */
export function shuffleFeynmanOptions<T extends { id: string }>(
  orderedItems: readonly T[],
  rng: FeynmanRngFn = Math.random
): T[] {
  const n = orderedItems.length;
  if (n <= 1) return [...orderedItems];

  const originalIds = orderedItems.map((item) => item.id);

  for (let attempt = 0; attempt < 32; attempt++) {
    const copy = [...orderedItems];
    for (let i = n - 1; i > 0; i--) {
      const raw = rng();
      const clamped = Number.isFinite(raw) ? Math.min(0.9999999999, Math.max(0, raw)) : 0;
      const j = Math.floor(clamped * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    const isSameOrder = copy.every((item, idx) => item.id === originalIds[idx]);
    if (!isSameOrder) {
      return copy;
    }
  }

  return [...orderedItems.slice(1), orderedItems[0]];
}

/** Step 1 判定：選錯絕不公布正確答案，只回傳該選項專屬溫和引導提示 */
export function evaluateStep1Choice(
  lesson: FeynmanLessonSpec,
  selectedId: string | null
): Step1EvaluationResult {
  if (!selectedId) {
    return {
      passed: false,
      reasonKey: 'none_selected',
      hintText: '先點選上面 1 句你覺得星狐想歪的話，再按下確認鈕喔！',
    };
  }
  const picked = lesson.statements.find((s) => s.id === selectedId);
  if (!picked) {
    return {
      passed: false,
      reasonKey: 'none_selected',
      hintText: '請重新點選上面其中 1 句星狐的筆記，再試一次喔！',
    };
  }
  if (picked.isMisconception) {
    return {
      passed: true,
      reasonKey: 'caught_misconception',
      caughtStatement: picked,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_statement',
    hintText: picked.wrongHint,
    hintSegments: picked.wrongHintSegments,
  };
}

/** Step 2 判定：選錯絕不公布正確理由，只回傳該干擾項針對性提示 */
export function evaluateStep2Choice(
  lesson: FeynmanLessonSpec,
  selectedId: string | null
): Step2EvaluationResult {
  if (!selectedId) {
    return {
      passed: false,
      reasonKey: 'none_selected',
      hintText: '先點選上面 1 張「為什麼卡」理由，再教給星狐聽喔！',
    };
  }
  const picked = lesson.reasons.find((r) => r.id === selectedId);
  if (!picked) {
    return {
      passed: false,
      reasonKey: 'none_selected',
      hintText: '請重新點選上面其中 1 張理由卡，再送出一次喔！',
    };
  }
  if (picked.isCorrect) {
    return {
      passed: true,
      reasonKey: 'explained_correctly',
      summaryText: lesson.teacherSummary,
      summarySegments: lesson.teacherSummarySegments,
    };
  }
  return {
    passed: false,
    reasonKey: 'wrong_reason',
    hintText: picked.wrongHint,
    hintSegments: picked.wrongHintSegments,
  };
}

/* ============================================================================
 * 獨立本機儲存（g4_math_lab_feynman_v1，與 g4_math_lab_progress_v1 完全隔離）
 * ========================================================================== */

export function createEmptyFeynmanStore(): FeynmanStore {
  return {
    schemaVersion: FEYNMAN_SCHEMA_VERSION,
    lessons: {},
  };
}

export function loadFeynmanStore(
  storage?: Pick<Storage, 'getItem'>,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): FeynmanStore {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!target) return createEmptyFeynmanStore();
    const key = getSemesterStorageKey(semesterId, FEYNMAN_STORAGE_KEY);
    const raw = target.getItem(key);
    if (!raw) return createEmptyFeynmanStore();
    const parsed = JSON.parse(raw) as Partial<FeynmanStore> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.schemaVersion !== FEYNMAN_SCHEMA_VERSION ||
      !parsed.lessons ||
      typeof parsed.lessons !== 'object' ||
      Array.isArray(parsed.lessons)
    ) {
      return createEmptyFeynmanStore();
    }
    const clean: Partial<Record<FeynmanLessonId, FeynmanProgressEntry>> = {};
    for (const lesson of getFeynmanLessonsBySemester(semesterId)) {
      const entry = parsed.lessons[lesson.id];
      if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
        const parentStamped = entry.parentStamped === true;
        const taught = entry.taught === true || parentStamped;
        if (taught || parentStamped) {
          clean[lesson.id] = {
            taught,
            parentStamped,
            updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : null,
          };
        }
      }
    }
    return {
      schemaVersion: FEYNMAN_SCHEMA_VERSION,
      lessons: clean,
    };
  } catch {
    return createEmptyFeynmanStore();
  }
}

export function saveFeynmanStore(
  store: FeynmanStore,
  storage?: Pick<Storage, 'setItem'>,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): void {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!target) return;
    const key = getSemesterStorageKey(semesterId, FEYNMAN_STORAGE_KEY);
    target.setItem(key, JSON.stringify(store));
  } catch {
    // 無痕或禁用儲存環境下靜默忽略
  }
}

export function markFeynmanTaught(
  store: FeynmanStore,
  lessonId: FeynmanLessonId,
  nowIso: string = new Date().toISOString()
): FeynmanStore {
  const prev = store.lessons[lessonId];
  return {
    schemaVersion: FEYNMAN_SCHEMA_VERSION,
    lessons: {
      ...store.lessons,
      [lessonId]: {
        taught: true,
        parentStamped: prev?.parentStamped === true,
        updatedAt: nowIso,
      },
    },
  };
}

export function markFeynmanParentStamped(
  store: FeynmanStore,
  lessonId: FeynmanLessonId,
  nowIso: string = new Date().toISOString()
): FeynmanStore {
  return {
    schemaVersion: FEYNMAN_SCHEMA_VERSION,
    lessons: {
      ...store.lessons,
      [lessonId]: {
        taught: true,
        parentStamped: true,
        updatedAt: nowIso,
      },
    },
  };
}

export function resetFeynmanStore(
  storage?: Pick<Storage, 'removeItem'>,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): FeynmanStore {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    const key = getSemesterStorageKey(semesterId, FEYNMAN_STORAGE_KEY);
    target?.removeItem(key);
  } catch {
    // 無痕或禁用儲存環境下靜默忽略
  }
  return createEmptyFeynmanStore();
}

export function getTaughtFeynmanCount(
  store: FeynmanStore,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): number {
  return getFeynmanLessonsBySemester(semesterId).filter(
    (lesson) => store.lessons[lesson.id]?.taught === true
  ).length;
}

export function getParentStampedFeynmanCount(
  store: FeynmanStore,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): number {
  return getFeynmanLessonsBySemester(semesterId).filter(
    (lesson) => store.lessons[lesson.id]?.parentStamped === true
  ).length;
}

/**
 * 產出家長小筆記「親子口說檢核」摘要清單：
 * - 優先顯示「已教懂但待蓋口說章」主題，讓爸媽一眼抓到今天最值得請孩子開口講的題目
 * - 同狀態下依最近更新時間由新到舊排序（時間相同則依課程編號）
 */
export function getFeynmanParentSummaryItems(
  store: FeynmanStore,
  limit: number = 6,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): FeynmanParentSummaryItem[] {
  const items: FeynmanParentSummaryItem[] = [];
  for (const lesson of getFeynmanLessonsBySemester(semesterId)) {
    const entry = store.lessons[lesson.id];
    if (!entry || (!entry.taught && !entry.parentStamped)) continue;
    items.push({
      lesson,
      entry,
      status: entry.parentStamped ? 'stamped' : 'pending_stamp',
    });
  }
  items.sort((a, b) => {
    const aPending = a.status === 'pending_stamp' ? 1 : 0;
    const bPending = b.status === 'pending_stamp' ? 1 : 0;
    if (aPending !== bPending) return bPending - aPending;
    const aTime = a.entry.updatedAt ?? '';
    const bTime = b.entry.updatedAt ?? '';
    if (aTime !== bTime) return bTime.localeCompare(aTime);
    return a.lesson.order - b.lesson.order;
  });
  return items.slice(0, Math.max(0, limit));
}
