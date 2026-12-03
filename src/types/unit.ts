import type { ReactNode } from 'react';

export type SubjectId = 'math' | 'science' | 'social';

export interface BadgeMeta {
  id: string;
  stageId: string;
  name: string;
  subtitle: string;
  kind: 'livery' | 'trophy';
  accentColor: string;
}

export interface MisconceptionMeta {
  stageId: string;
  stageNumber: number;
  stageTitle: string;
  /** 小四生常見迷思說明 */
  misconception: string;
  /** 1–2 句家長陪聊引導問題（支援內嵌 <Fraction /> 元件） */
  parentPrompt: ReactNode;
  /** 純文字摘要供測試與無障礙檢查 */
  parentPromptPlain: string;
}

export interface StageMeta {
  id: string;
  stageNumber: number;
  sectionCode: string; // 例如 '9-1', '9-2'
  title: string;
  subtitle: string;
  ruleSummary: string;
  badge: BadgeMeta;
}

export interface UnitManifest {
  id: string;
  subject: SubjectId;
  subjectLabel: string;
  gradeLabel: string; // 例如 '四上'
  unitCode: string;   // 例如 '第 9 單元'
  title: string;
  themeTitle: string;
  description: string;
  stages: StageMeta[];
  misconceptions: MisconceptionMeta[];
}
