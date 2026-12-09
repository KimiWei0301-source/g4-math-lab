import React from 'react';
import { Ban, Check, HelpCircle, MessageCircleQuestion, RotateCcw, Sparkles } from 'lucide-react';
import { ThinkingRichText } from './ThinkingRichText';
import type {
  QuestionAskerCandidate,
  QuestionAskerLogEntry,
  QuestionAskerPrompt,
  QuestionAskerQuestion,
  ThinkingAccentTheme,
} from './thinkingGamesEngine';

export interface CandidateRenderState {
  eliminated: boolean;
  picked: boolean;
  revealedWinner: boolean;
}

export interface QuestionAskerGameProps<TPayload> {
  question: QuestionAskerQuestion<TPayload>;
  askedLog: readonly QuestionAskerLogEntry[];
  eliminatedIds: ReadonlySet<string>;
  pickedCandidateId: string | null;
  solved: boolean;
  accentTheme?: ThinkingAccentTheme;
  idPrefix?: string;
  onAskQuestion: (promptId: string) => void;
  onToggleEliminate: (candidateId: string) => void;
  onPickCandidate: (candidateId: string) => void;
  renderCandidate: (
    candidate: QuestionAskerCandidate<TPayload>,
    state: CandidateRenderState
  ) => React.ReactNode;
  /** 選填：問題卡右側獨立操作鈕（以 sibling 排版，嚴禁巢狀 button） */
  renderPromptAction?: (
    prompt: QuestionAskerPrompt,
    idx: number,
    meta: { asked: boolean; answer?: boolean }
  ) => React.ReactNode;
  /** 選填：候選卡底部「選為真相」旁之獨立操作鈕（以 sibling 排版，嚴禁巢狀 button） */
  renderCandidateAction?: (
    candidate: QuestionAskerCandidate<TPayload>,
    state: CandidateRenderState,
    idx: number
  ) => React.ReactNode;
}

const ACCENT_STYLES: Record<
  ThinkingAccentTheme,
  {
    headerBg: string;
    headerBorder: string;
    badgeBg: string;
    pickActive: string;
    pickIdle: string;
    cardPicked: string;
    promptHover: string;
    askTag: string;
  }
> = {
  violet: {
    headerBg: 'bg-indigo-950 text-white',
    headerBorder: 'border-indigo-900',
    badgeBg: 'bg-violet-600 text-white',
    pickActive: 'bg-violet-600 text-white border-violet-700 shadow-[0_2px_0_#4c1d95]',
    pickIdle: 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400',
    cardPicked: 'bg-violet-50 border-violet-600 ring-2 ring-violet-300',
    promptHover: 'hover:bg-violet-50 hover:border-violet-400',
    askTag: 'bg-violet-600 text-white',
  },
  sky: {
    headerBg: 'bg-sky-950 text-white',
    headerBorder: 'border-sky-800',
    badgeBg: 'bg-sky-600 text-white',
    pickActive: 'bg-sky-600 text-white border-sky-700 shadow-[0_2px_0_#0369a1]',
    pickIdle: 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400',
    cardPicked: 'bg-sky-50 border-sky-600 ring-2 ring-sky-300',
    promptHover: 'hover:bg-sky-50 hover:border-sky-400',
    askTag: 'bg-sky-600 text-white',
  },
  cyan: {
    headerBg: 'bg-cyan-950 text-white',
    headerBorder: 'border-cyan-800',
    badgeBg: 'bg-cyan-700 text-white',
    pickActive: 'bg-cyan-700 text-white border-cyan-800 shadow-[0_2px_0_#164e63]',
    pickIdle: 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400',
    cardPicked: 'bg-cyan-50 border-cyan-600 ring-2 ring-cyan-300',
    promptHover: 'hover:bg-cyan-50 hover:border-cyan-400',
    askTag: 'bg-cyan-700 text-white',
  },
  emerald: {
    headerBg: 'bg-slate-900 text-white',
    headerBorder: 'border-emerald-700',
    badgeBg: 'bg-emerald-600 text-white',
    pickActive: 'bg-emerald-600 text-white border-emerald-700 shadow-[0_2px_0_#065f46]',
    pickIdle: 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400',
    cardPicked: 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-300',
    promptHover: 'hover:bg-emerald-50 hover:border-emerald-400',
    askTag: 'bg-emerald-700 text-white',
  },
  crimson: {
    headerBg: 'bg-slate-900 text-white',
    headerBorder: 'border-red-700',
    badgeBg: 'bg-red-600 text-white',
    pickActive: 'bg-red-600 text-white border-red-700 shadow-[0_2px_0_#991b1b]',
    pickIdle: 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400',
    cardPicked: 'bg-red-50 border-red-600 ring-2 ring-red-300',
    promptHover: 'hover:bg-red-50 hover:border-red-400',
    askTag: 'bg-red-600 text-white',
  },
  orange: {
    headerBg: 'bg-slate-900 text-white',
    headerBorder: 'border-orange-600',
    badgeBg: 'bg-orange-600 text-white',
    pickActive: 'bg-orange-600 text-white border-orange-700 shadow-[0_2px_0_#9a3412]',
    pickIdle: 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400',
    cardPicked: 'bg-orange-50 border-orange-600 ring-2 ring-orange-300',
    promptHover: 'hover:bg-orange-50 hover:border-orange-400',
    askTag: 'bg-orange-600 text-white',
  },
  teal: {
    headerBg: 'bg-teal-950 text-white',
    headerBorder: 'border-teal-800',
    badgeBg: 'bg-teal-600 text-white',
    pickActive: 'bg-teal-600 text-white border-teal-700 shadow-[0_2px_0_#115e59]',
    pickIdle: 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400',
    cardPicked: 'bg-teal-50 border-teal-600 ring-2 ring-teal-300',
    promptHover: 'hover:bg-teal-50 hover:border-teal-400',
    askTag: 'bg-teal-600 text-white',
  },
  amber: {
    headerBg: 'bg-amber-950 text-white',
    headerBorder: 'border-amber-800',
    badgeBg: 'bg-amber-700 text-white',
    pickActive: 'bg-amber-600 text-white border-amber-700 shadow-[0_2px_0_#92400e]',
    pickIdle: 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400',
    cardPicked: 'bg-amber-50 border-amber-600 ring-2 ring-amber-300',
    promptHover: 'hover:bg-amber-50 hover:border-amber-400',
    askTag: 'bg-amber-700 text-white',
  },
  indigo: {
    headerBg: 'bg-indigo-950 text-white',
    headerBorder: 'border-indigo-800',
    badgeBg: 'bg-indigo-600 text-white',
    pickActive: 'bg-indigo-600 text-white border-indigo-700 shadow-[0_2px_0_#3730a3]',
    pickIdle: 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400',
    cardPicked: 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-300',
    promptHover: 'hover:bg-indigo-50 hover:border-indigo-400',
    askTag: 'bg-indigo-600 text-white',
  },
  rose: {
    headerBg: 'bg-rose-950 text-white',
    headerBorder: 'border-rose-800',
    badgeBg: 'bg-rose-800 text-white',
    pickActive: 'bg-rose-800 text-white border-rose-900 shadow-[0_2px_0_#4c0519]',
    pickIdle: 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-400',
    cardPicked: 'bg-rose-50 border-rose-700 ring-2 ring-rose-300',
    promptHover: 'hover:bg-rose-50 hover:border-rose-400',
    askTag: 'bg-rose-800 text-white',
  },
};

/**
 * 跨科共用高階思維元件 A【換你當發問者：3 問猜真相】
 * - 電腦從 6 個候選物件中秘密選定 1 個目標，孩子擁有 3 次發問額度（4–5 張問題卡）
 * - 電腦僅回答「是／不是」，絕不自動幫孩子刪掉或灰化候選卡片
 * - 孩子親手點擊卡片做無紅叉灰化「標記排除」，並可隨時鎖定候選卡送出猜測
 */
export function QuestionAskerGame<TPayload>({
  question,
  askedLog,
  eliminatedIds,
  pickedCandidateId,
  solved,
  accentTheme = 'violet',
  idPrefix = 'qa',
  onAskQuestion,
  onToggleEliminate,
  onPickCandidate,
  renderCandidate,
  renderPromptAction,
  renderCandidateAction,
}: QuestionAskerGameProps<TPayload>): React.ReactElement {
  const theme = ACCENT_STYLES[accentTheme];
  const askedMap = new Map<string, { answer: boolean; order: number }>();
  askedLog.forEach((entry, idx) => {
    askedMap.set(entry.promptId, { answer: entry.answer, order: idx + 1 });
  });

  const remaining = Math.max(0, question.maxQuestions - askedLog.length);
  const canAskMore = !solved && remaining > 0;

  return (
    <div
      data-testid="qa-board"
      data-question-signature={question.signature}
      data-stage5-kind="question_asker"
      data-target-id={question.targetId}
      data-witness-ids={JSON.stringify(question.witnessQuestionIds)}
      className="w-full grid grid-cols-1 lg:grid-cols-12 gap-2.5 xl:gap-3 items-stretch"
    >
      {/* 左欄：6 張候選物件卡（3×2 格線，非巢狀雙 button 確保觸控 >= 48x48px） */}
      <section
        aria-label="6 張候選物件卡"
        className="lg:col-span-7 bg-white rounded-2xl border-2 border-slate-300 p-2.5 flex flex-col gap-2 min-w-0"
      >
        <div className="flex items-center justify-between gap-2 px-0.5 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`text-xs xl:text-sm font-black px-2.5 py-0.5 rounded-full shrink-0 ${theme.badgeBg}`}
            >
              {question.themeBadge}
            </span>
            <h2 className="text-sm xl:text-base font-black text-slate-900 truncate">
              {question.themeTitle}
            </h2>
          </div>

          <span
            data-testid="qa-eliminated-count"
            className="text-xs xl:text-sm font-extrabold text-slate-700 bg-slate-100 border border-slate-300 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 tabular-nums-mono"
          >
            已排除 {eliminatedIds.size} ∕ {question.candidates.length}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 flex-1">
          {question.candidates.map((cand, idx) => {
            const isEliminated = eliminatedIds.has(cand.id);
            const isPicked = pickedCandidateId === cand.id;
            const isWinner = solved && cand.id === question.targetId;
            const renderState: CandidateRenderState = {
              eliminated: isEliminated && !isWinner,
              picked: isPicked,
              revealedWinner: isWinner,
            };
            const candidateAction = renderCandidateAction?.(cand, renderState, idx);

            const pickBtn = (
              <button
                id={`btn-${idPrefix}-pick-${idx}`}
                data-testid={`qa-cand-pick-${idx}`}
                data-candidate-id={cand.id}
                type="button"
                disabled={solved}
                aria-pressed={isPicked}
                onClick={() => onPickCandidate(cand.id)}
                className={`touch-target ${
                  candidateAction
                    ? 'flex-1 min-w-0 px-1.5 text-xs xl:text-sm'
                    : 'w-full px-2 text-xs lg:text-sm xl:text-base'
                } min-h-[48px] rounded-xl border-2 py-1 font-black flex items-center justify-center gap-1 cursor-pointer disabled:cursor-default transition-colors duration-75 whitespace-nowrap ${
                  isWinner
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : isPicked
                      ? theme.pickActive
                      : theme.pickIdle
                }`}
              >
                {(isPicked || isWinner) && <Check className="w-3.5 h-3.5 stroke-[3] shrink-0" />}
                <span>
                  {isWinner
                    ? '秘密真相'
                    : isPicked
                      ? candidateAction
                        ? '已選'
                        : '已選為真相'
                      : '選為真相'}
                </span>
              </button>
            );

            return (
              <div
                key={cand.id}
                data-testid={`qa-cand-card-${idx}`}
                data-candidate-id={cand.id}
                data-eliminated={isEliminated ? 'true' : 'false'}
                data-picked={isPicked ? 'true' : 'false'}
                className={`rounded-2xl border-2 p-1.5 flex flex-col gap-1.5 transition-all min-w-0 ${
                  isWinner
                    ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                    : isPicked
                      ? theme.cardPicked
                      : isEliminated
                        ? 'bg-slate-100 border-dashed border-slate-300'
                        : 'bg-slate-50/70 border-slate-300'
                }`}
              >
                {/* 上方卡面大按鈕：手動點擊切換無紅叉灰化「標記排除／還原」 */}
                <button
                  id={`btn-${idPrefix}-elim-${idx}`}
                  data-testid={`qa-cand-elim-${idx}`}
                  data-candidate-id={cand.id}
                  type="button"
                  disabled={solved}
                  aria-pressed={isEliminated}
                  aria-label={`${cand.code} ${cand.label}：${isEliminated ? '點此還原排除標記' : '點此標記排除'}`}
                  onClick={() => onToggleEliminate(cand.id)}
                  className={`touch-target w-full flex-1 min-h-[104px] xl:min-h-[130px] rounded-xl px-1.5 py-1.5 flex flex-col items-center justify-between gap-1 text-center cursor-pointer disabled:cursor-default transition-all ${
                    isEliminated && !isWinner
                      ? 'opacity-50 grayscale bg-slate-200/70 hover:bg-slate-200'
                      : 'bg-white hover:bg-slate-50 border border-slate-200/90'
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-1">
                    <span className="text-[11px] font-black bg-slate-900 text-amber-300 px-2 py-0.5 rounded-md leading-tight shrink-0">
                      {cand.code}
                    </span>

                    {isWinner ? (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-black bg-emerald-600 text-white px-1.5 py-0.5 rounded-full leading-tight">
                        <Sparkles className="w-3 h-3" />
                        真相
                      </span>
                    ) : isEliminated ? (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-black bg-slate-700 text-white px-1.5 py-0.5 rounded-full leading-tight">
                        <RotateCcw className="w-2.5 h-2.5" />
                        已排除
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-slate-500 px-1 py-0.5 rounded leading-tight">
                        <Ban className="w-2.5 h-2.5" />
                        排除
                      </span>
                    )}
                  </div>

                  <div className="w-full flex-1 flex flex-col items-center justify-center min-h-0">
                    {renderCandidate(cand, renderState)}
                  </div>
                </button>

                {/* 下方獨立大按鈕：選為猜測目標（>= 48x48px，若含額外操作鈕亦為 sibling 非巢狀） */}
                {candidateAction ? (
                  <div className="w-full flex items-center gap-1.5 min-w-0">
                    {pickBtn}
                    {candidateAction}
                  </div>
                ) : (
                  pickBtn
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 右欄：3 問發問控制台 ＋ 行內問答卡（原地顯示「是／不是」，零捲動） */}
      <section
        aria-label="發問控制台"
        className="lg:col-span-5 bg-white rounded-2xl border-2 border-slate-300 p-2.5 flex flex-col justify-between gap-2 min-w-0"
      >
        {/* 頂部額度燈號列 */}
        <div
          className={`rounded-xl border-2 px-3 py-2 flex items-center justify-between gap-2 shrink-0 ${theme.headerBg} ${theme.headerBorder}`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <MessageCircleQuestion className="w-4 h-4 xl:w-5 xl:h-5 text-amber-300 shrink-0" />
            <span className="text-sm xl:text-base font-black truncate">換你當發問者</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: question.maxQuestions }).map((_, lampIdx) => {
                const isAvailable = lampIdx < remaining;
                return (
                  <span
                    key={lampIdx}
                    className={`w-3.5 h-3.5 rounded-full border transition-all ${
                      isAvailable
                        ? 'bg-amber-400 border-amber-200 shadow-[0_0_6px_rgba(251,191,36,0.75)]'
                        : 'bg-slate-700 border-slate-500'
                    }`}
                  />
                );
              })}
            </div>
            <span
              data-testid="qa-remaining"
              className="text-xs xl:text-sm font-black bg-white/15 text-amber-200 px-2.5 py-0.5 rounded-lg whitespace-nowrap tabular-nums-mono"
            >
              剩餘 {remaining} 問
            </span>
          </div>
        </div>

        {/* 4–5 張問題卡（發問後原地顯示電腦回答：是／不是） */}
        <div className="flex flex-col gap-1.5 flex-1 justify-center">
          {question.questions.map((prompt, idx) => {
            const record = askedMap.get(prompt.id);
            const isAsked = Boolean(record);
            const isDisabled = isAsked || !canAskMore;
            const promptAction = renderPromptAction?.(prompt, idx, {
              asked: isAsked,
              answer: record?.answer,
            });

            const promptButton = (
              <button
                key={promptAction ? undefined : prompt.id}
                id={`btn-${idPrefix}-prompt-${idx}`}
                data-testid={`qa-prompt-${idx}`}
                data-prompt-id={prompt.id}
                data-asked={isAsked ? 'true' : 'false'}
                data-answer={record ? (record.answer ? 'yes' : 'no') : ''}
                type="button"
                disabled={isDisabled}
                onClick={() => onAskQuestion(prompt.id)}
                className={`touch-target ${promptAction ? 'flex-1 min-w-0' : 'w-full'} min-h-[50px] xl:min-h-[60px] rounded-xl border-2 px-2.5 xl:px-3 py-1.5 text-left flex items-center justify-between gap-2 transition-all ${
                  isAsked
                    ? record?.answer
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950 cursor-default'
                      : 'bg-slate-100 border-slate-400 text-slate-900 cursor-default'
                    : canAskMore
                      ? `bg-slate-50 border-slate-300 text-slate-900 cursor-pointer ${theme.promptHover}`
                      : 'bg-slate-100/70 border-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-6 h-6 xl:w-7 xl:h-7 rounded-lg text-xs font-black flex items-center justify-center shrink-0 tabular-nums-mono ${
                      isAsked
                        ? record?.answer
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-700 text-white'
                        : canAskMore
                          ? 'bg-slate-800 text-amber-300'
                          : 'bg-slate-300 text-slate-500'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-xs lg:text-sm xl:text-base font-extrabold leading-snug min-w-0">
                    <ThinkingRichText
                      text={prompt.text}
                      segments={prompt.richSegments}
                      fractionSize="sm"
                    />
                  </span>
                </div>

                {isAsked ? (
                  <span
                    data-testid={`qa-answer-badge-${idx}`}
                    className={`text-xs xl:text-sm font-black px-2.5 py-1 rounded-lg shrink-0 whitespace-nowrap ${
                      record?.answer
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-700 text-white'
                    }`}
                  >
                    答：{record?.answer ? '是' : '不是'}
                  </span>
                ) : canAskMore ? (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-black px-2 py-1 rounded-lg shrink-0 whitespace-nowrap ${theme.askTag}`}
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    發問
                  </span>
                ) : (
                  <span className="text-xs font-bold text-slate-400 shrink-0 whitespace-nowrap">
                    未問
                  </span>
                )}
              </button>
            );

            if (promptAction) {
              return (
                <div key={prompt.id} className="w-full flex items-center gap-1.5 min-w-0">
                  {promptButton}
                  {promptAction}
                </div>
              );
            }

            return promptButton;
          })}
        </div>

        {/* 底部中性說明（預設零提示；破關後顯示真相總結） */}
        <div
          data-testid="qa-status-note"
          className={`rounded-xl border px-3 py-1.5 text-xs xl:text-sm font-extrabold text-center shrink-0 ${
            solved
              ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
              : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          {solved ? (
            <ThinkingRichText
              text={question.revealSummary}
              segments={question.revealSegments}
              fractionSize="sm"
              fractionTone="emerald"
            />
          ) : remaining > 0 ? (
            <span>電腦只答「是／不是」，不會自動幫刪卡片；隨時可按下方「鎖定真相」！</span>
          ) : (
            <span>3 次發問已用完！請選 1 張候選卡並按下方「鎖定真相」。</span>
          )}
        </div>
      </section>
    </div>
  );
}
