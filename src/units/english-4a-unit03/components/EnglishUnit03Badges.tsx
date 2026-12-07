import React from 'react';
import { Lock, Search } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 首頁與大廳用：失物招領英語偵探社徽章圖騰（零 SVG Tooltip）
 */
export const DetectiveClubEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-14 h-14',
}) => (
  <svg
    viewBox="0 0 64 64"
    className={className}
    role="img"
    aria-label="失物招領英語偵探社徽章"
  >
    <rect x="3" y="3" width="58" height="58" rx="16" fill="#1E1B4B" stroke="#818CF8" strokeWidth="3" />
    {/* 放大鏡 */}
    <circle cx="29" cy="28" r="14" fill="#EEF2FF" stroke="#FBBF24" strokeWidth="4" />
    <text x="29" y="33" fill="#312E81" fontSize="14" fontWeight="900" textAnchor="middle">
      A-Z
    </text>
    <line x1="40" y1="39" x2="51" y2="50" stroke="#FBBF24" strokeWidth="6" strokeLinecap="round" />
    <circle cx="51" cy="50" r="3" fill="#F59E0B" />
    {/* 閃亮星星 */}
    <path d="M50 13 L51.8 17 L56 18.2 L51.8 19.6 L50 23.5 L48.2 19.6 L44 18.2 L48.2 17 Z" fill="#FDE047" />
  </svg>
);

const BadgeGlyph: React.FC<{ stageNumber: number; accent: string }> = ({ stageNumber, accent }) => {
  if (stageNumber === 1) {
    // 魔法 e 徽章
    return (
      <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" aria-hidden="true">
        <polygon
          points="22,3 39,12 39,32 22,41 5,32 5,12"
          fill={accent}
          stroke="#1E1B4B"
          strokeWidth="2.5"
        />
        <text x="20" y="29" fill="#FEF08A" fontSize="20" fontWeight="900" textAnchor="middle">
          e
        </text>
        <path d="M31 11 L32.5 14 L35.5 15 L32.5 16 L31 19 L29.5 16 L26.5 15 L29.5 14 Z" fill="#FFFFFF" />
      </svg>
    );
  }
  if (stageNumber === 2) {
    // 招領分類章（書本＋鉛筆）
    return (
      <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" aria-hidden="true">
        <circle cx="22" cy="22" r="19" fill={accent} stroke="#0C4A6E" strokeWidth="2.5" />
        <rect x="11" y="13" width="15" height="19" rx="2.5" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="1.8" />
        <line x1="15" y1="19" x2="22" y2="19" stroke="#0284C7" strokeWidth="2" />
        <line x1="15" y1="24" x2="22" y2="24" stroke="#0284C7" strokeWidth="2" />
        <path d="M28 29 L34 14 L37 16 L31 31 L27.5 32.5 Z" fill="#FDE047" stroke="#0C4A6E" strokeWidth="1.4" />
      </svg>
    );
  }
  if (stageNumber === 3) {
    // 距離雷達章
    return (
      <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" aria-hidden="true">
        <circle cx="22" cy="22" r="19" fill={accent} stroke="#134E4A" strokeWidth="2.5" />
        <circle cx="14" cy="24" r="5" fill="#FDE047" />
        <line x1="20" y1="24" x2="31" y2="17" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="3 2" />
        <circle cx="33" cy="16" r="3.5" fill="#99F6E4" />
      </svg>
    );
  }
  if (stageNumber === 4) {
    // 誠實對話章（愛心對話框）
    return (
      <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" aria-hidden="true">
        <rect x="4" y="4" width="36" height="36" rx="11" fill={accent} stroke="#78350F" strokeWidth="2.5" />
        <path
          d="M11 14 H33 V27 H21 L15 33 V27 H11 Z"
          fill="#FFFFFF"
          stroke="#78350F"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M17 20.5 L20.5 24 L28 16.5" fill="none" stroke="#059669" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  // 關卡 5：英語偵探金盃
  return (
    <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" aria-hidden="true">
      <circle cx="22" cy="22" r="19" fill="#312E81" stroke="#FBBF24" strokeWidth="2.5" />
      <path d="M14 11 H30 V20 C30 25 26.5 28 22 28 C17.5 28 14 25 14 20 Z" fill="#FBBF24" stroke="#78350F" strokeWidth="1.5" />
      <path d="M14 14 H10 C10 19 11.5 21 14 21" fill="none" stroke="#FDE047" strokeWidth="2" />
      <path d="M30 14 H34 C34 19 32.5 21 30 21" fill="none" stroke="#FDE047" strokeWidth="2" />
      <rect x="19" y="28" width="6" height="4" fill="#F59E0B" />
      <rect x="14" y="32" width="16" height="4" rx="1.5" fill="#FDE047" />
      <path d="M22 14 L23.5 17.5 L27 18 L24.2 20.2 L25 23.5 L22 21.8 L19 23.5 L19.8 20.2 L17 18 L20.5 17.5 Z" fill="#312E81" />
    </svg>
  );
};

export interface EnglishUnit03BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 失物招領英語偵探社：5 枚原創 SVG 榮譽徽章櫃（零 Tooltip）
 */
export const EnglishUnit03Badges: React.FC<EnglishUnit03BadgesProps> = ({
  stages,
  unlockedMap,
}) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="英語偵探社榮譽徽章櫃"
      className="bg-white rounded-3xl border-2 border-indigo-200 px-5 py-2.5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 text-sm font-black text-slate-900">
          <Search className="w-4 h-4 text-indigo-600" />
          <span>英語偵探社榮譽徽章櫃</span>
        </div>
        <span className="text-xs font-black bg-indigo-950 text-amber-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {stages.map((st) => {
          const isUnlocked = Boolean(unlockedMap[st.id]);
          return (
            <div
              key={st.id}
              data-testid={`eng3-badge-slot-${st.id}`}
              data-unlocked={isUnlocked ? 'true' : 'false'}
              className={`rounded-2xl border-2 px-2.5 py-2 flex items-center gap-2 transition-colors ${
                isUnlocked
                  ? 'bg-indigo-50/80 border-indigo-400 text-slate-900'
                  : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              {isUnlocked ? (
                <BadgeGlyph stageNumber={st.stageNumber} accent={st.badge.accentColor} />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-slate-200/80 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4 text-slate-400" />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-xs font-black truncate text-slate-800">
                  {isUnlocked ? st.badge.name : `關卡 ${st.stageNumber} 徽章`}
                </div>
                <div className="text-[10px] font-bold truncate text-slate-500">
                  {isUnlocked ? st.badge.subtitle : `通過關卡 ${st.stageNumber} 解鎖`}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
