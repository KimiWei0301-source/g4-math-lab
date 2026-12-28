import type { UnitManifest } from '../../types/unit';
import { MANDARIN_4B_L03_MISCONCEPTIONS } from './data/misconceptions';
import { MANDARIN_4B_L03_ID, MANDARIN_4B_L03_STAGES } from './data/stages';

export const mandarin4bL03Manifest: UnitManifest = {
  id: MANDARIN_4B_L03_ID,
  semesterId: 'g4s2',
  subject: 'mandarin',
  subjectLabel: '國語',
  gradeLabel: '翰林四下',
  unitCode: '第 3 課',
  title: '石虎兄妹',
  themeTitle: '淺山石虎守護站',
  description:
    '跟著李偉文筆下的石虎兄妹走進暮色淺山！從形近多音字與嘆詞語氣、第一人稱同理心與石虎特徵辨識、淺山危機與野放守護線，到友善共存保育思辨！',
  hubLabel: '石虎兄妹',
  accentColor: '#b45309',
  themeKey: 'leopardcat',
  stages: MANDARIN_4B_L03_STAGES,
  misconceptions: MANDARIN_4B_L03_MISCONCEPTIONS,
};

export { MANDARIN_4B_L03_ID, MANDARIN_4B_L03_STAGES } from './data/stages';
export {
  MANDARIN_4B_L03_MISCONCEPTIONS,
  MANDARIN_4B_L03_MISCONCEPTION_TAGS,
} from './data/misconceptions';
