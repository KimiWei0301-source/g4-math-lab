import type { UnitManifest } from '../../types/unit';
import { ENGLISH_UNIT03_MISCONCEPTIONS } from './data/misconceptions';
import { ENGLISH_UNIT03_ID, ENGLISH_UNIT03_STAGES } from './data/stages';

export const englishUnit03Manifest: UnitManifest = {
  id: ENGLISH_UNIT03_ID,
  subject: 'english',
  subjectLabel: '英語',
  gradeLabel: '康軒四上',
  unitCode: 'Unit 3',
  title: 'Be Honest',
  themeTitle: '失物招領英語偵探社',
  description:
    '搭配手動英文小喇叭，玩懂魔法靜音 e（i / i_e）、6 種文具與 an eraser、近 this 遠 that 問句、Yes, it is. 不縮寫與誠實歸還推理！',
  hubLabel: '偵探社',
  accentColor: '#4f46e5',
  themeKey: 'detective',
  stages: ENGLISH_UNIT03_STAGES,
  misconceptions: ENGLISH_UNIT03_MISCONCEPTIONS,
};
