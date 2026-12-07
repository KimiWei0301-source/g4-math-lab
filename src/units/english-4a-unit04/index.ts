import type { UnitManifest } from '../../types/unit';
import { ENGLISH_UNIT04_MISCONCEPTIONS } from './data/misconceptions';
import { ENGLISH_UNIT04_ID, ENGLISH_UNIT04_STAGES } from './data/stages';

export const englishUnit04Manifest: UnitManifest = {
  id: ENGLISH_UNIT04_ID,
  subject: 'english',
  subjectLabel: '英語',
  gradeLabel: '康軒四上',
  unitCode: 'Unit 4',
  title: 'Earthquake Drill',
  themeTitle: '教室尋寶＆防災指揮官',
  description:
    '搭配手動英文小喇叭，玩懂魔法靜音 o_e、in / on / under 方位與 box / chair / desk、Where\'s 熱區尋寶、地震保命三步驟與防災物資部署！',
  hubLabel: '防災基地',
  accentColor: '#0e7490',
  themeKey: 'earthquake',
  stages: ENGLISH_UNIT04_STAGES,
  misconceptions: ENGLISH_UNIT04_MISCONCEPTIONS,
};
