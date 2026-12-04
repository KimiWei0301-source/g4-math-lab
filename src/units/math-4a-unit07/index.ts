import type { UnitManifest } from '../../types/unit';
import { UNIT07_MISCONCEPTIONS } from './data/misconceptions';
import { UNIT07_ID, UNIT07_STAGES } from './data/stages';

export const unit07Manifest: UnitManifest = {
  id: UNIT07_ID,
  subject: 'math',
  subjectLabel: '數學',
  gradeLabel: '康軒四上',
  unitCode: '第 7 單元',
  title: '小數',
  themeTitle: 'F1 賽道計時塔',
  description:
    '組裝二位小數計時晶片、用捲尺換算公尺與公分、逐位比大小，並親手對齊小數點精算毫秒進站秒差！',
  hubLabel: '計時塔',
  accentColor: '#0284c7',
  themeKey: 'timing',
  stages: UNIT07_STAGES,
  misconceptions: UNIT07_MISCONCEPTIONS,
};
