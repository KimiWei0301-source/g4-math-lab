import React from 'react';
import { Lock, ShieldAlert } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 首頁與大廳用：教室尋寶＆防災指揮官徽章圖騰（零 SVG Tooltip）
 */
export const EarthquakeDrillEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-14 h-14',
}) => (
  <svg
    viewBox="0 0 64 64"
    className={className}
    role="img"
    aria-label="教室尋寶與防災指揮官徽章"
  >
    <rect x="3" y="3" width="58" height="58" rx="16" fill="#083344" stroke="#22D3EE" strokeWidth="3" />
    {/* 黃色防災安全頭盔 */}
    <path
      d="M14 38 C14 23 22 15 32 15 C42 15 50 23 50 38 Z"
      fill="#FACC15"
      stroke="#78350F"
      strokeWidth="2.6"
    />
    <rect x="10" y="36" width="44" height="7" rx="3.5" fill="#F59E0B" stroke="#78350F" strokeWidth="2.2" />
    <rect x="28" y="16" width="8" height="20" rx="2" fill="#FEF08A" />
    {/* 防災護盾十字 */}
    <rect x="30" y="21" width="4" height="10" rx="1" fill="#0E7490" />
    <rect x="27" y="24" width="10" height="4" rx="1" fill="#0E7490" />
    {/* 底部地震波紋 */}
    <path
      d="M13 51 L21 51 L25 46 L30 55 L35 47 L39 51 L51 51"
      fill="none"
      stroke="#67E8F9"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const BadgeGlyph: React.FC<{ stageNumber: number; accent: string }> = ({ stageNumber, accent }) => {
  if (stageNumber === 1) {
    // 魔法 o_e 徽章
    return (
      <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" aria-hidden="true">
        <polygon
          points="22,3 39,12 39,32 22,41 5,32 5,12"
          fill={accent}
          stroke="#083344"
          strokeWidth="2.4"
        />
        <text x="22" y="27" fill="#FEF08A" fontSize="14" fontWeight="900" textAnchor="middle">
          o_e
        </text>
        <path d="M32 10 L33.5 13 L36.5 14 L33.5 15 L32 18 L30.5 15 L27.5 14 L30.5 13 Z" fill="#FFFFFF" />
      </svg>
    );
  }
  if (stageNumber === 2) {
    // 方位探索章（箱子＋星標）
    return (
      <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" aria-hidden="true">
        <circle cx="22" cy="22" r="19" fill={accent} stroke="#0C4A6E" strokeWidth="2.4" />
        <rect x="11" y="20" width="22" height="14" rx="2.5" fill="#FDE68A" stroke="#78350F" strokeWidth="1.8" />
        <polygon points="11,20 15,15 29,15 33,20" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
        <circle cx="22" cy="14" r="4.5" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="1.6" />
      </svg>
    );
  }
  if (stageNumber === 3) {
    // 尋寶雷達章（羅盤）
    return (
      <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" aria-hidden="true">
        <circle cx="22" cy="22" r="19" fill={accent} stroke="#064E3B" strokeWidth="2.4" />
        <circle cx="22" cy="22" r="12" fill="none" stroke="#A7F3D0" strokeWidth="1.8" strokeDasharray="3 2" />
        <polygon points="22,9 26,22 22,35 18,22" fill="#FEF08A" stroke="#064E3B" strokeWidth="1.4" />
        <circle cx="22" cy="22" r="2.5" fill="#064E3B" />
      </svg>
    );
  }
  if (stageNumber === 4) {
    // 防災演練章（安全頭盔）
    return (
      <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" aria-hidden="true">
        <rect x="4" y="4" width="36" height="36" rx="11" fill={accent} stroke="#78350F" strokeWidth="2.4" />
        <path d="M11 28 C11 19 16 14 22 14 C28 14 33 19 33 28 Z" fill="#FEF08A" stroke="#78350F" strokeWidth="1.8" />
        <rect x="9" y="27" width="26" height="5" rx="2.5" fill="#FFFFFF" stroke="#78350F" strokeWidth="1.6" />
      </svg>
    );
  }
  // 關卡 5：防災指揮官金盃
  return (
    <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" aria-hidden="true">
      <circle cx="22" cy="22" r="19" fill="#083344" stroke="#FACC15" strokeWidth="2.5" />
      <path d="M14 11 H30 V20 C30 25 26.5 28 22 28 C17.5 28 14 25 14 20 Z" fill="#FACC15" stroke="#78350F" strokeWidth="1.5" />
      <path d="M14 14 H10 C10 19 11.5 21 14 21" fill="none" stroke="#FEF08A" strokeWidth="2" />
      <path d="M30 14 H34 C34 19 32.5 21 30 21" fill="none" stroke="#FEF08A" strokeWidth="2" />
      <rect x="19" y="28" width="6" height="4" fill="#F59E0B" />
      <rect x="14" y="32" width="16" height="4" rx="1.5" fill="#FEF08A" />
      <path d="M22 14 L23.5 17.5 L27 18 L24.2 20.2 L25 23.5 L22 21.8 L19 23.5 L19.8 20.2 L17 18 L20.5 17.5 Z" fill="#083344" />
    </svg>
  );
};

export interface EnglishUnit04BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 英語 Unit 4《Earthquake Drill》：5 枚原創 SVG 榮譽徽章櫃（零 Tooltip）
 */
export const EnglishUnit04Badges: React.FC<EnglishUnit04BadgesProps> = ({
  stages,
  unlockedMap,
}) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="防災指揮官榮譽徽章櫃"
      className="bg-white rounded-3xl border-2 border-cyan-200 px-5 py-2.5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 text-sm font-black text-slate-900">
          <ShieldAlert className="w-4 h-4 text-cyan-700" />
          <span>防災指揮官榮譽徽章櫃</span>
        </div>
        <span className="text-xs font-black bg-cyan-950 text-amber-300 px-3 py-0.5 rounded-full tabular-nums-mono">
          已解鎖 {unlockedCount} ∕ {stages.length}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {stages.map((st) => {
          const isUnlocked = Boolean(unlockedMap[st.id]);
          return (
            <div
              key={st.id}
              data-testid={`eng4-badge-slot-${st.id}`}
              data-unlocked={isUnlocked ? 'true' : 'false'}
              className={`rounded-2xl border-2 px-2.5 py-2 flex items-center gap-2 transition-colors ${
                isUnlocked
                  ? 'bg-cyan-50/85 border-cyan-500 text-slate-900'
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
