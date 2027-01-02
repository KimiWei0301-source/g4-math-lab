import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  RefreshCw,
} from 'lucide-react';
import { DEFAULT_SEMESTER_ID } from '../../core/semesterPacks';
import { ThinkingRichText } from '../thinking/ThinkingRichText';
import type { ThinkingTextSegment } from '../thinking/thinkingGamesEngine';
import { StarFoxAvatar, type StarFoxMood } from './StarFoxAvatar';
import {
  evaluateStep1Choice,
  evaluateStep2Choice,
  getFeynmanLessonsBySemester,
  shuffleFeynmanOptions,
  type FeynmanLessonId,
  type FeynmanLessonSpec,
  type FeynmanRngFn,
} from './feynmanEngine';

export interface FeynmanAudioSlotOptions {
  text: string;
  testId: string;
  variant?: 'icon' | 'pill';
  label?: string;
  tone?: 'indigo' | 'amber' | 'light' | 'emerald';
  rate?: number;
}

export interface FeynmanStageProps {
  lesson: FeynmanLessonSpec;
  isTaught: boolean;
  isParentStamped: boolean;
  onBackToHub: () => void;
  onNextLesson: () => void;
  onMarkTaught: (lessonId: FeynmanLessonId) => void;
  onMarkParentStamped: (lessonId: FeynmanLessonId) => void;
  /** 僅英語 3 題由白名單轉接層注入頂部語速鍵；數／自／社嚴格傳入 undefined */
  renderHeaderAudio?: (theme: string) => React.ReactNode;
  /** 僅英語 3 題由白名單轉接層注入手動發音鍵；數／自／社嚴格傳入 undefined */
  renderAudioSlot?: (options: FeynmanAudioSlotOptions) => React.ReactNode;
  /** 供單元測試注入可控隨機源 */
  rng?: FeynmanRngFn;
}

type StageStep = 1 | 2 | 3;

interface FeedbackBanner {
  tone: 'amber' | 'emerald' | 'sky';
  text: string;
  segments?: readonly ThinkingTextSegment[];
  nonce: number;
}

const OPTION_LETTERS = ['A', 'B', 'C'] as const;

const SUBJECT_HEADER_BADGE: Record<FeynmanLessonSpec['subject'], string> = {
  math: 'bg-amber-400 text-slate-950',
  science: 'bg-teal-400 text-slate-950',
  social: 'bg-orange-400 text-slate-950',
  english: 'bg-indigo-400 text-slate-950',
  mandarin: 'bg-emerald-400 text-slate-950',
};

/**
 * 【星狐小老師：費曼特訓室】單題 3 步互動舞台（#/feynman/<lessonId>）：
 * - Step 1：抓出星狐想歪的那 1 句（洗牌、選錯保留原選取、不公布答案、立即顯示琥珀提示、零紅叉）
 * - Step 2：為什麼卡 3 選 1（洗牌、選錯給針對性提示、選對切 aha 並寫入 taught: true）
 * - Step 3：親子 30 秒口說任務卡（免打字、可展開爸媽聽講檢核點、蓋小老師章切 cheer 與教下一題）
 * - 所有英語發音插槽置於選項 <button> 的兄弟節點，嚴格零巢狀 <button>
 */
export const FeynmanStage: React.FC<FeynmanStageProps> = ({
  lesson,
  isTaught,
  isParentStamped,
  onBackToHub,
  onNextLesson,
  onMarkTaught,
  onMarkParentStamped,
  renderHeaderAudio,
  renderAudioSlot,
  rng,
}) => {
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [step, setStep] = useState<StageStep>(1);

  const [selectedStatementId, setSelectedStatementId] = useState<string | null>(null);
  const [step1Feedback, setStep1Feedback] = useState<FeedbackBanner | null>(null);
  const [step1FlaggedId, setStep1FlaggedId] = useState<string | null>(null);

  const [selectedReasonId, setSelectedReasonId] = useState<string | null>(null);
  const [step2Feedback, setStep2Feedback] = useState<FeedbackBanner | null>(null);
  const [step2FlaggedId, setStep2FlaggedId] = useState<string | null>(null);
  const [step2Solved, setStep2Solved] = useState(false);

  const [showParentCheck, setShowParentCheck] = useState(false);
  const [justStamped, setJustStamped] = useState(false);
  const [step3Notice, setStep3Notice] = useState<string | null>(null);

  const shuffledStatements = useMemo(() => {
    void shuffleSeed;
    return shuffleFeynmanOptions(lesson.statements, rng);
  }, [lesson.statements, rng, shuffleSeed]);

  const shuffledReasons = useMemo(() => {
    void shuffleSeed;
    return shuffleFeynmanOptions(lesson.reasons, rng);
  }, [lesson.reasons, rng, shuffleSeed]);

  const caughtMisconception = useMemo(
    () => lesson.statements.find((s) => s.isMisconception) ?? lesson.statements[0],
    [lesson.statements]
  );

  const stampedEffective = isParentStamped || justStamped;

  const foxMood: StarFoxMood = useMemo(() => {
    if (step === 3) {
      return stampedEffective ? 'cheer' : 'aha';
    }
    if (step === 2) {
      if (step2Solved) return 'aha';
      if (step2Feedback?.tone === 'amber') return 'thinking';
      return 'aha';
    }
    return step1Feedback?.tone === 'amber' ? 'thinking' : 'confused';
  }, [stampedEffective, step, step1Feedback, step2Feedback, step2Solved]);

  const foxStatusLabel =
    foxMood === 'cheer'
      ? '耶！小老師過關蓋章！'
      : foxMood === 'aha'
        ? step === 2 && !step2Solved
          ? '眼睛一亮・好奇追問'
          : '哇！我完全聽懂了！'
        : foxMood === 'thinking'
          ? '嗯…我再想一想！'
          : '新手學生・想歪中？';

  const foxSpeechLine = useMemo(() => {
    if (step === 1) {
      if (step1Feedback?.tone === 'amber') {
        return '咦？那句好像本來就對耶！小老師再幫我檢查另外兩句看看！';
      }
      return lesson.foxIntroLine;
    }
    if (step === 2) {
      if (step2Solved) {
        return '噢～原來如此！小老師講得好清楚，快把這題也講給爸媽聽吧！';
      }
      if (step2Feedback?.tone === 'amber') {
        return '嗯…聽起來還差一點點，換一張「為什麼卡」說服我看看！';
      }
      return '原來那句想歪了！可是小老師，為什麼會這樣呢？';
    }
    if (stampedEffective) {
      return '太厲害了！連爸媽都點頭稱讚，給你一枚閃亮小老師章！';
    }
    return '現在換你轉頭當大講師，用自己的話在 30 秒內講給爸媽聽喔！';
  }, [lesson.foxIntroLine, stampedEffective, step, step1Feedback, step2Feedback, step2Solved]);

  const handleSelectStatement = (statementId: string) => {
    setSelectedStatementId(statementId);
    setStep1FlaggedId(null);
  };

  const handleSubmitStep1 = () => {
    const result = evaluateStep1Choice(lesson, selectedStatementId);
    if (!result.passed) {
      setStep1FlaggedId(result.reasonKey === 'wrong_statement' ? selectedStatementId : null);
      setStep1Feedback((prev) => ({
        tone: 'amber',
        text: result.hintText,
        segments: result.hintSegments,
        nonce: (prev?.nonce ?? 0) + 1,
      }));
      return;
    }
    setStep1Feedback(null);
    setStep1FlaggedId(null);
    setStep(2);
  };

  const handleSelectReason = (reasonId: string) => {
    if (step2Solved) return;
    setSelectedReasonId(reasonId);
    setStep2FlaggedId(null);
  };

  const handleSubmitStep2 = () => {
    if (step2Solved) {
      setStep(3);
      return;
    }
    const result = evaluateStep2Choice(lesson, selectedReasonId);
    if (!result.passed) {
      setStep2FlaggedId(result.reasonKey === 'wrong_reason' ? selectedReasonId : null);
      setStep2Feedback((prev) => ({
        tone: 'amber',
        text: result.hintText,
        segments: result.hintSegments,
        nonce: (prev?.nonce ?? 0) + 1,
      }));
      return;
    }
    setStep2FlaggedId(null);
    setStep2Solved(true);
    setStep2Feedback((prev) => ({
      tone: 'emerald',
      text: result.summaryText,
      segments: result.summarySegments,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
    onMarkTaught(lesson.id);
  };

  const handleStampParent = () => {
    if (stampedEffective) {
      setStep3Notice('這題已經蓋好閃亮小老師章囉！再多講一次給家人聽也很讚！');
      return;
    }
    setJustStamped(true);
    setStep3Notice('蓋章成功！已完成親子 30 秒口說任務，星狐為你揮旗歡呼！');
    onMarkParentStamped(lesson.id);
  };

  const handleReplay = () => {
    setShuffleSeed((s) => s + 1);
    setStep(1);
    setSelectedStatementId(null);
    setStep1Feedback(null);
    setStep1FlaggedId(null);
    setSelectedReasonId(null);
    setStep2Feedback(null);
    setStep2FlaggedId(null);
    setStep2Solved(false);
    setShowParentCheck(false);
    setStep3Notice(null);
  };

  const hasFractionInLesson = Boolean(lesson.titleSegments);

  return (
    <div
      data-testid="feynman-stage"
      data-lesson-id={lesson.id}
      data-step={step}
      data-step2-solved={step2Solved ? 'true' : 'false'}
      data-parent-stamped={stampedEffective ? 'true' : 'false'}
      className="min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden flex flex-col bg-gradient-to-b from-sky-50 via-slate-100 to-indigo-50/70 select-none"
    >
      {/* 頂部導覽列 */}
      <header className="h-[62px] xl:h-[68px] shrink-0 bg-slate-900 text-white px-3.5 lg:px-6 flex items-center justify-between gap-2.5 border-b-2 border-sky-500/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            id="btn-feynman-back-hub"
            data-testid="btn-feynman-back-hub"
            type="button"
            onClick={onBackToHub}
            className="touch-target min-w-[48px] min-h-[48px] px-3 xl:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs xl:text-base font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 xl:w-5 xl:h-5" aria-hidden="true" />
            <span>特訓室大廳</span>
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`text-[11px] xl:text-xs font-black px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 ${SUBJECT_HEADER_BADGE[lesson.subject]}`}
            >
              {lesson.subjectLabel}・{lesson.unitTag}
            </span>
            <h1 className="text-sm xl:text-xl font-black leading-tight truncate">
              <ThinkingRichText
                text={lesson.title}
                segments={lesson.titleSegments}
                fractionSize="sm"
                fractionTone="light"
              />
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* 3 步進度膠囊 */}
          <ol
            aria-label="費曼教學三步驟"
            className="hidden md:flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-xl p-1"
          >
            {[
              { num: 1 as const, label: '1 抓迷思' },
              { num: 2 as const, label: '2 為什麼' },
              { num: 3 as const, label: '3 講給爸媽' },
            ].map((item) => {
              const isCurrent = step === item.num;
              const isDone =
                step > item.num ||
                (item.num === 2 && step2Solved) ||
                (item.num === 3 && stampedEffective);
              return (
                <li
                  key={item.num}
                  data-testid={`feynman-stepper-${item.num}`}
                  data-state={isCurrent ? 'active' : isDone ? 'done' : 'upcoming'}
                  className={`px-2.5 py-1 rounded-lg text-[11px] xl:text-xs font-black whitespace-nowrap ${
                    isCurrent
                      ? 'bg-sky-400 text-slate-950'
                      : isDone
                        ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50'
                        : 'text-slate-400'
                  }`}
                >
                  {item.label}
                </li>
              );
            })}
          </ol>

          {/* 英語 3 題專屬頂部語速切換鍵（非英語題為 undefined） */}
          {renderHeaderAudio ? renderHeaderAudio(lesson.theme) : null}
        </div>
      </header>

      {/* 主舞台：左星狐角色卡 ＋ 右 3 步費曼教學卡 */}
      <main className="flex-1 min-h-0 max-w-[1360px] w-full mx-auto px-3.5 lg:px-6 py-2.5 xl:py-4 grid grid-cols-1 lg:grid-cols-[265px_1fr] xl:grid-cols-[310px_1fr] gap-3 xl:gap-5">
        {/* 左欄：星狐精靈角色面板 */}
        <aside className="bg-gradient-to-b from-sky-100 via-white to-indigo-100/80 rounded-3xl border-2 border-sky-300 shadow-sm p-3.5 xl:p-5 flex flex-row lg:flex-col items-center justify-between gap-2.5 xl:gap-3.5 min-h-0">
          <div className="flex lg:flex-col items-center gap-2.5 xl:gap-3 w-full">
            <div className="hidden lg:flex items-center justify-between w-full text-xs xl:text-sm font-black text-slate-600 tabular-nums-mono">
              <span>
                第 {lesson.order} ∕{' '}
                {getFeynmanLessonsBySemester(lesson.semesterId ?? DEFAULT_SEMESTER_ID).length} 題
              </span>
              <span className="text-sky-800">星狐精靈</span>
            </div>

            <StarFoxAvatar
              mood={foxMood}
              className="w-24 h-24 lg:w-40 lg:h-40 xl:w-48 xl:h-48"
              testId="starfox-stage-avatar"
            />

            <div className="flex flex-col items-start lg:items-center gap-1.5 min-w-0 flex-1 lg:w-full">
              <span
                data-testid="starfox-mood-label"
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs xl:text-sm font-black border whitespace-nowrap ${
                  foxMood === 'cheer'
                    ? 'bg-amber-200 text-amber-950 border-amber-500'
                    : foxMood === 'aha'
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                      : foxMood === 'thinking'
                        ? 'bg-amber-100 text-amber-950 border-amber-400'
                        : 'bg-sky-200 text-sky-950 border-sky-400'
                }`}
              >
                {foxStatusLabel}
              </span>

              <div
                data-testid="starfox-speech-bubble"
                className="relative w-full bg-white rounded-2xl border-2 border-sky-300 px-3.5 py-2.5 xl:px-4 xl:py-3 text-sm xl:text-base font-bold text-slate-800 leading-relaxed shadow-xs"
              >
                「{foxSpeechLine}」
              </div>
            </div>
          </div>

          <div className="hidden lg:flex flex-col gap-2 w-full pt-2 border-t border-sky-200/90 shrink-0">
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              <span
                className={`text-xs font-black px-2.5 py-1 rounded-full border ${
                  isTaught || step2Solved
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                    : 'bg-white text-slate-500 border-slate-200'
                }`}
              >
                {isTaught || step2Solved ? '✨ 已教懂星狐' : '✨ 尚未教懂'}
              </span>
              <span
                className={`text-xs font-black px-2.5 py-1 rounded-full border ${
                  stampedEffective
                    ? 'bg-amber-200 text-amber-950 border-amber-500'
                    : 'bg-white text-slate-500 border-slate-200'
                }`}
              >
                {stampedEffective ? '🏅 口說已蓋章' : '🏅 待蓋口說章'}
              </span>
            </div>

            <button
              id="btn-feynman-replay"
              data-testid="btn-feynman-replay"
              type="button"
              onClick={handleReplay}
              className="touch-target min-w-[48px] min-h-[48px] w-full px-3 py-2 rounded-xl bg-white hover:bg-sky-50 border-2 border-slate-300 text-slate-700 text-xs xl:text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>洗牌重新教一次</span>
            </button>
          </div>
        </aside>

        {/* 右欄：3 步費曼互動卡 */}
        <section className="bg-white rounded-3xl border-2 border-slate-300 shadow-sm px-4 lg:px-6 xl:px-8 py-3.5 xl:py-5 flex flex-col justify-between gap-2.5 xl:gap-4 min-h-0 overflow-hidden">
          {/* ==================== STEP 1：抓迷思 ==================== */}
          {step === 1 && (
            <>
              <div className="space-y-1.5 shrink-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-sky-950 border border-sky-300 text-xs xl:text-sm font-black">
                    <span>Step 1｜🔍 幫星狐抓出想歪的話</span>
                  </span>

                  {isTaught && (
                    <button
                      id="btn-feynman-jump-step3"
                      data-testid="btn-feynman-jump-step3"
                      type="button"
                      onClick={() => setStep(3)}
                      className="touch-target min-w-[48px] min-h-[48px] px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border-2 border-amber-400 text-amber-950 text-xs xl:text-sm font-black cursor-pointer whitespace-nowrap"
                    >
                      {stampedEffective ? '查看口說任務卡 ➔' : '直接去補蓋口說章 ➔'}
                    </button>
                  )}
                </div>

                <h2 className="text-base xl:text-xl font-black text-slate-950 leading-snug">
                  <ThinkingRichText
                    text={lesson.scenarioPrompt}
                    segments={lesson.scenarioSegments}
                    fractionSize="sm"
                  />
                </h2>
                <p className="text-xs xl:text-sm font-bold text-slate-600">
                  下面 3 句中<strong>恰有 1 句藏著迷思</strong>，點選你想提醒星狐的那一句，再按下確認！
                </p>
              </div>

              {/* 3 句洗牌選項（英語發音按鈕採兄弟並排，嚴格零巢狀 button） */}
              <div
                data-testid="feynman-step1-options"
                className="flex flex-col justify-center gap-2.5 xl:gap-3.5 flex-1 min-h-0"
              >
                {shuffledStatements.map((opt, idx) => {
                  const isSelected = selectedStatementId === opt.id;
                  const isFlagged = step1FlaggedId === opt.id;
                  return (
                    <div
                      key={opt.id}
                      className="flex items-center gap-2 w-full min-w-0"
                    >
                      <button
                        id={`btn-feynman-stmt-${opt.id}`}
                        data-testid={`feynman-stmt-${opt.id}`}
                        data-option-index={idx}
                        data-is-misconception={opt.isMisconception ? 'true' : 'false'}
                        data-flagged={isFlagged ? 'true' : 'false'}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectStatement(opt.id)}
                        className={`touch-target min-w-[48px] min-h-[68px] xl:min-h-[82px] flex-1 rounded-2xl border-2 px-3.5 xl:px-5 py-2.5 xl:py-3.5 text-left flex items-center gap-3 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                          isFlagged
                            ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950'
                            : isSelected
                              ? 'bg-sky-50 border-sky-600 ring-2 ring-sky-300 text-slate-950'
                              : 'bg-slate-50/90 hover:bg-sky-50/50 border-slate-300 text-slate-900'
                        }`}
                      >
                        <span
                          className={`w-9 h-9 xl:w-10 xl:h-10 rounded-xl font-black text-sm xl:text-base flex items-center justify-center shrink-0 ${
                            isFlagged
                              ? 'bg-amber-500 text-slate-950'
                              : isSelected
                                ? 'bg-sky-600 text-white'
                                : 'bg-white border-2 border-slate-300 text-slate-700'
                          }`}
                        >
                          {OPTION_LETTERS[idx]}
                        </span>
                        <span
                          className={`font-extrabold min-w-0 ${
                            hasFractionInLesson
                              ? 'text-[15px] xl:text-[18px] leading-[1.45]'
                              : 'text-[16px] xl:text-[19px] leading-relaxed'
                          }`}
                        >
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
                            testId: `feynman-stmt-audio-${opt.id}`,
                            variant: 'icon',
                            tone: 'indigo',
                          })
                        : null}
                    </div>
                  );
                })}
              </div>

              {/* 統一答錯回饋區 ＋ 確認按鈕（預設不劇透提示） */}
              <div className="space-y-2 shrink-0">
                {step1Feedback ? (
                  <div
                    key={step1Feedback.nonce}
                    role="status"
                    aria-live="polite"
                    data-testid="feynman-step1-feedback"
                    className="rounded-2xl border-2 border-amber-400 bg-amber-50 px-4 py-2.5 text-sm xl:text-base font-extrabold text-amber-950 flex items-start gap-2.5 leading-snug"
                  >
                    <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      <ThinkingRichText
                        text={step1Feedback.text}
                        segments={step1Feedback.segments}
                        fractionSize="sm"
                        fractionTone="amber"
                      />
                    </span>
                  </div>
                ) : (
                  <div
                    data-testid="feynman-step1-placeholder"
                    className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2 text-xs xl:text-sm font-bold text-slate-500"
                  >
                    細讀 3 句筆記，選出你覺得想歪的那 1 句吧！答錯不扣分，星狐會給你小線索。
                  </div>
                )}

                <div className="flex items-center justify-end gap-3">
                  <button
                    id="btn-feynman-step1-submit"
                    data-testid="btn-feynman-step1-submit"
                    type="button"
                    onClick={handleSubmitStep1}
                    className="pit-btn min-w-[48px] min-h-[52px] xl:min-h-[56px] px-6 xl:px-8 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white border-2 border-sky-800 shadow-[0_3px_0_#075985] text-base xl:text-lg font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>抓出這句迷思！</span>
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ==================== STEP 2：為什麼卡 ==================== */}
          {step === 2 && (
            <>
              <div className="space-y-1.5 shrink-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-950 border border-indigo-300 text-xs xl:text-sm font-black">
                    <span>Step 2｜💡 換你當小老師！「為什麼會這樣呢？」</span>
                  </span>
                </div>

                {/* 剛抓出的迷思回顧條 */}
                <div className="rounded-2xl bg-amber-50/90 border border-amber-300 px-3.5 py-2 text-xs xl:text-sm font-bold text-amber-950 leading-snug">
                  <span className="font-black text-amber-800">已抓出的迷思：</span>
                  「
                  <ThinkingRichText
                    text={caughtMisconception.text}
                    segments={caughtMisconception.segments}
                    fractionSize="sm"
                    fractionTone="amber"
                  />
                  」
                </div>

                <h2 className="text-base xl:text-xl font-black text-slate-950 leading-snug">
                  原來那句想歪了！可是小老師，<strong>為什麼會這樣呢？</strong>
                </h2>
              </div>

              {/* 3 張洗牌理由卡 */}
              <div
                data-testid="feynman-step2-options"
                className="flex flex-col justify-center gap-2.5 xl:gap-3 flex-1 min-h-0"
              >
                {shuffledReasons.map((opt, idx) => {
                  const isSelected = selectedReasonId === opt.id;
                  const isFlagged = step2FlaggedId === opt.id;
                  const isCorrectShown = step2Solved && opt.isCorrect;
                  return (
                    <div
                      key={opt.id}
                      className="flex items-center gap-2 w-full min-w-0"
                    >
                      <button
                        id={`btn-feynman-reason-${opt.id}`}
                        data-testid={`feynman-reason-${opt.id}`}
                        data-option-index={idx}
                        data-is-correct={opt.isCorrect ? 'true' : 'false'}
                        data-flagged={isFlagged ? 'true' : 'false'}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectReason(opt.id)}
                        className={`touch-target min-w-[48px] min-h-[64px] xl:min-h-[78px] flex-1 rounded-2xl border-2 px-3.5 xl:px-5 py-2 xl:py-3 text-left flex items-center gap-3 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                          isCorrectShown
                            ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-300 text-slate-950'
                            : isFlagged
                              ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950'
                              : isSelected
                                ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-300 text-slate-950'
                                : step2Solved
                                  ? 'bg-slate-50 border-slate-200 text-slate-400'
                                  : 'bg-slate-50/90 hover:bg-indigo-50/50 border-slate-300 text-slate-900'
                        }`}
                      >
                        <span
                          className={`w-9 h-9 xl:w-10 xl:h-10 rounded-xl font-black text-sm xl:text-base flex items-center justify-center shrink-0 ${
                            isCorrectShown
                              ? 'bg-emerald-600 text-white'
                              : isFlagged
                                ? 'bg-amber-500 text-slate-950'
                                : isSelected
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-white border-2 border-slate-300 text-slate-700'
                          }`}
                        >
                          {isCorrectShown ? (
                            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                          ) : (
                            OPTION_LETTERS[idx]
                          )}
                        </span>
                        <span
                          className={`font-extrabold min-w-0 ${
                            hasFractionInLesson
                              ? 'text-[14.5px] xl:text-[17.5px] leading-[1.42]'
                              : 'text-[15.5px] xl:text-[18.5px] leading-snug'
                          }`}
                        >
                          <ThinkingRichText
                            text={opt.text}
                            segments={opt.segments}
                            fractionSize="sm"
                            fractionTone={isCorrectShown ? 'emerald' : 'default'}
                          />
                        </span>
                      </button>

                      {renderAudioSlot && opt.audioPhrase
                        ? renderAudioSlot({
                            text: opt.audioPhrase,
                            testId: `feynman-reason-audio-${opt.id}`,
                            variant: 'icon',
                            tone: isCorrectShown ? 'emerald' : 'indigo',
                          })
                        : null}
                    </div>
                  );
                })}
              </div>

              {/* 回饋區 ＋ 按鈕 */}
              <div className="space-y-2 shrink-0">
                {step2Solved ? (
                  <div
                    role="status"
                    aria-live="polite"
                    data-testid="feynman-step2-summary"
                    className="rounded-2xl border-2 border-emerald-500 bg-emerald-50 px-4 py-2.5 text-emerald-950 space-y-0.5"
                  >
                    <div className="text-sm xl:text-base font-black flex items-center gap-1.5 text-emerald-800">
                      <span>✨ 你的理由和老師的理由一樣嗎？</span>
                    </div>
                    <p className="text-sm xl:text-base font-extrabold leading-snug">
                      <ThinkingRichText
                        text={lesson.teacherSummary}
                        segments={lesson.teacherSummarySegments}
                        fractionSize="sm"
                        fractionTone="emerald"
                      />
                    </p>
                  </div>
                ) : step2Feedback ? (
                  <div
                    key={step2Feedback.nonce}
                    role="status"
                    aria-live="polite"
                    data-testid="feynman-step2-feedback"
                    className="rounded-2xl border-2 border-amber-400 bg-amber-50 px-4 py-2.5 text-sm xl:text-base font-extrabold text-amber-950 flex items-start gap-2.5 leading-snug"
                  >
                    <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      <ThinkingRichText
                        text={step2Feedback.text}
                        segments={step2Feedback.segments}
                        fractionSize="sm"
                        fractionTone="amber"
                      />
                    </span>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2 text-xs xl:text-sm font-bold text-slate-500">
                    挑出最講得出「生活比喻與因果」的 1 張理由卡，幫星狐打通觀念！
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  {!step2Solved ? (
                    <button
                      id="btn-feynman-back-step1"
                      type="button"
                      onClick={() => setStep(1)}
                      className="touch-target min-w-[48px] min-h-[52px] px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-700 text-sm xl:text-base font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>回看筆記</span>
                    </button>
                  ) : (
                    <span className="text-xs xl:text-sm font-black text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>已自動標記為「已教懂」</span>
                    </span>
                  )}

                  <button
                    id="btn-feynman-step2-submit"
                    data-testid="btn-feynman-step2-submit"
                    type="button"
                    onClick={handleSubmitStep2}
                    className={`pit-btn min-w-[48px] min-h-[52px] xl:min-h-[56px] px-6 xl:px-8 py-2.5 rounded-2xl text-white border-2 text-base xl:text-lg font-black inline-flex items-center justify-center gap-2 cursor-pointer ${
                      step2Solved
                        ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-800 shadow-[0_3px_0_#065f46]'
                        : 'bg-indigo-600 hover:bg-indigo-500 border-indigo-800 shadow-[0_3px_0_#3730a3]'
                    }`}
                  >
                    <span>{step2Solved ? '🎤 進入 30 秒口說任務卡' : '這樣教給星狐聽！'}</span>
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ==================== STEP 3：親子 30 秒口說任務卡 ==================== */}
          {step === 3 && (
            <>
              <div className="space-y-1.5 shrink-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-400 text-xs xl:text-sm font-black">
                    <span>Step 3｜🎤 親子 30 秒口說任務卡（免打字）</span>
                  </span>
                  <span className="text-xs xl:text-sm font-black text-emerald-700">
                    ✨ 已教懂星狐！
                  </span>
                </div>

                <h2 className="text-xl xl:text-2xl font-black text-slate-950 leading-snug">
                  🎤 小老師出任務：轉頭講給爸媽聽！
                </h2>
              </div>

              {/* 核心任務卡片 ＋ 可展開爸媽檢核點 */}
              <div className="flex-1 min-h-0 flex flex-col justify-center gap-3 xl:gap-4">
                <div
                  data-testid="feynman-speaking-mission-card"
                  className="rounded-3xl border-2 border-amber-400 bg-gradient-to-br from-amber-50 via-white to-sky-50 px-5 xl:px-7 py-4 xl:py-6 space-y-3 shadow-xs"
                >
                  <div className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black text-amber-900 bg-amber-200/80 px-3 py-1 rounded-full">
                    <span>計時約 30 秒・不看螢幕用自己的話講</span>
                  </div>
                  <p className="text-lg xl:text-2xl font-black text-slate-950 leading-relaxed">
                    <ThinkingRichText
                      text={lesson.speakingMission}
                      segments={lesson.speakingMissionSegments}
                      fractionSize="md"
                    />
                  </p>

                  {/* 僅英語 3 題提供純英文手動試聽小卡 */}
                  {renderAudioSlot && lesson.englishChips && lesson.englishChips.length > 0 && (
                    <div
                      data-testid="feynman-english-chips"
                      className="flex items-center gap-2 flex-wrap pt-2 border-t border-amber-200/90"
                    >
                      <span className="text-xs xl:text-sm font-black text-indigo-900">
                        開口前先聽英文：
                      </span>
                      {lesson.englishChips.map((chip) => (
                        <React.Fragment key={chip.id}>
                          {renderAudioSlot({
                            text: chip.audioPhrase,
                            testId: `feynman-chip-audio-${chip.id}`,
                            variant: 'pill',
                            label: chip.label,
                            tone: 'indigo',
                            rate: chip.rate,
                          })}
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </div>

                {/* 可展開折疊條：爸媽聽講檢核點（1 句關鍵詞） */}
                <div className="rounded-2xl border-2 border-slate-300 bg-slate-50 overflow-hidden shrink-0">
                  <button
                    id="btn-feynman-toggle-parent-check"
                    data-testid="btn-feynman-toggle-parent-check"
                    type="button"
                    aria-expanded={showParentCheck}
                    onClick={() => setShowParentCheck((open) => !open)}
                    className="touch-target min-w-[48px] min-h-[52px] w-full px-4 xl:px-5 py-2.5 flex items-center justify-between gap-2 text-left font-black text-sm xl:text-base text-slate-900 hover:bg-slate-100 cursor-pointer"
                  >
                    <span>👀 爸媽聽講檢核點（1 句關鍵詞）</span>
                    {showParentCheck ? (
                      <ChevronUp className="w-5 h-5 text-slate-600 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-600 shrink-0" aria-hidden="true" />
                    )}
                  </button>

                  {showParentCheck && (
                    <div
                      data-testid="feynman-parent-check-content"
                      className="px-4 xl:px-5 pb-3.5 pt-2 bg-white border-t border-slate-200 space-y-2"
                    >
                      <p className="text-sm xl:text-base font-extrabold text-slate-800 leading-snug">
                        <ThinkingRichText
                          text={lesson.parentCheckPoint}
                          segments={lesson.parentCheckSegments}
                          fractionSize="sm"
                          fractionTone="emerald"
                        />
                      </p>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {lesson.parentCheckKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="text-xs xl:text-sm font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300"
                          >
                            #{kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 底部慶祝提示 ＋ 兩顆明確大按鈕 */}
              <div className="space-y-2 shrink-0">
                {step3Notice && (
                  <div
                    role="status"
                    aria-live="polite"
                    data-testid="feynman-step3-notice"
                    className="rounded-2xl border-2 border-amber-400 bg-amber-100/90 px-4 py-2 text-sm xl:text-base font-black text-amber-950 flex items-center gap-2"
                  >
                    <Award className="w-5 h-5 text-amber-700 shrink-0" aria-hidden="true" />
                    <span>{step3Notice}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 xl:gap-3.5">
                  <button
                    id="btn-feynman-stamp-parent"
                    data-testid="btn-feynman-stamp-parent"
                    type="button"
                    onClick={handleStampParent}
                    className={`pit-btn min-w-[48px] min-h-[54px] xl:min-h-[60px] px-5 py-3 rounded-2xl border-2 text-base xl:text-lg font-black inline-flex items-center justify-center gap-2 cursor-pointer ${
                      stampedEffective
                        ? 'bg-amber-300 hover:bg-amber-200 text-slate-950 border-amber-600 shadow-[0_3px_0_#b45309]'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-700 shadow-[0_3px_0_#b45309]'
                    }`}
                  >
                    <span>
                      {stampedEffective ? '🏅 已蓋好小老師章！' : '🏅 我講懂了！蓋小老師章'}
                    </span>
                  </button>

                  <button
                    id="btn-feynman-next-lesson"
                    data-testid="btn-feynman-next-lesson"
                    type="button"
                    onClick={onNextLesson}
                    className="pit-btn min-w-[48px] min-h-[54px] xl:min-h-[60px] px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white border-2 border-slate-950 shadow-[0_3px_0_#020617] text-base xl:text-lg font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>➡️ 教下一題</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
};
