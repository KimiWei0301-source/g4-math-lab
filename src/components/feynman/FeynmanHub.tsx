import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpenText,
  ChevronRight,
  FlaskConical,
  Landmark,
  Languages,
  Layers,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_SEMESTER_ID, type SemesterId } from '../../core/semesterPacks';
import { ThinkingRichText } from '../thinking/ThinkingRichText';
import { StarFoxAvatar } from './StarFoxAvatar';
import {
  getFeynmanLessonsBySemester,
  getFeynmanSubjectTabsBySemester,
  getParentStampedFeynmanCount,
  getTaughtFeynmanCount,
  pickRecommendedFeynmanLesson,
  type FeynmanLessonId,
  type FeynmanStore,
  type FeynmanSubject,
} from './feynmanEngine';

export interface FeynmanHubProps {
  semesterId?: SemesterId;
  store: FeynmanStore;
  onBackToLobby: () => void;
  onSelectLesson: (lessonId: FeynmanLessonId) => void;
  onResetProgress: () => void;
}

const SUBJECT_CARD_STYLE: Record<
  FeynmanSubject,
  { card: string; badge: string; cta: string; accentText: string }
> = {
  math: {
    card: 'bg-gradient-to-br from-white via-amber-50/45 to-orange-50/55 border-amber-400 hover:border-amber-700 shadow-[0_3px_0_#d97706]',
    badge: 'bg-amber-700 text-white',
    cta: 'text-amber-800',
    accentText: 'text-amber-700',
  },
  science: {
    card: 'bg-gradient-to-br from-white via-teal-50/45 to-sky-50/55 border-teal-400 hover:border-teal-700 shadow-[0_3px_0_#0f766e]',
    badge: 'bg-teal-700 text-white',
    cta: 'text-teal-800',
    accentText: 'text-teal-700',
  },
  social: {
    card: 'bg-gradient-to-br from-white via-orange-50/45 to-rose-50/55 border-orange-400 hover:border-orange-700 shadow-[0_3px_0_#c2410c]',
    badge: 'bg-orange-700 text-white',
    cta: 'text-orange-800',
    accentText: 'text-orange-700',
  },
  english: {
    card: 'bg-gradient-to-br from-white via-indigo-50/45 to-cyan-50/55 border-indigo-400 hover:border-indigo-700 shadow-[0_3px_0_#4338ca]',
    badge: 'bg-indigo-700 text-white',
    cta: 'text-indigo-800',
    accentText: 'text-indigo-700',
  },
  mandarin: {
    card: 'bg-gradient-to-br from-white via-emerald-50/45 to-teal-50/55 border-emerald-500 hover:border-emerald-800 shadow-[0_3px_0_#15803d]',
    badge: 'bg-emerald-700 text-white',
    cta: 'text-emerald-800',
    accentText: 'text-emerald-700',
  },
};

function renderSubjectIcon(subject: FeynmanSubject) {
  if (subject === 'math') return <Layers className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" aria-hidden="true" />;
  if (subject === 'science') return <FlaskConical className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" aria-hidden="true" />;
  if (subject === 'social') return <Landmark className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" aria-hidden="true" />;
  if (subject === 'mandarin') return <BookOpenText className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" aria-hidden="true" />;
  return <Languages className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" aria-hidden="true" />;
}

const ALL_VIEW_PAGE_SIZE = 12;

/**
 * 【星狐小老師：費曼特訓室】大廳（#/feynman）：
 * - 學期感知雙題庫：g4s1（四上 22 題）與 g4s2（四下期中 22 題）完全隔離
 * - 1024×768 與 1440×900 皆單屏零捲動（全部 22 模式採寬敞 4×3 雙頁切換：第 1 頁 12 題｜第 2 頁 10 題＋總進度卡；6 題單科 3×2、4 題單科 2×2、3 題單科 3 欄）
 * - 顯示獨立進度「已教懂 X ∕ 22」與「親子口說蓋章 Y ∕ 22」，絕不更動主線單元徽章紀錄
 */
export const FeynmanHub: React.FC<FeynmanHubProps> = ({
  semesterId = DEFAULT_SEMESTER_ID,
  store,
  onBackToLobby,
  onSelectLesson,
  onResetProgress,
}) => {
  const [filter, setFilter] = useState<'all' | FeynmanSubject>('all');
  const [allPage, setAllPage] = useState<1 | 2>(1);
  const [confirmReset, setConfirmReset] = useState(false);

  const semesterLessons = useMemo(
    () => getFeynmanLessonsBySemester(semesterId),
    [semesterId]
  );
  const subjectTabs = useMemo(
    () => getFeynmanSubjectTabsBySemester(semesterId),
    [semesterId]
  );

  const totalCount = semesterLessons.length;
  const taughtCount = getTaughtFeynmanCount(store, semesterId);
  const stampedCount = getParentStampedFeynmanCount(store, semesterId);

  const page1Lessons = semesterLessons.slice(0, ALL_VIEW_PAGE_SIZE);
  const page2Lessons = semesterLessons.slice(ALL_VIEW_PAGE_SIZE);

  const isAllView = filter === 'all';
  const visibleLessons = isAllView
    ? allPage === 1
      ? page1Lessons
      : page2Lessons
    : semesterLessons.filter((lesson) => lesson.subject === filter);

  const nextOverallLesson = useMemo(
    () => pickRecommendedFeynmanLesson(store, { semesterId }),
    [store, semesterId]
  );

  const mathLessons = semesterLessons.filter((l) => l.subject === 'math');
  const mathTaughtCount = mathLessons.filter((l) => store.lessons[l.id]?.taught).length;
  const nextMathLesson = useMemo(
    () => pickRecommendedFeynmanLesson(store, { subject: 'math', semesterId }),
    [store, semesterId]
  );

  const hasAnyProgress = taughtCount > 0 || stampedCount > 0;
  const isThreeByTwoSingleSubject = filter === 'math' || filter === 'mandarin';
  const isThreeColumnSingleSubject = !isAllView && visibleLessons.length === 3;
  const isG4s2 = semesterId === 'g4s2';

  return (
    <div
      data-testid="feynman-hub"
      data-semester-id={semesterId}
      className="min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden flex flex-col bg-gradient-to-b from-sky-50 via-slate-100 to-indigo-50/70 select-none"
    >
      {/* 頂部導覽列 */}
      <header className="h-[62px] xl:h-[68px] shrink-0 bg-slate-900 text-white px-3.5 lg:px-6 flex items-center justify-between gap-2.5 border-b-2 border-sky-500/70">
        <div className="flex items-center gap-2.5 xl:gap-3 min-w-0">
          <button
            id="btn-feynman-back-lobby"
            data-testid="btn-feynman-back-lobby"
            type="button"
            onClick={onBackToLobby}
            className="touch-target min-w-[48px] min-h-[48px] px-3 xl:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs xl:text-base font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
            <span>學習大廳</span>
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <div className="w-10 h-10 xl:w-12 xl:h-12 rounded-2xl bg-sky-100 border-2 border-sky-300 flex items-center justify-center overflow-hidden shrink-0">
              <StarFoxAvatar
                mood={stampedCount === totalCount ? 'cheer' : taughtCount > 0 ? 'aha' : 'confused'}
                className="w-10 h-10 xl:w-12 xl:h-12"
                testId="feynman-hub-fox-avatar"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <h1 className="text-sm xl:text-xl font-black leading-tight truncate">
                  星狐小老師：費曼特訓室
                </h1>
                {isG4s2 && (
                  <span
                    data-testid="feynman-hub-semester-badge"
                    className="text-[10px] xl:text-xs font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 shrink-0 whitespace-nowrap"
                  >
                    4下期中
                  </span>
                )}
              </div>
              <p className="text-[11px] xl:text-xs text-sky-200/95 font-bold truncate">
                30 秒抓出星狐迷思 ➔ 選為什麼 ➔ 開口講給爸媽聽（免打字）
              </p>
            </div>
          </div>
        </div>

        {/* 雙統計條 */}
        <div
          data-testid="feynman-hub-stats"
          className="flex items-center gap-2 shrink-0"
        >
          <div className="bg-slate-800 border border-sky-400/65 rounded-xl px-3 xl:px-4 py-1.5 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 xl:w-5 xl:h-5 text-sky-300 shrink-0" aria-hidden="true" />
            <div
              data-testid="feynman-hub-taught-count"
              className="text-xs xl:text-base font-black text-sky-300 tabular-nums-mono whitespace-nowrap"
            >
              已教懂 {taughtCount} ∕ {totalCount}
            </div>
          </div>

          <div className="bg-slate-800 border border-amber-400/70 rounded-xl px-3 xl:px-4 py-1.5 flex items-center gap-1.5">
            <Award className="w-4 h-4 xl:w-5 xl:h-5 text-amber-300 shrink-0" aria-hidden="true" />
            <div
              data-testid="feynman-hub-stamped-count"
              className="text-xs xl:text-base font-black text-amber-300 tabular-nums-mono whitespace-nowrap"
            >
              親子口說蓋章 {stampedCount} ∕ {totalCount}
            </div>
          </div>
        </div>
      </header>

      {/* 主內容區 */}
      <main className="flex-1 min-h-0 px-3.5 lg:px-6 py-2 xl:py-3 flex flex-col max-w-[1440px] w-full mx-auto gap-2 xl:gap-3">
        {/* 科目篩選（五科＋全部共 6 顆單行不擠壓）與獨立兩段式重設列 */}
        <section className="bg-white rounded-2xl border-2 border-slate-200 px-2.5 xl:px-4 py-1 flex items-center justify-between gap-2 shrink-0">
          <nav
            aria-label="特訓室科目篩選"
            data-testid="feynman-subject-filter-nav"
            className="flex items-center gap-1.5 xl:gap-2 overflow-x-auto"
          >
            {subjectTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`btn-feynman-filter-${tab.id}`}
                  data-testid={`feynman-filter-${tab.id}`}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setFilter(tab.id);
                    if (tab.id === 'all') setAllPage(1);
                  }}
                  className={`touch-target min-w-[48px] min-h-[48px] px-2.5 xl:px-4 py-1.5 rounded-xl text-xs xl:text-base font-black border-2 inline-flex items-center gap-1 xl:gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-slate-900 text-sky-200 border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {tab.id !== 'all' && renderSubjectIcon(tab.id)}
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] xl:text-sm px-1.5 py-0.5 rounded-full tabular-nums-mono ${
                      active ? 'bg-sky-400 text-slate-950' : 'bg-slate-200 text-slate-700'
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
                <span className="text-[11px] xl:text-sm font-black text-amber-900 hidden xl:inline whitespace-nowrap">
                  {isG4s2
                    ? '只重設四下特訓室（不動四下 85 枚徽章）'
                    : '只重設特訓室（不動全站 90 枚徽章）'}
                </span>
                <button
                  id="btn-feynman-reset-cancel"
                  data-testid="btn-feynman-reset-cancel"
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="touch-target min-w-[48px] min-h-[48px] px-3 rounded-xl border-2 border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs xl:text-sm font-black cursor-pointer whitespace-nowrap"
                >
                  取消
                </button>
                <button
                  id="btn-feynman-reset-confirm"
                  data-testid="btn-feynman-reset-confirm"
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="touch-target min-w-[48px] min-h-[48px] px-3 rounded-xl border-2 border-amber-700 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs xl:text-sm font-black cursor-pointer whitespace-nowrap"
                >
                  確定重設
                </button>
              </>
            ) : (
              <button
                id="btn-feynman-reset"
                data-testid="btn-feynman-reset"
                type="button"
                disabled={!hasAnyProgress}
                onClick={() => setConfirmReset(true)}
                className="touch-target min-w-[48px] min-h-[48px] px-2.5 xl:px-3.5 rounded-xl border-2 border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 text-xs xl:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>重設特訓進度</span>
              </button>
            )}
          </div>
        </section>

        {/* 五科 22 題經典迷思卡片網格（全部 22：寬敞 4×3 雙頁；6 題／數學 5 題：3×2；4 題：2×2；3 題：3 欄） */}
        <section
          aria-label="星狐費曼特訓題庫清單"
          data-testid="feynman-lesson-grid"
          data-filter={filter}
          data-page={isAllView ? String(allPage) : '1'}
          className={`grid flex-1 min-h-0 ${
            isAllView
              ? 'grid-cols-2 lg:grid-cols-4 lg:grid-rows-3 gap-2.5 xl:gap-3.5'
              : isThreeByTwoSingleSubject
                ? 'grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-3 xl:gap-4'
                : isThreeColumnSingleSubject
                  ? 'grid-cols-1 md:grid-cols-3 gap-4 xl:gap-5 items-stretch'
                  : 'grid-cols-1 md:grid-cols-2 md:grid-rows-2 gap-3.5 xl:gap-5'
          }`}
        >
          {visibleLessons.map((lesson) => {
            const style = SUBJECT_CARD_STYLE[lesson.subject];
            const entry = store.lessons[lesson.id];
            const isTaught = entry?.taught === true;
            const isStamped = entry?.parentStamped === true;
            const indexLabel = String(lesson.order).padStart(2, '0');

            return (
              <button
                key={lesson.id}
                id={`btn-feynman-lesson-${lesson.id}`}
                data-testid={`feynman-lesson-card-${lesson.id}`}
                data-taught={isTaught ? 'true' : 'false'}
                data-stamped={isStamped ? 'true' : 'false'}
                type="button"
                onClick={() => onSelectLesson(lesson.id)}
                className={`min-w-[48px] min-h-[48px] h-full overflow-hidden text-left border-2 flex flex-col justify-between cursor-pointer group transition-transform motion-safe:active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  isAllView
                    ? 'rounded-2xl px-3 xl:px-4 py-2.5 xl:py-3.5 gap-1.5'
                    : isThreeByTwoSingleSubject
                      ? 'rounded-3xl px-4 xl:px-5 py-3.5 xl:py-5 gap-2.5'
                      : 'rounded-3xl px-5 xl:px-6 py-4 xl:py-6 gap-3'
                } ${style.card}`}
              >
                {/* 頂列：科目單元標籤 ＋ 題號 */}
                <div className="flex items-center justify-between gap-1.5 w-full shrink-0">
                  <span
                    data-testid={`feynman-card-badge-${lesson.id}`}
                    className={`inline-flex items-center gap-1 font-black rounded-lg whitespace-nowrap leading-tight min-w-0 ${
                      isAllView
                        ? 'text-[10.5px] xl:text-xs tracking-tight px-2 py-0.5'
                        : 'text-xs xl:text-sm px-2.5 xl:px-3 py-1 rounded-xl'
                    } ${style.badge}`}
                  >
                    <span className="inline-flex shrink-0">{renderSubjectIcon(lesson.subject)}</span>
                    <span>
                      {lesson.subjectLabel}・{lesson.unitTag}
                    </span>
                  </span>
                  <span className="text-[10.5px] xl:text-xs font-black text-slate-400 tabular-nums-mono shrink-0">
                    #{indexLabel}
                  </span>
                </div>

                {/* 中列：迷思主題標題（分數題嚴格渲染直式 Fraction） */}
                <div className="min-w-0 my-auto">
                  <div
                    className={`font-black text-slate-950 tracking-tight ${
                      isAllView
                        ? lesson.titleSegments
                          ? 'text-[13px] xl:text-[16px] leading-[1.35]'
                          : 'text-[14px] xl:text-[17px] leading-snug'
                        : isThreeByTwoSingleSubject
                          ? 'text-lg xl:text-2xl leading-snug'
                          : 'text-xl xl:text-2xl leading-snug'
                    }`}
                  >
                    <ThinkingRichText
                      text={lesson.title}
                      segments={lesson.titleSegments}
                      fractionSize="sm"
                    />
                  </div>
                  <p
                    className={`font-bold text-slate-600 ${
                      isAllView
                        ? 'text-[11px] xl:text-[12.5px] mt-1 leading-snug'
                        : 'text-sm xl:text-base mt-1.5 xl:mt-2 leading-relaxed'
                    }`}
                  >
                    {lesson.teaser}
                  </p>
                </div>

                {/* 底列：雙狀態徽章 ＋ 進入箭頭 */}
                <div className="flex items-center justify-between gap-1.5 w-full shrink-0 pt-1.5 border-t border-slate-200/75">
                  <div
                    className={`flex items-center gap-1.5 min-w-0 ${
                      isAllView ? 'flex-nowrap' : 'flex-wrap'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center font-black rounded-full border whitespace-nowrap ${
                        isAllView
                          ? 'text-[10.5px] xl:text-xs px-2 py-0.5'
                          : 'text-xs xl:text-sm px-2.5 py-1'
                      } ${
                        isTaught
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                          : 'bg-white/90 text-slate-500 border-slate-200'
                      }`}
                    >
                      {isTaught ? '✨ 已教懂' : '待教導'}
                    </span>
                    <span
                      className={`inline-flex items-center font-black rounded-full border whitespace-nowrap ${
                        isAllView
                          ? 'text-[10.5px] xl:text-xs px-2 py-0.5'
                          : 'text-xs xl:text-sm px-2.5 py-1'
                      } ${
                        isStamped
                          ? 'bg-amber-200 text-amber-950 border-amber-500'
                          : 'bg-white/90 text-slate-500 border-slate-200'
                      }`}
                    >
                      {isStamped ? '🏅 口說蓋章' : '待口說'}
                    </span>
                  </div>
                  <ChevronRight
                    className={`shrink-0 transition-transform motion-safe:group-hover:translate-x-0.5 ${
                      isAllView ? 'w-4 h-4' : 'w-5 h-5'
                    } ${style.cta}`}
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}

          {/* 全部 22 第 2 頁（10 題）補齊最後 2 格星狐跨科進度捷徑卡，維持平衡 4×3 */}
          {isAllView && allPage === 2 && nextOverallLesson && (
            <button
              id="btn-feynman-all-next"
              data-testid="btn-feynman-all-next"
              type="button"
              onClick={() => onSelectLesson(nextOverallLesson.id)}
              className="col-span-2 min-w-[48px] min-h-[48px] h-full overflow-hidden rounded-2xl border-2 border-dashed border-sky-400 bg-gradient-to-r from-sky-50 via-white to-emerald-50 hover:border-sky-600 px-4 xl:px-6 py-2.5 xl:py-4 flex items-center justify-between gap-3 xl:gap-5 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <div className="flex items-center gap-3 xl:gap-4 min-w-0">
                <div className="w-14 h-14 xl:w-16 xl:h-16 rounded-2xl bg-sky-100 border-2 border-sky-300 flex items-center justify-center shrink-0">
                  <StarFoxAvatar
                    mood={taughtCount === totalCount ? 'cheer' : 'thinking'}
                    className="w-12 h-12 xl:w-14 xl:h-14"
                    testId="feynman-all-helper-fox"
                  />
                </div>
                <div className="min-w-0 space-y-0.5 xl:space-y-1">
                  <div className="text-xs xl:text-sm font-black text-emerald-800">
                    {isG4s2
                      ? '四下期中五科全覆蓋・國語 L1–L6 齊全'
                      : '五科全覆蓋・國語 L7–L12 齊全'}
                  </div>
                  <div className="text-sm xl:text-lg font-black text-slate-900 tabular-nums-mono">
                    總進度：已教懂 {taughtCount} ∕ {totalCount}・口說蓋章 {stampedCount} ∕ {totalCount}
                  </div>
                  <div className="text-[11px] xl:text-xs font-bold text-slate-600">
                    下一題推薦：{nextOverallLesson.subjectLabel}・{nextOverallLesson.unitTag}（
                    <ThinkingRichText
                      text={nextOverallLesson.title}
                      segments={nextOverallLesson.titleSegments}
                      fractionSize="sm"
                    />
                    ）
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-3.5 xl:px-4 py-2 rounded-xl bg-sky-600 group-hover:bg-sky-500 text-white text-xs xl:text-sm font-black shrink-0 whitespace-nowrap">
                <span>
                  {taughtCount === totalCount ? '再複習一題' : '馬上教下一題'}
                </span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          )}

          {/* 數學篩選（僅 5 題時補齊第 6 格星狐進度捷徑卡，維持平衡 3×2；6 題時滿編 3×2） */}
          {filter === 'math' && visibleLessons.length === 5 && nextMathLesson && (
            <button
              id="btn-feynman-math-next"
              data-testid="btn-feynman-math-next"
              type="button"
              onClick={() => onSelectLesson(nextMathLesson.id)}
              className="min-w-[48px] min-h-[48px] h-full rounded-3xl border-2 border-dashed border-sky-400 bg-gradient-to-br from-sky-50 via-white to-amber-50 hover:border-sky-600 px-5 xl:px-6 py-4 flex flex-col items-center justify-center text-center gap-2 cursor-pointer group"
            >
              <StarFoxAvatar
                mood={mathTaughtCount === mathLessons.length ? 'cheer' : 'thinking'}
                className="w-20 h-20 xl:w-24 xl:h-24"
                testId="feynman-math-helper-fox"
              />
              <div className="text-base xl:text-lg font-black text-slate-900 tabular-nums-mono">
                數學特訓進度：{mathTaughtCount} ∕ {mathLessons.length} 已教懂
              </div>
              <span className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-sky-600 group-hover:bg-sky-500 text-white text-xs xl:text-sm font-black">
                <span>
                  {mathTaughtCount === mathLessons.length ? '再複習一題數學' : '馬上教星狐下一題'}
                </span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          )}
        </section>

        {/* 「全部 22」寬敞 4×3 雙頁切換列（觸控 >= 48×48px） */}
        {isAllView && (
          <nav
            aria-label="全部題庫頁次切換"
            data-testid="feynman-all-pagination"
            className="bg-white rounded-2xl border-2 border-slate-200 px-3 xl:px-4 py-1 flex items-center justify-between gap-3 shrink-0"
          >
            <div className="text-xs xl:text-sm font-black text-slate-700 tabular-nums-mono whitespace-nowrap">
              {allPage === 1
                ? '全部 22 題・寬敞 4×3 檢視｜目前顯示第 #01–#12 題（數學・自然・社會）'
                : isG4s2
                  ? '全部 22 題・寬敞 4×3 檢視｜目前顯示第 #13–#22 題（社會・英語・國語 L1–L6）'
                  : '全部 22 題・寬敞 4×3 檢視｜目前顯示第 #13–#22 題（社會・英語・國語 L7–L12）'}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                id="btn-feynman-page-1"
                data-testid="btn-feynman-page-1"
                type="button"
                aria-pressed={allPage === 1}
                onClick={() => setAllPage(1)}
                className={`touch-target min-w-[48px] min-h-[48px] px-3.5 xl:px-4 py-1.5 rounded-xl text-xs xl:text-sm font-black border-2 cursor-pointer whitespace-nowrap transition-colors ${
                  allPage === 1
                    ? 'bg-slate-900 text-sky-200 border-slate-900 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                第 1 頁（{page1Lessons.length} 題）
              </button>
              <button
                id="btn-feynman-page-2"
                data-testid="btn-feynman-page-2"
                type="button"
                aria-pressed={allPage === 2}
                onClick={() => setAllPage(2)}
                className={`touch-target min-w-[48px] min-h-[48px] px-3.5 xl:px-4 py-1.5 rounded-xl text-xs xl:text-sm font-black border-2 cursor-pointer whitespace-nowrap transition-colors ${
                  allPage === 2
                    ? 'bg-slate-900 text-sky-200 border-slate-900 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                第 2 頁（{page2Lessons.length} 題）
              </button>
            </div>
          </nav>
        )}
      </main>
    </div>
  );
};
