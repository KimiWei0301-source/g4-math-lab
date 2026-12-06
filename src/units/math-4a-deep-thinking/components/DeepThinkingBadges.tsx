import React from 'react';
import { Lightbulb, Lock } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/** 特別館【數學深度思考館】原創 SVG 主標章（金色思維稜鏡＋璀璨星芒） */
export const DeepThinkingEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="5" y="5" width="54" height="54" rx="14" fill="#1E293B" stroke="#F59E0B" strokeWidth="3" />
    {/* 金色幾何稜鏡 */}
    <polygon
      points="32,12 50,45 14,45"
      fill="#F59E0B"
      fillOpacity="0.22"
      stroke="#FDE047"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    {/* 內部思考星芒 */}
    <path
      d="M32 21 L35 29 L43 32 L35 35 L32 43 L29 35 L21 32 L29 29 Z"
      fill="#FDE047"
    />
    <circle cx="32" cy="32" r="3" fill="#B45309" />
  </svg>
);

const DeepThinkingBadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 深度思考大滿貫金盃
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
        <path
          d="M15 12H33V22C33 27 29.2 30.5 24 30.5C18.8 30.5 15 27 15 22V12Z"
          fill="#F59E0B"
          stroke="#78350F"
          strokeWidth="2"
        />
        <path d="M15 15H11C11 19.5 12.8 22 15 22.5" stroke="#78350F" strokeWidth="2" fill="none" />
        <path d="M33 15H37C37 19.5 35.2 22 33 22.5" stroke="#78350F" strokeWidth="2" fill="none" />
        <path d="M24 30.5V35.5M17 35.5H31" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
        <polygon points="24,15 26,20 31,20 27,23 28.5,27.5 24,24.8 19.5,27.5 21,23 17,20 22,20" fill="#FEF9C3" />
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
          <circle cx="24" cy="24" r="8.5" stroke="#FBBF24" strokeWidth="2" fill="none" />
          <circle cx="24" cy="24" r="4" stroke="#FDE047" strokeWidth="1.5" fill="none" />
          <line x1="24" y1="24" x2="30" y2="18" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          <line x1="16" y1="31" x2="32" y2="31" stroke="#E9D5FF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="24" y1="16" x2="24" y2="31" stroke="#C084FC" strokeWidth="2.5" />
          <line x1="16" y1="20" x2="32" y2="20" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          <rect x="15" y="15" width="7" height="7" rx="1.5" fill="#5EEAD4" />
          <rect x="26" y="15" width="7" height="7" rx="1.5" fill="#FDE047" />
          <rect x="15" y="26" width="7" height="7" rx="1.5" fill="#5EEAD4" />
          <rect x="26" y="26" width="7" height="7" rx="1.5" fill="#5EEAD4" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          <polygon points="16,32 24,15 32,32" fill="#38BDF8" fillOpacity="0.4" stroke="#7DD3FC" strokeWidth="2" />
          <circle cx="24" cy="26" r="2.8" fill="#FDE047" />
        </>
      )}
    </svg>
  );
};

export interface DeepThinkingBadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 特別館【數學深度思考館】5 枚原創榮譽徽章展示櫃（單列五格，零捲動）
 */
export const DeepThinkingBadges: React.FC<DeepThinkingBadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="深度思考榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-amber-300 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-600" />
          <h3 className="text-sm font-black text-slate-900">深度思考榮譽徽章櫃</h3>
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
              data-testid={`dt-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-amber-50/90 border-amber-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <DeepThinkingBadgeGraphic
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
