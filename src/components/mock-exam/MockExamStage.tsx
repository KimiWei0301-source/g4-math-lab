import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
} from 'lucide-react';
import type { VisualAtlasId } from '../atlas/visualAtlasEngine';
import type { FeynmanLessonId } from '../feynman/feynmanEngine';
import { ThinkingRichText } from '../thinking/ThinkingRichText';
import {
  MockExamDiagnosis,
  type MockExamAudioSlotOptions,
} from './MockExamDiagnosis';
import {
  countAnsweredQuestions,
  drawMockExamPaper,
  findFirstUnansweredIndex,
  formatElapsedTime,
  getMockExamSubjectSpec,
  gradeMockExam,
  type MockExamPaper,
  type MockExamResult,
  type MockExamRngFn,
  type MockExamSubject,
} from './mockExamEngine';

export interface MockExamStageProps {
  subject: MockExamSubject;
  onBackToHub: () => void;
  onExamCompleted: (result: MockExamResult) => void;
  onNavigateFeynman: (lessonId: FeynmanLessonId) => void;
  onNavigateAtlas: (atlasId: VisualAtlasId) => void;
  onNavigateUnit: (unitId: string) => void;
  /** 僅英語卷由白名單轉接層注入頂部語速鍵；數／自／社／國嚴格傳入 undefined */
  renderHeaderAudio?: (theme: string) => React.ReactNode;
  /** 僅英語卷由白名單轉接層注入手動發音鍵；數／自／社／國嚴格傳入 undefined */
  renderAudioSlot?: (options: MockExamAudioSlotOptions) => React.ReactNode;
  /** 供單元測試注入可控隨機源 */
  rng?: MockExamRngFn;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const SUBJECT_HEADER_ACCENT: Record<MockExamSubject, string> = {
  math: 'border-amber-400/80',
  science: 'border-teal-400/80',
  social: 'border-orange-400/80',
  english: 'border-indigo-400/80',
  mandarin: 'border-emerald-400/80',
};

const SUBJECT_TITLE_PILL: Record<MockExamSubject, string> = {
  math: 'bg-amber-400 text-slate-950',
  science: 'bg-teal-400 text-slate-950',
  social: 'bg-orange-400 text-slate-950',
  english: 'bg-indigo-400 text-slate-950',
  mandarin: 'bg-emerald-400 text-slate-950',
};

/**
 * 【🏆 期末實戰模擬考】單科實戰考場（#/mock-exam/<subject>）：
 * - 階段一（作答中）：
 *   1. 嚴格隱藏所屬單元／課次名稱，真正檢驗看題辨型能力
 *   2. 溫和正向計時器（MM:SS，絕不用倒數紅字施壓）
 *   3. 頂部 8 顆題號導覽按鈕（>= 48×48px）自由切換修改答案，作答期間不洩漏對錯
 *   4. 交卷防護：仍有未作答時溫和引導跳至第一題未作答處
 *   5. 英語卷手動發音按鈕置於選項 <button> 兄弟節點，嚴格零巢狀 <button>
 * - 階段二（交卷後）：切換至 MockExamDiagnosis 單屏雙欄考後弱點診斷卡
 */
export const MockExamStage: React.FC<MockExamStageProps> = ({
  subject,
  onBackToHub,
  onExamCompleted,
  onNavigateFeynman,
  onNavigateAtlas,
  onNavigateUnit,
  renderHeaderAudio,
  renderAudioSlot,
  rng,
}) => {
  const spec = getMockExamSubjectSpec(subject);

  const [paper, setPaper] = useState<MockExamPaper>(() =>
    drawMockExamPaper(subject, { rng })
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [unansweredNotice, setUnansweredNotice] = useState<string | null>(null);
  const [result, setResult] = useState<MockExamResult | null>(null);

  // 溫和正向計時（僅在作答中計時，交卷後自動停止）
  useEffect(() => {
    if (result) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((sec) => sec + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [result]);

  const handleRetakeNewPaper = () => {
    const nextPaper = drawMockExamPaper(subject, { rng });
    setPaper(nextPaper);
    setCurrentIndex(0);
    setAnswers({});
    setElapsedSeconds(0);
    setUnansweredNotice(null);
    setResult(null);
  };

  if (result) {
    return (
      <MockExamDiagnosis
        result={result}
        onRetakeNewPaper={handleRetakeNewPaper}
        onBackToHub={onBackToHub}
        onNavigateFeynman={onNavigateFeynman}
        onNavigateAtlas={onNavigateAtlas}
        onNavigateUnit={onNavigateUnit}
        renderHeaderAudio={renderHeaderAudio}
        renderAudioSlot={renderAudioSlot}
      />
    );
  }

  const questions = paper.questions;
  const currentQuestion = questions[currentIndex] ?? questions[0];
  const answeredCount = countAnsweredQuestions(questions, answers);
  const totalQuestions = questions.length;
  const selectedOptionId = answers[currentQuestion.id] ?? null;
  const isLastQuestion = currentIndex === totalQuestions - 1;

  const handleSelectOption = (optionId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionId,
    }));
    setUnansweredNotice(null);
  };

  const handleJumpQuestion = (idx: number) => {
    setCurrentIndex(idx);
    setUnansweredNotice(null);
  };

  const handleSubmitExam = () => {
    const firstMissingIdx = findFirstUnansweredIndex(questions, answers);
    if (firstMissingIdx !== null) {
      const remainingCount = totalQuestions - answeredCount;
      setCurrentIndex(firstMissingIdx);
      setUnansweredNotice(
        `還有 ${remainingCount} 題還沒作答喔！已經幫你跳到第 ${firstMissingIdx + 1} 題，全部選完就能看專屬診斷卡！`
      );
      return;
    }

    const graded = gradeMockExam(questions, answers, {
      subject,
      elapsedSeconds,
    });
    setResult(graded);
    onExamCompleted(graded);
  };

  return (
    <div
      data-testid="mock-exam-stage"
      data-subject={subject}
      data-question-index={currentIndex}
      data-question-id={currentQuestion.id}
      className="min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden flex flex-col bg-gradient-to-b from-slate-100 via-white to-sky-50/60 select-none"
    >
      {/* 頂部考場導覽列：顯示「科目期末模擬考・第 X ∕ 8 題」與溫和正向計時，絕不顯示單元名稱 */}
      <header
        className={`h-[62px] xl:h-[68px] shrink-0 bg-slate-900 text-white px-3.5 lg:px-6 flex items-center justify-between gap-2.5 border-b-2 ${SUBJECT_HEADER_ACCENT[subject]}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            id="btn-mock-stage-back-hub"
            data-testid="btn-mock-stage-back-hub"
            type="button"
            onClick={onBackToHub}
            className="touch-target min-w-[48px] min-h-[48px] px-3 xl:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs xl:text-base font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
            <span>模擬考大廳</span>
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <span
              data-testid="mock-exam-header-title"
              className={`px-3 py-1 rounded-xl text-xs xl:text-base font-black whitespace-nowrap tabular-nums-mono ${SUBJECT_TITLE_PILL[subject]}`}
            >
              {spec.examTitle}・第 {currentIndex + 1} ∕ {totalQuestions} 題
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* 溫和正向計時器（零倒數紅字催促） */}
          <div
            data-testid="mock-exam-timer"
            className="bg-slate-800 border border-sky-400/55 rounded-xl px-3 xl:px-4 py-1.5 text-xs xl:text-base font-black text-sky-200 flex items-center gap-1.5 tabular-nums-mono whitespace-nowrap"
          >
            <span>⏱️ {formatElapsedTime(elapsedSeconds)}</span>
          </div>

          {/* 僅英語卷顯示頂部語速切換，數／自／社／國嚴格為 undefined */}
          {renderHeaderAudio ? renderHeaderAudio(spec.theme) : null}
        </div>
      </header>

      {/* 主作答區 */}
      <main className="flex-1 min-h-0 max-w-[1280px] w-full mx-auto px-3.5 lg:px-6 py-2.5 xl:py-4 flex flex-col gap-2.5 xl:gap-3.5">
        {/* 頂部 8 題號自由切換導覽條（每顆 >= 48×48px） */}
        <section
          aria-label="題號導覽與作答進度"
          data-testid="mock-exam-question-nav"
          className="bg-white rounded-2xl border-2 border-slate-200 px-3 xl:px-4 py-2 flex items-center justify-between gap-2.5 shrink-0"
        >
          <div className="flex items-center gap-1.5 xl:gap-2 flex-wrap">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = Boolean(answers[q.id]);
              const state = isCurrent ? 'current' : isAnswered ? 'answered' : 'unanswered';
              return (
                <button
                  key={q.id}
                  id={`btn-mock-qnav-${idx + 1}`}
                  data-testid={`mock-exam-qnav-${idx + 1}`}
                  data-state={state}
                  type="button"
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`第 ${idx + 1} 題（${
                    isCurrent ? '目前題目' : isAnswered ? '已作答' : '未作答'
                  }）`}
                  onClick={() => handleJumpQuestion(idx)}
                  className={`touch-target min-w-[48px] min-h-[48px] px-2.5 rounded-xl border-2 text-sm xl:text-base font-black tabular-nums-mono flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                    isCurrent
                      ? 'bg-slate-900 text-amber-300 border-slate-900 ring-2 ring-amber-300'
                      : isAnswered
                        ? 'bg-emerald-100 text-emerald-950 border-emerald-500 hover:bg-emerald-200'
                        : 'bg-slate-50 text-slate-600 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <span>{idx + 1}</span>
                  {isAnswered && !isCurrent && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="text-right shrink-0">
            <div
              data-testid="mock-exam-answered-count"
              className="text-xs xl:text-sm font-black text-slate-800 tabular-nums-mono whitespace-nowrap"
            >
              已作答 {answeredCount} ∕ {totalQuestions} 題
            </div>
            <div className="text-[11px] xl:text-xs font-bold text-slate-500 hidden md:block whitespace-nowrap">
              點題號可自由回頭檢查修改・交卷後揭曉解析
            </div>
          </div>
        </section>

        {/* 題目與四選一作答卡（作答中不揭露單元與對錯） */}
        <section
          data-testid="mock-exam-question-panel"
          className="flex-1 min-h-0 bg-white rounded-3xl border-2 border-slate-300 shadow-sm px-4 lg:px-7 xl:px-8 py-4 xl:py-6 flex flex-col justify-between gap-3 xl:gap-4 overflow-hidden"
        >
          {/* 題幹區 */}
          <div className="space-y-2 shrink-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span
                data-testid="mock-exam-q-badge"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-300 text-xs xl:text-sm font-black"
              >
                <span>第 {currentIndex + 1} 題・同科跨單元混題</span>
              </span>

              {/* 僅英語卷提供手動題幹發音按鈕（兄弟元素，零巢狀 button） */}
              {renderAudioSlot && currentQuestion.audioPhrase
                ? renderAudioSlot({
                    text: currentQuestion.audioPhrase,
                    testId: `mock-exam-prompt-audio-${currentQuestion.id}`,
                    variant: 'pill',
                    label: '聽英文發音',
                    tone: 'indigo',
                  })
                : null}
            </div>

            <h2
              data-testid="mock-exam-question-prompt"
              className="text-lg xl:text-2xl font-black text-slate-950 leading-relaxed"
            >
              <ThinkingRichText
                text={currentQuestion.prompt}
                segments={currentQuestion.promptSegments}
                fractionSize="md"
              />
            </h2>
          </div>

          {/* 四選一選項格（2×2 寬敞觸控卡；英語發音按鈕採兄弟並排，嚴格零巢狀 button） */}
          <div
            data-testid="mock-exam-options-grid"
            className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-2.5 xl:gap-4 content-center"
          >
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOptionId === opt.id;
              return (
                <div key={opt.id} className="flex items-center gap-2 min-w-0">
                  <button
                    id={`btn-mock-opt-${opt.id}`}
                    data-testid={`mock-exam-option-${opt.id}`}
                    data-option-index={idx}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectOption(opt.id)}
                    className={`touch-target min-w-[48px] min-h-[72px] xl:min-h-[88px] flex-1 h-full rounded-2xl border-2 px-3.5 xl:px-5 py-2.5 xl:py-3.5 text-left flex items-center gap-3 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                      isSelected
                        ? 'bg-sky-50 border-sky-600 ring-2 ring-sky-300 text-slate-950'
                        : 'bg-slate-50/90 hover:bg-sky-50/50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 xl:w-10 xl:h-10 rounded-xl font-black text-sm xl:text-base flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-sky-600 text-white'
                          : 'bg-white border-2 border-slate-300 text-slate-700'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-[15px] xl:text-[18px] font-extrabold leading-snug min-w-0">
                      <ThinkingRichText
                        text={opt.text}
                        segments={opt.segments}
                        fractionSize="sm"
                      />
                    </span>
                  </button>

                  {renderAudioSlot && opt.audioPhrase
                    ? renderAudioSlot({
                        text: opt.audioPhrase,
                        testId: `mock-exam-opt-audio-${opt.id}`,
                        variant: 'icon',
                        tone: 'indigo',
                      })
                    : null}
                </div>
              );
            })}
          </div>

          {/* 底部溫和提示條 ＋ 上一題／下一題／交卷看診斷 */}
          <div className="space-y-2 shrink-0">
            {unansweredNotice ? (
              <div
                role="status"
                aria-live="polite"
                data-testid="mock-exam-unanswered-notice"
                className="rounded-2xl border-2 border-amber-400 bg-amber-50 px-4 py-2 text-xs xl:text-sm font-black text-amber-950 flex items-center gap-2"
              >
                <Lightbulb className="w-4 h-4 xl:w-5 xl:h-5 text-amber-600 shrink-0" aria-hidden="true" />
                <span>{unansweredNotice}</span>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2 text-xs xl:text-sm font-bold text-slate-500">
                {selectedOptionId
                  ? '已記錄你的作答！可以按「下一題」繼續，或點上方題號隨時修改。'
                  : '先仔細讀完題目，選出最適合的答案；作答期間不急不趕、不扣分。'}
              </div>
            )}

            <div className="flex items-center justify-between gap-2.5">
              <button
                id="btn-mock-prev-question"
                data-testid="btn-mock-prev-question"
                type="button"
                disabled={currentIndex === 0}
                onClick={() => handleJumpQuestion(currentIndex - 1)}
                className="touch-target min-w-[48px] min-h-[52px] px-4 xl:px-5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed border-2 border-slate-300 text-slate-800 text-sm xl:text-base font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
                <span>上一題</span>
              </button>

              <div className="flex items-center gap-2.5">
                {!isLastQuestion && (
                  <button
                    id="btn-mock-next-question"
                    data-testid="btn-mock-next-question"
                    type="button"
                    onClick={() => handleJumpQuestion(currentIndex + 1)}
                    className="pit-btn touch-target min-w-[48px] min-h-[52px] px-5 xl:px-7 py-2 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white border-2 border-sky-800 shadow-[0_3px_0_#075985] text-sm xl:text-base font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>下一題</span>
                    <ArrowRight className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
                  </button>
                )}

                <button
                  id="btn-mock-submit-exam"
                  data-testid="btn-mock-submit-exam"
                  type="button"
                  onClick={handleSubmitExam}
                  className={`pit-btn touch-target min-w-[48px] min-h-[52px] px-5 xl:px-7 py-2 rounded-2xl border-2 text-sm xl:text-base font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    isLastQuestion || answeredCount === totalQuestions
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-800 shadow-[0_3px_0_#065f46]'
                      : 'bg-white hover:bg-amber-50 text-slate-800 border-slate-400 shadow-[0_2px_0_#94a3b8]'
                  }`}
                >
                  <span>📋 交卷看診斷</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
