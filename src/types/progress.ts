export type StageStatus = 'not_started' | 'in_progress' | 'completed';

export interface StageProgressRecord {
  status: StageStatus;
  playCount: number;
  totalMistakes: number;
  mistakeReasons: Record<string, number>;
  badgeUnlocked: boolean;
  updatedAt: string | null;
}

export interface UnitProgressRecord {
  stages: Record<string, StageProgressRecord>;
}

export interface LabProgressStore {
  schemaVersion: 1;
  units: Record<string, UnitProgressRecord>;
}
