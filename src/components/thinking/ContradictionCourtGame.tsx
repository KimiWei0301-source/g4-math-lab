import React from 'react';
import { Check, Scale, Sparkles } from 'lucide-react';
import { ThinkingRichText } from './ThinkingRichText';
import type {
  ContradictionClue,
  ContradictionCourtQuestion,
  ThinkingAccentTheme,
} from './thinkingGamesEngine';

export interface ContradictionCourtGameProps {
  question: ContradictionCourtQuestion;
  selectedClueIds: readonly string[];
  selectedReasonId: string | null;
  solved: boolean;
  accentTheme?: ThinkingAccentTheme;
  idPrefix?: string;
  onToggleClue: (clueId: string) => void;
  onSelectReason: (reasonId: string) => void;
  renderCaseVisual?: () => React.ReactNode;
  /** 選填：線索卡右側獨立操作鈕（以 sibling 排版，嚴禁巢狀 button） */
  renderClueAction?: (clue: ContradictionClue, idx: number) => React.ReactNode;
  /** 選填：破案後顯示於理由區標題右側之獨立操作鈕 */
  renderSolvedAction?: () => React.ReactNode;
}

const COURT_ACCENTS: Record<
  ThinkingAccentTheme,
  {
    banner: string;
    clueSelected: string;
    clueBadgeSelected: string;
    reasonSelected: string;
    reasonBadgeSelected: string;
  }
> = {
  violet: {
    banner: 'bg-indigo-950 text-white border-indigo-900',
    clueSelected: 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950',
    clueBadgeSelected: 'bg-amber-500 text-slate-950',
    reasonSelected: 'bg-violet-50 border-violet-600 ring-2 ring-violet-300 text-violet-950',
    reasonBadgeSelected: 'bg-violet-600 text-white',
  },
  sky: {
    banner: 'bg-sky-950 text-white border-sky-800',
    clueSelected: 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950',
    clueBadgeSelected: 'bg-amber-500 text-slate-950',
    reasonSelected: 'bg-sky-50 border-sky-600 ring-2 ring-sky-300 text-sky-950',
    reasonBadgeSelected: 'bg-sky-600 text-white',
  },
  cyan: {
    banner: 'bg-cyan-950 text-white border-cyan-800',
    clueSelected: 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950',
    clueBadgeSelected: 'bg-amber-500 text-slate-950',
    reasonSelected: 'bg-cyan-50 border-cyan-700 ring-2 ring-cyan-300 text-cyan-950',
    reasonBadgeSelected: 'bg-cyan-700 text-white',
  },
  emerald: {
    banner: 'bg-slate-900 text-white border-emerald-700',
    clueSelected: 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950',
    clueBadgeSelected: 'bg-amber-500 text-slate-950',
    reasonSelected: 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-300 text-emerald-950',
    reasonBadgeSelected: 'bg-emerald-600 text-white',
  },
  crimson: {
    banner: 'bg-slate-900 text-white border-red-700',
    clueSelected: 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950',
    clueBadgeSelected: 'bg-amber-500 text-slate-950',
    reasonSelected: 'bg-sky-50 border-sky-600 ring-2 ring-sky-300 text-sky-950',
    reasonBadgeSelected: 'bg-sky-600 text-white',
  },
  orange: {
    banner: 'bg-slate-900 text-white border-orange-600',
    clueSelected: 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950',
    clueBadgeSelected: 'bg-amber-500 text-slate-950',
    reasonSelected: 'bg-orange-50 border-orange-600 ring-2 ring-orange-300 text-orange-950',
    reasonBadgeSelected: 'bg-orange-600 text-white',
  },
  teal: {
    banner: 'bg-teal-950 text-white border-teal-800',
    clueSelected: 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950',
    clueBadgeSelected: 'bg-amber-500 text-slate-950',
    reasonSelected: 'bg-teal-50 border-teal-600 ring-2 ring-teal-300 text-teal-950',
    reasonBadgeSelected: 'bg-teal-600 text-white',
  },
  amber: {
    banner: 'bg-amber-950 text-white border-amber-800',
    clueSelected: 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950',
    clueBadgeSelected: 'bg-amber-500 text-slate-950',
    reasonSelected: 'bg-amber-100 border-amber-700 ring-2 ring-amber-300 text-amber-950',
    reasonBadgeSelected: 'bg-amber-700 text-white',
  },
  indigo: {
    banner: 'bg-indigo-950 text-white border-indigo-800',
    clueSelected: 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950',
    clueBadgeSelected: 'bg-amber-500 text-slate-950',
    reasonSelected: 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-300 text-indigo-950',
    reasonBadgeSelected: 'bg-indigo-600 text-white',
  },
  rose: {
    banner: 'bg-rose-950 text-white border-rose-800',
    clueSelected: 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950',
    clueBadgeSelected: 'bg-amber-500 text-slate-950',
    reasonSelected: 'bg-rose-50 border-rose-700 ring-2 ring-rose-300 text-rose-950',
    reasonBadgeSelected: 'bg-rose-800 text-white',
  },
};

/**
 * 跨科共用高階思維元件 B【誰跟誰打架了？矛盾法庭】
 * - 呈現 4 張情境線索卡（A、B、C、D），其中恰好有 2 張互相矛盾、不可能同時成立
 * - 孩子先點選出互相打架的那 2 張卡片（點滿 2 張再點第 3 張由外層以 FIFO 滑動替換）
 * - 再從 3 句白話理由中選出「為什麼它們不能同時存在」才過關
 */
export const ContradictionCourtGame: React.FC<ContradictionCourtGameProps> = ({
  question,
  selectedClueIds,
  selectedReasonId,
  solved,
  accentTheme = 'violet',
  idPrefix = 'cc',
  onToggleClue,
  onSelectReason,
  renderCaseVisual,
  renderClueAction,
  renderSolvedAction,
}) => {
  const theme = COURT_ACCENTS[accentTheme];
  const [conflictA, conflictB] = question.conflictPair;

  return (
    <div
      data-testid="cc-board"
      data-question-signature={question.signature}
      data-stage5-kind="contradiction_court"
      data-template-id={question.templateId}
      data-conflict-pair={JSON.stringify(question.conflictPair)}
      className="w-full flex flex-col gap-2 xl:gap-2.5"
    >
      {/* 頂部案件橫幅 */}
      <div
        className={`rounded-2xl border-2 px-4 py-2 flex items-center justify-between gap-3 flex-wrap ${theme.banner}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black bg-amber-400 text-slate-950 px-2.5 py-1 rounded-xl shrink-0">
            <Scale className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
            <span>{question.caseBadge}</span>
          </span>
          <h2 className="text-base xl:text-xl font-black leading-snug truncate">
            {question.caseTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {renderCaseVisual && renderCaseVisual()}
          <span
            data-testid="cc-selected-count"
            className="text-xs xl:text-sm font-black bg-white/15 text-amber-200 px-2.5 py-1 rounded-lg whitespace-nowrap tabular-nums-mono"
          >
            已選 {selectedClueIds.length} ∕ 2 張線索
          </span>
        </div>
      </div>

      {/* 第一步：4 張情境線索卡（A、B、C、D，2×2 格線） */}
      <section
        aria-label="四張情境線索卡"
        className="bg-white rounded-2xl border-2 border-slate-300 p-2.5 xl:p-3.5 space-y-1.5"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm xl:text-base font-black text-slate-900">
            第一步｜點選出「互相打架、不可能同時成立」的 2 張線索卡
          </h3>
          <span className="text-xs xl:text-sm font-bold text-slate-500 whitespace-nowrap">
            4 選 2（點第 3 張會自動換掉最早那張）
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {question.clues.map((clue, idx) => {
            const isSelected = selectedClueIds.includes(clue.id);
            const isSolvedConflict = solved && (clue.id === conflictA || clue.id === conflictB);
            const clueAction = renderClueAction?.(clue, idx);

            const clueButton = (
              <button
                key={clueAction ? undefined : clue.id}
                id={`btn-${idPrefix}-clue-${clue.code}`}
                data-testid={`cc-clue-${clue.code}`}
                data-clue-id={clue.id}
                data-selected={isSelected ? 'true' : 'false'}
                type="button"
                disabled={solved}
                aria-pressed={isSelected}
                onClick={() => onToggleClue(clue.id)}
                className={`touch-target ${clueAction ? 'flex-1 min-w-0' : 'w-full'} min-h-[64px] xl:min-h-[82px] rounded-xl border-2 px-3 py-1.5 xl:py-2 text-left flex items-start gap-2.5 transition-all cursor-pointer disabled:cursor-default ${
                  isSolvedConflict
                    ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950'
                    : isSelected
                      ? theme.clueSelected
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-900'
                }`}
              >
                <span
                  className={`w-8 h-8 xl:w-9 xl:h-9 rounded-xl text-sm xl:text-base font-black flex items-center justify-center shrink-0 mt-0.5 ${
                    isSolvedConflict
                      ? 'bg-emerald-600 text-white'
                      : isSelected
                        ? theme.clueBadgeSelected
                        : 'bg-slate-800 text-white'
                  }`}
                >
                  {clue.code}
                </span>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs xl:text-sm font-extrabold text-slate-600 truncate">
                      {clue.speaker ?? `線索 ${clue.code}`}
                    </span>
                    {isSolvedConflict ? (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded-full shrink-0">
                        <Sparkles className="w-2.5 h-2.5" />
                        矛盾確認
                      </span>
                    ) : isSelected ? (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-black bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full shrink-0">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                        已選嫌疑卡
                      </span>
                    ) : clue.badgeText ? (
                      <span className="text-[11px] font-bold bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded shrink-0">
                        {clue.badgeText}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm xl:text-lg font-bold text-slate-900 leading-snug">
                    <ThinkingRichText
                      text={clue.text}
                      segments={clue.richSegments}
                      fractionSize="sm"
                    />
                  </p>
                </div>
              </button>
            );

            if (clueAction) {
              return (
                <div key={clue.id} className="w-full flex items-stretch gap-1.5 min-w-0">
                  {clueButton}
                  <div className="flex items-center shrink-0">{clueAction}</div>
                </div>
              );
            }

            return clueButton;
          })}
        </div>
      </section>

      {/* 第二步：3 句白話理由（全程展開，避免點擊時畫面高度跳動） */}
      <section
        aria-label="矛盾理由三選一"
        className="bg-white rounded-2xl border-2 border-slate-300 p-2.5 xl:p-3.5 space-y-1.5"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm xl:text-base font-black text-slate-900">
            第二步｜選出「為什麼這 2 張不能同時存在」的白話理由（三選一）
          </h3>
          {solved && (
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs xl:text-sm font-black text-emerald-700 whitespace-nowrap">
                法庭宣判成立！
              </span>
              {renderSolvedAction?.()}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          {question.reasons.map((reason, idx) => {
            const isSelected = selectedReasonId === reason.id;
            const isSolvedCorrect = solved && reason.isCorrect;

            return (
              <button
                key={reason.id}
                id={`btn-${idPrefix}-reason-${idx}`}
                data-testid={`cc-reason-${idx}`}
                data-reason-id={reason.id}
                data-correct={reason.isCorrect ? 'true' : 'false'}
                type="button"
                disabled={solved}
                aria-pressed={isSelected}
                onClick={() => onSelectReason(reason.id)}
                className={`touch-target w-full min-h-[48px] xl:min-h-[56px] rounded-xl border-2 px-3 py-1.5 text-left flex items-center gap-2.5 transition-all cursor-pointer disabled:cursor-default ${
                  isSolvedCorrect
                    ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950'
                    : isSelected
                      ? theme.reasonSelected
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-900'
                }`}
              >
                <span
                  className={`w-7 h-7 xl:w-8 xl:h-8 rounded-lg text-xs xl:text-sm font-black flex items-center justify-center shrink-0 tabular-nums-mono ${
                    isSolvedCorrect
                      ? 'bg-emerald-600 text-white'
                      : isSelected
                        ? theme.reasonBadgeSelected
                        : 'bg-slate-700 text-white'
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="text-sm xl:text-base font-bold leading-snug">
                  <ThinkingRichText
                    text={reason.text}
                    segments={reason.richSegments}
                    fractionSize="sm"
                    fractionTone={isSolvedCorrect ? 'emerald' : 'default'}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
