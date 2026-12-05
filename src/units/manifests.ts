import type { SubjectMeta, UnitManifest } from '../types/unit';
import { unit06Manifest } from './math-4a-unit06';
import { unit07Manifest } from './math-4a-unit07';
import { unit08Manifest } from './math-4a-unit08';
import { unit09Manifest } from './math-4a-unit09';
import { unit10Manifest } from './math-4a-unit10';
import { scienceUnit03Manifest } from './science-4a-unit03';

/**
 * 全站跨科科目清單（模組化結構，未來可直接加入「社會」等科目）
 */
export const SUBJECT_CATALOG: SubjectMeta[] = [
  {
    id: 'math',
    label: '數學（康軒四上）',
    publisherLabel: '康軒四上數學',
    shortTabLabel: '數學（康軒四上）',
    bannerTagline: '康軒四上數學・五單元完整互動實驗室',
    bannerDescription: '涵蓋四上第 6～10 單元，每單元都有 5 大互動關卡與專屬榮譽徽章，動手玩懂原理！',
    accentColor: '#dc2626',
  },
  {
    id: 'science',
    label: '自然（南一四上）',
    publisherLabel: '南一四上自然',
    shortTabLabel: '自然（南一四上）',
    bannerTagline: '南一四上自然・光束神殿與太陽能實驗基地',
    bannerDescription: '動手做光影與平面鏡反射實驗、調校太陽能賽車與規劃低碳小鎮，玩懂科學不死背！',
    accentColor: '#0d9488',
  },
];

/**
 * 全站已開放之跨科單元清單（純資料清單避免循環相依）：
 * - 數學（康軒四上）：第 6、7、8、9、10 單元
 * - 自然（南一四上）：第 3 單元《光和能源》
 */
export const ALL_UNIT_MANIFESTS: UnitManifest[] = [
  unit06Manifest,
  unit07Manifest,
  unit08Manifest,
  unit09Manifest,
  unit10Manifest,
  scienceUnit03Manifest,
];
