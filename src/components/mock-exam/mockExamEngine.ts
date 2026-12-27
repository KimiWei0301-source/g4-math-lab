import {
  DEFAULT_SEMESTER_ID,
  getSemesterStorageKey,
  type SemesterId,
} from '../../core/semesterPacks';
import { drawFreshItems, type DeckStorageAdapter } from '../../utils/antiRepeatDeck';
import type { VisualAtlasId } from '../atlas/visualAtlasEngine';
import type { FeynmanLessonId } from '../feynman/feynmanEngine';
import type { ThinkingTextSegment } from '../thinking/thinkingGamesEngine';

/**
 * 【🏆 期末實戰模擬考＋考後弱點診斷卡】純邏輯引擎（零 React 依賴、零語音依賴）
 *
 * - 嚴格同科別、跨單元混題（絕不跨科混合），五科獨立成卷，每卷恰 8 題
 * - 五科總題庫量皆 >= 16 題（數學 20、自然 18、社會 18、英語 18、國語 24，合計 98 題）
 * - 抽題直接接入 src/utils/antiRepeatDeck.ts（各科單元專屬 deckKey），保證同科連考 2 份 8 題模擬卷零重複
 * - 數學分數題全程以結構化 ThinkingTextSegment 渲染直式 Fraction，零斜線分數、零紅叉
 * - 歷史紀錄與單元弱點統計獨立存於 g4_math_lab_mock_exam_v1（含損毀 JSON 容錯），
 *   100% 不觸碰既有 5 個 localStorage 鍵
 */

export const MOCK_EXAM_STORAGE_KEY = 'g4_math_lab_mock_exam_v1' as const;
export const MOCK_EXAM_SCHEMA_VERSION = 1 as const;
export const MOCK_EXAM_PAPER_SIZE = 8 as const;

export type MockExamSubject = 'math' | 'science' | 'social' | 'english' | 'mandarin';

export type MockExamTheme = 'amber' | 'teal' | 'orange' | 'indigo' | 'emerald';

export type MockExamRngFn = () => number;

export interface MockExamUnitMeta {
  unitId: string;
  /** 所屬學期包識別碼（未填預設為 'g4s1' 四上期末） */
  semesterId?: SemesterId;
  subject: MockExamSubject;
  order: number;
  shortLabel: string;
  fullLabel: string;
  recommendedFeynmanId: FeynmanLessonId;
  recommendedAtlasId: VisualAtlasId;
}

export interface MockExamSubjectSpec {
  id: MockExamSubject;
  /** 所屬學期包識別碼（未填預設為 'g4s1' 四上期末） */
  semesterId?: SemesterId;
  label: string;
  examTitle: string;
  publisherLabel: string;
  scopeSummary: string;
  mixRuleLabel: string;
  theme: MockExamTheme;
  units: readonly MockExamUnitMeta[];
}

export interface MockExamOption {
  id: string;
  /** 純文字選項內容（分數以中文讀法撰寫，畫面配合 segments 呈現直式分數） */
  text: string;
  segments?: readonly ThinkingTextSegment[];
  /** 僅英語科填寫純英文手動聽讀片語（數／自／社／國嚴格維持 undefined） */
  audioPhrase?: string;
}

export interface MockExamQuestion {
  id: string;
  /** 所屬學期包識別碼（未填預設為 'g4s1' 四上期末） */
  semesterId?: SemesterId;
  subject: MockExamSubject;
  unitId: string;
  /** 所屬單元／課次顯示名稱（作答階段隱藏，交卷後於弱點診斷卡揭露） */
  unitLabel: string;
  prompt: string;
  promptSegments?: readonly ThinkingTextSegment[];
  /** 僅英語科填寫純英文題幹朗讀句（數／自／社／國嚴格維持 undefined） */
  audioPhrase?: string;
  options: readonly [MockExamOption, MockExamOption, MockExamOption, MockExamOption];
  correctOptionId: string;
  explanation: string;
  explanationSegments?: readonly ThinkingTextSegment[];
  recommendedFeynmanId: FeynmanLessonId;
  recommendedAtlasId: VisualAtlasId;
}

export interface MockExamPaper {
  subject: MockExamSubject;
  questions: readonly MockExamQuestion[];
}

export interface MockExamQuestionResult {
  question: MockExamQuestion;
  questionIndex: number;
  selectedOptionId: string | null;
  isCorrect: boolean;
}

export interface UnitMasterySummary {
  unitId: string;
  unitLabel: string;
  correctCount: number;
  totalCount: number;
  masteryPercent: number;
  wrongQuestionIds: string[];
  isWeakSpot: boolean;
  recommendedFeynmanId: FeynmanLessonId;
  recommendedAtlasId: VisualAtlasId;
}

export interface MockExamResult {
  subject: MockExamSubject;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  accuracyPercent: number;
  elapsedSeconds: number;
  completedAt: string;
  isPerfect: boolean;
  questionResults: MockExamQuestionResult[];
  /** 依課程單元順序排列的各單元掌握度（供左欄進度條一覽） */
  unitSummaries: UnitMasterySummary[];
  /** 自動標記表現最弱的 1～2 個單元（依掌握度由低到高排序；全對時為空陣列） */
  weakestUnits: UnitMasterySummary[];
}

export interface SubjectUnitWeaknessRecord {
  unitId: string;
  unitLabel: string;
  correctCount: number;
  totalCount: number;
  masteryPercent: number;
  isWeakSpot: boolean;
  recommendedFeynmanId: FeynmanLessonId;
  recommendedAtlasId: VisualAtlasId;
}

export interface SubjectMockExamHistory {
  subject: MockExamSubject;
  attemptsCount: number;
  bestCorrectCount: number;
  lastCorrectCount: number;
  lastTotalQuestions: number;
  lastElapsedSeconds: number;
  lastCompletedAt: string;
  lastWeakestUnitId: string | null;
  lastWeakestUnitLabel: string | null;
  lastRecommendedFeynmanId: FeynmanLessonId | null;
  lastRecommendedAtlasId: VisualAtlasId | null;
  lastUnitSummaries: SubjectUnitWeaknessRecord[];
}

export interface MockExamStore {
  schemaVersion: typeof MOCK_EXAM_SCHEMA_VERSION;
  subjects: Partial<Record<MockExamSubject, SubjectMockExamHistory>>;
}

export interface MockExamParentSubjectRow {
  spec: MockExamSubjectSpec;
  history: SubjectMockExamHistory | null;
  accuracyPercent: number | null;
  weakUnitLabels: string[];
}

export const MOCK_EXAM_SUBJECT_ORDER: readonly MockExamSubject[] = [
  'math',
  'science',
  'social',
  'english',
  'mandarin',
];

const VALID_SUBJECT_SET = new Set<string>(MOCK_EXAM_SUBJECT_ORDER);

export function isMockExamSubject(value: string | null | undefined): value is MockExamSubject {
  return typeof value === 'string' && VALID_SUBJECT_SET.has(value);
}

export const MOCK_EXAM_SUBJECT_SPECS: readonly MockExamSubjectSpec[] = [
  {
    id: 'math',
    label: '數學',
    examTitle: '數學期末模擬考',
    publisherLabel: '康軒四上數學',
    scopeSummary: 'U6 三角形・U7 小數・U8 整數四則・U9 分數・U10 統計圖',
    mixRuleLabel: '跨 5 單元均衡混抽 8 題',
    theme: 'amber',
    units: [
      {
        unitId: 'math-4a-unit06',
        subject: 'math',
        order: 1,
        shortLabel: 'U6 三角形',
        fullLabel: '第 6 單元《三角形》',
        recommendedFeynmanId: 'math-u6-congruent',
        recommendedAtlasId: 'math-geo-number',
      },
      {
        unitId: 'math-4a-unit07',
        subject: 'math',
        order: 2,
        shortLabel: 'U7 小數',
        fullLabel: '第 7 單元《小數》',
        recommendedFeynmanId: 'math-u7-decimal-length',
        recommendedAtlasId: 'math-geo-number',
      },
      {
        unitId: 'math-4a-unit08',
        subject: 'math',
        order: 3,
        shortLabel: 'U8 整數四則',
        fullLabel: '第 8 單元《整數四則》',
        recommendedFeynmanId: 'math-u8-order-ops',
        recommendedAtlasId: 'math-ops-charts',
      },
      {
        unitId: 'math-4a-unit09',
        subject: 'math',
        order: 4,
        shortLabel: 'U9 分數',
        fullLabel: '第 9 單元《分數》',
        recommendedFeynmanId: 'math-u9-fraction-denom',
        recommendedAtlasId: 'math-geo-number',
      },
      {
        unitId: 'math-4a-unit10',
        subject: 'math',
        order: 5,
        shortLabel: 'U10 統計圖',
        fullLabel: '第 10 單元《統計圖》',
        recommendedFeynmanId: 'math-u10-wave-axis',
        recommendedAtlasId: 'math-ops-charts',
      },
    ],
  },
  {
    id: 'science',
    label: '自然',
    examTitle: '自然期末模擬考',
    publisherLabel: '南一四上自然',
    scopeSummary: 'U3 光和能源（4 題）・U4 電路好好玩（4 題）',
    mixRuleLabel: '雙單元各 4 題打亂混考',
    theme: 'teal',
    units: [
      {
        unitId: 'science-4a-unit03',
        subject: 'science',
        order: 1,
        shortLabel: 'U3 光和能源',
        fullLabel: '第 3 單元《光和能源》',
        recommendedFeynmanId: 'sci-u3-dark-room',
        recommendedAtlasId: 'science-u3-light-energy',
      },
      {
        unitId: 'science-4a-unit04',
        subject: 'science',
        order: 2,
        shortLabel: 'U4 電路好好玩',
        fullLabel: '第 4 單元《電路好好玩》',
        recommendedFeynmanId: 'sci-u4-series-bulb',
        recommendedAtlasId: 'science-u4-circuit-compare',
      },
    ],
  },
  {
    id: 'social',
    label: '社會',
    examTitle: '社會期末模擬考',
    publisherLabel: '康軒四上社會',
    scopeSummary: 'U3 傳統信仰與老街（4 題）・U4 作息與節慶（4 題）',
    mixRuleLabel: '雙單元各 4 題打亂混考',
    theme: 'orange',
    units: [
      {
        unitId: 'social-4a-unit03',
        subject: 'social',
        order: 1,
        shortLabel: 'U3 信仰與老街',
        fullLabel: '第 3 單元《家鄉的傳統信仰與老街》',
        recommendedFeynmanId: 'soc-u3-oldstreet-parking',
        recommendedAtlasId: 'social-u3-oldstreet',
      },
      {
        unitId: 'social-4a-unit04',
        subject: 'social',
        order: 2,
        shortLabel: 'U4 作息與節慶',
        fullLabel: '第 4 單元《家鄉的作息、節慶與節日》',
        recommendedFeynmanId: 'soc-u4-qingming-calendar',
        recommendedAtlasId: 'social-u4-seasonal-wheel',
      },
    ],
  },
  {
    id: 'english',
    label: '英語',
    examTitle: '英語期末模擬考',
    publisherLabel: '康軒四上英語',
    scopeSummary: 'U3 Be Honest（4 題）・U4 Earthquake Drill（4 題）',
    mixRuleLabel: '雙單元各 4 題・附手動發音',
    theme: 'indigo',
    units: [
      {
        unitId: 'english-4a-unit03',
        subject: 'english',
        order: 1,
        shortLabel: 'U3 Be Honest',
        fullLabel: 'Unit 3《Be Honest》',
        recommendedFeynmanId: 'eng-u3-this-that',
        recommendedAtlasId: 'english-u3-lost-found',
      },
      {
        unitId: 'english-4a-unit04',
        subject: 'english',
        order: 2,
        shortLabel: 'U4 Earthquake Drill',
        fullLabel: 'Unit 4《Earthquake Drill》',
        recommendedFeynmanId: 'eng-u4-in-on-under',
        recommendedAtlasId: 'english-u4-classroom-map',
      },
    ],
  },
  {
    id: 'mandarin',
    label: '國語',
    examTitle: '國語期末模擬考',
    publisherLabel: '翰林四上國語',
    scopeSummary: 'L7–L12 全 6 課跨課混抽（每課至少 1 題＋隨機 2 課各加 1 題）',
    mixRuleLabel: '跨 6 課全覆蓋混抽 8 題',
    theme: 'emerald',
    units: [
      {
        unitId: 'mandarin-4a-l07',
        subject: 'mandarin',
        order: 1,
        shortLabel: 'L7 松鼠麵包',
        fullLabel: '第 7 課《松鼠先生的麵包》',
        recommendedFeynmanId: 'man-l07-notice-vs-insight',
        recommendedAtlasId: 'mandarin-six-lessons-islands',
      },
      {
        unitId: 'mandarin-4a-l08',
        subject: 'mandarin',
        order: 2,
        shortLabel: 'L8 平凡大俠',
        fullLabel: '第 8 課《平凡的大俠》',
        recommendedFeynmanId: 'man-l08-flashback',
        recommendedAtlasId: 'mandarin-six-lessons-islands',
      },
      {
        unitId: 'mandarin-4a-l09',
        subject: 'mandarin',
        order: 3,
        shortLabel: 'L9 王子折箭',
        fullLabel: '第 9 課《王子折箭》',
        recommendedFeynmanId: 'man-l09-script-stage',
        recommendedAtlasId: 'mandarin-six-lessons-islands',
      },
      {
        unitId: 'mandarin-4a-l10',
        subject: 'mandarin',
        order: 4,
        shortLabel: 'L10 熱帶雨林',
        fullLabel: '第 10 課《海中的熱帶雨林》',
        recommendedFeynmanId: 'man-l10-condense-sentence',
        recommendedAtlasId: 'mandarin-six-lessons-islands',
      },
      {
        unitId: 'mandarin-4a-l11',
        subject: 'mandarin',
        order: 5,
        shortLabel: 'L11 美食島',
        fullLabel: '第 11 課《美食島》',
        recommendedFeynmanId: 'man-l11-dash-vs-ellipsis',
        recommendedAtlasId: 'mandarin-six-lessons-islands',
      },
      {
        unitId: 'mandarin-4a-l12',
        subject: 'mandarin',
        order: 6,
        shortLabel: 'L12 音樂會',
        fullLabel: '第 12 課《寧靜的音樂會》',
        recommendedFeynmanId: 'man-l12-polysemy-jiaoyang',
        recommendedAtlasId: 'mandarin-six-lessons-islands',
      },
    ],
  },
];

export function getMockExamSubjectSpec(subject: MockExamSubject): MockExamSubjectSpec {
  return MOCK_EXAM_SUBJECT_SPECS.find((s) => s.id === subject) ?? MOCK_EXAM_SUBJECT_SPECS[0];
}

function frac(whole: number, numerator: number, denominator: number): ThinkingTextSegment {
  return {
    kind: 'fraction',
    value: { whole, numerator, denominator },
  };
}

function txt(text: string): ThinkingTextSegment {
  return { kind: 'text', text };
}

/* ============================================================================
 * 1. 數學期末題庫（康軒四上 U6～U10，共 20 題；每單元 4 題，分數全程直式片段）
 * ============================================================================ */
const MATH_MOCK_QUESTIONS: readonly MockExamQuestion[] = [
  // ---------- U6 三角形（4 題） ----------
  {
    id: 'math-u6-q1',
    subject: 'math',
    unitId: 'math-4a-unit06',
    unitLabel: 'U6 三角形',
    prompt: '一個三角形有兩條邊長都是 6 公分、第三條邊是 8 公分，且最大角是 95 度，它同時屬於哪兩種三角形？',
    options: [
      { id: 'a', text: '等腰鈍角三角形' },
      { id: 'b', text: '等腰銳角三角形' },
      { id: 'c', text: '正銳角三角形' },
      { id: 'd', text: '等腰直角三角形' },
    ],
    correctOptionId: 'a',
    explanation: '兩條邊等長是「等腰三角形」，有一個角大於 90 度（95 度）是「鈍角三角形」，合稱等腰鈍角三角形。',
    recommendedFeynmanId: 'math-u6-congruent',
    recommendedAtlasId: 'math-geo-number',
  },
  {
    id: 'math-u6-q2',
    subject: 'math',
    unitId: 'math-4a-unit06',
    unitLabel: 'U6 三角形',
    prompt: '把一條長 24 公分的鐵絲剛好圍成一個「正三角形」，每條邊長多少公分？每個內角各是幾度？',
    options: [
      { id: 'a', text: '每邊 8 公分，每個角都是 60 度' },
      { id: 'b', text: '每邊 6 公分，每個角都是 60 度' },
      { id: 'c', text: '每邊 8 公分，每個角都是 90 度' },
      { id: 'd', text: '每邊 12 公分，每個角都是 45 度' },
    ],
    correctOptionId: 'a',
    explanation: '正三角形三邊一樣長，24 ÷ 3 = 8 公分，而且三個內角固定都是 60 度。',
    recommendedFeynmanId: 'math-u6-congruent',
    recommendedAtlasId: 'math-geo-number',
  },
  {
    id: 'math-u6-q3',
    subject: 'math',
    unitId: 'math-4a-unit06',
    unitLabel: 'U6 三角形',
    prompt: '量出一個三角形的三個角分別是 55 度、60 度與 65 度，這個三角形依角度分類屬於哪一種？',
    options: [
      { id: 'a', text: '銳角三角形' },
      { id: 'b', text: '直角三角形' },
      { id: 'c', text: '鈍角三角形' },
      { id: 'd', text: '無法分類的三角形' },
    ],
    correctOptionId: 'a',
    explanation: '三個角都小於 90 度才是銳角三角形；只要有一個角等於 90 度是直角三角形，大於 90 度則是鈍角三角形。',
    recommendedFeynmanId: 'math-u6-congruent',
    recommendedAtlasId: 'math-geo-number',
  },
  {
    id: 'math-u6-q4',
    subject: 'math',
    unitId: 'math-4a-unit06',
    unitLabel: 'U6 三角形',
    prompt: '三角形甲和三角形乙是全等三角形，把乙翻面再旋轉後，邊 AB 與邊 DE 完全疊合。若邊 AB 長 7 公分、角 A 是 50 度，哪句正確？',
    options: [
      { id: 'a', text: '邊 DE 也是 7 公分，對應角 D 也是 50 度' },
      { id: 'b', text: '翻面後就不再全等，所以邊 DE 會變短' },
      { id: 'c', text: '只有邊長相等，翻面後對應角會改變' },
      { id: 'd', text: '旋轉後邊長不變，但無法疊合' },
    ],
    correctOptionId: 'a',
    explanation: '全等三角形不管怎麼旋轉或翻轉，形狀和大小都不變，對應邊一樣長、對應角也一樣大。',
    recommendedFeynmanId: 'math-u6-congruent',
    recommendedAtlasId: 'math-geo-number',
  },

  // ---------- U7 小數（4 題） ----------
  {
    id: 'math-u7-q1',
    subject: 'math',
    unitId: 'math-4a-unit07',
    unitLabel: 'U7 小數',
    prompt: '四位同學跑 50 公尺的秒數分別是 8.4 秒、8.29 秒、8.45 秒與 8.36 秒，誰跑得最快（秒數最小）？',
    options: [
      { id: 'a', text: '8.29 秒' },
      { id: 'b', text: '8.4 秒' },
      { id: 'c', text: '8.36 秒' },
      { id: 'd', text: '8.45 秒' },
    ],
    correctOptionId: 'a',
    explanation: '比小數大小要從高位比到低位：整數都是 8，再比十分位 2 < 3 < 4，所以 8.29 秒最小、跑得最快。',
    recommendedFeynmanId: 'math-u7-decimal-length',
    recommendedAtlasId: 'math-geo-number',
  },
  {
    id: 'math-u7-q2',
    subject: 'math',
    unitId: 'math-4a-unit07',
    unitLabel: 'U7 小數',
    prompt: '賽車前翼寬度是「1 公尺 7 公分」，改用「公尺」作單位寫成小數是多少公尺？',
    options: [
      { id: 'a', text: '1.07 公尺' },
      { id: 'b', text: '1.7 公尺' },
      { id: 'c', text: '0.17 公尺' },
      { id: 'd', text: '1.70 公尺' },
    ],
    correctOptionId: 'a',
    explanation: '1 公分是 0.01 公尺，所以 7 公分是 0.07 公尺；1 公尺 7 公分合起來是 1.07 公尺，十分位要補 0。',
    recommendedFeynmanId: 'math-u7-decimal-length',
    recommendedAtlasId: 'math-geo-number',
  },
  {
    id: 'math-u7-q3',
    subject: 'math',
    unitId: 'math-4a-unit07',
    unitLabel: 'U7 小數',
    prompt: '兩段進站換胎計時分別是 2.68 秒和 1.54 秒，合起來一共花了幾秒？',
    options: [
      { id: 'a', text: '4.22 秒' },
      { id: 'b', text: '3.12 秒' },
      { id: 'c', text: '4.12 秒' },
      { id: 'd', text: '3.22 秒' },
    ],
    correctOptionId: 'a',
    explanation: '小數點對齊相加：百分位 8 + 4 = 12 進 1，十分位 6 + 5 + 1 = 12 進 1，個位 2 + 1 + 1 = 4，共 4.22 秒。',
    recommendedFeynmanId: 'math-u7-decimal-length',
    recommendedAtlasId: 'math-geo-number',
  },
  {
    id: 'math-u7-q4',
    subject: 'math',
    unitId: 'math-4a-unit07',
    unitLabel: 'U7 小數',
    prompt: '一壺水原本有 2 公升，倒出 0.75 公升裝進水壺後，水壺外原本的大壺還剩幾公升？',
    options: [
      { id: 'a', text: '1.25 公升' },
      { id: 'b', text: '1.35 公升' },
      { id: 'c', text: '1.75 公升' },
      { id: 'd', text: '2.25 公升' },
    ],
    correctOptionId: 'a',
    explanation: '先把整數 2 寫成 2.00 再對齊小數點相減：2.00 − 0.75 = 1.25 公升。',
    recommendedFeynmanId: 'math-u7-decimal-length',
    recommendedAtlasId: 'math-geo-number',
  },

  // ---------- U8 整數四則（4 題） ----------
  {
    id: 'math-u8-q1',
    subject: 'math',
    unitId: 'math-4a-unit08',
    unitLabel: 'U8 整數四則',
    prompt: '算出算式「30 − 4 × 6」的正確答案是多少？',
    options: [
      { id: 'a', text: '6' },
      { id: 'b', text: '156' },
      { id: 'c', text: '20' },
      { id: 'd', text: '24' },
    ],
    correctOptionId: 'a',
    explanation: '沒有括號時要先乘除、後加減：先算 4 × 6 = 24，再算 30 − 24 = 6，不能先減 30 − 4。',
    recommendedFeynmanId: 'math-u8-order-ops',
    recommendedAtlasId: 'math-ops-charts',
  },
  {
    id: 'math-u8-q2',
    subject: 'math',
    unitId: 'math-4a-unit08',
    unitLabel: 'U8 整數四則',
    prompt: '一顆棒球 45 元、一顆壘球 35 元，教練想買 4 組（各買 4 顆），下面哪一個併式算對總金額？',
    options: [
      { id: 'a', text: '(45 + 35) × 4 = 320 元' },
      { id: 'b', text: '45 + 35 × 4 = 185 元' },
      { id: 'c', text: '45 × 4 + 35 = 215 元' },
      { id: 'd', text: '(45 − 35) × 4 = 40 元' },
    ],
    correctOptionId: 'a',
    explanation: '先用括號算出 1 組「棒球＋壘球」是 45 + 35 = 80 元，再乘以 4 組得 320 元。',
    recommendedFeynmanId: 'math-u8-order-ops',
    recommendedAtlasId: 'math-ops-charts',
  },
  {
    id: 'math-u8-q3',
    subject: 'math',
    unitId: 'math-4a-unit08',
    unitLabel: 'U8 整數四則',
    prompt: '小宇帶 200 元去文具店，買了一本 68 元筆記本和一盒 52 元彩色筆，還剩多少元？哪個算式正確？',
    options: [
      { id: 'a', text: '200 − (68 + 52) = 80 元' },
      { id: 'b', text: '200 − 68 + 52 = 184 元' },
      { id: 'c', text: '200 − (68 − 52) = 184 元' },
      { id: 'd', text: '(200 − 68) + 52 = 184 元' },
    ],
    correctOptionId: 'a',
    explanation: '先把兩樣花費合起來 68 + 52 = 120 元，再用 200 減去 120 得 80 元；若漏掉括號就會多加 52 元。',
    recommendedFeynmanId: 'math-u8-order-ops',
    recommendedAtlasId: 'math-ops-charts',
  },
  {
    id: 'math-u8-q4',
    subject: 'math',
    unitId: 'math-4a-unit08',
    unitLabel: 'U8 整數四則',
    prompt: '算出算式「48 ÷ 6 × 2」的正確結果是多少？',
    options: [
      { id: 'a', text: '16' },
      { id: 'b', text: '4' },
      { id: 'c', text: '12' },
      { id: 'd', text: '24' },
    ],
    correctOptionId: 'a',
    explanation: '只有乘和除且無括號時，要依序「由左而右」計算：先算 48 ÷ 6 = 8，再算 8 × 2 = 16。',
    recommendedFeynmanId: 'math-u8-order-ops',
    recommendedAtlasId: 'math-ops-charts',
  },

  // ---------- U9 分數（4 題，全程直式 Fraction 渲染、零斜線） ----------
  {
    id: 'math-u9-q1',
    subject: 'math',
    unitId: 'math-4a-unit09',
    unitLabel: 'U9 分數',
    prompt: '賽車維修站裝了四分之十一桶油，換成帶分數是多少桶油？',
    promptSegments: [txt('賽車維修站裝了 '), frac(0, 11, 4), txt(' 桶油，換成帶分數是多少桶油？')],
    options: [
      {
        id: 'a',
        text: '2 又 4 分之 3 桶',
        segments: [frac(2, 3, 4), txt(' 桶')],
      },
      {
        id: 'b',
        text: '2 又 4 分之 1 桶',
        segments: [frac(2, 1, 4), txt(' 桶')],
      },
      {
        id: 'c',
        text: '3 又 4 分之 1 桶',
        segments: [frac(3, 1, 4), txt(' 桶')],
      },
      {
        id: 'd',
        text: '1 又 4 分之 3 桶',
        segments: [frac(1, 3, 4), txt(' 桶')],
      },
    ],
    correctOptionId: 'a',
    explanation: '每 4 格裝滿 1 桶，11 ÷ 4 = 2 桶餘 3 格，所以四分之十一等於 2 又 4 分之 3 桶。',
    explanationSegments: [
      txt('每 4 格裝滿 1 桶，11 ÷ 4 = 2 桶餘 3 格，所以 '),
      frac(0, 11, 4),
      txt(' 等於 '),
      frac(2, 3, 4),
      txt(' 桶。'),
    ],
    recommendedFeynmanId: 'math-u9-fraction-denom',
    recommendedAtlasId: 'math-geo-number',
  },
  {
    id: 'math-u9-q2',
    subject: 'math',
    unitId: 'math-4a-unit09',
    unitLabel: 'U9 分數',
    prompt: '油槽原本有 3 又 6 分之 1 桶機油，賽車用掉 1 又 6 分之 5 桶後，還剩下多少桶？',
    promptSegments: [
      txt('油槽原本有 '),
      frac(3, 1, 6),
      txt(' 桶機油，賽車用掉 '),
      frac(1, 5, 6),
      txt(' 桶後，還剩下多少桶？'),
    ],
    options: [
      {
        id: 'a',
        text: '1 又 6 分之 2 桶',
        segments: [frac(1, 2, 6), txt(' 桶')],
      },
      {
        id: 'b',
        text: '2 又 6 分之 4 桶',
        segments: [frac(2, 4, 6), txt(' 桶')],
      },
      {
        id: 'c',
        text: '1 又 6 分之 4 桶',
        segments: [frac(1, 4, 6), txt(' 桶')],
      },
      {
        id: 'd',
        text: '2 又 6 分之 2 桶',
        segments: [frac(2, 2, 6), txt(' 桶')],
      },
    ],
    correctOptionId: 'a',
    explanation: '六分之一不夠減六分之五，要向整數借 1 桶換成 6 格變成 2 又 6 分之 7，再減 1 又 6 分之 5 得 1 又 6 分之 2 桶。',
    explanationSegments: [
      frac(0, 1, 6),
      txt(' 不夠減 '),
      frac(0, 5, 6),
      txt('，向整數借 1 桶換成 '),
      frac(0, 6, 6),
      txt(' 變成 '),
      frac(2, 7, 6),
      txt('，再減 '),
      frac(1, 5, 6),
      txt(' 得 '),
      frac(1, 2, 6),
      txt(' 桶。'),
    ],
    recommendedFeynmanId: 'math-u9-fraction-denom',
    recommendedAtlasId: 'math-geo-number',
  },
  {
    id: 'math-u9-q3',
    subject: 'math',
    unitId: 'math-4a-unit09',
    unitLabel: 'U9 分數',
    prompt: '紅車加了 1 又 8 分之 5 桶油，藍車加了 1 又 8 分之 6 桶油，兩輛車一共加了多少桶油？',
    promptSegments: [
      txt('紅車加了 '),
      frac(1, 5, 8),
      txt(' 桶油，藍車加了 '),
      frac(1, 6, 8),
      txt(' 桶油，兩輛車一共加了多少桶油？'),
    ],
    options: [
      {
        id: 'a',
        text: '3 又 8 分之 3 桶',
        segments: [frac(3, 3, 8), txt(' 桶')],
      },
      {
        id: 'b',
        text: '2 又 8 分之 3 桶',
        segments: [frac(2, 3, 8), txt(' 桶')],
      },
      {
        id: 'c',
        text: '2 又 16 分之 11 桶',
        segments: [frac(2, 11, 16), txt(' 桶')],
      },
      {
        id: 'd',
        text: '3 又 8 分之 1 桶',
        segments: [frac(3, 1, 8), txt(' 桶')],
      },
    ],
    correctOptionId: 'a',
    explanation: '同分母相加分母不變：整數 1 + 1 = 2，分子 5 + 6 = 11 格滿 1 桶進位剩 3 格，合起來是 3 又 8 分之 3 桶。',
    explanationSegments: [
      txt('同分母相加分母不變：整數 1 + 1 = 2，分數 '),
      frac(0, 5, 8),
      txt(' + '),
      frac(0, 6, 8),
      txt(' = '),
      frac(1, 3, 8),
      txt('，合起來是 '),
      frac(3, 3, 8),
      txt(' 桶。'),
    ],
    recommendedFeynmanId: 'math-u9-fraction-denom',
    recommendedAtlasId: 'math-geo-number',
  },
  {
    id: 'math-u9-q4',
    subject: 'math',
    unitId: 'math-4a-unit09',
    unitLabel: 'U9 分數',
    prompt: '賽車每跑 1 圈需要五分之三桶油，連跑 4 圈一共需要多少桶油？',
    promptSegments: [txt('賽車每跑 1 圈需要 '), frac(0, 3, 5), txt(' 桶油，連跑 4 圈一共需要多少桶油？')],
    options: [
      {
        id: 'a',
        text: '2 又 5 分之 2 桶',
        segments: [frac(2, 2, 5), txt(' 桶')],
      },
      {
        id: 'b',
        text: '20 分之 12 桶',
        segments: [frac(0, 12, 20), txt(' 桶')],
      },
      {
        id: 'c',
        text: '2 又 5 分之 1 桶',
        segments: [frac(2, 1, 5), txt(' 桶')],
      },
      {
        id: 'd',
        text: '1 又 5 分之 2 桶',
        segments: [frac(1, 2, 5), txt(' 桶')],
      },
    ],
    correctOptionId: 'a',
    explanation: '分數乘整數時分母不變，分子 3 × 4 = 12，得到五分之十二桶，也就是 2 又 5 分之 2 桶。',
    explanationSegments: [
      txt('分數乘整數時分母不變，分子 3 × 4 = 12，得到 '),
      frac(0, 12, 5),
      txt(' 桶，也就是 '),
      frac(2, 2, 5),
      txt(' 桶。'),
    ],
    recommendedFeynmanId: 'math-u9-fraction-denom',
    recommendedAtlasId: 'math-geo-number',
  },

  // ---------- U10 統計圖（4 題） ----------
  {
    id: 'math-u10-q1',
    subject: 'math',
    unitId: 'math-4a-unit10',
    unitLabel: 'U10 統計圖',
    prompt: '一張長條圖縱軸有波浪省略符號「≈」，刻度從 80 起跳。甲班對到 90、乙班對到 85，甲班柱子看似高兩倍，實際多幾人？',
    options: [
      { id: 'a', text: '多 5 人（不是兩倍）' },
      { id: 'b', text: '多一倍，也就是多 85 人' },
      { id: 'c', text: '多 10 人' },
      { id: 'd', text: '無法從刻度看出差幾人' },
    ],
    correctOptionId: 'a',
    explanation: '看到波浪省略符號「≈」代表 0 到 80 被摺疊省略，不能直接看柱子高矮猜倍數，要看真實刻度 90 − 85 = 5 人。',
    recommendedFeynmanId: 'math-u10-wave-axis',
    recommendedAtlasId: 'math-ops-charts',
  },
  {
    id: 'math-u10-q2',
    subject: 'math',
    unitId: 'math-4a-unit10',
    unitLabel: 'U10 統計圖',
    prompt: '王牌投手球速折線圖：第 1 局 112 公里、第 2 局 116 公里、第 3 局 110 公里、第 4 局 102 公里。哪兩局間下降幅度最大？',
    options: [
      { id: 'a', text: '第 3 局到第 4 局（下降 8 公里）' },
      { id: 'b', text: '第 2 局到第 3 局（下降 6 公里）' },
      { id: 'c', text: '第 1 局到第 2 局（上升 4 公里）' },
      { id: 'd', text: '第 1 局到第 3 局都完全沒下降' },
    ],
    correctOptionId: 'a',
    explanation: '折線圖越往右下陡降代表下降越多：第 3 局 110 降到第 4 局 102，一口氣下降 8 公里幅度最大。',
    recommendedFeynmanId: 'math-u10-wave-axis',
    recommendedAtlasId: 'math-ops-charts',
  },
  {
    id: 'math-u10-q3',
    subject: 'math',
    unitId: 'math-4a-unit10',
    unitLabel: 'U10 統計圖',
    prompt: '班級借書長條圖縱軸「每 1 大格代表 4 本」。如果漫畫類的柱子剛好畫在 12 和 16 正中間（多半格），代表幾本？',
    options: [
      { id: 'a', text: '14 本' },
      { id: 'b', text: '13 本' },
      { id: 'c', text: '15 本' },
      { id: 'd', text: '12 本半' },
    ],
    correctOptionId: 'a',
    explanation: '每 1 大格是 4 本，所以半格代表 4 ÷ 2 = 2 本；12 再加上半格 2 本就是 14 本。',
    recommendedFeynmanId: 'math-u10-wave-axis',
    recommendedAtlasId: 'math-ops-charts',
  },
  {
    id: 'math-u10-q4',
    subject: 'math',
    unitId: 'math-4a-unit10',
    unitLabel: 'U10 統計圖',
    prompt: '如果想清楚觀察「一週七天每天氣溫上升或下降的連續變化趨勢」，畫哪一種統計圖最合適？',
    options: [
      { id: 'a', text: '折線圖' },
      { id: 'b', text: '單純文字清單' },
      { id: 'c', text: '隨便畫不同寬度的柱子' },
      { id: 'd', text: '不標縱軸數字的圓圈圖' },
    ],
    correctOptionId: 'a',
    explanation: '折線圖用線段連接連續時間點的數值，最容易一眼看出上升、持平或下降的變化趨勢。',
    recommendedFeynmanId: 'math-u10-wave-axis',
    recommendedAtlasId: 'math-ops-charts',
  },
];

/* ============================================================================
 * 2. 自然期末題庫（南一四上 U3 光和能源 9 題 ＋ U4 電路好好玩 9 題 ＝ 18 題）
 * ============================================================================ */
const SCIENCE_MOCK_QUESTIONS: readonly MockExamQuestion[] = [
  // ---------- U3 光和能源（9 題） ----------
  {
    id: 'sci-u3-q1',
    subject: 'science',
    unitId: 'science-4a-unit03',
    unitLabel: 'U3 光和能源',
    prompt: '下午太陽在操場西邊照射直立的旗桿，這時候旗桿的影子會落在哪一個方向？',
    options: [
      { id: 'a', text: '東邊（太陽的相反方向）' },
      { id: 'b', text: '西邊（跟太陽同側）' },
      { id: 'c', text: '旗桿正下方完全沒影子' },
      { id: 'd', text: '會隨著風向四處飄動' },
    ],
    correctOptionId: 'a',
    explanation: '光沿直線行進，不透光的旗桿擋住西邊來的陽光，影子一定出現在光源的相反方向（東邊）。',
    recommendedFeynmanId: 'sci-u3-dark-room',
    recommendedAtlasId: 'science-u3-light-energy',
  },
  {
    id: 'sci-u3-q2',
    subject: 'science',
    unitId: 'science-4a-unit03',
    unitLabel: 'U3 光和能源',
    prompt: '把一隻純白玩偶放進完全密封、沒有任何一絲光線的暗箱裡，眼睛盯著小孔等 10 分鐘後會看到什麼？',
    options: [
      { id: 'a', text: '還是完全一片漆黑看不見' },
      { id: 'b', text: '眼睛習慣黑暗後就能看清白色玩偶' },
      { id: 'c', text: '白色玩偶會自己發亮被看到' },
      { id: 'd', text: '只要眨眼幾次就會出現輪廓' },
    ],
    correctOptionId: 'a',
    explanation: '眼睛能看見不發光物體，必須靠光線照在物體上再反射進眼睛；沒有任何光線時，再久都看不見。',
    recommendedFeynmanId: 'sci-u3-dark-room',
    recommendedAtlasId: 'science-u3-light-energy',
  },
  {
    id: 'sci-u3-q3',
    subject: 'science',
    unitId: 'science-4a-unit03',
    unitLabel: 'U3 光和能源',
    prompt: '晚上到戶外露營時，下面哪一樣物品本身會「自己發光」（屬於光源），而不是靠反射別人的光？',
    options: [
      { id: 'a', text: '打開電源的手電筒' },
      { id: 'b', text: '天空中的滿月' },
      { id: 'c', text: '腳踏車後的反光片' },
      { id: 'd', text: '掛在帳篷旁的小鏡子' },
    ],
    correctOptionId: 'a',
    explanation: '手電筒通電後本身會發光，屬於光源；月亮、反光片與鏡子都只是反射太陽或車燈的光。',
    recommendedFeynmanId: 'sci-u3-dark-room',
    recommendedAtlasId: 'science-u3-light-energy',
  },
  {
    id: 'sci-u3-q4',
    subject: 'science',
    unitId: 'science-4a-unit03',
    unitLabel: 'U3 光和能源',
    prompt: '拿手電筒的光束斜斜照向一面平面鏡，光束碰到平滑鏡面後會發生什麼現象？',
    options: [
      { id: 'a', text: '發生反射並依規律改變行進方向' },
      { id: 'b', text: '直接筆直穿透鏡子背後' },
      { id: 'c', text: '在鏡面前自動彎成圓圈停住' },
      { id: 'd', text: '鏡子把光全部吸光不再前進' },
    ],
    correctOptionId: 'a',
    explanation: '光在空氣中直線行進，遇到光滑的平面鏡會整齊反射並轉往新方向，潛望鏡就是利用這個原理。',
    recommendedFeynmanId: 'sci-u3-dark-room',
    recommendedAtlasId: 'science-u3-light-energy',
  },
  {
    id: 'sci-u3-q5',
    subject: 'science',
    unitId: 'science-4a-unit03',
    unitLabel: 'U3 光和能源',
    prompt: '用陽光照射平面鏡可以在牆上投射出亮光斑，但換成粗糙瓦楞紙板卻看不到亮斑，主要原因是什麼？',
    options: [
      { id: 'a', text: '平面鏡表面平滑能整齊反射，粗糙紙板讓光線往四面八方散開' },
      { id: 'b', text: '瓦楞紙板會把陽光變成影子吞掉' },
      { id: 'c', text: '只有玻璃材質能讓光碰到，紙板不能' },
      { id: 'd', text: '陽光遇到紙板時會停止直線前進' },
    ],
    correctOptionId: 'a',
    explanation: '平滑鏡面會把光束朝同一方向集中反射，粗糙表面凹凸不平會使反射光散射到各處。',
    recommendedFeynmanId: 'sci-u3-dark-room',
    recommendedAtlasId: 'science-u3-light-energy',
  },
  {
    id: 'sci-u3-q6',
    subject: 'science',
    unitId: 'science-4a-unit03',
    unitLabel: 'U3 光和能源',
    prompt: '在陽光下跑得飛快的太陽能玩具車，開進陰暗的走廊後立刻停了下來，最合理的原因是什麼？',
    options: [
      { id: 'a', text: '太陽能板缺少光線照射，無法把光能轉換成電能驅動馬達' },
      { id: 'b', text: '走廊地板沒有風吹推著車輪走' },
      { id: 'c', text: '走廊空氣比較涼，輪胎縮水卡住' },
      { id: 'd', text: '太陽能車只能在柏油路上發電' },
    ],
    correctOptionId: 'a',
    explanation: '太陽能板是把光能轉成電能的裝置，一旦光線被遮住，沒有足夠光能就無法持續發電。',
    recommendedFeynmanId: 'sci-u3-fossil-renewable',
    recommendedAtlasId: 'science-u3-light-energy',
  },
  {
    id: 'sci-u3-q7',
    subject: 'science',
    unitId: 'science-4a-unit03',
    unitLabel: 'U3 光和能源',
    prompt: '下面哪一組能源全都屬於自然界可不斷補充的「再生能源」？',
    options: [
      { id: 'a', text: '太陽能、風力能、水力能' },
      { id: 'b', text: '石油、太陽能、煤炭' },
      { id: 'c', text: '天然氣、煤炭、石油' },
      { id: 'd', text: '風力能、汽油、液化瓦斯' },
    ],
    correctOptionId: 'a',
    explanation: '太陽能、風力、水力可由自然循環持續補充，是再生能源；石油、煤炭與天然氣則屬於非再生能源。',
    recommendedFeynmanId: 'sci-u3-fossil-renewable',
    recommendedAtlasId: 'science-u3-light-energy',
  },
  {
    id: 'sci-u3-q8',
    subject: 'science',
    unitId: 'science-4a-unit03',
    unitLabel: 'U3 光和能源',
    prompt: '為什麼日常生活中要隨手關燈節電、並多利用再生能源來取代部分火力發電？',
    options: [
      { id: 'a', text: '煤炭與石油存量有限難再生，燃燒還會排放二氧化碳加劇暖化' },
      { id: 'b', text: '因為火力發電廠晚上不能運轉發電' },
      { id: 'c', text: '因為煤炭和石油一下雨就會再生長太多' },
      { id: 'd', text: '因為節電會讓地球磁場變強' },
    ],
    correctOptionId: 'a',
    explanation: '化石燃料需要數百萬年才形成，用完就難以短時間補充，減少浪費與轉向綠能才能減碳愛地球。',
    recommendedFeynmanId: 'sci-u3-fossil-renewable',
    recommendedAtlasId: 'science-u3-light-energy',
  },
  {
    id: 'sci-u3-q9',
    subject: 'science',
    unitId: 'science-4a-unit03',
    unitLabel: 'U3 光和能源',
    prompt: '晚上玩手影戲時，手電筒位置固定不動，想讓牆壁上的小狗影子「變得更大」，手應該怎麼移動？',
    options: [
      { id: 'a', text: '把手往手電筒方向移近（離牆壁遠一點）' },
      { id: 'b', text: '把手緊貼到牆壁上' },
      { id: 'c', text: '把手高舉到光束完全照不到的上方' },
      { id: 'd', text: '手不動，牆壁上影子會自動長大' },
    ],
    correctOptionId: 'a',
    explanation: '物體離光源越近，擋住的直線光線範圍越廣，投射到牆壁上的影子就會變得更大。',
    recommendedFeynmanId: 'sci-u3-dark-room',
    recommendedAtlasId: 'science-u3-light-energy',
  },

  // ---------- U4 電路好好玩（9 題） ----------
  {
    id: 'sci-u4-q1',
    subject: 'science',
    unitId: 'science-4a-unit04',
    unitLabel: 'U4 電路好好玩',
    prompt: '要用電線和乾電池點亮一顆傳統鎢絲小燈泡，電線必須分別接觸燈泡的哪兩個部位才能形成通路？',
    options: [
      { id: 'a', text: '側邊金屬螺紋與底部圓形金屬接點' },
      { id: 'b', text: '兩條線都接在玻璃外殼頂端' },
      { id: 'c', text: '兩條線同時貼在黑色絕緣環上' },
      { id: 'd', text: '只要單條線碰到側邊螺紋就能亮' },
    ],
    correctOptionId: 'a',
    explanation: '燈泡內的燈絲兩端分別連到「側邊螺紋」與「底部接點」，電流必須一進一出通過兩接點才會發亮。',
    recommendedFeynmanId: 'sci-u4-series-bulb',
    recommendedAtlasId: 'science-u4-circuit-compare',
  },
  {
    id: 'sci-u4-q2',
    subject: 'science',
    unitId: 'science-4a-unit04',
    unitLabel: 'U4 電路好好玩',
    prompt: '如果不小心用一條電線直接把乾電池的正極與負極連起來，中間沒有接任何燈泡，會發生什麼狀況？',
    options: [
      { id: 'a', text: '造成短路，電池與電線很快發燙並快速耗盡電力' },
      { id: 'b', text: '會幫電池自動充飽電' },
      { id: 'c', text: '電線完全沒有電流經過，非常安全' },
      { id: 'd', text: '電池會立刻變冰涼' },
    ],
    correctOptionId: 'a',
    explanation: '正負極直接相連沒有經過用電器就是短路，瞬間大電流會讓電池發燙危險，實驗時一定要避免。',
    recommendedFeynmanId: 'sci-u4-series-bulb',
    recommendedAtlasId: 'science-u4-circuit-compare',
  },
  {
    id: 'sci-u4-q3',
    subject: 'science',
    unitId: 'science-4a-unit04',
    unitLabel: 'U4 電路好好玩',
    prompt: '用電路檢測器夾住下面四樣日常物品，哪一樣能讓燈泡亮起來（屬於電的導體）？',
    options: [
      { id: 'a', text: '鉛筆裡黑色的石墨筆芯' },
      { id: 'b', text: '透明塑膠直尺' },
      { id: 'c', text: '白色橡皮擦' },
      { id: 'd', text: '乾燥的免洗竹筷' },
    ],
    correctOptionId: 'a',
    explanation: '鉛筆芯的主要成分是石墨，雖然不是金屬但能導電！塑膠、橡皮擦和乾燥竹木則是不良導體。',
    recommendedFeynmanId: 'sci-u4-graphite-led',
    recommendedAtlasId: 'science-u4-circuit-compare',
  },
  {
    id: 'sci-u4-q4',
    subject: 'science',
    unitId: 'science-4a-unit04',
    unitLabel: 'U4 電路好好玩',
    prompt: '兩顆小燈泡以「串聯」方式接在 1 顆電池上同時發亮，這時把其中一顆燈泡拔下來，另一顆會怎樣？',
    options: [
      { id: 'a', text: '立刻跟著一起熄滅' },
      { id: 'b', text: '分到全部電力而變得更亮' },
      { id: 'c', text: '亮度完全不變繼續發光' },
      { id: 'd', text: '一閃一閃輪流發光' },
    ],
    correctOptionId: 'a',
    explanation: '燈泡串聯只有唯一一條電流通道，拔掉一顆就像道路中斷形成斷路，另一顆也會一起熄滅。',
    recommendedFeynmanId: 'sci-u4-series-bulb',
    recommendedAtlasId: 'science-u4-circuit-compare',
  },
  {
    id: 'sci-u4-q5',
    subject: 'science',
    unitId: 'science-4a-unit04',
    unitLabel: 'U4 電路好好玩',
    prompt: '棒球場夜間照明或家裡客廳的電燈，為了讓壞掉一盞燈時其他燈照常亮，應該採用哪種接法？',
    options: [
      { id: 'a', text: '燈泡並聯' },
      { id: 'b', text: '燈泡全部串成一長串' },
      { id: 'c', text: '只接正極不接負極' },
      { id: 'd', text: '把燈泡直接短路相接' },
    ],
    correctOptionId: 'a',
    explanation: '燈泡並聯時每盞燈都有各自的獨立通路，一盞故障斷開時，其他燈泡依然保有完整迴路照常發亮。',
    recommendedFeynmanId: 'sci-u4-series-bulb',
    recommendedAtlasId: 'science-u4-circuit-compare',
  },
  {
    id: 'sci-u4-q6',
    subject: 'science',
    unitId: 'science-4a-unit04',
    unitLabel: 'U4 電路好好玩',
    prompt: '把 2 顆相同的新電池分別以「串聯」與「並聯」接上同一顆小燈泡，哪一種接法燈泡會比較亮？',
    options: [
      { id: 'a', text: '2 顆電池串聯（正極接負極）比較亮' },
      { id: 'b', text: '2 顆電池並聯一定比串聯亮兩倍' },
      { id: 'c', text: '兩種接法亮度完全相同毫無差異' },
      { id: 'd', text: '2 顆電池串聯完全不會亮' },
    ],
    correctOptionId: 'a',
    explanation: '電池串聯（正接負）能讓推力疊加，燈泡最亮；電池並聯亮度接近 1 顆電池，但供電時間較持久。',
    recommendedFeynmanId: 'sci-u4-series-bulb',
    recommendedAtlasId: 'science-u4-circuit-compare',
  },
  {
    id: 'sci-u4-q7',
    subject: 'science',
    unitId: 'science-4a-unit04',
    unitLabel: 'U4 電路好好玩',
    prompt: '把發光二極體（LED）接到正常的電池座上卻不亮，把兩支接腳對調方向後就亮了，原因是什麼？',
    options: [
      { id: 'a', text: 'LED 有正負極方向性，長腳須接正極、短腳接負極才通電' },
      { id: 'b', text: 'LED 需要搖晃幾下裡面的燈絲才會接通' },
      { id: 'c', text: '電池剛開始太冷，對調後才變暖' },
      { id: 'd', text: 'LED 短腳是正極，長腳只能剪掉' },
    ],
    correctOptionId: 'a',
    explanation: '和傳統小燈泡不同，LED 具有單向導電性，長腳接正極、短腳接負極才會亮，接反就不會亮。',
    recommendedFeynmanId: 'sci-u4-graphite-led',
    recommendedAtlasId: 'science-u4-circuit-compare',
  },
  {
    id: 'sci-u4-q8',
    subject: 'science',
    unitId: 'science-4a-unit04',
    unitLabel: 'U4 電路好好玩',
    prompt: '剛洗完手雙手還溼答答的，為什麼不可以立刻去插拔家電插頭或按電源開關？',
    options: [
      { id: 'a', text: '自來水含有雜質會導電，容易造成觸電危險' },
      { id: 'b', text: '水滴會把插座裡的電全部沖走省電' },
      { id: 'c', text: '只是怕開關生鏽不好看，不會觸電' },
      { id: 'd', text: '雙手溼潤時開關會自動鎖住按不動' },
    ],
    correctOptionId: 'a',
    explanation: '一般自來水與汗水都可導電，溼手碰觸插座可能讓電流流過身體發生觸電意外，一定要先擦乾雙手。',
    recommendedFeynmanId: 'sci-u4-graphite-led',
    recommendedAtlasId: 'science-u4-circuit-compare',
  },
  {
    id: 'sci-u4-q9',
    subject: 'science',
    unitId: 'science-4a-unit04',
    unitLabel: 'U4 電路好好玩',
    prompt: '遙控器和玩具裡用完沒電的廢乾電池，最環保又安全的處理方式是哪一種？',
    options: [
      { id: 'a', text: '單獨收集，拿到便利商店、超市或交給資源回收車回收' },
      { id: 'b', text: '直接丟進一般垃圾袋送去焚化爐燒掉' },
      { id: 'c', text: '拆開外殼泡在水裡洗乾淨再丟棄' },
      { id: 'd', text: '埋進公園花圃土裡當作肥料' },
    ],
    correctOptionId: 'a',
    explanation: '廢電池含有重金屬與化學物質，亂丟或焚燒會汙染土壤與水源，必須送到專屬電池回收點處理。',
    recommendedFeynmanId: 'sci-u4-graphite-led',
    recommendedAtlasId: 'science-u4-circuit-compare',
  },
];

/* ============================================================================
 * 3. 社會期末題庫（康軒四上 U3 傳統信仰與老街 9 題 ＋ U4 作息與節慶 9 題 ＝ 18 題）
 * ============================================================================ */
const SOCIAL_MOCK_QUESTIONS: readonly MockExamQuestion[] = [
  // ---------- U3 傳統信仰與老街（9 題） ----------
  {
    id: 'soc-u3-q1',
    subject: 'social',
    unitId: 'social-4a-unit03',
    unitLabel: 'U3 信仰與老街',
    prompt: '早期台灣沿海聚落的漁民特別虔誠祭拜「媽祖」，這最主要反映出先民哪一項生活需求？',
    options: [
      { id: 'a', text: '出海捕魚與渡海風浪險峻，祈求航行平安與豐收' },
      { id: 'b', text: '祈求高山上的森林大火不要發生' },
      { id: 'c', text: '希望冬天山區下大雪方便滑雪' },
      { id: 'd', text: '單純因為海邊蓋廟比較涼快' },
    ],
    correctOptionId: 'a',
    explanation: '傳統信仰多與生活環境密切相關，沿海與渡海先民面對風浪風險，透過祭拜媽祖祈求海上平安。',
    recommendedFeynmanId: 'soc-u3-eco-worship',
    recommendedAtlasId: 'social-u3-oldstreet',
  },
  {
    id: 'soc-u3-q2',
    subject: 'social',
    unitId: 'social-4a-unit03',
    unitLabel: 'U3 信仰與老街',
    prompt: '走訪台灣傳統農村，常在田頭、庄口或大樹下看到小巧的「土地公廟」，這代表早期農民什麼心願？',
    options: [
      { id: 'a', text: '感謝大地賜予收成，祈求五穀豐收與守護鄉里平安' },
      { id: 'b', text: '用來測量高速公路車速的哨站' },
      { id: 'c', text: '專門存放漁船與魚網的倉庫' },
      { id: 'd', text: '只有過年一天才能經過的禁地' },
    ],
    correctOptionId: 'a',
    explanation: '土地公是守護土地與地方的親切神明，農村廣設土地公廟展現了先民敬愛土地、祈求豐收的信念。',
    recommendedFeynmanId: 'soc-u3-eco-worship',
    recommendedAtlasId: 'social-u3-oldstreet',
  },
  {
    id: 'soc-u3-q3',
    subject: 'social',
    unitId: 'social-4a-unit03',
    unitLabel: 'U3 信仰與老街',
    prompt: '台灣原住民族的傳統信仰重視敬畏祖靈與自然萬物，像獵人遵守狩獵禁忌與祈福儀式，這展現了什麼精神？',
    options: [
      { id: 'a', text: '感恩自然恩賜，並提醒族人適度取用、愛護山林生態' },
      { id: 'b', text: '鼓勵大家不分季節把動物全部抓光' },
      { id: 'c', text: '只為了舉辦大型煙火比賽' },
      { id: 'd', text: '表示族人完全不能進入山林活動' },
    ],
    correctOptionId: 'a',
    explanation: '原住民族透過祖靈信仰與自然禁忌維繫人與山林海洋的平衡，展現尊重自然與永續共存的智慧。',
    recommendedFeynmanId: 'soc-u3-eco-worship',
    recommendedAtlasId: 'social-u3-oldstreet',
  },
  {
    id: 'soc-u3-q4',
    subject: 'social',
    unitId: 'social-4a-unit03',
    unitLabel: 'U3 信仰與老街',
    prompt: '近年許多廟宇推動「一爐一香、金紙減量、以米代金或雙手合十」，這種新祭祀方式的主要意義是什麼？',
    options: [
      { id: 'a', text: '兼顧虔誠敬神心意與空氣品質，用環保方式延續信仰' },
      { id: 'b', text: '代表現代人不再重視傳統文化' },
      { id: 'c', text: '規定以後去廟裡一定要燒滿整車金紙才算虔誠' },
      { id: 'd', text: '讓廟宇全面改成百貨公司' },
    ],
    correctOptionId: 'a',
    explanation: '祭祀重點在於真誠的心意而非煙霧多寡，減香與以米代金既保留信仰溫度，又能減少空汙護健康。',
    recommendedFeynmanId: 'soc-u3-eco-worship',
    recommendedAtlasId: 'social-u3-oldstreet',
  },
  {
    id: 'soc-u3-q5',
    subject: 'social',
    unitId: 'social-4a-unit03',
    unitLabel: 'U3 信仰與老街',
    prompt: '台灣許多百年老街（例如淡水、大溪、鹿港老街）早期會熱鬧繁榮，最關鍵的地理條件通常是哪一項？',
    options: [
      { id: 'a', text: '位在河港渡口、交通要道或大廟旁，方便運貨與人潮聚集' },
      { id: 'b', text: '建在最偏遠、沒有人煙的高山頂峰' },
      { id: 'c', text: '旁邊剛好都有高鐵車站經過' },
      { id: 'd', text: '當地完全沒有水源與道路' },
    ],
    correctOptionId: 'a',
    explanation: '早期交通以水運與主要陸路為主，河港渡口與廟口最容易聚集商旅與居民，逐漸形成商業老街。',
    recommendedFeynmanId: 'soc-u3-oldstreet-parking',
    recommendedAtlasId: 'social-u3-oldstreet',
  },
  {
    id: 'soc-u3-q6',
    subject: 'social',
    unitId: 'social-4a-unit03',
    unitLabel: 'U3 信仰與老街',
    prompt: '老街一樓常見相連的半戶外拱廊「騎樓」，這是先民為了適應台灣哪種生活氣候所發展出的建築智慧？',
    options: [
      { id: 'a', text: '台灣炎熱多陽光且常下雨，騎樓能讓行人遮陽避雨安心逛街' },
      { id: 'b', text: '為了讓冬天厚厚積雪可以堆在屋頂' },
      { id: 'c', text: '專門讓大型卡車開進去停車' },
      { id: 'd', text: '因為早期沒有紅磚，只好留出空地' },
    ],
    correctOptionId: 'a',
    explanation: '台灣多雨又日照強烈，一樓退縮相連成騎樓走廊，讓行人和顧客晴天遮陽、雨天也能自在通行。',
    recommendedFeynmanId: 'soc-u3-oldstreet-parking',
    recommendedAtlasId: 'social-u3-oldstreet',
  },
  {
    id: 'soc-u3-q7',
    subject: 'social',
    unitId: 'social-4a-unit03',
    unitLabel: 'U3 信仰與老街',
    prompt: '傳統老街街屋多採「前店後住」且狹長，先民特地在中段留出一塊露天中庭「天井」，最主要功能是什麼？',
    options: [
      { id: 'a', text: '引進陽光與自然風，讓狹長屋內明亮通風不悶熱' },
      { id: 'b', text: '專門當作客人的汽機車停車位' },
      { id: 'c', text: '把屋頂拆掉賣錢節省紅磚' },
      { id: 'd', text: '用來阻擋所有陽光進入室內' },
    ],
    correctOptionId: 'a',
    explanation: '狹長街屋中段若封死屋頂會陰暗潮溼，留設露天「天井」就能同時解決採光、通風與起居活動需求。',
    recommendedFeynmanId: 'soc-u3-oldstreet-parking',
    recommendedAtlasId: 'social-u3-oldstreet',
  },
  {
    id: 'soc-u3-q8',
    subject: 'social',
    unitId: 'social-4a-unit03',
    unitLabel: 'U3 信仰與老街',
    prompt: '早期家鄉的「廟埕」（廟宇前的廣場）除了舉行迎神賽會，還常常具備哪一項生活功能？',
    options: [
      { id: 'a', text: '居民聊天聚會、看野台戲、吃小吃與聯絡感情的公共中心' },
      { id: 'b', text: '只能停放貨櫃車的封閉倉庫' },
      { id: 'c', text: '平日嚴禁任何鄰居經過的管制區' },
      { id: 'd', text: '專門用來興建高樓大廈的工地' },
    ],
    correctOptionId: 'a',
    explanation: '廟埕是傳統聚落最重要的公共空間，兼具信仰祭典、市集買賣、戲曲娛樂與居民交流功能。',
    recommendedFeynmanId: 'soc-u3-eco-worship',
    recommendedAtlasId: 'social-u3-oldstreet',
  },
  {
    id: 'soc-u3-q9',
    subject: 'social',
    unitId: 'social-4a-unit03',
    unitLabel: 'U3 信仰與老街',
    prompt: '老街因為道路狹窄、商業外移而逐漸沒落時，下面哪一種「活化再生」做法最值得支持？',
    options: [
      { id: 'a', text: '修繕歷史牌樓與老屋，導入特色工藝、文創市集與文化導覽' },
      { id: 'b', text: '把整排百年紅磚街屋全拆光，改建成大型露天停車場' },
      { id: 'c', text: '禁止外地遊客走進老街參觀消費' },
      { id: 'd', text: '把老屋全部塗成單調水泥牆並抹去歷史故事' },
    ],
    correctOptionId: 'a',
    explanation: '真正的老街活化是保留歷史建築與文化記憶，再結合現代創意與旅遊體驗，讓老街重新煥發生機。',
    recommendedFeynmanId: 'soc-u3-oldstreet-parking',
    recommendedAtlasId: 'social-u3-oldstreet',
  },

  // ---------- U4 作息、節慶與節日（9 題） ----------
  {
    id: 'soc-u4-q1',
    subject: 'social',
    unitId: 'social-4a-unit04',
    unitLabel: 'U4 作息與節慶',
    prompt: '早期農業社會的家鄉居民多過著「日出而作、日落而息」的作息，最主要的原因是什麼？',
    options: [
      { id: 'a', text: '當時電力照明不普及，農耕工作又高度仰賴白天陽光與節氣' },
      { id: 'b', text: '因為當時法律規定太陽下山後不准開燈' },
      { id: 'c', text: '因為農夫都在晚上開冷氣上班' },
      { id: 'd', text: '因為當時沒有時鐘也不知道白天黑夜' },
    ],
    correctOptionId: 'a',
    explanation: '早期缺乏普及電燈且生活以農漁為主，順著陽光起落安排工作與休息是最自然省力的生活節奏。',
    recommendedFeynmanId: 'soc-u4-qingming-calendar',
    recommendedAtlasId: 'social-u4-seasonal-wheel',
  },
  {
    id: 'soc-u4-q2',
    subject: 'social',
    unitId: 'social-4a-unit04',
    unitLabel: 'U4 作息與節慶',
    prompt: '現代家鄉到了深夜仍有 24 小時便利商店、醫院急診室與夜間物流運作，這展現了現代作息的哪項變化？',
    options: [
      { id: 'a', text: '照明發達與行業多元，發展出配合社會需求的輪班與多元作息' },
      { id: 'b', text: '代表現代人完全不需要睡覺休息' },
      { id: 'c', text: '代表現代社會已經完全沒有農業與白天上班族' },
      { id: 'd', text: '是因為太陽現在晚上也會照耀台灣' },
    ],
    correctOptionId: 'a',
    explanation: '科技與電力打破黑夜限制，醫護、警消、物流與超商等人員以輪班方式默默守護現代生活的便利與安全。',
    recommendedFeynmanId: 'soc-u4-qingming-calendar',
    recommendedAtlasId: 'social-u4-seasonal-wheel',
  },
  {
    id: 'soc-u4-q3',
    subject: 'social',
    unitId: 'social-4a-unit04',
    unitLabel: 'U4 作息與節慶',
    prompt: '下面哪一個台灣常見傳統節日是看「國曆（二十四節氣）」固定在每年 4 月初，而不是依照農曆日期？',
    options: [
      { id: 'a', text: '清明節' },
      { id: 'b', text: '農曆春節' },
      { id: 'c', text: '端午節' },
      { id: 'd', text: '中秋節' },
    ],
    correctOptionId: 'a',
    explanation: '春節（正月初一）、端午（五月初五）、中秋（八月十五）都看農曆；唯獨清明屬於二十四節氣，對應國曆 4 月 4 日或 5 日左右！',
    recommendedFeynmanId: 'soc-u4-qingming-calendar',
    recommendedAtlasId: 'social-u4-seasonal-wheel',
  },
  {
    id: 'soc-u4-q4',
    subject: 'social',
    unitId: 'social-4a-unit04',
    unitLabel: 'U4 作息與節慶',
    prompt: '每年農曆五月初五端午節，家家戶戶常在門口插艾草菖蒲、佩掛香包，這和當時的自然環境有什麼關聯？',
    options: [
      { id: 'a', text: '天氣漸熱多雨、蚊蟲病菌易滋生，先民藉此驅蟲避疫保平安' },
      { id: 'b', text: '為了在冬天寒流來襲時生火取暖' },
      { id: 'c', text: '為了慶祝秋收滿山楓葉變紅' },
      { id: 'd', text: '因為這天全台灣都會下大雪' },
    ],
    correctOptionId: 'a',
    explanation: '端午時節進入溼熱夏季，古人運用具有香氣的艾草、菖蒲與香包驅趕蚊蟲、維護家人健康。',
    recommendedFeynmanId: 'soc-u4-qingming-calendar',
    recommendedAtlasId: 'social-u4-seasonal-wheel',
  },
  {
    id: 'soc-u4-q5',
    subject: 'social',
    unitId: 'social-4a-unit04',
    unitLabel: 'U4 作息與節慶',
    prompt: '蘭嶼達悟族每年依飛魚洄游季節舉行「招魚祭（飛魚祭）」並嚴守禁捕規範，這展現了什麼生活智慧？',
    options: [
      { id: 'a', text: '順應海洋季節生態、節制捕撈，讓海洋魚類資源生生不息' },
      { id: 'b', text: '一年四季不分季節盡量多抓飛魚' },
      { id: 'c', text: '這是一種只在高山地區舉辦的農耕收割祭' },
      { id: 'd', text: '單純為了舉辦海邊烤肉比賽' },
    ],
    correctOptionId: 'a',
    explanation: '達悟族的飛魚季節與捕撈禁忌緊扣洋流與魚群生態，是極為珍貴的海洋永續智慧。',
    recommendedFeynmanId: 'soc-u4-indigenous-respect',
    recommendedAtlasId: 'social-u4-indigenous-map',
  },
  {
    id: 'soc-u4-q6',
    subject: 'social',
    unitId: 'social-4a-unit04',
    unitLabel: 'U4 作息與節慶',
    prompt: '關於台灣原住民族的傳統歲時祭典，下面哪一個說法才是正確且尊重多元文化的？',
    options: [
      { id: 'a', text: '各族依環境各有特色祭典，如阿美族豐年祭、布農族射耳祭、賽夏族巴斯達隘' },
      { id: 'b', text: '全台灣所有原住民族都只有「豐年祭」這一種祭典' },
      { id: 'c', text: '原住民族祭典都跟農曆春節同一天舉辦' },
      { id: 'd', text: '原住民族祭典只是觀光表演，沒有文化意義' },
    ],
    correctOptionId: 'a',
    explanation: '台灣各原住民族生活於高山、平原或海島，發展出各自獨特且莊嚴的祭典文化，不能一概統稱豐年祭。',
    recommendedFeynmanId: 'soc-u4-indigenous-respect',
    recommendedAtlasId: 'social-u4-indigenous-map',
  },
  {
    id: 'soc-u4-q7',
    subject: 'social',
    unitId: 'social-4a-unit04',
    unitLabel: 'U4 作息與節慶',
    prompt: '家鄉社區近年常舉辦新住民的潑水節、開齋節等文化活動，面對多元節日我們最恰當的態度是什麼？',
    options: [
      { id: 'a', text: '懷著好奇與尊重認識節日涵義，友善欣賞彼此文化特色' },
      { id: 'b', text: '覺得和自己原本習慣不同就不必理會或嘲笑' },
      { id: 'c', text: '要求大家只能過同一種傳統節日' },
      { id: 'd', text: '把潑水節當成可以隨意弄溼路人的惡作劇' },
    ],
    correctOptionId: 'a',
    explanation: '多元文化讓家鄉生活更豐富精彩，主動理解並互相尊重，才能打造溫暖共融的社區。',
    recommendedFeynmanId: 'soc-u4-indigenous-respect',
    recommendedAtlasId: 'social-u4-seasonal-wheel',
  },
  {
    id: 'soc-u4-q8',
    subject: 'social',
    unitId: 'social-4a-unit04',
    unitLabel: 'U4 作息與節慶',
    prompt: '全家規劃暑假到原住民族部落觀賞歲時祭典，哪一種做法最符合「有禮貌的文化訪客」？',
    options: [
      { id: 'a', text: '先了解並遵守部落禁忌，在指定區域安靜觀禮不亂闖祭場' },
      { id: 'b', text: '直接衝進場中央拉著長老拍搞笑自拍照' },
      { id: 'c', text: '為了搶好位置跨越圍欄觸摸神聖祭器' },
      { id: 'd', text: '在莊嚴祈福儀式中大聲喧嘩播放流行音樂' },
    ],
    correctOptionId: 'a',
    explanation: '部落祭典是神聖的文化傳承，事前了解規範、尊重禁忌與保持適當距離，才是有教養的訪客。',
    recommendedFeynmanId: 'soc-u4-indigenous-respect',
    recommendedAtlasId: 'social-u4-indigenous-map',
  },
  {
    id: 'soc-u4-q9',
    subject: 'social',
    unitId: 'social-4a-unit04',
    unitLabel: 'U4 作息與節慶',
    prompt: '台灣生活同時使用「國曆」與「農曆」雙軌行事曆，下面哪一組節日全都是依「國曆」固定日期慶祝或紀念？',
    options: [
      { id: 'a', text: '元旦（1 月 1 日）、兒童節（4 月 4 日）、國慶日（10 月 10 日）' },
      { id: 'b', text: '元宵節、端午節、重陽節' },
      { id: 'c', text: '除夕、中元節、中秋節' },
      { id: 'd', text: '春節、兒童節、端午節' },
    ],
    correctOptionId: 'a',
    explanation: '國定紀念日與現代節日（如元旦、兒童節、國慶日）都依國曆固定日期；元宵、端午、中秋、重陽則是農曆節日。',
    recommendedFeynmanId: 'soc-u4-qingming-calendar',
    recommendedAtlasId: 'social-u4-seasonal-wheel',
  },
];

/* ============================================================================
 * 4. 英語期末題庫（康軒四上 U3 Be Honest 9 題 ＋ U4 Earthquake Drill 9 題 ＝ 18 題）
 *    所有 audioPhrase 嚴格為純英文（零中文字元）
 * ============================================================================ */
const ENGLISH_MOCK_QUESTIONS: readonly MockExamQuestion[] = [
  // ---------- U3 Be Honest（9 題） ----------
  {
    id: 'eng-u3-q1',
    subject: 'english',
    unitId: 'english-4a-unit03',
    unitLabel: 'U3 Be Honest',
    prompt: '觀察靜音魔法 e（i_e）規則，下面哪一個單字的母音要唸成長母音（和 kite 一樣）？',
    audioPhrase: 'kite',
    options: [
      { id: 'a', text: 'bike', audioPhrase: 'bike' },
      { id: 'b', text: 'pig', audioPhrase: 'pig' },
      { id: 'c', text: 'six', audioPhrase: 'six' },
      { id: 'd', text: 'kid', audioPhrase: 'kid' },
    ],
    correctOptionId: 'a',
    explanation: 'bike 字尾有不發音的魔法 e，讓前面的母音 i 唸成長母音（字母 I 的名字）；pig、six、kid 都是短母音 i。',
    recommendedFeynmanId: 'eng-u3-magic-e',
    recommendedAtlasId: 'english-u3-lost-found',
  },
  {
    id: 'eng-u3-q2',
    subject: 'english',
    unitId: 'english-4a-unit03',
    unitLabel: 'U3 Be Honest',
    prompt: '把短母音單字 kit 加上字尾魔法 e 變成 kite，請問字尾這個 e 要怎麼唸？',
    audioPhrase: 'kit, kite',
    options: [
      { id: 'a', text: '字尾 e 不發音，只負責把前面的 i 變成長母音' },
      { id: 'b', text: '字尾 e 要大聲拉長唸出聲音' },
      { id: 'c', text: '兩個字讀音一模一樣沒有差別' },
      { id: 'd', text: '加上 e 後整個字變成兩個獨立單字' },
    ],
    correctOptionId: 'a',
    explanation: '字尾的 Magic e 本身安靜不發音，但它施展魔法讓前面的母音 i 唸出長母音。',
    recommendedFeynmanId: 'eng-u3-magic-e',
    recommendedAtlasId: 'english-u3-lost-found',
  },
  {
    id: 'eng-u3-q3',
    subject: 'english',
    unitId: 'english-4a-unit03',
    unitLabel: 'U3 Be Honest',
    prompt: '你在教室地板撿到一塊橡皮擦，想用英文說「這是一塊橡皮擦」，哪一句的冠詞完全正確？',
    options: [
      { id: 'a', text: "It's an eraser.", audioPhrase: "It's an eraser." },
      { id: 'b', text: "It's a eraser.", audioPhrase: "It's a eraser." },
      { id: 'c', text: "It's eraser.", audioPhrase: "It's eraser." },
      { id: 'd', text: "It's an ruler.", audioPhrase: "It's an ruler." },
    ],
    correctOptionId: 'a',
    explanation: 'eraser 以母音開頭，單數前面要搭配 an（an eraser）；pen、book、ruler 則搭配 a。',
    recommendedFeynmanId: 'eng-u3-this-that',
    recommendedAtlasId: 'english-u3-lost-found',
  },
  {
    id: 'eng-u3-q4',
    subject: 'english',
    unitId: 'english-4a-unit03',
    unitLabel: 'U3 Be Honest',
    prompt: '你正「拿在手裡」一支原子筆，想問身旁同學「這是你的原子筆嗎？」，應該怎麼問？',
    options: [
      { id: 'a', text: 'Is this your pen?', audioPhrase: 'Is this your pen?' },
      { id: 'b', text: 'Is that your pen?', audioPhrase: 'Is that your pen?' },
      { id: 'c', text: 'This is your pen?', audioPhrase: 'This is your pen?' },
      { id: 'd', text: 'Is this your book?', audioPhrase: 'Is this your book?' },
    ],
    correctOptionId: 'a',
    explanation: '拿在手上或離自己很近的物品用 this；遠處的物品才用 that。原子筆是 pen。',
    recommendedFeynmanId: 'eng-u3-this-that',
    recommendedAtlasId: 'english-u3-lost-found',
  },
  {
    id: 'eng-u3-q5',
    subject: 'english',
    unitId: 'english-4a-unit03',
    unitLabel: 'U3 Be Honest',
    prompt: '你伸手指著「遠處講台上」的一把尺，問同學「那是你的尺嗎？」，應該說哪一句？',
    options: [
      { id: 'a', text: 'Is that your ruler?', audioPhrase: 'Is that your ruler?' },
      { id: 'b', text: 'Is this your ruler?', audioPhrase: 'Is this your ruler?' },
      { id: 'c', text: 'Is that your marker?', audioPhrase: 'Is that your marker?' },
      { id: 'd', text: 'Where is your ruler?', audioPhrase: 'Where is your ruler?' },
    ],
    correctOptionId: 'a',
    explanation: '指著遠處的單數物品要用 that，尺的英文是 ruler，所以問 Is that your ruler?。',
    recommendedFeynmanId: 'eng-u3-this-that',
    recommendedAtlasId: 'english-u3-lost-found',
  },
  {
    id: 'eng-u3-q6',
    subject: 'english',
    unitId: 'english-4a-unit03',
    unitLabel: 'U3 Be Honest',
    prompt: '同學拿著鉛筆問你：「Is this your pencil?」如果真的是你的，下面哪一個肯定簡答才正確？',
    audioPhrase: 'Is this your pencil?',
    options: [
      { id: 'a', text: 'Yes, it is.', audioPhrase: 'Yes, it is.' },
      { id: 'b', text: "Yes, it's.", audioPhrase: "Yes, it's." },
      { id: 'c', text: 'Yes, this is.', audioPhrase: 'Yes, this is.' },
      { id: 'd', text: "No, it's not.", audioPhrase: "No, it's not." },
    ],
    correctOptionId: 'a',
    explanation: '肯定簡答一定要寫完整「Yes, it is.」，絕對不能縮寫成「Yes, it\'s.」，而且答句主詞要用 it！',
    recommendedFeynmanId: 'eng-u3-this-that',
    recommendedAtlasId: 'english-u3-lost-found',
  },
  {
    id: 'eng-u3-q7',
    subject: 'english',
    unitId: 'english-4a-unit03',
    unitLabel: 'U3 Be Honest',
    prompt: '同學指著遠方的書問你：「Is that your book?」那本書不是你的，你應該怎麼回答？',
    audioPhrase: 'Is that your book?',
    options: [
      { id: 'a', text: "No, it's not.", audioPhrase: "No, it's not." },
      { id: 'b', text: 'Yes, it is.', audioPhrase: 'Yes, it is.' },
      { id: 'c', text: 'No, it is.', audioPhrase: 'No, it is.' },
      { id: 'd', text: "It's in the box.", audioPhrase: "It's in the box." },
    ],
    correctOptionId: 'a',
    explanation: '否定回答要用 No 開頭加上 not，寫成「No, it\'s not.」（或 No, it isn\'t.）。',
    recommendedFeynmanId: 'eng-u3-this-that',
    recommendedAtlasId: 'english-u3-lost-found',
  },
  {
    id: 'eng-u3-q8',
    subject: 'english',
    unitId: 'english-4a-unit03',
    unitLabel: 'U3 Be Honest',
    prompt: '美勞課要替海報上色，老師請大家拿出「彩色筆／麥克筆」，對應的是哪一個英文單字？',
    options: [
      { id: 'a', text: 'marker', audioPhrase: 'marker' },
      { id: 'b', text: 'eraser', audioPhrase: 'eraser' },
      { id: 'c', text: 'ruler', audioPhrase: 'ruler' },
      { id: 'd', text: 'book', audioPhrase: 'book' },
    ],
    correctOptionId: 'a',
    explanation: 'marker 是彩色筆／麥克筆；eraser 是橡皮擦、ruler 是尺、book 是書本。',
    recommendedFeynmanId: 'eng-u3-this-that',
    recommendedAtlasId: 'english-u3-lost-found',
  },
  {
    id: 'eng-u3-q9',
    subject: 'english',
    unitId: 'english-4a-unit03',
    unitLabel: 'U3 Be Honest',
    prompt: '你在走廊撿到一支漂亮新鉛筆，同學問「Is this your pencil?」，展現誠實（Be honest）的最佳回應是哪句？',
    audioPhrase: 'Is this your pencil?',
    options: [
      {
        id: 'a',
        text: "No, it's not. Let's give it to the teacher.",
        audioPhrase: "No, it's not. Let's give it to the teacher.",
      },
      { id: 'b', text: 'Yes, it is. (假裝說是自己的)', audioPhrase: 'Yes, it is.' },
      { id: 'c', text: 'Drop! Cover! Hold on!', audioPhrase: 'Drop! Cover! Hold on!' },
      { id: 'd', text: "It's under the chair.", audioPhrase: "It's under the chair." },
    ],
    correctOptionId: 'a',
    explanation: '不是自己的物品要誠實說 No, it\'s not. 並交給老師協助找到失主，這就是 Be honest 的精神！',
    recommendedFeynmanId: 'eng-u3-this-that',
    recommendedAtlasId: 'english-u3-lost-found',
  },

  // ---------- U4 Earthquake Drill（9 題） ----------
  {
    id: 'eng-u4-q1',
    subject: 'english',
    unitId: 'english-4a-unit04',
    unitLabel: 'U4 Earthquake Drill',
    prompt: '觀察靜音魔法 e（o_e）規則，下面哪一個單字的母音唸成長母音（和 nose 一樣）？',
    audioPhrase: 'nose',
    options: [
      { id: 'a', text: 'home', audioPhrase: 'home' },
      { id: 'b', text: 'box', audioPhrase: 'box' },
      { id: 'c', text: 'hot', audioPhrase: 'hot' },
      { id: 'd', text: 'dog', audioPhrase: 'dog' },
    ],
    correctOptionId: 'a',
    explanation: 'home 字尾有靜音魔法 e，讓母音 o 唸成長母音（像字母 O）；box、hot、dog 都是短母音 o。',
    recommendedFeynmanId: 'eng-u3-magic-e',
    recommendedAtlasId: 'english-u4-classroom-map',
  },
  {
    id: 'eng-u4-q2',
    subject: 'english',
    unitId: 'english-4a-unit04',
    unitLabel: 'U4 Earthquake Drill',
    prompt: 'not 加上字尾不發音的魔法 e 會變身成長母音 note，下面哪一組也符合「短母音 o ➔ 長母音 o_e」規則？',
    audioPhrase: 'not, note',
    options: [
      { id: 'a', text: 'hop ➔ hope', audioPhrase: 'hop, hope' },
      { id: 'b', text: 'box ➔ box', audioPhrase: 'box' },
      { id: 'c', text: 'chair ➔ desk', audioPhrase: 'chair, desk' },
      { id: 'd', text: 'pen ➔ pencil', audioPhrase: 'pen, pencil' },
    ],
    correctOptionId: 'a',
    explanation: 'hop 是短母音 o，字尾加上不發音的魔法 e 就變成長母音 o_e 的 hope！',
    recommendedFeynmanId: 'eng-u3-magic-e',
    recommendedAtlasId: 'english-u4-classroom-map',
  },
  {
    id: 'eng-u4-q3',
    subject: 'english',
    unitId: 'english-4a-unit04',
    unitLabel: 'U4 Earthquake Drill',
    prompt: '橡皮擦被收在置物箱「裡面」，想回答同學它的位置，英文應該說哪一句？',
    options: [
      { id: 'a', text: "It's in the box.", audioPhrase: "It's in the box." },
      { id: 'b', text: "It's on the box.", audioPhrase: "It's on the box." },
      { id: 'c', text: "It's under the box.", audioPhrase: "It's under the box." },
      { id: 'd', text: "It's in the chair.", audioPhrase: "It's in the chair." },
    ],
    correctOptionId: 'a',
    explanation: 'in 表示在容器「裡面」，置物箱是 box，合起來就是 It\'s in the box.。',
    recommendedFeynmanId: 'eng-u4-in-on-under',
    recommendedAtlasId: 'english-u4-classroom-map',
  },
  {
    id: 'eng-u4-q4',
    subject: 'english',
    unitId: 'english-4a-unit04',
    unitLabel: 'U4 Earthquake Drill',
    prompt: '書本平放在課桌「上面」接觸桌面，下面哪一句英文描述完全正確？',
    options: [
      { id: 'a', text: "It's on the desk.", audioPhrase: "It's on the desk." },
      { id: 'b', text: "It's under the desk.", audioPhrase: "It's under the desk." },
      { id: 'c', text: "It's in the desk.", audioPhrase: "It's in the desk." },
      { id: 'd', text: "It's on desk.", audioPhrase: "It's on desk." },
    ],
    correctOptionId: 'a',
    explanation: '接觸在表面上方要用介系詞 on，而且家具名詞前別忘了加上冠詞 the（on the desk）。',
    recommendedFeynmanId: 'eng-u4-in-on-under',
    recommendedAtlasId: 'english-u4-classroom-map',
  },
  {
    id: 'eng-u4-q5',
    subject: 'english',
    unitId: 'english-4a-unit04',
    unitLabel: 'U4 Earthquake Drill',
    prompt: '你的尺掉到椅子「下面」去了，同學指著地板提醒你，英文會說哪一句？',
    options: [
      { id: 'a', text: "It's under the chair.", audioPhrase: "It's under the chair." },
      { id: 'b', text: "It's on the chair.", audioPhrase: "It's on the chair." },
      { id: 'c', text: "It's under the desk.", audioPhrase: "It's under the desk." },
      { id: 'd', text: "It's in the box.", audioPhrase: "It's in the box." },
    ],
    correctOptionId: 'a',
    explanation: 'under 表示在正下方，椅子是 chair，所以是 It\'s under the chair.。',
    recommendedFeynmanId: 'eng-u4-in-on-under',
    recommendedAtlasId: 'english-u4-classroom-map',
  },
  {
    id: 'eng-u4-q6',
    subject: 'english',
    unitId: 'english-4a-unit04',
    unitLabel: 'U4 Earthquake Drill',
    prompt: '找不到你的橡皮擦，想用英文問「橡皮擦在哪裡？」，哪一個問句文法完全正確？',
    options: [
      { id: 'a', text: "Where's the eraser?", audioPhrase: "Where's the eraser?" },
      { id: 'b', text: "What's the eraser?", audioPhrase: "What's the eraser?" },
      { id: 'c', text: "Where's eraser?", audioPhrase: "Where's eraser?" },
      { id: 'd', text: 'Is this the eraser?', audioPhrase: 'Is this the eraser?' },
    ],
    correctOptionId: 'a',
    explanation: '問地點要用 Where\'s（Where is），不是 What\'s；且特定物品前要記得加 the。',
    recommendedFeynmanId: 'eng-u4-in-on-under',
    recommendedAtlasId: 'english-u4-classroom-map',
  },
  {
    id: 'eng-u4-q7',
    subject: 'english',
    unitId: 'english-4a-unit04',
    unitLabel: 'U4 Earthquake Drill',
    prompt: '教室響起地震警報時，英文地震保命三步驟（趴下 ➔ 掩護 ➔ 穩住）的正確順序是哪一個？',
    options: [
      { id: 'a', text: 'Drop! ➔ Cover! ➔ Hold on!', audioPhrase: 'Drop! Cover! Hold on!' },
      { id: 'b', text: 'Hold on! ➔ Drop! ➔ Cover!', audioPhrase: 'Hold on! Drop! Cover!' },
      { id: 'c', text: 'Cover! ➔ Hold on! ➔ Drop!', audioPhrase: 'Cover! Hold on! Drop!' },
      { id: 'd', text: 'Run to the window!', audioPhrase: 'Run to the window!' },
    ],
    correctOptionId: 'a',
    explanation: '地震保命黃金順序：先 Drop（趴下）、再 Cover（掩護頭頸）、最後 Hold on（穩住桌腳）！',
    recommendedFeynmanId: 'eng-u4-in-on-under',
    recommendedAtlasId: 'english-u4-classroom-map',
  },
  {
    id: 'eng-u4-q8',
    subject: 'english',
    unitId: 'english-4a-unit04',
    unitLabel: 'U4 Earthquake Drill',
    prompt: '地震正在劇烈搖晃時，人在教室裡立刻應該先躲到哪一個安全位置掩護自己？',
    options: [
      { id: 'a', text: 'Under the desk.', audioPhrase: 'Under the desk.' },
      { id: 'b', text: 'On the desk.', audioPhrase: 'On the desk.' },
      { id: 'c', text: 'On the chair.', audioPhrase: 'On the chair.' },
      { id: 'd', text: 'In the box.', audioPhrase: 'In the box.' },
    ],
    correctOptionId: 'a',
    explanation: '地震當下要立刻趴下並躲到堅固課桌下方（under the desk）護住頭頸、抓緊桌腳，不可站上桌椅！',
    recommendedFeynmanId: 'eng-u4-in-on-under',
    recommendedAtlasId: 'english-u4-classroom-map',
  },
  {
    id: 'eng-u4-q9',
    subject: 'english',
    unitId: 'english-4a-unit04',
    unitLabel: 'U4 Earthquake Drill',
    prompt: '讀一讀老師的防災整理指令：「Put the book on the desk. Do not put it on the chair.」應該把書放哪裡？',
    audioPhrase: 'Put the book on the desk. Do not put it on the chair.',
    options: [
      { id: 'a', text: '放在課桌上面（on the desk）', audioPhrase: 'on the desk' },
      { id: 'b', text: '放在椅子上面（on the chair）', audioPhrase: 'on the chair' },
      { id: 'c', text: '放進置物箱裡面（in the box）', audioPhrase: 'in the box' },
      { id: 'd', text: '放在椅子下面（under the chair）', audioPhrase: 'under the chair' },
    ],
    correctOptionId: 'a',
    explanation: '前句明確指示 on the desk（課桌上面），後句 Do not... 提醒不要放椅子上，讀完肯定與否定句就不易出錯。',
    recommendedFeynmanId: 'eng-u4-in-on-under',
    recommendedAtlasId: 'english-u4-classroom-map',
  },
];

/* ============================================================================
 * 5. 國語期末題庫（翰林四上 L7–L12 全 6 課，每課 4 題 ＝ 24 題；嚴格零中文 TTS）
 * ============================================================================ */
const MANDARIN_MOCK_QUESTIONS: readonly MockExamQuestion[] = [
  // ---------- L7 松鼠先生的麵包（4 題） ----------
  {
    id: 'man-l07-q1',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l07',
    unitLabel: 'L7 松鼠麵包',
    prompt: '松鼠先生想在麵包樹布告欄張貼公告，邀請森林鄰居免費試吃麵包，標題應該寫哪一個詞才正確？',
    options: [
      { id: 'a', text: '免費試吃「啟事」' },
      { id: 'b', text: '免費試吃「啟示」' },
      { id: 'c', text: '免費試吃「起事」' },
      { id: 'd', text: '免費試吃「氣勢」' },
    ],
    correctOptionId: 'a',
    explanation: '「啟事」是公開張貼通知大家事情的公告（如尋物啟事）；「啟示」則是讓人明白道理或得到靈感。',
    recommendedFeynmanId: 'man-l07-notice-vs-insight',
    recommendedAtlasId: 'mandarin-six-lessons-islands',
  },
  {
    id: 'man-l07-q2',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l07',
    unitLabel: 'L7 松鼠麵包',
    prompt: '依據「欠（張口出氣）」與「攵（手持器物動作）」的造字線索，下面哪一個字右邊是「攵」而不是「欠」？',
    options: [
      { id: 'a', text: '啟（啟事）' },
      { id: 'b', text: '歌（唱歌）' },
      { id: 'c', text: '吹（吹氣）' },
      { id: 'd', text: '歡（歡喜）' },
    ],
    correctOptionId: 'a',
    explanation: '「歌、吹、歡」都和張口出氣有關，右邊是「欠」；「啟、收、故」右邊才是「攵」。',
    recommendedFeynmanId: 'man-l07-notice-vs-insight',
    recommendedAtlasId: 'mandarin-radical-microscope',
  },
  {
    id: 'man-l07-q3',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l07',
    unitLabel: 'L7 松鼠麵包',
    prompt: '「松鼠先生看到大家吃得津津有味，情不自『禁』笑了出來」，句中「禁」的正確讀音是哪一個？',
    options: [
      { id: 'a', text: 'ㄐㄧㄣ（忍不住的意思）' },
      { id: 'b', text: 'ㄐㄧㄣˋ（不准許的意思）' },
      { id: 'c', text: 'ㄐㄧㄥ（經過的意思）' },
      { id: 'd', text: 'ㄐㄧㄥˋ（安靜的意思）' },
    ],
    correctOptionId: 'a',
    explanation: '「情不自禁、禁得起」表示承受或控制得住，唸 ㄐㄧㄣ；「禁止、禁令」表示不准許，唸 ㄐㄧㄣˋ。',
    recommendedFeynmanId: 'man-l07-notice-vs-insight',
    recommendedAtlasId: 'mandarin-radical-microscope',
  },
  {
    id: 'man-l07-q4',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l07',
    unitLabel: 'L7 松鼠麵包',
    prompt: '讀完《松鼠先生的麵包》，為什麼說「失敗是必要的調味」最能呼應松鼠先生的心情轉折？',
    options: [
      { id: 'a', text: '他沒有被烤焦和硬麵包打倒，透過不斷嘗試與分享終於做出美味麵包' },
      { id: 'b', text: '因為只要在麵糰裡多撒胡椒粉就不會失敗' },
      { id: 'c', text: '因為松鼠先生第一次失敗後就決定關店不再烤麵包' },
      { id: 'd', text: '因為森林動物只喜歡吃烤焦的黑麵包' },
    ],
    correctOptionId: 'a',
    explanation: '從情緒曲線可見松鼠先生從沮喪到不斷改良，最後體會每次失誤都讓自己更靠近成功。',
    recommendedFeynmanId: 'man-l07-notice-vs-insight',
    recommendedAtlasId: 'mandarin-six-lessons-islands',
  },

  // ---------- L8 平凡的大俠（4 題） ----------
  {
    id: 'man-l08-q1',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l08',
    unitLabel: 'L8 平凡大俠',
    prompt: '《平凡的大俠》開頭先從「陽臺多了一把紅傘」寫起，吸引讀者好奇後再順著時間回憶經過，這叫做什麼寫法？',
    options: [
      { id: 'a', text: '倒敘法' },
      { id: 'b', text: '全篇倒背順序法' },
      { id: 'c', text: '純粹列點說明法' },
      { id: 'd', text: '對白劇本寫法' },
    ],
    correctOptionId: 'a',
    explanation: '倒敘法是把最引人好奇的結果或物品拿到開頭製造懸念，接著回憶經過仍照時間先後寫清楚。',
    recommendedFeynmanId: 'man-l08-flashback',
    recommendedAtlasId: 'mandarin-six-lessons-islands',
  },
  {
    id: 'man-l08-q2',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l08',
    unitLabel: 'L8 平凡大俠',
    prompt: '觀察「屯」部件的左右筆畫變化，下面哪一個字中「屯」在左邊、為了避讓右部而把第四筆寫成「豎挑」？',
    options: [
      { id: 'a', text: '頓（頓時）' },
      { id: 'b', text: '純（單純）' },
      { id: 'c', text: '鈍（遲鈍）' },
      { id: 'd', text: '囤（囤積）' },
    ],
    correctOptionId: 'a',
    explanation: '「頓」的「屯」在左邊，第四筆收成豎挑避讓右邊「頁」；「純」的「屯」在右邊則舒展寫豎曲鈎。',
    recommendedFeynmanId: 'man-l08-flashback',
    recommendedAtlasId: 'mandarin-radical-microscope',
  },
  {
    id: 'man-l08-q3',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l08',
    unitLabel: 'L8 平凡大俠',
    prompt: '想把「他把紅傘借給我們」用「慢動作動作擴寫」寫得更有畫面感，下面哪一句最合適？',
    options: [
      { id: 'a', text: '他快步上前撐開紅傘，微笑著輕輕遞到媽媽手裡，自己隨即轉身衝進雨幕中' },
      { id: 'b', text: '他給了傘，傘很紅，真的非常紅，非常非常紅' },
      { id: 'c', text: '那天下午下了一場大雨，天氣預報說降雨機率很高' },
      { id: 'd', text: '陽臺上有一把傘，後來大家都很高興' },
    ],
    correctOptionId: 'a',
    explanation: '動作擴寫是把原本一句話拆成連續細膩的動作與表情細節，讓讀者彷彿親眼看見暖心畫面。',
    recommendedFeynmanId: 'man-l08-flashback',
    recommendedAtlasId: 'mandarin-six-lessons-islands',
  },
  {
    id: 'man-l08-q4',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l08',
    unitLabel: 'L8 平凡大俠',
    prompt: '「這把紅傘帶來『重』要的溫暖回憶」，句子中「重」的讀音與下面哪一個語詞相同？',
    options: [
      { id: 'a', text: '珍重（ㄓㄨㄥˋ）' },
      { id: 'b', text: '重複（ㄔㄨㄥˊ）' },
      { id: 'c', text: '重新（ㄔㄨㄥˊ）' },
      { id: 'd', text: '重逢（ㄔㄨㄥˊ）' },
    ],
    correctOptionId: 'a',
    explanation: '「重要、珍重」表分量或看重，唸 ㄓㄨㄥˋ；「重複、重新、重逢」表再一次，唸 ㄔㄨㄥˊ。',
    recommendedFeynmanId: 'man-l08-flashback',
    recommendedAtlasId: 'mandarin-radical-microscope',
  },

  // ---------- L9 王子折箭（4 題） ----------
  {
    id: 'man-l09-q1',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l09',
    unitLabel: 'L9 王子折箭',
    prompt: '排練《王子折箭》劇本時，看到「國王：（皺著眉頭，將整束箭交給王子）試試看吧！」，括號裡的字該怎麼處理？',
    options: [
      { id: 'a', text: '不要唸出來，要配合台詞用表情和動作演出來' },
      { id: 'b', text: '連同括號裡的每個字一起大聲唸給觀眾聽' },
      { id: 'c', text: '全部當作沒看到，不用做表情也不必拿箭' },
      { id: 'd', text: '改由全部觀眾齊聲朗讀括號內容' },
    ],
    correctOptionId: 'a',
    explanation: '劇本中冒號後面是演員開口說的對白，括號內則是舞台表情與動作提示，負責「演出來」而非唸出來。',
    recommendedFeynmanId: 'man-l09-script-stage',
    recommendedAtlasId: 'mandarin-six-lessons-islands',
  },
  {
    id: 'man-l09-q2',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l09',
    unitLabel: 'L9 王子折箭',
    prompt: '依據「囪像格子窗、囟像頭頂腦門」的辨字祕訣，下面哪一組語詞中的兩個字都含有「囟」部件？',
    options: [
      { id: 'a', text: '頭腦、煩惱' },
      { id: 'b', text: '窗戶、總是' },
      { id: 'c', text: '聰明、煙囪' },
      { id: 'd', text: '窗戶、煩惱' },
    ],
    correctOptionId: 'a',
    explanation: '「腦、惱」都與頭腦思考或心情煩悶有關，使用「囟」；「窗、總、聰」則含有「囪」。',
    recommendedFeynmanId: 'man-l09-script-stage',
    recommendedAtlasId: 'mandarin-radical-microscope',
  },
  {
    id: 'man-l09-q3',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l09',
    unitLabel: 'L9 王子折箭',
    prompt: '國王擔心王子們如果不團結就會變成「一盤『散』沙」，句子中「散」字的正確讀音是哪一個？',
    options: [
      { id: 'a', text: 'ㄙㄢˇ（鬆散、不凝聚）' },
      { id: 'b', text: 'ㄙㄢˋ（分散、散步）' },
      { id: 'c', text: 'ㄕㄢˇ（閃亮）' },
      { id: 'd', text: 'ㄕㄢˋ（善良）' },
    ],
    correctOptionId: 'a',
    explanation: '「一盤散沙、鬆散」形容零散不聚合，唸 ㄙㄢˇ；「散步、解散」作動作或狀態變化時唸 ㄙㄢˋ。',
    recommendedFeynmanId: 'man-l09-script-stage',
    recommendedAtlasId: 'mandarin-radical-microscope',
  },
  {
    id: 'man-l09-q4',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l09',
    unitLabel: 'L9 王子折箭',
    prompt: '在「只要大家同心協力，＿＿能克服難關」中，填入哪一個語氣詞表現出的信心與確定度最高？',
    options: [
      { id: 'a', text: '肯定' },
      { id: 'b', text: '恐怕' },
      { id: 'c', text: '大概' },
      { id: 'd', text: '也許' },
    ],
    correctOptionId: 'a',
    explanation: '語氣詞能傳達說話者的把握程度：恐怕、也許、大概較不確定，「肯定」則代表信心十足、最有把握。',
    recommendedFeynmanId: 'man-l09-script-stage',
    recommendedAtlasId: 'mandarin-six-lessons-islands',
  },

  // ---------- L10 海中的熱帶雨林（4 題） ----------
  {
    id: 'man-l10-q1',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l10',
    unitLabel: 'L10 熱帶雨林',
    prompt: '將長句「因為珊瑚礁有許多洞穴縫隙能躲避天敵，像是小丑魚與海龜都愛來棲息，所以珊瑚礁是海洋生物的避風港」縮寫抓重點，哪句最精準？',
    options: [
      { id: 'a', text: '珊瑚礁是海洋生物的避風港' },
      { id: 'b', text: '因為有許多洞穴縫隙能躲避天敵' },
      { id: 'c', text: '像是小丑魚與海龜都愛來棲息' },
      { id: 'd', text: '許多洞穴縫隙與小丑魚' },
    ],
    correctOptionId: 'a',
    explanation: '說明文長句縮寫要刪掉補充用的「原因」和「舉例」，保留主詞（珊瑚礁）與核心結果。',
    recommendedFeynmanId: 'man-l10-condense-sentence',
    recommendedAtlasId: 'mandarin-six-lessons-islands',
  },
  {
    id: 'man-l10-q2',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l10',
    unitLabel: 'L10 熱帶雨林',
    prompt: '辨別「艹（草字頭）」與「敬字頭」的部首差異，下面哪一個字上方確實是「草字頭（艹）」？',
    options: [
      { id: 'a', text: '海藻的「藻」' },
      { id: 'b', text: '尊敬的「敬」' },
      { id: 'c', text: '警察的「警」' },
      { id: 'd', text: '驚訝的「驚」' },
    ],
    correctOptionId: 'a',
    explanation: '海「藻」是水生植物，上方為草字頭「艹」；「敬、警、驚」上方都與草字頭無關。',
    recommendedFeynmanId: 'man-l10-condense-sentence',
    recommendedAtlasId: 'mandarin-radical-microscope',
  },
  {
    id: 'man-l10-q3',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l10',
    unitLabel: 'L10 熱帶雨林',
    prompt: '「小魚靈巧地躲在礁石『縫』隙裡『藏』身」，這兩個多音字的正確讀音依序是哪一組？',
    options: [
      { id: 'a', text: 'ㄈㄥˋ、ㄘㄤˊ' },
      { id: 'b', text: 'ㄈㄥˊ、ㄗㄤˋ' },
      { id: 'c', text: 'ㄈㄥˊ、ㄘㄤˊ' },
      { id: 'd', text: 'ㄈㄥˋ、ㄗㄤˋ' },
    ],
    correctOptionId: 'a',
    explanation: '「縫隙」表空隙唸 ㄈㄥˋ（縫補動作才唸 ㄈㄥˊ）；「藏身」表躲藏唸 ㄘㄤˊ（寶藏名詞才唸 ㄗㄤˋ）。',
    recommendedFeynmanId: 'man-l10-condense-sentence',
    recommendedAtlasId: 'mandarin-radical-microscope',
  },
  {
    id: 'man-l10-q4',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l10',
    unitLabel: 'L10 熱帶雨林',
    prompt: '《海中的熱帶雨林》提到珊瑚礁發生「白化」危機，下面哪一項是造成珊瑚白化的重要原因？',
    options: [
      { id: 'a', text: '海水升溫與汙染使共生海藻離開，讓珊瑚失去色彩與養分' },
      { id: 'b', text: '因為珊瑚喜歡在冬天換上白色外套保暖' },
      { id: 'c', text: '因為魚群每天游過珊瑚礁把顏色刷掉了' },
      { id: 'd', text: '因為珊瑚其實是白色石頭不會生病' },
    ],
    correctOptionId: 'a',
    explanation: '珊瑚是動物，仰賴體內共生藻提供色彩與養分；海水過熱或受汙染會導致共生藻離開而白化。',
    recommendedFeynmanId: 'man-l10-condense-sentence',
    recommendedAtlasId: 'mandarin-six-lessons-islands',
  },

  // ---------- L11 美食島（4 題） ----------
  {
    id: 'man-l11-q1',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l11',
    unitLabel: 'L11 美食島',
    prompt: '《美食島》裡小燈籠魚哭著喊：「嗚——我想回家！」句子裡的破折號（——）在這裡有什麼表達效果？',
    options: [
      { id: 'a', text: '表現哭喊的聲音拉長延續' },
      { id: 'b', text: '代表列舉很多食物還沒數完' },
      { id: 'c', text: '代表話說到一半突然忘詞猶豫' },
      { id: 'd', text: '表示這裡要立刻結束整篇文章' },
    ],
    correctOptionId: 'a',
    explanation: '破折號（——）用來表現聲音拉長、補充說明或語意轉折；猶豫停頓或列舉省略則是用刪節號（……）。',
    recommendedFeynmanId: 'man-l11-dash-vs-ellipsis',
    recommendedAtlasId: 'mandarin-six-lessons-islands',
  },
  {
    id: 'man-l11-q2',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l11',
    unitLabel: 'L11 美食島',
    prompt: '記住「刀第二筆撇出頭、刁第二筆內縮不出頭」，下面哪一個語詞裡用的是不出頭的「刁」部件？',
    options: [
      { id: 'a', text: '叼走（海鳥叼走塑膠袋）' },
      { id: 'b', text: '嘮叨（不停說話）' },
      { id: 'c', text: '召喚（呼叫集合）' },
      { id: 'd', text: '起初（剛開始）' },
    ],
    correctOptionId: 'a',
    explanation: '「叼走」的「叼」右邊是第二筆不出頭的「刁」；「叨、召、初」則都含有撇出頭的「刀」。',
    recommendedFeynmanId: 'man-l11-dash-vs-ellipsis',
    recommendedAtlasId: 'mandarin-radical-microscope',
  },
  {
    id: 'man-l11-q3',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l11',
    unitLabel: 'L11 美食島',
    prompt: '明明是由塑膠袋、寶特瓶和廢漁網漂聚而成的危險垃圾島，作者卻把課文命名為《美食島》，這是為了什麼？',
    options: [
      { id: 'a', text: '運用「反諷」對比手法，凸顯海洋生物誤食塑膠垃圾的悲傷與危機' },
      { id: 'b', text: '介紹海面上有一座觀光美食夜市可以去吃大餐' },
      { id: 'c', text: '說明塑膠吸管其實很有營養可以讓海龜吃飽' },
      { id: 'd', text: '告訴讀者只要偶爾撿垃圾、平常免洗塑膠照用沒關係' },
    ],
    correctOptionId: 'a',
    explanation: '用歡樂的「美食」名稱對照致命塑膠垃圾，這種反諷張力能讓讀者深刻反思並從源頭減塑護海。',
    recommendedFeynmanId: 'man-l11-dash-vs-ellipsis',
    recommendedAtlasId: 'mandarin-six-lessons-islands',
  },
  {
    id: 'man-l11-q4',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l11',
    unitLabel: 'L11 美食島',
    prompt: '「小魚不小心『鑽』進紅白相『間』的塑膠袋裡」，這兩個多音字的正確讀音依序是哪一組？',
    options: [
      { id: 'a', text: 'ㄗㄨㄢ、ㄐㄧㄢˋ' },
      { id: 'b', text: 'ㄗㄨㄢˋ、ㄐㄧㄢ' },
      { id: 'c', text: 'ㄗㄨㄢˋ、ㄐㄧㄢˋ' },
      { id: 'd', text: 'ㄗㄨㄢ、ㄐㄧㄢ' },
    ],
    correctOptionId: 'a',
    explanation: '「鑽進去」作穿入動作唸 ㄗㄨㄢ（鑽石唸 ㄗㄨㄢˋ）；「紅白相間」表交錯唸 ㄐㄧㄢˋ（房間唸 ㄐㄧㄢ）。',
    recommendedFeynmanId: 'man-l11-dash-vs-ellipsis',
    recommendedAtlasId: 'mandarin-radical-microscope',
  },

  // ---------- L12 寧靜的音樂會（4 題） ----------
  {
    id: 'man-l12-q1',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l12',
    unitLabel: 'L12 音樂會',
    prompt: '《寧靜的音樂會》說「做一個有『教養』的人」，這裡的「教養」與下面哪一句話的意思相同？',
    options: [
      { id: 'a', text: '參觀水族館時輕聲細語、不拍打玻璃，是有「教養」的表現' },
      { id: 'b', text: '父母辛勤工作，用心「教養」三個孩子長大成人' },
      { id: 'c', text: '爺爺奶奶年輕時合力「教養」一家子女' },
      { id: 'd', text: '老師和家長攜手「教養」下一代成長' },
    ],
    correctOptionId: 'a',
    explanation: '「教養」是多義詞：「有教養的人」作名詞指禮貌與品德修養；「教養子女」則是動詞教育撫養。',
    recommendedFeynmanId: 'man-l12-polysemy-jiaoyang',
    recommendedAtlasId: 'mandarin-six-lessons-islands',
  },
  {
    id: 'man-l12-q2',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l12',
    unitLabel: 'L12 音樂會',
    prompt: '「海底魚群『載』歌載舞，游出柔和的『曲』線」，這兩個多音字的正確讀音依序是哪一組？',
    options: [
      { id: 'a', text: 'ㄗㄞˋ、ㄑㄩ' },
      { id: 'b', text: 'ㄗㄞˇ、ㄑㄩˇ' },
      { id: 'c', text: 'ㄗㄞˇ、ㄑㄩ' },
      { id: 'd', text: 'ㄗㄞˋ、ㄑㄩˇ' },
    ],
    correctOptionId: 'a',
    explanation: '「載歌載舞」唸 ㄗㄞˋ（記載、一年半載唸 ㄗㄞˇ）；「曲線」指彎曲形狀唸 ㄑㄩ（歌曲樂調才唸 ㄑㄩˇ）。',
    recommendedFeynmanId: 'man-l12-polysemy-jiaoyang',
    recommendedAtlasId: 'mandarin-radical-microscope',
  },
  {
    id: 'man-l12-q3',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l12',
    unitLabel: 'L12 音樂會',
    prompt: '運用四季辨字口訣「寒冬上方夂、炎夏下方夊」，下面哪一組字含有「夊」部件？',
    options: [
      { id: 'a', text: '夏天、優雅' },
      { id: 'b', text: '冬天、各自' },
      { id: 'c', text: '各個、寒冬' },
      { id: 'd', text: '冬季、各界' },
    ],
    correctOptionId: 'a',
    explanation: '「夏、優」含有「夊」部件；「冬、各」則含有「夂」部件，用冬與夏就能快速分清！',
    recommendedFeynmanId: 'man-l12-polysemy-jiaoyang',
    recommendedAtlasId: 'mandarin-radical-microscope',
  },
  {
    id: 'man-l12-q4',
    subject: 'mandarin',
    unitId: 'mandarin-4a-l12',
    unitLabel: 'L12 音樂會',
    prompt: '統整翰林四上第肆單元三課：《海中的熱帶雨林》、《美食島》與《寧靜的音樂會》，三課共同傳達的主旨是什麼？',
    options: [
      { id: 'a', text: '認識海洋之美、落實減塑保育，以尊重教養的心共同守護大海' },
      { id: 'b', text: '學習怎麼把海底魚群抓回家裡魚缸飼養' },
      { id: 'c', text: '介紹如何到無人海島開一家麵包烘焙屋' },
      { id: 'd', text: '比較世界各地古代王宮的建築特色' },
    ],
    correctOptionId: 'a',
    explanation: '三課分別用說明文（認知）、反諷童話（減塑同理）與兒童詩（尊重教養），共同引導我們珍愛守護海洋。',
    recommendedFeynmanId: 'man-l12-polysemy-jiaoyang',
    recommendedAtlasId: 'mandarin-six-lessons-islands',
  },
];

export const MOCK_EXAM_QUESTION_BANKS: Readonly<Record<MockExamSubject, readonly MockExamQuestion[]>> = {
  math: MATH_MOCK_QUESTIONS,
  science: SCIENCE_MOCK_QUESTIONS,
  social: SOCIAL_MOCK_QUESTIONS,
  english: ENGLISH_MOCK_QUESTIONS,
  mandarin: MANDARIN_MOCK_QUESTIONS,
};

export function getMockExamQuestionBank(subject: MockExamSubject): readonly MockExamQuestion[] {
  return MOCK_EXAM_QUESTION_BANKS[subject];
}

/** 依學期查詢已開放之模擬考科目規格（未標記預設為 'g4s1'） */
export function getMockExamSubjectSpecsBySemester(
  semesterId: SemesterId
): MockExamSubjectSpec[] {
  return MOCK_EXAM_SUBJECT_SPECS.filter(
    (spec) => (spec.semesterId ?? DEFAULT_SEMESTER_ID) === semesterId
  );
}

/** 依學期（與可選科目）查詢期末模擬考題庫；未指定 subject 時回傳該學期全部科目題目 */
export function getMockExamPoolBySemester(
  semesterId: SemesterId,
  subject?: MockExamSubject
): MockExamQuestion[] {
  if (subject) {
    return MOCK_EXAM_QUESTION_BANKS[subject].filter(
      (q) => (q.semesterId ?? DEFAULT_SEMESTER_ID) === semesterId
    );
  }
  return MOCK_EXAM_SUBJECT_ORDER.flatMap((subj) =>
    MOCK_EXAM_QUESTION_BANKS[subj].filter(
      (q) => (q.semesterId ?? DEFAULT_SEMESTER_ID) === semesterId
    )
  );
}

export function getMockExamDeckKey(subject: MockExamSubject, unitId?: string): string {
  return unitId ? `mock-exam:${subject}:${unitId}` : `mock-exam:${subject}`;
}

function clampRng(rng: MockExamRngFn): number {
  const raw = rng();
  if (!Number.isFinite(raw) || raw <= 0) return 0;
  if (raw >= 1) return 0.9999999999;
  return raw;
}

function fisherYatesShuffle<T>(items: readonly T[], rng: MockExamRngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(clampRng(rng) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * 選項防原序洗牌（保證洗牌後順序絕不等於原始順序，避免正確答案固定在選項 A）：
 * - 優先以 Fisher-Yates 洗牌至多 8 次
 * - 若遇到退化 RNG 仍與原序相同，採確定性左旋 1 格回退
 */
export function shuffleMockOptions(
  options: readonly [MockExamOption, MockExamOption, MockExamOption, MockExamOption],
  rng: MockExamRngFn = Math.random
): [MockExamOption, MockExamOption, MockExamOption, MockExamOption] {
  const originalIds = options.map((o) => o.id);
  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = fisherYatesShuffle(options, rng);
    const sameOrder = candidate.every((item, idx) => item.id === originalIds[idx]);
    if (!sameOrder) {
      return candidate as [MockExamOption, MockExamOption, MockExamOption, MockExamOption];
    }
  }
  return [options[1], options[2], options[3], options[0]];
}

/** 計算題列中相鄰兩題切換單元的次數，用於避免同一單元全部連在一起洩露提示 */
function countUnitTransitions(questions: readonly MockExamQuestion[]): number {
  let transitions = 0;
  for (let i = 1; i < questions.length; i++) {
    if (questions[i].unitId !== questions[i - 1].unitId) {
      transitions++;
    }
  }
  return transitions;
}

/** 將已抽出的跨單元題目打散混排，確保不會按原單元整塊分組 */
function mixQuestionsAcrossUnits(
  drawn: readonly MockExamQuestion[],
  rng: MockExamRngFn
): MockExamQuestion[] {
  const distinctUnits = new Set(drawn.map((q) => q.unitId)).size;
  const minTransitions = Math.min(drawn.length - 1, Math.max(2, distinctUnits));

  for (let attempt = 0; attempt < 10; attempt++) {
    const shuffled = fisherYatesShuffle(drawn, rng);
    if (countUnitTransitions(shuffled) >= minTransitions) {
      return shuffled;
    }
  }

  // 退化 RNG 確定性交錯回退：依單元分桶輪流取出
  const buckets = new Map<string, MockExamQuestion[]>();
  for (const q of drawn) {
    const list = buckets.get(q.unitId) ?? [];
    list.push(q);
    buckets.set(q.unitId, list);
  }
  const interleaved: MockExamQuestion[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const list of buckets.values()) {
      const next = list.shift();
      if (next) {
        interleaved.push(next);
        added = true;
      }
    }
  }
  return interleaved;
}

export interface DrawMockExamPaperOptions {
  rng?: MockExamRngFn;
  storage?: DeckStorageAdapter;
  semesterId?: SemesterId;
}

/**
 * 依科目規格抽出 1 份 8 題同科跨單元標準化模擬卷：
 * - 數學（5 單元）：每單元保底 1 題 ＋ antiRepeatDeck 選出 3 個單元各加 1 題（分布 2,2,2,1,1）
 * - 自然（2 單元）：U3 4 題 ＋ U4 4 題
 * - 社會（2 單元）：U3 4 題 ＋ U4 4 題
 * - 英語（2 單元）：U3 4 題 ＋ U4 4 題
 * - 國語（6 課）：L7–L12 每課保底 1 題 ＋ antiRepeatDeck 選出 2 課各加 1 題（分布 2,2,1,1,1,1）
 *
 * 每一單元皆透過 antiRepeatDeck.ts（deckKey: mock-exam:<subject>:<unitId>）抽題，
 * 且每單元池容量 >= 2 × 單卷最高配額，數學保證相鄰兩份卷零重複題目！
 */
export function drawMockExamPaper(
  subject: MockExamSubject,
  options: DrawMockExamPaperOptions = {}
): MockExamPaper {
  const { rng = Math.random, storage, semesterId = DEFAULT_SEMESTER_ID } = options;
  const spec = getMockExamSubjectSpec(subject);
  const bank = getMockExamPoolBySemester(semesterId, subject);
  const unitMetas = spec.units.filter(
    (u) => (u.semesterId ?? DEFAULT_SEMESTER_ID) === semesterId
  );
  const unitCount = unitMetas.length;
  if (unitCount === 0 || bank.length === 0) {
    return {
      subject,
      questions: [],
    };
  }

  const basePerUnit = Math.floor(MOCK_EXAM_PAPER_SIZE / unitCount);
  const remainder = MOCK_EXAM_PAPER_SIZE % unitCount;

  const bonusUnitIds = new Set<string>();
  if (remainder > 0) {
    const pickedBonus = drawFreshItems({
      deckKey: `${getMockExamDeckKey(subject)}:bonus-units`,
      pool: unitMetas,
      getId: (u) => u.unitId,
      count: remainder,
      rng,
      storage,
      semesterId,
    });
    for (const u of pickedBonus) {
      bonusUnitIds.add(u.unitId);
    }
  }

  const drawnQuestions: MockExamQuestion[] = [];
  for (const unitMeta of unitMetas) {
    const unitPool = bank.filter((q) => q.unitId === unitMeta.unitId);
    const quota = basePerUnit + (bonusUnitIds.has(unitMeta.unitId) ? 1 : 0);
    const unitPicked = drawFreshItems({
      deckKey: getMockExamDeckKey(subject, unitMeta.unitId),
      pool: unitPool,
      getId: (q) => q.id,
      count: quota,
      rng,
      storage,
      semesterId,
    });
    drawnQuestions.push(...unitPicked);
  }

  const mixed = mixQuestionsAcrossUnits(drawnQuestions, rng);
  const paperQuestions = mixed.map((q) => ({
    ...q,
    options: shuffleMockOptions(q.options, rng),
  }));

  return {
    subject,
    questions: paperQuestions,
  };
}

/** 找出第一題尚未作答之題號索引（0-based）；若全部已作答回傳 null */
export function findFirstUnansweredIndex(
  questions: readonly MockExamQuestion[],
  answers: Readonly<Record<string, string | null | undefined>>
): number | null {
  for (let i = 0; i < questions.length; i++) {
    const ans = answers[questions[i].id];
    if (!ans) return i;
  }
  return null;
}

/** 計算已完成作答題數 */
export function countAnsweredQuestions(
  questions: readonly MockExamQuestion[],
  answers: Readonly<Record<string, string | null | undefined>>
): number {
  let count = 0;
  for (const q of questions) {
    if (answers[q.id]) count++;
  }
  return count;
}

/** 格式化溫和正向計時字串（MM:SS） */
export function formatElapsedTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * 純函式評分與弱點診斷引擎：
 * - 統計全卷答對率與逐題對錯
 * - 拆出該科各單元／課次的獨立掌握度進度條資料
 * - 自動排序並標記表現最弱的 1～2 個單元為「建議優先補強」（全對 8 ∕ 8 時 weakestUnits 為空）
 * - 自動對應每一單元的 recommendedFeynmanId、recommendedAtlasId 與 unitId
 */
export function gradeMockExam(
  questions: readonly MockExamQuestion[],
  answers: Readonly<Record<string, string | null | undefined>>,
  options: {
    subject?: MockExamSubject;
    elapsedSeconds?: number;
    completedAt?: string;
  } = {}
): MockExamResult {
  const inferredSubject: MockExamSubject = options.subject ?? questions[0]?.subject ?? 'math';
  const spec = getMockExamSubjectSpec(inferredSubject);
  const unitOrderMap = new Map<string, number>();
  const unitMetaMap = new Map<string, MockExamUnitMeta>();
  for (const u of spec.units) {
    unitOrderMap.set(u.unitId, u.order);
    unitMetaMap.set(u.unitId, u);
  }

  const questionResults: MockExamQuestionResult[] = questions.map((question, questionIndex) => {
    const rawAns = answers[question.id];
    const selectedOptionId = typeof rawAns === 'string' && rawAns.length > 0 ? rawAns : null;
    const isCorrect = selectedOptionId === question.correctOptionId;
    return {
      question,
      questionIndex,
      selectedOptionId,
      isCorrect,
    };
  });

  const totalQuestions = questionResults.length;
  const correctCount = questionResults.filter((r) => r.isCorrect).length;
  const wrongCount = totalQuestions - correctCount;
  const accuracyPercent =
    totalQuestions > 0 ? Math.round((correctCount * 100) / totalQuestions) : 0;

  // 依單元彙整本卷表現
  const grouped = new Map<
    string,
    {
      unitId: string;
      unitLabel: string;
      correctCount: number;
      totalCount: number;
      wrongQuestionIds: string[];
      firstWrongFeynmanId: FeynmanLessonId | null;
      firstWrongAtlasId: VisualAtlasId | null;
      defaultFeynmanId: FeynmanLessonId;
      defaultAtlasId: VisualAtlasId;
    }
  >();

  for (const qr of questionResults) {
    const { question, isCorrect } = qr;
    const meta = unitMetaMap.get(question.unitId);
    const existing = grouped.get(question.unitId) ?? {
      unitId: question.unitId,
      unitLabel: meta?.shortLabel ?? question.unitLabel,
      correctCount: 0,
      totalCount: 0,
      wrongQuestionIds: [],
      firstWrongFeynmanId: null,
      firstWrongAtlasId: null,
      defaultFeynmanId: meta?.recommendedFeynmanId ?? question.recommendedFeynmanId,
      defaultAtlasId: meta?.recommendedAtlasId ?? question.recommendedAtlasId,
    };
    existing.totalCount += 1;
    if (isCorrect) {
      existing.correctCount += 1;
    } else {
      existing.wrongQuestionIds.push(question.id);
      if (!existing.firstWrongFeynmanId) {
        existing.firstWrongFeynmanId = question.recommendedFeynmanId;
      }
      if (!existing.firstWrongAtlasId) {
        existing.firstWrongAtlasId = question.recommendedAtlasId;
      }
    }
    grouped.set(question.unitId, existing);
  }

  const rawSummaries: UnitMasterySummary[] = Array.from(grouped.values())
    .sort((a, b) => (unitOrderMap.get(a.unitId) ?? 99) - (unitOrderMap.get(b.unitId) ?? 99))
    .map((g) => ({
      unitId: g.unitId,
      unitLabel: g.unitLabel,
      correctCount: g.correctCount,
      totalCount: g.totalCount,
      masteryPercent: g.totalCount > 0 ? Math.round((g.correctCount * 100) / g.totalCount) : 100,
      wrongQuestionIds: g.wrongQuestionIds,
      isWeakSpot: false,
      recommendedFeynmanId: g.firstWrongFeynmanId ?? g.defaultFeynmanId,
      recommendedAtlasId: g.firstWrongAtlasId ?? g.defaultAtlasId,
    }));

  // 挑出答錯 > 0 的單元，依掌握度由低到高、答錯題數由多到少排序，標記最弱的 1～2 個單元
  const rankedWeakCandidates = [...rawSummaries]
    .filter((u) => u.wrongQuestionIds.length > 0)
    .sort(
      (a, b) =>
        a.masteryPercent - b.masteryPercent ||
        b.wrongQuestionIds.length - a.wrongQuestionIds.length ||
        (unitOrderMap.get(a.unitId) ?? 99) - (unitOrderMap.get(b.unitId) ?? 99)
    );

  const weakSpotIds = new Set(rankedWeakCandidates.slice(0, 2).map((u) => u.unitId));

  const unitSummaries: UnitMasterySummary[] = rawSummaries.map((u) => ({
    ...u,
    isWeakSpot: weakSpotIds.has(u.unitId),
  }));

  const weakestUnits: UnitMasterySummary[] = rankedWeakCandidates
    .slice(0, 2)
    .map((u) => ({ ...u, isWeakSpot: true }));

  return {
    subject: inferredSubject,
    totalQuestions,
    correctCount,
    wrongCount,
    accuracyPercent,
    elapsedSeconds: Math.max(0, Math.floor(options.elapsedSeconds ?? 0)),
    completedAt: options.completedAt ?? new Date().toISOString(),
    isPerfect: totalQuestions > 0 && correctCount === totalQuestions,
    questionResults,
    unitSummaries,
    weakestUnits,
  };
}

/* ============================================================================
 * 獨立儲存層：g4_math_lab_mock_exam_v1（含損毀 JSON 容錯，100% 隔離既有 5 鍵）
 * ============================================================================ */

export function createEmptyMockExamStore(): MockExamStore {
  return {
    schemaVersion: MOCK_EXAM_SCHEMA_VERSION,
    subjects: {},
  };
}

function resolveBrowserStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function sanitizeUnitRecord(raw: unknown): SubjectUnitWeaknessRecord | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const rec = raw as Partial<SubjectUnitWeaknessRecord>;
  if (
    typeof rec.unitId !== 'string' ||
    typeof rec.unitLabel !== 'string' ||
    typeof rec.correctCount !== 'number' ||
    typeof rec.totalCount !== 'number' ||
    typeof rec.masteryPercent !== 'number' ||
    typeof rec.recommendedFeynmanId !== 'string' ||
    typeof rec.recommendedAtlasId !== 'string'
  ) {
    return null;
  }
  return {
    unitId: rec.unitId,
    unitLabel: rec.unitLabel,
    correctCount: Math.max(0, Math.floor(rec.correctCount)),
    totalCount: Math.max(0, Math.floor(rec.totalCount)),
    masteryPercent: Math.min(100, Math.max(0, Math.round(rec.masteryPercent))),
    isWeakSpot: rec.isWeakSpot === true,
    recommendedFeynmanId: rec.recommendedFeynmanId as FeynmanLessonId,
    recommendedAtlasId: rec.recommendedAtlasId as VisualAtlasId,
  };
}

function sanitizeHistory(
  subject: MockExamSubject,
  raw: unknown
): SubjectMockExamHistory | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const h = raw as Partial<SubjectMockExamHistory>;
  if (
    typeof h.attemptsCount !== 'number' ||
    !Number.isFinite(h.attemptsCount) ||
    h.attemptsCount < 0
  ) {
    return null;
  }
  const cleanUnits = Array.isArray(h.lastUnitSummaries)
    ? h.lastUnitSummaries
        .map(sanitizeUnitRecord)
        .filter((x): x is SubjectUnitWeaknessRecord => x !== null)
    : [];

  return {
    subject,
    attemptsCount: Math.max(0, Math.floor(h.attemptsCount)),
    bestCorrectCount:
      typeof h.bestCorrectCount === 'number' && Number.isFinite(h.bestCorrectCount)
        ? Math.max(0, Math.floor(h.bestCorrectCount))
        : 0,
    lastCorrectCount:
      typeof h.lastCorrectCount === 'number' && Number.isFinite(h.lastCorrectCount)
        ? Math.max(0, Math.floor(h.lastCorrectCount))
        : 0,
    lastTotalQuestions:
      typeof h.lastTotalQuestions === 'number' &&
      Number.isFinite(h.lastTotalQuestions) &&
      h.lastTotalQuestions > 0
        ? Math.floor(h.lastTotalQuestions)
        : MOCK_EXAM_PAPER_SIZE,
    lastElapsedSeconds:
      typeof h.lastElapsedSeconds === 'number' && Number.isFinite(h.lastElapsedSeconds)
        ? Math.max(0, Math.floor(h.lastElapsedSeconds))
        : 0,
    lastCompletedAt: typeof h.lastCompletedAt === 'string' ? h.lastCompletedAt : '',
    lastWeakestUnitId: typeof h.lastWeakestUnitId === 'string' ? h.lastWeakestUnitId : null,
    lastWeakestUnitLabel:
      typeof h.lastWeakestUnitLabel === 'string' ? h.lastWeakestUnitLabel : null,
    lastRecommendedFeynmanId:
      typeof h.lastRecommendedFeynmanId === 'string'
        ? (h.lastRecommendedFeynmanId as FeynmanLessonId)
        : null,
    lastRecommendedAtlasId:
      typeof h.lastRecommendedAtlasId === 'string'
        ? (h.lastRecommendedAtlasId as VisualAtlasId)
        : null,
    lastUnitSummaries: cleanUnits,
  };
}

export function loadMockExamStore(
  storage?: Pick<Storage, 'getItem'> | null,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): MockExamStore {
  const target = storage === undefined ? resolveBrowserStorage() : storage;
  if (!target) return createEmptyMockExamStore();
  try {
    const key = getSemesterStorageKey(semesterId, MOCK_EXAM_STORAGE_KEY);
    const raw = target.getItem(key);
    if (!raw) return createEmptyMockExamStore();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createEmptyMockExamStore();
    }
    const obj = parsed as Partial<MockExamStore>;
    if (
      obj.schemaVersion !== MOCK_EXAM_SCHEMA_VERSION ||
      !obj.subjects ||
      typeof obj.subjects !== 'object' ||
      Array.isArray(obj.subjects)
    ) {
      return createEmptyMockExamStore();
    }

    const cleanSubjects: Partial<Record<MockExamSubject, SubjectMockExamHistory>> = {};
    for (const subj of MOCK_EXAM_SUBJECT_ORDER) {
      const rec = sanitizeHistory(subj, obj.subjects[subj]);
      if (rec && rec.attemptsCount > 0) {
        cleanSubjects[subj] = rec;
      }
    }

    return {
      schemaVersion: MOCK_EXAM_SCHEMA_VERSION,
      subjects: cleanSubjects,
    };
  } catch {
    return createEmptyMockExamStore();
  }
}

export function saveMockExamStore(
  store: MockExamStore,
  storage?: Pick<Storage, 'setItem'> | null,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): void {
  const target = storage === undefined ? resolveBrowserStorage() : storage;
  if (!target) return;
  try {
    const key = getSemesterStorageKey(semesterId, MOCK_EXAM_STORAGE_KEY);
    target.setItem(key, JSON.stringify(store));
  } catch {
    // 無痕或儲存配額受限時靜默降級
  }
}

export function recordMockExamResult(
  store: MockExamStore,
  result: MockExamResult
): MockExamStore {
  const prev = store.subjects[result.subject];
  const primaryWeak = result.weakestUnits[0] ?? null;

  const nextHistory: SubjectMockExamHistory = {
    subject: result.subject,
    attemptsCount: (prev?.attemptsCount ?? 0) + 1,
    bestCorrectCount: Math.max(prev?.bestCorrectCount ?? 0, result.correctCount),
    lastCorrectCount: result.correctCount,
    lastTotalQuestions: result.totalQuestions,
    lastElapsedSeconds: result.elapsedSeconds,
    lastCompletedAt: result.completedAt,
    lastWeakestUnitId: primaryWeak?.unitId ?? null,
    lastWeakestUnitLabel: primaryWeak?.unitLabel ?? null,
    lastRecommendedFeynmanId: primaryWeak?.recommendedFeynmanId ?? null,
    lastRecommendedAtlasId: primaryWeak?.recommendedAtlasId ?? null,
    lastUnitSummaries: result.unitSummaries.map((u) => ({
      unitId: u.unitId,
      unitLabel: u.unitLabel,
      correctCount: u.correctCount,
      totalCount: u.totalCount,
      masteryPercent: u.masteryPercent,
      isWeakSpot: u.isWeakSpot,
      recommendedFeynmanId: u.recommendedFeynmanId,
      recommendedAtlasId: u.recommendedAtlasId,
    })),
  };

  return {
    schemaVersion: MOCK_EXAM_SCHEMA_VERSION,
    subjects: {
      ...store.subjects,
      [result.subject]: nextHistory,
    },
  };
}

/** 僅刪除指定學期之模擬考專屬儲存鍵，絕不觸碰既有其他儲存鍵 */
export function resetMockExamStore(
  storage?: Pick<Storage, 'removeItem'> | null,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): MockExamStore {
  const target = storage === undefined ? resolveBrowserStorage() : storage;
  if (target) {
    try {
      const key = getSemesterStorageKey(semesterId, MOCK_EXAM_STORAGE_KEY);
      target.removeItem(key);
    } catch {
      // 靜默忽略
    }
  }
  return createEmptyMockExamStore();
}

export function getCompletedMockExamSubjectCount(
  store: MockExamStore,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): number {
  const specs = getMockExamSubjectSpecsBySemester(semesterId);
  return specs.filter((spec) => (store.subjects[spec.id]?.attemptsCount ?? 0) > 0).length;
}

export function getTotalMockExamAttempts(
  store: MockExamStore,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): number {
  const specs = getMockExamSubjectSpecsBySemester(semesterId);
  return specs.reduce((sum, spec) => sum + (store.subjects[spec.id]?.attemptsCount ?? 0), 0);
}

/** 推薦下一科模擬考：優先挑選尚未考過的科目，其次挑選最近一次答對題數最低的科目 */
export function pickRecommendedMockSubject(
  store: MockExamStore,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): MockExamSubject {
  const specs = getMockExamSubjectSpecsBySemester(semesterId);
  const subjects = specs.length > 0 ? specs.map((s) => s.id) : MOCK_EXAM_SUBJECT_ORDER;
  const unattempted = subjects.find((subj) => (store.subjects[subj]?.attemptsCount ?? 0) === 0);
  if (unattempted) return unattempted;

  let lowestSubject: MockExamSubject = subjects[0];
  let lowestCorrect = Number.POSITIVE_INFINITY;
  for (const subj of subjects) {
    const score = store.subjects[subj]?.lastCorrectCount ?? MOCK_EXAM_PAPER_SIZE;
    if (score < lowestCorrect) {
      lowestCorrect = score;
      lowestSubject = subj;
    }
  }
  return lowestSubject;
}

/** 提供《家長小筆記》指定學期之期末模擬考弱點總覽資料 */
export function getMockExamParentOverview(
  store: MockExamStore,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): MockExamParentSubjectRow[] {
  return getMockExamSubjectSpecsBySemester(semesterId).map((spec) => {
    const history = store.subjects[spec.id] ?? null;
    const accuracyPercent =
      history && history.lastTotalQuestions > 0
        ? Math.round((history.lastCorrectCount * 100) / history.lastTotalQuestions)
        : null;
    const weakUnitLabels = history
      ? history.lastUnitSummaries.filter((u) => u.isWeakSpot).map((u) => u.unitLabel)
      : [];
    return {
      spec,
      history,
      accuracyPercent,
      weakUnitLabels,
    };
  });
}
