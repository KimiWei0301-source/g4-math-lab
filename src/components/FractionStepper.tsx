import React from 'react';
import { Minus, Plus } from 'lucide-react';
import type { FractionValue } from '../types/fraction';

export interface FractionStepperProps {
  value: FractionValue;
  onChange: (next: FractionValue) => void;
  showWhole?: boolean;
  lockDenominator?: boolean;
  maxWhole?: number;
  maxNumerator?: number;
  minDenominator?: number;
  maxDenominator?: number;
  idPrefix?: string;
}

/**
 * 免鍵盤觸控友善直式分數輸入器：
 * 避免 iPad 彈出系統虛擬鍵盤造成畫面擠壓捲動，所有按鈕皆 >= 48x48px。
 */
export const FractionStepper: React.FC<FractionStepperProps> = ({
  value,
  onChange,
  showWhole = false,
  lockDenominator = false,
  maxWhole = 9,
  maxNumerator = 30,
  minDenominator = 2,
  maxDenominator = 24,
  idPrefix = 'frac-stepper',
}) => {
  const updateWhole = (delta: number) => {
    const nextWhole = Math.max(0, Math.min(maxWhole, value.whole + delta));
    onChange({ ...value, whole: nextWhole });
  };

  const updateNumerator = (delta: number) => {
    const nextNum = Math.max(0, Math.min(maxNumerator, value.numerator + delta));
    onChange({ ...value, numerator: nextNum });
  };

  const updateDenominator = (delta: number) => {
    if (lockDenominator) return;
    const nextDen = Math.max(minDenominator, Math.min(maxDenominator, value.denominator + delta));
    onChange({ ...value, denominator: nextDen });
  };

  return (
    <div
      data-testid="fraction-stepper"
      className="inline-flex items-center gap-2.5 bg-slate-100 border-2 border-slate-300 rounded-2xl px-2.5 py-1.5"
    >
      {showWhole && (
        <div className="flex items-center gap-1 pr-2 border-r-2 border-slate-300">
          <span className="text-xs font-bold text-slate-500 whitespace-nowrap">整桶</span>
          <button
            id={`${idPrefix}-whole-dec`}
            type="button"
            aria-label="減少整數桶"
            disabled={value.whole <= 0}
            onClick={() => updateWhole(-1)}
            className="touch-target w-12 h-12 rounded-xl bg-white border-2 border-slate-300 flex items-center justify-center text-slate-800 hover:bg-slate-50 active:translate-y-0.5 disabled:opacity-35 cursor-pointer"
          >
            <Minus className="w-5 h-5 stroke-[2.75]" />
          </button>
          <span
            data-testid={`${idPrefix}-whole-val`}
            className="w-7 text-center text-2xl font-black tabular-nums-mono text-slate-900"
          >
            {value.whole}
          </span>
          <button
            id={`${idPrefix}-whole-inc`}
            type="button"
            aria-label="增加整數桶"
            disabled={value.whole >= maxWhole}
            onClick={() => updateWhole(1)}
            className="touch-target w-12 h-12 rounded-xl bg-white border-2 border-slate-300 flex items-center justify-center text-slate-800 hover:bg-slate-50 active:translate-y-0.5 disabled:opacity-35 cursor-pointer"
          >
            <Plus className="w-5 h-5 stroke-[2.75]" />
          </button>
        </div>
      )}

      {/* 右側直式分子／橫線／分母微調區 */}
      <div className="flex flex-col items-center gap-1">
        {/* 分子列 */}
        <div className="flex items-center gap-1">
          <span className="text-xs font-bold text-amber-700 w-7 text-right whitespace-nowrap">分子</span>
          <button
            id={`${idPrefix}-num-dec`}
            type="button"
            aria-label="減少分子"
            disabled={value.numerator <= 0}
            onClick={() => updateNumerator(-1)}
            className="touch-target w-12 h-12 rounded-xl bg-white border-2 border-amber-300 flex items-center justify-center text-slate-800 hover:bg-amber-50 active:translate-y-0.5 disabled:opacity-35 cursor-pointer"
          >
            <Minus className="w-5 h-5 stroke-[2.75]" />
          </button>
          <span
            data-testid={`${idPrefix}-num-val`}
            className="w-8 text-center text-xl font-black tabular-nums-mono text-slate-900"
          >
            {value.numerator}
          </span>
          <button
            id={`${idPrefix}-num-inc`}
            type="button"
            aria-label="增加分子"
            disabled={value.numerator >= maxNumerator}
            onClick={() => updateNumerator(1)}
            className="touch-target w-12 h-12 rounded-xl bg-white border-2 border-amber-300 flex items-center justify-center text-slate-800 hover:bg-amber-50 active:translate-y-0.5 disabled:opacity-35 cursor-pointer"
          >
            <Plus className="w-5 h-5 stroke-[2.75]" />
          </button>
        </div>

        {/* 直式分數線 */}
        <div className="w-full pl-8">
          <div className="h-[3px] w-full bg-slate-800 rounded-full" />
        </div>

        {/* 分母列 */}
        <div className="flex items-center gap-1">
          <span className="text-xs font-bold text-blue-700 w-7 text-right whitespace-nowrap">分母</span>
          {lockDenominator ? (
            <span
              data-testid={`${idPrefix}-den-val`}
              className="w-[136px] h-12 flex items-center justify-center text-xl font-black tabular-nums-mono text-blue-900 bg-blue-50 rounded-xl border border-blue-200"
            >
              {value.denominator}
            </span>
          ) : (
            <>
              <button
                id={`${idPrefix}-den-dec`}
                type="button"
                aria-label="減少分母"
                disabled={value.denominator <= minDenominator}
                onClick={() => updateDenominator(-1)}
                className="touch-target w-12 h-12 rounded-xl bg-white border-2 border-blue-300 flex items-center justify-center text-slate-800 hover:bg-blue-50 active:translate-y-0.5 disabled:opacity-35 cursor-pointer"
              >
                <Minus className="w-5 h-5 stroke-[2.75]" />
              </button>
              <span
                data-testid={`${idPrefix}-den-val`}
                className="w-8 text-center text-xl font-black tabular-nums-mono text-slate-900"
              >
                {value.denominator}
              </span>
              <button
                id={`${idPrefix}-den-inc`}
                type="button"
                aria-label="增加分母"
                disabled={value.denominator >= maxDenominator}
                onClick={() => updateDenominator(1)}
                className="touch-target w-12 h-12 rounded-xl bg-white border-2 border-blue-300 flex items-center justify-center text-slate-800 hover:bg-blue-50 active:translate-y-0.5 disabled:opacity-35 cursor-pointer"
              >
                <Plus className="w-5 h-5 stroke-[2.75]" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
