import { DEFAULT_SEMESTER_ID, type SemesterId } from '../core/semesterPacks';
import type { SubjectMeta, UnitManifest } from '../types/unit';
import { englishUnit03Manifest } from './english-4a-unit03';
import { englishUnit04Manifest } from './english-4a-unit04';
import { g4s2MathU1Manifest } from './g4s2/mathU1MultiDigitMulDiv';
import { g4s2MathU2Manifest } from './g4s2/mathU2Quadrilaterals';
import { g4s2MathU3Manifest } from './g4s2/mathU3Rounding';
import { g4s2MathU4Manifest } from './g4s2/mathU4Patterns';
import { g4s2MathU5Manifest } from './g4s2/mathU5DecimalMul';
import { g4s2ScienceU1Manifest } from './g4s2-science-u1';
import { g4s2ScienceU2Manifest } from './g4s2-science-u2';
import { g4s2SocialU1Manifest } from './g4s2-social-u1';
import { g4s2SocialU2Manifest } from './g4s2-social-u2';
import { g4s2EnglishU1Manifest } from './g4s2-english-u1';
import { g4s2EnglishU2Manifest } from './g4s2-english-u2';
import { mandarinL07Manifest } from './mandarin-4a-l07';
import { mandarinL08Manifest } from './mandarin-4a-l08';
import { mandarinL09Manifest } from './mandarin-4a-l09';
import { mandarinL10Manifest } from './mandarin-4a-l10';
import { mandarinL11Manifest } from './mandarin-4a-l11';
import { mandarinL12Manifest } from './mandarin-4a-l12';
import { mandarin4bL01Manifest } from './mandarin-4b-l01';
import { mandarin4bL02Manifest } from './mandarin-4b-l02';
import { mandarin4bL03Manifest } from './mandarin-4b-l03';
import { mandarin4bL04Manifest } from './mandarin-4b-l04';
import { mandarin4bL05Manifest } from './mandarin-4b-l05';
import { mandarin4bL06Manifest } from './mandarin-4b-l06';
import { mathDeepThinkingManifest } from './math-4a-deep-thinking';
import { unit06Manifest } from './math-4a-unit06';
import { unit07Manifest } from './math-4a-unit07';
import { unit08Manifest } from './math-4a-unit08';
import { unit09Manifest } from './math-4a-unit09';
import { unit10Manifest } from './math-4a-unit10';
import { scienceUnit03Manifest } from './science-4a-unit03';
import { scienceUnit04Manifest } from './science-4a-unit04';
import { socialUnit03Manifest } from './social-4a-unit03';
import { socialUnit04Manifest } from './social-4a-unit04';

/**
 * 全站五科跨科科目清單（數學｜自然｜社會｜英語｜國語，模組化結構可隨時擴充新單元）
 */
export const SUBJECT_CATALOG: SubjectMeta[] = [
  {
    id: 'math',
    label: '數學（康軒四上）',
    publisherLabel: '康軒四上數學',
    shortTabLabel: '數學（康軒四上）',
    bannerTagline: '康軒四上數學・五單元＋深度思考特別館',
    bannerDescription: '涵蓋四上第 6～10 單元與金色特別館《數學深度思考館》，低計算高思考，動手玩懂原理！',
    accentColor: '#dc2626',
  },
  {
    id: 'science',
    label: '自然（南一四上）',
    publisherLabel: '南一四上自然',
    shortTabLabel: '自然（南一四上）',
    bannerTagline: '南一四上自然・光能與電路雙單元互動基地',
    bannerDescription: '動手操作光影鏡面反射、太陽能賽車、通路短路與球場串並聯照明，玩懂科學不死背！',
    accentColor: '#0d9488',
  },
  {
    id: 'social',
    label: '社會（康軒四上）',
    publisherLabel: '康軒四上社會',
    shortTabLabel: '社會（康軒四上）',
    bannerTagline: '康軒四上社會・信仰老街與作息節慶雙單元文化館',
    bannerDescription: '從生活難題推理原漢傳統信仰與老街智慧，對照古今作息與雙軌行事曆，懂脈絡不死背！',
    accentColor: '#9a3412',
  },
  {
    id: 'english',
    label: '英語（康軒四上）',
    publisherLabel: '康軒四上英語',
    shortTabLabel: '英語（康軒四上）',
    bannerTagline: '康軒四上英語・Wonder World 3 雙單元互動基地',
    bannerDescription: '搭配手動英文小喇叭（不自動播放），動手玩懂靜音 i_e ∕ o_e、誠實招領、教室方位與地震防災！',
    accentColor: '#4f46e5',
  },
  {
    id: 'mandarin',
    label: '國語（翰林四上）',
    publisherLabel: '翰林四上國語',
    shortTabLabel: '國語（翰林四上）',
    bannerTagline: '翰林四上國語・「一課一館」L7～L12 全滿編',
    bannerDescription: '重理解不死背、零罰寫零中文朗讀！L7～L12 六課全數上線！',
    accentColor: '#15803d',
  },
];

/**
 * 全站已開放之跨科單元清單（純資料清單避免循環相依）：
 * - g4s1（四上期末，18 大館／90 枚徽章）：數 6 館、自 2 館、社 2 館、英 2 館、國 6 館
 * - g4s2（四下期中，17 大館／85 枚徽章）：康軒四下數學 U1–U5（25 枚徽章）＋ 南一四下自然 U1–U2（10 枚徽章）＋ 康軒四下社會 U1–U2（10 枚徽章）＋ 康軒四下英語 U1–U2（10 枚徽章）＋ 翰林四下國語 L1–L6（30 枚徽章）
 */
export const ALL_UNIT_MANIFESTS: UnitManifest[] = [
  unit06Manifest,
  unit07Manifest,
  unit08Manifest,
  unit09Manifest,
  unit10Manifest,
  mathDeepThinkingManifest,
  scienceUnit03Manifest,
  scienceUnit04Manifest,
  socialUnit03Manifest,
  socialUnit04Manifest,
  englishUnit03Manifest,
  englishUnit04Manifest,
  mandarinL07Manifest,
  mandarinL08Manifest,
  mandarinL09Manifest,
  mandarinL10Manifest,
  mandarinL11Manifest,
  mandarinL12Manifest,
  g4s2MathU1Manifest,
  g4s2MathU2Manifest,
  g4s2MathU3Manifest,
  g4s2MathU4Manifest,
  g4s2MathU5Manifest,
  g4s2ScienceU1Manifest,
  g4s2ScienceU2Manifest,
  g4s2SocialU1Manifest,
  g4s2SocialU2Manifest,
  g4s2EnglishU1Manifest,
  g4s2EnglishU2Manifest,
  mandarin4bL01Manifest,
  mandarin4bL02Manifest,
  mandarin4bL03Manifest,
  mandarin4bL04Manifest,
  mandarin4bL05Manifest,
  mandarin4bL06Manifest,
];

/** 取得單元 Manifest 所屬學期 ID（未標記預設為 'g4s1' 四上期末） */
export function getManifestSemesterId(manifest: Pick<UnitManifest, 'semesterId'>): SemesterId {
  return manifest.semesterId ?? DEFAULT_SEMESTER_ID;
}

/** 依學期查詢所屬單元清單 */
export function getUnitsBySemester(semesterId: SemesterId): UnitManifest[] {
  return ALL_UNIT_MANIFESTS.filter(
    (manifest) => getManifestSemesterId(manifest) === semesterId
  );
}

/** 計算指定學期的總榮譽徽章數 */
export function getTotalBadgeCountBySemester(semesterId: SemesterId): number {
  return getUnitsBySemester(semesterId).reduce(
    (sum, manifest) => sum + manifest.stages.length,
    0
  );
}

/** 依 unitId 查回所屬學期 ID（找不到或未標記皆安全回退 'g4s1'） */
export function getUnitSemesterId(unitId: string | null | undefined): SemesterId {
  if (!unitId) return DEFAULT_SEMESTER_ID;
  const found = ALL_UNIT_MANIFESTS.find((manifest) => manifest.id === unitId);
  return found ? getManifestSemesterId(found) : DEFAULT_SEMESTER_ID;
}
