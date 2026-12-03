import React from 'react';
import { Flag } from 'lucide-react';

export interface MissionCardProps {
  stageLabel: string;
  stepCurrent: number;
  stepTotal: number;
  title: string;
  children: React.ReactNode;
  onStart: () => void;
}

/**
 * 審題緩衝任務卡（DESIGN_PRINCIPLES.md 第 2 節）：
 * 無自動語音朗讀，鼓勵孩子自主閱讀 2–3 句短情境後點擊「我讀懂任務了，出發！」進入操作區。
 */
export const MissionCard: React.FC<MissionCardProps> = ({
  stageLabel,
  stepCurrent,
  stepTotal,
  title,
  children,
  onStart,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mission-card-title"
      data-testid="mission-card-overlay"
      className="absolute inset-0 z-30 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl bg-white rounded-3xl border-2 border-slate-800 shadow-[0_10px_0_#0f172a] overflow-hidden animate-pack-pop">
        {/* 頂部維修站無線電標頭 */}
        <div className="bg-slate-900 text-white px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-red-600 text-white">
              <Flag className="w-4 h-4" />
            </span>
            <span className="font-extrabold tracking-wide text-base text-amber-300">
              {stageLabel}
            </span>
          </div>
          <span className="text-sm font-bold bg-slate-800 text-slate-200 px-3 py-1 rounded-full border border-slate-700">
            任務 {stepCurrent} ∕ {stepTotal}
          </span>
        </div>

        {/* 任務短文主體（嚴格遵守字級 >=18px/20px、行高 >=1.7） */}
        <div className="px-7 py-6 space-y-5">
          <h2 id="mission-card-title" className="text-2xl font-black text-slate-900">
            {title}
          </h2>

          <div className="reading-copy text-slate-800 font-medium bg-amber-50/80 border-2 border-amber-200 rounded-2xl px-6 py-5 space-y-2">
            {children}
          </div>

          <div className="pt-1 flex justify-end">
            <button
              id="btn-mission-start"
              type="button"
              onClick={onStart}
              className="pit-btn px-7 py-3.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-black text-xl shadow-[0_4px_0_#991b1b] cursor-pointer flex items-center gap-2"
            >
              <span>我讀懂任務了，出發！</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
