import type { UnitManifest } from '../../types/unit';
import { UNIT08_MISCONCEPTIONS } from './data/misconceptions';
import { UNIT08_ID, UNIT08_STAGES } from './data/stages';

export const unit08Manifest: UnitManifest = {
  id: UNIT08_ID,
  subject: 'math',
  subjectLabel: '數學',
  gradeLabel: '康軒四上',
  unitCode: '第 8 單元',
  title: '整數四則計算',
  themeTitle: '棒球隊經理指揮中心',
  description:
    '化身棒球隊裝備與戰術經理！透過球袋管理、販賣部收銀機、套餐括號機與計分板拆解，親眼搞懂兩步驟併式與四則順序！',
  hubLabel: '指揮中心',
  accentColor: '#15803d',
  themeKey: 'baseball',
  stages: UNIT08_STAGES,
  misconceptions: UNIT08_MISCONCEPTIONS,
};
