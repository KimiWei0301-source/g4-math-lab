import React from 'react';
import { Sparkles } from 'lucide-react';

export interface DecimalChipBoardProps {
  ones: number;
  tenths: number;
  hundredths: number;
  disabled?: boolean;
  /** 最近一次觸發滿 10 自動進位的提示訊息（純視覺回饋，不顯示總和答案） */
  carryNotice: string | null;
  onToggleOne: (index: number) => void;
  onToggleTenth: (index: number) => void;
  onToggleHundredth: (index: number) => void;
}

/**
 * 關卡 1【計時晶片組裝台】互動百格積木盤：
 * - 三區並排：1 整塊（4 格）、0.1 能量條（10 條，滿 10 自動進位成 1 整塊）、0.01 微晶格（10 顆，滿 10 自動進位成 1 條 0.1）
 * - 每一顆可點按鈕嚴格 >= 48×48px
 * - 絕不提前顯示總和小數（讓孩子自己點數個位、十分位、百分位！）
 */
export const DecimalChipBoard: React.FC<DecimalChipBoardProps> = ({
  ones,
  tenths,
  hundredths,
  disabled = false,
  carryNotice,
  onToggleOne,
  onToggleTenth,
  onToggleHundredth,
}) => {
  return (
    <div
      data-testid="u7-chip-board"
      className="w-full grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch"
    >
      {/* 1. 個位區：1 整塊（最多 4 塊） */}
      <section
        aria-label="1 整塊（個位）"
        className="lg:col-span-3 bg-slate-900 text-white rounded-2xl border-2 border-sky-500/70 p-3 flex flex-col justify-between gap-2"
      >
        <div className="flex items-center justify-between gap-1">
          <span className="text-xs font-black bg-sky-500 text-slate-950 px-2.5 py-0.5 rounded-lg">
            個位
          </span>
          <span className="text-xs font-bold text-sky-200">每塊代表 1</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 flex-1 place-items-center py-1">
          {[0, 1, 2, 3].map((idx) => {
            const lit = idx < ones;
            return (
              <button
                key={idx}
                id={`btn-u7-s1-one-${idx}`}
                data-testid={`u7-s1-one-${idx}`}
                data-lit={lit ? 'true' : 'false'}
                type="button"
                disabled={disabled}
                aria-label={`1 整塊第 ${idx + 1} 塊（${lit ? '已點亮，點擊關閉' : '未點亮，點擊點亮'}）`}
                onClick={() => onToggleOne(idx)}
                className={`touch-target w-[76px] h-[76px] rounded-2xl border-2 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                  lit
                    ? 'bg-sky-400 border-sky-200 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.65)] scale-[1.02]'
                    : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-400'
                }`}
              >
                {/* 模擬百格整塊紋理 */}
                <div className="grid grid-cols-5 gap-[2px] w-10 h-10 p-1 rounded bg-slate-950/20">
                  {Array.from({ length: 15 }).map((_, cellIdx) => (
                    <span
                      key={cellIdx}
                      className={`rounded-[1px] ${lit ? 'bg-slate-950/60' : 'bg-slate-600/50'}`}
                    />
                  ))}
                </div>
                <span className="text-xs font-black tabular-nums-mono">1</span>
              </button>
            );
          })}
        </div>

        <p className="text-[11px] font-bold text-slate-300 text-center">
          點擊方塊點亮或關閉（完整 1 大塊）
        </p>
      </section>

      {/* 2. 十分位區：0.1 能量條（10 格插槽，滿 10 條自動進位成 1 整塊） */}
      <section
        aria-label="0.1 能量條（十分位）"
        className="lg:col-span-5 bg-slate-900 text-white rounded-2xl border-2 border-emerald-500/70 p-3 flex flex-col justify-between gap-2"
      >
        <div className="flex items-center justify-between gap-1">
          <span className="text-xs font-black bg-emerald-400 text-slate-950 px-2.5 py-0.5 rounded-lg">
            十分位（0.1 能量條）
          </span>
          <span className="text-[11px] font-bold text-emerald-200">滿 10 條進位成 1 整塊</span>
        </div>

        <div className="grid grid-cols-5 gap-2 flex-1 place-items-center py-1">
          {Array.from({ length: 10 }).map((_, idx) => {
            const lit = idx < tenths;
            return (
              <button
                key={idx}
                id={`btn-u7-s1-tenth-${idx}`}
                data-testid={`u7-s1-tenth-${idx}`}
                data-lit={lit ? 'true' : 'false'}
                type="button"
                disabled={disabled}
                aria-label={`0.1 能量條第 ${idx + 1} 條（${lit ? '已點亮' : '未點亮'}）`}
                onClick={() => onToggleTenth(idx)}
                className={`touch-target w-[54px] h-[72px] rounded-xl border-2 flex flex-col items-center justify-between py-1.5 cursor-pointer transition-all ${
                  lit
                    ? 'bg-emerald-400 border-emerald-200 text-slate-950 shadow-[0_0_12px_rgba(52,211,153,0.6)]'
                    : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-400'
                }`}
              >
                <div className="flex flex-col gap-[2px]">
                  {[0, 1, 2, 3, 4].map((seg) => (
                    <span
                      key={seg}
                      className={`w-5 h-1.5 rounded-xs ${lit ? 'bg-slate-950/60' : 'bg-slate-600/60'}`}
                    />
                  ))}
                </div>
                <span className="text-[11px] font-black tabular-nums-mono">0.1</span>
              </button>
            );
          })}
        </div>

        <p className="text-[11px] font-bold text-slate-300 text-center">
          每條代表 0.1（10 顆 0.01 合成 1 條）
        </p>
      </section>

      {/* 3. 百分位區：0.01 微晶格（10 顆 2×5 大按鈕，滿 10 顆自動進位成 1 條 0.1） */}
      <section
        aria-label="0.01 微晶格（百分位）"
        className="lg:col-span-4 bg-slate-900 text-white rounded-2xl border-2 border-amber-400/80 p-3 flex flex-col justify-between gap-2"
      >
        <div className="flex items-center justify-between gap-1">
          <span className="text-xs font-black bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-lg">
            百分位（0.01 微晶格）
          </span>
          <span className="text-[11px] font-bold text-amber-200">滿 10 顆進位 0.1</span>
        </div>

        <div className="grid grid-cols-5 gap-2 flex-1 place-items-center py-1">
          {Array.from({ length: 10 }).map((_, idx) => {
            const lit = idx < hundredths;
            return (
              <button
                key={idx}
                id={`btn-u7-s1-hundredth-${idx}`}
                data-testid={`u7-s1-hundredth-${idx}`}
                data-lit={lit ? 'true' : 'false'}
                type="button"
                disabled={disabled}
                aria-label={`0.01 微晶格第 ${idx + 1} 顆（${lit ? '已點亮' : '未點亮'}）`}
                onClick={() => onToggleHundredth(idx)}
                className={`touch-target w-[52px] h-[52px] rounded-xl border-2 flex flex-col items-center justify-center cursor-pointer transition-all ${
                  lit
                    ? 'bg-amber-400 border-amber-100 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.7)] scale-105'
                    : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-400'
                }`}
              >
                <span className="text-[11px] font-black tabular-nums-mono leading-none">0.01</span>
              </button>
            );
          })}
        </div>

        {carryNotice ? (
          <div
            data-testid="u7-s1-carry-notice"
            className="rounded-xl bg-amber-400/20 border border-amber-300 px-2.5 py-1 text-[11px] font-black text-amber-200 flex items-center justify-center gap-1 animate-pack-pop"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{carryNotice}</span>
          </div>
        ) : (
          <p className="text-[11px] font-bold text-slate-300 text-center">
            每顆代表 0.01，自己數清楚再送出！
          </p>
        )}
      </section>
    </div>
  );
};
