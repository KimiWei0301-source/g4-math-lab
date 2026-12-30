import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PROGRESS_SYNC_UPDATED_EVENT } from '../core/progressSync';
import { DEFAULT_SEMESTER_ID, type SemesterId } from '../core/semesterPacks';
import type { LabProgressStore, StageProgressRecord } from '../types/progress';
import {
  getHotspotStageIds,
  getStageProgress,
  loadProgressStore,
  recordStageComplete,
  recordStageEnter,
  recordStageMistake,
  resetProgressStore,
  saveProgressStore,
} from './progressStorage';

interface ProgressContextValue {
  semesterId: SemesterId;
  store: LabProgressStore;
  getStage: (unitId: string, stageId: string) => StageProgressRecord;
  getHotspots: (unitId: string, orderedStageIds: string[]) => string[];
  markStageEnter: (unitId: string, stageId: string) => void;
  markMistake: (unitId: string, stageId: string, reasonKey?: string) => void;
  markComplete: (unitId: string, stageId: string) => void;
  resetAll: () => void;
  reloadProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{
  children: React.ReactNode;
  semesterId?: SemesterId;
}> = ({ children, semesterId = DEFAULT_SEMESTER_ID }) => {
  const [store, setStore] = useState<LabProgressStore>(() =>
    loadProgressStore(window.localStorage, semesterId)
  );

  const reloadProgress = useCallback(() => {
    setStore(loadProgressStore(window.localStorage, semesterId));
  }, [semesterId]);

  useEffect(() => {
    reloadProgress();
  }, [reloadProgress]);

  useEffect(() => {
    const handleSyncUpdated = () => {
      reloadProgress();
    };
    window.addEventListener(PROGRESS_SYNC_UPDATED_EVENT, handleSyncUpdated);
    return () => {
      window.removeEventListener(PROGRESS_SYNC_UPDATED_EVENT, handleSyncUpdated);
    };
  }, [reloadProgress]);

  const updateStore = useCallback(
    (updater: (prev: LabProgressStore) => LabProgressStore) => {
      setStore((prev) => {
        const next = updater(prev);
        saveProgressStore(next, window.localStorage, semesterId);
        return next;
      });
    },
    [semesterId]
  );

  const getStage = useCallback(
    (unitId: string, stageId: string) => getStageProgress(store, unitId, stageId),
    [store]
  );

  const getHotspots = useCallback(
    (unitId: string, orderedStageIds: string[]) =>
      getHotspotStageIds(store, unitId, orderedStageIds),
    [store]
  );

  const markStageEnter = useCallback(
    (unitId: string, stageId: string) => {
      updateStore((prev) => recordStageEnter(prev, unitId, stageId));
    },
    [updateStore]
  );

  const markMistake = useCallback(
    (unitId: string, stageId: string, reasonKey: string = 'general') => {
      updateStore((prev) => recordStageMistake(prev, unitId, stageId, reasonKey));
    },
    [updateStore]
  );

  const markComplete = useCallback(
    (unitId: string, stageId: string) => {
      updateStore((prev) => recordStageComplete(prev, unitId, stageId));
    },
    [updateStore]
  );

  const resetAll = useCallback(() => {
    const empty = resetProgressStore(window.localStorage, semesterId);
    setStore(empty);
  }, [semesterId]);

  return (
    <ProgressContext.Provider
      value={{
        semesterId,
        store,
        getStage,
        getHotspots,
        markStageEnter,
        markMistake,
        markComplete,
        resetAll,
        reloadProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress 必須在 ProgressProvider 內使用');
  }
  return ctx;
}
