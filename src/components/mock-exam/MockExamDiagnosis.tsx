import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { VisualAtlasId } from '../atlas/visualAtlasEngine';
import type { FeynmanLessonId } from '../feynman/feynmanEngine';
import { ThinkingRichText } from '../thinking/ThinkingRichText';
import {
  formatElapsedTime,
  getMockExamSubjectSpec,
  type MockExamResult,
} from './mockExamEngine';

export interface MockExamAudioSlotOptions {
  text: string;
  testId: string;
  variant?: 'icon' | 'pill';
  label?: string;
  tone?: 'indigo' | 'amber' | 'light' | 'emerald';
}

export interface MockExamDiagnosisProps {
  result: MockExamResult;
  onRetakeNewPaper: () => void;
  onBackToHub: () => void;
  onNavigateFeynman: (lessonId: FeynmanLessonId) => void;
  onNavigateAtlas: (atlasId: VisualAtlasId) => void;
  onNavigateUnit: (unitId: string) => void;
  /** 僅英語卷由白名單轉接層注入頂部語速鍵；數／自／社／國嚴格傳入 undefined */
  renderHeaderAudio?: (theme: string) => React.ReactNode;
  /** 僅英語卷由白名單轉接層注入手動發音鍵；數／自／社／國嚴格傳入 undefined */
  renderAudioSlot?: (options: MockExamAudioSlotOptions) => React.ReactNode;
}

type ReviewFilter = 'wrong' | 'all';

/**
 * 階段二｜🩺 考後弱點診斷卡（單屏雙欄・嚴格零紅叉・三合一補強傳送門）：
 * - 左欄：本卷表現（答對題數、總用時）＋ 該科各單元／課次獨立掌握度進度條（翠綠已掌握／柔和琥珀待補強）
 * - 右欄：「只看待補強題／看全部 8 題」切換、逐題檢視（此時才揭露所屬單元標籤）、1 句白話觀念解析，
 *   以及一鍵直達「🦊 星狐特訓室」「🗺️ 圖像圖鑑」「🎯 對應單元」三合一補強傳送門
 */
export const MockExamDiagnosis: React.FC<MockExamDiagnosisProps> = ({
  result,
  onRetakeNewPaper,
  onBackToHub,
  onNavigateFeynman,
  onNavigateAtlas,
  onNavigateUnit,
  renderHeaderAudio,
  renderAudioSlot,
}) => {
  const spec = getMockExamSubjectSpec(result.subject);
  const wrongItems = useMemo(
    () => result.questionResults.filter((r) => !r.isCorrect),
    [result.questionResults]
  );

  const [filter, setFilter] = useState<ReviewFilter>(() =>
    wrongItems.length > 0 ? 'wrong' : 'all'
  );
  const [cursor, setCursor] = useState(0);

  const visibleItems = filter === 'wrong' && wrongItems.length > 0 ? wrongItems : result.questionResults;
  const safeCursor = Math.min(cursor, Math.max(0, visibleItems.length - 1));
  const currentItem = visibleItems[safeCursor] ?? result.questionResults[0];

  const handleChangeFilter = (next: ReviewFilter) => {
    setFilter(next);
    setCursor(0);
  };

  // 三合一補強傳送門鎖定對象：優先針對目前檢視的待補強題；否則取本卷最弱單元；全對時則對應目前檢視題單元
  const portalTarget = useMemo(() => {
    if (currentItem && !currentItem.isCorrect) {
      return {
        unitId: currentItem.question.unitId,
        unitLabel: currentItem.question.unitLabel,
        recommendedFeynmanId: currentItem.question.recommendedFeynmanId,
        recommendedAtlasId: currentItem.question.recommendedAtlasId,
        isWeakFocus: true,
      };
    }
    const primaryWeak = result.weakestUnits[0];
    if (primaryWeak) {
      return {
        unitId: primaryWeak.unitId,
        unitLabel: primaryWeak.unitLabel,
        recommendedFeynmanId: primaryWeak.recommendedFeynmanId,
        recommendedAtlasId: primaryWeak.recommendedAtlasId,
        isWeakFocus: true,
      };
    }
    return {
      unitId: currentItem.question.unitId,
      unitLabel: currentItem.question.unitLabel,
      recommendedFeynmanId: currentItem.question.recommendedFeynmanId,
      recommendedAtlasId: currentItem.question.recommendedAtlasId,
      isWeakFocus: false,
    };
  }, [currentItem, result.weakestUnits]);

  const selectedOption = currentItem.question.options.find(
    (o) => o.id === currentItem.selectedOptionId
  );
  const correctOption = currentItem.question.options.find(
    (o) => o.id === currentItem.question.correctOptionId
  );

  const compactUnitList = result.unitSummaries.length >= 5;

  return (
    <div
      data-testid="mock-exam-diagnosis"
      data-subject={result.subject}
      data-perfect={result.isPerfect ? 'true' : 'false'}
      className="min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden flex flex-col bg-gradient-to-b from-emerald-50/55 via-slate-100 to-amber-50/55 select-none"
    >
      {/* 頂部導覽列 */}
      <header className="h-[62px] xl:h-[68px] shrink-0 bg-slate-900 text-white px-3.5 lg:px-6 flex items-center justify-between gap-2.5 border-b-2 border-emerald-400/75">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            id="btn-diagnosis-back-hub"
            data-testid="btn-diagnosis-back-hub"
            type="button"
            onClick={onBackToHub}
            className="touch-target min-w-[48px] min-h-[48px] px-3 xl:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs xl:text-base font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
            <span>五科模擬考大廳</span>
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs xl:text-sm font-black px-2.5 py-1 rounded-lg bg-emerald-400 text-slate-950 whitespace-nowrap shrink-0">
              🩺 考後弱點診斷卡
            </span>
            <h1 className="text-sm xl:text-xl font-black leading-tight truncate">
              {spec.examTitle}・診斷報告
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {renderHeaderAudio ? renderHeaderAudio(spec.theme) : null}

          <button
            id="btn-diagnosis-top-retake"
            data-testid="btn-diagnosis-top-retake"
            type="button"
            onClick={onRetakeNewPaper}
            className="touch-target min-w-[48px] min-h-[48px] px-3 xl:px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-200 text-xs xl:text-sm font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>再考一份新模擬卷</span>
          </button>
        </div>
      </header>

      {/* 單屏雙欄主體 */}
      <main className="flex-1 min-h-0 max-w-[1440px] w-full mx-auto px-3.5 lg:px-6 py-2.5 xl:py-3.5 grid grid-cols-1 lg:grid-cols-[335px_1fr] xl:grid-cols-[430px_1fr] gap-3 xl:gap-5">
        {/* ==================== 左欄：本卷表現 ＆ 各單元掌握度條 ==================== */}
        <aside
          data-testid="diagnosis-left-column"
          className="bg-white rounded-3xl border-2 border-slate-300 shadow-sm p-3.5 xl:p-5 flex flex-col justify-between gap-2.5 xl:gap-3 min-h-0 overflow-hidden"
        >
          {/* 成績與用時摘要 */}
          <div className="space-y-2 shrink-0">
            <div className="rounded-2xl bg-slate-900 text-white px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] xl:text-xs font-bold text-slate-300">
                  本次實戰答對題數
                </div>
                <div
                  data-testid="diagnosis-score-summary"
                  className="text-2xl xl:text-3xl font-black text-amber-300 tabular-nums-mono leading-tight"
                >
                  {result.correctCount} ∕ {result.totalQuestions} 題
                </div>
              </div>

              <div className="text-right space-y-1">
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/60 text-emerald-200 text-xs xl:text-sm font-black tabular-nums-mono">
                  掌握率 {result.accuracyPercent}%
                </div>
                <div
                  data-testid="diagnosis-elapsed-time"
                  className="text-xs xl:text-sm font-bold text-slate-300 flex items-center justify-end gap-1 tabular-nums-mono"
                >
                  <Clock className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                  <span>用時 {formatElapsedTime(result.elapsedSeconds)}</span>
                </div>
              </div>
            </div>

            {result.isPerfect ? (
              <div
                data-testid="diagnosis-perfect-banner"
                className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 px-3.5 py-2 text-xs xl:text-sm font-black text-emerald-900 flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>🌟 全部單元都超穩！太厲害了！</span>
              </div>
            ) : (
              <div
                data-testid="diagnosis-weakest-banner"
                className="rounded-2xl border-2 border-amber-400 bg-amber-50 px-3.5 py-2 text-xs xl:text-sm font-black text-amber-950 leading-snug"
              >
                🎯 建議優先補強：
                {result.weakestUnits.map((u) => u.unitLabel).join('、')}
              </div>
            )}
          </div>

          {/* 各單元獨立掌握度進度條 */}
          <div className="flex-1 min-h-0 flex flex-col gap-1.5 xl:gap-2 overflow-hidden">
            <div className="text-xs xl:text-sm font-black text-slate-600 shrink-0">
              各單元掌握度拆解（共 {result.unitSummaries.length} 個單元）
            </div>

            <div
              data-testid="diagnosis-unit-mastery-list"
              className={`flex-1 min-h-0 flex flex-col justify-center ${
                compactUnitList ? 'gap-1.5 xl:gap-2' : 'gap-2.5 xl:gap-3.5'
              }`}
            >
              {result.unitSummaries.map((unit) => {
                const isMastered = unit.masteryPercent === 100;
                return (
                  <div
                    key={unit.unitId}
                    data-testid={`diagnosis-unit-row-${unit.unitId}`}
                    data-weak-spot={unit.isWeakSpot ? 'true' : 'false'}
                    className={`rounded-2xl border-2 ${
                      compactUnitList ? 'px-3 py-1.5 xl:py-2' : 'px-3.5 py-2.5 xl:py-3'
                    } ${
                      unit.isWeakSpot
                        ? 'bg-amber-50/90 border-amber-400'
                        : isMastered
                          ? 'bg-emerald-50/75 border-emerald-300'
                          : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-xs xl:text-sm font-black text-slate-900 truncate">
                          {unit.unitLabel}
                        </span>
                        {unit.isWeakSpot ? (
                          <span className="text-[10.5px] xl:text-xs font-black px-1.5 xl:px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 whitespace-nowrap shrink-0">
                            🎯 <span className="hidden xl:inline">建議</span>優先補強
                          </span>
                        ) : isMastered ? (
                          <span className="text-[10.5px] xl:text-xs font-black px-2 py-0.5 rounded-full bg-emerald-200/80 text-emerald-950 whitespace-nowrap shrink-0">
                            已掌握
                          </span>
                        ) : (
                          <span className="text-[10.5px] xl:text-xs font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 whitespace-nowrap shrink-0">
                            待補強
                          </span>
                        )}
                      </div>
                      <span className="text-xs xl:text-sm font-black text-slate-800 tabular-nums-mono whitespace-nowrap shrink-0">
                        {unit.correctCount} ∕ {unit.totalCount}（{unit.masteryPercent}%）
                      </span>
                    </div>

                    <div className="mt-1.5 h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isMastered ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${Math.max(8, unit.masteryPercent)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 溫和無紅叉圖例提示 */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-[11px] xl:text-xs font-bold text-slate-600 flex items-center justify-between gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 text-emerald-800">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              翠綠＝已掌握
            </span>
            <span className="inline-flex items-center gap-1 text-amber-800">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
              柔和琥珀＝待補強（零紅叉）
            </span>
          </div>
        </aside>

        {/* ==================== 右欄：錯題白話解析 ＋ 三合一補強傳送門 ==================== */}
        <section
          data-testid="diagnosis-right-column"
          className="bg-white rounded-3xl border-2 border-slate-300 shadow-sm px-4 lg:px-5 xl:px-6 py-3 xl:py-4 flex flex-col justify-between gap-2.5 xl:gap-3 min-h-0 overflow-hidden"
        >
          {/* 頂部篩選切換 ＋ 上下題檢視器 */}
          <div className="flex items-center justify-between gap-2 flex-wrap shrink-0">
            <div className="flex items-center gap-1.5 xl:gap-2">
              <button
                id="btn-diagnosis-filter-wrong"
                data-testid="btn-diagnosis-filter-wrong"
                type="button"
                disabled={wrongItems.length === 0}
                aria-pressed={filter === 'wrong' && wrongItems.length > 0}
                onClick={() => handleChangeFilter('wrong')}
                className={`touch-target min-w-[48px] min-h-[48px] px-3 xl:px-4 py-1.5 rounded-xl border-2 text-xs xl:text-sm font-black cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                  filter === 'wrong' && wrongItems.length > 0
                    ? 'bg-amber-400 text-slate-950 border-amber-700'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                只看待補強題（{wrongItems.length}）
              </button>

              <button
                id="btn-diagnosis-filter-all"
                data-testid="btn-diagnosis-filter-all"
                type="button"
                aria-pressed={filter === 'all' || wrongItems.length === 0}
                onClick={() => handleChangeFilter('all')}
                className={`touch-target min-w-[48px] min-h-[48px] px-3 xl:px-4 py-1.5 rounded-xl border-2 text-xs xl:text-sm font-black cursor-pointer whitespace-nowrap ${
                  filter === 'all' || wrongItems.length === 0
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                看全部 {result.totalQuestions} 題
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                id="btn-diagnosis-prev-item"
                data-testid="btn-diagnosis-prev-item"
                type="button"
                disabled={safeCursor <= 0}
                onClick={() => setCursor((c) => Math.max(0, c - 1))}
                className="touch-target min-w-[48px] min-h-[48px] px-3 py-1.5 rounded-xl border-2 border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 text-xs xl:text-sm font-black inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>上一題</span>
              </button>

              <span
                data-testid="diagnosis-review-counter"
                className="px-2.5 py-1 text-xs xl:text-sm font-black text-slate-700 tabular-nums-mono whitespace-nowrap"
              >
                {safeCursor + 1} ∕ {visibleItems.length}
              </span>

              <button
                id="btn-diagnosis-next-item"
                data-testid="btn-diagnosis-next-item"
                type="button"
                disabled={safeCursor >= visibleItems.length - 1}
                onClick={() => setCursor((c) => Math.min(visibleItems.length - 1, c + 1))}
                className="touch-target min-w-[48px] min-h-[48px] px-3 py-1.5 rounded-xl border-2 border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 text-xs xl:text-sm font-black inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>下一題</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 題目解析主卡（揭露所屬單元標籤） */}
          <div
            data-testid="diagnosis-question-card"
            data-question-id={currentItem.question.id}
            data-is-correct={currentItem.isCorrect ? 'true' : 'false'}
            className={`flex-1 min-h-0 rounded-2xl border-2 px-4 xl:px-5 py-3 xl:py-4 flex flex-col justify-between gap-2 xl:gap-2.5 overflow-hidden ${
              currentItem.isCorrect
                ? 'bg-emerald-50/55 border-emerald-300'
                : 'bg-amber-50/65 border-amber-400'
            }`}
          >
            {/* 題號、揭露單元標籤、掌握狀態與英語手動發音 */}
            <div className="flex items-center justify-between gap-2 flex-wrap shrink-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-white text-xs xl:text-sm font-black tabular-nums-mono">
                  原卷第 {currentItem.questionIndex + 1} 題
                </span>
                <span
                  data-testid="diagnosis-revealed-unit-tag"
                  className="px-2.5 py-0.5 rounded-lg bg-indigo-100 text-indigo-950 border border-indigo-300 text-xs xl:text-sm font-black"
                >
                  所屬單元：{currentItem.question.unitLabel}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs xl:text-sm font-black border ${
                    currentItem.isCorrect
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                      : 'bg-amber-200 text-amber-950 border-amber-500'
                  }`}
                >
                  {currentItem.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>已掌握</span>
                    </>
                  ) : (
                    <>
                      <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>待補強</span>
                    </>
                  )}
                </span>
              </div>

              {renderAudioSlot && currentItem.question.audioPhrase
                ? renderAudioSlot({
                    text: currentItem.question.audioPhrase,
                    testId: `diagnosis-prompt-audio-${currentItem.question.id}`,
                    variant: 'pill',
                    label: '聽題目發音',
                    tone: 'indigo',
                  })
                : null}
            </div>

            {/* 題目內容 */}
            <h2 className="text-sm xl:text-lg font-black text-slate-950 leading-snug">
              <ThinkingRichText
                text={currentItem.question.prompt}
                segments={currentItem.question.promptSegments}
                fractionSize="sm"
              />
            </h2>

            {/* 你的作答 vs. 正確答案（零紅叉） */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 shrink-0">
              <div
                data-testid="diagnosis-user-answer"
                className={`rounded-xl border-2 px-3 py-2 ${
                  currentItem.isCorrect
                    ? 'bg-white border-emerald-400 text-emerald-950'
                    : 'bg-white border-amber-400 text-amber-950'
                }`}
              >
                <div className="text-[11px] xl:text-xs font-black text-slate-500 mb-0.5">
                  你的作答
                </div>
                <div className="text-xs xl:text-base font-black leading-snug">
                  {selectedOption ? (
                    <ThinkingRichText
                      text={selectedOption.text}
                      segments={selectedOption.segments}
                      fractionSize="sm"
                      fractionTone={currentItem.isCorrect ? 'emerald' : 'amber'}
                    />
                  ) : (
                    <span>（尚未選擇）</span>
                  )}
                </div>
              </div>

              <div
                data-testid="diagnosis-correct-answer"
                className="rounded-xl border-2 border-emerald-500 bg-white px-3 py-2 text-emerald-950"
              >
                <div className="text-[11px] xl:text-xs font-black text-emerald-700 mb-0.5">
                  ✨ 正確答案
                </div>
                <div className="text-xs xl:text-base font-black leading-snug">
                  {correctOption ? (
                    <ThinkingRichText
                      text={correctOption.text}
                      segments={correctOption.segments}
                      fractionSize="sm"
                      fractionTone="emerald"
                    />
                  ) : null}
                </div>
              </div>
            </div>

            {/* 白話觀念解析 */}
            <div
              data-testid="diagnosis-explanation"
              className="rounded-xl bg-white/95 border border-slate-200 px-3.5 py-2 text-xs xl:text-sm font-bold text-slate-800 leading-relaxed flex items-start gap-2"
            >
              <Lightbulb className="w-4 h-4 xl:w-5 xl:h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-slate-950">白話觀念解析：</strong>
                <ThinkingRichText
                  text={currentItem.question.explanation}
                  segments={currentItem.question.explanationSegments}
                  fractionSize="sm"
                />
              </span>
            </div>
          </div>

          {/* 三合一補強傳送門（直連星狐特訓室／圖像圖鑑／對應單元） */}
          <div
            data-testid="diagnosis-reinforcement-portal"
            data-target-unit={portalTarget.unitId}
            data-target-feynman={portalTarget.recommendedFeynmanId}
            data-target-atlas={portalTarget.recommendedAtlasId}
            className="rounded-2xl border-2 border-sky-300 bg-gradient-to-r from-sky-50 via-white to-emerald-50 px-3.5 xl:px-4 py-2.5 xl:py-3 space-y-2 shrink-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs xl:text-sm font-black text-slate-900">
                {portalTarget.isWeakFocus
                  ? `🚀 一鍵補強「${portalTarget.unitLabel}」三合一傳送門`
                  : `🌟 延伸複習「${portalTarget.unitLabel}」三合一傳送門`}
              </span>
              <span className="text-[11px] xl:text-xs font-bold text-slate-500 hidden sm:inline">
                點選即可直接跳轉補強
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                id="btn-portal-feynman"
                data-testid="btn-portal-feynman"
                data-feynman-id={portalTarget.recommendedFeynmanId}
                type="button"
                onClick={() => onNavigateFeynman(portalTarget.recommendedFeynmanId)}
                className="touch-target min-w-[48px] min-h-[48px] xl:min-h-[52px] px-2 xl:px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white border-2 border-sky-800 text-[11px] xl:text-sm font-black flex items-center justify-center gap-1 cursor-pointer leading-tight text-center whitespace-nowrap"
              >
                <span>🦊 去星狐特訓室破解迷思</span>
              </button>

              <button
                id="btn-portal-atlas"
                data-testid="btn-portal-atlas"
                data-atlas-id={portalTarget.recommendedAtlasId}
                type="button"
                onClick={() => onNavigateAtlas(portalTarget.recommendedAtlasId)}
                className="touch-target min-w-[48px] min-h-[48px] xl:min-h-[52px] px-2 xl:px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white border-2 border-emerald-800 text-[11px] xl:text-sm font-black flex items-center justify-center gap-1 cursor-pointer leading-tight text-center whitespace-nowrap"
              >
                <span>🗺️ 去圖像圖鑑快看 1 分鐘</span>
              </button>

              <button
                id="btn-portal-unit"
                data-testid="btn-portal-unit"
                data-unit-id={portalTarget.unitId}
                type="button"
                onClick={() => onNavigateUnit(portalTarget.unitId)}
                className="touch-target min-w-[48px] min-h-[48px] xl:min-h-[52px] px-2 xl:px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 border-2 border-amber-700 text-[11px] xl:text-sm font-black flex items-center justify-center gap-1 cursor-pointer leading-tight text-center whitespace-nowrap"
              >
                <span>🎯 回對應單元再練一次</span>
              </button>
            </div>
          </div>

          {/* 底部雙操作鈕 */}
          <div className="flex items-center justify-between gap-2.5 shrink-0">
            <button
              id="btn-diagnosis-bottom-hub"
              data-testid="btn-diagnosis-bottom-hub"
              type="button"
              onClick={onBackToHub}
              className="touch-target min-w-[48px] min-h-[48px] px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 text-xs xl:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>📋 回五科模擬考大廳</span>
            </button>

            <button
              id="btn-diagnosis-bottom-retake"
              data-testid="btn-diagnosis-bottom-retake"
              type="button"
              onClick={onRetakeNewPaper}
              className="pit-btn touch-target min-w-[48px] min-h-[48px] px-5 xl:px-6 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white border-2 border-indigo-800 shadow-[0_3px_0_#312e81] text-xs xl:text-base font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>🔄 再考一份新模擬卷</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
