import React from 'react';
import { Lock, Zap } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/** 南一四上自然第 4 單元「球場照明與電路實驗桌」原創 SVG 主標章（電光藍＋亮黃燈泡電路迴路） */
export const CircuitLabEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="5" y="5" width="54" height="54" rx="14" fill="#0F172A" stroke="#3B82F6" strokeWidth="3" />
    {/* 迴路導線 */}
    <rect x="14" y="20" width="36" height="28" rx="8" stroke="#60A5FA" strokeWidth="2.8" />
    {/* 上方發亮小燈泡 */}
    <circle cx="32" cy="20" r="9.5" fill="#FDE047" stroke="#FEF9C3" strokeWidth="2" />
    <path d="M29 20L31.5 16.5L32.5 20.5L35 17" stroke="#B45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    {/* 下方電池符號 */}
    <rect x="22" y="42" width="20" height="10" rx="3" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.8" />
    <rect x="42" y="44.5" width="3" height="5" rx="1" fill="#FDE047" />
  </svg>
);

const CircuitBadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 首席電機師金盃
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
        <polygon points="25,15 20,22 24,22 23,27 28,20 24,20" fill="#FEF9C3" />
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
          <circle cx="24" cy="21" r="6" fill="#FDE047" />
          <rect x="21" y="27" width="6" height="4" rx="1" fill="#94A3B8" />
          <path d="M14 31H21M27 31H34" stroke="#60A5FA" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          <line x1="13" y1="24" x2="19" y2="24" stroke="#F87171" strokeWidth="2.5" />
          <rect x="19" y="20" width="10" height="8" rx="2" fill="#38BDF8" />
          <line x1="29" y1="24" x2="35" y2="24" stroke="#60A5FA" strokeWidth="2.5" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          <circle cx="19" cy="19" r="4" fill="#FDE047" />
          <circle cx="29" cy="19" r="4" fill="#FDE047" />
          <path d="M15 29H33M19 23V29M29 23V29" stroke="#818CF8" strokeWidth="2.2" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          <rect x="18" y="16" width="12" height="17" rx="2.5" fill="#10B981" stroke="#A7F3D0" strokeWidth="1.5" />
          <rect x="21" y="13" width="6" height="3" rx="1" fill="#A7F3D0" />
          <path d="M24 20V28M21 24H27" stroke="#064E3B" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export interface CircuitBadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 自然第 4 單元 5 枚電路榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const CircuitBadges: React.FC<CircuitBadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="配電室榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-blue-600" />
          <h3 className="text-sm font-black text-slate-900">配電室榮譽徽章櫃</h3>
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
              data-testid={`sci4-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-blue-50/75 border-blue-300 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <CircuitBadgeGraphic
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
