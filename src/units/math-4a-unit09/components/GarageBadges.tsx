import React from 'react';
import { Award, CheckCircle2, Lock } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';
import { F1CarGraphic } from './F1CarTrack';

export interface GarageBadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 首頁與單元車庫展示架：展示 4 枚 F1 賽車塗裝或車隊獎盃徽章
 */
export const GarageBadges: React.FC<GarageBadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="F1 車庫收藏展示架"
      data-testid="garage-badges-shelf"
      className="bg-white rounded-2xl border-2 border-slate-300 px-4 py-2.5 shadow-xs"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-600" />
          <h2 className="text-base font-black text-slate-900">車庫榮譽展示櫃</h2>
        </div>
        <span className="text-xs font-extrabold bg-slate-900 text-amber-300 px-3 py-0.5 rounded-full">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`badge-card-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-colors ${
                unlocked
                  ? 'bg-amber-50/70 border-amber-300'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                stage.badge.kind === 'livery' ? (
                  <div className="shrink-0">
                    <F1CarGraphic
                      bodyColor={stage.badge.accentColor}
                      numberLabel={`0${stage.stageNumber}`}
                      className="w-12 h-6"
                    />
                  </div>
                ) : (
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: stage.badge.accentColor }}
                  >
                    <Award className="w-5 h-5" />
                  </div>
                )
              ) : (
                <div className="w-9 h-9 rounded-xl bg-slate-200 text-slate-500 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
              )}

              <div className="min-w-0">
                <div className="text-xs font-black text-slate-900 truncate flex items-center gap-1">
                  <span className="truncate">
                    {unlocked ? stage.badge.name : `關卡 ${stage.stageNumber} 獎勵`}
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
