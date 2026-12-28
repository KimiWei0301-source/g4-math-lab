import type { UnitManifest } from '../../types/unit';
import { MANDARIN_4B_L06_MISCONCEPTIONS } from './data/misconceptions';
import { MANDARIN_4B_L06_ID, MANDARIN_4B_L06_STAGES } from './data/stages';

export const mandarin4bL06Manifest: UnitManifest = {
  id: MANDARIN_4B_L06_ID,
  semesterId: 'g4s2',
  subject: 'mandarin',
  subjectLabel: '國語',
  gradeLabel: '翰林四下',
  unitCode: '第 6 課',
  title: '阿公的祕密',
  themeTitle: '桐花擂茶故事屋',
  description:
    '跟著阿公走進四、五月雪白油桐花盛開的客家山林！從形近多音字辨析、賞花疊詞品味、譬喻與擬人魔法、客家擂茶解碼，到體會祖孫親情與生活分享思辨！',
  hubLabel: '阿公祕密',
  accentColor: '#7c3aed',
  themeKey: 'tungblossom',
  stages: MANDARIN_4B_L06_STAGES,
  misconceptions: MANDARIN_4B_L06_MISCONCEPTIONS,
};

export { MANDARIN_4B_L06_ID, MANDARIN_4B_L06_STAGES } from './data/stages';
export {
  MANDARIN_4B_L06_MISCONCEPTIONS,
  MANDARIN_4B_L06_MISCONCEPTION_TAGS,
  type Mandarin4bL06MisconceptionTag,
} from './data/misconceptions';
