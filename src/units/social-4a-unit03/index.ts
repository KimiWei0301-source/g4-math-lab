import type { UnitManifest } from '../../types/unit';
import { SOCIAL_UNIT03_MISCONCEPTIONS } from './data/misconceptions';
import { SOCIAL_UNIT03_ID, SOCIAL_UNIT03_STAGES } from './data/stages';

export const socialUnit03Manifest: UnitManifest = {
  id: SOCIAL_UNIT03_ID,
  subject: 'social',
  subjectLabel: '社會',
  gradeLabel: '康軒四上',
  unitCode: '第 3 單元',
  title: '家鄉的傳統信仰與老街',
  themeTitle: '時空偵探：廟口與老街復興',
  description:
    '化身時空偵探與文化總監！推理原漢生活信仰因果、打造環保多元社區、解剖老街騎樓與牌樓智慧，為百年老街規劃活化再生藍圖！',
  hubLabel: '文化館',
  accentColor: '#9a3412',
  themeKey: 'heritage',
  stages: SOCIAL_UNIT03_STAGES,
  misconceptions: SOCIAL_UNIT03_MISCONCEPTIONS,
};
