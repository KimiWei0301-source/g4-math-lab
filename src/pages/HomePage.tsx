import React from 'react';
import { Compass, Layers } from 'lucide-react';
import { ParentNotesDrawer } from '../components/ParentNotesDrawer';
import { UNIT_REGISTRY, UPCOMING_UNITS } from '../units/registry';

export interface HomePageProps {
  activeUnitId: string;
  onSelectUnit: (unitId: string) => void;
  onSelectStage: (unitId: string, stageId: string) => void;
}

/**
 * 國小四年級互動學習網首頁（單屏鎖高，整合單元切換列、目前單元車庫與右上角家長小筆記）
 */
export const HomePage: React.FC<HomePageProps> = ({
  activeUnitId,
  onSelectUnit,
  onSelectStage,
}) => {
  const currentEntry =
    UNIT_REGISTRY.find((u) => u.manifest.id === activeUnitId) ?? UNIT_REGISTRY[0];
  const { manifest, HubComponent } = currentEntry;

  return (
    <div
      data-testid="home-page-root"
      className="min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden flex flex-col bg-slate-100 select-none"
    >
      {/* 頂部全站學習網導覽列 */}
      <header className="h-[68px] shrink-0 bg-slate-900 text-white px-5 flex items-center justify-between gap-4 border-b-2 border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-xs">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg lg:text-xl font-black tracking-wide leading-tight">
              小四互動學習網
            </h1>
            <p className="text-xs text-slate-300 font-bold">
              108 課綱康軒版・動手實驗不死背
            </p>
          </div>
        </div>

        {/* 模組化單元切換膠囊列（展示目前已開啟單元與未來擴充插槽） */}
        <nav aria-label="單元選擇" className="hidden xl:flex items-center gap-2">
          {UNIT_REGISTRY.map((entry) => {
            const active = entry.manifest.id === manifest.id;
            return (
              <button
                key={entry.manifest.id}
                id={`btn-unit-${entry.manifest.id}`}
                type="button"
                onClick={() => onSelectUnit(entry.manifest.id)}
                className={`touch-target px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer border ${
                  active
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>
                  {entry.manifest.subjectLabel}｜{entry.manifest.unitCode}《{entry.manifest.title}》
                </span>
              </button>
            );
          })}
          {UPCOMING_UNITS.slice(0, 2).map((slot) => (
            <span
              key={slot.id}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800/50 text-slate-400 border border-slate-800"
            >
              {slot.title}（即將推出）
            </span>
          ))}
        </nav>

        {/* 右上角低調「家長小筆記」按鈕 */}
        <ParentNotesDrawer unit={manifest} />
      </header>

      {/* 中央單元主舞台 */}
      <main className="flex-1 min-h-0 px-5 py-4 flex items-center justify-center">
        <HubComponent
          unit={manifest}
          onSelectStage={(stageId) => onSelectStage(manifest.id, stageId)}
        />
      </main>
    </div>
  );
};
