import React, { useEffect } from 'react';
import { Delete, RotateCcw } from 'lucide-react';

export interface NumberPadProps {
  value: string;
  onChange: (next: string) => void;
  maxDigits?: number;
  disabled?: boolean;
  /** 是否監聽實體鍵盤數字與 Backspace / Enter（方便桌機作答） */
  enableKeyboard?: boolean;
  onEnter?: () => void;
  idPrefix?: string;
  compact?: boolean;
}

const DIGITS_TOP = ['1', '2', '3', '4', '5'] as const;
const DIGITS_BOTTOM = ['6', '7', '8', '9', '0'] as const;

/**
 * 跨單元共用之平板／電腦雙棲整數大按鈕鍵盤：
 * - 每一顆按鍵皆嚴格 >= 48x48px，兩列橫向排版高度精簡，專為 1024x768 單屏零捲動設計
 * - 絕不自動代算或帶入答案，完整保留孩子自行心算與輸入的自主感
 */
export const NumberPad: React.FC<NumberPadProps> = ({
  value,
  onChange,
  maxDigits = 4,
  disabled = false,
  enableKeyboard = true,
  onEnter,
  idPrefix = 'numpad',
  compact = false,
}) => {
  const appendDigit = (digit: string) => {
    if (disabled) return;
    if (value.length >= maxDigits) return;
    const next = value === '0' ? digit : `${value}${digit}`;
    onChange(next);
  };

  const handleBackspace = () => {
    if (disabled || value.length === 0) return;
    onChange(value.slice(0, -1));
  };

  const handleClear = () => {
    if (disabled || value.length === 0) return;
    onChange('');
  };

  useEffect(() => {
    if (!enableKeyboard || disabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (value.length < maxDigits) {
          onChange(value === '0' ? e.key : `${value}${e.key}`);
        }
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        if (value.length > 0) {
          onChange(value.slice(0, -1));
        }
      } else if (e.key === 'Enter' && onEnter) {
        e.preventDefault();
        onEnter();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, enableKeyboard, maxDigits, onChange, onEnter, value]);

  const keySizeClass = compact
    ? 'min-w-[48px] h-[48px] text-lg'
    : 'min-w-[52px] h-[50px] text-xl';

  return (
    <div
      data-testid={`${idPrefix}-container`}
      className="inline-flex flex-col gap-1.5 bg-slate-100 rounded-2xl border-2 border-slate-300 p-2"
    >
      <div className="flex items-center gap-1.5">
        {DIGITS_TOP.map((d) => (
          <button
            key={d}
            id={`${idPrefix}-key-${d}`}
            data-testid={`${idPrefix}-key-${d}`}
            type="button"
            disabled={disabled}
            onClick={() => appendDigit(d)}
            className={`touch-target ${keySizeClass} rounded-xl bg-white hover:bg-amber-50 active:translate-y-0.5 disabled:opacity-40 border-2 border-slate-300 font-black tabular-nums-mono text-slate-900 shadow-[0_2px_0_#cbd5e1] cursor-pointer flex items-center justify-center`}
          >
            {d}
          </button>
        ))}

        <button
          id={`${idPrefix}-backspace`}
          data-testid={`${idPrefix}-backspace`}
          type="button"
          disabled={disabled}
          aria-label="倒退刪除一位"
          onClick={handleBackspace}
          className={`touch-target ${keySizeClass} px-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 active:translate-y-0.5 disabled:opacity-40 border-2 border-amber-300 text-amber-950 font-black cursor-pointer flex items-center justify-center`}
        >
          <Delete className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        {DIGITS_BOTTOM.map((d) => (
          <button
            key={d}
            id={`${idPrefix}-key-${d}`}
            data-testid={`${idPrefix}-key-${d}`}
            type="button"
            disabled={disabled}
            onClick={() => appendDigit(d)}
            className={`touch-target ${keySizeClass} rounded-xl bg-white hover:bg-amber-50 active:translate-y-0.5 disabled:opacity-40 border-2 border-slate-300 font-black tabular-nums-mono text-slate-900 shadow-[0_2px_0_#cbd5e1] cursor-pointer flex items-center justify-center`}
          >
            {d}
          </button>
        ))}

        <button
          id={`${idPrefix}-clear`}
          data-testid={`${idPrefix}-clear`}
          type="button"
          disabled={disabled}
          aria-label="清空輸入"
          onClick={handleClear}
          className={`touch-target ${keySizeClass} px-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 active:translate-y-0.5 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-black cursor-pointer flex items-center justify-center`}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
