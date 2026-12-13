import React from 'react';
import { BookOpenText, Lock } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 翰林四上國語第 7 課《松鼠先生的麵包》原創 SVG 主標章（金黃吐司＋麵包樹葉光環，零 <title> tooltip）
 */
export const BakeryEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="4" y="4" width="56" height="56" rx="15" fill="#451A03" stroke="#F59E0B" strokeWidth="3" />
    {/* 麵包樹綠葉背景點綴 */}
    <path d="M12 24 C12 15 20 12 25 18 C20 21 17 24 12 24 Z" fill="#22C55E" />
    <path d="M52 24 C52 15 44 12 39 18 C44 21 47 24 52 24 Z" fill="#16A34A" />
    {/* 金黃熱騰騰吐司本體 */}
    <path
      d="M17 30 C14 23 21 17 32 17 C43 17 50 23 47 30 L45 48 C45 50.5 43 52 40.5 52 H23.5 C21 52 19 50.5 19 48 L17 30 Z"
      fill="#FDE68A"
      stroke="#B45309"
      strokeWidth="2.8"
    />
    {/* 烘焙酥脆金黃上緣與斜紋切口 */}
    <path
      d="M21 26 C24 22 40 22 43 26"
      stroke="#D97706"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <path d="M25 34 L31 39" stroke="#B45309" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M33 34 L39 39" stroke="#B45309" strokeWidth="2.4" strokeLinecap="round" />
    {/* 熱氣小波浪 */}
    <path d="M26 13 C25 11 27 9 26 7" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
    <path d="M38 13 C37 11 39 9 38 7" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const MandarinL07BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  if (stageNumber === 5) {
    // 第 5 關：金黃麵包師金盃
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
      <rect x="10" y="10" width="28" height="28" rx="6" fill="#292524" stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          {/* 部件拼合雙圓印章 */}
          <rect x="14" y="16" width="9" height="16" rx="2" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
          <rect x="25" y="16" width="9" height="16" rx="2" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="18.5" cy="24" r="2" fill="#B45309" />
          <circle cx="29.5" cy="24" r="2" fill="#B45309" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 成語海鹽調味罐 */}
          <rect x="17" y="19" width="14" height="15" rx="3" fill="#CCFBF1" stroke="#14B8A6" strokeWidth="1.8" />
          <rect x="19" y="14" width="10" height="5" rx="1.5" fill="#F59E0B" />
          <circle cx="21" cy="25" r="1.4" fill="#0F766E" />
          <circle cx="24" cy="28" r="1.4" fill="#0F766E" />
          <circle cx="27" cy="25" r="1.4" fill="#0F766E" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 情緒折線圖徽章 */}
          <polyline
            points="14,19 19,30 24,24 29,30 34,17"
            fill="none"
            stroke="#4ADE80"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="14" cy="19" r="2" fill="#FEF08A" />
          <circle cx="24" cy="24" r="2" fill="#FEF08A" />
          <circle cx="34" cy="17" r="2.2" fill="#F59E0B" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 木頭布告欄啟事圖釘 */}
          <rect x="15" y="15" width="18" height="18" rx="2.5" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.6" />
          <circle cx="24" cy="17" r="2.2" fill="#DC2626" />
          <line x1="18" y1="23" x2="30" y2="23" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
          <line x1="18" y1="28" x2="27" y2="28" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export interface MandarinL07BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 翰林四上國語 L7 5 枚原創 SVG 烘焙榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const MandarinL07Badges: React.FC<MandarinL07BadgesProps> = ({ stages, unlockedMap }) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="麵包樹烘焙屋榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-amber-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpenText className="w-5 h-5 text-amber-800" />
          <h3 className="text-sm font-black text-slate-900">麵包樹烘焙屋榮譽徽章櫃</h3>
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
              data-testid={`md-l07-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-amber-50/85 border-amber-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <MandarinL07BadgeGraphic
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
