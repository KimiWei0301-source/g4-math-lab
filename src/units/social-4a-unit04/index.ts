import type { UnitManifest } from '../../types/unit';
import { SOCIAL_UNIT04_MISCONCEPTIONS } from './data/misconceptions';
import { SOCIAL_UNIT04_ID, SOCIAL_UNIT04_STAGES } from './data/stages';

export const socialUnit04Manifest: UnitManifest = {
  id: SOCIAL_UNIT04_ID,
  subject: 'social',
  subjectLabel: '社會',
  gradeLabel: '康軒四上',
  unitCode: '第 4 單元',
  title: '家鄉的作息、節慶與節日',
  themeTitle: '時空行事曆策展人',
  description:
    '化身家鄉行事曆策展人！對照古今 24 小時作息圓盤、推理原漢歲時節慶因果、破解國曆與農曆雙軌月曆，打造多元尊重的家鄉年度文化展！',
  hubLabel: '策展室',
  accentColor: '#9f1239',
  themeKey: 'calendar',
  stages: SOCIAL_UNIT04_STAGES,
  misconceptions: SOCIAL_UNIT04_MISCONCEPTIONS,
};
