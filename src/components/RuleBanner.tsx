import React from 'react';
import { ArrowRight, Home, RefreshCw, Sparkles, Trophy } from 'lucide-react';
import type { BadgeMeta } from '../types/unit';

export interface RuleBannerProps {
  stageTitle: string;
  ruleSummary: string;
  badge: BadgeMeta;
  hubLabel?: string;
  ruleHeading?: string;
  successTag?: string;
  onBackToHub: () => void;
  onReplayNewRound?: () => void;
  onNextStage?: () => void;
}

/**
 * 單一關卡第 4 步循環：「一句話發現規律」、徽章解鎖與「再挑戰一輪新題目」畫面
 */
export const RuleBanner: React.FC<RuleBannerProps> = ({
  stageTitle,
  ruleSummary,
  badge,
  hubLabel = '車庫',
  ruleHeading = '車隊總監的一句話祕訣',
  successTag = '過關成功・發現數學規律！',
  onBackToHub,
  onReplayNewRound,
  onNextStage,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="rule-banner-overlay"
      className="absolute inset-0 z-30 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl bg-white rounded-3xl border-2 border-slate-900 shadow-[0_10px_0_#0f172a] overflow-hidden animate-pack-pop">
        <div className="h-3 checkered-strip" />
        <div className="px-7 py-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="inline-block text-sm font-black text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full mb-1">
                {successTag}
              </span>
              <h2 className="text-2xl font-black text-slate-900">{stageTitle}</h2>
            </div>

            {/* 解鎖徽章小卡 */}
            <div className="flex items-center gap-3 bg-amber-50 border-2 border-amber-300 rounded-2xl px-4 py-2.5 shrink-0">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm"
                style={{ backgroundColor: badge.accentColor }}
              >
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-bold text-amber-800">解鎖榮譽收藏</div>
                <div className="text-base font-black text-slate-900">{badge.name}</div>
              </div>
            </div>
          </div>

          {/* 一句話發現規律 */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 border-2 border-slate-800">
            <div className="flex items-center gap-2 text-amber-300 text-sm font-extrabold mb-2">
              <Sparkles className="w-4 h-4" />
              <span>{ruleHeading}</span>
            </div>
            <p className="reading-copy font-bold text-white leading-relaxed">
              {ruleSummary}
            </p>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1 flex-wrap">
            <button
              id="btn-rule-back-hub"
              type="button"
              onClick={onBackToHub}
              className="pit-btn px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-extrabold text-base cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              <span>回{hubLabel}</span>
            </button>

            {onReplayNewRound && (
              <button
                id="btn-rule-replay-new"
                type="button"
                onClick={onReplayNewRound}
                className="pit-btn px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-base shadow-[0_4px_0_#b45309] cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4 stroke-[2.75]" />
                <span>再挑戰一輪新題目</span>
              </button>
            )}

            {onNextStage && (
              <button
                id="btn-rule-next-stage"
                type="button"
                onClick={onNextStage}
                className="pit-btn px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base shadow-[0_4px_0_#065f46] cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>挑戰下一關</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
