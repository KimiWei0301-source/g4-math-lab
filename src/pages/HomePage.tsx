import React from 'react';
import {
  ArrowLeft,
  Award,
  BookOpenText,
  CheckCircle2,
  ChevronRight,
  Compass,
  FlaskConical,
  Landmark,
  Languages,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ParentNotesDrawer } from '../components/ParentNotesDrawer';
import { BaseStorybookFrame } from '../components/StorybookFrame';
import { ScienceCircuitCompareSvg } from '../components/atlas/illustrations/ScienceCircuitCompareSvg';
import { ScienceLightEnergySvg } from '../components/atlas/illustrations/ScienceLightEnergySvg';
import {
  DEFAULT_SEMESTER_ID,
  getSemesterPack,
  SEMESTER_PACKS,
  type SemesterId,
} from '../core/semesterPacks';
import { useProgress } from '../storage/ProgressContext';
import type { SubjectId } from '../types/unit';
import { DetectiveClubEmblemGraphic } from '../units/english-4a-unit03/components/EnglishUnit03Badges';
import { EarthquakeDrillEmblemGraphic } from '../units/english-4a-unit04/components/EnglishUnit04Badges';
import {
  ENGLISH_G4S2_STORYBOOK_META,
  ENGLISH_STORYBOOK_ASSETS,
} from '../units/english-shared/englishStorybookAssets';
import { MathU1EmblemSvg } from '../units/g4s2/MathU1Game';
import { MathU2EmblemSvg } from '../units/g4s2/MathU2Game';
import { MathU3EmblemSvg } from '../units/g4s2/MathU3Game';
import { MathU4EmblemSvg } from '../units/g4s2/MathU4Game';
import { MathU5EmblemSvg } from '../units/g4s2/MathU5Game';
import { Science4bU1EmblemSvg } from '../units/g4s2-science-u1';
import { Science4bU2EmblemSvg } from '../units/g4s2-science-u2';
import { Social4bU1EmblemSvg } from '../units/g4s2-social-u1';
import { Social4bU2EmblemSvg } from '../units/g4s2-social-u2';
import { English4bU1EmblemSvg } from '../units/g4s2-english-u1';
import { English4bU2EmblemSvg } from '../units/g4s2-english-u2';
import { BakeryEmblemGraphic } from '../units/mandarin-4a-l07/components/MandarinL07Badges';
import { HeroUmbrellaEmblemGraphic } from '../units/mandarin-4a-l08/components/MandarinL08Badges';
import { PalaceArrowsEmblemGraphic } from '../units/mandarin-4a-l09/components/MandarinL09Badges';
import { CoralReefEmblemGraphic } from '../units/mandarin-4a-l10/components/MandarinL10Badges';
import { FoodIslandEmblemGraphic } from '../units/mandarin-4a-l11/components/MandarinL11Badges';
import { QuietConcertEmblemGraphic } from '../units/mandarin-4a-l12/components/MandarinL12Badges';
import { RiceDucksEmblemGraphic } from '../units/mandarin-4b-l01/components/Mandarin4bL01Badges';
import { GreenMagicSchoolEmblemGraphic } from '../units/mandarin-4b-l02/components/Mandarin4bL02Badges';
import { LeopardCatsEmblemGraphic } from '../units/mandarin-4b-l03/components/Mandarin4bL03Badges';
import { FlyingFishEmblemGraphic } from '../units/mandarin-4b-l04/components/Mandarin4bL04Badges';
import { ChildrensDayEmblemGraphic } from '../units/mandarin-4b-l05/components/Mandarin4bL05Badges';
import { GrandpaSecretEmblemGraphic } from '../units/mandarin-4b-l06/components/Mandarin4bL06Badges';
import {
  MANDARIN_STORYBOOK_META,
  MANDARIN_UNIT_STORYBOOK_KEY,
} from '../units/mandarin-shared/mandarinStorybookAssets';
import { getTotalBadgeCountBySemester, SUBJECT_CATALOG } from '../units/manifests';
import { DeepThinkingEmblemGraphic } from '../units/math-4a-deep-thinking/components/DeepThinkingBadges';
import { SpiritShieldEmblemGraphic } from '../units/math-4a-unit06/components/ShieldBadges';
import { TimingTowerEmblemGraphic } from '../units/math-4a-unit07/components/TimingBadges';
import { BaseballEmblemGraphic } from '../units/math-4a-unit08/components/BaseballBadges';
import { F1CarGraphic } from '../units/math-4a-unit09/components/F1CarTrack';
import { DataRoomEmblemGraphic } from '../units/math-4a-unit10/components/ChartBadges';
import { getMathStorybookAssetByUnitId } from '../units/math-shared/mathStorybookAssets';
import {
  getRegisteredUnitsBySemester,
  getUnitsBySubject,
  UNIT_REGISTRY,
  UPCOMING_UNITS,
} from '../units/registry';
import { LightTempleEmblemGraphic } from '../units/science-4a-unit03/components/ScienceBadges';
import { CircuitLabEmblemGraphic } from '../units/science-4a-unit04/components/CircuitBadges';
import { HeritageEmblemGraphic } from '../units/social-4a-unit03/components/SocialBadges';
import { CalendarCuratorEmblemGraphic } from '../units/social-4a-unit04/components/CalendarBadges';
import {
  SOCIAL_G4S2_STORYBOOK_META,
  SOCIAL_STORYBOOK_ASSETS,
} from '../units/social-shared/socialStorybookAssets';
import { SCIENCE_STORYBOOK_META } from '../utils/scienceStorybookAssets';

export interface HomePageProps {
  /** null 表示位於五科全能學習大廳；指定 unitId 時顯示該單元專屬大廳 */
  activeUnitId: string | null;
  activeSubject: SubjectId;
  /** 目前選取之學期包 ID（預設 'g4s1' 四上期末） */
  activeSemesterId?: SemesterId;
  /** 切換學期包回呼 */
  onSelectSemester?: (semesterId: SemesterId) => void;
  onSelectSubject: (subject: SubjectId) => void;
  onBackToLobby: () => void;
  onSelectUnit: (unitId: string) => void;
  onSelectStage: (unitId: string, stageId: string) => void;
  atlasMasteredCount?: number;
  atlasTotalCount?: number;
  onOpenVisualAtlas?: () => void;
  feynmanTaughtCount?: number;
  feynmanTotalCount?: number;
  onOpenFeynmanLab?: () => void;
  mockExamCompletedCount?: number;
  mockExamTotalSubjects?: number;
  onOpenMockExam?: () => void;
}

const COMING_SOON_SUBJECT_CARDS: readonly {
  id: SubjectId;
  name: string;
  previewTopic: string;
  cardClass: string;
  badgeClass: string;
  iconBgClass: string;
}[] = [
  {
    id: 'math',
    name: '數學',
    previewTopic: '四下單元卡匣插槽已備妥',
    cardClass: 'bg-gradient-to-br from-white via-amber-50/70 to-orange-50/60 border-amber-400',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    iconBgClass: 'bg-amber-500 text-slate-950',
  },
  {
    id: 'science',
    name: '自然',
    previewTopic: '四下自然探究實驗室插槽',
    cardClass: 'bg-gradient-to-br from-white via-teal-50/70 to-emerald-50/60 border-teal-400',
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-300',
    iconBgClass: 'bg-teal-500 text-slate-950',
  },
  {
    id: 'social',
    name: '社會',
    previewTopic: '四下家鄉文化脈絡館插槽',
    cardClass: 'bg-gradient-to-br from-white via-orange-50/70 to-rose-50/55 border-orange-400',
    badgeClass: 'bg-orange-100 text-orange-900 border-orange-300',
    iconBgClass: 'bg-orange-500 text-white',
  },
  {
    id: 'english',
    name: '英語',
    previewTopic: '四下手動朗讀互動基地插槽',
    cardClass: 'bg-gradient-to-br from-white via-indigo-50/70 to-sky-50/60 border-indigo-400',
    badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    iconBgClass: 'bg-indigo-500 text-white',
  },
  {
    id: 'mandarin',
    name: '國語',
    previewTopic: '四下一課一館深度閱讀插槽',
    cardClass: 'bg-gradient-to-br from-white via-emerald-50/70 to-teal-50/55 border-emerald-400',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    iconBgClass: 'bg-emerald-600 text-white',
  },
];

const READY_ENGINE_BADGES = [
  {
    id: 'units',
    icon: '🎯',
    title: '主線互動大館引擎',
    detail: '受控隨機＋動手操弄＋高階邏輯關',
    accentClass: 'border-amber-300 bg-amber-50/70 text-amber-950',
  },
  {
    id: 'atlas',
    icon: '🗺️',
    title: '圖像記憶圖鑑引擎',
    detail: '空間看圖記憶＋免拖曳點選拼圖',
    accentClass: 'border-emerald-300 bg-emerald-50/70 text-emerald-950',
  },
  {
    id: 'feynman',
    icon: '🦊',
    title: '星狐費曼特訓引擎',
    detail: '30 秒抓迷思＋親子口說檢核蓋章',
    accentClass: 'border-sky-300 bg-sky-50/70 text-sky-950',
  },
  {
    id: 'mock-exam',
    icon: '🏆',
    title: '期末模擬考診斷引擎',
    detail: '防膩零重複＋考後三合一補強門',
    accentClass: 'border-violet-300 bg-violet-50/70 text-violet-950',
  },
] as const;

const DUAL_STORYBOOK_COVERS: Record<
  string,
  {
    readonly assetKey: string;
    readonly src: string;
    readonly alt: string;
    readonly objectPositionClass?: string;
  }
> = {
  'social-4a-unit03': {
    assetKey: 'u3OldStreetRevival',
    src: SOCIAL_STORYBOOK_ASSETS.u3OldStreetRevival,
    alt: '紅磚巴洛克立面、傳統工坊與親子漫步的老街活化共生水彩繪本插畫',
  },
  'social-4a-unit04': {
    assetKey: 'u4PastPresentClock',
    src: SOCIAL_STORYBOOK_ASSETS.u4PastPresentClock,
    alt: '左側傳統三合院梯田農耕與右側現代學校捷運夜間超商診所對比水彩繪本插畫',
  },
  'english-4a-unit03': {
    assetKey: 'u3HonestReturn',
    src: ENGLISH_STORYBOOK_ASSETS.u3HonestReturn,
    alt: '走廊微笑歸還筆袋鉛筆與前排木桌文具的水彩繪本插畫',
  },
  'english-4a-unit04': {
    assetKey: 'u4EarthquakeDrill',
    src: ENGLISH_STORYBOOK_ASSETS.u4EarthquakeDrill,
    alt: '教室地震防災演練與老師冷靜引導的水彩繪本插畫',
  },
  g4s2_science_u1: {
    assetKey: SCIENCE_STORYBOOK_META.g4s2U1ForcesMechaSub.key,
    src: SCIENCE_STORYBOOK_META.g4s2U1ForcesMechaSub.src,
    alt: SCIENCE_STORYBOOK_META.g4s2U1ForcesMechaSub.alt,
    objectPositionClass: SCIENCE_STORYBOOK_META.g4s2U1ForcesMechaSub.cardObjectPosition,
  },
  g4s2_science_u2: {
    assetKey: SCIENCE_STORYBOOK_META.g4s2U2InsectsDinoCamp.key,
    src: SCIENCE_STORYBOOK_META.g4s2U2InsectsDinoCamp.src,
    alt: SCIENCE_STORYBOOK_META.g4s2U2InsectsDinoCamp.alt,
    objectPositionClass: SCIENCE_STORYBOOK_META.g4s2U2InsectsDinoCamp.cardObjectPosition,
  },
  g4s2_social_u1: {
    assetKey: SOCIAL_G4S2_STORYBOOK_META.g4s2U1IndustriesBrickCity.key,
    src: SOCIAL_G4S2_STORYBOOK_META.g4s2U1IndustriesBrickCity.src,
    alt: SOCIAL_G4S2_STORYBOOK_META.g4s2U1IndustriesBrickCity.alt,
    objectPositionClass: SOCIAL_G4S2_STORYBOOK_META.g4s2U1IndustriesBrickCity.cardObjectPosition,
  },
  g4s2_social_u2: {
    assetKey: SOCIAL_G4S2_STORYBOOK_META.g4s2U2PopulationRailDispatch.key,
    src: SOCIAL_G4S2_STORYBOOK_META.g4s2U2PopulationRailDispatch.src,
    alt: SOCIAL_G4S2_STORYBOOK_META.g4s2U2PopulationRailDispatch.alt,
    objectPositionClass:
      SOCIAL_G4S2_STORYBOOK_META.g4s2U2PopulationRailDispatch.cardObjectPosition,
  },
  g4s2_english_u1: {
    assetKey: ENGLISH_G4S2_STORYBOOK_META.g4s2U1RoomsDetectiveHouse.key,
    src: ENGLISH_G4S2_STORYBOOK_META.g4s2U1RoomsDetectiveHouse.src,
    alt: ENGLISH_G4S2_STORYBOOK_META.g4s2U1RoomsDetectiveHouse.alt,
    objectPositionClass: ENGLISH_G4S2_STORYBOOK_META.g4s2U1RoomsDetectiveHouse.cardObjectPosition,
  },
  g4s2_english_u2: {
    assetKey: ENGLISH_G4S2_STORYBOOK_META.g4s2U2ActionsSportsClub.key,
    src: ENGLISH_G4S2_STORYBOOK_META.g4s2U2ActionsSportsClub.src,
    alt: ENGLISH_G4S2_STORYBOOK_META.g4s2U2ActionsSportsClub.alt,
    objectPositionClass: ENGLISH_G4S2_STORYBOOK_META.g4s2U2ActionsSportsClub.cardObjectPosition,
  },
};

/** 首頁 3×2 寬幅卡片專屬精簡單行短標（確保 1024×768 與 1440×900 零省略號，完整說明仍保留於各單元大廳橫幅） */
const COMPACT_CARD_SHORT_DESCRIPTIONS: Record<string, string> = {
  'math-4a-unit06': '能量尺量邊測角、釘板鍛造與全等疊合',
  'math-4a-unit07': '二位小數晶片、公尺公分換算與秒差精算',
  'math-4a-unit08': '兩步驟併式、先乘除後加減與括號拆解',
  'math-4a-unit09': '透明刻度油箱玩懂真假帶分數與同分母',
  'math-4a-unit10': '長條圖省略符號、半格作圖與折線判讀',
  'math-4a-deep-thinking': '變因推演、反例獵人、WODB 與跨單元決賽',
  'mandarin-4a-l07': '部件多音字、如字成語、情緒曲線與啟事',
  'mandarin-4a-l08': '屯字多音字、相似詞、慢動作擴寫與倒敘',
  'mandarin-4a-l09': '囪囟辨字、語氣溫度計、讀劇本與三幕結構',
  'mandarin-4a-l10': '艹敬辨字、息字成語、長句縮寫與珊瑚白化',
  'mandarin-4a-l11': '刀刁多音字、破折號短語、透視鏡與海浪線',
  'mandarin-4a-l12': '夂夊多音字、教養多義詞、詩意舞台與主旨',
  g4s2_math_u1: '三位數乘除直式、尾零倍增與餘數補零',
  g4s2_math_u2: '垂直平行、五類四邊形、對角線與格點畫線',
  g4s2_math_u3: '無條件進入捨去、四捨五入與先估再算',
  g4s2_math_u4: '週期彩旗、遞增階梯、二維表與奇偶規律',
  g4s2_math_u5: '一位二位小數整數倍、小數點雷達與數線',
  'mandarin-4b-l01': '甲申辨字、甲甲甲雙關、圖像詩與自然農法',
  'mandarin-4b-l02': '綠建築成語、對流通風剖面、移步換景順序',
  'mandarin-4b-l03': '嘆詞語氣、第一人稱石虎辨識與野放守護線',
  'mandarin-4b-l04': '舟戈量詞、呼告頂真接龍與飛魚季永續倫理',
  'mandarin-4b-l05': '世界兒童節對照、魚躍龍門成語與轉折總分總',
  'mandarin-4b-l06': '油桐花疊詞、譬喻擬人魔法與客家擂茶解碼',
};

const SHORT_UNIT_LABELS: Record<string, string> = {
  'math-4a-unit06': '6. 三角形',
  'math-4a-unit07': '7. 小數',
  'math-4a-unit08': '8. 四則',
  'math-4a-unit09': '9. 分數',
  'math-4a-unit10': '10. 統計圖',
  'math-4a-deep-thinking': '★ 思考館',
  'science-4a-unit03': '3. 光和能源',
  'science-4a-unit04': '4. 電路好好玩',
  'social-4a-unit03': '3. 信仰與老街',
  'social-4a-unit04': '4. 作息與節慶',
  'english-4a-unit03': 'U3. Be Honest',
  'english-4a-unit04': 'U4. Earthquake',
  'mandarin-4a-l07': 'L7. 松鼠麵包',
  'mandarin-4a-l08': 'L8. 平凡大俠',
  'mandarin-4a-l09': 'L9. 王子折箭',
  'mandarin-4a-l10': 'L10. 熱帶雨林',
  'mandarin-4a-l11': 'L11. 美食島',
  'mandarin-4a-l12': 'L12. 音樂會',
  g4s2_math_u1: '1. 乘與除',
  g4s2_math_u2: '2. 四邊形',
  g4s2_math_u3: '3. 概數',
  g4s2_math_u4: '4. 數量規律',
  g4s2_math_u5: '5. 小數乘法',
  g4s2_science_u1: '1. 有趣的力',
  g4s2_science_u2: '2. 昆蟲家族',
  g4s2_social_u1: '1. 家鄉的產業',
  g4s2_social_u2: '2. 家鄉的人口',
  g4s2_english_u1: 'U1. 居家空間',
  g4s2_english_u2: 'U2. 正在做什麼',
  'mandarin-4b-l01': 'L1. 稻間鴨',
  'mandarin-4b-l02': 'L2. 綠色魔法',
  'mandarin-4b-l03': 'L3. 石虎兄妹',
  'mandarin-4b-l04': 'L4. 阿里棒棒',
  'mandarin-4b-l05': 'L5. 兒童日',
  'mandarin-4b-l06': 'L6. 阿公祕密',
};

const G4S2_UPCOMING_SLOTS = [
  { id: 'g4s2-math-final', subjectLabel: '數學', title: '期末 U6–U10' },
  { id: 'g4s2-science', subjectLabel: '自然', title: '期末 U3–U4' },
  { id: 'g4s2-social', subjectLabel: '社會', title: '期末 U3–U4' },
  { id: 'g4s2-english', subjectLabel: '英語', title: '期末 U3–U4' },
  { id: 'g4s2-mandarin-final', subjectLabel: '國語', title: '期末 L7–L12' },
] as const;

function renderG4s2MathEmblem(unitId: string): React.ReactNode | null {
  switch (unitId) {
    case 'g4s2_math_u1':
      return <MathU1EmblemSvg className="w-7 h-7 xl:w-9 xl:h-9" />;
    case 'g4s2_math_u2':
      return <MathU2EmblemSvg className="w-7 h-7 xl:w-9 xl:h-9" />;
    case 'g4s2_math_u3':
      return <MathU3EmblemSvg className="w-7 h-7 xl:w-9 xl:h-9" />;
    case 'g4s2_math_u4':
      return <MathU4EmblemSvg className="w-7 h-7 xl:w-9 xl:h-9" />;
    case 'g4s2_math_u5':
      return <MathU5EmblemSvg className="w-7 h-7 xl:w-9 xl:h-9" />;
    default:
      return null;
  }
}

/**
 * 國小四年級五科跨科互動學習網首頁：
 * - 頂部整合精巧單行學期切換膠囊（4上期末｜4下），不壓縮下方五科頁籤、三大功能鍵與 18 大館卡片高度
 * - activeUnitId === null：五科全能學習大廳（active 學期）或「🌱 四下學期包・準備啟航」預覽面板（coming_soon 學期）
 * - activeUnitId !== null：對應單元大廳（單屏鎖高，1024×768 與 1440×900 零垂直捲動）
 * - 右上角整合五科雙層分頁「家長小筆記」（依目前啟用學期動態篩選）
 */
export const HomePage: React.FC<HomePageProps> = ({
  activeUnitId,
  activeSubject,
  activeSemesterId = DEFAULT_SEMESTER_ID,
  onSelectSemester,
  onSelectSubject,
  onBackToLobby,
  onSelectUnit,
  onSelectStage,
  atlasMasteredCount = 0,
  atlasTotalCount = 11,
  onOpenVisualAtlas,
  feynmanTaughtCount = 0,
  feynmanTotalCount = 22,
  onOpenFeynmanLab,
  mockExamCompletedCount = 0,
  mockExamTotalSubjects = 5,
  onOpenMockExam,
}) => {
  const { getStage } = useProgress();
  const activeSemesterPack = getSemesterPack(activeSemesterId);
  const isComingSoonSemester = activeSemesterPack.status === 'coming_soon';

  const currentEntry = activeUnitId
    ? UNIT_REGISTRY.find((u) => u.manifest.id === activeUnitId)
    : undefined;

  const semesterUnits = getRegisteredUnitsBySemester(activeSemesterId);
  const subjectUnits = getUnitsBySubject(activeSubject, activeSemesterId);
  const currentSubjectUnits = currentEntry
    ? getUnitsBySubject(
        currentEntry.manifest.subject,
        currentEntry.manifest.semesterId ?? DEFAULT_SEMESTER_ID
      )
    : subjectUnits;

  const activeSubjectMeta =
    SUBJECT_CATALOG.find((s) => s.id === activeSubject) ?? SUBJECT_CATALOG[0];

  const defaultDrawerManifest =
    currentEntry?.manifest ?? subjectUnits[0]?.manifest ?? semesterUnits[0]?.manifest;

  const totalBadgesAllUnits = getTotalBadgeCountBySemester(activeSemesterId);
  const unlockedBadgesAllUnits = semesterUnits.reduce(
    (sum, entry) =>
      sum +
      entry.manifest.stages.filter((s) => getStage(entry.manifest.id, s.id).badgeUnlocked).length,
    0
  );

  const isCompactGrid = activeSubject === 'math' || activeSubject === 'mandarin';
  const isSpaciousCard = !isCompactGrid;

  return (
    <div
      data-testid="home-page-root"
      data-active-semester={activeSemesterId}
      className="min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden flex flex-col bg-slate-100 select-none"
    >
      {/* 頂部全站導覽列（維持固定 68px 高度，絕不壓縮下方五科卡片與功能按鈕） */}
      <header className="h-[68px] shrink-0 bg-slate-900 text-white px-3 lg:px-3.5 xl:px-5 flex items-center justify-between gap-2 border-b-2 border-slate-800">
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          {currentEntry ? (
            <button
              id="btn-back-lobby"
              data-testid="btn-back-lobby"
              type="button"
              onClick={onBackToLobby}
              className="touch-target px-3 xl:px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm xl:text-base font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 xl:w-5 xl:h-5" />
              <span>學習大廳</span>
            </button>
          ) : (
            <div className="w-8 h-8 xl:w-9 xl:h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-xs shrink-0">
              <Compass className="w-4 h-4 xl:w-5 xl:h-5" />
            </div>
          )}

          <div className="min-w-0">
            <h1 className="text-[13px] xl:text-base 2xl:text-xl font-black tracking-wide leading-tight whitespace-nowrap">
              小四跨科互動學習網
            </h1>
            <p className="text-[10px] xl:text-[11px] 2xl:text-xs text-slate-300 font-bold whitespace-nowrap">
              108 課綱五科探究・動手不死背
            </p>
          </div>

          {/* 學習大廳頂部：精巧單行分段學期切換膠囊（4上期末｜4下，觸控 >= 48×48px、零巢狀 button） */}
          {!currentEntry && (
            <div
              role="group"
              aria-label="學期切換"
              data-testid="semester-switcher"
              className="flex items-center gap-0.5 bg-slate-800/95 border border-slate-700 rounded-xl p-0.5 shrink-0"
            >
              {SEMESTER_PACKS.map((pack) => {
                const isSelected = pack.id === activeSemesterId;
                const isComingSoon = pack.status === 'coming_soon';
                return (
                  <button
                    key={pack.id}
                    id={`btn-semester-${pack.id}`}
                    data-testid={`semester-tab-${pack.id}`}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectSemester?.(pack.id)}
                    className={`touch-target min-w-[48px] min-h-[48px] px-2 xl:px-2.5 py-1 rounded-lg text-[11px] xl:text-xs font-black flex items-center justify-center cursor-pointer whitespace-nowrap transition-colors ${
                      isSelected
                        ? isComingSoon
                          ? 'bg-emerald-400 text-slate-950 shadow-xs'
                          : 'bg-amber-400 text-slate-950 shadow-xs'
                        : 'bg-transparent text-slate-200 hover:bg-slate-700/80'
                    }`}
                  >
                    {pack.shortLabel}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 學習大廳（已啟用學期）：頂部顯示「數學｜自然｜社會｜英語｜國語」五科切換分頁（1024px 緊湊雙行、1440px 單行全名，皆單列零溢出） */}
        {!currentEntry && !isComingSoonSemester && (
          <nav
            aria-label="跨科學習分頁"
            data-testid="lobby-subject-tabs"
            className="flex items-center gap-1 xl:gap-1.5 2xl:gap-2 shrink-0"
          >
            {SUBJECT_CATALOG.map((subj) => {
              const isActive = subj.id === activeSubject;
              const isScience = subj.id === 'science';
              const isSocial = subj.id === 'social';
              const isEnglish = subj.id === 'english';
              const isMandarin = subj.id === 'mandarin';
              const subjectMain = subj.shortTabLabel.split('（')[0];
              const subjectSub =
                activeSemesterId === DEFAULT_SEMESTER_ID
                  ? (subj.shortTabLabel.match(/（(.+)）/)?.[1] ?? '')
                  : activeSemesterPack.editions[subj.id].replace(subjectMain, '');
              return (
                <button
                  key={subj.id}
                  id={`btn-subject-tab-${subj.id}`}
                  data-testid={`subject-tab-${subj.id}`}
                  type="button"
                  onClick={() => onSelectSubject(subj.id)}
                  className={`touch-target px-2 xl:px-2.5 2xl:px-3.5 py-1.5 xl:py-2 rounded-xl font-black flex items-center gap-1 xl:gap-1.5 cursor-pointer border-2 whitespace-nowrap ${
                    isActive
                      ? isMandarin
                        ? 'bg-emerald-400 text-slate-950 border-emerald-200 shadow-xs'
                        : isEnglish
                          ? 'bg-indigo-400 text-slate-950 border-indigo-200 shadow-xs'
                          : isSocial
                            ? 'bg-orange-400 text-slate-950 border-orange-200 shadow-xs'
                            : isScience
                              ? 'bg-teal-400 text-slate-950 border-teal-200 shadow-xs'
                              : 'bg-amber-400 text-slate-950 border-amber-200 shadow-xs'
                      : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {isMandarin ? (
                    <BookOpenText className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
                  ) : isEnglish ? (
                    <Languages className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
                  ) : isSocial ? (
                    <Landmark className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
                  ) : isScience ? (
                    <FlaskConical className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
                  ) : (
                    <Layers className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
                  )}
                  <span className="flex flex-col xl:flex-row items-start xl:items-center leading-tight text-left">
                    <span className="text-[11.5px] xl:text-[13px] 2xl:text-base font-black">
                      {subjectMain}
                    </span>
                    {subjectSub && (
                      <span className="text-[9.5px] xl:text-[13px] 2xl:text-base font-bold xl:font-black opacity-90 xl:opacity-100">
                        <span className="hidden xl:inline">（</span>
                        {subjectSub}
                        <span className="hidden xl:inline">）</span>
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>
        )}

        {/* 學習大廳（籌備中學期）：顯示清爽學期預覽狀態膠囊 */}
        {!currentEntry && isComingSoonSemester && (
          <div
            data-testid="lobby-coming-soon-header-pill"
            className="hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-950/90 border border-emerald-500/60 text-emerald-200 text-xs xl:text-sm font-black whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
            <span>🌱 {activeSemesterPack.gradeLabel}・可插拔學期包預覽</span>
          </div>
        )}

        {/* 單元大廳時：僅顯示同科目單元快速切換膠囊（防 1024px／1440px 水平溢出） */}
        {currentEntry && (
          <nav
            aria-label="同科單元快速切換"
            data-testid="unit-quick-switch-nav"
            className={`hidden md:flex items-center shrink-0 ${
              currentSubjectUnits.length >= 4 ? 'gap-1 xl:gap-1.5' : 'gap-1.5 xl:gap-2'
            }`}
          >
            {currentSubjectUnits.map((entry) => {
              const active = entry.manifest.id === currentEntry.manifest.id;
              const isCompactNav = currentSubjectUnits.length >= 4;
              const isSpecial = entry.manifest.themeKey === 'deepthink';
              const shortLabel =
                SHORT_UNIT_LABELS[entry.manifest.id] ??
                `${entry.manifest.unitCode}《${entry.manifest.title}》`;
              return (
                <button
                  key={entry.manifest.id}
                  id={`btn-unit-switch-${entry.manifest.id}`}
                  type="button"
                  onClick={() => onSelectUnit(entry.manifest.id)}
                  className={`touch-target rounded-xl font-black flex items-center gap-1 cursor-pointer border whitespace-nowrap ${
                    isCompactNav
                      ? 'px-2 py-1.5 text-[11px] xl:px-3 xl:text-sm'
                      : 'px-3 py-1.5 text-xs xl:px-4 xl:text-sm'
                  } ${
                    active
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : isSpecial
                        ? 'bg-amber-950/80 text-amber-200 border-amber-500/70 hover:bg-amber-900'
                        : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  <Layers
                    className={`w-3.5 h-3.5 shrink-0 ${isCompactNav ? 'hidden 2xl:block' : ''}`}
                  />
                  <span className={isCompactNav ? '2xl:hidden' : 'xl:hidden'}>{shortLabel}</span>
                  <span className={isCompactNav ? 'hidden 2xl:inline' : 'hidden xl:inline'}>
                    {entry.manifest.unitCode}《{entry.manifest.title}》
                  </span>
                </button>
              );
            })}
          </nav>
        )}

        {/* 右上角五科雙層「家長小筆記」按鈕（動態對齊目前啟用學期） */}
        <ParentNotesDrawer unit={defaultDrawerManifest} semesterId={activeSemesterId} />
      </header>

      {/* 中央主舞台：單元大廳 或 四下預覽面板 或 五科學習大廳 */}
      <main className="flex-1 min-h-0 px-4 lg:px-5 py-[8px] flex items-center justify-center">
        {currentEntry ? (
          <currentEntry.HubComponent
            unit={currentEntry.manifest}
            onSelectStage={(stageId) => onSelectStage(currentEntry.manifest.id, stageId)}
          />
        ) : isComingSoonSemester ? (
          <div
            data-testid="semester-coming-soon-panel"
            data-semester-id={activeSemesterPack.id}
            className="w-full max-w-[1440px] mx-auto h-full flex flex-col justify-between gap-2.5 xl:gap-3.5"
          >
            {/* 頂部啟航主橫幅 */}
            <section className="bg-slate-900 text-white rounded-3xl px-5 xl:px-7 py-3 xl:py-4 border-2 border-emerald-500/80 flex items-center justify-between gap-4 shrink-0">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black px-3 py-0.5 rounded-full bg-emerald-400 text-slate-950">
                  <Sparkles className="w-3.5 h-3.5 xl:w-4 xl:h-4" aria-hidden="true" />
                  <span>{activeSemesterPack.gradeLabel}・可插拔學期包插槽</span>
                </div>
                <h2 className="text-xl xl:text-3xl font-black tracking-tight">
                  🌱 四下學期包・準備啟航
                </h2>
                <p className="text-xs xl:text-base text-slate-200/95 font-medium">
                  {activeSemesterPack.description}
                </p>
              </div>

              <div className="hidden sm:flex flex-col items-end gap-1.5 shrink-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/70 text-emerald-200 text-xs xl:text-sm font-black whitespace-nowrap">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                  <span>五科版本已對齊・四大引擎就緒</span>
                </span>
                <span className="text-[11px] xl:text-xs font-bold text-slate-300 tabular-nums-mono whitespace-nowrap">
                  獨立儲存前綴：{activeSemesterPack.id}_*（不覆寫四上紀錄）
                </span>
              </div>
            </section>

            {/* 中段上排：五科 108 課綱版本對齊清單 */}
            <section
              aria-label="四下五科課綱版本對齊"
              data-testid="coming-soon-editions"
              className="bg-white rounded-3xl border-2 border-slate-200 px-4 xl:px-6 py-3 xl:py-4 flex-1 min-h-0 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-center justify-between gap-2 shrink-0">
                <h3 className="text-sm xl:text-lg font-black text-slate-900 flex items-center gap-2">
                  <span>📚 已對齊五科 108 課綱版本</span>
                </h3>
                <span className="text-[11px] xl:text-xs font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full whitespace-nowrap">
                  掛載四下單元後自動出現在頂部五科分頁
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2.5 xl:gap-4 flex-1 min-h-0">
                {COMING_SOON_SUBJECT_CARDS.map((card) => {
                  const editionLabel = activeSemesterPack.editions[card.id];
                  return (
                    <article
                      key={card.id}
                      data-testid={`coming-soon-edition-${card.id}`}
                      className={`rounded-2xl border-2 px-3 xl:px-4 py-2.5 xl:py-3.5 flex flex-col justify-between gap-1.5 min-h-0 overflow-hidden ${card.cardClass}`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`w-8 h-8 xl:w-10 xl:h-10 rounded-xl flex items-center justify-center shadow-xs shrink-0 ${card.iconBgClass}`}
                        >
                          {card.id === 'mandarin' ? (
                            <BookOpenText className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
                          ) : card.id === 'english' ? (
                            <Languages className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
                          ) : card.id === 'social' ? (
                            <Landmark className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
                          ) : card.id === 'science' ? (
                            <FlaskConical className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
                          ) : (
                            <Layers className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
                          )}
                        </span>
                        <span
                          className={`text-[10.5px] xl:text-xs font-black px-2 py-0.5 rounded-full border whitespace-nowrap ${card.badgeClass}`}
                        >
                          已對齊
                        </span>
                      </div>

                      <div className="space-y-0.5 min-w-0">
                        <div className="text-sm xl:text-lg font-black text-slate-950 leading-snug">
                          {editionLabel}
                        </div>
                        <p className="text-[11px] xl:text-xs font-bold text-slate-600 leading-snug">
                          {card.previewTopic}
                        </p>
                      </div>

                      <div className="text-[10.5px] xl:text-xs font-extrabold text-slate-500 border-t border-slate-200/80 pt-1.5">
                        {card.name}科・籌備中
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* 中段下排：四大學習引擎就緒徽章 */}
            <section
              aria-label="四大學習引擎就緒狀態"
              data-testid="coming-soon-engines"
              className="bg-white rounded-3xl border-2 border-slate-200 px-4 xl:px-6 py-3 xl:py-4 flex-1 min-h-0 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-center justify-between gap-2 shrink-0">
                <h3 className="text-sm xl:text-lg font-black text-slate-900">
                  🚀 四大學習引擎就緒徽章
                </h3>
                <span className="text-[11px] xl:text-xs font-extrabold text-slate-600 whitespace-nowrap">
                  新學期像插入卡匣一樣掛載，免重寫任何底層互動引擎
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2.5 xl:gap-4 flex-1 min-h-0">
                {READY_ENGINE_BADGES.map((engine) => (
                  <article
                    key={engine.id}
                    data-testid={`coming-soon-engine-${engine.id}`}
                    className={`rounded-2xl border-2 px-3.5 xl:px-4 py-2.5 xl:py-3.5 flex flex-col justify-between gap-1.5 min-h-0 overflow-hidden ${engine.accentClass}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xl xl:text-2xl leading-none" aria-hidden="true">
                        {engine.icon}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10.5px] xl:text-xs font-black bg-white/95 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full whitespace-nowrap">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" aria-hidden="true" />
                        <span>引擎就緒</span>
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-sm xl:text-base font-black leading-snug">
                        {engine.title}
                      </div>
                      <p className="text-[11px] xl:text-xs font-bold opacity-85 leading-snug">
                        {engine.detail}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* 底部安全隔離說明 ＋ 一鍵大按鈕返回 4 上期末衝刺 */}
            <section className="bg-white rounded-2xl border-2 border-emerald-300 px-4 xl:px-6 py-2 xl:py-2.5 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 xl:w-10 xl:h-10 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <p className="text-xs xl:text-sm font-bold text-slate-700 leading-snug">
                  切換學期完全不動 4 上期末 18 館、90 徽章、圖鑑、費曼與模擬考紀錄；英語語速維持跨學期共用。
                </p>
              </div>

              <button
                id="btn-return-g4s1"
                data-testid="btn-return-g4s1"
                type="button"
                onClick={() => onSelectSemester?.(DEFAULT_SEMESTER_ID)}
                className="pit-btn touch-target min-w-[48px] min-h-[52px] px-5 xl:px-7 py-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 border-2 border-amber-700 shadow-[0_3px_0_#92400e] font-black text-sm xl:text-base flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>⬅️ 回到 4 上期末衝刺</span>
              </button>
            </section>
          </div>
        ) : (
          <div
            data-testid="multi-unit-lobby"
            data-active-subject={activeSubject}
            className="w-full max-w-[1440px] mx-auto h-full flex flex-col justify-between gap-[8px] xl:gap-[10px]"
          >
            {/* 歡迎大廳橫幅（依目前學期與科目動態切換主題） */}
            <section
              data-testid="home-welcome-banner"
              className={`bg-slate-900 text-white rounded-3xl px-4 xl:px-6 py-[8px] xl:py-[10px] border-2 flex items-center justify-between gap-2.5 xl:gap-4 shrink-0 ${
                activeSubject === 'mandarin'
                  ? 'border-emerald-500/85'
                  : activeSubject === 'english'
                    ? 'border-indigo-500/85'
                    : activeSubject === 'social'
                      ? 'border-orange-500/80'
                      : activeSubject === 'science'
                        ? 'border-teal-500/80'
                        : activeSemesterId === 'g4s2'
                          ? 'border-amber-400/80'
                          : 'border-slate-800'
              }`}
            >
              <div className="space-y-0.5 xl:space-y-1 min-w-0 flex-1">
                <div
                  className={`inline-flex items-center gap-1.5 text-xs xl:text-sm font-black px-3 py-0.5 rounded-full ${
                    activeSubject === 'mandarin'
                      ? 'bg-emerald-400 text-slate-950'
                      : activeSubject === 'english'
                        ? 'bg-indigo-400 text-slate-950'
                        : activeSubject === 'social'
                          ? 'bg-orange-400 text-slate-950'
                          : activeSubject === 'science'
                            ? 'bg-teal-400 text-slate-950'
                            : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                  <span>
                    {activeSemesterId === 'g4s2'
                      ? activeSubject === 'math'
                        ? '康軒四下數學・期中範圍 U1–U5 五大互動基地'
                        : activeSubject === 'science'
                          ? '南一四下自然・期中範圍 U1–U2 雙單元互動基地'
                          : activeSubject === 'social'
                            ? '康軒四下社會・期中範圍 U1–U2 雙單元互動館'
                            : activeSubject === 'english'
                              ? '康軒四下英語・Wonder World 4 期中 U1–U2 雙單元互動基地'
                              : activeSubject === 'mandarin'
                                ? '翰林四下國語・「一課一館」L1–L6 全滿編'
                                : `${activeSemesterPack.editions[activeSubject]}・四下新單元插槽已對齊`
                      : activeSubjectMeta.bannerTagline}
                  </span>
                </div>
                <h2 className="text-lg xl:text-2xl 2xl:text-3xl font-black tracking-tight truncate">
                  {activeSemesterId === 'g4s2'
                    ? activeSubject === 'math'
                      ? '四下數學期中特訓・今天想挑戰哪一座基地？'
                      : activeSubject === 'science'
                        ? '歡迎來到四下自然科學探索基地！'
                        : activeSubject === 'social'
                          ? '歡迎來到四下社會家鄉探究館！'
                          : activeSubject === 'english'
                            ? 'Welcome! 歡迎來到四下英語雙單元互動基地！'
                            : activeSubject === 'mandarin'
                              ? '歡迎來到四下國語互動閱讀館！'
                              : `${activeSemesterPack.editions[activeSubject]}・籌備啟航中`
                    : activeSubject === 'mandarin'
                      ? '歡迎來到國語互動閱讀館！'
                      : activeSubject === 'english'
                        ? 'Welcome! 歡迎來到英語雙單元互動基地！'
                        : activeSubject === 'social'
                          ? '歡迎來到家鄉文化時空探索館！'
                          : activeSubject === 'science'
                            ? '歡迎來到自然科學探索基地！'
                            : '今天想挑戰哪一座學習基地？'}
                </h2>
                <p className="text-[11px] xl:text-sm 2xl:text-base text-slate-200/95 font-medium truncate">
                  {activeSemesterId === 'g4s2'
                    ? activeSubject === 'math'
                      ? '涵蓋多位數乘除、四邊形、概數、數量規律與小數乘法，動手玩懂原理，25 枚徽章等你收集！'
                      : activeSubject === 'science'
                        ? '動手操作彈簧測力台、深海浮力艙、昆蟲解剖台與變態轉盤，U1–U2 共 10 枚徽章等你收集！'
                        : activeSubject === 'social'
                          ? '拼搭積木產業城與環島鐵道調度站，玩懂農漁牧工業服務業與人口分布變遷，U1–U2 共 10 枚徽章等你收集！'
                          : activeSubject === 'english'
                            ? '搭配手動英文小喇叭（不自動播放），暢玩偵探屋居家空間、th 聲紋、V-ing 變身與球社視訊特訓，U1–U2 共 10 枚徽章等你收集！'
                            : activeSubject === 'mandarin'
                              ? '重理解不死背、零罰寫零中文朗讀！L1《稻間鴨》至 L6《阿公的祕密》六課 30 枚徽章全數上線！'
                              : '本學期五科主科期中已全數上線（共 85 枚徽章），各科卡匣插槽皆已就緒！'
                    : activeSubjectMeta.bannerDescription}
                </p>
              </div>

              <div
                data-testid="home-banner-actions"
                className="flex items-center flex-nowrap gap-1.5 xl:gap-2.5 shrink-0"
              >
                {onOpenVisualAtlas && (
                  <button
                    id="btn-open-visual-atlas"
                    data-testid="btn-open-visual-atlas"
                    type="button"
                    onClick={onOpenVisualAtlas}
                    className="min-h-[52px] xl:min-h-[60px] px-2.5 xl:px-3.5 py-1.5 xl:py-2 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 active:scale-[0.98] text-white border border-emerald-300/60 shadow-sm transition flex items-center gap-1.5 xl:gap-2 text-left cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  >
                    <span className="text-lg xl:text-2xl leading-none shrink-0" aria-hidden="true">
                      🗺️
                    </span>
                    <span className="flex flex-col leading-tight whitespace-nowrap">
                      <span className="text-[11.5px] xl:text-[13.5px] font-black tracking-tight">
                        <span className="hidden xl:inline">考前 3 分鐘：</span>圖像記憶圖鑑
                      </span>
                      <span
                        data-testid="home-atlas-progress"
                        className="text-[10.5px] xl:text-xs font-bold text-emerald-50/95 tabular-nums-mono"
                      >
                        已完成 {atlasMasteredCount} ∕ {atlasTotalCount}
                      </span>
                    </span>
                  </button>
                )}

                {onOpenFeynmanLab && (
                  <button
                    id="btn-open-feynman-lab"
                    data-testid="btn-open-feynman-lab"
                    type="button"
                    onClick={onOpenFeynmanLab}
                    className="min-h-[52px] xl:min-h-[60px] px-2.5 xl:px-3.5 py-1.5 xl:py-2 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 active:scale-[0.98] text-white border border-sky-300/60 shadow-sm transition flex items-center gap-1.5 xl:gap-2 text-left cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                  >
                    <span className="text-lg xl:text-2xl leading-none shrink-0" aria-hidden="true">
                      🦊
                    </span>
                    <span className="flex flex-col leading-tight whitespace-nowrap">
                      <span className="text-[11.5px] xl:text-[13.5px] font-black tracking-tight">
                        <span className="hidden xl:inline">星狐小老師：</span>費曼特訓室
                      </span>
                      <span
                        data-testid="home-feynman-progress"
                        className="text-[10.5px] xl:text-xs font-bold text-sky-50/95 tabular-nums-mono"
                      >
                        已教懂 {feynmanTaughtCount} ∕ {feynmanTotalCount}
                      </span>
                    </span>
                  </button>
                )}

                {onOpenMockExam && (
                  <button
                    id="btn-open-mock-exam"
                    data-testid="btn-open-mock-exam"
                    type="button"
                    onClick={onOpenMockExam}
                    className="min-h-[52px] xl:min-h-[60px] px-2.5 xl:px-3.5 py-1.5 xl:py-2 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 active:scale-[0.98] text-white border border-amber-300/70 shadow-sm transition flex items-center gap-1.5 xl:gap-2 text-left cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    <span className="text-lg xl:text-2xl leading-none shrink-0" aria-hidden="true">
                      🏆
                    </span>
                    <span className="flex flex-col leading-tight whitespace-nowrap">
                      <span className="text-[11.5px] xl:text-[13.5px] font-black tracking-tight">
                        期末模擬考
                      </span>
                      <span
                        data-testid="home-mock-exam-progress"
                        className="text-[10.5px] xl:text-xs font-bold text-amber-50/95 tabular-nums-mono"
                      >
                        已練 {mockExamCompletedCount} ∕ {mockExamTotalSubjects} 科
                      </span>
                    </span>
                  </button>
                )}

                {activeSemesterId === 'g4s2' && (
                  <div
                    data-testid="g4s2-isolation-pill"
                    className="hidden sm:flex flex-col justify-center rounded-2xl bg-emerald-950/85 border border-emerald-400/60 px-3 xl:px-3.5 py-1.5 text-left shrink-0"
                  >
                    <span className="text-[10.5px] xl:text-xs font-black text-emerald-200 flex items-center gap-1 whitespace-nowrap">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
                      <span>四下進度獨立儲存</span>
                    </span>
                    <span className="text-[10px] xl:text-[11px] font-bold text-slate-300 whitespace-nowrap">
                      不動 4 上 90 枚徽章紀錄
                    </span>
                  </div>
                )}

                <div className="bg-slate-800 border border-slate-700 rounded-2xl px-2.5 xl:px-4 py-1.5 xl:py-2 text-center shrink-0">
                  <div className="text-[11px] xl:text-xs font-bold text-slate-300 flex items-center justify-center gap-1 whitespace-nowrap">
                    <Award className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-amber-400" />
                    <span>{activeSemesterId === 'g4s2' ? '四下榮譽收集' : '全站榮譽收集'}</span>
                  </div>
                  <div className="text-xl xl:text-2xl font-black text-amber-300 tabular-nums-mono whitespace-nowrap">
                    {unlockedBadgesAllUnits} ∕ {totalBadgesAllUnits}
                  </div>
                </div>
              </div>
            </section>

            {/* 科目單元格網：若該學期此科目尚未掛載單元，顯示清爽單屏籌備面板；否則顯示單元卡片網格 */}
            {subjectUnits.length === 0 ? (
              <section
                aria-label={`${activeSemesterPack.editions[activeSubject]}籌備中`}
                data-testid="subject-coming-soon-panel"
                className="flex-1 min-h-0 bg-white rounded-3xl border-2 border-slate-200 px-6 xl:px-10 py-6 flex flex-col items-center justify-center text-center gap-4"
              >
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs xl:text-sm font-black">
                  <Sparkles className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span>{activeSemesterPack.gradeLabel}・{activeSemesterPack.editions[activeSubject]}</span>
                </span>
                <h3 className="text-xl xl:text-3xl font-black text-slate-900">
                  🌱 {activeSemesterPack.editions[activeSubject]} 互動單元即將上線！
                </h3>
                <p className="text-sm xl:text-base font-bold text-slate-600 max-w-2xl leading-relaxed">
                  目前四下已正式開放《康軒四下數學》期中 U1–U5（25 枚徽章）、《南一四下自然》期中 U1–U2（10 枚徽章）、《康軒四下社會》期中 U1–U2（10 枚徽章）與《翰林四下國語》期中 L1–L6（30 枚徽章），共 75 枚徽章！
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    id="btn-goto-g4s2-math"
                    data-testid="btn-goto-g4s2-math"
                    type="button"
                    onClick={() => onSelectSubject('math')}
                    className="pit-btn touch-target px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 border-2 border-amber-700 shadow-[0_4px_0_#92400e] font-black text-sm xl:text-base flex items-center gap-2 cursor-pointer"
                  >
                    <span>前往四下數學 U1–U5</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    id="btn-goto-g4s2-science"
                    data-testid="btn-goto-g4s2-science"
                    type="button"
                    onClick={() => onSelectSubject('science')}
                    className="pit-btn touch-target px-5 py-3 rounded-2xl bg-teal-400 hover:bg-teal-300 text-slate-950 border-2 border-teal-800 shadow-[0_4px_0_#115e59] font-black text-sm xl:text-base flex items-center gap-2 cursor-pointer"
                  >
                    <span>前往四下自然 U1–U2</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    id="btn-goto-g4s2-social"
                    data-testid="btn-goto-g4s2-social"
                    type="button"
                    onClick={() => onSelectSubject('social')}
                    className="pit-btn touch-target px-5 py-3 rounded-2xl bg-orange-400 hover:bg-orange-300 text-slate-950 border-2 border-orange-800 shadow-[0_4px_0_#9a3412] font-black text-sm xl:text-base flex items-center gap-2 cursor-pointer"
                  >
                    <span>前往四下社會 U1–U2</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    id="btn-goto-g4s2-mandarin"
                    data-testid="btn-goto-g4s2-mandarin"
                    type="button"
                    onClick={() => onSelectSubject('mandarin')}
                    className="pit-btn touch-target px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-2 border-emerald-800 shadow-[0_4px_0_#065f46] font-black text-sm xl:text-base flex items-center gap-2 cursor-pointer"
                  >
                    <span>前往四下國語 L1–L6</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </section>
            ) : (
            <section
              aria-label={`${activeSemesterId === 'g4s2' ? activeSemesterPack.editions[activeSubject] : activeSubjectMeta.label}已開放學習單元`}
              className={`grid grid-cols-1 md:grid-cols-6 gap-2.5 xl:gap-3.5 flex-1 min-h-0 ${
                isCompactGrid ? 'md:grid-rows-2' : ''
              }`}
            >
              {subjectUnits.map((entry) => {
                const { manifest } = entry;
                const unlockedCount = manifest.stages.filter(
                  (s) => getStage(manifest.id, s.id).badgeUnlocked
                ).length;

                const spanClass = isCompactGrid ? 'md:col-span-2' : 'md:col-span-3';
                const isSpecialHall = manifest.themeKey === 'deepthink';
                const mathCover = getMathStorybookAssetByUnitId(manifest.id);
                const mandarinCoverKey = MANDARIN_UNIT_STORYBOOK_KEY[manifest.id];
                const mandarinCover = mandarinCoverKey
                  ? MANDARIN_STORYBOOK_META[mandarinCoverKey]
                  : undefined;
                const compactCover = mathCover ?? mandarinCover;
                const g4s2EmblemSvg = renderG4s2MathEmblem(manifest.id);
                const dualCover = DUAL_STORYBOOK_COVERS[manifest.id];
                const isScienceCover =
                  manifest.id === 'science-4a-unit03' || manifest.id === 'science-4a-unit04';

                const themeStyle =
                  manifest.themeKey === 'brickcity'
                    ? {
                        card: 'bg-gradient-to-br from-white via-orange-50/70 to-amber-100/60 border-orange-600 hover:border-orange-950 shadow-[0_5px_0_#c2410c]',
                        coverBorder: 'border-orange-300/95',
                        cta: 'bg-orange-700 group-hover:bg-orange-600',
                      }
                    : manifest.themeKey === 'raildispatch'
                      ? {
                          card: 'bg-gradient-to-br from-white via-rose-50/70 to-orange-50/60 border-rose-600 hover:border-rose-950 shadow-[0_5px_0_#be123c]',
                          coverBorder: 'border-rose-300/95',
                          cta: 'bg-rose-700 group-hover:bg-rose-600',
                        }
                    : manifest.themeKey === 'mechaforce'
                    ? {
                        card: 'bg-gradient-to-br from-white via-sky-50/70 to-cyan-100/60 border-sky-600 hover:border-sky-950 shadow-[0_5px_0_#0369a1]',
                        coverBorder: 'border-sky-300/95',
                        cta: 'bg-sky-700 group-hover:bg-sky-600',
                      }
                    : manifest.themeKey === 'insectcamp'
                      ? {
                          card: 'bg-gradient-to-br from-white via-emerald-50/70 to-lime-100/60 border-emerald-600 hover:border-emerald-950 shadow-[0_5px_0_#047857]',
                          coverBorder: 'border-emerald-300/95',
                          cta: 'bg-emerald-700 group-hover:bg-emerald-600',
                        }
                    : manifest.themeKey === 'paddy'
                    ? {
                        card: 'bg-gradient-to-br from-white via-emerald-50/75 to-lime-50/65 border-emerald-600 hover:border-emerald-950 shadow-[0_4px_0_#15803d]',
                        coverBorder: 'border-emerald-300/95',
                        cta: 'bg-emerald-700 group-hover:bg-emerald-600',
                      }
                    : manifest.themeKey === 'greenschool'
                      ? {
                          card: 'bg-gradient-to-br from-white via-teal-50/75 to-emerald-50/65 border-teal-600 hover:border-teal-950 shadow-[0_4px_0_#0f766e]',
                          coverBorder: 'border-teal-300/95',
                          cta: 'bg-teal-700 group-hover:bg-teal-600',
                        }
                    : manifest.themeKey === 'leopardcat'
                      ? {
                          card: 'bg-gradient-to-br from-white via-amber-50/75 to-orange-50/65 border-amber-600 hover:border-amber-950 shadow-[0_4px_0_#b45309]',
                          coverBorder: 'border-amber-300/95',
                          cta: 'bg-amber-700 group-hover:bg-amber-600',
                        }
                    : manifest.themeKey === 'flyingfish'
                      ? {
                          card: 'bg-gradient-to-br from-white via-sky-50/75 to-blue-50/65 border-sky-600 hover:border-sky-950 shadow-[0_4px_0_#0369a1]',
                          coverBorder: 'border-sky-300/95',
                          cta: 'bg-sky-700 group-hover:bg-sky-600',
                        }
                    : manifest.themeKey === 'childrensday'
                      ? {
                          card: 'bg-gradient-to-br from-white via-rose-50/75 to-amber-50/60 border-rose-600 hover:border-rose-950 shadow-[0_4px_0_#be123c]',
                          coverBorder: 'border-rose-300/95',
                          cta: 'bg-rose-600 group-hover:bg-rose-500',
                        }
                    : manifest.themeKey === 'tungblossom'
                      ? {
                          card: 'bg-gradient-to-br from-white via-violet-50/75 to-fuchsia-50/60 border-violet-600 hover:border-violet-950 shadow-[0_4px_0_#6d28d9]',
                          coverBorder: 'border-violet-300/95',
                          cta: 'bg-violet-700 group-hover:bg-violet-600',
                        }
                    : manifest.themeKey === 'concert'
                    ? {
                        card: 'bg-gradient-to-br from-white via-violet-50/75 to-indigo-50/70 border-violet-600 hover:border-violet-950 shadow-[0_4px_0_#6d28d9]',
                        coverBorder: 'border-violet-300/95',
                        cta: 'bg-violet-700 group-hover:bg-violet-600',
                      }
                    : manifest.themeKey === 'island'
                      ? {
                          card: 'bg-gradient-to-br from-white via-blue-50/75 to-sky-50/65 border-blue-600 hover:border-blue-950 shadow-[0_4px_0_#1d4ed8]',
                          coverBorder: 'border-blue-300/95',
                          cta: 'bg-blue-700 group-hover:bg-blue-600',
                        }
                    : manifest.themeKey === 'coral'
                      ? {
                          card: 'bg-gradient-to-br from-white via-cyan-50/75 to-teal-50/65 border-cyan-600 hover:border-cyan-950 shadow-[0_4px_0_#0e7490]',
                          coverBorder: 'border-cyan-300/95',
                          cta: 'bg-cyan-700 group-hover:bg-cyan-600',
                        }
                      : manifest.themeKey === 'palace'
                        ? {
                            card: 'bg-gradient-to-br from-white via-indigo-50/75 to-amber-50/60 border-indigo-600 hover:border-indigo-950 shadow-[0_4px_0_#3730a3]',
                            coverBorder: 'border-indigo-300/95',
                            cta: 'bg-indigo-700 group-hover:bg-indigo-600',
                          }
                        : manifest.themeKey === 'hero'
                          ? {
                              card: 'bg-gradient-to-br from-white via-rose-50/70 to-sky-50/65 border-rose-600 hover:border-rose-900 shadow-[0_4px_0_#9f1239]',
                              coverBorder: 'border-rose-300/95',
                              cta: 'bg-rose-700 group-hover:bg-rose-600',
                            }
                          : manifest.themeKey === 'bakery'
                            ? {
                                card: 'bg-gradient-to-br from-white via-amber-50/70 to-emerald-50/55 border-amber-600 hover:border-amber-900 shadow-[0_4px_0_#b45309]',
                                coverBorder: 'border-amber-300/95',
                                cta: 'bg-amber-800 group-hover:bg-amber-700',
                              }
                            : manifest.themeKey === 'earthquake'
                              ? {
                                  card: 'bg-gradient-to-br from-white via-cyan-50/65 to-sky-100/60 border-cyan-600 hover:border-cyan-950 shadow-[0_5px_0_#0e7490]',
                                  coverBorder: 'border-cyan-300/90',
                                  cta: 'bg-cyan-700 group-hover:bg-cyan-600',
                                }
                              : manifest.themeKey === 'detective'
                                ? {
                                    card: 'bg-gradient-to-br from-white via-indigo-50/60 to-violet-100/55 border-indigo-500 hover:border-indigo-900 shadow-[0_5px_0_#4338ca]',
                                    coverBorder: 'border-indigo-300/90',
                                    cta: 'bg-indigo-700 group-hover:bg-indigo-600',
                                  }
                                : manifest.themeKey === 'deepthink'
                                  ? {
                                      card: 'bg-gradient-to-br from-amber-50 via-yellow-50/90 to-amber-200/75 border-amber-500 hover:border-amber-800 shadow-[0_4px_0_#b45309] ring-1 ring-amber-300/80',
                                      coverBorder: 'border-amber-400/90',
                                      cta: 'bg-amber-700 group-hover:bg-amber-600',
                                    }
                                  : manifest.themeKey === 'shield'
                                    ? {
                                        card: 'bg-gradient-to-br from-white via-violet-50/45 to-indigo-100/50 border-violet-400 hover:border-violet-700 shadow-[0_4px_0_#6d28d9]',
                                        coverBorder: 'border-violet-300/90',
                                        cta: 'bg-violet-700 group-hover:bg-violet-600',
                                      }
                                    : manifest.themeKey === 'timing'
                                      ? {
                                          card: 'bg-gradient-to-br from-white via-sky-50/50 to-cyan-100/50 border-sky-400 hover:border-sky-700 shadow-[0_4px_0_#0369a1]',
                                          coverBorder: 'border-sky-300/90',
                                          cta: 'bg-sky-700 group-hover:bg-sky-600',
                                        }
                                      : manifest.themeKey === 'baseball'
                                        ? {
                                            card: 'bg-gradient-to-br from-white via-emerald-50/40 to-emerald-100/50 border-emerald-400 hover:border-emerald-700 shadow-[0_4px_0_#15803d]',
                                            coverBorder: 'border-emerald-300/90',
                                            cta: 'bg-emerald-700 group-hover:bg-emerald-600',
                                          }
                                        : manifest.themeKey === 'charts'
                                          ? {
                                              card: 'bg-gradient-to-br from-white via-orange-50/45 to-amber-100/55 border-orange-400 hover:border-orange-700 shadow-[0_4px_0_#c2410c]',
                                              coverBorder: 'border-orange-300/90',
                                              cta: 'bg-orange-600 group-hover:bg-orange-500',
                                            }
                                          : manifest.themeKey === 'optics'
                                            ? {
                                                card: 'bg-gradient-to-br from-white via-teal-50/55 to-amber-50/70 border-teal-500 hover:border-teal-800 shadow-[0_5px_0_#0f766e]',
                                                coverBorder: 'border-teal-300/90',
                                                cta: 'bg-teal-700 group-hover:bg-teal-600',
                                              }
                                            : manifest.themeKey === 'circuits'
                                              ? {
                                                  card: 'bg-gradient-to-br from-white via-blue-50/55 to-indigo-100/55 border-blue-500 hover:border-blue-800 shadow-[0_5px_0_#1d4ed8]',
                                                  coverBorder: 'border-blue-300/90',
                                                  cta: 'bg-blue-700 group-hover:bg-blue-600',
                                                }
                                              : manifest.themeKey === 'heritage'
                                                ? {
                                                    card: 'bg-gradient-to-br from-white via-amber-50/60 to-orange-100/55 border-amber-600 hover:border-amber-900 shadow-[0_5px_0_#9a3412]',
                                                    coverBorder: 'border-amber-300/95',
                                                    cta: 'bg-amber-800 group-hover:bg-amber-700',
                                                  }
                                                : manifest.themeKey === 'calendar'
                                                  ? {
                                                      card: 'bg-gradient-to-br from-white via-rose-50/60 to-pink-100/50 border-rose-500 hover:border-rose-900 shadow-[0_5px_0_#9f1239]',
                                                      coverBorder: 'border-rose-300/95',
                                                      cta: 'bg-rose-800 group-hover:bg-rose-700',
                                                    }
                                                  : {
                                                      card: 'bg-gradient-to-br from-white via-red-50/40 to-amber-50/60 border-red-400 hover:border-red-700 shadow-[0_4px_0_#b91c1c]',
                                                      coverBorder: 'border-red-300/90',
                                                      cta: 'bg-red-600 group-hover:bg-red-500',
                                                    };

                return (
                  <button
                    key={manifest.id}
                    id={`btn-lobby-enter-${manifest.id}`}
                    data-testid={`lobby-unit-card-${manifest.id}`}
                    type="button"
                    onClick={() => onSelectUnit(manifest.id)}
                    className={`${spanClass} pit-btn min-h-0 overflow-hidden text-left rounded-3xl border-2 ${
                      isSpaciousCard
                        ? 'px-5 xl:px-7 py-[10px] xl:py-[14px] gap-[6px] xl:gap-[8px]'
                        : 'px-[12px] xl:px-[16px] py-[6px] xl:py-[8px] gap-[4px] xl:gap-[5px]'
                    } flex flex-col justify-between cursor-pointer group ${themeStyle.card}`}
                  >
                    <div
                      className={
                        isSpaciousCard
                          ? 'space-y-[3px] xl:space-y-[4px] shrink-0'
                          : 'space-y-0 shrink-0 min-w-0 w-full'
                      }
                    >
                      <div className="flex items-start justify-between gap-2 min-w-0">
                        <div className={isSpaciousCard ? 'space-y-[2px] min-w-0' : 'space-y-0 min-w-0 flex-1'}>
                          <span
                            className={`inline-block font-black text-white ${
                              isSpaciousCard
                                ? 'text-[11.5px] xl:text-[13px] px-2.5 xl:px-3 py-[2px] xl:py-[3px] rounded-xl leading-snug'
                                : 'text-[10px] xl:text-[11px] px-[7px] xl:px-[8px] py-0 xl:py-[1px] rounded-md leading-[1.4] whitespace-nowrap'
                            }`}
                            style={{ backgroundColor: manifest.accentColor ?? '#0f172a' }}
                          >
                            {isSpaciousCard
                              ? `${manifest.gradeLabel}・${manifest.unitCode}《${manifest.title}》`
                              : isSpecialHall
                                ? `★ ${manifest.unitCode}《${manifest.title}》`
                                : `${manifest.unitCode}《${manifest.title}》`}
                          </span>
                          <h3
                            className={`font-black text-slate-950 tracking-tight leading-snug ${
                              isSpaciousCard
                                ? 'text-[22px] xl:text-[30px]'
                                : 'text-[14.5px] xl:text-[18.5px] truncate'
                            }`}
                          >
                            {manifest.themeTitle}
                          </h3>
                        </div>

                        <div className="shrink-0">
                          {g4s2EmblemSvg ? (
                            g4s2EmblemSvg
                          ) : manifest.themeKey === 'detectivehouse' ? (
                            <English4bU1EmblemSvg className="w-11 h-11 xl:w-14 xl:h-14" />
                          ) : manifest.themeKey === 'sportsclub' ? (
                            <English4bU2EmblemSvg className="w-11 h-11 xl:w-14 xl:h-14" />
                          ) : manifest.themeKey === 'brickcity' ? (
                            <Social4bU1EmblemSvg className="w-11 h-11 xl:w-14 xl:h-14" />
                          ) : manifest.themeKey === 'raildispatch' ? (
                            <Social4bU2EmblemSvg className="w-11 h-11 xl:w-14 xl:h-14" />
                          ) : manifest.themeKey === 'mechaforce' ? (
                            <Science4bU1EmblemSvg className="w-11 h-11 xl:w-14 xl:h-14" />
                          ) : manifest.themeKey === 'insectcamp' ? (
                            <Science4bU2EmblemSvg className="w-11 h-11 xl:w-14 xl:h-14" />
                          ) : manifest.themeKey === 'paddy' ? (
                            <RiceDucksEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'greenschool' ? (
                            <GreenMagicSchoolEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'leopardcat' ? (
                            <LeopardCatsEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'flyingfish' ? (
                            <FlyingFishEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'childrensday' ? (
                            <ChildrensDayEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'tungblossom' ? (
                            <GrandpaSecretEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'concert' ? (
                            <QuietConcertEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'island' ? (
                            <FoodIslandEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'coral' ? (
                            <CoralReefEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'palace' ? (
                            <PalaceArrowsEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'hero' ? (
                            <HeroUmbrellaEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'bakery' ? (
                            <BakeryEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'earthquake' ? (
                            <EarthquakeDrillEmblemGraphic className="w-11 h-11 xl:w-14 xl:h-14" />
                          ) : manifest.themeKey === 'detective' ? (
                            <DetectiveClubEmblemGraphic className="w-11 h-11 xl:w-14 xl:h-14" />
                          ) : manifest.themeKey === 'deepthink' ? (
                            <DeepThinkingEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'shield' ? (
                            <SpiritShieldEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'timing' ? (
                            <TimingTowerEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'baseball' ? (
                            <BaseballEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'charts' ? (
                            <DataRoomEmblemGraphic className="w-7 h-7 xl:w-9 xl:h-9" />
                          ) : manifest.themeKey === 'optics' ? (
                            <LightTempleEmblemGraphic className="w-11 h-11 xl:w-14 xl:h-14" />
                          ) : manifest.themeKey === 'circuits' ? (
                            <CircuitLabEmblemGraphic className="w-11 h-11 xl:w-14 xl:h-14" />
                          ) : manifest.themeKey === 'heritage' ? (
                            <HeritageEmblemGraphic className="w-11 h-11 xl:w-14 xl:h-14" />
                          ) : manifest.themeKey === 'calendar' ? (
                            <CalendarCuratorEmblemGraphic className="w-11 h-11 xl:w-14 xl:h-14" />
                          ) : (
                            <F1CarGraphic
                              bodyColor="#dc2626"
                              numberLabel="09"
                              className="w-13 h-6.5 xl:w-16 xl:h-8 mt-0.5"
                            />
                          )}
                        </div>
                      </div>

                      <p
                        data-testid={`lobby-card-desc-${manifest.id}`}
                        className={`font-bold text-slate-700 leading-snug ${
                          isSpaciousCard
                            ? 'text-[13.5px] xl:text-[15.5px]'
                            : 'text-[10.5px] xl:text-[12.5px] truncate'
                        }`}
                      >
                        {isSpaciousCard
                          ? manifest.description
                          : (COMPACT_CARD_SHORT_DESCRIPTIONS[manifest.id] ?? manifest.description)}
                      </p>
                    </div>

                    {/* 中段精裝封面預覽：自然 2 館（動態亮燈 SVG）、社會／英語 4 館（16∶9 繪本）、數學／國語 3×2 館（全學期寬幅繪本封面） */}
                    {isSpaciousCard ? (
                      <div className="flex-1 min-h-0 w-full flex items-center justify-center">
                        <div
                          className={`relative w-full max-w-[380px] xl:max-w-[458px] max-h-full aspect-video rounded-2xl overflow-hidden border-2 bg-white shadow-sm pointer-events-none ${themeStyle.coverBorder}`}
                        >
                          {isScienceCover ? (
                            <svg
                              viewBox="0 0 800 450"
                              aria-hidden="true"
                              data-testid={`lobby-cover-svg-${manifest.id}`}
                              className="w-full h-full block pointer-events-none bg-white motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.02]"
                            >
                              {manifest.id === 'science-4a-unit03' ? (
                                <ScienceLightEnergySvg isStudy={false} isSolved={true} />
                              ) : (
                                <ScienceCircuitCompareSvg isStudy={false} isSolved={true} />
                              )}
                            </svg>
                          ) : dualCover ? (
                            <BaseStorybookFrame
                              testId={`lobby-cover-img-${manifest.id}`}
                              dataAssetKey={dualCover.assetKey}
                              src={dualCover.src}
                              alt={dualCover.alt}
                              objectPositionClass={dualCover.objectPositionClass}
                              className="w-full h-full motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.02]"
                            />
                          ) : null}
                        </div>
                      </div>
                    ) : compactCover ? (
                      <BaseStorybookFrame
                        testId={`lobby-cover-img-${manifest.id}`}
                        dataAssetKey={compactCover.key}
                        src={compactCover.src}
                        alt={compactCover.alt}
                        objectPositionClass={compactCover.cardObjectPosition}
                        className={`w-full flex-1 min-h-0 max-h-[84px] xl:max-h-[118px] rounded-xl xl:rounded-2xl border shadow-xs pointer-events-none ${themeStyle.coverBorder}`}
                      />
                    ) : null}

                    {/* 5 關卡預覽標籤：雙欄大卡 2+2+1；數學／國語 3×2 卡片緊湊膠囊 */}
                    {isSpaciousCard ? (
                      <div className="shrink-0 flex flex-col gap-[5px] xl:gap-[6px]">
                        <div className="text-[11.5px] xl:text-[13px] font-black text-slate-500 tracking-wide leading-snug">
                          本單元 5 大互動探究關卡
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[5px] xl:gap-[7px]">
                          {manifest.stages.map((st, stIdx) => (
                            <span
                              key={st.id}
                              className={`text-[12.5px] xl:text-[14.5px] px-2.5 xl:px-3.5 py-[4px] xl:py-[6px] font-extrabold bg-white/95 text-slate-800 border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.05)] leading-snug ${
                                stIdx === manifest.stages.length - 1 ? 'sm:col-span-2' : ''
                              }`}
                            >
                              {st.stageNumber}. {st.title}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="shrink-0 mb-auto flex items-center gap-[3px] xl:gap-[4px] flex-wrap">
                        {manifest.stages.map((st) => (
                          <span
                            key={st.id}
                            className="text-[10px] xl:text-[11.5px] px-[6px] xl:px-[8px] py-0 xl:py-[1px] leading-[1.4] font-extrabold bg-white/95 text-slate-700 border border-slate-200 rounded-full"
                          >
                            {st.stageNumber}. {st.title}
                          </span>
                        ))}
                      </div>
                    )}

                    <div
                      className={`flex items-center justify-between gap-2 border-t border-slate-200/80 shrink-0 ${
                        isSpaciousCard ? 'pt-[6px] xl:pt-[8px]' : 'pt-[4px] xl:pt-[5px]'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center gap-1 font-black text-slate-800 bg-white rounded-xl border border-slate-200 whitespace-nowrap leading-snug ${
                          isSpaciousCard
                            ? 'text-[13.5px] xl:text-[15.5px] px-3.5 py-[4px]'
                            : 'text-[10.5px] xl:text-[12.5px] px-[8px] xl:px-[10px] py-[1px] xl:py-[2px]'
                        }`}
                      >
                        <Award className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-amber-600 shrink-0" />
                        <span>
                          {unlockedCount} ∕ {manifest.stages.length} 徽章
                        </span>
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 rounded-xl text-white font-black whitespace-nowrap leading-snug ${
                          isSpaciousCard
                            ? 'px-4 xl:px-5 py-[5px] xl:py-[7px] text-[13.5px] xl:text-[15.5px]'
                            : 'px-[10px] xl:px-[13px] py-[2px] xl:py-[3px] text-[10.5px] xl:text-[12.5px]'
                        } ${themeStyle.cta}`}
                      >
                        <span>進入{manifest.hubLabel ?? '單元'}</span>
                        <ChevronRight className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                      </span>
                    </div>
                  </button>
                );
              })}

              {/* 四下數學 5 單元 3×2 第 6 槽位：期中後 U6–U10 ＆ 考前複習引擎預留卡（對稱美觀、零互動誤觸） */}
              {activeSemesterId === 'g4s2' && activeSubject === 'math' && subjectUnits.length === 5 && (
                <article
                  data-testid="g4s2-midterm-upcoming-card"
                  className="md:col-span-2 min-h-0 overflow-hidden rounded-3xl border-2 border-dashed border-slate-300 bg-gradient-to-br from-slate-50 via-white to-emerald-50/50 px-[14px] xl:px-[18px] py-[10px] xl:py-[12px] flex flex-col justify-between gap-1.5"
                >
                  <div className="space-y-1 min-w-0">
                    <span className="inline-flex items-center gap-1 text-[10px] xl:text-[11px] font-black bg-emerald-700 text-white px-2 py-0.5 rounded-md whitespace-nowrap">
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      <span>第二波預留卡匣</span>
                    </span>
                    <h3 className="text-[15px] xl:text-[19px] font-black text-slate-900 truncate">
                      期末範圍 U6–U10 ＆ 考前複習
                    </h3>
                    <p className="text-[10.5px] xl:text-[12.5px] font-bold text-slate-600 leading-snug">
                      星狐費曼 22 堂已正式上線！後續預留串接圖像記憶圖鑑、期中模擬考與期末 U6–U10。
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {['🦊 費曼 22 堂已上線', '🗺️ 圖像記憶圖鑑', '🏆 期中實戰模擬考', '📐 期末 U6–U10'].map(
                      (pill) => (
                        <span
                          key={pill}
                          className={`text-[10px] xl:text-[11.5px] font-extrabold border px-2 py-0.5 rounded-full ${
                            pill.startsWith('🦊')
                              ? 'bg-sky-50 text-sky-900 border-sky-300'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {pill}
                        </span>
                      )
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-1 text-[10.5px] xl:text-xs font-extrabold text-emerald-800">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>深連結路由已備妥</span>
                    </span>
                    <span className="text-slate-500">敬請期待</span>
                  </div>
                </article>
              )}
            </section>
            )}

            {/* 未來擴充預留列（全站五科統一精簡單行膠囊，與數學 3×2 版面節奏完全對齊） */}
            <section
              aria-label="即將推出的未來單元"
              className="bg-white rounded-2xl border-2 border-slate-200 px-2.5 xl:px-4 py-1 xl:py-1.5 flex items-center justify-between gap-1.5 xl:gap-2 flex-nowrap overflow-hidden shrink-0"
            >
              <span className="text-[10.5px] xl:text-sm font-black text-slate-600 flex items-center gap-1 xl:gap-1.5 whitespace-nowrap shrink-0">
                <Layers className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-slate-500 shrink-0" />
                <span>未來擴充預留：</span>
              </span>
              <div className="flex items-center gap-1 xl:gap-1.5 flex-nowrap min-w-0">
                {(activeSemesterId === 'g4s2' ? G4S2_UPCOMING_SLOTS : UPCOMING_UNITS).map((slot) => (
                  <span
                    key={slot.id}
                    className="text-[10px] xl:text-xs 2xl:text-sm font-bold text-slate-500 bg-slate-100 border border-slate-200 px-1.5 xl:px-2.5 py-0.5 rounded-full whitespace-nowrap"
                  >
                    {slot.subjectLabel}｜{slot.title}（籌備中）
                  </span>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};
