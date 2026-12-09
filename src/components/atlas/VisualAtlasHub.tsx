import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Eye,
  FlaskConical,
  Landmark,
  Languages,
  Map as MapIcon,
  Puzzle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ScienceCircuitCompareSvg } from './illustrations/ScienceCircuitCompareSvg';
import { ScienceLightEnergySvg } from './illustrations/ScienceLightEnergySvg';
import {
  getMasteredAtlasCount,
  VISUAL_ATLAS_CATALOG,
  VISUAL_ATLAS_SUBJECT_TABS,
  type VisualAtlasId,
  type VisualAtlasStore,
  type VisualAtlasSubject,
  type VisualAtlasTheme,
} from './visualAtlasEngine';

export interface VisualAtlasHubProps {
  store: VisualAtlasStore;
  onBackToLobby: () => void;
  onSelectAtlas: (atlasId: VisualAtlasId) => void;
  onResetAtlasProgress: () => void;
}

const CARD_THEME: Record<
  VisualAtlasTheme,
  { border: string; badge: string; strip: string; cta: string }
> = {
  amber: {
    border: 'border-amber-500 hover:border-amber-800 shadow-[0_4px_0_#9a3412]',
    badge: 'bg-amber-800 text-white',
    strip: 'from-amber-100 via-orange-50 to-yellow-100',
    cta: 'bg-amber-800 group-hover:bg-amber-700',
  },
  rose: {
    border: 'border-rose-500 hover:border-rose-900 shadow-[0_4px_0_#9f1239]',
    badge: 'bg-rose-800 text-white',
    strip: 'from-rose-100 via-pink-50 to-amber-50',
    cta: 'bg-rose-800 group-hover:bg-rose-700',
  },
  teal: {
    border: 'border-teal-500 hover:border-teal-800 shadow-[0_4px_0_#0f766e]',
    badge: 'bg-teal-700 text-white',
    strip: 'from-teal-100 via-emerald-50 to-amber-50',
    cta: 'bg-teal-700 group-hover:bg-teal-600',
  },
  sky: {
    border: 'border-sky-500 hover:border-sky-800 shadow-[0_4px_0_#0369a1]',
    badge: 'bg-sky-700 text-white',
    strip: 'from-sky-100 via-blue-50 to-indigo-50',
    cta: 'bg-sky-700 group-hover:bg-sky-600',
  },
  indigo: {
    border: 'border-indigo-500 hover:border-indigo-900 shadow-[0_4px_0_#4338ca]',
    badge: 'bg-indigo-700 text-white',
    strip: 'from-indigo-100 via-violet-50 to-sky-50',
    cta: 'bg-indigo-700 group-hover:bg-indigo-600',
  },
  cyan: {
    border: 'border-cyan-600 hover:border-cyan-950 shadow-[0_4px_0_#0e7490]',
    badge: 'bg-cyan-700 text-white',
    strip: 'from-cyan-100 via-sky-50 to-emerald-50',
    cta: 'bg-cyan-700 group-hover:bg-cyan-600',
  },
};

function renderSubjectIcon(subject: VisualAtlasSubject) {
  if (subject === 'social') return <Landmark className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (subject === 'science') return <FlaskConical className="w-4 h-4 shrink-0" aria-hidden="true" />;
  return <Languages className="w-4 h-4 shrink-0" aria-hidden="true" />;
}

/**
 * 【考前 3 分鐘：互動圖像記憶圖鑑】大廳頁（#/atlas）：
 * - 單屏零捲動（1024×768 & 1440×900）
 * - 獨立顯示 7 張空間記憶拼圖掌握進度（已完成 X ∕ 7），完全不更動全站 60 枚徽章
 */
export const VisualAtlasHub: React.FC<VisualAtlasHubProps> = ({
  store,
  onBackToLobby,
  onSelectAtlas,
  onResetAtlasProgress,
}) => {
  const [filter, setFilter] = useState<'all' | VisualAtlasSubject>('all');
  const [confirmReset, setConfirmReset] = useState(false);

  const masteredCount = getMasteredAtlasCount(store);
  const totalCount = VISUAL_ATLAS_CATALOG.length;
  const visibleAtlases =
    filter === 'all'
      ? VISUAL_ATLAS_CATALOG
      : VISUAL_ATLAS_CATALOG.filter((a) => a.subject === filter);

  return (
    <div
      data-testid="visual-atlas-hub"
      className="min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden flex flex-col bg-slate-100 select-none"
    >
      {/* 頂部導覽列 */}
      <header className="h-[64px] xl:h-[70px] shrink-0 bg-slate-900 text-white px-4 lg:px-6 flex items-center justify-between gap-3 border-b-2 border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          <button
            id="btn-atlas-back-lobby"
            data-testid="btn-atlas-back-lobby"
            type="button"
            onClick={onBackToLobby}
            className="touch-target min-w-[48px] min-h-[48px] px-3.5 xl:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm xl:text-base font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
            <span>學習大廳</span>
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 xl:w-10 xl:h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
              <MapIcon className="w-5 h-5 xl:w-6 xl:h-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="text-base xl:text-xl font-black leading-tight truncate">
                考前 3 分鐘：圖像記憶圖鑑
              </h1>
              <p className="text-[11px] xl:text-xs text-slate-300 font-bold truncate">
                先看圖記空間位置 ➔ 再免拖曳點選拼圖（共 7 張）
              </p>
            </div>
          </div>
        </div>

        <div
          data-testid="atlas-hub-progress"
          className="bg-slate-800 border border-emerald-500/60 rounded-2xl px-4 xl:px-5 py-1.5 flex items-center gap-2 shrink-0"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
          <div className="text-right leading-tight">
            <div className="text-[11px] xl:text-xs font-bold text-slate-300">圖鑑掌握進度</div>
            <div className="text-base xl:text-xl font-black text-emerald-300 tabular-nums-mono whitespace-nowrap">
              已完成 {masteredCount} ∕ {totalCount}
            </div>
          </div>
        </div>
      </header>

      {/* 主內容區 */}
      <main className="flex-1 min-h-0 px-4 lg:px-6 py-2.5 xl:py-3 flex flex-col max-w-[1440px] w-full mx-auto gap-2.5 xl:gap-3">
        {/* 科目篩選與獨立重設列 */}
        <section className="bg-white rounded-2xl border-2 border-slate-200 px-3 xl:px-4 py-1.5 flex items-center justify-between gap-2 flex-wrap shrink-0">
          <nav aria-label="圖鑑科目篩選" className="flex items-center gap-1.5 xl:gap-2 flex-wrap">
            {VISUAL_ATLAS_SUBJECT_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`btn-atlas-filter-${tab.id}`}
                  data-testid={`atlas-filter-${tab.id}`}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(tab.id)}
                  className={`touch-target min-w-[48px] min-h-[48px] px-3.5 xl:px-4 py-2 rounded-xl text-sm xl:text-base font-black border-2 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-slate-900 text-amber-300 border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {tab.id !== 'all' && renderSubjectIcon(tab.id)}
                  <span>{tab.label}</span>
                  <span
                    className={`text-xs xl:text-sm px-1.5 py-0.5 rounded-full tabular-nums-mono ${
                      active ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 ml-auto">
            {confirmReset ? (
              <>
                <span className="text-xs xl:text-sm font-black text-amber-900 hidden sm:inline">
                  只清除圖鑑紀錄（不影響 60 枚徽章）
                </span>
                <button
                  id="btn-atlas-reset-cancel"
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="touch-target min-w-[48px] min-h-[48px] px-3 rounded-xl border-2 border-slate-300 bg-white text-slate-700 text-xs xl:text-sm font-black cursor-pointer"
                >
                  取消
                </button>
                <button
                  id="btn-atlas-reset-confirm"
                  data-testid="btn-atlas-reset-confirm"
                  type="button"
                  onClick={() => {
                    onResetAtlasProgress();
                    setConfirmReset(false);
                  }}
                  className="touch-target min-w-[48px] min-h-[48px] px-3 rounded-xl border-2 border-amber-700 bg-amber-500 text-slate-950 text-xs xl:text-sm font-black cursor-pointer"
                >
                  確定重設
                </button>
              </>
            ) : (
              <button
                id="btn-atlas-reset"
                data-testid="btn-atlas-reset"
                type="button"
                disabled={masteredCount === 0}
                onClick={() => setConfirmReset(true)}
                className="touch-target min-w-[48px] min-h-[48px] px-3 xl:px-3.5 rounded-xl border-2 border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-slate-700 text-xs xl:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>重設圖鑑進度</span>
              </button>
            )}
          </div>
        </section>

        {/* 圖鑑卡片格網（全部時為平衡 4×2：7 張含 16∶9 預覽縮圖的圖鑑＋1 張考前用法提示卡） */}
        <section
          aria-label="互動圖像記憶圖鑑清單"
          className={`grid flex-1 min-h-0 ${
            filter === 'all'
              ? 'grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 gap-2.5 xl:gap-3.5'
              : filter === 'social'
                ? 'grid-cols-1 md:grid-cols-3 gap-3.5 xl:gap-5'
                : 'grid-cols-1 md:grid-cols-2 gap-4 xl:gap-6'
          }`}
        >
          {visibleAtlases.map((atlas, index) => {
            const theme = CARD_THEME[atlas.theme];
            const entry = store.atlases[atlas.id];
            const isMastered = entry?.mastered === true;
            const isFiltered = filter !== 'all';
            const thumbUrl = atlas.illustrationFile
              ? `${import.meta.env.BASE_URL}atlas/${atlas.illustrationFile}`
              : undefined;

            return (
              <button
                key={atlas.id}
                id={`btn-open-atlas-${atlas.id}`}
                data-testid={`atlas-card-${atlas.id}`}
                data-mastered={isMastered ? 'true' : 'false'}
                type="button"
                onClick={() => onSelectAtlas(atlas.id)}
                className={`pit-btn group text-left rounded-3xl border-2 bg-gradient-to-br ${theme.strip} ${
                  isFiltered ? 'p-4 xl:p-6 gap-3 xl:gap-4' : 'p-2.5 xl:p-3.5 gap-1.5 xl:gap-2'
                } flex flex-col justify-between min-h-0 overflow-hidden cursor-pointer ${theme.border}`}
              >
                <div className="space-y-0.5 xl:space-y-1 min-w-0 shrink-0">
                  <div className="flex items-center justify-between gap-1.5 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 font-black px-2 xl:px-2.5 py-0.5 rounded-lg whitespace-nowrap ${
                        isFiltered ? 'text-xs xl:text-sm' : 'text-[11px] xl:text-xs'
                      } ${theme.badge}`}
                    >
                      {renderSubjectIcon(atlas.subject)}
                      <span>{atlas.unitTag}</span>
                    </span>
                    <span className="text-[11px] xl:text-xs font-black bg-white/90 text-slate-700 border border-slate-300 px-2 py-0.5 rounded-full tabular-nums-mono whitespace-nowrap">
                      {atlas.nodes.length} 槽
                    </span>
                  </div>

                  <h2
                    className={`font-black text-slate-950 leading-snug tracking-tight ${
                      isFiltered
                        ? 'text-xl xl:text-2xl pt-0.5'
                        : 'text-[13px] xl:text-[18.5px]'
                    }`}
                  >
                    {index + 1}. {atlas.title}
                  </h2>

                  <p
                    className={`font-bold text-slate-700 ${
                      isFiltered
                        ? 'text-sm xl:text-base leading-relaxed line-clamp-2'
                        : 'text-[11px] xl:text-sm leading-snug line-clamp-1 xl:line-clamp-2'
                    }`}
                  >
                    {atlas.subtitle}
                  </p>
                </div>

                {/* 中段統一 16∶9 圓角預覽縮圖（社會 3＋英語 2 採繪本 JPG；自然 2 重用精繪 SVG 亮燈態） */}
                <div className="flex-1 min-h-0 w-full flex items-center justify-center">
                  <div
                    className={`relative aspect-video max-w-full max-h-full ${
                      isFiltered ? 'w-full rounded-2xl' : 'h-full w-auto rounded-xl xl:rounded-2xl'
                    } overflow-hidden border border-black/15 bg-white shadow-xs`}
                  >
                    {thumbUrl ? (
                      <img
                        src={thumbUrl}
                        alt=""
                        aria-hidden="true"
                        data-testid={`atlas-thumb-img-${atlas.id}`}
                        draggable={false}
                        className="w-full h-full object-cover select-none pointer-events-none transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <svg
                        viewBox="0 0 800 450"
                        aria-hidden="true"
                        data-testid={`atlas-thumb-svg-${atlas.id}`}
                        className="w-full h-full block pointer-events-none bg-white transition-transform duration-200 group-hover:scale-[1.02]"
                      >
                        {atlas.id === 'science-u3-light-energy' ? (
                          <ScienceLightEnergySvg isStudy={false} isSolved={true} />
                        ) : (
                          <ScienceCircuitCompareSvg isStudy={false} isSolved={true} />
                        )}
                      </svg>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-black/10 shrink-0">
                  {isMastered ? (
                    <span className="inline-flex items-center gap-1 text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-400 px-2.5 py-0.5 rounded-full whitespace-nowrap">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      <span>已掌握</span>
                    </span>
                  ) : (
                    <span className="text-xs xl:text-sm font-extrabold text-slate-600 whitespace-nowrap">
                      考前必看
                    </span>
                  )}

                  <span
                    className={`inline-flex items-center gap-0.5 rounded-xl text-white font-black whitespace-nowrap ${
                      isFiltered
                        ? 'px-4 py-1.5 text-sm xl:text-base'
                        : 'px-2.5 xl:px-3.5 py-1 text-xs xl:text-sm'
                    } ${theme.cta}`}
                  >
                    <span>{isMastered ? '再複習' : '進入圖鑑'}</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}

          {filter === 'all' && (
            <div className="rounded-3xl border-2 border-dashed border-slate-300 bg-white/90 p-3 xl:p-4 flex flex-col justify-between gap-2 min-h-0">
              <div className="space-y-1.5 xl:space-y-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-100 text-amber-950 border border-amber-300 px-2.5 py-0.5 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                  <span>考前 3 分鐘複習法</span>
                </span>
                <h2 className="text-base xl:text-xl font-black text-slate-900 leading-tight">
                  用空間記住，絕不死背！
                </h2>
                <ul className="space-y-1.5 xl:space-y-2.5 text-[11px] xl:text-[13.5px] font-bold text-slate-700 leading-snug xl:leading-relaxed tracking-tight">
                  <li className="flex items-start gap-2">
                    <Eye className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>先在「看圖記結構」點熱點讀懂生活因果</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Puzzle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>切到「考前拼圖」純點選放回正確位置</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>英語 2 張圖附手動小喇叭與語速切換鍵</span>
                  </li>
                </ul>
              </div>
              <div className="text-xs font-extrabold text-slate-500 border-t border-slate-200 pt-2">
                本區紀錄獨立保存，不影響 12 館 60 枚徽章
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
