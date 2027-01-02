import fs from 'node:fs';
import path from 'node:path';
import { compressToUint8Array } from 'lz-string';
import { describe, expect, it } from 'vitest';
import {
  createEmptyVisualAtlasStore,
  loadVisualAtlasStore,
  markVisualAtlasMastered,
  saveVisualAtlasStore,
  VISUAL_ATLAS_STORAGE_KEY,
} from '../../src/components/atlas/visualAtlasEngine';
import {
  createEmptyFeynmanStore,
  FEYNMAN_STORAGE_KEY,
  loadFeynmanStore,
  markFeynmanParentStamped,
  markFeynmanTaught,
  saveFeynmanStore,
} from '../../src/components/feynman/feynmanEngine';
import {
  createEmptyMockExamStore,
  loadMockExamStore,
  MOCK_EXAM_STORAGE_KEY,
  saveMockExamStore,
  type MockExamStore,
} from '../../src/components/mock-exam/mockExamEngine';
import {
  applySyncPayload,
  collectSyncPayload,
  computeCrc32Hex,
  decodeSyncCode,
  ENGLISH_SPEED_PREF_KEY,
  exportSyncCode,
  exportSyncJson,
  getSyncWhitelistKeys,
  hasSyncUndoBackup,
  importSyncCode,
  importSyncJson,
  inspectSyncCode,
  inspectSyncJson,
  isWhitelistedSyncKey,
  SYNC_CODE_PREFIX,
  UNDO_BACKUP_SESSION_KEY,
  undoLastSyncImport,
  type StorageLike,
} from '../../src/core/progressSync';
import {
  ACTIVE_SEMESTER_STORAGE_KEY,
  getSemesterStorageKey,
  loadActiveSemesterId,
  saveActiveSemesterId,
  SEMESTER_PACKS,
} from '../../src/core/semesterPacks';
import {
  createEmptyStore,
  loadProgressStore,
  PROGRESS_STORAGE_KEY,
  recordStageComplete,
  recordStageEnter,
  recordStageMistake,
  saveProgressStore,
} from '../../src/storage/progressStorage';
import { RECENT_DECKS_STORAGE_KEY } from '../../src/utils/antiRepeatDeck';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike & {
  dump: () => Record<string, string>;
} {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key: string) => (map.has(key) ? map.get(key)! : null),
    setItem: (key: string, value: string) => {
      map.set(key, String(value));
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
    dump: () => Object.fromEntries(map.entries()),
  };
}

function forgeSyncCodeFromRawObject(rawObj: unknown): string {
  const json = JSON.stringify(rawObj);
  const bytes = compressToUint8Array(json);
  const b64 = Buffer.from(bytes)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  const checksum = computeCrc32Hex(`${SYNC_CODE_PREFIX}.${b64}`);
  return `${SYNC_CODE_PREFIX}.${checksum}.${b64}`;
}

describe('progressSync 免帳號跨裝置進度同步引擎測試', () => {
  it('純邏輯零 React、零語音依賴，且動態白名單涵蓋全學期並嚴格排除 recent_decks', () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), 'src/core/progressSync.ts'), 'utf-8');
    expect(src).not.toMatch(/from\s+['"]react['"]/);
    expect(src).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|\benglishSpeech\b|SpeakButton/i);

    const whitelist = getSyncWhitelistKeys();
    expect(whitelist).toContain(ACTIVE_SEMESTER_STORAGE_KEY);
    expect(whitelist).toContain(ENGLISH_SPEED_PREF_KEY);

    for (const pack of SEMESTER_PACKS) {
      expect(whitelist).toContain(getSemesterStorageKey(pack.id, PROGRESS_STORAGE_KEY));
      expect(whitelist).toContain(getSemesterStorageKey(pack.id, VISUAL_ATLAS_STORAGE_KEY));
      expect(whitelist).toContain(getSemesterStorageKey(pack.id, FEYNMAN_STORAGE_KEY));
      expect(whitelist).toContain(getSemesterStorageKey(pack.id, MOCK_EXAM_STORAGE_KEY));

      const recentKey = getSemesterStorageKey(pack.id, RECENT_DECKS_STORAGE_KEY);
      expect(whitelist).not.toContain(recentKey);
      expect(isWhitelistedSyncKey(recentKey)).toBe(false);
    }

    expect(isWhitelistedSyncKey('evil_key')).toBe(false);
    expect(isWhitelistedSyncKey('__proto__')).toBe(false);
  });

  it('全學期（g4s1 ＋ g4s2 ＋ 全域偏好）完整 Round-Trip、自動忽略空白換行，且嚴格排除 recent_decks', () => {
    const deviceA = createMemoryStorage();

    // g4s1 主線、圖鑑、費曼、模擬考
    let g4s1Progress = createEmptyStore();
    g4s1Progress = recordStageEnter(g4s1Progress, 'math-4a-unit09', 'stage-1', '2026-03-01T10:00:00.000Z');
    g4s1Progress = recordStageComplete(g4s1Progress, 'math-4a-unit09', 'stage-1', '2026-03-01T10:05:00.000Z');
    g4s1Progress = recordStageMistake(
      g4s1Progress,
      'math-4a-unit09',
      'stage-3',
      'borrow_as_10',
      '2026-03-01T10:06:00.000Z'
    );
    saveProgressStore(g4s1Progress, deviceA, 'g4s1');

    let g4s1Atlas = createEmptyVisualAtlasStore();
    g4s1Atlas = markVisualAtlasMastered(g4s1Atlas, 'math-geo-number', 2, '2026-03-01T11:00:00.000Z');
    saveVisualAtlasStore(g4s1Atlas, deviceA, 'g4s1');

    let g4s1Feynman = createEmptyFeynmanStore();
    g4s1Feynman = markFeynmanTaught(g4s1Feynman, 'man-l07-notice-vs-insight', '2026-03-01T12:00:00.000Z');
    g4s1Feynman = markFeynmanParentStamped(g4s1Feynman, 'man-l09-script-stage', '2026-03-01T12:30:00.000Z');
    saveFeynmanStore(g4s1Feynman, deviceA, 'g4s1');

    const g4s1Mock: MockExamStore = {
      ...createEmptyMockExamStore(),
      subjects: {
        math: {
          subject: 'math',
          attemptsCount: 2,
          bestCorrectCount: 7,
          lastCorrectCount: 7,
          lastTotalQuestions: 8,
          lastElapsedSeconds: 210,
          lastCompletedAt: '2026-03-01T13:00:00.000Z',
          lastWeakestUnitId: 'math-4a-unit09',
          lastWeakestUnitLabel: '分數',
          lastRecommendedFeynmanId: null,
          lastRecommendedAtlasId: null,
          lastUnitSummaries: [],
        },
      },
    };
    saveMockExamStore(g4s1Mock, deviceA, 'g4s1');

    // g4s2 主線進度（含最近錯題迷思標籤）
    let g4s2Progress = createEmptyStore();
    g4s2Progress = recordStageComplete(g4s2Progress, 'g4s2_math_u1', 'stage-1', '2026-03-02T09:00:00.000Z');
    g4s2Progress = recordStageComplete(g4s2Progress, 'mandarin-4b-l01', 'stage-2', '2026-03-02T09:15:00.000Z');
    g4s2Progress = recordStageMistake(
      g4s2Progress,
      'g4s2_math_u1',
      'stage-2',
      'hundreds_not_shifted',
      '2026-03-02T09:20:00.000Z'
    );
    saveProgressStore(g4s2Progress, deviceA, 'g4s2');

    // 全域偏好
    saveActiveSemesterId('g4s2', deviceA);
    deviceA.setItem(ENGLISH_SPEED_PREF_KEY, 'slow');

    // 刻意塞入 recent_decks 與陌生鍵，驗證匯出必排除
    deviceA.setItem(RECENT_DECKS_STORAGE_KEY, JSON.stringify({ schemaVersion: 1, decks: { d: { seenIds: ['a'], lastRoundIds: ['a'] } } }));
    deviceA.setItem(`g4s2_${RECENT_DECKS_STORAGE_KEY}`, JSON.stringify({ schemaVersion: 1, decks: {} }));
    deviceA.setItem('unrelated_third_party_key', 'should_not_export');

    const payload = collectSyncPayload(deviceA, '2026-03-02T10:00:00.000Z');
    expect(payload.keys[RECENT_DECKS_STORAGE_KEY]).toBeUndefined();
    expect(payload.keys[`g4s2_${RECENT_DECKS_STORAGE_KEY}`]).toBeUndefined();
    expect(payload.keys['unrelated_third_party_key']).toBeUndefined();
    expect(payload.keys[ENGLISH_SPEED_PREF_KEY]).toBe('slow');

    const code = exportSyncCode(deviceA, '2026-03-02T10:00:00.000Z');
    expect(code).toMatch(/^G4SYNC1\.[0-9a-f]{8}\.[A-Za-z0-9_-]+$/);

    // 模擬 LINE 複製貼上加入前後空白與多行換行
    const wrappedCode = `  \n  ${code.slice(0, 28)}\n  ${code.slice(28, 72)}\r\n${code.slice(72)} \n `;
    const inspection = inspectSyncCode(wrappedCode);
    expect(inspection.ok).toBe(true);
    if (!inspection.ok) return;

    expect(inspection.preview.exportedAt).toBe('2026-03-02T10:00:00.000Z');
    expect(inspection.preview.totalBadges).toBe(3); // g4s1: 1 + g4s2: 2
    expect(inspection.preview.totalAtlasMastered).toBe(1);
    expect(inspection.preview.totalFeynmanTaught).toBe(2);
    expect(inspection.preview.totalFeynmanStamped).toBe(1);
    expect(inspection.preview.totalMockExamAttempts).toBe(2);
    expect(inspection.preview.activeSemesterId).toBe('g4s2');
    expect(inspection.preview.englishSpeechSpeed).toBe('slow');

    const semG4s1 = inspection.preview.semesters.find((s) => s.semesterId === 'g4s1');
    const semG4s2 = inspection.preview.semesters.find((s) => s.semesterId === 'g4s2');
    expect(semG4s1?.badgesCount).toBe(1);
    expect(semG4s2?.badgesCount).toBe(2);

    // 匯入至全新裝置 B
    const deviceB = createMemoryStorage();
    const sessionB = createMemoryStorage();
    const imported = importSyncCode(wrappedCode, {
      mode: 'merge',
      storage: deviceB,
      sessionStorage: sessionB,
      notify: false,
    });
    expect(imported.ok).toBe(true);

    expect(loadProgressStore(deviceB, 'g4s1').units['math-4a-unit09'].stages['stage-1'].badgeUnlocked).toBe(true);
    expect(loadProgressStore(deviceB, 'g4s1').units['math-4a-unit09'].stages['stage-3'].totalMistakes).toBe(1);
    expect(loadProgressStore(deviceB, 'g4s2').units['g4s2_math_u1'].stages['stage-1'].badgeUnlocked).toBe(true);
    expect(loadProgressStore(deviceB, 'g4s2').units['mandarin-4b-l01'].stages['stage-2'].badgeUnlocked).toBe(true);
    expect(loadVisualAtlasStore(deviceB, 'g4s1').atlases['math-geo-number']?.mastered).toBe(true);
    expect(loadFeynmanStore(deviceB, 'g4s1').lessons['man-l09-script-stage']?.parentStamped).toBe(true);
    expect(loadMockExamStore(deviceB, 'g4s1').subjects.math?.bestCorrectCount).toBe(7);
    expect(loadActiveSemesterId(deviceB)).toBe('g4s2');
    expect(deviceB.getItem(ENGLISH_SPEED_PREF_KEY)).toBe('slow');
    expect(deviceB.getItem(RECENT_DECKS_STORAGE_KEY)).toBeNull();

    // 驗證 .json 雙軌備份 Round-Trip
    const jsonBackup = exportSyncJson(deviceA, '2026-03-02T10:00:00.000Z');
    const jsonInspect = inspectSyncJson(jsonBackup);
    expect(jsonInspect.ok).toBe(true);
    const deviceC = createMemoryStorage();
    const jsonImport = importSyncJson(jsonBackup, {
      mode: 'replace',
      storage: deviceC,
      sessionStorage: createMemoryStorage(),
      notify: false,
    });
    expect(jsonImport.ok).toBe(true);
    expect(loadProgressStore(deviceC, 'g4s2').units['g4s2_math_u1'].stages['stage-1'].badgeUnlocked).toBe(true);
  });

  it('Checksum 竄改、截斷字串、亂碼與非白名單鍵注入一律嚴格阻擋且絕不碰觸本機 localStorage', () => {
    const localDevice = createMemoryStorage();
    const localSession = createMemoryStorage();
    let initial = createEmptyStore();
    initial = recordStageComplete(initial, 'math-4a-unit09', 'stage-1', '2026-03-01T08:00:00.000Z');
    saveProgressStore(initial, localDevice, 'g4s1');
    const beforeSnapshot = localDevice.dump();

    const validCode = exportSyncCode(localDevice, '2026-03-01T09:00:00.000Z');
    const parts = validCode.split('.');

    // 1. 竄改內容最後 1 字元（Checksum 不符）
    const flippedChar = parts[2].endsWith('A') ? 'B' : 'A';
    const tamperedBodyCode = `${parts[0]}.${parts[1]}.${parts[2].slice(0, -1)}${flippedChar}`;
    const res1 = importSyncCode(tamperedBodyCode, {
      mode: 'replace',
      storage: localDevice,
      sessionStorage: localSession,
      notify: false,
    });
    expect(res1.ok).toBe(false);
    if (!res1.ok) expect(res1.errorCode).toBe('CHECKSUM_MISMATCH');

    // 2. 竄改 Checksum 本身
    const badChecksum = parts[1].startsWith('0') ? `1${parts[1].slice(1)}` : `0${parts[1].slice(1)}`;
    const res2 = decodeSyncCode(`${parts[0]}.${badChecksum}.${parts[2]}`);
    expect(res2.ok).toBe(false);
    if (!res2.ok) expect(res2.errorCode).toBe('CHECKSUM_MISMATCH');

    // 3. 截斷字串與亂碼
    expect(importSyncCode(validCode.slice(0, 20), { mode: 'merge', storage: localDevice, sessionStorage: localSession, notify: false }).ok).toBe(false);
    expect(importSyncCode('not-a-sync-code!!!', { mode: 'merge', storage: localDevice, sessionStorage: localSession, notify: false }).ok).toBe(false);
    expect(importSyncCode('   \n  ', { mode: 'merge', storage: localDevice, sessionStorage: localSession, notify: false }).ok).toBe(false);

    // 4. 偽造合法 Checksum 但夾帶非白名單陌生鍵與 recent_decks（防注入）
    const injectedCode = forgeSyncCodeFromRawObject({
      v: 1,
      app: 'g4-math-lab',
      exportedAt: '2026-03-01T09:00:00.000Z',
      keys: {
        evil_injected_key: '{"hacked":true}',
      },
    });
    const resInjected = importSyncCode(injectedCode, {
      mode: 'merge',
      storage: localDevice,
      sessionStorage: localSession,
      notify: false,
    });
    expect(resInjected.ok).toBe(false);
    if (!resInjected.ok) expect(resInjected.errorCode).toBe('DISALLOWED_KEY');

    const recentDeckInjectedCode = forgeSyncCodeFromRawObject({
      v: 1,
      app: 'g4-math-lab',
      exportedAt: '2026-03-01T09:00:00.000Z',
      keys: {
        [RECENT_DECKS_STORAGE_KEY]: JSON.stringify({ schemaVersion: 1, decks: {} }),
      },
    });
    const resRecent = importSyncCode(recentDeckInjectedCode, {
      mode: 'merge',
      storage: localDevice,
      sessionStorage: localSession,
      notify: false,
    });
    expect(resRecent.ok).toBe(false);
    if (!resRecent.ok) expect(resRecent.errorCode).toBe('DISALLOWED_KEY');

    // 5. 偽造錯誤 app / 錯誤版本 / 損毀鍵值 JSON
    const wrongAppCode = forgeSyncCodeFromRawObject({
      v: 1,
      app: 'other-app',
      exportedAt: '2026-03-01T09:00:00.000Z',
      keys: {},
    });
    expect(decodeSyncCode(wrongAppCode).ok).toBe(false);

    const brokenValueCode = forgeSyncCodeFromRawObject({
      v: 1,
      app: 'g4-math-lab',
      exportedAt: '2026-03-01T09:00:00.000Z',
      keys: {
        [PROGRESS_STORAGE_KEY]: '{not-valid-json',
      },
    });
    expect(decodeSyncCode(brokenValueCode).ok).toBe(false);

    // 6. .json 注入陌生鍵亦同樣阻擋
    const badJson = JSON.stringify({
      v: 1,
      app: 'g4-math-lab',
      exportedAt: '2026-03-01T09:00:00.000Z',
      keys: { unknown_key: '{}' },
    });
    expect(importSyncJson(badJson, { mode: 'replace', storage: localDevice, sessionStorage: localSession, notify: false }).ok).toBe(false);

    // 確認所有失敗操作均 100% 未碰觸本機 localStorage，也未建立還原備份
    expect(localDevice.dump()).toEqual(beforeSnapshot);
    expect(hasSyncUndoBackup(localSession)).toBe(false);
  });

  it('智慧合併（merge）嚴格聯集不掉徽章：A 有 U1 ＋ B 有 U2 ➔ 雙邊徽章、圖鑑、費曼、模擬考與迷思紀錄皆完整保留', () => {
    const deviceA = createMemoryStorage();
    const sessionA = createMemoryStorage();

    // 裝置 A：有 math-4a-unit09 stage-1 徽章、g4s2_math_u1 stage-1 徽章、圖鑑 math-u9（bestAttempts=3）、費曼 L07 taught、模擬考 math(score 6)
    let progA1 = createEmptyStore();
    progA1 = recordStageComplete(progA1, 'math-4a-unit09', 'stage-1', '2026-03-05T10:00:00.000Z');
    progA1 = recordStageMistake(progA1, 'math-4a-unit09', 'stage-2', 'compare_mismatch', '2026-03-05T10:01:00.000Z');
    saveProgressStore(progA1, deviceA, 'g4s1');

    let progA2 = createEmptyStore();
    progA2 = recordStageComplete(progA2, 'g4s2_math_u1', 'stage-1', '2026-03-05T10:02:00.000Z');
    for (let i = 1; i <= 6; i++) {
      progA2 = recordStageMistake(
        progA2,
        'g4s2_math_u1',
        'stage-2',
        `tag_a_${i}`,
        `2026-03-05T10:0${i}:00.000Z`
      );
    }
    saveProgressStore(progA2, deviceA, 'g4s2');

    let atlasA = createEmptyVisualAtlasStore();
    atlasA = markVisualAtlasMastered(atlasA, 'math-geo-number', 3, '2026-03-05T10:00:00.000Z');
    saveVisualAtlasStore(atlasA, deviceA, 'g4s1');

    let feynmanA = createEmptyFeynmanStore();
    feynmanA = markFeynmanTaught(feynmanA, 'man-l07-notice-vs-insight', '2026-03-05T10:00:00.000Z');
    saveFeynmanStore(feynmanA, deviceA, 'g4s1');

    const mockA: MockExamStore = {
      ...createEmptyMockExamStore(),
      subjects: {
        math: {
          subject: 'math',
          attemptsCount: 1,
          bestCorrectCount: 6,
          lastCorrectCount: 6,
          lastTotalQuestions: 8,
          lastElapsedSeconds: 240,
          lastCompletedAt: '2026-03-05T10:00:00.000Z',
          lastWeakestUnitId: 'math-4a-unit09',
          lastWeakestUnitLabel: '分數',
          lastRecommendedFeynmanId: null,
          lastRecommendedAtlasId: null,
          lastUnitSummaries: [],
        },
      },
    };
    saveMockExamStore(mockA, deviceA, 'g4s1');

    // 裝置 B：math-4a-unit09 stage-1 還是未過關（較舊進度！），但多了 math-4a-unit06 stage-1 徽章、g4s2_math_u2 stage-1 徽章、圖鑑 math-u9（更佳 bestAttempts=1）＋ science-u3、費曼 L07 已蓋章＋L08 taught、模擬考 math(score 8 較新)＋science
    const deviceB = createMemoryStorage();
    let progB1 = createEmptyStore();
    progB1 = recordStageEnter(progB1, 'math-4a-unit09', 'stage-1', '2026-03-04T09:00:00.000Z');
    progB1 = recordStageComplete(progB1, 'math-4a-unit06', 'stage-1', '2026-03-06T09:00:00.000Z');
    saveProgressStore(progB1, deviceB, 'g4s1');

    let progB2 = createEmptyStore();
    progB2 = recordStageComplete(progB2, 'g4s2_math_u2', 'stage-1', '2026-03-06T09:10:00.000Z');
    for (let i = 1; i <= 6; i++) {
      progB2 = recordStageMistake(
        progB2,
        'g4s2_math_u1',
        'stage-2',
        `tag_b_${i}`,
        `2026-03-06T10:0${i}:00.000Z`
      );
    }
    saveProgressStore(progB2, deviceB, 'g4s2');

    let atlasB = createEmptyVisualAtlasStore();
    atlasB = markVisualAtlasMastered(atlasB, 'math-geo-number', 1, '2026-03-06T10:00:00.000Z');
    atlasB = markVisualAtlasMastered(atlasB, 'science-u3-light-energy', 2, '2026-03-06T10:05:00.000Z');
    saveVisualAtlasStore(atlasB, deviceB, 'g4s1');

    let feynmanB = createEmptyFeynmanStore();
    feynmanB = markFeynmanParentStamped(feynmanB, 'man-l07-notice-vs-insight', '2026-03-06T11:00:00.000Z');
    feynmanB = markFeynmanTaught(feynmanB, 'man-l08-flashback', '2026-03-06T11:05:00.000Z');
    saveFeynmanStore(feynmanB, deviceB, 'g4s1');

    const mockB: MockExamStore = {
      ...createEmptyMockExamStore(),
      subjects: {
        math: {
          subject: 'math',
          attemptsCount: 2,
          bestCorrectCount: 8,
          lastCorrectCount: 8,
          lastTotalQuestions: 8,
          lastElapsedSeconds: 180,
          lastCompletedAt: '2026-03-06T12:00:00.000Z',
          lastWeakestUnitId: null,
          lastWeakestUnitLabel: null,
          lastRecommendedFeynmanId: null,
          lastRecommendedAtlasId: null,
          lastUnitSummaries: [],
        },
        science: {
          subject: 'science',
          attemptsCount: 1,
          bestCorrectCount: 7,
          lastCorrectCount: 7,
          lastTotalQuestions: 8,
          lastElapsedSeconds: 195,
          lastCompletedAt: '2026-03-06T12:15:00.000Z',
          lastWeakestUnitId: null,
          lastWeakestUnitLabel: null,
          lastRecommendedFeynmanId: null,
          lastRecommendedAtlasId: null,
          lastUnitSummaries: [],
        },
      },
    };
    saveMockExamStore(mockB, deviceB, 'g4s1');

    const codeB = exportSyncCode(deviceB, '2026-03-06T13:00:00.000Z');
    const mergedRes = importSyncCode(codeB, {
      mode: 'merge',
      storage: deviceA,
      sessionStorage: sessionA,
      notify: false,
    });
    expect(mergedRes.ok).toBe(true);

    // 驗證 g4s1 主線雙邊聯集零掉章
    const mergedG4s1 = loadProgressStore(deviceA, 'g4s1');
    expect(mergedG4s1.units['math-4a-unit09'].stages['stage-1'].status).toBe('completed');
    expect(mergedG4s1.units['math-4a-unit09'].stages['stage-1'].badgeUnlocked).toBe(true);
    expect(mergedG4s1.units['math-4a-unit09'].stages['stage-2'].totalMistakes).toBe(1);
    expect(mergedG4s1.units['math-4a-unit06'].stages['stage-1'].status).toBe('completed');
    expect(mergedG4s1.units['math-4a-unit06'].stages['stage-1'].badgeUnlocked).toBe(true);

    // 驗證 g4s2 主線聯集與 recentMisconceptionTags 去重＋上限 10 筆（保留最新）
    const mergedG4s2 = loadProgressStore(deviceA, 'g4s2');
    expect(mergedG4s2.units['g4s2_math_u1'].stages['stage-1'].badgeUnlocked).toBe(true);
    expect(mergedG4s2.units['g4s2_math_u2'].stages['stage-1'].badgeUnlocked).toBe(true);
    const recentTags = mergedG4s2.units['g4s2_math_u1'].recentMisconceptionTags ?? [];
    expect(recentTags).toHaveLength(10);
    expect(recentTags[recentTags.length - 1].tag).toBe('tag_b_6');

    // 驗證圖鑑聯集與最佳嘗試次數取最小
    const mergedAtlas = loadVisualAtlasStore(deviceA, 'g4s1');
    expect(mergedAtlas.atlases['math-geo-number']?.mastered).toBe(true);
    expect(mergedAtlas.atlases['math-geo-number']?.bestAttempts).toBe(1);
    expect(mergedAtlas.atlases['science-u3-light-energy']?.mastered).toBe(true);

    // 驗證費曼聯集與蓋章升級
    const mergedFeynman = loadFeynmanStore(deviceA, 'g4s1');
    expect(mergedFeynman.lessons['man-l07-notice-vs-insight']?.taught).toBe(true);
    expect(mergedFeynman.lessons['man-l07-notice-vs-insight']?.parentStamped).toBe(true);
    expect(mergedFeynman.lessons['man-l08-flashback']?.taught).toBe(true);

    // 驗證模擬考聯集、最高分保留與最新時間戳覆寫診斷
    const mergedMock = loadMockExamStore(deviceA, 'g4s1');
    expect(mergedMock.subjects.math?.bestCorrectCount).toBe(8);
    expect(mergedMock.subjects.math?.lastCompletedAt).toBe('2026-03-06T12:00:00.000Z');
    expect(mergedMock.subjects.science?.bestCorrectCount).toBe(7);

    // 驗證冪等性：重複匯入同一組同步碼不會膨脹次數
    const snapAfterFirst = deviceA.dump();
    importSyncCode(codeB, {
      mode: 'merge',
      storage: deviceA,
      sessionStorage: sessionA,
      notify: false,
    });
    expect(deviceA.dump()).toEqual(snapAfterFirst);
  });

  it('完整覆蓋（replace）與 sessionStorage 單次還原保險（Undo）可精準復原匯入前狀態且不汙染 localStorage', () => {
    const localDevice = createMemoryStorage();
    const localSession = createMemoryStorage();

    // 匯入前狀態：僅有 unit09 徽章＋recent_decks
    let beforeProg = createEmptyStore();
    beforeProg = recordStageComplete(beforeProg, 'math-4a-unit09', 'stage-1', '2026-03-01T08:00:00.000Z');
    saveProgressStore(beforeProg, localDevice, 'g4s1');
    localDevice.setItem(RECENT_DECKS_STORAGE_KEY, '{"schemaVersion":1,"decks":{"keep":true}}');
    const exactBeforeDump = localDevice.dump();

    // 準備另一台裝置（僅有 unit06 徽章與 g4s2 徽章）
    const otherDevice = createMemoryStorage();
    let otherG4s1 = createEmptyStore();
    otherG4s1 = recordStageComplete(otherG4s1, 'math-4a-unit06', 'stage-1', '2026-03-07T08:00:00.000Z');
    saveProgressStore(otherG4s1, otherDevice, 'g4s1');
    let otherG4s2 = createEmptyStore();
    otherG4s2 = recordStageComplete(otherG4s2, 'g4s2_math_u1', 'stage-1', '2026-03-07T08:05:00.000Z');
    saveProgressStore(otherG4s2, otherDevice, 'g4s2');

    const payload = collectSyncPayload(otherDevice, '2026-03-07T09:00:00.000Z');
    const replaced = applySyncPayload(payload, {
      mode: 'replace',
      storage: localDevice,
      sessionStorage: localSession,
      notify: false,
    });
    expect(replaced.ok).toBe(true);
    if (!replaced.ok) return;
    expect(replaced.undoAvailable).toBe(true);

    // 確認完整覆蓋生效、recent_decks 未被刪除、Undo 快照僅存於 sessionStorage 不汙染 localStorage
    expect(loadProgressStore(localDevice, 'g4s1').units['math-4a-unit06']?.stages['stage-1']?.badgeUnlocked).toBe(true);
    expect(loadProgressStore(localDevice, 'g4s1').units['math-4a-unit09']).toBeUndefined();
    expect(loadProgressStore(localDevice, 'g4s2').units['g4s2_math_u1']?.stages['stage-1']?.badgeUnlocked).toBe(true);
    expect(localDevice.getItem(RECENT_DECKS_STORAGE_KEY)).toBe('{"schemaVersion":1,"decks":{"keep":true}}');
    expect(localDevice.getItem(UNDO_BACKUP_SESSION_KEY)).toBeNull();
    expect(hasSyncUndoBackup(localSession)).toBe(true);

    // 執行單次還原保險
    const undoRes = undoLastSyncImport({
      storage: localDevice,
      sessionStorage: localSession,
      notify: false,
    });
    expect(undoRes.ok).toBe(true);

    // 驗證 100% 精準復原至匯入前狀態（包含刪除原本不存在的 g4s2 鍵）
    expect(localDevice.dump()).toEqual(exactBeforeDump);
    expect(hasSyncUndoBackup(localSession)).toBe(false);

    // 單次還原後再次呼叫安全回傳 ok: false
    const secondUndo = undoLastSyncImport({
      storage: localDevice,
      sessionStorage: localSession,
      notify: false,
    });
    expect(secondUndo.ok).toBe(false);
  });

  it('g4s2 星狐費曼 22 堂進度可獨立匯出、預覽、智慧合併與單次還原，且絕不污染 g4s1 費曼紀錄', () => {
    const deviceA = createMemoryStorage();
    const sessionA = createMemoryStorage();

    // 裝置 A：g4s1 有舊紀錄（math-u6-congruent 已蓋章），g4s2 有數學 U1 已教懂＋自然 U1 已蓋章
    let g4s1FeynmanA = createEmptyFeynmanStore();
    g4s1FeynmanA = markFeynmanParentStamped(g4s1FeynmanA, 'math-u6-congruent', '2026-03-01T10:00:00.000Z');
    saveFeynmanStore(g4s1FeynmanA, deviceA, 'g4s1');

    let g4s2FeynmanA = createEmptyFeynmanStore();
    g4s2FeynmanA = markFeynmanTaught(g4s2FeynmanA, 'feyn_g4s2_math_u1_mul', '2026-04-01T10:00:00.000Z');
    g4s2FeynmanA = markFeynmanParentStamped(g4s2FeynmanA, 'feyn_g4s2_science_u1_force', '2026-04-01T10:30:00.000Z');
    saveFeynmanStore(g4s2FeynmanA, deviceA, 'g4s2');

    const g4s1BeforeRaw = deviceA.getItem(FEYNMAN_STORAGE_KEY);
    const g4s2Key = getSemesterStorageKey('g4s2', FEYNMAN_STORAGE_KEY);
    expect(g4s2Key).toBe('g4s2_g4_math_lab_feynman_v1');
    expect(deviceA.getItem(g4s2Key)).toContain('feyn_g4s2_math_u1_mul');

    // 匯出同步碼並預覽確認 g4s2 費曼計數正確
    const codeA = exportSyncCode(deviceA, '2026-04-01T11:00:00.000Z');
    const inspectA = inspectSyncCode(codeA);
    expect(inspectA.ok).toBe(true);
    if (!inspectA.ok) return;
    const semG4s1A = inspectA.preview.semesters.find((s) => s.semesterId === 'g4s1');
    const semG4s2A = inspectA.preview.semesters.find((s) => s.semesterId === 'g4s2');
    expect(semG4s1A?.feynmanTaughtCount).toBe(1);
    expect(semG4s1A?.feynmanStampedCount).toBe(1);
    expect(semG4s2A?.feynmanTaughtCount).toBe(2);
    expect(semG4s2A?.feynmanStampedCount).toBe(1);
    expect(inspectA.preview.totalFeynmanTaught).toBe(3);
    expect(inspectA.preview.totalFeynmanStamped).toBe(2);

    // 裝置 B：g4s2 數學 U1 已升級為口說蓋章 ＋ 新增英語 Phonics 與國語 L1 紀錄（未碰 g4s1）
    const deviceB = createMemoryStorage();
    let g4s2FeynmanB = createEmptyFeynmanStore();
    g4s2FeynmanB = markFeynmanParentStamped(g4s2FeynmanB, 'feyn_g4s2_math_u1_mul', '2026-04-02T09:00:00.000Z');
    g4s2FeynmanB = markFeynmanTaught(g4s2FeynmanB, 'feyn_g4s2_english_phonics', '2026-04-02T09:10:00.000Z');
    g4s2FeynmanB = markFeynmanParentStamped(g4s2FeynmanB, 'feyn_g4s2_mandarin_l1', '2026-04-02T09:20:00.000Z');
    saveFeynmanStore(g4s2FeynmanB, deviceB, 'g4s2');

    const snapshotBeforeMerge = deviceA.dump();
    const codeB = exportSyncCode(deviceB, '2026-04-02T10:00:00.000Z');

    // 智慧合併 B 進 A：g4s2 取聯集並升級蓋章，g4s1 原封不動
    const merged = importSyncCode(codeB, {
      mode: 'merge',
      storage: deviceA,
      sessionStorage: sessionA,
      notify: false,
    });
    expect(merged.ok).toBe(true);

    const mergedG4s2 = loadFeynmanStore(deviceA, 'g4s2');
    expect(mergedG4s2.lessons['feyn_g4s2_math_u1_mul']?.parentStamped).toBe(true);
    expect(mergedG4s2.lessons['feyn_g4s2_science_u1_force']?.parentStamped).toBe(true);
    expect(mergedG4s2.lessons['feyn_g4s2_english_phonics']?.taught).toBe(true);
    expect(mergedG4s2.lessons['feyn_g4s2_english_phonics']?.parentStamped).toBe(false);
    expect(mergedG4s2.lessons['feyn_g4s2_mandarin_l1']?.parentStamped).toBe(true);

    // 嚴格驗證 g4s1 費曼鍵零污染
    expect(deviceA.getItem(FEYNMAN_STORAGE_KEY)).toBe(g4s1BeforeRaw);
    const loadedG4s1 = loadFeynmanStore(deviceA, 'g4s1');
    expect(Object.keys(loadedG4s1.lessons)).toEqual(['math-u6-congruent']);

    // 單次還原保險可精準回復合併前狀態
    const undone = undoLastSyncImport({
      storage: deviceA,
      sessionStorage: sessionA,
      notify: false,
    });
    expect(undone.ok).toBe(true);
    expect(deviceA.dump()).toEqual(snapshotBeforeMerge);
  });
});
