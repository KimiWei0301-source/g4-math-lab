import React from 'react';
import { ArrowLeft, Award, ChevronRight, Compass, FlaskConical, Layers, Sparkles, Zap } from 'lucide-react';
import { ParentNotesDrawer } from '../components/ParentNotesDrawer';
import { useProgress } from '../storage/ProgressContext';
import type { SubjectId } from '../types/unit';
import { SUBJECT_CATALOG } from '../units/manifests';
import { SpiritShieldEmblemGraphic } from '../units/math-4a-unit06/components/ShieldBadges';
import { TimingTowerEmblemGraphic } from '../units/math-4a-unit07/components/TimingBadges';
import { BaseballEmblemGraphic } from '../units/math-4a-unit08/components/BaseballBadges';
import { F1CarGraphic } from '../units/math-4a-unit09/components/F1CarTrack';
import { DataRoomEmblemGraphic } from '../units/math-4a-unit10/components/ChartBadges';
import { getUnitsBySubject, UNIT_REGISTRY, UPCOMING_UNITS } from '../units/registry';
import { LightTempleEmblemGraphic } from '../units/science-4a-unit03/components/ScienceBadges';

export interface HomePageProps {
  /** null 表示位於跨科學習大廳；指定 unitId 時顯示該單元專屬大廳 */
  activeUnitId: string | null;
  activeSubject: SubjectId;
  onSelectSubject: (subject: SubjectId) => void;
  onBackToLobby: () => void;
  onSelectUnit: (unitId: string) => void;
  onSelectStage: (unitId: string, stageId: string) => void;
}

const SHORT_UNIT_LABELS: Record<string, string> = {
  'math-4a-unit06': '6. 三角形',
  'math-4a-unit07': '7. 小數',
  'math-4a-unit08': '8. 四則',
  'math-4a-unit09': '9. 分數',
  'math-4a-unit10': '10. 統計圖',
  'science-4a-unit03': '3. 光和能源',
};

/**
 * 國小四年級跨科互動學習網首頁：
 * - activeUnitId === null：跨科學習大廳，頂部清楚切換「數學（康軒四上）」與「自然（南一四上）」
 * - activeUnitId !== null：對應單元大廳（單屏鎖高，1024×768 與 1440×900 零垂直捲動）
 * - 右上角整合雙層分頁「家長小筆記」
 */
export const HomePage: React.FC<HomePageProps> = ({
  activeUnitId,
  activeSubject,
  onSelectSubject,
  onBackToLobby,
  onSelectUnit,
  onSelectStage,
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

  return (
    <div
      data-testid="home-page-root"
      className="min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden flex flex-col bg-slate-100 select-none"
    >
      {/* 頂部全站導覽列 */}
      <header className="h-[68px] shrink-0 bg-slate-900 text-white px-4 lg:px-5 flex items-center justify-between gap-2 border-b-2 border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          {currentEntry ? (
            <button
              id="btn-back-lobby"
              data-testid="btn-back-lobby"
              type="button"
              onClick={onBackToLobby}
              className="touch-target px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>學習大廳</span>
            </button>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-xs shrink-0">
              <Compass className="w-6 h-6" />
            </div>
          )}

          <div className="min-w-0">
            <h1 className="text-base lg:text-lg font-black tracking-wide leading-tight truncate">
              小四跨科互動學習網
            </h1>
            <p className="text-[11px] text-slate-300 font-bold truncate">
              108 課綱數學＋自然・動手實驗不死背
            </p>
          </div>
        </div>

        {/* 學習大廳時：頂部顯示清楚的「數學｜自然」跨科切換分頁 */}
        {!currentEntry && (
          <nav
            aria-label="跨科學習分頁"
            data-testid="lobby-subject-tabs"
            className="flex items-center gap-2"
          >
            {SUBJECT_CATALOG.map((subj) => {
              const isActive = subj.id === activeSubject;
              const isScience = subj.id === 'science';
              return (
                <button
                  key={subj.id}
                  id={`btn-subject-tab-${subj.id}`}
                  data-testid={`subject-tab-${subj.id}`}
                  type="button"
                  onClick={() => onSelectSubject(subj.id)}
                  className={`touch-target px-4 py-2 rounded-xl text-sm font-black flex items-center gap-1.5 cursor-pointer border-2 whitespace-nowrap ${
                    isActive
                      ? isScience
                        ? 'bg-teal-400 text-slate-950 border-teal-200 shadow-xs'
                        : 'bg-amber-400 text-slate-950 border-amber-200 shadow-xs'
                      : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {isScience ? (
                    <FlaskConical className="w-4 h-4 shrink-0" />
                  ) : (
                    <Layers className="w-4 h-4 shrink-0" />
                  )}
                  <span>{subj.shortTabLabel}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* 單元大廳時：僅顯示同科目單元快速切換膠囊（防 1024px 水平溢出） */}
        {currentEntry && (
          <nav aria-label="同科單元快速切換" className="hidden md:flex items-center gap-1.5">
            {currentSubjectUnits.map((entry) => {
              const active = entry.manifest.id === currentEntry.manifest.id;
              const shortLabel =
                SHORT_UNIT_LABELS[entry.manifest.id] ??
                `${entry.manifest.unitCode}《${entry.manifest.title}》`;
              return (
                <button
                  key={entry.manifest.id}
                  id={`btn-unit-switch-${entry.manifest.id}`}
                  type="button"
                  onClick={() => onSelectUnit(entry.manifest.id)}
                  className={`touch-target px-2.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer border whitespace-nowrap ${
                    active
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 shrink-0" />
                  <span className="xl:hidden">{shortLabel}</span>
                  <span className="hidden xl:inline">
                    {entry.manifest.unitCode}《{entry.manifest.title}》
                  </span>
                </button>
              );
            })}
          </nav>
        )}

        {/* 右上角雙層跨科「家長小筆記」按鈕 */}
        <ParentNotesDrawer unit={defaultDrawerManifest} />
      </header>

      {/* 中央主舞台：跨科學習大廳 或 單一單元大廳 */}
      <main className="flex-1 min-h-0 px-4 lg:px-5 py-2 flex items-center justify-center">
        {currentEntry ? (
          <currentEntry.HubComponent
            unit={currentEntry.manifest}
            onSelectStage={(stageId) => onSelectStage(currentEntry.manifest.id, stageId)}
          />
        ) : (
          <div
            data-testid="multi-unit-lobby"
            data-active-subject={activeSubject}
            className="w-full max-w-6xl mx-auto h-full flex flex-col justify-between gap-2"
          >
            {/* 歡迎大廳橫幅（依目前科目動態切換主題） */}
            <section
              className={`bg-slate-900 text-white rounded-3xl px-5 py-2 border-2 flex items-center justify-between gap-4 shrink-0 ${
                activeSubject === 'science' ? 'border-teal-500/80' : 'border-slate-800'
              }`}
            >
              <div className="space-y-0.5">
                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-black px-3 py-0.5 rounded-full ${
                    activeSubject === 'science'
                      ? 'bg-teal-400 text-slate-950'
                      : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{activeSubjectMeta.bannerTagline}</span>
                </div>
                <h2 className="text-xl lg:text-2xl font-black tracking-tight">
                  {activeSubject === 'science'
                    ? '歡迎來到自然科學探索基地！'
                    : '今天想挑戰哪一座學習基地？'}
                </h2>
                <p className="text-xs lg:text-sm text-slate-300 font-medium">
                  {activeSubjectMeta.bannerDescription}
                </p>
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-2xl px-4 py-1.5 text-center shrink-0">
                <div className="text-xs font-bold text-slate-300 flex items-center justify-center gap-1">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>全站榮譽收集</span>
                </div>
                <div className="text-2xl font-black text-amber-300 tabular-nums-mono">
                  {unlockedBadgesAllUnits} ∕ {totalBadgesAllUnits}
                </div>
              </div>
            </section>

            {/* 科目單元格網：數學採 3+2 平衡格網（鎖定 2 列防重疊）；自然採主推大卡＋第 4 單元模組預告卡 */}
            <section
              aria-label={`${activeSubjectMeta.label}已開放學習單元`}
              className={`grid grid-cols-1 md:grid-cols-6 gap-2.5 flex-1 min-h-0 ${
                activeSubject === 'math' ? 'md:grid-rows-2' : ''
              }`}
            >
              {subjectUnits.map((entry, idx) => {
                const { manifest } = entry;
                const unlockedCount = manifest.stages.filter(
                  (s) => getStage(manifest.id, s.id).badgeUnlocked
                ).length;

                const spanClass =
                  activeSubject === 'math'
                    ? idx < 3
                      ? 'md:col-span-2'
                      : 'md:col-span-3'
                    : 'md:col-span-4';

                const themeStyle =
                  manifest.themeKey === 'shield'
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
                      activeSubject === 'science'
                        ? 'px-5 py-4 gap-2.5'
                        : 'px-3.5 py-1.5 gap-1'
                    } flex flex-col justify-between cursor-pointer group ${themeStyle.card}`}
                  >
                    <div className={activeSubject === 'science' ? 'space-y-2' : 'space-y-0.5'}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          <span
                            className="inline-block text-[11px] font-black text-white px-2 py-0.5 rounded-lg"
                            style={{ backgroundColor: manifest.accentColor ?? '#0f172a' }}
                          >
                            {activeSubject === 'science'
                              ? `${manifest.gradeLabel}・${manifest.unitCode}《${manifest.title}》`
                              : `${manifest.unitCode}《${manifest.title}》`}
                          </span>
                          <h3 className="text-base xl:text-lg font-black text-slate-950 tracking-tight leading-tight whitespace-nowrap">
                            {manifest.themeTitle}
                          </h3>
                        </div>

                        <div className="shrink-0">
                          {manifest.themeKey === 'shield' ? (
                            <SpiritShieldEmblemGraphic className="w-9 h-9" />
                          ) : manifest.themeKey === 'timing' ? (
                            <TimingTowerEmblemGraphic className="w-9 h-9" />
                          ) : manifest.themeKey === 'baseball' ? (
                            <BaseballEmblemGraphic className="w-9 h-9" />
                          ) : manifest.themeKey === 'charts' ? (
                            <DataRoomEmblemGraphic className="w-9 h-9" />
                          ) : manifest.themeKey === 'optics' ? (
                            <LightTempleEmblemGraphic className="w-14 h-14" />
                          ) : (
                            <F1CarGraphic
                              bodyColor="#dc2626"
                              numberLabel="09"
                              className="w-16 h-8 mt-0.5"
                            />
                          )}
                        </div>
                      </div>

                      <p
                        className={`font-bold text-slate-700 leading-snug ${
                          activeSubject === 'science' ? 'text-sm' : 'text-[11.5px] line-clamp-2'
                        }`}
                      >
                        {manifest.description}
                      </p>

                      {/* 5 關卡預覽標籤 */}
                      <div className="flex items-center gap-1 flex-wrap">
                        {manifest.stages.map((st) => (
                          <span
                            key={st.id}
                            className={`${
                              activeSubject === 'science'
                                ? 'text-xs px-2.5 py-1'
                                : 'text-[10px] px-1.5 py-0.5 leading-tight'
                            } font-extrabold bg-white/90 text-slate-700 border border-slate-200 rounded-full`}
                          >
                            {st.stageNumber}. {st.title}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/80 shrink-0">
                      <span className="inline-flex items-center gap-1 text-xs font-black text-slate-800 bg-white px-2.5 py-0.5 rounded-xl border border-slate-200 whitespace-nowrap">
                        <Award className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>
                          {unlockedCount} ∕ {manifest.stages.length} 徽章
                        </span>
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 px-3 py-0.5 rounded-xl text-white font-black text-xs xl:text-sm whitespace-nowrap ${themeStyle.cta}`}
                      >
                        <span>進入{manifest.hubLabel ?? '單元'}</span>
                        <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </button>
                );
              })}

              {/* 自然分頁右側：預告南一四上第 4 單元《電路好好玩》模組擴充槽 */}
              {activeSubject === 'science' && (
                <div
                  data-testid="science-upcoming-card"
                  className="md:col-span-2 rounded-3xl border-2 border-dashed border-slate-300 bg-white/75 p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1 text-xs font-black bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg">
                      <Zap className="w-3.5 h-3.5 text-amber-600" />
                      南一四上・第 4 單元預告
                    </span>
                    <h3 className="text-xl font-black text-slate-800">電路好好玩</h3>
                    <p className="text-sm font-bold text-slate-600 leading-relaxed">
                      通路與斷路、燈泡與電池的串聯並聯、導體與絕緣體互動實驗室籌備中！
                    </p>
                  </div>
                  <div className="text-xs font-extrabold text-slate-500 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2">
                    模組化架構已就緒，敬請期待下一座科學基地！
                  </div>
                </div>
              )}
            </section>

            {/* 未來擴充預留列 */}
            <section
              aria-label="即將推出的未來單元"
              className="bg-white rounded-2xl border-2 border-slate-200 px-5 py-1.5 flex items-center justify-between gap-3 flex-wrap shrink-0"
            >
              <span className="text-xs font-black text-slate-600 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-slate-500" />
                <span>未來擴充預留：</span>
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {UPCOMING_UNITS.map((slot) => (
                  <span
                    key={slot.id}
                    className="text-xs font-bold text-slate-500 bg-slate-100 border border-slate-200 px-3 py-0.5 rounded-full"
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
