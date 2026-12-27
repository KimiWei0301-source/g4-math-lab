import React, { useState } from 'react';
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
  Trophy,
} from 'lucide-react';
import {
  getCompletedMockExamSubjectCount,
  getMockExamQuestionBank,
  getTotalMockExamAttempts,
  MOCK_EXAM_PAPER_SIZE,
  MOCK_EXAM_SUBJECT_ORDER,
  MOCK_EXAM_SUBJECT_SPECS,
  pickRecommendedMockSubject,
  type MockExamStore,
  type MockExamSubject,
} from './mockExamEngine';

export interface MockExamHubProps {
  store: MockExamStore;
  onBackToLobby: () => void;
  onSelectSubjectExam: (subject: MockExamSubject) => void;
  onResetHistory: () => void;
}

const SUBJECT_CARD_STYLES: Record<
  MockExamSubject,
  { card: string; badge: string; cta: string; accentText: string }
> = {
  math: {
    card: 'bg-gradient-to-br from-white via-amber-50/55 to-orange-50/55 border-amber-400 shadow-[0_4px_0_#d97706]',
    badge: 'bg-amber-700 text-white',
    cta: 'bg-amber-600 hover:bg-amber-500 border-amber-800 shadow-[0_3px_0_#92400e]',
    accentText: 'text-amber-800',
  },
  science: {
    card: 'bg-gradient-to-br from-white via-teal-50/55 to-sky-50/55 border-teal-500 shadow-[0_4px_0_#0f766e]',
    badge: 'bg-teal-700 text-white',
    cta: 'bg-teal-700 hover:bg-teal-600 border-teal-900 shadow-[0_3px_0_#115e59]',
    accentText: 'text-teal-800',
  },
  social: {
    card: 'bg-gradient-to-br from-white via-orange-50/55 to-rose-50/50 border-orange-500 shadow-[0_4px_0_#c2410c]',
    badge: 'bg-orange-700 text-white',
    cta: 'bg-orange-700 hover:bg-orange-600 border-orange-900 shadow-[0_3px_0_#9a3412]',
    accentText: 'text-orange-800',
  },
  english: {
    card: 'bg-gradient-to-br from-white via-indigo-50/55 to-cyan-50/55 border-indigo-500 shadow-[0_4px_0_#4338ca]',
    badge: 'bg-indigo-700 text-white',
    cta: 'bg-indigo-700 hover:bg-indigo-600 border-indigo-900 shadow-[0_3px_0_#312e81]',
    accentText: 'text-indigo-800',
  },
  mandarin: {
    card: 'bg-gradient-to-br from-white via-emerald-50/55 to-teal-50/50 border-emerald-500 shadow-[0_4px_0_#15803d]',
    badge: 'bg-emerald-700 text-white',
    cta: 'bg-emerald-700 hover:bg-emerald-600 border-emerald-900 shadow-[0_3px_0_#14532d]',
    accentText: 'text-emerald-800',
  },
};

function renderSubjectIcon(subject: MockExamSubject) {
  if (subject === 'math') return <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (subject === 'science') return <FlaskConical className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (subject === 'social') return <Landmark className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (subject === 'mandarin') return <BookOpenText className="w-4 h-4 shrink-0" aria-hidden="true" />;
  return <Languages className="w-4 h-4 shrink-0" aria-hidden="true" />;
}

/**
 * 【🏆 期末實戰模擬考】五科選卷大廳（#/mock-exam）：
 * - 單屏 3×2 網格呈現五科獨立考卷卡 ＋ 推薦實戰捷徑卡（1024×768 與 1440×900 零垂直捲動）
 * - 每張卡獨立呈現涵蓋範圍、題數（8 題）、最近一次掌握度、最需補強單元標籤與「🚀 開始測驗」按鈕
 * - 內建兩段式「重設模擬考紀錄」（僅清除 g4_math_lab_mock_exam_v1，不動既有 5 個儲存鍵）
 */
export const MockExamHub: React.FC<MockExamHubProps> = ({
  store,
  onBackToLobby,
  onSelectSubjectExam,
  onResetHistory,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const completedSubjects = getCompletedMockExamSubjectCount(store);
  const totalSubjects = MOCK_EXAM_SUBJECT_ORDER.length;
  const totalAttempts = getTotalMockExamAttempts(store);
  const hasAnyHistory = totalAttempts > 0;
  const recommendedSubject = pickRecommendedMockSubject(store);
  const recommendedSpec =
    MOCK_EXAM_SUBJECT_SPECS.find((s) => s.id === recommendedSubject) ?? MOCK_EXAM_SUBJECT_SPECS[0];

  return (
    <div
      data-testid="mock-exam-hub"
      className="min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden flex flex-col bg-gradient-to-b from-amber-50/60 via-slate-100 to-sky-50/60 select-none"
    >
      {/* 頂部導覽列 */}
      <header className="h-[62px] xl:h-[68px] shrink-0 bg-slate-900 text-white px-3.5 lg:px-6 flex items-center justify-between gap-2.5 border-b-2 border-amber-400/80">
        <div className="flex items-center gap-2.5 xl:gap-3 min-w-0">
          <button
            id="btn-mock-exam-back-lobby"
            data-testid="btn-mock-exam-back-lobby"
            type="button"
            onClick={onBackToLobby}
            className="touch-target min-w-[48px] min-h-[48px] px-3 xl:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs xl:text-base font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
            <span>學習大廳</span>
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 xl:w-11 xl:h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-xs shrink-0">
              <Trophy className="w-5 h-5 xl:w-6 xl:h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm xl:text-xl font-black leading-tight truncate">
                期末實戰模擬考・五科獨立考場
              </h1>
              <p className="text-[11px] xl:text-xs text-amber-200/95 font-bold truncate">
                嚴格同科跨單元混題（絕不跨科混合）・作答隱藏單元名・考後直連補強傳送門
              </p>
            </div>
          </div>
        </div>

        {/* 模擬考進度膠囊 */}
        <div data-testid="mock-exam-hub-stats" className="flex items-center gap-2 shrink-0">
          <div className="bg-slate-800 border border-amber-400/70 rounded-xl px-3 xl:px-4 py-1.5 flex items-center gap-1.5">
            <Award className="w-4 h-4 xl:w-5 xl:h-5 text-amber-300 shrink-0" aria-hidden="true" />
            <span
              data-testid="mock-exam-completed-subjects"
              className="text-xs xl:text-base font-black text-amber-300 tabular-nums-mono whitespace-nowrap"
            >
              已練科目 {completedSubjects} ∕ {totalSubjects}
            </span>
          </div>
          <div className="bg-slate-800 border border-sky-400/60 rounded-xl px-3 xl:px-4 py-1.5 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 xl:w-5 xl:h-5 text-sky-300 shrink-0" aria-hidden="true" />
            <span
              data-testid="mock-exam-total-attempts"
              className="text-xs xl:text-base font-black text-sky-300 tabular-nums-mono whitespace-nowrap"
            >
              累計完考 {totalAttempts} 卷
            </span>
          </div>
        </div>
      </header>

      {/* 主內容區 */}
      <main className="flex-1 min-h-0 max-w-[1440px] w-full mx-auto px-3.5 lg:px-6 py-2 xl:py-3 flex flex-col gap-2 xl:gap-3">
        {/* 考場規則條 ＋ 獨立兩段式重設按鈕 */}
        <section className="bg-white rounded-2xl border-2 border-slate-200 px-3 xl:px-4 py-1.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 xl:gap-2.5 flex-wrap min-w-0">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 text-amber-950 border border-amber-300 text-xs xl:text-sm font-black whitespace-nowrap">
              📝 每卷 {MOCK_EXAM_PAPER_SIZE} 題・嚴格同科跨單元
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sky-100 text-sky-950 border border-sky-300 text-xs xl:text-sm font-black whitespace-nowrap">
              🙈 作答中隱藏單元名稱
            </span>
            <span className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-950 border border-emerald-300 text-xs xl:text-sm font-black whitespace-nowrap">
              🔄 連考兩卷零重複題目
            </span>
          </div>

          <div className="flex items-center gap-1.5 xl:gap-2 shrink-0">
            {confirmReset ? (
              <>
                <span className="text-[11px] xl:text-sm font-black text-amber-900 hidden xl:inline whitespace-nowrap">
                  只清模擬考紀錄（不動 90 枚徽章）
                </span>
                <button
                  id="btn-mock-exam-reset-cancel"
                  data-testid="btn-mock-exam-reset-cancel"
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="touch-target min-w-[48px] min-h-[48px] px-3 rounded-xl border-2 border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs xl:text-sm font-black cursor-pointer whitespace-nowrap"
                >
                  取消
                </button>
                <button
                  id="btn-mock-exam-reset-confirm"
                  data-testid="btn-mock-exam-reset-confirm"
                  type="button"
                  onClick={() => {
                    onResetHistory();
                    setConfirmReset(false);
                  }}
                  className="touch-target min-w-[48px] min-h-[48px] px-3 rounded-xl border-2 border-amber-700 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs xl:text-sm font-black cursor-pointer whitespace-nowrap"
                >
                  確定重設
                </button>
              </>
            ) : (
              <button
                id="btn-mock-exam-reset"
                data-testid="btn-mock-exam-reset"
                type="button"
                disabled={!hasAnyHistory}
                onClick={() => setConfirmReset(true)}
                className="touch-target min-w-[48px] min-h-[48px] px-3 xl:px-3.5 rounded-xl border-2 border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 text-xs xl:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>重設模擬考紀錄</span>
              </button>
            )}
          </div>
        </section>

        {/* 五科獨立考卷卡 ＋ 推薦實戰捷徑卡（對稱 3×2 單屏零捲動） */}
        <section
          aria-label="五科期末模擬考卷清單"
          data-testid="mock-exam-subject-grid"
          className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-2.5 xl:gap-4"
        >
          {MOCK_EXAM_SUBJECT_SPECS.map((spec) => {
            const style = SUBJECT_CARD_STYLES[spec.id];
            const history = store.subjects[spec.id];
            const bankSize = getMockExamQuestionBank(spec.id).length;

            return (
              <article
                key={spec.id}
                data-testid={`mock-exam-card-${spec.id}`}
                className={`rounded-3xl border-2 px-4 xl:px-5 py-3 xl:py-4 flex flex-col justify-between gap-2 xl:gap-2.5 min-h-0 overflow-hidden ${style.card}`}
              >
                {/* 頂部：科目版本 ＋ 題數 */}
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xl text-xs xl:text-sm font-black whitespace-nowrap ${style.badge}`}
                    >
                      {renderSubjectIcon(spec.id)}
                      <span>{spec.publisherLabel}</span>
                    </span>
                    <span className="text-xs xl:text-sm font-black text-slate-600 bg-white/90 border border-slate-200 px-2.5 py-0.5 rounded-full tabular-nums-mono whitespace-nowrap">
                      {MOCK_EXAM_PAPER_SIZE} 題・題庫 {bankSize} 題
                    </span>
                  </div>

                  <h2 className="text-lg xl:text-2xl font-black text-slate-950 tracking-tight leading-snug">
                    {spec.examTitle}
                  </h2>

                  <p className="text-xs xl:text-sm font-bold text-slate-700 leading-snug">
                    範圍：{spec.scopeSummary}
                  </p>
                </div>

                {/* 中段：最近一次掌握度 ＋ 最需補強單元標籤 */}
                <div className="rounded-2xl bg-white/90 border border-slate-200/90 px-3 py-2 space-y-1">
                  {history ? (
                    <>
                      <div className="flex items-center justify-between gap-2 text-xs xl:text-sm font-black">
                        <span className="text-slate-600">最近一次掌握度</span>
                        <span
                          data-testid={`mock-exam-last-score-${spec.id}`}
                          className={`tabular-nums-mono text-sm xl:text-base ${style.accentText}`}
                        >
                          {history.lastCorrectCount} ∕ {history.lastTotalQuestions}（已考 {history.attemptsCount} 卷）
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {history.lastWeakestUnitLabel ? (
                          <span
                            data-testid={`mock-exam-weak-tag-${spec.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-400 text-[11px] xl:text-xs font-black"
                          >
                            🎯 待補強：{history.lastWeakestUnitLabel}
                          </span>
                        ) : (
                          <span
                            data-testid={`mock-exam-weak-tag-${spec.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-400 text-[11px] xl:text-xs font-black"
                          >
                            🌟 上次全對超穩！
                          </span>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2 text-xs xl:text-sm font-black text-slate-600">
                        <span>最近一次掌握度</span>
                        <span
                          data-testid={`mock-exam-last-score-${spec.id}`}
                          className="text-slate-400"
                        >
                          尚未作答
                        </span>
                      </div>
                      <div className="text-[11px] xl:text-xs font-bold text-slate-500">
                        {spec.mixRuleLabel}
                      </div>
                    </>
                  )}
                </div>

                {/* 底部：大觸控開始按鈕（>= 48×48px） */}
                <button
                  id={`btn-start-mock-${spec.id}`}
                  data-testid={`btn-start-mock-${spec.id}`}
                  type="button"
                  onClick={() => onSelectSubjectExam(spec.id)}
                  className={`pit-btn touch-target min-w-[48px] min-h-[48px] xl:min-h-[52px] w-full px-4 py-2 rounded-2xl border-2 text-white text-sm xl:text-base font-black flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${style.cta}`}
                >
                  <span>{history ? '🚀 再考一份新模擬卷' : '🚀 開始測驗'}</span>
                  <ChevronRight className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
                </button>
              </article>
            );
          })}

          {/* 第 6 格：考場小攻略 ＆ 下一科推薦捷徑卡（維持對稱 3×2 結構） */}
          <article
            data-testid="mock-exam-recommend-card"
            className="rounded-3xl border-2 border-dashed border-amber-400 bg-gradient-to-br from-amber-50 via-white to-sky-50 px-4 xl:px-5 py-3 xl:py-4 flex flex-col justify-between gap-2 xl:gap-2.5 min-h-0 overflow-hidden"
          >
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl bg-slate-900 text-amber-300 text-xs xl:text-sm font-black">
                🩺 考後弱點診斷三合一
              </span>
              <h2 className="text-lg xl:text-2xl font-black text-slate-950 leading-snug">
                考完立刻抓出最弱單元！
              </h2>
              <p className="text-xs xl:text-sm font-bold text-slate-700 leading-relaxed">
                每卷交卷後不給紅叉壓力，而是拆解各單元掌握度條，並提供一鍵直連「🦊 星狐特訓室」「🗺️ 圖像圖鑑」「🎯 對應單元」精準補強！
              </p>
            </div>

            <div className="rounded-2xl bg-white/95 border border-amber-200 px-3 py-2 text-xs xl:text-sm font-black text-slate-800">
              {completedSubjects === totalSubjects
                ? `🎯 建議再挑戰：${recommendedSpec.examTitle}（拉高最弱科掌握度）`
                : `🎯 下一科推薦：${recommendedSpec.examTitle}（尚未體驗）`}
            </div>

            <button
              id="btn-mock-exam-quick-start"
              data-testid="btn-mock-exam-quick-start"
              type="button"
              onClick={() => onSelectSubjectExam(recommendedSubject)}
              className="pit-btn touch-target min-w-[48px] min-h-[48px] xl:min-h-[52px] w-full px-4 py-2 rounded-2xl border-2 border-slate-950 bg-slate-900 hover:bg-slate-800 text-amber-300 shadow-[0_3px_0_#0f172a] text-sm xl:text-base font-black flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <span>⚡ 立即挑戰 {recommendedSpec.label}卷</span>
              <ChevronRight className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
            </button>
          </article>
        </section>
      </main>
    </div>
  );
};
