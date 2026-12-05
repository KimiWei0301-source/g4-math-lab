import type { UnitManifest } from '../../types/unit';
import { SCIENCE_UNIT03_MISCONCEPTIONS } from './data/misconceptions';
import { SCIENCE_UNIT03_ID, SCIENCE_UNIT03_STAGES } from './data/stages';

export const scienceUnit03Manifest: UnitManifest = {
  id: SCIENCE_UNIT03_ID,
  subject: 'science',
  subjectLabel: '自然',
  gradeLabel: '南一四上',
  unitCode: '第 3 單元',
  title: '光和能源',
  themeTitle: '光束神殿與太陽能賽道',
  description:
    '化身光能首席科學家！動手操控影子方向、在精靈神殿架設平面鏡反射光束、為太陽能賽車充能，並規劃低碳小鎮綠能供電！',
  hubLabel: '光能基地',
  accentColor: '#0d9488',
  themeKey: 'optics',
  stages: SCIENCE_UNIT03_STAGES,
  misconceptions: SCIENCE_UNIT03_MISCONCEPTIONS,
};
