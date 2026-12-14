import type { UnitManifest } from '../../types/unit';
import { MANDARIN_L09_MISCONCEPTIONS } from './data/misconceptions';
import { MANDARIN_L09_ID, MANDARIN_L09_STAGES } from './data/stages';

export const mandarinL09Manifest: UnitManifest = {
  id: MANDARIN_L09_ID,
  subject: 'mandarin',
  subjectLabel: '國語',
  gradeLabel: '翰林四上',
  unitCode: '第 9 課',
  title: '王子折箭',
  themeTitle: '王宮折箭小劇場',
  description:
    '走進王宮劇本小劇場！從「囪／囟」部件與多音字、語氣溫度計、讀懂劇本括號提示、四王子特質三幕結構到因果矛盾與團隊思辨，重理解零罰寫！',
  hubLabel: '折箭劇場',
  accentColor: '#4338ca',
  themeKey: 'palace',
  stages: MANDARIN_L09_STAGES,
  misconceptions: MANDARIN_L09_MISCONCEPTIONS,
};
