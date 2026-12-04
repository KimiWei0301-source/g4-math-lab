import React from 'react';
import { Award, CheckCircle2, Lock, Trophy } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

export const BaseballEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-14 h-14',
}) => (
  <svg viewBox="0 0 88 88" fill="none" aria-hidden="true" className={className}>
    {/* 交叉球棒（清楚露出球棒握柄與棒頭） */}
    <rect
      x="6"
      y="40"
      width="76"
      height="8"
      rx="4"
      transform="rotate(-38 44 44)"
      fill="#D97706"
      stroke="#0F172A"
      strokeWidth="2.5"
    />
    <rect
      x="6"
      y="40"
      width="76"
      height="8"
      rx="4"
      transform="rotate(38 44 44)"
      fill="#F59E0B"
      stroke="#0F172A"
      strokeWidth="2.5"
    />
    {/* 白色棒球本體 */}
    <circle cx="44" cy="44" r="22" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
    {/* 紅色縫線弧線 */}
    <path
      d="M32 27C38 35 38 53 32 61"
      stroke="#DC2626"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeDasharray="4 3"
    />
    <path
      d="M56 27C50 35 50 53 56 61"
      stroke="#DC2626"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeDasharray="4 3"
    />
  </svg>
);

export interface BaseballBadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 第 8 單元棒球隊榮譽展示櫃：展示 5 枚棒球榮譽徽章（含第 5 關總教練冠軍金盃）
 */
export const BaseballBadges: React.FC<BaseballBadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="棒球隊榮譽展示櫃"
      data-testid="unit08-badges-shelf"
      className="bg-white rounded-2xl border-2 border-slate-300 px-4 py-2.5 shadow-xs"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-600" />
          <h2 className="text-base font-black text-slate-900">球隊榮譽展示櫃</h2>
        </div>
        <span className="text-xs font-extrabold bg-emerald-900 text-amber-300 px-3 py-0.5 rounded-full">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`u8-badge-card-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-colors ${
                unlocked
                  ? 'bg-emerald-50/80 border-emerald-400'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs"
                  style={{ backgroundColor: stage.badge.accentColor }}
                >
                  {stage.badge.kind === 'trophy' ? (
                    <Trophy className="w-5 h-5" />
                  ) : (
                    <Award className="w-5 h-5" />
                  )}
                </div>
              ) : (
                <div className="w-9 h-9 rounded-xl bg-slate-200 text-slate-500 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
              )}

              <div className="min-w-0">
                <div className="text-xs font-black text-slate-900 truncate flex items-center gap-1">
                  <span className="truncate">
                    {unlocked ? stage.badge.name : `關卡 ${stage.stageNumber} 徽章`}
                  </span>
                  {unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                </div>
                <div className="text-[11px] text-slate-600 truncate">
                  {unlocked ? stage.badge.subtitle : `通過關卡 ${stage.stageNumber} 解鎖`}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
