import React from 'react';
import { BarChart3, Lock } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/** 第 10 單元「棒球數據情報室」原創 SVG 標章（琥珀橘＋棒球長條折線情報圖） */
export const DataRoomEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="6" y="6" width="52" height="52" rx="14" fill="#1E293B" stroke="#FB923C" strokeWidth="3" />
    {/* 三支長條 */}
    <rect x="15" y="34" width="8" height="16" rx="2" fill="#38BDF8" />
    <rect x="28" y="24" width="8" height="26" rx="2" fill="#FB923C" />
    <rect x="41" y="18" width="8" height="32" rx="2" fill="#FBBF24" />
    {/* 上升趨勢折線 */}
    <path
      d="M19 26L32 19L45 13"
      stroke="#34D399"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="19" cy="26" r="2.6" fill="#FFFFFF" />
    <circle cx="32" cy="19" r="2.6" fill="#FFFFFF" />
    <circle cx="45" cy="13" r="2.6" fill="#FFFFFF" />
  </svg>
);

const ChartBadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 總經理冠軍盃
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
        <circle cx="24" cy="21" r="3.2" fill="#FEF9C3" />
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
      <rect x="11" y="12" width="26" height="24" rx="5" fill="#0F172A" stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          <rect x="15" y="24" width="4" height="8" rx="1" fill="#FB923C" />
          <rect x="22" y="18" width="4" height="14" rx="1" fill="#FBBF24" />
          <rect x="29" y="21" width="4" height="11" rx="1" fill="#38BDF8" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          <path d="M14 23H34" stroke="#7DD3FC" strokeWidth="1.5" strokeDasharray="3 2" />
          <rect x="16" y="23" width="5" height="9" rx="1" fill="#38BDF8" />
          <rect x="26" y="16" width="5" height="16" rx="1" fill="#34D399" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          <path
            d="M15 29L21 21L27 25L33 17"
            stroke="#C4B5FD"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="15" cy="29" r="2.2" fill="#FDE047" />
          <circle cx="21" cy="21" r="2.2" fill="#FDE047" />
          <circle cx="27" cy="25" r="2.2" fill="#FDE047" />
          <circle cx="33" cy="17" r="2.2" fill="#FDE047" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          <rect x="14" y="20" width="4" height="12" rx="1" fill="#EF4444" />
          <rect x="19" y="24" width="4" height="8" rx="1" fill="#3B82F6" />
          <rect x="26" y="25" width="4" height="7" rx="1" fill="#EF4444" />
          <rect x="31" y="17" width="4" height="15" rx="1" fill="#3B82F6" />
        </>
      )}
    </svg>
  );
};

export interface ChartBadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 第 10 單元球探 5 枚榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const ChartBadges: React.FC<ChartBadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="球探榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-orange-600" />
          <h3 className="text-sm font-black text-slate-900">球探榮譽徽章櫃</h3>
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
              data-testid={`u10-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-orange-50/70 border-orange-300 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <ChartBadgeGraphic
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
