import type { UnitManifest } from '../types/unit';
import { unit08Manifest } from './math-4a-unit08';
import { unit09Manifest } from './math-4a-unit09';

/**
 * 全站已開放之單元清單（純資料清單，避免元件循環相依，供學習大廳與家長小筆記分頁共用）
 */
export const ALL_UNIT_MANIFESTS: UnitManifest[] = [unit08Manifest, unit09Manifest];
