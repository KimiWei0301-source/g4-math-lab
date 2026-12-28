import React, { useId } from 'react';
import { Lock, Trees } from 'lucide-react';
import type { StageMeta } from '../../../types/unit';

/**
 * 翰林四下國語第 3 課《石虎兄妹》原創 SVG 主標章
 * - 暮色淺山輪廓＋台灣石虎剪影（眼間兩條白紋與耳後白斑意象）＋點點螢火蟲
 * - 使用 useId() 隔離 defs、嚴格零 <title> tooltip
 */
export const LeopardCatsEmblemGraphic: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `l03-emblem-bg-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#78350F" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="15" fill={`url(#${bgId})`} stroke="#F59E0B" strokeWidth="3" />
      {/* 淺山層巒弧線 */}
      <path d="M8 46 Q22 34 36 44 T56 42 L56 54 Q56 56 54 56 H10 Q8 56 8 54 Z" fill="#14532D" opacity="0.85" />
      {/* 石虎圓耳與耳後白斑意象 */}
      <circle cx="21" cy="21" r="6" fill="#D97706" stroke="#FEF3C7" strokeWidth="1.5" />
      <circle cx="43" cy="21" r="6" fill="#D97706" stroke="#FEF3C7" strokeWidth="1.5" />
      <circle cx="20" cy="20" r="2.2" fill="#FFFBEB" />
      <circle cx="44" cy="20" r="2.2" fill="#FFFBEB" />
      {/* 石虎臉龐 */}
      <ellipse cx="32" cy="33" rx="14" ry="12" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.6" />
      {/* 眼間兩條標誌性白色條紋 */}
      <path d="M29.2 23.5 L28.2 31.5" stroke="#FFFBEB" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M34.8 23.5 L35.8 31.5" stroke="#FFFBEB" strokeWidth="2.2" strokeLinecap="round" />
      {/* 雙眼與鼻口 */}
      <circle cx="25.5" cy="31.5" r="2.1" fill="#1C1917" />
      <circle cx="38.5" cy="31.5" r="2.1" fill="#1C1917" />
      <polygon points="32,35.5 29.8,38 34.2,38" fill="#78350F" />
      <path d="M29 40 Q32 42.5 35 40" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
      {/* 暮色點點螢火蟲 */}
      <circle cx="14" cy="14" r="2" fill="#FDE047" />
      <circle cx="51" cy="15" r="1.8" fill="#FEF08A" />
      <circle cx="50" cy="34" r="1.6" fill="#FDE047" />
    </svg>
  );
};

const Mandarin4bL03BadgeGraphic: React.FC<{ stageNumber: number; accentColor: string }> = ({
  stageNumber,
  accentColor,
}) => {
  const uid = useId().replace(/:/g, '');
  const cupId = `l03-cup-${stageNumber}-${uid}`;

  if (stageNumber === 5) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={cupId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.5" />
        <path
          d="M16 14H32V23C32 27.6 28.5 30.8 24 30.8C19.5 30.8 16 27.6 16 23V14Z"
          fill={`url(#${cupId})`}
          stroke="#78350F"
          strokeWidth="2"
        />
        <path d="M16 16H12C12 20 13.5 22.5 16 23" stroke="#78350F" strokeWidth="2" fill="none" />
        <path d="M32 16H36C36 20 34.5 22.5 32 23" stroke="#78350F" strokeWidth="2" fill="none" />
        <path d="M24 30.8V35.5M17 35.5H31" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="21" cy="21" r="1.8" fill="#FFFBEB" />
        <circle cx="27" cy="21" r="1.8" fill="#FFFBEB" />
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
      <rect x="10" y="10" width="28" height="28" rx="6" fill="#451A03" stroke={accentColor} strokeWidth="2" />
      {stageNumber === 1 && (
        <>
          {/* 淺山石虎肉球足印 */}
          <ellipse cx="24" cy="27.5" rx="5.5" ry="4.2" fill="#FBBF24" />
          <circle cx="17.5" cy="21" r="2.2" fill="#FDE68A" />
          <circle cx="22" cy="18.2" r="2.2" fill="#FDE68A" />
          <circle cx="26.8" cy="18.2" r="2.2" fill="#FDE68A" />
          <circle cx="30.8" cy="21.2" r="2.2" fill="#FDE68A" />
        </>
      )}
      {stageNumber === 2 && (
        <>
          {/* 山林嘆詞回聲波 */}
          <circle cx="20" cy="24" r="3.4" fill="#FDE047" />
          <path d="M26 19 Q31 24 26 29" stroke="#FDBA74" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M30 15.5 Q37 24 30 32.5" stroke="#FEF3C7" strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      )}
      {stageNumber === 3 && (
        <>
          {/* 石虎眼間雙白紋剪影 */}
          <ellipse cx="24" cy="25" rx="8.5" ry="6.8" fill="#F59E0B" />
          <line x1="22.3" y1="19" x2="21.6" y2="25" stroke="#FFFBEB" strokeWidth="2" strokeLinecap="round" />
          <line x1="25.7" y1="19" x2="26.4" y2="25" stroke="#FFFBEB" strokeWidth="2" strokeLinecap="round" />
          <circle cx="19.5" cy="24.5" r="1.4" fill="#1C1917" />
          <circle cx="28.5" cy="24.5" r="1.4" fill="#1C1917" />
        </>
      )}
      {stageNumber === 4 && (
        <>
          {/* 淺山生態廊道拱橋與新芽 */}
          <path d="M14 31 Q24 17 34 31" stroke="#4ADE80" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <line x1="14" y1="31" x2="34" y2="31" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="17.5" r="2.6" fill="#86EFAC" />
        </>
      )}
    </svg>
  );
};

export interface Mandarin4bL03BadgesProps {
  stages: StageMeta[];
  unlockedMap: Record<string, boolean>;
}

/**
 * 翰林四下國語 L3《石虎兄妹》5 枚原創 SVG 榮譽徽章展示櫃（單列五格，適合 1024×768 單屏顯示）
 */
export const Mandarin4bL03Badges: React.FC<Mandarin4bL03BadgesProps> = ({
  stages,
  unlockedMap,
}) => {
  const unlockedCount = stages.filter((s) => unlockedMap[s.id]).length;

  return (
    <section
      aria-label="淺山石虎守護站榮譽徽章櫃"
      className="bg-white rounded-2xl border-2 border-amber-200 px-4 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trees className="w-5 h-5 text-amber-700" />
          <h3 className="text-sm font-black text-slate-900">淺山石虎守護站榮譽徽章櫃</h3>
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
              data-testid={`md-4b-l03-badge-slot-${stage.id}`}
              data-unlocked={unlocked ? 'true' : 'false'}
              className={`rounded-xl border-2 px-2.5 py-2 flex items-center gap-2 transition-all ${
                unlocked
                  ? 'bg-amber-50/85 border-amber-400 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {unlocked ? (
                <Mandarin4bL03BadgeGraphic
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
