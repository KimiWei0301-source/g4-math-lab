import type { UnitManifest } from '../../types/unit';
import { DEEP_THINKING_MISCONCEPTIONS } from './data/misconceptions';
import { DEEP_THINKING_STAGES, MATH_DEEP_THINKING_ID } from './data/stages';

export const mathDeepThinkingManifest: UnitManifest = {
  id: MATH_DEEP_THINKING_ID,
  subject: 'math',
  subjectLabel: '數學',
  gradeLabel: '康軒四上',
  unitCode: '特別館',
  title: '數學深度思考館',
  themeTitle: '低計算、高思考思維實驗室',
  description:
    '深度不等於苦算！涵蓋變因推演、反例獵人、WODB 四選一多視角、逆向借位造題與 F1×棒球×精靈跨單元總決賽！',
  hubLabel: '思考館',
  accentColor: '#b45309',
  themeKey: 'deepthink',
  stages: DEEP_THINKING_STAGES,
  misconceptions: DEEP_THINKING_MISCONCEPTIONS,
};
