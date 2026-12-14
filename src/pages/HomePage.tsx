import React from 'react';
import {
  ArrowLeft,
  Award,
  BookOpenText,
  ChevronRight,
  Compass,
  FlaskConical,
  Landmark,
  Languages,
  Layers,
  Music,
  Sparkles,
} from 'lucide-react';
import { ParentNotesDrawer } from '../components/ParentNotesDrawer';
import { BaseStorybookFrame } from '../components/StorybookFrame';
import { ScienceCircuitCompareSvg } from '../components/atlas/illustrations/ScienceCircuitCompareSvg';
import { ScienceLightEnergySvg } from '../components/atlas/illustrations/ScienceLightEnergySvg';
import { useProgress } from '../storage/ProgressContext';
import type { SubjectId } from '../types/unit';
import { DetectiveClubEmblemGraphic } from '../units/english-4a-unit03/components/EnglishUnit03Badges';
import { EarthquakeDrillEmblemGraphic } from '../units/english-4a-unit04/components/EnglishUnit04Badges';
import { ENGLISH_STORYBOOK_ASSETS } from '../units/english-shared/englishStorybookAssets';
import { BakeryEmblemGraphic } from '../units/mandarin-4a-l07/components/MandarinL07Badges';
import { HeroUmbrellaEmblemGraphic } from '../units/mandarin-4a-l08/components/MandarinL08Badges';
import { PalaceArrowsEmblemGraphic } from '../units/mandarin-4a-l09/components/MandarinL09Badges';
import { CoralReefEmblemGraphic } from '../units/mandarin-4a-l10/components/MandarinL10Badges';
import { FoodIslandEmblemGraphic } from '../units/mandarin-4a-l11/components/MandarinL11Badges';
import {
  MANDARIN_STORYBOOK_META,
  MANDARIN_UNIT_STORYBOOK_KEY,
} from '../units/mandarin-shared/mandarinStorybookAssets';
import { SUBJECT_CATALOG } from '../units/manifests';
import { DeepThinkingEmblemGraphic } from '../units/math-4a-deep-thinking/components/DeepThinkingBadges';
import { SpiritShieldEmblemGraphic } from '../units/math-4a-unit06/components/ShieldBadges';
import { TimingTowerEmblemGraphic } from '../units/math-4a-unit07/components/TimingBadges';
import { BaseballEmblemGraphic } from '../units/math-4a-unit08/components/BaseballBadges';
import { F1CarGraphic } from '../units/math-4a-unit09/components/F1CarTrack';
import { DataRoomEmblemGraphic } from '../units/math-4a-unit10/components/ChartBadges';
import {
  MATH_STORYBOOK_META,
  MATH_UNIT_STORYBOOK_KEY,
} from '../units/math-shared/mathStorybookAssets';
import { getUnitsBySubject, UNIT_REGISTRY, UPCOMING_UNITS } from '../units/registry';
import { LightTempleEmblemGraphic } from '../units/science-4a-unit03/components/ScienceBadges';
import { CircuitLabEmblemGraphic } from '../units/science-4a-unit04/components/CircuitBadges';
import { HeritageEmblemGraphic } from '../units/social-4a-unit03/components/SocialBadges';
import { CalendarCuratorEmblemGraphic } from '../units/social-4a-unit04/components/CalendarBadges';
import { SOCIAL_STORYBOOK_ASSETS } from '../units/social-shared/socialStorybookAssets';

export interface HomePageProps {
  /** null 表示位於五科全能學習大廳；指定 unitId 時顯示該單元專屬大廳 */
  activeUnitId: string | null;
  activeSubject: SubjectId;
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
}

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
};

const MANDARIN_UPCOMING_SLOTS = [
  {
    id: 'l12',
    code: '第 12 課《寧靜的音樂會》',
    title: 'L12《寧靜的音樂會》籌備中',
    subtitle: '第肆單元自然聆聽・壓軸五大關卡籌備中',
    themeLabel: '大自然聲景美學館',
  },
] as const;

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
};

/**
 * 國小四年級五科跨科互動學習網首頁：
 * - activeUnitId === null：五科全能學習大廳，頂部清楚切換「數學｜自然｜社會｜英語｜國語」
 * - activeUnitId !== null：對應單元大廳（單屏鎖高，1024×768 與 1440×900 零垂直捲動）
 * - 右上角整合五科雙層分頁「家長小筆記」
 */
export const HomePage: React.FC<HomePageProps> = ({
  activeUnitId,
  activeSubject,
  onSelectSubject,
  onBackToLobby,
  onSelectUnit,
  onSelectStage,
  atlasMasteredCount = 0,
  atlasTotalCount = 7,
  onOpenVisualAtlas,
  feynmanTaughtCount = 0,
  feynmanTotalCount = 16,
  onOpenFeynmanLab,
}) => {
  const { getStage } = useProgress();
  const currentEntry = activeUnitId
    ? UNIT_REGISTRY.find((u) => u.manifest.id === activeUnitId)
    : undefined;

  const subjectUnits = getUnitsBySubject(activeSubject);
  const currentSubjectUnits = currentEntry
    ? getUnitsBySubject(currentEntry.manifest.subject)
    : subjectUnits;

  const activeSubjectMeta =
    SUBJECT_CATALOG.find((s) => s.id === activeSubject) ?? SUBJECT_CATALOG[0];

  const defaultDrawerManifest =
    currentEntry?.manifest ?? subjectUnits[0]?.manifest ?? UNIT_REGISTRY[0].manifest;

  const totalBadgesAllUnits = UNIT_REGISTRY.reduce(
    (sum, entry) => sum + entry.manifest.stages.length,
    0
  );
  const unlockedBadgesAllUnits = UNIT_REGISTRY.reduce(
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
      className="min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden flex flex-col bg-slate-100 select-none"
    >
      {/* 頂部全站導覽列 */}
      <header className="h-[68px] shrink-0 bg-slate-900 text-white px-3 lg:px-4 xl:px-6 flex items-center justify-between gap-2 border-b-2 border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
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
            <div className="w-9 h-9 xl:w-10 xl:h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-xs shrink-0">
              <Compass className="w-5 h-5 xl:w-6 xl:h-6" />
            </div>
          )}

          <div className="min-w-0">
            <h1 className="text-sm xl:text-xl font-black tracking-wide leading-tight truncate">
              小四跨科互動學習網
            </h1>
            <p className="text-[10.5px] xl:text-xs text-slate-300 font-bold truncate">
              108 課綱五科探究・動手不死背
            </p>
          </div>
        </div>

        {/* 學習大廳時：頂部顯示「數學｜自然｜社會｜英語｜國語」五科切換分頁（1024px 緊湊雙行膠囊、1440px 單行全名，皆單列零溢出） */}
        {!currentEntry && (
          <nav
            aria-label="跨科學習分頁"
            data-testid="lobby-subject-tabs"
            className="flex items-center gap-1.5 xl:gap-2 shrink-0"
          >
            {SUBJECT_CATALOG.map((subj) => {
              const isActive = subj.id === activeSubject;
              const isScience = subj.id === 'science';
              const isSocial = subj.id === 'social';
              const isEnglish = subj.id === 'english';
              const isMandarin = subj.id === 'mandarin';
              const subjectMain = subj.shortTabLabel.split('（')[0];
              const subjectSub = subj.shortTabLabel.match(/（(.+)）/)?.[1] ?? '';
              return (
                <button
                  key={subj.id}
                  id={`btn-subject-tab-${subj.id}`}
                  data-testid={`subject-tab-${subj.id}`}
                  type="button"
                  onClick={() => onSelectSubject(subj.id)}
                  className={`touch-target px-2.5 xl:px-3 2xl:px-4 py-1.5 xl:py-2 rounded-xl font-black flex items-center gap-1.5 cursor-pointer border-2 whitespace-nowrap ${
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
                    <span className="text-xs xl:text-sm 2xl:text-base font-black">{subjectMain}</span>
                    {subjectSub && (
                      <span className="text-[10px] xl:text-sm 2xl:text-base font-bold xl:font-black opacity-90 xl:opacity-100">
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

        {/* 右上角五科雙層「家長小筆記」按鈕 */}
        <ParentNotesDrawer unit={defaultDrawerManifest} />
      </header>

      {/* 中央主舞台：五科學習大廳 或 單一單元大廳 */}
      <main className="flex-1 min-h-0 px-4 lg:px-5 py-[8px] flex items-center justify-center">
        {currentEntry ? (
          <currentEntry.HubComponent
            unit={currentEntry.manifest}
            onSelectStage={(stageId) => onSelectStage(currentEntry.manifest.id, stageId)}
          />
        ) : (
          <div
            data-testid="multi-unit-lobby"
            data-active-subject={activeSubject}
            className="w-full max-w-[1440px] mx-auto h-full flex flex-col justify-between gap-[8px] xl:gap-[10px]"
          >
            {/* 歡迎大廳橫幅（依目前科目動態切換主題） */}
            <section
              className={`bg-slate-900 text-white rounded-3xl px-5 xl:px-7 py-[8px] xl:py-[10px] border-2 flex items-center justify-between gap-3 xl:gap-5 shrink-0 ${
                activeSubject === 'mandarin'
                  ? 'border-emerald-500/85'
                  : activeSubject === 'english'
                    ? 'border-indigo-500/85'
                    : activeSubject === 'social'
                      ? 'border-orange-500/80'
                      : activeSubject === 'science'
                        ? 'border-teal-500/80'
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
                  <span>{activeSubjectMeta.bannerTagline}</span>
                </div>
                <h2 className="text-xl xl:text-3xl font-black tracking-tight truncate">
                  {activeSubject === 'mandarin'
                    ? '歡迎來到國語互動閱讀館！'
                    : activeSubject === 'english'
                      ? 'Welcome! 歡迎來到英語雙單元互動基地！'
                      : activeSubject === 'social'
                        ? '歡迎來到家鄉文化時空探索館！'
                        : activeSubject === 'science'
                          ? '歡迎來到自然科學探索基地！'
                          : '今天想挑戰哪一座學習基地？'}
                </h2>
                <p className="text-[11px] xl:text-base text-slate-200/95 font-medium truncate">
                  {activeSubjectMeta.bannerDescription}
                </p>
              </div>

              <div className="flex items-center gap-2 xl:gap-3 shrink-0">
                {onOpenVisualAtlas && (
                  <button
                    id="btn-open-visual-atlas"
                    data-testid="btn-open-visual-atlas"
                    type="button"
                    onClick={onOpenVisualAtlas}
                    className="min-h-[52px] xl:min-h-[60px] px-3 xl:px-5 py-1.5 xl:py-2 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 active:scale-[0.98] text-white border border-emerald-300/60 shadow-sm transition flex items-center gap-2 xl:gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  >
                    <span className="text-xl xl:text-3xl leading-none shrink-0" aria-hidden="true">
                      🗺️
                    </span>
                    <span className="flex flex-col leading-tight whitespace-nowrap">
                      <span className="text-[12.5px] xl:text-base font-black tracking-tight">
                        考前 3 分鐘：圖像記憶圖鑑
                      </span>
                      <span
                        data-testid="home-atlas-progress"
                        className="text-[11px] xl:text-sm font-bold text-emerald-50/95 tabular-nums-mono"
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
                    className="min-h-[52px] xl:min-h-[60px] px-3 xl:px-5 py-1.5 xl:py-2 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 active:scale-[0.98] text-white border border-sky-300/60 shadow-sm transition flex items-center gap-2 xl:gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                  >
                    <span className="text-xl xl:text-3xl leading-none shrink-0" aria-hidden="true">
                      🦊
                    </span>
                    <span className="flex flex-col leading-tight whitespace-nowrap">
                      <span className="text-[12.5px] xl:text-base font-black tracking-tight">
                        星狐小老師：費曼特訓室
                      </span>
                      <span
                        data-testid="home-feynman-progress"
                        className="text-[11px] xl:text-sm font-bold text-sky-50/95 tabular-nums-mono"
                      >
                        已教懂 {feynmanTaughtCount} ∕ {feynmanTotalCount}
                      </span>
                    </span>
                  </button>
                )}

                <div className="bg-slate-800 border border-slate-700 rounded-2xl px-3 xl:px-5 py-1.5 xl:py-2 text-center shrink-0">
                  <div className="text-xs xl:text-sm font-bold text-slate-300 flex items-center justify-center gap-1">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span>全站榮譽收集</span>
                  </div>
                  <div className="text-2xl xl:text-3xl font-black text-amber-300 tabular-nums-mono">
                    {unlockedBadgesAllUnits} ∕ {totalBadgesAllUnits}
                  </div>
                </div>
              </div>
            </section>

            {/* 科目單元格網：數學與國語對稱 3×2 寬幅繪本網格（國語 L7–L11 ＋ 最後 1 格 L12 預告槽）；自然／社會／英語雙欄大卡 */}
            <section
              aria-label={`${activeSubjectMeta.label}已開放學習單元`}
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
                const mathCoverKey = MATH_UNIT_STORYBOOK_KEY[manifest.id];
                const mathCover = mathCoverKey ? MATH_STORYBOOK_META[mathCoverKey] : undefined;
                const mandarinCoverKey = MANDARIN_UNIT_STORYBOOK_KEY[manifest.id];
                const mandarinCover = mandarinCoverKey
                  ? MANDARIN_STORYBOOK_META[mandarinCoverKey]
                  : undefined;
                const compactCover = mathCover ?? mandarinCover;
                const dualCover = DUAL_STORYBOOK_COVERS[manifest.id];
                const isScienceCover =
                  manifest.id === 'science-4a-unit03' || manifest.id === 'science-4a-unit04';

                const themeStyle =
                  manifest.themeKey === 'island'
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
                          : 'space-y-0 shrink-0'
                      }
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className={isSpaciousCard ? 'space-y-[2px] min-w-0' : 'space-y-0 min-w-0'}>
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
                                : 'text-[15.5px] xl:text-[20px] whitespace-nowrap'
                            }`}
                          >
                            {manifest.themeTitle}
                          </h3>
                        </div>

                        <div className="shrink-0">
                          {manifest.themeKey === 'island' ? (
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
                            : 'text-[10.5px] xl:text-[12.5px] whitespace-nowrap'
                        }`}
                      >
                        {isSpaciousCard
                          ? manifest.description
                          : (COMPACT_CARD_SHORT_DESCRIPTIONS[manifest.id] ?? manifest.description)}
                      </p>
                    </div>

                    {/* 中段精裝封面預覽：自然 2 館（動態亮燈 SVG）、社會／英語 4 館（16∶9 繪本）、數學／國語 3×2 館（響應式寬幅繪本） */}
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

              {/* 國語 3×2 第 2 列最右側最後 1 格精巧虛線預告槽：L12《寧靜的音樂會》（靜態卡零空點按鈕） */}
              {activeSubject === 'mandarin' &&
                MANDARIN_UPCOMING_SLOTS.map((slot) => (
                  <div
                    key={slot.id}
                    role="region"
                    aria-label={slot.title}
                    data-testid={`mandarin-upcoming-card-${slot.id}`}
                    className="md:col-span-2 min-h-0 overflow-hidden rounded-3xl border-2 border-dashed border-emerald-300/95 bg-gradient-to-br from-white/90 via-emerald-50/45 to-teal-50/45 px-[14px] xl:px-[18px] py-[10px] xl:py-[14px] flex flex-col justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          <span className="inline-block text-[10px] xl:text-[11px] font-black text-emerald-900 bg-emerald-100 border border-emerald-300 px-[7px] xl:px-[8px] py-0 xl:py-[1px] rounded-md leading-[1.4] whitespace-nowrap">
                            {slot.code}
                          </span>
                          <h3 className="text-[15.5px] xl:text-[20px] font-black text-slate-800 tracking-tight leading-snug whitespace-nowrap">
                            {slot.title}
                          </h3>
                        </div>
                        <div className="w-8 h-8 xl:w-10 xl:h-10 rounded-xl bg-emerald-100/90 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                          <Music className="w-4 h-4 xl:w-5 xl:h-5" />
                        </div>
                      </div>
                      <p className="text-[10.5px] xl:text-[12.5px] font-bold text-slate-600 leading-snug whitespace-nowrap">
                        {slot.subtitle}
                      </p>
                    </div>

                    <div className="flex-1 min-h-0 my-1.5 rounded-xl xl:rounded-2xl border border-dashed border-emerald-300/80 bg-white/75 flex flex-col items-center justify-center gap-1 px-3 text-center">
                      <span className="text-xs xl:text-sm font-black text-emerald-800">
                        {slot.themeLabel}
                      </span>
                      <span className="text-[10.5px] xl:text-xs font-bold text-slate-500">
                        無字水彩繪本與 5 大探究關卡製作中
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-emerald-200/70 pt-[4px] xl:pt-[5px] shrink-0">
                      <span className="text-[10.5px] xl:text-[12px] font-black text-slate-500 bg-white/90 border border-slate-200 rounded-xl px-2.5 py-[1px] xl:py-[2px] whitespace-nowrap">
                        預留 5 枚原創徽章
                      </span>
                      <span className="text-[10.5px] xl:text-[12px] font-black text-emerald-800 bg-emerald-100/90 border border-emerald-300 rounded-xl px-2.5 py-[1px] xl:py-[2px] whitespace-nowrap">
                        🔜 籌備中
                      </span>
                    </div>
                  </div>
                ))}
            </section>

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
                {UPCOMING_UNITS.map((slot) => (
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
