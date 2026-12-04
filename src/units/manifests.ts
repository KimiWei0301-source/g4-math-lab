import type { UnitManifest } from '../types/unit';
import { unit06Manifest } from './math-4a-unit06';
import { unit07Manifest } from './math-4a-unit07';
import { unit08Manifest } from './math-4a-unit08';
import { unit09Manifest } from './math-4a-unit09';
import { unit10Manifest } from './math-4a-unit10';

/**
 * 全站已開放之單元清單（依康軒四上課本順序：第 6、7、8、9、10 單元；純資料清單避免循環相依）
 */
export const ALL_UNIT_MANIFESTS: UnitManifest[] = [
  unit06Manifest,
  unit07Manifest,
  unit08Manifest,
  unit09Manifest,
  unit10Manifest,
];
