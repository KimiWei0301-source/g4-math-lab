import type { UnitManifest } from '../../types/unit';
import { UNIT09_MISCONCEPTIONS } from './data/misconceptions';
import { UNIT09_ID, UNIT09_STAGES } from './data/stages';

export const unit09Manifest: UnitManifest = {
  id: UNIT09_ID,
  subject: 'math',
  subjectLabel: '數學',
  gradeLabel: '康軒四上',
  unitCode: '第 9 單元',
  title: '分數',
  themeTitle: 'F1 賽車極速維修站',
  description:
    '透過透明刻度油箱與整桶封箱、開蓋倒油操作，親眼理解真分數、假分數、帶分數與同分母加減及整數倍！',
  hubLabel: '車庫',
  accentColor: '#dc2626',
  themeKey: 'f1',
  stages: UNIT09_STAGES,
  misconceptions: UNIT09_MISCONCEPTIONS,
};
