import React from 'react';
import { ChevronLeft, ChevronRight, Lock } from 'lucide-react';

export interface VerticalDecimalBoardProps {
  topText: string;
  bottomText: string;
  operator: '+' | '-';
  /** 下方數字目前相對正確對齊位置的偏移量（0 代表小數點精準對齊雷射線！） */
  bottomShift: number;
  /** 步驟 A 是否已對齊鎖定 */
  alignedLocked: boolean;
  /** 是否正在觸發錯位紅燈警報 */
  misalignAlarm: boolean;
  /** 答錯整數減小數後才開啟的虛線 .00 輔助提示 */
  showZeroHelper: boolean;
  /** 步驟 B 孩子自行輸入中的結果字串 */
  answerInput: string;
  onShiftLeft: () => void;
  onShiftRight: () => void;
  onLockAlignment: () => void;
}

interface PlacedDigits {
  /** key 為欄位索引：0 = 個位、1 = 十分位、2 = 百分位，可為 -1 或 3（錯位偏移時） */
  digits: Record<number, string>;
  /** 小數點所在位置（出現在 decimalAfterCol 欄右側；null 表示整數無顯示小數點） */
  decimalAfterCol: number | null;
}

function placeNumberInColumns(text: string, shift: number): PlacedDigits {
  const digits: Record<number, string> = {};
  const parts = text.split('.');
  const intPart = parts[0];
  const fracPart = parts[1] ?? '';

  // 個位預設放 col 0，若有十位放 col -1
  for (let i = 0; i < intPart.length; i++) {
    const col = -(intPart.length - 1 - i) + shift;
    digits[col] = intPart[i];
  }
  for (let j = 0; j < fracPart.length; j++) {
    const col = j + 1 + shift;
    digits[col] = fracPart[j];
  }

  return {
    digits,
    decimalAfterCol: text.includes('.') ? 0 + shift : null,
  };
}

const DISPLAY_COLS = [-1, 0, 1, 2, 3] as const;

const COL_HEADERS: Record<number, string> = {
  [-1]: '十位',
  0: '個位',
  1: '十分位',
  2: '百分位',
  3: '越界',
};

/**
 * 關卡 4【進站秒差直式計時板】：
 * - 中央設置發光青色「小數點對齊雷射線」（位於個位 col 0 與十分位 col 1 之間）
 * - 步驟 A：下方數字初始故意錯位，孩子親手按「◀ 左移／右移 ▶」把小數點對齊雷射線後鎖定
 * - 步驟 B：鎖定後呈現標準直式，由孩子自行透過 NumberPad 輸入答案，絕不代算
 */
export const VerticalDecimalBoard: React.FC<VerticalDecimalBoardProps> = ({
  topText,
  bottomText,
  operator,
  bottomShift,
  alignedLocked,
  misalignAlarm,
  showZeroHelper,
  answerInput,
  onShiftLeft,
  onShiftRight,
  onLockAlignment,
}) => {
  const topPlaced = placeNumberInColumns(topText, 0);
  const botPlaced = placeNumberInColumns(bottomText, bottomShift);
  const opSymbol = operator === '+' ? '＋' : '－';

  const renderNumberRow = (
    placed: PlacedDigits,
    rowTestId: string,
    isBottom: boolean,
    ghostZeros: boolean
  ) => (
    <div data-testid={rowTestId} className="grid grid-cols-6 items-center gap-1">
      {/* 運算符號欄 */}
      <div className="h-12 flex items-center justify-center text-2xl font-black text-amber-300">
        {isBottom ? opSymbol : ''}
      </div>

      {DISPLAY_COLS.map((col) => {
        const ch = placed.digits[col];
        const showGhostZero = ghostZeros && !ch && (col === 1 || col === 2);
        const isLaserRightEdge = col === 0;
        const hasDotAfterThisCol = placed.decimalAfterCol === col;
        const showGhostDot = ghostZeros && col === 0 && placed.decimalAfterCol === null;

        return (
          <div
            key={col}
            className={`relative h-12 rounded-xl flex items-center justify-center text-2xl font-black tabular-nums-mono transition-all ${
              isLaserRightEdge ? 'border-r-4 border-cyan-400/90' : ''
            } ${
              ch
                ? isBottom
                  ? alignedLocked
                    ? 'bg-emerald-500/25 text-emerald-100 border border-emerald-400/60'
                    : misalignAlarm
                      ? 'bg-rose-500/35 text-rose-100 border-2 border-rose-400'
                      : 'bg-sky-500/25 text-sky-100 border border-sky-400/60'
                  : 'bg-slate-800 text-white border border-slate-700'
                : showGhostZero
                  ? 'bg-amber-400/15 text-amber-300 border-2 border-dashed border-amber-400'
                  : 'bg-slate-900/40 text-transparent'
            }`}
          >
            <span>{ch ?? (showGhostZero ? '0' : '·')}</span>

            {(hasDotAfterThisCol || showGhostDot) && (
              <span
                aria-hidden="true"
                className={`absolute -right-2 bottom-1 text-3xl font-black leading-none z-10 ${
                  showGhostDot
                    ? 'text-amber-300'
                    : isBottom && !alignedLocked && misalignAlarm
                      ? 'text-rose-300'
                      : 'text-cyan-300'
                }`}
              >
                .
              </span>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      data-testid="u7-s4-vertical-board"
      data-aligned={alignedLocked ? 'true' : 'false'}
      data-shift={String(bottomShift)}
      data-alarm={misalignAlarm ? 'true' : 'false'}
      className={`w-full rounded-2xl border-2 p-3.5 bg-slate-950 text-white space-y-2.5 transition-colors ${
        misalignAlarm
          ? 'border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.45)]'
          : alignedLocked
            ? 'border-emerald-400'
            : 'border-sky-500/80'
      }`}
    >
      {/* 位值欄標題 ＋ 小數點雷射對齊指示 */}
      <div className="grid grid-cols-6 gap-1 text-center">
        <div className="text-[11px] font-bold text-slate-400 flex items-center justify-center">
          直式
        </div>
        {DISPLAY_COLS.map((col) => (
          <div
            key={col}
            className={`text-[11px] font-black py-1 rounded-lg ${
              col === 0
                ? 'bg-sky-900/80 text-sky-200 border-r-4 border-cyan-400'
                : col === 1 || col === 2
                  ? 'bg-slate-800/90 text-slate-200'
                  : 'text-slate-500'
            }`}
          >
            {COL_HEADERS[col]}
          </div>
        ))}
      </div>

      {/* 上方數字列 */}
      {renderNumberRow(topPlaced, 'u7-s4-top-row', false, showZeroHelper)}

      {/* 下方數字列（步驟 A 可左右移動） */}
      {renderNumberRow(botPlaced, 'u7-s4-bottom-row', true, false)}

      {/* 直式橫線 */}
      <div className="border-t-4 border-slate-400 my-1" />

      {/* 步驟 A：左右移動控制列 或 步驟 B：答案顯示框 */}
      {!alignedLocked ? (
        <div className="flex items-center justify-between gap-2 pt-1 flex-nowrap">
          <div className="flex items-center gap-1.5">
            <button
              id="btn-u7-s4-shift-left"
              data-testid="u7-s4-shift-left"
              type="button"
              disabled={bottomShift <= -1}
              onClick={onShiftLeft}
              className="touch-target px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-35 text-white font-black text-sm flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span>左移</span>
            </button>

            <button
              id="btn-u7-s4-shift-right"
              data-testid="u7-s4-shift-right"
              type="button"
              disabled={bottomShift >= 2}
              onClick={onShiftRight}
              className="touch-target px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-35 text-white font-black text-sm flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>右移</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          <button
            id="btn-u7-s4-lock-align"
            data-testid="u7-s4-lock-align"
            type="button"
            onClick={onLockAlignment}
            className="touch-target px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-[0_3px_0_#b45309] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Lock className="w-4 h-4 shrink-0" />
            <span>鎖定小數點對齊</span>
          </button>
        </div>
      ) : (
        <div
          data-testid="u7-s4-answer-display"
          className="rounded-xl bg-slate-900 border-2 border-emerald-400/80 px-4 py-2 flex items-center justify-between"
        >
          <span className="text-xs font-black text-emerald-300">已對齊鎖定！你算出的答案：</span>
          <span className="text-2xl font-black tabular-nums-mono text-amber-300 min-w-[90px] text-right">
            {answerInput.length > 0 ? `${answerInput} 秒` : '請輸入'}
          </span>
        </div>
      )}
    </div>
  );
};
