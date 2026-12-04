import React from 'react';
import { ArrowLeft, Award, ChevronRight, Compass, Layers, Sparkles } from 'lucide-react';
import { ParentNotesDrawer } from '../components/ParentNotesDrawer';
import { useProgress } from '../storage/ProgressContext';
import { SpiritShieldEmblemGraphic } from '../units/math-4a-unit06/components/ShieldBadges';
import { TimingTowerEmblemGraphic } from '../units/math-4a-unit07/components/TimingBadges';
import { BaseballEmblemGraphic } from '../units/math-4a-unit08/components/BaseballBadges';
import { F1CarGraphic } from '../units/math-4a-unit09/components/F1CarTrack';
import { DataRoomEmblemGraphic } from '../units/math-4a-unit10/components/ChartBadges';
import { UNIT_REGISTRY, UPCOMING_UNITS } from '../units/registry';

export interface HomePageProps {
  /** null 表示位於五單元學習大廳；指定 unitId 時顯示該單元專屬大廳 */
  activeUnitId: string | null;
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
};

/**
 * 國小四年級互動學習網首頁：
 * - activeUnitId === null：五單元學習大廳（依康軒四上課本順序採上 3 下 2 平衡格網排列第 6～10 單元）
 * - activeUnitId !== null：對應單元大廳（鍛造所／計時塔／指揮中心／維修站／情報室）
 * - 單屏鎖高（1024x768 與 1440x900 零垂直捲動），右上角整合五單元「家長小筆記」
 */
export const HomePage: React.FC<HomePageProps> = ({
  activeUnitId,
  onBackToLobby,
  onSelectUnit,
  onSelectStage,
}) => {
  const { getStage } = useProgress();
  const currentEntry = activeUnitId
    ? UNIT_REGISTRY.find((u) => u.manifest.id === activeUnitId)
    : undefined;

  const defaultDrawerManifest = currentEntry?.manifest ?? UNIT_REGISTRY[0].manifest;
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
            <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-xs shrink-0">
              <Compass className="w-6 h-6" />
            </div>
          )}

          <div className="min-w-0">
            <h1 className="text-base lg:text-lg font-black tracking-wide leading-tight truncate">
              小四互動學習網
            </h1>
            <p className="text-[11px] text-slate-300 font-bold truncate">
              108 課綱康軒版・動手實驗不死背
            </p>
          </div>
        </div>

        {/* 五單元快速切換膠囊列（於單元大廳時提供平板與桌機自由切換） */}
        {currentEntry && (
          <nav aria-label="單元快速切換" className="hidden md:flex items-center gap-1.5">
            {UNIT_REGISTRY.map((entry) => {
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

        {/* 右上角多單元「家長小筆記」按鈕 */}
        <ParentNotesDrawer unit={defaultDrawerManifest} />
      </header>

      {/* 中央主舞台：五單元學習大廳 或 單一單元大廳 */}
      <main className="flex-1 min-h-0 px-4 lg:px-5 py-2.5 flex items-center justify-center">
        {currentEntry ? (
          <currentEntry.HubComponent
            unit={currentEntry.manifest}
            onSelectStage={(stageId) => onSelectStage(currentEntry.manifest.id, stageId)}
          />
        ) : (
          <div
            data-testid="multi-unit-lobby"
            className="w-full max-w-6xl mx-auto h-full flex flex-col justify-between gap-2.5"
          >
            {/* 歡迎大廳橫幅 */}
            <section className="bg-slate-900 text-white rounded-3xl px-5 py-2 border-2 border-slate-800 flex items-center justify-between gap-4 shrink-0">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-400 text-slate-950 px-3 py-0.5 rounded-full">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>康軒四上數學・五單元完整互動實驗室</span>
                </div>
                <h2 className="text-xl lg:text-2xl font-black tracking-tight">
                  今天想挑戰哪一座學習基地？
                </h2>
                <p className="text-xs lg:text-sm text-slate-300 font-medium">
                  涵蓋四上第 6～10 單元，每單元都有 5 大互動關卡與專屬榮譽徽章，動手玩懂原理！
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

            {/* 依課本順序 3+2 平衡格網（上排第 6、7、8 單元；下排第 9、10 單元） */}
            <section
              aria-label="已開放學習單元"
              className="grid grid-cols-1 md:grid-cols-6 gap-2.5 flex-1 min-h-0"
            >
              {UNIT_REGISTRY.map((entry, idx) => {
                const { manifest } = entry;
                const unlockedCount = manifest.stages.filter(
                  (s) => getStage(manifest.id, s.id).badgeUnlocked
                ).length;
                const spanClass = idx < 3 ? 'md:col-span-2' : 'md:col-span-3';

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
                    className={`${spanClass} pit-btn text-left rounded-3xl border-2 px-3.5 py-2.5 flex flex-col justify-between gap-1.5 cursor-pointer group ${themeStyle.card}`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          <span
                            className="inline-block text-[11px] font-black text-white px-2 py-0.5 rounded-lg"
                            style={{ backgroundColor: manifest.accentColor ?? '#0f172a' }}
                          >
                            {manifest.unitCode}《{manifest.title}》
                          </span>
                          <h3 className="text-base xl:text-lg font-black text-slate-950 tracking-tight leading-snug whitespace-nowrap">
                            {manifest.themeTitle}
                          </h3>
                        </div>

                        <div className="shrink-0">
                          {manifest.themeKey === 'shield' ? (
                            <SpiritShieldEmblemGraphic className="w-10 h-10" />
                          ) : manifest.themeKey === 'timing' ? (
                            <TimingTowerEmblemGraphic className="w-10 h-10" />
                          ) : manifest.themeKey === 'baseball' ? (
                            <BaseballEmblemGraphic className="w-10 h-10" />
                          ) : manifest.themeKey === 'charts' ? (
                            <DataRoomEmblemGraphic className="w-10 h-10" />
                          ) : (
                            <F1CarGraphic
                              bodyColor="#dc2626"
                              numberLabel="09"
                              className="w-16 h-8 mt-1"
                            />
                          )}
                        </div>
                      </div>

                      <p className="text-xs font-bold text-slate-700 leading-snug line-clamp-2">
                        {manifest.description}
                      </p>

                      {/* 5 關卡預覽標籤 */}
                      <div className="flex items-center gap-1 flex-wrap">
                        {manifest.stages.map((st) => (
                          <span
                            key={st.id}
                            className="text-[10.5px] font-extrabold bg-white/90 text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded-full"
                          >
                            {st.stageNumber}. {st.title}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200/80">
                      <span className="inline-flex items-center gap-1 text-xs font-black text-slate-800 bg-white px-2.5 py-1 rounded-xl border border-slate-200 whitespace-nowrap">
                        <Award className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>
                          {unlockedCount} ∕ {manifest.stages.length} 徽章
                        </span>
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-xl text-white font-black text-xs xl:text-sm transition-colors whitespace-nowrap ${themeStyle.cta}`}
                      >
                        <span>進入{manifest.hubLabel ?? '單元'}</span>
                        <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </section>

            {/* 未來擴充預留列 */}
            <section
              aria-label="即將推出的未來單元"
              className="bg-white rounded-2xl border-2 border-slate-200 px-5 py-1.5 flex items-center justify-between gap-3 flex-wrap shrink-0"
            >
              <span className="text-xs font-black text-slate-600 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-slate-500" />
                <span>未來擴充預留單元：</span>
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
