import {
  DEFAULT_SEMESTER_ID,
  getSemesterStorageKey,
  type SemesterId,
} from '../core/semesterPacks';
import type { LabProgressStore, StageProgressRecord } from '../types/progress';

export const PROGRESS_STORAGE_KEY = 'g4_math_lab_progress_v1';

export function createEmptyStageRecord(): StageProgressRecord {
  return {
    status: 'not_started',
    playCount: 0,
    totalMistakes: 0,
    mistakeReasons: {},
    badgeUnlocked: false,
    updatedAt: null,
  };
}

export function createEmptyStore(): LabProgressStore {
  return {
    schemaVersion: 1,
    units: {},
  };
}

export function loadProgressStore(
  storage: Pick<Storage, 'getItem'> = window.localStorage,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): LabProgressStore {
  try {
    const key = getSemesterStorageKey(semesterId, PROGRESS_STORAGE_KEY);
    const raw = storage.getItem(key);
    if (!raw) return createEmptyStore();
    const parsed = JSON.parse(raw) as Partial<LabProgressStore>;
    if (parsed.schemaVersion !== 1 || typeof parsed.units !== 'object' || parsed.units === null) {
      return createEmptyStore();
    }
    return {
      schemaVersion: 1,
      units: parsed.units,
    };
  } catch {
    return createEmptyStore();
  }
}

export function saveProgressStore(
  store: LabProgressStore,
  storage: Pick<Storage, 'setItem'> = window.localStorage,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): void {
  try {
    const key = getSemesterStorageKey(semesterId, PROGRESS_STORAGE_KEY);
    storage.setItem(key, JSON.stringify(store));
  } catch {
    // 若瀏覽器處於無痕限制模式，靜默保留記憶體狀態不中斷學習
  }
}

export function resetProgressStore(
  storage: Pick<Storage, 'removeItem'> = window.localStorage,
  semesterId: SemesterId = DEFAULT_SEMESTER_ID
): LabProgressStore {
  try {
    const key = getSemesterStorageKey(semesterId, PROGRESS_STORAGE_KEY);
    storage.removeItem(key);
  } catch {
    // ignore
  }
  return createEmptyStore();
}

export function getStageProgress(
  store: LabProgressStore,
  unitId: string,
  stageId: string
): StageProgressRecord {
  return store.units[unitId]?.stages[stageId] ?? createEmptyStageRecord();
}

export const MAX_RECENT_MISCONCEPTION_TAGS = 10;

export function recordStageEnter(
  store: LabProgressStore,
  unitId: string,
  stageId: string,
  nowIso: string = new Date().toISOString()
): LabProgressStore {
  const prevUnit = store.units[unitId];
  const prev = getStageProgress(store, unitId, stageId);
  const nextStatus = prev.status === 'completed' ? 'completed' : 'in_progress';
  return {
    ...store,
    units: {
      ...store.units,
      [unitId]: {
        ...(prevUnit ?? {}),
        stages: {
          ...(prevUnit?.stages ?? {}),
          [stageId]: {
            ...prev,
            status: nextStatus,
            playCount: prev.playCount + 1,
            updatedAt: nowIso,
          },
        },
      },
    },
  };
}

export function recordStageMistake(
  store: LabProgressStore,
  unitId: string,
  stageId: string,
  reasonKey: string = 'general',
  nowIso: string = new Date().toISOString()
): LabProgressStore {
  const prevUnit = store.units[unitId];
  const prev = getStageProgress(store, unitId, stageId);
  const nextStatus = prev.status === 'completed' ? 'completed' : 'in_progress';
  const prevRecent = prevUnit?.recentMisconceptionTags ?? [];
  const nextRecent = [...prevRecent, { stageId, tag: reasonKey, recordedAt: nowIso }].slice(
    -MAX_RECENT_MISCONCEPTION_TAGS
  );
  return {
    ...store,
    units: {
      ...store.units,
      [unitId]: {
        ...(prevUnit ?? {}),
        stages: {
          ...(prevUnit?.stages ?? {}),
          [stageId]: {
            ...prev,
            status: nextStatus,
            totalMistakes: prev.totalMistakes + 1,
            mistakeReasons: {
              ...prev.mistakeReasons,
              [reasonKey]: (prev.mistakeReasons[reasonKey] ?? 0) + 1,
            },
            updatedAt: nowIso,
          },
        },
        recentMisconceptionTags: nextRecent,
      },
    },
  };
}

export function recordStageComplete(
  store: LabProgressStore,
  unitId: string,
  stageId: string,
  nowIso: string = new Date().toISOString()
): LabProgressStore {
  const prevUnit = store.units[unitId];
  const prev = getStageProgress(store, unitId, stageId);
  return {
    ...store,
    units: {
      ...store.units,
      [unitId]: {
        ...(prevUnit ?? {}),
        stages: {
          ...(prevUnit?.stages ?? {}),
          [stageId]: {
            ...prev,
            status: 'completed',
            playCount: Math.max(1, prev.playCount),
            badgeUnlocked: true,
            updatedAt: nowIso,
          },
        },
      },
    },
  };
}

/**
 * 找出某單元中「試錯次數最多」的卡關熱點 stageId 清單：
 * 若所有關卡試錯皆為 0，回傳空陣列；若有並列最高（且 > 0），一併回傳。
 */
export function getHotspotStageIds(
  store: LabProgressStore,
  unitId: string,
  orderedStageIds: string[]
): string[] {
  let maxMistakes = 0;
  for (const stageId of orderedStageIds) {
    const mistakes = getStageProgress(store, unitId, stageId).totalMistakes;
    if (mistakes > maxMistakes) {
      maxMistakes = mistakes;
    }
  }
  if (maxMistakes === 0) return [];
  return orderedStageIds.filter(
    (stageId) => getStageProgress(store, unitId, stageId).totalMistakes === maxMistakes
  );
}
