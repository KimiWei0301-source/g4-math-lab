import React from 'react';
import {
  ArrowLeft,
  Award,
  ChevronRight,
  Compass,
  FlaskConical,
  Landmark,
  Languages,
  Layers,
  Sparkles,
} from 'lucide-react';
import { ParentNotesDrawer } from '../components/ParentNotesDrawer';
import { useProgress } from '../storage/ProgressContext';
import type { SubjectId } from '../types/unit';
import { DetectiveClubEmblemGraphic } from '../units/english-4a-unit03/components/EnglishUnit03Badges';
import { EarthquakeDrillEmblemGraphic } from '../units/english-4a-unit04/components/EnglishUnit04Badges';
import { SUBJECT_CATALOG } from '../units/manifests';
import { DeepThinkingEmblemGraphic } from '../units/math-4a-deep-thinking/components/DeepThinkingBadges';
import { SpiritShieldEmblemGraphic } from '../units/math-4a-unit06/components/ShieldBadges';
import { TimingTowerEmblemGraphic } from '../units/math-4a-unit07/components/TimingBadges';
import { BaseballEmblemGraphic } from '../units/math-4a-unit08/components/BaseballBadges';
import { F1CarGraphic } from '../units/math-4a-unit09/components/F1CarTrack';
import { DataRoomEmblemGraphic } from '../units/math-4a-unit10/components/ChartBadges';
import { getUnitsBySubject, UNIT_REGISTRY, UPCOMING_UNITS } from '../units/registry';
import { LightTempleEmblemGraphic } from '../units/science-4a-unit03/components/ScienceBadges';
import { CircuitLabEmblemGraphic } from '../units/science-4a-unit04/components/CircuitBadges';
import { HeritageEmblemGraphic } from '../units/social-4a-unit03/components/SocialBadges';
import { CalendarCuratorEmblemGraphic } from '../units/social-4a-unit04/components/CalendarBadges';

export interface HomePageProps {
  /** null 表示位於四科全能學習大廳；指定 unitId 時顯示該單元專屬大廳 */
  activeUnitId: string | null;
  activeSubject: SubjectId;
  onSelectSubject: (subject: SubjectId) => void;
  onBackToLobby: () => void;
  onSelectUnit: (unitId: string) => void;
  onSelectStage: (unitId: string, stageId: string) => void;
  atlasMasteredCount?: number;
  atlasTotalCount?: number;
  onOpenVisualAtlas?: () => void;
}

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
};

/**
 * 國小四年級三科跨科互動學習網首頁：
 * - activeUnitId === null：三科全能學習大廳，頂部清楚切換「數學（康軒四上）｜自然（南一四上）｜社會（康軒四上）」
 * - activeUnitId !== null：對應單元大廳（單屏鎖高，1024×768 與 1440×900 零垂直捲動）
 * - 右上角整合三科雙層分頁「家長小筆記」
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

  const isSpaciousCard =
    activeSubject === 'science' || activeSubject === 'social' || activeSubject === 'english';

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
              108 課綱四科探究・動手不死背
            </p>
          </div>
        </div>

        {/* 學習大廳時：頂部顯示「數學｜自然｜社會｜英語」四科切換分頁（確保 1024px 零水平溢出） */}
        {!currentEntry && (
          <nav
            aria-label="跨科學習分頁"
            data-testid="lobby-subject-tabs"
            className="flex items-center gap-1 xl:gap-2 shrink-0"
          >
            {SUBJECT_CATALOG.map((subj) => {
              const isActive = subj.id === activeSubject;
              const isScience = subj.id === 'science';
              const isSocial = subj.id === 'social';
              const isEnglish = subj.id === 'english';
              return (
                <button
                  key={subj.id}
                  id={`btn-subject-tab-${subj.id}`}
                  data-testid={`subject-tab-${subj.id}`}
                  type="button"
                  onClick={() => onSelectSubject(subj.id)}
                  className={`touch-target px-2 xl:px-4 py-2 rounded-xl text-xs xl:text-base font-black flex items-center gap-1 xl:gap-1.5 cursor-pointer border-2 whitespace-nowrap ${
                    isActive
                      ? isEnglish
                        ? 'bg-indigo-400 text-slate-950 border-indigo-200 shadow-xs'
                        : isSocial
                          ? 'bg-orange-400 text-slate-950 border-orange-200 shadow-xs'
                          : isScience
                            ? 'bg-teal-400 text-slate-950 border-teal-200 shadow-xs'
                            : 'bg-amber-400 text-slate-950 border-amber-200 shadow-xs'
                      : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {isEnglish ? (
                    <Languages className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
                  ) : isSocial ? (
                    <Landmark className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
                  ) : isScience ? (
                    <FlaskConical className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
                  ) : (
                    <Layers className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" />
                  )}
                  <span>{subj.shortTabLabel}</span>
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
              currentSubjectUnits.length >= 6 ? 'gap-1 xl:gap-1.5' : 'gap-1.5 xl:gap-2'
            }`}
          >
            {currentSubjectUnits.map((entry) => {
              const active = entry.manifest.id === currentEntry.manifest.id;
              const isCompactNav = currentSubjectUnits.length >= 6;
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

        {/* 右上角四科雙層「家長小筆記」按鈕 */}
        <ParentNotesDrawer unit={defaultDrawerManifest} />
      </header>

      {/* 中央主舞台：四科學習大廳 或 單一單元大廳 */}
      <main className="flex-1 min-h-0 px-4 lg:px-5 py-2.5 flex items-center justify-center">
        {currentEntry ? (
          <currentEntry.HubComponent
            unit={currentEntry.manifest}
            onSelectStage={(stageId) => onSelectStage(currentEntry.manifest.id, stageId)}
          />
        ) : (
          <div
            data-testid="multi-unit-lobby"
            data-active-subject={activeSubject}
            className="w-full max-w-[1440px] mx-auto h-full flex flex-col justify-between gap-2.5 xl:gap-3"
          >
            {/* 歡迎大廳橫幅（依目前科目動態切換主題） */}
            <section
              className={`bg-slate-900 text-white rounded-3xl px-5 xl:px-7 py-2.5 xl:py-3.5 border-2 flex items-center justify-between gap-3 xl:gap-5 shrink-0 ${
                activeSubject === 'english'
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
                    activeSubject === 'english'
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
                  {activeSubject === 'english'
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

                <div className="bg-slate-800 border border-slate-700 rounded-2xl px-4 xl:px-5 py-1.5 xl:py-2 text-center shrink-0">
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

            {/* 科目單元格網：數學對稱 3+3；自然雙單元；社會雙單元；英語雙單元（Unit 3 + Unit 4） */}
            <section
              aria-label={`${activeSubjectMeta.label}已開放學習單元`}
              className={`grid grid-cols-1 md:grid-cols-6 gap-2.5 xl:gap-4 flex-1 min-h-0 ${
                activeSubject === 'math' ? 'md:grid-rows-2' : ''
              }`}
            >
              {subjectUnits.map((entry) => {
                const { manifest } = entry;
                const unlockedCount = manifest.stages.filter(
                  (s) => getStage(manifest.id, s.id).badgeUnlocked
                ).length;

                const spanClass = activeSubject === 'math' ? 'md:col-span-2' : 'md:col-span-3';
                const isSpecialHall = manifest.themeKey === 'deepthink';

                const themeStyle =
                  manifest.themeKey === 'earthquake'
                    ? {
                        card: 'bg-gradient-to-br from-white via-cyan-50/65 to-sky-100/60 border-cyan-600 hover:border-cyan-950 shadow-[0_5px_0_#0e7490]',
                        cta: 'bg-cyan-700 group-hover:bg-cyan-600',
                      }
                    : manifest.themeKey === 'detective'
                      ? {
                          card: 'bg-gradient-to-br from-white via-indigo-50/60 to-violet-100/55 border-indigo-500 hover:border-indigo-900 shadow-[0_5px_0_#4338ca]',
                          cta: 'bg-indigo-700 group-hover:bg-indigo-600',
                        }
                      : manifest.themeKey === 'deepthink'
                        ? {
                            card: 'bg-gradient-to-br from-amber-50 via-yellow-50/90 to-amber-200/75 border-amber-500 hover:border-amber-800 shadow-[0_4px_0_#b45309] ring-1 ring-amber-300/80',
                            cta: 'bg-amber-700 group-hover:bg-amber-600',
                          }
                        : manifest.themeKey === 'shield'
                          ? {
                              card: 'bg-gradient-to-br from-white via-violet-50/45 to-indigo-100/50 border-violet-400 hover:border-violet-700 shadow-[0_4px_0_#6d28d9]',
                              cta: 'bg-violet-700 group-hover:bg-violet-600',
                            }
                          : manifest.themeKey === 'timing'
                            ? {
                                card: 'bg-gradient-to-br from-white via-sky-50/50 to-cyan-100/50 border-sky-400 hover:border-sky-700 shadow-[0_4px_0_#0369a1]',
                                cta: 'bg-sky-700 group-hover:bg-sky-600',
                              }
                            : manifest.themeKey === 'baseball'
                              ? {
                                  card: 'bg-gradient-to-br from-white via-emerald-50/40 to-emerald-100/50 border-emerald-400 hover:border-emerald-700 shadow-[0_4px_0_#15803d]',
                                  cta: 'bg-emerald-700 group-hover:bg-emerald-600',
                                }
                              : manifest.themeKey === 'charts'
                                ? {
                                    card: 'bg-gradient-to-br from-white via-orange-50/45 to-amber-100/55 border-orange-400 hover:border-orange-700 shadow-[0_4px_0_#c2410c]',
                                    cta: 'bg-orange-600 group-hover:bg-orange-500',
                                  }
                                : manifest.themeKey === 'optics'
                                  ? {
                                      card: 'bg-gradient-to-br from-white via-teal-50/55 to-amber-50/70 border-teal-500 hover:border-teal-800 shadow-[0_5px_0_#0f766e]',
                                      cta: 'bg-teal-700 group-hover:bg-teal-600',
                                    }
                                  : manifest.themeKey === 'circuits'
                                    ? {
                                        card: 'bg-gradient-to-br from-white via-blue-50/55 to-indigo-100/55 border-blue-500 hover:border-blue-800 shadow-[0_5px_0_#1d4ed8]',
                                        cta: 'bg-blue-700 group-hover:bg-blue-600',
                                      }
                                    : manifest.themeKey === 'heritage'
                                      ? {
                                          card: 'bg-gradient-to-br from-white via-amber-50/60 to-orange-100/55 border-amber-600 hover:border-amber-900 shadow-[0_5px_0_#9a3412]',
                                          cta: 'bg-amber-800 group-hover:bg-amber-700',
                                        }
                                      : manifest.themeKey === 'calendar'
                                        ? {
                                            card: 'bg-gradient-to-br from-white via-rose-50/60 to-pink-100/50 border-rose-500 hover:border-rose-900 shadow-[0_5px_0_#9f1239]',
                                            cta: 'bg-rose-800 group-hover:bg-rose-700',
                                          }
                                        : {
                                            card: 'bg-gradient-to-br from-white via-red-50/40 to-amber-50/60 border-red-400 hover:border-red-700 shadow-[0_4px_0_#b91c1c]',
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
                        ? 'px-6 xl:px-8 py-5 xl:py-7 gap-3 xl:gap-5'
                        : 'px-3.5 xl:px-5 py-2 xl:py-2.5 gap-1 xl:gap-1.5'
                    } flex flex-col justify-between cursor-pointer group ${themeStyle.card}`}
                  >
                    <div className={isSpaciousCard ? 'space-y-2.5 xl:space-y-3.5 shrink-0' : 'space-y-0.5 xl:space-y-1 shrink-0'}>
                      <div className="flex items-start justify-between gap-2">
                        <div className={isSpaciousCard ? 'space-y-1.5 min-w-0' : 'space-y-0.5 min-w-0'}>
                          <span
                            className={`inline-block font-black text-white ${
                              isSpaciousCard
                                ? 'text-xs xl:text-sm px-3 py-1 rounded-xl'
                                : 'text-[11px] xl:text-xs px-2 xl:px-2.5 py-0.5 rounded-lg'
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
                            className={`font-black text-slate-950 tracking-tight leading-tight ${
                              isSpaciousCard
                                ? 'text-2xl xl:text-3xl'
                                : 'text-[17px] xl:text-2xl whitespace-nowrap'
                            }`}
                          >
                            {manifest.themeTitle}
                          </h3>
                        </div>

                        <div className="shrink-0">
                          {manifest.themeKey === 'earthquake' ? (
                            <EarthquakeDrillEmblemGraphic className="w-16 h-16 xl:w-20 xl:h-20" />
                          ) : manifest.themeKey === 'detective' ? (
                            <DetectiveClubEmblemGraphic className="w-16 h-16 xl:w-20 xl:h-20" />
                          ) : manifest.themeKey === 'deepthink' ? (
                            <DeepThinkingEmblemGraphic className="w-8 h-8 xl:w-11 xl:h-11" />
                          ) : manifest.themeKey === 'shield' ? (
                            <SpiritShieldEmblemGraphic className="w-8 h-8 xl:w-11 xl:h-11" />
                          ) : manifest.themeKey === 'timing' ? (
                            <TimingTowerEmblemGraphic className="w-8 h-8 xl:w-11 xl:h-11" />
                          ) : manifest.themeKey === 'baseball' ? (
                            <BaseballEmblemGraphic className="w-8 h-8 xl:w-11 xl:h-11" />
                          ) : manifest.themeKey === 'charts' ? (
                            <DataRoomEmblemGraphic className="w-8 h-8 xl:w-11 xl:h-11" />
                          ) : manifest.themeKey === 'optics' ? (
                            <LightTempleEmblemGraphic className="w-16 h-16 xl:w-20 xl:h-20" />
                          ) : manifest.themeKey === 'circuits' ? (
                            <CircuitLabEmblemGraphic className="w-16 h-16 xl:w-20 xl:h-20" />
                          ) : manifest.themeKey === 'heritage' ? (
                            <HeritageEmblemGraphic className="w-16 h-16 xl:w-20 xl:h-20" />
                          ) : manifest.themeKey === 'calendar' ? (
                            <CalendarCuratorEmblemGraphic className="w-16 h-16 xl:w-20 xl:h-20" />
                          ) : (
                            <F1CarGraphic
                              bodyColor="#dc2626"
                              numberLabel="09"
                              className="w-16 h-8 xl:w-20 xl:h-10 mt-0.5"
                            />
                          )}
                        </div>
                      </div>

                      <p
                        className={`font-bold text-slate-700 ${
                          isSpaciousCard
                            ? 'text-base xl:text-lg leading-relaxed'
                            : 'text-[12px] xl:text-[15px] leading-snug line-clamp-2'
                        }`}
                      >
                        {manifest.description}
                      </p>
                    </div>

                    {/* 5 關卡預覽標籤：由 justify-between 自然置中分配間距，絕不壓到上方說明 */}
                    {isSpaciousCard ? (
                      <div className="flex-1 min-h-0 flex flex-col justify-center gap-2.5 xl:gap-3.5 py-2">
                        <div className="text-xs xl:text-sm font-black text-slate-500 tracking-wide">
                          本單元 5 大互動探究關卡
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 xl:gap-2.5">
                          {manifest.stages.map((st, stIdx) => (
                            <span
                              key={st.id}
                              className={`text-[13px] xl:text-base px-2.5 xl:px-4 py-1.5 xl:py-2.5 font-extrabold bg-white/95 text-slate-800 border border-slate-200/90 rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.05)] leading-snug ${
                                stIdx === manifest.stages.length - 1 ? 'sm:col-span-2' : ''
                              }`}
                            >
                              {st.stageNumber}. {st.title}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="shrink-0 flex items-center gap-1 xl:gap-1.5 flex-wrap">
                        {manifest.stages.map((st) => (
                          <span
                            key={st.id}
                            className="text-[11px] xl:text-[13.5px] px-2 xl:px-2.5 py-0.5 leading-snug font-extrabold bg-white/95 text-slate-700 border border-slate-200 rounded-full"
                          >
                            {st.stageNumber}. {st.title}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-1 xl:pt-2 border-t border-slate-200/80 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1.5 font-black text-slate-800 bg-white rounded-xl border border-slate-200 whitespace-nowrap ${
                          isSpaciousCard
                            ? 'text-sm xl:text-base px-3.5 py-1'
                            : 'text-xs xl:text-sm px-2.5 xl:px-3 py-0.5 xl:py-1'
                        }`}
                      >
                        <Award className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>
                          {unlockedCount} ∕ {manifest.stages.length} 徽章
                        </span>
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 rounded-xl text-white font-black whitespace-nowrap ${
                          isSpaciousCard
                            ? 'px-4 xl:px-5 py-1.5 xl:py-2 text-sm xl:text-base'
                            : 'px-3 xl:px-4 py-0.5 xl:py-1 text-xs xl:text-sm'
                        } ${themeStyle.cta}`}
                      >
                        <span>進入{manifest.hubLabel ?? '單元'}</span>
                        <ChevronRight className="w-4 h-4 xl:w-5 xl:h-5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </section>

            {/* 未來擴充預留列 */}
            <section
              aria-label="即將推出的未來單元"
              className="bg-white rounded-2xl border-2 border-slate-200 px-3 xl:px-4 py-1 xl:py-1.5 flex items-center justify-between gap-1.5 xl:gap-2 flex-nowrap overflow-hidden shrink-0"
            >
              <span className="text-[11px] xl:text-sm font-black text-slate-600 flex items-center gap-1 xl:gap-1.5 whitespace-nowrap shrink-0">
                <Layers className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-slate-500 shrink-0" />
                <span>未來擴充預留：</span>
              </span>
              <div className="flex items-center gap-1 xl:gap-2 flex-nowrap min-w-0">
                {UPCOMING_UNITS.map((slot) => (
                  <span
                    key={slot.id}
                    className="text-[11px] xl:text-sm font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 xl:px-2.5 py-0.5 rounded-full whitespace-nowrap"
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
