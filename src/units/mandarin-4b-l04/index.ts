import type { UnitManifest } from '../../types/unit';
import { MANDARIN_4B_L04_MISCONCEPTIONS } from './data/misconceptions';
import { MANDARIN_4B_L04_ID, MANDARIN_4B_L04_STAGES } from './data/stages';

export const mandarin4bL04Manifest: UnitManifest = {
  id: MANDARIN_4B_L04_ID,
  semesterId: 'g4s2',
  subject: 'mandarin',
  subjectLabel: '國語',
  gradeLabel: '翰林四下',
  unitCode: '第 4 課',
  title: '阿里棒棒',
  themeTitle: '蘭嶼飛魚星海灣',
  description:
    '乘著晨曦海風航向蘭嶼！透過達悟族飛魚季抒情詩歌，掌握部件形近字與量詞、文化語詞、呼告與頂真接龍節奏、三月招魚到八月共享的海洋永續倫理！',
  hubLabel: '阿里棒棒',
  accentColor: '#0369a1',
  themeKey: 'flyingfish',
  stages: MANDARIN_4B_L04_STAGES,
  misconceptions: MANDARIN_4B_L04_MISCONCEPTIONS,
};

export { MANDARIN_4B_L04_ID, MANDARIN_4B_L04_STAGES } from './data/stages';
export {
  MANDARIN_4B_L04_MISCONCEPTIONS,
  MANDARIN_4B_L04_MISCONCEPTION_TAGS,
} from './data/misconceptions';
