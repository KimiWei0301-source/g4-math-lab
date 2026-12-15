import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpenText,
  CheckCircle2,
  ChevronRight,
  FlaskConical,
  Landmark,
  Languages,
  Layers,
  Map as MapIcon,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { MandarinRadicalMicroscopeSvg } from './illustrations/MandarinRadicalMicroscopeSvg';
import { MathGeoNumberSvg } from './illustrations/MathGeoNumberSvg';
import { MathOpsChartsSvg } from './illustrations/MathOpsChartsSvg';
import { ScienceCircuitCompareSvg } from './illustrations/ScienceCircuitCompareSvg';
import { ScienceLightEnergySvg } from './illustrations/ScienceLightEnergySvg';
import {
  getMasteredAtlasCount,
  getTotalAtlasSlotCount,
  pickRandomChallengeAtlasId,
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
    border: 'border-amber-500 hover:border-amber-800 shadow-[0_3px_0_#9a3412]',
    badge: 'bg-amber-800 text-white',
    strip: 'from-amber-100 via-orange-50 to-yellow-100',
    cta: 'bg-amber-800 group-hover:bg-amber-700',
  },
  rose: {
    border: 'border-rose-500 hover:border-rose-900 shadow-[0_3px_0_#9f1239]',
    badge: 'bg-rose-800 text-white',
    strip: 'from-rose-100 via-pink-50 to-amber-50',
    cta: 'bg-rose-800 group-hover:bg-rose-700',
  },
  teal: {
    border: 'border-teal-500 hover:border-teal-800 shadow-[0_3px_0_#0f766e]',
    badge: 'bg-teal-700 text-white',
    strip: 'from-teal-100 via-emerald-50 to-amber-50',
    cta: 'bg-teal-700 group-hover:bg-teal-600',
  },
  sky: {
    border: 'border-sky-500 hover:border-sky-800 shadow-[0_3px_0_#0369a1]',
    badge: 'bg-sky-700 text-white',
    strip: 'from-sky-100 via-blue-50 to-indigo-50',
    cta: 'bg-sky-700 group-hover:bg-sky-600',
  },
  indigo: {
    border: 'border-indigo-500 hover:border-indigo-900 shadow-[0_3px_0_#4338ca]',
    badge: 'bg-indigo-700 text-white',
    strip: 'from-indigo-100 via-violet-50 to-sky-50',
    cta: 'bg-indigo-700 group-hover:bg-indigo-600',
  },
  cyan: {
    border: 'border-cyan-600 hover:border-cyan-950 shadow-[0_3px_0_#0e7490]',
    badge: 'bg-cyan-700 text-white',
    strip: 'from-cyan-100 via-sky-50 to-emerald-50',
    cta: 'bg-cyan-700 group-hover:bg-cyan-600',
  },
  violet: {
    border: 'border-violet-500 hover:border-violet-800 shadow-[0_3px_0_#6d28d9]',
    badge: 'bg-violet-700 text-white',
    strip: 'from-violet-100 via-indigo-50 to-sky-50',
    cta: 'bg-violet-700 group-hover:bg-violet-600',
  },
  orange: {
    border: 'border-orange-500 hover:border-orange-800 shadow-[0_3px_0_#c2410c]',
    badge: 'bg-orange-700 text-white',
    strip: 'from-orange-100 via-amber-50 to-emerald-50',
    cta: 'bg-orange-700 group-hover:bg-orange-600',
  },
  emerald: {
    border: 'border-emerald-600 hover:border-emerald-900 shadow-[0_3px_0_#047857]',
    badge: 'bg-emerald-700 text-white',
    strip: 'from-emerald-100 via-teal-50 to-amber-50',
    cta: 'bg-emerald-700 group-hover:bg-emerald-600',
  },
  blue: {
    border: 'border-blue-600 hover:border-blue-900 shadow-[0_3px_0_#1d4ed8]',
    badge: 'bg-blue-700 text-white',
    strip: 'from-blue-100 via-sky-50 to-teal-50',
    cta: 'bg-blue-700 group-hover:bg-blue-600',
  },
};

const COMPACT_SUBJECT_SUMMARY: readonly {
  subject: VisualAtlasSubject;
  shortLabel: string;
  chipClass: string;
}[] = [
  { subject: 'math', shortLabel: '數', chipClass: 'bg-violet-100 text-violet-900 border-violet-300' },
  { subject: 'science', shortLabel: '自', chipClass: 'bg-teal-100 text-teal-900 border-teal-300' },
  { subject: 'social', shortLabel: '社', chipClass: 'bg-amber-100 text-amber-900 border-amber-300' },
  { subject: 'english', shortLabel: '英', chipClass: 'bg-indigo-100 text-indigo-900 border-indigo-300' },
  { subject: 'mandarin', shortLabel: '國', chipClass: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
];

function renderSubjectIcon(subject: VisualAtlasSubject, compact: boolean = false) {
  const cls = compact ? 'w-3 h-3 xl:w-3.5 xl:h-3.5 shrink-0' : 'w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0';
  if (subject === 'math') return <Layers className={cls} aria-hidden="true" />;
  if (subject === 'science') return <FlaskConical className={cls} aria-hidden="true" />;
  if (subject === 'social') return <Landmark className={cls} aria-hidden="true" />;
  if (subject === 'mandarin') return <BookOpenText className={cls} aria-hidden="true" />;
  return <Languages className={cls} aria-hidden="true" />;
}

function renderSvgThumbnail(atlasId: VisualAtlasId) {
  switch (atlasId) {
    case 'science-u3-light-energy':
      return <ScienceLightEnergySvg isStudy={false} isSolved={true} />;
    case 'science-u4-circuit-compare':
      return <ScienceCircuitCompareSvg isStudy={false} isSolved={true} />;
    case 'math-geo-number':
      return <MathGeoNumberSvg isStudy={false} isSolved={true} />;
    case 'math-ops-charts':
      return <MathOpsChartsSvg isStudy={false} isSolved={true} />;
    case 'mandarin-radical-microscope':
      return <MandarinRadicalMicroscopeSvg isStudy={false} isSolved={true} />;
    default:
      return null;
  }
}

/**
 * 【考前 3 分鐘：互動圖像記憶圖鑑】五科全覆蓋大廳頁（#/atlas）：
 * - 頂部 6 顆單行科目篩選膠囊：全部 11｜數學 2｜自然 2｜社會 3｜英語 2｜國語 2
 * - 「全部 11」採 4 欄 × 3 列（11 張含 16 ∶ 9 縮圖圖譜卡＋第 12 格總進度／隨機挑戰捷徑卡）
 * - 1024×768 與 1440×900 皆單屏零捲動、零省略號、零裁切，完全不動既有 18 館 90 枚徽章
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
  const totalSlots = getTotalAtlasSlotCount();
  const visibleAtlases =
    filter === 'all'
      ? VISUAL_ATLAS_CATALOG
      : VISUAL_ATLAS_CATALOG.filter((a) => a.subject === filter);
  const progressPercent = Math.round((masteredCount / Math.max(1, totalCount)) * 100);

  return (
    <div
      data-testid="visual-atlas-hub"
      className="min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden flex flex-col bg-slate-100 select-none"
    >
      {/* 頂部導覽列 */}
      <header className="h-[60px] xl:h-[66px] shrink-0 bg-slate-900 text-white px-3.5 lg:px-6 flex items-center justify-between gap-3 border-b-2 border-slate-800">
        <div className="flex items-center gap-2.5 xl:gap-3 min-w-0">
          <button
            id="btn-atlas-back-lobby"
            data-testid="btn-atlas-back-lobby"
            type="button"
            onClick={onBackToLobby}
            className="touch-target min-w-[48px] min-h-[48px] px-3 xl:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs xl:text-base font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
            <span>學習大廳</span>
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 xl:w-10 xl:h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
              <MapIcon className="w-5 h-5 xl:w-6 xl:h-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="text-sm xl:text-xl font-black leading-tight whitespace-nowrap">
                考前 3 分鐘：圖像記憶圖鑑
              </h1>
              <p className="text-[11px] xl:text-xs text-slate-300 font-bold whitespace-nowrap">
                五科全覆蓋 11 張・63 槽：先看圖記空間位置 ➔ 再免拖曳點選拼圖
              </p>
            </div>
          </div>
        </div>

        <div
          data-testid="atlas-hub-progress"
          className="bg-slate-800 border border-emerald-500/60 rounded-2xl px-3.5 xl:px-5 py-1 xl:py-1.5 flex items-center gap-2 shrink-0"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
          <div className="text-right leading-tight">
            <div className="text-[10.5px] xl:text-xs font-bold text-slate-300">圖鑑掌握進度</div>
            <div className="text-sm xl:text-xl font-black text-emerald-300 tabular-nums-mono whitespace-nowrap">
              已完成 {masteredCount} ∕ {totalCount}
            </div>
          </div>
        </div>
      </header>

      {/* 主內容區 */}
      <main className="flex-1 min-h-0 px-3.5 lg:px-5 xl:px-6 py-2 xl:py-2.5 flex flex-col max-w-[1440px] w-full mx-auto gap-2 xl:gap-2.5">
        {/* 頂部 6 顆單行科目篩選膠囊 ＋ 獨立兩段式重設列 */}
        <section className="bg-white rounded-2xl border-2 border-slate-200 px-2.5 xl:px-4 py-1 flex items-center justify-between gap-2 flex-nowrap shrink-0">
          <nav
            aria-label="圖鑑科目篩選"
            data-testid="atlas-subject-filter-nav"
            className="flex items-center gap-1.5 xl:gap-2 flex-nowrap"
          >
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
                  className={`touch-target min-w-[48px] min-h-[48px] px-2.5 xl:px-4 py-1.5 rounded-xl text-xs xl:text-base font-black border-2 inline-flex items-center gap-1 xl:gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {tab.id !== 'all' && renderSubjectIcon(tab.id)}
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] xl:text-sm px-1.5 py-0.5 rounded-full tabular-nums-mono ${
                      active ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 xl:gap-2 ml-auto shrink-0">
            {confirmReset ? (
              <>
                <span className="text-xs xl:text-sm font-black text-amber-900 hidden xl:inline whitespace-nowrap">
                  只清除圖鑑紀錄（不動 90 枚徽章）
                </span>
                <button
                  id="btn-atlas-reset-cancel"
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="touch-target min-w-[48px] min-h-[48px] px-3 rounded-xl border-2 border-slate-300 bg-white text-slate-700 text-xs xl:text-sm font-black cursor-pointer whitespace-nowrap"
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
                  className="touch-target min-w-[48px] min-h-[48px] px-3 rounded-xl border-2 border-amber-700 bg-amber-500 text-slate-950 text-xs xl:text-sm font-black cursor-pointer whitespace-nowrap"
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
                className="touch-target min-w-[48px] min-h-[48px] px-2.5 xl:px-3.5 rounded-xl border-2 border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-slate-700 text-xs xl:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>重設圖鑑進度</span>
              </button>
            )}
          </div>
        </section>

        {/* 圖鑑卡片格網：全部 11 採平衡 4×3（11 張含 16∶9 縮圖圖卡＋第 12 格總進度／隨機挑戰捷徑卡）；單科採寬敞 2～3 欄大卡 */}
        <section
          aria-label="互動圖像記憶圖鑑清單"
          data-testid="atlas-hub-grid"
          data-filter={filter}
          className={`grid flex-1 min-h-0 ${
            filter === 'all'
              ? 'grid-cols-2 lg:grid-cols-4 lg:grid-rows-3 gap-2 xl:gap-3'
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
                className={`pit-btn group text-left rounded-2xl xl:rounded-3xl border-2 bg-gradient-to-br ${theme.strip} ${
                  isFiltered ? 'p-4 xl:p-6 gap-2.5 xl:gap-3.5' : 'px-2.5 py-1.5 xl:px-3 xl:py-2 gap-1 xl:gap-1.5'
                } flex flex-col justify-between min-h-0 overflow-hidden cursor-pointer ${theme.border}`}
              >
                <div className={isFiltered ? 'space-y-1 min-w-0 shrink-0' : 'space-y-0.5 min-w-0 shrink-0'}>
                  <div className="flex items-center justify-between gap-1 flex-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 font-black rounded-lg whitespace-nowrap ${
                        isFiltered
                          ? 'text-xs xl:text-sm px-2.5 py-0.5'
                          : 'text-[10px] xl:text-xs px-1.5 xl:px-2 py-0.5'
                      } ${theme.badge}`}
                    >
                      {renderSubjectIcon(atlas.subject, !isFiltered)}
                      <span>{atlas.unitTag}</span>
                    </span>
                    <span
                      className={`font-black bg-white/90 text-slate-700 border border-slate-300 rounded-full tabular-nums-mono whitespace-nowrap ${
                        isFiltered ? 'text-xs xl:text-sm px-2.5 py-0.5' : 'text-[10px] xl:text-xs px-1.5 xl:px-2 py-0'
                      }`}
                    >
                      {atlas.nodes.length} 槽
                    </span>
                  </div>

                  <h2
                    data-testid={`atlas-title-${atlas.id}`}
                    className={`font-black text-slate-950 leading-tight tracking-tight ${
                      isFiltered
                        ? 'text-xl xl:text-2xl pt-0.5'
                        : 'text-[12px] xl:text-[15.5px] whitespace-nowrap'
                    }`}
                  >
                    {index + 1}. {atlas.title}
                  </h2>

                  {isFiltered && (
                    <p
                      data-testid={`atlas-subtitle-${atlas.id}`}
                      className="text-sm xl:text-base font-bold text-slate-700 leading-relaxed"
                    >
                      {atlas.subtitle}
                    </p>
                  )}
                </div>

                {/* 中段統一 16∶9 圓角預覽縮圖（6 張繪本 JPG＋5 張精繪動態 SVG 亮燈態） */}
                <div className="flex-1 min-h-0 w-full flex items-center justify-center">
                  <div
                    className={`relative aspect-video max-w-full max-h-full ${
                      isFiltered ? 'w-full rounded-2xl' : 'h-full w-auto rounded-lg xl:rounded-xl'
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
                        {renderSvgThumbnail(atlas.id)}
                      </svg>
                    )}
                  </div>
                </div>

                <div
                  className={`flex items-center justify-between gap-1.5 border-t border-black/10 shrink-0 ${
                    isFiltered ? 'pt-2' : 'pt-1'
                  }`}
                >
                  {isMastered ? (
                    <span
                      className={`inline-flex items-center gap-1 font-black bg-emerald-100 text-emerald-900 border border-emerald-400 rounded-full whitespace-nowrap ${
                        isFiltered ? 'text-xs xl:text-sm px-2.5 py-0.5' : 'text-[10.5px] xl:text-xs px-2 py-0'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3 xl:w-3.5 xl:h-3.5 text-emerald-600" aria-hidden="true" />
                      <span>已掌握</span>
                    </span>
                  ) : (
                    <span
                      className={`font-extrabold text-slate-600 whitespace-nowrap ${
                        isFiltered ? 'text-xs xl:text-sm' : 'text-[10.5px] xl:text-xs'
                      }`}
                    >
                      考前必看
                    </span>
                  )}

                  <span
                    className={`inline-flex items-center gap-0.5 rounded-lg xl:rounded-xl text-white font-black whitespace-nowrap ${
                      isFiltered
                        ? 'px-4 py-1.5 text-sm xl:text-base'
                        : 'px-2 xl:px-2.5 py-0.5 text-[10.5px] xl:text-xs'
                    } ${theme.cta}`}
                  >
                    <span>{isMastered ? '再複習' : '進入圖鑑'}</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}

          {/* 第 12 格（全部 11 模式專屬）：精巧總進度 ＋ 隨機挑戰捷徑卡 */}
          {filter === 'all' && (
            <div
              data-testid="atlas-hub-summary-card"
              className="rounded-2xl xl:rounded-3xl border-2 border-slate-300 bg-gradient-to-br from-white via-slate-50 to-emerald-50/75 px-2.5 py-2 xl:px-3.5 xl:py-2.5 flex flex-col justify-between gap-1.5 min-h-0 overflow-hidden shadow-xs"
            >
              <div className="space-y-1 xl:space-y-1.5 min-w-0">
                <div className="flex items-center justify-between gap-1 flex-nowrap">
                  <span className="inline-flex items-center gap-1 text-[10px] xl:text-xs font-black bg-emerald-100 text-emerald-950 border border-emerald-300 px-2 py-0.5 rounded-full whitespace-nowrap">
                    <Sparkles className="w-3 h-3 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span>五科全覆蓋</span>
                  </span>
                  <span className="text-[10.5px] xl:text-xs font-black text-slate-600 tabular-nums-mono whitespace-nowrap">
                    {totalSlots} 記憶槽
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-sm xl:text-lg font-black text-slate-900 leading-tight whitespace-nowrap">
                    總進度 {masteredCount} ∕ {totalCount}
                  </h2>
                  <span className="text-xs xl:text-sm font-black text-emerald-700 tabular-nums-mono whitespace-nowrap">
                    {progressPercent}%
                  </span>
                </div>

                {/* 視覺總進度條 */}
                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                {/* 五科單行迷你進度膠囊 */}
                <div className="grid grid-cols-5 gap-1 pt-0.5">
                  {COMPACT_SUBJECT_SUMMARY.map((item) => {
                    const subjList = VISUAL_ATLAS_CATALOG.filter((a) => a.subject === item.subject);
                    const subjDone = subjList.filter((a) => store.atlases[a.id]?.mastered === true).length;
                    return (
                      <span
                        key={item.subject}
                        className={`text-center text-[10px] xl:text-[11px] font-black py-0.5 rounded-md border tabular-nums-mono whitespace-nowrap ${item.chipClass}`}
                      >
                        {item.shortLabel} {subjDone}∕{subjList.length}
                      </span>
                    );
                  })}
                </div>
              </div>

              <button
                id="btn-atlas-random-challenge"
                data-testid="btn-atlas-random-challenge"
                type="button"
                onClick={() => onSelectAtlas(pickRandomChallengeAtlasId(store))}
                className="touch-target w-full min-h-[48px] px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-black text-xs xl:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs transition-colors shrink-0"
              >
                <Shuffle className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span>{masteredCount < totalCount ? '隨機挑戰未掌握圖鑑' : '隨機再複習一張'}</span>
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
