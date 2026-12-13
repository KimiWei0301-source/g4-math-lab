import type { UnitManifest } from '../../types/unit';
import { MANDARIN_L08_MISCONCEPTIONS } from './data/misconceptions';
import { MANDARIN_L08_ID, MANDARIN_L08_STAGES } from './data/stages';

export const mandarinL08Manifest: UnitManifest = {
  id: MANDARIN_L08_ID,
  subject: 'mandarin',
  subjectLabel: '國語',
  gradeLabel: '翰林四上',
  unitCode: '第 8 課',
  title: '平凡的大俠',
  themeTitle: '雨天騎樓俠義館',
  description:
    '走進下大雨的暖心騎樓！從「屯」部件與多音字推理、相似詞替換、慢動作擴寫、倒敘時光軸到因果矛盾與大俠思辨，重理解零罰寫！',
  hubLabel: '俠義館',
  accentColor: '#b91c1c',
  themeKey: 'hero',
  stages: MANDARIN_L08_STAGES,
  misconceptions: MANDARIN_L08_MISCONCEPTIONS,
};
