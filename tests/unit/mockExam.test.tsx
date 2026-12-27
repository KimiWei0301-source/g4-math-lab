import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/App';
import { ParentNotesDrawer } from '../../src/components/ParentNotesDrawer';
import {
  getVisualAtlasById,
  VISUAL_ATLAS_STORAGE_KEY,
} from '../../src/components/atlas/visualAtlasEngine';
import {
  FEYNMAN_STORAGE_KEY,
  getFeynmanLessonById,
} from '../../src/components/feynman/feynmanEngine';
import {
  createEmptyMockExamStore,
  drawMockExamPaper,
  findFirstUnansweredIndex,
  formatElapsedTime,
  getCompletedMockExamSubjectCount,
  getMockExamParentOverview,
  getMockExamQuestionBank,
  getMockExamSubjectSpec,
  getTotalMockExamAttempts,
  gradeMockExam,
  loadMockExamStore,
  MOCK_EXAM_PAPER_SIZE,
  MOCK_EXAM_STORAGE_KEY,
  MOCK_EXAM_SUBJECT_ORDER,
  MOCK_EXAM_SUBJECT_SPECS,
  recordMockExamResult,
  resetMockExamStore,
  saveMockExamStore,
  shuffleMockOptions,
  type MockExamRngFn,
  type MockExamSubject,
} from '../../src/components/mock-exam';
import { ProgressProvider } from '../../src/storage/ProgressContext';
import { PROGRESS_STORAGE_KEY } from '../../src/storage/progressStorage';
import { unit09Manifest } from '../../src/units/math-4a-unit09';
import { getRegisteredUnit } from '../../src/units/registry';
import { RECENT_DECKS_STORAGE_KEY, resetRecentDecks } from '../../src/utils/antiRepeatDeck';
import {
  containsChineseChars,
  ENGLISH_SPEECH_SPEED_STORAGE_KEY,
  resetEnglishSpeechStateForTests,
  SPEECH_CANCEL_BUFFER_MS,
} from '../../src/utils/englishSpeech';

function createSeededRng(seed: number): MockExamRngFn {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

class MockUtterance {
  text: string;
  lang = '';
  rate = 1;
  pitch = 1;
  voice: SpeechSynthesisVoice | null = null;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(text: string) {
    this.text = text;
  }
}

const ASCII_SLASH_NUM_RE = /\d+\s*\/\s*\d+/;
const RED_CROSS_RE = /[❌✖✗]/;

function collectStrings(value: unknown, acc: string[] = []): string[] {
  if (typeof value === 'string') {
    acc.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, acc);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectStrings(v, acc);
  }
  return acc;
}

describe('mockExamEngine 純邏輯引擎（五科獨立跨單元題庫、防膩零重複、直式分數、弱點排序與容錯隔離）', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks();
  });

  it('五科每科題庫皆 >= 16 題、ID 唯一、嚴格同科無混科，且三合一傳送門全指向有效註冊 ID', () => {
    const allIds = new Set<string>();

    for (const subject of MOCK_EXAM_SUBJECT_ORDER) {
      const bank = getMockExamQuestionBank(subject);
      const spec = getMockExamSubjectSpec(subject);
      expect(bank.length, `${subject} 題庫應 >= 16 題`).toBeGreaterThanOrEqual(16);

      // 確認該科每個單元 metadata 的三合一連結皆有效且科目一致
      for (const unitMeta of spec.units) {
        const regUnit = getRegisteredUnit(unitMeta.unitId);
        expect(regUnit, `找不到註冊單元 ${unitMeta.unitId}`).toBeDefined();
        expect(regUnit!.manifest.subject).toBe(subject);

        const feynman = getFeynmanLessonById(unitMeta.recommendedFeynmanId);
        expect(feynman, `找不到星狐費曼題 ${unitMeta.recommendedFeynmanId}`).toBeDefined();
        expect(feynman!.subject).toBe(subject);

        const atlas = getVisualAtlasById(unitMeta.recommendedAtlasId);
        expect(atlas, `找不到圖像圖鑑 ${unitMeta.recommendedAtlasId}`).toBeDefined();
        expect(atlas!.subject).toBe(subject);
      }

      for (const q of bank) {
        expect(allIds.has(q.id), `重複題目 ID：${q.id}`).toBe(false);
        allIds.add(q.id);
        expect(q.subject).toBe(subject);
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
        expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
        expect(q.prompt.trim().length).toBeGreaterThan(8);
        expect(q.explanation.trim().length).toBeGreaterThan(8);

        // 三合一連結合法性
        const regUnit = getRegisteredUnit(q.unitId);
        expect(regUnit, `${q.id} unitId 無效`).toBeDefined();
        expect(regUnit!.manifest.subject).toBe(subject);

        const feynman = getFeynmanLessonById(q.recommendedFeynmanId);
        expect(feynman, `${q.id} feynmanId 無效`).toBeDefined();
        expect(feynman!.subject).toBe(subject);

        const atlas = getVisualAtlasById(q.recommendedAtlasId);
        expect(atlas, `${q.id} atlasId 無效`).toBeDefined();
        expect(atlas!.subject).toBe(subject);
      }
    }
  });

  it('全題庫零斜線分數與零紅叉；數學 U9 分數題全以直式 Fraction 片段渲染；非英語科嚴格零語音片語', () => {
    for (const subject of MOCK_EXAM_SUBJECT_ORDER) {
      const bank = getMockExamQuestionBank(subject);
      const strings = collectStrings(bank);
      for (const s of strings) {
        expect(s, `${subject} 出現疑似斜線分數：${s}`).not.toMatch(ASCII_SLASH_NUM_RE);
        expect(s, `${subject} 出現紅叉符號：${s}`).not.toMatch(RED_CROSS_RE);
      }

      for (const q of bank) {
        if (subject === 'english') {
          const allEnglishPhrases = [
            q.audioPhrase,
            ...q.options.map((o) => o.audioPhrase),
          ].filter((p): p is string => typeof p === 'string' && p.trim().length > 0);
          expect(allEnglishPhrases.length, `${q.id} 至少需提供英文發音片語`).toBeGreaterThan(0);
          for (const phrase of allEnglishPhrases) {
            expect(containsChineseChars(phrase), `${q.id} 英文發音含中文：${phrase}`).toBe(false);
          }
        } else {
          expect(q.audioPhrase).toBeUndefined();
          for (const opt of q.options) {
            expect(opt.audioPhrase).toBeUndefined();
          }
        }
      }
    }

    // 數學 U9 全部分數題都應使用直式分數片段（題幹、選項、解析）
    const mathU9 = getMockExamQuestionBank('math').filter((q) => q.unitId === 'math-4a-unit09');
    expect(mathU9.length).toBeGreaterThanOrEqual(4);
    for (const q of mathU9) {
      expect(q.promptSegments?.some((s) => s.kind === 'fraction')).toBe(true);
      expect(q.explanationSegments?.some((s) => s.kind === 'fraction')).toBe(true);
      for (const opt of q.options) {
        expect(opt.segments?.some((s) => s.kind === 'fraction')).toBe(true);
      }
    }
  });

  it('五科抽題嚴格同科不跨科、單元分布符合規格、選項防原序洗牌且連考兩卷零重複', () => {
    for (const subject of MOCK_EXAM_SUBJECT_ORDER) {
      resetRecentDecks();
      const rng = createSeededRng(subject.charCodeAt(0) * 131 + 17);
      const paper1 = drawMockExamPaper(subject, { rng });
      const paper2 = drawMockExamPaper(subject, { rng });
      const paper3 = drawMockExamPaper(subject, { rng });

      for (const paper of [paper1, paper2, paper3]) {
        expect(paper.subject).toBe(subject);
        expect(paper.questions).toHaveLength(MOCK_EXAM_PAPER_SIZE);
        // 嚴格同科無混入他科
        expect(paper.questions.every((q) => q.subject === subject)).toBe(true);
        // 單卷內無重複題目
        expect(new Set(paper.questions.map((q) => q.id)).size).toBe(MOCK_EXAM_PAPER_SIZE);

        // 依科目驗證單元均衡分布
        const unitCounts = new Map<string, number>();
        for (const q of paper.questions) {
          unitCounts.set(q.unitId, (unitCounts.get(q.unitId) ?? 0) + 1);
        }

        if (subject === 'math') {
          expect(unitCounts.size).toBe(5);
          const sortedCounts = Array.from(unitCounts.values()).sort((a, b) => a - b);
          expect(sortedCounts).toEqual([1, 1, 2, 2, 2]);
        } else if (subject === 'mandarin') {
          expect(unitCounts.size).toBe(6);
          const sortedCounts = Array.from(unitCounts.values()).sort((a, b) => a - b);
          expect(sortedCounts).toEqual([1, 1, 1, 1, 2, 2]);
        } else {
          // 自然、社會、英語皆為 4 + 4
          expect(unitCounts.size).toBe(2);
          const sortedCounts = Array.from(unitCounts.values()).sort((a, b) => a - b);
          expect(sortedCounts).toEqual([4, 4]);
        }
      }

      // 連考第 1 卷與第 2 卷嚴格零重複；第 2 卷與第 3 卷亦嚴格零重複
      const ids1 = new Set(paper1.questions.map((q) => q.id));
      const ids2 = new Set(paper2.questions.map((q) => q.id));
      const ids3 = new Set(paper3.questions.map((q) => q.id));
      const overlap12 = [...ids1].filter((id) => ids2.has(id));
      const overlap23 = [...ids2].filter((id) => ids3.has(id));
      expect(overlap12, `${subject} 第 1 卷與第 2 卷不可重複`).toEqual([]);
      expect(overlap23, `${subject} 第 2 卷與第 3 卷不可重複`).toEqual([]);
    }

    // 退化 RNG 選項洗牌左旋 1 格保底
    const sampleOpts = getMockExamQuestionBank('math')[0].options;
    const rotated = shuffleMockOptions(sampleOpts, () => 0.9999999);
    expect(rotated.map((o) => o.id)).toEqual(['b', 'c', 'd', 'a']);
  });

  it('gradeMockExam 精準計算各單元掌握度、排序最弱 1～2 單元、全對時回傳空弱點與慶祝旗標', () => {
    const paper = drawMockExamPaper('math', { rng: createSeededRng(42) });

    // 找出 U9 與 U7 題目故意答錯，其餘全部答對
    const answers: Record<string, string> = {};
    for (const q of paper.questions) {
      if (q.unitId === 'math-4a-unit09') {
        const wrong = q.options.find((o) => o.id !== q.correctOptionId)!;
        answers[q.id] = wrong.id;
      } else if (q.unitId === 'math-4a-unit07') {
        // U7 錯第 1 題
        const alreadyAnsweredU7 = Object.keys(answers).some(
          (id) => paper.questions.find((pq) => pq.id === id)?.unitId === 'math-4a-unit07'
        );
        if (!alreadyAnsweredU7) {
          const wrong = q.options.find((o) => o.id !== q.correctOptionId)!;
          answers[q.id] = wrong.id;
        } else {
          answers[q.id] = q.correctOptionId;
        }
      } else {
        answers[q.id] = q.correctOptionId;
      }
    }

    const result = gradeMockExam(paper.questions, answers, {
      subject: 'math',
      elapsedSeconds: 125,
    });

    expect(result.isPerfect).toBe(false);
    expect(result.totalQuestions).toBe(8);
    expect(result.unitSummaries).toHaveLength(5);
    expect(result.weakestUnits.length).toBeGreaterThanOrEqual(1);
    expect(result.weakestUnits.length).toBeLessThanOrEqual(2);
    // U9 全錯掌握度 0%，應排在最前面
    expect(result.weakestUnits[0].unitId).toBe('math-4a-unit09');
    expect(result.weakestUnits[0].masteryPercent).toBe(0);
    expect(result.weakestUnits[0].recommendedFeynmanId).toBe('math-u9-fraction-denom');
    expect(result.weakestUnits[0].recommendedAtlasId).toBe('math-geo-number');

    // 全對情境
    const perfectAnswers: Record<string, string> = {};
    for (const q of paper.questions) {
      perfectAnswers[q.id] = q.correctOptionId;
    }
    const perfectResult = gradeMockExam(paper.questions, perfectAnswers, {
      subject: 'math',
      elapsedSeconds: 90,
    });
    expect(perfectResult.isPerfect).toBe(true);
    expect(perfectResult.correctCount).toBe(8);
    expect(perfectResult.accuracyPercent).toBe(100);
    expect(perfectResult.weakestUnits).toEqual([]);
    expect(perfectResult.unitSummaries.every((u) => !u.isWeakSpot)).toBe(true);

    // 輔助函式驗證
    expect(findFirstUnansweredIndex(paper.questions, {})).toBe(0);
    expect(findFirstUnansweredIndex(paper.questions, perfectAnswers)).toBeNull();
    expect(formatElapsedTime(102)).toBe('01:42');
  });

  it('獨立儲存 g4_math_lab_mock_exam_v1 具備損毀 JSON 容錯，且 100% 隔離既有 5 個 localStorage 鍵', () => {
    const existing5Keys: Record<string, string> = {
      [PROGRESS_STORAGE_KEY]: JSON.stringify({ schemaVersion: 1, units: { demo: 'keep' } }),
      [VISUAL_ATLAS_STORAGE_KEY]: JSON.stringify({ schemaVersion: 1, atlases: { demo: true } }),
      [FEYNMAN_STORAGE_KEY]: JSON.stringify({ schemaVersion: 1, lessons: { demo: true } }),
      [ENGLISH_SPEECH_SPEED_STORAGE_KEY]: 'slow',
      [RECENT_DECKS_STORAGE_KEY]: JSON.stringify({
        schemaVersion: 1,
        decks: { 'existing-unit-deck': { seenIds: ['q1'], lastRoundIds: ['q1'] } },
      }),
    };

    for (const [k, v] of Object.entries(existing5Keys)) {
      window.localStorage.setItem(k, v);
    }

    // 1. 損毀 JSON 容錯測試
    for (const badPayload of ['{corrupted', 'null', '[]', '{"schemaVersion":99,"subjects":{}}']) {
      window.localStorage.setItem(MOCK_EXAM_STORAGE_KEY, badPayload);
      const recovered = loadMockExamStore();
      expect(recovered).toEqual(createEmptyMockExamStore());
    }

    // 2. 寫入模擬考紀錄
    const paper = drawMockExamPaper('science', { rng: createSeededRng(77) });
    const answers: Record<string, string> = {};
    for (const q of paper.questions) {
      answers[q.id] = q.correctOptionId;
    }
    const res = gradeMockExam(paper.questions, answers, { subject: 'science', elapsedSeconds: 65 });
    let store = createEmptyMockExamStore();
    store = recordMockExamResult(store, res);
    saveMockExamStore(store);

    const loaded = loadMockExamStore();
    expect(getCompletedMockExamSubjectCount(loaded)).toBe(1);
    expect(getTotalMockExamAttempts(loaded)).toBe(1);
    expect(loaded.subjects.science?.lastCorrectCount).toBe(8);
    expect(getMockExamParentOverview(loaded)).toHaveLength(MOCK_EXAM_SUBJECT_SPECS.length);

    // 3. 重設模擬考紀錄：僅清除 g4_math_lab_mock_exam_v1，既有 4 學習/設定鍵完全不變，recent_decks 內既有牌庫亦完全保留
    resetMockExamStore();
    expect(window.localStorage.getItem(MOCK_EXAM_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(
      existing5Keys[PROGRESS_STORAGE_KEY]
    );
    expect(window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY)).toBe(
      existing5Keys[VISUAL_ATLAS_STORAGE_KEY]
    );
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBe(
      existing5Keys[FEYNMAN_STORAGE_KEY]
    );
    expect(window.localStorage.getItem(ENGLISH_SPEECH_SPEED_STORAGE_KEY)).toBe(
      existing5Keys[ENGLISH_SPEECH_SPEED_STORAGE_KEY]
    );
    const parsedDecks = JSON.parse(window.localStorage.getItem(RECENT_DECKS_STORAGE_KEY) || '{}');
    expect(parsedDecks.decks['existing-unit-deck']).toEqual({
      seenIds: ['q1'],
      lastRoundIds: ['q1'],
    });
  });
});

describe('期末實戰模擬考 UI 端對端流程（首頁入口、考場隱藏單元名、診斷三合一傳送門、分科語音隔離、家長小筆記）', () => {
  const speakMock = vi.fn();
  const cancelMock = vi.fn();

  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks();
    resetEnglishSpeechStateForTests();
    window.location.hash = '#/';
    speakMock.mockReset();
    cancelMock.mockReset();

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speak: speakMock,
        cancel: cancelMock,
        getVoices: () => [{ name: 'Samantha', lang: 'en-US', localService: true }],
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
    });
    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('首頁入口 ➔ 五科模擬考大廳 ➔ 數學卷（隱藏單元名、直式分數、未答引導、交卷診斷、三合一傳送門跳轉與再考不重複）', () => {
    const { container } = render(<App />);

    // 1. 首頁入口保留原有 90 枚徽章、11 圖鑑、22 費曼，並新增「🏆 期末模擬考」
    const mockBtn = screen.getByTestId('btn-open-mock-exam');
    expect(mockBtn).toHaveTextContent('期末模擬考');
    expect(screen.getByTestId('home-mock-exam-progress')).toHaveTextContent('已練 0 ∕ 5 科');
    expect(screen.getByTestId('home-atlas-progress')).toHaveTextContent('已完成 0 ∕ 11');
    expect(screen.getByTestId('home-feynman-progress')).toHaveTextContent('已教懂 0 ∕ 22');

    // 2. 進入五科模擬考大廳
    fireEvent.click(mockBtn);
    expect(screen.getByTestId('mock-exam-hub')).toBeInTheDocument();
    expect(window.location.hash).toBe('#/mock-exam');
    for (const subj of MOCK_EXAM_SUBJECT_ORDER) {
      expect(screen.getByTestId(`mock-exam-card-${subj}`)).toBeInTheDocument();
    }

    // 3. 開始數學模擬卷
    fireEvent.click(screen.getByTestId('btn-start-mock-math'));
    const stage = screen.getByTestId('mock-exam-stage');
    expect(stage).toHaveAttribute('data-subject', 'math');
    expect(screen.getByTestId('mock-exam-header-title')).toHaveTextContent('數學期末模擬考・第 1 ∕ 8 題');

    // 數學卷嚴格零 TTS 元件
    expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();
    expect(container.querySelectorAll('[data-testid*="-audio-"]')).toHaveLength(0);
    expect(speakMock).not.toHaveBeenCalled();

    // 作答中嚴格隱藏單元名稱
    expect(stage.textContent).not.toContain('U6 三角形');
    expect(stage.textContent).not.toContain('U7 小數');
    expect(stage.textContent).not.toContain('U8 整數四則');
    expect(stage.textContent).not.toContain('U9 分數');
    expect(stage.textContent).not.toContain('U10 統計圖');

    // 未作答就按交卷 ➔ 出現溫和引導提示且停留在考場
    fireEvent.click(screen.getByTestId('btn-mock-submit-exam'));
    expect(screen.getByTestId('mock-exam-unanswered-notice')).toHaveTextContent('還有 8 題還沒作答');
    expect(screen.queryByTestId('mock-exam-diagnosis')).not.toBeInTheDocument();

    // 逐題作答 8 題，記錄第 1 卷所有題號 ID 並檢查直式分數出現
    const mathBank = getMockExamQuestionBank('math');
    const paper1Ids: string[] = [];
    let sawVerticalFraction = false;

    for (let i = 0; i < 8; i++) {
      fireEvent.click(screen.getByTestId(`mock-exam-qnav-${i + 1}`));
      const qid = screen.getByTestId('mock-exam-stage').getAttribute('data-question-id')!;
      paper1Ids.push(qid);
      const qSpec = mathBank.find((q) => q.id === qid)!;

      if (qSpec.unitId === 'math-4a-unit09') {
        expect(container.querySelectorAll('[data-testid="vertical-fraction"]').length).toBeGreaterThan(0);
        sawVerticalFraction = true;
      }

      // 第 1 題故意選錯（製造待補強題），其餘 7 題選正確答案
      const chosenId =
        i === 0
          ? qSpec.options.find((o) => o.id !== qSpec.correctOptionId)!.id
          : qSpec.correctOptionId;
      fireEvent.click(screen.getByTestId(`mock-exam-option-${chosenId}`));
    }
    expect(sawVerticalFraction).toBe(true);
    expect(screen.getByTestId('mock-exam-answered-count')).toHaveTextContent('已作答 8 ∕ 8 題');

    // 4. 交卷進入考後弱點診斷卡
    fireEvent.click(screen.getByTestId('btn-mock-submit-exam'));
    const diagnosis = screen.getByTestId('mock-exam-diagnosis');
    expect(diagnosis).toBeInTheDocument();
    expect(diagnosis.textContent).not.toMatch(RED_CROSS_RE);
    expect(screen.getByTestId('diagnosis-score-summary')).toHaveTextContent('7 ∕ 8 題');
    expect(screen.getByTestId('diagnosis-weakest-banner')).toBeInTheDocument();
    expect(screen.getByTestId('diagnosis-revealed-unit-tag')).toHaveTextContent('所屬單元：');

    // 確認三合一補強傳送門按鈕皆指向合法目標
    const portal = screen.getByTestId('diagnosis-reinforcement-portal');
    const targetFeynman = portal.getAttribute('data-target-feynman')!;
    const targetAtlas = portal.getAttribute('data-target-atlas')!;
    const targetUnit = portal.getAttribute('data-target-unit')!;
    expect(getFeynmanLessonById(targetFeynman)).toBeDefined();
    expect(getVisualAtlasById(targetAtlas)).toBeDefined();
    expect(getRegisteredUnit(targetUnit)).toBeDefined();

    // 測試「🔄 再考一份新模擬卷」與第 1 卷零重複
    fireEvent.click(screen.getByTestId('btn-diagnosis-bottom-retake'));
    const paper2Ids: string[] = [];
    for (let i = 0; i < 8; i++) {
      fireEvent.click(screen.getByTestId(`mock-exam-qnav-${i + 1}`));
      paper2Ids.push(screen.getByTestId('mock-exam-stage').getAttribute('data-question-id')!);
    }
    expect(paper2Ids.filter((id) => paper1Ids.includes(id))).toEqual([]);

    // 快速再交第 2 卷（錯第 1 題）並驗證三合一傳送門真實跳轉至星狐特訓室
    for (let i = 0; i < 8; i++) {
      fireEvent.click(screen.getByTestId(`mock-exam-qnav-${i + 1}`));
      const qid = screen.getByTestId('mock-exam-stage').getAttribute('data-question-id')!;
      const qSpec = mathBank.find((q) => q.id === qid)!;
      const chosenId =
        i === 0
          ? qSpec.options.find((o) => o.id !== qSpec.correctOptionId)!.id
          : qSpec.correctOptionId;
      fireEvent.click(screen.getByTestId(`mock-exam-option-${chosenId}`));
    }
    fireEvent.click(screen.getByTestId('btn-mock-submit-exam'));
    const feynmanPortalBtn = screen.getByTestId('btn-portal-feynman');
    const expectedFeynmanId = feynmanPortalBtn.getAttribute('data-feynman-id')!;
    fireEvent.click(feynmanPortalBtn);
    expect(window.location.hash).toBe(`#/feynman/${expectedFeynmanId}`);
    expect(screen.getByTestId('feynman-stage')).toBeInTheDocument();
  });

  it('三合一傳送門可正確直連圖像圖鑑與對應單元大廳', () => {
    window.location.hash = '#/mock-exam/science';
    render(<App />);
    const sciBank = getMockExamQuestionBank('science');

    // 全寫完並故意錯第 1 題
    for (let i = 0; i < 8; i++) {
      fireEvent.click(screen.getByTestId(`mock-exam-qnav-${i + 1}`));
      const qid = screen.getByTestId('mock-exam-stage').getAttribute('data-question-id')!;
      const qSpec = sciBank.find((q) => q.id === qid)!;
      const chosenId =
        i === 0
          ? qSpec.options.find((o) => o.id !== qSpec.correctOptionId)!.id
          : qSpec.correctOptionId;
      fireEvent.click(screen.getByTestId(`mock-exam-option-${chosenId}`));
    }
    fireEvent.click(screen.getByTestId('btn-mock-submit-exam'));

    const atlasBtn = screen.getByTestId('btn-portal-atlas');
    const expectedAtlasId = atlasBtn.getAttribute('data-atlas-id')!;
    fireEvent.click(atlasBtn);
    expect(window.location.hash).toBe(`#/atlas/${expectedAtlasId}`);
    expect(screen.getByTestId('visual-atlas-stage')).toBeInTheDocument();

    // 透過 hash 回到自然卷再驗「回對應單元」傳送門
    window.location.hash = '#/mock-exam/social';
    fireEvent(window, new HashChangeEvent('hashchange'));
    const socBank = getMockExamQuestionBank('social');
    for (let i = 0; i < 8; i++) {
      fireEvent.click(screen.getByTestId(`mock-exam-qnav-${i + 1}`));
      const qid = screen.getByTestId('mock-exam-stage').getAttribute('data-question-id')!;
      const qSpec = socBank.find((q) => q.id === qid)!;
      fireEvent.click(screen.getByTestId(`mock-exam-option-${qSpec.correctOptionId}`));
    }
    fireEvent.click(screen.getByTestId('btn-mock-submit-exam'));
    expect(screen.getByTestId('diagnosis-perfect-banner')).toHaveTextContent('全部單元都超穩');

    const unitBtn = screen.getByTestId('btn-portal-unit');
    const expectedUnitId = unitBtn.getAttribute('data-unit-id')!;
    fireEvent.click(unitBtn);
    expect(window.location.hash).toBe(`#/unit/${expectedUnitId}`);
    expect(screen.getByTestId('home-page-root')).toBeInTheDocument();
  });

  it('分科語音嚴格隔離：英語卷僅手動點擊發音（en-US、零自動播放）；數／自／社／國嚴格零 TTS', () => {
    vi.useFakeTimers();

    // 1. 英語卷：有語速鍵與手動小喇叭，掛載絕不自動朗讀
    window.location.hash = '#/mock-exam/english';
    const { container, unmount } = render(<App />);
    expect(screen.getByTestId('english-speech-speed-toggle')).toBeInTheDocument();
    expect(speakMock).not.toHaveBeenCalled();

    const firstAudioBtn = container.querySelector<HTMLButtonElement>('[data-testid*="-audio-"]');
    expect(firstAudioBtn).toBeTruthy();
    fireEvent.click(firstAudioBtn!);
    act(() => {
      vi.advanceTimersByTime(SPEECH_CANCEL_BUFFER_MS + 10);
    });
    expect(speakMock).toHaveBeenCalledTimes(1);
    const spoken = speakMock.mock.calls[0][0] as MockUtterance;
    expect(spoken.lang).toBe('en-US');
    expect(containsChineseChars(spoken.text)).toBe(false);
    unmount();

    // 2. 四個非英語科目嚴格零 TTS 控件且零呼叫
    speakMock.mockClear();
    const nonEnglishSubjects: MockExamSubject[] = ['math', 'science', 'social', 'mandarin'];
    for (const subj of nonEnglishSubjects) {
      window.location.hash = `#/mock-exam/${subj}`;
      const view = render(<App />);
      expect(screen.queryByTestId('english-speech-speed-toggle')).not.toBeInTheDocument();
      expect(view.container.querySelectorAll('[data-testid*="-audio-"]')).toHaveLength(0);
      expect(speakMock).not.toHaveBeenCalled();
      view.unmount();
    }
  });

  it('《家長小筆記》整合「🏆 期末模擬考・各科弱點總覽」顯示各科最近掌握度與優先補強單元', () => {
    vi.useFakeTimers();

    // 先寫入一份國語模擬考結果（故意錯 L11）
    const paper = drawMockExamPaper('mandarin', { rng: createSeededRng(2026) });
    const answers: Record<string, string> = {};
    for (const q of paper.questions) {
      if (q.unitId === 'mandarin-4a-l11') {
        answers[q.id] = q.options.find((o) => o.id !== q.correctOptionId)!.id;
      } else {
        answers[q.id] = q.correctOptionId;
      }
    }
    const graded = gradeMockExam(paper.questions, answers, {
      subject: 'mandarin',
      elapsedSeconds: 140,
    });
    const nextStore = recordMockExamResult(createEmptyMockExamStore(), graded);
    saveMockExamStore(nextStore);

    render(
      <ProgressProvider>
        <ParentNotesDrawer unit={unit09Manifest} />
      </ProgressProvider>
    );

    const triggerBtn = screen.getByRole('button', { name: /家長小筆記/ });
    fireEvent.pointerDown(triggerBtn);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.pointerUp(triggerBtn);

    const section = screen.getByTestId('parent-mock-exam-section');
    expect(section).toHaveTextContent('期末模擬考・各科弱點總覽');
    expect(screen.getByTestId('parent-mock-exam-subjects')).toHaveTextContent('已練科目 1 ∕ 5');
    expect(screen.getByTestId('parent-mock-exam-attempts')).toHaveTextContent('累計完考 1 卷');

    const mandarinRow = screen.getByTestId('parent-mock-exam-row-mandarin');
    expect(mandarinRow).toHaveTextContent('優先補強單元：L11 美食島');
    const mathRow = screen.getByTestId('parent-mock-exam-row-math');
    expect(mathRow).toHaveTextContent('尚未作答');
    expect(within(section).getAllByRole('listitem')).toHaveLength(5);
  });
});
