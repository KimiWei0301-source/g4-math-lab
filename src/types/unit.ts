import type { ReactNode } from 'react';
import type { SemesterId } from '../core/semesterPacks';

export type SubjectId = 'math' | 'science' | 'social' | 'english' | 'mandarin';

export interface SubjectMeta {
  id: SubjectId;
  label: string;
  publisherLabel: string;
  shortTabLabel: string;
  bannerTagline: string;
  bannerDescription: string;
  accentColor: string;
  comingSoon?: boolean;
}

export interface BadgeMeta {
  id: string;
  stageId: string;
  name: string;
  subtitle: string;
  kind:
    | 'livery'
    | 'trophy'
    | 'baseball'
    | 'shield'
    | 'timing'
    | 'charts'
    | 'science'
    | 'social'
    | 'english'
    | 'mandarin';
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
  sectionCode: string; // 例如 '6-1', '7-1', '8-1', '9-1', '10-1', '3-1', 'Phonics', '字音部件'
  title: string;
  subtitle: string;
  ruleSummary: string;
  badge: BadgeMeta;
}

export interface UnitManifest {
  id: string;
  /** 所屬學期包識別碼（未填預設為 'g4s1' 四上期末） */
  semesterId?: SemesterId;
  subject: SubjectId;
  subjectLabel: string;
  gradeLabel: string; // 例如 '康軒四上'、'南一四上'、'翰林四上'
  unitCode: string;   // 例如 '第 6 單元'～'第 10 單元'、'Unit 3'、'第 7 課'
  title: string;
  themeTitle: string;
  description: string;
  /** 該單元大廳簡稱（顯示於關卡左上返回鍵，例如「鍛造所」、「計時塔」、「烘焙屋」） */
  hubLabel?: string;
  /** 單元代表色（用於學習大廳與分頁徽章） */
  accentColor?: string;
  /** 單元視覺主題圖示類型 */
  themeKey?:
    | 'shield'
    | 'timing'
    | 'baseball'
    | 'f1'
    | 'charts'
    | 'optics'
    | 'circuits'
    | 'heritage'
    | 'calendar'
    | 'deepthink'
    | 'detective'
    | 'earthquake'
    | 'bakery'
    | 'hero'
    | 'palace'
    | 'coral'
    | 'island'
    | 'concert'
    | 'paddy'
    | 'greenschool'
    | 'leopardcat'
    | 'flyingfish'
    | 'childrensday'
    | 'tungblossom'
    | 'mechaforce'
    | 'insectcamp'
    | 'brickcity'
    | 'raildispatch'
    | 'detectivehouse'
    | 'sportsclub';
  stages: StageMeta[];
  misconceptions: MisconceptionMeta[];
}
