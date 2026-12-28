import type { UnitManifest } from '../../types/unit';
import {
  MANDARIN_4B_L01_MISCONCEPTIONS,
  MANDARIN_4B_L01_MISCONCEPTION_TAGS,
} from './data/misconceptions';
import { MANDARIN_4B_L01_ID, MANDARIN_4B_L01_STAGES } from './data/stages';

export const mandarin4bL01Manifest: UnitManifest = {
  id: MANDARIN_4B_L01_ID,
  semesterId: 'g4s2',
  subject: 'mandarin',
  subjectLabel: '國語',
  gradeLabel: '翰林四下',
  unitCode: '第 1 課',
  title: '稻間鴨',
  themeTitle: '稻田圖像詩工坊',
  description:
    '走進林世仁充滿童趣的 5×5 稻田圖像詩！從「甲／申」辨字與多音字、「甲甲甲」雙關解碼、互動圖像詩四階段演變、稻間鴨自然農法分工到生態邏輯思辨！',
  hubLabel: '稻間鴨',
  accentColor: '#15803d',
  themeKey: 'paddy',
  stages: MANDARIN_4B_L01_STAGES,
  misconceptions: MANDARIN_4B_L01_MISCONCEPTIONS,
};

export { MANDARIN_4B_L01_ID, MANDARIN_4B_L01_STAGES, MANDARIN_4B_L01_MISCONCEPTION_TAGS };
