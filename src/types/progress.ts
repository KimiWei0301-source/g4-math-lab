export type StageStatus = 'not_started' | 'in_progress' | 'completed';

export interface StageProgressRecord {
  status: StageStatus;
  playCount: number;
  totalMistakes: number;
  mistakeReasons: Record<string, number>;
  badgeUnlocked: boolean;
  updatedAt: string | null;
}

export interface RecentMisconceptionEntry {
  stageId: string;
  tag: string;
  recordedAt: string;
}

export interface UnitProgressRecord {
  stages: Record<string, StageProgressRecord>;
  /** 最近 10 筆錯題迷思標籤紀錄（選填，向下相容既有 g4s1 進度） */
  recentMisconceptionTags?: RecentMisconceptionEntry[];
}

export interface LabProgressStore {
  schemaVersion: 1;
  units: Record<string, UnitProgressRecord>;
}
