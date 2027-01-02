import fs from 'node:fs';
import path from 'node:path';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../src/App';
import {
  createEmptyVisualAtlasStore,
  getAtlasCatalogBySemester,
  getAtlasSemesterId,
  getMasteredAtlasCount,
  getTotalAtlasSlotCount,
  loadVisualAtlasStore,
  markVisualAtlasMastered,
  saveVisualAtlasStore,
  VISUAL_ATLAS_STORAGE_KEY,
} from '../../src/components/atlas';
import {
  createEmptyFeynmanStore,
  FEYNMAN_STORAGE_KEY,
  getFeynmanLessonsBySemester,
  getFeynmanLessonSemesterId,
  getTaughtFeynmanCount,
  loadFeynmanStore,
  markFeynmanTaught,
  saveFeynmanStore,
} from '../../src/components/feynman';
import {
  createEmptyMockExamStore,
  drawMockExamPaper,
  getCompletedMockExamSubjectCount,
  getMockExamPoolBySemester,
  getMockExamSubjectSpecsBySemester,
  gradeMockExam,
  loadMockExamStore,
  MOCK_EXAM_STORAGE_KEY,
  MOCK_EXAM_SUBJECT_ORDER,
  recordMockExamResult,
  saveMockExamStore,
} from '../../src/components/mock-exam';
import {
  ACTIVE_SEMESTER_STORAGE_KEY,
  DEFAULT_SEMESTER_ID,
  getSemesterPack,
  getSemesterStorageKey,
  GLOBAL_SHARED_STORAGE_KEYS,
  isGlobalSharedStorageKey,
  isSemesterId,
  LEGACY_G4S1_STORAGE_KEYS,
  loadActiveSemesterId,
  resetActiveSemesterId,
  resolveSemesterId,
  saveActiveSemesterId,
  SEMESTER_PACKS,
} from '../../src/core/semesterPacks';
import {
  createEmptyStore,
  loadProgressStore,
  PROGRESS_STORAGE_KEY,
  recordStageComplete,
  saveProgressStore,
} from '../../src/storage/progressStorage';
import {
  getTotalBadgeCountBySemester,
  getUnitsBySemester,
  getUnitSemesterId,
} from '../../src/units/manifests';
import {
  drawFreshItems,
  RECENT_DECKS_STORAGE_KEY,
  resetRecentDecks,
} from '../../src/utils/antiRepeatDeck';
import { ENGLISH_SPEECH_SPEED_STORAGE_KEY } from '../../src/utils/englishSpeech';

describe('SemesterPack 多學期可插拔核心架構（註冊表、儲存命名空間隔離、四大引擎查詢與首頁切換）', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks(undefined, 'g4s1');
    resetRecentDecks(undefined, 'g4s2');
    window.location.hash = '/';
  });

  afterEach(() => {
    vi.useRealTimers();
    window.location.hash = '/';
  });

  it('semesterPacks.ts 強型別註冊表內建 g4s1 (active) 與 g4s2 (active)、五科版本對齊，且零 React／零語音依賴', () => {
    expect(DEFAULT_SEMESTER_ID).toBe('g4s1');
    expect(SEMESTER_PACKS.map((p) => p.id)).toEqual(['g4s1', 'g4s2']);

    const g4s1 = getSemesterPack('g4s1');
    expect(g4s1.status).toBe('active');
    expect(g4s1.label).toBe('四上期末');
    expect(g4s1.shortLabel).toBe('4上期末');
    expect(g4s1.gradeLabel).toBe('四年級上學期');
    expect(g4s1.editions).toEqual({
      math: '康軒四上數學',
      science: '南一四上自然',
      social: '康軒四上社會',
      english: '康軒四上英語',
      mandarin: '翰林四上國語',
    });

    const g4s2 = getSemesterPack('g4s2');
    expect(g4s2.status).toBe('active');
    expect(g4s2.label).toBe('四下新學期');
    expect(g4s2.shortLabel).toBe('4下');
    expect(g4s2.gradeLabel).toBe('四年級下學期');
    expect(g4s2.editions).toEqual({
      math: '康軒四下數學',
      science: '南一四下自然',
      social: '康軒四下社會',
      english: '康軒四下英語',
      mandarin: '翰林四下國語',
    });

    expect(isSemesterId('g4s1')).toBe(true);
    expect(isSemesterId('g4s2')).toBe(true);
    expect(isSemesterId('g5s1')).toBe(false);
    expect(isSemesterId(null)).toBe(false);
    expect(resolveSemesterId('invalid')).toBe('g4s1');

    // 靜態檢驗：純 TypeScript 核心模組零 React、零語音依賴且包含 4 步掛載新學期指南
    const coreSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/core/semesterPacks.ts'),
      'utf-8'
    );
    expect(coreSource).not.toMatch(/from\s+['"]react['"]/);
    expect(coreSource).not.toMatch(/speechSynthesis|SpeakButton/i);
    expect(coreSource).toContain('步驟 1');
    expect(coreSource).toContain('步驟 2');
    expect(coreSource).toContain('步驟 3');
    expect(coreSource).toContain('步驟 4');
  });

  it('getSemesterStorageKey：g4s1 100% 原封不動回傳既有 6 個 legacy 鍵；g4s2 自動前綴隔離且英語語速全域共用', () => {
    const legacyKeys = [
      PROGRESS_STORAGE_KEY,
      VISUAL_ATLAS_STORAGE_KEY,
      FEYNMAN_STORAGE_KEY,
      ENGLISH_SPEECH_SPEED_STORAGE_KEY,
      RECENT_DECKS_STORAGE_KEY,
      MOCK_EXAM_STORAGE_KEY,
    ];
    expect(LEGACY_G4S1_STORAGE_KEYS).toEqual(legacyKeys);

    // g4s1：6 個既有鍵名一字不改
    for (const key of legacyKeys) {
      expect(getSemesterStorageKey('g4s1', key)).toBe(key);
    }

    // g4s2：5 個分學期進度與牌庫鍵加上 g4s2_ 前綴隔離
    expect(getSemesterStorageKey('g4s2', PROGRESS_STORAGE_KEY)).toBe(
      `g4s2_${PROGRESS_STORAGE_KEY}`
    );
    expect(getSemesterStorageKey('g4s2', VISUAL_ATLAS_STORAGE_KEY)).toBe(
      `g4s2_${VISUAL_ATLAS_STORAGE_KEY}`
    );
    expect(getSemesterStorageKey('g4s2', FEYNMAN_STORAGE_KEY)).toBe(`g4s2_${FEYNMAN_STORAGE_KEY}`);
    expect(getSemesterStorageKey('g4s2', RECENT_DECKS_STORAGE_KEY)).toBe(
      `g4s2_${RECENT_DECKS_STORAGE_KEY}`
    );
    expect(getSemesterStorageKey('g4s2', MOCK_EXAM_STORAGE_KEY)).toBe(
      `g4s2_${MOCK_EXAM_STORAGE_KEY}`
    );

    // 英語語速偏好鍵屬於跨學期全域共用，不切割命名空間
    expect(GLOBAL_SHARED_STORAGE_KEYS).toContain(ENGLISH_SPEECH_SPEED_STORAGE_KEY);
    expect(isGlobalSharedStorageKey(ENGLISH_SPEECH_SPEED_STORAGE_KEY)).toBe(true);
    expect(getSemesterStorageKey('g4s2', ENGLISH_SPEECH_SPEED_STORAGE_KEY)).toBe(
      ENGLISH_SPEECH_SPEED_STORAGE_KEY
    );

    // 實際讀寫驗證：g4s1 與 g4s2 在各儲存層互不干擾
    let g4s1Progress = createEmptyStore();
    g4s1Progress = recordStageComplete(g4s1Progress, 'math-4a-unit09', 'stage-1');
    saveProgressStore(g4s1Progress, window.localStorage, 'g4s1');

    let g4s2Progress = createEmptyStore();
    g4s2Progress = recordStageComplete(g4s2Progress, 'math-4b-unit01', 'stage-1');
    saveProgressStore(g4s2Progress, window.localStorage, 'g4s2');

    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toContain('math-4a-unit09');
    expect(window.localStorage.getItem(`g4s2_${PROGRESS_STORAGE_KEY}`)).toContain(
      'math-4b-unit01'
    );
    expect(
      loadProgressStore(window.localStorage, 'g4s1').units['math-4b-unit01']
    ).toBeUndefined();
    expect(
      loadProgressStore(window.localStorage, 'g4s2').units['math-4a-unit09']
    ).toBeUndefined();

    // 防膩牌庫隔離
    const pickedG4s1 = drawFreshItems({
      deckKey: 'test-deck',
      pool: ['g4s1-item-a', 'g4s1-item-b', 'g4s1-item-c', 'g4s1-item-d'],
      getId: (x) => x,
      count: 2,
      rng: () => 0.1,
      semesterId: 'g4s1',
    });
    const pickedG4s2 = drawFreshItems({
      deckKey: 'test-deck',
      pool: ['g4s2-item-x', 'g4s2-item-y', 'g4s2-item-z', 'g4s2-item-w'],
      getId: (x) => x,
      count: 2,
      rng: () => 0.2,
      semesterId: 'g4s2',
    });
    const rawG4s1Deck = window.localStorage.getItem(RECENT_DECKS_STORAGE_KEY);
    const rawG4s2Deck = window.localStorage.getItem(`g4s2_${RECENT_DECKS_STORAGE_KEY}`);
    expect(rawG4s1Deck).toContain(pickedG4s1[0]);
    expect(rawG4s1Deck).not.toContain(pickedG4s2[0]);
    expect(rawG4s2Deck).toContain(pickedG4s2[0]);
    expect(rawG4s2Deck).not.toContain(pickedG4s1[0]);
  });

  it('ACTIVE_SEMESTER_STORAGE_KEY 安全讀寫與損毀 JSON／無效學期 ID 回退 g4s1', () => {
    expect(ACTIVE_SEMESTER_STORAGE_KEY).toBe('g4_math_lab_active_semester_v1');
    expect(loadActiveSemesterId()).toBe('g4s1');

    saveActiveSemesterId('g4s2');
    expect(window.localStorage.getItem(ACTIVE_SEMESTER_STORAGE_KEY)).toContain('"g4s2"');
    expect(loadActiveSemesterId()).toBe('g4s2');

    // 損毀 JSON 安全回退
    window.localStorage.setItem(ACTIVE_SEMESTER_STORAGE_KEY, '{corrupted_json!!!');
    expect(loadActiveSemesterId()).toBe('g4s1');

    // 無效學期 ID 安全回退
    window.localStorage.setItem(
      ACTIVE_SEMESTER_STORAGE_KEY,
      JSON.stringify({ schemaVersion: 1, activeSemesterId: 'g9s9' })
    );
    expect(loadActiveSemesterId()).toBe('g4s1');

    // 錯誤 schemaVersion 或型別安全回退
    window.localStorage.setItem(
      ACTIVE_SEMESTER_STORAGE_KEY,
      JSON.stringify({ schemaVersion: 99, activeSemesterId: 'g4s2' })
    );
    expect(loadActiveSemesterId()).toBe('g4s1');

    window.localStorage.setItem(ACTIVE_SEMESTER_STORAGE_KEY, JSON.stringify(['g4s2']));
    expect(loadActiveSemesterId()).toBe('g4s1');

    // 無痕或 storage 拋錯優雅回退
    const throwingStorage = {
      getItem: () => {
        throw new Error('storage disabled');
      },
      setItem: () => {
        throw new Error('storage disabled');
      },
      removeItem: () => {
        throw new Error('storage disabled');
      },
    };
    expect(loadActiveSemesterId(throwingStorage)).toBe('g4s1');
    expect(() => saveActiveSemesterId('g4s2', throwingStorage)).not.toThrow();
    expect(resetActiveSemesterId(throwingStorage)).toBe('g4s1');

    saveActiveSemesterId('g4s2');
    expect(resetActiveSemesterId()).toBe('g4s1');
    expect(window.localStorage.getItem(ACTIVE_SEMESTER_STORAGE_KEY)).toBeNull();
  });

  it('四大引擎按學期查詢函式完整覆蓋 g4s1（18 館／90 徽章、11 圖鑑、22 費曼、五科 98 題模擬考）與 g4s2（17 館／85 徽章）', () => {
    // 1. 主線大館
    const g4s1Units = getUnitsBySemester('g4s1');
    expect(g4s1Units).toHaveLength(18);
    expect(getTotalBadgeCountBySemester('g4s1')).toBe(90);
    for (const u of g4s1Units) {
      expect(getUnitSemesterId(u.id)).toBe('g4s1');
    }

    const g4s2Units = getUnitsBySemester('g4s2');
    expect(g4s2Units.map((u) => u.id)).toEqual([
      'g4s2_math_u1',
      'g4s2_math_u2',
      'g4s2_math_u3',
      'g4s2_math_u4',
      'g4s2_math_u5',
      'g4s2_science_u1',
      'g4s2_science_u2',
      'g4s2_social_u1',
      'g4s2_social_u2',
      'g4s2_english_u1',
      'g4s2_english_u2',
      'mandarin-4b-l01',
      'mandarin-4b-l02',
      'mandarin-4b-l03',
      'mandarin-4b-l04',
      'mandarin-4b-l05',
      'mandarin-4b-l06',
    ]);
    expect(getTotalBadgeCountBySemester('g4s2')).toBe(85);
    for (const u of g4s2Units) {
      expect(getUnitSemesterId(u.id)).toBe('g4s2');
    }

    // 2. 圖像記憶圖鑑
    const g4s1Atlases = getAtlasCatalogBySemester('g4s1');
    expect(g4s1Atlases).toHaveLength(11);
    expect(getTotalAtlasSlotCount('g4s1')).toBe(63);
    for (const a of g4s1Atlases) {
      expect(getAtlasSemesterId(a.id)).toBe('g4s1');
    }
    expect(getAtlasCatalogBySemester('g4s2')).toEqual([]);
    expect(getTotalAtlasSlotCount('g4s2')).toBe(0);

    // 3. 星狐費曼特訓室（g4s1 22 題 ＋ g4s2 22 題）
    const g4s1Feynman = getFeynmanLessonsBySemester('g4s1');
    expect(g4s1Feynman).toHaveLength(22);
    for (const lesson of g4s1Feynman) {
      expect(getFeynmanLessonSemesterId(lesson.id)).toBe('g4s1');
    }
    const g4s2Feynman = getFeynmanLessonsBySemester('g4s2');
    expect(g4s2Feynman).toHaveLength(22);
    for (const lesson of g4s2Feynman) {
      expect(getFeynmanLessonSemesterId(lesson.id)).toBe('g4s2');
    }

    // 4. 期末模擬考（五科合計 98 題：數 20、自 18、社 18、英 18、國 24）
    const g4s1AllMock = getMockExamPoolBySemester('g4s1');
    expect(g4s1AllMock).toHaveLength(98);
    expect(getMockExamPoolBySemester('g4s1', 'math')).toHaveLength(20);
    expect(getMockExamPoolBySemester('g4s1', 'science')).toHaveLength(18);
    expect(getMockExamPoolBySemester('g4s1', 'social')).toHaveLength(18);
    expect(getMockExamPoolBySemester('g4s1', 'english')).toHaveLength(18);
    expect(getMockExamPoolBySemester('g4s1', 'mandarin')).toHaveLength(24);
    expect(getMockExamSubjectSpecsBySemester('g4s1')).toHaveLength(5);

    expect(getMockExamPoolBySemester('g4s2')).toEqual([]);
    for (const subj of MOCK_EXAM_SUBJECT_ORDER) {
      expect(getMockExamPoolBySemester('g4s2', subj)).toEqual([]);
    }
    expect(getMockExamSubjectSpecsBySemester('g4s2')).toEqual([]);
  });

  it('首頁切換 4上期末 ⇄ 4下、五科全制霸 17 館（85 徽章）大廳、家長小筆記五科篩選，全程零更動既有 6 個 legacy 儲存鍵', () => {
    vi.useFakeTimers();

    // 預先於既有 6 個 legacy 鍵種入真實四上記錄與設定
    let progress = createEmptyStore();
    progress = recordStageComplete(progress, 'math-4a-unit09', 'stage-1', '2026-12-20T00:00:00Z');
    saveProgressStore(progress);

    let atlas = createEmptyVisualAtlasStore();
    atlas = markVisualAtlasMastered(atlas, 'social-u3-oldstreet', 1, '2026-12-20T00:00:00Z');
    saveVisualAtlasStore(atlas);

    let feynman = createEmptyFeynmanStore();
    feynman = markFeynmanTaught(feynman, 'math-u9-fraction-denom', '2026-12-20T00:00:00Z');
    saveFeynmanStore(feynman);

    const mockPaper = drawMockExamPaper('math', { rng: () => 0.3 });
    const mockAnswers: Record<string, string> = {};
    for (const q of mockPaper.questions) {
      mockAnswers[q.id] = q.correctOptionId;
    }
    const mockResult = gradeMockExam(mockPaper.questions, mockAnswers, {
      subject: 'math',
      elapsedSeconds: 45,
      completedAt: '2026-12-20T00:00:00Z',
    });
    const mockStore = recordMockExamResult(createEmptyMockExamStore(), mockResult);
    saveMockExamStore(mockStore);

    window.localStorage.setItem(ENGLISH_SPEECH_SPEED_STORAGE_KEY, 'slow');

    // 快照 6 個既有 legacy 鍵原始字串
    const legacySnapshot = Object.fromEntries(
      LEGACY_G4S1_STORAGE_KEYS.map((key) => [key, window.localStorage.getItem(key)])
    );
    for (const key of LEGACY_G4S1_STORAGE_KEYS) {
      expect(legacySnapshot[key], `${key} 應已預先寫入`).not.toBeNull();
    }

    render(<App />);

    // 1. 預設停留 4上期末：五科頁籤、三大功能鍵、1 ∕ 90 榮譽徽章與 4上期末｜4下切換膠囊皆到位
    expect(screen.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s1');
    expect(screen.getByTestId('semester-switcher')).toBeInTheDocument();
    expect(screen.getByTestId('semester-tab-g4s1')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('semester-tab-g4s2')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('lobby-subject-tabs')).toBeInTheDocument();
    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('1 ∕ 90');
    expect(screen.getByTestId('home-atlas-progress')).toHaveTextContent('已完成 1 ∕ 11');
    expect(screen.getByTestId('home-feynman-progress')).toHaveTextContent('已教懂 1 ∕ 22');
    expect(screen.getByTestId('home-mock-exam-progress')).toHaveTextContent('已練 1 ∕ 5 科');

    // 2. 切換至 4下：呈現五科 17 館（共 85 徽章）且與 4 上進度隔離
    fireEvent.click(screen.getByTestId('semester-tab-g4s2'));

    expect(screen.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    expect(screen.getByTestId('semester-tab-g4s2')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('multi-unit-lobby')).toBeInTheDocument();
    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('0 ∕ 85');
    expect(screen.getByTestId('lobby-unit-card-g4s2_math_u1')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-unit-card-g4s2_math_u5')).toBeInTheDocument();
    expect(screen.getByTestId('subject-tab-math')).toHaveTextContent('康軒四下');
    expect(screen.getByTestId('subject-tab-science')).toHaveTextContent('南一四下');
    expect(screen.getByTestId('subject-tab-social')).toHaveTextContent('康軒四下');
    expect(screen.getByTestId('subject-tab-english')).toHaveTextContent('康軒四下');
    expect(screen.getByTestId('subject-tab-mandarin')).toHaveTextContent('翰林四下');
    expect(loadActiveSemesterId()).toBe('g4s2');

    // 切換至 4下自然分頁：驗證 U1–U2 雙欄繪本大卡
    fireEvent.click(screen.getByTestId('subject-tab-science'));
    expect(screen.getByTestId('lobby-unit-card-g4s2_science_u1')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-unit-card-g4s2_science_u2')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-cover-img-g4s2_science_u1')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-cover-img-g4s2_science_u2')).toBeInTheDocument();

    // 切換至 4下社會分頁：驗證 U1–U2 雙欄繪本大卡
    fireEvent.click(screen.getByTestId('subject-tab-social'));
    expect(screen.getByTestId('lobby-unit-card-g4s2_social_u1')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-unit-card-g4s2_social_u2')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-cover-img-g4s2_social_u1')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-cover-img-g4s2_social_u2')).toBeInTheDocument();

    // 切換至 4下英語分頁：驗證 U1–U2 雙欄繪本大卡
    fireEvent.click(screen.getByTestId('subject-tab-english'));
    expect(screen.getByTestId('lobby-unit-card-g4s2_english_u1')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-unit-card-g4s2_english_u2')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-cover-img-g4s2_english_u1')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-cover-img-g4s2_english_u2')).toBeInTheDocument();

    // 切換至 4下國語分頁：驗證 3×2 滿編 L1–L6 六卡大廳
    fireEvent.click(screen.getByTestId('subject-tab-mandarin'));
    expect(screen.getByTestId('lobby-unit-card-mandarin-4b-l01')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-unit-card-mandarin-4b-l02')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-unit-card-mandarin-4b-l03')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-unit-card-mandarin-4b-l04')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-unit-card-mandarin-4b-l05')).toBeInTheDocument();
    expect(screen.getByTestId('lobby-unit-card-mandarin-4b-l06')).toBeInTheDocument();

    // 3. 於 4下 狀態開啟《家長小筆記》：頂部標示「目前學期：四下新學期」，提供數學／自然／社會／英語／國語五科切換
    const parentBtn = screen.getByRole('button', { name: /家長小筆記/ });
    fireEvent.pointerDown(parentBtn);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.pointerUp(parentBtn);

    expect(screen.getByTestId('parent-notes-drawer')).toHaveAttribute('data-semester-id', 'g4s2');
    expect(screen.getByTestId('parent-drawer-semester-badge')).toHaveTextContent(
      '目前學期：四下新學期'
    );
    expect(screen.getByTestId('parent-subject-tab-math')).toHaveTextContent('康軒四下數學');
    expect(screen.getByTestId('parent-subject-tab-science')).toHaveTextContent('南一四下自然');
    expect(screen.getByTestId('parent-subject-tab-social')).toHaveTextContent('康軒四下社會');
    expect(screen.getByTestId('parent-subject-tab-english')).toHaveTextContent('康軒四下英語');
    expect(screen.getByTestId('parent-subject-tab-mandarin')).toHaveTextContent('翰林四下國語');
    expect(screen.getByTestId('parent-g4s2-misconception-stats')).toHaveTextContent('四下國語（翰林）');
    expect(screen.getByTestId('parent-tab-mandarin-4b-l01')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-mandarin-4b-l06')).toBeInTheDocument();

    // 切換至英語分頁確認 U1–U2 與 10 句親子陪聊建議
    fireEvent.click(screen.getByTestId('parent-subject-tab-english'));
    expect(screen.getByTestId('parent-g4s2-misconception-stats')).toHaveTextContent('四下英語（康軒）');
    expect(screen.getByTestId('parent-tab-g4s2_english_u1')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-g4s2_english_u2')).toBeInTheDocument();

    // 切換至社會分頁確認 U1–U2 與親子陪聊建議
    fireEvent.click(screen.getByTestId('parent-subject-tab-social'));
    expect(screen.getByTestId('parent-g4s2-misconception-stats')).toHaveTextContent('四下社會（康軒）');
    expect(screen.getByTestId('parent-tab-g4s2_social_u1')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-g4s2_social_u2')).toBeInTheDocument();

    // 切換至自然分頁確認 U1–U2 與親子陪聊建議
    fireEvent.click(screen.getByTestId('parent-subject-tab-science'));
    expect(screen.getByTestId('parent-g4s2-misconception-stats')).toHaveTextContent('四下自然（南一）');
    expect(screen.getByTestId('parent-tab-g4s2_science_u1')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-g4s2_science_u2')).toBeInTheDocument();

    // 切換至數學分頁確認 U1–U5
    fireEvent.click(screen.getByTestId('parent-subject-tab-math'));
    expect(screen.getByTestId('parent-g4s2-misconception-stats')).toHaveTextContent('四下數學（康軒）');
    expect(screen.getByTestId('parent-tab-g4s2_math_u1')).toBeInTheDocument();
    expect(screen.getByTestId('parent-tab-g4s2_math_u5')).toBeInTheDocument();
    expect(screen.getByTestId('parent-feynman-taught')).toHaveTextContent('已教懂 0 ∕ 22');
    expect(screen.getByTestId('parent-mock-exam-subjects')).toHaveTextContent('已練科目 0 ∕ 0');
    expect(screen.getByTestId('parent-mock-exam-attempts')).toHaveTextContent('累計完考 0 卷');

    fireEvent.click(screen.getByRole('button', { name: '關閉家長小筆記' }));

    // 4. 點擊「4上期末」切回四上
    fireEvent.click(screen.getByTestId('semester-tab-g4s1'));

    expect(screen.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s1');
    expect(screen.getByTestId('multi-unit-lobby')).toBeInTheDocument();
    expect(screen.getByTestId('multi-unit-lobby')).toHaveTextContent('1 ∕ 90');
    expect(loadActiveSemesterId()).toBe('g4s1');

    // 於 4上期末 開啟《家長小筆記》：顯示「目前學期：四上期末」與完整四上統計
    const parentBtnBack = screen.getByRole('button', { name: /家長小筆記/ });
    fireEvent.pointerDown(parentBtnBack);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.pointerUp(parentBtnBack);

    expect(screen.getByTestId('parent-notes-drawer')).toHaveAttribute('data-semester-id', 'g4s1');
    expect(screen.getByTestId('parent-drawer-semester-badge')).toHaveTextContent(
      '目前學期：四上期末'
    );
    expect(screen.getByTestId('parent-feynman-taught')).toHaveTextContent('已教懂 1 ∕ 22');
    expect(screen.getByTestId('parent-mock-exam-subjects')).toHaveTextContent('已練科目 1 ∕ 5');

    // 5. 全程驗證 6 個既有 legacy localStorage 鍵一字未改
    for (const key of LEGACY_G4S1_STORAGE_KEYS) {
      expect(window.localStorage.getItem(key), `${key} 不應在切換學期過程被更動`).toBe(
        legacySnapshot[key]
      );
    }

    // 亦驗證各引擎 store 讀取 g4s2 仍為乾淨空狀態
    expect(getMasteredAtlasCount(loadVisualAtlasStore(undefined, 'g4s2'), 'g4s2')).toBe(0);
    expect(getTaughtFeynmanCount(loadFeynmanStore(undefined, 'g4s2'), 'g4s2')).toBe(0);
    expect(getCompletedMockExamSubjectCount(loadMockExamStore(undefined, 'g4s2'), 'g4s2')).toBe(0);
  });

  it('直連既有資源網址（#/unit/<id>、#/atlas/<id>、#/feynman/<id>）與四下深連結（數學／自然／社會／英語／國語）自動對齊所屬學期', () => {
    // 即使使用者先前停留在 g4s2，透過分享連結直連四上單元／圖鑑／費曼皆自動對齊為 g4s1
    saveActiveSemesterId('g4s2');
    window.location.hash = '#/unit/math-4a-unit09';
    const { unmount } = render(<App />);

    expect(screen.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s1');
    expect(loadActiveSemesterId()).toBe('g4s1');
    unmount();

    // 直連四下數學 U1 深連結自動對齊為 g4s2
    saveActiveSemesterId('g4s1');
    window.location.hash = '#/unit/g4s2_math_u1';
    const g4s2Render = render(<App />);
    expect(screen.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    expect(screen.getByTestId('g4s2-u1-hub-root')).toBeInTheDocument();
    expect(loadActiveSemesterId()).toBe('g4s2');
    g4s2Render.unmount();

    // 直連四下自然 U1／U2 深連結自動對齊為 g4s2
    saveActiveSemesterId('g4s1');
    window.location.hash = '#/unit/g4s2_science_u1';
    const g4s2Sci1Render = render(<App />);
    expect(screen.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    expect(screen.getByTestId('g4s2-sci-u1-hub-root')).toBeInTheDocument();
    expect(loadActiveSemesterId()).toBe('g4s2');
    g4s2Sci1Render.unmount();

    saveActiveSemesterId('g4s1');
    window.location.hash = '#/unit/g4s2_science_u2';
    const g4s2Sci2Render = render(<App />);
    expect(screen.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    expect(screen.getByTestId('g4s2-sci-u2-hub-root')).toBeInTheDocument();
    expect(loadActiveSemesterId()).toBe('g4s2');
    g4s2Sci2Render.unmount();

    // 直連四下社會 U1／U2 深連結自動對齊為 g4s2
    saveActiveSemesterId('g4s1');
    window.location.hash = '#/unit/g4s2_social_u1';
    const g4s2Soc1Render = render(<App />);
    expect(screen.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    expect(screen.getByTestId('g4s2-soc-u1-hub-root')).toBeInTheDocument();
    expect(loadActiveSemesterId()).toBe('g4s2');
    g4s2Soc1Render.unmount();

    saveActiveSemesterId('g4s1');
    window.location.hash = '#/unit/g4s2_social_u2';
    const g4s2Soc2Render = render(<App />);
    expect(screen.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    expect(screen.getByTestId('g4s2-soc-u2-hub-root')).toBeInTheDocument();
    expect(loadActiveSemesterId()).toBe('g4s2');
    g4s2Soc2Render.unmount();

    // 直連四下英語 U1／U2 深連結自動對齊為 g4s2
    saveActiveSemesterId('g4s1');
    window.location.hash = '#/unit/g4s2_english_u1';
    const g4s2Eng1Render = render(<App />);
    expect(screen.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    expect(screen.getByTestId('g4s2-eng-u1-hub-root')).toBeInTheDocument();
    expect(loadActiveSemesterId()).toBe('g4s2');
    g4s2Eng1Render.unmount();

    saveActiveSemesterId('g4s1');
    window.location.hash = '#/unit/g4s2_english_u2';
    const g4s2Eng2Render = render(<App />);
    expect(screen.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    expect(screen.getByTestId('g4s2-eng-u2-hub-root')).toBeInTheDocument();
    expect(loadActiveSemesterId()).toBe('g4s2');
    g4s2Eng2Render.unmount();

    // 直連四下國語 L1 深連結自動對齊為 g4s2
    saveActiveSemesterId('g4s1');
    window.location.hash = '#/unit/mandarin-4b-l01';
    const g4s2MdRender = render(<App />);
    expect(screen.getByTestId('home-page-root')).toHaveAttribute('data-active-semester', 'g4s2');
    expect(screen.getByTestId('md-4b-l01-hub-root')).toBeInTheDocument();
    expect(loadActiveSemesterId()).toBe('g4s2');
    g4s2MdRender.unmount();

    // 直連四上圖鑑
    saveActiveSemesterId('g4s2');
    window.location.hash = '#/atlas/social-u3-oldstreet';
    const atlasRender = render(<App />);
    expect(screen.getByTestId('visual-atlas-stage')).toBeInTheDocument();
    expect(loadActiveSemesterId()).toBe('g4s1');
    atlasRender.unmount();

    // 直連四上費曼特訓題
    saveActiveSemesterId('g4s2');
    window.location.hash = '#/feynman/math-u9-fraction-denom';
    const feynmanRender = render(<App />);
    expect(screen.getByTestId('feynman-stage')).toBeInTheDocument();
    expect(loadActiveSemesterId()).toBe('g4s1');
    feynmanRender.unmount();

    // 直連四下費曼特訓題自動對齊為 g4s2
    saveActiveSemesterId('g4s1');
    window.location.hash = '#/feynman/feyn_g4s2_english_phonics';
    const g4s2FeynmanRender = render(<App />);
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute(
      'data-lesson-id',
      'feyn_g4s2_english_phonics'
    );
    expect(loadActiveSemesterId()).toBe('g4s2');
    g4s2FeynmanRender.unmount();
  });

  it('g4s2 每單元紀錄最近 10 筆錯題迷思標籤，於 ParentNotesDrawer 顯示四下五科（數學、自然、社會、英語、國語）弱點統計與親子提醒', async () => {
    vi.useFakeTimers();
    const { recordStageMistake } = await import('../../src/storage/progressStorage');

    let g4s2Store = createEmptyStore();
    const tags = [
      'hundreds_not_shifted',
      'trailing_zero_missed_new_zero',
      'zero_div_remainder_unrestored',
      'zero_div_remainder_unrestored',
      'remainder_gte_divisor',
      'hundreds_not_shifted',
      'inverse_relation_error',
      'two_step_operation_error',
      'zero_div_remainder_unrestored',
      'quotient_off_by_one',
      'trailing_zero_extra_zero',
      'hundreds_not_shifted',
    ];
    tags.forEach((tag, idx) => {
      g4s2Store = recordStageMistake(
        g4s2Store,
        'g4s2_math_u1',
        'stage-4',
        tag,
        `2026-12-27T00:00:${String(idx).padStart(2, '0')}Z`
      );
    });
    // 寫入四下自然 U1 與 U2 錯題標籤確認自然雙單元對照與隔離
    const { G4S2_SCIENCE_U1_MISCONCEPTION_TAGS } = await import('../../src/units/g4s2-science-u1');
    const { G4S2_SCIENCE_U2_MISCONCEPTION_TAGS } = await import('../../src/units/g4s2-science-u2');
    const sciU1Tag = 'sci4b_u1_sunk_still_has_buoyancy' as const;
    const sciU2Tag = 'sci4b_u2_metamorphosis_pupa' as const;
    g4s2Store = recordStageMistake(
      g4s2Store,
      'g4s2_science_u1',
      'stage-3',
      sciU1Tag,
      '2026-12-27T00:30:00Z'
    );
    g4s2Store = recordStageMistake(
      g4s2Store,
      'g4s2_science_u2',
      'stage-2',
      sciU2Tag,
      '2026-12-27T00:45:00Z'
    );
    // 寫入四下社會 U1 與 U2 錯題標籤確認社會雙單元對照與隔離
    const { G4S2_SOCIAL_U1_MISCONCEPTION_TAGS } = await import('../../src/units/g4s2-social-u1');
    const { G4S2_SOCIAL_U2_MISCONCEPTION_TAGS } = await import('../../src/units/g4s2-social-u2');
    const socU1Tag = 'soc4b_u1_handcraft_vs_factory' as const;
    const socU2Tag = 'soc4b_u2_migration_direction' as const;
    g4s2Store = recordStageMistake(
      g4s2Store,
      'g4s2_social_u1',
      'stage-2',
      socU1Tag,
      '2026-12-27T00:50:00Z'
    );
    g4s2Store = recordStageMistake(
      g4s2Store,
      'g4s2_social_u2',
      'stage-2',
      socU2Tag,
      '2026-12-27T00:55:00Z'
    );
    // 寫入四下英語 U1 與 U2 錯題標籤確認英語雙單元對照與隔離
    const { G4S2_ENGLISH_U1_MISCONCEPTION_TAGS } = await import('../../src/units/g4s2-english-u1');
    const { G4S2_ENGLISH_U2_MISCONCEPTION_TAGS } = await import('../../src/units/g4s2-english-u2');
    const engU1Tag = 'eng4b_u1_missing_in_the' as const;
    const engU2Tag = 'eng4b_u2_ving_drop_e' as const;
    g4s2Store = recordStageMistake(
      g4s2Store,
      'g4s2_english_u1',
      'stage-4',
      engU1Tag,
      '2026-12-27T00:57:00Z'
    );
    g4s2Store = recordStageMistake(
      g4s2Store,
      'g4s2_english_u2',
      'stage-2',
      engU2Tag,
      '2026-12-27T00:58:00Z'
    );
    // 同時寫入四下國語 L6 錯題標籤確認五科皆有對照與隔離
    const { MANDARIN_4B_L06_MISCONCEPTION_TAGS } = await import('../../src/units/mandarin-4b-l06');
    const l06FirstTag = 'l06_s1_similar_char' as const;
    g4s2Store = recordStageMistake(
      g4s2Store,
      'mandarin-4b-l06',
      'stage-1',
      l06FirstTag,
      '2026-12-27T01:00:00Z'
    );
    saveProgressStore(g4s2Store, window.localStorage, 'g4s2');

    // 確認僅保留最近 10 筆，且完全不污染 g4s1
    const loadedG4s2 = loadProgressStore(window.localStorage, 'g4s2');
    expect(loadedG4s2.units['g4s2_math_u1']?.recentMisconceptionTags).toHaveLength(10);
    expect(loadProgressStore(window.localStorage, 'g4s1').units['g4s2_math_u1']).toBeUndefined();
    expect(loadProgressStore(window.localStorage, 'g4s1').units['g4s2_science_u1']).toBeUndefined();
    expect(loadProgressStore(window.localStorage, 'g4s1').units['g4s2_science_u2']).toBeUndefined();
    expect(loadProgressStore(window.localStorage, 'g4s1').units['g4s2_social_u1']).toBeUndefined();
    expect(loadProgressStore(window.localStorage, 'g4s1').units['g4s2_social_u2']).toBeUndefined();
    expect(loadProgressStore(window.localStorage, 'g4s1').units['g4s2_english_u1']).toBeUndefined();
    expect(loadProgressStore(window.localStorage, 'g4s1').units['g4s2_english_u2']).toBeUndefined();
    expect(loadProgressStore(window.localStorage, 'g4s1').units['mandarin-4b-l06']).toBeUndefined();

    saveActiveSemesterId('g4s2');
    render(<App />);

    const parentBtn = screen.getByRole('button', { name: /家長小筆記/ });
    fireEvent.pointerDown(parentBtn);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    fireEvent.pointerUp(parentBtn);

    expect(screen.getByTestId('parent-g4s2-misconception-stats')).toHaveTextContent('最近 10 ∕ 10 筆');
    expect(screen.getByTestId('parent-g4s2-tag-zero_div_remainder_unrestored')).toHaveTextContent(
      '尾零除法餘數忘記補回 0'
    );
    expect(screen.getByTestId('parent-g4s2-tag-zero_div_remainder_unrestored')).toHaveTextContent(
      '觸發 3 次'
    );
    expect(screen.getByTestId('parent-g4s2-tag-hundreds_not_shifted')).toHaveTextContent(
      '直式乘法百位未左移兩格'
    );

    // 切換至四下自然 U1 與 U2 檢核自然迷思標籤
    fireEvent.click(screen.getByTestId('parent-subject-tab-science'));
    expect(screen.getByTestId('parent-g4s2-misconception-stats')).toHaveTextContent('四下自然（南一）');
    expect(screen.getByTestId(`parent-g4s2-tag-${sciU1Tag}`)).toHaveTextContent(
      G4S2_SCIENCE_U1_MISCONCEPTION_TAGS[sciU1Tag].label
    );
    fireEvent.click(screen.getByTestId('parent-tab-g4s2_science_u2'));
    expect(screen.getByTestId(`parent-g4s2-tag-${sciU2Tag}`)).toHaveTextContent(
      G4S2_SCIENCE_U2_MISCONCEPTION_TAGS[sciU2Tag].label
    );

    // 切換至四下社會 U1 與 U2 檢核社會迷思標籤
    fireEvent.click(screen.getByTestId('parent-subject-tab-social'));
    expect(screen.getByTestId('parent-g4s2-misconception-stats')).toHaveTextContent('四下社會（康軒）');
    expect(screen.getByTestId(`parent-g4s2-tag-${socU1Tag}`)).toHaveTextContent(
      G4S2_SOCIAL_U1_MISCONCEPTION_TAGS[socU1Tag].label
    );
    fireEvent.click(screen.getByTestId('parent-tab-g4s2_social_u2'));
    expect(screen.getByTestId(`parent-g4s2-tag-${socU2Tag}`)).toHaveTextContent(
      G4S2_SOCIAL_U2_MISCONCEPTION_TAGS[socU2Tag].label
    );

    // 切換至四下英語 U1 與 U2 檢核英語迷思標籤與 10 句親子陪聊
    fireEvent.click(screen.getByTestId('parent-subject-tab-english'));
    expect(screen.getByTestId('parent-g4s2-misconception-stats')).toHaveTextContent('四下英語（康軒）');
    expect(screen.getByTestId(`parent-g4s2-tag-${engU1Tag}`)).toHaveTextContent(
      G4S2_ENGLISH_U1_MISCONCEPTION_TAGS[engU1Tag].label
    );
    fireEvent.click(screen.getByTestId('parent-tab-g4s2_english_u2'));
    expect(screen.getByTestId(`parent-g4s2-tag-${engU2Tag}`)).toHaveTextContent(
      G4S2_ENGLISH_U2_MISCONCEPTION_TAGS[engU2Tag].label
    );

    // 切換至四下國語 L6 檢核國語迷思標籤
    fireEvent.click(screen.getByTestId('parent-subject-tab-mandarin'));
    fireEvent.click(screen.getByTestId('parent-tab-mandarin-4b-l06'));
    expect(screen.getByTestId('parent-g4s2-misconception-stats')).toHaveTextContent('四下國語（翰林）');
    expect(screen.getByTestId(`parent-g4s2-tag-${l06FirstTag}`)).toHaveTextContent(
      MANDARIN_4B_L06_MISCONCEPTION_TAGS[l06FirstTag].label
    );
  });
});
