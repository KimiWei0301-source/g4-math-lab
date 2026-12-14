import React from 'react';
import { Crown, Lock } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 翰林四上國語第 9 課《王子折箭》原創 SVG 主標章（王宮紫金徽＋皇冠＋紅繩緊縛十枝羽箭，零 <title> tooltip）
 */
export const PalaceArrowsEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="4" y="4" width="56" height="56" rx="15" fill="#1E1B4B" stroke="#F59E0B" strokeWidth="3" />
    {/* 頂部小皇冠 */}
    <path
      d="M21 21 L24 12 L32 17 L40 12 L43 21 Z"
      fill="#FBBF24"
      stroke="#FEF3C7"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* 緊緊綁成一束的團結羽箭 */}
    <line x1="14" y1="36" x2="50" y2="36" stroke="#FDE68A" strokeWidth="2.8" strokeLinecap="round" />
    <line x1="16" y1="31" x2="48" y2="41" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
    <line x1="16" y1="41" x2="48" y2="31" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
    {/* 左端箭頭 */}
    <polygon points="11,36 18,32.5 18,39.5" fill="#E2E8F0" />
    {/* 右端箭羽 */}
    <path d="M47 36 L53 32 M47 36 L53 40" stroke="#A5B4FC" strokeWidth="2.2" strokeLinecap="round" />
    {/* 中央象徵團結的赤紅緊縛繩結 */}
    <rect x="28" y="29" width="8" height="14" rx="3" fill="#DC2626" stroke="#FECACA" strokeWidth="1.6" />
    <circle cx="32" cy="50" r="2.2" fill="#FDE68A" />
    <circle cx="24" cy="50" r="1.6" fill="#A5B4FC" />
    <circle cx="40" cy="50" r="1.6" fill="#A5B4FC" />
  </svg>
);

const MandarinL09BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 第 5 關：十箭同心王冠金盃
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="2.5" />
        <path
          d="M16 14H32V23C32 27.6 28.5 30.8 24 30.8C19.5 30.8 16 27.6 16 23V14Z"
          fill="#F59E0B"
          stroke="#4C1D95"
          strokeWidth="2"
        />
        <path d="M16 16H12C12 20 13.5 22.5 16 23" stroke="#4C1D95" strokeWidth="2" fill="none" />
        <path d="M32 16H36C36 20 34.5 22.5 32 23" stroke="#4C1D95" strokeWidth="2" fill="none" />
        <path d="M24 30.8V35.5M17 35.5H31" stroke="#4C1D95" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 22 L22 18 L24 20.5 L26 18 L28 22 Z" fill="#FEF08A" />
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
      <rect x="10" y="10" width="28" height="28" rx="6" fill="#1E1B4B" stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          {/* 羽箭辨字火眼 */}
          <line x1="15" y1="31" x2="31" y2="15" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="33,13 26,15 31,20" fill="#818CF8" />
          <circle cx="23" cy="25" r="4.5" fill="none" stroke="#38BDF8" strokeWidth="2" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 語氣紅心箭靶 */}
          <circle cx="24" cy="24" r="9.5" fill="#F0FDFA" stroke="#14B8A6" strokeWidth="2" />
          <circle cx="24" cy="24" r="5.5" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.6" />
          <circle cx="24" cy="24" r="2.2" fill="#DC2626" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 王宮劇場劇本捲軸與括號 */}
          <rect x="15" y="15" width="18" height="18" rx="3" fill="#F5F3FF" stroke="#A78BFA" strokeWidth="1.8" />
          <path d="M20 19 C18 22 18 26 20 29" stroke="#6D28D9" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M28 19 C30 22 30 26 28 29" stroke="#6D28D9" strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="24" cy="24" r="2" fill="#F59E0B" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 四王子皇冠與十箭捆 */}
          <path d="M16 22 L19 15 L24 19 L29 15 L32 22 Z" fill="#FBBF24" />
          <line x1="15" y1="28" x2="33" y2="28" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="22" y="25" width="4" height="6" rx="1" fill="#EF4444" />
        </>
      )}
    </svg>
  );
};

export interface MandarinL09BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 翰林四上國語 L9 5 枚原創 SVG 王宮榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const MandarinL09Badges: React.FC<MandarinL09BadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="王宮折箭小劇場榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-indigo-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-indigo-700" />
          <h3 className="text-sm font-black text-slate-900">王宮折箭小劇場榮譽徽章櫃</h3>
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
              data-testid={`md-l09-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-indigo-50/85 border-indigo-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <MandarinL09BadgeGraphic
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
