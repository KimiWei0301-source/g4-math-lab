import type { UnitManifest } from '../../types/unit';
import { MANDARIN_L07_MISCONCEPTIONS } from './data/misconceptions';
import { MANDARIN_L07_ID, MANDARIN_L07_STAGES } from './data/stages';

export const mandarinL07Manifest: UnitManifest = {
  id: MANDARIN_L07_ID,
  subject: 'mandarin',
  subjectLabel: '國語',
  gradeLabel: '翰林四上',
  unitCode: '第 7 課',
  title: '松鼠先生的麵包',
  themeTitle: '麵包樹上的烘焙屋',
  description:
    '走進松鼠先生的麵包樹烘焙屋！從造字部件與多音字推理、「如」字成語調味、情緒折線圖、布告欄啟事主編到因果矛盾思辨，重理解零罰寫！',
  hubLabel: '烘焙屋',
  accentColor: '#b45309',
  themeKey: 'bakery',
  stages: MANDARIN_L07_STAGES,
  misconceptions: MANDARIN_L07_MISCONCEPTIONS,
};
