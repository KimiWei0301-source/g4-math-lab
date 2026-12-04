import type { UnitManifest } from '../../types/unit';
import { UNIT10_MISCONCEPTIONS } from './data/misconceptions';
import { UNIT10_ID, UNIT10_STAGES } from './data/stages';

export const unit10Manifest: UnitManifest = {
  id: UNIT10_ID,
  subject: 'math',
  subjectLabel: '數學',
  gradeLabel: '康軒四上',
  unitCode: '第 10 單元',
  title: '統計圖',
  themeTitle: '棒球數據情報室',
  description:
    '化身職棒球探！親眼對齊刻度報讀長條圖與省略符號、繪製半格安打圖、判讀投手球速折線與紅藍並列對決圖！',
  hubLabel: '情報室',
  accentColor: '#ea580c',
  themeKey: 'charts',
  stages: UNIT10_STAGES,
  misconceptions: UNIT10_MISCONCEPTIONS,
};
