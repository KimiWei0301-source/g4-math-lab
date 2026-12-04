import React from 'react';
import { splitCentis } from '../../../utils/decimalMath';

export interface DecimalCompareBarsProps {
  leftLabel: string;
  leftText: string;
  leftCentis: number;
  rightLabel: string;
  rightText: string;
  rightCentis: number;
}

const SingleDecimalVisualRow: React.FC<{
  label: string;
  text: string;
  centis: number;
  accentBg: string;
}> = ({ label, text, centis, accentBg }) => {
  const { whole, tenths, hundredths } = splitCentis(centis);

  return (
    <div className="bg-slate-900/95 text-white rounded-xl border border-slate-700 px-3 py-2 flex items-center gap-3">
      <div className="w-28 shrink-0">
        <div className="text-[11px] font-bold text-slate-300 truncate">{label}</div>
        <div className="text-lg font-black tabular-nums-mono text-amber-300">{text}</div>
      </div>

      {/* 個位整塊 */}
      <div className="flex items-center gap-1 shrink-0">
        <span className="text-[10px] font-bold text-sky-300 mr-0.5">個位</span>
        {Array.from({ length: whole }).map((_, idx) => (
          <span
            key={idx}
            className={`w-6 h-6 rounded-md border border-white/40 flex items-center justify-center text-[11px] font-black text-slate-950 ${accentBg}`}
          >
            1
          </span>
        ))}
      </div>

      {/* 十分位條（0..9，固定 9 格寬度確保上下垂直對齊！） */}
      <div className="flex items-center gap-1 shrink-0">
        <span className="text-[10px] font-bold text-emerald-300 mr-0.5">十分位</span>
        <div className="grid grid-cols-9 gap-0.5 bg-slate-800 p-1 rounded-lg border border-slate-700">
          {Array.from({ length: 9 }).map((_, idx) => (
            <span
              key={idx}
              className={`w-2.5 h-6 rounded-xs ${
                idx < tenths ? 'bg-emerald-400' : 'bg-slate-700/60'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 百分位小格（0..9，固定 9 格寬度確保上下垂直對齊！） */}
      <div className="flex items-center gap-1 flex-1 min-w-0">
        <span className="text-[10px] font-bold text-amber-300 mr-0.5 shrink-0">百分位</span>
        <div className="grid grid-cols-9 gap-0.5 bg-slate-800 p-1 rounded-lg border border-slate-700">
          {Array.from({ length: 9 }).map((_, idx) => (
            <span
              key={idx}
              className={`w-2.5 h-2.5 rounded-[2px] ${
                idx < hundredths ? 'bg-amber-400' : 'bg-slate-700/60'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * 關卡 3【排位賽計時塔對決】答錯才展開的百格對齊比較視覺條：
 * - 上下垂直對齊個位整塊、十分位條（0.1）與百分位格（0.01），讓孩子親眼比較同位數長短
 */
export const DecimalCompareBars: React.FC<DecimalCompareBarsProps> = ({
  leftLabel,
  leftText,
  leftCentis,
  rightLabel,
  rightText,
  rightCentis,
}) => {
  return (
    <div
      data-testid="u7-s3-compare-bars"
      className="w-full bg-amber-50/90 rounded-2xl border-2 border-amber-400 p-2.5 space-y-1.5 animate-pack-pop"
    >
      <div className="text-xs font-black text-amber-950 px-1">
        🔍 位值對齊透視條（左到右：個位 → 十分位 0.1 → 百分位 0.01）
      </div>
      <SingleDecimalVisualRow
        label={leftLabel}
        text={leftText}
        centis={leftCentis}
        accentBg="bg-sky-300"
      />
      <SingleDecimalVisualRow
        label={rightLabel}
        text={rightText}
        centis={rightCentis}
        accentBg="bg-cyan-300"
      />
    </div>
  );
};
