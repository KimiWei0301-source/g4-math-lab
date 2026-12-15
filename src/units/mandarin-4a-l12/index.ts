import type { UnitManifest } from '../../types/unit';
import { MANDARIN_L12_MISCONCEPTIONS } from './data/misconceptions';
import { MANDARIN_L12_ID, MANDARIN_L12_STAGES } from './data/stages';

export const mandarinL12Manifest: UnitManifest = {
  id: MANDARIN_L12_ID,
  subject: 'mandarin',
  subjectLabel: '國語',
  gradeLabel: '翰林四上',
  unitCode: '第 12 課',
  title: '寧靜的音樂會',
  themeTitle: '深海寧靜音樂廳',
  description:
    '壓軸收官第肆單元！品味林煥彰的深海兒童詩：從「夂／夊」辨字與多音字、多義詞「教養」、深海詩歌意象共鳴、三課主旨整合到有教養海洋嘉賓思辨！',
  hubLabel: '音樂廳',
  accentColor: '#6d28d9',
  themeKey: 'concert',
  stages: MANDARIN_L12_STAGES,
  misconceptions: MANDARIN_L12_MISCONCEPTIONS,
};

export { MANDARIN_L12_ID, MANDARIN_L12_STAGES } from './data/stages';
