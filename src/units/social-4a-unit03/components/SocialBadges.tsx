import React from 'react';
import { Landmark, Lock } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/** 康軒四上社會第 3 單元「時空偵探：廟口與老街復興」原創 SVG 主標章（紅磚牌樓＋暖金屋脊） */
export const HeritageEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="5" y="5" width="54" height="54" rx="14" fill="#1E293B" stroke="#EA580C" strokeWidth="3" />
    {/* 百年牌樓雕飾山牆 */}
    <path
      d="M14 26 Q32 10 50 26 Z"
      fill="#B45309"
      stroke="#FDE68A"
      strokeWidth="2"
    />
    <circle cx="32" cy="20" r="3" fill="#FEF08A" />
    {/* 紅磚立面與騎樓拱門 */}
    <rect x="15" y="26" width="34" height="24" rx="2" fill="#9A3412" stroke="#FDBA74" strokeWidth="2" />
    <path d="M22 50 V38 A5 5 0 0 1 32 38 V50" fill="#FEF3C7" />
    <path d="M35 50 V38 A4.5 4.5 0 0 1 44 38 V50" fill="#FEF3C7" />
    <line x1="12" y1="50" x2="52" y2="50" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const SocialBadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 文化總監金盃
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
        <path d="M19 20Q24 14 29 20Z" fill="#FEF9C3" />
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
          <path d="M14 24L24 15L34 24" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <rect x="17" y="24" width="14" height="10" rx="1.5" fill="#EA580C" />
          <rect x="22" y="28" width="4" height="6" fill="#FEF3C7" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          <circle cx="24" cy="24" r="9" fill="#0F766E" stroke="#5EEAD4" strokeWidth="2" />
          <path d="M20 25L23 28L29 21" stroke="#FEF9C3" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          <path d="M14 22Q24 13 34 22Z" fill="#F59E0B" />
          <rect x="15" y="22" width="18" height="12" fill="#C2410C" />
          <path d="M19 34V27A5 5 0 0 1 29 27V34" fill="#FEF3C7" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          <rect x="15" y="16" width="18" height="18" rx="3" fill="#FEF3C7" />
          <line x1="18" y1="21" x2="30" y2="21" stroke="#9A3412" strokeWidth="2" />
          <line x1="18" y1="26" x2="28" y2="26" stroke="#9A3412" strokeWidth="2" />
          <line x1="18" y1="30" x2="25" y2="30" stroke="#D97706" strokeWidth="2" />
        </>
      )}
    </svg>
  );
};

export interface SocialBadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 社會第 3 單元 5 枚家鄉文化榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const SocialBadges: React.FC<SocialBadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="家鄉文化榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Landmark className="w-5 h-5 text-amber-800" />
          <h3 className="text-sm font-black text-slate-900">家鄉文化榮譽徽章櫃</h3>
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
              data-testid={`soc3-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-orange-50/75 border-orange-300 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <SocialBadgeGraphic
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
