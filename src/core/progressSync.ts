/**
 * 免帳號跨裝置進度同步引擎（純 TypeScript，零 React、零語音依賴）
 *
 * - 透過 SEMESTER_PACKS 與 getSemesterStorageKey 動態收集全學期白名單進度鍵，絕不硬寫學期或更動既有鍵名
 * - 同步範圍：主線進度（progress）、圖像記憶圖鑑（visual_atlas）、星狐費曼（feynman）、期末模擬考（mock_exam）、
 *   目前學期偏好（active_semester）與英語手動發音語速偏好（english_speech_speed）
 * - 刻意排除防膩抽題暫存牌庫（g4_math_lab_recent_decks_v1）以縮短同步碼長度
 * - 格式：G4SYNC1.<8位Hex CRC32校驗碼>.<URL安全Base64URL壓縮字串>
 * - 支援匯入前預覽、智慧合併（聯集不掉徽章）、完整覆蓋、sessionStorage 單次還原保險與 .json 雙軌備份
 */

import { compressToUint8Array, decompressFromUint8Array } from 'lz-string';
import {
  VISUAL_ATLAS_SCHEMA_VERSION,
  VISUAL_ATLAS_STORAGE_KEY,
  type VisualAtlasProgressEntry,
  type VisualAtlasStore,
} from '../components/atlas/visualAtlasEngine';
import {
  FEYNMAN_SCHEMA_VERSION,
  FEYNMAN_STORAGE_KEY,
  type FeynmanProgressEntry,
  type FeynmanStore,
} from '../components/feynman/feynmanEngine';
import {
  MOCK_EXAM_SCHEMA_VERSION,
  MOCK_EXAM_STORAGE_KEY,
  type MockExamStore,
  type SubjectMockExamHistory,
} from '../components/mock-exam/mockExamEngine';
import {
  MAX_RECENT_MISCONCEPTION_TAGS,
  PROGRESS_STORAGE_KEY,
} from '../storage/progressStorage';
import type {
  LabProgressStore,
  RecentMisconceptionEntry,
  StageProgressRecord,
  StageStatus,
  UnitProgressRecord,
} from '../types/progress';
import {
  ACTIVE_SEMESTER_STORAGE_KEY,
  GLOBAL_SHARED_STORAGE_KEYS,
  SEMESTER_PACKS,
  getSemesterStorageKey,
  isSemesterId,
  type SemesterId,
} from './semesterPacks';

export const SYNC_CODE_PREFIX = 'G4SYNC1' as const;
export const SYNC_PAYLOAD_VERSION = 1 as const;
export const SYNC_APP_ID = 'g4-math-lab' as const;
export const UNDO_BACKUP_SESSION_KEY = 'g4_math_lab_sync_undo_backup_v1' as const;
export const PROGRESS_SYNC_UPDATED_EVENT = 'g4-math-lab:progress-sync-updated' as const;

export const ENGLISH_SPEED_PREF_KEY = GLOBAL_SHARED_STORAGE_KEYS[0];

export const SYNC_PER_SEMESTER_BASE_KEYS = [
  PROGRESS_STORAGE_KEY,
  VISUAL_ATLAS_STORAGE_KEY,
  FEYNMAN_STORAGE_KEY,
  MOCK_EXAM_STORAGE_KEY,
] as const;

export const SYNC_EXCLUDED_BASE_KEYS = ['g4_math_lab_recent_decks_v1'] as const;

export type SyncMode = 'merge' | 'replace';

export type SyncKeyKind =
  | 'active_semester'
  | 'english_speech_speed'
  | 'progress'
  | 'visual_atlas'
  | 'feynman'
  | 'mock_exam';

export interface SyncKeyDescriptor {
  key: string;
  kind: SyncKeyKind;
  semesterId: SemesterId | null;
}

export interface SyncPayloadV1 {
  v: 1;
  app: 'g4-math-lab';
  exportedAt: string;
  keys: Record<string, string>;
}

export interface SemesterSyncPreview {
  semesterId: SemesterId;
  label: string;
  shortLabel: string;
  badgesCount: number;
  startedStagesCount: number;
  atlasMasteredCount: number;
  feynmanTaughtCount: number;
  feynmanStampedCount: number;
  mockExamSubjectsCount: number;
  mockExamAttemptsCount: number;
}

export interface SyncPreviewSummary {
  exportedAt: string;
  keyCount: number;
  semesters: SemesterSyncPreview[];
  totalBadges: number;
  totalAtlasMastered: number;
  totalFeynmanTaught: number;
  totalFeynmanStamped: number;
  totalMockExamAttempts: number;
  activeSemesterId: SemesterId | null;
  englishSpeechSpeed: 'normal' | 'slow' | null;
}

export type SyncErrorCode =
  | 'EMPTY_INPUT'
  | 'INVALID_FORMAT'
  | 'CHECKSUM_MISMATCH'
  | 'DECOMPRESS_FAILED'
  | 'INVALID_JSON'
  | 'INVALID_SCHEMA'
  | 'DISALLOWED_KEY'
  | 'INVALID_VALUE'
  | 'STORAGE_UNAVAILABLE';

export type SyncDecodeResult =
  | {
      ok: true;
      payload: SyncPayloadV1;
    }
  | {
      ok: false;
      errorCode: SyncErrorCode;
      errorMessage: string;
    };

export type SyncInspectionResult =
  | {
      ok: true;
      source: 'code' | 'json';
      payload: SyncPayloadV1;
      preview: SyncPreviewSummary;
    }
  | {
      ok: false;
      errorCode: SyncErrorCode;
      errorMessage: string;
    };

export type SyncImportResult =
  | {
      ok: true;
      mode: SyncMode;
      appliedKeysCount: number;
      preview: SyncPreviewSummary;
      undoAvailable: boolean;
    }
  | {
      ok: false;
      errorCode: SyncErrorCode;
      errorMessage: string;
    };

export interface UndoBackupMeta {
  savedAt: string;
  mode: SyncMode;
}

interface StoredUndoBackup {
  v: 1;
  savedAt: string;
  mode: SyncMode;
  keys: Record<string, string | null>;
}

export type SyncUndoResult =
  | {
      ok: true;
      restoredKeysCount: number;
      previousSavedAt: string;
    }
  | {
      ok: false;
      errorMessage: string;
    };

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const FORBIDDEN_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasOwn(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

/** 依 SEMESTER_PACKS 與 getSemesterStorageKey 動態建立全學期白名單儲存鍵描述表 */
export function getSyncWhitelistDescriptors(): SyncKeyDescriptor[] {
  const descriptors: SyncKeyDescriptor[] = [];
  const seen = new Set<string>();

  const pushUnique = (desc: SyncKeyDescriptor) => {
    if (!seen.has(desc.key)) {
      seen.add(desc.key);
      descriptors.push(desc);
    }
  };

  pushUnique({
    key: ACTIVE_SEMESTER_STORAGE_KEY,
    kind: 'active_semester',
    semesterId: null,
  });

  for (const globalKey of GLOBAL_SHARED_STORAGE_KEYS) {
    pushUnique({
      key: globalKey,
      kind: 'english_speech_speed',
      semesterId: null,
    });
  }

  for (const pack of SEMESTER_PACKS) {
    pushUnique({
      key: getSemesterStorageKey(pack.id, PROGRESS_STORAGE_KEY),
      kind: 'progress',
      semesterId: pack.id,
    });
    pushUnique({
      key: getSemesterStorageKey(pack.id, VISUAL_ATLAS_STORAGE_KEY),
      kind: 'visual_atlas',
      semesterId: pack.id,
    });
    pushUnique({
      key: getSemesterStorageKey(pack.id, FEYNMAN_STORAGE_KEY),
      kind: 'feynman',
      semesterId: pack.id,
    });
    pushUnique({
      key: getSemesterStorageKey(pack.id, MOCK_EXAM_STORAGE_KEY),
      kind: 'mock_exam',
      semesterId: pack.id,
    });
  }

  return descriptors;
}

/** 動態取得所有允許同步之白名單 localStorage 鍵名（自動排除 recent_decks） */
export function getSyncWhitelistKeys(): string[] {
  return getSyncWhitelistDescriptors().map((d) => d.key);
}

function buildWhitelistMap(): Map<string, SyncKeyDescriptor> {
  const map = new Map<string, SyncKeyDescriptor>();
  for (const desc of getSyncWhitelistDescriptors()) {
    map.set(desc.key, desc);
  }
  return map;
}

/** 檢查鍵名是否屬於合法同步白名單 */
export function isWhitelistedSyncKey(key: string): boolean {
  if (FORBIDDEN_OBJECT_KEYS.has(key)) return false;
  return buildWhitelistMap().has(key);
}

/** CRC32 查表（IEEE 802.3 多項式 0xEDB88320） */
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

/** 計算 UTF-8 字串之 8 位小寫 Hex CRC32 校驗碼 */
export function computeCrc32Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

const BASE64URL_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const BASE64URL_LOOKUP = (() => {
  const table = new Int16Array(128).fill(-1);
  for (let i = 0; i < BASE64URL_CHARS.length; i++) {
    table[BASE64URL_CHARS.charCodeAt(i)] = i;
  }
  return table;
})();

function uint8ArrayToBase64Url(bytes: Uint8Array): string {
  let out = '';
  let i = 0;
  while (i < bytes.length) {
    const b0 = bytes[i++];
    const hasB1 = i < bytes.length;
    const b1 = hasB1 ? bytes[i++] : 0;
    const hasB2 = i < bytes.length;
    const b2 = hasB2 ? bytes[i++] : 0;

    const triple = (b0 << 16) | (b1 << 8) | b2;
    out += BASE64URL_CHARS[(triple >>> 18) & 0x3f];
    out += BASE64URL_CHARS[(triple >>> 12) & 0x3f];
    if (hasB1) {
      out += BASE64URL_CHARS[(triple >>> 6) & 0x3f];
    }
    if (hasB2) {
      out += BASE64URL_CHARS[triple & 0x3f];
    }
  }
  return out;
}

function base64UrlToUint8Array(encoded: string): Uint8Array | null {
  const len = encoded.length;
  if (len === 0 || len % 4 === 1) return null;

  const byteLength = (len * 3) >>> 2;
  const out = new Uint8Array(byteLength);
  let outIdx = 0;
  let i = 0;

  while (i < len) {
    const c0 = encoded.charCodeAt(i++);
    const c1 = encoded.charCodeAt(i++);
    if (c0 >= 128 || c1 >= 128) return null;
    const v0 = BASE64URL_LOOKUP[c0];
    const v1 = BASE64URL_LOOKUP[c1];
    if (v0 < 0 || v1 < 0) return null;

    const has2 = i < len;
    const c2 = has2 ? encoded.charCodeAt(i++) : 0;
    const v2 = has2 ? (c2 < 128 ? BASE64URL_LOOKUP[c2] : -1) : 0;
    if (has2 && v2 < 0) return null;

    const has3 = i < len;
    const c3 = has3 ? encoded.charCodeAt(i++) : 0;
    const v3 = has3 ? (c3 < 128 ? BASE64URL_LOOKUP[c3] : -1) : 0;
    if (has3 && v3 < 0) return null;

    const triple = (v0 << 18) | (v1 << 12) | (v2 << 6) | v3;
    out[outIdx++] = (triple >>> 16) & 0xff;
    if (has2 && outIdx < byteLength) {
      out[outIdx++] = (triple >>> 8) & 0xff;
    }
    if (has3 && outIdx < byteLength) {
      out[outIdx++] = triple & 0xff;
    }
  }

  return out;
}

function resolveLocalStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function resolveSessionStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/** 驗證單一白名單鍵值內容之合法性 */
function validateWhitelistedValue(kind: SyncKeyKind, rawValue: unknown): boolean {
  if (typeof rawValue !== 'string') return false;

  if (kind === 'english_speech_speed') {
    return rawValue === 'normal' || rawValue === 'slow';
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawValue);
  } catch {
    return false;
  }

  if (kind === 'active_semester') {
    if (isSemesterId(parsed)) return true;
    if (!isPlainObject(parsed)) return false;
    const sv = parsed.schemaVersion;
    return (sv === undefined || sv === 1) && isSemesterId(parsed.activeSemesterId);
  }

  if (!isPlainObject(parsed)) return false;

  if (kind === 'progress') {
    if (parsed.schemaVersion !== 1 || !isPlainObject(parsed.units)) return false;
    for (const [unitId, unitVal] of Object.entries(parsed.units)) {
      if (FORBIDDEN_OBJECT_KEYS.has(unitId)) return false;
      if (!isPlainObject(unitVal) || !isPlainObject(unitVal.stages)) return false;
    }
    return true;
  }

  if (kind === 'visual_atlas') {
    return parsed.schemaVersion === VISUAL_ATLAS_SCHEMA_VERSION && isPlainObject(parsed.atlases);
  }

  if (kind === 'feynman') {
    return parsed.schemaVersion === FEYNMAN_SCHEMA_VERSION && isPlainObject(parsed.lessons);
  }

  if (kind === 'mock_exam') {
    return parsed.schemaVersion === MOCK_EXAM_SCHEMA_VERSION && isPlainObject(parsed.subjects);
  }

  return false;
}

/** 嚴格驗證 SyncPayloadV1 結構、版本、應用識別碼、白名單鍵名與各鍵值合法性 */
export function validateSyncPayload(candidate: unknown): SyncDecodeResult {
  if (!isPlainObject(candidate)) {
    return {
      ok: false,
      errorCode: 'INVALID_SCHEMA',
      errorMessage: '同步資料結構無效，本機進度未被更動。',
    };
  }

  if (candidate.v !== SYNC_PAYLOAD_VERSION) {
    return {
      ok: false,
      errorCode: 'INVALID_SCHEMA',
      errorMessage: '同步碼版本不相容，請確認是否為最新版星狐學習館匯出。',
    };
  }

  if (candidate.app !== SYNC_APP_ID) {
    return {
      ok: false,
      errorCode: 'INVALID_SCHEMA',
      errorMessage: '這份同步資料不屬於星狐互動學習館（g4-math-lab）。',
    };
  }

  if (typeof candidate.exportedAt !== 'string' || candidate.exportedAt.trim().length === 0) {
    return {
      ok: false,
      errorCode: 'INVALID_SCHEMA',
      errorMessage: '同步資料缺少匯出時間欄位，無法匯入。',
    };
  }

  if (!isPlainObject(candidate.keys)) {
    return {
      ok: false,
      errorCode: 'INVALID_SCHEMA',
      errorMessage: '同步資料缺少進度鍵值表，無法匯入。',
    };
  }

  const whitelistMap = buildWhitelistMap();
  const cleanKeys: Record<string, string> = {};

  for (const key of Object.keys(candidate.keys)) {
    const desc = whitelistMap.get(key);
    if (!desc || FORBIDDEN_OBJECT_KEYS.has(key)) {
      return {
        ok: false,
        errorCode: 'DISALLOWED_KEY',
        errorMessage: `偵測到未授權的儲存鍵「${key}」，已阻擋匯入以保護本機資料。`,
      };
    }

    const rawValue = candidate.keys[key];
    if (!validateWhitelistedValue(desc.kind, rawValue)) {
      return {
        ok: false,
        errorCode: 'INVALID_VALUE',
        errorMessage: `同步資料中的「${key}」格式異常或已損毀，已取消匯入。`,
      };
    }

    cleanKeys[key] = rawValue as string;
  }

  return {
    ok: true,
    payload: {
      v: SYNC_PAYLOAD_VERSION,
      app: SYNC_APP_ID,
      exportedAt: candidate.exportedAt,
      keys: cleanKeys,
    },
  };
}

/** 自 localStorage 動態收集所有白名單進度並組裝為 SyncPayloadV1（刻意排除 recent_decks） */
export function collectSyncPayload(
  storage?: StorageLike | null,
  nowIso: string = new Date().toISOString()
): SyncPayloadV1 {
  const target = resolveLocalStorage(storage);
  const keys: Record<string, string> = {};

  if (target) {
    for (const desc of getSyncWhitelistDescriptors()) {
      try {
        const raw = target.getItem(desc.key);
        if (raw !== null && validateWhitelistedValue(desc.kind, raw)) {
          keys[desc.key] = raw;
        }
      } catch {
        // 單鍵讀取異常時略過，不影響其他進度匯出
      }
    }
  }

  return {
    v: SYNC_PAYLOAD_VERSION,
    app: SYNC_APP_ID,
    exportedAt: nowIso,
    keys,
  };
}

/** 將已驗證之 SyncPayloadV1 壓縮並附加 8 碼 CRC32 校驗碼，輸出 G4SYNC1.<checksum>.<body> */
export function encodeSyncPayload(payload: SyncPayloadV1): string {
  const validated = validateSyncPayload(payload);
  if (!validated.ok) {
    throw new Error(validated.errorMessage);
  }
  const json = JSON.stringify(validated.payload);
  const compressed = compressToUint8Array(json);
  const body = uint8ArrayToBase64Url(compressed);
  const checksum = computeCrc32Hex(`${SYNC_CODE_PREFIX}.${body}`);
  return `${SYNC_CODE_PREFIX}.${checksum}.${body}`;
}

/** 匯出目前裝置的全學期同步碼 */
export function exportSyncCode(
  storage?: StorageLike | null,
  nowIso: string = new Date().toISOString()
): string {
  const payload = collectSyncPayload(storage, nowIso);
  return encodeSyncPayload(payload);
}

/** 匯出目前裝置的全學期 .json 備份檔字串 */
export function exportSyncJson(
  storage?: StorageLike | null,
  nowIso: string = new Date().toISOString()
): string {
  const payload = collectSyncPayload(storage, nowIso);
  return JSON.stringify(payload, null, 2);
}

/** 解碼同步碼（自動忽略前後與段中空白換行、嚴格檢核 Checksum、版本與白名單） */
export function decodeSyncCode(rawCode: string): SyncDecodeResult {
  const compact = rawCode.replace(/\s+/g, '');
  if (!compact) {
    return {
      ok: false,
      errorCode: 'EMPTY_INPUT',
      errorMessage: '請先貼上同步碼。',
    };
  }

  const parts = compact.split('.');
  if (parts.length !== 3) {
    return {
      ok: false,
      errorCode: 'INVALID_FORMAT',
      errorMessage: '同步碼格式不正確，請確認已完整複製整段 G4SYNC1 開頭字串。',
    };
  }

  const [prefix, checksumHex, body] = parts;
  if (prefix !== SYNC_CODE_PREFIX) {
    return {
      ok: false,
      errorCode: 'INVALID_FORMAT',
      errorMessage: '同步碼前綴不符，開頭必須為 G4SYNC1。',
    };
  }

  if (!/^[0-9a-fA-F]{8}$/.test(checksumHex) || !/^[A-Za-z0-9_-]+$/.test(body)) {
    return {
      ok: false,
      errorCode: 'INVALID_FORMAT',
      errorMessage: '同步碼包含無效字元或校驗碼長度異常，請重新完整複製。',
    };
  }

  const expectedChecksum = computeCrc32Hex(`${SYNC_CODE_PREFIX}.${body}`);
  if (checksumHex.toLowerCase() !== expectedChecksum) {
    return {
      ok: false,
      errorCode: 'CHECKSUM_MISMATCH',
      errorMessage: '同步碼校驗失敗（可能少複製一段或誤改字元），本機進度未被更動。',
    };
  }

  const bytes = base64UrlToUint8Array(body);
  if (!bytes) {
    return {
      ok: false,
      errorCode: 'DECOMPRESS_FAILED',
      errorMessage: '同步碼編碼損毀，無法解碼。',
    };
  }

  let jsonText: string | null = null;
  try {
    jsonText = decompressFromUint8Array(bytes);
  } catch {
    jsonText = null;
  }

  if (!jsonText) {
    return {
      ok: false,
      errorCode: 'DECOMPRESS_FAILED',
      errorMessage: '同步碼解壓縮失敗，本機進度未被更動。',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return {
      ok: false,
      errorCode: 'INVALID_JSON',
      errorMessage: '同步碼內容 JSON 解析失敗，本機進度未被更動。',
    };
  }

  return validateSyncPayload(parsed);
}

/** 解析並驗證 .json 備份檔文字 */
export function decodeSyncJson(rawJson: string): SyncDecodeResult {
  const trimmed = rawJson.trim();
  if (!trimmed) {
    return {
      ok: false,
      errorCode: 'EMPTY_INPUT',
      errorMessage: '備份檔內容為空，無法匯入。',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      errorCode: 'INVALID_JSON',
      errorMessage: '備份檔不是有效的 JSON 格式，請確認選擇正確的星狐學習館備份檔。',
    };
  }

  return validateSyncPayload(parsed);
}

function summarizePayload(payload: SyncPayloadV1): SyncPreviewSummary {
  const semesters: SemesterSyncPreview[] = [];
  let totalBadges = 0;
  let totalAtlasMastered = 0;
  let totalFeynmanTaught = 0;
  let totalFeynmanStamped = 0;
  let totalMockExamAttempts = 0;

  for (const pack of SEMESTER_PACKS) {
    const progressKey = getSemesterStorageKey(pack.id, PROGRESS_STORAGE_KEY);
    const atlasKey = getSemesterStorageKey(pack.id, VISUAL_ATLAS_STORAGE_KEY);
    const feynmanKey = getSemesterStorageKey(pack.id, FEYNMAN_STORAGE_KEY);
    const mockExamKey = getSemesterStorageKey(pack.id, MOCK_EXAM_STORAGE_KEY);

    let badgesCount = 0;
    let startedStagesCount = 0;
    if (hasOwn(payload.keys, progressKey)) {
      const parsed = JSON.parse(payload.keys[progressKey]) as LabProgressStore;
      for (const unitRec of Object.values(parsed.units ?? {})) {
        if (!unitRec || !isPlainObject(unitRec.stages)) continue;
        for (const stageRec of Object.values(unitRec.stages)) {
          if (!isPlainObject(stageRec)) continue;
          if (stageRec.badgeUnlocked === true || stageRec.status === 'completed') {
            badgesCount += 1;
          }
          if (stageRec.status === 'in_progress' || stageRec.status === 'completed') {
            startedStagesCount += 1;
          }
        }
      }
    }

    let atlasMasteredCount = 0;
    if (hasOwn(payload.keys, atlasKey)) {
      const parsed = JSON.parse(payload.keys[atlasKey]) as VisualAtlasStore;
      for (const entry of Object.values(parsed.atlases ?? {})) {
        if (entry && entry.mastered === true) {
          atlasMasteredCount += 1;
        }
      }
    }

    let feynmanTaughtCount = 0;
    let feynmanStampedCount = 0;
    if (hasOwn(payload.keys, feynmanKey)) {
      const parsed = JSON.parse(payload.keys[feynmanKey]) as FeynmanStore;
      for (const entry of Object.values(parsed.lessons ?? {})) {
        if (!entry) continue;
        if (entry.taught === true || entry.parentStamped === true) {
          feynmanTaughtCount += 1;
        }
        if (entry.parentStamped === true) {
          feynmanStampedCount += 1;
        }
      }
    }

    let mockExamSubjectsCount = 0;
    let mockExamAttemptsCount = 0;
    if (hasOwn(payload.keys, mockExamKey)) {
      const parsed = JSON.parse(payload.keys[mockExamKey]) as MockExamStore;
      for (const history of Object.values(parsed.subjects ?? {})) {
        if (!history) continue;
        const attempts = typeof history.attemptsCount === 'number' ? Math.max(0, Math.floor(history.attemptsCount)) : 0;
        if (attempts > 0) {
          mockExamSubjectsCount += 1;
          mockExamAttemptsCount += attempts;
        }
      }
    }

    totalBadges += badgesCount;
    totalAtlasMastered += atlasMasteredCount;
    totalFeynmanTaught += feynmanTaughtCount;
    totalFeynmanStamped += feynmanStampedCount;
    totalMockExamAttempts += mockExamAttemptsCount;

    semesters.push({
      semesterId: pack.id,
      label: pack.label,
      shortLabel: pack.shortLabel,
      badgesCount,
      startedStagesCount,
      atlasMasteredCount,
      feynmanTaughtCount,
      feynmanStampedCount,
      mockExamSubjectsCount,
      mockExamAttemptsCount,
    });
  }

  let activeSemesterId: SemesterId | null = null;
  if (hasOwn(payload.keys, ACTIVE_SEMESTER_STORAGE_KEY)) {
    const parsed = JSON.parse(payload.keys[ACTIVE_SEMESTER_STORAGE_KEY]) as
      | SemesterId
      | { activeSemesterId?: unknown };
    if (isSemesterId(parsed)) {
      activeSemesterId = parsed;
    } else if (isPlainObject(parsed) && isSemesterId(parsed.activeSemesterId)) {
      activeSemesterId = parsed.activeSemesterId;
    }
  }

  let englishSpeechSpeed: 'normal' | 'slow' | null = null;
  if (hasOwn(payload.keys, ENGLISH_SPEED_PREF_KEY)) {
    const raw = payload.keys[ENGLISH_SPEED_PREF_KEY];
    if (raw === 'normal' || raw === 'slow') {
      englishSpeechSpeed = raw;
    }
  }

  return {
    exportedAt: payload.exportedAt,
    keyCount: Object.keys(payload.keys).length,
    semesters,
    totalBadges,
    totalAtlasMastered,
    totalFeynmanTaught,
    totalFeynmanStamped,
    totalMockExamAttempts,
    activeSemesterId,
    englishSpeechSpeed,
  };
}

/** 取得目前本機裝置所有學期白名單進度摘要（供家長小筆記即時檢視） */
export function getCurrentDeviceSyncPreview(
  storage?: StorageLike | null,
  nowIso: string = new Date().toISOString()
): SyncPreviewSummary {
  const payload = collectSyncPayload(storage, nowIso);
  return summarizePayload(payload);
}

/** 匯入前驗證同步碼並產出摘要預覽（絕不修改 localStorage） */
export function inspectSyncCode(code: string): SyncInspectionResult {
  const decoded = decodeSyncCode(code);
  if (!decoded.ok) return decoded;
  return {
    ok: true,
    source: 'code',
    payload: decoded.payload,
    preview: summarizePayload(decoded.payload),
  };
}

/** 匯入前驗證 .json 備份檔並產出摘要預覽（絕不修改 localStorage） */
export function inspectSyncJson(jsonText: string): SyncInspectionResult {
  const decoded = decodeSyncJson(jsonText);
  if (!decoded.ok) return decoded;
  return {
    ok: true,
    source: 'json',
    payload: decoded.payload,
    preview: summarizePayload(decoded.payload),
  };
}

/** 自動判斷輸入為同步碼或 .json 備份檔並產出預覽 */
export function inspectSyncInput(rawInput: string): SyncInspectionResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      ok: false,
      errorCode: 'EMPTY_INPUT',
      errorMessage: '請先貼上同步碼或選擇 .json 備份檔。',
    };
  }
  if (trimmed.startsWith('{')) {
    return inspectSyncJson(trimmed);
  }
  return inspectSyncCode(trimmed);
}

function compareIso(a: string | null | undefined, b: string | null | undefined): number {
  const ta = a ? Date.parse(a) : Number.NaN;
  const tb = b ? Date.parse(b) : Number.NaN;
  const aValid = !Number.isNaN(ta);
  const bValid = !Number.isNaN(tb);
  if (aValid && bValid) return ta - tb;
  if (aValid) return 1;
  if (bValid) return -1;
  const sa = a ?? '';
  const sb = b ?? '';
  return sa.localeCompare(sb);
}

function pickNewerIso(a: string | null | undefined, b: string | null | undefined): string | null {
  if (!a && !b) return null;
  if (!a) return b ?? null;
  if (!b) return a;
  return compareIso(a, b) >= 0 ? a : b;
}

const STAGE_STATUS_RANK: Record<StageStatus, number> = {
  not_started: 0,
  in_progress: 1,
  completed: 2,
};

function normalizeStageRecord(raw: Partial<StageProgressRecord> | undefined): StageProgressRecord {
  const status: StageStatus =
    raw?.status === 'completed' || raw?.status === 'in_progress' ? raw.status : 'not_started';
  const mistakeReasons: Record<string, number> = {};
  if (raw?.mistakeReasons && isPlainObject(raw.mistakeReasons)) {
    for (const [reason, count] of Object.entries(raw.mistakeReasons)) {
      if (!FORBIDDEN_OBJECT_KEYS.has(reason) && typeof count === 'number' && count > 0) {
        mistakeReasons[reason] = Math.floor(count);
      }
    }
  }
  const badgeUnlocked = raw?.badgeUnlocked === true || status === 'completed';
  return {
    status: badgeUnlocked ? 'completed' : status,
    playCount: typeof raw?.playCount === 'number' && raw.playCount > 0 ? Math.floor(raw.playCount) : 0,
    totalMistakes:
      typeof raw?.totalMistakes === 'number' && raw.totalMistakes > 0
        ? Math.floor(raw.totalMistakes)
        : 0,
    mistakeReasons,
    badgeUnlocked,
    updatedAt: typeof raw?.updatedAt === 'string' ? raw.updatedAt : null,
  };
}

function mergeStageRecords(
  localRaw: StageProgressRecord | undefined,
  incomingRaw: StageProgressRecord | undefined
): StageProgressRecord {
  if (!localRaw) return normalizeStageRecord(incomingRaw);
  if (!incomingRaw) return normalizeStageRecord(localRaw);

  const local = normalizeStageRecord(localRaw);
  const incoming = normalizeStageRecord(incomingRaw);

  const badgeUnlocked = local.badgeUnlocked || incoming.badgeUnlocked;
  let status: StageStatus =
    STAGE_STATUS_RANK[local.status] >= STAGE_STATUS_RANK[incoming.status]
      ? local.status
      : incoming.status;
  if (badgeUnlocked) {
    status = 'completed';
  }

  const mergedReasons: Record<string, number> = { ...local.mistakeReasons };
  for (const [reason, count] of Object.entries(incoming.mistakeReasons)) {
    mergedReasons[reason] = Math.max(mergedReasons[reason] ?? 0, count);
  }
  const reasonsSum = Object.values(mergedReasons).reduce((sum, n) => sum + n, 0);

  return {
    status,
    playCount: Math.max(local.playCount, incoming.playCount),
    totalMistakes: Math.max(local.totalMistakes, incoming.totalMistakes, reasonsSum),
    mistakeReasons: mergedReasons,
    badgeUnlocked,
    updatedAt: pickNewerIso(local.updatedAt, incoming.updatedAt),
  };
}

function mergeRecentMisconceptions(
  localList: RecentMisconceptionEntry[] | undefined,
  incomingList: RecentMisconceptionEntry[] | undefined
): RecentMisconceptionEntry[] | undefined {
  const combined = [...(localList ?? []), ...(incomingList ?? [])].filter(
    (entry): entry is RecentMisconceptionEntry =>
      isPlainObject(entry) &&
      typeof entry.stageId === 'string' &&
      typeof entry.tag === 'string' &&
      typeof entry.recordedAt === 'string'
  );
  if (combined.length === 0) return undefined;

  const dedup = new Map<string, RecentMisconceptionEntry>();
  for (const entry of combined) {
    const sig = `${entry.stageId}\u0000${entry.tag}\u0000${entry.recordedAt}`;
    if (!dedup.has(sig)) {
      dedup.set(sig, entry);
    }
  }

  return [...dedup.values()]
    .sort((a, b) => compareIso(a.recordedAt, b.recordedAt))
    .slice(-MAX_RECENT_MISCONCEPTION_TAGS);
}

function mergeProgressStores(local: LabProgressStore, incoming: LabProgressStore): LabProgressStore {
  const mergedUnits: Record<string, UnitProgressRecord> = {};
  const unitIds = new Set([...Object.keys(local.units ?? {}), ...Object.keys(incoming.units ?? {})]);

  for (const unitId of unitIds) {
    if (FORBIDDEN_OBJECT_KEYS.has(unitId)) continue;
    const localUnit = local.units?.[unitId];
    const incomingUnit = incoming.units?.[unitId];

    const mergedStages: Record<string, StageProgressRecord> = {};
    const stageIds = new Set([
      ...Object.keys(localUnit?.stages ?? {}),
      ...Object.keys(incomingUnit?.stages ?? {}),
    ]);
    for (const stageId of stageIds) {
      if (FORBIDDEN_OBJECT_KEYS.has(stageId)) continue;
      mergedStages[stageId] = mergeStageRecords(
        localUnit?.stages?.[stageId],
        incomingUnit?.stages?.[stageId]
      );
    }

    const recent = mergeRecentMisconceptions(
      localUnit?.recentMisconceptionTags,
      incomingUnit?.recentMisconceptionTags
    );

    mergedUnits[unitId] = recent
      ? { stages: mergedStages, recentMisconceptionTags: recent }
      : { stages: mergedStages };
  }

  return {
    schemaVersion: 1,
    units: mergedUnits,
  };
}

function mergeVisualAtlasStores(
  local: VisualAtlasStore,
  incoming: VisualAtlasStore
): VisualAtlasStore {
  const merged: Record<string, VisualAtlasProgressEntry> = {};
  const atlasIds = new Set([
    ...Object.keys(local.atlases ?? {}),
    ...Object.keys(incoming.atlases ?? {}),
  ]);

  for (const atlasId of atlasIds) {
    if (FORBIDDEN_OBJECT_KEYS.has(atlasId)) continue;
    const a = (local.atlases as Record<string, VisualAtlasProgressEntry | undefined>)[atlasId];
    const b = (incoming.atlases as Record<string, VisualAtlasProgressEntry | undefined>)[atlasId];
    if (!a && b) {
      merged[atlasId] = { ...b };
      continue;
    }
    if (a && !b) {
      merged[atlasId] = { ...a };
      continue;
    }
    if (a && b) {
      const bestAttempts =
        a.bestAttempts != null && b.bestAttempts != null
          ? Math.min(a.bestAttempts, b.bestAttempts)
          : a.bestAttempts ?? b.bestAttempts;
      merged[atlasId] = {
        mastered: a.mastered === true || b.mastered === true,
        completedCount: Math.max(a.completedCount ?? 0, b.completedCount ?? 0),
        bestAttempts,
        lastCompletedAt: pickNewerIso(a.lastCompletedAt, b.lastCompletedAt),
      };
    }
  }

  return {
    schemaVersion: VISUAL_ATLAS_SCHEMA_VERSION,
    atlases: merged as VisualAtlasStore['atlases'],
  };
}

function mergeFeynmanStores(local: FeynmanStore, incoming: FeynmanStore): FeynmanStore {
  const merged: Record<string, FeynmanProgressEntry> = {};
  const lessonIds = new Set([
    ...Object.keys(local.lessons ?? {}),
    ...Object.keys(incoming.lessons ?? {}),
  ]);

  for (const lessonId of lessonIds) {
    if (FORBIDDEN_OBJECT_KEYS.has(lessonId)) continue;
    const a = (local.lessons as Record<string, FeynmanProgressEntry | undefined>)[lessonId];
    const b = (incoming.lessons as Record<string, FeynmanProgressEntry | undefined>)[lessonId];
    if (!a && b) {
      merged[lessonId] = {
        taught: b.taught === true || b.parentStamped === true,
        parentStamped: b.parentStamped === true,
        updatedAt: b.updatedAt ?? null,
      };
      continue;
    }
    if (a && !b) {
      merged[lessonId] = {
        taught: a.taught === true || a.parentStamped === true,
        parentStamped: a.parentStamped === true,
        updatedAt: a.updatedAt ?? null,
      };
      continue;
    }
    if (a && b) {
      const parentStamped = a.parentStamped === true || b.parentStamped === true;
      const taught = a.taught === true || b.taught === true || parentStamped;
      merged[lessonId] = {
        taught,
        parentStamped,
        updatedAt: pickNewerIso(a.updatedAt, b.updatedAt),
      };
    }
  }

  return {
    schemaVersion: FEYNMAN_SCHEMA_VERSION,
    lessons: merged as FeynmanStore['lessons'],
  };
}

function mergeMockExamStores(local: MockExamStore, incoming: MockExamStore): MockExamStore {
  const merged: Record<string, SubjectMockExamHistory> = {};
  const subjects = new Set([
    ...Object.keys(local.subjects ?? {}),
    ...Object.keys(incoming.subjects ?? {}),
  ]);

  for (const subj of subjects) {
    if (FORBIDDEN_OBJECT_KEYS.has(subj)) continue;
    const a = (local.subjects as Record<string, SubjectMockExamHistory | undefined>)[subj];
    const b = (incoming.subjects as Record<string, SubjectMockExamHistory | undefined>)[subj];
    if (!a && b) {
      merged[subj] = { ...b };
      continue;
    }
    if (a && !b) {
      merged[subj] = { ...a };
      continue;
    }
    if (a && b) {
      const cmp = compareIso(a.lastCompletedAt, b.lastCompletedAt);
      const newer = cmp >= 0 ? a : b;
      merged[subj] = {
        ...newer,
        attemptsCount: Math.max(a.attemptsCount ?? 0, b.attemptsCount ?? 0),
        bestCorrectCount: Math.max(a.bestCorrectCount ?? 0, b.bestCorrectCount ?? 0),
      };
    }
  }

  return {
    schemaVersion: MOCK_EXAM_SCHEMA_VERSION,
    subjects: merged as MockExamStore['subjects'],
  };
}

function mergeSingleKeyValue(
  kind: SyncKeyKind,
  localRaw: string | null,
  incomingRaw: string
): string {
  if (localRaw === null || !validateWhitelistedValue(kind, localRaw)) {
    return incomingRaw;
  }

  if (kind === 'active_semester' || kind === 'english_speech_speed') {
    // 智慧合併模式保留本機已設定的學期與語速偏好（若本機原無設定則套用匯入值）
    return localRaw;
  }

  if (kind === 'progress') {
    const localObj = JSON.parse(localRaw) as LabProgressStore;
    const incomingObj = JSON.parse(incomingRaw) as LabProgressStore;
    return JSON.stringify(mergeProgressStores(localObj, incomingObj));
  }

  if (kind === 'visual_atlas') {
    const localObj = JSON.parse(localRaw) as VisualAtlasStore;
    const incomingObj = JSON.parse(incomingRaw) as VisualAtlasStore;
    return JSON.stringify(mergeVisualAtlasStores(localObj, incomingObj));
  }

  if (kind === 'feynman') {
    const localObj = JSON.parse(localRaw) as FeynmanStore;
    const incomingObj = JSON.parse(incomingRaw) as FeynmanStore;
    return JSON.stringify(mergeFeynmanStores(localObj, incomingObj));
  }

  if (kind === 'mock_exam') {
    const localObj = JSON.parse(localRaw) as MockExamStore;
    const incomingObj = JSON.parse(incomingRaw) as MockExamStore;
    return JSON.stringify(mergeMockExamStores(localObj, incomingObj));
  }

  return incomingRaw;
}

function saveUndoBackup(
  localStore: StorageLike,
  sessionStore: StorageLike | null,
  mode: SyncMode,
  nowIso: string
): boolean {
  if (!sessionStore) return false;
  const snapshotKeys: Record<string, string | null> = {};
  for (const key of getSyncWhitelistKeys()) {
    try {
      snapshotKeys[key] = localStore.getItem(key);
    } catch {
      snapshotKeys[key] = null;
    }
  }
  const backup: StoredUndoBackup = {
    v: 1,
    savedAt: nowIso,
    mode,
    keys: snapshotKeys,
  };
  try {
    sessionStore.setItem(UNDO_BACKUP_SESSION_KEY, JSON.stringify(backup));
    return true;
  } catch {
    return false;
  }
}

function readUndoBackup(sessionStore: StorageLike | null): StoredUndoBackup | null {
  if (!sessionStore) return null;
  try {
    const raw = sessionStore.getItem(UNDO_BACKUP_SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      !isPlainObject(parsed) ||
      parsed.v !== 1 ||
      typeof parsed.savedAt !== 'string' ||
      (parsed.mode !== 'merge' && parsed.mode !== 'replace') ||
      !isPlainObject(parsed.keys)
    ) {
      return null;
    }
    const whitelistMap = buildWhitelistMap();
    const cleanKeys: Record<string, string | null> = {};
    for (const [k, v] of Object.entries(parsed.keys)) {
      if (!whitelistMap.has(k) || FORBIDDEN_OBJECT_KEYS.has(k)) continue;
      if (v === null || typeof v === 'string') {
        cleanKeys[k] = v;
      }
    }
    return {
      v: 1,
      savedAt: parsed.savedAt,
      mode: parsed.mode,
      keys: cleanKeys,
    };
  } catch {
    return null;
  }
}

/** 廣播跨裝置同步／還原完成事件，讓 ProgressContext 與全站各學期畫面即時刷新 */
export function notifyProgressSyncUpdated(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent(PROGRESS_SYNC_UPDATED_EVENT));
  } catch {
    // 靜默忽略
  }
}

/** 檢查 sessionStorage 中是否存在單次還原快照 */
export function hasSyncUndoBackup(sessionStorageLike?: StorageLike | null): boolean {
  return readUndoBackup(resolveSessionStorage(sessionStorageLike)) !== null;
}

/** 讀取單次還原快照中繼資訊（時間與模式） */
export function getSyncUndoBackupMeta(
  sessionStorageLike?: StorageLike | null
): UndoBackupMeta | null {
  const backup = readUndoBackup(resolveSessionStorage(sessionStorageLike));
  if (!backup) return null;
  return {
    savedAt: backup.savedAt,
    mode: backup.mode,
  };
}

export interface ApplySyncOptions {
  mode: SyncMode;
  storage?: StorageLike | null;
  sessionStorage?: StorageLike | null;
  nowIso?: string;
  notify?: boolean;
}

/** 將已驗證之 SyncPayloadV1 實際套用至本機 localStorage（含匯入前 sessionStorage 單次還原快照） */
export function applySyncPayload(
  payload: SyncPayloadV1,
  options: ApplySyncOptions
): SyncImportResult {
  const validated = validateSyncPayload(payload);
  if (!validated.ok) return validated;

  const localStore = resolveLocalStorage(options.storage);
  if (!localStore) {
    return {
      ok: false,
      errorCode: 'STORAGE_UNAVAILABLE',
      errorMessage: '目前瀏覽器無法存取本機儲存空間（可能為無痕限制模式），無法寫入同步資料。',
    };
  }

  const sessionStore = resolveSessionStorage(options.sessionStorage);
  const nowIso = options.nowIso ?? new Date().toISOString();
  const undoAvailable = saveUndoBackup(localStore, sessionStore, options.mode, nowIso);

  const descriptors = getSyncWhitelistDescriptors();
  let appliedKeysCount = 0;

  try {
    for (const desc of descriptors) {
      const hasIncoming = hasOwn(validated.payload.keys, desc.key);
      if (options.mode === 'replace') {
        if (hasIncoming) {
          localStore.setItem(desc.key, validated.payload.keys[desc.key]);
          appliedKeysCount += 1;
        } else {
          localStore.removeItem(desc.key);
        }
      } else if (hasIncoming) {
        const localRaw = localStore.getItem(desc.key);
        const mergedValue = mergeSingleKeyValue(
          desc.kind,
          localRaw,
          validated.payload.keys[desc.key]
        );
        localStore.setItem(desc.key, mergedValue);
        appliedKeysCount += 1;
      }
    }
  } catch {
    return {
      ok: false,
      errorCode: 'STORAGE_UNAVAILABLE',
      errorMessage: '寫入本機儲存空間時發生異常，請確認瀏覽器儲存配額後重試。',
    };
  }

  if (options.notify !== false) {
    notifyProgressSyncUpdated();
  }

  return {
    ok: true,
    mode: options.mode,
    appliedKeysCount,
    preview: summarizePayload(validated.payload),
    undoAvailable,
  };
}

/** 驗證並匯入同步碼（支援 merge / replace，損毀時絕不碰觸本機 localStorage） */
export function importSyncCode(code: string, options: ApplySyncOptions): SyncImportResult {
  const decoded = decodeSyncCode(code);
  if (!decoded.ok) return decoded;
  return applySyncPayload(decoded.payload, options);
}

/** 驗證並匯入 .json 備份檔文字（與同步碼共用同一套驗證、合併與還原引擎） */
export function importSyncJson(jsonText: string, options: ApplySyncOptions): SyncImportResult {
  const decoded = decodeSyncJson(jsonText);
  if (!decoded.ok) return decoded;
  return applySyncPayload(decoded.payload, options);
}

/** 執行單次還原保險：恢復上次匯入前的本機白名單狀態並清除 sessionStorage 快照 */
export function undoLastSyncImport(options?: {
  storage?: StorageLike | null;
  sessionStorage?: StorageLike | null;
  notify?: boolean;
}): SyncUndoResult {
  const localStore = resolveLocalStorage(options?.storage);
  const sessionStore = resolveSessionStorage(options?.sessionStorage);
  if (!localStore || !sessionStore) {
    return {
      ok: false,
      errorMessage: '目前無法存取還原暫存區。',
    };
  }

  const backup = readUndoBackup(sessionStore);
  if (!backup) {
    return {
      ok: false,
      errorMessage: '目前沒有可還原的匯入前快照。',
    };
  }

  let restoredKeysCount = 0;
  try {
    for (const key of getSyncWhitelistKeys()) {
      if (!hasOwn(backup.keys, key)) continue;
      const prevVal = backup.keys[key];
      if (prevVal === null) {
        localStore.removeItem(key);
      } else {
        localStore.setItem(key, prevVal);
      }
      restoredKeysCount += 1;
    }
    sessionStore.removeItem(UNDO_BACKUP_SESSION_KEY);
  } catch {
    return {
      ok: false,
      errorMessage: '還原過程發生儲存空間異常，請稍後再試。',
    };
  }

  if (options?.notify !== false) {
    notifyProgressSyncUpdated();
  }

  return {
    ok: true,
    restoredKeysCount,
    previousSavedAt: backup.savedAt,
  };
}
