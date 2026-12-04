import type { UnitManifest } from '../../types/unit';
import { UNIT06_MISCONCEPTIONS } from './data/misconceptions';
import { UNIT06_ID, UNIT06_STAGES } from './data/stages';

export const unit06Manifest: UnitManifest = {
  id: UNIT06_ID,
  subject: 'math',
  subjectLabel: '數學',
  gradeLabel: '康軒四上',
  unitCode: '第 6 單元',
  title: '三角形',
  themeTitle: '精靈護盾鍛造所',
  description:
    '用能量尺量邊長、拿 90° 角尺測角度、在發光釘板親手鍛造三角形，並旋轉翻轉疊合找出全等護盾的祕密！',
  hubLabel: '鍛造所',
  accentColor: '#7c3aed',
  themeKey: 'shield',
  stages: UNIT06_STAGES,
  misconceptions: UNIT06_MISCONCEPTIONS,
};
