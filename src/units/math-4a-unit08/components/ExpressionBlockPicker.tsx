import React from 'react';
import {
  formatOperator,
  formatTwoStepExpression,
  type StepSide,
  type TwoStepExpression,
} from '../../../utils/operationsMath';

export interface ExpressionBlockPickerProps {
  expr: TwoStepExpression;
  selectedSide: StepSide | null;
  onSelectSide: (side: StepSide) => void;
  disabled?: boolean;
  /** 若剛提交且答錯，可選擇是否用輕微搖晃提示（絕不顯示紅叉） */
  wiggle?: boolean;
  idPrefix?: string;
}

/**
 * 兩步驟算式「先算區塊」直覺點選元件：
 * - 上方顯示清晰大字完整併式，下方提供左右兩塊 >= 48x48px 點擊卡片讓孩子親自選出應先算的區塊
 * - 絕不在送出前預先標亮正解，保持孩子獨立審題思考
 */
export const ExpressionBlockPicker: React.FC<ExpressionBlockPickerProps> = ({
  expr,
  selectedSide,
  onSelectSide,
  disabled = false,
  wiggle = false,
  idPrefix = 'expr',
}) => {
  const op1Text = formatOperator(expr.op1);
  const op2Text = formatOperator(expr.op2);
  const leftChunk =
    expr.parens === 'left'
      ? `(${expr.a} ${op1Text} ${expr.b})`
      : `${expr.a} ${op1Text} ${expr.b}`;
  const rightChunk =
    expr.parens === 'right'
      ? `(${expr.b} ${op2Text} ${expr.c})`
      : `${expr.b} ${op2Text} ${expr.c}`;

  return (
    <div className={`w-full space-y-2.5 ${wiggle ? 'animate-gentle-wiggle' : ''}`}>
      {/* 完整併式看板 */}
      <div
        data-testid={`${idPrefix}-formula-banner`}
        className="bg-slate-900 text-white rounded-2xl px-5 py-3 border-2 border-slate-800 text-center"
      >
        <div className="text-xs font-extrabold text-amber-300 mb-0.5">完整兩步驟併式</div>
        <div className="text-2xl lg:text-3xl font-black tracking-wide tabular-nums-mono">
          {formatTwoStepExpression(expr)}
        </div>
      </div>

      {/* 左右先算區塊點擊卡片 */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          id={`btn-${idPrefix}-pick-left`}
          data-testid={`${idPrefix}-pick-left`}
          type="button"
          disabled={disabled}
          onClick={() => onSelectSide('left')}
          className={`pit-btn rounded-2xl border-2 px-3 py-2.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer disabled:cursor-default ${
            selectedSide === 'left'
              ? 'bg-amber-100 border-amber-500 ring-2 ring-amber-300 text-slate-950 shadow-[0_3px_0_#d97706]'
              : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
          }`}
        >
          <span className="text-xs font-extrabold text-slate-600">先算左邊區塊</span>
          <span className="text-xl lg:text-2xl font-black tabular-nums-mono">{leftChunk}</span>
        </button>

        <button
          id={`btn-${idPrefix}-pick-right`}
          data-testid={`${idPrefix}-pick-right`}
          type="button"
          disabled={disabled}
          onClick={() => onSelectSide('right')}
          className={`pit-btn rounded-2xl border-2 px-3 py-2.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer disabled:cursor-default ${
            selectedSide === 'right'
              ? 'bg-amber-100 border-amber-500 ring-2 ring-amber-300 text-slate-950 shadow-[0_3px_0_#d97706]'
              : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-900 shadow-[0_3px_0_#cbd5e1]'
          }`}
        >
          <span className="text-xs font-extrabold text-slate-600">先算右邊區塊</span>
          <span className="text-xl lg:text-2xl font-black tabular-nums-mono">{rightChunk}</span>
        </button>
      </div>
    </div>
  );
};
