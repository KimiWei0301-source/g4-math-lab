import React from 'react';
import { ArrowRight, Check, GitBranch, RotateCcw, Sparkles, Undo2 } from 'lucide-react';
import { ThinkingRichText } from './ThinkingRichText';
import type {
  CausalDominoQuestion,
  CausalDominoSlots,
  ThinkingAccentTheme,
} from './thinkingGamesEngine';

export interface CausalDominoGameProps {
  question: CausalDominoQuestion;
  /** 4 個依序相連的骨牌槽位（第 1 步～第 4 步，null 代表空位） */
  slots: CausalDominoSlots;
  /** 僅於按下「推倒骨牌驗證！」答錯後填入最早出錯之槽位索引（0..3），調整任一槽位即清除 */
  flaggedSlotIndex?: number | null;
  solved: boolean;
  accentTheme?: ThinkingAccentTheme;
  idPrefix?: string;
  onPlaceStep: (stepId: string) => void;
  onRemoveSlot: (slotIndex: number) => void;
  /** 選填：於元件內提供「全部重排」按鈕（若外層 bottomControls 已放置亦可省略） */
  onResetAll?: () => void;
}

const DOMINO_ACCENTS: Record<
  ThinkingAccentTheme,
  {
    banner: string;
    slotFilled: string;
    slotBadgeFilled: string;
    cardHover: string;
    cardBadgeIdle: string;
    arrowActive: string;
  }
> = {
  violet: {
    banner: 'bg-indigo-950 text-white border-indigo-900',
    slotFilled: 'bg-violet-50 border-violet-500 text-slate-950 shadow-[0_3px_0_#6d28d9]',
    slotBadgeFilled: 'bg-violet-600 text-white',
    cardHover: 'hover:bg-violet-50 hover:border-violet-400',
    cardBadgeIdle: 'bg-violet-700 text-white',
    arrowActive: 'text-violet-600',
  },
  sky: {
    banner: 'bg-sky-950 text-white border-sky-800',
    slotFilled: 'bg-sky-50 border-sky-600 text-slate-950 shadow-[0_3px_0_#0369a1]',
    slotBadgeFilled: 'bg-sky-600 text-white',
    cardHover: 'hover:bg-sky-50 hover:border-sky-400',
    cardBadgeIdle: 'bg-sky-700 text-white',
    arrowActive: 'text-sky-600',
  },
  cyan: {
    banner: 'bg-cyan-950 text-white border-cyan-800',
    slotFilled: 'bg-cyan-50 border-cyan-600 text-slate-950 shadow-[0_3px_0_#0e7490]',
    slotBadgeFilled: 'bg-cyan-700 text-white',
    cardHover: 'hover:bg-cyan-50 hover:border-cyan-400',
    cardBadgeIdle: 'bg-cyan-800 text-white',
    arrowActive: 'text-cyan-700',
  },
  emerald: {
    banner: 'bg-slate-900 text-white border-emerald-700',
    slotFilled: 'bg-emerald-50 border-emerald-600 text-slate-950 shadow-[0_3px_0_#047857]',
    slotBadgeFilled: 'bg-emerald-700 text-white',
    cardHover: 'hover:bg-emerald-50 hover:border-emerald-400',
    cardBadgeIdle: 'bg-emerald-700 text-white',
    arrowActive: 'text-emerald-600',
  },
  crimson: {
    banner: 'bg-slate-900 text-white border-red-700',
    slotFilled: 'bg-red-50 border-red-600 text-slate-950 shadow-[0_3px_0_#b91c1c]',
    slotBadgeFilled: 'bg-red-600 text-white',
    cardHover: 'hover:bg-red-50 hover:border-red-400',
    cardBadgeIdle: 'bg-red-700 text-white',
    arrowActive: 'text-red-600',
  },
  orange: {
    banner: 'bg-slate-900 text-white border-orange-600',
    slotFilled: 'bg-orange-50 border-orange-600 text-slate-950 shadow-[0_3px_0_#c2410c]',
    slotBadgeFilled: 'bg-orange-600 text-white',
    cardHover: 'hover:bg-orange-50 hover:border-orange-400',
    cardBadgeIdle: 'bg-orange-700 text-white',
    arrowActive: 'text-orange-600',
  },
  teal: {
    banner: 'bg-teal-950 text-white border-teal-800',
    slotFilled: 'bg-teal-50 border-teal-600 text-slate-950 shadow-[0_3px_0_#0f766e]',
    slotBadgeFilled: 'bg-teal-700 text-white',
    cardHover: 'hover:bg-teal-50 hover:border-teal-400',
    cardBadgeIdle: 'bg-teal-700 text-white',
    arrowActive: 'text-teal-600',
  },
  amber: {
    banner: 'bg-amber-950 text-white border-amber-800',
    slotFilled: 'bg-amber-50 border-amber-700 text-slate-950 shadow-[0_3px_0_#92400e]',
    slotBadgeFilled: 'bg-amber-800 text-white',
    cardHover: 'hover:bg-amber-50 hover:border-amber-500',
    cardBadgeIdle: 'bg-amber-800 text-white',
    arrowActive: 'text-amber-700',
  },
  indigo: {
    banner: 'bg-indigo-950 text-white border-indigo-800',
    slotFilled: 'bg-indigo-50 border-indigo-600 text-slate-950 shadow-[0_3px_0_#3730a3]',
    slotBadgeFilled: 'bg-indigo-600 text-white',
    cardHover: 'hover:bg-indigo-50 hover:border-indigo-400',
    cardBadgeIdle: 'bg-indigo-700 text-white',
    arrowActive: 'text-indigo-600',
  },
  rose: {
    banner: 'bg-rose-950 text-white border-rose-800',
    slotFilled: 'bg-rose-50 border-rose-700 text-slate-950 shadow-[0_3px_0_#881337]',
    slotBadgeFilled: 'bg-rose-800 text-white',
    cardHover: 'hover:bg-rose-50 hover:border-rose-400',
    cardBadgeIdle: 'bg-rose-800 text-white',
    arrowActive: 'text-rose-700',
  },
};

const SOLVED_DELAYS = ['delay-0', 'delay-75', 'delay-150', 'delay-200'] as const;

/**
 * 跨科共用高階思維元件 C【因果骨牌排序】（CausalDominoGame）
 * - 呈現 4 張防原序洗牌的步驟卡與 4 個依序相連的骨牌槽位（1 ➔ 2 ➔ 3 ➔ 4）
 * - 點擊操作優先：點待選卡填入最前面空槽位；點已放槽位退回待選區且保留其餘槽位不偏移
 * - 按「推倒骨牌驗證！」前絕不提前顯示任何對錯勾勾或紅叉；全對時依序亮起因果連線並顯示 1 句白話總結
 * - 零 TTS、零巢狀 <button>、所有按鈕觸控熱區 >= 48×48px
 */
export const CausalDominoGame: React.FC<CausalDominoGameProps> = ({
  question,
  slots,
  flaggedSlotIndex = null,
  solved,
  accentTheme = 'teal',
  idPrefix = 'cd',
  onPlaceStep,
  onRemoveSlot,
  onResetAll,
}) => {
  const theme = DOMINO_ACCENTS[accentTheme];
  const stepById = new Map(question.shuffledSteps.map((s) => [s.id, s]));
  const filledCount = slots.filter((id) => id !== null).length;

  return (
    <div
      data-testid="cd-board"
      data-stage5-kind="causal_domino"
      data-template-id={question.templateId}
      data-question-signature={question.signature}
      data-correct-order={JSON.stringify(question.correctOrder)}
      data-solved={solved ? 'true' : 'false'}
      className="w-full flex flex-col gap-1.5 xl:gap-3"
    >
      {/* 1. 頂部因果鏈標題橫幅 */}
      <div
        className={`rounded-2xl border-2 px-4 py-1.5 xl:py-2 flex items-center justify-between gap-3 flex-wrap ${theme.banner}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-xs xl:text-sm font-black bg-amber-400 text-slate-950 px-2.5 py-1 rounded-xl shrink-0">
            <GitBranch className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
            <span>{question.chainBadge}</span>
          </span>
          <h2 className="text-base xl:text-xl font-black leading-snug truncate">
            {question.chainTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onResetAll && (
            <button
              id={`btn-${idPrefix}-inline-reset`}
              data-testid="cd-inline-reset"
              type="button"
              disabled={solved || filledCount === 0}
              onClick={onResetAll}
              className="touch-target min-w-[48px] min-h-[48px] px-3 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-40 text-white border border-white/30 text-xs xl:text-sm font-black inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>全部重排</span>
            </button>
          )}
          <span
            data-testid="cd-placed-count"
            className="text-xs xl:text-sm font-black bg-white/15 text-amber-200 px-2.5 py-1 rounded-lg whitespace-nowrap tabular-nums-mono"
          >
            已排 {filledCount} ∕ 4 步
          </span>
        </div>
      </div>

      {/* 2. 中央 4 格依序相連骨牌軌道（1 ➔ 2 ➔ 3 ➔ 4） */}
      <section
        aria-label="因果骨牌排序軌道"
        className="bg-white rounded-2xl border-2 border-slate-300 p-2 xl:p-3.5 flex flex-col gap-1.5 xl:gap-2"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm xl:text-base font-black text-slate-900">
            因果骨牌軌道（1 ➔ 2 ➔ 3 ➔ 4）
          </h3>
          <span className="text-xs xl:text-sm font-bold text-slate-500 whitespace-nowrap">
            {solved
              ? '骨牌連鎖成功推倒！'
              : '點已放入的骨牌可退回重排（送出驗證前不顯示對錯）'}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-stretch gap-1.5 xl:gap-2">
          {([0, 1, 2, 3] as const).map((slotIdx) => {
            const stepId = slots[slotIdx];
            const placedStep = stepId ? stepById.get(stepId) : undefined;
            const isFlagged = !solved && flaggedSlotIndex === slotIdx;
            const linkActive =
              slotIdx < 3 && (solved || (slots[slotIdx] !== null && slots[slotIdx + 1] !== null));

            return (
              <React.Fragment key={slotIdx}>
                <button
                  id={`btn-${idPrefix}-slot-${slotIdx}`}
                  data-testid={`cd-slot-${slotIdx}`}
                  data-step-id={stepId ?? ''}
                  data-flagged={isFlagged ? 'true' : 'false'}
                  data-solved={solved ? 'true' : 'false'}
                  type="button"
                  disabled={solved || !placedStep}
                  aria-label={
                    placedStep
                      ? `第 ${slotIdx + 1} 步已放入 ${placedStep.code}：${placedStep.text}。點此退回重排`
                      : `第 ${slotIdx + 1} 步空槽位`
                  }
                  onClick={() => onRemoveSlot(slotIdx)}
                  className={`touch-target w-full min-h-[116px] xl:min-h-[164px] rounded-2xl border-2 p-2 xl:p-3 text-left flex flex-col justify-between gap-1 transition-all duration-300 ${
                    solved
                      ? `${SOLVED_DELAYS[slotIdx]} bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950 shadow-[0_3px_0_#059669] cursor-default`
                      : isFlagged
                        ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 text-slate-950 shadow-[0_3px_0_#d97706] cursor-pointer'
                        : placedStep
                          ? `${theme.slotFilled} cursor-pointer hover:brightness-98`
                          : 'bg-slate-50 border-dashed border-slate-300 text-slate-400 cursor-default'
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-1">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-black px-2 py-0.5 rounded-lg tabular-nums-mono ${
                        solved
                          ? 'bg-emerald-600 text-white'
                          : isFlagged
                            ? 'bg-amber-500 text-slate-950'
                            : placedStep
                              ? theme.slotBadgeFilled
                              : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {solved && <Check className="w-3 h-3 stroke-[3]" />}
                      <span>第 {slotIdx + 1} 步</span>
                    </span>

                    {solved ? (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-black text-emerald-700">
                        <Sparkles className="w-3 h-3" />
                        連通
                      </span>
                    ) : isFlagged ? (
                      <span className="text-[11px] font-black bg-amber-200 text-amber-950 px-1.5 py-0.5 rounded-full whitespace-nowrap">
                        檢查看看
                      </span>
                    ) : placedStep ? (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-slate-600">
                        <Undo2 className="w-3 h-3" />
                        退回
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-slate-400">待放入</span>
                    )}
                  </div>

                  {placedStep ? (
                    <div className="flex-1 flex flex-col justify-center gap-1 min-w-0">
                      <p className="text-sm xl:text-base font-extrabold leading-snug text-slate-900">
                        <ThinkingRichText
                          text={placedStep.text}
                          segments={placedStep.richSegments}
                          fractionSize="sm"
                        />
                      </p>
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-center px-1">
                      <span className="text-xs xl:text-sm font-bold text-slate-400">
                        點下方卡片放入
                      </span>
                    </div>
                  )}

                  {/* 骨牌底部裝飾圓點（不透露正確順序） */}
                  <div className="w-full flex items-center justify-between text-[11px] xl:text-xs font-bold pt-1 border-t border-black/10">
                    <span className={placedStep ? 'text-slate-600' : 'text-slate-400'}>
                      {placedStep ? `卡片 ${placedStep.code}` : `槽位 ${slotIdx + 1}`}
                    </span>
                    {placedStep?.tag && (
                      <span className="bg-white/80 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200">
                        {placedStep.tag}
                      </span>
                    )}
                  </div>
                </button>

                {/* 因果連線箭頭（全對時依序亮起翠綠色） */}
                {slotIdx < 3 && (
                  <div
                    data-testid={`cd-link-${slotIdx}`}
                    data-lit={solved ? 'true' : 'false'}
                    aria-hidden="true"
                    className="hidden lg:flex items-center justify-center shrink-0 px-0.5"
                  >
                    <span
                      className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                        solved
                          ? `${SOLVED_DELAYS[slotIdx + 1]} bg-emerald-500 border-emerald-700 text-white shadow-[0_0_8px_rgba(16,185,129,0.65)] scale-110`
                          : linkActive
                            ? `bg-white border-slate-300 ${theme.arrowActive}`
                            : 'bg-slate-100 border-slate-200 text-slate-300'
                      }`}
                    >
                      <ArrowRight className="w-4 h-4 stroke-[3]" />
                    </span>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* 固定高度說明／破關總結列（破關前後零高度跳動） */}
        <div
          data-testid="cd-summary-bar"
          className={`rounded-xl border px-3 py-1.5 text-xs lg:text-sm xl:text-base font-extrabold text-center transition-colors ${
            solved
              ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
              : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          {solved ? (
            <span className="inline-flex items-center justify-center gap-1.5 flex-wrap">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <ThinkingRichText
                text={question.summaryText}
                segments={question.summarySegments}
                fractionSize="sm"
                fractionTone="emerald"
              />
            </span>
          ) : (
            <span>依「因為 ➔ 所以」先後順序排滿 4 張骨牌，再按下方「推倒骨牌驗證！」</span>
          )}
        </div>
      </section>

      {/* 3. 下方 4 張打亂待選步驟卡（2×2 格線，原地停用防版面跳動） */}
      <section
        aria-label="打亂的因果步驟卡"
        className="bg-white rounded-2xl border-2 border-slate-300 p-2 xl:p-3.5 space-y-1 xl:space-y-1.5"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm xl:text-base font-black text-slate-900">
            待選步驟卡（順序已打亂・點卡片依序放入最前空位）
          </h3>
          <span className="text-xs xl:text-sm font-bold text-slate-500 whitespace-nowrap">
            剩餘 {4 - filledCount} 張未放入
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 xl:gap-2">
          {question.shuffledSteps.map((step) => {
            const placedSlotIdx = slots.indexOf(step.id);
            const isPlaced = placedSlotIdx >= 0;

            return (
              <button
                key={step.id}
                id={`btn-${idPrefix}-card-${step.code}`}
                data-testid={`cd-card-${step.code}`}
                data-step-id={step.id}
                data-placed-slot={isPlaced ? String(placedSlotIdx + 1) : ''}
                type="button"
                disabled={solved || isPlaced}
                aria-label={
                  isPlaced
                    ? `卡片 ${step.code} 已放入第 ${placedSlotIdx + 1} 步`
                    : `放入卡片 ${step.code}：${step.text}`
                }
                onClick={() => onPlaceStep(step.id)}
                className={`touch-target w-full min-h-[58px] xl:min-h-[82px] rounded-xl border-2 px-3 py-1 xl:py-2 text-left flex items-center gap-2.5 transition-colors duration-75 ${
                  isPlaced
                    ? 'bg-slate-100 border-dashed border-slate-300 text-slate-400 cursor-default'
                    : `bg-slate-50 border-slate-300 text-slate-900 cursor-pointer ${theme.cardHover}`
                }`}
              >
                <span
                  className={`w-8 h-8 xl:w-9 xl:h-9 rounded-xl text-sm xl:text-base font-black flex items-center justify-center shrink-0 ${
                    isPlaced ? 'bg-slate-300 text-slate-600' : theme.cardBadgeIdle
                  }`}
                >
                  {step.code}
                </span>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-extrabold text-slate-500">
                      {step.tag ? `卡片 ${step.code}・${step.tag}` : `卡片 ${step.code}`}
                    </span>
                    {isPlaced && (
                      <span className="text-[11px] font-black bg-slate-600 text-white px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">
                        已放入第 {placedSlotIdx + 1} 步
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-sm xl:text-base font-bold leading-snug ${
                      isPlaced ? 'text-slate-400' : 'text-slate-900'
                    }`}
                  >
                    <ThinkingRichText
                      text={step.text}
                      segments={step.richSegments}
                      fractionSize="sm"
                    />
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
