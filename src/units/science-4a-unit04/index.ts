import type { UnitManifest } from '../../types/unit';
import { SCIENCE_UNIT04_MISCONCEPTIONS } from './data/misconceptions';
import { SCIENCE_UNIT04_ID, SCIENCE_UNIT04_STAGES } from './data/stages';

export const scienceUnit04Manifest: UnitManifest = {
  id: SCIENCE_UNIT04_ID,
  subject: 'science',
  subjectLabel: '自然',
  gradeLabel: '南一四上',
  unitCode: '第 4 單元',
  title: '電路好好玩',
  themeTitle: '球場照明與電路實驗桌',
  description:
    '化身球場電機工程師！親手接通通路避開短路、夾測導體與鉛筆芯、實測燈泡並聯拆燈與 LED 極性，守護安全用電與電池回收！',
  hubLabel: '配電室',
  accentColor: '#2563eb',
  themeKey: 'circuits',
  stages: SCIENCE_UNIT04_STAGES,
  misconceptions: SCIENCE_UNIT04_MISCONCEPTIONS,
};
