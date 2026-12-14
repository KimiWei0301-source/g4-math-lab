import type { UnitManifest } from '../../types/unit';
import { MANDARIN_L11_MISCONCEPTIONS } from './data/misconceptions';
import { MANDARIN_L11_ID, MANDARIN_L11_STAGES } from './data/stages';

export const mandarinL11Manifest: UnitManifest = {
  id: MANDARIN_L11_ID,
  subject: 'mandarin',
  subjectLabel: '國語',
  gradeLabel: '翰林四上',
  unitCode: '第 11 課',
  title: '美食島',
  themeTitle: '美食島真相探勘艦',
  description:
    '航向黃昏海面的神秘島嶼！從「刀／刁」部件與多音字、破折號短語拼裝、海底透視鏡、先喜後憂波浪線到源頭減塑思辨，讀懂反諷童話守護大海！',
  hubLabel: '美食島艦',
  accentColor: '#1d4ed8',
  themeKey: 'island',
  stages: MANDARIN_L11_STAGES,
  misconceptions: MANDARIN_L11_MISCONCEPTIONS,
};

export { MANDARIN_L11_ID, MANDARIN_L11_STAGES } from './data/stages';
