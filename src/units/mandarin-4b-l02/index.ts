import type { UnitManifest } from '../../types/unit';
import {
  MANDARIN_4B_L02_MISCONCEPTIONS,
  MANDARIN_4B_L02_MISCONCEPTION_TAGS,
} from './data/misconceptions';
import { MANDARIN_4B_L02_ID, MANDARIN_4B_L02_STAGES } from './data/stages';

export const mandarin4bL02Manifest: UnitManifest = {
  id: MANDARIN_4B_L02_ID,
  semesterId: 'g4s2',
  subject: 'mandarin',
  subjectLabel: '國語',
  gradeLabel: '翰林四下',
  unitCode: '第 2 課',
  title: '綠色魔法學校',
  themeTitle: '綠色魔法建築館',
  description:
    '跟著黃惠鈴走進會呼吸的綠建築！從形近字與多音字、五大成語活用、互動自然通風與太陽能剖面實驗、移步換景與統整活動一說明手法，到居家節能減碳邏輯挑戰！',
  hubLabel: '綠魔法',
  accentColor: '#0f766e',
  themeKey: 'greenschool',
  stages: MANDARIN_4B_L02_STAGES,
  misconceptions: MANDARIN_4B_L02_MISCONCEPTIONS,
};

export { MANDARIN_4B_L02_ID, MANDARIN_4B_L02_STAGES } from './data/stages';
export { MANDARIN_4B_L02_MISCONCEPTION_TAGS };
