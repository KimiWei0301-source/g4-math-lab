import React from 'react';
import { Ruler } from 'lucide-react';
import { formatCentis } from '../../../utils/decimalMath';

export interface RaceTapeMeasureProps {
  partName: string;
  targetCentis: number;
  /** 答錯時才顯示並列尾翼長度對比（null 表示不顯示對比） */
  mismatchUserCentis: number | null;
}

/**
 * 關卡 2【賽車整備捲尺站】視覺捲尺元件：
 * - 上方永遠提供靜態「1 公尺＝100 公分」刻度參考捲尺（不代算本題）
 * - 僅於答錯送出後展開「賽車規定尺寸 vs 你裁切的尾翼尺寸」並列比對動畫，親眼看出裝不上的原因！
 */
export const RaceTapeMeasure: React.FC<RaceTapeMeasureProps> = ({
  partName,
  targetCentis,
  mismatchUserCentis,
}) => {
  const maxRef = Math.max(targetCentis, mismatchUserCentis ?? 0, 200);
  const clampedScale = Math.min(Math.max(maxRef, 100), 400);
  const targetPct = Math.min(100, Math.max(8, Math.round((targetCentis / clampedScale) * 100)));
  const userPct =
    mismatchUserCentis !== null
      ? Math.min(100, Math.max(4, Math.round((mismatchUserCentis / clampedScale) * 100)))
      : 0;

  return (
    <div data-testid="u7-race-tape" className="w-full space-y-2.5">
      {/* 靜態 1 公尺＝100 公分標準捲尺參考卡 */}
      <div className="bg-slate-900 text-white rounded-2xl border-2 border-teal-500/70 px-4 py-3 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-xs font-black bg-teal-400 text-slate-950 px-2.5 py-0.5 rounded-lg">
            <Ruler className="w-3.5 h-3.5" />
            <span>維修站標準捲尺參考</span>
          </span>
          <span className="text-xs font-bold text-teal-200 tabular-nums-mono">
            1 公尺 ＝ 100 公分 ｜ 0.1 公尺 ＝ 10 公分 ｜ 0.01 公尺 ＝ 1 公分
          </span>
        </div>

        {/* 10 大格（每格 10 公分 = 0.1 公尺）捲尺條 */}
        <div className="bg-amber-300 text-slate-950 rounded-xl px-3 py-2 border-2 border-amber-500 shadow-inner">
          <div className="grid grid-cols-10 gap-0 border-b-2 border-slate-900/70 pb-1">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="border-l-2 border-slate-900/70 last:border-r-2 h-4 flex items-end justify-center relative"
              >
                <span className="text-[10px] font-black tabular-nums-mono leading-none">
                  {(idx + 1) * 10}
                </span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-[11px] font-black pt-1 tabular-nums-mono">
            <span>0 公分（0 公尺）</span>
            <span>50 公分（0.5 公尺）</span>
            <span>100 公分（1 公尺）</span>
          </div>
        </div>
      </div>

      {/* 僅於答錯時展開：尾翼尺寸並列對比畫面 */}
      {mismatchUserCentis !== null && (
        <div
          data-testid="u7-s2-wing-mismatch"
          className="bg-amber-50 rounded-2xl border-2 border-amber-400 px-4 py-2.5 space-y-2 animate-pack-pop"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-950">
              🔧 尾翼實裝測試：{partName} 裝不上車尾支架！
            </span>
            <span className="text-xs font-extrabold text-rose-700">
              {mismatchUserCentis > targetCentis ? '裁太長超出支架！' : '裁太短勾不到支架！'}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-24 text-xs font-black text-slate-700 shrink-0">賽車支架寬度</span>
              <div className="flex-1 h-5 bg-slate-200 rounded-lg overflow-hidden p-0.5">
                <div
                  className="h-full rounded-md bg-teal-600 transition-all"
                  style={{ width: `${targetPct}%` }}
                />
              </div>
              <span className="w-36 text-right text-xs font-black text-teal-900 shrink-0 whitespace-nowrap">
                規定支架尺寸
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-24 text-xs font-black text-rose-800 shrink-0">你裁切的零件</span>
              <div className="flex-1 h-5 bg-slate-200 rounded-lg overflow-hidden p-0.5">
                <div
                  className="h-full rounded-md bg-rose-500 transition-all"
                  style={{ width: `${userPct}%` }}
                />
              </div>
              <span className="w-36 text-right text-xs font-black text-rose-800 tabular-nums-mono shrink-0 whitespace-nowrap">
                {formatCentis(mismatchUserCentis, { fixedTwo: true })} 公尺（{mismatchUserCentis} 公分）
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
