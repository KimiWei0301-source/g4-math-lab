import React from 'react';
import { Lock, Sun } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/** 南一四上自然第 3 單元「光束神殿與太陽能賽道」原創 SVG 主標章（琥珀金光束＋青綠稜鏡太陽） */
export const LightTempleEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="5" y="5" width="54" height="54" rx="14" fill="#0F172A" stroke="#14B8A6" strokeWidth="3" />
    {/* 太陽本體 */}
    <circle cx="22" cy="22" r="8" fill="#FBBF24" stroke="#FEF08A" strokeWidth="2" />
    {/* 反射光束路徑 */}
    <path
      d="M27 27L42 42L50 20"
      stroke="#FDE047"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* 45 度平面鏡 */}
    <line x1="35" y1="48" x2="49" y2="36" stroke="#2DD4BF" strokeWidth="4.2" strokeLinecap="round" />
    {/* 目標能量水晶 */}
    <polygon points="50,12 55,19 50,26 45,19" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.5" />
  </svg>
);

const ScienceBadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 首席科學家金盃
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
        <path
          d="M16 13H32V22C32 26.8 28.5 30 24 30C19.5 30 16 26.8 16 22V13Z"
          fill="#F59E0B"
          stroke="#92400E"
          strokeWidth="2"
        />
        <path d="M16 15H12C12 19.5 13.5 22 16 22.5" stroke="#92400E" strokeWidth="2" fill="none" />
        <path d="M32 15H36C36 19.5 34.5 22 32 22.5" stroke="#92400E" strokeWidth="2" fill="none" />
        <path d="M24 30V35M17 35H31" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        <polygon points="24,16 26,20 30,20 27,22.5 28,26.5 24,24 20,26.5 21,22.5 18,20 22,20" fill="#FEF9C3" />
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
      <rect x="10" y="10" width="28" height="28" rx="6" fill="#0F172A" stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          <circle cx="17" cy="17" r="4" fill="#FBBF24" />
          <line x1="20" y1="20" x2="34" y2="33" stroke="#FDE047" strokeWidth="2" strokeDasharray="2 2" />
          <rect x="23" y="23" width="4" height="10" rx="1" fill="#F8FAFC" />
          <line x1="27" y1="33" x2="35" y2="33" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          <path d="M13 28H25V16" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <line x1="21" y1="32" x2="29" y2="24" stroke="#2DD4BF" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="25,13 28,16 25,19 22,16" fill="#38BDF8" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          <circle cx="24" cy="16" r="4" fill="#FBBF24" />
          <rect x="14" y="24" width="20" height="7" rx="2" fill="#0284C7" stroke="#7DD3FC" strokeWidth="1.5" />
          <line x1="20" y1="24" x2="20" y2="31" stroke="#7DD3FC" strokeWidth="1.2" />
          <line x1="28" y1="24" x2="28" y2="31" stroke="#7DD3FC" strokeWidth="1.2" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          <path d="M24 33V20" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M24 20L17 15M24 20L31 16M24 20L24 12" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="24" cy="20" r="2.2" fill="#F8FAFC" />
        </>
      )}
    </svg>
  );
};

export interface ScienceBadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 自然第 3 單元 5 枚自然科學榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const ScienceBadges: React.FC<ScienceBadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="光能基地榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sun className="w-5 h-5 text-teal-600" />
          <h3 className="text-sm font-black text-slate-900">光能基地榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-amber-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`sci3-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-teal-50/75 border-teal-300 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <ScienceBadgeGraphic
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
