import type { UnitManifest } from '../../types/unit';
import { MANDARIN_L10_MISCONCEPTIONS } from './data/misconceptions';
import { MANDARIN_L10_ID, MANDARIN_L10_STAGES } from './data/stages';

export const mandarinL10Manifest: UnitManifest = {
  id: MANDARIN_L10_ID,
  subject: 'mandarin',
  subjectLabel: '國語',
  gradeLabel: '翰林四上',
  unitCode: '第 10 課',
  title: '海中的熱帶雨林',
  themeTitle: '珊瑚礁海洋探索館',
  description:
    '潛入繽紛珊瑚礁探索館！從「艹／敬」部件與多音字、「息」字成語、長句縮寫剪刀手、互動珊瑚白化實驗到海洋保育思辨，重理解零罰寫！',
  hubLabel: '珊瑚礁館',
  accentColor: '#0e7490',
  themeKey: 'coral',
  stages: MANDARIN_L10_STAGES,
  misconceptions: MANDARIN_L10_MISCONCEPTIONS,
};

export { MANDARIN_L10_ID, MANDARIN_L10_STAGES } from './data/stages';
