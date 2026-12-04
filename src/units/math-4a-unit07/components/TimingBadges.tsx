import React from 'react';
import { Lock, Timer } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/** F1 賽道計時塔主視覺原創 SVG 標章（遙測天藍＋賽道計時光條） */
export const TimingTowerEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="6" y="6" width="52" height="52" rx="14" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="3" />
    {/* 計時塔立柱 */}
    <rect x="20" y="13" width="24" height="38" rx="5" fill="#0F172A" stroke="#7DD3FC" strokeWidth="2.2" />
    {/* 三層 LED 計時燈列 */}
    <rect x="24" y="18" width="16" height="5" rx="2" fill="#38BDF8" />
    <rect x="24" y="27" width="12" height="5" rx="2" fill="#34D399" />
    <rect x="24" y="36" width="16" height="5" rx="2" fill="#FBBF24" />
    {/* 頂端計時天線 */}
    <path d="M32 7V13" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
    <circle cx="32" cy="7" r="2.8" fill="#FDE047" />
  </svg>
);

const TimingBadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 賽事總監金盃
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
        <path
          d="M16 14H32V22C32 26.8 28.5 30 24 30C19.5 30 16 26.8 16 22V14Z"
          fill="#F59E0B"
          stroke="#92400E"
          strokeWidth="2"
        />
        <path d="M16 16H12C12 20 13.5 22.5 16 23" stroke="#92400E" strokeWidth="2" fill="none" />
        <path d="M32 16H36C36 20 34.5 22.5 32 23" stroke="#92400E" strokeWidth="2" fill="none" />
        <path d="M24 30V35M18 35H30" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="24" cy="21" r="3" fill="#FEF9C3" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
      <rect
        x="4"
        y="4"
        width="40"
        height="40"
        rx="12"
        fill={accentColor}
        fillOpacity="0.16"
        stroke={accentColor}
        strokeWidth="2.5"
      />
      <circle cx="24" cy="25" r="12" fill="#0F172A" stroke={accentColor} strokeWidth="2.5" />
      <path d="M21 10H27M24 10V13" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" />
      {stageNumber === 1 && (
        <>
          <rect x="17" y="21" width="5" height="8" rx="1" fill="#38BDF8" />
          <rect x="24" y="19" width="3" height="10" rx="1" fill="#34D399" />
          <rect x="29" y="24" width="3" height="5" rx="1" fill="#FBBF24" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          <path d="M15 25H33" stroke="#5EEAD4" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M18 22V28M24 21V29M30 22V28" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 3 && (
        <path d="M18 20L27 25L18 30" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      )}
      {stageNumber === 4 && (
        <>
          <path d="M24 16V34" stroke="#818CF8" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="24" cy="25" r="3" fill="#FDE047" />
        </>
      )}
    </svg>
  );
};

export interface TimingBadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 第 7 單元計時塔 5 枚榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const TimingBadges: React.FC<TimingBadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="計時塔榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Timer className="w-5 h-5 text-sky-700" />
          <h3 className="text-sm font-black text-slate-900">計時塔榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-sky-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`u7-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-sky-50/70 border-sky-300 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <TimingBadgeGraphic
                  stageNumber={stage.stageNumber}
                  accentColor={stage.badge.accentColor}
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-slate-200/80 text-slate-500 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
              )}

              <div className="min-w-0">
                <div className="text-xs font-black text-slate-900 truncate">
                  {unlocked ? stage.badge.name : `關卡 ${stage.stageNumber} 榮譽章`}
                </div>
                <div className="text-[11px] font-bold text-slate-500 truncate">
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
