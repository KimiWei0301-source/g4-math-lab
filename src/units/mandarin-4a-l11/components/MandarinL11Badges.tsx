import React from 'react';
import { Compass, Lock } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 翰林四上國語第 11 課《美食島》原創 SVG 主標章（黃昏星月＋海浪波紋＋發光小燈籠魚與透視光圈，零 <title> tooltip）
 */
export const FoodIslandEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="4" y="4" width="56" height="56" rx="15" fill="#172554" stroke="#60A5FA" strokeWidth="3" />
    {/* 黃昏上弦月與星光 */}
    <path
      d="M44 13 C39 14 37 19 40 23 C43 26 48 25 50 22 C46 23 43 20 43 16 C43 15 43.4 13.8 44 13 Z"
      fill="#FDE68A"
    />
    <circle cx="22" cy="17" r="1.8" fill="#FEF08A" />
    <circle cx="31" cy="14" r="1.3" fill="#E0F2FE" />
    {/* 海面波浪 */}
    <path
      d="M10 34 Q20 29 30 34 T54 34"
      stroke="#38BDF8"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <path
      d="M12 40 Q22 36 32 40 T52 40"
      stroke="#93C5FD"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.7"
    />
    {/* 海洋下發光小燈籠魚剪影 */}
    <ellipse cx="29" cy="48" rx="9" ry="5.5" fill="#60A5FA" stroke="#DBEAFE" strokeWidth="1.6" />
    <polygon points="19,48 13,43 13,53" fill="#3B82F6" />
    <circle cx="33" cy="47" r="1.5" fill="#0F172A" />
    <path d="M32 43 Q37 37 42 41" stroke="#BAE6FD" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    <circle cx="43" cy="42" r="3" fill="#FDE047" />
  </svg>
);

const MandarinL11BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 第 5 關：蔚藍無塑守護金盃
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#DBEAFE" stroke="#1E40AF" strokeWidth="2.5" />
        <path
          d="M16 14H32V23C32 27.6 28.5 30.8 24 30.8C19.5 30.8 16 27.6 16 23V14Z"
          fill="#F59E0B"
          stroke="#1E3A8A"
          strokeWidth="2"
        />
        <path d="M16 16H12C12 20 13.5 22.5 16 23" stroke="#1E3A8A" strokeWidth="2" fill="none" />
        <path d="M32 16H36C36 20 34.5 22.5 32 23" stroke="#1E3A8A" strokeWidth="2" fill="none" />
        <path d="M24 30.8V35.5M17 35.5H31" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M19 21 Q24 17 29 21" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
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
      <rect x="10" y="10" width="28" height="28" rx="6" fill="#172554" stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          {/* 聲納同心探測波 */}
          <circle cx="24" cy="24" r="9" fill="none" stroke="#60A5FA" strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="24" cy="24" r="4.5" fill="none" stroke="#93C5FD" strokeWidth="2" />
          <line x1="24" y1="24" x2="31" y2="17" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24" cy="24" r="2" fill="#FDE047" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 雙格破折號與領航星 */}
          <line x1="15" y1="25" x2="33" y2="25" stroke="#38BDF8" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="19" cy="18" r="2" fill="#FDE68A" />
          <circle cx="29" cy="18" r="2" fill="#FDE68A" />
          <path d="M18 31 Q24 28 30 31" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 海底透視放大鏡 */}
          <circle cx="22" cy="22" r="6.5" fill="#0E7490" stroke="#5EEAD4" strokeWidth="2.2" />
          <line x1="27" y1="27" x2="33" y2="33" stroke="#FDE047" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="18" y1="22" x2="26" y2="22" stroke="#CCFBF1" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 先喜後憂故事波浪曲線 */}
          <path
            d="M14 26 Q19 16 24 24 T34 25"
            stroke="#38BDF8"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="19" cy="19" r="2.2" fill="#FDE047" />
          <circle cx="29" cy="29" r="2.2" fill="#FB7185" />
          <circle cx="34" cy="25" r="2" fill="#BAE6FD" />
        </>
      )}
    </svg>
  );
};

export interface MandarinL11BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 翰林四上國語 L11 5 枚原創 SVG 榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const MandarinL11Badges: React.FC<MandarinL11BadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="美食島真相探勘艦榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-blue-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-blue-700" />
          <h3 className="text-sm font-black text-slate-900">美食島真相探勘艦榮譽徽章櫃</h3>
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
              data-testid={`md-l11-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-blue-50/85 border-blue-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <MandarinL11BadgeGraphic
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
