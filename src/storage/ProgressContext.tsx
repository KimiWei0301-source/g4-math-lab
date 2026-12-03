import React, { createContext, useCallback, useContext, useState } from 'react';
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
  store: LabProgressStore;
  getStage: (unitId: string, stageId: string) => StageProgressRecord;
  getHotspots: (unitId: string, orderedStageIds: string[]) => string[];
  markStageEnter: (unitId: string, stageId: string) => void;
  markMistake: (unitId: string, stageId: string, reasonKey?: string) => void;
  markComplete: (unitId: string, stageId: string) => void;
  resetAll: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [store, setStore] = useState<LabProgressStore>(() => loadProgressStore());

  const updateStore = useCallback((updater: (prev: LabProgressStore) => LabProgressStore) => {
    setStore((prev) => {
      const next = updater(prev);
      saveProgressStore(next);
      return next;
    });
  }, []);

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
    const empty = resetProgressStore();
    setStore(empty);
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        store,
        getStage,
        getHotspots,
        markStageEnter,
        markMistake,
        markComplete,
        resetAll,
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
