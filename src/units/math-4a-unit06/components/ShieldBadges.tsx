import React from 'react';
import { CheckCircle2, Lock, Shield, Trophy } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 原創幾何精靈光盾標誌（純幾何向量繪製，無任何第三方版權素材）
 */
export const SpiritShieldEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-14 h-14',
}) => (
  <svg viewBox="0 0 88 88" fill="none" aria-hidden="true" className={className}>
    {/* 外層六角能量光環 */}
    <polygon
      points="44,6 76,24 76,64 44,82 12,64 12,24"
      fill="#312E81"
      stroke="#A78BFA"
      strokeWidth="2.5"
    />
    {/* 內層稜鏡精靈三角形護盾 */}
    <polygon
      points="44,16 70,62 18,62"
      fill="#7C3AED"
      stroke="#FDE68A"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    {/* 中央發光三角核心 */}
    <polygon
      points="44,29 58,55 30,55"
      fill="#38BDF8"
      fillOpacity="0.88"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* 三頂點星芒 */}
    <circle cx="44" cy="16" r="4" fill="#FDE047" />
    <circle cx="70" cy="62" r="4" fill="#FDE047" />
    <circle cx="18" cy="62" r="4" fill="#FDE047" />
  </svg>
);

export interface ShieldBadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 第 6 單元精靈護盾榮譽展示櫃：展示 5 枚原創幾何光盾徽章（含第 5 關道館館主榮譽金盃）
 */
export const ShieldBadges: React.FC<ShieldBadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="精靈道館榮譽展示櫃"
      data-testid="unit06-badges-shelf"
      className="bg-white rounded-2xl border-2 border-slate-300 px-4 py-2.5 shadow-xs"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-violet-600" />
          <h2 className="text-base font-black text-slate-900">道館榮譽光盾櫃</h2>
        </div>
        <span className="text-xs font-extrabold bg-indigo-950 text-amber-300 px-3 py-0.5 rounded-full">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`u6-badge-card-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-colors ${
                unlocked
                  ? 'bg-violet-50/80 border-violet-400'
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
                    <Shield className="w-5 h-5" />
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
                    {unlocked ? stage.badge.name : `關卡 ${stage.stageNumber} 光盾`}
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
