import React from 'react';
import { Lock, Music } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 翰林四上國語第 12 課《寧靜的音樂會》原創 SVG 主標章（深海紫藍光幕＋發光音符氣泡＋微笑海星與珊瑚弧線，零 <title> tooltip）
 */
export const QuietConcertEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="4" y="4" width="56" height="56" rx="15" fill="#2E1065" stroke="#A78BFA" strokeWidth="3" />
    {/* 深海光波弧線 */}
    <path
      d="M12 46 Q24 38 34 44 T52 42"
      stroke="#38BDF8"
      strokeWidth="2.5"
      strokeLinecap="round"
      opacity="0.85"
    />
    {/* 柔和音符符號 */}
    <path
      d="M27 38 V19 L44 15 V33"
      stroke="#FDE68A"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <ellipse cx="23" cy="38" rx="5" ry="3.8" fill="#FDE047" />
    <ellipse cx="40" cy="33" rx="5" ry="3.8" fill="#FDE047" />
    {/* 上升發光氣泡與微笑星光 */}
    <circle cx="17" cy="22" r="2.6" fill="#C4B5FD" />
    <circle cx="21" cy="14" r="1.6" fill="#E0E7FF" />
    <circle cx="49" cy="24" r="2.2" fill="#67E8F9" />
    <path
      d="M24 50 Q32 54 40 50"
      stroke="#FB7185"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </svg>
);

const MandarinL12BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 第 5 關：深海寧靜交響金盃
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#EDE9FE" stroke="#5B21B6" strokeWidth="2.5" />
        <path
          d="M16 14H32V23C32 27.6 28.5 30.8 24 30.8C19.5 30.8 16 27.6 16 23V14Z"
          fill="#F59E0B"
          stroke="#4C1D95"
          strokeWidth="2"
        />
        <path d="M16 16H12C12 20 13.5 22.5 16 23" stroke="#4C1D95" strokeWidth="2" fill="none" />
        <path d="M32 16H36C36 20 34.5 22.5 32 23" stroke="#4C1D95" strokeWidth="2" fill="none" />
        <path d="M24 30.8V35.5M17 35.5H31" stroke="#4C1D95" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 22 Q24 26 28 22" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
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
      <rect x="10" y="10" width="28" height="28" rx="6" fill="#2E1065" stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          {/* 雙音符 */}
          <path d="M20 30 V18 L30 16 V28" stroke="#FDE68A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="18" cy="30" r="2.6" fill="#FDE047" />
          <circle cx="28" cy="28" r="2.6" fill="#FDE047" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 深海珍珠貝 */}
          <path d="M15 29 C15 19 33 19 33 29 Z" fill="#DDD6FE" stroke="#A78BFA" strokeWidth="2" />
          <circle cx="24" cy="25" r="3" fill="#FEF08A" stroke="#F59E0B" strokeWidth="1.4" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 深海共鳴指揮棒與星光 */}
          <line x1="16" y1="32" x2="31" y2="17" stroke="#E0E7FF" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="16" r="2.8" fill="#FDE047" />
          <path d="M16 20 Q20 16 24 20" stroke="#67E8F9" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 三課交會光環 */}
          <circle cx="19" cy="26" r="5" fill="none" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="29" cy="26" r="5" fill="none" stroke="#60A5FA" strokeWidth="2" />
          <circle cx="24" cy="19" r="5" fill="none" stroke="#C4B5FD" strokeWidth="2" />
        </>
      )}
    </svg>
  );
};

export interface MandarinL12BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 翰林四上國語 L12 5 枚原創 SVG 榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const MandarinL12Badges: React.FC<MandarinL12BadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="深海寧靜音樂廳榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-violet-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Music className="w-5 h-5 text-violet-700" />
          <h3 className="text-sm font-black text-slate-900">深海寧靜音樂廳榮譽徽章櫃</h3>
        </div>
        <span className="text-xs font-black bg-slate-900 text-violet-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stages.map((stage) => {
          const unlocked = Boolean(unlockedMap[stage.id]);
          return (
            <div
              key={stage.badge.id}
              data-testid={`md-l12-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-violet-50/85 border-violet-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <MandarinL12BadgeGraphic
                  stageNumber={stage.stageNumber}
                  accentColor={stage.badge.accentColor}
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center text-slate-500 shrink-0">
                  <Lock className="w-5 h-5" />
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
