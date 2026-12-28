import type { UnitManifest } from '../../types/unit';
import {
  MANDARIN_4B_L05_MISCONCEPTIONS,
  MANDARIN_4B_L05_MISCONCEPTION_TAGS,
} from './data/misconceptions';
import { MANDARIN_4B_L05_ID, MANDARIN_4B_L05_STAGES } from './data/stages';

export const mandarin4bL05Manifest: UnitManifest = {
  id: MANDARIN_4B_L05_ID,
  semesterId: 'g4s2',
  subject: 'mandarin',
  subjectLabel: '國語',
  gradeLabel: '翰林四下',
  unitCode: '第 5 課',
  title: '快樂兒童日',
  themeTitle: '世界兒童日博覽館',
  description:
    '走進世界兒童日博覽館！跟著陳雅茜的說明文認識各國兒童節習俗與祝福，練就形近字多音字、魚躍龍門等祝賀成語、分類比較閱讀、轉折句與總分總結構，學會尊重多元文化！',
  hubLabel: '兒童日',
  accentColor: '#e11d48',
  themeKey: 'childrensday',
  stages: MANDARIN_4B_L05_STAGES,
  misconceptions: MANDARIN_4B_L05_MISCONCEPTIONS,
};

export { MANDARIN_4B_L05_ID, MANDARIN_4B_L05_STAGES } from './data/stages';
export { MANDARIN_4B_L05_MISCONCEPTION_TAGS };
export type { Mandarin4bL05MisconceptionTag } from './data/misconceptions';
