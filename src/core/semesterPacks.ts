/**
 * 多學期可插拔內容平台核心（SemesterPack Architecture）── 純 TypeScript（零 React、零語音依賴）
 *
 * ============================================================================
 * 4 步掛載新學期包指南（未來四下／五上／五下 PR 直接依循）
 * ============================================================================
 * 步驟 1：建立並標記新學期主線單元
 *   - 於 src/units/<subject>-4b-<unit>/ 建立獨立單元模組。
 *   - 在該單元的 UnitManifest 加上 `semesterId: 'g4s2'`，並註冊至
 *     src/units/manifests.ts（ALL_UNIT_MANIFESTS）與 src/units/registry.ts（UNIT_REGISTRY）。
 *
 * 步驟 2：掛載三大考前複習引擎資料
 *   - 圖像記憶圖鑑：於 src/components/atlas/visualAtlasEngine.ts 新增圖譜並標記 `semesterId: 'g4s2'`。
 *   - 星狐費曼特訓：於 src/components/feynman/feynmanEngine.ts 新增迷思題並標記 `semesterId: 'g4s2'`。
 *   - 期末模擬考　：於 src/components/mock-exam/mockExamEngine.ts 新增各科規格與題目並標記 `semesterId: 'g4s2'`。
 *
 * 步驟 3：啟用學期包狀態（或擴充新學期 ID）
 *   - 四下上線時，於本檔 SEMESTER_PACKS 將 `g4s2` 的 `status` 由 `'coming_soon'` 改為 `'active'`。
 *   - 若未來新增五上（'g5s1'）或五下（'g5s2'），於 SemesterId 聯集與 SEMESTER_PACKS 補上新條目即可。
 *
 * 步驟 4：驗證儲存隔離與雙解析度單屏門禁
 *   - 本模組透過 getSemesterStorageKey 自動將非 g4s1 學期之進度、圖鑑、費曼、模擬考與防膩牌庫
 *     加上 `${semesterId}_` 前綴完全隔離；既有 g4s1 的 6 個 legacy 鍵原封不動零遷移風險，
 *     英語語速偏好（g4_math_lab_english_speech_speed_v1）維持跨學期全域共用。
 *   - 執行 `npm test`、`npm run build` 與 Playwright 1024×768 ∕ 1440×900 雙解析度單屏驗收。
 */

import type { SubjectId } from '../types/unit';

/** 強型別學期包識別碼（未來可直接擴充 'g5s1' | 'g5s2' 等） */
export type SemesterId = 'g4s1' | 'g4s2';

/** 五科科目識別鍵（與全站 SubjectId 對齊） */
export type SubjectKey = SubjectId;

/** 學期包啟用狀態 */
export type SemesterPackStatus = 'active' | 'coming_soon';

/** 單一學期包註冊資訊 */
export interface SemesterPack {
  readonly id: SemesterId;
  readonly label: string;
  readonly shortLabel: string;
  readonly gradeLabel: string;
  readonly status: SemesterPackStatus;
  readonly editions: Readonly<Record<SubjectKey, string>>;
  readonly description: string;
}

/** 預設啟用學期（維持 100% 向下相容既有四上期末資料與體驗） */
export const DEFAULT_SEMESTER_ID: SemesterId = 'g4s1';

/** 記憶目前選取學期包之獨立 localStorage 鍵（不覆寫既有 6 個儲存鍵） */
export const ACTIVE_SEMESTER_STORAGE_KEY = 'g4_math_lab_active_semester_v1' as const;
export const ACTIVE_SEMESTER_SCHEMA_VERSION = 1 as const;

/** 跨學期全域共用偏好鍵（英語手動發音語速偏好，所有學期共用不切割） */
export const GLOBAL_SHARED_STORAGE_KEYS = ['g4_math_lab_english_speech_speed_v1'] as const;

/** 既有 g4s1 四上期末 6 個 legacy localStorage 鍵名清單 */
export const LEGACY_G4S1_STORAGE_KEYS = [
  'g4_math_lab_progress_v1',
  'g4_math_lab_visual_atlas_v1',
  'g4_math_lab_feynman_v1',
  'g4_math_lab_english_speech_speed_v1',
  'g4_math_lab_recent_decks_v1',
  'g4_math_lab_mock_exam_v1',
] as const;

const GLOBAL_SHARED_KEY_SET: ReadonlySet<string> = new Set(GLOBAL_SHARED_STORAGE_KEYS);

/**
 * 全站學期包註冊表：
 * - g4s1（四上期末）：status: 'active'，完整掛載既有 18 大館 90 徽章、11 圖鑑、22 費曼、98 題五科模擬考
 * - g4s2（四下新學期）：status: 'active'，五科主科期中全數上線：康軒四下數學 U1–U5（25 徽章）、南一四下自然 U1–U2（10 徽章）、康軒四下社會 U1–U2（10 徽章）、康軒四下英語 U1–U2（10 徽章）與翰林四下國語 L1–L6（30 徽章），共 17 大館／85 徽章，進度獨立隔離於 g4s2_*
 */
export const SEMESTER_PACKS: readonly SemesterPack[] = [
  {
    id: 'g4s1',
    label: '四上期末',
    shortLabel: '4上期末',
    gradeLabel: '四年級上學期',
    status: 'active',
    editions: {
      math: '康軒四上數學',
      science: '南一四上自然',
      social: '康軒四上社會',
      english: '康軒四上英語',
      mandarin: '翰林四上國語',
    },
    description:
      '完整收錄四上期末五科 18 大互動館（90 枚徽章）、11 張圖像記憶圖鑑、22 題星狐費曼特訓與五科 98 題實戰模擬考。',
  },
  {
    id: 'g4s2',
    label: '四下新學期',
    shortLabel: '4下',
    gradeLabel: '四年級下學期',
    status: 'active',
    editions: {
      math: '康軒四下數學',
      science: '南一四下自然',
      social: '康軒四下社會',
      english: '康軒四下英語',
      mandarin: '翰林四下國語',
    },
    description:
      '五科主科期中全制霸！涵蓋康軒四下數學 U1–U5（25 枚）、南一四下自然 U1–U2（10 枚）、康軒四下社會 U1–U2（10 枚）、康軒四下英語 U1–U2（10 枚）與翰林四下國語 L1–L6（30 枚），共 17 館／85 枚徽章，獨立存於 g4s2_* 空間與四上紀錄完全隔離！',
  },
];

const VALID_SEMESTER_IDS: ReadonlySet<string> = new Set(SEMESTER_PACKS.map((pack) => pack.id));

/** 檢查任意值是否為已註冊之有效 SemesterId */
export function isSemesterId(value: unknown): value is SemesterId {
  return typeof value === 'string' && VALID_SEMESTER_IDS.has(value);
}

/** 安全解析 SemesterId，無效值一律回退 DEFAULT_SEMESTER_ID ('g4s1') */
export function resolveSemesterId(value: unknown): SemesterId {
  return isSemesterId(value) ? value : DEFAULT_SEMESTER_ID;
}

/** 依 SemesterId 取得對應學期包完整註冊資料 */
export function getSemesterPack(semesterId: SemesterId): SemesterPack {
  return SEMESTER_PACKS.find((pack) => pack.id === semesterId) ?? SEMESTER_PACKS[0];
}

/** 檢查儲存鍵是否屬於跨學期全域共用偏好（例如英語手動發音語速） */
export function isGlobalSharedStorageKey(legacyKey: string): boolean {
  return GLOBAL_SHARED_KEY_SET.has(legacyKey);
}

/**
 * 分學期 localStorage 命名空間轉換函式：
 * - g4s1（預設學期）：原封不動回傳 legacyKey（保證既有 6 個鍵 100% 向下相容、零遷移風險）
 * - 跨學期全域偏好鍵（g4_math_lab_english_speech_speed_v1）：不論哪個學期皆維持全域共用不切割
 * - 其他學期（如 g4s2）：自動加上 `${semesterId}_` 前綴完全隔離
 */
export function getSemesterStorageKey(semesterId: SemesterId, legacyKey: string): string {
  if (isGlobalSharedStorageKey(legacyKey)) {
    return legacyKey;
  }
  if (semesterId === DEFAULT_SEMESTER_ID) {
    return legacyKey;
  }
  return `${semesterId}_${legacyKey}`;
}

interface PersistedActiveSemesterRecord {
  schemaVersion: typeof ACTIVE_SEMESTER_SCHEMA_VERSION;
  activeSemesterId: SemesterId;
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

/**
 * 讀取目前啟用之學期包 ID：
 * - 若尚未設定、JSON 損毀、結構不符、遇無效學期 ID 或儲存受限，皆安全回退 'g4s1'
 */
export function loadActiveSemesterId(
  storage?: Pick<Storage, 'getItem'> | null
): SemesterId {
  const target = storage === undefined ? resolveBrowserStorage() : storage;
  if (!target) return DEFAULT_SEMESTER_ID;

  try {
    const raw = target.getItem(ACTIVE_SEMESTER_STORAGE_KEY);
    if (!raw) return DEFAULT_SEMESTER_ID;

    const parsed: unknown = JSON.parse(raw);
    if (isSemesterId(parsed)) {
      return parsed;
    }
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const obj = parsed as Partial<PersistedActiveSemesterRecord>;
      if (
        (obj.schemaVersion === undefined ||
          obj.schemaVersion === ACTIVE_SEMESTER_SCHEMA_VERSION) &&
        isSemesterId(obj.activeSemesterId)
      ) {
        return obj.activeSemesterId;
      }
    }
    return DEFAULT_SEMESTER_ID;
  } catch {
    return DEFAULT_SEMESTER_ID;
  }
}

/**
 * 寫入目前啟用之學期包 ID 至獨立鍵 g4_math_lab_active_semester_v1（不觸碰既有 6 鍵）
 */
export function saveActiveSemesterId(
  semesterId: SemesterId,
  storage?: Pick<Storage, 'setItem'> | null
): void {
  if (!isSemesterId(semesterId)) return;
  const target = storage === undefined ? resolveBrowserStorage() : storage;
  if (!target) return;

  const payload: PersistedActiveSemesterRecord = {
    schemaVersion: ACTIVE_SEMESTER_SCHEMA_VERSION,
    activeSemesterId: semesterId,
  };
  try {
    target.setItem(ACTIVE_SEMESTER_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // 無痕模式或儲存配額受限時靜默降級不中斷學習
  }
}

/** 重設目前學期紀錄並回傳預設學期 'g4s1' */
export function resetActiveSemesterId(
  storage?: Pick<Storage, 'removeItem'> | null
): SemesterId {
  const target = storage === undefined ? resolveBrowserStorage() : storage;
  if (target) {
    try {
      target.removeItem(ACTIVE_SEMESTER_STORAGE_KEY);
    } catch {
      // 靜默忽略
    }
  }
  return DEFAULT_SEMESTER_ID;
}
