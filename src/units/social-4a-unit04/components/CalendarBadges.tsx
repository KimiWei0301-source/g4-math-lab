import React from 'react';
import { CalendarDays, Lock } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/** 康軒四上社會第 4 單元「時空行事曆策展人」原創 SVG 主標章（雙軌日曆＋日月光環） */
export const CalendarCuratorEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="5" y="5" width="54" height="54" rx="14" fill="#1E293B" stroke="#E11D48" strokeWidth="3" />
    {/* 行事曆本體 */}
    <rect x="14" y="18" width="36" height="32" rx="6" fill="#FFF1F2" stroke="#FDA4AF" strokeWidth="2" />
    <path d="M14 24 C14 20.5 16.5 18 20 18 H44 C47.5 18 50 20.5 50 24 V28 H14 V24 Z" fill="#9F1239" />
    {/* 裝訂雙環 */}
    <rect x="22" y="13" width="4" height="9" rx="2" fill="#FDE047" />
    <rect x="38" y="13" width="4" height="9" rx="2" fill="#FDE047" />
    {/* 左太陽（國曆）、右彎月（農曆） */}
    <circle cx="25" cy="39" r="5.5" fill="#F59E0B" />
    <path d="M41.5 34 A5.5 5.5 0 1 0 41.5 44 A4.2 4.2 0 1 1 41.5 34 Z" fill="#4338CA" />
  </svg>
);

const CalendarBadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 策展總監金盃
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
        <path
          d="M16 13H32V22C32 26.8 28.5 30 24 30C19.5 30 16 26.8 16 22V13Z"
          fill="#F59E0B"
          stroke="#78350F"
          strokeWidth="2"
        />
        <path d="M16 15H12C12 19.5 13.5 22 16 22.5" stroke="#78350F" strokeWidth="2" fill="none" />
        <path d="M32 15H36C36 19.5 34.5 22 32 22.5" stroke="#78350F" strokeWidth="2" fill="none" />
        <path d="M24 30V35M17 35H31" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="24" cy="20" r="3" fill="#FEF9C3" />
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
      <rect x="10" y="10" width="28" height="28" rx="6" fill="#1E293B" stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          <circle cx="24" cy="24" r="9" fill="#FFF1F2" stroke="#FB7185" strokeWidth="2" />
          <line x1="24" y1="24" x2="24" y2="18" stroke="#9F1239" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="24" y1="24" x2="29" y2="26" stroke="#9F1239" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          <circle cx="24" cy="21" r="6" fill="#FBBF24" />
          <path d="M14 31 Q24 25 34 31" stroke="#2DD4BF" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          <rect x="15" y="16" width="18" height="17" rx="3" fill="#EEF2FF" />
          <rect x="15" y="16" width="18" height="5" rx="1.5" fill="#4338CA" />
          <circle cx="20.5" cy="27" r="2.5" fill="#F59E0B" />
          <circle cx="27.5" cy="27" r="2.5" fill="#4338CA" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          <rect x="15" y="16" width="18" height="16" rx="2.5" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
          <path d="M19 25 L23 28 L30 20" stroke="#B45309" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export interface CalendarBadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 社會第 4 單元 5 枚策展榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const CalendarBadges: React.FC<CalendarBadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="時空策展榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-rose-800" />
          <h3 className="text-sm font-black text-slate-900">時空策展榮譽徽章櫃</h3>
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
              data-testid={`soc4-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-rose-50/75 border-rose-300 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <CalendarBadgeGraphic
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
